/**
 * Prüfung der Skelettformel (Strichformel): Jedes C-Atom muss als Knick oder
 * Linienende erkennbar sein. Ein C, durch das die Linie scheinbar gerade
 * hindurchläuft, ist unsichtbar – fachlich falsch. Ausnahme: sp-Kohlenstoff
 * (Dreifachbindung, Allen) ist wirklich linear.
 */
import type { Molecule } from './molecule';

export interface SkeletalIssue {
  /** Index des C-Atoms in `mol.atoms` */
  atom: number;
  /** Indizes der beiden Nachbarn, die scheinbar eine durchgehende Linie bilden */
  neighbors: [number, number];
  reason: 'straight' | 'cross';
}

/** Ab diesem Winkel (Grad) zählt eine Linie als gerade durchlaufend. */
export const STRAIGHT_ANGLE = 160;

/** C-Atome, deren Lage in der Skelettformel nicht erkennbar ist (leer = in Ordnung). */
export function skeletalIssues(mol: Pick<Molecule, 'atoms' | 'bonds'>): SkeletalIssue[] {
  const out: SkeletalIssue[] = [];
  mol.atoms.forEach((a, i) => {
    if (a.el !== 'C') return;
    const nb: { j: number; order: number }[] = [];
    for (const b of mol.bonds) {
      const j = b.a === i ? b.b : b.b === i ? b.a : -1;
      if (j < 0) continue;
      // H an C wird in der Skelettformel weggelassen
      if (mol.atoms[j]!.el === 'H') continue;
      nb.push({ j, order: b.order });
    }
    if (nb.length < 2) return;
    // sp-Kohlenstoff: Dreifachbindung oder zwei Doppelbindungen (Allen) ist linear
    if (nb.some((n) => n.order === 3) || nb.filter((n) => n.order === 2).length >= 2) return;
    for (let x = 0; x < nb.length; x++)
      for (let y = x + 1; y < nb.length; y++) {
        const p = mol.atoms[nb[x]!.j]!;
        const q = mol.atoms[nb[y]!.j]!;
        const ux = p.x - a.x, uy = p.y - a.y, vx = q.x - a.x, vy = q.y - a.y;
        const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
        if (lu < 1e-9 || lv < 1e-9) continue;
        const ang = (Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv)))) * 180) / Math.PI;
        // Bei mehr als zwei Nachbarn bleibt das C an der Verzweigung sichtbar; nur eine
        // scheinbar durchgehende C–C-Linie über das C hinweg ist ein Fehler (Kreuz)
        if (nb.length > 2 && !(mol.atoms[nb[x]!.j]!.el === 'C' && mol.atoms[nb[y]!.j]!.el === 'C')) continue;
        if (ang > STRAIGHT_ANGLE) out.push({ atom: i, neighbors: [nb[x]!.j, nb[y]!.j], reason: nb.length === 2 ? 'straight' : 'cross' });
      }
  });
  return out;
}
