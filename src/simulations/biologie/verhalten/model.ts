/**
 * Verhalten bei Tieren: Rechenmodelle. Alle Zahlen sind Modellwerte, die den Verlauf
 * bekannter Versuche nachbilden (Quellen im Steckbrief `verhalten.md`).
 */

/* ---------- Attrappen: Möwenküken picken nach dem Schnabel ---------- */
export const SPOTS = ['ohne', 'gelb', 'weiss', 'blau', 'rot', 'schwarz'] as const;
export type Spot = (typeof SPOTS)[number];
/** Kürzel im Parameter `probe` */
export const SPOT_KEY: Record<Spot, string> = { ohne: 'o', gelb: 'g', weiss: 'w', blau: 'b', rot: 'r', schwarz: 's' };
/** Schnabelhiebe in 30 Sekunden (Modellwerte): viel bei starkem Kontrast zum gelben Schnabel */
export const PECKS: Record<Spot, number> = { ohne: 5, gelb: 6, weiss: 8, blau: 13, rot: 16, schwarz: 17 };
export const tested = (probe: string): Spot[] => SPOTS.filter((s) => probe.includes(SPOT_KEY[s]));

/* ---------- Prägung ---------- */
/** Anteil der Küken, die später folgen (0 bis 1), nach dem Alter beim ersten Kontakt in Stunden */
export function imprint(age: number): number {
  return Math.exp(-(((age - 14.5) / 5.5) ** 2)) * Math.max(0, Math.min(1, (28 - age) / 4));
}

/* ---------- Klassische Konditionierung ---------- */
/** k = Glocke mit Futter, g = Glocke allein */
export const MAX_TRIALS = 24;
export const LEARN = 0.3;
export const FORGET = 0.2;
export const cleanTrials = (s: string): string => s.replace(/[^kg]/g, '').slice(0, MAX_TRIALS);
/** Stärke der Reaktion auf die Glocke vor dem ersten und nach jedem Durchgang (0 bis 1) */
export function bell(folge: string): number[] {
  const out = [0];
  for (const c of cleanTrials(folge)) {
    const v = out[out.length - 1]!;
    out.push(c === 'k' ? v + LEARN * (1 - v) : v * (1 - FORGET));
  }
  return out;
}

/* ---------- Lernen am Erfolg ---------- */
export const REWARDS = ['immer', 'zweite', 'nie'] as const;
export type Reward = (typeof REWARDS)[number];
export const TRIALS = 20;
/** ab diesem Versuch gibt es beim Schalter „kein Futter mehr“ nichts */
export const STOP = 11;
export const rewarded = (n: number, plan: Reward, stop: boolean): boolean => !(stop && n >= STOP) && (plan === 'immer' || (plan === 'zweite' && n % 2 === 0));
/** Zeit in Sekunden bis zum Öffnen im Versuch 1 … TRIALS */
export function times(plan: Reward, stop: boolean): number[] {
  let s = 0;
  const out: number[] = [];
  for (let n = 1; n <= TRIALS; n++) {
    out.push(4 + 56 * (1 - s));
    s = rewarded(n, plan, stop) ? s + 0.25 * (1 - s) : s * 0.94;
  }
  return out;
}

/* ---------- Kosten und Nutzen: Krähe und Schnecke ---------- */
export const H_MIN = 1.5;
export const H_MAX = 15;
/** mittlere Zahl der Würfe, bis das Gehäuse zerbricht */
export const drops = (h: number): number => 1 + 20.4 / (h - 0.84);
/** insgesamt geflogene Höhe in Metern */
export const climb = (h: number): number => h * drops(h);
/** Höhe mit dem kleinsten Gesamtaufwand (Nullstelle der Ableitung) */
export const BEST_H = 0.84 + Math.sqrt(20.4 * 0.84);

/* ---------- Angeboren oder erlernt? ---------- */
export const CASES = ['spinne', 'hund', 'ente', 'katze', 'blaumeise', 'amsel', 'nuss', 'biene'] as const;
export type Case = (typeof CASES)[number];
export const ORIGINS = ['a', 'e', 'b'] as const;
/** angeboren, erlernt, beides */
export type Origin = (typeof ORIGINS)[number];
export const ORIGIN: Record<Case, Origin> = { spinne: 'a', hund: 'e', ente: 'b', katze: 'a', blaumeise: 'e', amsel: 'b', nuss: 'a', biene: 'e' };
/** Antworten als Text: je Fall ein Zeichen, `-` = offen */
export const answer = (zu: string, i: number): Origin | null => {
  const c = zu[i] as Origin;
  return ORIGINS.includes(c) ? c : null;
};
export const withAnswer = (zu: string, i: number, o: Origin): string => CASES.map((_, j) => (j === i ? o : (answer(zu, j) ?? '-'))).join('');
/** nächster offener Fall nach i, sonst i */
export function nextOpen(zu: string, i: number): number {
  for (let k = 1; k <= CASES.length; k++) {
    const j = (i + k) % CASES.length;
    if (!answer(zu, j)) return j;
  }
  return i;
}
