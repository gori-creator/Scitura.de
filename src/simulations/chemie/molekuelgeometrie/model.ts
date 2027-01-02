/**
 * Rechenlogik für „Molekülgeometrie (EPA-Modell)“.
 *
 * Teilchen mit Zentralatom, Liganden (Bindungsordnung) und freien Elektronenpaaren,
 * daraus Zahl der Elektronenpaarbereiche, Grundanordnung, Molekülgestalt und
 * 3D-Richtungen der Bindungen. Dazu eine einfache Abstoßungsrechnung von Punkten
 * auf einer Kugel (Ansicht „Abstoßung“) und die Übungsaufgaben.
 */

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Vektoren                                                            */
/* ------------------------------------------------------------------ */

export type Vec = [number, number, number];

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: Vec): number => Math.hypot(a[0], a[1], a[2]);
export function unit(a: Vec): Vec {
  const n = norm(a);
  return n > 1e-12 ? scale(a, 1 / n) : [0, 0, 1];
}

/** Winkel zwischen zwei Richtungen in Grad */
export function angleDeg(a: Vec, b: Vec): number {
  const c = dot(unit(a), unit(b));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** Drehung: erst um die senkrechte Achse (yaw), dann um die waagrechte (pitch); Bogenmaß */
export function rotate(v: Vec, yaw: number, pitch: number): Vec {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = v[1] * cp - z1 * sp;
  const z2 = v[1] * sp + z1 * cp;
  return [x1, y2, z2];
}

/** Tetraederwinkel arccos(−1/3) in Grad */
export const TETRA = (Math.acos(-1 / 3) * 180) / Math.PI;

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

export type BondOrder = 1 | 2 | 3;

export interface Ligand {
  el: string;
  order: BondOrder;
  /** freie Elektronenpaare am Liganden (für die Valenzstrichformel) */
  lp: number;
}

export interface Species {
  id: SpeciesId;
  /** Formel mit `_n`-Indizes und Ladung (z. B. `NH_4^+`) */
  f: string;
  name: Loc;
  center: string;
  ligands: Ligand[];
  /** freie Elektronenpaare am Zentralatom */
  lp: number;
  /** Ladung des Teilchens */
  charge: number;
  /** gemessener Bindungswinkel in Grad (zwischen gleichen Liganden); null bei nur einem Liganden */
  angle: number | null;
  /** Bemerkung (Besonderheit, Modellgrenze) */
  note?: Loc;
}

export const SPECIES_IDS = ['ch4', 'nh3', 'h2o', 'hf', 'co2', 'hcn', 'becl2', 'bf3', 'ch2o', 'so2', 'ccl4', 'nh4', 'h2s'] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

const H: Ligand = { el: 'H', order: 1, lp: 0 };
const lig = (el: string, order: BondOrder, lp: number): Ligand => ({ el, order, lp });

export const SPECIES: Readonly<Record<SpeciesId, Species>> = {
  ch4: { id: 'ch4', f: 'CH_4', name: L('Methan', 'methane'), center: 'C', ligands: [H, H, H, H], lp: 0, charge: 0, angle: TETRA },
  nh3: {
    id: 'nh3',
    f: 'NH_3',
    name: L('Ammoniak', 'ammonia'),
    center: 'N',
    ligands: [H, H, H],
    lp: 1,
    charge: 0,
    angle: 107,
    note: L('Das freie Elektronenpaar drückt die N–H-Bindungen etwas zusammen.', 'The lone pair pushes the N–H bonds slightly together.'),
  },
  h2o: {
    id: 'h2o',
    f: 'H_2O',
    name: L('Wasser', 'water'),
    center: 'O',
    ligands: [H, H],
    lp: 2,
    charge: 0,
    angle: 104.5,
    note: L('Zwei freie Elektronenpaare: Der Winkel wird noch kleiner als bei NH₃.', 'Two lone pairs: the angle becomes even smaller than in NH₃.'),
  },
  hf: {
    id: 'hf',
    f: 'HF',
    name: L('Fluorwasserstoff', 'hydrogen fluoride'),
    center: 'F',
    ligands: [H],
    lp: 3,
    charge: 0,
    angle: null,
    note: L(
      'Zwei Atome liegen immer auf einer Linie – trotz tetraedrischer Anordnung der Elektronenpaare.',
      'Two atoms always lie on a line – even though the electron pairs are arranged tetrahedrally.',
    ),
  },
  co2: {
    id: 'co2',
    f: 'CO_2',
    name: L('Kohlenstoffdioxid', 'carbon dioxide'),
    center: 'C',
    ligands: [lig('O', 2, 2), lig('O', 2, 2)],
    lp: 0,
    charge: 0,
    angle: 180,
    note: L('Jede Doppelbindung zählt als ein Bereich: zwei Bereiche, also linear.', 'Each double bond counts as one domain: two domains, so linear.'),
  },
  hcn: {
    id: 'hcn',
    f: 'HCN',
    name: L('Blausäure', 'hydrogen cyanide'),
    center: 'C',
    ligands: [H, lig('N', 3, 1)],
    lp: 0,
    charge: 0,
    angle: 180,
    note: L('Einfach- und Dreifachbindung: zwei Bereiche, linear.', 'Single and triple bond: two domains, linear.'),
  },
  becl2: {
    id: 'becl2',
    f: 'BeCl_2',
    name: L('Berylliumchlorid (Gas)', 'beryllium chloride (gas)'),
    center: 'Be',
    ligands: [lig('Cl', 1, 3), lig('Cl', 1, 3)],
    lp: 0,
    charge: 0,
    angle: 180,
    note: L('Beryllium hat nur zwei Elektronenpaare – kein Oktett. Als Feststoff bildet es Ketten.', 'Beryllium has only two electron pairs – no octet. As a solid it forms chains.'),
  },
  bf3: {
    id: 'bf3',
    f: 'BF_3',
    name: L('Bortrifluorid', 'boron trifluoride'),
    center: 'B',
    ligands: [lig('F', 1, 3), lig('F', 1, 3), lig('F', 1, 3)],
    lp: 0,
    charge: 0,
    angle: 120,
    note: L('Bor hat nur drei Elektronenpaare: trigonal-planar, alle Atome in einer Ebene.', 'Boron has only three electron pairs: trigonal planar, all atoms in one plane.'),
  },
  ch2o: {
    id: 'ch2o',
    f: 'CH_2O',
    name: L('Methanal (Formaldehyd)', 'methanal (formaldehyde)'),
    center: 'C',
    ligands: [lig('O', 2, 2), H, H],
    lp: 0,
    charge: 0,
    angle: 116.5,
    note: L('Die Doppelbindung braucht mehr Platz: H–C–H etwas kleiner als 120°.', 'The double bond needs more room: H–C–H slightly less than 120°.'),
  },
  so2: {
    id: 'so2',
    f: 'SO_2',
    name: L('Schwefeldioxid', 'sulfur dioxide'),
    center: 'S',
    ligands: [lig('O', 2, 2), lig('O', 2, 2)],
    lp: 1,
    charge: 0,
    angle: 119,
    note: L('Zwei Doppelbindungen und ein freies Paar: drei Bereiche, gewinkelt.', 'Two double bonds and one lone pair: three domains, bent.'),
  },
  ccl4: {
    id: 'ccl4',
    f: 'CCl_4',
    name: L('Tetrachlormethan', 'tetrachloromethane'),
    center: 'C',
    ligands: [lig('Cl', 1, 3), lig('Cl', 1, 3), lig('Cl', 1, 3), lig('Cl', 1, 3)],
    lp: 0,
    charge: 0,
    angle: TETRA,
  },
  nh4: {
    id: 'nh4',
    f: 'NH_4^+',
    name: L('Ammonium-Ion', 'ammonium ion'),
    center: 'N',
    ligands: [H, H, H, H],
    lp: 0,
    charge: 1,
    angle: TETRA,
    note: L('Aus NH₃ wird mit H⁺ das Ammonium-Ion: Das freie Paar wird zur Bindung – jetzt tetraedrisch.', 'NH₃ plus H⁺ gives the ammonium ion: the lone pair becomes a bond – now tetrahedral.'),
  },
  h2s: {
    id: 'h2s',
    f: 'H_2S',
    name: L('Schwefelwasserstoff', 'hydrogen sulfide'),
    center: 'S',
    ligands: [H, H],
    lp: 2,
    charge: 0,
    angle: 92,
    note: L('Modellgrenze: Das EPA-Modell sagt „kleiner als 109,5°“, gemessen sind nur 92°.', 'Limit of the model: VSEPR predicts “less than 109.5°”, the measured value is only 92°.'),
  },
};

/** Formel ohne Unterstriche und Ladungszeichen-Markup (`NH_4^+` → `NH4+`) */
export const plain = (f: string): string => f.replace(/[_^]/g, '');

/** Formel mit tiefgestellten Ziffern und hochgestellter Ladung (`NH_4^+` → `NH₄⁺`) */
export function pretty(f: string): string {
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  return f
    .replace(/_(\d+)/g, (_, d: string) => [...d].map((c) => SUB[Number(c)]).join(''))
    .replace(/\^\+/g, '⁺')
    .replace(/\^-/g, '⁻');
}

/* ------------------------------------------------------------------ */
/* EPA-Auswertung                                                      */
/* ------------------------------------------------------------------ */

export type Arrangement = 'linear' | 'trigonal' | 'tetra' | 'tbp' | 'okta';
export type Shape = 'linear' | 'trigonal' | 'tetra' | 'pyramidal' | 'bent' | 'diatomic' | 'tbp' | 'seesaw' | 'tshape' | 'okta' | 'squarepyr' | 'squareplanar';

export const ARRANGEMENT_NAMES: Readonly<Record<Arrangement, Loc>> = {
  linear: L('linear', 'linear'),
  trigonal: L('trigonal-planar', 'trigonal planar'),
  tetra: L('tetraedrisch', 'tetrahedral'),
  tbp: L('trigonal-bipyramidal', 'trigonal bipyramidal'),
  okta: L('oktaedrisch', 'octahedral'),
};

export const SHAPE_NAMES: Readonly<Record<Shape, Loc>> = {
  linear: L('linear', 'linear'),
  trigonal: L('trigonal-planar', 'trigonal planar'),
  tetra: L('tetraedrisch', 'tetrahedral'),
  pyramidal: L('trigonal-pyramidal', 'trigonal pyramidal'),
  bent: L('gewinkelt', 'bent'),
  diatomic: L('linear (zweiatomig)', 'linear (diatomic)'),
  tbp: L('trigonal-bipyramidal', 'trigonal bipyramidal'),
  seesaw: L('wippenförmig', 'see-saw'),
  tshape: L('T-förmig', 'T-shaped'),
  okta: L('oktaedrisch', 'octahedral'),
  squarepyr: L('quadratisch-pyramidal', 'square pyramidal'),
  squareplanar: L('quadratisch-planar', 'square planar'),
};

/** Idealer Winkel der Grundanordnung in Grad */
export const IDEAL_ANGLE: Readonly<Record<Arrangement, number>> = { linear: 180, trigonal: 120, tetra: TETRA, tbp: 90, okta: 90 };

/** Grundanordnung aus der Zahl der Elektronenpaarbereiche */
export function arrangementOf(domains: number): Arrangement {
  if (domains <= 2) return 'linear';
  if (domains === 3) return 'trigonal';
  if (domains === 4) return 'tetra';
  if (domains === 5) return 'tbp';
  return 'okta';
}

/** Molekülgestalt aus bindenden Bereichen (X) und freien Paaren (E) */
export function shapeOf(x: number, e: number): Shape {
  const n = x + e;
  if (x === 1) return 'diatomic';
  if (n === 2) return 'linear';
  if (n === 3) return e === 0 ? 'trigonal' : 'bent';
  if (n === 4) return e === 0 ? 'tetra' : e === 1 ? 'pyramidal' : 'bent';
  if (n === 5) return e === 0 ? 'tbp' : e === 1 ? 'seesaw' : e === 2 ? 'tshape' : 'linear';
  return e === 0 ? 'okta' : e === 1 ? 'squarepyr' : e === 2 ? 'squareplanar' : e === 3 ? 'tshape' : 'linear';
}

export interface Analysis {
  /** bindende Bereiche (je Ligand einer, egal welche Bindungsordnung) */
  x: number;
  /** freie Elektronenpaare am Zentralatom */
  e: number;
  domains: number;
  /** Elektronenpaare insgesamt (Mehrfachbindung zählt mehrfach) – zum Vergleich */
  pairs: number;
  arrangement: Arrangement;
  shape: Shape;
  /** Kurzschreibweise AXₙEₘ */
  axe: string;
  /** Elektronen um das Zentralatom (Oktett-Prüfung) */
  electrons: number;
}

export function analyse(s: Species): Analysis {
  const x = s.ligands.length;
  const e = s.lp;
  const pairs = s.ligands.reduce((acc, l) => acc + l.order, 0) + e;
  const domains = x + e;
  return { x, e, domains, pairs, arrangement: arrangementOf(domains), shape: shapeOf(x, e), axe: axeText(x, e), electrons: 2 * pairs };
}

export function axeText(x: number, e: number): string {
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const n = (k: number) => (k === 1 ? '' : SUB[k]!);
  return `AX${n(x)}${e ? `E${n(e)}` : ''}`;
}

/** Valenzelektronen eines Hauptgruppenelements (für die Elektronenbilanz der Formel) */
export const VALENCE: Readonly<Record<string, number>> = { H: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, S: 6, Cl: 7 };

/** Elektronen in der Valenzstrichformel (Bindungen + freie Paare, je 2) */
export function lewisElectrons(s: Species): number {
  const bonds = s.ligands.reduce((acc, l) => acc + l.order, 0);
  const lps = s.lp + s.ligands.reduce((acc, l) => acc + l.lp, 0);
  return 2 * (bonds + lps);
}

/** Valenzelektronen aus den Atomen minus Ladung */
export function valenceElectrons(s: Species): number {
  return VALENCE[s.center]! + s.ligands.reduce((acc, l) => acc + VALENCE[l.el]!, 0) - s.charge;
}

/* ------------------------------------------------------------------ */
/* 3D-Richtungen                                                       */
/* ------------------------------------------------------------------ */

export interface Domain {
  /** Ligand-Index oder −1 für ein freies Paar */
  ligand: number;
  dir: Vec;
}

const deg = (d: number) => (d * Math.PI) / 180;

/** Drei Richtungen mit Polwinkel α zur Achse `axis` (±y), 120° versetzt */
function cone3(theta: number, axisSign: 1 | -1, phase = 0): Vec[] {
  const c = Math.sqrt(Math.max(0, (2 * Math.cos(deg(theta)) + 1) / 3));
  const s = Math.sqrt(1 - c * c);
  return [0, 1, 2].map((i) => {
    const phi = phase + (i * 2 * Math.PI) / 3;
    return [s * Math.cos(phi), axisSign * c, s * Math.sin(phi)] as Vec;
  });
}

/** Zwei Richtungen in der Ebene `plane` ('xy' oder 'zy'), symmetrisch zur Achse ±y mit Öffnungswinkel θ */
function pair2(theta: number, axisSign: 1 | -1, plane: 'xy' | 'zy'): Vec[] {
  const h = deg(theta / 2);
  const a = Math.sin(h);
  const b = axisSign * Math.cos(h);
  return plane === 'xy'
    ? [
        [-a, b, 0],
        [a, b, 0],
      ]
    : [
        [0, b, -a],
        [0, b, a],
      ];
}

/**
 * Richtungen aller Elektronenpaarbereiche eines Teilchens (Einheitsvektoren).
 * Liganden zeigen nach unten (−y), freie Paare nach oben (+y); der gemessene
 * Winkel zwischen gleichen Liganden wird eingehalten.
 */
export function domainDirections(s: Species): Domain[] {
  const a = analyse(s);
  const th = s.angle ?? IDEAL_ANGLE[a.arrangement];
  const L_ = (dirs: Vec[], from = 0): Domain[] => dirs.map((d, i) => ({ ligand: from + i, dir: unit(d) }));
  const E = (dirs: Vec[]): Domain[] => dirs.map((d) => ({ ligand: -1, dir: unit(d) }));
  const key = `${a.x}${a.e}`;
  switch (key) {
    case '20':
      return L_([
        [-1, 0, 0],
        [1, 0, 0],
      ]);
    case '30': {
      // Ligand 0 oben, Liganden 1 und 2 unten mit Winkel θ
      return [...L_([[0, 1, 0]]), ...L_(pair2(th, -1, 'xy'), 1)];
    }
    case '21':
      return [...L_(pair2(th, -1, 'xy')), ...E([[0, 1, 0]])];
    case '40': {
      const t = 1 / Math.sqrt(3);
      return L_([
        [t, -t, t],
        [-t, -t, -t],
        [-t, t, t],
        [t, t, -t],
      ]).map((d) => ({ ...d, dir: unit(d.dir) }));
    }
    case '31':
      return [...L_(cone3(th, -1, Math.PI / 6)), ...E([[0, 1, 0]])];
    case '22':
      return [...L_(pair2(th, -1, 'xy')), ...E(pair2(TETRA, 1, 'zy'))];
    case '13':
      return [...L_([[0, -1, 0]]), ...E(cone3(TETRA, 1, Math.PI / 6))];
    case '10':
      return L_([[0, -1, 0]]);
    default:
      throw new Error(`Keine Geometrie für ${s.id}`);
  }
}

/** Bindungslänge (Modelleinheiten) aus den Kovalenzradien, Mehrfachbindungen kürzer */
export const COV_RADIUS: Readonly<Record<string, number>> = { H: 31, Be: 96, B: 84, C: 76, N: 71, O: 66, F: 57, S: 105, Cl: 102 };

export function bondLength(center: string, l: Ligand): number {
  const f = l.order === 1 ? 1 : l.order === 2 ? 0.87 : 0.78;
  return ((COV_RADIUS[center]! + COV_RADIUS[l.el]!) / 110) * f;
}

/** Atom im 3D-Modell */
export interface Atom3 {
  el: string;
  pos: Vec;
  /** Index des Liganden oder −1 für das Zentralatom */
  ligand: number;
}

/** Atome eines Teilchens mit Positionen (Zentralatom im Ursprung) */
export function atoms3(s: Species): Atom3[] {
  const out: Atom3[] = [{ el: s.center, pos: [0, 0, 0], ligand: -1 }];
  for (const d of domainDirections(s)) {
    if (d.ligand < 0) continue;
    const l = s.ligands[d.ligand]!;
    out.push({ el: l.el, pos: scale(d.dir, bondLength(s.center, l)), ligand: d.ligand });
  }
  return out;
}

/** Winkel zwischen zwei Liganden (Grad); bei CH₂O die beiden H */
export function ligandAngle(s: Species): number | null {
  const ds = domainDirections(s).filter((d) => d.ligand >= 0);
  if (ds.length < 2) return null;
  // gleiche Liganden bevorzugen
  for (let i = 0; i < ds.length; i++)
    for (let j = i + 1; j < ds.length; j++) {
      const a = s.ligands[ds[i]!.ligand]!;
      const b = s.ligands[ds[j]!.ligand]!;
      if (a.el === b.el && a.order === b.order) return angleDeg(ds[i]!.dir, ds[j]!.dir);
    }
  return angleDeg(ds[0]!.dir, ds[1]!.dir);
}

/** Paar von Liganden, deren Winkel angezeigt wird */
export function anglePair(s: Species): [number, number] | null {
  const n = s.ligands.length;
  if (n < 2) return null;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = s.ligands[i]!;
      const b = s.ligands[j]!;
      if (a.el === b.el && a.order === b.order) return [i, j];
    }
  return [0, 1];
}

