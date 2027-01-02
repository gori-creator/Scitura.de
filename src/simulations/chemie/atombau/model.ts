/**
 * Rechenlogik für „Atombau: Kern und Hülle“: Streuversuch (Rutherford-Formel,
 * Bahnen im Coulomb-Feld), Atom aus Protonen, Neutronen und Elektronen, Isotope
 * und mittlere Atommasse, Größenverhältnisse und die Übungsaufgaben.
 * Tabellenwerte (Isotope, Teilchenmassen, Elemente) kommen aus dem Chemie-Kern.
 */

import { seededRandom } from '../../../sim-core';
import {
  ATOMIC_MASS_UNIT,
  averageAtomicMass,
  ELECTRON_MASS_U,
  elementByZ,
  isotopesOf,
  NEUTRON_MASS_U,
  nuclideStatus,
  PROTON_MASS_U,
  type Element,
  type Isotope,
  type NuclideStatus,
} from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export type Level = 'basic' | 'adv';

/** Feste Stofffarben (nur hier); alles andere kommt aus dem Theme. */
export const SUBSTANCE_COLORS = {
  gold: '#d4a62a',
  aluminium: '#b9bec4',
  screen: '#7bd88f',
} as const;

/* ------------------------------------------------------------------ */
/* Schreibweise                                                        */
/* ------------------------------------------------------------------ */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);
const sub = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)]!);

/** Ladung als Hochzahl: +1 → „⁺“, −2 → „²⁻“, 0 → „“. */
export function chargeSup(q: number): string {
  if (q === 0) return '';
  return (Math.abs(q) === 1 ? '' : sup(Math.abs(q))) + (q > 0 ? '⁺' : '⁻');
}

/** Kurzschreibweise in einer Zeile, z. B. „²³₁₁Na⁺“ (ohne Ordnungszahl: „³⁵Cl⁻“). */
export function nuclideText(a: number, z: number, symbol: string, q = 0, withZ = true): string {
  return `${sup(a)}${withZ ? sub(z) : ''}${symbol}${chargeSup(q)}`;
}

/** Ladung als Text mit echtem Minuszeichen, z. B. „+1“, „−2“, „0“. */
export function signed(q: number): string {
  return q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';
}

/* ------------------------------------------------------------------ */
/* Streuversuch                                                        */
/* ------------------------------------------------------------------ */

export type FoilId = 'gold' | 'al';
export type ScatterModel = 'rutherford' | 'thomson';

export interface Foil {
  id: FoilId;
  name: Localized;
  z: number;
  color: keyof typeof SUBSTANCE_COLORS;
}

export const FOILS: readonly Foil[] = [
  { id: 'gold', name: L('Gold', 'Gold'), z: 79, color: 'gold' },
  { id: 'al', name: L('Aluminium', 'Aluminium'), z: 13, color: 'aluminium' },
];

export function foil(id: string): Foil {
  return FOILS.find((f) => f.id === id) ?? FOILS[0]!;
}

/**
 * Anteil der α-Teilchen, die an Gold um mehr als 90° abgelenkt werden – im Modell.
 * Modellannahme: Rückstreuung ist hier etwa 8-mal häufiger als im echten Versuch,
 * damit man Rückstreuung in kurzer Zeit sieht.
 */
export const MODEL_BACK_GOLD = 1 / 1000;
/** Anteil im echten Versuch (Geiger und Marsden 1909): etwa 1 von 8000. */
export const REAL_BACK_GOLD = 1 / 8000;

/**
 * Abstand der größten Annäherung bei zentralem Stoß, in Einheiten des Radius der
 * Fläche, die zu einem Kern gehört. Aus P(θ > 90°) = (D/2)² folgt D = 2·√P;
 * D wächst mit der Kernladung Z.
 */
export function closestApproach(f: Foil): number {
  return 2 * Math.sqrt(MODEL_BACK_GOLD) * (f.z / 79);
}

/** Ablenkwinkel (rad) nach Rutherford: tan(θ/2) = D / (2b). */
export function deflection(b: number, D: number): number {
  if (b <= 0) return Math.PI;
  return 2 * Math.atan(D / (2 * b));
}

/** Anteil der Teilchen mit Ablenkung über `theta` (rad) im Rutherford-Modell. */
export function fractionAbove(theta: number, D: number): number {
  if (theta <= 0) return 1;
  const t = Math.tan(theta / 2);
  return Math.min(1, (D / (2 * t)) ** 2);
}

/** Streuung im Thomson-Modell: viele kleine Stöße, zusammen meist unter 1°. */
export const THOMSON_SIGMA = (0.4 * Math.PI) / 180;
/** Größte Ablenkung im Thomson-Modell (rad). */
export const THOMSON_MAX = (1.5 * Math.PI) / 180;

export interface AlphaShot {
  /** Stoßparameter (0 … 1), nur im Rutherford-Modell sinnvoll */
  b: number;
  /** Ablenkwinkel in rad (0 … π) */
  theta: number;
  /** nach oben (+1) oder unten (−1) */
  side: 1 | -1;
  /** Abstand der Einflugbahn von der Mitte der Folie (−1 … 1) */
  y: number;
}

