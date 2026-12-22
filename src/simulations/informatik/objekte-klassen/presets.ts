import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'picture', label: L('Ein Bild aus Objekten', 'A picture made of objects'), values: val({ mode: 'objekte', om: '0', ow: '0', oc: '' }) },
  { id: 'move', label: L('Auftrag: Umzug', 'Job: moving house'), values: val({ mode: 'objekte', om: '3', ow: '1', oc: 'brbrbr' }) },
  { id: 'accounts', label: L('Drei Konten, ein Bauplan', 'Three accounts, one blueprint'), values: val({ mode: 'klassen', kk: 'konto', kl: 'diagramm', ks: 'nnnb0', ki: '1' }) },
  { id: 'code', label: L('Eine Klasse als Programm', 'A class as a program'), values: val({ mode: 'klassen', kk: 'lampe', kl: 'code', ks: 'nna0', ki: '0' }) },
  { id: 'library', label: L('Bücher ausleihen', 'Borrowing books'), values: val({ mode: 'beziehungen', bk: 'buecher', bl: 'a1a2b2', bi: '' }) },
  { id: 'courses', label: L('Viele zu viele: Kurse', 'Many to many: courses'), values: val({ mode: 'beziehungen', bk: 'kurs', bl: '', bi: '' }) },
  { id: 'alias', label: L('Zwei Namen, ein Objekt', 'Two names, one object'), values: val({ mode: 'referenzen', rk: 'kopie', rs: '3' }) },
  { id: 'none', label: L('Fehler bei None', 'Error with None'), values: val({ mode: 'referenzen', rk: 'none', rs: '3' }) },
  { id: 'square', label: L('Quadrat erbt von Rechteck', 'Square inherits from rectangle'), values: val({ mode: 'vererbung', vf: 'figuren', vk: '3', vm: '0', vs: '2' }) },
  { id: 'override', label: L('Überschriebene Methode', 'Overridden method'), values: val({ mode: 'vererbung', vf: 'tiere', vk: '3', vm: '0', vs: '1' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
