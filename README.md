# Aditya Banerjee

My portfolio: what I've built in machine learning and AI engineering, where I've worked, and what I'm doing now.

**Live:** https://aditya-banerjee.vercel.app

## What's interesting in it

- **The hero reads your handwriting.** My name is the output layer of a real neural network (196 → 16 → 12 → 6, 3,434 numbers) that runs in your browser. Draw an A, D, I, T or Y on the pad and watch it decide. I trained it in Python, stored the weights as 8-bit numbers, and the TypeScript version has to match the Python answers on a set of test drawings to within 0.001.
- **You can play my ping pong agent.** It learned with PPO on an exact Python copy of the site's own game rules, so it plays the same game you do. A test replays saved games in both languages and checks they agree. In the browser it's a small 6 → 64 → 64 → 3 network.
- **Cards open into their pages.** A full-colour layer grows out of the card you click, keeping its shape and colour, and the new page arrives underneath it. Each one is still a real link, so new tabs, Back and screen readers work as normal.
- **It works for everyone.** Mouse, finger and keyboard all work, anything that moves can be paused, and with reduced motion everything starts still.
- **Words live in one place.** All text, numbers and links are typed in `content/`. Anything unfinished (a TODO, or text in square brackets) is hidden rather than shown, and the tests check that.

## Built with

Next.js (App Router), TypeScript, Tailwind, Vitest, hosted on Vercel. Python, NumPy and scikit-learn for the letter network; Gymnasium, Stable-Baselines3 and PyTorch for the ping pong agent.

## Running it

I use Node 24.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Before I ship anything:

```bash
npm run lint
npm test
npm run build
```

### Where things are

- `app/`: the pages (`/`, `/projects`, `/projects/[slug]`, `/experience`, `/resume`, `/now`) and the 404 page
- `components/`: shared parts, with each project's interactive piece in `components/projects/`
- `content/`: every word, number and link on the site
- `lib/`: the logic, with tests next to it (the letter network, the ping pong rules, the grid maths)
- `letter-net/` and `pong-agent/`: the Python that trains the two networks

### Updating the résumé

Replace `public/Aditya-Banerjee-Resume.pdf`, then run `npm run resume` to redraw the preview image (it uses macOS's own PDF tools). The text version that phones see is in `content/resume.ts`; change it to match the PDF.

## Retraining the letter network

Everything runs from `letter-net/`.

```bash
cd letter-net
npm install                  # downloads the handwriting fonts
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python train_letters.py
```

This rewrites `weights.json` (the network) and `fixtures.json` (test drawings with the answers the site has to give). `npm test` then checks the site agrees.

## Retraining the ping pong agent

Everything runs from `pong-agent/`.

```bash
cd pong-agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python train.py                         # 10M steps, about 11 minutes on an M1
python evaluate.py                      # tests every saved copy
python export.py --copy 10000000        # writes the site's weights.json
```

Everything uses fixed seeds, so the same commands give the same numbers. `pong-agent/README.md` has every step, including tuning the simulated players and the rules check.
