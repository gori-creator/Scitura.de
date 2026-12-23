const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'string', label: L('Drei halbe Wellen passen', 'Three half waves fit'), values: val({ mode: 'welle', k: 3, tl: 'e', lb: 1 }) },
  { id: 'misfit', label: L('Zweieinhalb halbe Wellen passen nicht', 'Two and a half half waves do not fit'), values: val({ mode: 'welle', k: 2.5, tl: 'e', lb: 1 }) },
  { id: 'zero', label: L('Energie null gibt es nicht', 'There is no zero energy'), values: val({ mode: 'welle', k: 0, tl: 'e', lb: 1 }) },
  { id: 'ground', label: L('Grundzustand: E₁ = 0,376 eV', 'Ground state: E₁ = 0.376 eV'), values: val({ mode: 'topf', n: 1, tl: 'e', lb: 1, bahn: false }) },
  { id: 'third', label: L('n = 3: zwei Knoten', 'n = 3: two nodes'), values: val({ mode: 'topf', n: 3, tl: 'e', lb: 1, bahn: false }) },
  { id: 'path', label: L('Falsches Bild: Elektron auf der Linie', 'Wrong picture: electron on the line'), values: val({ mode: 'topf', n: 3, tl: 'e', lb: 1, bahn: true }) },
  { id: 'nucleon', label: L('Proton im Kern: MeV', 'Proton in a nucleus: MeV'), values: val({ mode: 'topf', n: 2, tl: 'k', lf: 10, bahn: false }) },
  { id: 'fifth', label: L('Mittleres Fünftel im Grundzustand', 'Middle fifth in the ground state'), values: val({ mode: 'ort', n: 1, xa: 0.4, xb: 0.6, nm: '0', kl: true, lb: 1 }) },
  { id: 'empty', label: L('n = 2: die Mitte ist fast leer', 'n = 2: the middle is nearly empty'), values: val({ mode: 'ort', n: 2, xa: 0.4, xb: 0.6, nm: '1000', sn: 3, kl: true, lb: 1 }) },
  { id: 'many', label: L('10 000 Messungen', '10,000 measurements'), values: val({ mode: 'ort', n: 3, xa: 0, xb: 0.25, nm: '10000', sn: 1, kl: false, lb: 1 }) },
  { id: 'blue', label: L('Blaues Licht: L = 0,65 nm', 'Blue light: L = 0.65 nm'), values: val({ mode: 'licht', na: 2, nb: 1, tl: 'e', lb: 0.65 }) },
  { id: 'infrared', label: L('1 nm: Infrarot', '1 nm: infrared'), values: val({ mode: 'licht', na: 2, nb: 1, tl: 'e', lb: 1 }) },
  { id: 'absorb', label: L('Aufnahme von 1 nach 4', 'Absorption from 1 to 4'), values: val({ mode: 'licht', na: 1, nb: 4, tl: 'e', lb: 1.2 }) },
  { id: 'cyanine', label: L('Cyanin mit 10 π-Elektronen', 'Cyanine with 10 π electrons'), values: val({ mode: 'farb', st: 'cyanin', ne: 10 }) },
  { id: 'carotene', label: L('β-Carotin: Grenze des Modells', 'β-carotene: limit of the model'), values: val({ mode: 'farb', st: 'carotin' }) },
  { id: 'dots', label: L('Kleine Quantenpunkte sind blau', 'Small quantum dots are blue'), values: val({ mode: 'farb', st: 'punkte', qd: 1 }) },
  { id: 'finite', label: L('Endlich tiefer Topf: 4 Zustände', 'Finite well: 4 states'), values: val({ mode: 'endlich', v0: 6, lb: 1, fz: 1, cmp: true }) },
  { id: 'deep', label: L('Höchster Zustand ragt weit hinaus', 'Highest state reaches far out'), values: val({ mode: 'endlich', v0: 6, lb: 1, fz: 4, cmp: true }) },
  { id: 'shallow', label: L('Flacher Topf: nur 1 Zustand', 'Shallow well: only 1 state'), values: val({ mode: 'endlich', v0: 1, lb: 0.4, fz: 1, cmp: true }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
