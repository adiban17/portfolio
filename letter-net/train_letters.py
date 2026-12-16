"""Train the small network behind the ADITYA hero, then save it for the website.

    npm install                      # downloads the handwriting fonts
    python3 -m venv .venv && . .venv/bin/activate
    pip install -r requirements.txt
    python train_letters.py          # writes weights.json and fixtures.json

Input   : a 14 x 14 picture of a drawing (196 numbers between 0 and 1)
Layers  : 196 -> 16 -> 12 -> 6, ReLU in between, softmax at the end
Output  : A, D, I, T, Y, or "something else"
"""
import argparse, base64, glob, io, json, string, time
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
from sklearn.neural_network import MLPClassifier

N = 14                                   # the drawing becomes N x N cells
CLASSES = ["A", "D", "I", "T", "Y", "other"]
OTHER_BIAS = -0.69                       # makes "other" half as likely, so real letters win close calls
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- 1. handwriting fonts -> strokes
def skeleton(font, ch):
    """Draw a character, then thin it to a one-pixel line, like a pen path."""
    im = Image.new("L", (200, 200))
    ImageDraw.Draw(im).text((60, 30), ch, font=font, fill=255)
    a = np.array(im) > 110
    if a.sum() < 30:
        return None
    y, x = np.nonzero(skeletonize(a))
    return np.stack([x, y], 1).astype(float)

def load_fonts():
    files = sorted(f for f in glob.glob("node_modules/@fontsource/*/files/*latin-400-normal.woff2") if "latin-ext" not in f)
    if len(files) < 20:
        raise SystemExit("Run `npm install` in this folder first: the handwriting fonts are missing.")
    held_out = set(np.random.default_rng(3).permutation(len(files))[:8])   # 8 fonts are never trained on
    others = [c for c in string.ascii_uppercase if c not in "ADITY"] + list("235689")
    train, test = [], []
    for k, f in enumerate(files):
        t = TTFont(f); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0)
        font = ImageFont.truetype(b, 110)
        for ch in "ADITYi" + "".join(others):
            p = skeleton(font, ch)
            if p is not None and len(p) > 8:
                label = "ADITY".index(ch.upper()) if ch.upper() in "ADITY" else 5
                (test if k in held_out else train).append((p, label))
    return train, test, [files[i].split("/")[2] for i in sorted(held_out)]

# ---------------------------------------------------------------- 2. letters drawn from rules
def line(*pts):
    out = []
    for a, b in zip(pts, pts[1:]):
        a, b = np.array(a, float), np.array(b, float)
        n = max(2, int(np.hypot(*(b - a)) / 3))
        out.append(a + (b - a) * np.linspace(0, 1, n)[:, None])
    return np.concatenate(out)

def arc(cx, cy, rx, ry, a0, a1):
    t = np.radians(np.linspace(a0, a1, 30))
    return np.stack([cx + rx * np.cos(t), cy + ry * np.sin(t)], 1)

def template(c):
    """One random way a person might draw letter number c (the shapes people use, with random proportions)."""
    r, J, v = rng.uniform, np.concatenate, rng.integers(3)
    if c == 0:                                                   # A
        ap, y = r(40, 60), r(52, 75)
        if v == 0: return J([line((r(5, 15), 100), (ap, 0), (r(85, 95), 100)), line((20, y), (80, y + r(-6, 6)))])
        if v == 1: return J([line((10, 100), (10, 45)), arc(50, 45, 40, 45, 180, 360), line((90, 45), (90, 100)), line((10, y), (90, y))])
        return J([line((8, 100), (45, 0)), line((55, 0), (92, 100)), line((45, 0), (55, 0)), line((20, y), (80, y))])
    if c == 1:                                                   # D
        g = r(-6, 10)
        return J([line((10, 0), (10, 100)), line((10 + g, 0), (r(25, 50), 0)), arc(r(30, 45), 50, r(38, 55), 50, -90, 90), line((r(25, 45), 100), (10 + g, 100))])
    if c == 2:                                                   # I
        w = r(15, 38); bar = line((50, 0), (50 + r(-4, 4), 100))
        if v == 0: return bar
        if v == 1: return J([bar, line((50 - w, 0), (50 + w, 0)), line((50 - w, 100), (50 + w, 100))])
        return J([line((50, 30), (50, 100)), line((49, 4), (51, 8))])
    if c == 3:                                                   # T
        if r() < .75: return J([line((r(2, 18), r(-3, 5)), (r(82, 98), r(-3, 5))), line((r(43, 57), 0), (r(43, 57), 100))])
        return J([line((15, r(22, 38)), (85, r(22, 38))), line((50, 0), (50, 100))])
    m = r(34, 66)                                                # Y
    if v == 0: return J([line((r(5, 15), 0), (50, m)), line((r(85, 95), 0), (50, m)), line((50, m), (50 + r(-5, 5), 100))])
    if v == 1: return J([line((r(5, 15), 0), (50, m)), line((r(85, 95), 0), (r(15, 35), 100))])
    return J([line((10, 0), (10, 25)), arc(50, 25, 40, m - 25, 180, 0), line((90, 25), (90, 0)), line((50, m), (50, 100))])

