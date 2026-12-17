"""Plays a set of games with the Python rules and saves every tick, so parity.test.ts can replay the
same games through lib/pong.ts and check that every number matches.

    python make_parity.py            # writes parity.json
"""
import json
import os

import export
import players
import pong

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = ["x", "y", "vx", "vy", "you", "them", "scoreYou", "scoreThem", "rallyHits", "serves", "over"]


def perfect(offset):
    """A player who always meets the ball, `offset` units from the paddle's middle."""
    return lambda g, seen: g.y - pong.PADDLE_H / 2 + offset


def cases():
    out = []
    # Simulated people from levels.json. The beginner plays two games from one seeded stream, as in
    # the fairness test. (Kept to a few games so the file stays small.)
    for name, level, seed, n in [("average", players.AVERAGE, 20261217, 1), ("beginner", players.BEGINNER, 7, 2),
                                 ("good", players.GOOD, 99, 1)]:
        random = players.seeded(seed)
        for k in range(n):
            out.append(dict(name=f"{name} player, game {k + 1}", player=dict(kind="sim", seed=seed, game=k, **level),
                            make=lambda r=random, lv=level: players.SimPlayer(r, **lv)))
    # A perfect player hitting with the very end of the paddle: the steepest bounces.
    out.append(dict(name="perfect player, offset 41", player=dict(kind="perfect", offset=41), make=lambda: perfect(41)))
    # The website's agent (weights.json) on the right paddle, against an average and a good player. Its
    # move on every tick is saved, so TypeScript can replay it with step(game, yourTop, theirMove).
    for name, level, seed in [("average", players.AVERAGE, 11), ("good", players.GOOD, 12)]:
        out.append(dict(name=f"agent vs {name} player", player=dict(kind="sim", seed=seed, game=0, **level),
                        make=lambda sd=seed, lv=level: players.SimPlayer(players.seeded(sd), **lv), agent=True))
    return out


def recording(moves):
    """The right paddle played by the website's agent, noting each move."""
    with open(os.path.join(HERE, "weights.json")) as f:
        net = export.net_from_doc(json.load(f))

    def right(g):
        m = players.MOVES[net.act(players.observe(g))]
        moves.append(m)
        return m
    return right


if __name__ == "__main__":
    games = []
    for c in cases():
        trace, moves = [], []
        right = recording(moves) if c.get("agent") else None
        g = players.play_game(c["make"](), right=right, trace=trace)
        assert g.over, c["name"]
        game = dict(name=c["name"], player=c["player"], ticks=trace)
        if right:
            game["moves"] = moves
        games.append(game)
        print(f"{c['name']:<28} {len(trace):>6} ticks  {g.score_you}-{g.score_them}")
    with open(os.path.join(HERE, "parity.json"), "w") as f:
        json.dump(dict(state=STATE, games=games), f, separators=(",", ":"))
    print("wrote parity.json")
