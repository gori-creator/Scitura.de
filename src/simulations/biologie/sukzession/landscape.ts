/** Schnitt durch Boden und Bewuchs für einen Ausgangsort und ein Jahr. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { beech, birch, boulder, bush, fireweed, flower, grass, lichen, log, moss, pal, shadow, stump, type Pal } from './draw';
import { cover, soilDepth, type Layer, type Start } from './model';

const grown = (start: Start, layer: Layer, t: number): number => {
  let m = 0;
  for (let i = 0; i <= 20; i++) m = Math.max(m, cover(start, layer, (t * i) / 20));
  return m;
};

/** feste Plätze: gleichmäßig verteilt, Reihenfolge des Erscheinens gemischt */
function spots(n: number, seed: number): { x: number; rank: number; k: number; d: number; i: number }[] {
  const q = seededRandom(seed);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(q() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return Array.from({ length: n }, (_, i) => ({ x: (i + 0.15 + q() * 0.7) / n, rank: (order[i]! + 0.5) / n, k: 0.78 + q() * 0.4, d: q(), i }));
}

export function sky(v: PanelView, p: Pal, r: Rect, ground: number): void {
  const g = v.g;
  const gr = g.createLinearGradient(0, r.y, 0, ground);
  gr.addColorStop(0, p.skyTop);
  gr.addColorStop(1, p.skyLow);
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, ground - r.y + 2);
  // ferne Hügel
  for (const [k, a, off] of [
    [0.16, 0.3, 0.3],
    [0.09, 0.45, 2.1],
  ] as const) {
    g.beginPath();
    g.moveTo(r.x, ground);
    for (let i = 0; i <= 24; i++) g.lineTo(r.x + (i / 24) * r.w, ground - (ground - r.y) * k * (1 + 0.35 * Math.sin(i * 0.5 + off)));
    g.lineTo(r.x + r.w, ground);
    g.closePath();
    g.fillStyle = withAlpha(mixColor(p.leafDark, p.skyLow, 0.55), a);
    g.fill();
  }
}

