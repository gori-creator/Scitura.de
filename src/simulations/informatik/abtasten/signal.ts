/**
 * Rechenlogik: analoge Kurven, Abtasten, Quantisieren, falsche Töne
 * (Aliasing) und Dateigröße. Kurvenwerte liegen immer zwischen 0 und 1,
 * die Zeit läuft im gezeigten Ausschnitt ebenfalls von 0 bis 1.
 */
export const CURVES = ['ton', 'klang', 'temp', 'herz'] as const;
export type Curve = (typeof CURVES)[number];

export interface Scale {
  /** Länge des Ausschnitts in der Einheit der Zeitachse. */
  span: number;
  time: 'ms' | 'h' | 's';
  lo: number;
  hi: number;
  unit: '%' | '°C' | 'mV';
  /** Abstand der Beschriftung auf der Zeitachse. */
  step: number;
  /** Zahl der Abschnitte auf der Werteachse. */
  parts: number;
}
export const SCALES: Record<Curve, Scale> = {
  ton: { span: 10, time: 'ms', lo: -100, hi: 100, unit: '%', step: 2, parts: 4 },
  klang: { span: 10, time: 'ms', lo: -100, hi: 100, unit: '%', step: 2, parts: 4 },
  temp: { span: 24, time: 'h', lo: 0, hi: 30, unit: '°C', step: 4, parts: 3 },
  herz: { span: 2, time: 's', lo: -0.5, hi: 1.5, unit: 'mV', step: 0.5, parts: 4 },
};
/** Kürzester und längster Wert der Regler. */
export const MAX_SAMPLES = 64;
export const MAX_BITS = 8;

const TAU = Math.PI * 2;
/** Glocke mit Höhe 1 um `at` (Breite `w`). */
const bump = (x: number, at: number, w: number): number => Math.exp(-(((x - at) / w) ** 2));
/** Ein Herzschlag (vereinfacht): kleine Welle, hohe schmale Spitze, breite Welle. */
const beat = (x: number): number => 0.12 * bump(x, 0.2, 0.035) - 0.12 * bump(x, 0.345, 0.012) + 1.25 * bump(x, 0.375, 0.014) - 0.22 * bump(x, 0.41, 0.014) + 0.28 * bump(x, 0.62, 0.06);

/** Kurvenwert zur Zeit t (beides 0 bis 1). */
export function curveAt(curve: Curve, t: number): number {
  if (curve === 'ton') return 0.5 + 0.45 * Math.sin(TAU * 2 * t);
  if (curve === 'klang') return 0.5 + 0.28 * Math.sin(TAU * 2 * t) + 0.18 * Math.sin(TAU * 5 * t);
  // Tagesgang: am kältesten gegen 5 Uhr, am wärmsten gegen 15 Uhr, dazu ein Schauer am Abend
  if (curve === 'temp') return (14 - 6 * Math.cos((TAU * (t * 24 - 4)) / 24) + 1.2 * Math.sin((TAU * t * 24) / 7) - 2.5 * bump(t * 24, 17.5, 0.9)) / 30;
  return (0.5 + beat((t * 2) % 1)) / 2;
}
/** Wert auf der Skala der Kurve, zum Beispiel in °C. */
export const toScale = (curve: Curve, u: number): number => SCALES[curve].lo + u * (SCALES[curve].hi - SCALES[curve].lo);

/** Abtasten: n Messwerte in gleichen Abständen, der erste am Anfang. */
export const sampleCurve = (curve: Curve, n: number): number[] => Array.from({ length: n }, (_, i) => curveAt(curve, i / n));