/** Liegen alle Atome in einer Ebene? (planar) */
export function isPlanar(s: Species): boolean {
  const at = atoms3(s);
  if (at.length <= 3) return true;
  const p = at.map((a) => a.pos);
  const nrm = cross(sub(p[1]!, p[0]!), sub(p[2]!, p[0]!));
  if (norm(nrm) < 1e-9) return true;
  const u = unit(nrm);
  return p.every((q) => Math.abs(dot(sub(q, p[0]!), u)) < 1e-6);
}

/* ------------------------------------------------------------------ */
/* Abstoßung auf der Kugel                                             */
/* ------------------------------------------------------------------ */

/**
 * Gewichte der Abstoßung: bindend–bindend, bindend–frei, frei–frei. So gewählt, dass
 * sich ungefähr die Winkel von NH₃ (107°) und H₂O (104,5°) ergeben – ein Modell, keine Rechnung
 * aus den Elektronen.
 */
export const REPULSION = { bb: 1, be: 1.2, ee: 1.3 } as const;

export interface RepState {
  /** Punkte auf der Einheitskugel */
  p: Vec[];
  /** true = freies Elektronenpaar */
  lone: boolean[];
  /** Verlauf der Abstoßungsenergie */
  energy: number[];
  steps: number;
}

/** Pseudozufall mit Startwert */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Startlage: n Punkte zufällig auf der Kugel, aber alle in einer Halbkugel nahe
 * beieinander – so sieht man, wie sie auseinanderlaufen. Freie Paare zuerst.
 */
