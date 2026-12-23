/**
 * Zeichnung des Interferometers: Laser, zwei Strahlteiler, zwei Spiegel, Phasenschieber,
 * zwei Detektoren und wahlweise Gaszelle, Polarisationsdreher, Filter oder Hindernis.
 * Beschriftungen stehen neben den Strahlen, nie darauf.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { d1Color, d2Color, lightColor, line, lowerColor, mainColor, measure, segment, text, upperColor, type View } from './common';

export type Part = 'laser' | 'bs1' | 'm1' | 'm2' | 'ph' | 'bs2' | 'd1' | 'd2';

export interface Photon {
  /** Ort auf der Strecke: 0 = Laser, 1 = Detektor. */
  t: number;
  /** Detektor am Ende: 0 = D1, 1 = D2, 2 = nirgends (Filter oder Hindernis). */
  end: 0 | 1 | 2;
}

export interface Apparatus {
  bs2: boolean;
  /** Anteile an D1 und D2; `null`, solange sie verdeckt sind. */
  shares: { d1: number; d2: number } | null;
  /** Beschriftungen an den Detektoren (z. B. Prozent oder Zählstand). */
  d1Text?: string;
  d2Text?: string;
  /** Anteile in den beiden Wegen beschriften. */
  armText?: { upper: string; lower: string };
  /** Text über dem Phasenschieber; ohne ihn gibt es keinen Phasenschieber. */
  phaseText?: string;
  /** Gaszellen in beiden Wegen statt eines Glasplättchens. */
  cells?: boolean;
  /** Polarisationsdreher im oberen Weg. */
  rotator?: string;
  /** Polarisationsfilter in beiden Ausgängen. */
  filter?: string;
  /** Hindernis im oberen Weg. */
  obstacle?: string;
  photon?: Photon | null;
  highlight?: Part | null;
  /** Bauteile antippbar (mit Namen). */
  tappable?: boolean;
  /** Ohne jede Schrift (kleines Bild in den Aufgaben). */
  bare?: boolean;
}

export interface Geometry {
  x0: number;
  x1: number;
  x2: number;
  xd: number;
  yt: number;
  yb: number;
  yd2: number;
  laserW: number;
}

export function geometry(r: Rect, bare = false): Geometry {
  const laserW = Math.max(24, Math.min(58, r.w * 0.11));
  const x0 = r.x + 4;
  const x1 = x0 + Math.max(laserW + 42, r.w * 0.25);
  const xd = r.x + r.w - 26;
  const x2 = Math.min(r.x + r.w * 0.7, xd - 66);
  const yt = r.y + (bare ? 44 : 60);
  const yb = r.y + r.h - (bare ? 12 : 42);
  return { x0, x1, x2, xd, yt, yb, yd2: r.y + (bare ? 10 : 18), laserW };
}

type Point = readonly [number, number];

/** Punkt auf einem Streckenzug beim Anteil t der Gesamtlänge. */
export function along(points: readonly Point[], t: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  let rest = Math.max(0, Math.min(1, t)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (rest <= lengths[i]! || i === lengths.length - 1) {
      const f = lengths[i]! > 0 ? Math.min(1, rest / lengths[i]!) : 0;
      return [points[i]![0] + (points[i + 1]![0] - points[i]![0]) * f, points[i]![1] + (points[i + 1]![1] - points[i]![1]) * f];
    }
    rest -= lengths[i]!;
  }
  return points[0]!;
}

function beam(v: View, pts: readonly Point[], share: number, color: string): void {
  const g = v.g;
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (share < 0.0005) {
    g.setLineDash([2, 6]);
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.5;
    g.stroke();
  } else {
    g.strokeStyle = withAlpha(color, 0.3 + 0.55 * share);
    g.lineWidth = 2 + 5 * share;
    g.stroke();
    if (v.time > 0) {
      // Laufende Marken zeigen die Richtung
      g.setLineDash([3, 15]);
      g.lineDashOffset = -v.time * 36;
      g.strokeStyle = withAlpha(v.th.bg, 0.85);
      g.lineWidth = Math.max(1.5, 1 + 2.5 * share);
      g.stroke();
    }
  }
  g.restore();
}

/** Schräg stehendes Element: Strahlteiler (hell, mit Würfel) oder Spiegel (dunkel, Rückseite schraffiert). */
function optic(v: View, x: number, y: number, kind: 'splitter' | 'mirror' | 'gone', back = 1): void {
  const g = v.g;
  g.save();
  if (kind === 'mirror') {
    for (let i = -10; i <= 10; i += 5) segment(v, x + i, y - i, x + i + 5 * back, y - i + 5 * back, withAlpha(v.th.text, 0.45), 1.2);
    segment(v, x - 13, y + 13, x + 13, y - 13, v.th.text, 3.5);
  } else {
    roundRect(g, x - 13, y - 13, 26, 26, 3);
    if (kind === 'gone') g.setLineDash([4, 4]);
    else {
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.28 : 0.16);
      g.fill();
    }
    g.strokeStyle = withAlpha(v.th.text, kind === 'gone' ? 0.45 : 0.6);
    g.lineWidth = 1.2;
    g.stroke();
    if (kind !== 'gone') segment(v, x - 13, y + 13, x + 13, y - 13, mainColor(v), 2.6);
  }
  g.restore();
}

