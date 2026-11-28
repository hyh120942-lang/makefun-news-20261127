// makefun-news-20261127 — "THE WORLD IN ONE DAY: FRIDAY 27 NOVEMBER 2026"
// A newspaper front page drawn by one Node 22 program, standard library only.
// Software rasteriser, a 5x7 bitmap font written in this file, and a hand-rolled
// PNG encoder. No network, no clock, no randomness: two runs write
// byte-identical entry.png files (1024 x 1024, well under 1 MiB).
//
// Lead story: the Thanksgiving storm that wrecked the US holiday — the Macy's
// parade postponed to Saturday, 540,000 still without power, 119 more flights
// axed on Friday. Six more stories across Gaza, the Gulf, Ukraine, Washington,
// tech and Spain, plus a ticker of three more stories of the day. Every event
// happened, or was first reported, on 27 November 2026.

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// Grayscale framebuffer, 255 = white paper, 0 = black ink.
const px = new Uint8Array(W * H).fill(255);

function set(x: number, y: number, v: number): void {
  if (x >= 0 && x < W && y >= 0 && y < H) px[y * W + x] = v;
}

function rect(x: number, y: number, w: number, h: number, v: number): void {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) set(i, j, v);
  }
}

function hline(x: number, y: number, w: number, v: number): void {
  rect(x, y, w, 1, v);
}

function vline(x: number, y: number, h: number, v: number): void {
  rect(x, y, 1, h, v);
}

// Filled ellipse by scanline.
function ellipse(cx: number, cy: number, rx: number, ry: number, v: number): void {
  for (let j = -ry; j <= ry; j++) {
    const t = 1 - (j * j) / (ry * ry);
    if (t < 0) continue;
    const dx = Math.floor(rx * Math.sqrt(t));
    for (let i = -dx; i <= dx; i++) set(cx + i, cy + j, v);
  }
}

// Short diagonal line (rain): from (x, y) down-right by (dx, dy).
function slant(x: number, y: number, dx: number, dy: number, v: number): void {
  const n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let k = 0; k <= n; k++) {
    set(Math.round(x + (dx * k) / n), Math.round(y + (dy * k) / n), v);
  }
}

// Filled polygon by scanline. pts is a flat [x0, y0, x1, y1, ...] list.
function poly(pts: number[], v: number): void {
  let minY = H;
  let maxY = 0;
  for (let k = 1; k < pts.length; k += 2) {
    if (pts[k] < minY) minY = pts[k];
    if (pts[k] > maxY) maxY = pts[k];
  }
  const n = pts.length / 2;
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let k = 0; k < n; k++) {
      const x0 = pts[2 * k];
      const y0 = pts[2 * k + 1];
      const x1 = pts[2 * ((k + 1) % n)];
      const y1 = pts[2 * ((k + 1) % n) + 1];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(Math.round(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = xs[k]; x <= xs[k + 1]; x++) set(x, y, v);
    }
  }
}

// 5x7 bitmap font. Each glyph is 7 rows; each row is a 5-bit value,
// bit 4 = leftmost pixel. Only the characters this page needs.
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  ",": [0x00, 0x00, 0x00, 0x00, 0x0c, 0x04, 0x08],
  ":": [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  "-": [0x00, 0x00, 0x00, 0x0e, 0x00, 0x00, 0x00],
  "|": [0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
};

// One glyph cell is 6 units wide (5 pixels + 1 of spacing), 7 tall.
function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}

function drawChar(x: number, y: number, scale: number, ch: string, v: number): void {
  const g = FONT[ch];
  if (!g) return;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if (g[row] & (1 << (4 - col))) {
        rect(x + col * scale, y + row * scale, scale, scale, v);
      }
    }
  }
}

function drawText(x: number, y: number, scale: number, text: string, v: number): void {
  for (let k = 0; k < text.length; k++) {
    drawChar(x + k * 6 * scale, y, scale, text[k], v);
  }
}

function drawTextCentered(cx: number, y: number, scale: number, text: string, v: number): void {
  drawText(cx - Math.floor(textWidth(text, scale) / 2), y, scale, text, v);
}

// ---- PNG encoder (grayscale, 8-bit, no filtering) ----

