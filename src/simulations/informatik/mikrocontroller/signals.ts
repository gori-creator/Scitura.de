/** Ausgabe als Pulse (PWM), Messwerte als Zahlen (Analog-Digital-Wandler) und Messreihen. */
import { txt, type Txt } from '../../../sim-core/info';

/* ---------------- Pulsweitenmodulation ---------------- */
export const VOLT = 3.3;
export interface Pulse {
  /** Anteil „an“ in Prozent. */
  duty: number;
  freq: number;
  /** Dauer einer Periode und des Pulses in Millisekunden. */
  period: number;
  on: number;
  off: number;
  /** Mittlere Spannung. */
  mean: number;
  /** Wert 0–255 für einen 8-Bit-Ausgang. */
  value: number;
  /** Langsamer als etwa 50 Pulse je Sekunde sieht man als Flackern. */
  flicker: boolean;
}
export const FREQS = [2, 10, 50, 100, 500] as const;
export function pulse(duty: number, freq: number): Pulse {
  const d = Math.min(100, Math.max(0, Math.round(duty) || 0));
  const f = (FREQS as readonly number[]).includes(freq) ? freq : 100;
  const period = 1000 / f;
  return { duty: d, freq: f, period, on: (period * d) / 100, off: (period * (100 - d)) / 100, mean: (VOLT * d) / 100, value: Math.round((255 * d) / 100), flicker: f < 50 && d > 0 && d < 100 };
}

/* ---------------- Analog-Digital-Wandler ---------------- */
export const SENSORS = ['licht', 'temperatur', 'dreh'] as const;
export type SensorId = (typeof SENSORS)[number];
export const SENSOR: Record<SensorId, { name: Txt; unit: string; lo: number; hi: number; image: string }> = {
  licht: { name: txt('Lichtsensor', 'Light sensor'), unit: '%', lo: 0, hi: 100, image: 'nachtlicht' },
  temperatur: { name: txt('Temperatursensor', 'Temperature sensor'), unit: '°C', lo: -10, hi: 50, image: 'thermometer' },
  dreh: { name: txt('Drehregler', 'Rotary knob'), unit: '°', lo: 0, hi: 270, image: 'drehregler' },
};
export const sensorId = (s: string): SensorId => SENSORS.find((x) => x === s) ?? 'licht';
export interface Reading {
  sensor: SensorId;
  bits: number;
  /** Zahl der möglichen Zahlen. */
  levels: number;
  /** Wirklicher Wert der Größe. */
  real: number;
  volt: number;
  /** Zahl im Speicher. */
  number: number;
  /** Aus der Zahl zurückgerechneter Wert (Mitte der Stufe). */
  back: number;
  /** Breite einer Stufe in der Einheit der Größe. */
  step: number;
  error: number;
}
/** `share`: Stellung zwischen kleinstem (0) und größtem Wert (100) in Prozent. */
export function reading(sensor: SensorId, share: number, bits: number): Reading {
  const { lo, hi } = SENSOR[sensor];
  const x = Math.min(100, Math.max(0, share)) / 100;
  const b = Math.min(10, Math.max(1, Math.round(bits) || 1));
  const levels = 2 ** b;
  // 1e-9: Prozentwerte wie 7 % sollen nicht durch Rundung eine Stufe tiefer landen
  const number = Math.min(levels - 1, Math.floor(x * levels + 1e-9));
  const real = lo + x * (hi - lo);
  const step = (hi - lo) / levels;
  const back = lo + (number + 0.5) * step;
  return { sensor, bits: b, levels, real, volt: x * VOLT, number, back, step, error: back - real };
}

/* ---------------- Messreihe ---------------- */
export const CURVES = ['zimmer', 'fenster', 'kuehlschrank'] as const;
export type CurveId = (typeof CURVES)[number];
export const curveId = (s: string): CurveId => CURVES.find((x) => x === s) ?? 'zimmer';
export const CURVE: Record<CurveId, { name: Txt; note: Txt; image: string }> = {
  zimmer: { name: txt('Klassenzimmer', 'Classroom'), note: txt('Tagsüber wird es wärmer.', 'It gets warmer during the day.'), image: 'thermometer' },
  fenster: { name: txt('Kurz gelüftet', 'Aired briefly'), note: txt('Um 10:20 Uhr stand das Fenster eine halbe Stunde offen.', 'At 10:20 the window was open for half an hour.'), image: 'fenster' },
  kuehlschrank: { name: txt('Kühlschrank', 'Fridge'), note: txt('Der Kompressor schaltet ein und aus.', 'The compressor switches on and off.'), image: 'kuehlschrank' },
};
/** Minuten des betrachteten Schultags, 8 bis 14 Uhr. */
export const SPAN = 360;
export const FIRST_HOUR = 8;
/** „Wirklicher“ Verlauf in °C (glatte Formel, erfundene Daten). */
export function curve(id: CurveId, minute: number): number {
  if (id === 'kuehlschrank') {
    const m = (minute + 20) % 60;
    return m < 45 ? 4 + (4 * m) / 45 : 8 - (4 * (m - 45)) / 15;
  }
  const base = 18 + 5 * Math.sin((Math.PI * minute) / 2 / SPAN);
  if (id === 'zimmer') return base;
  const s = minute - 140;
  const dip = s < 0 ? 0 : s < 30 ? s / 30 : Math.exp(-(s - 30) / 20);
  return base - 7 * dip;
}
export const INTERVALS = [5, 10, 15, 30, 60, 120] as const;
export interface Series {
  curve: CurveId;
  every: number;
  /** Gerundet auf eine Nachkommastelle, wie der Sensor sie liefert. */
  points: { minute: number; value: number }[];
  min: number;
  max: number;
  mean: number;
  /** Kleinster und größter Wert der Kurve selbst. */
  realMin: number;
  realMax: number;
  /** Messwerte über der Schwelle. */
  above: number;
}
const tenth = (x: number): number => Math.round(x * 10) / 10;
export function series(id: CurveId, every: number, limit: number): Series {
  const e = (INTERVALS as readonly number[]).includes(every) ? every : 30;
  const points = Array.from({ length: SPAN / e + 1 }, (_, i) => ({ minute: i * e, value: tenth(curve(id, i * e)) }));
  const values = points.map((p) => p.value);
  const all = Array.from({ length: SPAN + 1 }, (_, m) => tenth(curve(id, m)));
  return {
    curve: id,
    every: e,
    points,
    min: Math.min(...values),
    max: Math.max(...values),
    mean: values.reduce((a, b) => a + b, 0) / values.length,
    realMin: Math.min(...all),
    realMax: Math.max(...all),
    above: values.filter((x) => x > limit).length,
  };
}
export const clockTime = (minute: number): string => `${FIRST_HOUR + Math.floor(minute / 60)}:${String(Math.round(minute) % 60).padStart(2, '0')}`;
