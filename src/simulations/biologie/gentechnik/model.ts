/**
 * Rechenlogik zu „PCR und Gelelektrophorese“: PCR-Zyklus, Verdopplung, Zutaten,
 * Restriktionsenzyme, Laufstrecke im Gel und genetischer Fingerabdruck.
 * Alles sind vereinfachte Modelle (Steckbrief docs/biologie/steckbriefe/gentechnik.md).
 */

/* ---------- PCR-Zyklus ---------- */

export type Phase = 'trennen' | 'anlagern' | 'verlaengern';
export const PHASES: readonly Phase[] = ['trennen', 'anlagern', 'verlaengern'];
/** Temperatur in °C (Anlagern: Richtwert 50 bis 65) */
export const TEMPERATURE: Readonly<Record<Phase, number>> = { trennen: 95, anlagern: 55, verlaengern: 72 };
/** Dauer in Sekunden (Beispiel, etwa 1000 Basenpaare je Minute) */
export const SECONDS: Readonly<Record<Phase, number>> = { trennen: 30, anlagern: 30, verlaengern: 60 };
/** Stelle im Zyklus (t 0 … 100), an der ein Schritt beginnt */
export const PHASE_START: Readonly<Record<Phase, number>> = { trennen: 0, anlagern: 30, verlaengern: 58 };

export const phaseAt = (t: number): Phase => (t < PHASE_START.anlagern ? 'trennen' : t < PHASE_START.verlaengern ? 'anlagern' : 'verlaengern');

/** Temperaturverlauf über den Zyklus: Stützstellen (t, °C) */
export const CURVE: readonly (readonly [number, number])[] = [
  [0, 72],
  [8, 95],
  [30, 95],
  [40, 55],
  [58, 55],
  [64, 72],
  [100, 72],
];