export const levels = (bits: number): number => 2 ** bits;
/** Nummer der nächsten Stufe (0 bis 2^b − 1); genau in der Mitte die obere. */
export const levelOf = (u: number, bits: number): number => Math.min(levels(bits) - 1, Math.max(0, Math.floor(u * (levels(bits) - 1) + 0.5 + 1e-9)));
/** Wert der Stufe zwischen 0 und 1. */
export const levelValue = (k: number, bits: number): number => k / (levels(bits) - 1);
/** Stufe als Binärzahl mit fester Länge. */
export const codeOf = (k: number, bits: number): string => k.toString(2).padStart(bits, '0');
/** Abstand zweier Stufen auf der Skala. */
export const stepOf = (curve: Curve, bits: number): number => (SCALES[curve].hi - SCALES[curve].lo) / (levels(bits) - 1);

/** Treppe: Der letzte Messwert gilt weiter bis zum nächsten. */
export function heldAt(samples: readonly number[], t: number): number {
  const i = Math.min(samples.length - 1, Math.max(0, Math.floor(t * samples.length + 1e-9)));
  return samples[i] ?? 0;
}
/** Verbinden: gerade Strecke zum nächsten Messwert; nach dem letzten gilt er weiter. */
export function joinedAt(samples: readonly number[], t: number): number {
  const x = Math.min(samples.length - 1, Math.max(0, t * samples.length));
  const i = Math.floor(x);
  const a = samples[i] ?? 0;
  return a + ((samples[i + 1] ?? a) - a) * (x - i);
}
/** Wie der Computer die Lücken zwischen den Messwerten füllt. */
export const FILLS = ['treppe', 'linie'] as const;
export type Fill = (typeof FILLS)[number];
export const filledAt = (fill: Fill, samples: readonly number[], t: number): number => (fill === 'linie' ? joinedAt(samples, t) : heldAt(samples, t));
/** Zahl der Stützstellen für Vergleiche mit der ganzen Kurve. */
export const FINE = 960;
/** Mittlere Abweichung der gefüllten Messwerte von der Kurve (Anteil der Skala). */
export function meanGap(curve: Curve, samples: readonly number[], fill: Fill = 'treppe'): number {
  let sum = 0;
  for (let i = 0; i < FINE; i++) {
    const t = (i + 0.5) / FINE;
    sum += Math.abs(curveAt(curve, t) - filledAt(fill, samples, t));
  }
  return sum / FINE;
}
/** Höchster Wert der Kurve im Ausschnitt. */
export function peakOf(curve: Curve): number {
  let max = 0;
  for (let i = 0; i <= FINE; i++) max = Math.max(max, curveAt(curve, i / FINE));
  return max;
}

/* ---------------- Zu selten gemessen ---------------- */
/** Vielfaches der Abtastrate, das am nächsten an der Frequenz liegt. */
export const nearestMultiple = (f: number, rate: number): number => Math.ceil(f / rate - 0.5) * rate;
/** Tonhöhe, die zu den Messpunkten passt (mit Vorzeichen: −300 läuft umgekehrt). */
export const foldedTone = (f: number, rate: number): number => f - nearestMultiple(f, rate);
/** Tatsächlich zu hören: Liegen alle Messpunkte in Nulldurchgängen, bleibt es still. */
export const heardTone = (f: number, rate: number): number => ((2 * f) % rate === 0 ? 0 : Math.abs(foldedTone(f, rate)));
export type Fit = 'ok' | 'half' | 'wrong';
/** Reicht die Abtastrate? Sie muss mehr als doppelt so groß sein wie die Frequenz. */
export const fitOf = (f: number, rate: number): Fit => (rate > 2 * f ? 'ok' : rate === 2 * f ? 'half' : 'wrong');

/* ---------------- Dateigröße ---------------- */
export interface Recording {
  rate: number;
  bits: number;
  channels: number;
  seconds: number;
}
export const bitRate = (r: Recording): number => r.rate * r.bits * r.channels;
export const fileBytes = (r: Recording): number => (bitRate(r) * r.seconds) / 8;
/** Übliche Einstellungen zum Vergleich. */
export const PROFILES = {
  telefon: { rate: 8000, bits: 8, channels: 1 },
  cd: { rate: 44_100, bits: 16, channels: 2 },
  studio: { rate: 96_000, bits: 24, channels: 2 },
} as const;
export type Profile = keyof typeof PROFILES;