/** Höchstzahl freier Paare in der Abstoßungs-Ansicht (5 und 6 Bereiche nur als Ausblick ohne freie Paare) */
export const maxLone = (n: number): number => (n <= 4 ? n - 1 : 0);

export function repStart(n: number, e: number, seed = 1): RepState {
  e = Math.max(0, Math.min(maxLone(n), e));
  const r = rng(seed * 101 + n * 7 + e);
  const p: Vec[] = [];
  for (let i = 0; i < n; i++) {
    const phi = r() * 2 * Math.PI;
    const ct = 0.55 + 0.4 * r();
    const st = Math.sqrt(1 - ct * ct);
    p.push(unit([st * Math.cos(phi), ct, st * Math.sin(phi)]));
  }
  const lone = p.map((_, i) => i < e);
  const st: RepState = { p, lone, energy: [], steps: 0 };
  st.energy.push(repEnergy(st));
  return st;
}

const weight = (a: boolean, b: boolean) => (a && b ? REPULSION.ee : a || b ? REPULSION.be : REPULSION.bb);

/** Abstoßungsenergie Σ w / d */
export function repEnergy(st: Pick<RepState, 'p' | 'lone'>): number {
  let E = 0;
  for (let i = 0; i < st.p.length; i++) for (let j = i + 1; j < st.p.length; j++) E += weight(st.lone[i]!, st.lone[j]!) / Math.max(1e-6, norm(sub(st.p[i]!, st.p[j]!)));
  return E;
}

