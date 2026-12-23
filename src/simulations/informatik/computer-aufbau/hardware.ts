/** Bauteile von PC und Handy: Lage in einer vereinfachten Zeichnung, Rolle und Größe. */
import { txt, type Txt } from '../../../sim-core/info';

/** Rolle im EVA-Prinzip; `rest` steht für Bauteile, die nur versorgen, kühlen oder verbinden. */
export const ROLES = ['ein', 'verarbeiten', 'speicher', 'aus', 'beides'] as const;
export type Role = (typeof ROLES)[number];
export type PartRole = Role | 'rest';

/** Buchstabe der Rolle, wie er in den Zeichnungen steht. */
export const roleSign = (r: PartRole, lang: 'de' | 'en'): string =>
  ({ ein: lang === 'de' ? 'E' : 'I', verarbeiten: lang === 'de' ? 'V' : 'P', speicher: lang === 'de' ? 'S' : 'M', aus: lang === 'de' ? 'A' : 'O', beides: lang === 'de' ? 'E+A' : 'I+O', rest: '–' })[r];

export interface Part {
  /** Ein Buchstabe: steht im geteilten Link und in den Texten `job_…`, `like_…`. */
  id: string;
  name: Txt;
  /** Kurze Beschriftung im Bild; `|` trennt Zeilen. */
  short: Txt;
  role: PartRole;
  /** x, y, Breite, Höhe in Prozent der Zeichenfläche. */
  at: readonly [number, number, number, number];
}
export type DeviceId = 'pc' | 'handy';

const CPU = { id: 'p', name: txt('Prozessor', 'Processor'), short: txt('Prozessor', 'Processor'), role: 'verarbeiten' } as const;
const RAM = { id: 'r', name: txt('Arbeitsspeicher (RAM)', 'Main memory (RAM)'), short: txt('Arbeits-|speicher', 'Main|memory'), role: 'speicher' } as const;
const DISK = { id: 's', name: txt('Massenspeicher (SSD)', 'Storage (SSD)'), short: txt('Massen-|speicher', 'Storage'), role: 'speicher' } as const;
const BOARD = { id: 'm', name: txt('Hauptplatine', 'Motherboard'), short: txt('Hauptplatine', 'Motherboard'), role: 'rest' } as const;

/** Große Flächen stehen zuletzt: Beim Antippen gewinnt das kleinere Bauteil darüber. */
export const PARTS: Record<DeviceId, readonly Part[]> = {
  pc: [
    { ...CPU, at: [8, 7, 27, 22] },
    { ...RAM, at: [41, 7, 21, 34] },
    { id: 'g', name: txt('Grafikkarte', 'Graphics card'), short: txt('Grafikkarte', 'Graphics card'), role: 'verarbeiten', at: [8, 46, 54, 18] },
    { id: 'a', name: txt('Anschlüsse', 'Ports'), short: txt('Anschlüsse', 'Ports'), role: 'beides', at: [8, 69, 25, 19] },
    { id: 'l', name: txt('Lüfter', 'Fan'), short: txt('Lüfter', 'Fan'), role: 'rest', at: [73, 4, 23, 24] },
    { ...DISK, at: [73, 34, 23, 24] },
    { id: 'n', name: txt('Netzteil', 'Power supply'), short: txt('Netzteil', 'Power|supply'), role: 'rest', at: [73, 64, 23, 32] },
    { ...BOARD, at: [4, 3, 63, 94] },
  ],
  handy: [
    { ...CPU, at: [41.5, 32, 17.5, 23] },
    { ...RAM, at: [60.2, 32, 17.5, 23] },
    { ...DISK, at: [79, 32, 17.5, 23] },
    { id: 'k', name: txt('Kamera', 'Camera'), short: txt('Kamera', 'Camera'), role: 'ein', at: [41.5, 6, 17.5, 20] },
    { id: 'o', name: txt('Lautsprecher', 'Speaker'), short: txt('Laut-|sprecher', 'Speaker'), role: 'aus', at: [60.2, 6, 17.5, 20] },
    { id: 'i', name: txt('Mikrofon', 'Microphone'), short: txt('Mikrofon', 'Micro-|phone'), role: 'ein', at: [79, 6, 17.5, 20] },
    { id: 'n', name: txt('Akku', 'Battery'), short: txt('Akku', 'Battery'), role: 'rest', at: [41.5, 75, 55, 19] },
    { ...BOARD, at: [40, 29, 58, 42] },
    { id: 't', name: txt('Touchscreen', 'Touchscreen'), short: txt('Touch-|screen', 'Touch-|screen'), role: 'beides', at: [3, 6, 30, 88] },
  ],
};
export const partsOf = (device: string): readonly Part[] => PARTS[device === 'handy' ? 'handy' : 'pc'];
/** Bauteil nach Kürzel; Unbekanntes führt zum Prozessor. */
export const partOf = (device: string, id: string): Part => partsOf(device).find((p) => p.id === id) ?? partsOf(device)[0]!;
