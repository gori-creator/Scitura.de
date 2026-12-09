/**
 * Rechenlogik „Kunststoffe: Eigenschaften und Recycling“: Kunststoffklassen
 * mit Modul-Temperatur-Verlauf und Verhalten beim Dehnen, Ketten im
 * Teilchenbild, Dichten von Kunststoffen und Trennflüssigkeiten,
 * Schwimm-Sink-Bewegung, Trennung eines Gemischs, werkstoffliches Recycling
 * und Verbrennung mit Massenbilanz.
 */
import { molarMass, parseFormula } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Kunststoffe                                                         */
/* ------------------------------------------------------------------ */

export const PLASTICS = ['pp', 'peld', 'pehd', 'ps', 'pet', 'pvc'] as const;
export type PlasticId = (typeof PLASTICS)[number];

export interface PlasticInfo {
  name: Localized;
  short: string;
  /** Recyclingcode (Dreieck) */
  code: number;
  /** Dichte in g/cm³ (Mittelwert, 20 °C) */
  rho: number;
  /** Summenformel der Wiederholungseinheit */
  unit: string;
  /** Heizwert in MJ/kg (gerundet) */
  heat: number;
  /** Glasübergangstemperatur in °C */
  tg: number;
  /** Schmelztemperatur in °C (null = amorph) */
  tm: number | null;
  /** Herstellung */
  made: 'polymerisation' | 'polykondensation';
  /** Farbe der Schnipsel */
  color: string;
  use: Localized;
}

export const PLASTIC: Record<PlasticId, PlasticInfo> = {
  pp: { name: L('Polypropen', 'Polypropene'), short: 'PP', code: 5, rho: 0.905, unit: 'C3H6', heat: 44, tg: -10, tm: 165, made: 'polymerisation', color: '#e9c46a', use: L('Deckel, Kisten, Becher', 'lids, crates, cups') },
  peld: { name: L('Polyethen niedriger Dichte', 'Low-density polyethene'), short: 'PE-LD', code: 4, rho: 0.92, unit: 'C2H4', heat: 43, tg: -110, tm: 110, made: 'polymerisation', color: '#8ecae6', use: L('Folien, Tüten', 'films, bags') },
  pehd: { name: L('Polyethen hoher Dichte', 'High-density polyethene'), short: 'PE-HD', code: 2, rho: 0.955, unit: 'C2H4', heat: 43, tg: -110, tm: 135, made: 'polymerisation', color: '#90be6d', use: L('Flaschen für Waschmittel, Rohre', 'detergent bottles, pipes') },
  ps: { name: L('Polystyrol', 'Polystyrene'), short: 'PS', code: 6, rho: 1.05, unit: 'C8H8', heat: 40, tg: 100, tm: null, made: 'polymerisation', color: '#f4f1de', use: L('Joghurtbecher, CD-Hüllen', 'yoghurt pots, CD cases') },
  pet: { name: L('Polyethylenterephthalat', 'Polyethylene terephthalate'), short: 'PET', code: 1, rho: 1.38, unit: 'C10H8O4', heat: 22, tg: 75, tm: 255, made: 'polykondensation', color: '#a8dadc', use: L('Getränkeflaschen, Fasern', 'drink bottles, fibres') },
  pvc: { name: L('Polyvinylchlorid', 'Polyvinyl chloride'), short: 'PVC', code: 3, rho: 1.39, unit: 'C2H3Cl', heat: 18, tg: 80, tm: null, made: 'polymerisation', color: '#adb5bd', use: L('Rohre, Fensterrahmen, Bodenbeläge', 'pipes, window frames, floor coverings') },
};

/* ------------------------------------------------------------------ */
/* Kunststoffklassen: Modul, Zustand, Dehnen                           */
/* ------------------------------------------------------------------ */

export const CLASSES = ['amorph', 'teilkrist', 'elastomer', 'duroplast'] as const;
export type ClassId = (typeof CLASSES)[number];

