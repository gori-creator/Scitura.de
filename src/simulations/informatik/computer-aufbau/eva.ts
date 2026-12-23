/** Fünf Alltagsgeräte: der Weg der Daten von der Eingabe zur Ausgabe, mit berechneten Werten. */
export const GADGETS = ['rechner', 'wasch', 'kasse', 'foto', 'spiel'] as const;
export type Gadget = (typeof GADGETS)[number];
/** Stationen: Eingabe, Verarbeitung, Speicher, Ausgabe. */
export type Station = 'E' | 'V' | 'S' | 'A';
export const INPUT_MIN = 1;
export const INPUT_MAX = 60;

/** Fester zweiter Wert je Gerät. */
export const FIRST = 7;
export const TARGET = 40;
/** Preis in Cent, damit genau gerechnet wird. */
export const PRICE = 120;
export const DARK = 20;
export const STEP = 5;
export const EDGE = 60;

/** Reihenfolge der Stationen; jedes Gerät hat vier Schritte. */
export const STEPS: Record<Gadget, readonly Station[]> = {
  rechner: ['E', 'S', 'V', 'A'],
  wasch: ['E', 'S', 'V', 'A'],
  kasse: ['E', 'S', 'V', 'A'],
  foto: ['E', 'V', 'S', 'A'],
  spiel: ['E', 'S', 'V', 'A'],
};
/** Voreingestellter Eingabewert. */
export const START: Record<Gadget, number> = { rechner: 5, wasch: 18, kasse: 3, foto: 12, spiel: 20 };

export const gadgetOf = (id: string): Gadget => GADGETS.find((g) => g === id) ?? 'rechner';
export interface Outcome {
  /** Ergebnis der Verarbeitung: eine Zahl, bei Waschmaschine und Handy die Entscheidung (1 = an). */
  value: number;
  /** Fall für die Texte. */
  yes: boolean;
}
/** Verarbeitung: Aus dem Eingabewert wird das Ergebnis. */
export function process(g: Gadget, x: number): Outcome {
  switch (g) {
    case 'rechner':
      return { value: FIRST + x, yes: true };
    case 'wasch':
      return { value: x < TARGET ? 1 : 0, yes: x < TARGET };
    case 'kasse':
      return { value: x * PRICE, yes: true };
    case 'foto':
      return { value: x < DARK ? 1 : 0, yes: x < DARK };
    case 'spiel':
      return { value: Math.min(EDGE, x + STEP), yes: x + STEP <= EDGE };
  }
}
/** Schritt (1 bis 4), in dem eine Station an der Reihe ist. */
export const stepOf = (g: Gadget, s: Station): number => STEPS[g].indexOf(s) + 1;
