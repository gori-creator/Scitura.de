import { txt as L } from './data';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'forward', label: L('Kekse: Weg durch das trainierte Netz', 'Cookies: path through the trained network'), values: val({ mode: 'vor', ds: 'kekse', n1: 4, n2: 0, vt: 'fertig', px: 0.65, py: 0.4, sel: '0.0' }) },
  { id: 'forward-start', label: L('Dasselbe Netz ohne Training', 'The same network without training'), values: val({ mode: 'vor', ds: 'kekse', n1: 4, n2: 0, vt: 'start', px: 0.65, py: 0.4, sel: '1.0' }) },
  { id: 'forward-two', label: L('Zwei versteckte Schichten durchrechnen', 'Work through two hidden layers'), values: val({ mode: 'vor', ds: 'ufer', n1: 3, n2: 2, vt: 'fertig', px: 0.2, py: 0.6, sel: '2.0' }) },
  { id: 'train', label: L('Kekse: Training starten', 'Cookies: start training'), values: val({ mode: 'training', ds: 'kekse', n1: 4, n2: 0, ak: 'tanh', lr: '1', sd: 1, ep: '0' }) },
  { id: 'train-line', label: L('Kekse ohne versteckte Schicht', 'Cookies without a hidden layer'), values: val({ mode: 'training', ds: 'kekse', n1: 0, n2: 0, ak: 'tanh', lr: '1', sd: 1, ep: '300' }) },
  { id: 'train-tomato', label: L('Tomaten ohne versteckte Schicht', 'Tomatoes without a hidden layer'), values: val({ mode: 'training', ds: 'tomaten', n1: 0, n2: 0, ak: 'tanh', lr: '1', sd: 1, ep: '30' }) },
  { id: 'train-river', label: L('Flussufer: kurvige Grenze', 'River bank: winding border'), values: val({ mode: 'training', ds: 'ufer', n1: 4, n2: 0, ak: 'tanh', lr: '1', sd: 1, ep: '300' }) },
  { id: 'train-jump', label: L('Lernrate 30: Das Training bleibt hängen', 'Rate 30: training gets stuck'), values: val({ mode: 'training', ds: 'kekse', n1: 4, n2: 0, ak: 'tanh', lr: '30', sd: 1, ep: '100' }) },
  { id: 'weight', label: L('Ein Gewicht: bergab ins tiefste Tal', 'One weight: downhill into the deepest valley'), values: val({ mode: 'gewicht', gw: 1, gl: '10', gs: '0' }) },
  { id: 'weight-stuck', label: L('Ein Gewicht: im falschen Tal', 'One weight: in the wrong valley'), values: val({ mode: 'gewicht', gw: -1, gl: '10', gs: '30' }) },
  { id: 'weight-jump', label: L('Ein Gewicht: zu große Schritte', 'One weight: steps too large'), values: val({ mode: 'gewicht', gw: 1, gl: '100', gs: '10' }) },
  { id: 'trial-neurons', label: L('Versuch: Wie viele Neuronen?', 'Trial: how many neurons?'), values: val({ mode: 'versuch', ds: 'kekse', hy: 'n1', hs: '2' }) },
  { id: 'trial-rate', label: L('Versuch: Welche Lernrate?', 'Trial: which learning rate?'), values: val({ mode: 'versuch', ds: 'kekse', hy: 'rate', hs: '5' }) },
  { id: 'trial-seed', label: L('Versuch: Andere Startgewichte', 'Trial: other starting weights'), values: val({ mode: 'versuch', ds: 'socken', hy: 'seed', hs: '0' }) },
  { id: 'over', label: L('Zwei Netze nach 1000 Epochen', 'Two networks after 1000 epochs'), values: val({ mode: 'ueber', ep: '1000' }) },
  { id: 'early', label: L('Zwei Netze nach 30 Epochen', 'Two networks after 30 epochs'), values: val({ mode: 'ueber', ep: '30' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
