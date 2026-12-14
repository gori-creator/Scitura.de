/**
 * Nanomaterialien: Rechenlogik ohne Zeichnen.
 * - Würfel teilen: Zahl, Oberfläche und Volumen; Würfel aus Atomen mit
 *   Anteil der Oberflächenatome.
 * - Lotus-Effekt: Kontaktwinkel nach Cassie-Baxter, Tropfenform, Abrollen.
 * - Kohlenstoff-Modifikationen: Eigenschaften und Strukturmodelle (Atome und
 *   Bindungen in 3D).
 * - Gold-Nanoteilchen: Absorptionsbande (Plasmon) nach Durchmesser, Farbe der
 *   Lösung aus dem durchgelassenen Licht.
 * - Chancen und Risiken: Bewertung aus Gefährlichkeit, Freisetzung und
 *   Aufnahmeweg (vereinfachtes Modell zum Üben).
 * Werte und Quellen im Steckbrief `docs/chemie/steckbriefe/nanomaterialien.md`.
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Würfel teilen                                                       */
/* ------------------------------------------------------------------ */

/** Schritte: Kante 1 cm, 1 mm, 100 µm, 10 µm, 1 µm, 100 nm, 10 nm, 1 nm */
export const CUBE_STEPS = 7;
export type CubeStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const isCubeStep = (n: number): n is CubeStep => Number.isInteger(n) && n >= 0 && n <= CUBE_STEPS;

/** Kantenlänge in Metern */
export const cubeEdge = (s: CubeStep): number => 1e-2 / 10 ** s;
/** Kantenlänge in Nanometern */
export const cubeEdgeNm = (s: CubeStep): number => cubeEdge(s) * 1e9;
/** Zahl der Würfel (10 hoch …) */
export const cubeCountExp = (s: CubeStep): number => 3 * s;
/** Gesamtoberfläche in m² (am Anfang 6 cm²) */
export const cubeArea = (s: CubeStep): number => 6e-4 * 10 ** s;
/** Gesamtvolumen in cm³ (bleibt 1 cm³) */
export const CUBE_VOLUME_CM3 = 1;
/** Verhältnis Oberfläche zu Volumen in 1/m */
export const cubeRatio = (s: CubeStep): number => 6 / cubeEdge(s);
/** Nanobereich: 1–100 nm */
export const isNano = (edgeNm: number): boolean => edgeNm >= 1 - 1e-9 && edgeNm <= 100 + 1e-9;

/** Kantenlänge als Text mit passender Einheit */
export function edgeText(s: CubeStep): { value: number; unit: string } {
  const nm = cubeEdgeNm(s);
  if (nm >= 1e7) return { value: nm / 1e7, unit: 'cm' };
  if (nm >= 1e6) return { value: nm / 1e6, unit: 'mm' };
  if (nm >= 1e3) return { value: nm / 1e3, unit: 'µm' };
  return { value: nm, unit: 'nm' };
}

/** Vergleich der Gesamtoberfläche mit bekannten Flächen */
export const AREA_COMPARE: { m2: number; name: Localized }[] = [
  { m2: 6e-4, name: L('eine Briefmarke', 'a postage stamp') },
  { m2: 6e-3, name: L('eine Spielkarte', 'a playing card') },
  { m2: 6e-2, name: L('ein DIN-A4-Blatt', 'a sheet of A4 paper') },
  { m2: 0.6, name: L('ein Schultisch', 'a school desk') },
  { m2: 6, name: L('ein kleines Zimmer (2 m × 3 m)', 'a small room (2 m × 3 m)') },
  { m2: 60, name: L('ein Klassenzimmer', 'a classroom') },
  { m2: 600, name: L('eine Turnhalle', 'a gym') },
  { m2: 6000, name: L('fast ein Fußballfeld', 'almost a football pitch') },
];

export const areaCompare = (s: CubeStep): Localized => AREA_COMPARE[s]!.name;

/** Durchmesser eines Goldatoms in nm (Atomabstand im Metall) */
export const AU_ATOM_NM = 0.288;

/** Atome entlang einer Würfelkante */
export const atomsPerEdge = (edgeNm: number): number => Math.max(1, Math.round(edgeNm / AU_ATOM_NM));

/** Anteil der Atome an der Oberfläche eines Würfels aus n × n × n Atomen */
export function surfaceFraction(n: number): number {
  const k = Math.max(1, Math.round(n));
  if (k <= 2) return 1;
  return 1 - ((k - 2) / k) ** 3;
}

