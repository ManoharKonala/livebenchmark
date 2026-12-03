"""Install and startup benchmark (METHODOLOGY.md, section 2).

Every tool is measured one after another on the same machine:
  python bench/install_bench.py --out install.json [--only <repo or pip name> ...]
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from common import (
    dir_size_mb, download, error_text, find_file, latest_release_asset, load_targets, make_venv, now_iso,
    runner_info, summary, timed_runs, unpack, venv_python, write_json,
)

PIP = ["-m", "pip", "install", "--no-cache-dir", "--disable-pip-version-check", "--quiet"]


def pip_count(py):
    out = subprocess.run([py, "-m", "pip", "list", "--format=json", "--disable-pip-version-check"],
                         check=True, capture_output=True, text=True).stdout
    return len(json.loads(out))


def measure_package(target, work, baseline):
    venv = work / "venv"
    py = make_venv(venv)
    try:
        t0 = time.perf_counter()
        subprocess.run([py, *PIP, target["pip"]], check=True, capture_output=True, timeout=1800)
        install_sec = time.perf_counter() - t0
        version = subprocess.run(
            [py, "-c", f"import importlib.metadata as m; print(m.version({target['pip']!r}))"],
            check=True, capture_output=True, text=True).stdout.strip()
        startup = timed_runs([py, "-c", "pass"])
        imports = timed_runs([py, "-c", f"import {target['module']}"])
        base_ms = summary(startup)["median"]
        return {
            "version": version,
            "installSec": round(install_sec, 1),
            "installMB": round(dir_size_mb(venv) - baseline["sizeMB"], 1),
            "packages": pip_count(py) - baseline["packages"],
            "importMs": summary([t - base_ms for t in imports]),
        }
    finally:
        shutil.rmtree(venv, ignore_errors=True)


def measure_program(target, work):
    tag, asset = latest_release_asset(target["repo"], target["asset"])
    archive = download(asset["browser_download_url"], work / asset["name"])
    unpacked = work / "unpacked"
    try:
        unpack(archive, unpacked)
        archive.unlink()
        binary = find_file(unpacked, target["binary"])
        env = {"LD_LIBRARY_PATH": str(binary.parent), "PATH": "/usr/bin:/bin", "HOME": str(work)}
        start = timed_runs([str(binary), *target["args"]], env=env)
        return {
            "version": tag,
            "asset": asset["name"],
            "downloadMB": round(asset["size"] / 1024 / 1024, 1),
            "installMB": round(dir_size_mb(unpacked), 1),
            "startMs": summary(start),
        }
    finally:
        shutil.rmtree(unpacked, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--only", nargs="*", help="measure only these repos or pip names")
    args = ap.parse_args()
    targets = load_targets()
    wanted = lambda t: not args.only or t["repo"] in args.only or t.get("pip") in args.only

    results = []
    with tempfile.TemporaryDirectory(prefix="lb-install-") as tmp:
        work = Path(tmp)
        base_venv = work / "baseline"
        base_py = make_venv(base_venv)
        baseline = {"sizeMB": dir_size_mb(base_venv), "packages": pip_count(base_py)}
        shutil.rmtree(base_venv)

        for kind, items in (("package", targets["packages"]), ("program", targets["programs"])):
            for t in filter(wanted, items):
                print(f"measuring {t['repo']} ...", flush=True)
                row = {"repo": t["repo"], "kind": kind, "name": t.get("pip") or t["binary"]}
                try:
                    row.update(measure_package(t, work, baseline) if kind == "package" else measure_program(t, work))
                    row["ok"] = True
                except Exception as err:  # one broken tool must not stop the others
                    row.update(ok=False, error=error_text(err))
                print(f"  {json.dumps(row)}", flush=True)
                results.append(row)

    write_json(args.out, {
        "kind": "install",
        "measuredAt": now_iso(),
        "runner": runner_info(),
        "results": results,
    })
    failed = [r["repo"] for r in results if not r["ok"]]
    print(f"done: {len(results) - len(failed)} measured, {len(failed)} failed {failed or ''}")


if __name__ == "__main__":
    sys.exit(main())
