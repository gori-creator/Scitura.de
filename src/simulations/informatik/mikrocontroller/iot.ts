/** Internet der Dinge: Nachrichten, Batterie und was Messwerte verraten (vereinfachtes Modell, erfundene Daten). */
export const SENDS = [1, 5, 15, 60] as const;
export const BATTERY = 2000;
/** Strom im Schlaf (mAh je Tag) und je Nachricht (mAh). */
export const SLEEP = 0.24;
export const PER_MESSAGE = 0.03;
/** Bytes je Nachricht mit allem, was der Transport braucht. */
export const BYTES = 100;
export type Way = 'server' | 'lokal';
export type Link = 'ok' | 'aus';

/** Bewegung in einer Wohnung an einem Tag, je Viertelstunde (erfunden). */
const HOME: readonly (readonly [number, number])[] = [
  [27, 32],
  [66, 71],
  [73, 76],
  [80, 90],
];
export const SLOTS = 96;
export const motion = (slot: number): boolean => HOME.some(([a, b]) => slot >= a && slot < b);
/** Meldungen „Bewegung beginnt“ und „Bewegung endet“ am Tag. */
export const CHANGES = Array.from({ length: SLOTS }, (_, i) => i).filter((i) => i > 0 && motion(i) !== motion(i - 1)).length;

export interface Node {
  every: number;
  way: Way;
  link: Link;
  /** Nachrichten am Tag. */
  messages: number;
  bytes: number;
  /** Verbrauch am Tag in mAh. */
  use: number;
  /** Batterielaufzeit in Tagen. */
  days: number;
  /** Lampe reagiert auf Bewegung? */
  lamp: boolean;
  /** Was der Server über den Tag erfährt: je Viertelstunde Bewegung, keine oder unbekannt. */
  known: (boolean | null)[];
}
/**
 * `server`: Jeder Messwert geht zum Server, der die Lampe schaltet.
 * `lokal`: Das Gerät entscheidet selbst und meldet nur Änderungen.
 */
export function node(every: number, way: string, link: string): Node {
  const e = (SENDS as readonly number[]).includes(every) ? every : 15;
  const w: Way = way === 'lokal' ? 'lokal' : 'server';
  const l: Link = link === 'aus' ? 'aus' : 'ok';
  const messages = w === 'lokal' ? CHANGES : (24 * 60) / e;
  const use = SLEEP + messages * PER_MESSAGE;
  const known = Array.from({ length: SLOTS }, (_, i) => (l === 'aus' ? null : w === 'lokal' || i % Math.max(1, e / 15) === 0 ? motion(i) : null));
  return { every: e, way: w, link: l, messages, bytes: messages * BYTES, use, days: BATTERY / use, lamp: w === 'lokal' || l === 'ok', known };
}
/** Längste Zeit ohne Bewegung am Tag zwischen 6 und 22 Uhr: Vermutlich ist niemand da. */
export function quiet(known: readonly (boolean | null)[]): { from: number; to: number } | null {
  let best: { from: number; to: number } | null = null;
  let from = -1;
  for (let i = 24; i <= 88; i++) {
    const still = i < 88 && known[i] !== true;
    if (still && from < 0) from = i;
    if (!still && from >= 0) {
      if (!best || i - from > best.to - best.from) best = { from, to: i };
      from = -1;
    }
  }
  return known.some((x) => x !== null) ? best : null;
}
export const slotTime = (slot: number): string => `${Math.floor(slot / 4)}:${String((slot % 4) * 15).padStart(2, '0')}`;
