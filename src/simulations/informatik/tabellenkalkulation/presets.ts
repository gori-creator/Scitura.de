/** Voreinstellungen (Beispiele) für jede Ansicht. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;

export const PRESETS = [
  { id: 'kiosk', label: L('Kiosk: Betrag je Zeile', 'Kiosk: amount per row'), values: val({ mode: 'tabelle', ts: 'kiosk', tz: 'D2', ta: '' }) },
  { id: 'total', label: L('Kiosk: Summe', 'Kiosk: total'), values: val({ mode: 'tabelle', ts: 'kiosk', tz: 'D6', ta: '' }) },
  { id: 'jump', label: L('Weitsprung: bester Sprung', 'Long jump: best jump'), values: val({ mode: 'tabelle', ts: 'sport', tz: 'E2', ta: '' }) },
  { id: 'week', label: L('Wetter: Mittelwert', 'Weather: mean'), values: val({ mode: 'tabelle', ts: 'wetter', tz: 'E1', ta: '' }) },
  { id: 'move', label: L('Bezug wandert mit', 'Reference moves along'), values: val({ mode: 'kopieren', kf: 'kiosk', kd: 'frei', kz: 'D4', kv: false }) },
  { id: 'broken', label: L('Rabatt: Es fehlt ein $', 'Discount: a $ is missing'), values: val({ mode: 'kopieren', kf: 'rabatt', kd: 'frei', kz: 'C3', kv: true }) },
  { id: 'fixed', label: L('Rabatt: Zelle festgehalten', 'Discount: cell fixed'), values: val({ mode: 'kopieren', kf: 'rabatt', kd: 'beide', kz: 'C3', kv: true }) },
  { id: 'times', label: L('Einmaleins mit einer Formel', 'Times table with one formula'), values: val({ mode: 'kopieren', kf: 'reihe', kd: 'zeile', kz: 'D4', kv: true }) },
  { id: 'write', label: L('Eigene Formel: Summe', 'Own formula: total'), values: val({ mode: 'schreiben', wn: 2, wt: '' }) },
  { id: 'edge', label: L('WENN: genau auf der Grenze', 'IF: exactly on the limit'), values: val({ mode: 'wenn', is: 'punkte', io: 'ge', ig: 50, iz: 3 }) },
  { id: 'postage', label: L('WENN: Versandkosten', 'IF: postage'), values: val({ mode: 'wenn', is: 'versand', io: 'ge', ig: 30, iz: 5 }) },
  { id: 'flow', label: L('Datenfluss: Versand', 'Data flow: postage'), values: val({ mode: 'fluss', ff: 'versand', fs: 0 }) },
  { id: 'own', label: L('Datenfluss: eigene Formel', 'Data flow: own formula'), values: val({ mode: 'fluss', ff: 'eigen', fe: '=(B2+B3)*C4', fs: 0 }) },
  { id: 'pie', label: L('Kreis: Anteile', 'Pie: shares'), values: val({ mode: 'diagramm', dd: 'geld', da: 'kreis', dc: '', dn: true, di: 1, dw: 8 }) },
  { id: 'cut', label: L('Säulen mit abgeschnittener Achse', 'Columns with a cut axis'), values: val({ mode: 'diagramm', dd: 'buecher', da: 'saeulen', dc: '', dn: false, di: 1, dw: 24 }) },
  { id: 'practice', label: L('Üben: feste Bezüge', 'Practice: fixed references'), values: val({ mode: 'ueben', qn: 7, qa: '' }) },
];
