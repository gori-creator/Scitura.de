/** Skizzen zu den Aufgaben: zeigen genau die Angaben, Gesuchtes als „?“. */
import { textOn, withAlpha, type Rect } from '../../../sim-core';
import { binomialCoefficient, binomialPmf, rights } from './model';
import { drawItem } from './scene-life';
import type { Figure } from './tasks';
import { allPegs, ball, binNumbers, binWalls, box, disc, label, pathPoints, pegBoard, polyline, woodBoard, type View } from './ui';

export function drawFigure(v: View, r: Rect, f: Figure, solved: boolean): void {
  if (r.w < 40 || r.h < 40) return;
  const g = v.g;
  const th = v.th;
  const blue = th.series[0]!;
  const mark = th.series[4]!;
  if (f.kind === 'path' || f.kind === 'board') {
    const n = f.kind === 'path' ? f.path.length : f.n;
    // Das Brett behält seine Form und steht mittig, auch in einer hohen Fläche
    const height = Math.min(r.h, r.w * 1.2);
    r = { x: r.x, y: r.y + (r.h - height) / 2, w: r.w, h: height };
    woodBoard(v, r);
    const caption = f.kind === 'board' ? `n = ${n}, p = ${v.fmt.num(f.p, 2)}${f.balls ? `, N = ${v.fmt.num(f.balls, 0)}` : ''}` : null;
    const binsH = Math.max(20, Math.min(52, r.h * 0.18));
    const b = pegBoard({ x: r.x + 4, y: r.y + (caption ? 22 : 4), w: r.w - 8, h: r.h - (caption ? 26 : 8) }, n, binsH, 18);
    const marked = f.kind === 'board' ? f.marked : [];
    for (const k of marked) box(v, { x: b.binX(k) - b.dx / 2 + 1, y: b.bins.y, w: b.dx - 2, h: b.bins.h }, 3, withAlpha(mark, 0.45));
    binWalls(v, b);
    allPegs(v, b);
    if (f.kind === 'path') {
      const pts = pathPoints(b, f.path);
      if (solved) {
        polyline(v, pts, withAlpha(blue, 0.9), 3);
        ball(v, pts[n + 1]![0], pts[n + 1]![1], b.ballR);
      } else ball(v, pts[1]![0], pts[1]![1], b.ballR);
    }
    const found = f.kind === 'path' && solved ? rights(f.path) : null;
    binNumbers(v, b, b.bins.y + b.bins.h * 0.66, { mark: (k) => (marked.includes(k) ? mark : found === k ? blue : null) });
    if (f.kind === 'path' && !solved && binsH >= 34) label(v, '?', b.cx, b.bins.y + b.bins.h * 0.24, 30, { size: 16, weight: 800, color: '#2b2111' });
    if (caption) {
      box(v, { x: r.x + r.w / 2 - 80, y: r.y + 5, w: 160, h: 19 }, 7, withAlpha(th.bg, 0.9));
      label(v, caption, r.x + r.w / 2, r.y + 15, 154, { size: 12.5, weight: 750 });
    }
    return;
  }
  if (f.kind === 'triangle') {
    const rows = f.row;
    const cw = Math.min((r.w - 8) / (rows + 1), 52);
    const ch = Math.min((r.h - 8) / (rows + 1), cw * 0.9);
    const rad = Math.max(3, Math.min(cw * 0.47, ch * 0.5));
    const top = r.y + (r.h - ch * (rows + 1)) / 2;
    for (let z = 0; z <= rows; z++) {
      for (let k = 0; k <= z; k++) {
        const x = r.x + r.w / 2 + (k - z / 2) * cw;
        const y = top + z * ch + ch / 2;
        const hole = f.hole !== null && z === f.row && k === f.hole;
        const inRow = f.hole === null && z === rows;
        const above = f.hole !== null && z === f.row - 1 && (k === f.hole - 1 || k === f.hole);
        const fill = hole ? mark : above || inRow ? blue : th.bg;
        disc(g, x, y, rad, fill);
        g.strokeStyle = withAlpha(th.text, 0.25);
        g.lineWidth = 1;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.stroke();
        const text = hole && !solved ? '?' : v.fmt.num(binomialCoefficient(z, k), 0);
        label(v, text, x, y + 0.5, rad * 1.9, { size: Math.min(16, rad), weight: 700, color: fill === th.bg ? th.text : textOn(fill, th) });
      }
    }
    return;
  }
  if (f.kind === 'hist') {
    const n = f.n;
    const base = r.y + r.h - 20;
    const top = r.y + 26;
    const dx = (r.w - 8) / (n + 1);
    const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, f.p));
    const max = Math.max(...pmf);
    for (let k = 0; k <= n; k++) {
      const h = (pmf[k]! / max) * (base - top);
      box(v, { x: r.x + 4 + k * dx + dx * 0.14, y: base - h, w: dx * 0.72, h }, 3, blue);
      if (k % (dx >= 18 ? 1 : 2) === 0) label(v, String(k), r.x + 4 + (k + 0.5) * dx, base + 11, dx * 2, { size: 11.5, color: th.muted });
    }
    box(v, { x: r.x + 4, y: base, w: r.w - 8, h: 1.5 }, 0, th.axis);
    label(v, `n = ${n},  p = ${solved ? v.fmt.num(f.p, 2) : '?'}`, r.x + r.w / 2, r.y + 10, r.w, { size: 14, weight: 800 });
    return;
  }
  const cols = f.n <= 4 ? f.n : Math.ceil(f.n / (r.h > r.w * 0.55 ? 2 : 1));
  const lines = Math.ceil(f.n / cols);
  const size = Math.max(10, Math.min(58, ((r.w - 8) / cols) * 0.82, ((r.h - 30) / lines) * 0.8));
  const step = size * 1.2;
  const y0 = r.y + (r.h - 24) / 2 - ((lines - 1) * step) / 2;
  for (let i = 0; i < f.n; i++) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, f.n - row * cols);
    drawItem(v, f.sc, r.x + r.w / 2 + ((i % cols) - (inRow - 1) / 2) * step, y0 + row * step, size, i + 1, null);
  }
  const what = { coin: v.say('Münzwürfe', 'coin tosses'), test: v.say('Fragen', 'questions'), throw: v.say('Freiwürfe', 'free throws') }[f.sc];
  label(v, `${f.n} ${what}: P = ?`, r.x + r.w / 2, r.y + r.h - 9, r.w, { size: 13.5, weight: 800 });
}
