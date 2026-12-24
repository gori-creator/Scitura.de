import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('Start: Thermostat als Signalkette', 'Start: thermostat as a signal chain'), values: val({ mode: 'sensor', dev: 'thermostat' }) },
  { id: 'lamp', label: L('Straßenlaterne bei Dunkelheit', 'Street lamp in the dark'), values: val({ mode: 'sensor', dev: 'laterne' }) },
  { id: 'park', label: L('Einparkhilfe: Echo statt Kamera', 'Parking aid: echo instead of camera'), values: val({ mode: 'sensor', dev: 'einpark' }) },
  { id: 'bike', label: L('Fahrradtacho: ein Impuls je Runde', 'Bike computer: one pulse per turn'), values: val({ mode: 'sensor', dev: 'tacho' }) },
  { id: 'ntc', label: L('Heißleiter: warm heißt kleiner Widerstand', 'Thermistor: warm means low resistance'), values: val({ mode: 'kennlinie', s: 'ntc', T: 25, lin: false }) },
  { id: 'line', label: L('Irrtum: Ist die NTC-Kennlinie eine Gerade?', 'Misconception: is the NTC curve a straight line?'), values: val({ mode: 'kennlinie', s: 'ntc', T: 50, lin: true }) },
  { id: 'pt', label: L('PT100: fast gleichmäßig', 'PT100: almost uniform'), values: val({ mode: 'kennlinie', s: 'pt', T: 100 }) },
  { id: 'ldr', label: L('Fotowiderstand: hell und dunkel', 'Photoresistor: bright and dark'), values: val({ mode: 'kennlinie', s: 'ldr', lg: 3 }) },
  { id: 'divider', label: L('Spannungsteiler: Sensor oben', 'Voltage divider: sensor on top'), values: val({ mode: 'teiler', s2: 'ntc', T: 25, Rf: 10, U: '5', pos: 'oben', rl: 'none' }) },
  { id: 'swap', label: L('Vertauscht: Sensor unten', 'Swapped: sensor at the bottom'), values: val({ mode: 'teiler', s2: 'ntc', T: 60, Rf: 10, U: '5', pos: 'unten', rl: 'none' }) },
  { id: 'loaded', label: L('Irrtum: Die Last ändert nichts?', 'Misconception: the load changes nothing?'), values: val({ mode: 'teiler', s2: 'ntc', T: 25, Rf: 10, U: '5', pos: 'oben', rl: 'k1' }) },
  { id: 'light', label: L('Teiler mit Fotowiderstand', 'Divider with photoresistor'), values: val({ mode: 'teiler', s2: 'ldr', lg: 1, Rf: 10, U: '5', pos: 'oben', rl: 'm10' }) },
  { id: 'dusk', label: L('Dämmerungsschalter mit Hysterese', 'Dusk switch with hysteresis'), values: val({ mode: 'schalten', app: 'licht', Us: 2.5, h: 0.4, z: 0.08 }) },
  { id: 'flicker', label: L('Irrtum: Eine Schwelle genügt', 'Misconception: one threshold is enough'), values: val({ mode: 'schalten', app: 'licht', Us: 2.5, h: 0, z: 0.08 }) },
  { id: 'thermo', label: L('Thermostat: heizen unter der Schwelle', 'Thermostat: heating below the threshold'), values: val({ mode: 'schalten', app: 'heizen', Us: 2.2, h: 0.2, z: 0.05 }) },
  { id: 'fan', label: L('Lüfter: an, wenn es heiß ist', 'Fan: on when hot'), values: val({ mode: 'schalten', app: 'luefter', Us: 2.8, h: 0.2, z: 0.05 }) },
  { id: 'echo', label: L('Ultraschall: 2 m bei 20 °C', 'Ultrasound: 2 m at 20 °C'), values: val({ mode: 'mehr', w: 'us', d: 2, air: 20, komp: false }) },
  { id: 'cold', label: L('Irrtum: Schall ist immer gleich schnell', 'Misconception: sound is always equally fast'), values: val({ mode: 'mehr', w: 'us', d: 3, air: -20, komp: false }) },
  { id: 'strain', label: L('Dehnung: Widerstand ändert sich kaum', 'Strain: resistance barely changes'), values: val({ mode: 'mehr', w: 'dms', eps: 1000 }) },
  { id: 'wheel', label: L('Reedkontakt am Fahrrad: 18 km/h', 'Reed switch on a bike: 18 km/h'), values: val({ mode: 'mehr', w: 'reed', kmh: 18, um: 2.1 }) },
  { id: 'cal', label: L('Kalibriert mit fünf Punkten', 'Calibrated with five points'), values: val({ mode: 'messen', cal: true, rg: 'schmal', np: 5, nz: 5, res: '10', off: 60 }) },
  { id: 'offset', label: L('Irrtum: Viele Stellen heißt genau', 'Misconception: many digits mean accurate'), values: val({ mode: 'messen', cal: false, rg: 'schmal', np: 5, nz: 0, res: '1', off: 150 }) },
  { id: 'curve', label: L('Gerade im weiten Bereich', 'Straight line over a wide range'), values: val({ mode: 'messen', cal: true, rg: 'weit', np: 7, nz: 0, res: '10', off: 0 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
