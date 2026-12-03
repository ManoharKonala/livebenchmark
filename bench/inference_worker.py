"""Runs one in-process runtime (GPT4All or Transformers) for inference_bench.py.

Reads {runtime, model, settings, prompts} as JSON on stdin and prints one JSON line per event:
version, measuring (warm-up done), and run (start time and one timestamp per generated token).
"""
import json
import sys
import time
from importlib.metadata import version


def emit(**msg):
    print(json.dumps(msg), flush=True)


def gpt4all_runner(model_path, s):
    from pathlib import Path
    from gpt4all import GPT4All

    p = Path(model_path)
    m = GPT4All(p.name, model_path=str(p.parent), allow_download=False, device="cpu",
                n_threads=s["threads"], n_ctx=s["context"])

    def run(prompt):
        yield from m.generate(prompt, max_tokens=s["maxTokens"], temp=0, top_k=1, streaming=True)

    return version("gpt4all"), run


def transformers_runner(model_id, s):
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.generation.streamers import BaseStreamer

    torch.set_num_threads(s["threads"])
    tok = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=torch.float32)

    class Stamps(BaseStreamer):
        # The first put() is the prompt; every later put() is one new token.
        def __init__(self):
            self.calls = 0
            self.stamps = []

        def put(self, value):
            self.calls += 1
            if self.calls > 1:
                self.stamps.append(time.perf_counter())

        def end(self):
            pass

    def run(prompt):
        ids = tok(prompt, return_tensors="pt")
        st = Stamps()
        model.generate(**ids, max_new_tokens=s["maxTokens"], do_sample=False, streamer=st)
        yield from st.stamps

    return f"{version('transformers')} (torch {version('torch')})", run


def main():
    job = json.load(sys.stdin)
    s = job["settings"]
    make = gpt4all_runner if job["runtime"] == "gpt4all" else transformers_runner
    ver, run = make(job["model"], s)
    emit(event="version", version=ver)
    prompts = job["prompts"]
    for p in prompts[: s["warmup"]]:
        for _ in run(p):
            pass
    emit(event="measuring")
    for p in prompts[s["warmup"]:]:
        start = time.perf_counter()
        # Transformers yields stored timestamps; GPT4All yields tokens as they arrive, so stamp them here.
        stamps = [x if isinstance(x, float) else time.perf_counter() for x in run(p)]
        emit(event="run", start=start, stamps=stamps)


if __name__ == "__main__":
    main()
