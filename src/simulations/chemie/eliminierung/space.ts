/**
 * Räumliches Kugel-Stab-Modell: Aufbau aus Atomen und Gruppen
 * (H, CH₃, C₂H₅, Halogen, OH, OH₂⁺), Einfach-, Doppel- und Teilbindungen, Projektion mit Drehung um die
 * senkrechte Achse und leichter Neigung, Zeichnen nach Tiefe sortiert
 * (Kern `drawAtom`). Gibt die Bildschirmlagen benannter Atome zurück, damit
 * Pfeile, Partialladungen und Klammern daran ansetzen können.
 */
import { withAlpha } from '../../../sim-core';
import { drawAtom, mixColor, atomColor } from '../../../sim-core/chem';
import type { View } from './common';
import type { Group, Vec3 } from './model';

export interface Atom3 {
  el: string;
  p: Vec3;
  charge?: number;
  /** Name für Pfeile und Beschriftungen */
  id?: string;
  alpha?: number;
}

export type BondKind = 'single' | 'partial' | 'double' | 'forming';

export interface Bond3 {
  a: number;
  b: number;
  /**
   * `partial`: gestrichelt (Übergangszustand); `double`: Doppelbindung;
   * `forming`: Einfachbindung mit gestrichelter zweiter Bindung (entstehende
   * Doppelbindung im Übergangszustand)
   */
  kind: BondKind;
  alpha?: number;
}

export interface Model3 {
  atoms: Atom3[];
  bonds: Bond3[];
}

export interface Camera {
  cx: number;
  cy: number;
  /** Pixel je Bindungslänge C–C */
  unit: number;
  /** Drehung um die senkrechte Achse in Grad */
  yaw: number;
  /** Neigung in Grad (positiv: von oben) */
  pitch: number;
  /** Darstellung: Kugel-Stab (Standard), Kalotten oder räumliche Strukturformel (Keilstrich) */
  style?: ModelStyle;
}

export type ModelStyle = 'ballstick' | 'spacefill' | 'struct';

export interface Projected {
  x: number;
  y: number;
  /** Tiefe (positiv: zum Betrachter) */
  d: number;
  /** Radius in px */
  r: number;
}

/** Atomradien im Modell (in Bindungslängen C–C). */
const RADIUS: Record<string, number> = { C: 0.3, H: 0.19, O: 0.29, N: 0.29, Br: 0.4, Cl: 0.36, I: 0.46 };
/** Bindungslängen zum Zentrum bzw. zum Nachbarn (in C–C). */
export const BOND_LEN: Record<string, number> = { H: 0.72, C: 1, O: 0.95, Br: 1.3, Cl: 1.18, I: 1.45, N: 0.97 };

export const v3 = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
export const add3 = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const scale3 = (a: Vec3, f: number): Vec3 => ({ x: a.x * f, y: a.y * f, z: a.z * f });
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
const len3 = (a: Vec3) => Math.hypot(a.x, a.y, a.z);
export const norm3 = (a: Vec3): Vec3 => scale3(a, 1 / (len3(a) || 1));
const cross3 = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

/** Zwei Einheitsvektoren senkrecht zu `d` (für die Lage von H-Atomen um eine Achse). */
function basis(d: Vec3): [Vec3, Vec3] {
  const ref = Math.abs(d.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0);
  const e1 = norm3(cross3(d, ref));
  const e2 = norm3(cross3(d, e1));
  return [e1, e2];
}

/** Richtungen der drei übrigen Bindungen eines Tetraeders, dessen vierte Bindung entgegen `d` zeigt. */
export function tetraDirs(d: Vec3, phaseDeg = 0, n = 3): Vec3[] {
  const [e1, e2] = basis(norm3(d));
  const c = 1 / 3; // cos(180° − 109,47°)
  const s = Math.sqrt(1 - c * c);
  const out: Vec3[] = [];
  for (let k = 0; k < n; k++) {
    const phi = ((phaseDeg + k * 120) * Math.PI) / 180;
    out.push(norm3(add3(scale3(norm3(d), c), add3(scale3(e1, s * Math.cos(phi)), scale3(e2, s * Math.sin(phi))))));
  }
  return out;
}

