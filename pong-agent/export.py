"""Step 5: exports one saved copy for the website, and records 20 moments of its play.

    python export.py --copy 2500000        # writes weights.json and moments.json

weights.json : the policy network (6 -> 64 -> 64 -> 3, tanh), the input order and scaling, the moves.
               Numbers are rounded to the float32 values the network was trained with.
moments.json : 20 moments from a game against the average player: what it saw (the game and the 6
               scaled inputs), its 3 outputs and the move it chose. The outputs are worked out from
               weights.json itself, so a TypeScript version can be checked against them.
"""
import argparse, json, os

import numpy as np

import players
import pong

N_MOMENTS = 20


def short(a):
    """float32 numbers written as briefly as they can be and still read back the same."""
    return np.vectorize(lambda v: float(str(np.float32(v))), otypes=[float])(a).tolist()


def weights_doc(net, steps):
    layers = net.to_dict()
    return {
        "copy": steps,
        "inputs": [{"name": n, "divide_by": s} for n, s in zip(players.INPUTS, (
            players.X_SCALE, players.Y_SCALE, players.VX_SCALE, players.VY_SCALE, players.PADDLE_SCALE, players.PADDLE_SCALE))],
        "actions": [{"name": n, "move": m} for n, m in zip(players.ACTIONS, players.MOVES)],
        "activation": "tanh",
        "layers": [{"w": short(layers[w]), "b": short(layers[b])} for w, b in (("w0", "b0"), ("w1", "b1"), ("w_out", "b_out"))],
    }


def net_from_doc(doc):
    (l0, l1, l2) = doc["layers"]
    return players.Net(l0["w"], l0["b"], l1["w"], l1["b"], l2["w"], l2["b"])


def moments(net, seed=players.EVAL_SEED):
    """Plays one game against the average player and picks 20 moments, spread through the game,
    with each of the three moves represented."""
    player = players.SimPlayer(players.seeded(seed), **players.AVERAGE)
    g = pong.new_game()
    seen, ticks = [], []
    for t in range(players.EVAL_MAX_TICKS):
        if g.over:
            break
        seen.append(g.y)
        if len(seen) > 60:
            seen.pop(0)
        obs = players.observe(g)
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


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--copy", type=int, required=True, help="training steps of the saved copy, e.g. 2500000")
    ap.add_argument("--checkpoints", default="checkpoints")
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    with open(os.path.join(args.checkpoints, f"steps_{args.copy:08d}.json")) as f:
        net = players.Net.from_dict(json.load(f))
    doc = weights_doc(net, args.copy)
    os.makedirs(args.out, exist_ok=True)
    with open(os.path.join(args.out, "weights.json"), "w") as f:
        json.dump(doc, f, separators=(",", ":"))
    exported = net_from_doc(doc)
    ms, length, won = moments(exported)
    with open(os.path.join(args.out, "moments.json"), "w") as f:
        json.dump(dict(copy=args.copy, opponent="average", seed=players.EVAL_SEED, game_ticks=length,
                       game_winner="agent" if won == "them" else "other", moments=ms), f, indent=1)
    n = sum(np.size(L["w"]) + np.size(L["b"]) for L in doc["layers"])
    print(f"wrote weights.json ({n:,} numbers) and moments.json ({len(ms)} moments) for the copy at {args.copy:,} steps")