/** Anteil der Oberflächenatome einer Kugel mit Durchmesser d (eine Atomlage) */
export function sphereSurfaceFraction(dNm: number): number {
  if (dNm <= 2 * AU_ATOM_NM) return 1;
  return 1 - ((dNm - 2 * AU_ATOM_NM) / dNm) ** 3;
}

/** Größenleiter: bekannte Dinge in Metern */
export const SIZE_LADDER: { m: number; name: Localized }[] = [
  { m: 2.9e-10, name: L('Goldatom', 'gold atom') },
  { m: 7e-10, name: L('Fulleren C₆₀', 'fullerene C₆₀') },
  { m: 2e-9, name: L('DNA-Strang (Dicke)', 'DNA strand (width)') },
  { m: 1e-7, name: L('Virus', 'virus') },
  { m: 5e-7, name: L('Wellenlänge des Lichts', 'wavelength of light') },
  { m: 2e-6, name: L('Bakterium', 'bacterium') },
  { m: 7e-6, name: L('rotes Blutkörperchen', 'red blood cell') },
  { m: 8e-5, name: L('Haar (Dicke)', 'hair (width)') },
  { m: 1e-3, name: L('Sandkorn', 'grain of sand') },
  { m: 1e-2, name: L('Zuckerwürfel', 'sugar cube') },
];

/** Grenze des Lichtmikroskops (etwa die halbe Wellenlänge) */
export const LIGHT_MICROSCOPE_M = 2e-7;

export type CubeGuess = 'groesser' | 'gleich' | 'kleiner';
export const CUBE_RIGHT: CubeGuess = 'groesser';

/* ------------------------------------------------------------------ */
/* Lotus-Effekt                                                        */
/* ------------------------------------------------------------------ */

export type SurfaceId = 'glas' | 'wachs' | 'lotus' | 'textil';
export const SURFACES: SurfaceId[] = ['glas', 'wachs', 'lotus', 'textil'];
export const isSurface = (s: unknown): s is SurfaceId => SURFACES.includes(s as SurfaceId);

/** Kontaktwinkel von glattem Wachs (Grad) */
export const WAX_ANGLE = 105;

export interface SurfaceData {
  name: Localized;
  short: Localized;
  /** Kontaktwinkel der glatten Fläche (Grad) */
  theta: number;
  /** Anteil der Fläche, auf dem der Tropfen aufliegt (Noppen); null = glatt */
  f: number | null;
  /** Abrollwinkel (Grad); null = Tropfen haftet */
  roll: number | null;
  /** Anteil des Schmutzes, den ein abrollender Tropfen mitnimmt */
  clean: number;
  /** Foto-Schlüssel */
  image?: string;
  how: Localized;
}

export const SURFACE: Record<SurfaceId, SurfaceData> = {
  glas: { name: L('Glas (sauber)', 'glass (clean)'), short: L('Glas', 'Glass'), theta: 25, f: null, roll: null, clean: 0, how: L('glatt, Wasser benetzt es gut', 'smooth, water wets it well') },
  wachs: { name: L('glattes Wachs', 'smooth wax'), short: L('Wachs', 'Wax'), theta: WAX_ANGLE, f: null, roll: 35, clean: 0.3, image: 'wachs', how: L('glatt, aber wasserabweisend', 'smooth but water-repellent') },
  lotus: { name: L('Lotusblatt', 'lotus leaf'), short: L('Lotusblatt', 'Lotus leaf'), theta: WAX_ANGLE, f: 0.05, roll: 4, clean: 0.95, image: 'lotusblatt', how: L('Noppen mit Wachskristallen', 'bumps with wax crystals') },
  textil: { name: L('Nano-Textil', 'nano textile'), short: L('Nano-Textil', 'Nano textile'), theta: WAX_ANGLE, f: 0.15, roll: 12, clean: 0.85, image: 'nanotextil', how: L('Fasern mit wasserabweisenden Nanoteilchen', 'fibres with water-repellent nanoparticles') },
};

/** Cassie-Baxter: cos θ* = f · (cos θ + 1) − 1 (Grad) */
export function cassie(thetaDeg: number, f: number): number {
  const c = clamp(f, 0, 1) * (Math.cos((thetaDeg * Math.PI) / 180) + 1) - 1;
  return (Math.acos(clamp(c, -1, 1)) * 180) / Math.PI;
}

/** Kontaktwinkel auf einer Fläche (Grad) */
export function contactAngle(id: SurfaceId): number {
  const s = SURFACE[id];
  return s.f === null ? s.theta : cassie(s.theta, s.f);
}