export interface ClassInfo {
  name: Localized;
  example: Localized;
  /** Glasübergangstemperatur (°C) */
  tg: number;
  /** Schmelz- bzw. Fließtemperatur (°C), null = schmilzt nicht */
  tm: number | null;
  /** Zersetzung (°C) */
  td: number;
  /** Vernetzungsstellen im Teilchenbild */
  links: number;
}

export const CLASS: Record<ClassId, ClassInfo> = {
  amorph: { name: L('Thermoplast, amorph', 'Thermoplastic, amorphous'), example: L('Polystyrol (PS)', 'polystyrene (PS)'), tg: 100, tm: 155, td: 350, links: 0 },
  teilkrist: { name: L('Thermoplast, teilkristallin', 'Thermoplastic, semi-crystalline'), example: L('Polyethen (PE-HD)', 'polyethene (HDPE)'), tg: -110, tm: 135, td: 350, links: 0 },
  elastomer: { name: L('Elastomer', 'Elastomer'), example: L('vulkanisierter Kautschuk', 'vulcanized rubber'), tg: -70, tm: null, td: 250, links: 7 },
  duroplast: { name: L('Duroplast', 'Thermoset'), example: L('Phenolharz (Bakelit)', 'phenolic resin (Bakelite)'), tg: 200, tm: null, td: 300, links: 34 },
};

/** Temperaturbereich des Reglers (°C) */
export const T_MIN = -100;
export const T_MAX = 350;

const sig = (x: number, x0: number, w: number) => 1 / (1 + Math.exp(-(x - x0) / w));

/**
 * Zehnerlogarithmus des Elastizitätsmoduls in Pa (qualitativ): glasartig
 * etwa 3 GPa, gummielastisch etwa 1 MPa, Schmelze darunter.
 */
export function logModulus(c: ClassId, T: number): number {
  const k = CLASS[c];
  switch (c) {
    case 'amorph':
      return 9.5 - 3.3 * sig(T, k.tg, 4) - 2.2 * sig(T, k.tm!, 8);
    case 'teilkrist':
      return 9.6 - 0.8 * sig(T, k.tg, 6) - 4.8 * sig(T, k.tm!, 4);
    case 'elastomer':
      return 9.5 - 3.2 * sig(T, k.tg, 5);
    default:
      return 9.7 - 0.4 * sig(T, k.tg, 15);
  }
}

export type State = 'glas' | 'zaeh' | 'gummi' | 'schmelze' | 'zersetzt';

/** Zustand bei der Temperatur T */
export function stateAt(c: ClassId, T: number): State {
  const k = CLASS[c];
  if (T >= k.td) return 'zersetzt';
  if (c === 'duroplast') return 'glas';
  if (T < k.tg) return 'glas';
  if (c === 'elastomer') return 'gummi';
  if (c === 'teilkrist') return T < k.tm! ? 'zaeh' : 'schmelze';
  return T < k.tm! ? 'gummi' : 'schmelze';
}

/** Beweglichkeit der Ketten im Teilchenbild (0 … 1) */
export function mobility(s: State): number {
  return { glas: 0.04, zaeh: 0.14, gummi: 0.4, schmelze: 1, zersetzt: 0.6 }[s];
}

/** Anteil geschmolzener Kristallbereiche (teilkristallin), 0 … 1 */
export function meltFraction(c: ClassId, T: number): number {
  const tm = CLASS[c].tm;
  if (c !== 'teilkrist' || tm === null) return 0;
  return Math.min(1, Math.max(0, (T - (tm - 15)) / 15));
}

export interface StretchResult {
  /** Probe bricht */
  broken: boolean;
  /** bleibende Dehnung nach dem Loslassen (Anteil) */
  permanent: number;
}

/**
 * Dehnen und Loslassen: Glasartige Proben brechen bei wenigen Prozent,
 * Elastomere federn ganz zurück, Thermoplaste verformen sich bleibend
 * (unvernetzte Ketten gleiten aneinander vorbei), Schmelzen fließen.
 */