def scribble():
    n = rng.integers(3, 9); p = rng.uniform(0, 100, (n, 2)); t = np.linspace(0, n - 1, 90)
    return np.stack([np.interp(t, range(n), p[:, 0]), np.interp(t, range(n), p[:, 1])], 1)

# ---------------------------------------------------------------- 3. make them messy, then turn them into 14 x 14 pictures
def wobble(p, s=1.0):
    """Random tilt, stretch, slant and shaky-hand wave."""
    p = p - p.mean(0); p = p / max(np.ptp(p, 0).max(), 1e-6)
    th = rng.normal(0, 7 * s) * np.pi / 180
    R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    p = p @ (R @ np.array([[np.exp(rng.normal(0, .21 * s)), rng.normal(0, .11 * s)], [0, 1]])).T
    for _ in range(2):
        f, ph = rng.uniform(2, 6, 2), rng.uniform(0, 6.3, 2)
        p = p + np.stack([np.sin(p[:, 1] * f[0] + ph[0]), np.sin(p[:, 0] * f[1] + ph[1])], 1) * rng.normal(0, .022 * s)
    return p

gx, gy = np.meshgrid(np.arange(N) + .5, np.arange(N) + .5)
GRID = np.stack([gx.ravel(), gy.ravel()], 1)

def rasterise(p):
    """Scale so the longest side is 10.6 cells, centre it, shade each cell by its distance to the pen."""
    lo, hi = p.min(0), p.max(0)
    q = (p - (lo + hi) / 2) * (10.6 / max((hi - lo).max(), 1e-6)) + N / 2
    if len(q) > 120: q = q[rng.choice(len(q), 120, False)]
    d = np.sqrt(((GRID[:, None] - q[None]) ** 2).sum(2).min(1))
    return np.clip(1.35 - d, 0, 1)

def make_data(pool, n, s, template_share):
    by = [[p for p, c in pool if c == k] for k in range(6)]; X, Y = [], []
    for _ in range(n):
        c = rng.choice(6, p=[.166] * 5 + [.17])
        if c == 5: p = scribble() if rng.random() < .12 else by[5][rng.integers(len(by[5]))]
        else: p = template(c) if rng.random() < template_share else by[c][rng.integers(len(by[c]))]
        X.append(rasterise(wobble(p, s))); Y.append(c)
    return np.array(X, np.float32), np.array(Y)

# ---------------------------------------------------------------- 4. run it the way the website does
def predict(layers, x):
    for i, (W, b) in enumerate(layers):
        x = x @ W + b
        if i < 2: x = np.maximum(x, 0)
    x = x + np.array([0, 0, 0, 0, 0, OTHER_BIAS])
    e = np.exp(x - x.max(1, keepdims=True))
    return e / e.sum(1, keepdims=True)

