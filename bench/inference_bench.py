"""CPU inference benchmark (METHODOLOGY.md, section 3).

All runtimes run one after another on the same machine, with the same model, prompts and settings:
  python bench/inference_bench.py --out inference.json [--only llama.cpp ollama gpt4all transformers]
Needs psutil (pip install psutil) for memory readings.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

import psutil

from common import (
    ROOT, download, error_text, find_file, latest_release_asset, make_venv, now_iso, runner_info, summary, unpack,
    write_json,
)

MODEL = {
    "name": "Qwen2.5-0.5B-Instruct",
    "gguf": "qwen2.5-0.5b-instruct-q4_k_m.gguf",
    "ggufUrl": "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf",
    "hf": "Qwen/Qwen2.5-0.5B-Instruct",
}
SETTINGS = {"maxTokens": 128, "temperature": 0, "threads": 4, "context": 2048, "warmup": 1, "runs": 5}
QUESTION = "Explain how a CPU cache works, step by step, in about 300 words."


def prompts():
    """One raw prompt per run, chat template already applied. The session number at the very start means no
    runtime can reuse a cached prompt from the previous run, so time to first token always includes reading it."""
    total = SETTINGS["warmup"] + SETTINGS["runs"]
    return [
        f"<|im_start|>system\nSession {i + 1}. You are a helpful assistant.<|im_end|>\n"
        f"<|im_start|>user\n{QUESTION}<|im_end|>\n<|im_start|>assistant\n"
        for i in range(total)
    ]


class PeakMemory:
    """Samples the resident memory of a process and all its children, keeping the highest total."""

    def __init__(self, pid):
        self.proc = psutil.Process(pid)
        self.peak = 0
        self._stop = threading.Event()
        self._thread = threading.Thread(target=self._run, daemon=True)

    def _run(self):
        while not self._stop.is_set():
            try:
                procs = [self.proc, *self.proc.children(recursive=True)]
                self.peak = max(self.peak, sum(p.memory_info().rss for p in procs if p.is_running()))
            except psutil.Error:
                pass
            time.sleep(0.05)

    def __enter__(self):
        self._thread.start()
        return self

    def __exit__(self, *exc):
        self._stop.set()
        self._thread.join()

    @property
    def mb(self):
        return round(self.peak / 1024 / 1024)


def stream_lines(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as res:
        for raw in res:
            line = raw.decode().strip()
            if line:
                yield line


def wait_http(url, proc, timeout=300):
    deadline = time.time() + timeout
    while time.time() < deadline:
        if proc.poll() is not None:
            raise RuntimeError(f"server exited with code {proc.returncode}")
        try:
            with urllib.request.urlopen(url, timeout=5) as res:
                if res.status == 200:
                    return
        except OSError:
            pass
        time.sleep(1)
    raise TimeoutError(f"{url} not ready after {timeout}s")


def run_server_bench(proc, send):
    """Warm-up, then measured runs against a running server. `send(prompt)` yields once per generated token."""
    timings = []
    ps = prompts()
    for i, prompt in enumerate(ps[: SETTINGS["warmup"]]):
        for _ in send(prompt):
            pass
    with PeakMemory(proc.pid) as mem:
        for prompt in ps[SETTINGS["warmup"]:]:
            t0 = time.perf_counter()
            stamps = [time.perf_counter() for _ in send(prompt)]
            timings.append({"start": t0, "stamps": stamps})
    return timings, mem.mb


def score(timings, peak_mb):
    """Turns per-token timestamps into the reported numbers. Same arithmetic for every runtime."""
    ttft, tps, tokens = [], [], []
    for t in timings:
        stamps = t["stamps"]
        if len(stamps) < 2:
            raise RuntimeError(f"only {len(stamps)} tokens generated")
        ttft.append((stamps[0] - t["start"]) * 1000)
        tps.append((len(stamps) - 1) / (stamps[-1] - stamps[0]))
        tokens.append(len(stamps))
    return {"tokensPerSec": summary(tps), "firstTokenMs": summary(ttft, 0), "tokens": summary(tokens, 0), "peakMemoryMB": peak_mb}


def bench_llamacpp(work, model):
    tag, asset = latest_release_asset("ggml-org/llama.cpp", r"^llama-.*-bin-ubuntu-x64\.(zip|tar\.gz)$")
    unpack(download(asset["browser_download_url"], work / asset["name"]), work / "llamacpp")
    server = find_file(work / "llamacpp", "llama-server")
    port = 8091
    env = {**os.environ, "LD_LIBRARY_PATH": str(server.parent)}
    cmd = [str(server), "-m", str(model), "-t", str(SETTINGS["threads"]), "-c", str(SETTINGS["context"]),
           "--host", "127.0.0.1", "--port", str(port), "-np", "1"]
    proc = subprocess.Popen(cmd, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        wait_http(f"http://127.0.0.1:{port}/health", proc)

        def send(prompt):
            body = {"prompt": prompt, "n_predict": SETTINGS["maxTokens"], "temperature": 0, "top_k": 1, "seed": 0,
                    "stream": True, "cache_prompt": False}
            for line in stream_lines(f"http://127.0.0.1:{port}/completion", body):
                if not line.startswith("data:"):
                    continue
                d = json.loads(line[5:])
                if d.get("stop"):
                    break
                yield d

        timings, peak = run_server_bench(proc, send)
        return {"version": tag, "format": "GGUF Q4_K_M", **score(timings, peak)}
    finally:
        proc.terminate()
        proc.wait(timeout=30)


def bench_ollama(work, model):
    tag, asset = latest_release_asset("ollama/ollama", r"^ollama-linux-amd64\.(tgz|tar\.zst)$")
    unpack(download(asset["browser_download_url"], work / asset["name"]), work / "ollama")
    (work / asset["name"]).unlink()
    binary = find_file(work / "ollama", "ollama")
    port = 11435
    env = {**os.environ, "OLLAMA_HOST": f"127.0.0.1:{port}", "OLLAMA_MODELS": str(work / "ollama-models"),
           "OLLAMA_NUM_PARALLEL": "1", "OLLAMA_KEEP_ALIVE": "-1", "HOME": str(work)}
    proc = subprocess.Popen([str(binary), "serve"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        wait_http(f"http://127.0.0.1:{port}/", proc)
        modelfile = work / "Modelfile"
        modelfile.write_text(f"FROM {model}\n")
        subprocess.run([str(binary), "create", "lb-bench", "-f", str(modelfile)], env=env, check=True,
                       capture_output=True, timeout=600)

        def send(prompt):
            body = {"model": "lb-bench", "prompt": prompt, "raw": True, "stream": True,
                    "options": {"temperature": 0, "top_k": 1, "seed": 0, "num_predict": SETTINGS["maxTokens"],
                                "num_thread": SETTINGS["threads"], "num_ctx": SETTINGS["context"]}}
            for line in stream_lines(f"http://127.0.0.1:{port}/api/generate", body):
                d = json.loads(line)
                if d.get("error"):
                    raise RuntimeError(d["error"])
                if d.get("done"):
                    break
                yield d

        timings, peak = run_server_bench(proc, send)
        return {"version": tag, "format": "GGUF Q4_K_M", **score(timings, peak)}
    finally:
        proc.terminate()
        proc.wait(timeout=30)


def bench_in_process(work, runtime, packages, model_arg, fmt):
    """GPT4All and Transformers run inside Python, so each gets its own venv and a worker process."""
    py = make_venv(work / f"venv-{runtime}")
    for spec in packages:
        subprocess.run([str(py), "-m", "pip", "install", "--quiet", "--disable-pip-version-check", *spec],
                       check=True, capture_output=True, timeout=1800)
    worker = ROOT / "bench" / "inference_worker.py"
    payload = json.dumps({"runtime": runtime, "model": model_arg, "settings": SETTINGS, "prompts": prompts()})
    proc = subprocess.Popen([str(py), str(worker)], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, text=True)
    timings = []
    version = None
    mem = PeakMemory(proc.pid)
    proc.stdin.write(payload)
    proc.stdin.close()
    # The worker prints one JSON line per event; memory is tracked once the warm-up is done.
    for line in proc.stdout:
        msg = json.loads(line)
        if msg["event"] == "version":
            version = msg["version"]
        elif msg["event"] == "measuring":
            mem.__enter__()
        elif msg["event"] == "run":
            timings.append({"start": msg["start"], "stamps": msg["stamps"]})
    err = proc.stderr.read()
    code = proc.wait()
    if mem._thread.is_alive():
        mem.__exit__()
    if code != 0:
        raise subprocess.CalledProcessError(code, "inference_worker", stderr=err)
    return {"version": version, "format": fmt, **score(timings, mem.mb)}


def bench_gpt4all(work, model):
    return bench_in_process(work, "gpt4all", [["gpt4all"]], str(model), "GGUF Q4_K_M")


def bench_transformers(work, _model):
    packages = [["torch", "--index-url", "https://download.pytorch.org/whl/cpu"], ["transformers"]]
    return bench_in_process(work, "transformers", packages, MODEL["hf"], "safetensors, full precision (float32)")


RUNTIMES = {
    "llama.cpp": ("ggml-org/llama.cpp", bench_llamacpp),
    "ollama": ("ollama/ollama", bench_ollama),
    "gpt4all": ("nomic-ai/gpt4all", bench_gpt4all),
    "transformers": ("huggingface/transformers", bench_transformers),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--only", nargs="*", choices=list(RUNTIMES))
    args = ap.parse_args()

    results = []
    with tempfile.TemporaryDirectory(prefix="lb-infer-") as tmp:
        work = Path(tmp)
        print("downloading the model ...", flush=True)
        model = download(MODEL["ggufUrl"], work / MODEL["gguf"])
        for name, (repo, fn) in RUNTIMES.items():
            if args.only and name not in args.only:
                continue
            print(f"measuring {name} ...", flush=True)
            row = {"repo": repo, "runtime": name}
            rt_work = work / name
            rt_work.mkdir()
            try:
                row.update(fn(rt_work, model))
                row["ok"] = True
            except Exception as err:  # record it and carry on with the next runtime
                row.update(ok=False, error=error_text(err))
            finally:
                shutil.rmtree(rt_work, ignore_errors=True)
            print(f"  {json.dumps(row)}", flush=True)
            results.append(row)

    write_json(args.out, {
        "kind": "inference",
        "measuredAt": now_iso(),
        "runner": runner_info(),
        "model": {k: MODEL[k] for k in ("name", "gguf", "hf")},
        "settings": SETTINGS,
        "question": QUESTION,
        "results": results,
    })
    failed = [r["runtime"] for r in results if not r["ok"]]
    print(f"done: {len(results) - len(failed)} measured, {len(failed)} failed {failed or ''}")


if __name__ == "__main__":
    sys.exit(main())
