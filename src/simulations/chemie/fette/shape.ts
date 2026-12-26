/**
 * Räumliche Form von Fettsäureketten und Fettmolekülen.
 * Koordinaten in Längen einer C–C-Bindung, y nach oben, z zum Betrachter.
 *
 * Vereinfachung: Alle Ketten liegen gestreckt in einer Ebene. Der Knick an jeder cis-Doppelbindung
 * ist mit höchstens 40° etwas kleiner als in der starren Zickzack-Form, weil sich echte Ketten an den
 * Einfachbindungen daneben etwas zurückdrehen.
 */
import { relativeBondLength, type Molecule3D, type Vec3D } from '../../../sim-core/chem';

export interface ChainShape {
  /** Anzahl der C-Atome mit Carbonyl-C */
  c: number;
  /** Doppelbindungen: k = Bindung zwischen C k und C k+1 */
  db: readonly number[];
}

const ZIG = Math.PI / 6;
/** Knick je Doppelbindung; bei mehreren kleiner, weil sich die Kette dort räumlich verdreht statt sich einzurollen */
const kink = (n: number): number => (Math.min(40, 72 / Math.max(1, n)) * Math.PI) / 180;

/** Lage der C-Atome; `up` = 1: Bogen nach oben, −1: nach unten. Eine cis-Doppelbindung dreht die Kette zweimal in dieselbe Richtung. */
export function chainPath(s: ChainShape, up: 1 | -1): { x: number; y: number }[] {
  const pts = [{ x: 0, y: 0 }];
  const bend = kink(s.db.length);
  let axis = (up * bend * s.db.length) / 2;
  let zig = -up;
  for (let k = 1; k < s.c; k++) {
    const a = axis + zig * ZIG;
    const len = s.db.includes(k) ? 0.87 : 1;
    const p = pts[k - 1]!;
    pts.push({ x: p.x + len * Math.cos(a), y: p.y + len * Math.sin(a) });
    if (s.db.includes(k)) axis += zig * bend;
    else zig = -zig;
  }
  return pts;
}

/** Bogenrichtung je Kette, damit sich die drei Ketten möglichst nicht überdecken */
export function chainDirections(kinked: readonly boolean[]): (1 | -1)[] {
  return [1, !kinked[0] && kinked[2] ? -1 : 1, -1];
}

class Builder {
  readonly atoms: Molecule3D['atoms'] = [];
  readonly bonds: Molecule3D['bonds'] = [];
  atom(el: string, pos: Vec3D, charge = 0): number {
    return this.atoms.push({ el, pos, charge }) - 1;
  }
  bond(a: number, b: number, order: 1 | 2 = 1): void {
    this.bonds.push({ a, b, order });
  }
  /** H-Atome an ein C mit den Nachbarn `near` (in der Ebene): 2 bei sp³, 1 bei sp², 3 am Kettenende */
  hydrogens(i: number, near: readonly Vec3D[], n: 1 | 2 | 3): void {
    const c = this.atoms[i]!.pos;
    let x = 0;
    let y = 0;
    for (const q of near) {
      const l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1;
      x -= (q[0] - c[0]) / l;
      y -= (q[1] - c[1]) / l;
    }
    const l = Math.hypot(x, y) || 1;
    x /= l;
    y /= l;
    const d = relativeBondLength('C', 'H', 1);
    const put = (dx: number, dy: number, dz: number): void => this.bond(i, this.atom('H', [c[0] + dx * d, c[1] + dy * d, c[2] + dz * d]));
    if (n === 1) put(x, y, 0);
    else if (n === 2) for (const s of [1, -1]) put(x * 0.58, y * 0.58, s * 0.815);
    else for (let k = 0; k < 3; k++) {
      const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
      // Drehachse = Richtung vom Nachbarn weg, Tetraederwinkel
      const u = Math.sin(a) * 0.943;
      put(x * 0.333 - y * u, y * 0.333 + x * u, Math.cos(a) * 0.943);
    }
  }
  /** Acylrest ab `at`; gibt Carbonyl-C, O und letztes C zurück */
  acyl(s: ChainShape, up: 1 | -1, at: Vec3D): { c1: number; o: number; last: number } {
    const path = chainPath(s, up);
    const ids = path.map((p) => this.atom('C', [at[0] + p.x, at[1] + p.y, at[2]]));
    const pos = (i: number): Vec3D => this.atoms[ids[i]!]!.pos;
    for (let k = 1; k < s.c; k++) this.bond(ids[k - 1]!, ids[k]!, s.db.includes(k) ? 2 : 1);
    for (let k = 1; k < s.c; k++) {
      const end = k === s.c - 1;
      const sp2 = s.db.includes(k) || s.db.includes(k + 1);
      this.hydrogens(ids[k]!, end ? [pos(k - 1)] : [pos(k - 1), pos(k + 1)], end ? (sp2 ? 2 : 3) : sp2 ? 1 : 2);
    }
    const o = this.atom('O', [at[0] - 0.1, at[1] + up * 0.79, at[2]]);
    this.bond(ids[0]!, o, 2);
    return { c1: ids[0]!, o, last: ids[s.c - 1]! };
  }
}