/** Ein α-Teilchen: Stoßparameter gleichmäßig über die Fläche, Ablenkung nach dem Modell. */
export function sampleAlpha(model: ScatterModel, f: Foil, rnd: () => number): AlphaShot {
  const y = (rnd() * 2 - 1) * 0.8;
  const side: 1 | -1 = rnd() < 0.5 ? 1 : -1;
  if (model === 'thomson') {
    // Summe vieler kleiner Ablenkungen (Box-Muller)
    const u = Math.max(1e-12, rnd());
    const v = rnd();
    const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return { b: 1, theta: Math.min(Math.abs(g) * THOMSON_SIGMA * (f.z / 79), THOMSON_MAX), side, y };
  }
  const b = Math.sqrt(Math.max(1e-12, rnd()));
  return { b, theta: deflection(b, closestApproach(f)), side, y };
}

/** Winkelbereiche des Zählers (Grad). */
export const BINS: readonly [number, number][] = [
  [0, 10],
  [10, 30],
  [30, 60],
  [60, 90],
  [90, 180],
];

export function binIndex(thetaRad: number): number {
  const d = (thetaRad * 180) / Math.PI;
  for (let i = 0; i < BINS.length; i++) if (d < BINS[i]![1] || i === BINS.length - 1) return i;
  return BINS.length - 1;
}

/** Erwarteter Anteil je Bereich im Modell (Rutherford analytisch, Thomson: alles unter 10°). */
export function expectedBins(model: ScatterModel, f: Foil): number[] {
  if (model === 'thomson') return BINS.map((_, i) => (i === 0 ? 1 : 0));
  const D = closestApproach(f);
  const rad = (d: number) => (d * Math.PI) / 180;
  return BINS.map(([a, b]) => fractionAbove(rad(a), D) - (b >= 180 ? 0 : fractionAbove(rad(b), D)));
}

/**
 * Bahn eines α-Teilchens im Feld eines Kerns (Ursprung), numerisch: Start bei
 * x = −L mit Abstand b, Geschwindigkeit 1 in x-Richtung, Abstoßung (D/2)/r².
 */
export function trajectory(b: number, D: number, L = 3, maxSteps = 4000): { x: number; y: number }[] {
  let x = -L;
  let y = b;
  let vx = 1;
  let vy = 0;
  const pts = [{ x, y }];
  const k = D / 2;
  for (let i = 0; i < maxSteps; i++) {
    const r2 = x * x + y * y;
    const r = Math.sqrt(r2);
    const dt = Math.min(0.02, Math.max(0.0005, r * 0.02));
    const a = k / r2;
    // halber Schritt (Leapfrog)
    vx += (a * x * dt) / (2 * r);
    vy += (a * y * dt) / (2 * r);
    x += vx * dt;
    y += vy * dt;
    const r2b = x * x + y * y;
    const rb = Math.sqrt(r2b);
    const ab = k / r2b;
    vx += (ab * x * dt) / (2 * rb);
    vy += (ab * y * dt) / (2 * rb);
    if (i % 4 === 0) pts.push({ x, y });
    if (rb > L && x * vx + y * vy > 0) break;
  }
  pts.push({ x, y });
  return pts;
}

/** Austrittswinkel einer Bahn (rad, 0 = geradeaus). */
export function exitAngle(pts: readonly { x: number; y: number }[]): number {
  const a = pts[Math.max(0, pts.length - 8)]!;
  const b = pts[pts.length - 1]!;
  return Math.abs(Math.atan2(b.y - a.y, b.x - a.x));
}

/* ------------------------------------------------------------------ */
/* Atom bauen                                                          */
/* ------------------------------------------------------------------ */

export const BUILD_MAX = { p: 20, n: 30, e: 24 } as const;

export type ParticleKind = 'p' | 'n' | 'e';

export interface AtomInfo {
  p: number;
  n: number;
  e: number;
  element: Element | null;
  /** Massenzahl */
  a: number;
  charge: number;
  /** Masse in u (Summe der Teilchen, ohne Bindungsenergie) */
  mass: number;
  status: NuclideStatus | 'none';
  kind: 'atom' | 'cation' | 'anion' | 'none';
  /** Ladung kommt bei diesem Element als Ion vor (Kern-Tabelle) */
  commonIon: boolean;
}

export function atomInfo(p: number, n: number, e: number): AtomInfo {
  const element = p > 0 ? (elementByZ(p) ?? null) : null;
  const charge = p - e;
  return {
    p,
    n,
    e,
    element,
    a: p + n,
    charge,
    mass: p * PROTON_MASS_U + n * NEUTRON_MASS_U + e * ELECTRON_MASS_U,
    status: p > 0 ? nuclideStatus(p, n) : 'none',
    kind: p === 0 ? 'none' : charge === 0 ? 'atom' : charge > 0 ? 'cation' : 'anion',
    commonIon: !!element && charge !== 0 && element.ions.some((i) => i.charge === charge),
  };
}

export const STATUS_TEXT: Record<AtomInfo['status'], Localized> = {
  stable: L('stabil, kommt in der Natur vor', 'stable, occurs in nature'),
  radioactive: L('radioaktiv: zerfällt mit der Zeit', 'radioactive: decays over time'),
  unknown: L('kommt in der Natur nicht vor', 'does not occur in nature'),
  none: L('ohne Protonen kein Element', 'no element without protons'),
};

