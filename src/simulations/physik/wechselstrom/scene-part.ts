/** Ansicht „Bauteile“: Widerstand, Kondensator oder Spule allein an Wechselspannung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, iColor, layout, legend, num, scaled, text, title, uColor, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, currentArrow, curve, dot, segment, symbol, wire } from './graph';
import { deg, partResult, peakOfSine, type Part } from './model';
import { symmetric, upward } from './scale';
import { foot, type ImageKey } from './tiles';

export interface PartState {
  part: Part;
  u: number;
  f: number;
  r: number;
  /** Henry. */
  l: number;
  /** Farad. */
  c: number;
  theta: number;
  hidden: boolean;
}

export const PARTS: readonly Part[] = ['R', 'C', 'L'];
export const partValues = (s: PartState) => partResult(s.part, s.u, s.f, s.r, s.l, s.c);
export const PART_PHOTOS: Record<Part, ImageKey[]> = {
  R: ['widerstand', 'gluehlampe', 'heizluefter', 'toaster'],
  C: ['kondensator', 'anlaufkondensator', 'weiche', 'radio'],
  L: ['spule', 'induktionsherd', 'motor', 'weiche'],
};

export function partMessage(t: Tv, s: PartState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  return { text: t.tr(`part_${s.part}`), tone: s.part === 'C' ? 'ok' : 'info' };
}

export function partRows(t: Tv, s: PartState): Row[] {
  const w = partValues(s);
  const h = s.hidden;
  const name = s.part === 'R' ? 'R' : s.part === 'C' ? 'X_C = 1/(2πfC)' : 'X_L = 2πfL';
  return [
    { label: name, value: scaled(t, w.x, 'Ω', h), strong: true },
    { label: t.tr('currentIU'), value: scaled(t, w.current, 'A', h) },
    { label: t.tr('currentPeak'), value: scaled(t, peakOfSine(w.current), 'A', h) },
    { label: t.tr('phase'), value: `${h ? '?' : num(t, deg(w.phi))}°` },
    { label: t.tr('phaseWord'), value: h ? '?' : t.tr(`lead_${s.part}`) },
  ];
}