export function landscape(v: PanelView, r: Rect, start: Start, t: number): void {
  const g = v.g;
  const p = pal(v.th);
  const W = r.w;
  const ground = r.y + r.h * 0.76;
  const H = ground - r.y;
  const under = r.y + r.h - ground;
  // Größe der Pflanzen hängt auch an der Breite, damit sie schmal nicht riesig werden
  const U = Math.min(H, W * 0.68);
  const sway = (i: number) => (v.still ? 0 : Math.sin(v.time * 1.3 + i * 1.7) * U * 0.006);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  sky(v, p, r, ground);

  // Untergrund: Gestein, darüber Boden (Tiefe wächst mit)
  const rock = g.createLinearGradient(0, ground, 0, r.y + r.h);
  rock.addColorStop(0, p.rock);
  rock.addColorStop(1, mixColor(p.rock, '#000000', 0.3));
  g.fillStyle = rock;
  g.fillRect(r.x, ground, W, under);
  const q = seededRandom(51);
  g.strokeStyle = withAlpha(p.mark, 0.35);
  g.lineWidth = 1.2;
  for (let i = 0; i < 16; i++) {
    const x = r.x + q() * W;
    const y = ground + q() * under;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 10 + q() * 18, y + (q() - 0.5) * 8);
    g.lineTo(x + 26 + q() * 22, y + (q() - 0.3) * 12);
    g.stroke();
  }
  const depth = (soilDepth(start, t) / 55) * under;
  if (depth > 0.3) {
    const soil = g.createLinearGradient(0, ground, 0, ground + depth);
    soil.addColorStop(0, p.humus);
    soil.addColorStop(Math.min(0.5, 6 / depth + 0.1), p.soil);
    soil.addColorStop(1, mixColor(p.soil, p.rock, 0.25));
    g.fillStyle = soil;
    g.beginPath();
    g.moveTo(r.x, ground);
    g.lineTo(r.x + W, ground);
    for (let i = 24; i >= 0; i--) g.lineTo(r.x + (i / 24) * W, ground + depth * (1 + 0.09 * Math.sin(i * 2.1)));
    g.closePath();
    g.fill();
    const s = seededRandom(9);
    for (let i = 0; i < 40; i++) {
      const y = ground + depth * (0.35 + s() * 0.6);
      g.beginPath();
      g.ellipse(r.x + s() * W, y, Math.min(4, depth * 0.08), Math.min(2.6, depth * 0.05), s() * 3, 0, Math.PI * 2);
      g.fillStyle = withAlpha(p.rockLight, 0.55);
      g.fill();
    }
  }
  // Pflugfurchen
  if (start === 'acker' && t < 1) {
    for (let x = r.x + 6; x < r.x + W; x += 22) {
      g.beginPath();
      g.moveTo(x - 11, ground + 2);
      g.quadraticCurveTo(x, ground - 9, x + 11, ground + 2);
      g.fillStyle = p.soil;
      g.fill();
    }
  }

  const X = (x: number) => r.x + x * W;
  const show = (layer: Layer, n: number, seed: number, fn: (x: number, s: ReturnType<typeof spots>[number], size: number) => void) => {
    const c = cover(start, layer, t);
    const size = 0.35 + 0.65 * grown(start, layer, t);
    for (const s of spots(n, seed)) if (s.rank < c) fn(X(s.x), s, size * s.k);
  };
  const deep = W / U > 1.5 ? 1.25 : 1;
  const count = (n: number) => Math.max(3, Math.round((n * W * deep) / (U * 1.45)));

  // hinten: Buchen
  show('buche', count(5), 11, (x, s, k) => {
    const y = ground - s.d * H * 0.03;
    shadow(g, x, y, U * 0.12 * k);
    beech(g, p, x, y, U * 0.84 * Math.min(1.08, k), 100 + s.i, sway(s.i));
  });
  show('birke', count(7), 23, (x, s, k) => {
    const y = ground - s.d * H * 0.02;
    shadow(g, x, y, U * 0.07 * k);
    birch(g, p, x, y, U * 0.6 * k, 200 + s.i, sway(s.i + 3));
  });

  // Steine
  if (start === 'fels')
    for (const s of spots(count(13), 5)) boulder(g, p, X(s.x), ground + 2, U * (0.035 + 0.05 * s.d), 30 + s.i);
  // Baumstümpfe und Astholz nach dem Kahlschlag
  if (start === 'kahl' && t < 30) {
    const k = 1 - t / 45;
    for (const s of spots(count(7), 6)) {
      stump(g, p, X(s.x), ground + 1, U * 0.032 * s.k * k);
      if (s.i % 2) log(g, p, X(s.x) + U * 0.09, ground - 3, U * 0.12 * k, U * 0.018 * k, (s.d - 0.5) * 0.3);
    }
  }

  show('strauch', count(8), 31, (x, s, k) => {
    const y = ground + 1 - s.d * H * 0.015;
    bush(g, p, x, y, U * 0.19 * k, 300 + s.i, start === 'kahl' && t < 15 ? (s.i % 2 ? p.pink : p.mark) : undefined);
  });
  show('kraut', count(30), 41, (x, s, k) => {
    const y = ground + 2;
    const h = U * 0.1 * k;
    const fire = start === 'kahl' && t >= 0.5 && t < 14;
    if (fire && s.i % 3 !== 0) fireweed(g, p, x, y, h * 1.9, sway(s.i));
    else if (start === 'acker' && t < 4 && s.i % 3 === 0) flower(g, p, x, y, h * 1.1, p.red, p.mark, sway(s.i));
    else if (s.i % 4 === 1) flower(g, p, x, y, h, p.white, p.yellow, sway(s.i));
    else if (s.i % 7 === 2) flower(g, p, x, y, h * 0.8, p.yellow, p.straw, sway(s.i));
    else grass(g, s.i % 2 ? p.leaf : p.leafDark, x, y, h * 1.05, sway(s.i));
  });
  show('moos', count(18), 61, (x, s, k) => moss(g, p, x, ground + 1, U * 0.022 * k));
  show('flechte', count(20), 71, (x, s, k) => {
    // auf den Steinen
    const stones = spots(count(13), 5);
    const st = stones[s.i % stones.length]!;
    const rad = U * (0.035 + 0.05 * st.d);
    lichen(g, p, X(st.x) + (s.d - 0.5) * rad * 1.1, ground - rad * (0.12 + 0.34 * s.k * 0.6), U * 0.018 * k, 500 + s.i);
    void x;
  });
  g.restore();
}
