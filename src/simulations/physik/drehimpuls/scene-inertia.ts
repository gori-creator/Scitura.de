/** Ansicht „Trägheitsmoment“: Massen auf der Stange, Standardkörper mit Steiner, Drehmoment. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chips, fixed, forceColor, layout, linColor, num, okColor, q, rotColor, text, title, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, bars, curve, dot, niceCeil, segment, ticks, turnArrow } from './graph';
import { balanceDecimals, BODY_IDS, bodyInertia, doorInertia, leverArm, rad, rodSystem, roundTo, steiner, torque, type BodyId, type RodSystem } from './model';
import { foot, type ImageKey } from './tiles';

export type InertiaTopic = 'stange' | 'koerper' | 'moment';
export const INERTIA_TOPICS: readonly InertiaTopic[] = ['stange', 'koerper', 'moment'];

export interface InertiaState {
  topic: InertiaTopic;
  rodMass: number;
  ma: number;
  ra: number;
  mb: number;
  rb: number;
  /** Antreibendes Drehmoment an der Stange. */
  md: number;
  body: BodyId;
  mass: number;
  radius: number;
  /** Abstand der Achse vom Schwerpunkt. */
  d: number;
  force: number;
  r: number;
  beta: number;
  doorMass: number;
  angle: number;
  hidden: boolean;
}

/** Breite der Tür in m. */
export const DOOR = 0.9;

export const INERTIA_PHOTOS: Record<InertiaTopic, ImageKey[]> = {
  stange: ['hantel', 'stab', 'schwungrad', 'stosskugel'],
  koerper: ['cd', 'ring', 'pingpong', 'fussball'],
  moment: ['tuer', 'schluessel', 'schubkarre', 'wagenrad'],
};

export const rodValues = (s: InertiaState): RodSystem & { alpha: number } => {
  const sys = rodSystem(s.rodMass, s.ma, s.ra, s.mb, s.rb);
  return { ...sys, alpha: sys.total > 0 ? s.md / sys.total : 0 };
};

export const bodyValues = (s: InertiaState) => {
  const js = bodyInertia(s.body, s.mass, s.radius);
  return { js, shift: s.mass * s.d * s.d, j: steiner(js, s.mass, s.d) };
};

export const momentValues = (s: InertiaState) => {
  const m = torque(s.r, s.force, s.beta);
  const j = doorInertia(s.doorMass, DOOR);
  return { m, h: leverArm(s.r, s.beta), j, alpha: m / j };
};

/** Die Posten J der Stange und ihre Summe mit gemeinsamer Stellenzahl. */
export function rodShown(s: InertiaState): { rod: number; a: number; b: number; total: number; decimals: number } {
  const w = rodValues(s);
  const decimals = Math.max(2, balanceDecimals(w.total));
  const rod = roundTo(w.rod, decimals);
  const a = roundTo(w.a, decimals);
  const b = roundTo(w.b, decimals);
  return { rod, a, b, total: roundTo(rod + a + b, decimals), decimals };
}

/** J_S, Steiner-Anteil und Summe mit gemeinsamer Stellenzahl. */
export function bodyShown(s: InertiaState): { js: number; shift: number; j: number; decimals: number } {
  const w = bodyValues(s);
  const decimals = Math.max(2, balanceDecimals(w.j));
  const js = roundTo(w.js, decimals);
  const shift = roundTo(w.shift, decimals);
  return { js, shift, j: roundTo(js + shift, decimals), decimals };
}

export function inertiaMessage(t: Tv, s: InertiaState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.topic === 'stange') {
    const key = s.ra >= 0.65 && s.rb >= 0.65 ? 'rodFar' : s.ra <= 0.35 && s.rb <= 0.35 ? 'rodNear' : 'rodMid';
    return { text: t.tr(key), tone: key === 'rodFar' ? 'no' : 'info' };
  }
  if (s.topic === 'koerper') return { text: t.tr(s.d > 0 ? 'bodySteiner' : 'bodySame'), tone: 'info' };
  if (s.beta === 0 || s.beta === 180) return { text: t.tr('momZero'), tone: 'no' };
  return { text: t.tr(s.beta === 90 ? 'momFull' : 'momSkew'), tone: s.beta === 90 ? 'ok' : 'info' };
}

