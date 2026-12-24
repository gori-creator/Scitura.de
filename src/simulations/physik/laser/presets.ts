import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'stim', label: L('Stimulierte Emission: aus eins wird zwei', 'Stimulated emission: one becomes two'), values: val({ mode: 'atom', pr: 'stim', tr: 'hene', ph: 'match' }) },
  { id: 'abs', label: L('Absorption bei Helium-Neon', 'Absorption for helium–neon'), values: val({ mode: 'atom', pr: 'abs', tr: 'hene', ph: 'match' }) },
  { id: 'spon', label: L('Spontane Emission: zufällige Richtung', 'Spontaneous emission: random direction'), values: val({ mode: 'atom', pr: 'spon', tr: 'hene', tn: 12 }) },
  { id: 'miss', label: L('Irrtum: Jedes Licht wird verstärkt?', 'Misconception: any light gets amplified?'), values: val({ mode: 'atom', pr: 'stim', tr: 'rubin', ph: 'high' }) },
  { id: 'hot', label: L('Irrtum: Heißer heißt Inversion?', 'Misconception: hotter means inversion?'), values: val({ mode: 'besetzung', sys: 'therm', T: 20000, dE: 1.96 }) },
  { id: 'two', label: L('Irrtum: Stärker pumpen bei 2 Niveaus', 'Misconception: pump harder with 2 levels'), values: val({ mode: 'besetzung', sys: '2', w: 10 }) },
  { id: 'three', label: L('Rubin: drei Niveaus, Inversion', 'Ruby: three levels, inversion'), values: val({ mode: 'besetzung', sys: '3', w: 3 }) },
  { id: 'four', label: L('Vier Niveaus: schon wenig genügt', 'Four levels: a little is enough'), values: val({ mode: 'besetzung', sys: '4', w: 0.3, g1: 10 }) },
  { id: 'slow', label: L('Vier Niveaus: unteres Niveau leert zu langsam', 'Four levels: lower level too slow'), values: val({ mode: 'besetzung', sys: '4', w: 3, g1: 0.5 }) },
  { id: 'run', label: L('Laser schwingt an', 'The laser builds up'), values: val({ mode: 'resonator', g: 2, R: 99, len: 30, gr: 'zeit' }) },
  { id: 'below', label: L('Unter der Schwelle', 'Below threshold'), values: val({ mode: 'resonator', g: 0.5, R: 98, len: 30, gr: 'zeit' }) },
  { id: 'mirror', label: L('Irrtum: Bester Spiegel, meiste Leistung?', 'Misconception: best mirror, most power?'), values: val({ mode: 'resonator', g: 3, R: 99.9, len: 30, gr: 'spiegel' }) },
  { id: 'modes', label: L('Lange Röhre: viele Moden', 'Long tube: many modes'), values: val({ mode: 'resonator', g: 4, R: 99, len: 80, gr: 'moden' }) },
  { id: 'lamp', label: L('Lampe im Vergleich', 'Comparison: bulb'), values: val({ mode: 'licht', src: 'lamp', D: 10 }) },
  { id: 'laserlight', label: L('Irrtum: Laserpointer sind stark?', 'Misconception: are laser pointers strong?'), values: val({ mode: 'licht', src: 'laser', D: 10, d0: 1 }) },
  { id: 'thin', label: L('Irrtum: Strahl völlig parallel?', 'Misconception: perfectly parallel beam?'), values: val({ mode: 'licht', src: 'laser', D: 100, d0: 0.5 }) },
  { id: 'range', label: L('Entfernung: 18 m Zimmerlänge', 'Distance: 18 m room'), values: val({ mode: 'anwendung', use: 'dist', dm: 18 }) },
  { id: 'moon', label: L('Puls zum Mond und zurück', 'Pulse to the Moon and back'), values: val({ mode: 'anwendung', use: 'moon' }) },
  { id: 'scan', label: L('Strichcode lesen', 'Reading a barcode'), values: val({ mode: 'anwendung', use: 'scan' }) },
  { id: 'cut', label: L('Blech schneiden: 2 kW', 'Cutting sheet: 2 kW'), values: val({ mode: 'anwendung', use: 'cut', P: 2000, sp: 100 }) },
  { id: 'safe', label: L('Pointer 1 mW: was macht das Auge?', '1 mW pointer: what does the eye do?'), values: val({ mode: 'sicherheit', pw: '1', pu: 3 }) },
  { id: 'strong', label: L('500 mW: Klasse 3B', '500 mW: class 3B'), values: val({ mode: 'sicherheit', pw: '500', pu: 5 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
