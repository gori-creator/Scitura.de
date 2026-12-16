/**
 * Rechenlogik „Radioaktivität“ (Nr. 93, Welle 6, schlank): Ausschnitt der
 * Nuklidkarte (Wasserstoff bis Sauerstoff), Zerfallsarten mit Kerngleichung
 * und Bilanz, Abschirmung, Würfelmodell der Halbwertszeit, Altersbestimmung
 * mit Kohlenstoff-14 und Halbwertszeiten in der Medizin.
 *
 * Halbwertszeiten: Karlsruher Nuklidkarte / NUBASE2020, gerundet. C-14 mit
 * 5730 a wie in Schulbüchern. Prüfwerte von Hand im Steckbrief
 * `docs/chemie/steckbriefe/radioaktivitaet.md`.
 */
import { seededRandom } from '../../../sim-core';
import { elementByZ } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Zeit                                                                */
/* ------------------------------------------------------------------ */

export const SECOND = 1;
export const MINUTE = 60;
export const HOUR = 3600;
export const DAY = 86400;
/** Jahr (julianisch) in Sekunden */
export const YEAR = 365.25 * DAY;

/** Einheit, in der eine Halbwertszeit angezeigt wird */
export type TimeUnit = 'ms' | 's' | 'min' | 'h' | 'd' | 'a';

export const UNIT_SECONDS: Record<TimeUnit, number> = {
  ms: 0.001,
  s: SECOND,
  min: MINUTE,
  h: HOUR,
  d: DAY,
  a: YEAR,
};

/** Halbwertszeit mit Anzeige-Einheit */
export interface HalfLife {
  value: number;
  unit: TimeUnit;
}

export const hlSeconds = (h: HalfLife): number => h.value * UNIT_SECONDS[h.unit];

/* ------------------------------------------------------------------ */
/* Zerfallsarten                                                       */
/* ------------------------------------------------------------------ */

/** stabil, α, β⁻, β⁺, Elektroneneinfang, γ (Übergang aus angeregtem Kern) */
export type DecayMode = 'stable' | 'alpha' | 'betaMinus' | 'betaPlus' | 'ec' | 'gamma';

/** Änderung von Protonen- und Neutronenzahl je Zerfallsart */
export const MODE_SHIFT: Record<DecayMode, { dz: number; dn: number }> = {
  stable: { dz: 0, dn: 0 },
  alpha: { dz: -2, dn: -2 },
  betaMinus: { dz: 1, dn: -1 },
  betaPlus: { dz: -1, dn: 1 },
  ec: { dz: -1, dn: 1 },
  gamma: { dz: 0, dn: 0 },
};

export const MODE_LABEL: Record<DecayMode, Localized> = {
  stable: L('stabil', 'stable'),
  alpha: L('α-Strahler', 'alpha emitter'),
  betaMinus: L('β⁻-Strahler', 'beta-minus emitter'),
  betaPlus: L('β⁺-Strahler', 'beta-plus emitter'),
  ec: L('Elektroneneinfang', 'electron capture'),
  gamma: L('γ-Strahler', 'gamma emitter'),
};

/* ------------------------------------------------------------------ */
/* Nuklidkarte: Ausschnitt Z = 1 … 8, N = 0 … 10                        */
/* ------------------------------------------------------------------ */

export interface ChartNuclide {
  z: number;
  n: number;
  mode: DecayMode;
  /** nur bei radioaktiven Kernen */
  hl?: HalfLife;
}

const st = (z: number, n: number): ChartNuclide => ({ z, n, mode: 'stable' });
const rad = (z: number, n: number, mode: DecayMode, value: number, unit: TimeUnit): ChartNuclide => ({ z, n, mode, hl: { value, unit } });

/**
 * Bekannte Kerne im Ausschnitt (NUBASE2020). Kerne, die sofort ein Nukleon
 * verlieren (He-5, Li-10, B-9 …), fehlen; Beryllium-8 steht als bekanntes
 * Beispiel für einen α-Zerfall darin (zerfällt in zwei α-Teilchen).
 */
