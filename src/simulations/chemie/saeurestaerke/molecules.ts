/**
 * Kugel-Stab-Modelle der Säure-Base-Paare für den Protonenübergang.
 *
 * Jedes Modell liegt so, dass das Atom, das das Proton abgibt, im Ursprung sitzt und
 * das abgegebene Proton nach rechts zeigt. Ohne dieses Proton ist es die korrespondierende
 * Base; `mirror` dreht das Modell um, damit die Base ihr freies Elektronenpaar nach links hält.
 * Winkel nach dem EPA-Modell (Tetraeder, Trigonal), Bindungslängen gerundet in Vielfachen von C–C.
 */
import type { Molecule3D } from '../../../sim-core/chem';

type V = readonly [number, number, number];
type Order = 1 | 2 | 3;

const add = (a: V, b: V, k: number): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: V): V => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Drei weitere Tetraederrichtungen zu einer gegebenen; `roll` dreht sie um diese Achse. */
function tetra(u: V, roll: number): [V, V, V] {
  const e1 = unit(cross(Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], u));
  const e2 = cross(u, e1);
  const at = (k: number): V => {
    const a = roll + (k * 2 * Math.PI) / 3;
    const c = Math.cos(a) * 0.943;
    const s = Math.sin(a) * 0.943;
    return [-u[0] / 3 + e1[0] * c + e2[0] * s, -u[1] / 3 + e1[1] * c + e2[1] * s, -u[2] / 3 + e1[2] * c + e2[2] * s];
  };
  return [at(0), at(1), at(2)];
}

/** Zwei weitere Richtungen im 120°-Winkel in der Bildebene. */
function trigonal(u: V): [V, V] {
  const turn = (a: number): V => [u[0] * Math.cos(a) - u[1] * Math.sin(a), u[0] * Math.sin(a) + u[1] * Math.cos(a), 0];
  return [turn((2 * Math.PI) / 3), turn((-2 * Math.PI) / 3)];
}

class Builder {
  readonly m: Molecule3D = { atoms: [], bonds: [] };
  atom(el: string, pos: V, to?: number, order: Order = 1): number {
    this.m.atoms.push({ el, pos, charge: 0 });
    const i = this.m.atoms.length - 1;
    if (to !== undefined) this.m.bonds.push({ a: to, b: i, order });
    return i;
  }
  pos(i: number): V {
    return this.m.atoms[i]!.pos;
  }
  /** Atom in Richtung `d` im Abstand `len` an `from` binden */
  bond(from: number, d: V, len: number, el: string, order: Order = 1): number {
    return this.atom(el, add(this.pos(from), d, len), from, order);
  }
  /** OH-Gruppe in Richtung `d`; das H knickt im Tetraederwinkel ab */
  oh(from: number, d: V, len: number, roll: number): void {
    const o = this.bond(from, d, len, 'O');
    this.bond(o, tetra([-d[0], -d[1], -d[2]], roll)[0], 0.64, 'H');
  }
}

/** Richtung vom O-Atom im Ursprung zum Zentralatom (Winkel zum Proton etwa 112°) */
const TO_CENTER: V = [Math.cos(1.95), Math.sin(1.95), 0];
const BACK: V = [-TO_CENTER[0], -TO_CENTER[1], 0];

/** Baut die korrespondierende Base zum Paar `id` (ohne das übertragene Proton). */
function baseOf(id: string): Builder {
  const b = new Builder();
  const single = (el: string) => b.atom(el, [0, 0, 0]);
  switch (id) {
    case 'hcl':
      single('Cl');
      return b;
    case 'hf':
      single('F');
      return b;
    case 'h2o': {
      const o = single('O');
      b.bond(o, [Math.cos(1.82), Math.sin(1.82), 0], 0.64, 'H');
      return b;
    }
    case 'h3o': {
      const o = single('O');
      // Blick von oben auf die flache Pyramide: beide H gut sichtbar, 104,5° wie im Wasser-Molekül
      for (const k of [1, -1]) b.bond(o, [-0.612, 0.79 * k, 0.03], 0.64, 'H');
      return b;
    }
    case 'nh4': {
      const n = single('N');
      for (const d of [[-0.42, 0.9, 0.03], [-0.42, -0.9, 0.03], [-0.62, 0, -0.78]] as V[]) b.bond(n, d, 0.67, 'H');
      return b;
    }
    case 'hcn': {
      const c = single('C');
      b.bond(c, [-1, 0, 0], 0.78, 'N', 3);
      return b;
    }
    case 'formic':
    case 'acetic':
    case 'h2co3':
    case 'hco3':
    case 'hno3': {
      const o = single('O');
      const c = b.bond(o, TO_CENTER, 0.9, id === 'hno3' ? 'N' : 'C');
      const [left, right] = trigonal(BACK);
      // Doppelbindung zum O auf der Seite des Protons
      const [dbl, rest] = left[0] > right[0] ? [left, right] : [right, left];
      b.bond(c, dbl, 0.82, 'O', 2);
      if (id === 'formic') b.bond(c, rest, 0.72, 'H');
      else if (id === 'h2co3') b.oh(c, rest, 0.9, 0);
      else if (id === 'acetic') {
        const me = b.bond(c, rest, 1, 'C');
        for (const d of tetra([-rest[0], -rest[1], -rest[2]], 0.3)) b.bond(me, d, 0.72, 'H');
      } else b.bond(c, rest, 0.86, 'O');
      return b;
    }
    case 'h2so4':
    case 'h3po4': {
      const o = single('O');
      const z = b.bond(o, TO_CENTER, 1.02, id === 'h2so4' ? 'S' : 'P');
      const [d1, d2, d3] = tetra(BACK, 0.4);
      b.bond(z, d1, 0.95, 'O', 2);
      if (id === 'h2so4') b.bond(z, d2, 0.95, 'O', 2);
      else b.oh(z, d2, 1.02, 1);
      b.oh(z, d3, 1.02, 2);
      return b;
    }
    default:
      single('O');
      return b;
  }
}

/** Bindungslänge des übertragenen Protons */
const PROTON_BOND: Record<string, number> = { hcl: 0.86, hcn: 0.7, nh4: 0.67, hf: 0.62 };

export interface AcidModel {
  /** Mit Proton (letztes Atom) */
  acid: Molecule3D;
  /** Ohne Proton */
  base: Molecule3D;
  /** Abstand des Protons vom Ursprung */
  protonAt: number;
}

const cache = new Map<string, AcidModel>();

/** Modell eines Säure-Base-Paars; `mirror`: Proton bzw. freies Elektronenpaar zeigt nach links. */
export function acidModel(id: string, mirror = false): AcidModel {
  const key = `${id}${mirror ? '<' : '>'}`;
  let m = cache.get(key);
  if (m) return m;
  const len = PROTON_BOND[id] ?? 0.64;
  const flip = (mol: Molecule3D): Molecule3D => (mirror ? { ...mol, atoms: mol.atoms.map((a) => ({ ...a, pos: [-a.pos[0], a.pos[1], a.pos[2]] })) } : mol);
  const base = baseOf(id);
  const acid = baseOf(id);
  acid.atom('H', [len, 0, 0], 0);
  m = { base: flip(base.m), acid: flip(acid.m), protonAt: mirror ? -len : len };
  cache.set(key, m);
  return m;
}
