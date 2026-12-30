/**
 * Der Arm von der Seite: Schulterblatt, Oberarmknochen, Elle und Speiche, Hand, Haut als
 * durchscheinender Umriss, Bizeps und Trizeps mit Sehnen. Gezeichnet in Zentimetern,
 * Drehpunkt im Ellenbogen bei (0, 0), y nach unten.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { blob, bodyColors, knob, longBone, shade, type BodyColors, type P } from './bones';
import {
  BEND_MAX,
  BICEPS_ARM,
  BICEPS_ORIGIN,
  bicepsBelly,
  bicepsRatio,
  forePoint,
  HAND,
  OLECRANON,
  thicknessFactor,
  TRICEPS_ORIGIN,
  tricepsBelly,
  tricepsRatio,
  type Active,
} from './model';

export interface ArmPlace {
  /** Drehpunkt in Pixeln und Pixel je Zentimeter */
  x: number;
  y: number;
  s: number;
}
/** Zeichenbereich in cm: nimmt jeden Winkel mit Hand und Hantel auf */
export const ARM_BOX = { x0: -13, x1: 41, y0: -38.5, y1: 40 };
export function fitArm(r: Rect, box = ARM_BOX): ArmPlace {
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  const s = Math.min(r.w / w, r.h / h);
  return { s, x: r.x + (r.w - w * s) / 2 - box.x0 * s, y: r.y + (r.h - h * s) / 2 - box.y0 * s };
}
export const toPx = (p: ArmPlace, x: number, y: number): { x: number; y: number } => ({ x: p.x + x * p.s, y: p.y + y * p.s });

export interface ArmState {
  w: number;
  /** Last in kg; 0 = leere Hand */
  load: number;
  active: Active;
  /** durchscheinende Haut */
  skin?: boolean;
  /** Trizeps zurücknehmen (Hebel-Ansicht) */
  dimTriceps?: boolean;
  /** hervorgehobener Muskel (Aufgaben) */
  mark?: 'bizeps' | 'trizeps';
}

const pt = (p: { x: number; y: number }): P => [p.x, p.y];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (a: P, b: P): P => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};

/** Verlauf des Muskelbauchs; `front` = +1 vorn (Bizeps), −1 hinten (Trizeps) */
export function muscleLine(w: number, front: 1 | -1): { a: P; b: P; o: P; end: P[]; half: number } {
  if (front === 1) {
    const o: P = [BICEPS_ORIGIN.x, BICEPS_ORIGIN.y];
    const i = pt(forePoint(w, BICEPS_ARM, 1.5));
    const e = unit(o, i);
    const n: P = [e[1], -e[0]];
    const a = add(add(o, e, 4), n, 3.2);
    const b = add(a, e, bicepsBelly(w));
    return { a, b, o, end: [add(add(b, e, 2), n, -1.2), i], half: 2.55 * thicknessFactor(bicepsRatio(w)) };
  }
  const o: P = [TRICEPS_ORIGIN.x, TRICEPS_ORIGIN.y];
  const a: P = [-4, -28];
  const b: P = [-3.9, -28 + tricepsBelly(w)];
  const tip = pt(forePoint(w, -OLECRANON, -0.9));
  // liegt der Ellenhöcker tief, läuft die Sehne hinten um das Gelenk herum
  const end: P[] = tip[1] > -0.4 ? [[-3, 0.2], tip] : [tip];
  return { a, b, o, end, half: 2.3 * thicknessFactor(tricepsRatio(w)) };
}

function tendon(g: CanvasRenderingContext2D, pts: readonly P[], c: BodyColors, width: number): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [col, lw] of [[c.boneDark, width + 0.3], [c.tendon, width]] as const) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0]![0], pts[0]![1]);
    if (pts.length === 3) g.quadraticCurveTo(pts[1]![0], pts[1]![1], pts[2]![0], pts[2]![1]);
    else for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.stroke();
  }
}

