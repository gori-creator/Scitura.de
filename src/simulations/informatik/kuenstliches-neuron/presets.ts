import { txt as L } from './data';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'light', label: L('Flurlicht: das bremsende Gewicht finden', 'Hall light: find the weight that holds back'), values: val({ mode: 'neuron', sz: 'licht', in: '111', w1: 1, w2: 1, w3: 0, ws: 2 }) },
  { id: 'light-done', label: L('Flurlicht: fertig eingestellt', 'Hall light: ready-made setting'), values: val({ mode: 'neuron', sz: 'licht', in: '110', w1: 1, w2: 1, w3: -1, ws: 2 }) },
  { id: 'umbrella', label: L('Regenschirm selbst einstellen', 'Set the umbrella neuron yourself'), values: val({ mode: 'neuron', sz: 'schirm', in: '100', w1: 0, w2: 0, w3: 0, ws: 1 }) },
  { id: 'vote', label: L('Abstimmung: Mehrheit entscheidet', 'Vote: the majority decides'), values: val({ mode: 'neuron', sz: 'stimmen', in: '101', w1: 1, w2: 1, w3: 1, ws: 2 }) },
  { id: 'line-and', label: L('Trenngerade für UND finden', 'Find the line for AND'), values: val({ mode: 'gerade', sg: 'und', g1: 1, g2: 1, gs: 0.5, pt: '1' }) },
  { id: 'line-tomato', label: L('Reife Tomaten abtrennen', 'Separate ripe tomatoes'), values: val({ mode: 'gerade', sg: 'tomaten', g1: 1, g2: 0, gs: 0.4, pt: '9' }) },
  { id: 'line-xor', label: L('XOR: Schaffst du es mit einer Geraden?', 'XOR: can you do it with one line?'), values: val({ mode: 'gerade', sg: 'xor', g1: 1, g2: 1, gs: 0.5, pt: '3' }) },
  { id: 'learn-and', label: L('UND lernen, Schritt für Schritt', 'Learning AND, step by step'), values: val({ mode: 'lernen', sg: 'und', lr: '0.5', sv: 'null', st: '0' }) },
  { id: 'learn-tomato', label: L('Tomaten lernen, ungünstiger Start', 'Learning tomatoes, poor start'), values: val({ mode: 'lernen', sg: 'tomaten', lr: '0.5', sv: 'schief', st: '0' }) },
  { id: 'learn-slow', label: L('Kleine Lernrate: viele Runden', 'Small rate: many rounds'), values: val({ mode: 'lernen', sg: 'und', lr: '0.1', sv: 'schief', st: '999' }) },
  { id: 'learn-xor', label: L('XOR lernen: im Kreis', 'Learning XOR: in circles'), values: val({ mode: 'lernen', sg: 'xor', lr: '0.5', sv: 'null', st: '999' }) },
  { id: 'net', label: L('Drei Neuronen schaffen XOR', 'Three neurons can do XOR'), values: val({ mode: 'netz', nt: 'xor', nx: '10' }) },
  { id: 'net-same', label: L('Drei Neuronen: beide gleich', 'Three neurons: both equal'), values: val({ mode: 'netz', nt: 'gleich', nx: '00' }) },
  { id: 'curve-sigmoid', label: L('Sigmoid statt Stufe', 'Sigmoid instead of a step'), values: val({ mode: 'kurve', ak: 'sigmoid', z: 1 }) },
  { id: 'curve-relu', label: L('ReLU', 'ReLU'), values: val({ mode: 'kurve', ak: 'relu', z: 2 }) },
  { id: 'practice', label: L('Üben: Neuron selbst einstellen', 'Practice: set a neuron yourself'), values: val({ mode: 'ueben', qn: 6, qa: '' }) },
];