/** Häufigstes Isotop: Neutronenzahl für ein Element (für „passend auffüllen“). */
export function commonNeutrons(z: number): number {
  const iso = isotopesOf(z);
  if (!iso.length) return Math.round((elementByZ(z)?.molarMass ?? 2 * z) - z);
  return iso.reduce((best, i) => (i.abundance > best.abundance ? i : best)).a - z;
}

/**
 * Lage der Kernteilchen (Sonnenblumen-Muster, dicht gepackt) in Einheiten des
 * Teilchenradius; Protonen und Neutronen gemischt (fest je Anzahl).
 */
export function nucleusLayout(p: number, n: number): { x: number; y: number; kind: 'p' | 'n' }[] {
  const count = p + n;
  const kinds: ('p' | 'n')[] = [];
  // gleichmäßig mischen: Bresenham-artig
  let pp = 0;
  for (let i = 0; i < count; i++) {
    const wantP = Math.round(((i + 1) * p) / count) > pp;
    if (wantP && pp < p) {
      kinds.push('p');
      pp++;
    } else kinds.push('n');
  }
  const golden = Math.PI * (3 - Math.sqrt(5));
  return kinds.map((kind, i) => {
    const r = count === 1 ? 0 : 1.05 * Math.sqrt(i + 0.5);
    return { x: r * Math.cos(i * golden), y: r * Math.sin(i * golden), kind };
  });
}

/** Radius des gepackten Kerns in Teilchenradien. */
export function nucleusRadius(count: number): number {
  return count <= 1 ? 1 : 1.05 * Math.sqrt(count - 0.5) + 1;
}

/** Feste, zufällig wirkende Orte der Elektronen in der Wolke (0 … 1 des Wolkenradius). */
export function electronSpots(e: number, seed = 7): { r: number; a: number; speed: number }[] {
  const rnd = seededRandom(seed);
  return Array.from({ length: e }, () => ({ r: 0.35 + 0.6 * Math.sqrt(rnd()), a: rnd() * Math.PI * 2, speed: (0.3 + rnd() * 0.7) * (rnd() < 0.5 ? -1 : 1) }));
}

/* ------------------------------------------------------------------ */
/* Isotope                                                             */
/* ------------------------------------------------------------------ */

/** Elemente der Isotopen-Ansicht und ihr Foto. */
export const ISO_ELEMENTS: readonly { z: number; image?: string }[] = [
  { z: 1, image: 'water' },
  { z: 3, image: 'lithium' },
  { z: 5, image: 'borax' },
  { z: 6, image: 'bone' },
  { z: 7, image: 'gas' },
  { z: 8, image: 'gas' },
  { z: 10, image: 'neon' },
  { z: 12, image: 'magnesium' },
  { z: 17, image: 'salt' },
  { z: 19 },
  { z: 26, image: 'nail' },
  { z: 29, image: 'copper' },
  { z: 35, image: 'bromine' },
  { z: 92, image: 'ore' },
];

export function isoElement(z: number): { z: number; image?: string } {
  return ISO_ELEMENTS.find((e) => e.z === z) ?? ISO_ELEMENTS[8]!;
}

/** Name eines Isotops, z. B. „Chlor-35“, beim Wasserstoff „Deuterium“. */
export function isotopeName(z: number, a: number, lang: Lang): string {
  if (z === 1 && a === 2) return lang === 'de' ? 'Deuterium' : 'deuterium';
  if (z === 1 && a === 3) return lang === 'de' ? 'Tritium' : 'tritium';
  const el = elementByZ(z);
  return `${el ? el.name[lang] : `Z = ${z}`}-${a}`;
}

/**
 * Häufigkeiten (%) mit verstelltem Anteil `share` (%) des ersten Isotops; die
 * übrigen behalten ihr Verhältnis. Ohne `share` die natürlichen Werte.
 */
export function isoMix(z: number, share?: number | null): number[] {
  const iso = isotopesOf(z);
  const nat = iso.map((i) => i.abundance);
  if (share === undefined || share === null || iso.length < 2) return nat;
  const s = Math.max(0, Math.min(100, share));
  const rest = nat.slice(1).reduce((a, b) => a + b, 0);
  return [s, ...nat.slice(1).map((x) => (rest > 0 ? (x / rest) * (100 - s) : (100 - s) / (iso.length - 1)))];
}

/** Stichprobe von 100 Atomen (größte Reste), mindestens 1, wenn die Häufigkeit über 0,5 % liegt. */
export function sample100(abundances: readonly number[]): number[] {
  const sum = abundances.reduce((a, b) => a + b, 0) || 1;
  const raw = abundances.map((x) => (x / sum) * 100);
  const out = raw.map((x) => Math.floor(x));
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => ({ i, r: x - Math.floor(x) })).sort((a, b) => b.r - a.r);
  for (const o of order) {
    if (left <= 0) break;
    out[o.i]! += 1;
    left--;
  }
  return out;
}

