/**
 * Skelettformeln (Zickzack-Schreibweise) der Halogenalkane und Alkene:
 * C-Atome an den Ecken, H-Atome am Kohlenstoff weggelassen, Heteroatome
 * beschriftet. Koordinaten in Bindungslängen, y nach unten.
 */
import { withAlpha } from '../../../sim-core';
import { label, type View } from './common';

export interface SkAtom {
  x: number;
  y: number;
  /** Beschriftung (z. B. „Br“), sonst Ecke ohne Text */
  text?: string;
  /** Nummer in der Hauptkette (C1 …) */
  n?: number;
}

export interface Skeleton {
  atoms: SkAtom[];
  /** [a, b, Bindungsordnung] */
  bonds: [number, number, 1 | 2][];
}

const S = Math.sqrt(3) / 2;

export const SKELETONS: Record<string, Skeleton> = {
  bb: {
    atoms: [
      { x: 0, y: 0, n: 1 },
      { x: S, y: 0.5, n: 2 },
      { x: 2 * S, y: 0, n: 3 },
      { x: 3 * S, y: 0.5, n: 4 },
      { x: S, y: 1.5, text: 'Br' },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 1],
      [2, 3, 1],
      [1, 4, 1],
    ],
  },
  bmb: {
    atoms: [
      { x: 0, y: 0, n: 1 },
      { x: S, y: 0.5, n: 2 },
      { x: 2 * S, y: 0, n: 3 },
      { x: 3 * S, y: 0.5, n: 4 },
      { x: S - 0.5, y: 0.5 + S, text: 'Br' },
      { x: S + 0.5, y: 0.5 + S },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 1],
      [2, 3, 1],
      [1, 4, 1],
      [1, 5, 1],
    ],
  },
  b1: {
    atoms: [
      { x: 0, y: 0, n: 1 },
      { x: S, y: 0.5, n: 2 },
      { x: 2 * S, y: 0, n: 3 },
      { x: 3 * S, y: 0.5, n: 4 },
    ],
    bonds: [
      [0, 1, 2],
      [1, 2, 1],
      [2, 3, 1],
    ],
  },
  b2e: {
    atoms: [
      { x: -0.5, y: -S, n: 1 },
      { x: 0, y: 0, n: 2 },
      { x: 1, y: 0, n: 3 },
      { x: 1.5, y: S, n: 4 },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 2],
      [2, 3, 1],
    ],
  },
  b2z: {
    atoms: [
      { x: -0.5, y: -S, n: 1 },
      { x: 0, y: 0, n: 2 },
      { x: 1, y: 0, n: 3 },
      { x: 1.5, y: -S, n: 4 },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 2],
      [2, 3, 1],
    ],
  },
  m1: {
    atoms: [
      { x: 0, y: -1, n: 1 },
      { x: 0, y: 0, n: 2 },
      { x: S, y: 0.5, n: 3 },
      { x: 2 * S, y: 0, n: 4 },
      { x: -S, y: 0.5 },
    ],
    bonds: [
      [0, 1, 2],
      [1, 2, 1],
      [2, 3, 1],
      [1, 4, 1],
    ],
  },
  m2: {
    atoms: [
      { x: -0.5, y: -S, n: 1 },
      { x: 0, y: 0, n: 2 },
      { x: 1, y: 0, n: 3 },
      { x: 1.5, y: -S, n: 4 },
      { x: -0.5, y: S },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 2],
      [2, 3, 1],
      [1, 4, 1],
    ],
  },
  // Propene und Propanole für die Konkurrenz
  propene: {
    atoms: [
      { x: 0, y: 0.5 },
      { x: S, y: 0 },
      { x: 2 * S, y: 0.5 },
    ],
    bonds: [
      [0, 1, 2],
      [1, 2, 1],
    ],
  },
  p1ol: {
    atoms: [
      { x: 0, y: 0.5 },
      { x: S, y: 0 },
      { x: 2 * S, y: 0.5 },
      { x: 3 * S, y: 0, text: 'OH' },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 1],
      [2, 3, 1],
    ],
  },
  p2ol: {
    atoms: [
      { x: 0, y: 0.5 },
      { x: S, y: 0 },
      { x: 2 * S, y: 0.5 },
      { x: S, y: -1, text: 'OH' },
    ],
    bonds: [
      [0, 1, 1],
      [1, 2, 1],
      [1, 3, 1],
    ],
  },
  tbuol: {
    atoms: [
      { x: 0, y: 0 },
      { x: 0, y: -1, text: 'OH' },
      { x: -S, y: 0.5 },
      { x: S, y: 0.5 },
      { x: 0, y: 1 },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
    ],
  },
  isobutene: {
    atoms: [
      { x: 0, y: -1 },
      { x: 0, y: 0 },
      { x: -S, y: 0.5 },
      { x: S, y: 0.5 },
    ],
    bonds: [
      [0, 1, 2],
      [1, 2, 1],
      [1, 3, 1],
    ],
  },
  ethene: {
    atoms: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
    bonds: [[0, 1, 2]],
  },
};