export function inertiaRows(t: Tv, s: InertiaState): Row[] {
  const h = s.hidden;
  const unit = 'kg·m²';
  const f = (x: number, d: number, open = false) => `${h && !open ? '?' : fixed(t, x, d)}\u00A0${unit}`;
  if (s.topic === 'stange') {
    const w = rodShown(s);
    const full = rodValues(s);
    return [
      { label: t.tr('rowRod'), value: f(w.rod, w.decimals) },
      { label: t.tr('rowMassA'), value: f(w.a, w.decimals) },
      { label: t.tr('rowMassB'), value: f(w.b, w.decimals) },
      { label: t.tr('rowSumJ'), value: f(w.total, w.decimals), strong: true },
      { label: t.tr('rowTorque'), value: q(t, s.md, 'N·m') },
      { label: t.tr('rowAlpha'), value: q(t, full.alpha, 'rad/s²', h) },
    ];
  }
  if (s.topic === 'koerper') {
    const w = bodyShown(s);
    return [
      { label: t.tr('rowFactor'), value: h ? '?' : t.tr(`k_${s.body}`) },
      { label: t.tr('rowMR2'), value: f(s.mass * s.radius * s.radius, w.decimals) },
      { label: t.tr('rowJs'), value: f(w.js, w.decimals) },
      { label: t.tr('rowShift'), value: f(w.shift, w.decimals) },
      { label: t.tr('rowSumJ'), value: f(w.j, w.decimals), strong: true },
    ];
  }
  const w = momentValues(s);
  return [
    { label: t.tr('rowLever'), value: q(t, w.h, 'm', h) },
    { label: t.tr('rowMoment'), value: q(t, w.m, 'N·m', h), strong: true },
    { label: t.tr('rowDoorJ'), value: q(t, w.j, unit, h) },
    { label: t.tr('rowAlpha'), value: q(t, w.alpha, 'rad/s²', h) },
  ];
}

/* ---------------- Szenen ---------------- */

function rodScene(v: View, r: Rect, s: InertiaState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.max(30, Math.min(r.w / 2 - 16, r.h / 2 - 8));
  const c = Math.cos(-s.angle);
  const sn = Math.sin(-s.angle);
  g.save();
  g.setLineDash([3, 4]);
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  segment(v, cx - c * R, cy - sn * R, cx + c * R, cy + sn * R, withAlpha(v.th.text, s.rodMass ? 0.6 : 0.3), 2 + s.rodMass * 1.4);
  for (let i = -4; i <= 4; i++) {
    const d = (i / 4) * R;
    segment(v, cx + c * d - sn * 6, cy + sn * d + c * 6, cx + c * d + sn * 6, cy + sn * d - c * 6, withAlpha(v.th.text, 0.25), 1);
  }
  const weight = (pos: number, m: number, color: string) => dot(v, cx + c * pos * R, cy + sn * pos * R, color, 6 + Math.sqrt(m) * 4.2);
  weight(-s.ra, s.ma, linColor(v));
  weight(s.rb, s.mb, rotColor(v));
  dot(v, cx, cy, v.th.text, 5);
  turnArrow(v, cx, cy, 16, 1, forceColor(v));
  text(v, v.tr('axisDot'), r.x, r.y + 12, { size: 12, color: v.th.muted });
}

