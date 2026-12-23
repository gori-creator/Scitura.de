/** Dateien, Speicher und Verbindungen aus dem Alltag. Alle Größen sind gerundete Beispiele. */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { GB, KB, MB, TB } from './size';

export interface Thing {
  key: string;
  name: Txt;
  bytes: number;
}
const T = (key: string, de: string, en: string, bytes: number): Thing => ({ key, name: txt(de, en), bytes });
export const THINGS: readonly Thing[] = [
  T('a', 'ein Buchstabe', 'one letter', 1),
  T('b', 'kurze Nachricht', 'short message', 150),
  T('c', 'eine Seite Text', 'one page of text', 2 * KB),
  T('d', 'kleines Symbolbild', 'small icon', 20 * KB),
  T('e', 'Text eines Buches', 'text of a book', 600 * KB),
  T('f', 'Foto vom Handy', 'photo from a phone', 4 * MB),
  T('g', 'Hörbuch, 5 Stunden', 'audiobook, 5 hours', 200 * MB),
  T('h', 'Film, 90 Minuten', 'film, 90 minutes', 4 * GB),
  T('i', 'großes Computerspiel', 'large computer game', 80 * GB),
  T('j', 'volle Festplatte', 'full hard drive', 2 * TB),
];
export const thing = (key: string): Thing => THINGS.find((t) => t.key === key)!;
export const ROUND = 6;
/** Sechs Dateien der Runde `n` in gemischter Reihenfolge. */
export function roundOf(n: number): Thing[] {
  const rand = seededRandom(n * 7919 + 13);
  const order = THINGS.map((t) => ({ t, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.t);
  const picked = order.slice(0, ROUND);
  // Nie schon sortiert vorlegen
  if (picked.every((t, i) => i === 0 || picked[i - 1]!.bytes < t.bytes)) picked.reverse();
  return picked;
}
export const sorted = (list: readonly Thing[]): Thing[] => [...list].sort((a, b) => a.bytes - b.bytes);

export interface Line {
  key: string;
  name: Txt;
  /** Bitrate in Mbit/s. */
  mbit: number;
}
export const LINES: readonly Line[] = [
  { key: 'a', name: txt('schwacher Empfang', 'weak signal'), mbit: 2 },
  { key: 'b', name: txt('einfaches DSL', 'basic DSL'), mbit: 16 },
  { key: 'c', name: txt('gutes WLAN', 'good Wi-Fi'), mbit: 100 },
  { key: 'd', name: txt('Glasfaser', 'fibre'), mbit: 1000 },
];
export const lineOf = (key: string): Line => LINES.find((l) => l.key === key) ?? LINES[1]!;
/** Dateien zum Übertragen. */
export const FILES: readonly Thing[] = [T('foto', 'Foto', 'photo', 4 * MB), T('album', 'Fotoalbum', 'photo album', 100 * MB), T('film', 'Film', 'film', 4 * GB), T('spiel', 'Spiel', 'game', 80 * GB)];
export const fileOf = (key: string): Thing => FILES.find((f) => f.key === key) ?? FILES[2]!;

export const STORES: readonly Thing[] = [T('stick', 'USB-Stick', 'USB stick', 16 * GB), T('karte', 'Speicherkarte', 'memory card', 64 * GB), T('handy', 'Handy', 'phone', 128 * GB), T('platte', 'Festplatte', 'hard drive', 2 * TB)];
export const storeOf = (key: string): Thing => STORES.find((s) => s.key === key) ?? STORES[0]!;
/** Was auf den Speicher kommt, mit der Schrittweite der Knöpfe. */
export const LOADS: readonly (Thing & { step: number })[] = [
  { ...T('buch', 'Bücher (nur Text)', 'Books (text only)', 600 * KB), step: 1000 },
  { ...T('lied', 'Lieder', 'Songs', 5 * MB), step: 200 },
  { ...T('foto', 'Fotos', 'Photos', 4 * MB), step: 500 },
  { ...T('film', 'Filme', 'Films', 4 * GB), step: 1 },
];