export const CHART: readonly ChartNuclide[] = [
  st(1, 0), st(1, 1), rad(1, 2, 'betaMinus', 12.32, 'a'),
  st(2, 1), st(2, 2), rad(2, 4, 'betaMinus', 807, 'ms'), rad(2, 6, 'betaMinus', 119, 'ms'),
  st(3, 3), st(3, 4), rad(3, 5, 'betaMinus', 840, 'ms'), rad(3, 6, 'betaMinus', 178, 'ms'), rad(3, 8, 'betaMinus', 8.75, 'ms'),
  rad(4, 3, 'ec', 53.2, 'd'), rad(4, 4, 'alpha', 8.2e-14, 'ms'), st(4, 5), rad(4, 6, 'betaMinus', 1.39e6, 'a'),
  rad(4, 7, 'betaMinus', 13.8, 's'), rad(4, 8, 'betaMinus', 21.5, 'ms'), rad(4, 10, 'betaMinus', 4.35, 'ms'),
  rad(5, 3, 'betaPlus', 770, 'ms'), st(5, 5), st(5, 6), rad(5, 7, 'betaMinus', 20.2, 'ms'), rad(5, 8, 'betaMinus', 17.2, 'ms'),
  rad(5, 9, 'betaMinus', 12.4, 'ms'), rad(5, 10, 'betaMinus', 9.93, 'ms'),
  rad(6, 3, 'betaPlus', 127, 'ms'), rad(6, 4, 'betaPlus', 19.3, 's'), rad(6, 5, 'betaPlus', 20.4, 'min'),
  st(6, 6), st(6, 7), rad(6, 8, 'betaMinus', 5730, 'a'), rad(6, 9, 'betaMinus', 2.45, 's'), rad(6, 10, 'betaMinus', 747, 'ms'),
  rad(7, 5, 'betaPlus', 11.0, 'ms'), rad(7, 6, 'betaPlus', 9.97, 'min'), st(7, 7), st(7, 8),
  rad(7, 9, 'betaMinus', 7.13, 's'), rad(7, 10, 'betaMinus', 4.17, 's'),
  rad(8, 5, 'betaPlus', 8.58, 'ms'), rad(8, 6, 'betaPlus', 70.6, 's'), rad(8, 7, 'betaPlus', 122, 's'),
  st(8, 8), st(8, 9), st(8, 10),
];

export const CHART_Z_MAX = 8;
export const CHART_N_MAX = 10;

export function chartNuclide(z: number, n: number): ChartNuclide | undefined {
  return CHART.find((c) => c.z === z && c.n === n);
}

/** Alle Isotope eines Elements im Ausschnitt (gleiche Protonenzahl) */
export function isotopes(z: number): ChartNuclide[] {
  return CHART.filter((c) => c.z === z);
}

/** Elementsymbol (aus dem Chemie-Kern) */
export function symbolOf(z: number): string {
  if (z === 0) return 'n';
  return elementByZ(z)?.symbol ?? '?';
}

/** Elementname zur Protonenzahl */
export function elementName(z: number): Localized {
  const e = elementByZ(z);
  return e ? { de: e.name.de, en: e.name.en } : L('?', '?');
}

/**
 * Nuklidname „Kohlenstoff-14“ / „carbon-14“. Wasserstoff-2 und -3 heißen
 * zusätzlich Deuterium und Tritium (`withAlias`).
 */
export function nuclideName(z: number, a: number, withAlias = false, meta = false): Localized {
  const el = elementName(z);
  const m = meta ? 'm' : '';
  const base = { de: `${el.de}-${a}${m}`, en: `${el.en.toLowerCase()}-${a}${m}` };
  if (withAlias && z === 1 && a === 2) return { de: `${base.de} (Deuterium)`, en: `${base.en} (deuterium)` };
  if (withAlias && z === 1 && a === 3) return { de: `${base.de} (Tritium)`, en: `${base.en} (tritium)` };
  return base;
}

