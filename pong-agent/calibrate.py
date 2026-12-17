"""Tunes the beginner and good players the agent is tested against, and writes levels.json.

They are the same kind of player as the average player in lib/pong.test.ts (reacts 15 ticks late,
aims up to 16 units off, moves at most 9 a tick), scaled by one number s:
    delay = 15 s,  aim error = 16 s,  top speed = 9 / s      (rounded)
s is chosen so that, against the stand-in on the website's rules, a beginner wins about 20% of
1000 games and a good player about 80%. parity.test.ts checks the same rates in TypeScript with
different random numbers.

    python calibrate.py
"""
import json
from multiprocessing import Pool

import players
import pong

SEED = 4242            # parity.test.ts checks with another seed (20261217)
GAMES = 1000
TARGETS = {"beginner": 0.20, "good": 0.80}


def level(s):
    return dict(delay=round(15 * s), error=round(16 * s), speed=round(9 / s))


def win_rate(lv):
    random = players.seeded(SEED)
    won = sum(pong.winner(players.play_game(players.SimPlayer(random, **lv))) == "you" for _ in range(GAMES))
    return won / GAMES


if __name__ == "__main__":
    scales = [round(0.6 + 0.02 * i, 2) for i in range(46)]          # 0.60 to 1.50
    levels = []
    for s in scales:
        lv = level(s)
        if lv not in levels:
            levels.append(lv)
    with Pool(8) as pool:
        rates = pool.map(win_rate, levels)
    for lv, r in zip(levels, rates):
        print(f"delay {lv['delay']:>2}  error {lv['error']:>2}  speed {lv['speed']:>2}  wins {r:.1%}")
    out = {"average": dict(delay=15, error=16, speed=9)}
    measured = {}
    for name, target in TARGETS.items():
        best = min(range(len(levels)), key=lambda i: abs(rates[i] - target))
        out[name] = levels[best]
        measured[name] = rates[best]
    out = {k: out[k] for k in ("beginner", "average", "good")}
    with open("levels.json", "w") as f:
        json.dump(out, f, indent=1)
    for name, lv in out.items():
        print(name, lv, f"wins {measured.get(name, win_rate(lv)):.1%} of {GAMES} against the stand-in")
    print("wrote levels.json")
