import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'duenn', label: L('Dünne Barriere: es kommt etwas durch', 'Thin barrier: something gets through'), values: val({ mode: 'vergleich', E: 3, V: 5, d: 0.3, nr: 1 }) },
  { id: 'ueber', label: L('Irrtum: Über dem Hügel kommt alles durch?', 'Misconception: above the hill all gets over?'), values: val({ mode: 'vergleich', E: 6, V: 5, d: 0.4, nr: 1 }) },
  { id: 'welle', label: L('Welle in der Barriere', 'Wave inside the barrier'), values: val({ mode: 'welle', E: 3, V: 5, d: 0.4, z: 're' }) },
  { id: 'energie', label: L('Irrtum: Hinter der Wand langsamer?', 'Misconception: slower behind the wall?'), values: val({ mode: 'welle', E: 3, V: 4, d: 0.3, z: 're' }) },
  { id: 'dichte', label: L('Stehende Anteile vor der Barriere', 'Standing part before the barrier'), values: val({ mode: 'welle', E: 3, V: 5, d: 0.8, z: 'rho' }) },
  { id: 'resonanz', label: L('Resonanz: voller Durchlass', 'Resonance: full transmission'), values: val({ mode: 'welle', E: 6.5, V: 5, d: 0.5, z: 'rho' }) },
  { id: 'breite', label: L('Irrtum: Doppelt so breit, halb so viel?', 'Misconception: double width, half as much?'), values: val({ mode: 'durchlass', xv: 'd', E: 3, V: 5, d: 0.4, pt: 'e', na: true }) },
  { id: 'energien', label: L('Energie durchfahren, auch über V', 'Sweep the energy, also above V'), values: val({ mode: 'durchlass', xv: 'E', E: 4, V: 5, d: 0.6, pt: 'e', na: false }) },
  { id: 'masse', label: L('Elektron, Myon, Proton', 'Electron, muon, proton'), values: val({ mode: 'durchlass', xv: 'm', E: 3, V: 5, d: 0.1, pt: 'e', na: false }) },
  { id: 'hoehe', label: L('STM bei konstanter Höhe', 'STM at constant height'), values: val({ mode: 'stm', sm: 'h', s: 0.5, phi: 4.5, sx: 2.4 }) },
  { id: 'strom', label: L('Irrtum: Bild zeigt nur die Höhe?', 'Misconception: the image shows only height?'), values: val({ mode: 'stm', sm: 'i', s: 0.5, phi: 4.5, sx: 1.8 }) },
  { id: 'po212', label: L('Po-212: Zerfall in Mikrosekunden', 'Po-212: decay within microseconds'), values: val({ mode: 'alpha', nu: 'po212', dq: 0 }) },
  { id: 'u238', label: L('U-238: Milliarden Jahre', 'U-238: billions of years'), values: val({ mode: 'alpha', nu: 'u238', dq: 0 }) },
  { id: 'flash', label: L('Flash-Speicher hält die Daten', 'Flash memory keeps data'), values: val({ mode: 'technik', tk: 'flash', U: 0, ox: 8 }) },
  { id: 'schreiben', label: L('Flash-Speicher beschreiben', 'Writing to flash memory'), values: val({ mode: 'technik', tk: 'flash', U: 11, ox: 8 }) },
  { id: 'diode', label: L('Tunneldiode: mehr Spannung, weniger Strom', 'Tunnel diode: more voltage, less current'), values: val({ mode: 'technik', tk: 'diode', ud: 0.15 }) },
  { id: 'sonne', label: L('Irrtum: Die Sonne ist heiß genug?', 'Misconception: is the Sun hot enough?'), values: val({ mode: 'technik', tk: 'sonne', tm: 15.7 }) },
  { id: 'ueben', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
