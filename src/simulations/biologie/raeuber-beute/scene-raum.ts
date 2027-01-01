/** Ansicht „Lebensraum“: Hasen und Füchse als einzelne Tiere, daneben Zählung und Kurve. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, chip, clipTo, curve, frame, label, paragraph, type Axes, type PanelView } from '../../../sim-core/bio';
import { drawBush, drawFox, drawHare, drawMeadow, foxColor, preyColor } from './draw';
import { at, WILD, type Animal, type Wild } from './model';

/** Kurve als Zahl der Tiere je Art mit Bild */
export function countBox(v: PanelView, b: Rect, kind: 'prey' | 'fox', text: string): void {
  const g = v.g;
  roundRect(g, b.x, b.y, b.w, b.h, 10);
  g.fillStyle = withAlpha(kind === 'prey' ? preyColor(v) : foxColor(v), v.th.dark ? 0.24 : 0.12);
  g.fill();
  const s = Math.min(20, b.h * 0.5);
  if (kind === 'prey') drawHare(g, b.x + s + 9, b.y + b.h / 2 + 1, s, 1, 0, false, 1, v.image('hare'));
  else drawFox(g, b.x + s + 9, b.y + b.h / 2, s, 1, 0, 1, v.image('fox'));
  label(v, text, b.x + b.w - 12, b.y + b.h / 2, { size: 18, weight: 750, align: 'right' });
}

/** Weg eines Tieres: ruhige, für jedes Tier andere Schleifen; 0…1 im Feld */
export function path(seed: number, t: number, speed: number): { x: number; y: number; dx: number } {
  const f = (k: number) => (seed * 997 * k) % 1;
  const w1 = speed * (0.6 + f(3) * 0.6);
  const w2 = speed * (0.5 + f(5) * 0.7);
  const [p1, p2, p3] = [f(7) * 6.283, f(11) * 6.283, f(13) * 6.283];
  const x = 0.5 + (0.3 + 0.12 * f(17)) * Math.sin(w1 * t + p1) + (f(19) - 0.5) * 0.24 + 0.04 * Math.sin(2.7 * w1 * t + p3);
  const y = 0.5 + (0.28 + 0.12 * f(23)) * Math.sin(w2 * t + p2) + (f(29) - 0.5) * 0.2;
  return { x: Math.max(0.05, Math.min(0.95, x)), y: Math.max(0.02, Math.min(0.98, y)), dx: Math.cos(w1 * t + p1) };
}

const BUSHES = [
  [0.15, 0.3],
  [0.84, 0.22],
  [0.52, 0.52],
  [0.2, 0.84],
  [0.83, 0.78],
] as const;

/** Im Diagramm ziehen: Jahr wählen */
export function timeGrab(v: PanelView, a: Axes, max: number, set: (x: number) => void): void {
  v.grab('zeit', { x: a.left - 8, y: a.top - 6, w: a.right - a.left + 16, h: a.bottom - a.top + 12 }, (x) => set(Math.max(0, Math.min(max, a.invX(x)))));
}

export interface RaumState {
  w: Wild;
  t: number;
  cover: boolean;
  p0: number;
  setT: (x: number) => void;
}

