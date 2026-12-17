"""Step 4: tests every saved copy against the beginner, average and good players, 300 games each,
always taking its most likely move. Every copy meets the same 300 opponents (same random numbers).
The old agent's row comes from old_agent.json.

    python evaluate.py                     # reads checkpoints/, writes results.json and results.md
"""
import argparse, glob, json, os, re
from multiprocessing import Pool

import players

LEVELS = ["beginner", "average", "good"]


def load_copy(path):
    with open(path) as f:
        return players.Net.from_dict(json.load(f))


def run(job):
    path, level = job
    return path, level, players.match(players.agent_right(load_copy(path)), level)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--checkpoints", default="checkpoints")
    args = ap.parse_args()
    paths = sorted(glob.glob(os.path.join(args.checkpoints, "steps_*.json")))
    with Pool(8) as pool:
        done = pool.map(run, [(p, lv) for p in paths for lv in LEVELS], chunksize=1)
    rows = {}
    for path, level, (won, unfinished) in done:
        steps = int(re.search(r"steps_(\d+)", path).group(1))
        row = rows.setdefault(steps, {"steps": steps, "wins": {}, "unfinished": {}})
        row["wins"][level], row["unfinished"][level] = won, unfinished
    rows = [rows[k] for k in sorted(rows)]
    old = json.load(open("old_agent.json")) if os.path.exists("old_agent.json") else None
    json.dump(dict(games=300, seed=players.EVAL_SEED, max_ticks=players.EVAL_MAX_TICKS, levels=players.LEVELS,
                   old_agent=old, copies=rows), open("results.json", "w"), indent=1)

    def cell(r, lv):
        u = r["unfinished"].get(lv, 0)
        return f"{r['wins'][lv]}" + (f" ({u} unfinished)" if u else "")

    lines = ["# Games won out of 300", "",
             "Agent on the right, always taking its most likely move. A game still going after "
             f"{players.EVAL_MAX_TICKS:,} ticks counts as not won.", "",
             "| Training steps | Beginner | Average | Good | All 900 |", "|---:|---:|---:|---:|---:|"]
    if old:
        lines.append(f"| Old agent (Jan 2026) | {cell(old, 'beginner')} | {cell(old, 'average')} | {cell(old, 'good')} "
                     f"| {sum(old['wins'].values())} |")
    for r in rows:
        lines.append(f"| {r['steps']:,} | {cell(r, 'beginner')} | {cell(r, 'average')} | {cell(r, 'good')} "
                     f"| {sum(r['wins'].values())} |")
    open("results.md", "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))
