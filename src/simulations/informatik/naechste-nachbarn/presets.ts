/** Beispiele im Menü. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'obst', label: L('Obst: drei Nachbarn stimmen ab', 'Fruit: three neighbours vote'), values: val({ mode: 'finden', ds: 'obst', om: 190, od: 8, k: 3, mt: 'e', st: '99' }) },
  { id: 'sieben', label: L('Sieben statt drei: andere Antwort', 'Seven instead of three: a different answer'), values: val({ mode: 'finden', ds: 'obst', om: 190, od: 8, k: 7, mt: 'e', st: '99' }) },
  { id: 'gleich', label: L('Gleichstand: wer entscheidet?', 'A tie: who decides?'), values: val({ mode: 'finden', ds: 'obst', om: 190, od: 8, k: 4, mt: 'e', st: '99' }) },
  { id: 'schritte', label: L('Schritt für Schritt rechnen', 'Calculate step by step'), values: val({ mode: 'finden', ds: 'obst', om: 100, od: 6, k: 3, mt: 'e', st: '2' }) },
  { id: 'buecher', label: L('Bücher sortieren', 'Sorting books'), values: val({ mode: 'finden', ds: 'buch', bh: 24.8, bs: 312, k: 5, mt: 'e', st: '99' }) },
  { id: 'k1', label: L('k = 1 folgt dem Ausreißer', 'k = 1 follows the outlier'), values: val({ mode: 'k', ds: 'obst', k: 1 }) },
  { id: 'kpassend', label: L('Ein passendes k', 'A suitable k'), values: val({ mode: 'k', ds: 'obst', k: 5 }) },
  { id: 'kalle', label: L('k = alle Beispiele', 'k = all examples'), values: val({ mode: 'k', ds: 'obst', k: 25 }) },
  { id: 'grenze', label: L('Grenze selbst verändern', 'Change the boundary yourself'), values: val({ mode: 'grenze', ds: 'obst', k: 3, wz: 'mv', pk: '' }) },
  { id: 'gramm', label: L('Gramm, Kilogramm, normiert', 'Grams, kilograms, normalised'), values: val({ mode: 'abstand', om: 195, od: 6, k: 3, sc: 'g', mt: 'e' }) },
  { id: 'raute', label: L('Raute: Manhattan-Abstand', 'Diamond: Manhattan distance'), values: val({ mode: 'abstand', om: 150, od: 6.8, k: 5, sc: 'n', mt: 'm' }) },
  { id: 'aufwand', label: L('Eine Million Beispiele', 'One million examples'), values: val({ mode: 'alltag', al: 'aufwand', an: '1000000', aq: '100' }) },
  { id: 'tipp', label: L('Film-Empfehlung', 'Film recommendation'), values: val({ mode: 'alltag', al: 'tipp', rt: '524000', kk: 3 }) },
  { id: 'irrtum', label: L('„Größeres k ist immer besser“', '“A larger k is always better”'), values: val({ mode: 'irrtum', ir: 1 }) },
  { id: 'ueben', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
