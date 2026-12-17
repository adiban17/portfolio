"""Step 3: trains the agent with PPO (Stable-Baselines3) on the website's game, saving copies as it goes.

Network : 6 inputs -> 64 -> 64 -> 3 moves (tanh), with a separate 64 -> 64 value network for training
Copies  : at 50k, 100k, 200k, 300k and 400k steps, then every 500k. Each one is saved twice in
          <out>/checkpoints/: the Stable-Baselines3 file (steps_XXXXXXXX.zip) and just the policy
          weights (steps_XXXXXXXX.json), and joins the pool of earlier copies the agent plays against.

    python train.py                                   # the full run: 10M steps into checkpoints/
    python train.py --steps 200000 --out runs/trial   # a short trial to measure the speed
"""
import argparse, json, os, time

import torch
from stable_baselines3 import PPO
from stable_baselines3.common.callbacks import BaseCallback
from stable_baselines3.common.monitor import Monitor
from stable_baselines3.common.vec_env import SubprocVecEnv

import players
from env import PongEnv

SEED = 20261217
N_ENVS = 8
EARLY = [50_000, 100_000, 200_000, 300_000, 400_000]


def schedule(total):
    return [s for s in EARLY + list(range(500_000, total + 1, 500_000)) if s <= total]


def make_env():
    return Monitor(PongEnv(), info_keywords=("won", "opponent"))


class SaveCopies(BaseCallback):
    def __init__(self, folder, steps):
        super().__init__()
        self.folder, self.todo = folder, list(steps)
        self.start = time.time()

    def _on_step(self):
        if self.todo and self.num_timesteps >= self.todo[0]:
            n = self.todo.pop(0)
            net = players.net_from_sb3(self.model)
            path = os.path.join(self.folder, f"steps_{n:08d}")
            self.model.save(path + ".zip")
            with open(path + ".json", "w") as f:
                json.dump({k: v.tolist() for k, v in net.to_dict().items()}, f)
            self.training_env.env_method("add_copy", net.to_dict())
            eps = list(self.model.ep_info_buffer)
            won = sum(e["won"] for e in eps) / max(1, len(eps))
            secs = time.time() - self.start
            print(f"{n:>10,} steps  {secs:7.0f} s  {self.num_timesteps / secs:6.0f} steps/s  "
                  f"won {won:.0%} of the last {len(eps)} training games", flush=True)
        return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--steps", type=int, default=10_000_000)
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    folder = os.path.join(args.out, "checkpoints")
    os.makedirs(folder, exist_ok=True)
    torch.set_num_threads(1)

    env = SubprocVecEnv([make_env] * N_ENVS)
    model = PPO(
        "MlpPolicy", env, seed=SEED, device="cpu", verbose=0,
        policy_kwargs=dict(net_arch=dict(pi=[64, 64], vf=[64, 64])),
        learning_rate=3e-4,
        n_steps=2048 // N_ENVS,          # 2048 steps per update across the 8 games, as in the original
        batch_size=2048, n_epochs=10, gamma=0.99, gae_lambda=0.95, clip_range=0.2,
        ent_coef=0.01, vf_coef=0.5, max_grad_norm=0.5,
    )
    model.learn(total_timesteps=args.steps, callback=SaveCopies(folder, schedule(args.steps)))
    env.close()
    print("done")