export function stretch(c: ClassId, T: number, e: number): StretchResult {
  if (e <= 0) return { broken: false, permanent: 0 };
  const s = stateAt(c, T);
  if (s === 'zersetzt') return { broken: true, permanent: 0 };
  if (s === 'glas') return { broken: e > (c === 'duroplast' ? 0.01 : 0.03), permanent: 0 };
  if (s === 'gummi') return { broken: false, permanent: c === 'elastomer' ? 0 : 0.5 * e };
  if (s === 'zaeh') return { broken: false, permanent: Math.max(0, e - 0.1) };
  return { broken: false, permanent: e };
}

/* ------------------------------------------------------------------ */
/* Ketten im Teilchenbild                                              */
/* ------------------------------------------------------------------ */

export interface Pt {
  x: number;
  y: number;
}

export interface Chains {
  /** Ketten (Punkte im Einheitsquadrat) */
  chains: Pt[][];
  /** Lage der Kristallbereiche nach dem Schmelzen (nur teilkristallin, sonst gleich) */
  molten: Pt[][];
  /** Kette gehört zu einem Kristallbereich */
  crystal: boolean[];
  /** Vernetzungen: [Kette, Punkt, Kette, Punkt] */
  links: [number, number, number, number][];
}

function walk(rand: () => number, n: number, step: number): Pt[] {
  let x = 0.08 + rand() * 0.84;
  let y = 0.08 + rand() * 0.84;
  let a = rand() * Math.PI * 2;
  const pts: Pt[] = [{ x, y }];
  for (let i = 1; i < n; i++) {
    a += (rand() - 0.5) * 1.6;
    let nx = x + Math.cos(a) * step;
    let ny = y + Math.sin(a) * step;
    if (nx < 0.04 || nx > 0.96) {
      a = Math.PI - a;
      nx = x + Math.cos(a) * step;
    }
    if (ny < 0.04 || ny > 0.96) {
      a = -a;
      ny = y + Math.sin(a) * step;
    }
    x = Math.min(0.96, Math.max(0.04, nx));
    y = Math.min(0.96, Math.max(0.04, ny));
    pts.push({ x, y });
  }
  return pts;
}

/** gefaltete Kette (Kristall-Lamelle) im Rechteck */
function folded(x0: number, y0: number, w: number, h: number, folds: number, step: number): Pt[] {
  const pts: Pt[] = [];
  for (let f = 0; f < folds; f++) {
    const x = x0 + (w * f) / Math.max(1, folds - 1);
    const n = Math.max(2, Math.round(h / step));
    for (let i = 0; i <= n; i++) {
      const t = f % 2 === 0 ? i / n : 1 - i / n;
      pts.push({ x, y: y0 + t * h });
    }
  }
  return pts;
}

/** Kettenbild einer Klasse (reproduzierbar) */
export function chainSet(c: ClassId, seed = 3): Chains {
  const rand = rng(seed + CLASSES.indexOf(c) * 17);
  const step = 0.045;
  const chains: Pt[][] = [];
  const crystal: boolean[] = [];
  if (c === 'teilkrist') {
    chains.push(folded(0.14, 0.12, 0.22, 0.3, 7, step));
    chains.push(folded(0.58, 0.55, 0.26, 0.3, 8, step));
    crystal.push(true, true);
  }
  const count = c === 'teilkrist' ? 6 : 9;
  for (let i = 0; i < count; i++) {
    chains.push(walk(rand, 34, step));
    crystal.push(false);
  }
  const molten = chains.map((ch, i) => (crystal[i] ? walk(rand, ch.length, step) : ch));
  // Vernetzungen zwischen nahen Punkten verschiedener Ketten
  const links: [number, number, number, number][] = [];
  const want = CLASS[c].links;
  for (let tries = 0; tries < 4000 && links.length < want; tries++) {
    const a = Math.floor(rand() * chains.length);
    const b = Math.floor(rand() * chains.length);
    if (a === b) continue;
    const pa = Math.floor(rand() * chains[a]!.length);
    const pb = Math.floor(rand() * chains[b]!.length);
    const A = chains[a]![pa]!;
    const B = chains[b]![pb]!;
    if (Math.hypot(A.x - B.x, A.y - B.y) > 0.09) continue;
    if (links.some((l) => (l[0] === a && Math.abs(l[1] - pa) < 3) || (l[2] === b && Math.abs(l[3] - pb) < 3))) continue;
    links.push([a, pa, b, pb]);
  }
  return { chains, molten, crystal, links };
}