export type DropGuess = 'flach' | 'gewoelbt' | 'kugel';

/** Form des Tropfens aus dem Kontaktwinkel */
export function dropShape(angle: number): DropGuess {
  return angle < 70 ? 'flach' : angle <= 140 ? 'gewoelbt' : 'kugel';
}

export const dropRight = (id: SurfaceId): DropGuess => dropShape(contactAngle(id));

/** Rollt der Tropfen bei diesem Kippwinkel ab? */
export function rolls(id: SurfaceId, tilt: number): boolean {
  const r = SURFACE[id].roll;
  return r !== null && tilt >= r;
}

export const TILT_MAX = 60;

/* ------------------------------------------------------------------ */
/* Kohlenstoff                                                         */
/* ------------------------------------------------------------------ */

export type CarbonId = 'diamant' | 'graphit' | 'graphen' | 'roehre' | 'fulleren';
export const CARBONS: CarbonId[] = ['diamant', 'graphit', 'graphen', 'roehre', 'fulleren'];
export const isCarbon = (s: unknown): s is CarbonId => CARBONS.includes(s as CarbonId);

export type ConductGuess = 'ja' | 'nein';

export interface CarbonData {
  name: Localized;
  /** Bindungen je Atom */
  bonds: number;
  /** Aufbau in Worten */
  build: Localized;
  /** Dimension: 3D, Schichten, 2D, 1D, 0D */
  dim: Localized;
  conducts: ConductGuess;
  conductText: Localized;
  hard: Localized;
  look: Localized;
  /** C–C-Bindungslänge in pm */
  bondPm: number;
  /** Dichte in g/cm³ oder null */
  density: number | null;
  extra: Localized;
  use: Localized;
  image?: string;
  nano: boolean;
}

export const CARBON: Record<CarbonId, CarbonData> = {
  diamant: {
    name: L('Diamant', 'Diamond'),
    bonds: 4,
    build: L('jedes Atom an 4 Nachbarn, ein Netz in alle Richtungen', 'each atom bonded to 4 neighbours, a network in all directions'),
    dim: L('3D-Netz', '3D network'),
    conducts: 'nein',
    conductText: L('leitet nicht: alle Außenelektronen sitzen fest in Bindungen', 'does not conduct: all outer electrons are held in bonds'),
    hard: L('härtester natürlicher Stoff', 'hardest natural substance'),
    look: L('farblos, durchsichtig, funkelt', 'colourless, transparent, sparkles'),
    bondPm: 154,
    density: 3.51,
    extra: L('Schneidwerkzeuge, Bohrköpfe, Schmuck', 'cutting tools, drill bits, jewellery'),
    use: L('Bohrer und Schmuck', 'drills and jewellery'),
    image: 'diamant',
    nano: false,
  },
  graphit: {
    name: L('Graphit', 'Graphite'),
    bonds: 3,
    build: L('Sechsecke in flachen Schichten, die Schichten halten nur schwach zusammen', 'hexagons in flat layers held together only weakly'),
    dim: L('Schichten', 'layers'),
    conducts: 'ja',
    conductText: L('leitet: je Atom ist ein Elektron in der Schicht frei beweglich', 'conducts: one electron per atom can move freely within the layer'),
    hard: L('weich, Schichten gleiten (Bleistift)', 'soft, layers slide (pencil)'),
    look: L('grauschwarz, metallisch glänzend', 'grey-black, metallic shine'),
    bondPm: 142,
    density: 2.26,
    extra: L('Schichtabstand 335 pm; Bleistiftminen, Elektroden, Schmiermittel', 'layer spacing 335 pm; pencil leads, electrodes, lubricant'),
    use: L('Bleistift und Elektroden', 'pencils and electrodes'),
    image: 'graphit',
    nano: false,
  },
  graphen: {
    name: L('Graphen', 'Graphene'),
    bonds: 3,
    build: L('eine einzige Schicht aus Sechsecken, nur ein Atom dick', 'a single layer of hexagons, only one atom thick'),
    dim: L('2D: eine Atomlage', '2D: one atomic layer'),
    conducts: 'ja',
    conductText: L('leitet sehr gut in der Schicht', 'conducts very well within the layer'),
    hard: L('sehr reißfest, biegsam', 'very tear-resistant, flexible'),
    look: L('fast durchsichtig (schluckt 2,3 % des Lichts)', 'almost transparent (absorbs 2.3 % of light)'),
    bondPm: 142,
    density: null,
    extra: L('0,34 nm dick; Forschung für Displays, Sensoren, Akkus', '0.34 nm thick; research for displays, sensors, batteries'),
    use: L('Sensoren und Displays (Forschung)', 'sensors and displays (research)'),
    nano: true,
  },
  roehre: {
    name: L('Nanoröhre', 'Nanotube'),
    bonds: 3,
    build: L('eine Graphenschicht, zur Röhre aufgerollt', 'a graphene layer rolled into a tube'),
    dim: L('1D: Röhre, etwa 1 nm dick', '1D: tube, about 1 nm wide'),
    conducts: 'ja',
    conductText: L('leitet entlang der Röhre (je nach Aufrollen wie ein Metall oder ein Halbleiter)', 'conducts along the tube (like a metal or a semiconductor, depending on how it is rolled)'),
    hard: L('sehr zugfest und leicht', 'very strong in tension and light'),
    look: L('schwarzes, flockiges Pulver', 'black, fluffy powder'),
    bondPm: 142,
    density: 1.4,
    extra: L('Verstärkung in Sportgeräten, leitfähige Kunststoffe', 'reinforcement in sports gear, conductive plastics'),
    use: L('Tennisschläger und Fahrräder', 'tennis rackets and bicycles'),
    nano: true,
  },
  fulleren: {
    name: L('Fulleren C₆₀', 'Fullerene C₆₀'),
    bonds: 3,
    build: L('60 Atome als Kugel aus 12 Fünfecken und 20 Sechsecken', '60 atoms forming a ball of 12 pentagons and 20 hexagons'),
    dim: L('0D: Kugel, 0,7 nm', '0D: ball, 0.7 nm'),
    conducts: 'nein',
    conductText: L('leitet als Feststoff kaum: die Kugeln berühren sich nur schwach', 'hardly conducts as a solid: the balls touch only weakly'),
    hard: L('weich, Kristalle aus Kugeln', 'soft, crystals made of balls'),
    look: L('braunschwarzes Pulver, gelöst violett', 'brown-black powder, purple in solution'),
    bondPm: 142,
    density: 1.65,
    extra: L('Bindungen 139 pm und 145 pm; Forschung für Solarzellen', 'bonds 139 pm and 145 pm; research for solar cells'),
    use: L('Solarzellen (Forschung)', 'solar cells (research)'),
    nano: true,
  },
};

