/** Ansicht „Tragflügel“: Stromlinien, Druckverteilung und Umlenkung der Luft. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, forceColor, layout, legend, line, num, pressColor, q, text, title, values, warnColor, waterColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt } from './draw';
import { arrow, axes, bars, curve, dot, segment } from './graph';
import { G } from './model';
import { foot, type ImageKey } from './tiles';
import {
  CAMBERED,
  DEG,
  STALL_DEG,
  SYMMETRIC,
  advance,
  chord,
  downwash,
  fromDisplay,
  inverse,
  joukowski,
  liftCoefficient,
  liftForce,
  liftOffSpeed,
  outline,
  pressure,
  pushOut,
  stagnationLine,
  toDisplay,
  transit,
  type Airfoil,
  type C,
} from './wing';

export type WingTopic = 'stromlinien' | 'druck' | 'kraft';
export const WING_TOPICS: readonly WingTopic[] = ['stromlinien', 'druck', 'kraft'];

export interface WingState {
  topic: WingTopic;
  v: number;
  /** Anstellwinkel in Grad. */
  alpha: number;
  /** Flügelfläche in m². */
  s: number;
  /** Streckung Spannweite² / Fläche. */
  aspect: number;
  symmetric: boolean;
  /** Masse des Flugzeugs in kg. */
  mass: number;
  time: number;
  hidden: boolean;
}

export const WING_PHOTOS: Record<WingTopic, ImageKey[]> = {
  stromlinien: ['profil', 'windkanal', 'delfin', 'drachen'],
  druck: ['flugzeug', 'segler', 'fisch', 'windrad'],
  kraft: ['segler', 'flugzeug', 'ballon', 'drachen'],
};

export const airfoilOf = (s: WingState): Airfoil => (s.symmetric ? SYMMETRIC : CAMBERED);

export function wingValues(s: WingState) {
  const A = airfoilOf(s);
  const cA = liftCoefficient(A, s.alpha);
  const F = liftForce(cA, s.v, s.s);
  return {
    cA,
    F,
    weight: s.mass * G,
    carries: F / G,
    down: downwash(cA, s.v, s.s, s.aspect),
    lift: liftOffSpeed(s.mass, s.s, cA),
    stalled: s.alpha > STALL_DEG,
  };
}

export function wingMessage(t: Tv, s: WingState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const w = wingValues(s);
  if (w.stalled) return { text: t.tr('wingStall'), tone: 'no' };
  if (s.topic === 'druck') return { text: t.tr('wingPressure'), tone: 'ok' };
  if (s.topic === 'kraft') return { text: t.tr(w.F >= w.weight ? 'wingCarries' : 'wingTooLittle'), tone: w.F >= w.weight ? 'ok' : 'info' };
  if (w.cA < -0.001) return { text: t.tr('wingNegative'), tone: 'info' };
  if (s.symmetric && s.alpha === 0) return { text: t.tr('wingZero'), tone: 'info' };
  if (s.symmetric) return { text: t.tr('wingSymmetric'), tone: 'ok' };
  return { text: t.tr('wingTime'), tone: 'ok' };
}

const transitCache = new Map<string, ReturnType<typeof transit>>();
export function transitOf(s: WingState) {
  const a = Math.min(s.alpha, STALL_DEG);
  const key = `${s.symmetric}:${a}`;
  let t = transitCache.get(key);
  if (!t) transitCache.set(key, (t = transit(airfoilOf(s), a * DEG)));
  return t;
}

