import { txt as L } from './data';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;
const click = { mode: 'klick', bd: '', sp: '', v1: 'e', v2: 'e', vk: 'und', so: 0, ab: false } as const;

export const PRESETS = [
  { id: 'click', label: L('Tabelle Bücher: tippe eine Zelle an', 'Table of books: tap a cell'), values: val({ ...click, tb: 'buch' }) },
  { id: 'click-and', label: L('Krimis nach 2008', 'Crime books after 2008'), values: val({ ...click, tb: 'buch', bd: '1345', v2: 'g' }) },
  { id: 'click-or', label: L('Krimis oder Fantasy', 'Crime or fantasy'), values: val({ ...click, tb: 'buch', bd: '1323', vk: 'oder' }) },
  { id: 'click-never', label: L('Krimi und Fantasy zugleich?', 'Crime and fantasy at once?'), values: val({ ...click, tb: 'buch', bd: '1323' }) },
  { id: 'click-cols', label: L('Nur Name und Gewicht, nach Gewicht sortiert', 'Only name and weight, sorted by weight'), values: val({ ...click, tb: 'tier', sp: '135', so: 4, ab: true }) },
  { id: 'type', label: L('Krimis nach 2010, Schritt für Schritt', 'Crime books after 2010, step by step'), values: val({ mode: 'tippen', bs: 's1', sq: '', st: '1' }) },
  { id: 'type-order', label: L('Die drei dicksten Bücher', 'The three thickest books'), values: val({ mode: 'tippen', bs: 's2', sq: '', st: '1' }) },
  { id: 'type-three', label: L('Drei Tabellen: Wer hat was geliehen?', 'Three tables: who borrowed what?'), values: val({ mode: 'tippen', bs: 's5', sq: '', st: '1' }) },
  { id: 'type-null', label: L('Tiere ohne Gehege', 'Animals without an enclosure'), values: val({ mode: 'tippen', bs: 's7', sq: '', st: '1' }) },
  { id: 'type-error', label: L('Abfrage mit Fehler', 'Query with a mistake'), values: val({ mode: 'tippen', bs: 's1', sq: 'SELECT titel FORM buch', st: '1' }) },
  { id: 'join', label: L('Verbund: Tiere und Gehege', 'Join: animals and enclosures'), values: val({ mode: 'verbund', vb: 'zoo', kp: 'on', st: '1' }) },
  { id: 'join-cross', label: L('Kreuzprodukt: jede Zeile mit jeder', 'Cross product: every row with every row'), values: val({ mode: 'verbund', vb: 'leser', kp: 'cross', st: '10' }) },
  { id: 'group', label: L('Bücher je Art zählen', 'Count books per genre'), values: val({ mode: 'gruppe', gp: 'art', fn: 'count', hv: 0, gw: '1' }) },
  { id: 'group-avg', label: L('Durchschnittsgewicht je Tierart', 'Average weight per species'), values: val({ mode: 'gruppe', gp: 'tierart', fn: 'avg', hv: 0, gw: '3' }) },
  { id: 'group-having', label: L('Nur Jahre mit mindestens zwei Büchern', 'Only years with at least two books'), values: val({ mode: 'gruppe', gp: 'jahr', fn: 'count', hv: 2, gw: '1' }) },
  { id: 'algebra', label: L('Selektion und Projektion', 'Selection and projection'), values: val({ mode: 'algebra', al: 'a1', rf: 'spaet', kn: 'w0' }) },
  { id: 'algebra-early', label: L('Erst filtern, dann verbinden', 'Filter first, then join'), values: val({ mode: 'algebra', al: 'a2', rf: 'frueh', kn: 'w0' }) },
  { id: 'practice', label: L('Üben: SQL selbst schreiben', 'Practice: write SQL yourself'), values: val({ mode: 'ueben', qn: 5, qa: '' }) },
];
