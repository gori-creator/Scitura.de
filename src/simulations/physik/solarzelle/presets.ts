import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('Schulmodul mit Widerstand', 'School module with resistor'), values: val({ mode: 'kennlinie', typ: 'klein', last: 'r', E: 1000, T: 25, R: 8 }) },
  { id: 'kurz', label: L('Kurzschluss: viel Strom, keine Leistung', 'Short circuit: much current, no power'), values: val({ mode: 'kennlinie', typ: 'klein', last: 'kurz', E: 1000, T: 25 }) },
  { id: 'offen', label: L('Leerlauf: Spannung ohne Strom', 'Open circuit: voltage without current'), values: val({ mode: 'kennlinie', typ: 'klein', last: 'offen', E: 1000, T: 25 }) },
  { id: 'dim', label: L('Halbes Licht', 'Half the light'), values: val({ mode: 'kennlinie', typ: 'klein', last: 'r', E: 500, T: 25, R: 8 }) },
  { id: 'mpp', label: L('Größte Leistung eines Dachmoduls', 'Maximum power of a roof module'), values: val({ mode: 'leistung', typ: 'dach', E: 1000, T: 25, gr: 'pu' }) },
  { id: 'fill', label: L('Füllfaktor als Flächenvergleich', 'Fill factor as areas'), values: val({ mode: 'leistung', typ: 'klein', E: 1000, T: 25, gr: 'ff' }) },
  { id: 'hot', label: L('Irrtum: Heißer ist besser?', 'Misconception: hotter is better?'), values: val({ mode: 'leistung', typ: 'dach', E: 1000, T: 65, gr: 'pu' }) },
  { id: 'licht', label: L('Irrtum: Doppeltes Licht, doppelte Spannung?', 'Misconception: twice the light, twice the voltage?'), values: val({ mode: 'leistung', typ: 'klein', E: 500, T: 25, gr: 'licht' }) },
  { id: 'reihe', label: L('Drei Module in Reihe', 'Three modules in series'), values: val({ mode: 'schaltung', typ: 'klein', ns: 3, np: 1, E: 1000, R: 14 }) },
  { id: 'parallel', label: L('Drei Module parallel', 'Three modules in parallel'), values: val({ mode: 'schaltung', typ: 'klein', ns: 1, np: 3, E: 1000, R: 1.6 }) },
  { id: 'hochspannung', label: L('Sechs Dachmodule in Reihe: gefährlich', 'Six roof modules in series: dangerous'), values: val({ mode: 'schaltung', typ: 'dach', ns: 6, np: 1, E: 1000, R: 19 }) },
  { id: 'blatt', label: L('Irrtum: Ein bisschen Schatten schadet wenig?', 'Misconception: a bit of shade hardly matters?'), values: val({ mode: 'schatten', nm: 3, sg: 1, ss: 80, by: false, E: 1000 }) },
  { id: 'bypass', label: L('Mit Bypassdioden: zwei Maxima', 'With bypass diodes: two maxima'), values: val({ mode: 'schatten', nm: 3, sg: 2, ss: 70, by: true, E: 1000 }) },
  { id: 'juni', label: L('Sommermittag, flaches Modul', 'Summer noon, flat module'), values: val({ mode: 'neigung', mon: 6, uhr: 12, beta: 0, az: 0, lat: 50, sky: 'klar' }) },
  { id: 'winter', label: L('Wintermittag: steil aufstellen', 'Winter noon: tilt it steeply'), values: val({ mode: 'neigung', mon: 12, uhr: 12, beta: 70, az: 0, lat: 50, sky: 'klar' }) },
  { id: 'grau', label: L('Irrtum: Bei Wolken nützt Neigen viel?', 'Misconception: does tilting help under clouds?'), values: val({ mode: 'neigung', mon: 3, uhr: 12, beta: 60, az: 0, lat: 50, sky: 'bedeckt' }) },
  { id: 'ost', label: L('Ostausrichtung am Morgen', 'Facing east in the morning'), values: val({ mode: 'neigung', mon: 6, uhr: 8, beta: 45, az: -90, lat: 50, sky: 'klar' }) },
  { id: 'balkon', label: L('Balkonkraftwerk 0,8 kWp', 'Balcony system 0.8 kWp'), values: val({ mode: 'ertrag', anl: 'balkon', kb: 0.8, wr: '800', beta: 70, az: 0, cons: 2500, bat: 0, gr2: 'tag', mm: 6 }) },
  { id: 'dach', label: L('Dachanlage 10 kWp ohne Speicher', 'Roof system 10 kWp without battery'), values: val({ mode: 'ertrag', anl: 'dach', kd: 10, beta: 35, az: 0, cons: 4000, bat: 0, gr2: 'jahr' }) },
  { id: 'speicher', label: L('Dachanlage mit Speicher', 'Roof system with battery'), values: val({ mode: 'ertrag', anl: 'dach', kd: 10, beta: 35, az: 0, cons: 4000, bat: 8, gr2: 'tag', mm: 6 }) },
  { id: 'kippen', label: L('Welche Neigung bringt am meisten?', 'Which tilt gives the most?'), values: val({ mode: 'ertrag', anl: 'dach', kd: 6, beta: 35, az: 0, cons: 4000, bat: 0, gr2: 'winkel' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