/** Mittlere Atommasse (u) für eine Mischung. */
export function mixMass(z: number, abundances: readonly number[]): number {
  return averageAtomicMass(z, abundances) ?? 0;
}

/**
 * Isotope für Stichprobe und Spektrum: alle Einträge der Kern-Tabelle, auch
 * radioaktive Spuren wie Tritium und Kohlenstoff-14 (Häufigkeit 0). Die
 * Reihenfolge passt zu `isoMix`.
 */
export function shownIsotopes(z: number): Isotope[] {
  return [...isotopesOf(z)];
}

/* ------------------------------------------------------------------ */
/* Größen                                                              */
/* ------------------------------------------------------------------ */

/** Kernradius nach r = r₀ · A^(1/3) (r₀ = 1,2 fm, Lehrbuchwert). */
export const R0_FM = 1.2;
export function nucleusRadiusFm(a: number): number {
  return R0_FM * Math.cbrt(a);
}

export interface SizeCase {
  id: 'h' | 'c' | 'au';
  z: number;
  a: number;
  /** Atomradius in pm (Richtwert) */
  atomPm: number;
  /** Kernradius in fm */
  nucleusFm: number;
  note: Localized;
}

/**
 * Richtwerte: Wasserstoff Bohr-Radius 52,9 pm und Protonenradius 0,84 fm (CODATA 2018);
 * Kohlenstoff Kovalenzradius 76 pm; Gold Metallradius 144 pm (CRC). Kerne von C und Au
 * nach r₀ · A^(1/3).
 */
export const SIZE_CASES: readonly SizeCase[] = [
  { id: 'h', z: 1, a: 1, atomPm: 52.9, nucleusFm: 0.84, note: L('Bohr-Radius und gemessener Protonenradius', 'Bohr radius and measured proton radius') },
  { id: 'c', z: 6, a: 12, atomPm: 76, nucleusFm: nucleusRadiusFm(12), note: L('Kovalenzradius; Kern nach r₀ · A^(1/3)', 'covalent radius; nucleus from r₀ · A^(1/3)') },
  { id: 'au', z: 79, a: 197, atomPm: 144, nucleusFm: nucleusRadiusFm(197), note: L('Metallradius; Kern nach r₀ · A^(1/3)', 'metallic radius; nucleus from r₀ · A^(1/3)') },
];

export function sizeCase(id: string): SizeCase {
  return SIZE_CASES.find((c) => c.id === id) ?? SIZE_CASES[2]!;
}

/** Wie oft passt der Kern(radius) in den Atomradius? */
export function sizeRatio(c: SizeCase): number {
  return (c.atomPm * 1e-12) / (c.nucleusFm * 1e-15);
}

/** Sichtbare Breite (m) beim Zoom 0 … 1: von 4 · 10⁻¹⁰ m bis 4 · 10⁻¹⁴ m (logarithmisch). */
export function visibleWidth(zoom: number): number {
  const z = Math.max(0, Math.min(1, zoom));
  return 4e-10 * 10 ** (-4 * z);
}

/** Atomdurchmesser (m), wenn der Kern so groß wie ein Gegenstand mit `diameter` (m) wäre. */
export function scaledAtom(c: SizeCase, diameter: number): number {
  return diameter * sizeRatio(c);
}

/** Dichte der Kernmaterie (kg/m³): Masse 1 u je Nukleon, Volumen 4/3 π r₀³ je Nukleon. */
export function nuclearDensity(): number {
  const r = R0_FM * 1e-15;
  return ATOMIC_MASS_UNIT / ((4 / 3) * Math.PI * r ** 3);
}

/** Massenanteil der Elektronen eines neutralen Atoms. */
export function electronMassShare(z: number, n: number): number {
  const me = z * ELECTRON_MASS_U;
  return me / (z * PROTON_MASS_U + n * NEUTRON_MASS_U + me);
}

/** Zahl in Zehnerpotenz-Schreibweise, z. B. 2,3 · 10¹⁷. */
export function sci(x: number, lang: Lang, digits = 1): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  const m = x / 10 ** e;
  const ms = m.toFixed(digits).replace('.', lang === 'de' ? ',' : '.');
  const es = (e < 0 ? '⁻' : '') + sup(Math.abs(e));
  return `${ms} · 10${es}`;
}

/** Länge in passender Einheit: m, km, cm, mm, µm, nm, pm, fm. */
export function lengthText(m: number, lang: Lang): string {
  const units: [number, string][] = [
    [1e3, 'km'],
    [1, 'm'],
    [1e-2, 'cm'],
    [1e-3, 'mm'],
    [1e-6, 'µm'],
    [1e-9, 'nm'],
    [1e-12, 'pm'],
    [1e-15, 'fm'],
  ];
  for (const [f, u] of units) {
    if (m >= f * 0.999) {
      const v = m / f;
      const d = v >= 100 ? 0 : v >= 10 ? 1 : 2;
      return `${v.toFixed(d).replace('.', lang === 'de' ? ',' : '.')} ${u}`;
    }
  }
  return `${(m / 1e-15).toFixed(2).replace('.', lang === 'de' ? ',' : '.')} fm`;
}

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export type MistakeKind = 'right' | 'mass-number' | 'charge-ignored' | 'sign' | 'neutrons' | 'neighbour' | 'same-a' | 'ion' | 'plain-mean' | 'swapped' | 'rounded' | 'conclusion' | 'power';

