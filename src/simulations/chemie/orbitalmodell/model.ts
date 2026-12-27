/**
 * Orbitalmodell und Hybridisierung – Rechenlogik.
 *
 * Inhalt:
 * - Wasserstoff-Orbitale 1s … 3d: Radialfunktionen R_nl(r) (r in Bohr-Radien a₀),
 *   reelle Winkelfunktionen, radiale Aufenthaltswahrscheinlichkeit r²R²,
 *   Knoten, wahrscheinlichster Abstand, Punktwolken (Stichproben aus |ψ|²).
 * - Besetzung der Unterschalen bis Z = 36 nach Aufbau, Pauli und Hund
 *   (Kern-Baustein `electronConfiguration`, Ausnahmen Cr und Cu), Ionen,
 *   Prüfung einer selbst eingetragenen Kästchenbesetzung.
 * - Hybridisierung sp³, sp², sp: Hybridorbitale, Winkel, Beispielmoleküle.
 * - σ- und π-Bindung: Überlappung 1s–1s, Verdrillung der π-Bindung,
 *   π-Anteil aus mittleren Bindungsenthalpien.
 * - MO-Schema zweiatomiger Moleküle der 1. und 2. Periode: Besetzung,
 *   Bindungsordnung, ungepaarte Elektronen, HOMO/LUMO.
 * - Übungsaufgaben.
 *
 * Quellen: Radialfunktionen und Kugelflächenfunktionen nach Atkins/de Paula,
 * Physikalische Chemie (Wasserstoffatom); MO-Reihenfolge nach Riedel/Janiak,
 * Anorganische Chemie. Bindungslängen und -enthalpien aus dem Chemie-Kern.
 */
import { electronConfiguration, elementByZ, MEAN_BOND_ENTHALPY, MEAN_BOND_LENGTH } from '../../../sim-core/chem';

export type Lang = 'de' | 'en';
export type Text = { de: string; en: string };
const L = (de: string, en: string): Text => ({ de, en });

export type V3 = [number, number, number];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => {
  const n = norm(a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
export const angleDeg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b))))) * 180) / Math.PI;

/** Bohr-Radius in pm */
export const BOHR_PM = 52.92;
/** Ionisierungsenergie des Wasserstoffatoms in eV (Energie der Stufe n: −13,6 eV / n²) */
export const RYDBERG_EV = 13.606;

/* ------------------------------------------------------------------ */
/* Wasserstoff-Orbitale                                                */
/* ------------------------------------------------------------------ */

export type OrbitalId =
  | '1s'
  | '2s'
  | '2px'
  | '2py'
  | '2pz'
  | '3s'
  | '3px'
  | '3py'
  | '3pz'
  | '3dz2'
  | '3dx2y2'
  | '3dxy'
  | '3dxz'
  | '3dyz';

export interface Orbital {
  id: OrbitalId;
  n: number;
  /** Nebenquantenzahl: 0 = s, 1 = p, 2 = d */
  l: number;
  /** Anzeige mit tiefgestelltem Teil in Klammern, z. B. „2p_{x}“ */
  label: string;
  /** Winkelfunktion Y(u) für einen Einheitsvektor u = (x, y, z), normiert auf der Kugel */
  Y: (u: V3) => number;
  /** Knotenebenen bzw. Knotenkegel als Text */
  nodes: Text;
}

const SQ = Math.sqrt;
const PI = Math.PI;
const Ys = 1 / (2 * SQ(PI));
const Yp = SQ(3 / (4 * PI));
const Yd0 = SQ(5 / (16 * PI));
const Yd2 = SQ(15 / (16 * PI));
const Yd1 = SQ(15 / (4 * PI));

export const ORBITALS: Record<OrbitalId, Orbital> = {
  '1s': { id: '1s', n: 1, l: 0, label: '1s', Y: () => Ys, nodes: L('keine Knotenfläche', 'no nodal surface') },
  '2s': { id: '2s', n: 2, l: 0, label: '2s', Y: () => Ys, nodes: L('eine Knotenkugel (r = 2 a₀)', 'one nodal sphere (r = 2 a₀)') },
  '2px': { id: '2px', n: 2, l: 1, label: '2p_{x}', Y: (u) => Yp * u[0], nodes: L('Knotenebene: yz-Ebene', 'nodal plane: yz plane') },
  '2py': { id: '2py', n: 2, l: 1, label: '2p_{y}', Y: (u) => Yp * u[1], nodes: L('Knotenebene: xz-Ebene', 'nodal plane: xz plane') },
  '2pz': { id: '2pz', n: 2, l: 1, label: '2p_{z}', Y: (u) => Yp * u[2], nodes: L('Knotenebene: xy-Ebene', 'nodal plane: xy plane') },
  '3s': { id: '3s', n: 3, l: 0, label: '3s', Y: () => Ys, nodes: L('zwei Knotenkugeln (r ≈ 1,9 a₀ und 7,1 a₀)', 'two nodal spheres (r ≈ 1.9 a₀ and 7.1 a₀)') },
  '3px': { id: '3px', n: 3, l: 1, label: '3p_{x}', Y: (u) => Yp * u[0], nodes: L('Knotenebene yz und eine Knotenkugel (r = 6 a₀)', 'nodal plane yz and one nodal sphere (r = 6 a₀)') },
  '3py': { id: '3py', n: 3, l: 1, label: '3p_{y}', Y: (u) => Yp * u[1], nodes: L('Knotenebene xz und eine Knotenkugel (r = 6 a₀)', 'nodal plane xz and one nodal sphere (r = 6 a₀)') },
  '3pz': { id: '3pz', n: 3, l: 1, label: '3p_{z}', Y: (u) => Yp * u[2], nodes: L('Knotenebene xy und eine Knotenkugel (r = 6 a₀)', 'nodal plane xy and one nodal sphere (r = 6 a₀)') },
  '3dz2': {
    id: '3dz2',
    n: 3,
    l: 2,
    label: '3d_{z²}',
    Y: (u) => Yd0 * (3 * u[2] * u[2] - 1),
    nodes: L('zwei Knotenkegel (54,7° zur z-Achse)', 'two nodal cones (54.7° to the z axis)'),
  },
  '3dx2y2': { id: '3dx2y2', n: 3, l: 2, label: '3d_{x²−y²}', Y: (u) => Yd2 * (u[0] * u[0] - u[1] * u[1]), nodes: L('zwei Knotenebenen (Winkelhalbierende)', 'two nodal planes (bisectors)') },
  '3dxy': { id: '3dxy', n: 3, l: 2, label: '3d_{xy}', Y: (u) => Yd1 * u[0] * u[1], nodes: L('Knotenebenen xz und yz', 'nodal planes xz and yz') },
  '3dxz': { id: '3dxz', n: 3, l: 2, label: '3d_{xz}', Y: (u) => Yd1 * u[0] * u[2], nodes: L('Knotenebenen xy und yz', 'nodal planes xy and yz') },
  '3dyz': { id: '3dyz', n: 3, l: 2, label: '3d_{yz}', Y: (u) => Yd1 * u[1] * u[2], nodes: L('Knotenebenen xy und xz', 'nodal planes xy and xz') },
};

export const ORBITAL_IDS = Object.keys(ORBITALS) as OrbitalId[];

/** Bezeichnung ohne Tiefstellung, z. B. „2px“, „3dx²−y²“ */
export const plainLabel = (o: Orbital) => o.label.replace(/_\{([^}]*)\}/g, '$1');
export const L_LETTER = ['s', 'p', 'd', 'f'] as const;

/** Radialfunktion R_nl(r) des Wasserstoffatoms (r in a₀, Z = 1) */
export function radial(n: number, l: number, r: number): number {
  const e = Math.exp(-r / n);
  if (n === 1) return 2 * e;
  if (n === 2 && l === 0) return (1 / (2 * SQ(2))) * (2 - r) * e;
  if (n === 2 && l === 1) return (1 / (2 * SQ(6))) * r * e;
  if (n === 3 && l === 0) return (2 / (81 * SQ(3))) * (27 - 18 * r + 2 * r * r) * e;
  if (n === 3 && l === 1) return (4 / (81 * SQ(6))) * r * (6 - r) * e;
  if (n === 3 && l === 2) return (4 / (81 * SQ(30))) * r * r * e;
  throw new Error(`Radialfunktion ${n}${L_LETTER[l]} nicht vorhanden`);
}

/** Radiale Aufenthaltswahrscheinlichkeit P(r) = r²R²(r) (Dichte je a₀) */
export const radialProbability = (n: number, l: number, r: number) => r * r * radial(n, l, r) ** 2;