/** Muskelbauch: Spindel zwischen a und b, größte halbe Breite `half` */
function belly(g: CanvasRenderingContext2D, a: P, b: P, half: number, color: string, on: boolean, dark: boolean, s: number): void {
  const e = unit(a, b);
  const n: P = [-e[1], e[0]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t: number, k: number): P => {
    const wid = 0.55 + (half - 0.55) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t)))), 0.75);
    return add(add(a, e, len * t), n, wid * k);
  };
  const path = () => {
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const q = at(i / 20, 1);
      if (i) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
    for (let i = 20; i >= 0; i--) {
      const q = at(i / 20, -1);
      g.lineTo(q[0], q[1]);
    }
    g.closePath();
  };
  g.save();
  if (on) {
    g.shadowColor = withAlpha(color, 0.9);
    g.shadowBlur = 14;
  }
  path();
  g.fillStyle = color;
  g.fill();
  g.restore();
  path();
  const m = add(a, e, len / 2);
  shade(g, m[0] - n[0] * half, m[1] - n[1] * half, m[0] + n[0] * half, m[1] + n[1] * half, mixColor(color, '#ffffff', dark ? 0.2 : 0.35), color, mixColor(color, '#000000', 0.28), mixColor(color, '#000000', 0.4), 1.1);
  // Faserzüge
  g.strokeStyle = withAlpha(mixColor(color, '#ffffff', 0.6), 0.55);
  g.lineWidth = 0.9 / s;
  for (const k of [-0.55, -0.15, 0.3, 0.65]) {
    g.beginPath();
    for (let i = 2; i <= 18; i++) {
      const q = at(i / 20, k);
      if (i > 2) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
    g.stroke();
  }
}

/** Pfad einer „Kapsel“ (zwei Kreise mit Tangenten), Teil eines gemeinsamen Umrisses */
function capsule(g: CanvasRenderingContext2D, a: P, ra: number, b: P, rb: number): void {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.moveTo(a[0] + Math.cos(ang + Math.PI / 2) * ra, a[1] + Math.sin(ang + Math.PI / 2) * ra);
  g.arc(a[0], a[1], ra, ang + Math.PI / 2, ang - Math.PI / 2);
  g.arc(b[0], b[1], rb, ang - Math.PI / 2, ang + Math.PI / 2);
  g.closePath();
}

function skin(g: CanvasRenderingContext2D, w: number, c: BodyColors, dark: boolean): void {
  const bi = muscleLine(w, 1);
  const tri = muscleLine(w, -1);
  const f = (a: number, b = 0) => pt(forePoint(w, a, b));
  const mid = (m: { a: P; b: P }, t: number): P => [m.a[0] + (m.b[0] - m.a[0]) * t, m.a[1] + (m.b[1] - m.a[1]) * t];
  g.save();
  g.globalAlpha = dark ? 0.2 : 0.3;
  g.fillStyle = c.skin;
  g.beginPath();
  capsule(g, [-0.5, -32], 5.6, [0, 0], 3.8);
  capsule(g, mid(bi, 0.15), 3, mid(bi, 0.55), bi.half + 1.2);
  capsule(g, mid(bi, 0.55), bi.half + 1.2, f(5), 3);
  capsule(g, mid(tri, 0.1), 3, mid(tri, 0.45), tri.half + 1);
  capsule(g, mid(tri, 0.45), tri.half + 1, [-1, 0], 3.4);
  capsule(g, [0, 0], 4, f(9, 0.3), 4.4);
  capsule(g, f(9, 0.3), 4.4, f(25), 2.5);
  capsule(g, f(25), 2.5, f(31, 0.4), 3.2);
  g.fill('nonzero');
  g.restore();
}

/** Schulter, Schulterblatt und angedeuteter Rumpf */
function shoulder(g: CanvasRenderingContext2D, c: BodyColors, dark: boolean, s: number): void {
  // Rippen als blasse Andeutung hinter dem Schulterblatt
  g.save();
  g.strokeStyle = withAlpha(c.boneDark, dark ? 0.35 : 0.28);
  g.lineWidth = 0.9;
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const y = -34 + i * 5;
    g.beginPath();
    g.moveTo(-12.6, y - 1);
    g.quadraticCurveTo(-7, y - 1.5, -5.6 + i * 0.1, y + 3.4);
    g.stroke();
  }
  g.restore();
  blob(g, [[-2.6, -34], [-5, -36.8], [-10.8, -35], [-10.2, -28], [-8, -21.5], [-5.6, -24], [-3.6, -28.5], [-2.8, -31]], 0.7);
  shade(g, -12, -36, -2, -24, c.boneLight, c.bone, c.boneDark, c.edge, 1.1);
  g.strokeStyle = withAlpha(c.boneDark, 0.7);
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(-10.4, -33.4);
  g.quadraticCurveTo(-6, -33, -2.8, -34.6);
  g.stroke();
}

