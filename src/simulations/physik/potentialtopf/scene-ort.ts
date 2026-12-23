/** Ansicht „Aufenthaltsort“: Wahrscheinlichkeit als Fläche, simulierte Messungen und Vergleich klassisch. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, chips, frame, hotColor, mainColor, pct, sub, table, type Message, type Tv, type View } from './common';
import { classicalProbability, histogram, inRegion, probability, psi, sample } from './model';
import { axes, ball, curve } from './parts';
import { photos } from './tiles';

export interface OrtState {
  n: number;
  a: number;
  b: number;
  /** Zahl der Messungen (0 = keine). */
  count: number;
  seed: number;
  /** Klassische Verteilung einzeichnen. */
  classic: boolean;
  /** Breite in nm (nur für die Ortsangabe). */
  width: number;
  /** Höchstens so viele Messungen zeigen (Abspielen). */
  shown: number;
  hidden: boolean;
}

export const BINS = 20;

const cache = new Map<string, number[]>();
function values(s: OrtState): number[] {
  const key = `${s.n}-${s.count}-${s.seed}`;
  let v = cache.get(key);
  if (!v) {
    if (cache.size > 8) cache.clear();
    v = sample(s.n, s.count, s.seed);
    cache.set(key, v);
  }
  return s.shown < v.length ? v.slice(0, s.shown) : v;
}

/** Ergebnis der Messungen im gewählten Bereich. */
export function ortCounts(s: OrtState): { total: number; inside: number; share: number } {
  const list = values(s);
  const inside = inRegion(list, s.a, s.b);
  return { total: list.length, inside, share: list.length ? inside / list.length : 0 };
}

export function ortMessage(t: Tv, s: OrtState): Message {
  const lo = Math.min(s.a, s.b);
  const hi = Math.max(s.a, s.b);
  const region = t.tr('oRegion', { a: t.fmt.num(lo, 2), b: t.fmt.num(hi, 2), x: t.fmt.num(lo * s.width, 3), y: t.fmt.num(hi * s.width, 3) });
  if (s.hidden) return { tone: 'info', text: `${region} ${t.tr('oHidden', { n: s.n })}` };
  const P = probability(s.n, lo, hi);
  const K = classicalProbability(lo, hi);
  const word = Math.abs(P - K) < 0.0005 ? 'oSame' : P > K ? 'oMore' : 'oLess';
  return { tone: 'info', text: `${region} ${t.tr(word, { n: s.n, p: pct(t, P), k: pct(t, K) })}` };
}

export function drawOrt(v: View, r: Rect, s: OrtState): void {
  const a = frame(v, r, v.tr('tOrt'), ortMessage(v, s));
  const list = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `n-${n}`, label: `n = ${n}`, active: s.n === n }));
  let y = a.y + chips(v, a.x, a.y, a.w, list, 6, 28) + 6;
  const rows = s.count > 0 && !s.hidden ? 3 : 2;
  const tableH = 21 * (rows + 1) + 3;
  const strip = s.count > 0 && !s.hidden ? 20 : 0;
  const h = Math.max(100, a.bottom - y - tableH - strip - 8);
  drawDensity(v, { x: a.x, y, w: a.w, h }, s, strip);
  y += h + strip + 8;

  const lo = Math.min(s.a, s.b);
  const hi = Math.max(s.a, s.b);
  const body: string[][] = [
    [v.tr('oQuantum', { n: sub(s.n) }), s.hidden ? '?' : pct(v, probability(s.n, lo, hi))],
    [v.tr('oClassic'), pct(v, classicalProbability(lo, hi))],
  ];
  if (rows === 3) {
    const c = ortCounts(s);
    body.push([v.tr(c.total === 1 ? 'oMeasOne' : 'oMeas', { k: v.fmt.num(c.inside, 0), n: v.fmt.num(c.total, 0) }), c.total ? pct(v, c.share) : '–']);
  }
  table(v, a.x, y, a.w, [v.tr('oCol'), v.tr('oColP')], body, { widths: [2.2, 1] });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['schachtel', 'lupe', 'seil', 'tunnel', 'wafer', 'chip', 'monitor']);
}

function drawDensity(v: View, r: Rect, s: OrtState, strip: number): void {
  const lo = Math.min(s.a, s.b);
  const hi = Math.max(s.a, s.b);
  const points = s.count > 0 && !s.hidden ? values(s) : [];
  const hist = points.length >= 100 ? histogram(points, BINS).map((k) => (k / points.length) * BINS) : null;
  const max = Math.max(2.2, hist ? Math.ceil(Math.max(...hist) * 1.08 * 2) / 2 : 0);
  const ax = axes(v, r, [0, 1], [0, max], { xTicks: [0, 0.25, 0.5, 0.75, 1], yTicks: max > 3 ? [0, 2, 4] : [0, 1, 2], head: v.tr(hist ? 'axHist' : 'axPsi2', { n: sub(s.n) }), xName: 'x / L' });
  const g = v.g;
  if (hist) {
    g.save();
    g.fillStyle = withAlpha(hotColor(v), v.th.dark ? 0.45 : 0.35);
    g.strokeStyle = withAlpha(hotColor(v), 0.9);
    g.lineWidth = 1;
    hist.forEach((d, i) => {
      const x0 = ax.x(i / BINS);
      const w = ax.x((i + 1) / BINS) - x0;
      g.fillRect(x0 + 0.5, ax.y(d), w - 1, ax.y(0) - ax.y(d));
      g.strokeRect(x0 + 0.5, ax.y(d), w - 1, ax.y(0) - ax.y(d));
    });
    g.restore();
  }
  const f = (u: number) => psi(s.n, u, 1) ** 2;
  curve(v, ax, 0, 1, f, { color: mainColor(v), width: 2.8, fill: { from: lo, to: hi, color: withAlpha(mainColor(v), 0.3) } });
  if (s.classic) curve(v, ax, 0, 1, () => 1, { color: altColor(v), width: 2, dash: [7, 5] });
  // Grenzen des Bereichs
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.4;
  g.setLineDash([4, 4]);
  for (const u of [lo, hi]) {
    g.beginPath();
    g.moveTo(ax.x(u), ax.area.y);
    g.lineTo(ax.x(u), ax.y(0));
    g.stroke();
  }
  g.restore();
  if (strip) {
    // Einzelne Messpunkte unter dem Diagramm (höchstens die letzten 300)
    const base = r.y + r.h + 3;
    points.slice(-300).forEach((u, i) => {
      const inside = u >= lo && u <= hi;
      ball(v, ax.x(u), base + ((i * 7) % 14) + 2, 2.2, inside ? mainColor(v) : withAlpha(v.th.text, 0.45));
    });
  }
}
