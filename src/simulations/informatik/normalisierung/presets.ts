import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'move', label: L('Ein Büro ändern, wie oft?', 'Change one office, how often?'), values: val({ mode: 'anomalien', e: 'kurse', op: 'aendern', fm: 'eine', ur: '' }) },
  { id: 'insert', label: L('Neuer Kurs ohne Kind', 'New course without pupils'), values: val({ mode: 'anomalien', e: 'kurse', op: 'einfuegen', fm: 'eine', dn: '1' }) },
  { id: 'delete', label: L('Zu viel gelöscht', 'Deleted too much'), values: val({ mode: 'anomalien', e: 'laden', op: 'loeschen', fm: 'eine', dn: '1' }) },
  { id: 'depends', label: L('Wovon hängt das Büro ab?', 'What does the office depend on?'), values: val({ mode: 'abhaengig', e: 'kurse', fa: 'abb', fi: '3' }) },
  { id: 'list', label: L('Von der Liste zu Tabellen', 'From list to tables'), values: val({ mode: 'zerlegen', e: 'sport', zs: '0' }) },
  { id: 'third', label: L('3. Normalform: Schulladen', 'Third normal form: shop'), values: val({ mode: 'zerlegen', e: 'laden', zs: '3' }) },
  { id: 'join', label: L('Verbund: alles wieder da', 'Join: everything is back'), values: val({ mode: 'verbund', e: 'kurse', vc: 'gut', vs: '6' }) },
  { id: 'false', label: L('Falsche Zeilen durch Zerlegen', 'False rows from splitting'), values: val({ mode: 'verbund', e: 'kurse', vc: 'schlecht', vs: '2' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