/* ------------------------------------------------------------------ */
/* Dichte: Kunststoffe und Trennflüssigkeiten                          */
/* ------------------------------------------------------------------ */

/** Kochsalzlösung bei 20 °C: Massenanteil NaCl in % → Dichte in g/cm³ */
export const SALT_TABLE: readonly [number, number][] = [
  [0, 0.9982],
  [2, 1.0125],
  [4, 1.0268],
  [6, 1.0413],
  [8, 1.0559],
  [10, 1.0707],
  [12, 1.0857],
  [14, 1.1009],
  [16, 1.1162],
  [18, 1.1319],
  [20, 1.1478],
  [22, 1.164],
  [24, 1.1804],
  [26, 1.1972],
];

/** Ethanol-Wasser-Gemisch bei 20 °C: Massenanteil Ethanol in % → Dichte in g/cm³ */
export const ETHANOL_TABLE: readonly [number, number][] = [
  [0, 0.9982],
  [10, 0.9819],
  [20, 0.9686],
  [30, 0.9539],
  [40, 0.9352],
  [50, 0.9139],
  [60, 0.8911],
  [70, 0.8676],
  [80, 0.8434],
  [90, 0.818],
  [100, 0.7893],
];

/** Gesättigte Kochsalzlösung: Massenanteil in % */
export const SALT_MAX = 26;

function interp(table: readonly [number, number][], x: number): number {
  if (x <= table[0]![0]) return table[0]![1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i]!;
    if (x <= x1) {
      const [x0, y0] = table[i - 1]!;
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1]![1];
}

export function saltDensity(w: number): number {
  return interp(SALT_TABLE, w);
}

export function ethanolDensity(w: number): number {
  return interp(ETHANOL_TABLE, w);
}

/** Massenanteil NaCl (%) für eine gewünschte Dichte (Umkehrung der Tabelle) */
export function saltFor(rho: number): number {
  return interp(
    SALT_TABLE.map(([w, r]) => [r, w] as [number, number]),
    rho,
  );
}

export type LiquidId = 'ethanol' | 'wasser' | 'salz';

/** Die drei Standard-Trennflüssigkeiten der Schwimm-Sink-Probe */
export const STANDARD: Record<LiquidId, { w: number; rho: number }> = {
  ethanol: { w: 50, rho: ethanolDensity(50) },
  wasser: { w: 0, rho: 0.9982 },
  salz: { w: SALT_MAX, rho: saltDensity(SALT_MAX) },
};

/** schwimmt der Kunststoff in der Flüssigkeit? */
export function floats(id: PlasticId, rhoL: number): boolean {
  return PLASTIC[id].rho < rhoL;
}

/** Steig- bzw. Sinkgeschwindigkeit in Becherhöhen pro Sekunde (positiv = sinkt) */
export const SINK_K = 6;

/**
 * Lage eines Schnipsels (0 = Oberfläche, 1 = Boden) t Sekunden nach dem
 * Eintauchen in halber Höhe; Geschwindigkeit proportional zum Dichteunterschied.
 */
export function chipDepth(rhoP: number, rhoL: number, t: number, start = 0.5): number {
  return Math.min(1, Math.max(0, start + SINK_K * (rhoP - rhoL) * t));
}

/** Masse aus Dichte und Volumen; Dichte aus Masse und Volumen */
export function density(m: number, V: number): number {
  return m / V;
}

/* ------------------------------------------------------------------ */
/* Trennung eines Gemischs                                             */
/* ------------------------------------------------------------------ */

export const MIX: readonly PlasticId[] = ['pp', 'pehd', 'ps', 'pet'];
/** Schnipsel je Kunststoff und Masse je Schnipsel (g) */
export const CHIPS_PER = 8;
export const CHIP_MASS = 0.5;