export interface QuizOption {
  label: Localized;
  kind: MistakeKind;
}

export interface QuizTask {
  n: number;
  level: Level;
  text: Localized;
  options: QuizOption[];
  solution: Localized;
}

interface Built {
  text: Localized;
  right: Localized;
  wrong: QuizOption[];
  solution: Localized;
}

const pick = <T>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
const num = (x: number, d: number, lang: Lang) => x.toFixed(d).replace('.', lang === 'de' ? ',' : '.');
const same = (s: string): Localized => ({ de: s, en: s });
const loc = (f: (lang: Lang) => string): Localized => ({ de: f('de'), en: f('en') });

/** Häufigstes Isotop und ein typisches Ion (oder neutral) für Z = 3 … 20. */
function randomNuclide(rnd: () => number, withIon: boolean): { z: number; a: number; q: number; el: Element } {
  const z = 3 + Math.floor(rnd() * 18);
  const el = elementByZ(z)!;
  const stable = isotopesOf(z).filter((i) => !i.radioactive && i.abundance > 0);
  const iso = pick(rnd, stable);
  const q = withIon && el.ions.length ? el.ions[0]!.charge : 0;
  return { z, a: iso.a, q, el };
}

const pne = (p: number, n: number, e: number) => same(`${p} p, ${n} n, ${e} e⁻`);