function detector(v: View, x: number, y: number, color: string, lit: boolean, up: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, x - 14, y - 14, 28, 28, 7);
  g.fillStyle = lit ? color : withAlpha(color, v.th.dark ? 0.35 : 0.22);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  // Eintrittsfenster zum Strahl hin
  g.fillStyle = v.th.text;
  if (up) g.fillRect(x - 6, y + 11, 12, 4);
  else g.fillRect(x - 15, y - 6, 4, 12);
  g.restore();
}

export function drawApparatus(v: View, r: Rect, o: Apparatus): Geometry {
  const G = geometry(r, o.bare);
  const { x0, x1, x2, xd, yt, yb, yd2, laserW } = G;
  const g = v.g;
  const light = lightColor(v);
  const shares = o.shares ?? { d1: 0.5, d2: 0.5 };
  const obstacle = Boolean(o.obstacle);
  const ym = (yt + yb) / 2;
  const xm = (x1 + x2) / 2;

  // Strahlen
  beam(v, [[x0 + laserW, yb], [x1, yb]], 1, light);
  beam(v, [[x1, yb], [x2, yb], [x2, yt]], 0.5, light);
  if (obstacle) beam(v, [[x1, yb], [x1, ym]], 0.5, light);
  else beam(v, [[x1, yb], [x1, yt], [x2, yt]], 0.5, light);
  beam(v, [[x2, yt], [xd - 14, yt]], shares.d1, o.shares ? d1Color(v) : light);
  beam(v, [[x2, yt], [x2, yd2 + 14]], shares.d2, o.shares ? d2Color(v) : light);

  // Laser
  roundRect(g, x0, yb - 11, laserW, 22, 5);
  g.fillStyle = withAlpha(v.th.text, 0.82);
  g.fill();
  g.fillStyle = light;
  g.fillRect(x0 + laserW - 4, yb - 5, 4, 10);

  optic(v, x1, yb, 'splitter');
  optic(v, x2, yt, o.bs2 ? 'splitter' : 'gone');
  optic(v, x1, yt, 'mirror', -1);
  optic(v, x2, yb, 'mirror', 1);
  detector(v, xd, yt, d1Color(v), o.photon?.end === 0 && o.photon.t >= 0.96, false);
  detector(v, x2, yd2, d2Color(v), o.photon?.end === 1 && o.photon.t >= 0.96, true);

  // Zusätze im oberen Weg
  if (o.phaseText !== undefined) {
    if (o.cells) {
      for (const [cy, col] of [[yt, upperColor(v)], [yb, lowerColor(v)]] as const) {
        roundRect(g, xm - 28, cy - 9, 56, 18, 9);
        g.fillStyle = withAlpha(col, cy === yt ? 0.35 : 0.1);
        g.fill();
        g.strokeStyle = withAlpha(v.th.text, 0.6);
        g.lineWidth = 1.2;
        g.stroke();
      }
    } else {
      roundRect(g, xm - 7, yt - 14, 14, 28, 3);
      g.fillStyle = withAlpha(upperColor(v), 0.38);
      g.fill();
      g.strokeStyle = upperColor(v);
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  if (o.rotator) {
    g.save();
    g.beginPath();
    g.ellipse(x1, ym, 15, 7, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(upperColor(v), 0.45);
    g.fill();
    g.strokeStyle = upperColor(v);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  if (o.obstacle) {
    roundRect(g, x1 - 16, ym - 9, 32, 18, 3);
    g.fillStyle = v.th.text;
    g.fill();
    for (let i = 0; i < 3; i++) segment(v, x1 - 11 + i * 10, ym + 6, x1 - 5 + i * 10, ym - 6, v.th.bg, 2);
  }
  if (o.filter) {
    const fx = x2 + (xd - 14 - x2) * 0.55;
    const fy = (yt + yd2 + 14) / 2;
    segment(v, fx, yt - 11, fx, yt + 11, v.th.text, 4);
    segment(v, x2 - 11, fy, x2 + 11, fy, v.th.text, 4);
  }

  // Photon bzw. Amplituden in beiden Wegen
  const p = o.photon;
  if (p && p.t < 0.99) {
    if (p.t < 0.2) ball(v, along([[x0 + laserW, yb], [x1, yb]], p.t / 0.2), 6, light);
    else if (p.t < 0.8) {
      const f = (p.t - 0.2) / 0.6;
      const lower = along([[x1, yb], [x2, yb], [x2, yt]], f);
      const upper = along([[x1, yb], [x1, yt], [x2, yt]], f);
      ring(v, lower, lowerColor(v));
      if (!obstacle || upper[1] > ym) ring(v, upper, upperColor(v));
    } else if (p.end !== 2) {
      const f = (p.t - 0.8) / 0.2;
      ball(v, along(p.end === 0 ? [[x2, yt], [xd - 14, yt]] : [[x2, yt], [x2, yd2 + 14]], f), 6, light);
    }
  }

  if (!o.bare) labels(v, r, G, o);

  if (o.highlight) {
    const [hx, hy] = partPosition(G, o.highlight);
    g.save();
    g.strokeStyle = mainColor(v);
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(hx, hy, o.highlight === 'd1' || o.highlight === 'd2' ? 19 : 22, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  if (o.tappable) {
    for (const part of PARTS) {
      const [hx, hy] = partPosition(G, part);
      v.hit(`part-${part}`, { x: hx - 22, y: hy - 22, w: 44, h: 44 }, v.tr(`part_${part}`));
    }
  }
  return G;
}

export const PARTS: readonly Part[] = ['laser', 'bs1', 'm1', 'm2', 'ph', 'bs2', 'd1', 'd2'];

export function partPosition(G: Geometry, part: Part): Point {
  switch (part) {
    case 'laser':
      return [G.x0 + G.laserW / 2, G.yb];
    case 'bs1':
      return [G.x1, G.yb];
    case 'm1':
      return [G.x1, G.yt];
    case 'm2':
      return [G.x2, G.yb];
    case 'ph':
      return [(G.x1 + G.x2) / 2, G.yt];
    case 'bs2':
      return [G.x2, G.yt];
    case 'd1':
      return [G.xd, G.yt];
    default:
      return [G.x2, G.yd2];
  }
}

function labels(v: View, r: Rect, G: Geometry, o: Apparatus): void {
  const { x0, x1, x2, xd, yt, yb, yd2, laserW } = G;
  const muted = v.th.muted;
  const under = yb + 36;
  const small = { size: 12, color: muted } as const;
  const xm = (x1 + x2) / 2;
  const ym = (yt + yb) / 2;
  text(v, v.tr('lLaser'), x0 + laserW / 2, under, { ...small, align: 'center' });
  text(v, v.tr('lBs1'), x1, under, { ...small, align: 'center' });
  text(v, v.tr('lMirror'), x2, under, { ...small, align: 'center' });
  text(v, v.tr('lMirror'), x1 - 20, yt + 4, { ...small, align: 'right' });
  text(v, v.tr(o.bs2 ? 'lBs2' : 'lGone'), x2 + 14, yt + Math.min(48, yb - yt - 16), small);
  // Detektoren
  text(v, 'D1', xd, yt - 23, { size: 13, weight: 700, color: d1Color(v), align: 'center' });
  if (o.d1Text) text(v, o.d1Text, Math.min(xd, r.x + r.w - measure(v, o.d1Text, 12.5, 700) / 2), yt + 31, { size: 12.5, weight: 700, align: 'center' });
  const d2 = o.d2Text ? `D2: ${o.d2Text}` : 'D2';
  line(v, d2, x2 + 20, yd2 + 5, r.x + r.w - x2 - 22, { size: 13, weight: 700, color: d2Color(v) });
  if (o.armText) {
    text(v, o.armText.upper, xm, yt + 30, { ...small, align: 'center' });
    text(v, o.armText.lower, xm, yb - 14, { ...small, align: 'center' });
  }
  if (o.phaseText !== undefined && o.phaseText) line(v, o.phaseText, xm - (x2 - x1) / 2 + 14, yt - 22, x2 - x1 - 28, { size: 12.5, weight: 700, color: upperColor(v) });
  const side = o.rotator ?? o.obstacle;
  if (side) line(v, side, x1 + 20, ym + 4, x2 - x1 - 28, { size: 12.5, weight: 700, color: o.rotator ? upperColor(v) : v.th.text });
  if (o.filter) line(v, o.filter, x2 + 12, yt + 66, r.x + r.w - x2 - 14, { size: 12.5, weight: 700 });
}

export function ball(v: View, [x, y]: Point, radius: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = withAlpha(v.th.bg, 0.8);
  g.beginPath();
  g.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Ring für die Amplitude in einem Weg (ausdrücklich kein halbes Photon). */
function ring(v: View, [x, y]: Point, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.2;
  g.setLineDash([3, 2.5]);
  g.beginPath();
  g.arc(x, y, 7, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