def segment_rasterise(strokes):
    """Same picture as rasterise(), but from pen strokes joined by straight lines. The website uses this one."""
    P = np.array([p for s in strokes for p in s], float); lo, hi = P.min(0), P.max(0)
    k = 10.6 / (hi - lo).max(); best = np.full(N * N, 9.0)
    for s in strokes:
        s = (np.array(s, float) - (lo + hi) / 2) * k + N / 2
        for i in range(max(1, len(s) - 1)):
            a = s[i]; b = s[i + 1] if i + 1 < len(s) else a; v = b - a; q = v @ v
            t = np.clip((GRID - a) @ v / q, 0, 1) if q else np.zeros(N * N)
            best = np.minimum(best, np.hypot(*(GRID - a - t[:, None] * v).T))
    return np.clip(1.35 - best, 0, 1)

def pack(W):
    s = float(np.abs(W).max() / 127)
    return s, base64.b64encode(np.round(W / s).astype(np.int8).tobytes()).decode()

def unpack(path):
    return [(np.frombuffer(base64.b64decode(L["w"]), np.int8).reshape(L["r"], L["c"]) * L["s"], np.array(L["b"])) for L in json.load(open(path))]

SAMPLES = {   # pen strokes on a 100 x 100 pad
 "A": [[[16,86],[44,14]],[[44,14],[56,14]],[[56,14],[84,86]],[[27,60],[73,60]]],
 "D": [[[26,12],[26,88]],[[26,12],[48,13],[66,22],[77,38],[79,52],[74,68],[62,82],[46,88],[26,88]]],
 "I": [[[50,12],[50,88]],[[32,12],[68,12]],[[32,88],[68,88]]],
 "T": [[[16,15],[84,15]],[[50,15],[50,88]]],
 "Y": [[[18,12],[50,50]],[[82,12],[50,50]],[[50,50],[50,88]]],
 "I, one line": [[[50,12],[51,88]]],
 "Circle": [[[50,12],[74,20],[88,42],[86,66],[70,84],[48,88],[26,80],[13,60],[14,36],[28,18],[50,12]]],
 "Letter E": [[[24,12],[24,88]],[[24,12],[78,12]],[[24,50],[70,50]],[[24,88],[78,88]]],
}

def write_fixtures(path="fixtures.json"):
    layers = unpack("weights.json"); out = []
    for name, strokes in SAMPLES.items():
        p = predict(layers, segment_rasterise(strokes)[None])[0]
        out.append({"name": name, "strokes": strokes, "probabilities": [round(float(v), 5) for v in p], "answer": CLASSES[int(p.argmax())]})
        print(f"  {name:12s} -> {CLASSES[int(p.argmax())]:6s} {p.max():.0%}")
    json.dump({"classes": CLASSES, "cases": out}, open(path, "w"), indent=1)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--samples", type=int, default=170000)
    ap.add_argument("--epochs", type=int, default=60)
    ap.add_argument("--fixtures-only", action="store_true", help="rebuild fixtures.json from the current weights.json")
    a = ap.parse_args()
    if not a.fixtures_only:
        t = time.time(); train, test, names = load_fonts()
        X, Y = make_data(train, a.samples, 1.2, .55); Xt, Yt = make_data(test, 4000, .6, 0.)
        print(f"made {len(X):,} drawings in {time.time() - t:.0f}s, training...")
        m = MLPClassifier((16, 12), alpha=1e-3, batch_size=256, learning_rate_init=2e-3, max_iter=a.epochs, random_state=1).fit(X, Y)
        layers = []
        for W, b in zip(m.coefs_, m.intercepts_):
            s, w = pack(W); layers.append({"r": W.shape[0], "c": W.shape[1], "s": round(s, 6), "w": w, "b": [round(float(v), 3) for v in b]})
        json.dump(layers, open("weights.json", "w"))
        P = predict(unpack("weights.json"), Xt).argmax(1); L = Yt < 5
        print(f"trained in {time.time() - t:.0f}s")
        print(f"numbers in the network: {sum(W.size + b.size for W, b in unpack('weights.json')):,}")
        print(f"on 8 handwriting fonts it never saw: letters right {(P == Yt)[L].mean():.1%}, other shapes rejected {(P == Yt)[~L].mean():.1%}")
        print("held-out fonts:", ", ".join(names))
    print("the website's own test drawings:"); write_fixtures()
