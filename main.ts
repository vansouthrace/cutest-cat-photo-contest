// Cutest Cat Photo Contest — procedurally drawn kitten portrait.
// Zero dependencies, no network, deterministic. Writes /output/entry.png
// (1024x1024 PNG) using a hand-rolled PNG encoder (raw RGBA + zlib).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, join } from "node:path";

const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 4);

// ---------- tiny raster helpers ----------
type RGB = [number, number, number];
function px(x: number, y: number): number {
  return (y * W + x) * 4;
}
function set(x: number, y: number, c: RGB, a = 1): void {
  const xi = Math.round(x), yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const i = px(xi, yi);
  buf[i] = Math.round(buf[i] * (1 - a) + c[0] * a);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
  buf[i + 3] = 255;
}
function blend(x: number, y: number, c: RGB, a: number): void { set(x, y, c, a); }

function circle(cx: number, cy: number, r: number, c: RGB, a = 1): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= r) {
        const edge = Math.min(1, Math.max(0, r - d + 0.5));
        blend(x, y, c, a * edge);
      }
    }
  }
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        const edge = Math.min(1, Math.max(0, (1 - Math.sqrt(d)) * Math.min(rx, ry) + 0.5));
        blend(x, y, c, a * Math.min(1, edge));
      }
    }
  }
}
function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB, a = 1): void {
  const minX = Math.floor(Math.min(x1, x2, x3)), maxX = Math.ceil(Math.max(x1, x2, x3));
  const minY = Math.floor(Math.min(y1, y2, y3)), maxY = Math.ceil(Math.max(y1, y2, y3));
  const den = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w1 = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / den;
      const w2 = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / den;
      const w3 = 1 - w1 - w2;
      if (w1 >= 0 && w2 >= 0 && w3 >= 0) blend(x, y, c, a);
    }
  }
}
function line(x1: number, y1: number, x2: number, y2: number, c: RGB, width: number, a = 1): void {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    circle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, width / 2, c, a);
  }
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, c: RGB, width: number): void {
  const steps = Math.ceil(r * Math.abs(a1 - a0)) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = a0 + ((a1 - a0) * i) / steps;
    circle(cx + Math.cos(t) * r, cy + Math.sin(t) * r, width / 2, c, 1);
  }
}

// ---------- palette ----------
const CREAM: RGB = [255, 244, 224];
const PEACH: RGB = [255, 222, 178];
const AMBER: RGB = [255, 205, 140];
const ORANGE: RGB = [245, 166, 66];
const ORANGE_D: RGB = [226, 138, 38];
const ORANGE_L: RGB = [252, 196, 110];
const CREAM_FUR: RGB = [255, 236, 205];
const PINK: RGB = [244, 143, 160];
const PINK_D: RGB = [232, 105, 128];
const BROWN: RGB = [92, 58, 32];
const DARK: RGB = [58, 38, 24];
const GREEN: RGB = [96, 140, 84];
const WHITE: RGB = [255, 255, 255];

// ---------- background: sunny window light ----------
for (let y = 0; y < H; y++) {
  const t = y / H;
  const r = Math.round(255 - 18 * t);
  const g = Math.round(238 - 42 * t);
  const b = Math.round(214 - 74 * t);
  for (let x = 0; x < W; x++) {
    const i = px(x, y);
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255;
  }
}
// soft sunbeams from the top-left window
for (let k = 0; k < 4; k++) {
  const bx = 120 + k * 190;
  for (let y = 0; y < 700; y++) {
    const wdt = 90 + y * 0.12;
    for (let x = Math.floor(bx - wdt / 2 + y * 0.18); x <= Math.ceil(bx + wdt / 2 + y * 0.18); x++) {
      blend(x, y, [255, 250, 225], 0.10);
    }
  }
}
// sun glow top-left
for (let r = 260; r > 0; r -= 4) {
  circle(150, 130, r, [255, 246, 200], 0.05);
}
// windowsill / floor
for (let y = 830; y < H; y++) {
  for (let x = 0; x < W; x++) {
    blend(x, y, [238, 196, 150], 0.55 * ((y - 830) / 194));
  }
}
line(0, 830, W, 830, [214, 164, 120], 6, 0.8);
// soft rug under the kitten
ellipse(512, 905, 380, 78, [250, 214, 180], 0.9);
ellipse(512, 905, 330, 60, [255, 228, 196], 0.9);

