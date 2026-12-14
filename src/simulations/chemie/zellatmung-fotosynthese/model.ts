/**
 * Rechenlogik „Zellatmung und Fotosynthese“ (ohne Zeichnen): Gleichungen und
 * Teilchenzahlen, Gasaustausch, Bläschenmodell der Wasserpflanze, Energie des
 * Traubenzuckers, Trübung von Kalkwasser. Werte mit Quelle im Kommentar;
 * Richtwerte sind als solche benannt.
 */
import { checkBalance, molarMass, parseEquation, parseFormula, reactionEnergetics } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/** Einfacher reproduzierbarer Zufall (für Aufgaben) */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761 + 12345) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* ------------------------------------------------------------------ */
/* Stoffe und Gleichungen                                              */
/* ------------------------------------------------------------------ */

export type SubstanceId = 'co2' | 'h2o' | 'glc' | 'o2';

export interface Substance {
  /** Formel für den Parser (ASCII) */
  formula: string;
  name: Localized;
}

export const SUBSTANCE: Record<SubstanceId, Substance> = {
  co2: { formula: 'CO2', name: L('Kohlenstoffdioxid', 'carbon dioxide') },
  h2o: { formula: 'H2O', name: L('Wasser', 'water') },
  glc: { formula: 'C6H12O6', name: L('Traubenzucker', 'glucose') },
  o2: { formula: 'O2', name: L('Sauerstoff', 'oxygen') },
};

export type ReactionId = 'foto' | 'atmung';
export type Element = 'C' | 'H' | 'O';
export const ELEMENTS_SHOWN: readonly Element[] = ['C', 'H', 'O'];

export interface Reaction {
  id: ReactionId;
  name: Localized;
  /** Gleichung für den Parser */
  equation: string;
  left: { s: SubstanceId; n: number }[];
  right: { s: SubstanceId; n: number }[];
}

export const REACTION: Record<ReactionId, Reaction> = {
  foto: {
    id: 'foto',
    name: L('Fotosynthese', 'Photosynthesis'),
    equation: '6 CO2 + 6 H2O -> C6H12O6 + 6 O2',
    left: [
      { s: 'co2', n: 6 },
      { s: 'h2o', n: 6 },
    ],
    right: [
      { s: 'glc', n: 1 },
      { s: 'o2', n: 6 },
    ],
  },
  atmung: {
    id: 'atmung',
    name: L('Zellatmung', 'Cellular respiration'),
    equation: 'C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O',
    left: [
      { s: 'glc', n: 1 },
      { s: 'o2', n: 6 },
    ],
    right: [
      { s: 'co2', n: 6 },
      { s: 'h2o', n: 6 },
    ],
  },
};

/** Anzahl der Atome eines Elements in allen Teilchen einer Seite */
export function atomCount(side: { s: SubstanceId; n: number }[], el: Element): number {
  let sum = 0;
  for (const t of side) sum += t.n * (parseFormula(SUBSTANCE[t.s].formula).atoms[el] ?? 0);
  return sum;
}

/** Anzahl der Teilchen (Moleküle) einer Seite */
export function particleCount(side: { s: SubstanceId; n: number }[]): number {
  return side.reduce((a, t) => a + t.n, 0);
}

/** Beide Gleichungen müssen ausgeglichen sein (Test und Anzeige). */
export function balanced(id: ReactionId): boolean {
  return checkBalance(parseEquation(REACTION[id].equation)).balanced;
}

/* ------------------------------------------------------------------ */
/* Gasaustausch                                                        */
/* ------------------------------------------------------------------ */

export type FlowDir = 'in' | 'out';

export interface Exchange {
  /** Richtung aus Sicht des Lebewesens: „in“ = nimmt auf, „out“ = gibt ab */
  o2: FlowDir;
  co2: FlowDir;
}

/**
 * Pflanze: bei Licht überwiegt die Fotosynthese (gibt O₂ ab, nimmt CO₂ auf),
 * im Dunkeln läuft nur die Zellatmung (nimmt O₂ auf, gibt CO₂ ab).
 * Tier: immer Zellatmung.
 */
export function plantExchange(light: boolean): Exchange {
  return light ? { o2: 'out', co2: 'in' } : { o2: 'in', co2: 'out' };
}

export const ANIMAL_EXCHANGE: Exchange = { o2: 'in', co2: 'out' };

/* ------------------------------------------------------------------ */
/* Wasserpflanze: Bläschen                                             */
/* ------------------------------------------------------------------ */

/** Höchstzahl Bläschen je Minute (Richtwert für eine kräftige Sprossspitze) */
export const RATE_MAX = 60;
/** relative Lichtstärke, bei der die halbe Höchstrate erreicht ist */
export const RATE_HALF = 0.5;
/** Abstand, bei dem die Lampe mit 100 % die relative Lichtstärke 1 gibt (cm) */
export const REF_DISTANCE = 20;
/** Gas je Bläschen (mL, Richtwert: Bläschen von etwa 2 mm) */
export const GAS_PER_BUBBLE = 0.005;
/** Fassungsvermögen des Reagenzglases zum Auffangen (mL) */
export const TUBE_ML = 5;
/** Mindestmenge Gas, damit die Glimmspanprobe sicher aufflammt (mL, Richtwert) */
export const SPLINT_MIN_ML = 0.3;
/** Zeitraffer im Bild: eine Minute dauert so viele Sekunden weniger */
export const TIME_LAPSE = 6;