/** Verhältnis Neutronen zu Protonen */
export const nzRatio = (z: number, n: number): number => n / z;

/**
 * Einfache Regel aus der Nuklidkarte: Im Ausschnitt liegen die stabilen Kerne
 * bei N ≈ Z. Mehr Neutronen als die stabilen Isotope → β⁻, weniger → β⁺ bzw.
 * Elektroneneinfang. Gibt die Richtung zur Stabilitätslinie an.
 */
export function stabilityHint(z: number, n: number): 'stable' | 'tooManyNeutrons' | 'tooFewNeutrons' | 'special' {
  const c = chartNuclide(z, n);
  if (!c || c.mode === 'stable') return 'stable';
  if (c.mode === 'alpha' || c.mode === 'gamma') return 'special';
  const stableN = isotopes(z).filter((i) => i.mode === 'stable').map((i) => i.n);
  if (!stableN.length) return 'special';
  if (n > Math.max(...stableN)) return 'tooManyNeutrons';
  if (n < Math.min(...stableN)) return 'tooFewNeutrons';
  return 'special';
}

/* ------------------------------------------------------------------ */
/* Kerngleichungen                                                     */
/* ------------------------------------------------------------------ */

export type ParticleKind = 'nucleus' | 'alpha' | 'electron' | 'positron' | 'neutron' | 'proton' | 'gamma' | 'neutrino' | 'antineutrino';

export interface Particle {
  kind: ParticleKind;
  /** Massenzahl A */
  a: number;
  /** Ladungszahl bzw. Ordnungszahl Z */
  z: number;
  /** angeregter Kern (*) bzw. metastabil (m) */
  excited?: 'star' | 'meta';
  /** Anzahl (z. B. 3 Neutronen) */
  count?: number;
}

export const nucleus = (z: number, a: number, excited?: 'star' | 'meta'): Particle => ({ kind: 'nucleus', a, z, excited });
export const ALPHA: Particle = { kind: 'alpha', a: 4, z: 2 };
export const ELECTRON: Particle = { kind: 'electron', a: 0, z: -1 };
export const POSITRON: Particle = { kind: 'positron', a: 0, z: 1 };
export const NEUTRON: Particle = { kind: 'neutron', a: 1, z: 0 };
export const PROTON: Particle = { kind: 'proton', a: 1, z: 1 };
export const GAMMA: Particle = { kind: 'gamma', a: 0, z: 0 };
export const NEUTRINO: Particle = { kind: 'neutrino', a: 0, z: 0 };
export const ANTINEUTRINO: Particle = { kind: 'antineutrino', a: 0, z: 0 };
export const times = (p: Particle, count: number): Particle => ({ ...p, count });

export interface Equation {
  left: Particle[];
  right: Particle[];
}

const sum = (ps: Particle[], key: 'a' | 'z'): number => ps.reduce((s, p) => s + p[key] * (p.count ?? 1), 0);

/** Summen von Massenzahl und Ladungszahl auf beiden Seiten */
export function balance(eq: Equation): { aLeft: number; aRight: number; zLeft: number; zRight: number; ok: boolean } {
  const aLeft = sum(eq.left, 'a');
  const aRight = sum(eq.right, 'a');
  const zLeft = sum(eq.left, 'z');
  const zRight = sum(eq.right, 'z');
  return { aLeft, aRight, zLeft, zRight, ok: aLeft === aRight && zLeft === zRight };
}

/** Tochterkern eines Zerfalls (ohne Teilchen) */
export function daughter(z: number, a: number, mode: DecayMode): { z: number; a: number } {
  const s = MODE_SHIFT[mode];
  return { z: z + s.dz, a: a + s.dz + s.dn };
}