function bodyScene(v: View, r: Rect, s: InertiaState): void {
  const g = v.g;
  const col = linColor(v);
  const px = Math.min((r.w * 0.5) / 1.2, (r.h - 34) / 1.0);
  const R = Math.max(14, s.radius * px);
  const cx = r.x + r.w * 0.34;
  const cy = r.y + r.h / 2 + 4;
  g.save();
  g.lineWidth = 2.5;
  g.strokeStyle = col;
  g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.22);
  if (s.body === 'stab') {
    roundRect(g, cx - R, cy - 6, R * 2, 12, 5);
    g.fill();
    g.stroke();
  } else {
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    if (s.body === 'ring') {
      g.lineWidth = Math.max(5, R * 0.16);
      g.stroke();
    } else if (s.body === 'hohlkugel') {
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(cx, cy, R * 0.8, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.stroke();
    } else {
      g.fill();
      g.stroke();
      if (s.body === 'kugel') {
        g.beginPath();
        g.ellipse(cx, cy, R, R * 0.3, 0, 0, Math.PI * 2);
        g.lineWidth = 1.2;
        g.stroke();
      }
    }
  }
  g.restore();
  dot(v, cx, cy, v.th.text, 4.5);
  if (s.d > 0) {
    const ax = Math.min(r.x + r.w - 12, cx + s.d * px);
    segment(v, cx, cy, ax, cy, v.th.text, 1.5, [4, 3]);
    dot(v, ax, cy, rotColor(v), 6);
    turnArrow(v, ax, cy, 13, 1, rotColor(v));
    text(v, `d = ${v.fmt.num(s.d)} m`, r.x + r.w, r.y + r.h - 2, { size: 12, color: rotColor(v), weight: 700, align: 'right' });
  } else turnArrow(v, cx, cy, 14, 1, rotColor(v));
  text(v, `S: ${v.tr(`bn_${s.body}`)}`, r.x, r.y + 12, { size: 12, color: v.th.muted, weight: 700 });
  text(v, `R = ${v.fmt.num(s.radius)} m, m = ${v.fmt.num(s.mass)} kg`, r.x, r.y + r.h - 2, { size: 12, color: v.th.muted });
}

function doorScene(v: View, r: Rect, s: InertiaState): void {
  const g = v.g;
  const th = v.th;
  const w = momentValues(s);
  const hx = r.x + 30;
  const hy = r.y + r.h * 0.5;
  // Der Lotfußpunkt liegt höchstens 0,45 · Türlänge über oder unter der Tür
  const len = Math.min(r.w - 92, (r.h * 0.5 - 20) / 0.45);
  g.save();
  roundRect(g, hx, hy - 7, len, 14, 3);
  g.fillStyle = withAlpha(th.series[3]!, th.dark ? 0.55 : 0.4);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.stroke();
  g.restore();
  dot(v, hx, hy, th.text, 7);
  const ax = hx + (s.r / DOOR) * len;
  const fl = Math.min(r.h * 0.4, 16 + s.force * 0.3);
  const a = rad(s.beta);
  const tx = ax + Math.cos(a) * fl;
  const ty = hy - Math.sin(a) * fl;
  // Wirkungslinie und Hebelarm (senkrecht von der Angel auf die Wirkungslinie)
  if (s.beta > 0 && s.beta < 180) {
    const along = (hx - ax) * Math.cos(a);
    const fx = ax + along * Math.cos(a);
    const fy = hy - along * Math.sin(a);
    segment(v, ax, hy, fx, fy, withAlpha(forceColor(v), 0.6), 1.2, [4, 3]);
    segment(v, hx, hy, fx, fy, okColor(v), 2.5);
  }
  arrow(v, ax, hy, tx, ty, forceColor(v), 3.5);
  dot(v, ax, hy, forceColor(v), 4);
  text(v, `F = ${v.fmt.num(s.force)} N, β = ${v.fmt.num(s.beta)}°`, r.x, r.y + 12, { size: 12, color: forceColor(v), weight: 700 });
  text(v, `h = ${s.hidden ? '?' : num(v, w.h)} m`, r.x + r.w, r.y + 12, { size: 12, color: okColor(v), weight: 700, align: 'right' });
  text(v, `r = ${v.fmt.num(s.r)} m`, r.x, r.y + r.h - 2, { size: 12, color: th.muted });
  text(v, v.tr('hinge'), r.x + r.w, r.y + r.h - 2, { size: 12, color: th.muted, align: 'right' });
}

/* ---------------- Diagramme ---------------- */