/** Wellenfunktion ψ an einem Punkt (x, y, z in a₀) */
export function psi(o: Orbital, p: V3): number {
  const r = norm(p);
  const u: V3 = r < 1e-12 ? [0, 0, 1] : [p[0] / r, p[1] / r, p[2] / r];
  return radial(o.n, o.l, r) * o.Y(u);
}

/** Zahl der Kugelknoten (radiale Knoten) n − l − 1 und der Winkelknoten l */
export const radialNodeCount = (n: number, l: number) => n - l - 1;
export const angularNodeCount = (l: number) => l;

/** Lage der Kugelknoten in a₀ (Nullstellen des Polynoms in R_nl) */
export function radialNodes(n: number, l: number): number[] {
  if (n === 2 && l === 0) return [2];
  if (n === 3 && l === 0) return [(9 - 3 * SQ(3)) / 2, (9 + 3 * SQ(3)) / 2];
  if (n === 3 && l === 1) return [6];
  return [];
}

/** Größter gezeigter Abstand (a₀): außerhalb liegt weniger als 0,5 % der Aufenthaltswahrscheinlichkeit */
export const rMax = (n: number) => [0, 6, 16, 30][n] ?? 30;

/** Wahrscheinlichster Abstand (Maximum von r²R²), numerisch */
export function mostProbableRadius(n: number, l: number): number {
  const R = rMax(n);
  let best = 0;
  let bv = -1;
  const N = 6000;
  for (let i = 1; i <= N; i++) {
    const r = (i / N) * R;
    const v = radialProbability(n, l, r);
    if (v > bv) {
      bv = v;
      best = r;
    }
  }
  // Feinsuche um das Maximum
  let lo = Math.max(0, best - R / N);
  let hi = best + R / N;
  for (let k = 0; k < 60; k++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (radialProbability(n, l, m1) < radialProbability(n, l, m2)) lo = m1;
    else hi = m2;
  }
  return (lo + hi) / 2;
}

/** Wahrscheinlichkeit, das Elektron innerhalb des Radius r zu finden (Trapezregel) */
export function probabilityWithin(n: number, l: number, r: number, steps = 4000): number {
  let s = 0;
  const h = r / steps;
  for (let i = 0; i <= steps; i++) {
    const w = i === 0 || i === steps ? 0.5 : 1;
    s += w * radialProbability(n, l, i * h);
  }
  return s * h;
}

/** Radius, innerhalb dessen das Elektron mit der Wahrscheinlichkeit p (z. B. 0,9) zu finden ist */
export function radiusFor(n: number, l: number, p: number): number {
  let lo = 0;
  let hi = rMax(n) * 1.5;
  for (let k = 0; k < 50; k++) {
    const m = (lo + hi) / 2;
    if (probabilityWithin(n, l, m, 1500) < p) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** Energie der Stufe n im Wasserstoffatom (eV) */
export const hydrogenEnergy = (n: number) => -RYDBERG_EV / (n * n);

/* ---------------------- Punktwolke ---------------------------------- */

/** Pseudozufall (mulberry32): gleiche Wolke bei jedem Aufruf */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CloudPoint {
  p: V3;
  /** Vorzeichen der Wellenfunktion (+1 / −1) */
  sign: number;
}

/**
 * Stichprobe aus |ψ|²: Abstand aus der radialen Verteilung (Umkehrfunktion der
 * kumulierten Wahrscheinlichkeit), Richtung aus |Y|² (Verwerfungsmethode).
 */
export function sampleCloud(o: Orbital, count: number, seed = 7): CloudPoint[] {
  const R = rMax(o.n);
  const N = 3000;
  const cdf: number[] = [0];
  for (let i = 1; i <= N; i++) {
    const a = ((i - 1) / N) * R;
    const b = (i / N) * R;
    cdf.push(cdf[i - 1]! + 0.5 * (radialProbability(o.n, o.l, a) + radialProbability(o.n, o.l, b)) * (R / N));
  }
  const total = cdf[N]!;
  const rand = rng(seed + o.n * 100 + o.l * 10 + o.id.length);
  // größter Wert von Y² für die Verwerfung
  let ymax = 0;
  for (let i = 0; i < 2000; i++) {
    const u = randomUnit(rand);
    ymax = Math.max(ymax, o.Y(u) ** 2);
  }
  ymax *= 1.05;
  const out: CloudPoint[] = [];
  let guard = 0;
  while (out.length < count && guard < count * 200) {
    guard += 1;
    const u = randomUnit(rand);
    const y = o.Y(u);
    if (rand() * ymax > y * y) continue;
    const target = rand() * total;
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cdf[m]! < target) lo = m;
      else hi = m;
    }
    const span = cdf[hi]! - cdf[lo]! || 1;
    const r = ((lo + (target - cdf[lo]!) / span) / N) * R;
    const sgn = Math.sign(radial(o.n, o.l, r) * y) || 1;
    out.push({ p: [u[0] * r, u[1] * r, u[2] * r], sign: sgn });
  }
  return out;
}

function randomUnit(rand: () => number): V3 {
  const z = 2 * rand() - 1;
  const a = 2 * PI * rand();
  const s = SQ(1 - z * z);
  return [s * Math.cos(a), s * Math.sin(a), z];
}

/* ---------------------- Flächennetz (Grenzfläche) ------------------- */

export interface MeshQuad {
  /** vier Eckpunkte */
  v: [V3, V3, V3, V3];
  /** Flächennormale (nach außen, ungefähr) */
  nrm: V3;
  sign: number;
}

/**
 * Polardarstellung einer Winkelfunktion: Fläche r(u) = |f(u)| · scale.
 * Das ist die übliche „Orbitalform“ im Schulbuch (Richtungsanteil).
 */
export function angularMesh(f: (u: V3) => number, scale: number, nTheta = 26, nPhi = 40, offset: V3 = [0, 0, 0]): MeshQuad[] {
  const pts: { p: V3; s: number }[][] = [];
  for (let i = 0; i <= nTheta; i++) {
    const th = (i / nTheta) * PI;
    const row: { p: V3; s: number }[] = [];
    for (let j = 0; j <= nPhi; j++) {
      const ph = (j / nPhi) * 2 * PI;
      const u: V3 = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
      const v = f(u);
      const r = Math.abs(v) * scale;
      row.push({ p: [offset[0] + u[0] * r, offset[1] + u[1] * r, offset[2] + u[2] * r], s: Math.sign(v) });
    }
    pts.push(row);
  }
  const quads: MeshQuad[] = [];
  for (let i = 0; i < nTheta; i++) {
    for (let j = 0; j < nPhi; j++) {
      const a = pts[i]![j]!;
      const b = pts[i]![j + 1]!;
      const c = pts[i + 1]![j + 1]!;
      const d = pts[i + 1]![j]!;
      const e1: V3 = [c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]];
      const e2: V3 = [d.p[0] - b.p[0], d.p[1] - b.p[1], d.p[2] - b.p[2]];
      let nrm = unit([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]);
      // Normale nach außen (weg vom Mittelpunkt der Fläche)
      const mid: V3 = [(a.p[0] + c.p[0]) / 2 - offset[0], (a.p[1] + c.p[1]) / 2 - offset[1], (a.p[2] + c.p[2]) / 2 - offset[2]];
      if (dot(nrm, mid) < 0) nrm = [-nrm[0], -nrm[1], -nrm[2]];
      const s = a.s + b.s + c.s + d.s;
      quads.push({ v: [a.p, b.p, c.p, d.p], nrm, sign: s >= 0 ? 1 : -1 });
    }
  }
  return quads;
}

/** Kugel als Flächennetz (für Atomkerne und s-Orbitale an anderen Atomen) */
export const sphereMesh = (radius: number, center: V3, nTheta = 14, nPhi = 22): MeshQuad[] => angularMesh(() => 1, radius, nTheta, nPhi, center);

/* ------------------------------------------------------------------ */
/* Besetzung nach Aufbau, Pauli, Hund                                  */
/* ------------------------------------------------------------------ */

export type SubshellId = '1s' | '2s' | '2p' | '3s' | '3p' | '4s' | '3d' | '4p';

export interface Level {
  id: SubshellId;
  n: number;
  l: number;
  /** Zahl der Orbitale (Kästchen) */
  boxes: number;
  /** schematische Energie für das Diagramm (Mehrelektronenatom, Besetzungsreihenfolge) */
  e: number;
}