export type SequenceId = 'wasser' | 'ws' | 'ews';

/** Trennschritte: Flüssigkeit und welche Fraktion des vorigen Schritts hineinkommt */
export interface Stage {
  liquid: LiquidId;
  /** Index des vorigen Schritts (−1 = Gemisch) */
  from: number;
  /** aus dem vorigen Schritt: schwimmender (true) oder gesunkener Teil */
  fromFloat: boolean;
}

export const SEQUENCES: Record<SequenceId, Stage[]> = {
  wasser: [{ liquid: 'wasser', from: -1, fromFloat: false }],
  ws: [
    { liquid: 'wasser', from: -1, fromFloat: false },
    { liquid: 'salz', from: 0, fromFloat: false },
  ],
  ews: [
    { liquid: 'wasser', from: -1, fromFloat: false },
    { liquid: 'ethanol', from: 0, fromFloat: true },
    { liquid: 'salz', from: 0, fromFloat: false },
  ],
};

export interface Chip {
  id: PlasticId;
  /** Luftblase haftet (nur ohne Spülmittel) */
  bubble: boolean;
}

/** Schnipsel des Gemischs; ohne Spülmittel haftet an einem von acht Schnipseln eine Luftblase */
export function mixChips(wetting: boolean): Chip[] {
  const out: Chip[] = [];
  for (const id of MIX) for (let k = 0; k < CHIPS_PER; k++) out.push({ id, bubble: !wetting && k === 0 });
  return out;
}

/** Schnipsel mit Luftblase schwimmen immer oben */
export function chipFloats(c: Chip, rhoL: number): boolean {
  return c.bubble || floats(c.id, rhoL);
}

export interface Fraction {
  stage: number;
  float: boolean;
  chips: Chip[];
}

/** Endfraktionen einer Trennfolge (Teile, die in keinen weiteren Schritt gehen) */
export function separate(seq: SequenceId, wetting: boolean): { stages: { input: Chip[]; float: Chip[]; sink: Chip[] }[]; fractions: Fraction[] } {
  const st = SEQUENCES[seq];
  const stages: { input: Chip[]; float: Chip[]; sink: Chip[] }[] = [];
  for (const s of st) {
    const input = s.from < 0 ? mixChips(wetting) : s.fromFloat ? stages[s.from]!.float : stages[s.from]!.sink;
    const rho = STANDARD[s.liquid].rho;
    stages.push({ input, float: input.filter((c) => chipFloats(c, rho)), sink: input.filter((c) => !chipFloats(c, rho)) });
  }
  const fractions: Fraction[] = [];
  stages.forEach((s, i) => {
    for (const fl of [true, false]) {
      const used = st.some((n) => n.from === i && n.fromFloat === fl);
      const chips = fl ? s.float : s.sink;
      if (!used && chips.length) fractions.push({ stage: i, float: fl, chips });
    }
  });
  return { stages, fractions };
}

/** Reinheit einer Fraktion: Massenanteil des häufigsten Kunststoffs und dessen Name */
export function purity(chips: readonly Chip[]): { id: PlasticId; share: number } {
  const n = new Map<PlasticId, number>();
  for (const c of chips) n.set(c.id, (n.get(c.id) ?? 0) + 1);
  let best: PlasticId = chips[0]?.id ?? 'pp';
  for (const [id, k] of n) if (k > (n.get(best) ?? 0)) best = id;
  return { id: best, share: chips.length ? (n.get(best) ?? 0) / chips.length : 0 };
}

/* ------------------------------------------------------------------ */
/* Recycling                                                           */
/* ------------------------------------------------------------------ */

/** Verkürzung der Kettenlänge je Durchgang beim Einschmelzen (Modell) */
export const CHAIN_LOSS = 0.15;

/** relative Kettenlänge nach n Durchgängen */
export function chainAfter(n: number): number {
  return Math.pow(1 - CHAIN_LOSS, n);
}