/** Hilfsbau: Atome und Bindungen sammeln. */
export class Builder {
  atoms: Atom3[] = [];
  bonds: Bond3[] = [];
  atom(el: string, p: Vec3, o: { charge?: number; id?: string; alpha?: number } = {}): number {
    this.atoms.push({ el, p, ...o });
    return this.atoms.length - 1;
  }
  bond(a: number, b: number, kind: BondKind = 'single', alpha?: number): void {
    this.bonds.push({ a, b, kind, alpha });
  }
  /** H-Atome an Atom `i` in den Richtungen `dirs`. */
  hydrogens(i: number, dirs: Vec3[], alpha?: number): number[] {
    const p = this.atoms[i]!.p;
    return dirs.map((d) => {
      const h = this.atom('H', add3(p, scale3(d, BOND_LEN.H!)), { alpha });
      this.bond(i, h, 'single', alpha);
      return h;
    });
  }
  /**
   * Gruppe am Zentrum `c` in Richtung `d`: H, CH₃, C₂H₅ (Kohlenstoff mit
   * Wasserstoffen in Tetraederlage).
   */
  group(c: number, group: Group | 'Me' | 'Et' | 'H', d: Vec3, o: { id?: string; alpha?: number; phase?: number } = {}): number {
    const p = this.atoms[c]!.p;
    if (group === 'H') {
      const h = this.atom('H', add3(p, scale3(d, BOND_LEN.H!)), { id: o.id, alpha: o.alpha });
      this.bond(c, h, 'single', o.alpha);
      return h;
    }
    const ci = this.atom('C', add3(p, scale3(d, BOND_LEN.C!)), { id: o.id, alpha: o.alpha });
    this.bond(c, ci, 'single', o.alpha);
    const dirs = tetraDirs(d, o.phase ?? 30);
    if (group === 'Et') {
      const c2 = this.atom('C', add3(this.atoms[ci]!.p, scale3(dirs[0]!, BOND_LEN.C!)), { alpha: o.alpha });
      this.bond(ci, c2, 'single', o.alpha);
      this.hydrogens(ci, dirs.slice(1), o.alpha);
      this.hydrogens(c2, tetraDirs(dirs[0]!, 90), o.alpha);
    } else this.hydrogens(ci, dirs, o.alpha);
    return ci;
  }
  model(): Model3 {
    return { atoms: this.atoms, bonds: this.bonds };
  }
}

/** Projektion eines Punkts (Drehung um y, dann Neigung um x, leichte Perspektive). */
export function project(cam: Camera, p: Vec3): { x: number; y: number; d: number; s: number } {
  const a = (cam.yaw * Math.PI) / 180;
  const b = (cam.pitch * Math.PI) / 180;
  const x1 = p.x * Math.cos(a) + p.z * Math.sin(a);
  const z1 = -p.x * Math.sin(a) + p.z * Math.cos(a);
  const y2 = p.y * Math.cos(b) - z1 * Math.sin(b);
  const z2 = p.y * Math.sin(b) + z1 * Math.cos(b);
  const s = 1 / (1 - z2 * 0.07);
  return { x: cam.cx + x1 * cam.unit * s, y: cam.cy - y2 * cam.unit * s, d: z2, s };
}

/** Umriss des sichtbaren Modells in Bindungslängen (Bildschirmrichtung, y nach unten). */
export function modelBounds(m: Model3, yaw: number, pitch: number, style: ModelStyle = 'ballstick'): { minX: number; maxX: number; minY: number; maxY: number } {
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (const a of m.atoms) {
    if ((a.alpha ?? 1) < 0.5) continue;
    const q = project({ cx: 0, cy: 0, unit: 1, yaw, pitch }, a.p);
    const base = RADIUS[a.el] ?? 0.3;
    const r = (style === 'spacefill' ? base * 1.85 : style === 'struct' ? (a.el === 'H' ? 0.16 : 0.2) : base) * q.s;
    b.minX = Math.min(b.minX, q.x - r);
    b.maxX = Math.max(b.maxX, q.x + r);
    b.minY = Math.min(b.minY, q.y - r);
    b.maxY = Math.max(b.maxY, q.y + r);
  }
  return b;
}

/**
 * Zeichnet das Modell nach Tiefe sortiert; gibt die Bildschirmlagen aller
 * Atome zurück (Index wie in `model.atoms`) und die benannten Atome.
 */
