/** Ansicht „Erzeugen“: Leiterschleife dreht sich im Magnetfeld, U(t) = N·B·A·ω·sin ωt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, layout, num, q, scaled, text, title, uColor, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, currentArrow, curve, dot, segment, symbol, wire } from './graph';
import { flux, generatorPeak, generatorVoltage, period } from './model';
import { symmetric } from './scale';
import { foot, type ImageKey } from './tiles';

export interface GenState {
  /** Windungen. */
  n: number;
  /** Flussdichte in mT. */
  b: number;
  /** Fläche in cm². */
  area: number;
  f: number;
  /** Drehwinkel ωt in rad (0 … 4π). */
  theta: number;
  hidden: boolean;
}

export const genValues = (s: GenState): { peak: number; u: number; phi: number; t: number } => {
  const b = s.b / 1000;
  const a = s.area / 10000;
  return {
    peak: generatorPeak(s.n, b, a, s.f),
    u: generatorVoltage(s.n, b, a, s.f, s.theta),
    phi: flux(b, a, s.theta),
    t: period(s.f),
  };
};

export function genMessage(t: Tv, s: GenState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const c = Math.abs(Math.sin(s.theta));
  const key = c < 0.15 ? 'genZero' : c > 0.97 ? 'genPeak' : 'genMid';
  return { text: t.tr(key), tone: 'info' };
}

export function genRows(t: Tv, s: GenState): Row[] {
  const w = genValues(s);
  const h = s.hidden;
  return [
    { label: t.tr('peakGen'), value: q(t, w.peak, 'V', h), strong: true },
    { label: t.tr('rmsGen'), value: q(t, w.peak / Math.SQRT2, 'V', h) },
    { label: t.tr('periodRow'), value: scaled(t, w.t, 's', h) },
    { label: t.tr('uNow'), value: q(t, Math.abs(w.u) < w.peak * 1e-9 ? 0 : w.u, 'V', h) },
    { label: t.tr('fluxNow'), value: scaled(t, Math.abs(w.phi) < 1e-12 ? 0 : w.phi, 'Wb', h) },
  ];
}

export const genPhotos = (peak: number): ImageKey[] => (peak < 20 ? ['dynamo', 'fahrrad', 'kurbel', 'generator'] : ['generator', 'windrad', 'wasserturbine', 'turbine']);