/** Graphit: Schichtabstand in nm */
export const LAYER_NM = 0.335;
/** Graphenschichten in einem Blättchen der Dicke d (mm), in Millionen */
export const layersMillion = (dMm: number): number => (dMm * 1e-3) / (LAYER_NM * 1e-9) / 1e6;

/** Fulleren Cn: Bindungen und Sechsecke (immer 12 Fünfecke) */
export const fullereneBonds = (n: number): number => (3 * n) / 2;
export const fullereneHexagons = (n: number): number => n / 2 - 10;

export type Vec3 = [number, number, number];

export interface Structure {
  atoms: Vec3[];
  bonds: [number, number][];
  /** Bindungen zwischen Schichten (gestrichelt) */
  weak: [number, number][];
}

/** Bindungen nach Abstand suchen */
function bondsByDistance(atoms: Vec3[], d: number, tol = 0.12): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i]!;
      const b = atoms[j]!;
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (Math.abs(dist - d) < tol * d) out.push([i, j]);
    }
  }
  return out;
}

/** Mittelpunkt in den Ursprung legen */
function center(atoms: Vec3[]): Vec3[] {
  const n = atoms.length || 1;
  const c = atoms.reduce((s, a) => [s[0] + a[0], s[1] + a[1], s[2] + a[2]] as Vec3, [0, 0, 0] as Vec3);
  return atoms.map((a) => [a[0] - c[0] / n, a[1] - c[1] / n, a[2] - c[2] / n]);
}

/** Bienenwaben-Gitter in der x-z-Ebene (Bindungslänge 1), Ausschnitt mit Radius rad */
function honeycomb(rad: number, y: number, shift = 0): Vec3[] {
  const out: Vec3[] = [];
  const a = Math.sqrt(3);
  for (let i = -8; i <= 8; i++) {
    for (let j = -8; j <= 8; j++) {
      const x0 = a * i + (a / 2) * j + shift * (a / 2);
      const z0 = 1.5 * j + shift * 0.5;
      for (const [dx, dz] of [
        [0, 0],
        [0, 1],
      ] as const) {
        const x = x0 + dx;
        const z = z0 + dz;
        if (Math.hypot(x, z) <= rad) out.push([x, y, z]);
      }
    }
  }
  return out;
}

