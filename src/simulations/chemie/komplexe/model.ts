/**
 * Komplexverbindungen: Daten und Rechenlogik.
 *
 * - Liganden und Komplexe (Zentralion, Oxidationszahl, Liganden, Geometrie,
 *   Farbe) mit Ladung, Koordinationszahl und Namen nach IUPAC (2005)
 * - räumliche Lage der Liganden (linear, tetraedrisch, quadratisch-planar,
 *   oktaedrisch) für das 3D-Modell
 * - Ligandenaustausch als Folge von Gleichgewichten mit stufenweisen
 *   Bildungskonstanten: Anteile der Teilchen und freie Ligandkonzentration
 * - Chelateffekt (einzähnig gegen mehrzähnig)
 * - Nachweisreaktionen mit Komplexen (Reagenzglasversuche)
 * - Übungsaufgaben
 *
 * Bildungskonstanten (lg K, 25 °C, Wasser) gerundet nach Martell/Smith,
 * „Critical Stability Constants“, wie sie in Lehrbüchern (z. B. Riedel/Janiak,
 * Housecroft/Sharpe) zitiert werden. Je nach Ionenstärke weichen Tabellen um
 * etwa ±0,2 ab; die Simulation rechnet mit Konzentrationen statt Aktivitäten.
 */

export type Lang = 'de' | 'en';
export type Text = { de: string; en: string };
const L = (de: string, en: string): Text => ({ de, en });

/* ------------------------------------------------------------------ */
/* Liganden                                                            */
/* ------------------------------------------------------------------ */

export type LigandId = 'h2o' | 'nh3' | 'cl' | 'cn' | 'scn' | 'oh' | 'co' | 'en' | 'edta';

export interface Ligand {
  id: LigandId;
  /** Formel zum Anzeigen (mit Unterstrich für tiefgestellte Ziffern) */
  f: string;
  /** Formel für das Formel-Werkzeug (en und EDTA ausgeschrieben) */
  formula: string;
  /** Name des freien Teilchens */
  molName: Text;
  /** Name als Ligand im Komplexnamen (IUPAC 2005) */
  ligandName: Text;
  /** Ladung des Liganden */
  charge: number;
  /** Donoratome (Elementsymbol je Bindung zum Zentralion) */
  donors: string[];
  /** Weitere Atome, nach außen gezeichnet (nur einzähnige Liganden) */
  outer: string[];
  /** Kurzzeichen im Komplex (en, edta) statt der Formel */
  short?: string;
}

export const LIGANDS: Record<LigandId, Ligand> = {
  h2o: { id: 'h2o', f: 'H_2O', formula: 'H2O', molName: L('Wasser', 'water'), ligandName: L('aqua', 'aqua'), charge: 0, donors: ['O'], outer: ['H', 'H'] },
  nh3: { id: 'nh3', f: 'NH_3', formula: 'NH3', molName: L('Ammoniak', 'ammonia'), ligandName: L('ammin', 'ammine'), charge: 0, donors: ['N'], outer: ['H', 'H', 'H'] },
  cl: { id: 'cl', f: 'Cl⁻', formula: 'Cl^-', molName: L('Chlorid-Ion', 'chloride ion'), ligandName: L('chlorido', 'chlorido'), charge: -1, donors: ['Cl'], outer: [] },
  cn: { id: 'cn', f: 'CN⁻', formula: 'CN^-', molName: L('Cyanid-Ion', 'cyanide ion'), ligandName: L('cyanido', 'cyanido'), charge: -1, donors: ['C'], outer: ['N'] },
  scn: { id: 'scn', f: 'SCN⁻', formula: 'SCN^-', molName: L('Thiocyanat-Ion', 'thiocyanate ion'), ligandName: L('thiocyanato', 'thiocyanato'), charge: -1, donors: ['N'], outer: ['C', 'S'] },
  oh: { id: 'oh', f: 'OH⁻', formula: 'OH^-', molName: L('Hydroxid-Ion', 'hydroxide ion'), ligandName: L('hydroxido', 'hydroxido'), charge: -1, donors: ['O'], outer: ['H'] },
  co: { id: 'co', f: 'CO', formula: 'CO', molName: L('Kohlenstoffmonooxid', 'carbon monoxide'), ligandName: L('carbonyl', 'carbonyl'), charge: 0, donors: ['C'], outer: ['O'] },
  en: {
    id: 'en',
    f: 'en',
    formula: 'C2H8N2',
    molName: L('Ethylendiamin (Ethan-1,2-diamin)', 'ethylenediamine (ethane-1,2-diamine)'),
    ligandName: L('ethylendiamin', 'ethylenediamine'),
    charge: 0,
    donors: ['N', 'N'],
    outer: [],
    short: 'en',
  },
  edta: {
    id: 'edta',
    f: 'EDTA⁴⁻',
    formula: 'C10H12N2O8^4-',
    molName: L('EDTA (Ethylendiamintetraacetat)', 'EDTA (ethylenediaminetetraacetate)'),
    ligandName: L('ethylendiamintetraacetato', 'ethylenediaminetetraacetato'),
    charge: -4,
    donors: ['N', 'N', 'O', 'O', 'O', 'O'],
    outer: [],
    short: 'edta',
  },
};

/** Zähnigkeit: Zahl der Bindungen eines Liganden zum Zentralion */
export const denticity = (id: LigandId): number => LIGANDS[id].donors.length;

/* ------------------------------------------------------------------ */
/* Zentralionen                                                        */
/* ------------------------------------------------------------------ */

export type MetalSymbol = 'Cu' | 'Fe' | 'Ag' | 'Ni' | 'Co' | 'Zn' | 'Pt' | 'Ca';

export interface Metal {
  symbol: MetalSymbol;
  /** Name im Kation bzw. neutralen Komplex */
  name: Text;
  /** Name im Komplex-Anion (lateinischer Stamm + „-at“) */
  anion: Text;
}

export const METALS: Record<MetalSymbol, Metal> = {
  Cu: { symbol: 'Cu', name: L('kupfer', 'copper'), anion: L('cuprat', 'cuprate') },
  Fe: { symbol: 'Fe', name: L('eisen', 'iron'), anion: L('ferrat', 'ferrate') },
  Ag: { symbol: 'Ag', name: L('silber', 'silver'), anion: L('argentat', 'argentate') },
  Ni: { symbol: 'Ni', name: L('nickel', 'nickel'), anion: L('nickelat', 'nickelate') },
  Co: { symbol: 'Co', name: L('cobalt', 'cobalt'), anion: L('cobaltat', 'cobaltate') },
  Zn: { symbol: 'Zn', name: L('zink', 'zinc'), anion: L('zinkat', 'zincate') },
  Pt: { symbol: 'Pt', name: L('platin', 'platinum'), anion: L('platinat', 'platinate') },
  Ca: { symbol: 'Ca', name: L('calcium', 'calcium'), anion: L('calciat', 'calciate') },
};

/* ------------------------------------------------------------------ */
/* Geometrie                                                           */
/* ------------------------------------------------------------------ */

export type Geometry = 'linear' | 'tetraeder' | 'quadrat' | 'oktaeder';
export type V3 = [number, number, number];

export const GEOMETRY_NAMES: Record<Geometry, Text> = {
  linear: L('linear', 'linear'),
  tetraeder: L('tetraedrisch', 'tetrahedral'),
  quadrat: L('quadratisch-planar', 'square planar'),
  oktaeder: L('oktaedrisch', 'octahedral'),
};

/** Koordinationszahl, die zu einer Geometrie gehört */
export const GEOMETRY_CN: Record<Geometry, number> = { linear: 2, tetraeder: 4, quadrat: 4, oktaeder: 6 };

/** Idealer Winkel zwischen benachbarten Liganden (Grad) */
export const GEOMETRY_ANGLE: Record<Geometry, number> = {
  linear: 180,
  tetraeder: (Math.acos(-1 / 3) * 180) / Math.PI,
  quadrat: 90,
  oktaeder: 90,
};

const S3 = 1 / Math.sqrt(3);

/**
 * Richtungen der Ligandenplätze (Einheitsvektoren). Reihenfolge so gewählt,
 * dass die ersten Plätze zusammengehören: beim Oktaeder zuerst die vier in der
 * Ebene (äquatorial), dann die zwei axialen; beim Quadrat liegen Platz 1 und 2
 * nebeneinander (cis).
 */
export function sitePositions(geo: Geometry): V3[] {
  switch (geo) {
    case 'linear':
      return [
        [1, 0, 0],
        [-1, 0, 0],
      ];
    case 'tetraeder':
      return [
        [S3, S3, S3],
        [S3, -S3, -S3],
        [-S3, S3, -S3],
        [-S3, -S3, S3],
      ];
    case 'quadrat':
      return [
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
      ];
    case 'oktaeder':
      return [
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
        [0, -1, 0],
      ];
  }
}