export function drawModel(v: View, m: Model3, cam: Camera): { pos: Projected[]; byId: Record<string, Projected> } {
  const g = v.g;
  const style = cam.style ?? 'ballstick';
  const pos: Projected[] = m.atoms.map((a) => {
    const q = project(cam, a.p);
    const base = RADIUS[a.el] ?? 0.3;
    // Kalotten: Kugeln überlappen (etwa Van-der-Waals-Radien); Strukturformel: Platz für das Elementsymbol
    const r = style === 'spacefill' ? base * 1.85 : style === 'struct' ? (a.el === 'H' ? 0.16 : 0.2) : base;
    return { x: q.x, y: q.y, d: q.d, r: r * cam.unit * q.s };
  });
  const degree = m.atoms.map(() => 0);
  for (const b of m.bonds) {
    degree[b.a]! += 1;
    degree[b.b]! += 1;
  }
  type Item = { d: number; draw: () => void };
  const items: Item[] = [];
  for (const b of m.bonds) {
    const A = pos[b.a]!;
    const B = pos[b.b]!;
    const alpha = Math.min(m.atoms[b.a]!.alpha ?? 1, m.atoms[b.b]!.alpha ?? 1, b.alpha ?? 1);
    if (alpha <= 0.01) continue;
    if (style === 'spacefill' && b.kind !== 'partial') continue;
    if (style === 'struct') {
      items.push({ d: -1e3, draw: () => drawStructBond(v, cam, A, B, b.kind, alpha, degree[b.a]! >= degree[b.b]!) });
      continue;
    }
    items.push({
      // Kalotten: Teilbindungen (Übergangszustand) liegen sichtbar über den Kugeln
      d: style === 'spacefill' ? 1e3 : (A.d + B.d) / 2 - 0.05,
      draw: () => {
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const L = Math.hypot(dx, dy) || 1;
        // nur das sichtbare Stück zwischen den Kugeln
        const x1 = A.x + (dx / L) * A.r * 0.7;
        const y1 = A.y + (dy / L) * A.r * 0.7;
        const x2 = B.x - (dx / L) * B.r * 0.7;
        const y2 = B.y - (dy / L) * B.r * 0.7;
        g.save();
        g.globalAlpha *= alpha;
        g.lineCap = 'round';
        const w = Math.max(3, cam.unit * 0.11);
        // Versatz senkrecht zur Bindung (für Doppelbindungen)
        const ox = (-(y2 - y1) / (Math.hypot(x2 - x1, y2 - y1) || 1)) * w * 0.62;
        const oy = ((x2 - x1) / (Math.hypot(x2 - x1, y2 - y1) || 1)) * w * 0.62;
        if (b.kind === 'double' || b.kind === 'forming') {
          const ca = atomColor(v.colors, m.atoms[b.a]!.el);
          g.strokeStyle = mixColor(ca, v.th.dark ? '#000000' : '#888888', 0.25);
          g.lineWidth = w * 0.62;
          g.beginPath();
          g.moveTo(x1 - ox, y1 - oy);
          g.lineTo(x2 - ox, y2 - oy);
          g.stroke();
          if (b.kind === 'forming') {
            g.setLineDash([w * 0.8, w * 0.8]);
            g.strokeStyle = v.th.muted;
          }
          g.beginPath();
          g.moveTo(x1 + ox, y1 + oy);
          g.lineTo(x2 + ox, y2 + oy);
          g.stroke();
          g.restore();
          return;
        }
        if (b.kind === 'partial') {
          g.setLineDash([w * 0.9, w * 0.9]);
          g.strokeStyle = v.th.muted;
          g.lineWidth = w * 0.7;
        } else {
          const ca = atomColor(v.colors, m.atoms[b.a]!.el);
          const cb = atomColor(v.colors, m.atoms[b.b]!.el);
          const grad = g.createLinearGradient(x1, y1, x2, y2);
          grad.addColorStop(0, mixColor(ca, v.th.dark ? '#000000' : '#888888', 0.35));
          grad.addColorStop(0.5, mixColor(ca, cb, 0.5));
          grad.addColorStop(1, mixColor(cb, v.th.dark ? '#000000' : '#888888', 0.35));
          g.strokeStyle = grad;
          g.lineWidth = w;
        }
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.restore();
      },
    });
  }
  m.atoms.forEach((a, i) => {
    const P = pos[i]!;
    const alpha = a.alpha ?? 1;
    if (alpha <= 0.01) return;
    items.push({
      d: P.d,
      draw: () => {
        if (style === 'struct') drawStructAtom(v, a.el, P, a.charge, alpha);
        else drawAtom(g, { symbol: a.el, x: P.x, y: P.y, radius: P.r, scale: 1, colors: v.colors, theme: v.th, charge: a.charge, alpha, shadow: style === 'spacefill', label: P.r >= 8 });
      },
    });
  });
  items.sort((p, q) => p.d - q.d).forEach((it) => it.draw());
  const byId: Record<string, Projected> = {};
  m.atoms.forEach((a, i) => {
    if (a.id) byId[a.id] = pos[i]!;
  });
  return { pos, byId };
}

