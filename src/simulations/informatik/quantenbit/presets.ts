import { txt as L } from './data';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'half', label: L('Qubit mit 75 % für 0 und 25 % für 1', 'Qubit with 75 % for 0 and 25 % for 1'), values: val({ mode: 'bit', w: 30, cb: false }) },
  { id: 'fifty', label: L('Gleiche Chancen: 45°', 'Equal chances: 45°'), values: val({ mode: 'bit', w: 45, cb: false }) },
  { id: 'sign', label: L('Vorzeichen: −45° hat dieselben Wahrscheinlichkeiten', 'Sign: −45° has the same probabilities'), values: val({ mode: 'bit', w: -45, cb: false }) },
  { id: 'sure', label: L('Sicher 1: Pfeil bei 90°', 'Certainly 1: arrow at 90°'), values: val({ mode: 'bit', w: 90, cb: true }) },
  { id: 'once', label: L('Einmal messen, dann ist der Zustand neu', 'Measure once, then the state is new'), values: val({ mode: 'messen', w: 45, mk: 1, sn: 3, n: '100' }) },
  { id: 'repeat', label: L('Fünfmal dasselbe Qubit messen', 'Measure the same qubit five times'), values: val({ mode: 'messen', w: 45, mk: 5, sn: 6, n: '100' }) },
  { id: 'many', label: L('10 000 Messungen nähern sich 25 %', '10,000 measurements approach 25 %'), values: val({ mode: 'messen', w: 30, mk: 0, sn: 1, n: '10000' }) },
  { id: 'hh', label: L('H zweimal: Interferenz', 'H twice: interference'), values: val({ mode: 'gatter', gw: 0, gc: 'HH', gs: '' }) },
  { id: 'hzh', label: L('H, Z, H wirkt wie X', 'H, Z, H acts like X'), values: val({ mode: 'gatter', gw: 0, gc: 'HZH', gs: '' }) },
  { id: 'hz', label: L('Z ändert keine Wahrscheinlichkeit, H danach schon', 'Z changes no probability, H afterwards does'), values: val({ mode: 'gatter', gw: 0, gc: 'HZ', gs: '' }) },
  { id: 'bell', label: L('Verschränkung: H und CNOT', 'Entanglement: H and CNOT'), values: val({ mode: 'zwei', zs: 'HC', zm: false, zc: true, sn: 2 }) },
  { id: 'product', label: L('Ohne CNOT: ein Produktzustand', 'Without CNOT: a product state'), values: val({ mode: 'zwei', zs: 'Hh', zm: false, zc: true, sn: 2 }) },
  { id: 'measured', label: L('Verschränktes Paar messen', 'Measure an entangled pair'), values: val({ mode: 'zwei', zs: 'HC', zm: true, zc: false, sn: 5 }) },
  { id: 'amps', label: L('30 Qubits: eine Milliarde Amplituden', '30 qubits: a billion amplitudes'), values: val({ mode: 'kann', kt: 'amp', nq: 30 }) },
  { id: 'search', label: L('Suche unter einer Million Einträgen', 'Search among a million entries'), values: val({ mode: 'kann', kt: 'such', ne: 6 }) },
  { id: 'noise', label: L('Störungen: 1 % Fehler je Gatter', 'Noise: 1 % error per gate'), values: val({ mode: 'kann', kt: 'stoer', sp: '1', sm: 100 }) },
  { id: 'suit', label: L('Wofür taugt ein Quantencomputer?', 'What is a quantum computer good for?'), values: val({ mode: 'kann', kt: 'eignung' }) },
  { id: 'myth', label: L('Irrtum: Nur unbekannt?', 'Misconception: just unknown?'), values: val({ mode: 'irrtum', ir: 2 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
