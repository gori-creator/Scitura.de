import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'both', label: L('Stapel und Schlange', 'Stack and queue'), values: val({ mode: 'grund', gm: 'hhh' }) },
  { id: 'yard', label: L('Wagen ordnen', 'Order the wagons'), values: val({ mode: 'rangieren', rt: '2 4 3 1', rm: '' }) },
  { id: 'yard-no', label: L('Geht das überhaupt?', 'Is that possible at all?'), values: val({ mode: 'rangieren', rt: '3 1 2', rm: '' }) },
  { id: 'brackets', label: L('Klammern prüfen', 'Check brackets'), values: val({ mode: 'klammern', kt: '(a + [b · c])', ks: '0' }) },
  { id: 'crossed', label: L('Klammern über Kreuz', 'Crossed brackets'), values: val({ mode: 'klammern', kt: '(a + [b · c)]', ks: '0' }) },
  { id: 'open', label: L('Klammer vergessen', 'Forgotten bracket'), values: val({ mode: 'klammern', kt: '((a + b) · c', ks: '0' }) },
  { id: 'undo', label: L('Rückgängig ausprobieren', 'Try out undo'), values: val({ mode: 'undo', uo: 'frei', um: '' }) },
  { id: 'undo-first', label: L('Erste Form ersetzen', 'Replace the first shape'), values: val({ mode: 'undo', uo: 'erste', um: '' }) },
  { id: 'printer', label: L('Drucker mit Schlange', 'Printer with a queue'), values: val({ mode: 'drucker', dr: 'schlange', ds: '0' }) },
  { id: 'printer-stack', label: L('Drucker mit Stapel', 'Printer with a stack'), values: val({ mode: 'drucker', dr: 'stapel', ds: '0' }) },
  { id: 'array-stack', label: L('Stapel im Feld', 'Stack in an array'), values: val({ mode: 'umsetzung', ib: 'stapelfeld', im: 'hhh', io: 'put' }) },
  { id: 'ring', label: L('Schlange als Ring', 'Queue as a ring'), values: val({ mode: 'umsetzung', ib: 'ring', im: 'hhhhhttt', io: 'put' }) },
  { id: 'list-queue', label: L('Schlange als Liste', 'Queue as a list'), values: val({ mode: 'umsetzung', ib: 'schlangeliste', im: 'hhh', io: 'put' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