/**
 * Plätze mehrzähniger Liganden im Oktaeder: je Ligand die Indizes in
 * `sitePositions('oktaeder')`. Alle Paare liegen cis (90°).
 * en: drei Paare; EDTA: N, N, dann je zwei O an jedem N.
 */
export const CHELATE_SITES: Record<'en' | 'en2' | 'edta', number[][]> = {
  // zwei en in der Ebene (+x,+z), (−x,−z); die axialen Plätze bleiben frei
  en2: [
    [0, 1],
    [2, 3],
  ],
  // drei en: (+x,+z), (−x,+y), (−z,−y)
  en: [
    [0, 1],
    [2, 4],
    [3, 5],
  ],
  // N1 = +x, N2 = +z, O an N1: −z, +y; O an N2: −x, −y
  edta: [[0, 1, 3, 4, 2, 5]],
};

/** Verbindungen der Donoratome von EDTA (Indizes in der Donorliste): N–N, N1–O, N2–O */
export const EDTA_LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
];

export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const angleDeg = (a: V3, b: V3) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b))))) * 180) / Math.PI;

/** Drehung um die senkrechte Achse (yaw), dann Kippen (pitch) */
export function rotate(p: V3, yaw: number, pitch: number): V3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = p[1] * cp - z1 * sp;
  const z2 = p[1] * sp + z1 * cp;
  return [x1, y2, z2];
}

/** Zwei Einheitsvektoren senkrecht zu `d` (für Atome außen am Liganden) */
export function perpendiculars(d: V3): [V3, V3] {
  const a: V3 = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u: V3 = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]];
  const nu = norm(u);
  const u1: V3 = [u[0] / nu, u[1] / nu, u[2] / nu];
  const v: V3 = [d[1] * u1[2] - d[2] * u1[1], d[2] * u1[0] - d[0] * u1[2], d[0] * u1[1] - d[1] * u1[0]];
  const nv = norm(v);
  return [u1, [v[0] / nv, v[1] / nv, v[2] / nv]];
}

/* ------------------------------------------------------------------ */
/* Farben (Namen der Theme-Farben, siehe indicator-colors im Kern)      */
/* ------------------------------------------------------------------ */

export type Hue = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink';

/** Farbe einer Lösung: Farbton(e) und Stärke (0 = farblos, 1 = kräftig) */
export interface SolutionColor {
  hue: Hue;
  strength: number;
  /** zweiter Farbton, beigemischt (z. B. tiefblau mit etwas Violett) */
  mix?: { hue: Hue; share: number };
  name: Text;
}

export const COLORLESS: SolutionColor = { hue: 'blue', strength: 0, name: L('farblos', 'colourless') };

/* ------------------------------------------------------------------ */
/* Komplexe                                                            */
/* ------------------------------------------------------------------ */

export type ComplexId =
  | 'cu-aqua'
  | 'cu-ammin'
  | 'cucl4'
  | 'ag-ammin'
  | 'fe-aqua'
  | 'fe-scn'
  | 'fecn6-4'
  | 'fecn6-3'
  | 'ni-aqua'
  | 'ni-ammin'
  | 'ni-en'
  | 'co-aqua'
  | 'cocl4'
  | 'zn-hydroxo'
  | 'cisplatin'
  | 'ni-co4'
  | 'cu-en'
  | 'ca-edta';

export interface Complex {
  id: ComplexId;
  metal: MetalSymbol;
  /** Oxidationszahl des Zentralions */
  ox: number;
  /** Liganden in der Reihenfolge der Plätze */
  ligands: [LigandId, number][];
  geo: Geometry;
  color: SolutionColor;
  /** Abstand der Liganden (Modelleinheiten); axial gestreckt beim Kupfer(II) */
  stretch?: number[];
  /** Kurzer Hinweis: Vorkommen, Verwendung, Besonderheit */
  note: Text;
}