/** Unterschalen bis 4p in Besetzungsreihenfolge */
export const LEVELS: Level[] = [
  { id: '1s', n: 1, l: 0, boxes: 1, e: 0 },
  { id: '2s', n: 2, l: 0, boxes: 1, e: 1.25 },
  { id: '2p', n: 2, l: 1, boxes: 3, e: 1.85 },
  { id: '3s', n: 3, l: 0, boxes: 1, e: 2.85 },
  { id: '3p', n: 3, l: 1, boxes: 3, e: 3.35 },
  { id: '4s', n: 4, l: 0, boxes: 1, e: 4.1 },
  { id: '3d', n: 3, l: 2, boxes: 5, e: 4.45 },
  { id: '4p', n: 4, l: 1, boxes: 3, e: 5.0 },
];
export const LEVEL_IDS = LEVELS.map((l) => l.id);
export const TOTAL_BOXES = LEVELS.reduce((s, l) => s + l.boxes, 0);
export const Z_MAX = 36;

/** Index des ersten Kästchens einer Unterschale im Gesamtstring */
export function boxOffset(id: SubshellId): number {
  let o = 0;
  for (const l of LEVELS) {
    if (l.id === id) return o;
    o += l.boxes;
  }
  return -1;
}

/** Elektronen je Unterschale (neutrales Atom, gemessener Grundzustand) */
export function neutralCounts(z: number): Record<SubshellId, number> {
  const out = Object.fromEntries(LEVEL_IDS.map((id) => [id, 0])) as Record<SubshellId, number>;
  for (const s of electronConfiguration(Math.max(0, Math.min(Z_MAX, Math.round(z))))) {
    const id = `${s.n}${s.l}` as SubshellId;
    if (id in out) out[id] = s.electrons;
  }
  return out;
}

/**
 * Elektronen je Unterschale für ein Ion: Kationen geben zuerst die Elektronen mit
 * der größten Hauptquantenzahl ab (4p, dann 4s, erst danach 3d); Anionen nehmen
 * nach der Besetzungsreihenfolge auf.
 */
export function ionCounts(z: number, charge: number): Record<SubshellId, number> {
  const c = neutralCounts(z);
  if (charge > 0) {
    let left = Math.min(charge, z);
    const order = [...LEVELS].sort((a, b) => b.n - a.n || b.l - a.l);
    for (const lv of order) {
      const take = Math.min(left, c[lv.id]);
      c[lv.id] -= take;
      left -= take;
      if (left <= 0) break;
    }
  } else if (charge < 0) {
    let left = -charge;
    for (const lv of LEVELS) {
      const room = 2 * lv.boxes - c[lv.id];
      const put = Math.min(room, left);
      c[lv.id] += put;
      left -= put;
      if (left <= 0) break;
    }
  }
  return c;
}

export const electronCount = (c: Record<SubshellId, number>) => LEVEL_IDS.reduce((s, id) => s + c[id], 0);

/** Kästchen einer Unterschale nach Hund: erst einzeln (↑), dann paaren. 0 leer, 1 ↑, 2 ↑↓ */
export function hundBoxes(electrons: number, boxes: number): number[] {
  const out = Array.from({ length: boxes }, () => 0);
  for (let k = 0; k < electrons; k++) out[k % boxes]! += 1;
  return out;
}

/** Kästchen aller Unterschalen als Zahlenfolge (0 leer, 1 ↑, 2 ↑↓, 3 ↓) */
export function groundBoxes(z: number, charge = 0): number[] {
  const c = ionCounts(z, charge);
  return LEVELS.flatMap((l) => hundBoxes(c[l.id], l.boxes));
}

export const boxElectrons = (b: number) => (b === 2 ? 2 : b === 0 ? 0 : 1);

