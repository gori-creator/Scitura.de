/** Ansicht „Drehstoß“: zwei Scheiben auf einer Achse und eine Person auf dem Karussell. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chips, fixed, forceColor, heatColor, layout, linColor, num, q, rotColor, text, title, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, bars, disc, dot, segment, turnArrow } from './graph';
import { balanceDecimals, carouselJump, discCollision, omegaOf, rad, roundTo, rpsOf, type Collision } from './model';
import { foot, type ImageKey } from './tiles';

export type HitTopic = 'scheiben' | 'karussell';
export const HIT_TOPICS: readonly HitTopic[] = ['scheiben', 'karussell'];

export interface HitState {
  topic: HitTopic;
  m1: number;
  r1: number;
  n1: number;
  m2: number;
  r2: number;
  n2: number;
  /** Karussell: Masse, Radius, Drehzahl; Person: Masse, Tempo, Winkel zum Radius. */
  mk: number;
  rk: number;
  nk: number;
  mp: number;
  vp: number;
  beta: number;
  /** Ablauf 0 (vorher) … 1 (nachher); der Kontakt ist bei 0,5. */
  progress: number;
  /** Drehwinkel der Körper (nur durch das Abspielen). */
  angle: number;
  hidden: boolean;
}

export const HIT_PHOTOS: Record<HitTopic, ImageKey[]> = {
  scheiben: ['plattenspieler', 'cd', 'schwungrad', 'wagenrad'],
  karussell: ['karussell', 'rugby', 'fussball', 'schubkarre'],
};

export function hitCollision(s: HitState): Collision {
  if (s.topic === 'scheiben') return discCollision(0.5 * s.m1 * s.r1 * s.r1, omegaOf(s.n1), 0.5 * s.m2 * s.r2 * s.r2, omegaOf(s.n2));
  return carouselJump(s.mk, s.rk, omegaOf(s.nk), s.mp, s.vp, s.beta);
}

/** Anteil des Angleichens nach dem Kontakt (0 … 1). */
export const mixOf = (progress: number): number => Math.max(0, Math.min(1, (progress - 0.5) / 0.5));

export interface Instant {
  /** Drehimpuls der beiden Teile; die Summe ist immer gleich. */
  L1: number;
  L2: number;
  w1: number;
  w2: number;
  energy: number;
  heat: number;
}

/**
 * Zustand im Augenblick. Scheiben: Nach dem Kontakt gleichen sich die Winkelgeschwindigkeiten
 * durch Reibung an (innere Drehmomente, L bleibt). Karussell: Der Sprung ist im Vergleich
 * zum Lauf kurz, deshalb gibt es nur vorher und nachher.
 */
export function instant(s: HitState): Instant {
  const c = hitCollision(s);
  const before = c.e1 + c.e2;
  const x = s.topic === 'scheiben' ? mixOf(s.progress) : s.progress >= 0.5 ? 1 : 0;
  const lw1 = c.L1 / c.j1;
  const lw2 = c.L2 / c.j2;
  const w1 = lw1 + (c.w - lw1) * x;
  const w2 = lw2 + (c.w - lw2) * x;
  const energy = 0.5 * c.j1 * w1 * w1 + 0.5 * c.j2 * w2 * w2;
  return { L1: c.j1 * w1, L2: c.j2 * w2, w1, w2, energy: x === 0 ? before : energy, heat: x === 0 ? 0 : before - energy };
}

/** Energiebilanz mit angezeigten Zahlen: vorher = jetzt + Wärme. */
export function hitEnergy(s: HitState): { before: number; now: number; heat: number; decimals: number } {
  const c = hitCollision(s);
  const decimals = balanceDecimals(c.e1 + c.e2);
  const before = roundTo(c.e1 + c.e2, decimals);
  const now = roundTo(instant(s).energy, decimals);
  return { before, now, heat: roundTo(before - now, decimals), decimals };
}

/** Drehimpulse mit gemeinsamer Stellenzahl, jeder für sich gerundet: Gleiche Scheiben zeigen gleiche Werte. */
export function hitMomentum(s: HitState): { a: number; b: number; total: number; decimals: number } {
  const i = instant(s);
  const c = hitCollision(s);
  const decimals = balanceDecimals(c.L1, c.L2, c.L);
  const total = roundTo(c.L, decimals);
  return { a: roundTo(i.L1, decimals), b: roundTo(i.L2, decimals), total, decimals };
}

