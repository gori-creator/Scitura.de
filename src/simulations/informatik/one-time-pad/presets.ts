/** Beispiele im Menü. Jeder Wert muss ankommen (tests/one-time-pad.test.ts). */
import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'buchstabe', label: L('Ein Buchstabe: A und der Schlüssel', 'One letter: A and the key'), values: val({ mode: 'xor', a: '01000001', b: '00100111', ad: false }) },
  { id: 'uebertrag', label: L('XOR ist nicht Addieren', 'XOR is not addition'), values: val({ mode: 'xor', a: '01101101', b: '01001011', ad: true }) },
  { id: 'senden', label: L('Nachricht verschlüsseln', 'Encrypt a message'), values: val({ mode: 'pad', t: '', sd: 7, di: 'ver', fl: 0 }) },
  { id: 'faelschen', label: L('Betrag fälschen: aus 1 wird 9', 'Forge an amount: 1 becomes 9'), values: val({ mode: 'pad', t: 'EUR 100', sd: 12, di: 'ent', fl: 37 }) },
  { id: 'jede', label: L('Jede Nachricht passt', 'Every message fits'), values: val({ mode: 'sicher', th: 'alle', ca: 2, sd: 7, ow: '' }) },
  { id: 'caesarvergleich', label: L('Vergleich mit Caesar', 'Compare with Caesar'), values: val({ mode: 'sicher', th: 'caesar', ca: 1, sd: 7 }) },
  { id: 'bedingungen', label: L('Warum nicht überall?', 'Why not everywhere?'), values: val({ mode: 'sicher', th: 'bed', bd: 'transport', vl: 'film' }) },
  { id: 'zweimal', label: L('Bilder mit demselben Schlüssel', 'Pictures with the same key'), values: val({ mode: 'bild', m1: 'herz', m2: 'haus', sk: true, sd: 7 }) },
  { id: 'neuerschluessel', label: L('Bilder mit neuem Schlüssel', 'Pictures with a new key'), values: val({ mode: 'bild', m1: 'herz', m2: 'haus', sk: false, sd: 7 }) },
  { id: 'crib', label: L('Ein Wort verrät den anderen Text', 'One word gives away the other text'), values: val({ mode: 'wieder', art: 'zwei', cr: '', po: 1, au: false, sd: 7, t1: '', t2: '' }) },
  { id: 'wiederholt', label: L('Schlüssel wiederholt sich', 'The key repeats'), values: val({ mode: 'wieder', art: 'wdh', cr: '', po: 1, au: true, sd: 3, t1: '', t2: '' }) },
];