// ---------- kitten ----------
// soft shadow behind the head so the kitten pops off the sunny wall
ellipse(512, 560, 330, 320, [214, 150, 90], 0.18);
// ears (slightly tilted head: left ear a touch higher)
triangle(300, 330, 380, 130, 470, 300, ORANGE);
triangle(654, 330, 734, 130, 824, 330, ORANGE);
triangle(330, 300, 382, 168, 438, 288, PINK);
triangle(686, 300, 742, 168, 794, 288, PINK);
// head
circle(512, 540, 295, ORANGE);
// forehead tabby stripes
for (let k = -2; k <= 2; k++) {
  ellipse(512 + k * 52, 300, 16, 46, ORANGE_D, 0.85);
}
// cheek fur tufts
circle(258, 640, 46, ORANGE);
circle(766, 640, 46, ORANGE);
// cream muzzle + chest
ellipse(512, 640, 150, 105, CREAM_FUR);
ellipse(512, 830, 210, 150, CREAM_FUR);
// eyes — big, glossy, slightly tilted for a head-tilt look
ellipse(408, 500, 66, 78, WHITE);
ellipse(616, 488, 66, 78, WHITE);
circle(408, 508, 46, [74, 96, 52]); // green iris
circle(616, 496, 46, [74, 96, 52]);
circle(408, 510, 24, DARK);
circle(616, 498, 24, DARK);
circle(392, 482, 16, WHITE); // sparkle
circle(600, 470, 16, WHITE);
circle(424, 528, 7, WHITE);
circle(632, 516, 7, WHITE);
// pink nose + mouth
triangle(484, 606, 540, 606, 512, 640, PINK_D);
arc(512, 640, 34, 0.15 * Math.PI, 0.85 * Math.PI, BROWN, 5);
line(512, 640, 512, 660, BROWN, 4);
// blush
ellipse(330, 600, 42, 26, PINK, 0.55);
ellipse(694, 588, 42, 26, PINK, 0.55);
// eyelashes on the outer corners
line(352, 452, 336, 436, DARK, 4);
line(356, 476, 338, 472, DARK, 4);
line(672, 440, 688, 424, DARK, 4);
line(668, 464, 686, 460, DARK, 4);
// tiny tongue peeking out — the funny, tender bit
ellipse(512, 690, 26, 30, PINK_D);
ellipse(512, 684, 20, 20, PINK);
// whiskers
for (const [sx, sy, ex, ey] of [
  [360, 620, 210, 590], [360, 645, 215, 645], [360, 668, 220, 700],
  [664, 608, 814, 578], [664, 633, 809, 633], [664, 656, 804, 688],
] as const) {
  line(sx, sy, ex, ey, [255, 250, 240], 4, 0.85);
}
// raised paw (waving hello) bottom-right
ellipse(742, 830, 78, 62, ORANGE);
circle(712, 800, 16, PINK);
circle(742, 792, 16, PINK);
circle(772, 800, 16, PINK);
ellipse(742, 838, 26, 18, PINK);
// yarn ball bottom-left with a loose string curling toward the paw
circle(238, 880, 62, [232, 105, 128]);
arc(238, 880, 46, 0.4, 2.4, [255, 255, 255], 4);
arc(238, 880, 30, 2.8, 5.2, [255, 255, 255], 4);
arc(300, 880, 90, -0.5, 0.9, [232, 105, 128], 5);
// tiny flower accent near the ear
circle(830, 250, 14, PINK);
circle(852, 268, 14, PINK);
circle(830, 286, 14, PINK);
circle(808, 268, 14, PINK);
circle(830, 268, 12, [255, 214, 90]);

// ---------- PNG encoder ----------
function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcIn = new Uint8Array(4 + data.length);
  crcIn.set(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc32(crcIn));
  return out;
}
function encodePNG(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    raw.set(buf.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W); dv.setUint32(4, H);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [sig, chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", new Uint8Array(0))];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const png = encodePNG();
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${join(outDir, "entry.png")} ${png.length} bytes ${W}x${H}`);