export function hitMessage(t: Tv, s: HitState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.progress < 0.5) return { text: t.tr(`hitBefore_${s.topic}`), tone: 'info' };
  if (s.topic === 'scheiben' && s.progress < 1) return { text: t.tr('hitDuring'), tone: 'info' };
  return { text: t.tr(`hitAfter_${s.topic}`), tone: 'ok' };
}

export function hitRows(t: Tv, s: HitState): Row[] {
  const c = hitCollision(s);
  const h = s.hidden;
  const L = hitMomentum(s);
  const E = hitEnergy(s);
  const l = (x: number) => `${h ? '?' : fixed(t, x, L.decimals)}\u00A0kg·m²/s`;
  const e = (x: number) => `${h ? '?' : fixed(t, x, E.decimals)}\u00A0J`;
  const disks = s.topic === 'scheiben';
  return [
    { label: t.tr(disks ? 'rowJdisc1' : 'rowJk'), value: q(t, c.j1, 'kg·m²', h) },
    { label: t.tr(disks ? 'rowJdisc2' : 'rowJp'), value: q(t, c.j2, 'kg·m²', h) },
    { label: t.tr(disks ? 'rowL1' : 'rowLk'), value: l(L.a) },
    { label: t.tr(disks ? 'rowL2' : 'rowLp'), value: l(L.b) },
    { label: t.tr('rowLsum'), value: l(L.total), strong: true },
    { label: t.tr('rowCommon'), value: q(t, c.w, 'rad/s', h), strong: true },
    { label: t.tr('rowEb'), value: e(E.before) },
    { label: t.tr('rowEn'), value: e(E.now) },
    { label: t.tr('rowHeat'), value: e(E.heat), strong: true },
  ];
}