/** Atome mit nur einem Nachbarn am Rand entfernen (sieht sauberer aus) */
function trim(atoms: Vec3[], d: number): Vec3[] {
  let cur = atoms;
  for (let k = 0; k < 2; k++) {
    const bonds = bondsByDistance(cur, d);
    const deg = new Array<number>(cur.length).fill(0);
    for (const [i, j] of bonds) {
      deg[i]!++;
      deg[j]!++;
    }
    cur = cur.filter((_, i) => deg[i]! >= 2);
  }
  return cur;
}

function diamond(): Structure {
  // Diamantgitter: kubisch-flächenzentriert mit zweiter Basis bei (¼, ¼, ¼); Kantenlänge 4 → Bindung √3
  const pts: Vec3[] = [];
  const base: Vec3[] = [
    [0, 0, 0],
    [0, 2, 2],
    [2, 0, 2],
    [2, 2, 0],
  ];
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++)
        for (const b of base)
          for (const o of [0, 1]) {
            const p: Vec3 = [b[0] + 4 * i + o, b[1] + 4 * j + o, b[2] + 4 * k + o];
            if (Math.hypot(p[0] - 1, p[1] - 1, p[2] - 1) <= 4.6) pts.push(p);
          }
  const atoms = center(trim(pts, Math.sqrt(3)));
  const s = 1 / Math.sqrt(3);
  const scaled = atoms.map((a) => [a[0] * s, a[1] * s, a[2] * s] as Vec3);
  return { atoms: scaled, bonds: bondsByDistance(scaled, 1), weak: [] };
}

function graphite(): Structure {
  const gap = 2.36; // 335 pm / 142 pm
  const layers = [honeycomb(3.4, -gap, 0), honeycomb(3.4, 0, 1), honeycomb(3.4, gap, 0)].map((l) => trim(l, 1));
  const atoms = layers.flat();
  const bonds = bondsByDistance(atoms, 1);
  // gestrichelte Linien zwischen Schichten: Atome genau übereinander
  const weak: [number, number][] = [];
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i]!;
      const b = atoms[j]!;
      if (Math.abs(Math.abs(a[1] - b[1]) - gap) < 0.01 && Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.05 && Math.hypot(a[0], a[2]) < 2.2) weak.push([i, j]);
    }
  return { atoms, bonds, weak };
}

function graphene(): Structure {
  const atoms = trim(honeycomb(5.2, 0, 0), 1);
  return { atoms, bonds: bondsByDistance(atoms, 1), weak: [] };
}

function nanotube(): Structure {
  // Zickzack-Röhre (10,0): Umfang 10 · √3, um die y-Achse gewickelt
  const n = 10;
  const a = Math.sqrt(3);
  const circ = n * a;
  const radius = circ / (2 * Math.PI);
  const atoms: Vec3[] = [];
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    // Zickzack: je Lage zwei Atomreihen
    const y = 1.5 * r;
    for (let i = 0; i < n; i++) {
      const x1 = a * i + (r % 2) * (a / 2);
      for (const [dx, dy] of [
        [0, 0],
        [0, 1],
      ] as const) {
        const ang = ((x1 + dx) / circ) * 2 * Math.PI;
        atoms.push([radius * Math.cos(ang), y + dy, radius * Math.sin(ang)]);
      }
    }
  }
  const c = center(atoms);
  return { atoms: c, bonds: bondsByDistance(c, 1, 0.08), weak: [] };
}

function fullerene(): Structure {
  const phi = (1 + Math.sqrt(5)) / 2;
  const seeds: Vec3[] = [
    [0, 1, 3 * phi],
    [1, 2 + phi, 2 * phi],
    [phi, 2, 2 * phi + 1],
  ];
  const set = new Map<string, Vec3>();
  for (const s of seeds) {
    for (let k = 0; k < 3; k++) {
      const p: Vec3 = [s[k % 3]!, s[(k + 1) % 3]!, s[(k + 2) % 3]!];
      for (const sx of [1, -1])
        for (const sy of [1, -1])
          for (const sz of [1, -1]) {
            const q: Vec3 = [p[0] * sx, p[1] * sy, p[2] * sz];
            set.set(q.map((x) => x.toFixed(4)).join(','), q);
          }
    }
  }
  const atoms = [...set.values()].map((a) => [a[0] / 2, a[1] / 2, a[2] / 2] as Vec3);
  return { atoms, bonds: bondsByDistance(atoms, 1, 0.05), weak: [] };
}

const STRUCT_CACHE = new Map<CarbonId, Structure>();

