/** Zickzack und Y aus der Alkoholoxidation, auch für andere Heteroatome.
 * Die 3D-Koordinaten des Reaktionszentrums bleiben davon unabhängig. */
import { arcControl, curvePoint, type P2 } from '../../motion';
import type { Keyframe, Pose } from './types';
import type { BondOrder } from '../draw/molecule';

type GridAtom = [string, number, number, number[]?];
export function zigzagAtoms(c: { atoms: GridAtom[]; bonds: [number, number, number?][]; fc: number }): GridAtom[] {
  const zx = Math.sqrt(3) / 2;
  if (c.atoms.some(([, , y]) => y > 0)) {
    // gerade Lage ist ein Kreuz um das C-Atom fc: Richtung jedes Nachbarn auf das „Y“ abbilden
    const [, cx, cy] = c.atoms[c.fc]!;
    const nb = new Map<number, [number, number]>();
    for (const [a, b] of c.bonds) {
      if (a !== c.fc && b !== c.fc) continue;
      const j = a === c.fc ? b : a;
      const dx = c.atoms[j]![1] - cx;
      const dy = c.atoms[j]![2] - cy;
      nb.set(j, dy < 0 ? [0, -1] : dy > 0 ? [0, 1] : dx < 0 ? [-zx, 0.5] : [zx, 0.5]);
    }
    return c.atoms.map((a, i) => {
      if (i === c.fc) return [a[0], 0, 0] as GridAtom;
      const d = nb.get(i);
      if (!d) return a;
      return [a[0], d[0], d[1]] as GridAtom;
    });
  }
  const up = (p: number) => (p - c.fc) % 2 === 0;
  const pos = (p: number): [number, number] => [p * zx, up(p) ? -0.5 : 0];
  return c.atoms.map((a, i) => {
    const [el, x, y] = a;
    if (el === 'C') return [el, ...pos(x)] as GridAtom;
    const b = c.bonds.find((bd) => bd[0] === i || bd[1] === i);
    if (!b) return a;
    const p = c.atoms[b[0] === i ? b[1] : b[0]]![1];
    const [px, py] = pos(p);
    // y = −1: senkrecht vom Knick weg; y = 0: rechts als nächster Zickzack-Schritt
    return (y < 0 ? [el, px, py + (up(p) ? -1 : 1)] : [el, px + zx, py + (up(p) ? 0.5 : -0.5)]) as GridAtom;
  });
}

/** Eine Projektion für Zeichenroutine und Skelettprüfung. */
export function projectPose(p: Pose, skeletal: boolean, angle: number): P2 {
  if (skeletal && p.skeletal) return p.skeletal;
  // Schrägbild, die Reaktionsachse bleibt waagerecht.
  if (p.diagram) return { x: p.diagram.x + (p.diagram.z ?? 0) * Math.sin(((angle - 20) * Math.PI) / 180), y: p.diagram.y };
  const a = (angle * Math.PI) / 180;
  const z = p.z ?? 0;
  return { x: p.x + z * Math.sin(a), y: p.y + z * 0.14 * Math.cos(a) };
}

export function skeletalFrame(atoms: Record<string, { el: string }>, frame: Keyframe) {
  const ids = Object.keys(atoms);
  return {
    atoms: ids.map((id) => ({ el: atoms[id]!.el, ...projectPose(frame.atoms[id]!, true, 0) })),
    bonds: frame.bonds
      .filter((b) => b.order > 0)
      .map((b) => ({ a: ids.indexOf(b.a), b: ids.indexOf(b.b), order: Math.ceil(b.order) as BondOrder })),
  };
}

/** Bei einem Hindernis wird der Bogen einmalig auf die freie Seite gelegt.
 * Bewegte Gruppen werden separat behandelt, ihre Mitglieder bleiben zusammen. */
export function clearArc(a: P2, b: P2, bend: number, obstacles: P2[]): P2 {
  let best = arcControl(a, b, bend),
    clearance = -1;
  for (const k of [bend, -bend, 0.42, -0.42, 0.85, -0.85]) {
    const c = arcControl(a, b, k);
    let min = Infinity;
    for (let i = 1; i < 32; i++) {
      const p = curvePoint(a, c, b, i / 32);
      for (const q of obstacles) min = Math.min(min, Math.hypot(p.x - q.x, p.y - q.y));
    }
    if (min > clearance) {
      best = c;
      clearance = min;
    }
    if (min >= 0.65) break;
  }
  return best;
}