/** Halbdurchsichtige Ebene (z. B. die Ebene des Carbokations), senkrecht zur x-Achse bei x = 0. */
export function drawPlane(v: View, cam: Camera, size: number, color: string, alpha = 0.12, x = 0): void {
  const g = v.g;
  const corners = [v3(x, -size, -size), v3(x, size, -size), v3(x, size, size), v3(x, -size, size)].map((p) => project(cam, p));
  g.save();
  g.fillStyle = withAlpha(color, alpha);
  g.strokeStyle = withAlpha(color, alpha * 3);
  g.lineWidth = 1;
  g.beginPath();
  corners.forEach((c, i) => (i === 0 ? g.moveTo(c.x, c.y) : g.lineTo(c.x, c.y)));
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Halbdurchsichtige waagerechte Ebene (senkrecht zur y-Achse) um den Punkt `c` (Ebene eines sp²-C-Atoms). */
export function drawPlaneY(v: View, cam: Camera, c: Vec3, size: number, color: string, alpha = 0.12): void {
  const g = v.g;
  const corners = [v3(c.x - size, c.y, c.z - size), v3(c.x + size, c.y, c.z - size), v3(c.x + size, c.y, c.z + size), v3(c.x - size, c.y, c.z + size)].map((p) => project(cam, p));
  g.save();
  g.fillStyle = withAlpha(color, alpha);
  g.strokeStyle = withAlpha(color, alpha * 3);
  g.lineWidth = 1;
  g.beginPath();
  corners.forEach((q, i) => (i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y)));
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/**
 * Bindung der räumlichen Strukturformel: Strich, Doppelstrich, gestrichelte
 * Teilbindung; deutlich nach vorn oder hinten zeigende Bindungen als Keil
 * (nach vorn) bzw. gestrichelter Keil (nach hinten), schmal am Zentralatom.
 */
function drawStructBond(v: View, cam: Camera, A: Projected, B: Projected, kind: string, alpha: number, aIsCenter: boolean): void {
  const g = v.g;
  const [C, O] = aIsCenter ? [A, B] : [B, A];
  const dx = O.x - C.x;
  const dy = O.y - C.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const x1 = C.x + ux * C.r;
  const y1 = C.y + uy * C.r;
  const x2 = O.x - ux * O.r;
  const y2 = O.y - uy * O.r;
  if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
  const lw = Math.max(1.6, cam.unit * 0.045);
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = lw;
  g.lineCap = 'round';
  const line = (ox: number, oy: number, dash: boolean) => {
    g.setLineDash(dash ? [lw * 2.2, lw * 2] : []);
    g.beginPath();
    g.moveTo(x1 + ox, y1 + oy);
    g.lineTo(x2 + ox, y2 + oy);
    g.stroke();
  };
  const nx = -uy;
  const ny = ux;
  const dz = O.d - C.d;
  const w = Math.max(4, cam.unit * 0.14);
  if (kind === 'partial') {
    g.strokeStyle = v.th.muted;
    line(0, 0, true);
  } else if (kind === 'double' || kind === 'forming') {
    const o = Math.max(2.5, cam.unit * 0.05);
    line(nx * o, ny * o, false);
    if (kind === 'forming') g.strokeStyle = v.th.muted;
    line(-nx * o, -ny * o, kind === 'forming');
  } else if (dz > 0.4) {
    // Keil nach vorn
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2 + (nx * w) / 2, y2 + (ny * w) / 2);
    g.lineTo(x2 - (nx * w) / 2, y2 - (ny * w) / 2);
    g.closePath();
    g.fill();
  } else if (dz < -0.4) {
    // gestrichelter Keil nach hinten
    const n = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 5));
    g.lineWidth = Math.max(1.2, lw * 0.8);
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const cx = x1 + (x2 - x1) * t;
      const cy = y1 + (y2 - y1) * t;
      const h = (w / 2) * t;
      g.beginPath();
      g.moveTo(cx + nx * h, cy + ny * h);
      g.lineTo(cx - nx * h, cy - ny * h);
      g.stroke();
    }
  } else line(0, 0, false);
  g.restore();
}

/** Elementsymbol der Strukturformel mit Ladung oben rechts. */
function drawStructAtom(v: View, el: string, P: Projected, charge: number | undefined, alpha: number): void {
  const g = v.g;
  const size = Math.max(11, P.r * 1.6);
  const color = el === 'C' || el === 'H' ? v.th.text : mixColor(atomColor(v.colors, el), v.th.text, 0.25);
  g.save();
  g.globalAlpha *= alpha;
  g.font = `600 ${size}px ${v.th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(el, P.x, P.y + 0.5);
  if (charge) {
    g.font = `700 ${size * 0.7}px ${v.th.font}`;
    g.fillText(charge > 0 ? '+' : '−', P.x + size * 0.62, P.y - size * 0.55);
  }
  g.restore();
}