export const COMPLEXES: Record<ComplexId, Complex> = {
  'cu-aqua': {
    id: 'cu-aqua',
    metal: 'Cu',
    ox: 2,
    ligands: [['h2o', 6]],
    geo: 'oktaeder',
    stretch: [1, 1, 1, 1, 1.18, 1.18],
    color: { hue: 'blue', strength: 0.32, name: L('hellblau', 'light blue') },
    note: L(
      'Liegt in jeder Kupfer(II)-salzlösung vor, z. B. in Kupfersulfat-Lösung. Die zwei axialen Wassermoleküle sind etwas weiter entfernt.',
      'Present in every copper(II) salt solution, e.g. copper sulfate solution. The two axial water molecules are a little further away.',
    ),
  },
  'cu-ammin': {
    id: 'cu-ammin',
    metal: 'Cu',
    ox: 2,
    ligands: [
      ['nh3', 4],
      ['h2o', 2],
    ],
    geo: 'oktaeder',
    stretch: [1, 1, 1, 1, 1.25, 1.25],
    color: { hue: 'blue', strength: 0.95, mix: { hue: 'violet', share: 0.3 }, name: L('tiefblau', 'deep blue') },
    note: L(
      'Entsteht mit Ammoniak im Überschuss (Nachweis für Cu²⁺). Oft vereinfacht als [Cu(NH₃)₄]²⁺ (quadratisch-planar) geschrieben: Die beiden Wassermoleküle oben und unten sind nur schwach gebunden.',
      'Forms with excess ammonia (test for Cu²⁺). Often simplified to [Cu(NH₃)₄]²⁺ (square planar): the two water molecules above and below are only weakly bound.',
    ),
  },
  cucl4: {
    id: 'cucl4',
    metal: 'Cu',
    ox: 2,
    ligands: [['cl', 4]],
    geo: 'tetraeder',
    color: { hue: 'green', strength: 0.75, mix: { hue: 'yellow', share: 0.45 }, name: L('gelbgrün', 'yellow-green') },
    note: L(
      'Entsteht in konzentrierter Salzsäure; Mischfarbe mit dem blauen Aquakomplex: grün. Tatsächlich ein etwas plattgedrückter Tetraeder.',
      'Forms in concentrated hydrochloric acid; mixed with the blue aqua complex the solution looks green. Actually a slightly flattened tetrahedron.',
    ),
  },
  'ag-ammin': {
    id: 'ag-ammin',
    metal: 'Ag',
    ox: 1,
    ligands: [['nh3', 2]],
    geo: 'linear',
    color: COLORLESS,
    note: L(
      'Löst Silberchlorid in Ammoniak-Lösung auf. Bestandteil von Tollens-Reagenz (Silberspiegelprobe).',
      'Dissolves silver chloride in ammonia solution. Part of Tollens’ reagent (silver mirror test).',
    ),
  },
  'fe-aqua': {
    id: 'fe-aqua',
    metal: 'Fe',
    ox: 3,
    ligands: [['h2o', 6]],
    geo: 'oktaeder',
    color: { hue: 'yellow', strength: 0.22, mix: { hue: 'orange', share: 0.3 }, name: L('blassgelb', 'pale yellow') },
    note: L(
      'Rein blassviolett; Eisen(III)-salzlösungen sind meist gelb bis braun, weil das Aquakomplex-Ion H⁺ abgibt (saure Reaktion, Hydroxido-Komplexe).',
      'Pale violet when pure; iron(III) salt solutions are usually yellow to brown because the aqua ion gives off H⁺ (acidic, hydroxido complexes).',
    ),
  },
  'fe-scn': {
    id: 'fe-scn',
    metal: 'Fe',
    ox: 3,
    ligands: [
      ['scn', 1],
      ['h2o', 5],
    ],
    geo: 'oktaeder',
    color: { hue: 'red', strength: 0.92, name: L('blutrot', 'blood red') },
    note: L('Nachweis für Fe³⁺ mit Thiocyanat-Ionen (Rhodanid): schon kleinste Mengen färben blutrot.', 'Test for Fe³⁺ with thiocyanate ions: even tiny amounts turn blood red.'),
  },
  'fecn6-4': {
    id: 'fecn6-4',
    metal: 'Fe',
    ox: 2,
    ligands: [['cn', 6]],
    geo: 'oktaeder',
    color: { hue: 'yellow', strength: 0.55, name: L('gelb', 'yellow') },
    note: L(
      'Im gelben Blutlaugensalz K₄[Fe(CN)₆]. Sehr stabil: Es gibt kaum freie Cyanid-Ionen ab und ist darum kaum giftig (Lebensmittelzusatz E 536).',
      'In potassium ferrocyanide K₄[Fe(CN)₆]. Very stable: it releases hardly any free cyanide and is therefore hardly toxic (food additive E 536).',
    ),
  },
  'fecn6-3': {
    id: 'fecn6-3',
    metal: 'Fe',
    ox: 3,
    ligands: [['cn', 6]],
    geo: 'oktaeder',
    color: { hue: 'orange', strength: 0.6, mix: { hue: 'yellow', share: 0.4 }, name: L('gelborange', 'yellow-orange') },
    note: L('Im roten Blutlaugensalz K₃[Fe(CN)₆]; Nachweis für Fe²⁺ (Turnbulls Blau).', 'In potassium ferricyanide K₃[Fe(CN)₆]; test for Fe²⁺ (Turnbull’s blue).'),
  },
  'ni-aqua': {
    id: 'ni-aqua',
    metal: 'Ni',
    ox: 2,
    ligands: [['h2o', 6]],
    geo: 'oktaeder',
    color: { hue: 'green', strength: 0.5, name: L('grün', 'green') },
    note: L('In Nickel(II)-salzlösungen, z. B. Nickelsulfat.', 'In nickel(II) salt solutions, e.g. nickel sulfate.'),
  },
  'ni-ammin': {
    id: 'ni-ammin',
    metal: 'Ni',
    ox: 2,
    ligands: [['nh3', 6]],
    geo: 'oktaeder',
    color: { hue: 'violet', strength: 0.6, mix: { hue: 'blue', share: 0.45 }, name: L('blauviolett', 'blue-violet') },
    note: L('Entsteht aus dem grünen Aquakomplex mit viel Ammoniak.', 'Forms from the green aqua complex with plenty of ammonia.'),
  },
  'ni-en': {
    id: 'ni-en',
    metal: 'Ni',
    ox: 2,
    ligands: [['en', 3]],
    geo: 'oktaeder',
    color: { hue: 'violet', strength: 0.75, mix: { hue: 'pink', share: 0.25 }, name: L('violett', 'violet') },
    note: L(
      'Chelatkomplex: Jedes en-Molekül greift mit zwei N-Atomen zu und bildet einen Fünfring mit dem Nickel-Ion. Viel stabiler als der Hexaamminkomplex.',
      'Chelate complex: each en molecule binds with two N atoms and forms a five-membered ring with the nickel ion. Much more stable than the hexaammine complex.',
    ),
  },
  'co-aqua': {
    id: 'co-aqua',
    metal: 'Co',
    ox: 2,
    ligands: [['h2o', 6]],
    geo: 'oktaeder',
    color: { hue: 'pink', strength: 0.6, name: L('rosa', 'pink') },
    note: L('Rosa Farbe von feuchtem Cobaltchlorid-Papier.', 'Pink colour of moist cobalt chloride paper.'),
  },
  cocl4: {
    id: 'cocl4',
    metal: 'Co',
    ox: 2,
    ligands: [['cl', 4]],
    geo: 'tetraeder',
    color: { hue: 'blue', strength: 0.9, name: L('blau', 'blue') },
    note: L(
      'Blau in konzentrierter Salzsäure oder in trockenem Cobaltchlorid: Wasser-Nachweis mit Cobaltchlorid-Papier (blau → rosa).',
      'Blue in concentrated hydrochloric acid or in dry cobalt chloride: test for water with cobalt chloride paper (blue → pink).',
    ),
  },
  'zn-hydroxo': {
    id: 'zn-hydroxo',
    metal: 'Zn',
    ox: 2,
    ligands: [['oh', 4]],
    geo: 'tetraeder',
    color: COLORLESS,
    note: L(
      'Zinkhydroxid löst sich in Natronlauge, weil dieser Komplex entsteht (amphoteres Verhalten).',
      'Zinc hydroxide dissolves in sodium hydroxide solution because this complex forms (amphoteric behaviour).',
    ),
  },
  cisplatin: {
    id: 'cisplatin',
    metal: 'Pt',
    ox: 2,
    ligands: [
      ['nh3', 2],
      ['cl', 2],
    ],
    geo: 'quadrat',
    color: { hue: 'yellow', strength: 0.4, name: L('gelb (Feststoff)', 'yellow (solid)') },
    note: L(
      'cis-Platin, ein Krebsmedikament. Nur die cis-Form wirkt; die trans-Form (gleiche Formel, Liganden gegenüber) nicht.',
      'Cisplatin, an anticancer drug. Only the cis form works; the trans form (same formula, ligands opposite each other) does not.',
    ),
  },
  'ni-co4': {
    id: 'ni-co4',
    metal: 'Ni',
    ox: 0,
    ligands: [['co', 4]],
    geo: 'tetraeder',
    color: COLORLESS,
    note: L(
      'Farblose, sehr giftige Flüssigkeit. Zentralatom mit Oxidationszahl 0; früher zur Reinigung von Nickel genutzt (Mond-Verfahren).',
      'Colourless, highly toxic liquid. Central atom with oxidation number 0; used to purify nickel (Mond process).',
    ),
  },
  'cu-en': {
    id: 'cu-en',
    metal: 'Cu',
    ox: 2,
    ligands: [
      ['en', 2],
      ['h2o', 2],
    ],
    geo: 'oktaeder',
    stretch: [1, 1, 1, 1, 1.25, 1.25],
    color: { hue: 'blue', strength: 0.95, mix: { hue: 'violet', share: 0.45 }, name: L('blauviolett', 'blue-violet') },
    note: L(
      'Chelatkomplex: zwei en-Moleküle in der Ebene, zwei Wassermoleküle oben und unten. Viel stabiler als der Tetraamminkomplex.',
      'Chelate complex: two en molecules in the plane, two water molecules above and below. Much more stable than the tetraammine complex.',
    ),
  },
  'ca-edta': {
    id: 'ca-edta',
    metal: 'Ca',
    ox: 2,
    ligands: [['edta', 1]],
    geo: 'oktaeder',
    color: COLORLESS,
    note: L(
      'EDTA umklammert das Ion mit sechs Atomen. Damit bestimmt man die Wasserhärte (Titration) und bindet Metall-Ionen in Waschmitteln und Lebensmitteln.',
      'EDTA grips the ion with six atoms. It is used to measure water hardness (titration) and to bind metal ions in detergents and foods.',
    ),
  },
};

export const COMPLEX_IDS = Object.keys(COMPLEXES) as ComplexId[];

/** Ladung des Komplexes = Oxidationszahl + Summe der Ligandladungen */
export function complexCharge(c: Complex): number {
  return c.ox + c.ligands.reduce((s, [id, n]) => s + n * LIGANDS[id].charge, 0);
}

/** Koordinationszahl = Zahl der Bindungen zum Zentralion */
export function coordinationNumber(c: Complex): number {
  return c.ligands.reduce((s, [id, n]) => s + n * denticity(id), 0);
}

/** Zahl der Ligand-Teilchen */
export function ligandCount(c: Complex): number {
  return c.ligands.reduce((s, [, n]) => s + n, 0);
}

/** Hochgestellte Ladung, z. B. 2+ → „²⁺“, −1 → „⁻“ */
export function superCharge(q: number): string {
  if (q === 0) return '';
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const n = Math.abs(q);
  return `${n === 1 ? '' : String(n).replace(/\d/g, (d) => sup[d]!)}${q > 0 ? '⁺' : '⁻'}`;
}

/** Ligand im Komplex, ohne Ladungszeichen: „H_2O“, „NH_3“, „CN“, „en“ */
function ligandInFormula(id: LigandId): string {
  const lg = LIGANDS[id];
  if (lg.short) return lg.short;
  return lg.f.replace(/[⁺⁻]/g, '');
}

/** Formel zum Anzeigen, z. B. „[Cu(NH_3)_4(H_2O)_2]²⁺“ */
export function complexFormula(c: Complex): string {
  let s = `[${c.metal}`;
  for (const [id, n] of c.ligands) {
    const inner = ligandInFormula(id);
    const simple = /^[A-Z][a-z]?$/.test(inner);
    s += simple && n === 1 ? inner : simple ? `${inner}_${n}` : n === 1 ? `(${inner})` : `(${inner})_${n}`;
  }
  return `${s}]${superCharge(complexCharge(c))}`;
}

/** Formel für das Formel-Werkzeug, z. B. „[Cu(NH3)4(H2O)2]^2+“ */
export function complexFormulaPlain(c: Complex): string {
  let s = `[${c.metal}`;
  for (const [id, n] of c.ligands) {
    const inner = LIGANDS[id].formula.replace(/\^\d*[+-]$/, '');
    const simple = /^[A-Z][a-z]?$/.test(inner);
    s += simple ? `${inner}${n === 1 ? '' : n}` : `(${inner})${n === 1 ? '' : n}`;
  }
  const q = complexCharge(c);
  return q === 0 ? `${s}]` : `${s}]^${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '-'}`;
}

/** Römische Zahl für Oxidationszahlen 0 … 8 */
export function roman(n: number): string {
  return ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n] ?? String(n);
}

const PREFIX = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa'];
const PREFIX_COMPLEX = ['', '', 'bis', 'tris', 'tetrakis', 'pentakis', 'hexakis'];

/**
 * Name nach IUPAC (2005): Liganden alphabetisch (ohne Zahlwort), Zahlwörter
 * di-, tri- … (bei mehrzähnigen Liganden bis-, tris- mit Klammer), dann das
 * Zentralion (im Anion mit „-at“), Oxidationszahl römisch in Klammern.
 */
