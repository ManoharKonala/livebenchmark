"""Merges the day's benchmark results into data/bench.json (METHODOLOGY.md, sections 2 and 3).

  python bench/publish.py <results dir>

Same rule as the leaderboard: a failed measurement never becomes a number. If a tool failed today but has an
earlier real result, that result is kept and marked stale; a whole missing job keeps its last section, marked stale.
"""
import json
import sys
from pathlib import Path

from common import ROOT, load_targets, now_iso, write_json

OUT = ROOT / "data" / "bench.json"
HISTORY_DAYS = 90


def load(path, fallback):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return fallback


def merge_rows(fresh, previous):
    prev_by_repo = {r["repo"]: r for r in (previous or {}).get("results", [])}
    rows = []
    for row in fresh["results"]:
        last = prev_by_repo.get(row["repo"])
        if not row["ok"] and last and last.get("ok"):
            rows.append({**last, "stale": True, "error": row["error"]})
        else:
            rows.append({**row, "stale": False})
    return rows


def history_point(kind, row, date):
    point = {"date": date, "version": row.get("version")}
    if kind == "inference":
        point.update(tokensPerSec=row["tokensPerSec"]["median"], firstTokenMs=row["firstTokenMs"]["median"],
                     peakMemoryMB=row["peakMemoryMB"])
    else:
        point.update(installMB=row["installMB"])
        timing = row.get("importMs") or row.get("startMs")
        point["ms"] = timing["median"] if timing else None
    return point


def main():
    results_dir = Path(sys.argv[1])
    previous = load(OUT, {})
    out = {"updatedAt": now_iso(), "notMeasured": load_targets()["notMeasured"]}
    history = previous.get("history", {"install": {}, "inference": {}})

    for kind in ("install", "inference"):
        fresh = load(results_dir / f"{kind}.json", None)
        if fresh is None:
            if previous.get(kind):
                out[kind] = {**previous[kind], "stale": True}
                print(f"{kind}: no results today, keeping the last ones (stale)")
            continue
        rows = merge_rows(fresh, previous.get(kind))
        out[kind] = {**fresh, "results": rows, "stale": False}
        date = fresh["measuredAt"][:10]
        for row in rows:
            if row["ok"] and not row["stale"]:
                points = [p for p in history[kind].get(row["repo"], []) if p["date"] != date]
                points.append(history_point(kind, row, date))
                history[kind][row["repo"]] = points[-HISTORY_DAYS:]
        ok = sum(1 for r in rows if r["ok"] and not r["stale"])
        print(f"{kind}: {ok} of {len(rows)} measured today")

    out["history"] = history
    write_json(OUT, out)
    print("wrote data/bench.json")


if __name__ == "__main__":
    main()