const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // color type 0 = grayscale
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (W + 1));
  for (let y = 0; y < H; y++) {
    raw[y * (W + 1)] = 0; // filter: none
    for (let x = 0; x < W; x++) raw[y * (W + 1) + 1 + x] = px[y * W + x];
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- Layout ----

const INK = 0;
const GREY = 96;
const MX = 24; // page margin

function frame(): void {
  rect(12, 12, W - 24, 3, INK);
  rect(12, H - 15, W - 24, 3, INK);
  vline(12, 12, H - 24, INK);
  vline(W - 15, 12, H - 24, INK);
  hline(20, 20, W - 40, INK);
  hline(20, H - 23, W - 40, INK);
}

function masthead(): void {
  drawTextCentered(W / 2, 36, 6, "THE WORLD IN ONE DAY", INK);
  drawTextCentered(W / 2, 92, 3, "FRIDAY 27 NOVEMBER 2026", INK);
  rect(MX, 124, W - 2 * MX, 4, INK);
  hline(MX, 132, W - 2 * MX, INK);
}

// Storm pictogram: a dark cloud, slanting rain, and a lightning bolt.
function stormPictogram(x0: number, y0: number): void {
  // Cloud: three overlapping ellipses.
  ellipse(x0 + 78, y0 + 62, 62, 34, INK);
  ellipse(x0 + 128, y0 + 48, 52, 38, INK);
  ellipse(x0 + 168, y0 + 66, 44, 28, INK);
  rect(x0 + 30, y0 + 62, 168, 26, INK);
  // Rain, slanting down-left.
  for (let k = 0; k < 7; k++) {
    slant(x0 + 48 + k * 18, y0 + 104, -8, 26, INK);
  }
  // Lightning bolt on the right.
  poly(
    [
      x0 + 196, y0 + 96,
      x0 + 172, y0 + 150,
      x0 + 188, y0 + 150,
      x0 + 176, y0 + 196,
      x0 + 206, y0 + 138,
      x0 + 190, y0 + 138,
    ],
    INK,
  );
}

function lead(): void {
  stormPictogram(24, 148);
  const tx = 288;
  drawText(tx, 160, 4, "STORM WRECKS THANKSGIVING", INK);
  drawText(tx, 202, 3, "PARADE NOW SET FOR SATURDAY", INK);
  drawText(tx, 232, 3, "540,000 STILL WITHOUT POWER", INK);
  drawText(tx, 262, 3, "119 MORE FLIGHTS AXED FRIDAY", INK);
  drawText(tx, 300, 2, "FIRST PARADE DELAY IN 100 YEARS", GREY);
  rect(MX, 404, W - 2 * MX, 3, INK);
}

interface Card {
  kicker: string;
  lines: string[];
  detail: string;
}

const CARDS: Card[] = [
  {
    kicker: "GAZA",
    lines: ["ISRAEL: DISARM OR", "1M MUST GO", "HAMAS WEIGHS RESPONSE"],
    detail: "9 KILLED OVERNIGHT, THIRD NIGHT",
  },
  {
    kicker: "THE GULF",
    lines: ["HOUTHI HIT ON ARAMCO", "KILLS ONE WORKER"],
    detail: "JAZAN REFINERY, OPS HALTED",
  },
  {
    kicker: "UKRAINE",
    lines: ["UKRAINE HITS MISSILE FUEL", "PLANT IN RUSSIA"],
    detail: "TULA RUBBER WORKS, 9 CHILDREN HOME",
  },
  {
    kicker: "WASHINGTON",
    lines: ["TRUMP: PUTIN CAN COME", "TO MY G20"],
    detail: "DORAL DEC 14-15, KREMLIN UNDECIDED",
  },
  {
    kicker: "TECH",
    lines: ["OPENAI COUNTERSUES APPLE", "OVER TRADE SECRETS"],
    detail: "SUPPLIERS SQUEEZED, APPLE SUED FIRST",
  },
  {
    kicker: "SPAIN",
    lines: ["SPAIN VOTES SUNDAY", "RIGHT LEADS POLLS"],
    detail: "SANCHEZ DEFIES POLLS, VOX KINGMAKER",
  },
];

function card(x0: number, y0: number, c: Card): void {
  rect(x0, y0, 476, 3, INK);
  rect(x0, y0 + 16, 10, 10, INK);
  drawText(x0 + 18, y0 + 14, 2, c.kicker, INK);
  let y = y0 + 46;
  for (const line of c.lines) {
    drawText(x0, y, 3, line, INK);
    y += 28;
  }
  drawText(x0, y0 + 128, 2, c.detail, GREY);
}

function cards(): void {
  const rows = [420, 584, 748];
  const cols = [MX, 524];
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 2; col++) {
      card(cols[col], rows[r], CARDS[r * 2 + col]);
    }
  }
}

function tickerAndFooter(): void {
  rect(MX, 916, W - 2 * MX, 3, INK);
  drawText(MX, 930, 2, "ALSO TODAY: TANKER SINKS OFF IBIZA, ONE DEAD", INK);
  drawText(MX, 952, 2, "EU BACKS 45BN EURO UKRAINE LOAN | N KOREA HALTS ARMS", INK);
  hline(MX, 978, W - 2 * MX, INK);
  drawTextCentered(
    W / 2,
    984,
    2,
    "ALL EVENTS HAPPENED OR WERE FIRST REPORTED ON 27 NOVEMBER 2026",
    GREY,
  );
}

function main(): void {
  frame();
  masthead();
  lead();
  cards();
  tickerAndFooter();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.png"), encodePng());
}

main();
