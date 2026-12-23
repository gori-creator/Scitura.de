/** Ansicht „Kreisel und Bahnen“: Präzession der Radfelge, Komet und Vorbeiflug. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, forceColor, layout, legend, linColor, num, okColor, q, rotColor, text, title, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, curve, dot, niceCeil, segment, ticks, turnArrow } from './graph';
import { flyby, G, orbit, orbitAt, precession, type Precession } from './model';
import { foot, type ImageKey } from './tiles';

export type TopTopic = 'felge' | 'planet' | 'vorbei';
export const TOP_TOPICS: readonly TopTopic[] = ['felge', 'planet', 'vorbei'];

export interface TopState {
  topic: TopTopic;
  wm: number;
  wr: number;
  wd: number;
  wn: number;
  /** Präzessionswinkel der Achse (nur durch Abspielen bzw. Regler). */
  psi: number;
  /** Komet: große Halbachse in AE, Exzentrizität, Zeit als Bruchteil der Umlaufzeit. */
  pa: number;
  pe: number;
  phase: number;
  vm: number;
  vv: number;
  vb: number;
  vx: number;
  hidden: boolean;
}

export const TOP_PHOTOS: Record<TopTopic, ImageKey[]> = {
  felge: ['felge', 'gyroskop', 'kreisel', 'rad'],
  planet: ['komet', 'sonne', 'satellit', 'erde'],
  vorbei: ['fussball', 'satellit', 'rugby', 'pingpong'],
};

export const gyroValues = (s: TopState): Precession => precession(s.wm, s.wr, s.wd, s.wn);
export const planetValues = (s: TopState) => ({ o: orbit(s.pa, s.pe), p: orbitAt(s.pa, s.pe, s.phase) });
export const flyValues = (s: TopState) => flyby(s.vm, s.vv, s.vb, s.vx);

export function topMessage(t: Tv, s: TopState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.topic === 'felge') {
    const g = gyroValues(s);
    if (g.omega === null) return { text: t.tr('gyroStill'), tone: 'no' };
    return { text: t.tr(g.valid ? 'gyroOk' : 'gyroSlow'), tone: g.valid ? 'ok' : 'no' };
  }
  if (s.topic === 'planet') return { text: t.tr(s.pe === 0 ? 'planetCircle' : 'planetEllipse'), tone: 'info' };
  return { text: t.tr(s.vb === 0 ? 'flyZero' : 'flyLine'), tone: s.vb === 0 ? 'no' : 'ok' };
}

export function topRows(t: Tv, s: TopState): Row[] {
  const h = s.hidden;
  if (s.topic === 'felge') {
    const g = gyroValues(s);
    const none = t.tr('dashNone');
    return [
      { label: t.tr('rowJrim'), value: q(t, g.j, 'kg·m²', h) },
      { label: t.tr('rowSpin'), value: q(t, g.w, 'rad/s', h) },
      { label: t.tr('rowL'), value: q(t, g.L, 'kg·m²/s', h), strong: true },
      { label: t.tr('rowGravity'), value: q(t, s.wm * G, 'N', h) },
      { label: t.tr('rowM'), value: q(t, g.M, 'N·m', h) },
      { label: t.tr('rowOmegaP'), value: g.omega === null ? none : q(t, g.omega, 'rad/s', h), strong: true },
      { label: t.tr('rowPeriod'), value: g.period === null ? none : q(t, g.period, 's', h) },
    ];
  }
  if (s.topic === 'planet') {
    const { o, p } = planetValues(s);
    const km = (x: number) => q(t, x / 1000, 'km/s', h);
    const prod = (r: number, speed: number) => (h ? '?' : num(t, (r * speed) / 1000));
    return [
      { label: t.tr('rowPeri'), value: q(t, o.rp, 'AE', h) },
      { label: t.tr('rowVp'), value: km(o.vp) },
      { label: t.tr('rowAph'), value: q(t, o.ra, 'AE', h) },
      { label: t.tr('rowVa'), value: km(o.va) },
      { label: t.tr('rowProdP'), value: `${prod(o.rp, o.vp)}\u00A0AE·km/s`, strong: true },
      { label: t.tr('rowProdA'), value: `${prod(o.ra, o.va)}\u00A0AE·km/s`, strong: true },
      { label: t.tr('rowYears'), value: q(t, o.years, 'a', h) },
      { label: t.tr('rowNowR'), value: q(t, p.r, 'AE', h) },
      { label: t.tr('rowNowV'), value: km(p.v) },
    ];
  }
  const f = flyValues(s);
  return [
    { label: t.tr('rowDist'), value: q(t, f.r, 'm', h) },
    { label: t.tr('rowSin'), value: h ? '?' : num(t, f.sin) },
    { label: t.tr('rowPerp'), value: q(t, f.r * f.sin, 'm', h) },
    { label: t.tr('rowL'), value: q(t, f.L, 'kg·m²/s', h), strong: true },
  ];
}