export function temperatureAt(t: number): number {
  const x = Math.min(100, Math.max(0, t));
  for (let i = 1; i < CURVE.length; i++) {
    const [t1, v1] = CURVE[i]!;
    const [t0, v0] = CURVE[i - 1]!;
    if (x <= t1) return v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
  }
  return CURVE[CURVE.length - 1]![1];
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** Stränge trennen 0 … 1, Primer anlagern 0 … 1, Verlängern 0 … 1 */
export const separationAt = (t: number): number => clamp01((t - 8) / 18);
export const annealAt = (t: number): number => clamp01((t - 40) / 15);
export const extensionAt = (t: number): number => clamp01((t - 64) / 32);

/** DNA-Abschnitt (oberer Strang 5′ → 3′, stark verkürzt) */
export const TEMPLATE = 'TACGGATCCAGTTGACCGAATG';
/** Plätze der Primer (von, bis ausschließlich) auf dem oberen Strang */
export const PRIMER_F = [3, 8] as const;
export const PRIMER_R = [14, 19] as const;
/** Länge des Abschnitts zwischen den Primern (einschließlich) */
export const TARGET_LENGTH = PRIMER_R[1] - PRIMER_F[0];

/** Anzahl neuer Bausteine, die beim Stand `e` (0 … 1) angebaut sind */
export function grown(strand: 'unterNeu' | 'obenNeu', e: number): number {
  const max = strand === 'unterNeu' ? PRIMER_R[0] : TEMPLATE.length - PRIMER_F[1];
  return Math.min(max, Math.floor(clamp01(e) * max + 1e-9));
}

/* ---------- Zyklus für Zyklus ---------- */

export const P1 = 0.25;
export const P2 = 0.75;
export type StrandKind = 'orig' | 'lang' | 'ziel';
/** Einzelstrang: Ausdehnung `a` … `b` auf der Ausgangs-DNA (0 … 1) */
export interface Strand {
  a: number;
  b: number;
}
/** Doppelstrang: oberer (Richtung 5′ → 3′ nach rechts) und unterer Strang */
export interface Duplex {
  top: Strand;
  bottom: Strand;
}

export function strandKind(s: Strand): StrandKind {
  if (s.a === 0 && s.b === 1) return 'orig';
  return s.a === P1 && s.b === P2 ? 'ziel' : 'lang';
}

/** Neuer unterer Strang an einer oberen Vorlage: Primer bei P2, Verlängerung bis zum Ende der Vorlage */
export const copyOfTop = (t: Strand): Strand => ({ a: t.a, b: P2 });
/** Neuer oberer Strang an einer unteren Vorlage: Primer bei P1 */
export const copyOfBottom = (t: Strand): Strand => ({ a: P1, b: t.b });

export function nextCycle(list: readonly Duplex[]): Duplex[] {
  return list.flatMap((d) => [
    { top: d.top, bottom: copyOfTop(d.top) },
    { top: copyOfBottom(d.bottom), bottom: d.bottom },
  ]);
}

/** alle Doppelstränge nach n Zyklen (nur für kleine n) */
export function tree(n: number): Duplex[] {
  let list: Duplex[] = [{ top: { a: 0, b: 1 }, bottom: { a: 0, b: 1 } }];
  for (let i = 0; i < n; i++) list = nextCycle(list);
  return list;
}

export const duplexes = (n: number, start = 1): number => start * 2 ** n;
/** Doppelstränge, bei denen beide Stränge genau die Ziellänge haben */
export const targetDuplexes = (n: number, start = 1): number => (n < 1 ? 0 : start * (2 ** n - 2 * n));

/** Grenze des Modells für die Anzahl der Doppelstränge (Primer und Nukleotide werden knapp) */
export const PLATEAU = 3e8;
/** Modellkurve mit Sättigung: je Zyklus N → N · (2 − N / PLATEAU) */
export function realDuplexes(n: number, start = 1): number {
  return -PLATEAU * Math.expm1(2 ** n * Math.log1p(-start / PLATEAU));
}

export const MAX_CYCLES = 35;

/* ---------- Was fehlt im Gefäß? ---------- */

export interface Mix {
  template: boolean;
  /** Anzahl der verschiedenen Primer: 0, 1 oder 2 */
  primers: 0 | 1 | 2;
  polymerase: boolean;
  nucleotides: boolean;
}

export type MixResult = 'voll' | 'linear' | 'nichts' | 'leer';
export const MIX_CYCLES = 30;

export function mixResult(m: Mix): MixResult {
  if (!m.template) return 'leer';
  if (!m.polymerase || !m.nucleotides || m.primers === 0) return 'nichts';
  return m.primers === 2 ? 'voll' : 'linear';
}

/** neue Stücke je Vorlage-Doppelstrang nach 30 Zyklen (Modell) */
export function newPerTemplate(m: Mix): number {
  const r = mixResult(m);
  return r === 'voll' ? realDuplexes(MIX_CYCLES) : r === 'linear' ? MIX_CYCLES : 0;
}

export const bandVisible = (m: Mix): boolean => mixResult(m) === 'voll';

/** Länge des PCR-Produkts in der Gel-Ansicht (Beispiel) */
export const PCR_BP = 800;

/* ---------- DNA schneiden ---------- */

export type EnzymeId = 'ecori' | 'hindiii' | 'smai';
export interface Enzyme {
  id: EnzymeId;
  name: string;
  /** Erkennungssequenz 5′ → 3′ */
  site: string;
  /** Schnittstelle im oberen Strang: nach so vielen Basen */
  cut: number;
  /** Schnittstellen auf dem 5000 bp langen Beispielstück */
  at: readonly number[];
}
export const DNA_LENGTH = 5000;
export const ENZYMES: Readonly<Record<EnzymeId, Enzyme>> = {
  ecori: { id: 'ecori', name: 'EcoRI', site: 'GAATTC', cut: 1, at: [1200, 3700] },
  hindiii: { id: 'hindiii', name: 'HindIII', site: 'AAGCTT', cut: 1, at: [3000] },
  smai: { id: 'smai', name: 'SmaI', site: 'CCCGGG', cut: 3, at: [500, 2000, 4250] },
};
export const ENZYME_IDS: readonly EnzymeId[] = ['ecori', 'hindiii', 'smai'];

const PAIR: Readonly<Record<string, string>> = { A: 'T', T: 'A', G: 'C', C: 'G' };
export const complement = (s: string): string => [...s].map((b) => PAIR[b] ?? b).join('');
export const isPalindrome = (s: string): boolean => [...complement(s)].reverse().join('') === s;

/** überstehende Basen (5′-Überhang) oder leer bei glattem Schnitt */
export function overhang(e: Enzyme): string {
  return e.site.slice(e.cut, e.site.length - e.cut);
}

/** Längen der Stücke eines linearen Stücks mit Schnitten an den Stellen `at` */
export function fragments(length: number, at: readonly number[]): number[] {
  const cuts = [0, ...[...at].sort((a, b) => a - b), length];
  return cuts.slice(1).map((c, i) => c - cuts[i]!);
}

export const fragmentsOf = (id: EnzymeId): number[] => fragments(DNA_LENGTH, ENZYMES[id].at);

/** Sequenzausschnitt um eine Erkennungsstelle (oberer Strang 5′ → 3′) */
export const FLANKS = ['TGAC', 'ACGT'] as const;
export const contextOf = (id: EnzymeId): string => `${FLANKS[0]}${ENZYMES[id].site}${FLANKS[1]}`;

/* ---------- Gel ---------- */

export const MARKER: readonly number[] = [10000, 5000, 3000, 2000, 1000, 500, 250];
export type Agarose = '08' | '10' | '15' | '20';
export const AGAROSE: readonly Agarose[] = ['08', '10', '15', '20'];
export const AGAROSE_PERCENT: Readonly<Record<Agarose, number>> = { '08': 0.8, '10': 1, '15': 1.5, '20': 2 };
/** Laufstrecke der 10 000-bp-Bande (mm) und Steigung b je Agarosegehalt bei 100 V und voller Zeit */
const GEL_FIT: Readonly<Record<Agarose, { s10: number; b: number }>> = {
  '08': { s10: 24, b: 23.7 },
  '10': { s10: 18, b: 28.7 },
  '15': { s10: 8, b: 33.7 },
  '20': { s10: 2, b: 35 },
};
/** nutzbare Länge des Gels in mm */
export const GEL_MM = 80;
/** Minuten beim Zeitverlauf 100 % */
export const RUN_MINUTES = 45;
export const DYES: readonly { bp: number }[] = [{ bp: 300 }, { bp: 4000 }];

/** s = a − b · lg(L) bei 100 V und voller Zeit */
export function gelLine(ag: Agarose): { a: number; b: number } {
  const f = GEL_FIT[ag];
  return { a: f.s10 + 4 * f.b, b: f.b };
}

/** Laufstrecke in mm; linear fallend mit lg(L), proportional zu Spannung und Zeit */
export function runDistance(bp: number, ag: Agarose = '10', volt = 100, z = 100): number {
  const { a, b } = gelLine(ag);
  return Math.max(0, a - b * Math.log10(bp)) * (volt / 100) * (z / 100);
}

export const offGel = (bp: number, ag: Agarose, volt: number, z: number): boolean => runDistance(bp, ag, volt, z) > GEL_MM;

/* ---------- Banden auswerten (1 % Agarose, 100 V, volle Zeit) ---------- */

export type ProbeId = 'a' | 'b' | 'c' | 'd';
export const PROBES: Readonly<Record<ProbeId, number>> = { a: 1500, b: 750, c: 4000, d: 400 };
export const PROBE_IDS: readonly ProbeId[] = ['a', 'b', 'c', 'd'];

/** Länge, die zu einer Laufstrecke gehört (Umkehrung der Markergeraden) */
export function lengthAt(mm: number): number {
  const { a, b } = gelLine('10');
  return 10 ** ((a - mm) / b);
}

/** auf zwei gültige Ziffern gerundet */
export function round2(x: number): number {
  if (!(x > 0)) return 0;
  const f = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / f) * f;
}

