/**
 * Rechenlogik „Luft und ihre Bestandteile“ (Klasse 5–7, Stufe N).
 *
 * Werte (gerundet, Richtwerte; Quellen im Steckbrief):
 * - trockene Luft (Volumenanteile): Stickstoff 78,08 %, Sauerstoff 20,95 %,
 *   Argon 0,93 %, Kohlenstoffdioxid 0,04 % (rund 420 ppm)
 * - Ausatemluft ohne Wasserdampf: Stickstoff 79 %, Sauerstoff 16 %,
 *   Kohlenstoffdioxid 4 %, Argon 1 %
 * - Dichte von Luft bei 20 °C: rund 1,2 g/L
 *
 * Modellwerte (im Lernmaterial als Modell gekennzeichnet):
 * - Kerze: erlischt bei 16 % Sauerstoff, verbraucht 0,2 L Sauerstoff pro
 *   Minute und bildet je Liter Sauerstoff 0,7 L Kohlenstoffdioxid
 * - Glimmspan: flammt ab 40 % Sauerstoff auf, glimmt ab 18 %, glimmt
 *   schwach und erlischt bald zwischen 15 und 18 %, erlischt unter 15 %
 * - Kalkwasser: Ein Teil des Kohlenstoffdioxids löst sich (Durchperlen 25 %,
 *   Schütteln im Zylinder alles); 50 mL Kohlenstoffdioxid fällen den
 *   gelösten Kalk ganz aus; noch mehr löst die Trübung wieder (nur beim
 *   langen Pusten im Niveau „vertieft“)
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Gase und Zusammensetzung                                             */
/* ------------------------------------------------------------------ */

/** Bestandteile (Volumenanteile in Prozent) */
export interface Mix {
  n2: number;
  o2: number;
  ar: number;
  co2: number;
}

export type Part = keyof Mix;
export const PARTS: readonly Part[] = ['n2', 'o2', 'ar', 'co2'];

export const PART_NAME: Record<Part, Localized> = {
  n2: L('Stickstoff', 'nitrogen'),
  o2: L('Sauerstoff', 'oxygen'),
  ar: L('Argon', 'argon'),
  co2: L('Kohlenstoffdioxid', 'carbon dioxide'),
};

/** kurze Namen für enge Stellen */
export const PART_SHORT: Record<Part, Localized> = {
  n2: L('Stickstoff', 'nitrogen'),
  o2: L('Sauerstoff', 'oxygen'),
  ar: L('Argon', 'argon'),
  co2: L('CO₂', 'CO₂'),
};

/** trockene Luft, genaue Werte */
export const AIR: Readonly<Mix> = { n2: 78.08, o2: 20.95, ar: 0.93, co2: 0.04 };
/** trockene Luft, einfache Werte (Einstieg) */
export const AIR_SIMPLE: Readonly<Mix> = { n2: 78, o2: 21, ar: 1, co2: 0.04 };
/** Ausatemluft ohne Wasserdampf (Richtwerte) */
export const EXHALED: Readonly<Mix> = { n2: 79, o2: 16, ar: 1, co2: 4 };

/** Dichte von Luft bei 20 °C in g/L */
export const AIR_DENSITY = 1.2;

/** Wasserdampf: Zimmerluft und Ausatemluft (Richtwerte in Prozent) */
export const VAPOUR = { room: 1, exhaled: 6 } as const;

/* ------------------------------------------------------------------ */
/* Kerze unter dem Glas                                                  */
/* ------------------------------------------------------------------ */

/** Sauerstoffanteil, bei dem die Kerzenflamme erlischt (Modellwert, %) */
export const CANDLE_LIMIT = 16;
/** Sauerstoffverbrauch der Kerze in Liter pro Minute (Modellwert) */
export const CANDLE_RATE = 0.2;
/** Liter Kohlenstoffdioxid je Liter verbrauchten Sauerstoffs (Paraffin, gerundet) */
export const CANDLE_CO2 = 0.7;

/** Brenndauer unter einem Glas mit V Litern Luft in Sekunden */
export function burnTime(volumeL: number): number {
  const v = Math.max(0, volumeL);
  return (((AIR.o2 - CANDLE_LIMIT) / 100) * v * 60) / CANDLE_RATE;
}

export interface CandleState {
  /** Sauerstoff im Glas in Prozent */
  o2: number;
  /** Kohlenstoffdioxid im Glas in Prozent */
  co2: number;
  /** brennt die Kerze noch? */
  burning: boolean;
  /** verbrauchter Sauerstoff in Liter */
  usedL: number;
  /** Flammengröße 0 … 1 */
  flame: number;
}

