/** Ansichten „Kurven und Regeln“, „Eingriff“ und „Nahrung ist begrenzt“. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, clipTo, curve, frame, label, paragraph, slider, type Axes, type PanelView } from '../../../sim-core/bio';
import { drawFox, drawHare, drawMeadow, foxColor, preyColor } from './draw';
import { at, balance, peaks, YEARS, type Run } from './model';
import { path, timeGrab } from './scene-raum';

/** runde obere Grenze der Achse */
export function niceTop(x: number): number {
  for (const t of [40, 80, 120, 160, 200, 300, 400, 600, 800, 1200, 1600, 2400, 4000]) if (x <= t) return t;
  return Math.ceil(x / 4000) * 4000;
}

function hline(v: PanelView, a: Axes, y: number, x0: number, x1: number, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.setLineDash([7, 5]);
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(a.X(x0), a.Y(y));
  g.lineTo(a.X(x1), a.Y(y));
  g.stroke();
  g.restore();
}
function vline(v: PanelView, a: Axes, x: number, color: string, from = 0): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.setLineDash([4, 4]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(a.X(x), a.top + from);
  g.lineTo(a.X(x), a.bottom);
  g.stroke();
  g.restore();
}

/** beide Kurven bis zur Zeit t, am Ende je ein Tier */
function both(v: PanelView, a: Axes, run: Run, t: number, animals = true): void {
  curve(v, a, YEARS, (x) => at(run.n, x), withAlpha(preyColor(v), 0.22), { width: 1.4 });
  curve(v, a, YEARS, (x) => at(run.p, x), withAlpha(foxColor(v), 0.22), { width: 1.4 });
  if (t > 0) {
    curve(v, a, t, (x) => at(run.n, x), preyColor(v), { width: 3 });
    curve(v, a, t, (x) => at(run.p, x), foxColor(v), { width: 3 });
  }
  if (!animals) return;
  const x = Math.max(a.left + 14, Math.min(a.right - 14, a.X(t)));
  const fy = Math.max(a.top + 4, a.Y(at(run.p, t)) - 9);
  let hy = Math.max(a.top + 4, a.Y(at(run.n, t)) - 9);
  const fox = at(run.p, t) > 0.01;
  // liegen beide Kurven dicht beieinander, steht der Hase darüber
  if (fox && Math.abs(fy - hy) < 19) hy = fy - 19;
  if (fox) drawFox(v.g, x, fy, 14, 1, 0, 1, v.image('fox'));
  drawHare(v.g, x, hy, 13, 1, 0, false, 1, v.image('hare'));
}

const axis = (v: PanelView, top: number) => ({ x1: YEARS, y1: top, xTicks: [0, 10, 20, 30, 40, 50, 60], yTicks: [0, top / 4, top / 2, (3 * top) / 4, top], xLabel: v.tr('axYears'), yLabel: v.tr('axNumber') });

function quest(v: PanelView, a: Axes): void {
  label(v, '?', (a.left + a.right) / 2, (a.top + a.bottom) / 2, { size: 42, weight: 750, align: 'center', color: v.th.series[4] });
}

export interface CurveState {
  run: Run;
  t: number;
  r: number;
  a: number;
  m: number;
  rule: 1 | 2;
  set: (key: 'r' | 'a' | 'm', x: number) => void;
  setT: (x: number) => void;
}