/** Größe (Breite, Höhe) einer Skelettformel in Bindungslängen. */
export function skeletonSize(m: Skeleton): { w: number; h: number } {
  const xs = m.atoms.map((a) => a.x);
  const ys = m.atoms.map((a) => a.y);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

export interface SkeletonStyle {
  color?: string;
  /** Kreise um Atome (Index → Farbe), z. B. β-C-Atome */
  rings?: Record<number, string>;
  /** Doppelbindung hervorheben */
  doubleColor?: string;
  /** Nummern der Kettenatome zeigen */
  numbers?: boolean;
  width?: number;
}

/** Zeichnet die Formel zentriert in (cx, cy) mit `unit` px je Bindung; gibt die Bildschirmlagen zurück. */
export function drawSkeleton(v: View, m: Skeleton, cx: number, cy: number, unit: number, o: SkeletonStyle = {}): { x: number; y: number }[] {
  const g = v.g;
  const xs = m.atoms.map((a) => a.x);
  const ys = m.atoms.map((a) => a.y);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const P = m.atoms.map((a) => ({ x: cx + (a.x - mx) * unit, y: cy + (a.y - my) * unit }));
  const color = o.color ?? v.th.text;
  const lw = o.width ?? Math.max(1.6, unit * 0.06);
  // Ringe zuerst (unter den Strichen)
  for (const [i, c] of Object.entries(o.rings ?? {})) {
    const p = P[Number(i)];
    if (!p) continue;
    g.save();
    g.fillStyle = withAlpha(c, v.th.dark ? 0.3 : 0.2);
    g.strokeStyle = c;
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(p.x, p.y, Math.max(8, unit * 0.28), 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  const hasText = (i: number) => Boolean(m.atoms[i]!.text);
  for (const [a, b, order] of m.bonds) {
    let A = P[a]!;
    let B = P[b]!;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const gap = Math.max(7, unit * 0.22);
    if (hasText(a)) A = { x: A.x + ux * gap, y: A.y + uy * gap };
    if (hasText(b)) B = { x: B.x - ux * gap, y: B.y - uy * gap };
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = order === 2 && o.doubleColor ? o.doubleColor : color;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.lineTo(B.x, B.y);
    g.stroke();
    if (order === 2) {
      // zweite Linie innen, etwas kürzer
      const nx = -uy;
      const ny = ux;
      const off = Math.max(4, unit * 0.16);
      // nach innen: zur Seite der übrigen Atome
      const cxm = P.reduce((s, p) => s + p.x, 0) / P.length;
      const cym = P.reduce((s, p) => s + p.y, 0) / P.length;
      const mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      const side = (cxm - mid.x) * nx + (cym - mid.y) * ny >= 0 ? 1 : -1;
      const sh = 0.14;
      g.beginPath();
      g.moveTo(A.x + nx * off * side + dx * sh * (1 / 1), A.y + ny * off * side + dy * sh);
      g.lineTo(B.x + nx * off * side - dx * sh, B.y + ny * off * side - dy * sh);
      g.stroke();
    }
    g.restore();
  }
  m.atoms.forEach((a, i) => {
    const p = P[i]!;
    if (a.text) label(v, a.text, p.x, p.y, { size: Math.max(12, unit * 0.36), align: 'center', weight: 650, color: v.th.series[1] });
    if (o.numbers && a.n) {
      // Nummer auf die freie Seite des Atoms (weg von den Bindungen), außerhalb des Markierungskreises
      let dx = 0;
      let dy = 0;
      for (const [x, y] of m.bonds) {
        const other = x === i ? P[y] : y === i ? P[x] : undefined;
        if (!other) continue;
        const len = Math.hypot(other.x - p.x, other.y - p.y) || 1;
        dx -= (other.x - p.x) / len;
        dy -= (other.y - p.y) / len;
      }
      const len = Math.hypot(dx, dy);
      const [ux, uy] = len > 0.1 ? [dx / len, dy / len] : [0, -1];
      const dist = (o.rings?.[i] ? Math.max(8, unit * 0.28) : 2) + 9;
      label(v, String(a.n), p.x + ux * dist, p.y + uy * dist, { size: 11, align: 'center', color: v.th.muted });
    }
  });
  return P;
}
