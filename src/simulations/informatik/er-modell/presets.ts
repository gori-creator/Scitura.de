import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'school', label: L('Text: Schule', 'Text: school'), values: val({ mode: 'text', m: 'schule', ta: '', ti: '0' }) },
  { id: 'zoo', label: L('Text: Zoo, schon halb fertig', 'Text: zoo, half finished'), values: val({ mode: 'text', m: 'zoo', ta: 'earea', ti: '5' }) },
  { id: 'chance', label: L('Daten passen, Regel nicht', 'Data fit, rule does not'), values: val({ mode: 'karten', ck: 'klasse', cl: 'a1b2', cc: '11', ci: '' }) },
  { id: 'many', label: L('Viele zu viele: Kurse', 'Many to many: courses'), values: val({ mode: 'karten', ck: 'kurs', cl: 'a1a2b2c3', cc: 'nm', ci: '' }) },
  { id: 'one', label: L('Eins zu eins: Ausweis', 'One to one: passport'), values: val({ mode: 'karten', ck: 'ausweis', cl: '', cc: '11', ci: '' }) },
  { id: 'schema', label: L('Tabellen Schritt für Schritt', 'Tables step by step'), values: val({ mode: 'tabellen', m: 'schule', sl: 'schema', sc: '', ss: '0' }) },
  { id: 'junction', label: L('Eigene Tabelle für n : m', 'Separate table for n : m'), values: val({ mode: 'tabellen', m: 'bibliothek', sl: 'daten', sc: '', ss: '5' }) },
  { id: 'club', label: L('Verein: 1 : 1 und 1 : n', 'Club: 1 : 1 and 1 : n'), values: val({ mode: 'tabellen', m: 'verein', sl: 'schema', sc: '', ss: '5' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