/** Kerngleichung eines einfachen Zerfalls; Neutrinos nur, wenn gewünscht */
export function decayEquation(z: number, a: number, mode: DecayMode, withNeutrino: boolean, meta = false): Equation {
  const d = daughter(z, a, mode);
  const left = [nucleus(z, a, meta ? 'meta' : undefined)];
  switch (mode) {
    case 'alpha':
      return { left, right: [nucleus(d.z, d.a), ALPHA] };
    case 'betaMinus':
      return { left, right: [nucleus(d.z, d.a), ELECTRON, ...(withNeutrino ? [ANTINEUTRINO] : [])] };
    case 'betaPlus':
      return { left, right: [nucleus(d.z, d.a), POSITRON, ...(withNeutrino ? [NEUTRINO] : [])] };
    case 'ec':
      return { left: [...left, ELECTRON], right: [nucleus(d.z, d.a), ...(withNeutrino ? [NEUTRINO] : [])] };
    case 'gamma':
      return { left, right: [nucleus(z, a), GAMMA] };
    default:
      return { left, right: [nucleus(z, a)] };
  }
}

/* ------------------------------------------------------------------ */
/* Nuklide und Kernreaktionen der Ansicht „Strahlung und Zerfall“       */
/* ------------------------------------------------------------------ */

export type RadiationType = 'alpha' | 'beta' | 'gamma';

export interface DecayCase {
  id: string;
  kind: 'decay';
  z: number;
  a: number;
  meta?: boolean;
  mode: DecayMode;
  hl: HalfLife;
  /** ausgesandte Strahlung mit Anteil an der Zählrate (Summe 1) */
  emits: { type: RadiationType; share: number }[];
  /** zweiter Schritt: angeregter Tochterkern gibt γ ab */
  gammaAfter?: boolean;
  use: Localized;
}

export interface ReactionCase {
  id: string;
  kind: 'reaction';
  title: Localized;
  equation: Equation;
  use: Localized;
}

export type ZerfallCase = DecayCase | ReactionCase;

const dc = (
  id: string,
  z: number,
  a: number,
  mode: DecayMode,
  value: number,
  unit: TimeUnit,
  emits: DecayCase['emits'],
  use: Localized,
  extra: Partial<DecayCase> = {},
): DecayCase => ({ id, kind: 'decay', z, a, mode, hl: { value, unit }, emits, use, ...extra });