/** Strukturmodell (Bindungslänge 1, Mittelpunkt im Ursprung) */
export function structure(id: CarbonId): Structure {
  let s = STRUCT_CACHE.get(id);
  if (!s) {
    s = id === 'diamant' ? diamond() : id === 'graphit' ? graphite() : id === 'graphen' ? graphene() : id === 'roehre' ? nanotube() : fullerene();
    STRUCT_CACHE.set(id, s);
  }
  return s;
}

/** Zahl der Bindungen je Atom im Inneren (häufigster Wert) */
export function typicalDegree(s: Structure): number {
  const deg = new Array<number>(s.atoms.length).fill(0);
  for (const [i, j] of s.bonds) {
    deg[i]!++;
    deg[j]!++;
  }
  return Math.max(...deg);
}

/* ------------------------------------------------------------------ */
/* Gold-Nanoteilchen                                                   */
/* ------------------------------------------------------------------ */

export const GOLD_MIN = 5;
export const GOLD_MAX = 100;
export const GOLD_SIZES = [5, 10, 20, 40, 60, 80, 100] as const;

/** Maximum der Plasmonenbande (nm) nach Haiss u. a. 2007 */
export function plasmonPeak(dNm: number): number {
  const d = clamp(dNm, GOLD_MIN, GOLD_MAX);
  return 512 + 6.53 * Math.exp(0.0216 * d);
}

/** Maximum bei verklumpten Teilchen (nm) */
export const AGG_PEAK = 640;

export interface GoldBand {
  lmax: number;
  A: number;
  w: number;
}

/** Absorptionsbanden der Lösung (Plasmon plus Absorption des Goldes im Blauen) */
export function goldBands(dNm: number, salt: boolean): GoldBand[] {
  const d = clamp(dNm, GOLD_MIN, GOLD_MAX);
  if (salt) return [{ lmax: AGG_PEAK, A: 1.3, w: 80 }, { lmax: plasmonPeak(d), A: 0.45, w: 30 }];
  return [{ lmax: plasmonPeak(d), A: 1.7, w: 26 + 0.32 * d }];
}

/** Absorbanz bei λ (Banden plus Interband-Absorption unter 500 nm) */
export function goldAbsorbance(dNm: number, salt: boolean, l: number): number {
  const ib = 0.45 * Math.exp(-(l - 400) / 70);
  return goldBands(dNm, salt).reduce((s, b) => s + b.A * Math.exp(-0.5 * ((l - b.lmax) / b.w) ** 2), 0) + Math.max(0, ib);
}

/** Farbe des Lichts einer Wellenlänge (Näherung), Kanäle 0…1 */
export function wavelengthRGB(l: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 380 || l > 750) return [0, 0, 0];
  if (l < 440) [r, g, b] = [(440 - l) / 60, 0, 1];
  else if (l < 490) [r, g, b] = [0, (l - 440) / 50, 1];
  else if (l < 510) [r, g, b] = [0, 1, (510 - l) / 20];
  else if (l < 580) [r, g, b] = [(l - 510) / 70, 1, 0];
  else if (l < 645) [r, g, b] = [1, (645 - l) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const f = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 680 ? 0.3 + (0.7 * (750 - l)) / 70 : 1;
  return [r * f, g * f, b * f];
}

/**
 * Farbe der Lösung im weißen Licht (durchgelassenes Licht), 0…255 je Kanal.
 * Physikalische Farbe der Probe, daher nicht aus dem Theme.
 */
export function goldColor(dNm: number, salt: boolean): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  let wr = 0;
  let wg = 0;
  let wb = 0;
  for (let l = 380; l <= 750; l += 5) {
    const [cr, cg, cb] = wavelengthRGB(l);
    const t = 10 ** -goldAbsorbance(dNm, salt, l);
    r += cr * t;
    g += cg * t;
    b += cb * t;
    wr += cr;
    wg += cg;
    wb += cb;
  }
  return [Math.round((255 * r) / wr), Math.round((255 * g) / wg), Math.round((255 * b) / wb)];
}

export const rgbHex = (c: [number, number, number]): string => `#${c.map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('')}`;

export type GoldGuess = 'golden' | 'rot' | 'farblos';
export const GOLD_RIGHT: GoldGuess = 'rot';

/** Farbname der Lösung */
export function goldColorName(dNm: number, salt: boolean): Localized {
  if (salt) return L('blau-violett', 'blue-violet');
  const p = plasmonPeak(dNm);
  return p < 530 ? L('rubinrot', 'ruby red') : p < 550 ? L('rotviolett', 'red-violet') : L('violett', 'violet');
}