/** Liegt die Ableselinie auf der Bande? */
export const onBand = (mm: number, probe: ProbeId): boolean => Math.abs(mm - runDistance(PROBES[probe])) <= 1;

/* ---------- Genetischer Fingerabdruck (STR) ---------- */

/** an einem Ort zwei Anzahlen von Wiederholungen (eine von der Mutter, eine vom Vater) */
export type Locus = readonly [number, number];
export type Profile = readonly Locus[];

export type CaseId = 'spur' | 'eltern';
export const CASES: Readonly<Record<CaseId, { ref: Profile; people: readonly Profile[]; mother?: Profile }>> = {
  spur: {
    ref: [[9, 12], [14, 14], [7, 11]],
    people: [
      [[9, 11], [14, 16], [7, 11]],
      [[9, 12], [14, 14], [7, 11]],
      [[10, 12], [14, 14], [6, 11]],
    ],
  },
  eltern: {
    ref: [[9, 12], [14, 17], [7, 9]],
    mother: [[12, 13], [15, 17], [9, 11]],
    people: [
      [[10, 11], [14, 16], [6, 8]],
      [[9, 11], [14, 15], [7, 12]],
    ],
  },
};

/** Banden an einem Ort: bei gleicher Länge nur eine */
export const bandsOf = (l: Locus): number[] => (l[0] === l[1] ? [l[0]] : [l[0], l[1]]);

export const sameLocus = (x: Locus, y: Locus): boolean => Math.min(...x) === Math.min(...y) && Math.max(...x) === Math.max(...y);

/** Kann das Kind an diesem Ort je eine Länge von Mutter und Mann haben? */
export function inherited(child: Locus, mother: Locus, man: Locus): boolean {
  const [a, b] = child;
  return (mother.includes(a) && man.includes(b)) || (mother.includes(b) && man.includes(a));
}

/** passt die Person an diesem Ort zur Spur bzw. zum Kind? */
export function fitsLocus(id: CaseId, person: number, locus: number): boolean {
  const c = CASES[id];
  const p = c.people[person]![locus]!;
  return c.mother ? inherited(c.ref[locus]!, c.mother[locus]!, p) : sameLocus(c.ref[locus]!, p);
}

export const fits = (id: CaseId, person: number): boolean => CASES[id].ref.every((_, i) => fitsLocus(id, person, i));

/** Wahrscheinlichkeit einer zufälligen Übereinstimmung: p hoch k */
export const randomMatch = (p: number, k: number): number => p ** k;
