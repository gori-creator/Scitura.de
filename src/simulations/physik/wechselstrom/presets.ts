import { txt as L } from './concepts';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'gen', label: L('Generator: Û ≈ 126 V', 'Generator: Û ≈ 126 V'), values: val({ mode: 'erzeugen', n: 200, b: 200, fa: 100, fg: 50, th: 90 }) },
  { id: 'dynamo', label: L('Fahrraddynamo (Modell): etwa 6 V', 'Bicycle dynamo (model): about 6 V'), values: val({ mode: 'erzeugen', n: 400, b: 100, fa: 10, fg: 25, th: 60 }) },
  { id: 'grid', label: L('Netzspannung: 230 V, Scheitelwert 325 V', 'Mains: 230 V, peak 325 V'), values: val({ mode: 'effektiv', up: 325, form: 'sin', rw: 53, th: 90 }) },
  { id: 'kettle', label: L('Wasserkocher: etwa 2 kW', 'Kettle: about 2 kW'), values: val({ mode: 'effektiv', up: 325, form: 'sin', rw: 26, th: 90 }) },
  { id: 'square', label: L('Rechteck: U_eff = Û', 'Square wave: U_rms = Û'), values: val({ mode: 'effektiv', up: 12, form: 'rect', rw: 24, th: 45 }) },
  { id: 'triangle', label: L('Dreieck: U_eff = Û/√3', 'Triangle wave: U_rms = Û/√3'), values: val({ mode: 'effektiv', up: 12, form: 'tri', rw: 24, th: 90 }) },
  { id: 'resistor', label: L('Widerstand: in Phase', 'Resistor: in phase'), values: val({ mode: 'bauteil', bt: 'R', u: 12, f: 50, R: 100, th: 45 }) },
  { id: 'capacitor', label: L('Kondensator: Strom eilt vor', 'Capacitor: current leads'), values: val({ mode: 'bauteil', bt: 'C', u: 12, f: 50, C: 50, th: 45 }) },
  { id: 'coil', label: L('Spule: Strom eilt nach', 'Coil: current lags'), values: val({ mode: 'bauteil', bt: 'L', u: 12, f: 50, Lm: 300, th: 45 }) },
  { id: 'rlc', label: L('Reihenschaltung: induktiv', 'Series circuit: inductive'), values: val({ mode: 'reihe', sw: 'serie', u: 12, f: 90, R: 100, Lm: 300, C: 20, dr: 0 }) },
  { id: 'res', label: L('Resonanz: Teilspannungen größer als U', 'Resonance: partial voltages exceed U'), values: val({ mode: 'reihe', sw: 'serie', u: 12, f: 50, R: 30, Lm: 500, C: 20, dr: 0 }) },
  { id: 'par', label: L('Parallelschaltung nahe Resonanz', 'Parallel circuit near resonance'), values: val({ mode: 'reihe', sw: 'parallel', u: 12, f: 65, R: 200, Lm: 300, C: 20, dr: 0 }) },
  { id: 'motor', label: L('Motor mit cos φ = 0,7', 'Motor with cos φ = 0.7'), values: val({ mode: 'leistung', pw: 1000, cp: 0.7, ck: 0, th: 90 }) },
  { id: 'comp', label: L('Mit Kondensator kompensiert', 'Compensated with a capacitor'), values: val({ mode: 'leistung', pw: 1000, cp: 0.7, ck: 61, th: 90 }) },
  { id: 'trafo', label: L('Netzteil: 230 V auf 11,5 V', 'Power supply: 230 V to 11.5 V'), values: val({ mode: 'netz', tn: 'trafo', n1: 1000, n2: 50, u1: 230, la: true, rl: 12, th: 90 }) },
  { id: 'line', label: L('10 MW mit 380 kV übertragen', 'Transmit 10 MW at 380 kV'), values: val({ mode: 'netz', tn: 'leitung', pt: 10, ut: '380000', rv: 5 }) },
  { id: 'linelow', label: L('10 MW mit nur 20 kV: große Verluste', 'Only 20 kV for 10 MW: large losses'), values: val({ mode: 'netz', tn: 'leitung', pt: 10, ut: '20000', rv: 5 }) },
  { id: 'electrons', label: L('Elektronen pendeln um 0,22 µm', 'Electrons swing by 0.22 µm'), values: val({ mode: 'netz', tn: 'elektronen', ie: 1, aq: '1.5', th: 0 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