/** Atome in einem Goldteilchen (Molvolumen 10,2 cm³/mol → 0,01694 nm³ je Atom) */
export const AU_ATOM_VOLUME_NM3 = 0.01694;
export const goldAtoms = (dNm: number): number => ((Math.PI / 6) * dNm ** 3) / AU_ATOM_VOLUME_NM3;

/* ------------------------------------------------------------------ */
/* Chancen und Risiken                                                 */
/* ------------------------------------------------------------------ */

export type ProductId = 'sonnencreme' | 'spray' | 'socken' | 'schlaeger' | 'schnelltest' | 'pulver';
export const PRODUCTS: ProductId[] = ['sonnencreme', 'spray', 'socken', 'schlaeger', 'schnelltest', 'pulver'];
export const isProduct = (s: unknown): s is ProductId => PRODUCTS.includes(s as ProductId);

export type RiskGuess = 'gering' | 'pruefen' | 'hoch';
export type Level = 1 | 2 | 3;

export interface ProductData {
  name: Localized;
  short: Localized;
  nano: Localized;
  benefit: Localized;
  /** wo die Nanoteilchen sitzen */
  where: Localized;
  /** Aufnahmeweg */
  route: Localized;
  /** Gefährlichkeit des Stoffs (1 gering … 3 hoch) */
  hazard: Level;
  /** Freisetzung (1 fest gebunden … 3 frei als Pulver oder Spray) */
  release: Level;
  /** Aufnahmeweg (1 kaum, 2 Haut/Mund/Abwasser, 3 Lunge) */
  path: Level;
  why: Localized;
  care: Localized;
  image?: string;
}