/** Ein Schritt: Kräfte ~ w / d², nur tangential, dann zurück auf die Kugel */
export function repStep(st: RepState, h = 0.04): void {
  const n = st.p.length;
  const F: Vec[] = st.p.map(() => [0, 0, 0]);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = sub(st.p[i]!, st.p[j]!);
      const r = Math.max(0.05, norm(d));
      const f = scale(d, weight(st.lone[i]!, st.lone[j]!) / (r * r * r));
      F[i] = add(F[i]!, f);
      F[j] = sub(F[j]!, f);
    }
  for (let i = 0; i < n; i++) {
    const p = st.p[i]!;
    const tang = sub(F[i]!, scale(p, dot(F[i]!, p)));
    // Schritt begrenzen (stabil auch bei engen Startlagen)
    const m = norm(tang);
    const lim = m * h > 0.15 ? 0.15 / (m * h) : 1;
    st.p[i] = unit(add(p, scale(tang, h * lim)));
  }
  st.steps += 1;
  st.energy.push(repEnergy(st));
  if (st.energy.length > 400) st.energy.splice(0, st.energy.length - 400);
}

/** So lange rechnen, bis sich nichts mehr ändert (für Tests und „Endlage zeigen“) */
export function repRelax(st: RepState, maxSteps = 4000): RepState {
  for (let k = 0; k < maxSteps; k++) {
    const before = st.energy[st.energy.length - 1]!;
    repStep(st);
    if (k > 50 && Math.abs(before - st.energy[st.energy.length - 1]!) < 1e-10) break;
  }
  return st;
}