const TEMPLATES: { level: Level; build: (rnd: () => number) => Built }[] = [
  {
    // Protonen, Neutronen, Elektronen aus der Schreibweise
    level: 'basic',
    build: (rnd) => {
      const { z, a, q, el } = randomNuclide(rnd, rnd() < 0.5);
      const n = a - z;
      const e = z - q;
      const t = nuclideText(a, z, el.symbol, q);
      return {
        text: L(`Wie viele Protonen, Neutronen und Elektronen hat das Teilchen ${t}?`, `How many protons, neutrons and electrons does the particle ${t} have?`),
        right: pne(z, n, e),
        wrong: [
          { label: pne(z, a, e), kind: 'mass-number' },
          { label: pne(z, n, q === 0 ? z + 1 : z), kind: 'charge-ignored' },
          n !== z ? { label: pne(n, z, n - q), kind: 'neutrons' } : { label: pne(z, n + 2, e), kind: 'mass-number' },
        ],
        solution: L(
          `Unten steht die Ordnungszahl: ${z} Protonen. Oben die Massenzahl: ${a} − ${z} = ${n} Neutronen. Elektronen: ${z} − (${signed(q)}) = ${e}.`,
          `The atomic number at the bottom gives ${z} protons. The mass number at the top: ${a} − ${z} = ${n} neutrons. Electrons: ${z} − (${signed(q)}) = ${e}.`,
        ),
      };
    },
  },
  {
    // Element aus Protonen- und Neutronenzahl
    level: 'basic',
    build: (rnd) => {
      const { z, a, el } = randomNuclide(rnd, false);
      const n = a - z;
      const name = (zz: number) => {
        const x = elementByZ(zz)!;
        return loc((lang) => `${x.name[lang]} (${x.symbol})`);
      };
      const wrongN = n !== z && n <= 118 ? n : z + 2;
      return {
        text: L(`Ein Atom hat ${z} Protonen und ${n} Neutronen. Um welches Element handelt es sich?`, `An atom has ${z} protons and ${n} neutrons. Which element is it?`),
        right: name(z),
        wrong: [
          { label: name(wrongN), kind: 'neutrons' },
          { label: name(Math.min(118, a)), kind: 'mass-number' },
          { label: name(z + 1 === wrongN ? z - 1 : z + 1), kind: 'neighbour' },
        ],
        solution: L(
          `Nur die Protonenzahl bestimmt das Element: Ordnungszahl ${z} ist ${el.name.de}. Die Neutronen ändern nur die Massenzahl (${a}).`,
          `Only the number of protons determines the element: atomic number ${z} is ${el.name.en}. The neutrons only change the mass number (${a}).`,
        ),
      };
    },
  },
  {
    // Elektronen eines Ions
    level: 'basic',
    build: (rnd) => {
      const ions: [number, number][] = [
        [11, 1],
        [12, 2],
        [13, 3],
        [19, 1],
        [20, 2],
        [3, 1],
        [8, -2],
        [9, -1],
        [16, -2],
        [17, -1],
        [7, -3],
      ];
      const [z, q] = pick(rnd, ions);
      const el = elementByZ(z)!;
      const t = `${el.symbol}${chargeSup(q)}`;
      const n = (x: number) => same(String(x));
      return {
        text: L(`Wie viele Elektronen hat das Ion ${t} (Ordnungszahl ${z})?`, `How many electrons does the ion ${t} have (atomic number ${z})?`),
        right: n(z - q),
        wrong: [
          { label: n(z + q), kind: 'sign' },
          { label: n(z), kind: 'charge-ignored' },
          { label: n(Math.abs(q) + (q > 0 ? 0 : z + 2 * Math.abs(q))), kind: 'charge-ignored' },
        ],
        solution:
          q > 0
            ? L(
                `${el.name.de} hat ${z} Protonen. Das Ion ist ${q}-fach positiv: Es hat ${q} Elektron${q > 1 ? 'en' : ''} abgegeben, also ${z} − ${q} = ${z - q}.`,
                `${el.name.en} has ${z} protons. The ion carries ${q} positive charge${q > 1 ? 's' : ''}: it has given off ${q} electron${q > 1 ? 's' : ''}, so ${z} − ${q} = ${z - q}.`,
              )
            : L(
                `${el.name.de} hat ${z} Protonen. Das Ion ist ${-q}-fach negativ: Es hat ${-q} Elektron${q < -1 ? 'en' : ''} aufgenommen, also ${z} + ${-q} = ${z - q}.`,
                `${el.name.en} has ${z} protons. The ion carries ${-q} negative charge${q < -1 ? 's' : ''}: it has taken up ${-q} electron${q < -1 ? 's' : ''}, so ${z} + ${-q} = ${z - q}.`,
              ),
      };
    },
  },
  {
    // Isotope erkennen
    level: 'basic',
    build: (rnd) => {
      const sets: { right: [number, number, number, number]; sameA: [number, number, number, number]; ion: [number, number, number]; other: [number, number, number, number] }[] = [
        { right: [6, 12, 6, 14], sameA: [6, 14, 7, 14], ion: [11, 23, 1], other: [8, 16, 9, 19] },
        { right: [17, 35, 17, 37], sameA: [18, 40, 20, 40], ion: [17, 35, -1], other: [16, 32, 8, 16] },
        { right: [1, 1, 1, 2], sameA: [1, 3, 2, 3], ion: [12, 24, 2], other: [3, 7, 4, 9] },
        { right: [8, 16, 8, 18], sameA: [7, 14, 6, 14], ion: [8, 16, -2], other: [10, 20, 11, 23] },
      ];
      const s = pick(rnd, sets);
      const sym = (z: number) => elementByZ(z)!.symbol;
      const pair = (z1: number, a1: number, z2: number, a2: number) => {
        const t = `${nuclideText(a1, z1, sym(z1))} / ${nuclideText(a2, z2, sym(z2))}`;
        return same(t);
      };
      const [iz, ia, iq] = s.ion;
      return {
        text: L('Welches Paar sind zwei Isotope desselben Elements?', 'Which pair are two isotopes of the same element?'),
        right: pair(...s.right),
        wrong: [
          { label: pair(...s.sameA), kind: 'same-a' },
          { label: same(`${nuclideText(ia, iz, sym(iz))} / ${nuclideText(ia, iz, sym(iz), iq)}`), kind: 'ion' },
          { label: pair(...s.other), kind: 'neighbour' },
        ],
        solution: L(
          'Isotope haben gleich viele Protonen (gleiche Ordnungszahl, gleiches Element), aber verschieden viele Neutronen (andere Massenzahl).',
          'Isotopes have the same number of protons (same atomic number, same element) but different numbers of neutrons (different mass number).',
        ),
      };
    },
  },
  {
    // mittlere Atommasse
    level: 'adv',
    build: (rnd) => {
      const z = pick(rnd, [17, 29, 35, 5, 3]);
      const iso = isotopesOf(z);
      const [i1, i2] = [iso[0]!, iso[1]!];
      const el = elementByZ(z)!;
      const m = averageAtomicMass(z)!;
      const u = (x: number) => loc((lang) => `${num(x, 2, lang)} u`);
      return {
        text: L(
          `${el.name.de} besteht zu ${num(i1.abundance, 2, 'de')} % aus ${nuclideText(i1.a, z, el.symbol, 0, false)} (${num(i1.mass, 3, 'de')} u) und zu ${num(i2.abundance, 2, 'de')} % aus ${nuclideText(i2.a, z, el.symbol, 0, false)} (${num(i2.mass, 3, 'de')} u). Wie groß ist die mittlere Atommasse?`,
          `${el.name.en} consists of ${num(i1.abundance, 2, 'en')} % ${nuclideText(i1.a, z, el.symbol, 0, false)} (${num(i1.mass, 3, 'en')} u) and ${num(i2.abundance, 2, 'en')} % ${nuclideText(i2.a, z, el.symbol, 0, false)} (${num(i2.mass, 3, 'en')} u). What is the average atomic mass?`,
        ),
        right: u(m),
        wrong: [
          { label: u((i1.mass + i2.mass) / 2), kind: 'plain-mean' },
          { label: u((i1.mass * i2.abundance + i2.mass * i1.abundance) / 100), kind: 'swapped' },
          { label: u(i1.abundance > i2.abundance ? i1.a : i2.a), kind: 'rounded' },
        ],
        solution: L(
          `Gewichteter Mittelwert: ${num(i1.abundance / 100, 4, 'de')} · ${num(i1.mass, 3, 'de')} u + ${num(i2.abundance / 100, 4, 'de')} · ${num(i2.mass, 3, 'de')} u = ${num(m, 2, 'de')} u.`,
          `Weighted mean: ${num(i1.abundance / 100, 4, 'en')} · ${num(i1.mass, 3, 'en')} u + ${num(i2.abundance / 100, 4, 'en')} · ${num(i2.mass, 3, 'en')} u = ${num(m, 2, 'en')} u.`,
        ),
      };
    },
  },
  {
    // Häufigkeit aus der mittleren Atommasse
    level: 'adv',
    build: (rnd) => {
      const z = pick(rnd, [17, 29, 35, 3]);
      const iso = isotopesOf(z);
      const [i1, i2] = [iso[0]!, iso[1]!];
      const el = elementByZ(z)!;
      const m = averageAtomicMass(z)!;
      const x = ((i2.mass - m) / (i2.mass - i1.mass)) * 100;
      const xr = ((i2.a - m) / (i2.a - i1.a)) * 100;
      const pc = (v: number) => loc((lang) => `${num(v, 1, lang)} %`);
      return {
        text: L(
          `${el.name.de} hat zwei Isotope: ${nuclideText(i1.a, z, el.symbol, 0, false)} (${num(i1.mass, 3, 'de')} u) und ${nuclideText(i2.a, z, el.symbol, 0, false)} (${num(i2.mass, 3, 'de')} u). Die mittlere Atommasse ist ${num(m, 3, 'de')} u. Wie häufig ist ${nuclideText(i1.a, z, el.symbol, 0, false)}?`,
          `${el.name.en} has two isotopes: ${nuclideText(i1.a, z, el.symbol, 0, false)} (${num(i1.mass, 3, 'en')} u) and ${nuclideText(i2.a, z, el.symbol, 0, false)} (${num(i2.mass, 3, 'en')} u). The average atomic mass is ${num(m, 3, 'en')} u. How common is ${nuclideText(i1.a, z, el.symbol, 0, false)}?`,
        ),
        right: pc(x),
        wrong: [
          { label: pc(100 - x), kind: 'swapped' },
          { label: pc(Math.abs(xr - x) < 0.6 ? x + 3.1 : xr), kind: 'rounded' },
          { label: pc(50), kind: 'plain-mean' },
        ],
        solution: L(
          `Ansatz x · ${num(i1.mass, 3, 'de')} + (1 − x) · ${num(i2.mass, 3, 'de')} = ${num(m, 3, 'de')}. Daraus x = (${num(i2.mass, 3, 'de')} − ${num(m, 3, 'de')}) / (${num(i2.mass, 3, 'de')} − ${num(i1.mass, 3, 'de')}) = ${num(x, 1, 'de')} %.`,
          `Set up x · ${num(i1.mass, 3, 'en')} + (1 − x) · ${num(i2.mass, 3, 'en')} = ${num(m, 3, 'en')}. So x = (${num(i2.mass, 3, 'en')} − ${num(m, 3, 'en')}) / (${num(i2.mass, 3, 'en')} − ${num(i1.mass, 3, 'en')}) = ${num(x, 1, 'en')} %.`,
        ),
      };
    },
  },
  {
    // Deutung des Streuversuchs
    level: 'adv',
    build: (rnd) => {
      const variants: Built[] = [
        {
          text: L(
            'Beim Streuversuch fliegen fast alle α-Teilchen gerade durch die Goldfolie. Was folgt daraus?',
            'In the scattering experiment almost all α particles fly straight through the gold foil. What follows from this?',
          ),
          right: L('Atome bestehen fast nur aus leerem Raum.', 'Atoms consist almost entirely of empty space.'),
          wrong: [
            { label: L('Die Folie ist zu dünn, um etwas aufzuhalten.', 'The foil is too thin to stop anything.'), kind: 'conclusion' },
            { label: L('Gold lässt Strahlung durch, weil es ein Metall ist.', 'Gold lets radiation through because it is a metal.'), kind: 'conclusion' },
            { label: L('Die Atome der Folie haben Lücken zwischen sich, sind selbst aber massiv.', 'The atoms of the foil have gaps between them but are solid themselves.'), kind: 'conclusion' },
          ],
          solution: L(
            'Die Folie ist etwa 1000 Atomlagen dick. Trotzdem fliegen die meisten Teilchen ungestört hindurch: In den Atomen ist fast nichts, was sie aufhält.',
            'The foil is about 1000 atomic layers thick. Even so, most particles pass undisturbed: there is almost nothing in the atoms to stop them.',
          ),
        },
        {
          text: L(
            'Sehr wenige α-Teilchen werden stark abgelenkt oder sogar zurückgeworfen. Was folgt daraus?',
            'Very few α particles are strongly deflected or even thrown back. What follows from this?',
          ),
          right: L('Im Atom gibt es einen winzigen, positiv geladenen Kern mit fast der ganzen Masse.', 'Inside the atom there is a tiny positively charged nucleus with almost all of the mass.'),
          wrong: [
            { label: L('Die Elektronen stoßen die α-Teilchen zurück.', 'The electrons push the α particles back.'), kind: 'conclusion' },
            { label: L('Die positive Ladung ist gleichmäßig im ganzen Atom verteilt.', 'The positive charge is spread evenly through the whole atom.'), kind: 'conclusion' },
            { label: L('Einige α-Teilchen prallen an der Oberfläche der Folie ab.', 'Some α particles bounce off the surface of the foil.'), kind: 'conclusion' },
          ],
          solution: L(
            'Nur eine starke Abstoßung auf sehr kleinem Raum kann ein schnelles, schweres α-Teilchen umkehren. Elektronen sind etwa 7300-mal leichter als α-Teilchen und können das nicht.',
            'Only a strong repulsion in a very small space can turn back a fast, heavy α particle. Electrons are about 7300 times lighter than α particles and cannot do this.',
          ),
        },
      ];
      return pick(rnd, variants);
    },
  },
  {
    // Größenvergleich
    level: 'adv',
    build: (rnd) => {
      const items: { obj: Localized; d: number }[] = [
        { obj: L('eine Murmel (1 cm)', 'a marble (1 cm)'), d: 0.01 },
        { obj: L('ein Stecknadelkopf (2 mm)', 'a pinhead (2 mm)'), d: 0.002 },
        { obj: L('ein Tennisball (6,5 cm)', 'a tennis ball (6.5 cm)'), d: 0.065 },
      ];
      const it = pick(rnd, items);
      const ratio = 20000;
      const m = (x: number) => loc((lang) => lengthText(x, lang));
      const r = it.d * ratio;
      return {
        text: L(
          `Bei Gold ist das Atom etwa 20 000-mal so groß wie der Kern. Wie groß wäre das Atom, wenn der Kern so groß wäre wie ${it.obj.de}?`,
          `For gold the atom is about 20,000 times as large as the nucleus. How large would the atom be if the nucleus were as large as ${it.obj.en}?`,
        ),
        right: m(r),
        wrong: [
          { label: m(r / 100), kind: 'power' },
          { label: m(r * 100), kind: 'power' },
          { label: m(r / 10), kind: 'power' },
        ],
        solution: L(
          `Durchmesser mal 20 000: ${lengthText(it.d, 'de')} · 20 000 = ${lengthText(r, 'de')}. Der Kern wäre also ein winziger Punkt in einem Raum dieser Größe.`,
          `Diameter times 20,000: ${lengthText(it.d, 'en')} · 20,000 = ${lengthText(r, 'en')}. The nucleus would be a tiny dot in a space of this size.`,
        ),
      };
    },
  },
];

