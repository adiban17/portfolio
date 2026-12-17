# Ping pong agent

Trains the agent that plays the right paddle on the ping pong page, on an exact Python copy of the
website's own rules in `lib/pong.ts`.

## Set up

```bash
cd pong-agent
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
```

## Run, in order

| Step | Command | Writes |
|---|---|---|
| Tune the beginner and good players | `python calibrate.py` | `levels.json` |
| Save games for the rules check | `python make_parity.py` | `parity.json` (checked by `parity.test.ts` in `npm test`) |
| Test the old January 2026 agent | `python old_agent.py --weights <old ai_brain.npz>` | `old_agent.json` |
| Train (10M steps, about 12 minutes on an M1) | `python train.py` | `checkpoints/steps_*.zip` and `.json` |
| Test every saved copy | `python evaluate.py` | `results.json`, `results.md` |
| Export one copy for the website | `python export.py --copy <steps>` | `weights.json`, `moments.json` |
| Python checks | `python -m unittest` | |

Everything uses fixed seeds, so the same commands give the same numbers. `checkpoints/` and
`runs/` stay on this Mac (not in Git).

## Files

- `pong.py`: the rules, line for line from `lib/pong.ts`. The right paddle is moved either by the stand-in
  or by the agent (6 units a tick, never gives up).
- `players.py`: simulated people (the average player from `lib/pong.test.ts`, plus a beginner and a good
  player), the stand-in on the left, earlier copies of the agent, and the network maths in numpy.
- `env.py`: the Gymnasium environment: inputs, moves, rewards and the mix of opponents.