export const PRODUCT: Record<ProductId, ProductData> = {
  sonnencreme: {
    name: L('Sonnencreme mit Nano-Titandioxid', 'Sunscreen with nano titanium dioxide'),
    short: L('Sonnencreme', 'Sunscreen'),
    nano: L('Titandioxid, Zinkoxid', 'titanium dioxide, zinc oxide'),
    benefit: L('Schützt vor UV-Licht und bleibt durchsichtig statt weiß.', 'Protects from UV light and stays transparent instead of white.'),
    where: L('in der Creme verteilt', 'spread in the cream'),
    route: L('Haut: gesunde Haut lässt die Teilchen nach heutigem Wissen nicht durch', 'skin: as far as we know, healthy skin does not let the particles through'),
    hazard: 1,
    release: 2,
    path: 1,
    why: L('Die Teilchen bleiben auf der Haut; Titandioxid ist wenig giftig.', 'The particles stay on the skin; titanium dioxide is of low toxicity.'),
    care: L('Nicht auf verletzte Haut, nicht verschlucken.', 'Not on injured skin, do not swallow.'),
    image: 'sonnencreme',
  },
  spray: {
    name: L('Sonnenspray mit Nano-Titandioxid', 'Sunscreen spray with nano titanium dioxide'),
    short: L('Sonnenspray', 'Sun spray'),
    nano: L('Titandioxid', 'titanium dioxide'),
    benefit: L('Schnell aufgesprüht, gleicher UV-Schutz.', 'Quickly sprayed on, same UV protection.'),
    where: L('als feiner Sprühnebel in der Luft', 'as a fine mist in the air'),
    route: L('Lunge: winzige Tröpfchen mit Teilchen können eingeatmet werden', 'lungs: tiny droplets with particles can be breathed in'),
    hazard: 1,
    release: 3,
    path: 3,
    why: L('Eingeatmete Nanoteilchen können tief in die Lunge gelangen. Darum sind Sprays mit Nano-Titandioxid in der EU nicht vorgesehen.', 'Inhaled nanoparticles can reach deep into the lungs. That is why sprays with nano titanium dioxide are not intended in the EU.'),
    care: L('Creme statt Spray; nicht ins Gesicht sprühen.', 'Cream instead of spray; do not spray onto the face.'),
    image: 'sonnenspray',
  },
  socken: {
    name: L('Sportsocken mit Nanosilber', 'Sports socks with nanosilver'),
    short: L('Socken', 'Socks'),
    nano: L('Silber', 'silver'),
    benefit: L('Silber hemmt Bakterien, die Socken riechen weniger.', 'Silver inhibits bacteria, the socks smell less.'),
    where: L('in den Fasern, löst sich beim Waschen teilweise', 'in the fibres, partly washed out'),
    route: L('Abwasser: Silber gelangt in die Kläranlage', 'waste water: silver reaches the sewage plant'),
    hazard: 2,
    release: 2,
    path: 2,
    why: L('Silber schadet auch nützlichen Bakterien in Kläranlage und Gewässern; was nach vielen Wäschen übrig bleibt, wird noch untersucht.', 'Silver also harms useful bacteria in sewage plants and rivers; what remains after many washes is still being studied.'),
    care: L('Nur wo nötig einsetzen, Wäsche nicht übertreiben.', 'Use only where needed.'),
    image: 'sportsocken',
  },
  schlaeger: {
    name: L('Tennisschläger mit Nanoröhren', 'Tennis racket with nanotubes'),
    short: L('Tennisschläger', 'Racket'),
    nano: L('Kohlenstoff-Nanoröhren', 'carbon nanotubes'),
    benefit: L('Leicht und trotzdem sehr fest.', 'Light and still very strong.'),
    where: L('fest im Kunststoff eingebunden', 'firmly bound in the plastic'),
    route: L('kaum: nur beim Schleifen, Zerbrechen oder Entsorgen kann Staub entstehen', 'hardly: dust can form only when sanding, breaking or disposing of it'),
    hazard: 3,
    release: 1,
    path: 1,
    why: L('Solange die Röhren im Kunststoff stecken, kommen sie nicht heraus. Beim Spielen besteht kein Kontakt.', 'As long as the tubes are inside the plastic, they cannot get out. There is no contact during play.'),
    care: L('Nicht zersägen oder schleifen; richtig entsorgen.', 'Do not saw or sand it; dispose of it properly.'),
    image: 'tennis',
  },
  schnelltest: {
    name: L('Schnelltest mit Gold-Nanoteilchen', 'Rapid test with gold nanoparticles'),
    short: L('Schnelltest', 'Rapid test'),
    nano: L('Gold', 'gold'),
    benefit: L('Der rote Strich im Test sind Gold-Nanoteilchen: ein Ergebnis in Minuten.', 'The red line in the test is gold nanoparticles: a result in minutes.'),
    where: L('fest im Teststreifen', 'fixed in the test strip'),
    route: L('kaum: der Streifen bleibt im Gehäuse', 'hardly: the strip stays in its case'),
    hazard: 1,
    release: 1,
    path: 1,
    why: L('Gold ist sehr reaktionsträge, die winzige Menge bleibt im Streifen.', 'Gold is very unreactive, and the tiny amount stays in the strip.'),
    care: L('Mit dem Hausmüll entsorgen.', 'Dispose of it with household waste.'),
    image: 'schnelltest',
  },
  pulver: {
    name: L('Nanoröhren-Pulver in der Fabrik', 'Nanotube powder in the factory'),
    short: L('Pulver (Fabrik)', 'Powder (factory)'),
    nano: L('Kohlenstoff-Nanoröhren', 'carbon nanotubes'),
    benefit: L('Rohstoff für leichte, feste Bauteile.', 'Raw material for light, strong parts.'),
    where: L('frei als feiner Staub', 'free as fine dust'),
    route: L('Lunge: Staub wird eingeatmet', 'lungs: dust is breathed in'),
    hazard: 3,
    release: 3,
    path: 3,
    why: L('Manche langen, steifen Nanoröhren gelten eingeatmet als möglicherweise krebserregend (ähnlich wie Asbestfasern).', 'Some long, stiff nanotubes are considered possibly carcinogenic when inhaled (similar to asbestos fibres).'),
    care: L('Geschlossene Anlagen, Absaugung, Atemschutz.', 'Closed systems, extraction, respiratory protection.'),
    image: 'nanoroehrenpulver',
  },
};

/** Punktzahl = Gefährlichkeit · Freisetzung · Weg (1…27) */
export const riskScore = (id: ProductId): number => PRODUCT[id].hazard * PRODUCT[id].release * PRODUCT[id].path;

/** Bewertung aus der Punktzahl: bis 4 gering, bis 12 genauer prüfen, sonst hoch */
export function riskClass(score: number): RiskGuess {
  return score <= 4 ? 'gering' : score <= 12 ? 'pruefen' : 'hoch';
}

export const riskRight = (id: ProductId): RiskGuess => riskClass(riskScore(id));

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

export function clamp(x: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, x));
}

/** sanfter Verlauf 0…1 */
export function ease(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** Pseudozufall aus einer ganzen Zahl (0…1) */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Runden auf `d` Stellen */
export function round(x: number, d = 0): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}

/** reproduzierbarer Zufall für die Aufgaben */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