export function wingRows(t: Tv, s: WingState): Row[] {
  const w = wingValues(s);
  const h = s.hidden;
  const rows: Row[] = [{ label: t.tr('rowCa'), value: h ? '?' : num(t, w.cA), strong: true }, { label: t.tr('rowLift'), value: q(t, w.F / 1000, 'kN', h), strong: true }];
  if (s.topic === 'stromlinien') {
    const tr = transitOf(s);
    if (!w.stalled) {
      rows.push({ label: t.tr('rowTimeTop'), value: h ? '?' : num(t, tr.top, 3) });
      rows.push({ label: t.tr('rowTimeBot'), value: h ? '?' : num(t, tr.bottom, 3) });
    }
    rows.push({ label: t.tr('rowWeight'), value: q(t, w.weight / 1000, 'kN') });
  } else if (s.topic === 'druck') {
    rows.push({ label: t.tr('rowQdyn'), value: q(t, 0.6 * s.v * s.v, 'Pa', false) });
    rows.push({ label: t.tr('rowMeanDp'), value: q(t, w.F / s.s, 'Pa', h) });
    rows.push({ label: t.tr('rowWingLoad'), value: q(t, w.weight / s.s, 'Pa') });
  } else {
    rows.push({ label: t.tr('rowSpan'), value: q(t, w.down.span, 'm') });
    rows.push({ label: t.tr('rowMassFlow'), value: q(t, w.down.massFlow, 'kg/s', h) });
    rows.push({ label: t.tr('rowDown'), value: q(t, w.down.w, 'm/s', h) });
    rows.push({ label: t.tr('rowAngle'), value: q(t, w.down.angle, '°', h) });
    rows.push({ label: t.tr('rowWeight'), value: q(t, w.weight / 1000, 'kN') });
    rows.push({ label: t.tr('rowTakeoff'), value: Number.isFinite(w.lift) ? q(t, w.lift, 'm/s', h) : t.tr('never') });
  }
  return rows;
}

/* ---------------- Stromlinien: einmal berechnet, dann nur abgespielt ---------------- */

export interface Track {
  /** Punkte in Anzeigekoordinaten, im Abstand `DT`. */
  pts: C[];
  /** Start über (1) oder unter (−1) der Staustromlinie. */
  side: number;
}

const DT = 0.04;
const X_MAX = 3.6;
const trackCache = new Map<string, Track[]>();

export function tracks(s: WingState): Track[] {
  const A = airfoilOf(s);
  const a = Math.min(s.alpha, STALL_DEG) * DEG;
  const key = `${s.symmetric}:${a.toFixed(4)}`;
  const known = trackCache.get(key);
  if (known) return known;
  const stag = stagnationLine(A, a, -X_MAX);
  const out: Track[] = [];
  for (let k = -5; k <= 6; k++) {
    const y = stag + (k - 0.5) * 0.3;
    let z = pushOut(inverse(fromDisplay([-X_MAX, y], a), A), A);
    const pts: C[] = [];
    for (let i = 0; i < 700; i++) {
      const d = toDisplay(joukowski(z), a);
      pts.push(d);
      if (d[0] > X_MAX) break;
      z = advance(z, A, a, DT);
    }
    out.push({ pts, side: k >= 1 ? 1 : -1 });
  }
  if (trackCache.size > 40) trackCache.clear();
  trackCache.set(key, out);
  return out;
}

interface Frame {
  P: (p: C) => [number, number];
  unit: number;
}

function frame(r: Rect, halfX: number, halfY: number, dy = 0): Frame {
  const unit = Math.min(r.w / (2 * halfX), r.h / (2 * halfY));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + dy;
  return { P: (p) => [cx + p[0] * unit, cy - p[1] * unit], unit };
}

function path(v: View, pts: readonly [number, number][], close = false): void {
  v.g.beginPath();
  pts.forEach(([x, y], i) => (i ? v.g.lineTo(x, y) : v.g.moveTo(x, y)));
  if (close) v.g.closePath();
}

