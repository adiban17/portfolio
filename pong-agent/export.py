"""Step 5: exports one saved copy for the website, with recorded moments of play to check the TypeScript against.

    python export.py --copy 10000000        # writes weights.json and moments.json

weights.json : { name, inputs, actions, activation, layers: [{ rows, cols, w, b }] }. w is rows x cols,
               row by row, and b is cols long, both float32 little-endian in base64: exact and small.
moments.json : 20 moments from a game against the average player: the game, the 6 inputs, the 3 outputs
               and the move. The outputs are worked out from weights.json as written, and
               lib/pong-agent.test.ts checks the TypeScript against them.
"""
import argparse, base64, json, os

import numpy as np

import players
import pong

N_MOMENTS = 20


def b64(a):
    return base64.b64encode(np.ascontiguousarray(a, dtype="<f4").tobytes()).decode("ascii")


def unb64(s, shape):
    return np.frombuffer(base64.b64decode(s), dtype="<f4").astype(np.float64).reshape(shape)


def weights_doc(net, name):
    w0, b0, w1, b1, w_out, b_out = net.layers
    return {
        "name": name,
        "inputs": players.INPUTS,
        "actions": [{"name": n, "move": m} for n, m in zip(players.ACTIONS, players.MOVES)],
        "activation": "tanh",
        "layers": [{"rows": int(w.shape[0]), "cols": int(w.shape[1]), "w": b64(w), "b": b64(b)}
                   for w, b in ((w0, b0), (w1, b1), (w_out, b_out))],
    }


def net_from_doc(doc):
    arrays = []
    for L in doc["layers"]:
        arrays += [unb64(L["w"], (L["rows"], L["cols"])), unb64(L["b"], (L["cols"],))]
    return players.Net(*arrays)


def moments(net, seed=players.EVAL_SEED):
    """Plays one game against the average player and picks 20 moments, spread through the game,
    with each of the three moves represented when it can be."""
    observe = players.observe
    player = players.SimPlayer(players.seeded(seed), **players.AVERAGE)
    g = pong.new_game()
    seen, ticks = [], []
    for t in range(players.EVAL_MAX_TICKS):
        if g.over:
            break
        seen.append(g.y)
        if len(seen) > 60:
            seen.pop(0)
        obs = observe(g)
        out = net.outputs(obs)
        a = int(np.argmax(out))
        ticks.append(dict(tick=t, ball=dict(x=g.x, y=g.y, vx=g.vx, vy=g.vy), own_paddle=g.them, other_paddle=g.you,
                          score=dict(agent=g.score_them, other=g.score_you), inputs=obs.tolist(),
                          outputs=out.tolist(), action=a, chose=players.ACTIONS[a]))
        pong.step(g, player(g, seen), players.MOVES[a], None)
    by_action = [[m for m in ticks if m["action"] == a] for a in range(3)]
    share = [N_MOMENTS // 3 + (1 if a < N_MOMENTS % 3 else 0) for a in range(3)]
    picked = []
    for a in range(3):
        c = by_action[a]
        k = min(share[a], len(c))
        picked += [c[int(i)] for i in np.linspace(0, len(c) - 1, k)] if k else []
    rest = [m for m in ticks if m not in picked]
    while len(picked) < N_MOMENTS and rest:                     # if a move is rare, fill evenly from the rest
        picked.append(rest.pop(len(rest) // 2))
    return sorted(picked, key=lambda m: m["tick"]), len(ticks), pong.winner(g)


def copy_net(steps, folder):
    with open(os.path.join(folder, f"steps_{steps:08d}.json")) as f:
        return players.Net.from_dict(json.load(f))


def write(path, doc, **kw):
    with open(path, "w") as f:
        json.dump(doc, f, **kw)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--copy", type=int, required=True, help="training steps of the saved copy, e.g. 10000000")
    ap.add_argument("--checkpoints", default="checkpoints")
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    doc = weights_doc(copy_net(args.copy, args.checkpoints), f"Copy at {args.copy:,} steps")
    write(os.path.join(args.out, "weights.json"), doc, separators=(",", ":"))
    ms, length, won = moments(net_from_doc(doc))
    write(os.path.join(args.out, "moments.json"), dict(copy=args.copy, opponent="average", seed=players.EVAL_SEED,
          game_ticks=length, game_winner="agent" if won == "them" else "other", moments=ms), indent=1)
    size = os.path.getsize(os.path.join(args.out, "weights.json"))
    print(f"wrote weights.json ({size / 1024:.0f} KB) and moments.json ({len(ms)} moments) for the copy at {args.copy:,} steps")