export const CASES: readonly ZerfallCase[] = [
  dc('u238', 92, 238, 'alpha', 4.47e9, 'a', [{ type: 'alpha', share: 1 }], L('in Uranerz, Anfang einer langen Zerfallsreihe', 'in uranium ore, start of a long decay chain')),
  dc('ra226', 88, 226, 'alpha', 1600, 'a', [{ type: 'alpha', share: 1 }], L('von Marie und Pierre Curie entdeckt, früher in Leuchtfarben', 'discovered by Marie and Pierre Curie, once used in luminous paint')),
  dc('rn222', 86, 222, 'alpha', 3.82, 'd', [{ type: 'alpha', share: 1 }], L('radioaktives Gas aus dem Boden, sammelt sich in Kellern', 'radioactive gas from the ground, collects in cellars')),
  dc('am241', 95, 241, 'alpha', 432, 'a', [{ type: 'alpha', share: 0.9 }, { type: 'gamma', share: 0.1 }], L('in älteren Rauchmeldern', 'in older smoke detectors')),
  dc('c14', 6, 14, 'betaMinus', 5730, 'a', [{ type: 'beta', share: 1 }], L('Altersbestimmung von Holz, Knochen und Stoffen', 'dating of wood, bone and fabric')),
  dc('h3', 1, 3, 'betaMinus', 12.3, 'a', [{ type: 'beta', share: 1 }], L('Tritium: Leuchtziffern, Forschung zur Kernfusion', 'tritium: luminous dials, fusion research')),
  // K-40: zu 89 % β⁻ (→ Ca-40), zu 11 % Elektroneneinfang (→ Ar-40); hier nur β⁻
  dc('k40', 19, 40, 'betaMinus', 1.25e9, 'a', [{ type: 'beta', share: 1 }], L('in jedem Körper und in Bananen (natürliches Kalium)', 'in every body and in bananas (natural potassium)')),
  dc('sr90', 38, 90, 'betaMinus', 28.8, 'a', [{ type: 'beta', share: 1 }], L('Spaltprodukt aus Kernkraftwerken und Kernwaffentests', 'fission product from reactors and weapons tests')),
  dc('i131', 53, 131, 'betaMinus', 8.02, 'd', [{ type: 'beta', share: 0.6 }, { type: 'gamma', share: 0.4 }], L('Therapie der Schilddrüse', 'thyroid therapy'), { gammaAfter: true }),
  dc('co60', 27, 60, 'betaMinus', 5.27, 'a', [{ type: 'beta', share: 0.5 }, { type: 'gamma', share: 0.5 }], L('Bestrahlung in Medizin und Technik', 'irradiation in medicine and industry'), { gammaAfter: true }),
  dc('f18', 9, 18, 'betaPlus', 110, 'min', [{ type: 'beta', share: 0.5 }, { type: 'gamma', share: 0.5 }], L('PET-Untersuchung (Positronen-Emissions-Tomografie)', 'PET scan (positron emission tomography)')),
  dc('tc99m', 43, 99, 'gamma', 6.01, 'h', [{ type: 'gamma', share: 1 }], L('häufigster Tracer in der Medizin', 'most common medical tracer'), { meta: true }),
  {
    id: 'spaltung',
    kind: 'reaction',
    title: L('Kernspaltung von Uran-235', 'Fission of uranium-235'),
    equation: { left: [nucleus(92, 235), NEUTRON], right: [nucleus(56, 141), nucleus(36, 92), times(NEUTRON, 3)] },
    use: L('Kernkraftwerk: Die freien Neutronen spalten weitere Kerne (Kettenreaktion).', 'nuclear power plant: the free neutrons split further nuclei (chain reaction).'),
  },
  {
    id: 'fusion',
    kind: 'reaction',
    title: L('Kernfusion: Deuterium + Tritium', 'Fusion: deuterium + tritium'),
    equation: { left: [nucleus(1, 2), nucleus(1, 3)], right: [nucleus(2, 4), NEUTRON] },
    use: L('Ähnliche Reaktionen liefern die Energie der Sonne; Fusionskraftwerke werden erforscht.', 'Similar reactions power the Sun; fusion power plants are being researched.'),
  },
  {
    id: 'c14bildung',
    kind: 'reaction',
    title: L('Entstehung von Kohlenstoff-14', 'Formation of carbon-14'),
    equation: { left: [nucleus(7, 14), NEUTRON], right: [nucleus(6, 14), PROTON] },
    use: L('In der oberen Atmosphäre treffen Neutronen aus der kosmischen Strahlung auf Stickstoff.', 'In the upper atmosphere, neutrons from cosmic rays hit nitrogen.'),
  },
];

export function caseById(id: string): ZerfallCase {
  return CASES.find((c) => c.id === id) ?? CASES[0]!;
}

/** Kerngleichung eines Falls; bei γ nach β zwei Schritte */
export function caseEquations(c: ZerfallCase, withNeutrino: boolean): Equation[] {
  if (c.kind === 'reaction') return [c.equation];
  const first = decayEquation(c.z, c.a, c.mode, withNeutrino, c.meta);
  if (!c.gammaAfter) return [first];
  const d = daughter(c.z, c.a, c.mode);
  first.right[0] = nucleus(d.z, d.a, 'star');
  return [first, { left: [nucleus(d.z, d.a, 'star')], right: [nucleus(d.z, d.a), GAMMA] }];
}

