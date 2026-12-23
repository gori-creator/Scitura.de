/** Heizung im Zimmer: Steuern nach der Uhr oder Regeln nach der Temperatur (einfaches Modell in Minutenschritten). */
export const MINUTES = 180;
/** Erwärmung je Minute bei laufender Heizung (°C). */
export const HEAT = 0.5;
/** Anteil des Temperaturunterschieds, der je Minute verloren geht. */
export const LOSS = 0.02;
export const LOSS_OPEN = 0.05;
/** In dieser Zeit steht das Fenster offen (Minuten). */
export const WINDOW = [90, 110] as const;
/** Länge eines Takts beim Steuern nach der Uhr. */
export const CYCLE = 10;
export type Mode = 'steuern' | 'regeln';
export interface Room {
  mode: Mode;
  target: number;
  gap: number;
  outside: number;
  window: boolean;
  /** Beim Steuern: Minuten „an“ je Takt. */
  share: number;
  /** Temperatur zu Beginn jeder Minute und am Ende. */
  temp: number[];
  /** Heizung an in der Minute. */
  on: boolean[];
  switches: number;
  heating: number;
  /** Kleinster und größter Wert der letzten zwei Stunden. */
  min: number;
  max: number;
  mean: number;
}
export function simulate(o: { mode: string; target: number; gap: number; outside: number; window: boolean; share: number }): Room {
  const mode: Mode = o.mode === 'steuern' ? 'steuern' : 'regeln';
  const clamp = (x: number, lo: number, hi: number, def: number) => Math.min(hi, Math.max(lo, Number.isFinite(x) ? x : def));
  const target = clamp(o.target, 16, 24, 20);
  const gap = clamp(o.gap, 0, 4, 1);
  const outside = clamp(o.outside, -10, 15, 5);
  const share = Math.round(clamp(o.share, 0, CYCLE, 6));
  const temp = [16];
  const on: boolean[] = [];
  let heat = false;
  for (let m = 0; m < MINUTES; m++) {
    const now = temp[m]!;
    if (mode === 'steuern') heat = m % CYCLE < share;
    else if (now < target - gap / 2) heat = true;
    else if (now > target + gap / 2) heat = false;
    // Ohne Abstand entscheidet allein der Vergleich mit dem Sollwert
    else if (gap === 0) heat = false;
    on.push(heat);
    const open = o.window && m >= WINDOW[0] && m < WINDOW[1];
    temp.push(now + (heat ? HEAT : 0) - (open ? LOSS_OPEN : LOSS) * (now - outside));
  }
  const late = temp.slice(60);
  return {
    mode,
    target,
    gap,
    outside,
    window: o.window,
    share,
    temp,
    on,
    switches: on.filter((x, i) => i > 0 && x !== on[i - 1]).length,
    heating: on.filter(Boolean).length,
    min: Math.min(...late),
    max: Math.max(...late),
    mean: late.reduce((a, b) => a + b, 0) / late.length,
  };
}
/** Höchste Temperatur, die die Heizung bei dauerndem Betrieb erreicht. */
export const ceiling = (outside: number): number => outside + HEAT / LOSS;
