/**
 * Räumliche Lage aller Atome im Mechanismus als Schlüsselbilder: Jede
 * Reaktion hat vier Schlüsselbilder (Phase 0, 1, 2, 3). Dazwischen werden
 * die Lagen weich überblendet; Bindungen, Ladungen und Pfeile wechseln in
 * der Mitte eines Abschnitts.
 *
 * Achsen: x nach rechts, y nach oben, z zum Betrachter. Das α-C-Atom
 * (trägt die Abgangsgruppe) liegt rechts, das β-C-Atom links; die
 * Abgangsgruppe zeigt nach unten, das abzuspaltende β-H nach oben
 * (anti-periplanar).
 */
import type { Reaction, Vec3 } from './model';
import { add3, BOND_LEN, lerp3, norm3, scale3, v3, type BondKind, type Model3 } from './space';

export interface KeyAtom {
  el: string;
  p: Vec3;
  charge?: number;
  alpha?: number;
}

export interface KeyFrame {
  atoms: Record<string, KeyAtom>;
  bonds: [string, string, BondKind][];
}

/** Pfeil zwischen zwei benannten Stellen (Atom oder Bindungsmitte „a|b“). */
export interface ArrowSpec {
  from: string;
  to: string;
  bend?: number;
}

export interface MechFrame {
  model: Model3;
  arrows: ArrowSpec[];
  deltas: { id: string; sign: 1 | -1 }[];
  /** Übergangszustand: Klammern mit Ladung */
  brackets: string | null;
  /** ebenes Carbokation: Ebene zeigen */
  plane: boolean;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (t: number) => t * t * (3 - 2 * t);

/** Richtung aus Achse `d` und Winkel `phi` in der Ebene senkrecht dazu (Tetraeder: Neigung cos = 1/3). */
function tetra(d: Vec3, phiDeg: number, tilt = 1 / 3): Vec3 {
  const n = norm3(d);
  const ref = Math.abs(n.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0);
  const cx = (a: Vec3, b: Vec3): Vec3 => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const e1 = norm3(cx(n, ref));
  const e2 = norm3(cx(n, e1));
  const s = Math.sqrt(1 - tilt * tilt);
  const phi = (phiDeg * Math.PI) / 180;
  return norm3(add3(scale3(n, tilt), add3(scale3(e1, s * Math.cos(phi)), scale3(e2, s * Math.sin(phi)))));
}

/** Zwischen tetraedrischer (f = 0) und ebener Lage (f = 1). */
function blendDir(d: Vec3, phiDeg: number, f: number, planar: Vec3): Vec3 {
  return norm3(lerp3(tetra(d, phiDeg), norm3(planar), f));
}

/** Methylgruppe: C-Atom in Richtung `dir` vom Atom `at`, drei H in Tetraederlage. */
function methyl(atoms: Record<string, KeyAtom>, bonds: [string, string, BondKind][], prefix: string, at: string, dir: Vec3, o: { alpha?: number } = {}): void {
  const p = add3(atoms[at]!.p, scale3(dir, BOND_LEN.C!));
  atoms[prefix] = { el: 'C', p, alpha: o.alpha };
  bonds.push([at, prefix, 'single']);
  [0, 120, 240].forEach((phi, i) => {
    const id = `${prefix}h${i}`;
    atoms[id] = { el: 'H', p: add3(p, scale3(tetra(dir, phi + 60), BOND_LEN.H!)), alpha: o.alpha };
    bonds.push([prefix, id, 'single']);
  });
}

/**
 * E2: α-C rechts (0,5 | 0 | 0), β-C links (−0,5 | 0 | 0).
 * k: 0 Base weit weg, 1 Base am β-H, 2 Übergangszustand, 3 Produkte.
 */
function e2Key(r: Reaction, k: number): KeyFrame {
  const atoms: Record<string, KeyAtom> = {};
  const bonds: [string, string, BondKind][] = [];
  const planar = k === 3 ? 1 : k === 2 ? 0.5 : 0;
  const cc = 1 - 0.1 * planar;
  atoms.Ca = { el: 'C', p: v3(cc / 2, 0, 0) };
  atoms.Cb = { el: 'C', p: v3(-cc / 2, 0, 0) };
  bonds.push(['Ca', 'Cb', k === 3 ? 'double' : k === 2 ? 'forming' : 'single']);
  const right = v3(1, 0, 0);
  const left = v3(-1, 0, 0);
  // α-C: Br nach unten (φ = 90° bei Achse +x), die beiden anderen in die Ebene klappen
  const down = tetra(right, 90);
  const brDist = k <= 1 ? BOND_LEN.Br! : k === 2 ? 1.65 : 3.1;
  atoms.Br = { el: 'Br', p: add3(atoms.Ca.p, add3(scale3(down, brDist), k === 3 ? v3(0.5, -0.2, 0.4) : v3(0, 0, 0))), charge: k === 3 ? -1 : 0 };
  if (k <= 1) bonds.push(['Ca', 'Br', 'single']);
  else if (k === 2) bonds.push(['Ca', 'Br', 'partial']);
  const aDirs = [blendDir(right, 210, planar, v3(0.5, 0, -0.866)), blendDir(right, 330, planar, v3(0.5, 0, 0.866))];
  const aGroups: ('H' | 'Me')[] = r === 'e2b' ? ['H', 'H'] : ['Me', 'H'];
  aGroups.forEach((grp, i) => {
    if (grp === 'H') {
      atoms[`Ha${i}`] = { el: 'H', p: add3(atoms.Ca!.p, scale3(aDirs[i]!, BOND_LEN.H!)) };
      bonds.push(['Ca', `Ha${i}`, 'single']);
    } else methyl(atoms, bonds, `Ma${i}`, 'Ca', aDirs[i]!);
  });
  // β-C: β-H nach oben (φ = 270° bei Achse −x), die anderen beiden in die Ebene
  const up = tetra(left, 270);
  const bDirs = [blendDir(left, 30, planar, v3(-0.5, 0, 0.866)), blendDir(left, 150, planar, v3(-0.5, 0, -0.866))];
  bDirs.forEach((d, i) => {
    atoms[`Hb${i}`] = { el: 'H', p: add3(atoms.Cb!.p, scale3(d, BOND_LEN.H!)) };
    bonds.push(['Cb', `Hb${i}`, 'single']);
  });
  const hBase = add3(atoms.Cb.p, scale3(up, BOND_LEN.H!));
  // Base (OH⁻) kommt von oben links
  const oPos = [v3(-1.9, 2.6, 0.5), add3(hBase, v3(-0.08, 1.15, 0.05)), add3(hBase, v3(-0.05, 0.95, 0.02)), v3(-1.3, 2.55, 0.35)][k]!;
  const hPos = k <= 1 ? hBase : k === 2 ? lerp3(hBase, oPos, 0.42) : add3(oPos, scale3(norm3(v3(0.55, -0.7, -0.3)), BOND_LEN.H!));
  atoms.H = { el: 'H', p: hPos };
  atoms.O = { el: 'O', p: oPos, charge: k <= 1 ? -1 : 0 };
  atoms.Ho = { el: 'H', p: add3(oPos, scale3(norm3(v3(-0.7, 0.55, 0.35)), BOND_LEN.H!)) };
  bonds.push(['O', 'Ho', 'single']);
  if (k <= 1) bonds.push(['Cb', 'H', 'single']);
  else if (k === 2) {
    bonds.push(['Cb', 'H', 'partial']);
    bonds.push(['H', 'O', 'partial']);
  } else bonds.push(['O', 'H', 'single']);
  return { atoms, bonds };
}

/**
 * E1 (2-Methylpropan-2-ol): α-C rechts, β-C (eine Methylgruppe) links,
 * OH nach unten, zwei weitere Methylgruppen am α-C.
 * k: 0 Alkohol + H₃O⁺, 1 Oxonium-Ion, 2 Carbokation (Wasser weg, zweites
 * Wasser am β-H), 3 Alken + H₃O⁺.
 */
function e1Key(k: number): KeyFrame {
  const atoms: Record<string, KeyAtom> = {};
  const bonds: [string, string, BondKind][] = [];
  const planarA = k >= 2 ? 1 : 0;
  const planarB = k === 3 ? 1 : 0;
  atoms.Ca = { el: 'C', p: v3(0.5, 0, 0), charge: k === 2 ? 1 : 0 };
  atoms.Cb = { el: 'C', p: v3(-0.5 + 0.08 * planarB, 0, 0) };
  bonds.push(['Ca', 'Cb', k === 3 ? 'double' : 'single']);
  const right = v3(1, 0, 0);
  const left = v3(-1, 0, 0);
  const down = tetra(right, 90);
  // Sauerstoff der OH-Gruppe
  // nach der Abspaltung wandert das Wasser nach rechts weg
  const oP = k <= 1 ? add3(atoms.Ca.p, scale3(down, BOND_LEN.O!)) : add3(atoms.Ca.p, v3(2.0, -0.75, 0.4));
  atoms.O = { el: 'O', p: oP, charge: k === 1 ? 1 : 0 };
  if (k <= 1) bonds.push(['Ca', 'O', 'single']);
  atoms.Ho = { el: 'H', p: add3(oP, scale3(norm3(v3(0.85, -0.25, 0.45)), BOND_LEN.H!)) };
  bonds.push(['O', 'Ho', 'single']);
  // Proton aus H₃O⁺: links neben dem O-Atom; danach weicht das Wasser nach links aus
  const ow = add3(oP, v3(-1.35, -0.3, 0.45));
  const owPos = k === 0 ? ow : add3(ow, v3(-0.55, -0.15, 0.2));
  const hpOnO = add3(oP, scale3(norm3(v3(-0.75, -0.35, 0.25)), BOND_LEN.H!));
  const hpOnW = add3(ow, scale3(norm3(v3(0.75, 0.35, -0.25)), BOND_LEN.H!));
  atoms.Hp = { el: 'H', p: k === 0 ? hpOnW : hpOnO };
  bonds.push(k === 0 ? ['Ow', 'Hp', 'single'] : ['O', 'Hp', 'single']);
  const wAlpha = k <= 1 ? 1 : 0;
  atoms.Ow = { el: 'O', p: owPos, charge: k === 0 ? 1 : 0, alpha: wAlpha };
  [v3(-0.75, 0.5, 0.4), v3(-0.35, -0.75, -0.55)].forEach((d, i) => {
    atoms[`Hw${i}`] = { el: 'H', p: add3(owPos, scale3(norm3(d), BOND_LEN.H!)), alpha: wAlpha };
    bonds.push(['Ow', `Hw${i}`, 'single']);
  });
  // zwei Methylgruppen am α-C
  const aDirs = [blendDir(right, 210, planarA, v3(0.5, 0, -0.866)), blendDir(right, 330, planarA, v3(0.5, 0, 0.866))];
  aDirs.forEach((d, i) => methyl(atoms, bonds, `Ma${i}`, 'Ca', d));
  // β-C mit β-H oben und zwei weiteren H
  const up = tetra(left, 270);
  const bDirs = [blendDir(left, 30, planarB, v3(-0.5, 0, 0.866)), blendDir(left, 150, planarB, v3(-0.5, 0, -0.866))];
  bDirs.forEach((d, i) => {
    atoms[`Hb${i}`] = { el: 'H', p: add3(atoms.Cb!.p, scale3(d, BOND_LEN.H!)) };
    bonds.push(['Cb', `Hb${i}`, 'single']);
  });
  const hBase = add3(atoms.Cb.p, scale3(up, BOND_LEN.H!));
  // zweites Wasser (Base) über dem β-H
  const o2 = [v3(-1.5, 2.6, 0.4), v3(-1.5, 2.6, 0.4), add3(hBase, v3(-0.1, 1.2, 0.05)), v3(-1.7, 1.75, 0.6)][k]!;
  const o2Alpha = k <= 1 ? 0 : 1;
  atoms.O2 = { el: 'O', p: o2, charge: k === 3 ? 1 : 0, alpha: o2Alpha };
  [v3(-0.75, 0.45, 0.45), v3(0.1, 0.6, -0.75)].forEach((d, i) => {
    atoms[`H2${i}`] = { el: 'H', p: add3(o2, scale3(norm3(d), BOND_LEN.H!)), alpha: o2Alpha };
    bonds.push(['O2', `H2${i}`, 'single']);
  });
  atoms.H = { el: 'H', p: k === 3 ? add3(o2, scale3(norm3(v3(0.55, -0.7, -0.3)), BOND_LEN.H!)) : hBase };
  bonds.push(k === 3 ? ['O2', 'H', 'single'] : ['Cb', 'H', 'single']);
  return { atoms, bonds };
}

const cache = new Map<string, KeyFrame>();

export function keyFrame(r: Reaction, k: number): KeyFrame {
  const id = `${r}:${k}`;
  let f = cache.get(id);
  if (!f) {
    f = r === 'e1' ? e1Key(k) : e2Key(r, k);
    cache.set(id, f);
  }
  return f;
}

/** Modell zwischen zwei Schlüsselbildern (t = 0…1, weich). */
export function blendKeys(a: KeyFrame, b: KeyFrame, t: number): Model3 {
  const u = ease(clamp01(t));
  const ids = Object.keys(a.atoms);
  const index = new Map(ids.map((id, i) => [id, i]));
  const near = u < 0.5 ? a : b;
  const atoms = ids.map((id) => {
    const A = a.atoms[id]!;
    const B = b.atoms[id] ?? A;
    return { el: A.el, id, p: lerp3(A.p, B.p, u), charge: near.atoms[id]?.charge, alpha: (A.alpha ?? 1) + ((B.alpha ?? 1) - (A.alpha ?? 1)) * u };
  });
  const bonds = near.bonds.filter(([x, y]) => index.has(x) && index.has(y)).map(([x, y, kind]) => ({ a: index.get(x)!, b: index.get(y)!, kind }));
  return { atoms, bonds };
}

/** Pfeile, Partialladungen und Klammern zum Schlüsselbild k (ruhender Zustand). */
function decor(r: Reaction, k: number): Omit<MechFrame, 'model'> {
  if (r === 'e1') {
    const arrows: ArrowSpec[][] = [
      [{ from: 'O', to: 'Hp', bend: 0.45 }, { from: 'Ow|Hp', to: 'Ow', bend: -0.5 }],
      [{ from: 'Ca|O', to: 'O', bend: 0.5 }],
      [{ from: 'O2', to: 'H', bend: -0.35 }, { from: 'Cb|H', to: 'Ca|Cb', bend: 0.55 }],
      [],
    ];
    return { arrows: arrows[k] ?? [], deltas: k === 0 ? [{ id: 'O', sign: -1 }, { id: 'Ca', sign: 1 }] : k === 1 ? [{ id: 'Ca', sign: 1 }] : [], brackets: null, plane: k === 2 };
  }
  return {
    arrows: k <= 1 ? [{ from: 'O', to: 'H', bend: -0.35 }, { from: 'Cb|H', to: 'Ca|Cb', bend: 0.55 }, { from: 'Ca|Br', to: 'Br', bend: 0.5 }] : [],
    deltas: k <= 1 ? [{ id: 'Ca', sign: 1 }, { id: 'Br', sign: -1 }] : [],
    brackets: k === 2 ? '−' : null,
    plane: false,
  };
}

/**
 * Modell zum Zeitpunkt `phase` (0 … 3). Ganze Zahlen sind die
 * Schlüsselbilder; Pfeile gehören zum Ausgangsbild eines Abschnitts und
 * verschwinden in seiner Mitte.
 */
export function mechFrame(r: Reaction, phase: number): MechFrame {
  const p = Math.max(0, Math.min(3, phase));
  const k = Math.min(2, Math.floor(p));
  const t = p - k;
  const model = blendKeys(keyFrame(r, k), keyFrame(r, k + 1), t);
  const near = ease(clamp01(t)) < 0.5 ? k : k + 1;
  const d = decor(r, near);
  // E2: Pfeile beim Annähern (0 → 1) schon ab dem Anfang
  if (r !== 'e1' && k === 0) return { model, ...decor(r, 0) };
  return { model, ...d };
}