/** Zwei Scheiben in Seitenansicht (Ellipsen) auf einer Achse. */
function discsScene(v: View, r: Rect, s: HitState): void {
  const g = v.g;
  const th = v.th;
  const i = instant(s);
  const cx = r.x + r.w * 0.44;
  const max = Math.max(s.r1, s.r2);
  const scale = Math.min((r.w * 0.5) / (2 * max), 260);
  const gap = Math.max(0, 1 - s.progress / 0.5) * r.h * 0.34;
  const yLow = r.y + r.h - 34;
  const yUp = yLow - 20 - gap;
  segment(v, cx, r.y + 14, cx, r.y + r.h - 6, withAlpha(th.text, 0.45), 3);
  const plate = (y: number, radius: number, color: string, w: number, label: string, n: number) => {
    const rx = radius * scale;
    g.save();
    g.fillStyle = withAlpha(color, 0.85);
    g.beginPath();
    g.ellipse(cx, y + 8, rx, rx * 0.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = withAlpha(color, th.dark ? 0.55 : 0.4);
    g.beginPath();
    g.ellipse(cx, y, rx, rx * 0.2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = color;
    g.stroke();
    g.restore();
    // Marke am Rand dreht sich mit
    const a = (s.angle + n * Math.PI) * Math.max(-3, Math.min(3, w / (Math.abs(omegaOf(s.n1)) || 1)));
    dot(v, cx + Math.cos(a) * rx * 0.8, y - Math.sin(a) * rx * 0.16, color, 4);
    if (Math.abs(w) > 0.05) turnArrow(v, cx - rx - 14, y + 4, 9, Math.sign(w), color);
    text(v, label, r.x + r.w, y + 4, { size: 12, color, weight: 700, align: 'right' });
  };
  plate(yLow, s.r1, linColor(v), i.w1, `ω₁ = ${s.hidden ? '?' : num(v, i.w1)} rad/s`, 0);
  plate(yUp, s.r2, rotColor(v), i.w2, `ω₂ = ${s.hidden ? '?' : num(v, i.w2)} rad/s`, 1);
  text(v, v.tr('sideView'), r.x, r.y + 12, { size: 12, color: th.muted });
}

/** Karussell von oben; die Person läuft auf einer Geraden auf den Rand zu. */
function carouselScene(v: View, r: Rect, s: HitState): void {
  const th = v.th;
  const cx = r.x + r.w * 0.55;
  const R = Math.max(26, Math.min(r.w * 0.26, r.h / 2 - 22));
  const cy = r.y + r.h - R - 6;
  const after = s.progress >= 0.5;
  const angle = s.hidden ? 0 : s.angle;
  disc(v, cx, cy, R, angle, linColor(v), 6);
  const c = hitCollision(s);
  if (Math.abs(after ? c.w : omegaOf(s.nk)) > 0.02) turnArrow(v, cx, cy, R + 8, Math.sign(after ? c.w : omegaOf(s.nk)), linColor(v));
  const b = rad(s.beta);
  // Laufrichtung: cos β nach innen, sin β gegen den Uhrzeigersinn (oben heißt nach links)
  const dx = -Math.sin(b);
  const dy = Math.cos(b);
  const px = cx;
  const py = cy - R;
  const way = Math.min(r.w * 0.42, 110);
  const before = 1 - Math.min(1, s.progress / 0.5);
  const x = after ? cx + Math.cos(Math.PI / 2 + angle) * R : px - dx * way * before;
  const y = after ? cy - Math.sin(Math.PI / 2 + angle) * R : py - dy * way * before;
  if (!after) {
    segment(v, px - dx * way, py - dy * way, px, py, withAlpha(rotColor(v), 0.5), 1.5, [4, 4]);
    if (s.vp > 0) arrow(v, x, y, x + dx * (10 + s.vp * 7), y + dy * (10 + s.vp * 7), rotColor(v), 3);
  }
  // Person von oben: Schultern und Kopf
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(Math.atan2(dy, dx));
  g.fillStyle = rotColor(v);
  roundRect(g, -5, -11, 10, 22, 5);
  g.fill();
  g.beginPath();
  g.arc(0, 0, 6, 0, Math.PI * 2);
  g.fillStyle = th.bg;
  g.fill();
  g.strokeStyle = rotColor(v);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, v.tr('topView'), r.x, r.y + 12, { size: 12, color: th.muted });
  text(v, `v = ${v.fmt.num(s.vp)} m/s`, r.x, r.y + r.h - 2, { size: 12, color: rotColor(v), weight: 700 });
  text(v, `ω = ${s.hidden ? '?' : num(v, after ? c.w : omegaOf(s.nk))} rad/s`, r.x + r.w, r.y + r.h - 2, { size: 12, color: linColor(v), weight: 700, align: 'right' });
}

function graph(v: View, r: Rect, s: HitState): void {
  const L = hitMomentum(s);
  const E = hitEnergy(s);
  const h = s.hidden;
  const show = (x: number, d: number) => (h ? '?' : fixed(v, x, d));
  const top: Rect = { x: r.x, y: r.y, w: r.w, h: r.h / 2 - 3 };
  const low: Rect = { x: r.x, y: r.y + r.h / 2 + 3, w: r.w, h: r.h / 2 - 3 };
  const disks = s.topic === 'scheiben';
  const scale = Math.max(Math.abs(L.a), Math.abs(L.b), Math.abs(L.total), 1e-9);
  bars(
    v,
    top,
    v.tr('barsL'),
    [
      { label: v.tr(disks ? 'part1' : 'partK'), value: h ? 0 : L.a, text: show(L.a, L.decimals), color: linColor(v) },
      { label: v.tr(disks ? 'part2' : 'partP'), value: h ? 0 : L.b, text: show(L.b, L.decimals), color: rotColor(v) },
      { label: v.tr('sum'), value: h ? 0 : L.total, text: show(L.total, L.decimals), color: forceColor(v) },
    ],
    scale,
  );
  bars(
    v,
    low,
    v.tr('barsE'),
    [
      { label: v.tr('before'), value: h ? 0 : E.before, text: show(E.before, E.decimals), color: v.th.text },
      { label: v.tr('kinNow'), value: h ? 0 : E.now, text: show(E.now, E.decimals), color: linColor(v) },
      { label: v.tr('heatShort'), value: h ? 0 : E.heat, text: show(E.heat, E.decimals), color: heatColor(v) },
    ],
    Math.max(E.before, 1e-9),
  );
}

export function drawHit(v: View, r: Rect, s: HitState): void {
  title(v, v.tr(`hitTitle_${s.topic}`), r.w);
  chips(
    v,
    r.x + 8,
    30,
    r.w - 16,
    HIT_TOPICS.map((k) => ({ id: `st-${k}`, label: v.tr(`st_${k}`), active: k === s.topic })),
  );
  const l = layout(v, r, 34, { a: 0.23, b: 0.28, t: 0.25, wide: 0.5, body: 0.7 });
  if (s.topic === 'scheiben') discsScene(v, l.a, s);
  else carouselScene(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, hitRows(v, s));
  foot(v, l.foot, hitMessage(v, s), HIT_PHOTOS[s.topic]);
}

/** Drehzahl in Umdrehungen je Sekunde nach dem Stoß. */
export const commonRps = (s: HitState): number => rpsOf(hitCollision(s).w);