/** Feste Aufgabe je Nummer; „Einstieg“ nur Grundaufgaben, „Vertieft“ alle im Wechsel. */
export function quizTask(n: number, level: Level): QuizTask {
  const pool = TEMPLATES.filter((t) => level === 'adv' || t.level === 'basic');
  const k = Math.max(1, Math.floor(n));
  const rnd = seededRandom(4513 + k * 7919 + (level === 'adv' ? 31 : 0));
  const tpl = pool[(k - 1) % pool.length]!;
  const b = tpl.build(rnd);
  const options: QuizOption[] = [{ label: b.right, kind: 'right' }, ...b.wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { n: k, level: tpl.level, text: b.text, options, solution: b.solution };
}

export const MISTAKE_TEXT: Record<MistakeKind, Localized> = {
  right: L('Richtig!', 'Correct!'),
  'mass-number': L('Die Massenzahl ist Protonen plus Neutronen, nicht die Neutronenzahl.', 'The mass number is protons plus neutrons, not the number of neutrons.'),
  'charge-ignored': L('Die Ladung zeigt, wie viele Elektronen fehlen oder zu viel sind.', 'The charge shows how many electrons are missing or extra.'),
  sign: L('Vorzeichen prüfen: positiv heißt Elektronen abgegeben, negativ aufgenommen.', 'Check the sign: positive means electrons given off, negative taken up.'),
  neutrons: L('Protonen und Neutronen verwechselt: Das Element hängt nur von den Protonen ab.', 'Protons and neutrons mixed up: the element depends only on the protons.'),
  neighbour: L('Das ist ein anderes Element. Auf die Ordnungszahl achten.', 'That is a different element. Look at the atomic number.'),
  'same-a': L('Gleiche Massenzahl heißt nicht gleiches Element: Die Protonenzahl ist verschieden.', 'The same mass number does not mean the same element: the number of protons differs.'),
  ion: L('Atom und Ion unterscheiden sich in den Elektronen, nicht im Kern.', 'An atom and its ion differ in their electrons, not in the nucleus.'),
  'plain-mean': L('Die Isotope sind nicht gleich häufig: Mit den Häufigkeiten gewichten.', 'The isotopes are not equally common: weight by their abundance.'),
  swapped: L('Häufigkeiten vertauscht: Das häufige Isotop zieht den Mittelwert zu sich.', 'Abundances swapped: the common isotope pulls the average towards itself.'),
  rounded: L('Mit den gerundeten Massenzahlen statt den Isotopenmassen gerechnet.', 'Calculated with rounded mass numbers instead of isotope masses.'),
  conclusion: L('Das passt nicht zu den Beobachtungen. Was kann ein α-Teilchen umkehren?', 'That does not fit the observations. What can turn an α particle back?'),
  power: L('Zehnerpotenz prüfen: mal 20 000.', 'Check the power of ten: times 20,000.'),
};