function wingShape(v: View, f: Frame, s: WingState): void {
  const A = airfoilOf(s);
  const a = s.alpha * DEG;
  const g = v.g;
  g.save();
  path(v, outline(A).map((z) => f.P(toDisplay(z, a))), true);
  g.fillStyle = withAlpha(v.th.text, 0.2);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

/** Vorderkante des Profils (Punkt mit kleinstem x). */
function outlineEnds(s: WingState): { lead: C } {
  const pts = outline(s.symmetric ? SYMMETRIC : CAMBERED);
  return { lead: pts.reduce((a, b) => (b[0] < a[0] ? b : a)) };
}

/** Stromlinien, Teilchen in gleichzeitig gestarteten Reihen und abgelöste Wirbel. */
function flowPicture(v: View, r: Rect, s: WingState): void {
  const g = v.g;
  const th = v.th;
  const f = frame(r, 3.4, 1.55);
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const list = tracks(s);
  // Bei abgelöster Strömung ist die berechnete Linie hinter dem Flügel nicht richtig
  const stalled = s.alpha > STALL_DEG;
  for (const t of list) {
    g.save();
    g.strokeStyle = withAlpha(th.muted, 0.45);
    g.lineWidth = 1;
    const pts = t.pts.filter((p) => !stalled || p[0] < -0.6).map((p) => f.P(p));
    path(v, pts);
    g.stroke();
    g.restore();
  }
  const period = 1.0;
  for (const t of list) {
    const dur = (t.pts.length - 1) * DT;
    for (let k = 0; k * period < dur; k++) {
      const age = ((s.time + k * period) % (Math.ceil(dur / period) * period));
      if (age > dur) continue;
      const i = Math.min(t.pts.length - 1, Math.floor(age / DT));
      const p = t.pts[i]!;
      if (stalled && p[0] >= -0.6) continue;
      const [x, y] = f.P(p);
      dotAt(v, x, y, 2.8, t.side > 0 ? waterColor(v) : pressColor(v));
    }
  }
  if (stalled) {
    // Vier Wirbel (Spiralen) über der hinteren Flügelhälfte und dahinter
    const le = f.P(toDisplay(outlineEnds(s).lead, s.alpha * DEG));
    const te = f.P(toDisplay(joukowski([1, 0]), s.alpha * DEG));
    g.save();
    g.strokeStyle = withAlpha(warnColor(v), 0.85);
    g.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const u = 0.45 + i * 0.25;
      const rad = (0.09 + 0.03 * i) * f.unit;
      const x = le[0] + (te[0] - le[0]) * u;
      const y = le[1] + (te[1] - le[1]) * u - 0.3 * f.unit - rad;
      g.beginPath();
      for (let k = 0; k <= 40; k++) {
        const phi = s.time * 4 + i + (k / 40) * Math.PI * 4;
        const rr = rad * (0.2 + (0.8 * k) / 40);
        const px = x + rr * Math.cos(phi);
        const py = y + rr * Math.sin(phi);
        if (k) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
    }
    g.restore();
  }
  wingShape(v, f, s);
  g.restore();
  text(v, `${v.tr('wind')} →`, r.x + 4, r.y + 12, { size: 12, color: th.muted });
  if (stalled) text(v, v.tr('separated'), r.x + r.w - 4, r.y + 12, { size: 12, weight: 700, color: warnColor(v), align: 'right' });
}

/** Druck als Pfeile auf der Oberfläche: nach außen = Unterdruck, nach innen = Überdruck. */
function pressurePicture(v: View, r: Rect, s: WingState): void {
  const A = airfoilOf(s);
  const a = Math.min(s.alpha, STALL_DEG) * DEG;
  const f = frame(r, 2.6, 1.7, r.h * 0.08);
  const pts = outline(A, 48);
  wingShape(v, f, { ...s, alpha: Math.min(s.alpha, STALL_DEG) });
  if (s.hidden) return;
  const c = chord(A);
  for (let i = 0; i < 48; i += 2) {
    const z = pts[i]!;
    const za = toDisplay(pts[(i + 47) % 48]!, a);
    const zb = toDisplay(pts[(i + 1) % 48]!, a);
    const at = toDisplay(z, a);
    const len = Math.hypot(zb[0] - za[0], zb[1] - za[1]) || 1;
    // Außennormale beim Umlauf gegen den Uhrzeigersinn
    const n: C = [(zb[1] - za[1]) / len, -(zb[0] - za[0]) / len];
    const cp = cpAt(A, a, z, c.min, c.length);
    const size = Math.min(1.1, Math.abs(cp) * 0.4);
    if (size < 0.04) continue;
    const out: C = [at[0] + n[0] * (size + 0.04), at[1] + n[1] * (size + 0.04)];
    const near: C = [at[0] + n[0] * 0.04, at[1] + n[1] * 0.04];
    const [x0, y0] = f.P(cp < 0 ? near : out);
    const [x1, y1] = f.P(cp < 0 ? out : near);
    arrow(v, x0, y0, x1, y1, cp < 0 ? waterColor(v) : pressColor(v), 1.8);
  }
  legend(v, r.x + 4, r.y + 2, r.w - 8, [{ label: v.tr('legendSuction'), color: waterColor(v) }, { label: v.tr('legendOver'), color: pressColor(v) }]);
}

/** c_p an einem Randpunkt, aus dem nächsten Punkt der Druckverteilung. */
function cpAt(A: Airfoil, a: number, z: C, min: number, length: number): number {
  const p = pressureCache(A, a);
  const x = (z[0] - min) / length;
  // Oben liegt, was über der Mittellinie der Kreisabbildung liegt
  const upper = inverse(z, A)[1] > A.mu[1];
  const list = upper ? p.upper : p.lower;
  let best = list[0]!;
  for (const pt of list) if (Math.abs(pt.x - x) < Math.abs(best.x - x)) best = pt;
  return best.cp;
}

const pressures = new Map<string, ReturnType<typeof pressure>>();
export function pressureCache(A: Airfoil, a: number) {
  const key = `${A === SYMMETRIC}:${a.toFixed(4)}`;
  let p = pressures.get(key);
  if (!p) pressures.set(key, (p = pressure(A, a)));
  return p;
}

/** Luft kommt waagerecht an und verlässt den Flügel nach unten geneigt. */
function forcePicture(v: View, r: Rect, s: WingState): void {
  const w = wingValues(s);
  const th = v.th;
  const f = frame(r, 3.4, 1.55);
  const angle = Math.max(-30, Math.min(30, w.down.angle)) * DEG;
  for (let k = -2; k <= 2; k++) {
    const y = k * 0.45;
    const x0 = f.P([-3.2, y]);
    const x1 = f.P([-2.2, y]);
    arrow(v, x0[0], x0[1], x1[0], x1[1], th.muted, 2);
    if (!s.hidden && s.v > 0) {
      const b0 = f.P([1.5, y - 0.15]);
      const b1 = f.P([1.5 + 1.3 * Math.cos(angle), y - 0.15 - 1.3 * Math.sin(angle)]);
      arrow(v, b0[0], b0[1], b1[0], b1[1], waterColor(v), 2.5);
    }
  }
  wingShape(v, f, s);
  if (!s.hidden && Math.abs(w.F) > 1) {
    const len = Math.max(-1.3, Math.min(1.3, w.F / Math.max(w.weight, 1)));
    const c = f.P([0, 0]);
    const top = f.P([0, len]);
    arrow(v, c[0], c[1], top[0], top[1], forceColor(v), 4);
    text(v, 'F_A', top[0] + 8, top[1] + (len > 0 ? 8 : 0), { size: 14, weight: 700, color: forceColor(v) });
  }
  const c = f.P([0, 0]);
  const g2 = f.P([0, -1.1]);
  arrow(v, c[0], c[1], g2[0], g2[1], warnColor(v), 3);
  text(v, 'F_G', g2[0] + 8, g2[1], { size: 14, weight: 700, color: warnColor(v) });
  text(v, v.tr('wind'), r.x + 4, r.y + 12, { size: 12, color: th.muted });
  text(v, v.tr('downShort'), r.x + r.w - 4, r.y + 12, { size: 12, weight: 700, color: waterColor(v), align: 'right' });
}

function graph(v: View, r: Rect, s: WingState): void {
  const w = wingValues(s);
  const A = airfoilOf(s);
  if (s.topic === 'stromlinien') {
    const a = axes(v, r, { xMin: -5, xMax: 24, yMin: -1, yMax: 2, xTicks: [-5, 0, 5, 10, 15, 20], yTicks: [-1, 0, 1, 2], xLabel: v.tr('axisAlpha'), yLabel: v.tr('axisCa'), format: (x) => v.fmt.num(x) });
    if (s.hidden) return;
    curve(v, a, (x) => liftCoefficient(A, x), -5, 24, waterColor(v));
    segment(v, a.X(STALL_DEG), a.plot.y, a.X(STALL_DEG), a.plot.y + a.plot.h, warnColor(v), 1.5, [5, 4]);
    text(v, v.tr('stall'), a.X(STALL_DEG) + 4, a.plot.y + a.plot.h - 6, { size: 12, color: warnColor(v) });
    dot(v, a.X(s.alpha), a.Y(w.cA), waterColor(v));
    return;
  }
  if (s.topic === 'druck') {
    const p = pressureCache(A, Math.min(s.alpha, STALL_DEG) * DEG);
    const lo = Math.min(-1, ...p.upper.map((u) => u.cp), ...p.lower.map((u) => u.cp));
    const yMin = -1;
    const yMax = Math.min(14, Math.ceil(-lo));
    // Nach oben ist Unterdruck aufgetragen (−c_p)
    const a = axes(v, r, { xMin: 0, xMax: 1, yMin, yMax, xTicks: [0, 0.5, 1], yTicks: [-1, 0, Math.round(yMax / 2), yMax], xLabel: v.tr('axisChord'), yLabel: v.tr('axisCp'), format: (x) => v.fmt.num(x) });
    if (s.hidden) return;
    for (const [list, col, dash] of [[p.upper, waterColor(v), []], [p.lower, pressColor(v), [5, 3]]] as const) {
      const g = v.g;
      g.save();
      g.beginPath();
      g.rect(a.plot.x, a.plot.y, a.plot.w, a.plot.h);
      g.clip();
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.setLineDash([...dash]);
      g.beginPath();
      list.forEach((pt, i) => (i ? g.lineTo(a.X(pt.x), a.Y(-pt.cp)) : g.moveTo(a.X(pt.x), a.Y(-pt.cp))));
      g.stroke();
      g.restore();
    }
    legend(v, a.plot.x + a.plot.w * 0.3, a.plot.y + 2, a.plot.w * 0.7, [{ label: v.tr('upperSide'), color: waterColor(v) }, { label: v.tr('lowerSide'), color: pressColor(v), dash: true }]);
    return;
  }
  const kn = (x: number) => (s.hidden ? '?' : `${num(v, x / 1000)} kN`);
  bars(v, { x: r.x, y: r.y + 4, w: r.w, h: Math.min(r.h, 130) }, v.tr('barsForce'), [
    { label: v.tr('forceMomentum'), value: s.hidden ? 0 : w.down.force, text: kn(w.down.force), color: waterColor(v) },
    { label: v.tr('forcePressure'), value: s.hidden ? 0 : w.F, text: kn(w.F), color: forceColor(v) },
    { label: v.tr('forceWeight'), value: w.weight, text: `${num(v, w.weight / 1000)} kN`, color: warnColor(v) },
  ]);
  if (r.h > 180) {
    line(v, v.tr('forceNote1'), r.x, r.y + 160, r.w, { size: 12.5, color: v.th.muted });
    line(v, v.tr('forceNote2'), r.x, r.y + 178, r.w, { size: 12.5, color: v.th.muted });
  }
}

export function drawWing(v: View, r: Rect, s: WingState): void {
  title(v, v.tr(s.symmetric ? 'wingTitleSym' : 'wingTitle'), r.w);
  const h = chips(v, r.x + 8, 30, r.w - 16, WING_TOPICS.map((k) => ({ id: `fs-${k}`, label: v.tr(`fs_${k}`), active: s.topic === k })));
  const l = layout(v, r, h + 4, { a: 0.26, b: 0.24, t: 0.23, wide: 0.6, body: 0.68 });
  if (s.topic === 'stromlinien') flowPicture(v, l.a, s);
  else if (s.topic === 'druck') pressurePicture(v, l.a, s);
  else forcePicture(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, wingRows(v, s));
  foot(v, l.foot, wingMessage(v, s), WING_PHOTOS[s.topic]);
}