export function drawCurves(v: PanelView, r: Rect, s: CurveState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lowH = narrow ? Math.round(H * 0.47) : 138;
  const top = niceTop(Math.max(...s.run.n, ...s.run.p) * 1.04);
  const a = chart(v, { x: pad, y: pad, w: W, h: H - lowH - gap }, { title: v.tr('curveTitle'), short: v.tr('curveShort'), accent: preyColor(v), ...axis(v, top) });
  const eq = balance({ r: s.r, a: s.a, m: s.m, K: 0 });
  if (v.hide) quest(v, a);
  else {
    const pn = peaks(s.run.n, 0.5);
    const pp = peaks(s.run.p, pn[0] ?? 0);
    if (s.rule === 1 && pn.length && pp.length) {
      const [x1, x2] = [pn[0]!, pp[0]!];
      vline(v, a, x1, preyColor(v));
      vline(v, a, x2, foxColor(v));
      label(v, v.tr('later', { n: v.fmt.num(x2 - x1, 1) }), a.X(x2) + 6, a.top + 4, { size: 12.5, weight: 700, halo: true });
    }
    both(v, a, s.run, s.t);
    if (s.rule === 2) {
      hline(v, a, eq.n, 0, YEARS, preyColor(v));
      hline(v, a, eq.p, 0, YEARS, foxColor(v));
      label(v, v.tr('meanN', { n: v.fmt.num(eq.n, 0) }), a.right - 4, a.Y(eq.n) - 10, { size: 12.5, weight: 700, align: 'right', color: preyColor(v), halo: true });
      label(v, v.tr('meanP', { n: v.fmt.num(eq.p, 0) }), a.right - 4, a.Y(eq.p) - 10, { size: 12.5, weight: 700, align: 'right', color: foxColor(v), halo: true });
    }
  }
  timeGrab(v, a, YEARS, s.setT);
  const low: Rect = { x: pad, y: r.h - pad - lowH, w: W, h: lowH };
  card(v, low);
  clipTo(v, low, () => {
    const x = low.x + inner;
    const sw = narrow ? W - 2 * inner : W * 0.42 - inner;
    let y = low.y + 8;
    const rows = [
      ['r', v.fmt.num(s.r, 2), 0.2, 0.8, s.r, v.th.series[2]!],
      ['a', v.fmt.num(s.a, 3), 0.01, 0.04, s.a, v.th.series[4]!],
      ['m', v.fmt.num(s.m, 2), 0.2, 0.8, s.m, foxColor(v)],
    ] as const;
    for (const [key, val, lo, hi, cur, c] of rows) {
      slider(v, { x, y, w: sw, h: 40 }, { id: `sl_${key}`, text: v.tr(`sl_${key}`), value: val, min: lo, max: hi, x: cur, color: c, set: (q) => s.set(key, q) });
      y += narrow ? 42 : 41;
    }
    const tx = narrow ? x : low.x + W * 0.42 + 14;
    const tw = narrow ? sw : low.x + W - inner - tx;
    let ty = narrow ? y + 6 : low.y + 12;
    const hw = (tw - 6) / 2;
    ([1, 2] as const).forEach((k, i) => {
      const b: Rect = { x: tx + i * (hw + 6), y: ty, w: hw, h: 27 };
      chip(v, b, v.tr(`rule${k}`), s.rule === k, v.th.series[4]!, 12.5);
      v.hit(`r_${k}`, b, v.tr(`rule${k}`));
    });
    ty += 35;
    paragraph(v, v.tr(v.hide ? 'curveAsk' : `ruleT${s.rule}`), tx, ty, tw, { size: 13.5, maxH: low.y + low.h - ty - 6 });
  });
}

/* ---------- Eingriff ---------- */

export interface CutState {
  run: Run;
  t: number;
  d: number;
  at: number;
  before: { n: number; p: number };
  after: { n: number; p: number };
  setD: (x: number) => void;
  setT: (x: number) => void;
}

