// Draws the block A icon (green A on an ink square) at every size the site needs.
// No libraries: the A's path is flattened to straight lines, each pixel is
// covered exactly along 16 lines a row, and the PNGs and the ICO are written by hand.
// Run with: node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";

const root = new URL("..", import.meta.url);
const letters = JSON.parse(readFileSync(new URL("lib/letters.json", root)));
const theme = readFileSync(new URL("lib/theme.ts", root), "utf8");
const colour = (name) => {
  const m = theme.match(new RegExp(`name: "${name}", value: "#([0-9A-Fa-f]{6})"`));
  if (!m) throw new Error(`No theme colour ${name}`);
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
};
const INK = colour("ink");
const GREEN = colour("green");
const A = letters.letters.A;
const H = letters.height;

/** The path as closed polygons of [x, y] points, arcs cut into short lines. */
function polygons(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g);
  const out = [];
  let poly = [], x = 0, y = 0, i = 0, cmd = "";
  const num = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    switch (cmd) {
      case "M": if (poly.length) out.push(poly); x = num(); y = num(); poly = [[x, y]]; cmd = "L"; break;
      case "L": x = num(); y = num(); poly.push([x, y]); break;
      case "H": x = num(); poly.push([x, y]); break;
      case "V": y = num(); poly.push([x, y]); break;
      case "Z": out.push(poly); poly = []; break;
      case "A": {
        const rx = num(); num(); num(); const large = num(); const sweep = num(); const x2 = num(); const y2 = num();
        // Circular arcs only, which is all the letters use.
        const mx = (x + x2) / 2, my = (y + y2) / 2, dx = (x2 - x) / 2, dy = (y2 - y) / 2;
        const half = Math.hypot(dx, dy);
        const h = Math.sqrt(Math.max(0, rx * rx - half * half));
        const sign = large === sweep ? -1 : 1;
        const cx = mx + (sign * h * -dy) / half, cy = my + (sign * h * dx) / half;
        let a1 = Math.atan2(y - cy, x - cx), a2 = Math.atan2(y2 - cy, x2 - cx);
        if (sweep && a2 < a1) a2 += 2 * Math.PI;
        if (!sweep && a2 > a1) a2 -= 2 * Math.PI;
        const steps = 256;
        for (let k = 1; k <= steps; k++) {
          const a = a1 + ((a2 - a1) * k) / steps;
          poly.push([cx + rx * Math.cos(a), cy + rx * Math.sin(a)]);
        }
        x = x2; y = y2;
        break;
      }
      default: throw new Error(`Unsupported path command ${cmd}`);
    }
  }
  if (poly.length) out.push(poly);
  return out;
}

const shape = polygons(A.path);

/** Where a horizontal line at height `py` crosses the outline, left to right. Even-odd fill: pairs are inside. */
function crossings(py) {
  const xs = [];
  for (const poly of shape) {
    for (let j = 0, k = poly.length - 1; j < poly.length; k = j++) {
      const [xi, yi] = poly[j], [xk, yk] = poly[k];
      if (yi > py !== yk > py) xs.push(((xk - xi) * (py - yi)) / (yk - yi) + xi);
    }
  }
  return xs.sort((a, b) => a - b);
}

/** RGBA pixels of the icon at `size`, the A `share` of the height, centred. */
function draw(size, share) {
  const letter = Math.round(size * share);
  const scale = letter / H;
  const ox = (size - A.width * scale) / 2, oy = (size - letter) / 2;
  // 16 lines through each row of pixels; along each line, coverage is measured exactly.
  const S = 16;
  const cover = new Float64Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let sy = 0; sy < S; sy++) {
      const xs = crossings((y + (sy + 0.5) / S - oy) / scale).map((v) => v * scale + ox);
      for (let n = 0; n + 1 < xs.length; n += 2) {
        const a = Math.max(0, xs[n]), b = Math.min(size, xs[n + 1]);
        for (let x = Math.floor(a); x < Math.ceil(b); x++) {
          cover[y * size + x] += (Math.min(b, x + 1) - Math.max(a, x)) / S;
        }
      }
    }
  }
  const px = Buffer.alloc(size * size * 4);
  cover.forEach((t, i) => {
    for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.round(INK[c] + (GREEN[c] - INK[c]) * Math.min(1, t));
    px[i * 4 + 3] = 255;
  });
  return px;
}

function png(size, pixels) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** An ICO holding PNGs, which every current browser reads. */
function ico(images) {
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e[0] = size % 256; e[1] = size % 256;
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([head, ...entries, ...images.map((i) => i.data)]);
}

// Browser tab: the A fills three quarters, so at 16px it is 12px tall on a 2px border
// and every straight edge lands on a whole pixel.
const TAB = 0.75;
// Home screens round the corners off, so the A sits further in.
const HOME = 0.6;

const out = (path, data) => {
  writeFileSync(new URL(path, root), data);
  console.log(`${path}  ${data.length} bytes`);
};

out("app/favicon.ico", ico([16, 32, 48].map((size) => ({ size, data: png(size, draw(size, TAB)) }))));
out("app/apple-icon.png", png(180, draw(180, HOME)));
out("public/icon-192.png", png(192, draw(192, HOME)));
out("public/icon-512.png", png(512, draw(512, HOME)));

const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
out(
  "app/icon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="${hex(INK)}"/>` +
    `<path transform="translate(20 20)" d="${A.path}" fill="${hex(GREEN)}" fill-rule="evenodd"/></svg>\n`,
);