/* ---------------- Radfelge ---------------- */

/** Seitenansicht: Seil, Achse und Rad (verkürzt, je nach Präzessionswinkel). */
function wheelSide(v: View, r: Rect, s: TopState): void {
  const g = v.g;
  const th = v.th;
  const still = gyroValues(s).omega === null;
  const px = r.x + r.w * 0.42;
  const py = r.y + r.h * 0.5;
  const scale = Math.min((r.w * 0.5) / 0.6, (r.h - 40) / 0.75);
  const c = still ? 0 : Math.cos(s.psi);
  const sn = still ? 1 : Math.sin(s.psi);
  const wx = px + s.wd * scale * c * 1.6;
  const wy = still ? py + s.wd * scale * 1.6 : py;
  segment(v, px - 36, r.y + 16, px + 36, r.y + 16, th.text, 3);
  segment(v, px, r.y + 16, px, py, withAlpha(th.text, 0.6), 2);
  segment(v, px, py, wx, wy, th.text, 4);
  const R = s.wr * scale * 0.75;
  g.save();
  g.strokeStyle = linColor(v);
  g.lineWidth = 5;
  g.beginPath();
  if (still) g.ellipse(wx, wy, R, R * 0.22, 0, 0, Math.PI * 2);
  else g.ellipse(wx, wy, Math.max(3, R * Math.abs(sn)), R, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  dot(v, px, py, th.text, 4);
  dot(v, wx, wy, linColor(v), 4.5);
  arrow(v, wx, wy, wx, Math.min(r.y + r.h - 16, wy + 36 + s.wm * 4), forceColor(v), 3);
  arrow(v, px + 7, py, px + 7, py - 34 - s.wm * 4, okColor(v), 3);
  text(v, v.tr('sideView'), r.x, r.y + 12, { size: 12, color: th.muted });
  text(v, v.tr('gyroWeight'), r.x + r.w, r.y + r.h - 2, { size: 12, color: forceColor(v), weight: 700, align: 'right' });
  text(v, v.tr('gyroRope'), r.x, r.y + r.h - 2, { size: 12, color: okColor(v), weight: 700 });
}

/** Draufsicht: L längs der Achse, M quer dazu; L dreht sich in Richtung M. */
function wheelTop(v: View, r: Rect, s: TopState): void {
  const th = v.th;
  const g = gyroValues(s);
  const lg = legend(v, r.x, r.y, r.w, [
    { label: v.tr('vecL'), color: linColor(v) },
    { label: v.tr('vecM'), color: rotColor(v) },
    { label: v.tr('vecPath'), color: th.muted, dash: true },
  ]);
  const cx = r.x + r.w / 2;
  const cy = r.y + lg + (r.h - lg) / 2;
  const R = Math.max(30, Math.min(r.w / 2 - 20, (r.h - lg) / 2 - 16));
  const p = v.g;
  p.save();
  p.setLineDash([4, 4]);
  p.strokeStyle = withAlpha(th.text, 0.35);
  p.beginPath();
  p.arc(cx, cy, R * 0.8, 0, Math.PI * 2);
  p.stroke();
  p.restore();
  dot(v, cx, cy, th.text, 5);
  if (g.omega === null) {
    text(v, v.tr('gyroNoL'), cx, cy - 16, { size: 13, color: th.muted, align: 'center' });
    return;
  }
  const c = Math.cos(s.psi);
  const sn = -Math.sin(s.psi);
  const tipx = cx + c * R * 0.8;
  const tipy = cy + sn * R * 0.8;
  arrow(v, cx, cy, tipx, tipy, linColor(v), 4);
  // Drehmoment quer zur Achse, in Richtung der Präzession
  arrow(v, tipx, tipy, tipx + Math.sin(-s.psi) * R * 0.35, tipy - Math.cos(s.psi) * R * 0.35, rotColor(v), 3);
  turnArrow(v, cx, cy, Math.max(14, R * 0.3), 1, th.muted);
}

/* ---------------- Komet ---------------- */

/** Bahn mit Sonne im Brennpunkt und zwei gleich große Flächen in gleichen Zeiten. */
function cometScene(v: View, r: Rect, s: TopState): void {
  const g = v.g;
  const th = v.th;
  const { p } = planetValues(s);
  const a = s.pa;
  const e = s.pe;
  const b = a * Math.sqrt(1 - e * e);
  const scale = Math.min((r.w - 24) / (2 * a), (r.h - 40) / (2 * b));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 2;
  const sx = cx + a * e * scale;
  const toX = (x: number) => sx + x * scale;
  const toY = (y: number) => cy - y * scale;
  const sector = (from: number, color: string) => {
    g.save();
    g.beginPath();
    g.moveTo(sx, cy);
    for (let i = 0; i <= 24; i++) {
      const q2 = orbitAt(a, e, from + (i / 24) * 0.08);
      g.lineTo(toX(q2.x), toY(q2.y));
    }
    g.closePath();
    g.fillStyle = withAlpha(color, th.dark ? 0.35 : 0.25);
    g.fill();
    g.restore();
  };
  sector(-0.04, linColor(v));
  sector(0.46, rotColor(v));
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 1.5;
  g.beginPath();
  g.ellipse(cx, cy, a * scale, b * scale, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  dot(v, sx, cy, th.series[3]!, 9);
  const x = toX(p.x);
  const y = toY(p.y);
  segment(v, sx, cy, x, y, withAlpha(th.text, 0.4), 1.2, [4, 3]);
  if (!s.hidden) {
    const q2 = orbitAt(a, e, s.phase + 0.001);
    const dx = q2.x - p.x;
    const dy = q2.y - p.y;
    const n = Math.hypot(dx, dy) || 1;
    const len = 14 + (p.v / 1000) * 0.6;
    arrow(v, x, y, x + (dx / n) * len, y - (dy / n) * len, okColor(v), 3);
  }
  dot(v, x, y, okColor(v), 6);
  text(v, v.tr('perihel'), r.x + r.w, r.y + r.h - 2, { size: 12, color: linColor(v), weight: 700, align: 'right' });
  text(v, v.tr('aphel'), r.x, r.y + r.h - 2, { size: 12, color: rotColor(v), weight: 700 });
  text(v, v.tr('sameArea'), r.x, r.y + 12, { size: 12, color: th.muted });
}

function cometGraphs(v: View, r: Rect, s: TopState): void {
  const { o } = planetValues(s);
  const h = (r.h - 6) / 2;
  const x = [0, 0.5, 1];
  const fmt = (n: number) => v.fmt.num(n);
  const plot = (top: number, f: (ph: number) => number, max: number, label: string, color: string) => {
    const a = axes(v, { x: r.x, y: top, w: r.w, h }, { xMax: 1, yMin: 0, yMax: max, xTicks: x, yTicks: s.hidden ? [0] : ticks(max), xLabel: v.tr('axisPhase'), yLabel: label, format: fmt });
    if (s.hidden) return;
    curve(v, a, f, 0, 1, color);
    dot(v, a.X(s.phase), a.Y(f(s.phase)), color);
  };
  plot(r.y, (ph) => orbitAt(s.pa, s.pe, ph).r, niceCeil(o.ra), v.tr('axisOrbitR'), linColor(v));
  plot(r.y + h + 6, (ph) => orbitAt(s.pa, s.pe, ph).v / 1000, niceCeil(o.vp / 1000), v.tr('axisOrbitV'), rotColor(v));
}

/* ---------------- Vorbeiflug ---------------- */

/** Gerade Bahn im Abstand b am Punkt O vorbei. */
function flyScene(v: View, r: Rect, s: TopState): void {
  const g = v.g;
  const th = v.th;
  const f = flyValues(s);
  const scale = Math.min((r.w - 24) / 8.6, (r.h - 44) / 3.4);
  const ox = r.x + r.w / 2;
  const oy = r.y + r.h - 20;
  const py = oy - s.vb * scale;
  const px = ox + s.vx * scale;
  segment(v, r.x + 6, py, r.x + r.w - 6, py, withAlpha(th.text, 0.35), 1.5, [5, 4]);
  // Vom Ortsvektor in gleichen Zeiten überstrichenes Dreieck
  g.save();
  g.beginPath();
  g.moveTo(ox, oy);
  g.lineTo(px, py);
  g.lineTo(px + Math.min(s.vv * 0.4 * scale, r.x + r.w - 8 - px), py);
  g.closePath();
  g.fillStyle = withAlpha(linColor(v), th.dark ? 0.35 : 0.22);
  g.fill();
  g.restore();
  segment(v, ox, oy, px, py, linColor(v), 2);
  if (s.vb > 0) segment(v, ox, oy, ox, py, okColor(v), 2.5, [3, 3]);
  dot(v, ox, oy, th.text, 5);
  arrow(v, px, py, px + 14 + s.vv * 8, py, rotColor(v), 3);
  dot(v, px, py, rotColor(v), 7);
  text(v, `O`, ox + 9, oy + 4, { size: 13, weight: 700 });
  text(v, `b = ${v.fmt.num(s.vb)} m`, r.x, r.y + r.h - 2, { size: 12, color: okColor(v), weight: 700 });
  text(v, `r = ${s.hidden ? '?' : num(v, f.r)} m`, r.x + r.w, r.y + r.h - 2, { size: 12, color: linColor(v), weight: 700, align: 'right' });
  text(v, `v = ${v.fmt.num(s.vv)} m/s`, r.x, r.y + 12, { size: 12, color: rotColor(v), weight: 700 });
}

function flyGraphs(v: View, r: Rect, s: TopState): void {
  const h = (r.h - 6) / 2;
  const xs = [-4, -2, 0, 2, 4];
  const fmt = (n: number) => v.fmt.num(n);
  const plot = (top: number, f: (x: number) => number, max: number, label: string, color: string) => {
    const a = axes(v, { x: r.x, y: top, w: r.w, h }, { xMin: -4, xMax: 4, yMin: 0, yMax: max, xTicks: xs, yTicks: s.hidden ? [0] : ticks(max), xLabel: v.tr('axisX'), yLabel: label, format: fmt });
    if (s.hidden) return;
    curve(v, a, f, -4, 4, color);
    dot(v, a.X(s.vx), a.Y(f(s.vx)), color);
  };
  const rMax = niceCeil(Math.hypot(4, s.vb));
  plot(r.y, (x) => flyby(s.vm, s.vv, s.vb, x).r, rMax, v.tr('axisDist'), linColor(v));
  const lMax = niceCeil(Math.max(0.1, s.vm * s.vv * s.vb) * 1.4);
  plot(r.y + h + 6, (x) => flyby(s.vm, s.vv, s.vb, x).L, lMax, v.tr('axisLfly'), rotColor(v));
}

export function drawTop(v: View, r: Rect, s: TopState): void {
  title(v, v.tr(`topTitle_${s.topic}`), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    TOP_TOPICS.map((k) => ({ id: `kt-${k}`, label: v.tr(`kt_${k}`), active: k === s.topic })),
  );
  const l = layout(v, r, 34, { a: 0.23, b: 0.31, t: 0.22, wide: 0.52, body: 0.7 });
  if (s.topic === 'felge') {
    wheelSide(v, l.a, s);
    wheelTop(v, l.b, s);
  } else if (s.topic === 'planet') {
    cometScene(v, l.a, s);
    cometGraphs(v, l.b, s);
  } else {
    flyScene(v, l.a, s);
    flyGraphs(v, l.b, s);
  }
  values(v, l.t, topRows(v, s));
  foot(v, l.foot, topMessage(v, s), TOP_PHOTOS[s.topic]);
}