export function drawCut(v: PanelView, r: Rect, s: CutState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w1 = narrow ? W : Math.round((W - gap) * 0.62);
  const lowH = narrow ? Math.round(H * 0.3) : 112;
  const h1 = narrow ? Math.round((H - lowH - 2 * gap) * 0.55) : H - lowH - gap;
  const top = niceTop(Math.max(...s.run.n, ...s.run.p) * 1.04);
  const c = v.th.series[4]!;
  const a = chart(v, { x: pad, y: pad, w: w1, h: h1 }, { title: v.tr('cutTitle'), short: v.tr('cutShort'), accent: c, ...axis(v, top) });
  g.fillStyle = withAlpha(c, 0.09);
  g.fillRect(a.X(s.at), a.top - 4, a.right - a.X(s.at), a.bottom - a.top + 4);
  vline(v, a, s.at, c, -4);
  label(v, v.tr('cutFrom'), a.X(s.at) + 5, a.top + 3, { size: 12.5, weight: 700, color: c, halo: true });
  if (v.hide) quest(v, a);
  else {
    both(v, a, s.run, s.t);
    for (const [y1, y2, col] of [
      [s.before.n, s.after.n, preyColor(v)],
      [s.before.p, s.after.p, foxColor(v)],
    ] as const) {
      hline(v, a, y1, 0, s.at, col);
      hline(v, a, y2, s.at, YEARS, col);
    }
  }
  timeGrab(v, a, YEARS, s.setT);
  const info: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: H - h1 - lowH - 2 * gap } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    const y0 = cardTitle(v, info, v.tr('meanTitle'), c, v.tr('meanShort'));
    const base = info.y + info.h - 26;
    const room = base - y0 - 18;
    const max = Math.max(s.before.n, s.after.n, s.before.p, s.after.p, 1);
    ([
      ['prey', s.before.n, s.after.n, preyColor(v)],
      ['fox', s.before.p, s.after.p, foxColor(v)],
    ] as const).forEach(([kind, b, e, col], i) => {
      const gx = x + i * (w / 2);
      const bw = Math.min(34, w / 8);
      [b, e].forEach((val, k) => {
        const show = !v.hide || k === 0;
        const bh = show ? Math.max(2, (room * val) / max) : room * 0.4;
        const bx = gx + w * 0.17 + k * (bw + 10);
        roundRect(g, bx, base - bh, bw, bh, 4);
        g.fillStyle = show ? withAlpha(col, k ? 1 : 0.42) : withAlpha(v.th.text, 0.1);
        g.fill();
        label(v, show ? v.fmt.num(val, 1) : '?', bx + bw / 2, base - bh - 9, { size: 13, weight: 700, align: 'center' });
        label(v, v.tr(k ? 'aftS' : 'befS'), bx + bw / 2, base + 12, { size: 12, align: 'center', color: v.th.muted });
      });
      const sz = narrow ? 13 : 17;
      if (kind === 'prey') drawHare(g, gx + w * 0.07, base - sz * 0.5, sz, 1, 0, false, 1, v.image('hare'));
      else drawFox(g, gx + w * 0.07, base - sz * 0.5, sz, 1, 0, 1, v.image('fox'));
    });
  });
  const low: Rect = { x: pad, y: r.h - pad - lowH, w: W, h: lowH };
  card(v, low);
  clipTo(v, low, () => {
    const x = low.x + inner;
    const sw = narrow ? W - 2 * inner : W * 0.4 - inner;
    slider(v, { x, y: low.y + 10, w: sw, h: 40 }, { id: 'sl_d', text: v.tr('sl_d'), value: v.fmt.num(s.d, 2), min: 0, max: 0.3, x: s.d, color: c, set: s.setD });
    const tx = narrow ? x : low.x + W * 0.4 + 14;
    const ty = narrow ? low.y + 58 : low.y + 12;
    paragraph(v, v.tr(v.hide ? 'cutAsk' : s.d === 0 ? 'cutNone' : 'cutText'), tx, ty, low.x + W - inner - tx, { size: 13.5, maxH: low.y + low.h - ty - 6 });
  });
}

/* ---------- Nahrung ist begrenzt ---------- */

export interface LimitState {
  run: Run;
  t: number;
  K: number;
  foxes: boolean;
  end: { n: number; p: number };
  setK: (x: number) => void;
  setT: (x: number) => void;
}

