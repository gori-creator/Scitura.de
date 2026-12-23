import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'tube40', label: L('Röhre bei 40 kV mit Molybdän', 'Tube at 40 kV with molybdenum'), values: val({ mode: 'roehre', an: 'mo', U: 40, hz: 'mid' }) },
  { id: 'tube100', label: L('100 kV und Wolfram: fast alles Wärme', '100 kV and tungsten: almost all heat'), values: val({ mode: 'roehre', an: 'w', U: 100, hz: 'high' }) },
  { id: 'cold', label: L('Ohne Heizung: kein Strom', 'No heating: no current'), values: val({ mode: 'roehre', an: 'cu', U: 40, hz: 'off' }) },
  { id: 'specmo', label: L('Spektrum: Molybdän 35 kV', 'Spectrum: molybdenum 35 kV'), values: val({ mode: 'spektrum', an: 'mo', U: 35, hz: 'mid', u2: 0, ax: 'l' }) },
  { id: 'below', label: L('Unter der K-Schwelle: keine Linien', 'Below the K threshold: no lines'), values: val({ mode: 'spektrum', an: 'mo', U: 18, hz: 'mid', u2: 0, ax: 'l' }) },
  { id: 'compare', label: L('Irrtum: Mehr Heizung macht härter?', 'Misconception: more heating, harder rays?'), values: val({ mode: 'spektrum', an: 'mo', U: 30, hz: 'high', u2: 45, ax: 'l' }) },
  { id: 'energy', label: L('Irrtum: Kurze Welle, kleine Energie?', 'Misconception: short wave, small energy?'), values: val({ mode: 'spektrum', an: 'ag', U: 50, hz: 'mid', u2: 0, ax: 'e' }) },
  { id: 'mocu', label: L('Moseley: Kupfer', 'Moseley: copper'), values: val({ mode: 'moseley', el: '29', rt: true, pr: false }) },
  { id: 'heavy', label: L('Irrtum: Moseley exakt? Wolfram', 'Misconception: is Moseley exact? Tungsten'), values: val({ mode: 'moseley', el: '74', rt: false, pr: false }) },
  { id: 'probe', label: L('Unbekannte Probe bestimmen', 'Identify an unknown sample'), values: val({ mode: 'moseley', el: '26', rt: true, pr: true, pn: 4 }) },
  { id: 'bragg1', label: L('Kα von Molybdän am LiF-Kristall', 'Molybdenum Kα at the LiF crystal'), values: val({ mode: 'bragg', an: 'mo', U: 35, hz: 'mid', cr: 'lif', th: 10.1 }) },
  { id: 'mirror', label: L('Irrtum: Kristall als Spiegel?', 'Misconception: a crystal as a mirror?'), values: val({ mode: 'bragg', an: 'mo', U: 35, hz: 'mid', cr: 'lif', th: 14 }) },
  { id: 'nacl', label: L('Kupfer am Kochsalzkristall', 'Copper at the rock salt crystal'), values: val({ mode: 'bragg', an: 'cu', U: 30, hz: 'mid', cr: 'nacl', th: 15.9 }) },
  { id: 'arm', label: L('Unterarm bei 40 keV', 'Forearm at 40 keV'), values: val({ mode: 'durchleuchten', en: '40', dk: 8, bo: 2, ob: 'none' }) },
  { id: 'hard', label: L('Irrtum: Mehr Energie, besseres Bild?', 'Misconception: more energy, better image?'), values: val({ mode: 'durchleuchten', en: '150', dk: 8, bo: 2, ob: 'none' }) },
  { id: 'lead', label: L('Blei auf dem Arm', 'Lead on the arm'), values: val({ mode: 'durchleuchten', en: '60', dk: 8, bo: 2, ob: 'pb', od: 0.1 }) },
  { id: 'airgap', label: L('Luft im Gewebe', 'Air inside the tissue'), values: val({ mode: 'durchleuchten', en: '40', dk: 16, bo: 1.5, ob: 'air', od: 2 }) },
  { id: 'compton90', label: L('Compton bei 90°', 'Compton at 90°'), values: val({ mode: 'compton', l0: 20, phi: 90 }) },
  { id: 'back', label: L('Compton: Rückstreuung', 'Compton: backscattering'), values: val({ mode: 'compton', l0: 10, phi: 180 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