/** Zahl der ungepaarten Elektronen */
export function unpairedCount(z: number, charge = 0): number {
  return groundBoxes(z, charge).filter((b) => b === 1 || b === 3).length;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Konfiguration als Text in Schalen-Reihenfolge, z. B. „1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²“ */
export function configText(c: Record<SubshellId, number>): string {
  const order = [...LEVELS].sort((a, b) => a.n - b.n || a.l - b.l);
  return order
    .filter((l) => c[l.id] > 0)
    .map((l) => `${l.id}${sup(c[l.id])}`)
    .join(' ');
}

const NOBLE: [number, string, SubshellId[]][] = [
  [18, 'Ar', ['1s', '2s', '2p', '3s', '3p']],
  [10, 'Ne', ['1s', '2s', '2p']],
  [2, 'He', ['1s']],
];

/** Kurzform mit Edelgaskern, z. B. „[Ar] 3d⁶ 4s²“ */
export function shortConfig(c: Record<SubshellId, number>): string {
  const total = electronCount(c);
  for (const [nz, sym, core] of NOBLE) {
    if (total <= nz) continue;
    const full = core.every((id) => c[id] === 2 * LEVELS.find((l) => l.id === id)!.boxes);
    if (!full) continue;
    const rest = { ...c };
    for (const id of core) rest[id] = 0;
    const tail = configText(rest);
    return tail ? `[${sym}] ${tail}` : `[${sym}]`;
  }
  return configText(c);
}

/** Valenzelektronen (äußerste Schale; bei Nebengruppen zusätzlich die d-Elektronen) */
export function valenceText(z: number): Text {
  const c = neutralCounts(z);
  const nMax = Math.max(...LEVELS.filter((l) => c[l.id] > 0).map((l) => l.n));
  const outer = LEVELS.filter((l) => l.n === nMax).reduce((s, l) => s + c[l.id], 0);
  const d = c['3d'];
  if (nMax === 4 && d > 0 && d < 10) return L(`${outer} in der 4. Schale + ${d} 3d-Elektronen`, `${outer} in shell 4 + ${d} 3d electrons`);
  return L(`${outer} in der ${nMax}. Schale`, `${outer} in shell ${nMax}`);
}

export type RuleId = 'aufbau' | 'hund' | 'pauli' | 'ausnahme';

export interface StepInfo {
  /** Unterschale, in die das Z-te Elektron kommt */
  level: SubshellId;
  rule: RuleId;
  /** Kästchen-Index (gesamt), in dem sich etwas geändert hat */
  box: number;
  text: Text;
}

/**
 * Was passiert beim Übergang von Z − 1 zu Z? Liefert die Unterschale, die Regel
 * und eine kurze Begründung. Bei Cr und Cu (und den Nachbarn) wechselt ein
 * 4s-Elektron in die 3d-Unterschale.
 */
export function stepInfo(z: number): StepInfo {
  const zz = Math.max(1, Math.min(Z_MAX, Math.round(z)));
  const before = neutralCounts(zz - 1);
  const now = neutralCounts(zz);
  const prevBoxes = groundBoxes(zz - 1);
  const boxes = groundBoxes(zz);
  let changed = boxes.findIndex((b, i) => b !== prevBoxes[i]);
  if (changed < 0) changed = 0;
  const grew = LEVELS.find((l) => now[l.id] > before[l.id])!;
  const lost = LEVELS.find((l) => now[l.id] < before[l.id]);
  const sym = elementByZ(zz)?.symbol ?? '';
  if (lost) {
    return {
      level: grew.id,
      rule: 'ausnahme',
      box: boxOffset(grew.id),
      text: L(
        `Ausnahme bei ${sym}: Eine halb oder ganz gefüllte 3d-Unterschale ist besonders günstig. Ein 4s-Elektron wechselt in die 3d-Unterschale.`,
        `Exception for ${sym}: a half-filled or completely filled 3d subshell is particularly favourable. One 4s electron moves into the 3d subshell.`,
      ),
    };
  }
  const lv = LEVELS.find((l) => l.id === grew.id)!;
  const e = now[grew.id];
  if (before[grew.id] === 0) {
    return {
      level: grew.id,
      rule: 'aufbau',
      box: boxOffset(grew.id),
      text:
        lv.id === '4s'
          ? L(
              'Aufbauprinzip: Die 3p-Unterschale ist voll. Als Nächstes kommt 4s – es liegt energetisch unter 3d.',
              'Aufbau principle: the 3p subshell is full. Next comes 4s – it lies below 3d in energy.',
            )
          : L(
              `Aufbauprinzip: Die tiefer liegenden Unterschalen sind voll. Das Elektron kommt in das nächsthöhere Niveau ${lv.id}.`,
              `Aufbau principle: the lower subshells are full. The electron goes into the next higher level ${lv.id}.`,
            ),
    };
  }
  if (e <= lv.boxes) {
    return {
      level: grew.id,
      rule: 'hund',
      box: changed,
      text: L(
        `Hundsche Regel: In ${lv.id} wird zuerst jedes Kästchen einzeln mit gleichem Spin besetzt.`,
        `Hund's rule: in ${lv.id} each box is first filled singly with the same spin.`,
      ),
    };
  }
  return {
    level: grew.id,
    rule: 'pauli',
    box: changed,
    text: L(
      `Pauli-Prinzip: Alle ${lv.id}-Kästchen sind einfach besetzt. Das neue Elektron paart sich mit entgegengesetztem Spin.`,
      `Pauli principle: all ${lv.id} boxes hold one electron. The new electron pairs up with opposite spin.`,
    ),
  };
}

/* ---------------------- Selbst besetzen ----------------------------- */

/** Zustand der Kästchen als Text (eine Ziffer je Kästchen: 0 leer, 1 ↑, 2 ↑↓, 3 ↓) */
export function encodeBoxes(b: number[]): string {
  return b.map((x) => String(x)).join('');
}

export function decodeBoxes(s: string): number[] {
  const out = Array.from({ length: TOTAL_BOXES }, () => 0);
  for (let i = 0; i < Math.min(s.length, TOTAL_BOXES); i++) {
    const v = Number(s[i]);
    out[i] = v >= 0 && v <= 3 ? v : 0;
  }
  return out;
}

/** Nächster Zustand beim Antippen: leer → ↑ → ↑↓ → ↓ → leer */
export const nextBoxState = (b: number) => [1, 2, 3, 0][b] ?? 0;

export type IssueId = 'zahl' | 'aufbau' | 'hund-paar' | 'hund-spin' | 'ausnahme';

export interface Issue {
  id: IssueId;
  level?: SubshellId;
  text: Text;
}

/**
 * Prüft eine selbst eingetragene Besetzung gegen den Grundzustand des Teilchens.
 * Gibt die gefundenen Verstöße zurück (leer = richtig). Spins dürfen alle nach
 * unten statt nach oben zeigen, solange sie innerhalb einer Unterschale parallel sind.
 */
export function checkBoxes(state: number[], z: number, charge = 0): Issue[] {
  const want = ionCounts(z, charge);
  const total = electronCount(want);
  const issues: Issue[] = [];
  const have = state.reduce((s, b) => s + boxElectrons(b), 0);
  if (have !== total) {
    issues.push({
      id: 'zahl',
      text: L(`Es sind ${have} Elektronen eingetragen, das Teilchen hat aber ${total}.`, `${have} electrons are entered, but the particle has ${total}.`),
    });
  }
  const per = levelCounts(state);
  // Aufbau: Ein höheres Niveau ist besetzt, obwohl ein tieferes nicht voll ist
  for (let i = 0; i < LEVELS.length; i++) {
    const lv = LEVELS[i]!;
    if (per[lv.id] >= 2 * lv.boxes) continue;
    const higher = LEVELS.slice(i + 1).find((h) => per[h.id] > 0);
    if (!higher) continue;
    // erlaubte Ausnahmen: genau der gemessene Grundzustand (Cr, Cu …) oder Ion
    if (LEVEL_IDS.every((id) => per[id] === want[id])) break;
    issues.push({
      id: 'aufbau',
      level: lv.id,
      text: L(
        `Aufbauprinzip: ${higher.id} ist besetzt, obwohl ${lv.id} noch nicht voll ist.`,
        `Aufbau principle: ${higher.id} is occupied although ${lv.id} is not yet full.`,
      ),
    });
    break;
  }
  // Hund: Paare, solange ein Kästchen derselben Unterschale leer ist; Spins nicht parallel
  for (const lv of LEVELS) {
    if (lv.boxes < 2) continue;
    const off = boxOffset(lv.id);
    const part = state.slice(off, off + lv.boxes);
    if (part.includes(2) && part.includes(0)) {
      issues.push({
        id: 'hund-paar',
        level: lv.id,
        text: L(
          `Hundsche Regel (${lv.id}): Erst jedes Kästchen einzeln besetzen, dann paaren.`,
          `Hund's rule (${lv.id}): fill each box singly before pairing.`,
        ),
      });
    } else if (part.includes(1) && part.includes(3)) {
      issues.push({
        id: 'hund-spin',
        level: lv.id,
        text: L(`Hundsche Regel (${lv.id}): Einzelne Elektronen haben parallelen Spin.`, `Hund's rule (${lv.id}): single electrons have parallel spins.`),
      });
    }
  }
  // Verteilung stimmt, aber nicht die des Grundzustands (Ausnahmen Cr/Cu, Ionen)
  if (issues.length === 0 && LEVEL_IDS.some((id) => per[id] !== want[id])) {
    issues.push({
      id: 'ausnahme',
      text:
        charge > 0
          ? L(
              'Fast: Bei Kationen der Nebengruppe werden zuerst die 4s-Elektronen abgegeben, nicht die 3d-Elektronen.',
              'Almost: transition metal cations lose their 4s electrons first, not the 3d electrons.',
            )
          : L(
              'Fast: Dieses Element ist eine Ausnahme. Eine halb oder ganz gefüllte 3d-Unterschale ist günstiger.',
              'Almost: this element is an exception. A half-filled or completely filled 3d subshell is more favourable.',
            ),
    });
  }
  return issues;
}

/** Elektronen je Unterschale aus einem Kästchen-Zustand */
export function levelCounts(state: number[]): Record<SubshellId, number> {
  const out = Object.fromEntries(LEVEL_IDS.map((id) => [id, 0])) as Record<SubshellId, number>;
  for (const lv of LEVELS) {
    const off = boxOffset(lv.id);
    for (let k = 0; k < lv.boxes; k++) out[lv.id] += boxElectrons(state[off + k] ?? 0);
  }
  return out;
}

/** Ladung als Text, z. B. „²⁺“ */
export function chargeSup(q: number): string {
  if (q === 0) return '';
  const a = Math.abs(q);
  return `${a === 1 ? '' : sup(a)}${q > 0 ? '⁺' : '⁻'}`;
}

/** Ist das Ion sinnvoll? (höchstens so viele Elektronen abgeben, wie da sind; Anionen bis zur 4p-Grenze) */
export const validCharge = (z: number, q: number) => (q > 0 ? q < z : z - q <= Z_MAX);

/* ------------------------------------------------------------------ */
/* Hybridisierung                                                      */
/* ------------------------------------------------------------------ */

export type HybridType = 'sp3' | 'sp2' | 'sp';

export const HYBRID_NAMES: Record<HybridType, string> = { sp3: 'sp³', sp2: 'sp²', sp: 'sp' };
export const HYBRID_ANGLE: Record<HybridType, number> = { sp3: (Math.acos(-1 / 3) * 180) / PI, sp2: 120, sp: 180 };
/** s-Anteil der Hybridorbitale */
export const S_SHARE: Record<HybridType, number> = { sp3: 1 / 4, sp2: 1 / 3, sp: 1 / 2 };
export const HYBRID_COUNT: Record<HybridType, number> = { sp3: 4, sp2: 3, sp: 2 };

/** Richtungen der Hybridorbitale */
export function hybridDirections(type: HybridType): V3[] {
  if (type === 'sp3')
    return [
      [0, 0, 1],
      [(2 * SQ(2)) / 3, 0, -1 / 3],
      [-SQ(2) / 3, SQ(6) / 3, -1 / 3],
      [-SQ(2) / 3, -SQ(6) / 3, -1 / 3],
    ];
  if (type === 'sp2')
    return [
      [1, 0, 0],
      [-0.5, SQ(3) / 2, 0],
      [-0.5, -SQ(3) / 2, 0],
    ];
  return [
    [1, 0, 0],
    [-1, 0, 0],
  ];
}

/** Winkelfunktion eines Hybridorbitals mit Richtung d: √a·Y_s + √(1−a)·Y_p(d) */
export function hybridFunction(type: HybridType, d: V3): (u: V3) => number {
  const a = S_SHARE[type];
  const dd = unit(d);
  return (u) => SQ(a) * Ys + SQ(1 - a) * Yp * dot(u, dd);
}

/** Überlappung (Skalarprodukt) zweier Hybridorbitale desselben Atoms: 0 = orthogonal */
export function hybridOverlap(type: HybridType, d1: V3, d2: V3): number {
  const a = S_SHARE[type];
  return a + (1 - a) * dot(unit(d1), unit(d2));
}

export type MoleculeId = 'ch4' | 'nh3' | 'h2o' | 'bf3' | 'c2h4' | 'becl2' | 'c2h2';

export interface HybridMolecule {
  id: MoleculeId;
  /** Formel mit Unterstrich */
  formula: string;
  name: Text;
  center: string;
  type: HybridType;
  /** Valenzelektronen des Zentralatoms */
  valence: number;
  /** freie Elektronenpaare am Zentralatom */
  lonePairs: number;
  /** Bindungspartner je Hybridorbital (null = freies Paar) */
  partners: (string | null)[];
  /** nicht hybridisierte p-Orbitale, die π-Bindungen bilden */
  piBonds: number;
  sigmaBonds: number;
  /** gemessener Bindungswinkel */
  angle: number;
  /** Anregung nötig (ein 2s-Elektron in 2p) */
  promote: boolean;
  note: Text;
}

export const MOLECULES: Record<MoleculeId, HybridMolecule> = {
  ch4: {
    id: 'ch4',
    formula: 'CH_4',
    name: L('Methan', 'methane'),
    center: 'C',
    type: 'sp3',
    valence: 4,
    lonePairs: 0,
    partners: ['H', 'H', 'H', 'H'],
    piBonds: 0,
    sigmaBonds: 4,
    angle: 109.5,
    promote: true,
    note: L(
      'Vier gleichwertige sp³-Orbitale überlappen mit den 1s-Orbitalen der H-Atome: vier gleich lange C–H-σ-Bindungen, Tetraederwinkel 109,5°.',
      'Four equivalent sp³ orbitals overlap with the 1s orbitals of the H atoms: four equally long C–H σ bonds, tetrahedral angle 109.5°.',
    ),
  },
  nh3: {
    id: 'nh3',
    formula: 'NH_3',
    name: L('Ammoniak', 'ammonia'),
    center: 'N',
    type: 'sp3',
    valence: 5,
    lonePairs: 1,
    partners: [null, 'H', 'H', 'H'],
    piBonds: 0,
    sigmaBonds: 3,
    angle: 107,
    promote: false,
    note: L(
      'Ein sp³-Orbital trägt das freie Elektronenpaar. Es braucht etwas mehr Platz: Der Winkel H–N–H ist mit 107° kleiner als 109,5°.',
      'One sp³ orbital holds the lone pair. It needs a little more space: the H–N–H angle of 107° is smaller than 109.5°.',
    ),
  },
  h2o: {
    id: 'h2o',
    formula: 'H_2O',
    name: L('Wasser', 'water'),
    center: 'O',
    type: 'sp3',
    valence: 6,
    lonePairs: 2,
    partners: [null, null, 'H', 'H'],
    piBonds: 0,
    sigmaBonds: 2,
    angle: 104.5,
    promote: false,
    note: L(
      'Zwei sp³-Orbitale tragen freie Elektronenpaare, zwei bilden O–H-Bindungen. Gewinkelt mit 104,5°.',
      'Two sp³ orbitals hold lone pairs, two form O–H bonds. Bent, 104.5°.',
    ),
  },
  bf3: {
    id: 'bf3',
    formula: 'BF_3',
    name: L('Bortrifluorid', 'boron trifluoride'),
    center: 'B',
    type: 'sp2',
    valence: 3,
    lonePairs: 0,
    partners: ['F', 'F', 'F'],
    piBonds: 0,
    sigmaBonds: 3,
    angle: 120,
    promote: true,
    note: L(
      'Drei sp²-Orbitale in einer Ebene, 120°. Das übrige p-Orbital senkrecht dazu bleibt leer – BF₃ kann ein Elektronenpaar aufnehmen.',
      'Three sp² orbitals in one plane, 120°. The remaining p orbital perpendicular to it stays empty – BF₃ can accept an electron pair.',
    ),
  },
  c2h4: {
    id: 'c2h4',
    formula: 'C_2H_4',
    name: L('Ethen', 'ethene'),
    center: 'C',
    type: 'sp2',
    valence: 4,
    lonePairs: 0,
    partners: ['C', 'H', 'H'],
    piBonds: 1,
    sigmaBonds: 3,
    angle: 120,
    promote: true,
    note: L(
      'Jedes C-Atom: drei sp²-Orbitale (σ-Bindungen zu C und zwei H) und ein p-Orbital. Die beiden p-Orbitale überlappen seitlich: π-Bindung.',
      'Each C atom: three sp² orbitals (σ bonds to C and two H) and one p orbital. The two p orbitals overlap sideways: π bond.',
    ),
  },
  becl2: {
    id: 'becl2',
    formula: 'BeCl_2',
    name: L('Berylliumchlorid (gasförmig)', 'beryllium chloride (gas)'),
    center: 'Be',
    type: 'sp',
    valence: 2,
    lonePairs: 0,
    partners: ['Cl', 'Cl'],
    piBonds: 0,
    sigmaBonds: 2,
    angle: 180,
    promote: true,
    note: L(
      'Zwei sp-Orbitale zeigen in entgegengesetzte Richtungen: linear, 180°. Zwei p-Orbitale bleiben leer.',
      'Two sp orbitals point in opposite directions: linear, 180°. Two p orbitals stay empty.',
    ),
  },
  c2h2: {
    id: 'c2h2',
    formula: 'C_2H_2',
    name: L('Ethin', 'ethyne'),
    center: 'C',
    type: 'sp',
    valence: 4,
    lonePairs: 0,
    partners: ['C', 'H'],
    piBonds: 2,
    sigmaBonds: 2,
    angle: 180,
    promote: true,
    note: L(
      'Jedes C-Atom: zwei sp-Orbitale (σ zu C und H) und zwei p-Orbitale. Sie bilden zwei π-Bindungen senkrecht zueinander: Dreifachbindung = 1 σ + 2 π.',
      'Each C atom: two sp orbitals (σ to C and H) and two p orbitals. They form two π bonds at right angles: triple bond = 1 σ + 2 π.',
    ),
  },
};
export const MOLECULE_IDS = Object.keys(MOLECULES) as MoleculeId[];

/** Ordnungszahl des Zentralatoms */
const CENTER_Z: Record<string, number> = { Be: 4, B: 5, C: 6, N: 7, O: 8 };

export interface ValenceBoxes {
  /** Kästchen 2s, 2p_x, 2p_y, 2p_z (0 leer, 1 ↑, 2 ↑↓) */
  ground: number[];
  excited: number[];
  /** Hybridkästchen und übrige p-Kästchen */
  hybrid: number[];
  rest: number[];
}

/** Kästchen der Valenzschale für die vier Schritte */
export function valenceBoxes(m: HybridMolecule): ValenceBoxes {
  const v = m.valence;
  const z = CENTER_Z[m.center] ?? 6;
  const c = neutralCounts(z);
  const ground = [...hundBoxes(c['2s'], 1), ...hundBoxes(c['2p'], 3)];
  const excited = m.promote ? [1, ...hundBoxes(v - 1, 3)] : ground;
  const nh = HYBRID_COUNT[m.type];
  const nrest = 4 - nh;
  // Elektronen in die Hybridorbitale: freie Paare zuerst doppelt, sonst einzeln
  const inRest = m.piBonds > 0 ? m.piBonds : 0;
  const inHybrid = v - inRest;
  const hybrid = hundBoxes(inHybrid, nh);
  const rest = Array.from({ length: nrest }, (_, i) => (i < inRest ? 1 : 0));
  return { ground, excited, hybrid, rest };
}

export const STEP_TITLES: Text[] = [
  L('1 · Grundzustand', '1 · Ground state'),
  L('2 · Anregung', '2 · Promotion'),
  L('3 · Hybridisierung', '3 · Hybridisation'),
  L('4 · Bindungen', '4 · Bonds'),
];

export function stepText(m: HybridMolecule, step: number): Text {
  const h = HYBRID_NAMES[m.type];
  const nh = HYBRID_COUNT[m.type];
  if (step <= 1) {
    const ung = valenceBoxes(m).ground.filter((b) => b === 1).length;
    return L(
      `Das ${m.center}-Atom hat ${m.valence} Valenzelektronen: 2s und 2p. Im Grundzustand sind ${ung} davon ungepaart.`,
      `The ${m.center} atom has ${m.valence} valence electrons: 2s and 2p. In the ground state ${ung} of them are unpaired.`,
    );
  }
  if (step === 2) {
    return m.promote
      ? L(
          `Ein 2s-Elektron wird in ein leeres 2p-Orbital angehoben. Das kostet Energie, die durch die zusätzlichen Bindungen mehr als zurückgewonnen wird.`,
          `One 2s electron is promoted into an empty 2p orbital. This costs energy, which is more than regained by the additional bonds.`,
        )
      : L(
          `Keine Anregung nötig: ${m.center} hat schon genug ungepaarte Elektronen. Die freien Elektronenpaare bleiben gepaart.`,
          `No promotion needed: ${m.center} already has enough unpaired electrons. The lone pairs stay paired.`,
        );
  }
  if (step === 3) {
    const rest = 4 - nh;
    return L(
      `Das 2s-Orbital und ${nh - 1} 2p-Orbital${nh - 1 === 1 ? '' : 'e'} mischen sich zu ${nh} gleichwertigen ${h}-Hybridorbitalen (${Math.round(S_SHARE[m.type] * 100)} % s-Anteil).${rest ? ` ${rest} p-Orbital${rest === 1 ? ' bleibt' : 'e bleiben'} übrig.` : ''}`,
      `The 2s orbital and ${nh - 1} 2p orbital${nh - 1 === 1 ? '' : 's'} mix to form ${nh} equivalent ${h} hybrid orbitals (${Math.round(S_SHARE[m.type] * 100)} % s character).${rest ? ` ${rest} p orbital${rest === 1 ? ' remains' : 's remain'}.` : ''}`,
    );
  }
  return m.note;
}

/* ------------------------------------------------------------------ */
/* σ- und π-Bindung                                                    */
/* ------------------------------------------------------------------ */

export type OverlapId = 'ss' | 'sp' | 'ppsigma' | 'pppi' | 'ethen' | 'ethin';

export interface OverlapCase {
  id: OverlapId;
  name: Text;
  /** Beispielteilchen (Formel mit Unterstrich) */
  example: string;
  kind: 'sigma' | 'pi' | 'both';
  text: Text;
}

export const OVERLAPS: Record<OverlapId, OverlapCase> = {
  ss: {
    id: 'ss',
    name: L('s + s → σ', 's + s → σ'),
    example: 'H_2',
    kind: 'sigma',
    text: L(
      'Zwei 1s-Orbitale überlappen auf der Kernverbindungsachse. Die Elektronendichte zwischen den Kernen nimmt zu: σ-Bindung, drehsymmetrisch um die Achse.',
      'Two 1s orbitals overlap on the internuclear axis. The electron density between the nuclei increases: σ bond, rotationally symmetric about the axis.',
    ),
  },
  sp: {
    id: 'sp',
    name: L('s + p → σ', 's + p → σ'),
    example: 'HCl',
    kind: 'sigma',
    text: L(
      'Das 1s-Orbital des H-Atoms überlappt mit einer Keule eines p-Orbitals, das auf das H-Atom zeigt: σ-Bindung.',
      'The 1s orbital of the H atom overlaps with one lobe of a p orbital pointing at the H atom: σ bond.',
    ),
  },
  ppsigma: {
    id: 'ppsigma',
    name: L('p + p (Spitze an Spitze) → σ', 'p + p (end-on) → σ'),
    example: 'Cl_2',
    kind: 'sigma',
    text: L(
      'Zwei p-Orbitale zeigen aufeinander zu und überlappen auf der Achse: σ-Bindung. Die Atome können sich um die Achse drehen, ohne dass sich die Überlappung ändert.',
      'Two p orbitals point at each other and overlap on the axis: σ bond. The atoms can rotate about the axis without changing the overlap.',
    ),
  },
  pppi: {
    id: 'pppi',
    name: L('p + p (seitlich) → π', 'p + p (side-on) → π'),
    example: '',
    kind: 'pi',
    text: L(
      'Zwei parallele p-Orbitale überlappen seitlich, ober- und unterhalb der Achse: π-Bindung. Auf der Achse selbst liegt eine Knotenebene. Verdrillt man die Orbitale, geht die Überlappung verloren.',
      'Two parallel p orbitals overlap sideways, above and below the axis: π bond. On the axis itself there is a nodal plane. If the orbitals are twisted, the overlap is lost.',
    ),
  },
  ethen: {
    id: 'ethen',
    name: L('Ethen: σ + π', 'Ethene: σ + π'),
    example: 'C_2H_4',
    kind: 'both',
    text: L(
      'C=C-Doppelbindung = eine σ-Bindung (sp²–sp²) und eine π-Bindung (p–p). Die π-Bindung verhindert die Drehung: Deshalb gibt es cis- und trans-Isomere.',
      'C=C double bond = one σ bond (sp²–sp²) and one π bond (p–p). The π bond prevents rotation: that is why cis and trans isomers exist.',
    ),
  },
  ethin: {
    id: 'ethin',
    name: L('Ethin: σ + 2 π', 'Ethyne: σ + 2 π'),
    example: 'C_2H_2',
    kind: 'both',
    text: L(
      'C≡C-Dreifachbindung = eine σ-Bindung (sp–sp) und zwei π-Bindungen, die senkrecht zueinander stehen. Zusammen umhüllen sie die Achse wie ein Zylinder.',
      'C≡C triple bond = one σ bond (sp–sp) and two π bonds at right angles. Together they surround the axis like a cylinder.',
    ),
  },
};
export const OVERLAP_IDS = Object.keys(OVERLAPS) as OverlapId[];

/** Überlappungsintegral zweier 1s-Orbitale im Abstand R (a₀) */
export const overlap1s = (R: number) => Math.exp(-R) * (1 + R + (R * R) / 3);

/** Relative Überlappung zweier p-Orbitale, die um den Winkel φ (Grad) gegeneinander verdrillt sind */
export const piOverlapFactor = (twistDeg: number) => Math.cos((twistDeg * PI) / 180);

/** π-Anteil aus mittleren Bindungsenthalpien: C=C − C–C bzw. C≡C − C=C (kJ/mol) */
export function piEnergy(order: 2 | 3): number {
  if (order === 2) return MEAN_BOND_ENTHALPY['C=C']! - MEAN_BOND_ENTHALPY['C-C']!;
  return MEAN_BOND_ENTHALPY['C#C']! - MEAN_BOND_ENTHALPY['C=C']!;
}

/** Bindungsdaten der C–C-Bindungen aus dem Kern */
export function carbonBond(order: 1 | 2 | 3): { length: number; enthalpy: number } {
  const key = order === 1 ? 'C-C' : order === 2 ? 'C=C' : 'C#C';
  return { length: MEAN_BOND_LENGTH[key]!, enthalpy: MEAN_BOND_ENTHALPY[key]! };
}

/* ------------------------------------------------------------------ */
/* Molekülorbitale zweiatomiger Moleküle                               */
/* ------------------------------------------------------------------ */

export type MoId = 'sigma1s' | 'sigma1s*' | 'sigma2s' | 'sigma2s*' | 'pi2p' | 'sigma2p' | 'pi2p*' | 'sigma2p*';

export interface MoLevel {
  id: MoId;
  /** Anzeige, z. B. „σ*2s“ */
  label: string;
  bonding: boolean;
  /** Zahl der Orbitale (π: 2) */
  degeneracy: number;
}

export const MO_DEF: Record<MoId, MoLevel> = {
  sigma1s: { id: 'sigma1s', label: 'σ1s', bonding: true, degeneracy: 1 },
  'sigma1s*': { id: 'sigma1s*', label: 'σ*1s', bonding: false, degeneracy: 1 },
  sigma2s: { id: 'sigma2s', label: 'σ2s', bonding: true, degeneracy: 1 },
  'sigma2s*': { id: 'sigma2s*', label: 'σ*2s', bonding: false, degeneracy: 1 },
  pi2p: { id: 'pi2p', label: 'π2p', bonding: true, degeneracy: 2 },
  sigma2p: { id: 'sigma2p', label: 'σ2p', bonding: true, degeneracy: 1 },
  'pi2p*': { id: 'pi2p*', label: 'π*2p', bonding: false, degeneracy: 2 },
  'sigma2p*': { id: 'sigma2p*', label: 'σ*2p', bonding: false, degeneracy: 1 },
};

export type DiatomicId = 'h2p' | 'h2' | 'he2p' | 'he2' | 'li2' | 'be2' | 'b2' | 'c2' | 'n2' | 'o2p' | 'o2' | 'o2m' | 'o22m' | 'f2' | 'ne2';

export interface Diatomic {
  id: DiatomicId;
  /** Formel mit Unterstrich und Ladung */
  formula: string;
  element: string;
  /** Ordnungszahl des Elements */
  z: number;
  charge: number;
  /** Messwerte, falls vorhanden: Bindungslänge (pm), Bindungsenthalpie (kJ/mol) */
  length?: number;
  enthalpy?: number;
  note: Text;
}

export const DIATOMICS: Record<DiatomicId, Diatomic> = {
  h2p: { id: 'h2p', formula: 'H_2⁺', element: 'H', z: 1, charge: 1, length: 106, note: L('Ein einziges Elektron hält zwei Protonen zusammen (in Gasentladungen).', 'A single electron holds two protons together (in gas discharges).') },
  h2: { id: 'h2', formula: 'H_2', element: 'H', z: 1, charge: 0, length: MEAN_BOND_LENGTH['H-H'], enthalpy: MEAN_BOND_ENTHALPY['H-H'], note: L('Zwei Elektronen im bindenden σ1s-Orbital.', 'Two electrons in the bonding σ1s orbital.') },
  he2p: { id: 'he2p', formula: 'He_2⁺', element: 'He', z: 2, charge: 1, length: 108, note: L('Existiert nur kurz in Gasentladungen.', 'Exists only briefly in gas discharges.') },
  he2: { id: 'he2', formula: 'He_2', element: 'He', z: 2, charge: 0, note: L('Bindende und antibindende Elektronen heben sich auf: Helium bildet kein He₂.', 'Bonding and antibonding electrons cancel: helium does not form He₂.') },
  li2: { id: 'li2', formula: 'Li_2', element: 'Li', z: 3, charge: 0, length: 267, note: L('Gibt es im Lithiumdampf.', 'Exists in lithium vapour.') },
  be2: { id: 'be2', formula: 'Be_2', element: 'Be', z: 4, charge: 0, note: L('Bindungsordnung 0: kein stabiles Molekül.', 'Bond order 0: no stable molecule.') },
  b2: { id: 'b2', formula: 'B_2', element: 'B', z: 5, charge: 0, length: 159, note: L('Paramagnetisch: Die zwei π-Elektronen sind ungepaart (π liegt hier unter σ2p).', 'Paramagnetic: the two π electrons are unpaired (here π lies below σ2p).') },
  c2: { id: 'c2', formula: 'C_2', element: 'C', z: 6, charge: 0, length: 124, note: L('Kommt in Flammen und Kometen vor (Swan-Banden).', 'Occurs in flames and comets (Swan bands).') },
  n2: {
    id: 'n2',
    formula: 'N_2',
    element: 'N',
    z: 7,
    charge: 0,
    length: MEAN_BOND_LENGTH['N#N'],
    enthalpy: MEAN_BOND_ENTHALPY['N#N'],
    note: L('Dreifachbindung, sehr stabil und reaktionsträge. Alle Elektronen gepaart.', 'Triple bond, very stable and unreactive. All electrons paired.'),
  },
  o2p: { id: 'o2p', formula: 'O_2⁺', element: 'O', z: 8, charge: 1, length: 112, note: L('Ein antibindendes Elektron weniger: stärkere Bindung als in O₂.', 'One antibonding electron fewer: stronger bond than in O₂.') },
  o2: {
    id: 'o2',
    formula: 'O_2',
    element: 'O',
    z: 8,
    charge: 0,
    length: MEAN_BOND_LENGTH['O=O'],
    enthalpy: MEAN_BOND_ENTHALPY['O=O'],
    note: L(
      'Zwei ungepaarte Elektronen in den π*-Orbitalen: Sauerstoff ist paramagnetisch. Flüssiger Sauerstoff bleibt zwischen den Polen eines Magneten hängen.',
      'Two unpaired electrons in the π* orbitals: oxygen is paramagnetic. Liquid oxygen sticks between the poles of a magnet.',
    ),
  },
  o2m: { id: 'o2m', formula: 'O_2⁻', element: 'O', z: 8, charge: -1, length: 133, note: L('Hyperoxid-Ion (z. B. in KO₂).', 'Superoxide ion (e.g. in KO₂).') },
  o22m: { id: 'o22m', formula: 'O_2²⁻', element: 'O', z: 8, charge: -2, length: 149, note: L('Peroxid-Ion (z. B. in Na₂O₂, H₂O₂): Einfachbindung.', 'Peroxide ion (e.g. in Na₂O₂, H₂O₂): single bond.') },
  f2: {
    id: 'f2',
    formula: 'F_2',
    element: 'F',
    z: 9,
    charge: 0,
    length: MEAN_BOND_LENGTH['F-F'],
    enthalpy: MEAN_BOND_ENTHALPY['F-F'],
    note: L('Einfachbindung, recht schwach – Fluor ist sehr reaktiv.', 'Single bond, rather weak – fluorine is very reactive.'),
  },
  ne2: { id: 'ne2', formula: 'Ne_2', element: 'Ne', z: 10, charge: 0, note: L('Bindungsordnung 0: Neon bleibt einatomig.', 'Bond order 0: neon stays monatomic.') },
};
export const DIATOMIC_IDS = Object.keys(DIATOMICS) as DiatomicId[];

/** Reihenfolge der MO-Niveaus: bis N₂ liegt π2p unter σ2p (s-p-Mischung), ab O₂ umgekehrt */
export function moOrder(d: Diatomic): MoId[] {
  if (d.z <= 2) return ['sigma1s', 'sigma1s*'];
  return d.z <= 7 ? ['sigma2s', 'sigma2s*', 'pi2p', 'sigma2p', 'pi2p*', 'sigma2p*'] : ['sigma2s', 'sigma2s*', 'sigma2p', 'pi2p', 'pi2p*', 'sigma2p*'];
}

/** Elektronen im gezeigten Schema (bei Li bis Ne nur die Valenzelektronen der 2. Schale) */
export function moElectrons(d: Diatomic): number {
  const per = d.z <= 2 ? d.z : d.z - 2;
  return 2 * per - d.charge;
}

export interface MoFilling {
  id: MoId;
  /** Elektronen je Orbital (bei π zwei Orbitale) */
  boxes: number[];
}

/** Besetzung der MOs nach Aufbau, Pauli und Hund */
export function moFilling(d: Diatomic): MoFilling[] {
  let left = moElectrons(d);
  return moOrder(d).map((id) => {
    const deg = MO_DEF[id].degeneracy;
    const take = Math.max(0, Math.min(left, 2 * deg));
    left -= take;
    return { id, boxes: hundBoxes(take, deg) };
  });
}

export interface MoSummary {
  bonding: number;
  antibonding: number;
  bondOrder: number;
  unpaired: number;
  paramagnetic: boolean;
  homo: MoId | null;
  lumo: MoId | null;
}

export function moSummary(d: Diatomic): MoSummary {
  const fill = moFilling(d);
  let bonding = 0;
  let antibonding = 0;
  let unpaired = 0;
  let homo: MoId | null = null;
  let lumo: MoId | null = null;
  for (const f of fill) {
    const e = f.boxes.reduce((s, b) => s + b, 0);
    if (MO_DEF[f.id].bonding) bonding += e;
    else antibonding += e;
    unpaired += f.boxes.filter((b) => b === 1).length;
    if (e > 0) homo = f.id;
  }
  for (const f of fill) {
    const e = f.boxes.reduce((s, b) => s + b, 0);
    if (e < 2 * MO_DEF[f.id].degeneracy && f.boxes.every((b) => b === 0)) {
      lumo = f.id;
      break;
    }
  }
  // halb besetzte Orbitale (O₂): HOMO und LUMO sind dasselbe Niveau
  if (lumo === null || (homo && fill.find((f) => f.id === homo)!.boxes.some((b) => b < 2))) {
    const h = fill.find((f) => f.id === homo);
    if (h && h.boxes.some((b) => b < 2)) lumo = homo;
  }
  return { bonding, antibonding, bondOrder: (bonding - antibonding) / 2, unpaired, paramagnetic: unpaired > 0, homo, lumo };
}

/**
 * Wellenfunktion entlang der Kernverbindungsachse für H₂-artige MOs aus zwei
 * 1s-Orbitalen im Abstand R: ψ± = (ψ_A ± ψ_B) / √(2(1 ± S)).
 */
export function moProfile(x: number, R: number, sign: 1 | -1): number {
  const a = Math.exp(-Math.abs(x + R / 2)) / SQ(PI);
  const b = Math.exp(-Math.abs(x - R / 2)) / SQ(PI);
  const S = overlap1s(R);
  return (a + sign * b) / SQ(2 * (1 + sign * S));
}

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export interface Task {
  level: 1 | 2;
  predict?: boolean;
  text: Text;
  choices?: Text[];
  /** richtige Zahl bzw. Nummer der richtigen Auswahl (1 …) */
  answer: number;
  tol?: number;
  solution: Text;
}

const TASKS: Task[] = [
  {
    level: 1,
    text: L('Wie viele 3d-Orbitale gibt es?', 'How many 3d orbitals are there?'),
    answer: 5,
    solution: L('Fünf: 3d_xy, 3d_xz, 3d_yz, 3d_{x²−y²} und 3d_z². Sie fassen zusammen 10 Elektronen.', 'Five: 3d_xy, 3d_xz, 3d_yz, 3d_{x²−y²} and 3d_z². Together they hold 10 electrons.'),
  },
  {
    level: 1,
    text: L('Wie viele Elektronen passen höchstens in die 2p-Unterschale?', 'What is the maximum number of electrons in the 2p subshell?'),
    answer: 6,
    solution: L('Drei p-Orbitale mit je zwei Elektronen (Pauli-Prinzip): 6.', 'Three p orbitals with two electrons each (Pauli principle): 6.'),
  },
  {
    level: 1,
    text: L('Wie viele ungepaarte Elektronen hat ein Stickstoffatom im Grundzustand?', 'How many unpaired electrons does a nitrogen atom have in the ground state?'),
    answer: 3,
    solution: L('N: 1s² 2s² 2p³. Nach der Hundschen Regel sitzen die drei 2p-Elektronen einzeln in den drei p-Kästchen: 3 ungepaarte.', 'N: 1s² 2s² 2p³. By Hund’s rule the three 2p electrons sit singly in the three p boxes: 3 unpaired.'),
  },
  {
    level: 1,
    text: L('Die 4s-Unterschale ist voll. Welche Unterschale wird als Nächstes besetzt?', 'The 4s subshell is full. Which subshell is filled next?'),
    choices: [L('4p', '4p'), L('3d', '3d'), L('4d', '4d')],
    answer: 2,
    solution: L('3d: Beim Besetzen liegt 3d energetisch zwischen 4s und 4p (Scandium bis Zink).', '3d: when filling, 3d lies between 4s and 4p in energy (scandium to zinc).'),
  },
  {
    level: 1,
    text: L('Wie viele Knotenebenen hat ein 2p-Orbital?', 'How many nodal planes does a 2p orbital have?'),
    answer: 1,
    solution: L('Eine: Sie geht durch den Kern und trennt die beiden Keulen (Winkelknoten l = 1).', 'One: it passes through the nucleus and separates the two lobes (angular nodes l = 1).'),
  },
  {
    level: 1,
    text: L('Wie ist das C-Atom im Methan hybridisiert?', 'How is the C atom in methane hybridised?'),
    choices: [L('sp', 'sp'), L('sp²', 'sp²'), L('sp³', 'sp³')],
    answer: 3,
    solution: L('sp³: vier gleichwertige Hybridorbitale für vier C–H-Bindungen, Tetraederwinkel 109,5°.', 'sp³: four equivalent hybrid orbitals for four C–H bonds, tetrahedral angle 109.5°.'),
  },
  {
    level: 1,
    predict: true,
    text: L('Vermute: Welchen Winkel bilden drei sp²-Hybridorbitale miteinander (in Grad)?', 'Predict: what angle do three sp² hybrid orbitals make with each other (in degrees)?'),
    answer: 120,
    solution: L('120°: Sie liegen in einer Ebene und verteilen sich gleichmäßig (trigonal-planar).', '120°: they lie in one plane and spread evenly (trigonal planar).'),
  },
  {
    level: 1,
    text: L('Wie viele π-Bindungen enthält ein Ethin-Molekül (HC≡CH)?', 'How many π bonds does an ethyne molecule (HC≡CH) contain?'),
    answer: 2,
    solution: L('Zwei: Die Dreifachbindung besteht aus einer σ- und zwei π-Bindungen.', 'Two: the triple bond consists of one σ and two π bonds.'),
  },
  {
    level: 2,
    text: L('Wie viele ungepaarte Elektronen hat ein Eisenatom (Z = 26) im Grundzustand?', 'How many unpaired electrons does an iron atom (Z = 26) have in the ground state?'),
    answer: 4,
    solution: L('Fe: [Ar] 3d⁶ 4s². Fünf 3d-Kästchen: eines doppelt, vier einfach besetzt – 4 ungepaarte Elektronen.', 'Fe: [Ar] 3d⁶ 4s². Five 3d boxes: one doubly, four singly occupied – 4 unpaired electrons.'),
  },
  {
    level: 2,
    text: L('Welche Elektronenkonfiguration hat das Fe²⁺-Ion?', 'What is the electron configuration of the Fe²⁺ ion?'),
    choices: [L('[Ar] 3d⁴ 4s²', '[Ar] 3d⁴ 4s²'), L('[Ar] 3d⁶', '[Ar] 3d⁶'), L('[Ar] 3d⁵ 4s¹', '[Ar] 3d⁵ 4s¹')],
    answer: 2,
    solution: L('[Ar] 3d⁶: Kationen der Nebengruppe geben zuerst die 4s-Elektronen ab.', '[Ar] 3d⁶: transition metal cations lose the 4s electrons first.'),
  },
  {
    level: 2,
    text: L('Wie viele ungepaarte Elektronen hat ein Chromatom (Z = 24)?', 'How many unpaired electrons does a chromium atom (Z = 24) have?'),
    answer: 6,
    solution: L('Cr ist eine Ausnahme: [Ar] 3d⁵ 4s¹ statt 3d⁴ 4s². Fünf einzelne 3d-Elektronen und ein 4s-Elektron: 6.', 'Cr is an exception: [Ar] 3d⁵ 4s¹ instead of 3d⁴ 4s². Five single 3d electrons and one 4s electron: 6.'),
  },
  {
    level: 2,
    text: L('Wie viele Knotenkugeln (radiale Knoten) hat ein 3s-Orbital?', 'How many nodal spheres (radial nodes) does a 3s orbital have?'),
    answer: 2,
    solution: L('n − l − 1 = 3 − 0 − 1 = 2 (bei etwa 1,9 a₀ und 7,1 a₀).', 'n − l − 1 = 3 − 0 − 1 = 2 (at about 1.9 a₀ and 7.1 a₀).'),
  },
  {
    level: 2,
    text: L('Berechne die Bindungsordnung von O₂ aus dem MO-Schema.', 'Calculate the bond order of O₂ from the MO diagram.'),
    answer: 2,
    solution: L('Valenzelektronen: 8 bindend, 4 antibindend. (8 − 4) / 2 = 2.', 'Valence electrons: 8 bonding, 4 antibonding. (8 − 4) / 2 = 2.'),
  },
  {
    level: 2,
    predict: true,
    text: L('Vermute: Wie viele ungepaarte Elektronen hat ein O₂-Molekül?', 'Predict: how many unpaired electrons does an O₂ molecule have?'),
    answer: 2,
    solution: L('Zwei: Die beiden π*-Orbitale sind nach der Hundschen Regel je einfach besetzt. Deshalb ist Sauerstoff paramagnetisch – die Valenzstrichformel O=O zeigt das nicht.', 'Two: by Hund’s rule the two π* orbitals each hold one electron. That is why oxygen is paramagnetic – the Lewis formula O=O does not show this.'),
  },
  {
    level: 2,
    text: L('Welches Orbital ist das HOMO von N₂?', 'Which orbital is the HOMO of N₂?'),
    choices: [L('π2p', 'π2p'), L('σ2p', 'σ2p'), L('π*2p', 'π*2p')],
    answer: 2,
    solution: L('σ2p: Bei N₂ liegt σ2p über π2p. Es ist das höchste besetzte Orbital.', 'σ2p: in N₂, σ2p lies above π2p. It is the highest occupied orbital.'),
  },
  {
    level: 2,
    text: L(
      'Mittlere Bindungsenthalpien: C=C 612 kJ/mol, C–C 348 kJ/mol. Schätze die Bindungsenthalpie der π-Bindung (in kJ/mol).',
      'Mean bond enthalpies: C=C 612 kJ/mol, C–C 348 kJ/mol. Estimate the bond enthalpy of the π bond (in kJ/mol).',
    ),
    answer: 264,
    tol: 5,
    solution: L('612 − 348 = 264 kJ/mol. Die π-Bindung ist schwächer als die σ-Bindung, weil die Orbitale nur seitlich überlappen.', '612 − 348 = 264 kJ/mol. The π bond is weaker than the σ bond because the orbitals only overlap sideways.'),
  },
];

export const TASK_COUNT = TASKS.length;

export function makeTask(n: number): Task {
  const i = (((Math.round(n) - 1) % TASKS.length) + TASKS.length) % TASKS.length;
  return TASKS[i]!;
}

/** Zahl aus der Eingabe (Komma oder Punkt, Minuszeichen auch als „−“) */
export function parseAnswer(s: string): number | null {
  const t = s.trim().replace(',', '.').replace('−', '-').replace(/^\+/, '').replace(/\s*(°|kJ\/mol)$/, '');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: Task, input: string): boolean | null {
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= (task.tol ?? 1e-9);
}