/** Schleife entlang der Drehachse gesehen: Pole links und rechts, Feld waagerecht. */
function machine(v: View, r: Rect, s: GenState): void {
  const g = v.g;
  const th = v.th;
  const lampW = Math.min(92, r.w * 0.28);
  const w = r.w - lampW;
  const cx = r.x + w / 2;
  const cy = r.y + r.h / 2;
  const pw = Math.min(34, w * 0.14);
  const ph = Math.min(r.h - 14, 150);
  const poles: [number, string, number][] = [
    [r.x, 'N', 1],
    [r.x + w - pw, 'S', 2],
  ];
  for (const [x, label, color] of poles) {
    box(v, { x, y: cy - ph / 2, w: pw, h: ph }, { fill: withAlpha(th.series[color]!, 0.4), stroke: th.series[color]! });
    text(v, label, x + pw / 2, cy + 5, { size: 15, weight: 800, align: 'center' });
  }
  const gap = w - 2 * pw;
  for (const off of [-0.33, 0, 0.33]) {
    const y = cy + off * ph;
    arrow(v, r.x + pw + 3, y, r.x + pw + gap - 3, y, withAlpha(th.text, 0.22), 1.6);
  }
  const half = Math.min(ph / 2 - 6, gap / 2 - 24);
  // θ = 0: Schleife senkrecht zum Feld, Normale zeigt entlang B
  const c = Math.cos(s.theta);
  const sn = Math.sin(s.theta);
  const top: [number, number] = [cx - sn * half, cy - c * half];
  const bottom: [number, number] = [cx + sn * half, cy + c * half];
  segment(v, top[0], top[1], bottom[0], bottom[1], uColor(v), 7);
  arrow(v, cx, cy, cx + c * half * 0.75, cy - sn * half * 0.75, th.text, 2.2, [4, 3]);
  const out = Math.abs(sn) < 0.05 ? 0 : sn > 0 ? 1 : -1;
  for (const [p, dir] of [[top, out], [bottom, -out]] as const) {
    dot(v, p[0], p[1], th.bg, 8);
    g.save();
    g.strokeStyle = uColor(v);
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(p[0], p[1], 8, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    if (dir > 0) dot(v, p[0], p[1], uColor(v), 2.8);
    else if (dir < 0) {
      segment(v, p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4, uColor(v), 2);
      segment(v, p[0] - 4, p[1] + 4, p[0] + 4, p[1] - 4, uColor(v), 2);
    }
  }
  dot(v, cx, cy, th.text, 3.5);
  // Lampe am Stromkreis: Helligkeit folgt dem Betrag der Spannung
  const lx = r.x + r.w - lampW / 2 + 4;
  const glow = s.hidden ? 0.3 : Math.abs(sn);
  g.save();
  g.fillStyle = withAlpha(th.series[3]!, 0.55 * glow);
  g.beginPath();
  g.arc(lx, cy - 18, 26, 0, Math.PI * 2);
  g.fill();
  g.restore();
  wire(v, [[lx - 14, cy - 18], [lx - 30, cy - 18], [lx - 30, cy + 30], [lx + 30, cy + 30], [lx + 30, cy - 18], [lx + 14, cy - 18]]);
  symbol(v, 'lamp', lx, cy - 18);
  currentArrow(v, lx, cy + 30, sn, uColor(v), 34);
}

function graphs(v: View, r: Rect, s: GenState): void {
  const w = genValues(s);
  const T = w.t;
  const ms = 1000;
  const xTicks = [0, T / 2, T, (3 * T) / 2, 2 * T].map((x) => x * ms);
  const fmt = (x: number) => v.fmt.num(x, 3);
  const two = !v.compact;
  const uRect: Rect = two ? { x: r.x, y: r.y + r.h * 0.42, w: r.w, h: r.h * 0.58 } : r;
  const theta = (tms: number) => (2 * Math.PI * tms) / ms / T;
  const now = (s.theta / (2 * Math.PI)) * T * ms;
  const b = s.b / 1000;
  const a = s.area / 10000;
  if (two) {
    const fr: Rect = { x: r.x, y: r.y, w: r.w, h: r.h * 0.4 };
    const max = b * a * 1000;
    const ticks = symmetric(max);
    const ax = axes(v, fr, { xMax: 2 * T * ms, yMin: ticks[0]!, yMax: ticks[4]!, xTicks, yTicks: [ticks[0]!, 0, ticks[4]!], xLabel: '', yLabel: v.tr('axisFlux'), format: fmt });
    if (!s.hidden) {
      curve(v, ax, (x) => flux(b, a, theta(x)) * 1000, 0, 2 * T * ms, v.th.series[3]!);
      dot(v, ax.X(now), ax.Y(w.phi * 1000), v.th.series[3]!);
    }
  }
  const ticks = symmetric(w.peak);
  const ax = axes(v, uRect, {
    xMax: 2 * T * ms,
    yMin: ticks[0]!,
    yMax: ticks[4]!,
    xTicks,
    yTicks: ticks,
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisU'),
    format: s.hidden ? (x) => (x === 0 ? '0' : xTicks.includes(x) ? fmt(x) : '?') : fmt,
  });
  if (!s.hidden) {
    curve(v, ax, (x) => generatorVoltage(s.n, b, a, s.f, theta(x)), 0, 2 * T * ms, uColor(v));
    segment(v, ax.X(now), ax.plot.y, ax.X(now), ax.plot.y + ax.plot.h, withAlpha(v.th.text, 0.4), 1.2, [4, 3]);
    dot(v, ax.X(now), ax.Y(w.u), uColor(v));
  } else text(v, '?', ax.plot.x + ax.plot.w / 2, ax.plot.y + ax.plot.h / 2, { size: 28, weight: 700, color: v.th.muted, align: 'center', base: 'middle' });
}

export function drawGen(v: View, r: Rect, s: GenState): void {
  title(v, v.tr('genTitle'), r.w);
  const l = layout(v, r, 0, { a: 0.25, b: 0.29, t: 0.18 });
  machine(v, l.a, s);
  graphs(v, l.b, s);
  values(v, l.t, genRows(v, s));
  foot(v, l.foot, genMessage(v, s), genPhotos(genValues(s).peak));
}
