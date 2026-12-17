"""Step 4: tests every saved copy against simulated players, 300 games each, always taking its most
likely move. Every copy meets the same 300 opponents (same random numbers).

    python evaluate.py                         # beginner, average, good -> results.json, results.md
    python evaluate.py --tough --old <npz>     # casual, steady, sharp, plus the old agent
                                               #   -> results_tough.json, results_tough.md
"""
import argparse, glob, json, os, re
from multiprocessing import Pool

import players

FIRST = ["beginner", "average", "good"]
TOUGH = ["casual", "steady", "sharp"]
OLD = "old"


def load_copy(path):
    with open(path) as f:
        return players.Net.from_dict(json.load(f))


def right_for(path):
    if path.endswith(".npz"):
        import old_agent
        return old_agent.OldRight(old_agent.load(path))
    return players.agent_right(load_copy(path))


def run(job):
    path, level = job
    return path, level, players.match_stats(right_for(path), level)


def steps_of(path):
    m = re.search(r"steps_(\d+)", path)
    return int(m.group(1)) if m else OLD


def first_table(rows, old):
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
    return lines


def tough_table(rows):
    def cells(r, lv):
        m = r[lv]
        won = f"{m['won']}" + (f" ({m['unfinished']} unfinished)" if m["unfinished"] else "")
        return f"{won} | {m['hits'] / max(1, m['points']):.1f}"

    lines = ["# Against players who anticipate: games won out of 300, and hits per point", "",
             "Hits per point counts every return in a rally, both paddles, divided by the points played. "
             "Agent on the right, always taking its most likely move. A game still going after "
             f"{players.EVAL_MAX_TICKS:,} ticks counts as not won.", "",
             "| Training steps | Casual won | Hits/point | Steady won | Hits/point | Sharp won | Hits/point |",
             "|---:|---:|---:|---:|---:|---:|---:|"]
    for r in rows:
        name = "Old agent (Jan 2026)" if r["steps"] == OLD else f"{r['steps']:,}"
        lines.append(f"| {name} | " + " | ".join(cells(r, lv) for lv in TOUGH) + " |")
    return lines


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--checkpoints", default="checkpoints")
    ap.add_argument("--tough", action="store_true", help="test against the players who anticipate")
    ap.add_argument("--old", help="the old agent's ai_brain.npz, to add it to the tough table (read only)")
    args = ap.parse_args()
    paths = sorted(glob.glob(os.path.join(args.checkpoints, "steps_*.json")))
    levels = TOUGH if args.tough else FIRST
    if args.tough and args.old:
        paths = [args.old] + paths
    with Pool(8) as pool:
        done = pool.map(run, [(p, lv) for p in paths for lv in levels], chunksize=1)

    if args.tough:
        rows = {}
        for path, level, m in done:
            rows.setdefault(steps_of(path), {"steps": steps_of(path)})[level] = m
        order = sorted(rows, key=lambda k: -1 if k == OLD else k)
        rows = [rows[k] for k in order]
        json.dump(dict(games=300, seed=players.EVAL_SEED, max_ticks=players.EVAL_MAX_TICKS, players=players.TOUGH,
                       rows=rows), open("results_tough.json", "w"), indent=1)
        lines = tough_table(rows)
        open("results_tough.md", "w").write("\n".join(lines) + "\n")
    else:
        rows = {}
        for path, level, m in done:
            steps = steps_of(path)
            row = rows.setdefault(steps, {"steps": steps, "wins": {}, "unfinished": {}})
            row["wins"][level], row["unfinished"][level] = m["won"], m["unfinished"]
        rows = [rows[k] for k in sorted(rows)]
        old = json.load(open("old_agent.json")) if os.path.exists("old_agent.json") else None
        json.dump(dict(games=300, seed=players.EVAL_SEED, max_ticks=players.EVAL_MAX_TICKS, levels=players.LEVELS,
                       old_agent=old, copies=rows), open("results.json", "w"), indent=1)
        lines = first_table(rows, old)
        open("results.md", "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))