/** Zustand im Glas t Sekunden nach dem Überstülpen */
export function candleAt(volumeL: number, t: number): CandleState {
  const v = Math.max(1e-6, volumeL);
  const end = burnTime(v);
  const tt = Math.max(0, Math.min(t, end));
  const usedL = (CANDLE_RATE * tt) / 60;
  const o2 = AIR.o2 - (usedL / v) * 100;
  const co2 = AIR.co2 + (usedL / v) * 100 * CANDLE_CO2;
  const burning = t < end - 1e-9;
  // Flamme wird kurz vor dem Erlöschen kleiner
  const rest = (o2 - CANDLE_LIMIT) / (AIR.o2 - CANDLE_LIMIT);
  const flame = burning ? Math.max(0.25, Math.min(1, Math.sqrt(Math.max(0, rest)) * 1.25)) : 0;
  return { o2, co2, burning, usedL, flame };
}

/** Luft im Glas nach dem Erlöschen der Kerze (Kerzenluft); der Rest bis 100 % ist Wasserdampf */
export function candleAir(): Mix {
  const used = AIR.o2 - CANDLE_LIMIT;
  return { n2: AIR.n2, o2: CANDLE_LIMIT, ar: AIR.ar, co2: AIR.co2 + used * CANDLE_CO2 };
}

/* ------------------------------------------------------------------ */
/* Gase im Standzylinder                                                */
/* ------------------------------------------------------------------ */

export type GasId = 'luft' | 'sauerstoff' | 'stickstoff' | 'co2' | 'ausatem' | 'kerzenluft';
export const GASES: readonly GasId[] = ['luft', 'sauerstoff', 'stickstoff', 'co2', 'ausatem', 'kerzenluft'];

export interface GasInfo {
  name: Localized;
  /** kurzer Name für Kacheln */
  short: Localized;
  mix: Mix;
  /** Herkunft für die Erklärung */
  source: Localized;
}

export const GAS: Record<GasId, GasInfo> = {
  luft: { name: L('Luft', 'air'), short: L('Luft', 'air'), mix: { ...AIR }, source: L('Zimmerluft', 'room air') },
  sauerstoff: { name: L('Sauerstoff', 'oxygen'), short: L('Sauerstoff', 'oxygen'), mix: { n2: 0, o2: 100, ar: 0, co2: 0 }, source: L('aus der Gasflasche', 'from the gas cylinder') },
  stickstoff: { name: L('Stickstoff', 'nitrogen'), short: L('Stickstoff', 'nitrogen'), mix: { n2: 100, o2: 0, ar: 0, co2: 0 }, source: L('aus der Gasflasche', 'from the gas cylinder') },
  co2: { name: L('Kohlenstoffdioxid', 'carbon dioxide'), short: L('Kohlenstoffdioxid', 'carbon dioxide'), mix: { n2: 0, o2: 0, ar: 0, co2: 100 }, source: L('aus der Gasflasche', 'from the gas cylinder') },
  ausatem: { name: L('Ausatemluft', 'exhaled air'), short: L('Ausatemluft', 'exhaled air'), mix: { ...EXHALED }, source: L('in den Zylinder ausgeatmet', 'breathed out into the jar') },
  kerzenluft: { name: L('Luft nach der Kerze', 'air after the candle'), short: L('Kerzenluft', 'candle air'), mix: candleAir(), source: L('aus dem Glas, unter dem die Kerze ausging', 'from the glass in which the candle went out') },
};

export function isGas(s: string): s is GasId {
  return (GASES as readonly string[]).includes(s);
}

/* ------------------------------------------------------------------ */
/* Glimmspanprobe                                                         */
/* ------------------------------------------------------------------ */

export type SplintResult = 'auf' | 'glimmt' | 'schwach' | 'aus';

export const SPLINT_FLARE = 40;
export const SPLINT_GLOW = 18;
export const SPLINT_OUT = 15;

export function splint(o2: number): SplintResult {
  if (o2 >= SPLINT_FLARE) return 'auf';
  if (o2 >= SPLINT_GLOW) return 'glimmt';
  if (o2 >= SPLINT_OUT) return 'schwach';
  return 'aus';
}

/** Helligkeit der Glut bzw. Flamme 0 … 1 (für die Zeichnung) */
export function glow(o2: number): number {
  if (o2 < SPLINT_OUT) return 0;
  return Math.max(0.2, Math.min(1, (o2 - SPLINT_OUT) / (SPLINT_FLARE - SPLINT_OUT)));
}

export const SPLINT_WORDS: Record<SplintResult, Localized> = {
  auf: L('flammt hell auf', 'bursts into flame'),
  glimmt: L('glimmt weiter', 'keeps glowing'),
  schwach: L('glimmt schwächer und erlischt bald', 'glows weaker and soon goes out'),
  aus: L('erlischt', 'goes out'),
};