/** Kleinster Winkel zwischen zwei bindenden Bereichen (Grad); null bei weniger als zwei */
export function repBondAngle(st: Pick<RepState, 'p' | 'lone'>): number | null {
  let best: number | null = null;
  for (let i = 0; i < st.p.length; i++)
    for (let j = i + 1; j < st.p.length; j++) {
      if (st.lone[i] || st.lone[j]) continue;
      const a = angleDeg(st.p[i]!, st.p[j]!);
      if (best === null || a < best) best = a;
    }
  return best;
}

/** Kleinster Winkel zwischen beliebigen Bereichen (Grad) */
export function repMinAngle(st: Pick<RepState, 'p'>): number {
  let best = 180;
  for (let i = 0; i < st.p.length; i++) for (let j = i + 1; j < st.p.length; j++) best = Math.min(best, angleDeg(st.p[i]!, st.p[j]!));
  return best;
}

/* ------------------------------------------------------------------ */
/* Vergleichsreihen                                                    */
/* ------------------------------------------------------------------ */

export const ROW_IDS = ['cnh', 'bereiche', 'mehrfach', 'grenze', 'ion'] as const;
export type RowId = (typeof ROW_IDS)[number];

export interface Row {
  id: RowId;
  name: Loc;
  items: SpeciesId[];
  lesson: Loc;
}

export const ROWS: Readonly<Record<RowId, Row>> = {
  cnh: {
    id: 'cnh',
    name: L('CH₄ · NH₃ · H₂O', 'CH₄ · NH₃ · H₂O'),
    items: ['ch4', 'nh3', 'h2o'],
    lesson: L(
      'Immer vier Bereiche, tetraedrisch angeordnet. Je mehr freie Paare, desto kleiner der Winkel: 109,5° > 107° > 104,5°.',
      'Always four domains, arranged tetrahedrally. The more lone pairs, the smaller the angle: 109.5° > 107° > 104.5°.',
    ),
  },
  bereiche: {
    id: 'bereiche',
    name: L('2, 3, 4 Bereiche', '2, 3, 4 domains'),
    items: ['co2', 'bf3', 'ch4'],
    lesson: L('Zwei Bereiche: linear (180°). Drei: trigonal-planar (120°). Vier: tetraedrisch (109,5°).', 'Two domains: linear (180°). Three: trigonal planar (120°). Four: tetrahedral (109.5°).'),
  },
  mehrfach: {
    id: 'mehrfach',
    name: L('Mehrfachbindungen', 'Multiple bonds'),
    items: ['co2', 'hcn', 'ch2o'],
    lesson: L('Eine Doppel- oder Dreifachbindung zählt als ein Bereich.', 'A double or triple bond counts as one domain.'),
  },
  grenze: {
    id: 'grenze',
    name: L('H₂O · H₂S: Modellgrenze', 'H₂O · H₂S: limit of the model'),
    items: ['h2o', 'h2s', 'nh3'],
    lesson: L(
      'Gleiche Gestalt (gewinkelt), aber H₂S hat nur 92°. Das EPA-Modell sagt die Gestalt richtig voraus, den Winkel nur ungefähr.',
      'Same shape (bent), but H₂S has only 92°. VSEPR predicts the shape correctly, the angle only roughly.',
    ),
  },
  ion: {
    id: 'ion',
    name: L('NH₃ → NH₄⁺', 'NH₃ → NH₄⁺'),
    items: ['nh3', 'nh4', 'ch4'],
    lesson: L('Das freie Paar von NH₃ bindet ein H⁺: NH₄⁺ ist tetraedrisch wie CH₄.', 'The lone pair of NH₃ binds an H⁺: NH₄⁺ is tetrahedral like CH₄.'),
  },
};