function rodGraph(v: View, r: Rect, s: InertiaState): void {
  const fmt = (x: number) => v.fmt.num(x);
  const at = (ra: number) => rodSystem(s.rodMass, s.ma, ra, s.mb, s.rb).total;
  const yMax = niceCeil(at(1));
  const h = Math.round(r.h * 0.58);
  const a = axes(v, { x: r.x, y: r.y, w: r.w, h }, { xMax: 1, yMin: 0, yMax, xTicks: [0, 0.25, 0.5, 0.75, 1], yTicks: s.hidden ? [0] : ticks(yMax), xLabel: v.tr('axisRa'), yLabel: v.tr('axisJ'), format: fmt });
  if (!s.hidden) {
    curve(v, a, at, 0, 1, linColor(v));
    dot(v, a.X(s.ra), a.Y(at(s.ra)), linColor(v));
  }
  const w = rodShown(s);
  const show = (x: number) => (s.hidden ? '?' : fixed(v, x, w.decimals));
  bars(v, { x: r.x, y: r.y + h + 4, w: r.w, h: r.h - h - 4 }, v.tr('barsJ'), [
    { label: v.tr('rowRod'), value: s.hidden ? 0 : w.rod, text: show(w.rod), color: v.th.text },
    { label: v.tr('rowMassA'), value: s.hidden ? 0 : w.a, text: show(w.a), color: linColor(v) },
    { label: v.tr('rowMassB'), value: s.hidden ? 0 : w.b, text: show(w.b), color: rotColor(v) },
  ]);
}

function bodyGraph(v: View, r: Rect, s: InertiaState): void {
  const h = Math.round(r.h * 0.52);
  const digits = bodyShown(s).decimals;
  const list = BODY_IDS.map((id) => {
    const x = bodyInertia(id, s.mass, s.radius);
    return { label: v.tr(`bn_${id}`), value: s.hidden ? 0 : x, text: s.hidden ? '?' : fixed(v, x, digits), color: id === s.body ? rotColor(v) : linColor(v) };
  });
  bars(v, { x: r.x, y: r.y, w: r.w, h }, v.tr('barsBodies'), list);
  const at = (d: number) => steiner(bodyInertia(s.body, s.mass, s.radius), s.mass, d);
  const yMax = niceCeil(at(1));
  const a = axes(v, { x: r.x, y: r.y + h + 2, w: r.w, h: r.h - h - 2 }, { xMax: 1, yMin: 0, yMax, xTicks: [0, 0.5, 1], yTicks: s.hidden ? [0] : ticks(yMax), xLabel: v.tr('axisD'), yLabel: v.tr('axisJ'), format: (x) => v.fmt.num(x) });
  if (s.hidden) return;
  curve(v, a, at, 0, 1, rotColor(v));
  dot(v, a.X(s.d), a.Y(at(s.d)), rotColor(v));
}

function momentGraph(v: View, r: Rect, s: InertiaState): void {
  const max = niceCeil(s.r * s.force);
  const a = axes(v, r, { xMax: 180, yMin: 0, yMax: max, xTicks: [0, 45, 90, 135, 180], yTicks: s.hidden ? [0] : ticks(max), xLabel: v.tr('axisBeta'), yLabel: v.tr('axisM'), format: (x) => v.fmt.num(x) });
  if (s.hidden) return;
  curve(v, a, (b) => torque(s.r, s.force, b), 0, 180, forceColor(v));
  const y = torque(s.r, s.force, s.beta);
  segment(v, a.X(s.beta), a.Y(0), a.X(s.beta), a.Y(y), withAlpha(v.th.text, 0.4), 1.2, [4, 3]);
  dot(v, a.X(s.beta), a.Y(y), forceColor(v));
}

export function drawInertia(v: View, r: Rect, s: InertiaState): void {
  title(v, v.tr(`itTitle_${s.topic}`), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    INERTIA_TOPICS.map((k) => ({ id: `tt-${k}`, label: v.tr(`tt_${k}`), active: k === s.topic })),
  );
  const l = layout(v, r, 34, { a: 0.22, b: 0.34, t: 0.18 });
  if (s.topic === 'stange') {
    rodScene(v, l.a, s);
    rodGraph(v, l.b, s);
  } else if (s.topic === 'koerper') {
    bodyScene(v, l.a, s);
    bodyGraph(v, l.b, s);
  } else {
    doorScene(v, l.a, s);
    momentGraph(v, l.b, s);
  }
  values(v, l.t, inertiaRows(v, s));
  foot(v, l.foot, inertiaMessage(v, s), INERTIA_PHOTOS[s.topic]);
}
