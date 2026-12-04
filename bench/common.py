"""Shared helpers for the benchmark scripts. Standard library only, so the scripts run on a bare runner."""
import json
import os
import platform
import re
import shutil
import statistics
import subprocess
import sys
import tarfile
import time
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WINDOWS = os.name == "nt"


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def load_targets():
    return json.loads((ROOT / "bench" / "targets.json").read_text(encoding="utf-8"))


def runner_info():
    """What the numbers were measured on. Runners differ from day to day, so this is saved with every result."""
    cpu = platform.processor() or "unknown"
    mem_gb = None
    try:
        info = Path("/proc/cpuinfo").read_text()
        cpu = re.search(r"model name\s*:\s*(.+)", info).group(1).strip()
        mem_kb = int(re.search(r"MemTotal:\s*(\d+)", Path("/proc/meminfo").read_text()).group(1))
        mem_gb = round(mem_kb / 1024 / 1024, 1)
    except (OSError, AttributeError):
        pass
    return {
        "os": f"{platform.system()} {platform.release()}",
        "cpu": cpu,
        "cores": os.cpu_count(),
        "memoryGB": mem_gb,
        "python": platform.python_version(),
        "github": bool(os.environ.get("GITHUB_ACTIONS")),
    }


def summary(values, digits=1):
    """Median with the lowest and highest value, so the spread is visible next to the number."""
    if not values:
        return None
    return {
        "median": round(statistics.median(values), digits),
        "min": round(min(values), digits),
        "max": round(max(values), digits),
        "n": len(values),
    }


def timed_runs(cmd, runs=5, warmup=1, env=None):
    """Wall time in ms of running `cmd` to completion, after unmeasured warm-up runs."""
    times = []
    for i in range(warmup + runs):
        t0 = time.perf_counter()
        subprocess.run(cmd, check=True, capture_output=True, env=env, timeout=300)
        if i >= warmup:
            times.append((time.perf_counter() - t0) * 1000)
    return times


def dir_size_mb(path):
    total = 0
    for dirpath, _dirs, files in os.walk(path):
        for f in files:
            p = os.path.join(dirpath, f)
            if not os.path.islink(p):
                total += os.path.getsize(p)
    return total / 1024 / 1024


def github_json(url):
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "livebenchmark-bench"}
    if os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {os.environ['GITHUB_TOKEN']}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as res:
        return json.load(res)


def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "livebenchmark-bench"})
    with urllib.request.urlopen(req, timeout=120) as res, open(dest, "wb") as out:
        shutil.copyfileobj(res, out, length=1 << 20)
    return dest


def latest_release_asset(repo, pattern):
    """The newest published release that has an asset matching `pattern`, with its tag.

    Not simply /releases/latest: some projects mark a release without binaries as latest (llama.cpp did).
    """
    rx = re.compile(pattern)
    for rel in github_json(f"https://api.github.com/repos/{repo}/releases?per_page=30"):
        if rel.get("draft"):
            continue
        for asset in rel.get("assets", []):
            if rx.search(asset["name"]):
                return rel["tag_name"], asset
    raise RuntimeError(f"no asset matching {pattern} in the last 30 releases of {repo}")


def unpack(archive, dest):
    archive = Path(archive)
    dest.mkdir(parents=True, exist_ok=True)
    name = archive.name
    if name.endswith(".zip"):
        with zipfile.ZipFile(archive) as z:
            z.extractall(dest)
            # zipfile drops the executable bit; restore it from the stored Unix mode.
            for info in z.infolist():
                mode = info.external_attr >> 16
                if mode:
                    os.chmod(dest / info.filename, mode)
    elif name.endswith(".tar.zst"):
        subprocess.run(["tar", "--zstd", "-xf", str(archive), "-C", str(dest)], check=True)
    else:
        with tarfile.open(archive) as t:
            if sys.version_info >= (3, 12):
                t.extractall(dest, filter="tar")
            else:
                t.extractall(dest)


def find_file(root, name):
    for dirpath, _dirs, files in os.walk(root):
        if name in files:
            return Path(dirpath) / name
    raise FileNotFoundError(f"{name} not found under {root}")


def venv_python(venv):
    return Path(venv) / ("Scripts/python.exe" if WINDOWS else "bin/python")


def make_venv(path, python=sys.executable):
    subprocess.run([python, "-m", "venv", str(path)], check=True)
    return venv_python(path)


def error_text(err):
    """A short, single-line error for the results file (the full log stays in the workflow run).
    For a failed command, the lines that name the problem are kept, not just the last few."""
    if isinstance(err, subprocess.CalledProcessError):
        tail = err.stderr or err.stdout or b""
        tail = tail.decode(errors="replace") if isinstance(tail, bytes) else tail
        lines = [l.strip() for l in tail.splitlines() if l.strip()]
        key = re.compile(r"Failed to build|Failed building wheel|No matching distribution|requires a different Python|"
                         r"ResolutionImpossible|conflict|Error:|error:|ERROR:")
        picked = [l for l in lines if key.search(l) and "See above" not in l and "originates from a subprocess" not in l]
        return f"exit {err.returncode}: {' | '.join((picked or lines)[-3:])}"[:400]
    return f"{type(err).__name__}: {err}"[:400]


def write_json(path, data):
    Path(path).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