/** Abstand benachbarter Ketten (rund 0,45 nm) */
export const CHAIN_GAP = 2.9;

export interface FatModel {
  model: Molecule3D;
  /** Letztes C-Atom je Kette (für die Beschriftung) */
  ends: number[];
  glycerol: number[];
  ester: number[];
  doubles: number[];
}

/** Verschiebt die Mitte des umgebenden Quaders in den Ursprung */
function center(atoms: Molecule3D['atoms']): Molecule3D['atoms'] {
  const mid = [0, 1, 2].map((k) => (Math.min(...atoms.map((a) => a.pos[k]!)) + Math.max(...atoms.map((a) => a.pos[k]!))) / 2);
  return atoms.map((a) => ({ ...a, pos: [a.pos[0] - mid[0]!, a.pos[1] - mid[1]!, a.pos[2] - mid[2]!] }));
}

/**
 * Fettmolekül: Glycerin links, drei Ketten nach rechts.
 * `split` 0–1: Verseifung – die Ketten rücken ab; ab 0,5 sind es Glycerin und drei Seifenanionen mit Na⁺.
 */
export function fatModel(chains: readonly ChainShape[], split = 0): FatModel {
  const b = new Builder();
  const dirs = chainDirections(chains.map((c) => c.db.length > 0));
  const cut = split > 0.5;
  const gly = [b.atom('C', [0, 0.95, 0]), b.atom('C', [-0.3, 0, 0]), b.atom('C', [0, -0.95, 0])];
  b.bond(gly[0]!, gly[1]!);
  b.bond(gly[1]!, gly[2]!);
  const P = (i: number): Vec3D => b.atoms[i]!.pos;
  const ends: number[] = [];
  const ester: number[] = [];
  // Lage des Brücken-O und des Carbonyl-C je Kette
  const oxygen: Vec3D[] = [[0.25, 1.85, 0], [0.6, 0.15, 0.25], [0.25, -1.85, 0]];
  const start: Vec3D[] = [[0.95, CHAIN_GAP - 0.45, 0], [1.35, -0.1 * dirs[1]!, 0.45], [0.95, 0.45 - CHAIN_GAP, 0]];
  chains.forEach((chain, i) => {
    const o = b.atom('O', oxygen[i]!);
    b.bond(gly[i]!, o);
    const shift = split * 4;
    const at = start[i]!;
    const a = b.acyl(chain, dirs[i]!, [at[0] + shift, at[1], at[2]]);
    ends.push(a.last);
    ester.push(o, a.c1, a.o);
    if (!cut) {
      if (split < 0.12) b.bond(o, a.c1);
    } else {
      const q = oxygen[i]!;
      const h = b.atom('H', [q[0] + 0.55, q[1] + 0.25 * (i === 2 ? -1 : 1), q[2]]);
      b.bond(o, h);
      const c = P(a.c1);
      const neg = b.atom('O', [c[0] - 0.7, c[1] - 0.42 * dirs[i]!, c[2]], -1);
      b.bond(a.c1, neg);
      const na = b.atom('Na', [c[0] - 1.55, c[1] + 0.35 * dirs[i]!, c[2]], 1);
      ester.push(neg, na);
    }
  });
  b.hydrogens(gly[0]!, [P(gly[1]!), oxygen[0]!], 2);
  b.hydrogens(gly[1]!, [P(gly[0]!), P(gly[2]!), oxygen[1]!], 1);
  b.hydrogens(gly[2]!, [P(gly[1]!), oxygen[2]!], 2);
  const doubles = b.bonds.filter((q) => q.order === 2 && b.atoms[q.a]!.el === 'C' && b.atoms[q.b]!.el === 'C').flatMap((q) => [q.a, q.b]);
  return { model: { atoms: center(b.atoms), bonds: b.bonds }, ends, glycerol: gly, ester, doubles };
}

/** Stapel gleicher Fettsäuren: gerade Ketten liegen dicht, geknickte lassen Lücken. */
export function packModel(chain: ChainShape, rows: number, columns: number): Molecule3D {
  const b = new Builder();
  const straight = chain.db.length === 0;
  const width = Math.max(...chainPath(chain, 1).map((p) => p.x));
  for (let c = 0; c < columns; c++)
    for (let r = 0; r < rows; r++) {
      const wobble = straight ? 0 : ((r * 7 + c * 3) % 5) * 0.35;
      const x = c * (width + (straight ? 3.4 : 4.4)) + wobble;
      const y = -r * (straight ? 2.55 : 3.5) + (straight ? 0 : ((r + c) % 2) * 0.35);
      const a = b.acyl(chain, 1, [x, y, 0]);
      const at = b.atoms[a.c1]!.pos;
      const o = b.atom('O', [at[0] - 0.8, at[1] - 0.46, 0]);
      b.bond(a.c1, o);
      b.bond(o, b.atom('H', [at[0] - 1.35, at[1] - 0.2, 0]));
    }
  return { atoms: center(b.atoms), bonds: b.bonds };
}
