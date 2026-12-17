"""Checks for the Python side.  Run with:  .venv/bin/python -m unittest"""
import glob, json, os, tempfile, unittest

import numpy as np

import env as env_module
import export
import players
import pong

HERE = os.path.dirname(os.path.abspath(__file__))


def read_json(path):
    with open(path) as f:
        return json.load(f)


def placed(**kw):
    g = pong.new_game()
    for k, v in kw.items():
        setattr(g, k, v)
    return g


class AgentPaddle(unittest.TestCase):
    def test_moves_six_a_tick_and_stays_on_the_table(self):
        g = placed(x=480, vx=6, vy=0, them=100)
        pong.step(g, 88, -6, None)
        self.assertEqual(g.them, 94)
        pong.step(g, 88, 6, None)
        self.assertEqual(g.them, 100)
        g = placed(x=480, vx=6, vy=0, them=2)
        pong.step(g, 88, -6, None)
        self.assertEqual(g.them, 0)

    def test_never_gives_up_after_16_hits(self):
        g = placed(x=pong.THEIR_FACE - 4, y=120, vx=10, vy=0, them=88, rally_hits=40)
        hit, _ = pong.step(g, 88, 0, None)
        self.assertEqual(hit, "them")
        self.assertLess(g.vx, 0)

    def test_stand_in_still_gives_up_when_asked(self):
        g = placed(x=pong.THEIR_FACE - 4, y=120, vx=10, vy=0, them=88, rally_hits=16)
        hit, _ = pong.step(g, 88)
        self.assertIsNone(hit)


class View(unittest.TestCase):
    def test_a_copy_on_the_left_sees_the_table_flipped(self):
        g = placed(x=300.5, y=77.25, vx=-8.4, vy=3.2, you=40, them=150)
        flipped = placed(x=pong.TABLE_W - 300.5, y=77.25, vx=8.4, vy=3.2, you=150, them=40)
        np.testing.assert_allclose(players.observe_mirrored(g), players.observe(flipped))

    def test_inputs_stay_in_range_over_whole_games(self):
        lo, hi = np.full(6, np.inf), np.full(6, -np.inf)
        for i in range(30):
            g = pong.new_game()
            p = players.SimPlayer(players.seeded(i), **players.AVERAGE)
            rng = np.random.default_rng(i)
            seen = []
            while not g.over:
                seen.append(g.y)
                seen = seen[-60:]
                pong.step(g, p(g, seen), players.MOVES[rng.integers(3)], None)
                o = players.observe(g)
                lo, hi = np.minimum(lo, o), np.maximum(hi, o)
        self.assertTrue(np.all(lo >= -1.05) and np.all(hi <= 1.05), (lo, hi))

    def test_the_two_sides_of_the_table_are_mirror_images(self):
        self.assertEqual(pong.TABLE_W - pong.YOUR_FACE, pong.THEIR_FACE)


class Rewards(unittest.TestCase):
    def setUp(self):
        self.e = env_module.PongEnv()
        self.e.reset(seed=1)
        self.e.opponent = lambda g, seen: g.you          # the left paddle stands still

    def test_returning_the_ball_earns_a_little(self):
        self.e.game = placed(x=pong.THEIR_FACE - 4, y=120, vx=10, vy=0, them=88)
        _, r, *_ = self.e.step(0)
        self.assertAlmostEqual(r, 0.1)

    def test_losing_a_point(self):
        self.e.game = placed(x=pong.TABLE_W + 19, y=120, vx=6, vy=0, them=0)
        _, r, *_ = self.e.step(0)
        self.assertEqual(r, -1.0)

    def test_winning_a_point(self):
        self.e.game = placed(x=-19, y=120, vx=-6, vy=0, you=176)
        _, r, *_ = self.e.step(0)
        self.assertEqual(r, 1.0)


def any_copy():
    found = sorted(glob.glob(os.path.join(HERE, "checkpoints", "steps_*.zip"))) or \
        sorted(glob.glob(os.path.join(HERE, "runs", "*", "checkpoints", "steps_*.zip")))
    return found[-1] if found else None


@unittest.skipIf(any_copy() is None, "no saved copy yet: run train.py first")
class SavedCopies(unittest.TestCase):
    def test_numpy_maths_picks_the_same_move_as_stable_baselines3(self):
        from stable_baselines3 import PPO
        path = any_copy()
        model = PPO.load(path, device="cpu")
        net = players.Net.from_dict(read_json(path.replace(".zip", ".json")))
        obs = []
        g = pong.new_game()
        p = players.SimPlayer(players.seeded(3), **players.AVERAGE)
        seen = []
        while not g.over and len(obs) < 5000:
            seen.append(g.y)
            seen = seen[-60:]
            o = players.observe(g)
            obs.append(o)
            pong.step(g, p(g, seen), players.MOVES[net.act(o)], None)
        obs = np.array(obs)
        sb3, _ = model.predict(obs.astype(np.float32), deterministic=True)
        ours = np.array([net.act(o) for o in obs])
        self.assertEqual(int((sb3 != ours).sum()), 0)

    def test_export_reads_back_and_picks_the_same_moves(self):
        path = any_copy()
        steps = int(os.path.basename(path)[6:14])
        net = players.Net.from_dict(read_json(path.replace(".zip", ".json")))
        doc = export.weights_doc(net, steps)
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "weights.json")
            with open(p, "w") as f:
                json.dump(doc, f)
            back = export.net_from_doc(read_json(p))
        ms, _, _ = export.moments(back)
        self.assertEqual(len(ms), export.N_MOMENTS)
        self.assertEqual({m["action"] for m in ms}, {0, 1, 2})
        for m in ms:
            self.assertEqual(net.act(np.array(m["inputs"])), m["action"])


if __name__ == "__main__":
    unittest.main()
