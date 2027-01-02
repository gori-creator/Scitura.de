/** Rechenlogik „Entstehung des Lebens“: Modellversuch, Reihenfolge der Schritte, Zeitachse, Belege. */

/* ---------- Miller-Urey-Versuch ---------- */
export const GASES = ['ur', 'neutral', 'luft'] as const;
export type Gas = (typeof GASES)[number];
/** Zeitkonstante der Ausbeute in Tagen (Modellwert) */
export const TAU_DAYS = 3;
/** Ausbeute im Verhältnis zu Millers Gemisch (Modellwerte: CO₂/N₂ deutlich weniger, mit O₂ nichts) */
export const GAS_FACTOR: Record<Gas, number> = { ur: 1, neutral: 0.15, luft: 0 };

/** Anteil des Endwerts nach `t` Tagen */
export const share = (t: number): number => 1 - Math.exp(-Math.max(0, t) / TAU_DAYS);

/** Ausbeute (0 bis 1, bezogen auf den Endwert mit Millers Gemisch) */
export function aminoYield(gas: Gas, spark: boolean, heat: boolean, t: number): number {
  return spark && heat ? GAS_FACTOR[gas] * share(t) : 0;
}

export interface Sample {
  gas: Gas;
  spark: boolean;
  heat: boolean;
  t: number;
}
export const MAX_SAMPLES = 4;
const CODE: Record<Gas, string> = { ur: 'u', neutral: 'n', luft: 'l' };

/** Protokoll aus dem Link lesen („u11-6.u01-6“: Gas, Funke, Heizung, halbe Tage) */
export function parseSamples(s: string): Sample[] {
  const out: Sample[] = [];
  for (const part of s.split('.')) {
    const m = /^([unl])([01])([01])-(\d{1,2})$/.exec(part);
    if (m) out.push({ gas: GASES.find((g) => CODE[g] === m[1])!, spark: m[2] === '1', heat: m[3] === '1', t: Math.min(7, Number(m[4]) / 2) });
  }
  return out.slice(-MAX_SAMPLES);
}
export const writeSamples = (list: readonly Sample[]): string =>
  list
    .slice(-MAX_SAMPLES)
    .map((x) => `${CODE[x.gas]}${x.spark ? 1 : 0}${x.heat ? 1 : 0}-${Math.round(x.t * 2)}`)
    .join('.');

/* ---------- Schritte zur Zelle ---------- */
export const PLACES = ['teich', 'tiefsee', 'meteorit'] as const;
export type Place = (typeof PLACES)[number];
/** 1 Bausteine, 2 Ketten, 3 Bläschen, 4 Vererbung */
export const CARDS = [1, 2, 3, 4] as const;
export type Card = (typeof CARDS)[number];
/** Im Labor gezeigt (bei Ketten: nur kurze) oder offen */
export const SHOWN: Record<Card, boolean> = { 1: true, 2: true, 3: true, 4: false };
/** Reihenfolge, in der die Karten zum Legen angeboten werden */
export const OFFER: readonly Card[] = [3, 1, 4, 2];

export const parseOrder = (s: string): Card[] => {
  const out: Card[] = [];
  for (const c of s) {
    const n = Number(c) as Card;
    if (CARDS.includes(n) && !out.includes(n)) out.push(n);
  }
  return out;
};
/**
 * Denkbar ist jede Reihenfolge, in der nichts vor seinem Material kommt: Bausteine zuerst,
 * Ketten vor der Vererbung. Wann die Bläschen dazukamen, bleibt offen.
 */
export function plausible(order: readonly Card[]): boolean {
  if (order.length < CARDS.length) return false;
  const at = (c: Card) => order.indexOf(c);
  return at(1) === 0 && at(2) < at(4);
}

/* ---------- Endosymbiose und Belege ---------- */
export type Organelle = 'mito' | 'plastid';
export const LAST_STEP = 4;
/** Hüllen um das Organell (Schulbuchmodell); vor der Aufnahme nur die eigene Membran */
export const membranes = (step: number): number => (step >= 2 ? 2 : 1);

export const FEATURES = ['dna', 'rib', 'teil', 'huelle', 'folge', 'prot'] as const;
export type Feature = (typeof FEATURES)[number];
/** Gleicht das Organell darin dem Bakterium (`b`) oder dem Zellplasma der Wirtszelle (`z`)? */
export type Side = 'b' | 'z';
export const LIKE: Record<Feature, Side> = { dna: 'b', rib: 'b', teil: 'b', huelle: 'b', folge: 'b', prot: 'z' };

export function parseAnswers(s: string): Partial<Record<Feature, Side>> {
  const out: Partial<Record<Feature, Side>> = {};
  for (const part of s.split('.')) {
    const [k, v] = part.split('-');
    if (FEATURES.includes(k as Feature) && (v === 'b' || v === 'z')) out[k as Feature] = v;
  }
  return out;
}
export const writeAnswers = (a: Partial<Record<Feature, Side>>): string =>
  FEATURES.filter((f) => a[f])
    .map((f) => `${f}-${a[f]}`)
    .join('.');

/* ---------- Zeitachse ---------- */
export const EARTH = 4.5e9;
export const EVENTS = ['strom', 'o2', 'mehr', 'tier', 'mensch'] as const;
export type EventId = (typeof EVENTS)[number];
/** Alter in Jahren (Lehrbuchwerte) */
export const AGE: Record<EventId, number> = { strom: 3.5e9, o2: 2.4e9, mehr: 1.63e9, tier: 540e6, mensch: 300e3 };

/** Anteil der Erdgeschichte (0 = Entstehung der Erde, 1 = heute) */
export const position = (age: number): number => 1 - age / EARTH;
/** Uhrzeit in Sekunden seit Mitternacht, wenn 24 h der Erdgeschichte entsprechen */
export const daySeconds = (age: number): number => position(age) * 86400;
export const beforeMidnight = (age: number): number => (age / EARTH) * 86400;
/** Stelle auf dem Meterstab in Zentimetern */
export const stickCm = (age: number): number => position(age) * 100;

/** „05:20“ (auf Minuten gerundet, höchstens 24:00) */
export function clockText(seconds: number): string {
  const min = Math.max(0, Math.min(1440, Math.round(seconds / 60)));
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

/** Geschätzte Stellen aus dem Link („0-220.1-470“: Ereignis, Promille) */
export function parseGuesses(s: string): Partial<Record<EventId, number>> {
  const out: Partial<Record<EventId, number>> = {};
  for (const part of s.split('.')) {
    const m = /^([0-4])-(\d{1,4})$/.exec(part);
    if (m) out[EVENTS[Number(m[1])]!] = Math.min(1000, Number(m[2])) / 1000;
  }
  return out;
}
export const writeGuesses = (a: Partial<Record<EventId, number>>): string =>
  EVENTS.flatMap((e, i) => (a[e] === undefined ? [] : [`${i}-${Math.round(Math.max(0, Math.min(1, a[e]!)) * 1000)}`])).join('.');