/** Dauer der Glimmspanprobe in der Anzeige (s) */
export const SPLINT_T = 4;

/* ------------------------------------------------------------------ */
/* Kalkwasser                                                             */
/* ------------------------------------------------------------------ */

/** mL Kohlenstoffdioxid, die den gelösten Kalk ganz ausfällen (Modell) */
export const LIME_CAPACITY = 50;
/** Anteil des Kohlenstoffdioxids, der sich beim Durchperlen löst */
export const BUBBLE_UPTAKE = 0.25;
/** Volumen eines Standzylinders in Liter */
export const JAR_L = 0.25;
/** Durchfluss in L/s: Pusten mit dem Strohhalm, Luftpumpe */
export const FLOW = { atem: 0.25, pumpe: 0.5 } as const;
/** Schütteldauer des Zylinders in s */
export const SHAKE_T = 5;
/** längste Zeit beim Kalkwasser in s */
export const LIME_T = 120;

export type LimeMethod = 'atem' | 'pumpe' | 'zylinder';

/** Wie kommt das Gas ins Kalkwasser? */
export function limeMethod(gas: GasId): LimeMethod {
  return gas === 'ausatem' ? 'atem' : gas === 'luft' ? 'pumpe' : 'zylinder';
}

/** Durchgeleitetes Gas in Liter nach t Sekunden */
export function gasPassed(gas: GasId, t: number): number {
  const m = limeMethod(gas);
  const tt = Math.max(0, t);
  if (m === 'zylinder') return JAR_L * Math.min(1, tt / SHAKE_T);
  return FLOW[m] * tt;
}

/** Gelöstes Kohlenstoffdioxid in mL nach t Sekunden */
export function co2Absorbed(gas: GasId, t: number): number {
  const m = limeMethod(gas);
  const uptake = m === 'zylinder' ? 1 : BUBBLE_UPTAKE;
  return gasPassed(gas, t) * 1000 * (GAS[gas].mix.co2 / 100) * uptake;
}

/**
 * Trübung 0 … 1 aus gelöstem Kohlenstoffdioxid (mL). Mit `redissolve` wird
 * die Trübung bei sehr viel Kohlenstoffdioxid wieder klar.
 */
export function milkiness(absorbedML: number, redissolve = false): number {
  const a = Math.max(0, absorbedML);
  const A = LIME_CAPACITY;
  const solid = redissolve && a > A ? Math.max(0, 2 * A - a) : Math.min(a, A);
  return 1 - Math.exp((-3 * solid) / A);
}

/** Trübung beim Gas nach t Sekunden; „vertieft“ zeigt beim Pusten das Klarwerden */
export function limeAt(gas: GasId, t: number, deep = false): number {
  return milkiness(co2Absorbed(gas, t), deep && limeMethod(gas) === 'atem');
}

export type LimeLevel = 0 | 1 | 2 | 3;
export const LIME_VISIBLE = 0.15;

export function limeLevel(m: number): LimeLevel {
  if (m < LIME_VISIBLE) return 0;
  if (m < 0.45) return 1;
  if (m < 0.75) return 2;
  return 3;
}

export const LIME_WORDS: Record<LimeLevel, Localized> = {
  0: L('bleibt klar', 'stays clear'),
  1: L('leicht trüb', 'slightly cloudy'),
  2: L('trüb', 'cloudy'),
  3: L('milchig', 'milky'),
};

/** Zeit bis zur ersten sichtbaren Trübung (s) oder null */
export function timeToCloudy(gas: GasId): number | null {
  for (let t = 0; t <= LIME_T; t += 0.05) if (limeAt(gas, t) >= LIME_VISIBLE) return Math.round(t * 100) / 100;
  return null;
}

/** Zeit, nach der das Ergebnis abgelesen wird (s) */
export const LIME_END: Record<LimeMethod, number> = { atem: 10, pumpe: 60, zylinder: SHAKE_T };

/** Ergebnis der Kalkwasserprobe mit einem ganzen Zylinder (Detektiv) */
export function jarLime(gas: GasId): LimeLevel {
  return limeLevel(milkiness(JAR_L * 1000 * (GAS[gas].mix.co2 / 100)));
}

/* ------------------------------------------------------------------ */
/* Atmen                                                                  */
/* ------------------------------------------------------------------ */

export interface Breath {
  /** Luft pro Minute (L) */
  airPerMin: number;
  /** Sauerstoff, den der Körper pro Atemzug behält (mL) */
  o2PerBreathML: number;
  /** Sauerstoff pro Minute (L) */
  o2PerMin: number;
  /** ausgeatmetes Kohlenstoffdioxid pro Minute (L), ohne die 0,04 % der Einatemluft */
  co2PerMin: number;
}

