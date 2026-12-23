import { txt as L } from './model-text';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'link-one', label: L('Drei Angaben: Amira ist gefunden', 'Three details: Amira is found'), values: val({ mode: 'link', wo: 1, pz: '5', gb: 'd', gs: true }) },
  { id: 'link-single', label: L('Nur die Postleitzahl', 'Postcode only'), values: val({ mode: 'link', wo: 1, pz: '5', gb: '0', gs: false }) },
  { id: 'link-coarse', label: L('Vergröbert: k = 2', 'Coarsened: k = 2'), values: val({ mode: 'link', wo: 1, pz: '2', gb: 'a', gs: true }) },
  { id: 'link-same', label: L('k = 2 und trotzdem verraten', 'k = 2 and still given away'), values: val({ mode: 'link', wo: 10, pz: '2', gb: 'a', gs: true }) },
  { id: 'track-open', label: L('Verfolgen ohne Schutz', 'Tracking without protection'), values: val({ mode: 'verfolgen', ck: true, pv: false, cl: false, bl: false, st: '1' }) },
  { id: 'track-private', label: L('Privates Fenster ab Besuch 4', 'Private window from visit 4'), values: val({ mode: 'verfolgen', ck: true, pv: true, cl: false, bl: false, st: '99' }) },
  { id: 'track-nocookie', label: L('Cookies Dritter gesperrt', 'Third-party cookies blocked'), values: val({ mode: 'verfolgen', ck: false, pv: false, cl: false, bl: false, st: '99' }) },
  { id: 'track-blocker', label: L('Mit Werbeblocker', 'With an ad blocker'), values: val({ mode: 'verfolgen', ck: true, pv: false, cl: false, bl: true, st: '99' }) },
  { id: 'day', label: L('Ein Tag von Kim', 'One day of Kim'), values: val({ mode: 'tag', wr: false, nf: false, st: '1' }) },
  { id: 'day-truth', label: L('Welche Schlüsse sind falsch?', 'Which conclusions are wrong?'), values: val({ mode: 'tag', wr: true, nf: false, st: '99' }) },
  { id: 'min-lamp', label: L('Taschenlampe will alles', 'Torch wants everything'), values: val({ mode: 'sparen', sz: 'lampe', gi: '111111', er: false }) },
  { id: 'min-bike', label: L('Leihrad: nur das Nötige', 'Bike rental: only the needed'), values: val({ mode: 'sparen', sz: 'rad', gi: '111000', er: true }) },
  { id: 'rights', label: L('Grundsätze im Überblick', 'Principles at a glance'), values: val({ mode: 'rechte', fa: 0, an: '' }) },
  { id: 'rights-case', label: L('Fall: Foto der Klassenfahrt', 'Case: class-trip photo'), values: val({ mode: 'rechte', fa: 8, an: '' }) },
  { id: 'myth', label: L('Irrtum: privates Fenster', 'Myth: private window'), values: val({ mode: 'irrtum', ir: 3 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
