/** Ansicht „Vergleich“: geradlinige Bewegung und Drehung laufen nebeneinander. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { layout, linColor, num, pairTable, q, rotColor, text, title, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, curve, disc, dot, niceCeil, segment, ticks, turnArrow } from './graph';
import { accelerate, type Motion } from './model';
import { foot, type ImageKey } from './tiles';

export interface CompareState {
  mass: number;
  force: number;
  j: number;
  torque: number;
  t: number;
  hidden: boolean;
}

/** Längste Zeit auf der Zeitachse (s). */
export const T_MAX = 4;
export const COMPARE_PHOTOS: ImageKey[] = ['fahrrad', 'schwungrad', 'rad', 'turbine'];

export function compareValues(s: CompareState): { lin: Motion; rot: Motion } {
  return { lin: accelerate(s.mass, s.force, s.t), rot: accelerate(s.j, s.torque, s.t) };
}

/** Stimmen beide Bewegungen in den Zahlen überein (a = α)? */
export const sameNumbers = (s: CompareState): boolean => Math.abs(s.force / s.mass - s.torque / s.j) < 1e-9;

export function compareMessage(t: Tv, s: CompareState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.t === 0) return { text: t.tr('cmpStart'), tone: 'info' };
  return { text: t.tr(sameNumbers(s) ? 'cmpSame' : 'cmpOther'), tone: sameNumbers(s) ? 'ok' : 'info' };
}

export function compareRows(t: Tv, s: CompareState): Row[] {
  const { lin, rot } = compareValues(s);
  const h = s.hidden;
  const one = (label: string, a: number, au: string, b: number, bu: string, open = false): Row => ({ label, value: q(t, a, au, h && !open), value2: q(t, b, bu, h && !open) });
  return [
    one(t.tr('rowInertia'), s.mass, 'kg', s.j, 'kg·m²', true),
    one(t.tr('rowDrive'), s.force, 'N', s.torque, 'N·m', true),
    one(t.tr('rowAcc'), lin.acc, 'm/s²', rot.acc, 'rad/s²'),
    one(t.tr('rowVel'), lin.vel, 'm/s', rot.vel, 'rad/s'),
    one(t.tr('rowPath'), lin.path, 'm', rot.path, 'rad'),
    one(t.tr('rowMomentum'), lin.momentum, 'kg·m/s', rot.momentum, 'kg·m²/s'),
    one(t.tr('rowEnergy'), lin.energy, 'J', rot.energy, 'J'),
    one(t.tr('rowWork'), lin.work, 'J', rot.work, 'J'),
  ];
}

function scene(v: View, r: Rect, s: CompareState): void {
  const g = v.g;
  const th = v.th;
  const { lin, rot } = compareValues(s);
  const sMax = Math.max(1e-9, accelerate(s.mass, s.force, T_MAX).path);
  const left = r.w * 0.6;
  const y = r.y + r.h * 0.62;
  const x0 = r.x + 6;
  const x1 = r.x + left - 12;
  segment(v, x0, y + 14, x1, y + 14, withAlpha(th.text, 0.5), 2);
  for (let i = 0; i <= 8; i++) {
    const x = x0 + ((x1 - x0) * i) / 8;
    segment(v, x, y + 14, x - 4, y + 19, withAlpha(th.text, 0.3), 1);
  }
  // Wagen
  const cw = 36;
  const frac = s.hidden ? 0 : lin.path / sMax;
  const cx = x0 + frac * (x1 - x0 - cw);
  g.save();
  roundRect(g, cx, y - 12, cw, 20, 4);
  g.fillStyle = withAlpha(linColor(v), 0.75);
  g.fill();
  g.restore();
  for (const dx of [8, cw - 8]) {
    const a = s.hidden ? 0 : lin.path / 0.1;
    disc(v, cx + dx, y + 9, 5, -a, th.text, 2);
  }
  arrow(v, cx + cw / 2, y - 22, cx + cw / 2 + 12 + s.force * 1.4, y - 22, linColor(v), 3);
  text(v, `F = ${v.fmt.num(s.force)} N`, x0, r.y + 14, { size: 12, color: linColor(v), weight: 700 });
  text(v, `s = ${s.hidden ? '?' : num(v, lin.path)} m`, x0, y + 34, { size: 12, color: th.muted });
  // Scheibe
  const rad2 = Math.max(16, Math.min((r.w - left) / 2 - 14, r.h / 2 - 22));
  const dx = r.x + left + (r.w - left) / 2;
  const dy = r.y + r.h / 2 + 2;
  disc(v, dx, dy, rad2, s.hidden ? 0 : rot.path, rotColor(v), 6);
  turnArrow(v, dx, dy, rad2 + 7, 1, rotColor(v));
  text(v, `M = ${v.fmt.num(s.torque)} N·m`, r.x + r.w, r.y + 14, { size: 12, color: rotColor(v), weight: 700, align: 'right' });
  text(v, `φ = ${s.hidden ? '?' : num(v, rot.path)} rad`, r.x + r.w, r.y + r.h - 1, { size: 12, color: th.muted, align: 'right' });
}

function graphs(v: View, r: Rect, s: CompareState): void {
  const gap = 6;
  const h = (r.h - gap) / 2;
  const fmt = (x: number) => (s.hidden && x !== 0 ? '?' : v.fmt.num(x));
  const plot = (top: number, inertia: number, drive: number, label: string, color: string) => {
    const yMax = niceCeil((drive / inertia) * T_MAX);
    const a = axes(v, { x: r.x, y: top, w: r.w, h }, { xMax: T_MAX, yMin: 0, yMax, xTicks: [0, 1, 2, 3, 4], yTicks: ticks(yMax), xLabel: v.tr('axisT'), yLabel: label, format: fmt });
    if (s.hidden) return;
    curve(v, a, (t) => (drive / inertia) * t, 0, T_MAX, color);
    dot(v, a.X(s.t), a.Y((drive / inertia) * s.t), color);
  };
  plot(r.y, s.mass, s.force, v.tr('axisV'), linColor(v));
  plot(r.y + h + gap, s.j, s.torque, v.tr('axisW'), rotColor(v));
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  title(v, v.tr('cmpTitle'), r.w);
  const l = layout(v, r, 0, { a: 0.17, b: 0.3, t: 0.3, wide: 0.42, body: 0.72 });
  scene(v, l.a, s);
  graphs(v, l.b, s);
  pairTable(v, l.t, [v.tr('headQty'), v.tr('headLin'), v.tr('headRot')], compareRows(v, s));
  foot(v, l.foot, compareMessage(v, s), COMPARE_PHOTOS);
}