export function complexName(c: Complex, lang: Lang): string {
  const parts = [...c.ligands]
    .sort((a, b) => LIGANDS[a[0]].ligandName[lang].localeCompare(LIGANDS[b[0]].ligandName[lang], 'en'))
    .map(([id, n]) => {
      const lg = LIGANDS[id];
      const name = lg.ligandName[lang];
      if (lg.short) return n === 1 ? name : `${PREFIX_COMPLEX[n]}(${name})`;
      return `${n === 1 ? '' : PREFIX[n]}${name}`;
    });
  const q = complexCharge(c);
  const metal = q < 0 ? METALS[c.metal].anion[lang] : METALS[c.metal].name[lang];
  const raw = `${parts.join('')}${metal}(${roman(c.ox)})`;
  const cap = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (q === 0) return lang === 'de' ? cap : raw;
  return lang === 'de' ? `${cap}-Ion` : `${raw} ion`;
}

/** Ladungsrechnung als Text, z. B. „+2 + 4 · 0 + 2 · 0 = +2“ */
export function chargeSum(c: Complex): string {
  const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
  const terms = [sign(c.ox), ...c.ligands.map(([id, n]) => `${n} · (${sign(LIGANDS[id].charge)})`)];
  return `${terms.join(' + ')} = ${sign(complexCharge(c))}`;
}

export interface SiteAtom {
  /** Platz-Index (für mehrzähnige Liganden mehrere Atome je Ligand) */
  site: number;
  ligand: LigandId;
  /** Nummer des Ligand-Teilchens im Komplex (0 …) */
  particle: number;
  symbol: string;
  dir: V3;
  /** Abstand zum Zentralion */
  r: number;
}

/** Abstand M–Cl relativ zu M–O/N (Co–Cl 2,28 Å : Co–OH₂ 2,09 Å ≈ 1,1); gilt, wenn `stretch` keinen Wert vorgibt */
const CL_STRETCH = 1.1;

/**
 * Donoratome auf den Plätzen: einzähnige Liganden der Reihe nach,
 * en und EDTA auf die cis-Paare aus `CHELATE_SITES`.
 */
export function donorAtoms(c: Complex): SiteAtom[] {
  const pos = sitePositions(c.geo);
  const out: SiteAtom[] = [];
  const used = new Set<number>();
  let particle = 0;
  for (const [id, n] of c.ligands) {
    const lg = LIGANDS[id];
    for (let k = 0; k < n; k++) {
      let sites: number[];
      if (id === 'en') sites = (n === 2 ? CHELATE_SITES.en2 : CHELATE_SITES.en)[k]!;
      else if (id === 'edta') sites = CHELATE_SITES.edta[0]!;
      else {
        let free = 0;
        while (used.has(free)) free += 1;
        sites = [free];
      }
      sites.forEach((site, i) => {
        used.add(site);
        out.push({ site, ligand: id, particle, symbol: lg.donors[i]!, dir: pos[site]!, r: c.stretch?.[site] ?? (lg.donors[i] === 'Cl' ? CL_STRETCH : 1) });
      });
      particle += 1;
    }
  }
  return out;
}

/** Kleinster Winkel zwischen zwei Liganden (Grad) */
export function minLigandAngle(c: Complex): number {
  const d = donorAtoms(c).map((a) => a.dir);
  let m = 180;
  for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) m = Math.min(m, angleDeg(d[i]!, d[j]!));
  return m;
}

/* ------------------------------------------------------------------ */
/* Ligandenaustausch: stufenweise Gleichgewichte                       */
/* ------------------------------------------------------------------ */

export type SystemId = 'cu-nh3' | 'ni-nh3' | 'ag-nh3' | 'fe-scn' | 'ni-en' | 'cu-en';

export interface ExchangeSystem {
  id: SystemId;
  metal: MetalSymbol;
  ox: number;
  ligand: LigandId;
  /** Zahl der Wassermoleküle im Aquakomplex */
  water: number;
  /** stufenweise Bildungskonstanten lg K₁, lg K₂, … */
  lgK: number[];
  /** Konzentration des Metall-Ions in der Probe (mol/L) */
  cM: number;
  /** Farbe je Stufe 0 … n */
  colors: SolutionColor[];
  /** größtes Verhältnis Ligand : Metall auf dem Regler */
  maxRatio: number;
  name: Text;
}

/** Farbe zwischen zwei Farben (gleicher Farbton) für Zwischenstufen */
const step = (from: SolutionColor, to: SolutionColor, f: number, name: Text): SolutionColor =>
  f < 0.5 ? { ...from, strength: from.strength + (to.strength - from.strength) * f, name } : { ...to, strength: from.strength + (to.strength - from.strength) * f, name };

const mid = L('Zwischenstufe', 'intermediate');

export const SYSTEMS: Record<SystemId, ExchangeSystem> = {
  'cu-nh3': {
    id: 'cu-nh3',
    metal: 'Cu',
    ox: 2,
    ligand: 'nh3',
    water: 6,
    lgK: [4.04, 3.43, 2.8, 1.48],
    cM: 0.05,
    colors: [0, 1, 2, 3, 4].map((i) =>
      i === 0 ? COMPLEXES['cu-aqua'].color : i === 4 ? COMPLEXES['cu-ammin'].color : step(COMPLEXES['cu-aqua'].color, COMPLEXES['cu-ammin'].color, i / 4, mid),
    ),
    maxRatio: 8,
    name: L('Kupfer(II) + Ammoniak', 'copper(II) + ammonia'),
  },
  'ni-nh3': {
    id: 'ni-nh3',
    metal: 'Ni',
    ox: 2,
    ligand: 'nh3',
    water: 6,
    lgK: [2.8, 2.24, 1.73, 1.19, 0.75, -0.11],
    cM: 0.05,
    colors: [0, 1, 2, 3, 4, 5, 6].map((i) =>
      i === 0 ? COMPLEXES['ni-aqua'].color : i === 6 ? COMPLEXES['ni-ammin'].color : step(COMPLEXES['ni-aqua'].color, COMPLEXES['ni-ammin'].color, i / 6, mid),
    ),
    maxRatio: 40,
    name: L('Nickel(II) + Ammoniak', 'nickel(II) + ammonia'),
  },
  'ag-nh3': {
    id: 'ag-nh3',
    metal: 'Ag',
    ox: 1,
    ligand: 'nh3',
    water: 2,
    lgK: [3.31, 3.92],
    cM: 0.05,
    colors: [COLORLESS, COLORLESS, COLORLESS],
    maxRatio: 4,
    name: L('Silber(I) + Ammoniak', 'silver(I) + ammonia'),
  },
  'fe-scn': {
    id: 'fe-scn',
    metal: 'Fe',
    ox: 3,
    ligand: 'scn',
    water: 6,
    lgK: [2.14],
    cM: 0.002,
    colors: [COMPLEXES['fe-aqua'].color, COMPLEXES['fe-scn'].color],
    maxRatio: 20,
    name: L('Eisen(III) + Thiocyanat', 'iron(III) + thiocyanate'),
  },
  'ni-en': {
    id: 'ni-en',
    metal: 'Ni',
    ox: 2,
    ligand: 'en',
    water: 6,
    lgK: [7.52, 6.32, 4.46],
    cM: 0.05,
    colors: [0, 1, 2, 3].map((i) =>
      i === 0 ? COMPLEXES['ni-aqua'].color : i === 3 ? COMPLEXES['ni-en'].color : step(COMPLEXES['ni-aqua'].color, COMPLEXES['ni-en'].color, i / 3, mid),
    ),
    maxRatio: 6,
    name: L('Nickel(II) + Ethylendiamin', 'nickel(II) + ethylenediamine'),
  },
  'cu-en': {
    id: 'cu-en',
    metal: 'Cu',
    ox: 2,
    ligand: 'en',
    water: 6,
    lgK: [10.55, 9.05],
    cM: 0.05,
    colors: [COMPLEXES['cu-aqua'].color, step(COMPLEXES['cu-aqua'].color, COMPLEXES['cu-ammin'].color, 0.6, mid), { ...COMPLEXES['cu-ammin'].color, mix: { hue: 'violet', share: 0.45 } }],
    maxRatio: 6,
    name: L('Kupfer(II) + Ethylendiamin', 'copper(II) + ethylenediamine'),
  },
};

/** Austausch-Systeme für die Ansicht „Ligandenaustausch“ */
export const EXCHANGE_IDS: SystemId[] = ['cu-nh3', 'ni-nh3', 'fe-scn', 'ag-nh3'];

/** Summenkonstanten lg β₀ = 0, lg β₁, …, lg βₙ */
export function lgBeta(sys: Pick<ExchangeSystem, 'lgK'>): number[] {
  const out = [0];
  for (const k of sys.lgK) out.push(out[out.length - 1]! + k);
  return out;
}

/** Anteile αᵢ der Stufen 0 … n bei freier Ligandkonzentration L (mol/L) */
export function fractions(sys: Pick<ExchangeSystem, 'lgK'>, L: number): number[] {
  const lb = lgBeta(sys);
  if (L <= 0) return lb.map((_, i) => (i === 0 ? 1 : 0));
  const lgL = Math.log10(L);
  const terms = lb.map((b, i) => b + i * lgL);
  const max = Math.max(...terms);
  const w = terms.map((t) => 10 ** (t - max));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
}

