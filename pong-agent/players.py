"""Everyone who can hold the left paddle, plus the network maths the agent uses.

A player is called once a tick with the game and the ball's recent heights (newest last, at most
60), and returns where it wants the left paddle's top edge, exactly like `Player` in lib/pong.test.ts.
"""
import json
import os

import numpy as np

import pong

# ---------------------------------------------------------------- seeded random numbers
def seeded(seed):
    """mulberry32, the same small seeded generator as lib/pong.test.ts, bit for bit."""
    a = seed & 0xFFFFFFFF

    def random():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return random


# ---------------------------------------------------------------- simulated people
# Reaction delay (ticks), how far off they aim (up to, in units) and top speed (units a tick).
# AVERAGE is the average player from lib/pong.test.ts. BEGINNER and GOOD are written to
# levels.json by calibrate.py, to win about 20% and 80% of games against the stand-in.
AVERAGE = dict(delay=15, error=16, speed=9)
try:
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "levels.json")) as _f:
        LEVELS = json.load(_f)
except FileNotFoundError:                       # before calibrate.py has run
    LEVELS = {"average": AVERAGE}
BEGINNER, GOOD = LEVELS.get("beginner"), LEVELS.get("good")


class SimPlayer:
    """averagePlayer from lib/pong.test.ts: reacts `delay` ticks late, aims up to `error` off
    (chosen fresh each time the ball changes direction) and moves at most `speed` a tick."""

    def __init__(self, random, delay=15, error=16, speed=9):
        self.random, self.delay, self.error, self.speed = random, delay, error, speed
        self.offset = 0
        self.direction = 0

    def __call__(self, g, seen):
        d = (g.vx > 0) - (g.vx < 0)
        if d != self.direction:
            self.direction = d
            self.offset = (self.random() * 2 - 1) * self.error
        y = seen[max(0, len(seen) - 1 - self.delay)]
        target = y - pong.PADDLE_H / 2 + self.offset
        return g.you + max(-self.speed, min(self.speed, target - g.you))


class StandInLeft:
    """The stand-in from lib/pong.ts, moved to the left paddle (without the 16-hit limit)."""

    def __call__(self, g, seen):
        target = pong.stand_in_target(g.y, g.them)
        return g.you + max(-pong.STAND_IN_SPEED, min(pong.STAND_IN_SPEED, target - g.you))


# ---------------------------------------------------------------- people who anticipate
# Reaction time (ticks), aim error base (units) and top speed (units a tick).
TOUGH = {
    "casual": dict(react=20, base=22, speed=10),
    "steady": dict(react=15, base=18, speed=12),
    "sharp": dict(react=12, base=15, speed=15),
}


def arrival(x, y, vx, vy):
    """Where the ball, moving left, will be when it crosses the left paddle's face: played forward
    tick by tick with the real wall rule, so bounces off the top and bottom count."""
    if vx >= 0:
        return None
    while True:
        x += vx
        y += vy
        if y < pong.BALL_RADIUS:
            y = pong.BALL_RADIUS
            vy = abs(vy)
        elif y > pong.TABLE_H - pong.BALL_RADIUS:
            y = pong.TABLE_H - pong.BALL_RADIUS
            vy = -abs(vy)
        if x < pong.YOUR_FACE:
            return y


class Anticipator:
    """A player who reads the ball. When it turns towards them they wait `react` ticks, work out
    where it will arrive (bounces included) and move there, at most `speed` a tick. Their aim is off
    by a random amount up to +/- base x ball speed / 6, drawn once each time. While the ball is
    going away they drift back to the middle."""

    MIDDLE = pong.START_YOU                     # paddle top when centred: (240 - 64) / 2

    def __init__(self, random, react=15, base=18, speed=12):
        self.random, self.react, self.base, self.speed = random, react, base, speed
        self.direction = 0
        self.wait = 0
        self.target = None

    def _towards(self, g, target):
        return g.you + max(-self.speed, min(self.speed, target - g.you))

    def __call__(self, g, seen):
        d = (g.vx > 0) - (g.vx < 0)
        if d != self.direction:
            self.direction = d
            self.wait, self.target = (self.react, None) if d < 0 else (0, None)
        if d > 0:                                   # going away: back to the middle
            return self._towards(g, self.MIDDLE)
        if self.wait > 0:                           # still reacting: hold
            self.wait -= 1
            return g.you
        if self.target is None:
            y = arrival(g.x, g.y, g.vx, g.vy)
            spread = self.base * np.hypot(g.vx, g.vy) / 6
            self.target = y - pong.PADDLE_H / 2 + (self.random() * 2 - 1) * spread
        return self._towards(g, self.target)


# ---------------------------------------------------------------- the agent's view and its network
X_SCALE, Y_SCALE, VX_SCALE = pong.TABLE_W, pong.TABLE_H, pong.TOP_SPEED
# The fastest the ball can move up or down: hit at the very end of a paddle, (32 + 10) / 5.
VY_SCALE = (pong.PADDLE_H / 2 + pong.BALL_RADIUS) / pong.ANGLE_DIVISOR
PADDLE_SCALE = pong.PADDLE_MAX
INPUTS = ["ball x", "ball y", "ball x-speed", "ball y-speed", "own paddle top", "other paddle top"]
ACTIONS = ["stay", "up", "down"]
MOVES = (0, -pong.AGENT_STEP, pong.AGENT_STEP)