function scene(v: View, r: Rect, s: PartState): void {
  const g = v.g;
  const th = v.th;
  const w = partValues(s);
  const u = Math.sin(s.theta);
  const i = Math.sin(s.theta - w.phi);
  const cw = r.w * 0.55;
  const cy = r.y + r.h / 2;
  const x0 = r.x + 18;
  const x1 = r.x + cw - 22;
  const half = Math.min(42, r.h / 2 - 20);
  wire(v, [[x0, cy], [x0, cy - half], [x1, cy - half], [x1, cy + half], [x0, cy + half], [x0, cy]]);
  symbol(v, 'Q', x0, cy);
  symbol(v, s.part, x1, cy, true);
  if (!s.hidden) {
    currentArrow(v, (x0 + x1) / 2, cy - half, i, iColor(v), 38);
    g.save();
    if (s.part === 'C') {
      // Ladung auf den Platten folgt der Spannung
      const sign = u >= 0 ? ['+', '−'] : ['−', '+'];
      g.globalAlpha = 0.25 + 0.75 * Math.abs(u);
      text(v, sign[0]!, x1 - 24, cy - 8, { size: 18, weight: 800, color: uColor(v), align: 'center' });
      text(v, sign[1]!, x1 - 24, cy + 18, { size: 18, weight: 800, color: uColor(v), align: 'center' });
    } else if (s.part === 'L') {
      g.strokeStyle = withAlpha(v.th.series[4]!, 0.15 + 0.7 * Math.abs(i));
      g.lineWidth = 1.8;
      for (const d of [14, 22]) {
        g.beginPath();
        g.ellipse(x1, cy, d, 24, 0, 0, Math.PI * 2);
        g.stroke();
      }
    } else {
      g.fillStyle = withAlpha(th.series[1]!, 0.4 * i * i);
      g.beginPath();
      g.ellipse(x1, cy, 20, 30, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  text(v, `U = ${v.fmt.num(s.u, 0)} V, f = ${v.fmt.num(s.f, 0)} Hz`, (x0 + x1) / 2, cy + half + 17, { size: 12, align: 'center', color: th.muted });
  // Zeigerbild: U als Bezug um ωt gedreht, I um φ dahinter
  const R = Math.max(20, Math.min((r.w - cw - 10) / 2 - 14, r.h / 2 - 14));
  const px = r.x + cw + (r.w - cw) / 2;
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.beginPath();
  g.arc(px, cy, R, 0, Math.PI * 2);
  g.moveTo(px - R, cy);
  g.lineTo(px + R, cy);
  g.stroke();
  g.restore();
  if (s.hidden) {
    text(v, '?', px, cy, { size: 26, weight: 700, color: th.muted, align: 'center', base: 'middle' });
    return;
  }
  const ua = s.theta;
  const ia = s.theta - w.phi;
  const il = s.part === 'R' ? 0.6 : 0.7;
  arrow(v, px, cy, px + Math.cos(ua) * R, cy - Math.sin(ua) * R, uColor(v), 3);
  arrow(v, px, cy, px + Math.cos(ia) * R * il, cy - Math.sin(ia) * R * il, iColor(v), 3);
}

function graphs(v: View, r: Rect, s: PartState): void {
  const w = partValues(s);
  const up = peakOfSine(s.u);
  const T = 1000 / s.f;
  const fmt = (x: number) => v.fmt.num(x, 3);
  const lg = legend(v, r.x, r.y, r.w, [
    { label: 'u(t)', color: uColor(v) },
    { label: v.tr('iScaled'), color: iColor(v) },
    { label: v.tr('xOfF'), color: v.th.series[3]! },
  ]);
  const h = (r.h - lg) / 2;
  const tu = symmetric(up);
  const xTicks = [0, T / 2, T, (3 * T) / 2, 2 * T];
  const a1 = axes(v, { x: r.x, y: r.y + lg, w: r.w, h }, { xMax: 2 * T, yMin: tu[0]!, yMax: tu[4]!, xTicks, yTicks: [tu[0]!, 0, tu[4]!], xLabel: v.tr('axisT'), yLabel: v.tr('axisU'), format: fmt });
  const theta = (ms: number) => (2 * Math.PI * ms) / T;
  const now = (s.theta / (2 * Math.PI)) * T;
  curve(v, a1, (x) => up * Math.sin(theta(x)), 0, 2 * T, uColor(v));
  if (!s.hidden) {
    curve(v, a1, (x) => up * 0.65 * Math.sin(theta(x) - w.phi), 0, 2 * T, iColor(v));
    dot(v, a1.X(now), a1.Y(up * 0.65 * Math.sin(s.theta - w.phi)), iColor(v));
  }
  dot(v, a1.X(now), a1.Y(up * Math.sin(s.theta)), uColor(v));
  // Widerstand als Funktion der Frequenz (1 … 1000 Hz)
  const at = (f: number) => partResult(s.part, s.u, f, s.r, s.l, s.c).x;
  const yMax = s.part === 'R' ? s.r * 2 : s.part === 'L' ? at(1000) : Math.max(at(50), Math.min(at(10), at(s.f) * 2.5));
  const tx = upward(yMax, 2);
  const a2 = axes(v, { x: r.x, y: r.y + lg + h, w: r.w, h }, {
    xMax: 1000,
    yMin: 0,
    yMax: tx[2]!,
    xTicks: [0, 250, 500, 750, 1000],
    yTicks: tx,
    xLabel: v.tr('axisF'),
    yLabel: s.part === 'R' ? 'R in Ω' : s.part === 'C' ? 'X_C in Ω' : 'X_L in Ω',
    format: s.hidden ? (x) => (x === 0 || [250, 500, 750, 1000].includes(x) ? fmt(x) : '?') : fmt,
  });
  if (!s.hidden) {
    curve(v, a2, at, 1, 1000, v.th.series[3]!, 2.5, [], 500);
    const y = Math.min(w.x, tx[2]!);
    segment(v, a2.X(s.f), a2.plot.y + a2.plot.h, a2.X(s.f), a2.Y(y), withAlpha(v.th.text, 0.4), 1.2, [4, 3]);
    dot(v, a2.X(s.f), a2.Y(y), v.th.series[3]!);
  }
}

export function drawPart(v: View, r: Rect, s: PartState): void {
  title(v, v.tr('partTitle'), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    PARTS.map((k) => ({ id: `bt-${k}`, label: v.tr(`pn_${k}`), active: k === s.part })),
  );
  const l = layout(v, r, 34, { a: 0.17, b: 0.34, t: 0.17 });
  scene(v, l.a, s);
  graphs(v, l.b, s);
  values(v, l.t, partRows(v, s));
  foot(v, l.foot, partMessage(v, s), PART_PHOTOS[s.part]);
}