export function drawWild(v: PanelView, r: Rect, s: RaumState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w1 = narrow ? W : Math.round((W - gap) * 0.58);
  const h1 = narrow ? Math.round((H - gap) * 0.45) : H;
  const box: Rect = { x: pad, y: pad, w: w1, h: h1 };
  const t = v.hide ? 0 : s.t;
  const N = Math.round(at(s.w.n, t));
  const P = Math.round(at(s.w.p, t));
  card(v, box);
  g.save();
  roundRect(g, box.x + 1, box.y + 1, box.w - 2, box.h - 2, 11);
  g.clip();
  drawMeadow(v, box, Math.max(0, (N / WILD.K - 0.35) * 1.4));
  const field: Rect = { x: box.x + 14, y: box.y + box.h * 0.24, w: box.w - 28, h: box.h * 0.7 };
  const size = Math.max(9, Math.min(box.w / 20, box.h / 15));
  const X = (q: number) => field.x + q * field.w;
  const Y = (q: number) => field.y + q * field.h;
  interface Item {
    y: number;
    draw: () => void;
  }
  const items: Item[] = [];
  if (s.cover) BUSHES.forEach(([x, y], i) => items.push({ y: Y(y) + size * 0.4, draw: () => drawBush(g, X(x), Y(y), size * 2.3, i + 1, v.image('hedge')) }));
  const alive = (a: Animal, extra = 0) => a.born <= t && a.died + extra > t;
  const fade = (a: Animal) => Math.min(1, a.born < 0 ? 1 : (t - a.born) / 0.25);
  // Ein Fuchs läuft auf den Hasen zu, den er gleich fängt
  const aim = new Map<number, { x: number; y: number; k: number }>();
  for (const h of s.w.hares) {
    if (h.by === undefined || Math.abs(h.died - t) > 0.3) continue;
    const q = path(h.seed, h.died, 0.55);
    const k = 1 - Math.abs(h.died - t) / 0.3;
    const old = aim.get(h.by);
    if (!old || old.k < k) aim.set(h.by, { x: q.x, y: q.y, k });
  }
  s.w.hares.forEach((h, i) => {
    if (!alive(h, 0.12)) return;
    const q = path(h.seed, Math.min(t, h.died), 0.55);
    const gone = h.died < t ? (t - h.died) / 0.12 : 0;
    const hop = v.still ? 0 : Math.max(0, Math.sin(t * 7 + i * 1.7)) * 0.7;
    const y = Y(q.y);
    const k = 0.78 + 0.34 * q.y;
    items.push({ y: y + size * 0.5 * k, draw: () => drawHare(g, X(q.x), y, size * k, q.dx > 0 ? -1 : 1, hop, false, fade(h) * (1 - gone), v.image('hare')) });
  });
  s.w.foxes.forEach((f, i) => {
    if (!alive(f)) return;
    const q = path(f.seed, t, 0.95);
    const a = aim.get(i);
    const m = a ? a.k * a.k * (3 - 2 * a.k) : 0;
    const x = q.x + (a ? (a.x - q.x) * m : 0);
    const yy = q.y + (a ? (a.y - q.y) * m : 0);
    const dir = a && m > 0.05 && m < 0.95 ? (a.x > q.x ? -1 : 1) : q.dx > 0 ? -1 : 1;
    const k = 0.78 + 0.34 * yy;
    const y = Y(yy);
    items.push({ y: y + size * 0.75 * k, draw: () => drawFox(g, X(x), y, size * 1.5 * k, dir, v.still ? 0.6 : t * 11 + i, fade(f), v.image('fox')) });
  });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();
  roundRect(g, box.x + 8, box.y + 8, 82, 24, 12);
  g.fillStyle = v.th.dark ? 'rgba(18,26,38,0.92)' : 'rgba(255,255,255,0.93)';
  g.fill();
  label(v, v.tr('year', { n: Math.floor(t) }), box.x + 49, box.y + 20, { size: 13, weight: 700, align: 'center' });
  g.restore();

  // Zählung, Kurve, Text
  const rx = narrow ? pad : pad + w1 + gap;
  const rw = narrow ? W : W - w1 - gap;
  let y = narrow ? pad + h1 + gap : pad;
  const cw = (rw - gap) / 2;
  const ch = narrow ? 34 : 44;
  countBox(v, { x: rx, y, w: cw, h: ch }, 'prey', v.hide ? '?' : String(N));
  countBox(v, { x: rx + cw + gap, y, w: cw, h: ch }, 'fox', v.hide ? '?' : String(P));
  y += ch + gap;
  const rest = r.h - pad - y;
  const hc = Math.round((rest - gap) * (narrow ? 0.64 : 0.62));
  const top = Math.ceil(Math.max(40, ...s.w.n) / 40) * 40;
  const a = chart(v, { x: rx, y, w: rw, h: hc }, { title: v.tr('wildTitle'), accent: preyColor(v), x1: WILD.years, y1: top, xTicks: [0, 10, 20, 30, 40], yTicks: [0, top / 4, top / 2, (3 * top) / 4, top], xLabel: v.tr('axYears'), yLabel: v.tr('axNumber') });
  if (v.hide) label(v, '?', (a.left + a.right) / 2, (a.top + a.bottom) / 2, { size: 36, weight: 750, align: 'center', color: v.th.series[4] });
  else if (t > 0) {
    curve(v, a, t, (x) => at(s.w.n, x), preyColor(v), { width: 2.4 });
    curve(v, a, t, (x) => at(s.w.p, x), foxColor(v), { width: 2.4 });
  }
  timeGrab(v, a, WILD.years, s.setT);
  y += hc + gap;
  const info: Rect = { x: rx, y, w: rw, h: r.h - pad - y };
  card(v, info);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let ty = info.y + 10;
    const hw = (w - 6) / 2;
    ([true, false] as const).forEach((on, i) => {
      const b: Rect = { x: x + i * (hw + 6), y: ty, w: hw, h: 26 };
      chip(v, b, v.tr(on ? 'coverOn' : 'coverOff'), on === s.cover, v.th.series[2]!, 12.5);
      v.hit(on ? 'v_ja' : 'v_nein', b, v.tr(on ? 'coverOn' : 'coverOff'));
    });
    ty += 34;
    const end = v.hide ? 'wildAsk' : s.p0 === 0 ? 'wNoFox' : N === 0 ? 'wNoHare' : P === 0 ? 'wFoxGone' : s.cover ? 'wCover' : 'wRun';
    paragraph(v, v.tr(end), x, ty, w, { size: 13.5, maxH: info.y + info.h - ty - 6 });
  });
}

