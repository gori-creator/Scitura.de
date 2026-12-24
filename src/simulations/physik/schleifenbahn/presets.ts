const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Alle Beispiele setzen auch Zeit, Knoten und Neigung, damit sie unabhängig von der Vorgeschichte sind. */
const std = { u: 90, nf: 1 } as const;

export const PRESETS = [
  { id: 'marsStart', label: L('Mars: kurz vor dem Überholen', 'Mars: just before overtaking'), values: val({ mode: 'sonne', pl: 'mars', t: -60, sl: true, ...std }) },
  { id: 'marsOpp', label: L('Mars in Opposition', 'Mars at opposition'), values: val({ mode: 'sonne', pl: 'mars', t: 0, sl: true, ...std }) },
  { id: 'venusInf', label: L('Venus überholt die Erde', 'Venus overtakes Earth'), values: val({ mode: 'sonne', pl: 'venus', t: 0, sl: true, ...std }) },
  { id: 'loop', label: L('Schleife (fern vom Knoten)', 'Loop (far from the node)'), values: val({ mode: 'himmel', pl: 'mars', t: 60, u: 90, nf: 1 }) },
  { id: 'sbow', label: L('S-Bogen (am Knoten)', 'S-shaped arc (at the node)'), values: val({ mode: 'himmel', pl: 'mars', t: 60, u: 0, nf: 1 }) },
  { id: 'flat', label: L('Ohne Neigung: nur hin und her', 'No inclination: just back and forth'), values: val({ mode: 'himmel', pl: 'mars', t: 60, u: 90, nf: 0 }) },
  { id: 'jupiterLoop', label: L('Jupiter: kleine Schleife', 'Jupiter: small loop'), values: val({ mode: 'himmel', pl: 'jupiter', t: 80, u: 60, nf: 1 }) },
  { id: 'time', label: L('Länge über der Zeit: Mars', 'Longitude over time: Mars'), values: val({ mode: 'zeit', pl: 'mars', t: 0, ...std }) },
  { id: 'timeSaturn', label: L('Saturn: langer, kleiner Rücklauf', 'Saturn: long, small retrograde'), values: val({ mode: 'zeit', pl: 'saturn', t: 0, ...std }) },
  { id: 'world', label: L('Zwei Weltbilder, gleiche Richtung', 'Two world views, same direction'), values: val({ mode: 'welt', pl: 'mars', t: 40, wb: 'beide', bahn: true, ...std }) },
  { id: 'epi', label: L('Epizykel: Schleifen im Raum', 'Epicycle: loops in space'), values: val({ mode: 'welt', pl: 'jupiter', t: 150, wb: 'geo', bahn: true, ...std }) },
  { id: 'quad', label: L('Östliche Quadratur', 'Eastern quadrature'), values: val({ mode: 'stell', pl: 'mars', t: 106, ...std }) },
  { id: 'elong', label: L('Venus: größte Elongation', 'Venus: greatest elongation'), values: val({ mode: 'stell', pl: 'venus', t: 71, ...std }) },
  { id: 'crescent', label: L('Venus als Sichel', 'Venus as a crescent'), values: val({ mode: 'venus', t: 36, vm: 'kopernikus' }) },
  { id: 'gibbous', label: L('Venus fast voll und klein', 'Venus almost full and small'), values: val({ mode: 'venus', t: 250, vm: 'kopernikus' }) },
  { id: 'ptolemy', label: L('Ptolemäus: nie mehr als Sichel', 'Ptolemy: never more than a crescent'), values: val({ mode: 'venus', t: 180, vm: 'ptolemaeus' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
