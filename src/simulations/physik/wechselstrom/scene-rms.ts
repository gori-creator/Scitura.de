/** Ansicht „Effektivwert“: u(t) und p(t) an einem Widerstand, mittlere Leistung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, iColor, layout, legend, num, pColor, q, scaled, text, title, uColor, values, type Message, type Row, type Tv, type View } from './common';
import { area, axes, currentArrow, curve, dot, segment, symbol, wire } from './graph';
import { resistorPower, rmsOf, SHAPES, shapeValue, type Shape } from './model';
import { symmetric, upward } from './scale';
import { foot, type ImageKey } from './tiles';

export interface RmsState {
  peak: number;
  shape: Shape;
  r: number;
  theta: number;
  hidden: boolean;
}

export const rmsValues = (s: RmsState): { rms: number; power: number; current: number; peakPower: number } => {
  const rms = rmsOf(s.shape, s.peak);
  return { rms, power: resistorPower(s.shape, s.peak, s.r), current: rms / s.r, peakPower: (s.peak * s.peak) / s.r };
};

export function rmsMessage(t: Tv, s: RmsState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = rmsValues(s);
  const main =
    s.shape === 'sin'
      ? t.tr('rmsSin', { rms: num(t, w.rms), peak: num(t, s.peak) })
      : s.shape === 'rect'
        ? t.tr('rmsRect')
        : t.tr('rmsTri');
  return { text: s.peak >= 100 ? `${main} ${t.tr('safety')}` : main, tone: s.peak >= 100 ? 'no' : 'info' };
}

export function rmsRows(t: Tv, s: RmsState): Row[] {
  const w = rmsValues(s);
  const h = s.hidden;
  return [
    { label: t.tr('peakRow'), value: q(t, s.peak, 'V') },
    { label: t.tr(`rms_${s.shape}`), value: q(t, w.rms, 'V', h), strong: true },
    { label: t.tr('meanU'), value: q(t, 0, 'V') },
    { label: t.tr('currentRms'), value: q(t, w.current, 'A', h) },
    { label: t.tr('meanP'), value: scaled(t, w.power, 'W', h), strong: true },
  ];
}

export const rmsPhotos = (power: number): ImageKey[] => (power >= 700 ? ['wasserkocher', 'heizluefter', 'messstecker', 'zaehler'] : ['gluehlampe', 'oszi', 'messstecker', 'steckdose']);

function circuit(v: View, r: Rect, s: RmsState): void {
  const g = v.g;
  const cy = r.y + r.h / 2 + (v.compact ? -4 : 6);
  const x0 = r.x + 24;
  const x1 = r.x + Math.min(r.w - 34, r.w * 0.78);
  const half = Math.min(38, r.h * (v.compact ? 0.27 : 0.3));
  const top = cy - half;
  const bottom = cy + half;
  const u = shapeValue(s.shape, s.theta);
  const heat = s.hidden ? 0.2 : u * u;
  g.save();
  g.fillStyle = withAlpha(v.th.series[1]!, 0.45 * heat);
  g.beginPath();
  g.ellipse(x1, cy, 24, 34, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  wire(v, [[x0, cy], [x0, top], [x1, top], [x1, bottom], [x0, bottom], [x0, cy]]);
  symbol(v, 'Q', x0, cy);
  symbol(v, 'R', x1, cy, true);
  currentArrow(v, (x0 + x1) / 2, top, u, iColor(v), 40);
  text(v, `R = ${v.fmt.num(s.r, 0)} Ω`, (x0 + x1) / 2, bottom + 17, { size: 12.5, align: 'center' });
  text(v, v.tr('nowHeat'), (x0 + x1) / 2, cy + 4, { size: 12, color: v.th.muted, align: 'center' });
}

function graphs(v: View, r: Rect, s: RmsState): void {
  const w = rmsValues(s);
  const fmt = (x: number) => v.fmt.num(x, 3);
  const xTicks = [0, 10, 20, 30, 40];
  const theta = (ms: number) => (2 * Math.PI * ms) / 20;
  const now = (s.theta / (2 * Math.PI)) * 20;
  const lg = legend(v, r.x, r.y, r.w, [
    { label: 'u(t)', color: uColor(v) },
    { label: '±U_eff', color: v.th.series[3]!, dash: true },
    { label: 'p(t)', color: pColor(v) },
    { label: v.tr('meanLine'), color: v.th.text, dash: true },
  ]);
  const h = (r.h - lg) / 2;
  const tu = symmetric(s.peak);
  const a1 = axes(v, { x: r.x, y: r.y + lg, w: r.w, h }, { xMax: 40, yMin: tu[0]!, yMax: tu[4]!, xTicks, yTicks: [tu[0]!, 0, tu[4]!], xLabel: '', yLabel: v.tr('axisU'), format: fmt });
  curve(v, a1, (x) => s.peak * shapeValue(s.shape, theta(x)), 0, 40, uColor(v), 2.5, [], 400);
  if (!s.hidden) for (const sign of [1, -1]) segment(v, a1.plot.x, a1.Y(sign * w.rms), a1.plot.x + a1.plot.w, a1.Y(sign * w.rms), v.th.series[3]!, 1.8, [6, 4]);
  dot(v, a1.X(now), a1.Y(s.peak * shapeValue(s.shape, s.theta)), uColor(v));
  const tp = upward(w.peakPower, 2);
  const a2 = axes(v, { x: r.x, y: r.y + lg + h, w: r.w, h }, {
    xMax: 40,
    yMin: 0,
    yMax: tp[2]!,
    xTicks,
    yTicks: tp,
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisP'),
    format: s.hidden ? (x) => (x === 0 ? '0' : xTicks.includes(x) ? fmt(x) : '?') : fmt,
  });
  const p = (x: number) => (s.peak * shapeValue(s.shape, theta(x))) ** 2 / s.r;
  if (!s.hidden) {
    area(v, a2, p, 0, 40, pColor(v), iColor(v));
    curve(v, a2, p, 0, 40, pColor(v), 2.2, [], 400);
    segment(v, a2.plot.x, a2.Y(w.power), a2.plot.x + a2.plot.w, a2.Y(w.power), v.th.text, 1.8, [6, 4]);
    dot(v, a2.X(now), a2.Y(p(now)), pColor(v));
  }
}

export function drawRms(v: View, r: Rect, s: RmsState): void {
  title(v, v.tr('rmsTitle'), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    SHAPES.map((sh) => ({ id: `form-${sh}`, label: v.tr(`sh_${sh}`), active: sh === s.shape })),
  );
  const l = layout(v, r, 34, { a: 0.15, b: 0.33, t: 0.18 });
  circuit(v, l.a, s);
  graphs(v, l.b, s);
  values(v, l.t, rmsRows(v, s));
  foot(v, l.foot, rmsMessage(v, s), rmsPhotos(rmsValues(s).power));
}