/* ------------------------------------------------------------------ */
/* Schritte                                                            */
/* ------------------------------------------------------------------ */

/** Text je Schritt (1 Valenzstrichformel, 2 Bereiche zählen, 3 Grundanordnung, 4 Gestalt) */
export function stepText(s: Species, st: number): Loc[] {
  const a = analyse(s);
  const multi = s.ligands.filter((l) => l.order > 1);
  switch (st) {
    case 1:
      return [
        L(`Valenzelektronen: ${valenceElectrons(s)}, also ${valenceElectrons(s) / 2} Elektronenpaare.`, `Valence electrons: ${valenceElectrons(s)}, i.e. ${valenceElectrons(s) / 2} electron pairs.`),
        L(
          `Zentralatom: ${s.center}. Jedes Atom außer H erreicht ein Oktett${a.electrons < 8 ? ` – Ausnahme: ${s.center} hat weniger Elektronen` : a.electrons > 8 ? ` – Ausnahme: ${s.center} hat in dieser Schreibweise ${a.electrons} Elektronen` : ''}.`,
          `Central atom: ${s.center}. Every atom except H reaches an octet${a.electrons < 8 ? ` – exception: ${s.center} has fewer electrons` : a.electrons > 8 ? ` – exception: ${s.center} has ${a.electrons} electrons in this notation` : ''}.`,
        ),
      ];
    case 2:
      return [
        L(
          `Bindende Bereiche: ${a.x}${multi.length ? ` (${multi.length} Mehrfachbindung${multi.length > 1 ? 'en' : ''} zählt je einfach)` : ''}.`,
          `Bonding domains: ${a.x}${multi.length ? ` (${multi.length} multiple bond${multi.length > 1 ? 's' : ''} count${multi.length > 1 ? '' : 's'} once each)` : ''}.`,
        ),
        L(`Freie Elektronenpaare am Zentralatom: ${a.e}.`, `Lone pairs on the central atom: ${a.e}.`),
        L(`Zusammen ${a.domains} Elektronenpaarbereiche – Kurzform ${a.axe}.`, `Together ${a.domains} electron domains – short form ${a.axe}.`),
      ];
    case 3:
      return [
        L(`${a.domains} Bereiche stoßen sich ab und gehen so weit wie möglich auseinander.`, `${a.domains} domains repel each other and move as far apart as possible.`),
        L(
          `Grundanordnung: ${ARRANGEMENT_NAMES[a.arrangement].de} (${fmtDeg(IDEAL_ANGLE[a.arrangement], 'de')}).`,
          `Basic arrangement: ${ARRANGEMENT_NAMES[a.arrangement].en} (${fmtDeg(IDEAL_ANGLE[a.arrangement], 'en')}).`,
        ),
      ];
    default:
      return [
        L('Für die Gestalt zählen nur die Atome, nicht die freien Paare.', 'For the shape only the atoms count, not the lone pairs.'),
        L(`Molekülgestalt: ${SHAPE_NAMES[a.shape].de}.`, `Molecular shape: ${SHAPE_NAMES[a.shape].en}.`),
        s.angle === null
          ? L('Nur ein Ligand – kein Bindungswinkel.', 'Only one ligand – no bond angle.')
          : L(`Bindungswinkel (gemessen): ${fmtDeg(s.angle, 'de')}.`, `Bond angle (measured): ${fmtDeg(s.angle, 'en')}.`),
      ];
  }
}

/** Grad mit einer Nachkommastelle, wenn nötig (109,5°) */
/**
 * Wie stark ist der gemessene Bindungswinkel gegenüber dem idealen Winkel der
 * Grundanordnung gestaucht? Positiv = kleiner als ideal; null ohne Winkel.
 */
export function angleShrink(s: Species): number | null {
  if (s.angle === null) return null;
  const a = analyse(s);
  return Math.round((IDEAL_ANGLE[a.arrangement] - s.angle) * 10) / 10;
}

/** Wertebereich der Winkelskala im Vergleich (90° bis 180° mit etwas Rand) */
export const SCALE_MIN = 85;
export const SCALE_MAX = 185;

/** Lage eines Winkels auf der Skala als Anteil 0 … 1 (außerhalb wird begrenzt) */
export function scalePos(angle: number): number {
  return Math.min(1, Math.max(0, (angle - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)));
}

export function fmtDeg(x: number, lang: 'de' | 'en'): string {
  const r = Math.round(x * 10) / 10;
  const t = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return `${lang === 'de' ? t.replace('.', ',') : t}°`;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['domains', 'arrangement', 'shape', 'idealangle', 'multiple', 'predicttetra', 'order', 'axe', 'ion', 'so2', 'limit', 'predictbent'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface GeoTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  solution: Loc;
  predict?: boolean;
  /** Teilchen, das nach dem Lösen gezeigt wird */
  show?: SpeciesId;
}

function pickOf<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length) % xs.length]!;
}