/** Antwortmöglichkeiten „Welches Element entsteht?“ (richtig + drei Nachbarn) */
export function daughterChoices(c: DecayCase): number[] {
  const d = daughter(c.z, c.a, c.mode).z;
  const set = new Set<number>([d, c.z, c.z + 1, c.z - 1, c.z - 2, c.z + 2].filter((z) => z >= 1));
  const pick = [...set].slice(0, 4);
  // Fest gemischt (reproduzierbar je Nuklid), damit die Position der richtigen Antwort nichts verrät
  const rnd = seededRandom(c.z * 1000 + c.a + 7);
  for (let i = pick.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pick[i], pick[j]] = [pick[j]!, pick[i]!];
  }
  return pick;
}

/* ------------------------------------------------------------------ */
/* Abschirmung und Zählrate                                            */
/* ------------------------------------------------------------------ */

export type Shield = 'none' | 'paper' | 'aluminium' | 'lead';

/**
 * Durchlass als Anteil (Modellwerte für den Schulversuch): Papier hält α auf,
 * einige Millimeter Aluminium halten β auf, einige Zentimeter Blei schwächen
 * γ stark, aber nicht ganz.
 */
export const TRANSMISSION: Record<Shield, Record<RadiationType, number>> = {
  none: { alpha: 1, beta: 1, gamma: 1 },
  paper: { alpha: 0, beta: 0.9, gamma: 1 },
  aluminium: { alpha: 0, beta: 0, gamma: 0.9 },
  lead: { alpha: 0, beta: 0, gamma: 0.1 },
};

/** Nullrate (Umgebungsstrahlung) in Impulsen je Minute */
export const BACKGROUND_PER_MIN = 20;

/** Zählrate ohne Abschirmung, Präparat nah am Zählrohr, in Impulsen je Minute */
export const SOURCE_PER_MIN = 1200;

/** Zählrate hinter der Abschirmung (ohne Zufall), Impulse je Minute */
export function countRate(c: DecayCase | null, shield: Shield): number {
  if (!c) return BACKGROUND_PER_MIN;
  const through = c.emits.reduce((s, e) => s + e.share * TRANSMISSION[shield][e.type], 0);
  return Math.round(BACKGROUND_PER_MIN + SOURCE_PER_MIN * through);
}

/** Welche Abschirmung hält diese Strahlung (praktisch) auf? */
export function stoppedBy(type: RadiationType): Shield {
  if (type === 'alpha') return 'paper';
  if (type === 'beta') return 'aluminium';
  return 'lead';
}

/* ------------------------------------------------------------------ */
/* Halbwertszeit                                                       */
/* ------------------------------------------------------------------ */

/** Anteil übrig nach der Zeit t (gleiche Einheit wie die Halbwertszeit) */
export const remaining = (t: number, halfLife: number): number => Math.pow(0.5, t / halfLife);

/** Zeit, bis nur noch der Anteil f übrig ist */
export const timeForFraction = (f: number, halfLife: number): number => halfLife * Math.log2(1 / f);

/* --- Würfelmodell ---------------------------------------------------- */

export const DIE_P = 1 / 6;

/** Halbwertszeit des Würfelmodells in Würfen: ln 2 / ln(6/5) ≈ 3,80 */
export const DICE_HALF_LIFE = Math.LN2 / Math.log(6 / 5);

/** erwartete Zahl übriger Würfel nach k Würfen */
export const diceExpected = (n0: number, k: number): number => n0 * Math.pow(5 / 6, k);

export interface DiceRun {
  /** übrige Würfel nach 0, 1, 2, … Würfen */
  counts: number[];
  /** bei jedem Würfel der Wurf, in dem er aussortiert wurde (0 = noch da) */
  removedAt: number[];
  /** Augenzahlen des letzten Wurfs (0 = schon aussortiert) */
  lastFaces: number[];
}