/** Mittlere Zahl gebundener Liganden je Metall-Ion (Bildungsfunktion n̄) */
export function meanLigands(alpha: number[]): number {
  return alpha.reduce((s, a, i) => s + a * i, 0);
}

/**
 * Freie Ligandkonzentration aus den Gesamtkonzentrationen:
 * c(L, gesamt) = L + c(M) · n̄(L). Die rechte Seite wächst mit L; gelöst durch
 * Halbieren auf der logarithmischen Achse.
 */
export function freeLigand(sys: Pick<ExchangeSystem, 'lgK'>, cM: number, cL: number): number {
  if (cL <= 0) return 0;
  let lo = -20;
  let hi = Math.log10(cL);
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    const L = 10 ** m;
    const total = L + cM * meanLigands(fractions(sys, L));
    if (total > cL) hi = m;
    else lo = m;
    if (hi - lo < 1e-12) break;
  }
  return 10 ** ((lo + hi) / 2);
}

export interface Speciation {
  /** freie Ligandkonzentration (mol/L) */
  L: number;
  alpha: number[];
  nbar: number;
  /** Stufe mit dem größten Anteil */
  main: number;
}

/** Zusammensetzung bei einem Verhältnis Ligand : Metall (Stoffmengen) */
export function speciation(sys: ExchangeSystem, ratio: number): Speciation {
  const L = freeLigand(sys, sys.cM, ratio * sys.cM);
  const alpha = fractions(sys, L);
  let main = 0;
  alpha.forEach((a, i) => {
    if (a > alpha[main]!) main = i;
  });
  return { L, alpha, nbar: meanLigands(alpha), main };
}

/** Formel der Stufe i, z. B. „[Cu(NH_3)_2(H_2O)_4]²⁺“ (Anzeige) */
export function speciesFormula(sys: ExchangeSystem, i: number, plain = false): string {
  const lg = LIGANDS[sys.ligand];
  const water = sys.water - i * denticity(sys.ligand);
  const q = sys.ox + i * lg.charge;
  const inner = plain ? lg.formula.replace(/\^\d*[+-]$/, '') : lg.short ?? lg.f.replace(/[⁺⁻]/g, '');
  const w = plain ? 'H2O' : 'H_2O';
  const sub = (n: number) => (n === 1 ? '' : plain ? `${n}` : `_${n}`);
  let s = `[${sys.metal}`;
  if (i > 0) s += `(${inner})${sub(i)}`;
  if (water > 0) s += `(${w})${sub(water)}`;
  s += ']';
  if (plain) return q === 0 ? s : `${s}^${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '-'}`;
  return `${s}${superCharge(q)}`;
}

/** Gesamtgleichung der Bildung (Endstufe), plain für das Formel-Werkzeug */
export function overallEquation(sys: ExchangeSystem, plain = false): string {
  const n = sys.lgK.length;
  const lg = LIGANDS[sys.ligand];
  const freed = n * denticity(sys.ligand);
  const lig = plain ? lg.formula : lg.short ?? lg.f;
  const w = plain ? 'H2O' : 'H_2O';
  const coef = (k: number) => (k === 1 ? '' : `${k} `);
  return `${speciesFormula(sys, 0, plain)} + ${coef(n)}${lig} ⇌ ${speciesFormula(sys, n, plain)}${freed > 0 ? ` + ${coef(freed)}${w}` : ''}`;
}

/* ------------------------------------------------------------------ */
/* Chelateffekt                                                        */
/* ------------------------------------------------------------------ */

export type ChelatePairId = 'ni' | 'cu';

export interface ChelatePair {
  id: ChelatePairId;
  mono: SystemId;
  chelate: SystemId;
  /** Komplex für das 3D-Modell */
  model: ComplexId;
  name: Text;
}

export const CHELATE_PAIRS: Record<ChelatePairId, ChelatePair> = {
  ni: { id: 'ni', mono: 'ni-nh3', chelate: 'ni-en', model: 'ni-en', name: L('Nickel(II): 6 NH₃ gegen 3 en', 'nickel(II): 6 NH₃ vs 3 en') },
  cu: { id: 'cu', mono: 'cu-nh3', chelate: 'cu-en', model: 'cu-en', name: L('Kupfer(II): 4 NH₃ gegen 2 en', 'copper(II): 4 NH₃ vs 2 en') },
};

/** lg β der Endstufe */
export const lgBetaTotal = (sys: Pick<ExchangeSystem, 'lgK'>) => sys.lgK.reduce((a, b) => a + b, 0);

/**
 * Austausch einzähnig → mehrzähnig, z. B.
 * [Ni(NH₃)₆]²⁺ + 3 en ⇌ [Ni(en)₃]²⁺ + 6 NH₃.
 * Gibt Zahl der Teilchen links/rechts und lg K des Austauschs zurück.
 */
export function chelateExchange(pair: ChelatePair): { left: number; right: number; lgK: number; donors: number; nChelate: number; nMono: number } {
  const mono = SYSTEMS[pair.mono];
  const chel = SYSTEMS[pair.chelate];
  const nMono = mono.lgK.length;
  const nChel = chel.lgK.length;
  const donors = nChel * denticity(chel.ligand);
  return { left: 1 + nChel, right: 1 + donors, lgK: lgBetaTotal(chel) - lgBetaTotal(mono), donors, nChelate: nChel, nMono };
}

/** Gleichung des Austauschs, plain für das Formel-Werkzeug */
export function chelateEquation(pair: ChelatePair, plain = false): string {
  const mono = SYSTEMS[pair.mono];
  const chel = SYSTEMS[pair.chelate];
  const nMono = mono.lgK.length;
  const nChel = chel.lgK.length;
  const lgMono = LIGANDS[mono.ligand];
  const lgChel = LIGANDS[chel.ligand];
  const coef = (k: number) => (k === 1 ? '' : `${k} `);
  const monoF = plain ? lgMono.formula : lgMono.f;
  const chelF = plain ? lgChel.formula : lgChel.short!;
  return `${speciesFormula(mono, nMono, plain)} + ${coef(nChel)}${chelF} ⇌ ${speciesFormula(chel, nChel, plain)} + ${coef(nMono)}${monoF}`;
}

/**
 * Anteil des Metall-Ions, das bei gleicher Zahl angebotener Donoratome noch
 * vollständig hydratisiert (ohne Ligand) vorliegt.
 */
export function freeMetalFraction(sys: ExchangeSystem, donorConc: number, cM = 0.01): number {
  const cL = donorConc / denticity(sys.ligand);
  const L = freeLigand(sys, cM, cL);
  return fractions(sys, L)[0]!;
}

/* ------------------------------------------------------------------ */
/* Nachweise                                                           */
/* ------------------------------------------------------------------ */

export type ProbeId = 'fe3' | 'fe2' | 'cu2' | 'ni2' | 'co2' | 'ag';
export type ReagentId = 'scn' | 'gelb' | 'rot' | 'nh3' | 'dmg' | 'hcl';

export interface Probe {
  id: ProbeId;
  ion: string;
  name: Text;
  /** Salz, das in der Probe gelöst ist */
  salt: Text;
  color: SolutionColor;
}

export const PROBES: Record<ProbeId, Probe> = {
  fe3: { id: 'fe3', ion: 'Fe³⁺', name: L('Eisen(III)-Ionen', 'iron(III) ions'), salt: L('Eisen(III)-chlorid', 'iron(III) chloride'), color: COMPLEXES['fe-aqua'].color },
  fe2: { id: 'fe2', ion: 'Fe²⁺', name: L('Eisen(II)-Ionen', 'iron(II) ions'), salt: L('Eisen(II)-sulfat', 'iron(II) sulfate'), color: { hue: 'green', strength: 0.15, name: L('blassgrün', 'pale green') } },
  cu2: { id: 'cu2', ion: 'Cu²⁺', name: L('Kupfer(II)-Ionen', 'copper(II) ions'), salt: L('Kupfer(II)-sulfat', 'copper(II) sulfate'), color: COMPLEXES['cu-aqua'].color },
  ni2: { id: 'ni2', ion: 'Ni²⁺', name: L('Nickel(II)-Ionen', 'nickel(II) ions'), salt: L('Nickel(II)-sulfat', 'nickel(II) sulfate'), color: COMPLEXES['ni-aqua'].color },
  co2: { id: 'co2', ion: 'Co²⁺', name: L('Cobalt(II)-Ionen', 'cobalt(II) ions'), salt: L('Cobalt(II)-chlorid', 'cobalt(II) chloride'), color: COMPLEXES['co-aqua'].color },
  ag: { id: 'ag', ion: 'Ag⁺', name: L('Silber-Ionen', 'silver ions'), salt: L('Silbernitrat', 'silver nitrate'), color: COLORLESS },
};

export interface Reagent {
  id: ReagentId;
  name: Text;
  formula: string;
}

