/** Beispiele: je Ansicht ein typischer Fall und eine Falle. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;
export const PRESETS = [
  { id: 'field', label: L('Ein Feld: Attributwert', 'One field: attribute value'), values: val({ mode: 'karte', kt: 'buecher', kw: 'wert', kr: 3, kc: 4 }) },
  { id: 'row', label: L('Eine Zeile: Datensatz', 'One row: record'), values: val({ mode: 'karte', kt: 'tiere', kw: 'datensatz', kr: 5, kc: 2 }) },
  { id: 'column', label: L('Eine Spalte: Attribut', 'One column: attribute'), values: val({ mode: 'karte', kt: 'raeder', kw: 'attribut', kr: 1, kc: 2 }) },
  { id: 'simple', label: L('Suchen: neuer als 2010', 'Search: newer than 2010'), values: val({ mode: 'suche', fd: 'buecher', fa: 3, fo: 'gt', fw: '2010', fv: 'aus', fh: false, fr: 1 }) },
  { id: 'and', label: L('Suchen mit UND', 'Search with AND'), values: val({ mode: 'suche', fd: 'buecher', fa: 3, fo: 'gt', fw: '2010', fv: 'und', fb: 5, fp: 'eq', fx: 'ja', fh: false, fr: 5 }) },
  { id: 'or', label: L('Suchen mit ODER', 'Search with OR'), values: val({ mode: 'suche', fd: 'buecher', fa: 3, fo: 'gt', fw: '2010', fv: 'oder', fb: 5, fp: 'eq', fx: 'ja', fh: false, fr: 4 }) },
  { id: 'filter', label: L('Filtern: Räder mit Licht', 'Filter: bikes with lights'), values: val({ mode: 'suche', fd: 'raeder', fa: 5, fo: 'eq', fw: 'ja', fv: 'aus', fh: true, fr: 1 }) },
  { id: 'pages', label: L('Sortieren nach Seiten', 'Sort by pages'), values: val({ mode: 'sortieren', sd: 'buecher', sa: 4, sr: 'auf', sb: 0, st: false, sz: 8 }) },
  { id: 'text', label: L('Zahlen als Text sortiert', 'Numbers sorted as text'), values: val({ mode: 'sortieren', sd: 'buecher', sa: 4, sr: 'auf', sb: 0, st: true, sz: 8 }) },
  { id: 'ties', label: L('Gleichstand: zweites Attribut', 'Ties: second attribute'), values: val({ mode: 'sortieren', sd: 'tiere', sa: 3, sr: 'auf', sb: 2, st: false, sz: 7 }) },
  { id: 'name', label: L('Name als Schlüssel?', 'Name as a key?'), values: val({ mode: 'schluessel', yk: '23', yn: 0 }) },
  { id: 'lucky', label: L('Zufällig eindeutig', 'Unique by chance'), values: val({ mode: 'schluessel', yk: '234', yn: 0 }) },
  { id: 'number', label: L('Nummer als Schlüssel', 'Number as a key'), values: val({ mode: 'schluessel', yk: '1', yn: 2 }) },
  { id: 'conflict', label: L('Widerspruch nach dem Umzug', 'Contradiction after moving house'), values: val({ mode: 'redundanz', rb: 'ausleihe', rt: 'eine', rc: '1', rr: 1 }) },
  { id: 'two', label: L('Zwei Tabellen: eine Änderung', 'Two tables: one change'), values: val({ mode: 'redundanz', rb: 'ausleihe', rt: 'zwei', rc: '', rr: 3 }) },
  { id: 'practice', label: L('Üben: UND und ODER', 'Practice: AND and OR'), values: val({ mode: 'ueben', qn: 7, qa: '' }) },
];