export function breath(perMin: number, volumeL: number): Breath {
  const air = perMin * volumeL;
  const o2Frac = (AIR_SIMPLE.o2 - EXHALED.o2) / 100;
  return {
    airPerMin: air,
    o2PerBreathML: volumeL * o2Frac * 1000,
    o2PerMin: air * o2Frac,
    co2PerMin: air * (EXHALED.co2 / 100),
  };
}

/* ------------------------------------------------------------------ */
/* Zusammensetzung: Räume und Teilchen                                    */
/* ------------------------------------------------------------------ */

export type RoomId = 'glas' | 'eimer' | 'wanne' | 'auto' | 'klasse';
export const ROOMS: readonly RoomId[] = ['glas', 'eimer', 'wanne', 'auto', 'klasse'];

export const ROOM: Record<RoomId, { name: Localized; litres: number; note: Localized; full: Localized }> = {
  glas: { name: L('Glas', 'glass'), litres: 1, note: L('1 Liter', '1 litre'), full: L('Ein Glas voll Luft', 'A glass full of air') },
  eimer: { name: L('Eimer', 'bucket'), litres: 10, note: L('10 Liter', '10 litres'), full: L('Ein Eimer voll Luft', 'A bucket full of air') },
  wanne: { name: L('Badewanne', 'bathtub'), litres: 150, note: L('150 Liter', '150 litres'), full: L('Eine Badewanne voll Luft', 'A bathtub full of air') },
  auto: { name: L('Auto (innen)', 'car (inside)'), litres: 3000, note: L('3 m³ = 3000 Liter', '3 m³ = 3000 litres'), full: L('Die Luft in einem Auto', 'The air in a car') },
  klasse: { name: L('Klassenzimmer', 'classroom'), litres: 144000, note: L('8 m · 6 m · 3 m = 144 m³', '8 m · 6 m · 3 m = 144 m³'), full: L('Die Luft in einem Klassenzimmer', 'The air in a classroom') },
};

export function isRoom(s: string): s is RoomId {
  return (ROOMS as readonly string[]).includes(s);
}

/** Liter eines Bestandteils in V Litern trockener Luft */
export function partVolume(part: Part, litres: number, simple = false): number {
  return (litres * (simple ? AIR_SIMPLE : AIR)[part]) / 100;
}

/** Masse von V Litern Luft in Gramm */
export function airMass(litres: number): number {
  return litres * AIR_DENSITY;
}

/**
 * Zusammensetzung als ganze Teilchenzahlen (größte Reste zuerst); bei
 * 100 Teilchen: 78 / 21 / 1 / 0.
 */
export function particleCounts(n: number, mix: Mix = AIR): Record<Part, number> {
  const total = PARTS.reduce((s, p) => s + mix[p], 0) || 1;
  const raw = PARTS.map((p) => ({ p, x: (mix[p] / total) * n }));
  const out = { n2: 0, o2: 0, ar: 0, co2: 0 } as Record<Part, number>;
  let used = 0;
  for (const r of raw) {
    out[r.p] = Math.floor(r.x);
    used += out[r.p];
  }
  const rest = raw.map((r) => ({ p: r.p, f: r.x - Math.floor(r.x) })).sort((a, b) => b.f - a.f);
  for (let i = 0; used < n && i < rest.length; i++, used++) out[rest[i]!.p]++;
  return out;
}

/** Wie viele Teilchen Luft kommen auf ein Kohlenstoffdioxid-Teilchen? */
export function particlesPerCo2(mix: Mix = AIR): number {
  return Math.round(100 / mix.co2);
}

/* ------------------------------------------------------------------ */
/* Gas-Detektiv                                                          */
/* ------------------------------------------------------------------ */

export const MYSTERY: readonly GasId[] = ['luft', 'sauerstoff', 'stickstoff', 'co2', 'ausatem'];

/** unbekanntes Gas Nummer n (reproduzierbar, Nachbarn verschieden) */
export function mysteryGas(n: number): GasId {
  const k = Math.max(1, Math.round(n));
  const order = [3, 1, 4, 0, 2, 1, 3, 4, 0, 2];
  const base = order[(k - 1) % order.length]!;
  return MYSTERY[(base + Math.floor((k - 1) / order.length)) % MYSTERY.length]!;
}

/** Ergebnis beider Proben als kurzer Schlüssel */
export function signature(gas: GasId): string {
  const s = splint(GAS[gas].mix.o2);
  return `${s === 'schwach' ? 'glimmt' : s}|${jarLime(gas) > 0 ? 'trueb' : 'klar'}`;
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                                 */
/* ------------------------------------------------------------------ */

/** einfacher, reproduzierbarer Zufall */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Pseudozufall 0 … 1 aus einer Zahl */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function ease(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}
