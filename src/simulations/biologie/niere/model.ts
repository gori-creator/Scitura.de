/** Rechenlogik „Niere und Haut“: Filterwand, Nierenkanälchen, Wasserbilanz, Dialyse, Kühlung durch Schweiß. */
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/* ---------- Filterwand ---------- */
export type Sub = 'wasser' | 'salz' | 'zucker' | 'harnstoff' | 'eiweiss' | 'zelle';
export const SUBS: readonly Sub[] = ['wasser', 'salz', 'zucker', 'harnstoff', 'eiweiss', 'zelle'];
/** passt durch die Filterwand? Nur große Teilchen bleiben im Blut */
export const passes = (s: Sub): boolean => s !== 'eiweiss' && s !== 'zelle';
/** Tipp eintragen: 'j' passt durch, 'n' bleibt im Blut, '-' offen */
export const withTip = (state: string, i: number, x: 'j' | 'n'): string => SUBS.map((_, k) => (k === i ? x : (state[k] ?? '-'))).join('');
export const tipOk = (state: string, i: number): boolean | null => (state[i] === 'j' || state[i] === 'n' ? (state[i] === 'j') === passes(SUBS[i]!) : null);

/* ---------- Nierenkanälchen ---------- */
/** Primärharn und Harn am Tag in Litern */
export const PRIMARY = 180;
export const URINE = 1.5;
/** Abschnitte mit ihrem Ende auf dem Weg (0–100 %) */
export const PARTS = ['gewunden', 'ab', 'auf', 'ende', 'sammel'] as const;
export const ENDS: readonly number[] = [35, 52, 72, 86, 100];
export const partOf = (at: number): number => ENDS.findIndex((e) => at <= e);
export type Solute = 'wasser' | 'zucker' | 'salz' | 'harnstoff';
/** Anteil, der am Ende jedes Abschnitts noch im Kanälchen ist (Modell, gerundete Lehrbuchwerte) */
const LEFT: Record<Exclude<Solute, 'zucker'>, readonly number[]> = {
  wasser: [0.35, 0.2, 0.2, 0.1, URINE / PRIMARY],
  salz: [0.35, 0.35, 0.1, 0.05, 0.01],
  harnstoff: [0.5, 0.5, 0.5, 0.5, 0.5],
};
/** Nierenschwelle für Zucker in mg/dL */
export const THRESHOLD = 180;
/** Anteil des gefilterten Zuckers, der nicht zurückgeholt wird */
export const sugarLeft = (g: number): number => Math.max(0, g - THRESHOLD) / g;
export function left(s: Solute, at: number, g = 100): number {
  const ends = s === 'zucker' ? [0, 1, 2, 3, 4].map(() => sugarLeft(g)) : LEFT[s];
  let [x0, y0] = [0, 1];
  for (let i = 0; i < ENDS.length; i++) {
    const [x1, y1] = [ENDS[i]!, ends[i]!];
    if (at <= x1) return y0 + ((y1 - y0) * (at - x0)) / (x1 - x0);
    [x0, y0] = [x1, y1];
  }
  return y0;
}
/** wird der Stoff an dieser Stelle gerade zurückgeholt? */
export const returns = (s: Solute, at: number, g = 100): boolean => left(s, Math.max(0, at - 1), g) - left(s, Math.min(100, at + 1), g) > 1e-4;
/** Zucker im Harn in mg/min: 1,25 dL Primärharn je Minute */
export const sugarLoss = (g: number): number => 1.25 * Math.max(0, g - THRESHOLD);
/** gefilterter Zucker am Tag in Gramm */
export const sugarDay = (g: number): number => (PRIMARY * g) / 100;

/* ---------- Wasserbilanz ---------- */
export const FOOD = 0.875;
export const MADE = 0.335;
/** Haut ohne Schwitzen, Lunge und Stuhl */
export const OTHER = 0.55 + 0.5 + 0.16;
export const LEAST = 0.7;
export const urine = (drink: number, sweat: number): number => Math.max(LEAST, drink - sweat);
export const lack = (drink: number, sweat: number): number => Math.max(0, LEAST - (drink - sweat));
/** Farbtiefe des Harns 0–1: gleich viele gelöste Stoffe in mehr Wasser */
export const tint = (u: number): number => clamp(LEAST / u, 0, 1);

/* ---------- Dialyse ---------- */
export const HOURS = 5;
/** Harnstoff im Blut als Anteil des Anfangs; 40 L im Körper, 10 L Spülflüssigkeit ohne Wechsel */
export const urea = (t: number, fresh: boolean): number => (fresh ? Math.exp(-0.25 * t) : 0.8 + 0.2 * Math.exp(-1.25 * t));
/** Konzentration in der Spülflüssigkeit im Vergleich zum Blut am Anfang */
export const bath = (t: number, fresh: boolean): number => (fresh ? 0.08 * urea(t, true) : (1 - urea(t, false)) * 4);

/* ---------- Haut ---------- */
/** Anteil der größten Hautdurchblutung bei Lufttemperatur `c` (Modell) */
export const flowOf = (c: number): number => clamp(0.08 + (0.92 * (c - 12)) / 26, 0.08, 1);
/** Schweiß in Litern je Stunde (Modell) */
export const sweatOf = (c: number): number => clamp((c - 26) / 14, 0, 1);
/** verdunsteter Anteil bei relativer Luftfeuchte `h` in Prozent (Modell) */
export const evaporated = (h: number): number => clamp(1.1 - h / 100, 0, 0.9);
/** Verdunstungswärme von Wasser auf der Haut in kJ je kg */
export const HEAT = 2430;
export const heatOf = (litres: number): number => litres * HEAT;
/** Kühlleistung in Watt */
export const cooling = (c: number, h: number): number => (heatOf(sweatOf(c) * evaporated(h)) * 1000) / 3600;
