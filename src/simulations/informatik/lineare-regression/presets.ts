const L = (de: string, en: string) => ({ de, en });

/** Alle Werte jedes Beispiels, damit nichts vom vorigen Zustand übrig bleibt. */
const val = <const T>(values: T): T => values;

const err = (ds: string, m: number, b: number, sq: boolean, best: boolean) => val({ mode: 'fehler', ds, m, b, sq, best });
const gd = (ds: string, lr: number, st: string, zen = true, w0 = 0, c0 = 0) => val({ mode: 'abstieg', ds, lr, st, zen, w0, c0 });

export const PRESETS = [
  { id: 'start', label: L('Eiskugeln: stelle die Gerade selbst ein', 'Scoops: set the line yourself'), values: err('eis', 3, 20, true, false) },
  { id: 'many', label: L('Irrtum: viele Punkte treffen', 'Misconception: hit many points'), values: err('eis', 10, -100, true, true) },
  { id: 'best', label: L('Die beste Gerade: Fehler trotzdem nicht 0', 'The best line: error still not 0'), values: err('eis', 5.2, -21, true, true) },
  { id: 'descent', label: L('Gradientenabstieg: die ersten Schritte', 'Gradient descent: the first steps'), values: gd('eis', 0.3, '2') },
  { id: 'descent-end', label: L('Abstieg bis fast ganz unten', 'Descent almost to the bottom'), values: gd('blume', 0.6, '30') },
  { id: 'uncentred', label: L('Ohne Zentrieren: schmales Tal', 'Without centring: narrow valley'), values: gd('eis', 0.15, '30', false) },
  { id: 'rates', label: L('Drei Lernraten im Vergleich', 'Three learning rates compared'), values: val({ mode: 'rate', ds: 'eis', r1: 0.05, r2: 0.6, r3: 1.05, zen: true, w0: 0, c0: 0 }) },
  { id: 'rates-big', label: L('Irrtum: größere Schritte sind schneller', 'Misconception: bigger steps are faster'), values: val({ mode: 'rate', ds: 'rad', r1: 0.2, r2: 0.55, r3: 0.95, zen: true, w0: 0, c0: 0 }) },
  { id: 'inside', label: L('Vorhersage im Datenbereich', 'Prediction inside the data'), values: val({ mode: 'vorhersage', fall: 'bereich', ds: 'eis', xv: 23 }) },
  { id: 'outside', label: L('Irrtum: die Gerade gilt überall', 'Misconception: the line holds everywhere'), values: val({ mode: 'vorhersage', fall: 'bereich', ds: 'eis', xv: 0 }) },
  { id: 'outlier', label: L('Ein Ausreißer zieht die Gerade', 'An outlier pulls the line'), values: val({ mode: 'vorhersage', fall: 'ausreisser', ds: 'eis', ox: 28, oy: 40, mit: true }) },
  { id: 'cause', label: L('Zusammenhang ist keine Ursache', 'Correlation is not causation'), values: val({ mode: 'vorhersage', fall: 'ursache', gem: true }) },
  { id: 'curve', label: L('Krumme Daten: Grad 1, 2 und 8', 'Curved data: degree 1, 2 and 8'), values: val({ mode: 'kurve', kd: 'giessen', hg: 8, test: true }) },
  { id: 'curve-brake', label: L('Bremsweg: Überanpassung', 'Braking distance: overfitting'), values: val({ mode: 'kurve', kd: 'brems', hg: 8, test: true }) },
  { id: 'curve-train', label: L('Irrtum: nur auf Trainingsdaten schauen', 'Misconception: judging by training data only'), values: val({ mode: 'kurve', kd: 'strom', hg: 8, test: false }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