/**
 * Würfelmodell reproduzierbar: n0 Würfel, `throws` Würfe. Ein Würfel mit
 * einer Sechs wird aussortiert („zerfällt“).
 */
export function rollDice(n0: number, throws: number, seed: number): DiceRun {
  const rnd = seededRandom(seed);
  const removedAt = new Array<number>(n0).fill(0);
  const counts = [n0];
  let lastFaces = new Array<number>(n0).fill(0);
  for (let k = 1; k <= throws; k++) {
    lastFaces = new Array<number>(n0).fill(0);
    for (let i = 0; i < n0; i++) {
      if (removedAt[i]) continue;
      const face = 1 + Math.floor(rnd() * 6);
      lastFaces[i] = face;
      if (face === 6) removedAt[i] = k;
    }
    counts.push(removedAt.filter((r) => r === 0).length);
  }
  return { counts, removedAt, lastFaces };
}

/** erster Wurf, nach dem höchstens die Hälfte übrig ist (aus einer Würfelreihe) */
export function measuredHalfLife(counts: number[]): number | null {
  const half = counts[0]! / 2;
  for (let k = 1; k < counts.length; k++) {
    if (counts[k]! <= half) {
      // lineare Interpolation zwischen k−1 und k
      const c0 = counts[k - 1]!;
      const c1 = counts[k]!;
      return c0 === c1 ? k : k - 1 + (c0 - half) / (c0 - c1);
    }
  }
  return null;
}

/* --- Altersbestimmung mit Kohlenstoff-14 ---------------------------- */

export const C14_HALF_LIFE = 5730;

/** Alter in Jahren aus dem Anteil C-14 im Vergleich zu lebendem Material */
export const c14Age = (fraction: number): number => timeForFraction(fraction, C14_HALF_LIFE);

export interface DatingSample {
  id: string;
  name: Localized;
  /** Anteil C-14 in Prozent (Beispielwert) */
  percent: number;
}

export const SAMPLES: readonly DatingSample[] = [
  { id: 'holzkohle', name: L('Holzkohle aus einer Feuerstelle', 'Charcoal from a fireplace'), percent: 25 },
  { id: 'balken', name: L('Holzbalken aus einer Burg', 'Wooden beam from a castle'), percent: 90 },
  { id: 'leinen', name: L('Leinenstoff aus einem Grab', 'Linen cloth from a tomb'), percent: 60 },
  { id: 'mammut', name: L('Mammut-Knochen', 'Mammoth bone'), percent: 3 },
];

export function sampleById(id: string): DatingSample {
  return SAMPLES.find((s) => s.id === id) ?? SAMPLES[0]!;
}

/* --- Medizin -------------------------------------------------------- */

export interface Tracer {
  id: string;
  caseId: string;
  hl: HalfLife;
  use: Localized;
  /** Zeitachse der Kurve (in der Einheit der Halbwertszeit) */
  axisMax: number;
}

export const TRACERS: readonly Tracer[] = [
  { id: 'tc99m', caseId: 'tc99m', hl: { value: 6.01, unit: 'h' }, use: L('Knochen- und Herzuntersuchung (γ-Kamera)', 'bone and heart scans (gamma camera)'), axisMax: 48 },
  { id: 'f18', caseId: 'f18', hl: { value: 110, unit: 'min' }, use: L('PET: Wo im Körper viel Zucker verbraucht wird', 'PET: where the body uses a lot of sugar'), axisMax: 720 },
  { id: 'i131', caseId: 'i131', hl: { value: 8.02, unit: 'd' }, use: L('Therapie: Strahlung zerstört kranke Schilddrüsenzellen', 'therapy: radiation destroys diseased thyroid cells'), axisMax: 48 },
];

export function tracerById(id: string): Tracer {
  return TRACERS.find((t) => t.id === id) ?? TRACERS[0]!;
}
