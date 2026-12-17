"""Step 1: how the old agent (trained in January 2026 on its own rules) does on the website's rules.

It plays the right paddle against the simulated players, 300 games each, always taking its most
likely move. The table is mirrored and scaled into the frame it learned in: an 800 x 400 table
with its paddle on the left, inputs [ball x, ball y, x-speed, y-speed, own paddle, other paddle],
positions divided by 800 or 400, speeds by 10, paddles by their centres. Its paddle moves 6 units
a tick, which is its old 10 pixels scaled from a 400-high table to a 240-high one.

    python old_agent.py --weights "<path to the old Deployment/ai_brain.npz>"     # writes old_agent.json
"""
import argparse, hashlib, json
from multiprocessing import Pool

import numpy as np

import players
import pong

OLD_W, OLD_H, OLD_TOP = 800, 400, 10


def observe_old(g):
    """The website's game, flipped left to right and scaled into the old agent's 800 x 400 frame."""
    sx, sy = OLD_W / pong.TABLE_W, OLD_H / pong.TABLE_H
    return np.array([
        1 - g.x / pong.TABLE_W,
        g.y / pong.TABLE_H,
        -g.vx * sx / OLD_TOP,
        g.vy * sy / OLD_TOP,
        (g.them + pong.PADDLE_H / 2) / pong.TABLE_H,
        (g.you + pong.PADDLE_H / 2) / pong.TABLE_H,
    ], dtype=np.float64)


class OldRight:
    """The old agent on the right paddle. Its actions are 0 stay, 1 up, 2 down, the same order as the new one."""

    def __init__(self, net):
        self.net = net

    def __call__(self, g):
        return players.MOVES[self.net.act(observe_old(g))]


def load(path):
    d = np.load(path)
    return players.Net(d["w0"], d["b0"], d["w1"], d["b1"], d["w_out"], d["b_out"])


def run(job):
    path, level = job
    return level, players.match(OldRight(load(path)), level)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--weights", required=True, help="the old agent's ai_brain.npz (read only)")
    args = ap.parse_args()
    sha = hashlib.sha256(open(args.weights, "rb").read()).hexdigest()
    levels = ["beginner", "average", "good"]
    with Pool(3) as pool:
        res = dict(pool.map(run, [(args.weights, lv) for lv in levels]))
    for lv in levels:
        print(f"old agent vs {lv:<8} won {res[lv][0]:>3} of 300  ({res[lv][1]} unfinished)")
    json.dump(dict(weights_sha256=sha, games=300, seed=players.EVAL_SEED, max_ticks=players.EVAL_MAX_TICKS,
                   wins={lv: res[lv][0] for lv in levels}, unfinished={lv: res[lv][1] for lv in levels}),
              open("old_agent.json", "w"), indent=1)
    print("wrote old_agent.json")
