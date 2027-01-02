/**
 * Fotosynthese eines Blatts in Abhängigkeit von Licht, CO₂ und Temperatur
 * (Modell für ein einzelnes C3-Blatt, Richtwerte). Licht in µmol Photonen/(m²·s),
 * CO₂ in ppm, Stoffwechsel als CO₂-Aufnahme in µmol/(m²·s).
 */
export type LeafId = 'sonne' | 'schatten';

export interface LeafData {
  /** Höchstwert der Bruttofotosynthese bei 25 °C und 420 ppm */
  pMax: number;
  /** Zellatmung bei 25 °C */
  resp: number;
}

export const LEAVES: Record<LeafId, LeafData> = {
  sonne: { pMax: 25, resp: 1.5 },
  schatten: { pMax: 8, resp: 0.3 },
};

/** Aufgenommenes CO₂ je Photon bei schwachem Licht */
export const YIELD = 0.05;
/** CO₂-Gehalt der Luft */
export const C_AIR = 420;
export const C_COMP = 50;
export const T_REF = 25;
export const T_LIMIT = 42;

/** Einfluss des CO₂-Gehalts, 1 bei 420 ppm */
export function co2Factor(C: number): number {
  const f = (c: number) => (c - C_COMP) / (c + 300);
  return Math.max(0, f(C) / f(C_AIR));
}

/** Einfluss der Temperatur auf den Höchstwert, 1 bei 25 °C, null bei 0 °C und 42 °C */
export function tempFactor(T: number): number {
  if (T <= 0 || T >= T_LIMIT) return 0;
  return Math.pow(T / T_REF, T_REF / (T_LIMIT - T_REF)) * ((T_LIMIT - T) / (T_LIMIT - T_REF));
}

export interface Conditions {
  I: number;
  C: number;
  T: number;
}

/** Bruttofotosynthese */
export function gross(c: Conditions, leaf: LeafId = 'sonne'): number {
  const p = LEAVES[leaf].pMax * co2Factor(c.C) * tempFactor(c.T);
  return p > 0 ? p * (1 - Math.exp((-YIELD * c.I) / p)) : 0;
}

/** Zellatmung: läuft immer, verdoppelt sich je 10 °C */
export const respiration = (T: number, leaf: LeafId = 'sonne'): number => LEAVES[leaf].resp * Math.pow(2, (T - T_REF) / 10);

/** Nettofotosynthese = Brutto − Zellatmung */
export const net = (c: Conditions, leaf: LeafId = 'sonne'): number => gross(c, leaf) - respiration(c.T, leaf);

/** Licht, bei dem Aufnahme und Abgabe gleich groß sind; null = wird nie erreicht */
export function lightCompensation(C = C_AIR, T = T_REF, leaf: LeafId = 'sonne'): number | null {
  const p = LEAVES[leaf].pMax * co2Factor(C) * tempFactor(T);
  const r = respiration(T, leaf);
  return p > r ? (-p / YIELD) * Math.log(1 - r / p) : null;
}

/* ---------- Welcher Faktor begrenzt? ---------- */

export type Factor = 'I' | 'C' | 'T';
export const FACTORS: readonly Factor[] = ['I', 'C', 'T'];
/** Um so viel wird jeder Faktor probeweise verbessert */
export const TRY = { I: 200, C: 100, T: 4 } as const;

export interface Gain {
  factor: Factor;
  /** Zuwachs der Nettofotosynthese */
  gain: number;
  /** probierter Wert */
  value: number;
}

/** Zuwachs, wenn nur ein Faktor verbessert wird; Temperatur auch nach unten, wenn das besser ist */
export function gains(c: Conditions): Gain[] {
  const base = net(c);
  const at = (d: Partial<Conditions>) => net({ ...c, ...d }) - base;
  const up = at({ T: c.T + TRY.T });
  const down = at({ T: Math.max(0, c.T - TRY.T) });
  return [
    { factor: 'I', gain: at({ I: c.I + TRY.I }), value: c.I + TRY.I },
    { factor: 'C', gain: at({ C: c.C + TRY.C }), value: c.C + TRY.C },
    { factor: 'T', gain: Math.max(0, up, down), value: up >= down ? c.T + TRY.T : Math.max(0, c.T - TRY.T) },
  ];
}

/** Mehrere Faktoren fehlen zugleich: Einer allein bringt die Fotosynthese nicht in Gang */
export const blocked = (c: Conditions): boolean => gross(c) === 0 && gains(c).every((q) => gross({ ...c, [q.factor]: q.value }) === 0);

/** begrenzender Faktor oder null, wenn keiner (allein) nennenswert hilft */
export function limiting(c: Conditions): Factor | null {
  if (blocked(c)) return null;
  const best = gains(c).reduce((a, b) => (b.gain > a.gain ? b : a));
  return best.gain < 0.05 ? null : best.factor;
}

/* ---------- Versuch mit der Wasserpest ---------- */

export type LightColor = 'weiss' | 'rot' | 'gruen' | 'blau';
/** Wirksamkeit bei gleicher Lichtmenge (Richtwerte: Rot und Blau stark, Grün schwach) */
export const COLOR_EFFECT: Record<LightColor, number> = { weiss: 1, rot: 0.95, gruen: 0.35, blau: 0.75 };

/** Licht der Lampe im Abstand d (cm): umgekehrt proportional zum Quadrat, 400 bei 20 cm */
export const lampLight = (d: number): number => 400 * Math.pow(20 / d, 2);

/** Gasbläschen pro Minute (Modell), ganze Zahl */
export function bubbles(d: number, color: LightColor = 'weiss'): number {
  const x = lampLight(d) * COLOR_EFFECT[color];
  return Math.max(0, Math.round(52 * (1 - Math.exp(-x / 200)) - 2));
}

/* ---------- Gewächshaus ---------- */

/** trüber Wintertag: Licht und Temperatur ohne Zutun */
export const WINTER = { I: 150, T: 5 } as const;
/** Aufwand in Modellpunkten je Einheit */
export const COST = { I: 0.02, C: 0.004, T: 0.1 } as const;

export function effort(c: Conditions): { I: number; C: number; T: number; sum: number } {
  const I = Math.max(0, c.I - WINTER.I) * COST.I;
  const C = Math.max(0, c.C - C_AIR) * COST.C;
  const T = Math.max(0, c.T - WINTER.T) * COST.T;
  return { I, C, T, sum: I + C + T };
}

/** Ertrag (Nettofotosynthese) minus Aufwand */
export const surplus = (c: Conditions): number => net(c) - effort(c).sum;