/**
 * Festigkeit relativ zur Neuware (Modell): sinkt mit der Kettenlänge
 * (σ ∝ 1 − a/L) und mit dem Fremdanteil f (unverträgliche Kunststoffe).
 */
export function strength(n: number, f: number): number {
  const L0 = chainAfter(n);
  const s = (1 - 0.2 / L0) / 0.8;
  return Math.max(0, Math.min(1, s) * (1 - 3 * f));
}

/** Grenze, ab der nur noch minderwertige Produkte möglich sind („Downcycling“) */
export const QUALITY_MIN = 0.6;

/** Durchgänge, bis die Kettenlänge unter einen Anteil fällt */
export function passesUntil(share: number): number {
  return Math.ceil(Math.log(share) / Math.log(1 - CHAIN_LOSS) - 1e-9);
}

export type RouteId = 'werk' | 'roh' | 'energie';

/** Pyrolyse (rohstofflich): Anteile der Produkte bei Polyolefinen (gerundete Richtwerte) */
export const PYROLYSIS = { oil: 0.75, gas: 0.15, residue: 0.1 };

/* ------------------------------------------------------------------ */
/* Verbrennung                                                         */
/* ------------------------------------------------------------------ */

export const BURNABLE: readonly PlasticId[] = ['pehd', 'pp', 'ps', 'pet', 'pvc'];

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/** Atome der Wiederholungseinheit */
export function unitAtoms(id: PlasticId): { C: number; H: number; O: number; Cl: number } {
  const a = parseFormula(PLASTIC[id].unit).atoms;
  return { C: a.C ?? 0, H: a.H ?? 0, O: a.O ?? 0, Cl: a.Cl ?? 0 };
}

/** Stoffmengen je Mol Wiederholungseinheit bei vollständiger Verbrennung */
export function combustionMoles(id: PlasticId): { o2: number; co2: number; h2o: number; hcl: number } {
  const a = unitAtoms(id);
  return { o2: a.C + (a.H - a.Cl) / 4 - a.O / 2, co2: a.C, h2o: (a.H - a.Cl) / 2, hcl: a.Cl };
}

/** Ausgeglichene Verbrennungsgleichung mit ganzen Zahlen */
export function combustionEquation(id: PlasticId): string {
  const m = combustionMoles(id);
  let k = 1;
  while ([m.o2, m.h2o].some((x) => Math.abs(x * k - Math.round(x * k)) > 1e-9)) k++;
  const parts = [k, m.o2 * k, m.co2 * k, m.h2o * k, m.hcl * k].map((x) => Math.round(x));
  const g = parts.filter((x) => x > 0).reduce((a, b) => gcd(a, b));
  const [u, o, c, h, cl] = parts.map((x) => x / g) as [number, number, number, number, number];
  const co = (n: number, f: string) => (n === 1 ? f : `${n} ${f}`);
  const right = [co(c, 'CO2'), co(h, 'H2O')];
  if (cl) right.push(co(cl, 'HCl'));
  return `${co(u, PLASTIC[id].unit)} + ${co(o, 'O2')} -> ${right.join(' + ')}`;
}

export interface Burn {
  /** Stoffmenge der Wiederholungseinheiten (mol) */
  n: number;
  o2: number;
  co2: number;
  h2o: number;
  hcl: number;
  /** Energie in MJ */
  energy: number;
}

/** Massen in kg und Energie bei der Verbrennung von m kg Kunststoff */
export function burn(id: PlasticId, m: number): Burn {
  const n = (m * 1000) / molarMass(PLASTIC[id].unit);
  const c = combustionMoles(id);
  const kg = (mol: number, f: string) => (mol * molarMass(f)) / 1000;
  return { n, o2: kg(n * c.o2, 'O2'), co2: kg(n * c.co2, 'CO2'), h2o: kg(n * c.h2o, 'H2O'), hcl: kg(n * c.hcl, 'HCl'), energy: m * PLASTIC[id].heat };
}

/* ------------------------------------------------------------------ */
/* Zufall                                                              */
/* ------------------------------------------------------------------ */

export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function rng(seed: number): () => number {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}