/** Relative Lichtstärke am Blatt: Lampenleistung mal 1/Abstand² (Abstandsgesetz) */
export function relativeLight(power: number, distance: number): number {
  return (Math.max(0, power) / 100) * (REF_DISTANCE / Math.max(1, distance)) ** 2;
}

/** Bläschen pro Minute (Sättigungsmodell R = R_max · I / (I + I½)), 0 ohne Pflanze */
export function bubbleRate(power: number, distance: number, control = false): number {
  if (control) return 0;
  const i = relativeLight(power, distance);
  return (RATE_MAX * i) / (i + RATE_HALF);
}

/** Gas im Reagenzglas nach `minutes` Minuten (mL), höchstens die Füllung des Glases */
export function gasVolume(rate: number, minutes: number): number {
  return Math.min(TUBE_ML, rate * Math.max(0, minutes) * GAS_PER_BUBBLE);
}

export type SplintResult = 'flare' | 'nothing' | 'none';

/** Ergebnis der Glimmspanprobe am gesammelten Gas */
export function splintResult(volume: number): SplintResult {
  if (volume <= 1e-9) return 'none';
  return volume >= SPLINT_MIN_ML ? 'flare' : 'nothing';
}

/** Wie viele Bläschen sind in der laufenden Minute schon aufgestiegen (Zählfenster)? */
export function bubblesInWindow(rate: number, secondsInWindow: number): number {
  return Math.floor((rate * Math.max(0, Math.min(60, secondsInWindow))) / 60 + 1e-9);
}

/* ------------------------------------------------------------------ */
/* Energie                                                             */
/* ------------------------------------------------------------------ */

/**
 * Verbrennungsenthalpie von Traubenzucker in kJ/mol aus den
 * Bildungsenthalpien der Kern-Tabelle (CRC/CODATA): −2802,5; Atkins nennt
 * −2803 kJ/mol.
 */
export const GLUCOSE_DH = reactionEnergetics(parseEquation('C6H12O6(s) + 6 O2(g) -> 6 CO2(g) + 6 H2O(l)')).dH;
export const GLUCOSE_MOLAR_MASS = molarMass('C6H12O6');
/** Energie je Gramm Traubenzucker (kJ/g), etwa 15,6 */
export const KJ_PER_GRAM = -GLUCOSE_DH / GLUCOSE_MOLAR_MASS;
/** Anteil der Lichtenergie, den ein Blatt als chemische Energie speichert (Richtwert, Nutzpflanzen 1–2 %) */
export const LIGHT_USE = 0.02;
/** Höchster Anteil Bewegung bei der Zellatmung im Muskel (Richtwert, Wirkungsgrad etwa 20–25 %) */
export const MOVE_MAX = 25;

export interface EnergySplit {
  /** chemische Energie im Traubenzucker (kJ) */
  chem: number;
  /** nötige Lichtenergie auf das Blatt (kJ) */
  light: number;
  /** Anteil Bewegung (kJ) */
  move: number;
  /** Anteil Wärme (kJ) */
  heat: number;
  /** Wärme/ungenutztes Licht beim Blatt (kJ) */
  leafLoss: number;
}

/** Energiebilanz für `grams` Traubenzucker und `movePct` Prozent Bewegung */
export function energySplit(grams: number, movePct: number): EnergySplit {
  const chem = Math.max(0, grams) * KJ_PER_GRAM;
  const move = (chem * Math.max(0, Math.min(MOVE_MAX, movePct))) / 100;
  const light = chem / LIGHT_USE;
  return { chem, light, move, heat: chem - move, leafLoss: light - chem };
}

/* ------------------------------------------------------------------ */
/* Kalkwasser                                                          */
/* ------------------------------------------------------------------ */

/** Kohlenstoffdioxid in Zimmerluft (%, wie in „Luft“) */
export const CO2_ROOM = 0.04;
/** Kohlenstoffdioxid in der Ausatemluft (%, wie in „Luft“) */
export const CO2_EXHALED = 4;
/** Zeitkonstante des Modells: Trübung = 1 − exp(−t · c / LIME_K) (t in s, c in %) */
export const LIME_K = 35;

/** Trübung von Kalkwasser 0…1 nach `t` Sekunden Gaszufuhr (Modell, nur qualitativ) */
export function limeCloud(t: number, co2Percent: number): number {
  return 1 - Math.exp((-Math.max(0, t) * co2Percent) / LIME_K);
}

export type CloudWord = 'klar' | 'leicht' | 'truebe' | 'milchig';

export function cloudWord(c: number): CloudWord {
  return c < 0.05 ? 'klar' : c < 0.3 ? 'leicht' : c < 0.7 ? 'truebe' : 'milchig';
}

export const CLOUD_WORDS: Record<CloudWord, Localized> = {
  klar: L('klar', 'clear'),
  leicht: L('leicht trüb', 'slightly cloudy'),
  truebe: L('trüb', 'cloudy'),
  milchig: L('milchig', 'milky'),
};
