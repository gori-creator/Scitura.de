/** Datenmengen rechnen: Einheiten, Speicherbedarf, Übertragungsdauer. Ohne Anzeige. */
import { formatNumber, sigDecimals } from '../../../sim-core';

export type Lang = 'de' | 'en';
export const DECIMAL = ['Byte', 'kB', 'MB', 'GB', 'TB'] as const;
export const BINARY = ['Byte', 'KiB', 'MiB', 'GiB', 'TiB'] as const;
export type Unit = (typeof DECIMAL)[number] | (typeof BINARY)[number];
export const KB = 1000;
export const MB = 1000 ** 2;
export const GB = 1000 ** 3;
export const TB = 1000 ** 4;

/** So viele Byte hat eine Einheit. */
export function bytesPer(unit: Unit): number {
  const d = (DECIMAL as readonly string[]).indexOf(unit);
  return d >= 0 ? 1000 ** d : 1024 ** (BINARY as readonly string[]).indexOf(unit);
}
/** Um so viel Prozent ist die 1024er-Einheit größer als ihr Gegenstück, je Stufe (kB, MB, GB, TB). */
export const gapPercent = (step: number): number => (1.024 ** step - 1) * 100;
export const isBinary = (unit: Unit): boolean => unit.includes('i');
/** Größte Einheit, in der die Zahl mindestens 1 ist. */
export function bestUnit(bytes: number, units: readonly Unit[] = DECIMAL): Unit {
  let best = units[0]!;
  // Erst runden: 999 999 Byte sind mit drei Ziffern 1 MB, nicht 1000 kB
  for (const u of units) if (Number((bytes / bytesPer(u)).toPrecision(3)) >= 1) best = u;
  return best;
}
/** Einheit in der Sprache; nur „Byte“ hat im Englischen eine Mehrzahl. */
export const unitName = (unit: Unit, value: number, lang: Lang): string => (unit !== 'Byte' ? unit : lang === 'de' ? 'Byte' : value === 1 ? 'byte' : 'bytes');
/** Zahl mit höchstens `digits` gültigen Ziffern; ganze Zahlen werden nie gerundet. */
export function short(value: number, lang: Lang, digits = 3): string {
  return formatNumber(value, lang, { decimals: Number.isInteger(value) ? 0 : Math.max(0, Math.min(12, sigDecimals(value, digits))) });
}
/** Datenmenge in der passenden Einheit, etwa „6,22 MB“. */
export function sizeText(bytes: number, lang: Lang, units: readonly Unit[] = DECIMAL): string {
  const u = bestUnit(bytes, units);
  const v = Number((bytes / bytesPer(u)).toPrecision(3));
  return `${short(v, lang)}\u00a0${unitName(u, v, lang)}`;
}

/* ---------------- Speicherbedarf ---------------- */
export type Media = 'text' | 'bild' | 'ton' | 'video';
export const MEDIA: readonly Media[] = ['text', 'bild', 'ton', 'video'];
/** Ein Faktor der Rechnung: Name für den Text, Zahl. */
export interface Factor {
  key: 'pages' | 'chars' | 'width' | 'height' | 'depth' | 'rate' | 'sample' | 'channels' | 'seconds' | 'frames';
  value: number;
}
/** Bei Text zählt die Rechnung in Byte, sonst in Bit. */
export const countsBits = (m: Media): boolean => m !== 'text';
/** Datenmenge in Byte. Bilder und Töne werden auf ganze Byte aufgerundet. */
export function amount(m: Media, factors: readonly Factor[]): number {
  const n = factors.reduce((p, f) => p * f.value, 1);
  return countsBits(m) ? Math.ceil(n / 8) : n;
}
/** Gerundete Richtwerte: So viel kleiner wird es ungefähr durch Komprimieren. */
export const SHRINK: Record<Media, number> = { text: 3, bild: 10, ton: 10, video: 200 };
/** Angetippte Faktoren verdoppeln (`flags` aus 0 und 1). */
export const doubled = (factors: readonly Factor[], flags: string): Factor[] => factors.map((f, i) => ({ ...f, value: f.value * (flags[i] === '1' ? 2 : 1) }));
export const toggleFlag = (flags: string, i: number, n: number): string => {
  const next = Array.from({ length: n }, (_, k) => ((flags[k] === '1') !== (k === i) ? '1' : '0')).join('');
  return next.includes('1') ? next : '';
};
export const doublings = (flags: string, n: number): number => [...flags.slice(0, n)].filter((c) => c === '1').length;

/* ---------------- Übertragung ---------------- */
/** Dauer in Sekunden; die Bitrate zählt in Megabit je Sekunde. */
export const seconds = (bytes: number, mbit: number): number => (bytes * 8) / (mbit * 1e6);
/** Zeit in höchstens zwei Einheiten: „33 min 20 s“, „3,2 s“, „2 d 3 h“. */
export function timeText(s: number, lang: Lang): string {
  if (s === 0) return '0\u00a0s';
  if (s < 0.1) return `${short(Number((s * 1000).toPrecision(2)), lang)}\u00a0ms`;
  if (s < 59.95) return `${formatNumber(s, lang, { decimals: 1 })}\u00a0s`;
  const steps: [number, string][] = [
    [86400, 'd'],
    [3600, 'h'],
    [60, 'min'],
    [1, 's'],
  ];
  const at = steps.findIndex(([n]) => s >= n);
  // Auf die kleinere Einheit runden, damit nie „1 h 60 min“ dasteht
  const small = steps[Math.min(at + 1, 3)]!;
  const total = Math.round(s / small[0]) * small[0];
  const i = steps.findIndex(([n]) => total >= n);
  const [n, name] = steps[i]!;
  const rest = steps[i + 1];
  const k = rest ? Math.round((total % n) / rest[0]) : 0;
  const whole = Math.floor(total / n);
  const unit = name !== 'd' ? name : lang === 'de' ? (whole === 1 ? 'Tag' : 'Tage') : whole === 1 ? 'day' : 'days';
  return `${whole}\u00a0${unit}${k && rest ? ` ${k}\u00a0${rest[1]}` : ''}`;
}
/**
 * Vier Zeiten zum Schätzen, von kurz nach lang. Immer dabei: die richtige und
 * die ohne das Teilen durch 8. `variant` schiebt die richtige an Platz 2, 3 oder 4.
 */
const GUESS_FACTORS = [
  [1 / 8, 1, 8, 60],
  [1 / 60, 1 / 8, 1, 8],
  [1 / 480, 1 / 60, 1 / 8, 1],
] as const;
export const guesses = (total: number, variant: number): { time: number; factor: number }[] => GUESS_FACTORS[variant % 3]!.map((factor) => ({ time: total * factor, factor }));

/** Anschaulicher Vergleich: Seiten Text (2 kB) oder Handyfotos (4 MB). */
export function likeText(bytes: number): { key: 'nLike' | 'nLikePhoto'; n: number } | null {
  const photo = 4 * MB;
  if (bytes < 2 * KB) return null;
  const n = bytes < 100 * MB ? bytes / (2 * KB) : bytes / photo;
  return { key: bytes < 100 * MB ? 'nLike' : 'nLikePhoto', n: Number(n.toPrecision(2)) };
}
