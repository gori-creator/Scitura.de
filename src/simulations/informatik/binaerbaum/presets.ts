import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'search', label: L('35 suchen', 'Search for 35'), values: val({ mode: 'suchen', bv: '50 30 70 20 40 60 80 35', sx: 35, ss: '0' }) },
  { id: 'search-missing', label: L('Ein Wert, der fehlt', 'A value that is missing'), values: val({ mode: 'suchen', bv: '50 30 70 20 40 60 80 35', sx: 65, ss: '0' }) },
  { id: 'insert', label: L('Werte einfügen', 'Insert values'), values: val({ mode: 'einfuegen', bv: '50 30 70 20 40 60 80 35', en: '1' }) },
  { id: 'insert-sorted', label: L('Sortiert einfügen', 'Insert in sorted order'), values: val({ mode: 'einfuegen', bv: '10 20 30 40 50', en: '1' }) },
  { id: 'delete', label: L('Werte löschen', 'Delete values'), values: val({ mode: 'loeschen', bv: '50 30 70 20 40 60 80 35', ld: '', lx: '', lf: '0' }) },
  { id: 'delete-root', label: L('Die Wurzel löschen', 'Delete the root'), values: val({ mode: 'loeschen', bv: '50 30 70 20 40 60 80 35', ld: '', lx: '50', lf: '0' }) },
  { id: 'inorder', label: L('Inorder', 'Inorder'), values: val({ mode: 'durchlauf', dt: 'suchbaum', da: 'in', ds: '0' }) },
  { id: 'preorder', label: L('Preorder', 'Preorder'), values: val({ mode: 'durchlauf', dt: 'suchbaum', da: 'pre', ds: '0' }) },
  { id: 'postorder', label: L('Postorder', 'Postorder'), values: val({ mode: 'durchlauf', dt: 'suchbaum', da: 'post', ds: '0' }) },
  { id: 'calculation', label: L('Rechnung als Baum', 'Calculation as a tree'), values: val({ mode: 'durchlauf', dt: 'rechnung', da: 'post', ds: '0' }) },
  { id: 'flat', label: L('So flach wie möglich', 'As flat as possible'), values: val({ mode: 'hoehe', fz: 'flach', fo: '' }) },
  { id: 'chain', label: L('Der Baum wird zur Kette', 'The tree becomes a chain'), values: val({ mode: 'hoehe', fz: 'kette', fo: '' }) },
  { id: 'compare', label: L('Suchen in 1023 Werten', 'Searching 1023 values'), values: val({ mode: 'vergleich', vw: 'suchen', vn: '1023', vg: '' }) },
  { id: 'compare-mix', label: L('Einfügen und suchen', 'Insert and search'), values: val({ mode: 'vergleich', vw: 'wechsel', vn: '1023', vg: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