export function drawLimit(v: PanelView, r: Rect, s: LimitState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w1 = narrow ? W : Math.round((W - gap) * 0.6);
  const lowH = narrow ? Math.round(H * 0.33) : 124;
  const h1 = narrow ? Math.round((H - lowH - 2 * gap) * 0.58) : H - lowH - gap;
  const c = v.th.series[2]!;
  const top = niceTop(Math.max(s.K * 1.05, ...s.run.n));
  const a = chart(v, { x: pad, y: pad, w: w1, h: h1 }, { title: v.tr('limTitle'), short: v.tr('limShort'), accent: c, ...axis(v, top) });
  hline(v, a, s.K, 0, YEARS, c);
  label(v, v.tr('limK', { n: s.K }), a.right - 4, a.Y(s.K) + 11, { size: 12.5, weight: 700, align: 'right', color: c, halo: true });
  if (v.hide) quest(v, a);
  else both(v, a, s.run, s.t);
  timeGrab(v, a, YEARS, s.setT);
  // Wiese: hungrige Hasen fressen die Pflanzen ab
  const box: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: H - h1 - lowH - 2 * gap } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  const t = v.hide ? 0 : s.t;
  const N = at(s.run.n, t);
  const P = at(s.run.p, t);
  card(v, box);
  g.save();
  roundRect(g, box.x + 1, box.y + 1, box.w - 2, box.h - 2, 11);
  g.clip();
  drawMeadow(v, box, Math.max(0, (N / s.K - 0.2) * 1.25));
  // ein Bild steht für 5 oder 10 Tiere
  const per = s.K > 400 ? 10 : 5;
  const rnd = seededRandom(31);
  const list: { y: number; f: () => void }[] = [];
  const size = Math.max(10, Math.min(box.w / 15, box.h / 11));
  const place = (seed: number) => {
    const q = path(seed, v.still ? 1 : t * 0.7, 0.5);
    return { x: box.x + size * 1.2 + q.x * (box.w - size * 2.4), y: box.y + box.h * 0.26 + q.y * box.h * 0.52, dir: (q.dx > 0 ? -1 : 1) as 1 | -1 };
  };
  const nh = Math.min(80, Math.round(N / per));
  const nf = Math.min(12, Math.round(P / per));
  for (let i = 0; i < 80; i++) {
    const q = place(rnd());
    if (i < nh) list.push({ y: q.y, f: () => drawHare(g, q.x, q.y, size, q.dir, 0, false, 1, v.image('hare')) });
  }
  for (let i = 0; i < 12; i++) {
    const q = place(rnd());
    if (i < nf) list.push({ y: q.y + size * 0.2, f: () => drawFox(g, q.x, q.y, size * 1.45, q.dir, 0.6, 1, v.image('fox')) });
  }
  list.sort((p, q) => p.y - q.y).forEach((q) => q.f());
  roundRect(g, box.x + 8, box.y + box.h - 30, Math.min(box.w - 16, 176), 22, 11);
  g.fillStyle = v.th.dark ? 'rgba(18,26,38,0.92)' : 'rgba(255,255,255,0.93)';
  g.fill();
  label(v, v.tr('perTen', { n: per }), box.x + 8 + Math.min(box.w - 16, 176) / 2, box.y + box.h - 19, { size: 12, weight: 600, align: 'center' });
  g.restore();
  const low: Rect = { x: pad, y: r.h - pad - lowH, w: W, h: lowH };
  card(v, low);
  clipTo(v, low, () => {
    const x = low.x + inner;
    const sw = narrow ? W - 2 * inner : W * 0.42 - inner;
    slider(v, { x, y: low.y + 10, w: sw, h: 40 }, { id: 'sl_K', text: v.tr('sl_K'), value: v.fmt.num(s.K, 0), min: 100, max: 800, x: s.K, color: c, set: s.setK });
    const hw = (sw - 6) / 2;
    ([true, false] as const).forEach((on, i) => {
      const b: Rect = { x: x + i * (hw + 6), y: low.y + (narrow ? 56 : 62), w: hw, h: 27 };
      chip(v, b, v.tr(on ? 'foxOn' : 'foxOff'), on === s.foxes, foxColor(v), 12.5);
      v.hit(on ? 'w_ja' : 'w_nein', b, v.tr(on ? 'foxOn' : 'foxOff'));
    });
    const tx = narrow ? x : low.x + W * 0.42 + 14;
    const ty = narrow ? low.y + 92 : low.y + 12;
    const key = v.hide ? 'limAsk' : !s.foxes ? 'limNoFox' : s.end.p < 1 ? 'limFew' : 'limText';
    paragraph(v, v.tr(key, { n: v.fmt.num(s.end.n, 0), p: v.fmt.num(s.end.p, 0) }), tx, ty, low.x + W - inner - tx, { size: 13.5, maxH: low.y + low.h - ty - 6 });
  });
}

/** Bild einer Aufgabe: zwei Kurven ohne Namen */
export function drawFigure(v: PanelView, r: Rect, run: Run): void {
  const top = niceTop(Math.max(...run.n) * 1.25);
  const a = chart(v, r, { title: v.tr('figTitle'), accent: v.th.series[4]!, x1: 40, y1: top, xTicks: [0, 10, 20, 30, 40], yTicks: [0, top / 2, top], xLabel: v.tr('axYears'), yLabel: v.tr('axNumber') });
  // A und B statt Tiernamen; Farben anders als sonst
  const [ca, cb] = [v.th.series[4]!, v.th.series[2]!];
  curve(v, a, 40, (x) => at(run.n, x), ca, { width: 2.8 });
  curve(v, a, 40, (x) => at(run.p, x), cb, { width: 2.8, dash: [7, 4] });
  const xa = peaks(run.n, 0.5)[0]!;
  const xb = peaks(run.p, 0.5)[0]!;
  label(v, 'A', a.X(xa), a.Y(at(run.n, xa)) - 11, { size: 15, weight: 800, align: 'center', color: ca, halo: true });
  label(v, 'B', a.X(xb), a.Y(at(run.p, xb)) - 11, { size: 15, weight: 800, align: 'center', color: cb, halo: true });
}