export const REAGENTS: Record<ReagentId, Reagent> = {
  scn: { id: 'scn', name: L('Kaliumthiocyanat-Lösung', 'potassium thiocyanate solution'), formula: 'KSCN' },
  gelb: { id: 'gelb', name: L('gelbes Blutlaugensalz', 'potassium ferrocyanide'), formula: 'K₄[Fe(CN)₆]' },
  rot: { id: 'rot', name: L('rotes Blutlaugensalz', 'potassium ferricyanide'), formula: 'K₃[Fe(CN)₆]' },
  nh3: { id: 'nh3', name: L('Ammoniak-Lösung (Überschuss)', 'ammonia solution (excess)'), formula: 'NH₃' },
  dmg: { id: 'dmg', name: L('Diacetyldioxim (ammoniakalisch)', 'dimethylglyoxime (ammoniacal)'), formula: 'C₄H₈N₂O₂' },
  hcl: { id: 'hcl', name: L('Salzsäure (konzentriert)', 'hydrochloric acid (concentrated)'), formula: 'HCl' },
};

export const PROBE_IDS = Object.keys(PROBES) as ProbeId[];
export const REAGENT_IDS = Object.keys(REAGENTS) as ReagentId[];

export interface TestResult {
  /** Lösungsfarbe nachher */
  color: SolutionColor;
  /** Niederschlag (Farbe), falls einer entsteht */
  precipitate?: SolutionColor;
  /** Beobachtung */
  observation: Text;
  /** Reaktionsgleichung (plain, für das Formel-Werkzeug); leer = keine */
  equation: string;
  /** Ist das ein üblicher Nachweis für dieses Ion? */
  test: boolean;
  /** Erklärung */
  explain: Text;
}

const NONE = (probe: Probe): TestResult => ({
  color: probe.color,
  observation: L('Kein üblicher Nachweis – hier nicht dargestellt.', 'Not a usual test – not shown here.'),
  equation: '',
  test: false,
  explain: L(
    'Diese Kombination benutzt man nicht als Nachweis. Im echten Versuch kann sich trotzdem etwas verändern, z. B. ein Niederschlag ausfallen (im Modell vereinfacht).',
    'This combination is not used as a test. In the real experiment something may still change, e.g. a precipitate may form (simplified in the model).',
  ),
});

/** Ergebnis eines Reagenzglasversuchs */
export function testResult(p: ProbeId, r: ReagentId): TestResult {
  const probe = PROBES[p];
  const key = `${p}+${r}`;
  switch (key) {
    case 'fe3+scn':
      return {
        color: COMPLEXES['fe-scn'].color,
        observation: L('Die Lösung färbt sich blutrot.', 'The solution turns blood red.'),
        equation: '[Fe(H2O)6]^3+ + SCN^- → [Fe(SCN)(H2O)5]^2+ + H2O',
        test: true,
        explain: L(
          'Ein Thiocyanat-Ion verdrängt ein Wassermolekül (Ligandenaustausch). Der entstehende Komplex ist intensiv rot.',
          'A thiocyanate ion replaces a water molecule (ligand exchange). The complex formed is intensely red.',
        ),
      };
    case 'fe3+gelb':
      return {
        color: { hue: 'blue', strength: 0.5, name: L('blau', 'blue') },
        precipitate: { hue: 'blue', strength: 1, mix: { hue: 'violet', share: 0.15 }, name: L('tiefblau (Berliner Blau)', 'deep blue (Prussian blue)') },
        observation: L('Ein tiefblauer Niederschlag entsteht: Berliner Blau.', 'A deep blue precipitate forms: Prussian blue.'),
        equation: '4 Fe^3+ + 3 [Fe(CN)6]^4- → Fe4[Fe(CN)6]3',
        test: true,
        explain: L(
          'Die Eisen(III)-Ionen lagern sich mit den Hexacyanidoferrat(II)-Ionen zu einem schwer löslichen Feststoff zusammen. Die Farbe entsteht, weil Elektronen zwischen Fe²⁺ und Fe³⁺ wechseln.',
          'The iron(III) ions combine with the hexacyanidoferrate(II) ions to form an insoluble solid. The colour arises because electrons move between Fe²⁺ and Fe³⁺.',
        ),
      };
    case 'fe3+rot':
      return {
        color: { hue: 'orange', strength: 0.55, mix: { hue: 'yellow', share: 0.3 }, name: L('bräunlich', 'brownish') },
        observation: L('Die Lösung wird bräunlich, aber es fällt nichts Blaues aus.', 'The solution turns brownish, but nothing blue precipitates.'),
        equation: '',
        test: false,
        explain: L(
          'Rotes Blutlaugensalz ist das Reagenz für Fe²⁺, nicht für Fe³⁺. Der Unterschied zeigt, dass man mit den beiden Blutlaugensalzen die Oxidationsstufe des Eisens unterscheiden kann.',
          'Potassium ferricyanide is the reagent for Fe²⁺, not Fe³⁺. The difference shows that the two salts tell apart the oxidation states of iron.',
        ),
      };
    case 'fe3+nh3':
      return {
        color: { hue: 'yellow', strength: 0.1, name: L('fast farblos', 'almost colourless') },
        precipitate: { hue: 'orange', strength: 0.85, mix: { hue: 'red', share: 0.35 }, name: L('rostbraun', 'rust brown') },
        observation: L('Ein rostbrauner Niederschlag entsteht. Er löst sich im Überschuss nicht.', 'A rust-brown precipitate forms. It does not dissolve in excess.'),
        equation: 'Fe^3+ + 3 NH3 + 3 H2O → Fe(OH)3 + 3 NH4^+',
        test: false,
        explain: L(
          'Ammoniak wirkt hier als Base: Es entsteht Eisen(III)-hydroxid. Anders als beim Kupfer bildet sich kein Amminkomplex.',
          'Here ammonia acts as a base: iron(III) hydroxide forms. Unlike copper, no ammine complex forms.',
        ),
      };
    case 'fe2+rot':
      return {
        color: { hue: 'blue', strength: 0.5, name: L('blau', 'blue') },
        precipitate: { hue: 'blue', strength: 1, mix: { hue: 'violet', share: 0.15 }, name: L('tiefblau (Turnbulls Blau)', 'deep blue (Turnbull’s blue)') },
        observation: L('Ein tiefblauer Niederschlag entsteht: Turnbulls Blau.', 'A deep blue precipitate forms: Turnbull’s blue.'),
        equation: '3 Fe^2+ + 2 [Fe(CN)6]^3- → Fe3[Fe(CN)6]2',
        test: true,
        explain: L(
          'Nachweis für Fe²⁺. Turnbulls Blau ist praktisch derselbe Stoff wie Berliner Blau: In beiden liegen Fe²⁺ und Fe³⁺ nebeneinander vor.',
          'Test for Fe²⁺. Turnbull’s blue is practically the same substance as Prussian blue: both contain Fe²⁺ and Fe³⁺ side by side.',
        ),
      };
    case 'fe2+nh3':
      return {
        color: { hue: 'green', strength: 0.08, name: L('fast farblos', 'almost colourless') },
        precipitate: { hue: 'green', strength: 0.45, name: L('grünlich-weiß', 'greenish white') },
        observation: L('Ein grünlich-weißer Niederschlag entsteht, der an der Luft langsam braun wird.', 'A greenish-white precipitate forms that slowly turns brown in air.'),
        equation: 'Fe^2+ + 2 NH3 + 2 H2O → Fe(OH)2 + 2 NH4^+',
        test: false,
        explain: L(
          'Eisen(II)-hydroxid fällt aus. An der Luft wird es zu braunem Eisen(III)-hydroxid oxidiert.',
          'Iron(II) hydroxide precipitates. In air it is oxidised to brown iron(III) hydroxide.',
        ),
      };
    case 'cu2+nh3':
      return {
        color: COMPLEXES['cu-ammin'].color,
        observation: L(
          'Erst fällt hellblaues Kupferhydroxid aus, im Überschuss löst es sich: tiefblaue Lösung.',
          'First light-blue copper hydroxide precipitates; in excess it dissolves: deep blue solution.',
        ),
        equation: '[Cu(H2O)6]^2+ + 4 NH3 → [Cu(NH3)4(H2O)2]^2+ + 4 H2O',
        test: true,
        explain: L(
          'Vier Ammoniak-Moleküle verdrängen vier Wassermoleküle. Ammoniak bindet stärker an Cu²⁺ als Wasser.',
          'Four ammonia molecules replace four water molecules. Ammonia binds more strongly to Cu²⁺ than water.',
        ),
      };
    case 'cu2+gelb':
      return {
        color: { hue: 'orange', strength: 0.3, name: L('bräunlich', 'brownish') },
        precipitate: { hue: 'red', strength: 0.75, mix: { hue: 'orange', share: 0.5 }, name: L('rotbraun', 'red-brown') },
        observation: L('Ein rotbrauner Niederschlag entsteht.', 'A red-brown precipitate forms.'),
        equation: '2 Cu^2+ + [Fe(CN)6]^4- → Cu2[Fe(CN)6]',
        test: true,
        explain: L(
          'Kupfer(II)-hexacyanidoferrat(II) ist schwer löslich und rotbraun – ein empfindlicher Nachweis für Cu²⁺.',
          'Copper(II) hexacyanidoferrate(II) is insoluble and red-brown – a sensitive test for Cu²⁺.',
        ),
      };
    case 'cu2+hcl':
      return {
        color: COMPLEXES.cucl4.color,
        observation: L('Die Lösung wird grün bis gelbgrün.', 'The solution turns green to yellow-green.'),
        equation: '[Cu(H2O)6]^2+ + 4 Cl^- ⇌ [CuCl4]^2- + 6 H2O',
        test: false,
        explain: L(
          'Viele Chlorid-Ionen verdrängen das Wasser. Es entsteht der gelbgrüne Tetrachloridocuprat-Komplex. Mit Wasser verdünnt wird die Lösung wieder blau: Das Gleichgewicht verschiebt sich zurück.',
          'Many chloride ions replace the water. The yellow-green tetrachloridocuprate complex forms. Diluted with water the solution turns blue again: the equilibrium shifts back.',
        ),
      };
    case 'ni2+dmg':
      return {
        color: { hue: 'pink', strength: 0.2, name: L('rosa', 'pink') },
        precipitate: { hue: 'red', strength: 0.9, mix: { hue: 'pink', share: 0.4 }, name: L('himbeerrot', 'raspberry red') },
        observation: L('Ein himbeerroter Niederschlag entsteht.', 'A raspberry-red precipitate forms.'),
        equation: 'Ni^2+ + 2 C4H8N2O2 → Ni(C4H7N2O2)2 + 2 H^+',
        test: true,
        explain: L(
          'Nachweis für Ni²⁺ (Tschugaeff-Reaktion). Zwei Diacetyldioxim-Moleküle umklammern das Nickel-Ion mit je zwei N-Atomen: ein Chelatkomplex, quadratisch-planar.',
          'Test for Ni²⁺ (Chugaev reaction). Two dimethylglyoxime molecules grip the nickel ion with two N atoms each: a chelate complex, square planar.',
        ),
      };
    case 'ni2+nh3':
      return {
        color: COMPLEXES['ni-ammin'].color,
        observation: L('Die grüne Lösung wird blauviolett.', 'The green solution turns blue-violet.'),
        equation: '[Ni(H2O)6]^2+ + 6 NH3 → [Ni(NH3)6]^2+ + 6 H2O',
        test: false,
        explain: L(
          'Alle sechs Wassermoleküle werden durch Ammoniak ersetzt. Als Nachweis ist Diacetyldioxim eindeutiger.',
          'All six water molecules are replaced by ammonia. Dimethylglyoxime is the more specific test.',
        ),
      };
    case 'co2+hcl':
      return {
        color: COMPLEXES.cocl4.color,
        observation: L('Die rosa Lösung wird blau.', 'The pink solution turns blue.'),
        equation: '[Co(H2O)6]^2+ + 4 Cl^- ⇌ [CoCl4]^2- + 6 H2O',
        test: true,
        explain: L(
          'Ligandenaustausch und Wechsel der Gestalt: oktaedrisch (rosa) → tetraedrisch (blau). Mit Wasser verdünnt wird die Lösung wieder rosa.',
          'Ligand exchange and change of shape: octahedral (pink) → tetrahedral (blue). Diluted with water the solution turns pink again.',
        ),
      };
    case 'co2+scn':
      return {
        color: { hue: 'blue', strength: 0.75, name: L('blau', 'blue') },
        observation: L('Die Lösung wird blau (besonders deutlich nach Zugabe von Aceton).', 'The solution turns blue (especially clearly after adding acetone).'),
        equation: '[Co(H2O)6]^2+ + 4 SCN^- → [Co(SCN)4]^2- + 6 H2O',
        test: true,
        explain: L('Nachweis für Co²⁺: Der blaue Tetrathiocyanatocobaltat-Komplex entsteht.', 'Test for Co²⁺: the blue tetrathiocyanatocobaltate complex forms.'),
      };
    case 'ag+nh3':
      return {
        color: COLORLESS,
        observation: L(
          'Erst bildet sich etwas braunes Silberoxid, im Überschuss bleibt eine klare, farblose Lösung.',
          'First a little brown silver oxide forms; in excess a clear, colourless solution remains.',
        ),
        equation: 'Ag^+ + 2 NH3 → [Ag(NH3)2]^+',
        test: false,
        explain: L(
          'Es entsteht der farblose Diamminsilber(I)-Komplex. Nicht jeder Komplex ist farbig: Silber(I) hat eine volle d-Schale.',
          'The colourless diamminesilver(I) complex forms. Not every complex is coloured: silver(I) has a full d shell.',
        ),
      };
    case 'ag+hcl':
      return {
        color: COLORLESS,
        precipitate: { hue: 'blue', strength: 0, name: L('weiß', 'white') },
        observation: L('Ein weißer, käsiger Niederschlag entsteht. Er löst sich in Ammoniak-Lösung.', 'A white, curdy precipitate forms. It dissolves in ammonia solution.'),
        equation: 'Ag^+ + Cl^- → AgCl',
        test: true,
        explain: L(
          'Silberchlorid fällt aus (Nachweis für Ag⁺ bzw. Cl⁻). In Ammoniak löst es sich, weil der Diamminsilber-Komplex entsteht.',
          'Silver chloride precipitates (test for Ag⁺ or Cl⁻). It dissolves in ammonia because the diamminesilver complex forms.',
        ),
      };
    default:
      return NONE(probe);
  }
}

