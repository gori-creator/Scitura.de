/**
 * Waagerechter Schnitt durch ein (rechtes) Auge, von oben gesehen: vorne links,
 * Nasenseite unten. Maße in „Augen-Millimetern“, nicht streng maßstäblich.
 * Lichtstrahlen werden an Hornhaut und Linse gebrochen.
 */
import { withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { PartId } from './model';

export interface EyePos {
  cx: number;
  cy: number;
  s: number;
}

/** äußerer Radius, Hornhaut */
export const R = 12;
const CORNEA_C = -5.67;
const CORNEA_R = 7.8;
export const CORNEA_APEX = CORNEA_C - CORNEA_R;
const RETINA_R = 9.9;
/** Hauptebene der Linse und Knotenpunkt */
export const LENS_X = -5.9;
const NODE_X = -6;
const IRIS_X = -8.5;
/** Sehnerv: Winkel unter der Achse (Nasenseite); ein Strahl unter 15° durch den Knotenpunkt trifft genau dorthin */
export const NERVE_A = (23 * Math.PI) / 180;

export const at = (p: EyePos, x: number, y: number): { x: number; y: number } => ({ x: p.cx + x * p.s, y: p.cy + y * p.s });

/** Auge in eine Fläche einpassen; `left` = Platz vor dem Auge in mm */
export function fitEye(r: { x: number; y: number; w: number; h: number }, left = 2, right = 4, height = 28): EyePos {
  const w = -CORNEA_APEX + R + left + right;
  const s = Math.min(r.w / w, r.h / height);
  return { s, cx: r.x + (r.w - w * s) / 2 + (-CORNEA_APEX + left) * s, cy: r.y + r.h / 2 };
}

/** x-Lage der Netzhaut (innen) auf der Höhe y; `len` verlängert den Augapfel */
export const retinaX = (y: number, len = 0): number => (RETINA_R + len) * Math.sqrt(Math.max(0, 1 - (y / RETINA_R) ** 2));
const corneaX = (y: number): number => CORNEA_C - Math.sqrt(CORNEA_R ** 2 - y * y);

export function palette(v: PanelView) {
  const d = v.th.dark;
  const c = (light: string, dark: string) => (d ? dark : light);
  return {
    sclera: c('#e9e6e0', '#c6c5c2'),
    scleraEdge: c('#a9a39a', '#85858a'),
    choroid: c('#8f4a3c', '#86493d'),
    retina: c('#f0a46f', '#d18a5c'),
    vitreous: c('#e2f2fa', '#22384a'),
    aqueous: c('#c4e5f6', '#2b4d66'),
    cornea: c('#8fcdee', '#6fb4dc'),
    iris: c('#8b5a2e', '#a8713f'),
    lens: c('#f4e3a1', '#cdb96f'),
    lensEdge: c('#b89a3a', '#f0d98a'),
    fibre: c('#8d8272', '#c9bda8'),
    muscle: c('#c4514b', '#d8635b'),
    yellow: c('#f2c200', '#ffd42e'),
    nerve: c('#e5cd7c', '#cdb567'),
    blind: c('#fbeec2', '#e8d79b'),
    mark: v.th.series[1]!,
    ray: c('#e08a00', '#ffc24d'),
  };
}

export interface EyeLook {
  /** Naheinstellung der Linse 0 (fern) … 1 */
  acc?: number;
  /** Anspannung des Ringmuskels 0 … 1 (ohne Angabe wie `acc`; im Alter folgt die Linse nicht mehr) */
  muscle?: number;
  /** halbe Pupillenöffnung in mm */
  pupil?: number;
  /** zusätzliche Länge des Augapfels in mm (negativ: kürzer) */
  len?: number;
  mark?: PartId | null;
}

interface Shape {
  h: number;
  front: number;
  back: number;
  /** innere Spitze des Ringmuskels */
  tip: number;
}
export function lensShape(acc: number): Shape {
  const a = Math.max(0, Math.min(1, acc));
  return { h: 4.4 - 0.5 * a, front: 1.15 + 1.15 * a, back: 1.6 + 0.8 * a, tip: 7.7 - 1.7 * a };
}

/** Umriss: hinten ggf. verlängerter oder verkürzter Bogen, vorne die stärker gewölbte Hornhaut */
function ballPath(g: CanvasRenderingContext2D, p: EyePos, rad: number, len: number, a0: number, a1: number, reverse = false): void {
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const t = reverse ? a1 + ((a0 - a1) * i) / n : a0 + ((a1 - a0) * i) / n;
    const c = Math.cos(t);
    const x = c * (c > 0 ? rad + len : rad);
    const q = at(p, x, Math.sin(t) * rad);
    g.lineTo(q.x, q.y);
  }
}
/** Ringstück der Augenwand zwischen den Radien r0 (außen) und r1 */
function shell(g: CanvasRenderingContext2D, p: EyePos, r0: number, r1: number, len: number, a0: number, a1: number, fill: string): void {
  g.beginPath();
  ballPath(g, p, r0, len, a0, a1);
  ballPath(g, p, r1, len, a0, a1, true);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

export function drawEye(v: PanelView, p: EyePos, o: EyeLook = {}): void {
  const g = v.g;
  const c = palette(v);
  const acc = o.acc ?? 0;
  const pull = o.muscle ?? acc;
  const len = o.len ?? 0;
  const pup = o.pupil ?? 2.7;
  const mark = o.mark ?? null;
  const col = (id: PartId, base: string) => (mark === id ? c.mark : base);
  const s = p.s;
  const L = lensShape(acc);
  const PI = Math.PI;
  const FRONT = (148 * PI) / 180; // Ansatz der Hornhaut
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';

  // Sehnerv
  const n0 = { x: (R - 0.6 + len) * Math.cos(NERVE_A), y: (R - 0.6) * Math.sin(NERVE_A) };
  const nerve = (w: number, color: string) => {
    const a = at(p, n0.x - 0.6, n0.y - 0.1);
    const m = at(p, n0.x + 2.6, n0.y + 0.9);
    const b = at(p, n0.x + 3.8, n0.y + 3.8);
    g.strokeStyle = color;
    g.lineWidth = w * s;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo(m.x, m.y, b.x, b.y);
    g.stroke();
  };
  nerve(3.2, col('nerv', c.scleraEdge));
  nerve(2.3, col('nerv', c.nerve));

  // Glaskörper
  g.beginPath();
  ballPath(g, p, R - 0.5, len, -FRONT, FRONT);
  g.closePath();
  g.fillStyle = col('glaskoerper', c.vitreous);
  if (mark === 'glaskoerper') g.globalAlpha = 0.55;
  g.fill();
  g.globalAlpha = 1;

  // vordere Augenkammer
  g.beginPath();
  const top = at(p, -R * Math.cos(PI - FRONT), -R * Math.sin(FRONT));
  g.moveTo(top.x, top.y);
  const cc = at(p, CORNEA_C, 0);
  const ang = Math.asin((R * Math.sin(FRONT)) / CORNEA_R);
  g.arc(cc.x, cc.y, (CORNEA_R - 0.5) * s, PI + ang, PI - ang, true);
  const b0 = at(p, IRIS_X + 0.4, 6.6);
  const b1 = at(p, IRIS_X + 0.4, -6.6);
  g.lineTo(b0.x, b0.y);
  g.lineTo(b1.x, b1.y);
  g.closePath();
  g.fillStyle = col('kammer', c.aqueous);
  g.fill();

  // Lederhaut, Aderhaut, Netzhaut
  shell(g, p, R, R - 1.05, len, -FRONT, FRONT, col('lederhaut', c.sclera));
  g.beginPath();
  ballPath(g, p, R, len, -FRONT, FRONT);
  g.strokeStyle = col('lederhaut', c.scleraEdge);
  g.lineWidth = Math.max(1, 0.12 * s);
  g.stroke();
  const BACK = (128 * PI) / 180;
  shell(g, p, R - 1.05, R - 1.6, len, -BACK, BACK, col('aderhaut', c.choroid));
  const RET = (112 * PI) / 180;
  shell(g, p, R - 1.55, RETINA_R, len, -RET, RET, col('netzhaut', c.retina));
  // gelber Fleck mit Grube
  shell(g, p, R - 1.45, RETINA_R - 0.1, len, -0.13, 0.13, col('gelb', c.yellow));
  const pit = at(p, RETINA_R + len - 0.1, 0);
  g.fillStyle = mark === 'gelb' ? c.mark : mixColor(c.yellow, c.choroid, 0.35);
  g.beginPath();
  g.ellipse(pit.x, pit.y, 0.22 * s, 0.6 * s, 0, 0, 2 * PI);
  g.fill();
  // blinder Fleck: Lücke in Netzhaut und Aderhaut
  shell(g, p, R - 1.0, RETINA_R - 0.05, len, NERVE_A - 0.085, NERVE_A + 0.085, col('blind', c.blind));

  // Linse
  const lp = () => {
    const t = at(p, LENS_X, -L.h);
    const bt = at(p, LENS_X, L.h);
    const f = at(p, LENS_X - L.front * 1.34, 0);
    const k = at(p, LENS_X + L.back * 1.34, 0);
    g.beginPath();
    g.moveTo(t.x, t.y);
    g.bezierCurveTo(k.x, t.y, k.x, bt.y, bt.x, bt.y);
    g.bezierCurveTo(f.x, bt.y, f.x, t.y, t.x, t.y);
  };

  // Ringmuskel (Strahlenkörper) und Zonulafasern
  for (const side of [-1, 1]) {
    const tip = lensShape(pull).tip;
    const thick = 1 + 0.45 * pull;
    const a = at(p, -8.2, side * 7.6);
    const b = at(p, -6.1 - 0.2, side * tip);
    const e = at(p, -4.4 + 0.3 * pull, side * 9.4);
    const top2 = at(p, -6.8, side * 10.1);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo(at(p, -7.4 - thick * 0.4, side * (tip - 0.2)).x, at(p, 0, side * (tip - 0.2)).y, b.x, b.y);
    g.quadraticCurveTo(at(p, -4.6 + thick * 0.2, side * (tip + 0.4)).x, at(p, 0, side * (tip + 0.4)).y, e.x, e.y);
    g.quadraticCurveTo(top2.x, top2.y, a.x, a.y);
    g.fillStyle = col('muskel', c.muscle);
    g.fill();
    g.strokeStyle = withAlpha('#000000', 0.25);
    g.lineWidth = 1;
    g.stroke();
    // Fasern: straff (fern) oder durchhängend (nah)
    g.strokeStyle = col('zonula', c.fibre);
    g.lineWidth = Math.max(1, (mark === 'zonula' ? 0.22 : 0.11) * s);
    for (const [dx, lx] of [
      [-0.5, -0.55],
      [0, 0],
      [0.55, 0.55],
    ] as const) {
      const from = at(p, -6.3 + dx, side * (tip + 0.15));
      const to = at(p, LENS_X + lx, side * (L.h - 0.15));
      const sag = pull * 0.75;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.quadraticCurveTo((from.x + to.x) / 2 + sag * s, (from.y + to.y) / 2, to.x, to.y);
      g.stroke();
    }
  }

  lp();
  g.fillStyle = col('linse', c.lens);
  g.globalAlpha = 0.92;
  g.fill();
  g.globalAlpha = 1;
  g.strokeStyle = col('linse', c.lensEdge);
  g.lineWidth = Math.max(1.2, 0.16 * s);
  g.stroke();

  // Iris mit Pupille
  for (const side of [-1, 1]) {
    const a = at(p, IRIS_X - 0.35, side * pup);
    const b = at(p, IRIS_X + 0.35, side * pup);
    const d = at(p, IRIS_X + 0.8, side * 7.8);
    const e = at(p, IRIS_X - 0.25, side * 7.7);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(e.x, e.y);
    g.lineTo(d.x, d.y);
    g.lineTo(b.x, b.y);
    g.quadraticCurveTo(at(p, IRIS_X, side * (pup - 0.45)).x, at(p, 0, side * (pup - 0.45)).y, a.x, a.y);
    g.fillStyle = col('iris', c.iris);
    g.fill();
  }
  if (mark === 'pupille') {
    g.strokeStyle = c.mark;
    g.lineWidth = Math.max(3, 0.55 * s);
    const a = at(p, IRIS_X, -pup + 0.2);
    const b = at(p, IRIS_X, pup - 0.2);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }

  // Hornhaut: stärker gewölbt
  g.beginPath();
  g.arc(cc.x, cc.y, CORNEA_R * s, PI - ang, PI + ang);
  g.arc(cc.x, cc.y, (CORNEA_R - 0.75) * s, PI + ang, PI - ang, true);
  g.closePath();
  g.fillStyle = col('hornhaut', c.cornea);
  g.fill();
  g.strokeStyle = col('hornhaut', mixColor(c.cornea, '#000000', 0.3));
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** Punkt im Auge, an dem eine Beschriftung ansetzt (mm) */
export function anchor(id: PartId, acc: number, len = 0): [number, number] {
  const L = lensShape(acc);
  const polar = (r: number, deg: number): [number, number] => {
    const t = (deg * Math.PI) / 180;
    return [Math.cos(t) * (r + (Math.cos(t) > 0 ? len : 0)), Math.sin(t) * r];
  };
  switch (id) {
    case 'hornhaut':
      return [CORNEA_APEX + 1.1, -4.2];
    case 'kammer':
      return [-11, -0.8];
    case 'iris':
      return [IRIS_X, -5];
    case 'pupille':
      return [IRIS_X, 0.4];
    case 'linse':
      return [LENS_X, 1.6];
    case 'zonula':
      return [-6.2, (L.h + L.tip) / 2];
    case 'muskel':
      return [-6, -(L.tip + 1.3)];
    case 'glaskoerper':
      return [1, -3];
    case 'netzhaut':
      return polar(10.15, -48);
    case 'gelb':
      return [RETINA_R + len, 0];
    case 'blind':
      return polar(10.4, 23);
    case 'nerv':
      return [(R - 0.6 + len) * Math.cos(NERVE_A) + 2.4, R * Math.sin(NERVE_A) + 1.4];
    case 'aderhaut':
      return polar(10.7, 62);
    case 'lederhaut':
      return polar(11.5, -78);
  }
}

/* ---------- Strahlen ---------- */

export interface RayPlan {
  /** Startpunkt (mm) und Höhe auf der Hornhaut */
  from: { x: number; y: number };
  h: number;
}

export interface RayPath {
  /** Weg bis zur Netzhaut (mm) */
  points: { x: number; y: number }[];
  /** Verlängerung zum Bildpunkt hinter der Netzhaut (gestrichelt) */
  beyond: { x: number; y: number } | null;
  /** Höhe, in der der Strahl auf die Netzhaut trifft */
  hit: number;
}

/**
 * Ein Strahl: vom Startpunkt zur Hornhaut, dort (rund zwei Drittel) und an der
 * Linse (Rest) gebrochen, sodass er durch den Bildpunkt läuft.
 */
export function rayPath(plan: RayPlan, image: { x: number; y: number }, len = 0): RayPath {
  const xc = corneaX(plan.h);
  const C = { x: xc, y: plan.h };
  const s0 = (C.y - plan.from.y) / (C.x - plan.from.x);
  const D = LENS_X - C.x;
  const E = image.x - LENS_X;
  const y = (C.y + (D * s0) / 3 + (2 * D * image.y) / (3 * E)) / (1 + (2 * D) / (3 * E));
  const Lp = { x: LENS_X, y };
  const s2 = (image.y - y) / E;
  const onRetina = (x: number) => y + s2 * (x - LENS_X);
  let xr = retinaX(image.y, len);
  for (let i = 0; i < 4; i++) xr = retinaX(onRetina(xr), len);
  const R2 = { x: xr, y: onRetina(xr) };
  const behind = image.x > xr + 0.15;
  return { points: [plan.from, C, Lp, R2], beyond: behind ? image : null, hit: R2.y };
}

export function drawRay(v: PanelView, p: EyePos, ray: RayPath, color: string, width = 2, phase: number | null = null): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.beginPath();
  ray.points.forEach((q, i) => {
    const s = at(p, q.x, q.y);
    if (i) g.lineTo(s.x, s.y);
    else g.moveTo(s.x, s.y);
  });
  g.stroke();
  if (ray.beyond) {
    const a = at(p, ray.points[3]!.x, ray.points[3]!.y);
    const b = at(p, ray.beyond.x, ray.beyond.y);
    g.setLineDash([4, 4]);
    g.globalAlpha = 0.7;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  if (phase !== null) {
    // Lichtpunkte laufen vom Gegenstand ins Auge
    const pts = ray.points.map((q) => at(p, q.x, q.y));
    const lens = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i]!.x, q.y - pts[i]!.y));
    const total = lens.reduce((a, b) => a + b, 0);
    const gap = 90;
    for (let d = (phase * 45) % gap; d < total; d += gap) {
      let rest = d;
      let i = 0;
      while (i < lens.length - 1 && rest > lens[i]!) rest -= lens[i++]!;
      const t = rest / (lens[i] || 1);
      g.fillStyle = color;
      g.beginPath();
      g.arc(pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * t, pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * t, width + 1.2, 0, 2 * Math.PI);
      g.fill();
    }
  }
  g.restore();
}

/** Bildpunkt des Gegenstands: auf der Geraden durch den Knotenpunkt, in der Entfernung `x` */
export function imagePoint(obj: { x: number; y: number }, x: number): { x: number; y: number } {
  return { x, y: (-obj.y * (x - NODE_X)) / (NODE_X - obj.x) };
}