/** Richtige Antwort an zufällige Stelle unter die falschen mischen */
function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const SHAPE_CHOICES: Shape[] = ['linear', 'bent', 'trigonal', 'pyramidal', 'tetra'];

export function makeTask(n: number): GeoTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 13);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'domains': {
      const s = SPECIES[pickOf(r, ['ch4', 'nh3', 'h2o', 'co2', 'bf3', 'so2', 'hcn'] as const)];
      const a = analyse(s);
      return {
        kind,
        level,
        text: L(`Wie viele Elektronenpaarbereiche hat das Zentralatom in ${pretty(s.f)}?`, `How many electron domains does the central atom in ${pretty(s.f)} have?`),
        answer: a.domains,
        solution: L(`${a.x} bindende Bereiche + ${a.e} ${a.e === 1 ? 'freies Paar' : 'freie Paare'} = ${a.domains}.`, `${a.x} bonding domains + ${a.e} ${a.e === 1 ? 'lone pair' : 'lone pairs'} = ${a.domains}.`),
        show: s.id,
      };
    }
    case 'arrangement': {
      const s = SPECIES[pickOf(r, ['nh3', 'h2o', 'so2', 'co2', 'bf3'] as const)];
      const a = analyse(s);
      const opts: Arrangement[] = ['linear', 'trigonal', 'tetra'];
      const sh = shuffle(
        r,
        ARRANGEMENT_NAMES[a.arrangement],
        opts.filter((o) => o !== a.arrangement).map((o) => ARRANGEMENT_NAMES[o]),
      );
      return {
        kind,
        level,
        text: L(`Wie sind die Elektronenpaarbereiche um das Zentralatom in ${pretty(s.f)} angeordnet?`, `How are the electron domains around the central atom in ${pretty(s.f)} arranged?`),
        ...sh,
        solution: L(`${a.domains} Bereiche → ${ARRANGEMENT_NAMES[a.arrangement].de}.`, `${a.domains} domains → ${ARRANGEMENT_NAMES[a.arrangement].en}.`),
        show: s.id,
      };
    }
    case 'shape': {
      const s = SPECIES[pickOf(r, ['nh3', 'h2o', 'ch4', 'co2', 'bf3'] as const)];
      const a = analyse(s);
      const sh = shuffle(
        r,
        SHAPE_NAMES[a.shape],
        SHAPE_CHOICES.filter((o) => o !== a.shape)
          .slice(0, 3)
          .map((o) => SHAPE_NAMES[o]),
      );
      return {
        kind,
        level,
        text: L(`Welche Gestalt hat ein ${pretty(s.f)}-Molekül?`, `What shape does a ${pretty(s.f)} molecule have?`),
        ...sh,
        solution: L(`${a.axe}: ${SHAPE_NAMES[a.shape].de}.`, `${a.axe}: ${SHAPE_NAMES[a.shape].en}.`),
        show: s.id,
      };
    }
    case 'idealangle': {
      const d = pickOf(r, [2, 3] as const);
      const ang = IDEAL_ANGLE[arrangementOf(d)];
      return {
        kind,
        level,
        text: L(
          `Ein Zentralatom hat ${d} Elektronenpaarbereiche und keine freien Paare. Wie groß ist der Bindungswinkel in Grad?`,
          `A central atom has ${d} electron domains and no lone pairs. How large is the bond angle in degrees?`,
        ),
        answer: ang,
        solution: L(`${d} Bereiche: ${ARRANGEMENT_NAMES[arrangementOf(d)].de}, ${ang}°.`, `${d} domains: ${ARRANGEMENT_NAMES[arrangementOf(d)].en}, ${ang}°.`),
        show: d === 2 ? 'co2' : 'bf3',
      };
    }
    case 'multiple': {
      const sh = shuffle(r, L('2 – jede Doppelbindung zählt als ein Bereich', '2 – each double bond counts as one domain'), [
        L('4 – jede Doppelbindung zählt doppelt', '4 – each double bond counts twice'),
        L('3 – eine Doppelbindung zählt doppelt', '3 – one double bond counts twice'),
        L('0 – Doppelbindungen zählen nicht', '0 – double bonds do not count'),
      ]);
      return {
        kind,
        level,
        text: L('O=C=O: Wie viele Elektronenpaarbereiche hat das C-Atom?', 'O=C=O: how many electron domains does the C atom have?'),
        ...sh,
        solution: L('Zwei Bereiche (je Doppelbindung einer) → linear, 180°.', 'Two domains (one per double bond) → linear, 180°.'),
        show: 'co2',
      };
    }
    case 'predicttetra': {
      const sh = shuffle(r, L('109,5°', '109.5°'), [L('90°', '90°'), L('120°', '120°'), L('180°', '180°')]);
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Vier gleiche Bereiche stoßen sich ab. Welcher Winkel stellt sich zwischen ihnen ein? Prüfe danach in der Ansicht „Abstoßung“.',
          'Predict first: four equal domains repel each other. Which angle do they settle at? Then check in the “Repulsion” view.',
        ),
        ...sh,
        solution: L(
          '109,5° (Tetraederwinkel). 90° wäre nur in einer Ebene – im Raum geht es weiter auseinander.',
          '109.5° (tetrahedral angle). 90° would only be in a plane – in space they get further apart.',
        ),
        show: 'ch4',
      };
    }
    case 'order': {
      const sh = shuffle(r, L('CH₄ > NH₃ > H₂O', 'CH₄ > NH₃ > H₂O'), [L('H₂O > NH₃ > CH₄', 'H₂O > NH₃ > CH₄'), L('alle gleich, 109,5°', 'all equal, 109.5°'), L('NH₃ > CH₄ > H₂O', 'NH₃ > CH₄ > H₂O')]);
      return {
        kind,
        level,
        text: L('Ordne nach dem Bindungswinkel, größter zuerst: CH₄, NH₃, H₂O.', 'Order by bond angle, largest first: CH₄, NH₃, H₂O.'),
        ...sh,
        solution: L('109,5° > 107° > 104,5°: Freie Paare brauchen mehr Platz und drücken die Bindungen zusammen.', '109.5° > 107° > 104.5°: lone pairs need more room and push the bonds together.'),
        show: 'nh3',
      };
    }
    case 'axe': {
      const s = SPECIES[pickOf(r, ['nh3', 'h2o', 'so2', 'hf'] as const)];
      const a = analyse(s);
      return {
        kind,
        level,
        text: L(`Wie viele freie Elektronenpaare (E) stehen in der Kurzform AXₙEₘ von ${pretty(s.f)}? Gib m an.`, `How many lone pairs (E) are in the short form AXₙEₘ of ${pretty(s.f)}? Give m.`),
        answer: a.e,
        solution: L(`${pretty(s.f)} ist ${a.axe}: m = ${a.e}.`, `${pretty(s.f)} is ${a.axe}: m = ${a.e}.`),
        show: s.id,
      };
    }
    case 'ion': {
      const sh = shuffle(r, SHAPE_NAMES.tetra, [SHAPE_NAMES.pyramidal, SHAPE_NAMES.trigonal, L('quadratisch-planar', 'square planar')]);
      return {
        kind,
        level,
        text: L('NH₃ nimmt ein H⁺ auf. Welche Gestalt hat das Ammonium-Ion NH₄⁺?', 'NH₃ takes up an H⁺. What shape does the ammonium ion NH₄⁺ have?'),
        ...sh,
        solution: L('Das freie Paar wird zur vierten Bindung: AX₄, tetraedrisch, 109,5°.', 'The lone pair becomes the fourth bond: AX₄, tetrahedral, 109.5°.'),
        show: 'nh4',
      };
    }
    case 'so2': {
      const sh = shuffle(r, L('gewinkelt – das freie Paar am S macht drei Bereiche', 'bent – the lone pair on S makes three domains'), [
        L('linear wie CO₂ – zwei Doppelbindungen', 'linear like CO₂ – two double bonds'),
        L('tetraedrisch – vier Elektronenpaare in den Bindungen', 'tetrahedral – four electron pairs in the bonds'),
        L('trigonal-planar – drei Atome', 'trigonal planar – three atoms'),
      ]);
      return {
        kind,
        level,
        text: L(
          'O=S=O hat wie O=C=O zwei Doppelbindungen. Am S sitzt aber noch ein freies Paar. Welche Gestalt hat SO₂?',
          'O=S=O has two double bonds like O=C=O. But S also carries a lone pair. What shape does SO₂ have?',
        ),
        ...sh,
        solution: L('AX₂E: drei Bereiche trigonal-planar angeordnet, Gestalt gewinkelt (119°).', 'AX₂E: three domains in a trigonal-planar arrangement, shape bent (119°).'),
        show: 'so2',
      };
    }
    case 'limit': {
      const sh = shuffle(r, L('92° – viel kleiner, als das Modell vermuten lässt', '92° – much smaller than the model suggests'), [
        L('104,5° – genau wie Wasser', '104.5° – exactly like water'),
        L('109,5° – tetraedrisch', '109.5° – tetrahedral'),
        L('180° – linear', '180° – linear'),
      ]);
      return {
        kind,
        level,
        text: L('H₂S ist wie H₂O gebaut (AX₂E₂). Welcher Bindungswinkel wird gemessen?', 'H₂S is built like H₂O (AX₂E₂). Which bond angle is measured?'),
        ...sh,
        solution: L(
          '92°. Die Gestalt (gewinkelt) stimmt, den Winkel sagt das EPA-Modell nur grob voraus – eine Grenze des Modells.',
          '92°. The shape (bent) is right, but VSEPR only roughly predicts the angle – a limit of the model.',
        ),
        show: 'h2s',
      };
    }
    case 'predictbent': {
      const sh = shuffle(r, SHAPE_NAMES.bent, [SHAPE_NAMES.linear, SHAPE_NAMES.trigonal, SHAPE_NAMES.pyramidal]);
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute: Drei Bereiche, davon ein freies Paar und zwei Bindungen. Welche Gestalt hat das Molekül? Prüfe in „Abstoßung“ mit 3 Bereichen und 1 freien Paar.',
          'Predict: three domains, one lone pair and two bonds. What shape does the molecule have? Check in “Repulsion” with 3 domains and 1 lone pair.',
        ),
        ...sh,
        solution: L(
          'Gewinkelt (AX₂E), z. B. SO₂. Die Bereiche liegen trigonal-planar, die Atome bilden einen Winkel.',
          'Bent (AX₂E), e.g. SO₂. The domains are trigonal planar, the atoms form an angle.',
        ),
        show: 'so2',
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('°', '').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: GeoTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) < 0.051;
}
