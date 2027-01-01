/**
 * Zellatmung und Gärung: Bilanz je Molekül Glucose, Atmungskette, Hefeversuch und
 * Anteile der Energiebereitstellung im Muskel.
 */

export type Stage = 0 | 1 | 2 | 3 | 4;

export interface Yield {
  atp: number;
  nadh: number;
  fadh2: number;
  co2: number;
}

/** Ausbeute je Glucose für Glykolyse, oxidative Decarboxylierung und Citratzyklus (ATP netto, GTP als ATP gezählt) */
export const STAGE_YIELD: Readonly<Record<1 | 2 | 3, Yield>> = {
  1: { atp: 2, nadh: 2, fadh2: 0, co2: 0 },
  2: { atp: 0, nadh: 2, fadh2: 0, co2: 2 },
  3: { atp: 2, nadh: 6, fadh2: 2, co2: 4 },
};

/** ATP je NADH und FADH₂: neuere Messwerte oder die runden Werte älterer Bücher */
export type Count = 'neu' | 'alt';
export const PER_CARRIER: Readonly<Record<Count, { nadh: number; fadh2: number }>> = {
  neu: { nadh: 2.5, fadh2: 1.5 },
  alt: { nadh: 3, fadh2: 2 },
};

/** Protonen, die je Überträger durch die innere Membran gepumpt werden, und Protonen je fertigem ATP (mit Transport) */
export const PROTONS = { nadh: 10, fadh2: 6, perAtp: 4 } as const;

export const carriers = (): Yield =>
  ([1, 2, 3] as const).reduce<Yield>((s, k) => {
    const y = STAGE_YIELD[k];
    return { atp: s.atp + y.atp, nadh: s.nadh + y.nadh, fadh2: s.fadh2 + y.fadh2, co2: s.co2 + y.co2 };
  }, { atp: 0, nadh: 0, fadh2: 0, co2: 0 });

/** ATP aus der Atmungskette für eine Menge an Überträgern */
export const chainAtp = (nadh: number, fadh2: number, c: Count): number => nadh * PER_CARRIER[c].nadh + fadh2 * PER_CARRIER[c].fadh2;

export const totalAtp = (c: Count): number => {
  const s = carriers();
  return s.atp + chainAtp(s.nadh, s.fadh2, c);
};

/** Stand nach Schritt `st` (0: noch nichts) */
export function after(st: Stage, c: Count): Yield {
  const out: Yield = { atp: 0, nadh: 0, fadh2: 0, co2: 0 };
  for (let k = 1; k <= Math.min(3, st); k++) {
    const y = STAGE_YIELD[k as 1 | 2 | 3];
    out.atp += y.atp;
    out.nadh += y.nadh;
    out.fadh2 += y.fadh2;
    out.co2 += y.co2;
  }
  if (st === 4) {
    out.atp += chainAtp(out.nadh, out.fadh2, c);
    out.nadh = 0;
    out.fadh2 = 0;
  }
  return out;
}

/* ---------- Energie ---------- */

/** Energie aus der vollständigen Oxidation von 1 mol Glucose in kJ (Betrag von ΔG°′) */
export const GLUCOSE_KJ = 2870;
/** Energie je mol ATP → ADP + P in kJ (Standardbedingungen) */
export const ATP_KJ = 30.5;
export const efficiency = (atp: number): number => (atp * ATP_KJ) / GLUCOSE_KJ;

export type Path = 'atmung' | 'milch' | 'alkohol';
export const PATHS: readonly Path[] = ['atmung', 'milch', 'alkohol'];
export const pathAtp = (w: Path, c: Count): number => (w === 'atmung' ? totalAtp(c) : 2);

/* ---------- Atmungskette ---------- */

export interface Chain {
  /** Elektronenfluss, Protonengefälle, ATP-Bildung und Wärme, jeweils in Prozent des Normalzustands (Modellwerte) */
  flow: number;
  gradient: number;
  atp: number;
  heat: number;
}

/** Modellwerte: ohne Sauerstoff steht alles; ein Entkoppler lässt Protonen zurück, ohne dass ATP entsteht */
export function chainState(oxygen: boolean, uncoupler: boolean): Chain {
  if (!oxygen) return { flow: 0, gradient: uncoupler ? 0 : 5, atp: 0, heat: 0 };
  return uncoupler ? { flow: 150, gradient: 10, atp: 0, heat: 250 } : { flow: 100, gradient: 100, atp: 100, heat: 100 };
}

/* ---------- Hefeversuch ---------- */

/** CO₂ aus 1 g Glucose bei alkoholischer Gärung in mL: 2 mol CO₂ je 180 g, 24 L/mol */
export const CO2_PER_GRAM = (2 * 24000) / 180;
/** Dauer eines Versuchs in Minuten */
export const YEAST_MINUTES = 60;

const activity = (t: number): number => 2 ** ((t - 35) / 10) / (1 + Math.exp((t - 44) / 2));
/** Tempo der Hefe (0 … 1), am größten bei etwa 40 °C */
const ACT_MAX = Math.max(...Array.from({ length: 601 }, (_, i) => activity(i / 10)));
export const yeastRate = (t: number): number => activity(t) / ACT_MAX;

/** CO₂ in mL nach `min` Minuten bei Temperatur `t` und `sugar` Gramm Traubenzucker; Modell mit höchstens 9 mL je Minute */
export function yeastGas(min: number, t: number, sugar: number): number {
  const max = sugar * CO2_PER_GRAM;
  if (max <= 0 || min <= 0) return 0;
  return max * (1 - Math.exp((-9 * yeastRate(t) * min) / max));
}

/* ---------- Muskel ---------- */

/**
 * Anteil der Zellatmung an der Energie bei größtmöglicher Anstrengung über eine feste
 * Dauer (Sekunden, Prozent); gerundete Mittelwerte nach Gastin, Sports Medicine 2001.
 */
export const AEROBIC: readonly (readonly [number, number])[] = [
  [10, 6], [15, 12], [20, 18], [30, 27], [45, 37], [60, 45], [75, 51], [90, 56], [120, 63], [180, 73], [240, 79],
];

export function aerobicShare(sec: number): number {
  const a = AEROBIC;
  if (sec <= a[0]![0]) return a[0]![1];
  for (let i = 1; i < a.length; i++) {
    const [x1, y1] = a[i]!;
    const [x0, y0] = a[i - 1]!;
    if (sec <= x1) return y0 + ((sec - x0) / (x1 - x0)) * (y1 - y0);
  }
  return a[a.length - 1]![1];
}
