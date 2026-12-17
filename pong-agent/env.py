"""The Gymnasium environment the agent trains in: the website's game (pong.py), agent on the right.

Inputs  : ball x, ball y, ball x-speed, ball y-speed, own paddle top, other paddle top (see players.observe)
Actions : 0 stay, 1 up, 2 down (6 units a tick)
Reward  : +1 for winning a point, -1 for losing one, +0.1 each time it returns the ball. Nothing else.
Episode : one game to three, cut off after 20,000 ticks.

Each game it meets one opponent on the left, drawn at random:
  50%  a simulated person with a random reaction delay (2-30 ticks), aim error (0-32) and speed (5-12)
  20%  the stand-in from lib/pong.ts (without its 16-hit limit)
  30%  an earlier copy of itself (simulated people until the first copy exists)
"""
import gymnasium as gym
import numpy as np
from gymnasium import spaces

import players
import pong

HIT_REWARD = 0.1
MAX_TICKS = 20_000
SHARE_SIM, SHARE_STAND_IN = 0.5, 0.2          # the rest goes to earlier copies


class PongEnv(gym.Env):
    metadata = {"render_modes": []}

    def __init__(self):
        super().__init__()
        self.action_space = spaces.Discrete(3)
        self.observation_space = spaces.Box(-2.0, 2.0, shape=(6,), dtype=np.float32)
        self.copies = []
        self.opponent_kind = None

    # Called from train.py, through env_method, each time a copy is saved.
    def add_copy(self, weights):
        self.copies.append(players.Net.from_dict(weights))

    def _pick_opponent(self):
        r = self.np_random.random()
        if r < SHARE_SIM or (r >= SHARE_SIM + SHARE_STAND_IN and not self.copies):
            self.opponent_kind = "sim"
            return players.SimPlayer(self.np_random.random, delay=int(self.np_random.integers(2, 31)),
                                     error=float(self.np_random.uniform(0, 32)), speed=float(self.np_random.uniform(5, 12)))
        if r < SHARE_SIM + SHARE_STAND_IN:
            self.opponent_kind = "stand-in"
            return players.StandInLeft()
        self.opponent_kind = "copy"
        return players.CopyLeft(self.copies[int(self.np_random.integers(len(self.copies)))])

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.game = pong.new_game()
        self.opponent = self._pick_opponent()
        self.seen = []
        self.ticks = 0
        return players.observe(self.game).astype(np.float32), {}

    def step(self, action):
        g = self.game
        self.seen.append(g.y)
        if len(self.seen) > 60:
            self.seen.pop(0)
        your_top = self.opponent(g, self.seen)
        hit, point = pong.step(g, your_top, players.MOVES[int(action)], None)
        self.ticks += 1
        reward = HIT_REWARD if hit == "them" else 0.0
        if point == "them":
            reward += 1.0
        elif point == "you":
            reward -= 1.0
        terminated = g.over
        truncated = not terminated and self.ticks >= MAX_TICKS
        info = {}
        if terminated or truncated:
            info = {"won": pong.winner(g) == "them", "opponent": self.opponent_kind}
        return players.observe(g).astype(np.float32), reward, terminated, truncated, info
