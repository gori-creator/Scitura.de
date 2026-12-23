const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'equal', label: L('Gleiche Wege: alles an D1', 'Equal paths: everything to D1'), values: val({ mode: 'aufbau', ph: 0, bt: 'd1' }) },
  { id: 'split', label: L('Strahlteiler und Viertelwelle', 'Beam splitter and quarter wave'), values: val({ mode: 'aufbau', ph: 90, bt: 'bs1' }) },
  { id: 'half', label: L('Halbe Wellenlänge Umweg', 'Half a wavelength longer'), values: val({ mode: 'wellen', dar: 'welle', ds: 316.5, gd: 0, lam: 633 }) },
  { id: 'glass', label: L('Glasplättchen 0,633 µm', 'Glass plate of 0.633 µm'), values: val({ mode: 'wellen', dar: 'welle', ds: 0, gd: 0.633, lam: 633 }) },
  { id: 'phasor', label: L('Zeiger bei 120°', 'Phasors at 120°'), values: val({ mode: 'wellen', dar: 'zeiger', ds: 211, gd: 0, lam: 633 }) },
  { id: 'matrix', label: L('Rechnen mit Matrizen', 'Calculating with matrices'), values: val({ mode: 'wellen', dar: 'matrix', ds: 158.25, gd: 0, lam: 633 }) },
  { id: 'onephoton', label: L('1000 einzelne Photonen', '1000 single photons'), values: val({ mode: 'photonen', src: 'one', ph: 60, np: '1000', sn: 1 }) },
  { id: 'dark', label: L('Einzelphotonen: D2 bleibt dunkel', 'Single photons: D2 stays dark'), values: val({ mode: 'photonen', src: 'one', ph: 0, np: '1000', sn: 1 }) },
  { id: 'weak', label: L('Schwacher Laser: Doppelklicks', 'Weak laser: double clicks'), values: val({ mode: 'photonen', src: 'weak', mu: 0.5, ph: 90, np: '10000', sn: 2 }) },
  { id: 'marked', label: L('Weg markiert: keine Streifen', 'Path marked: no fringes'), values: val({ mode: 'weg', th: 90, flt: false, ph: 0 }) },
  { id: 'partial', label: L('Teilweise markiert: 60°', 'Partly marked: 60°'), values: val({ mode: 'weg', th: 60, flt: false, ph: 0 }) },
  { id: 'eraser', label: L('Quantenradierer unter 45°', 'Quantum eraser at 45°'), values: val({ mode: 'weg', th: 90, flt: true, be: 45, ph: 0 }) },
  { id: 'anti', label: L('Radierer unter 135°', 'Eraser at 135°'), values: val({ mode: 'weg', th: 90, flt: true, be: 135, ph: 0 }) },
  { id: 'out', label: L('Ohne zweiten Strahlteiler', 'Without second splitter'), values: val({ mode: 'wahl', wm: 'out', tz: 'late', ph: 0, np: '1000', sn: 1 }) },
  { id: 'delayed', label: L('Zufällige späte Wahl', 'Random late choice'), values: val({ mode: 'wahl', wm: 'random', tz: 'late', ph: 0, np: '1000', sn: 3 }) },
  { id: 'gas', label: L('Gaszelle: Luft bei 1013 hPa', 'Gas cell: air at 1013 hPa'), values: val({ mode: 'anwendung', app: 'gas', pr: 1013, cl: 10 }) },
  { id: 'modulator', label: L('Lichtschalter im Glasfasernetz', 'Light switch in a fibre network'), values: val({ mode: 'anwendung', app: 'mod', uv: 2 }) },
  { id: 'obstacle', label: L('Hindernis ohne Berührung finden', 'Find an obstacle without touching'), values: val({ mode: 'anwendung', app: 'obst', ob: true, np: '1000', sn: 1 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
