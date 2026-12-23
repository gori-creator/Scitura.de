import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'pack', label: L('Nummer auf einer Packung', 'Number on a packet'), values: val({ mode: 'ziffer', nk: 'ean', nr: '401234567890', pg: '' }) },
  { id: 'book', label: L('Buch mit 13 Ziffern', 'Book with 13 digits'), values: val({ mode: 'ziffer', nk: 'ean', nr: '978316148410', pg: '' }) },
  { id: 'old', label: L('Altes Buch mit X am Ende', 'Old book ending in X'), values: val({ mode: 'ziffer', nk: 'isbn', ni: '316148410', pg: '' }) },
  { id: 'slip', label: L('Eine Ziffer falsch getippt', 'One digit typed wrong'), values: val({ mode: 'fehler', nk: 'ean', nr: '401234567890', fa: 'aendern', fd: '4012845678901' }) },
  { id: 'five', label: L('Vertauscht und nicht bemerkt', 'Swapped and not noticed'), values: val({ mode: 'fehler', nk: 'ean', nr: '400161234567', fa: 'tauschen', fd: '4006112345677' }) },
  { id: 'eleven', label: L('Alte Buchnummer: Tauschen fällt auf', 'Old book number: swaps stand out'), values: val({ mode: 'fehler', nk: 'isbn', ni: '316148410', fa: 'tauschen', fd: '' }) },
  { id: 'pair', label: L('Zwei Fehler gleichen sich aus', 'Two errors cancel out'), values: val({ mode: 'fehler', nk: 'ean', nr: '401234567890', fa: 'aendern', fd: '5015345678901' }) },
  { id: 'bars', label: L('Eine Ziffer in Strichen', 'One digit in bars'), values: val({ mode: 'strich', nr: '401234567890', si: '3', sb: '' }) },
  { id: 'first', label: L('Die versteckte erste Ziffer', 'The hidden first digit'), values: val({ mode: 'strich', nr: '401234567890', si: '0', sb: '' }) },
  { id: 'stain', label: L('QR-Code mit zwei Flecken', 'QR code with two stains'), values: val({ mode: 'qr', qt: 'Schule', ql: 'M', qp: 'Zb', qc: false }) },
  { id: 'much', label: L('Zu viele Flecken', 'Too many stains'), values: val({ mode: 'qr', qt: 'Schule', ql: 'L', qp: 'Zbu', qc: false }) },
  { id: 'more', label: L('Dieselben Flecken, mehr Korrektur', 'The same stains, more correction'), values: val({ mode: 'qr', qt: 'Schule', ql: 'H', qp: 'Zbu', qc: false }) },
  { id: 'areas', label: L('Wo steckt der Text?', 'Where is the text?'), values: val({ mode: 'qr', qt: 'Schule', ql: 'H', qp: '', qc: true }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