def observe(g):
    """What the agent (right paddle) sees: 6 numbers, roughly 0 to 1 for positions and -1 to 1 for speeds."""
    return np.array([g.x / X_SCALE, g.y / Y_SCALE, g.vx / VX_SCALE, g.vy / VY_SCALE,
                     g.them / PADDLE_SCALE, g.you / PADDLE_SCALE], dtype=np.float64)


def observe_mirrored(g):
    """The same view for a copy of the agent playing on the left: the table flipped left to right."""
    return np.array([(pong.TABLE_W - g.x) / X_SCALE, g.y / Y_SCALE, -g.vx / VX_SCALE, g.vy / VY_SCALE,
                     g.you / PADDLE_SCALE, g.them / PADDLE_SCALE], dtype=np.float64)


class Net:
    """The policy network as plain numpy: tanh(x W0 + b0) -> tanh(. W1 + b1) -> . Wout + bout."""

    def __init__(self, w0, b0, w1, b1, w_out, b_out):
        self.layers = [np.asarray(a, dtype=np.float64) for a in (w0, b0, w1, b1, w_out, b_out)]

    @classmethod
    def from_dict(cls, d):
        return cls(*(d[k] for k in ("w0", "b0", "w1", "b1", "w_out", "b_out")))

    def to_dict(self):
        return dict(zip(("w0", "b0", "w1", "b1", "w_out", "b_out"), self.layers))

    def outputs(self, obs):
        w0, b0, w1, b1, w_out, b_out = self.layers
        h = np.tanh(obs @ w0 + b0)
        h = np.tanh(h @ w1 + b1)
        return h @ w_out + b_out

    def act(self, obs):
        """The most likely move."""
        return int(np.argmax(self.outputs(obs)))


def net_from_sb3(model):
    """The policy half of a Stable-Baselines3 PPO model, as a Net."""
    p, a = model.policy.mlp_extractor.policy_net, model.policy.action_net
    get = lambda layer: (layer.weight.detach().cpu().numpy().T, layer.bias.detach().cpu().numpy())
    return Net(*get(p[0]), *get(p[2]), *get(a))


class CopyLeft:
    """An earlier copy of the agent holding the left paddle, taking its most likely move."""

    def __init__(self, net):
        self.net = net

    def __call__(self, g, seen):
        return g.you + MOVES[self.net.act(observe_mirrored(g))]


# ---------------------------------------------------------------- playing whole games
MAX_TICKS = 200_000


def play_game(player, right=None, rally_limit=pong.RALLY_LIMIT, start=pong.START_YOU, trace=None, max_ticks=MAX_TICKS,
              stats=None):
    """Plays one game, like playGame in lib/pong.test.ts. `right` is None for the stand-in, or a
    function from the game to a move (-6, 0 or 6) for the agent. Returns the finished game.
    If `stats` is a dict, adds the paddle hits and points played to stats["hits"] and stats["points"]."""
    g = pong.new_game(start)
    seen = []
    for _ in range(max_ticks):
        if g.over:
            break
        seen.append(g.y)
        if len(seen) > 60:
            seen.pop(0)
        your_top = player(g, seen)
        their_move = None if right is None else right(g)
        hit, point = pong.step(g, your_top, their_move, rally_limit if right is None else None)
        if stats is not None:
            stats["hits"] += hit is not None
            stats["points"] += point is not None
        if trace is not None:
            trace.append(g.state())
    return g


def agent_right(net):
    """The right paddle played by a network, taking its most likely move."""
    return lambda g: MOVES[net.act(observe(g))]


# ---------------------------------------------------------------- matches used for testing
EVAL_SEED = 20261217
# A test game still going after this many ticks (about 5.5 minutes of play) counts as not won.
EVAL_MAX_TICKS = 20_000


def make_player(level, random):
    """A simulated player by name: beginner, average or good (chase the ball late), or casual,
    steady or sharp (anticipate)."""
    if level in TOUGH:
        return Anticipator(random, **TOUGH[level])
    return SimPlayer(random, **LEVELS[level])


def match_stats(right, level, games=300, seed=EVAL_SEED):
    """`right` (a move function, see agent_right) against a simulated player.
    Game i uses random numbers seeded with seed + i, so every agent meets the same opponents.
    Returns games the right paddle won, games still unfinished after EVAL_MAX_TICKS, and the
    paddle hits and points played across all games."""
    out = {"won": 0, "unfinished": 0, "hits": 0, "points": 0}
    for i in range(games):
        g = play_game(make_player(level, seeded(seed + i)), right=right, max_ticks=EVAL_MAX_TICKS, stats=out)
        out["won"] += pong.winner(g) == "them"
        out["unfinished"] += not g.over
    return out


def match(right, level, games=300, seed=EVAL_SEED):
    """As match_stats, returning just (games won, games unfinished)."""
    m = match_stats(right, level, games, seed)
    return m["won"], m["unfinished"]
