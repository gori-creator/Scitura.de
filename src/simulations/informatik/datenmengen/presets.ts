import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'book', label: L('Text eines Buches', 'Text of a book'), values: val({ mode: 'bedarf', me: 'text', pa: 300, ch: 2000, dx: '', zi: false }) },
  { id: 'photo', label: L('Foto mit 12 Megapixeln', 'Photo with 12 megapixels'), values: val({ mode: 'bedarf', me: 'bild', re: '4000x3000', bd: '24', dx: '', zi: true }) },
  { id: 'double', label: L('Breite und Höhe verdoppeln', 'Double width and height'), values: val({ mode: 'bedarf', me: 'bild', re: '1920x1080', bd: '24', dx: '110', zi: false }) },
  { id: 'song', label: L('3 Minuten Musik', '3 minutes of music'), values: val({ mode: 'bedarf', me: 'ton', sr: '44100', sb: '16', st: '2', se: 180, dx: '', zi: true }) },
  { id: 'video', label: L('10 Sekunden Video', '10 seconds of video'), values: val({ mode: 'bedarf', me: 'video', re: '1920x1080', bd: '24', fr: '25', se: 10, dx: '', zi: true }) },
  { id: 'stick', label: L('Fehlen auf dem Stick Gigabyte?', 'Are gigabytes missing on the stick?'), values: val({ mode: 'einheiten', ev: 64, eu: 'GB' }) },
  { id: 'kib', label: L('1 KiB und 1 kB', '1 KiB and 1 kB'), values: val({ mode: 'einheiten', ev: 1, eu: 'KiB' }) },
  { id: 'order', label: L('Vom Kleinen zum Großen', 'From small to large'), values: val({ mode: 'ordnen', on: 1, oc: '0', ow: '' }) },
  { id: 'hundred', label: L('100 MB mit 100 Mbit/s', '100 MB at 100 Mbit/s'), values: val({ mode: 'dauer', df: 'album', dl: 'c', dp: '0', dg: '' }) },
  { id: 'film', label: L('Film laden: Wer ist fertig?', 'Loading a film: who is done?'), values: val({ mode: 'dauer', df: 'film', dl: 'b', dp: '40', dg: '' }) },
  { id: 'fill', label: L('Stick mit 16 GB füllen', 'Fill a 16 GB stick'), values: val({ mode: 'voll', vs: 'stick', vc: '0.0.2000.1' }) },
  { id: 'over', label: L('Zu viel für den Stick', 'Too much for the stick'), values: val({ mode: 'voll', vs: 'stick', vc: '1000.200.1500.3' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
