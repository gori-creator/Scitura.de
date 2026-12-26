/** Ansicht „Elektroskop“: berühren, annähern (Influenz), Ausschlag und Ladungstabelle. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { box, excessMarks, foot, layout, segment, signed, text, title, values, type Message, type Tv, type View } from './common';
import { electroscopeAngle, ledgerSum, MAX_ROD, scopeParts, type Ledger, type Material } from './model';
import { rod, sketchIn } from './rod';

export interface SkopState {
  ma: Material;
  ledger: Ledger;
  /** Stab nur in der Nähe (ohne Berührung). */
  near: boolean;
  hidden: boolean;
}

const parts = (s: SkopState) => scopeParts(s.ledger.scope, s.near ? s.ledger.rod : 0);

export function skopMessage(t: Tv, s: SkopState): Message {
  const p = parts(s);
  if (s.near && s.ledger.rod !== 0 && !s.hidden) return { text: t.tr('skopNear'), tone: 'info' };
  if (p.leaves === 0) return { text: t.tr('skopIdle'), tone: 'info' };
  return { text: t.tr('skopSpread'), tone: 'info' };
}

export function skopSummary(t: Tv, s: SkopState): string {
  const p = parts(s);
  return t.tr('skopVal', { k: signed(p.knob), l: signed(p.leaves) });
}

export function drawSkop(v: View, r: Rect, s: SkopState): void {
  title(v, v.tr('skopTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.36 : 0.45, b: 0.24, t: 130 });
  drawScene(v, L.a, s);
  const p = parts(s);
  const deg = (q: number) => (electroscopeAngle(q, MAX_ROD) * 180) / Math.PI;
  const a = axes(v, L.b, { min: 0, max: MAX_ROD, label: v.tr('skopQ'), ticks: [0, 6, 12, 18] }, { min: 0, max: 60, label: v.tr('skopAngle'), ticks: [0, 20, 40, 60] });
  curve(v, a, deg, 0, MAX_ROD, v.th.series[2]!);
  if (!s.hidden) dot(v, a.X(Math.abs(p.leaves)), a.Y(deg(p.leaves)), v.th.series[1]!);
  const q = (x: number) => (s.hidden ? '?' : signed(x));
  const l = s.ledger;
  values(v, L.t, [
    { label: v.tr('rod'), value: q(l.rod), color: v.th.series[4]! },
    { label: v.tr('knob'), value: q(p.knob) },
    { label: v.tr('leaves'), value: q(p.leaves) },
    { label: v.tr('cloth'), value: q(l.cloth) },
    ...(l.earth ? [{ label: v.tr('earth'), value: q(l.earth) }] : []),
    { label: v.tr('sum'), value: signed(ledgerSum(l)), strong: true },
  ]);
  foot(v, L.foot, skopMessage(v, s), ['goldfolie', 'alufolie', 'bandgenerator', 'kupfer']);
}

function drawScene(v: View, r: Rect, s: SkopState): void {
  const g = v.g;
  box(v, r);
  const cx = r.x + r.w * 0.62;
  const hgt = r.h - 24;
  // Foto: Kugel oben bei (256|75), Fuß bei y = 737, Glaskugel (256|425) mit Radius 173
  const k = hgt / (737 - 30);
  const X = (ix: number) => cx + (ix - 256) * k;
  const Y = (iy: number) => r.y + 14 + (iy - 30) * k;
  const img = v.image('electroscope');
  if (img && img.naturalWidth > 0) g.drawImage(img, 82, 30, 348, 707, X(82), Y(30), 348 * k, 707 * k);
  else sketchIn(v, { x: cx - hgt * 0.4, y: r.y + 4, w: hgt * 0.8, h: hgt }, 'electroscope');
  const p = parts(s);
  const ang = electroscopeAngle(p.leaves, MAX_ROD);
  const pivot = Y(430);
  const leaf = 150 * k;
  for (const sgn of [-1, 1]) {
    segment(v, cx, pivot, cx + sgn * Math.sin(ang) * leaf, pivot + Math.cos(ang) * leaf, v.th.dark ? '#f0cc60' : '#b8860b', 5);
    if (!s.hidden && p.leaves) excessMarks(v, { x: cx + sgn * (Math.sin(ang) * leaf * 0.6 + 16) - 14, y: pivot + 8, w: 28, h: leaf }, Math.sign(p.leaves) * Math.ceil(Math.abs(p.leaves) / 4), 6);
  }
  // Ladung auf der Kugel
  if (!s.hidden && p.knob) excessMarks(v, { x: cx + 50 * k + 4, y: Y(40), w: 44, h: 80 * k + 10 }, p.knob, 6);
  // Stab: berührt die Kugel (nach „Berühren“), sonst links daneben
  const len = Math.min(r.w * 0.36, 230);
  const gap = s.near ? 14 : r.w * 0.1;
  const rodRect: Rect = { x: X(256) - 64 * k - gap - len, y: Y(75) - 12, w: len, h: 24 };
  rod(v, rodRect, s.ma);
  if (!s.hidden) excessMarks(v, { x: rodRect.x + 6, y: rodRect.y + 2, w: rodRect.w - 12, h: 20 }, s.ledger.rod, 6);
  text(v, v.tr(`mat_${s.ma}`), rodRect.x + len / 2, rodRect.y + 44, { size: 12.5, weight: 700, align: 'center' });
  text(v, v.tr('knob'), X(256), r.y + 13, { size: 12, color: withAlpha(v.th.text, 0.6), align: 'center' });
}
