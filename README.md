# Aditya Banerjee

My portfolio: the things I've built in machine learning and AI engineering, where I've worked and what I'm doing now. The home page will have a small neural network that reads letters you draw, running in the browser.

## Tools

- Next.js (App Router) and TypeScript
- Tailwind for styles
- Vitest for tests
- Python, NumPy and scikit-learn to train the letter network
- Vercel for hosting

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

## Retraining the letter network

It's a 196 → 16 → 12 → 6 network that tells apart A, D, I, T, Y and "something else". The training script is in `letter-net/`, and everything below runs from that folder.

```bash
cd letter-net
npm install                  # downloads the handwriting fonts
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python train_letters.py
```

This rewrites `weights.json` (the network) and `fixtures.json` (test drawings with the answers the site's code should give).
