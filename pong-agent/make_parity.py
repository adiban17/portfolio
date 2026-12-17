"""Plays a set of games with the Python rules and saves every tick, so parity.test.ts can replay the
same games through lib/pong.ts and check that every number matches.

    python make_parity.py            # writes parity.json
"""
import json

import players
import pong

STATE = ["x", "y", "vx", "vy", "you", "them", "scoreYou", "scoreThem", "rallyHits", "serves", "over"]


def perfect(offset):
    """A player who always meets the ball, `offset` units from the paddle's middle."""
    return lambda g, seen: g.y - pong.PADDLE_H / 2 + offset


def cases():
    out = []
    # Simulated people from levels.json. The beginner plays two games from one seeded stream, as in
    # the fairness test. (Five games in all, so the file stays under 2 MB.)
    for name, level, seed, n in [("average", players.AVERAGE, 20261217, 1), ("beginner", players.BEGINNER, 7, 2),
                                 ("good", players.GOOD, 99, 1)]:
        random = players.seeded(seed)
        for k in range(n):
            out.append(dict(name=f"{name} player, game {k + 1}", player=dict(kind="sim", seed=seed, game=k, **level),
                            make=lambda r=random, lv=level: players.SimPlayer(r, **lv)))
    # A perfect player hitting with the very end of the paddle: the steepest bounces.
    out.append(dict(name="perfect player, offset 41", player=dict(kind="perfect", offset=41), make=lambda: perfect(41)))
    return out


if __name__ == "__main__":
    games = []
    for c in cases():
        trace = []
        g = players.play_game(c["make"](), trace=trace)
        assert g.over, c["name"]
        games.append(dict(name=c["name"], player=c["player"], ticks=trace))
        print(f"{c['name']:<28} {len(trace):>6} ticks  {g.score_you}-{g.score_them}")
    with open("parity.json", "w") as f:
        json.dump(dict(state=STATE, games=games), f, separators=(",", ":"))
    print("wrote parity.json")