/** Das passende Nachweis-Reagenz je Ion (für Aufgaben und den Hinweis) */
export const BEST_REAGENT: Record<ProbeId, ReagentId> = { fe3: 'scn', fe2: 'rot', cu2: 'nh3', ni2: 'dmg', co2: 'hcl', ag: 'hcl' };

/** Alle Gleichungen, die die Simulation anzeigt (für den Bilanztest) */
export function allEquations(): string[] {
  const out: string[] = [];
  for (const p of PROBE_IDS) for (const r of REAGENT_IDS) {
    const e = testResult(p, r).equation;
    if (e) out.push(e);
  }
  for (const id of Object.keys(SYSTEMS) as SystemId[]) out.push(overallEquation(SYSTEMS[id], true));
  for (const id of Object.keys(CHELATE_PAIRS) as ChelatePairId[]) out.push(chelateEquation(CHELATE_PAIRS[id], true));
  return out;
}

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export interface Task {
  level: 1 | 2;
  /** erst vermuten, dann prüfen */
  predict?: boolean;
  text: Text;
  choices?: Text[];
  /** richtige Zahl bzw. Nummer der richtigen Auswahl (1 …) */
  answer: number;
  tol?: number;
  solution: Text;
  /** Komplex, der bei der Lösung gezeigt wird */
  show?: ComplexId;
}

