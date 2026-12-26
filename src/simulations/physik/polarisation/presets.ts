/** Beispiele; Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'malus', label: L('Zwei Filter, 60°', 'Two filters, 60°'), values: val({ mode: 'pol', th1: 0, th2: 60, mitte: false, real: false }) },
  { id: 'gekreuzt', label: L('Gekreuzte Filter', 'Crossed filters'), values: val({ mode: 'pol', th1: 0, th2: 90, mitte: false, real: false }) },
  { id: 'drei', label: L('Drittes Filter dazwischen', 'Third filter in between'), values: val({ mode: 'pol', th1: 0, th2: 90, mitte: true, th3: 45, dg: 'mitte', real: false }) },
  { id: 'amplitude', label: L('45°: halbe Intensität, nicht halbe Amplitude', '45°: half the intensity, not half the amplitude'), values: val({ mode: 'pol', th1: 0, th2: 45, mitte: false, real: false }) },
  { id: 'real', label: L('Reale Folien gekreuzt: ein Rest bleibt', 'Real films crossed: a remainder stays'), values: val({ mode: 'pol', th1: 0, th2: 90, mitte: false, real: true }) },
  { id: 'glas', label: L('Luft → Glas', 'Air → glass'), values: val({ mode: 'huygens', alpha: 40, n: 1.5 }) },
  { id: 'total', label: L('Glas → Luft: Totalreflexion', 'Glass → air: total internal reflection'), values: val({ mode: 'huygens', alpha: 50, n: 0.65 }) },
  { id: 'seil', label: L('Seilwelle durch einen Spalt', 'Rope wave through a slit'), values: val({ mode: 'welle', wt: 'quer', wpol: false, wf: 30 }) },
  { id: 'unpol', label: L('Unpolarisiertes Licht am Filter', 'Unpolarised light at a filter'), values: val({ mode: 'welle', wt: 'quer', wpol: true, wf: 90 }) },
  { id: 'schall', label: L('Schall lässt sich nicht polarisieren', 'Sound cannot be polarised'), values: val({ mode: 'welle', wt: 'laengs', wf: 0 }) },
  { id: 'see', label: L('Spiegelung auf dem See', 'Reflection on a lake'), values: val({ mode: 'spiegel', ra: 53, stoff: 'wasser', brille: false }) },
  { id: 'brille', label: L('Polfilterbrille beim Brewster-Winkel', 'Polarising glasses at Brewster’s angle'), values: val({ mode: 'spiegel', ra: 53, stoff: 'wasser', brille: true, gl: 'pol' }) },
  { id: 'grau', label: L('Zum Vergleich: nur graue Brille', 'For comparison: grey glasses only'), values: val({ mode: 'spiegel', ra: 53, stoff: 'wasser', brille: true, gl: 'grau' }) },
  { id: 'schaufenster', label: L('Schaufenster, flacher Blick', 'Shop window, grazing view'), values: val({ mode: 'spiegel', ra: 80, stoff: 'glas', brille: true, gl: 'pol' }) },
  { id: 'lcdAus', label: L('LCD: ohne Spannung hell', 'LCD: bright without voltage'), values: val({ mode: 'lcd', u: 0, ziffer: 4 }) },
  { id: 'lcdAn', label: L('LCD: volle Spannung', 'LCD: full voltage'), values: val({ mode: 'lcd', u: 100, ziffer: 7 }) },
  { id: 'himmel', label: L('Himmel 90° neben der Sonne', 'Sky 90° from the sun'), values: val({ mode: 'himmel', hs: 90, hon: true, hf: 90 }) },
  { id: 'sonne', label: L('Himmel nahe der Sonne', 'Sky near the sun'), values: val({ mode: 'himmel', hs: 20, hon: true, hf: 90 }) },
  { id: 'kino', label: L('3D-Kino, Kopf gerade', '3D cinema, head straight'), values: val({ mode: 'kino', kt: 0, kb: true }) },
  { id: 'kopf', label: L('3D-Kino, Kopf schief', '3D cinema, head tilted'), values: val({ mode: 'kino', kt: 30, kb: true }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