function humerus(g: CanvasRenderingContext2D, c: BodyColors, s: number): void {
  longBone(g, [0, -30], [0, -1.4], 2.2, 4, 4.4, c);
  knob(g, -0.7, -31.2, 2.7, c);
  // Schulterdach und Rabenschnabelfortsatz (Ursprung des Bizeps)
  g.lineCap = 'round';
  for (const [col, lw] of [[c.edge, 1.7], [c.bone, 1.7 - 2.4 / s]] as const) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(-4.6, -35.2);
    g.quadraticCurveTo(-0.6, -36.4, 1.6, -32.4);
    g.stroke();
  }
  // Gelenkrolle mit Knorpel
  knob(g, 0, 0, 2.05, c);
  g.strokeStyle = c.cartilage;
  g.lineWidth = 0.55;
  g.beginPath();
  g.arc(0, 0, 2.05, -0.3, Math.PI + 0.3);
  g.stroke();
}

function forearm(g: CanvasRenderingContext2D, w: number, c: BodyColors, s: number): void {
  const f = (a: number, b: number): P => pt(forePoint(w, a, b));
  // Elle mit Ellenhöcker, der hinter das Gelenk greift
  blob(
    g,
    [f(-2.9, -0.4), f(-1.9, 0.1), f(-1.7, -1.5), f(0.2, -2.2), f(1.9, -1.4), f(2.6, -0.5), f(3.6, -1), f(12, -0.9), f(24, -0.7), f(25.6, -0.4), f(25, -2), f(20, -2.1), f(10, -2.8), f(3, -3.4), f(-1, -3.3), f(-3, -2.2)],
    0.55,
  );
  const m = f(12, -2);
  const up = forePoint(w, 0, 2.4);
  shade(g, m[0] - up.x, m[1] - up.y, m[0] + up.x, m[1] + up.y, c.boneLight, c.bone, c.boneDark, c.edge, 1.1);
  // Speiche
  longBone(g, f(2.4, 1.1), f(25.2, 1.3), 1.45, 2.3, 3.3, c);
  knob(g, ...f(BICEPS_ARM, 1.8), 0.75, c);
}

/** Hantel, schräg von vorn: `part` hinten (vor der Hand) oder vorn (über den Fingern) */
function dumbbell(v: PanelView, w: number, load: number, part: 'back' | 'front', c: BodyColors, s: number): void {
  const g = v.g;
  const h = forePoint(w, HAND, 1.6);
  const R = 2.5 + Math.min(5, load) * 0.45;
  const dark = v.th.dark;
  const iron = dark ? '#8a93a3' : '#4c5566';
  const d: P = [-4.2, 2.6];
  const end = (k: number): P => [h.x + d[0] * k, h.y + d[1] * k];
  const plate = (at: P, r: number) => {
    const ang = Math.atan2(d[1], d[0]);
    for (const [off, col] of [[0.8, mixColor(iron, '#000000', 0.35)], [-0.6, iron]] as const) {
      g.beginPath();
      g.ellipse(at[0] - Math.cos(ang) * off, at[1] - Math.sin(ang) * off, r * 0.62, r, ang, 0, Math.PI * 2);
      shade(g, at[0] - r, at[1] - r, at[0] + r, at[1] + r, mixColor(col, '#ffffff', 0.4), col, mixColor(col, '#000000', 0.35), mixColor(iron, '#000000', 0.5), 1);
    }
  };
  if (part === 'back') {
    plate(end(-0.95), R * 0.92);
    g.lineCap = 'round';
    for (const [col, lw] of [[mixColor(iron, '#000000', 0.45), 1.7], [mixColor(iron, '#ffffff', 0.35), 0.9]] as const) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(...end(-0.9));
      g.lineTo(...end(0.9));
      g.stroke();
    }
  } else plate(end(0.95), R);
  void c;
}

function handBones(g: CanvasRenderingContext2D, w: number, c: BodyColors, grip: boolean): void {
  const f = (a: number, b: number): P => pt(forePoint(w, a, b));
  const bone = (a: P, b: P, wid: number) => longBone(g, a, b, wid * 0.7, wid, wid, c);
  // Handwurzel
  for (const [a, b, r] of [[26, 1.6, 0.85], [26.1, 0, 0.9], [26.1, -1.3, 0.75], [27.4, 0.9, 0.8], [27.4, -0.6, 0.85]] as const) knob(g, ...f(a, b), r, c);
  // Daumen
  bone(f(27, 1.8), f(29.4, 3.6), 1);
  bone(f(29.6, 3.8), f(31.6, grip ? 4.2 : 4.8), 0.9);
  // vier Finger, hintereinander leicht versetzt
  for (const [k, off] of [[0, -0.9], [1, -0.3], [2, 0.3]] as const) {
    const a0 = 28 + k * 0.12;
    bone(f(a0, off), f(31.9, off - 0.4), 0.85);
    if (grip) {
      bone(f(32.2, off - 0.4), f(34.3, off + 0.8 + k * 0.1), 0.75);
      bone(f(34.3, off + 1.1), f(33.6, off + 3), 0.65);
      knob(g, ...f(33.1, off + 3.7), 0.4, c);
    } else {
      bone(f(32.2, off - 0.4), f(35, off), 0.75);
      bone(f(35.2, off), f(37, off + 0.7), 0.65);
      knob(g, ...f(37.6, off + 1), 0.4, c);
    }
  }
}