const TASKS: Task[] = [
  {
    level: 1,
    text: L('Welche Ladung hat das Komplex-Ion aus einem Fe³⁺-Ion und sechs Cyanid-Ionen (CN⁻)?', 'What is the charge of the complex ion made of one Fe³⁺ ion and six cyanide ions (CN⁻)?'),
    answer: -3,
    solution: L('+3 + 6 · (−1) = −3, also [Fe(CN)₆]³⁻ (Hexacyanidoferrat(III)-Ion).', '+3 + 6 · (−1) = −3, so [Fe(CN)₆]³⁻ (hexacyanidoferrate(III) ion).'),
    show: 'fecn6-3',
  },
  {
    level: 1,
    text: L('Wie groß ist die Koordinationszahl in [Cu(NH₃)₄(H₂O)₂]²⁺?', 'What is the coordination number in [Cu(NH₃)₄(H₂O)₂]²⁺?'),
    answer: 6,
    solution: L('4 Ammoniak + 2 Wasser = 6 Bindungen zum Zentralion: Koordinationszahl 6, oktaedrisch.', '4 ammonia + 2 water = 6 bonds to the central ion: coordination number 6, octahedral.'),
    show: 'cu-ammin',
  },
  {
    level: 1,
    text: L('Welche Oxidationszahl hat Cobalt in [CoCl₄]²⁻?', 'What is the oxidation number of cobalt in [CoCl₄]²⁻?'),
    answer: 2,
    solution: L('x + 4 · (−1) = −2 → x = +2. Cobalt(II).', 'x + 4 · (−1) = −2 → x = +2. Cobalt(II).'),
    show: 'cocl4',
  },
  {
    level: 1,
    text: L('Welche Gestalt hat [CoCl₄]²⁻?', 'What shape is [CoCl₄]²⁻?'),
    choices: [L('linear', 'linear'), L('tetraedrisch', 'tetrahedral'), L('oktaedrisch', 'octahedral')],
    answer: 2,
    solution: L('Um das Co²⁺ haben nur vier große Chlorid-Liganden Platz; sie stoßen sich ab und gehen sich möglichst aus dem Weg: tetraedrisch, Winkel 109,5°.', 'Only four large chloride ligands fit around the Co²⁺; they repel each other and keep as far apart as possible: tetrahedral, angle 109.5°.'),
    show: 'cocl4',
  },
  {
    level: 1,
    text: L('Mit welchem Reagenz weist man Fe³⁺-Ionen nach?', 'Which reagent is used to test for Fe³⁺ ions?'),
    choices: [L('Ammoniak-Lösung', 'ammonia solution'), L('Kaliumthiocyanat-Lösung', 'potassium thiocyanate solution'), L('Salzsäure', 'hydrochloric acid')],
    answer: 2,
    solution: L('Thiocyanat färbt Fe³⁺-Lösungen blutrot: [Fe(SCN)(H₂O)₅]²⁺.', 'Thiocyanate turns Fe³⁺ solutions blood red: [Fe(SCN)(H₂O)₅]²⁺.'),
    show: 'fe-scn',
  },
  {
    level: 1,
    predict: true,
    text: L('Vermute: Zu hellblauer Kupfersulfat-Lösung gibt man Ammoniak-Lösung im Überschuss. Welche Farbe hat die Lösung danach?', 'Predict: ammonia solution is added in excess to light-blue copper sulfate solution. What colour is the solution afterwards?'),
    choices: [L('farblos', 'colourless'), L('tiefblau', 'deep blue'), L('rot', 'red')],
    answer: 2,
    solution: L('Tiefblau: Ammoniak verdrängt Wasser, es entsteht [Cu(NH₃)₄(H₂O)₂]²⁺.', 'Deep blue: ammonia replaces water, forming [Cu(NH₃)₄(H₂O)₂]²⁺.'),
    show: 'cu-ammin',
  },
  {
    level: 1,
    text: L('Wie heißt [Ag(NH₃)₂]⁺?', 'What is the name of [Ag(NH₃)₂]⁺?'),
    choices: [L('Diamminsilber(I)-Ion', 'diamminesilver(I) ion'), L('Silberdiammin(II)-Ion', 'silverdiammine(II) ion'), L('Diaquasilber(I)-Ion', 'diaquasilver(I) ion')],
    answer: 1,
    solution: L('Zwei (di) Ammoniak-Liganden (ammin), Zentralion Silber mit Oxidationszahl +1: Diamminsilber(I)-Ion.', 'Two (di) ammonia ligands (ammine), central ion silver with oxidation number +1: diamminesilver(I) ion.'),
    show: 'ag-ammin',
  },
  {
    level: 2,
    text: L('EDTA⁴⁻ bindet ein Ca²⁺-Ion. Welche Ladung hat der Komplex?', 'EDTA⁴⁻ binds a Ca²⁺ ion. What is the charge of the complex?'),
    answer: -2,
    solution: L('+2 + (−4) = −2: [Ca(edta)]²⁻. EDTA ist sechszähnig, die Koordinationszahl ist 6.', '+2 + (−4) = −2: [Ca(edta)]²⁻. EDTA is hexadentate, the coordination number is 6.'),
    show: 'ca-edta',
  },
  {
    level: 2,
    text: L('Wie viele Bindungen bildet ein Ethylendiamin-Molekül (en) zum Zentralion?', 'How many bonds does one ethylenediamine molecule (en) form to the central ion?'),
    answer: 2,
    solution: L('Zwei: en hat zwei N-Atome mit freiem Elektronenpaar und ist zweizähnig. Mit dem Zentralion entsteht ein Fünfring (Chelatring).', 'Two: en has two N atoms with a lone pair and is bidentate. With the central ion it forms a five-membered (chelate) ring.'),
    show: 'ni-en',
  },
  {
    level: 2,
    text: L('[Ni(NH₃)₆]²⁺ + 3 en ⇌ [Ni(en)₃]²⁺ + 6 NH₃. Um wie viele Teilchen nimmt die Teilchenzahl von links nach rechts zu?', '[Ni(NH₃)₆]²⁺ + 3 en ⇌ [Ni(en)₃]²⁺ + 6 NH₃. By how many particles does the number of particles increase from left to right?'),
    answer: 3,
    solution: L('Links 1 + 3 = 4 Teilchen, rechts 1 + 6 = 7 Teilchen: drei mehr. Die Entropie steigt – das ist der Hauptgrund für den Chelateffekt.', 'Left 1 + 3 = 4 particles, right 1 + 6 = 7 particles: three more. Entropy increases – the main reason for the chelate effect.'),
    show: 'ni-en',
  },
  {
    level: 2,
    text: L('Welche Oxidationszahl hat Nickel in [Ni(CO)₄]?', 'What is the oxidation number of nickel in [Ni(CO)₄]?'),
    answer: 0,
    solution: L('CO ist neutral, der Komplex ist neutral: x + 4 · 0 = 0 → Nickel(0).', 'CO is neutral and the complex is neutral: x + 4 · 0 = 0 → nickel(0).'),
    show: 'ni-co4',
  },
  {
    level: 2,
    predict: true,
    text: L('Vermute: Zu Eisen(III)-chlorid-Lösung gibt man Ammoniak-Lösung im Überschuss. Was beobachtet man?', 'Predict: excess ammonia solution is added to iron(III) chloride solution. What do you observe?'),
    choices: [L('tiefblaue Lösung (Amminkomplex)', 'deep blue solution (ammine complex)'), L('rostbrauner Niederschlag', 'rust-brown precipitate'), L('keine Veränderung', 'no change')],
    answer: 2,
    solution: L('Eisen(III)-hydroxid fällt aus. Ammoniak wirkt als Base, ein Amminkomplex entsteht nicht.', 'Iron(III) hydroxide precipitates. Ammonia acts as a base; no ammine complex forms.'),
  },
  {
    level: 2,
    text: L(
      'Die stufenweisen Bildungskonstanten von [Cu(NH₃)₄(H₂O)₂]²⁺ sind lg K₁ = 4,04, lg K₂ = 3,43, lg K₃ = 2,80, lg K₄ = 1,48. Wie groß ist lg β₄?',
      'The stepwise formation constants of [Cu(NH₃)₄(H₂O)₂]²⁺ are lg K₁ = 4.04, lg K₂ = 3.43, lg K₃ = 2.80, lg K₄ = 1.48. What is lg β₄?',
    ),
    answer: 11.75,
    tol: 0.015,
    solution: L('β₄ = K₁ · K₂ · K₃ · K₄, also lg β₄ = 4,04 + 3,43 + 2,80 + 1,48 = 11,75.', 'β₄ = K₁ · K₂ · K₃ · K₄, so lg β₄ = 4.04 + 3.43 + 2.80 + 1.48 = 11.75.'),
  },
  {
    level: 2,
    text: L('Wie viele verschiedene Anordnungen (Isomere) gibt es für den quadratisch-planaren Komplex [Pt(NH₃)₂Cl₂]?', 'How many different arrangements (isomers) are there for the square-planar complex [Pt(NH₃)₂Cl₂]?'),
    answer: 2,
    solution: L('Zwei: cis (gleiche Liganden nebeneinander, Krebsmedikament cis-Platin) und trans (gegenüber).', 'Two: cis (identical ligands next to each other, the anticancer drug cisplatin) and trans (opposite).'),
    show: 'cisplatin',
  },
];

export const TASK_COUNT = TASKS.length;

/** Aufgabe Nr. n (1 …), danach wieder von vorn */
export function makeTask(n: number): Task {
  const i = ((Math.round(n) - 1) % TASKS.length + TASKS.length) % TASKS.length;
  return TASKS[i]!;
}

/** Zahl aus der Eingabe (Komma oder Punkt, Minuszeichen auch als „−“) */
export function parseAnswer(s: string): number | null {
  const t = s.trim().replace(',', '.').replace('−', '-').replace(/^\+/, '');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/** richtig/falsch, null bei unlesbarer Eingabe */
export function checkTask(task: Task, input: string): boolean | null {
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= (task.tol ?? 1e-9);
}

/* ------------------------------------------------------------------ */
/* Formel-Hilfen                                                       */
/* ------------------------------------------------------------------ */

/** „[Fe(CN)6]^4- + SCN^-“ → Anzeigeform mit tiefgestellten Ziffern und Ladung */
export function prettyEquation(eq: string): string {
  const sub: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  return eq
    .split(' ')
    .map((tok) => {
      if (/^\d+$/.test(tok) || tok === '+' || tok === '→' || tok === '⇌') return tok;
      const m = /^(.*?)(\^(\d*)([+-]))?$/.exec(tok)!;
      const body = m[1]!.replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, d: string) => a + d.replace(/\d/g, (x) => sub[x]!));
      const q = m[2] ? (m[4] === '+' ? 1 : -1) * (m[3] ? Number(m[3]) : 1) : 0;
      return body + superCharge(q);
    })
    .join(' ');
}