export function drawArm(v: PanelView, place: ArmPlace, st: ArmState): void {
  const g = v.g;
  const c = bodyColors(v);
  const dark = v.th.dark;
  const { s } = place;
  const w = Math.max(0, Math.min(BEND_MAX, st.w));
  const photo = st.load > 0 ? v.image('dumbbell') : null;
  g.save();
  g.translate(place.x, place.y);
  g.scale(s, s);
  shoulder(g, c, dark, s);
  if (st.skin !== false) skin(g, w, c, dark);
  const color = (which: 'bizeps' | 'trizeps') => (st.mark ? (st.mark === which ? v.th.series[4]! : c.muscle) : st.active === which ? c.muscleActive : c.muscle);
  const tri = muscleLine(w, -1);
  const bi = muscleLine(w, 1);
  g.save();
  if (st.dimTriceps) g.globalAlpha = 0.45;
  tendon(g, [tri.o, tri.a], c, 1.2);
  humerus(g, c, s);
  tendon(g, [tri.b, ...tri.end], c, 1.05);
  belly(g, tri.a, tri.b, tri.half, color('trizeps'), st.mark ? st.mark === 'trizeps' : st.active === 'trizeps', dark, s);
  g.restore();
  if (st.load > 0 && !photo) dumbbell(v, w, st.load, 'back', c, s);
  if (photo) {
    const h = forePoint(w, HAND, 1.6);
    const wid = 9 + st.load * 0.8;
    const hei = (wid * photo.height) / photo.width;
    g.drawImage(photo, h.x - wid / 2, h.y - hei / 2, wid, hei);
  }
  forearm(g, w, c, s);
  handBones(g, w, c, st.load > 0);
  if (st.load > 0 && !photo) dumbbell(v, w, st.load, 'front', c, s);
  tendon(g, [bi.o, bi.a], c, 0.85);
  tendon(g, [bi.b, ...bi.end], c, 0.85);
  belly(g, bi.a, bi.b, bi.half, color('bizeps'), st.mark ? st.mark === 'bizeps' : st.active === 'bizeps', dark, s);
  g.restore();
}

/** Winkelbogen am Ellenbogen und gestrichelte Bahn der Hand */
export function drawAngle(v: PanelView, place: ArmPlace, w: number, track: boolean): void {
  const g = v.g;
  const col = v.th.series[0]!;
  const c = toPx(place, 0, 0);
  g.save();
  if (track) {
    g.strokeStyle = withAlpha(col, 0.35);
    g.setLineDash([3, 6]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(c.x, c.y, (HAND + 7.5) * place.s, Math.PI / 2 - (BEND_MAX * Math.PI) / 180, Math.PI / 2);
    g.stroke();
    g.setLineDash([]);
  }
  if (w > 1) {
    const R = 9 * place.s;
    g.fillStyle = withAlpha(col, 0.14);
    g.strokeStyle = col;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(c.x, c.y);
    g.arc(c.x, c.y, R, Math.PI / 2 - (w * Math.PI) / 180, Math.PI / 2);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(c.x, c.y, R, Math.PI / 2 - (w * Math.PI) / 180, Math.PI / 2);
    g.stroke();
    g.setLineDash([4, 4]);
    g.strokeStyle = withAlpha(col, 0.7);
    g.beginPath();
    g.moveTo(c.x, c.y);
    g.lineTo(c.x, c.y + R * 1.25);
    g.stroke();
  }
  g.restore();
}

/** Pille mit Text, z. B. Winkelangabe */
export function pill(v: PanelView, text: string, x: number, y: number, color: string, size = 13): void {
  const g = v.g;
  g.save();
  g.font = `700 ${size}px ${v.th.font}`;
  const w = g.measureText(text).width + 14;
  roundRect(g, x - w / 2, y - size * 0.8, w, size * 1.6, size * 0.8);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.3;
  g.stroke();
  g.fillStyle = v.th.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + 0.5);
  g.restore();
}
