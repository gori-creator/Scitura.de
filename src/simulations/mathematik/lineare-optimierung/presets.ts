/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: { de, en }, values });

export const PRESETS = [
  preset('werk-text', 'Werkstatt: vom Text zur Ungleichung', 'Workshop: from text to inequality', { mode: 'text', sit: 'werk', p: 30, q: 20, st: 4 }),
  preset('back-text', 'Bäckerei: Sätze übersetzen', 'Bakery: translating sentences', { mode: 'text', sit: 'back', p: 8, q: 10, st: 2 }),
  preset('halb', 'Halbebenen nacheinander', 'Half-planes one by one', { mode: 'halb', sit: 'werk', p: 30, q: 20, kn: 2, px: 3, py: 3 }),
  preset('probe', 'Probepunkt außerhalb', 'Test point outside', { mode: 'halb', sit: 'back', p: 8, q: 10, kn: 3, px: 8, py: 5 }),
  preset('ecke', 'Ecke als Schnittpunkt berechnen', 'Calculating a vertex', { mode: 'vieleck', sit: 'werk', p: 30, q: 20, ec: 3 }),
  preset('gerade', 'Zielgerade am Optimum', 'Objective line at the optimum', { mode: 'gerade', sit: 'werk', p: 30, q: 20, zl: 0.8 }),
  preset('start', 'Zielgerade noch innen', 'Objective line still inside', { mode: 'gerade', sit: 'back', p: 8, q: 10, zl: 0.4 }),
  preset('parallel', 'Parallel zu einer Kante', 'Parallel to an edge', { mode: 'gerade', sit: 'werk', p: 20, q: 10, zl: 0.8 }),
  preset('vergleich', 'Ecken vergleichen', 'Comparing vertices', { mode: 'ecken', sit: 'werk', p: 30, q: 20, er: 9 }),
  preset('tische', 'Tische lohnen sich mehr', 'Tables pay more', { mode: 'ecken', sit: 'werk', p: 40, q: 10, er: 9 }),
  preset('ganz', 'Klassenfest: Runden reicht nicht', 'Class party: rounding is not enough', { mode: 'ganz', sit: 'fest', p: 9, q: 6, gs: 2 }),
  preset('leer', 'Kein zulässiger Punkt', 'No feasible point', { mode: 'sonder', sf: 'leer' }),
  preset('offen', 'Kein Maximum', 'No maximum', { mode: 'sonder', sf: 'offen' }),
  preset('offenmin', 'Offen, aber mit Minimum', 'Open but with a minimum', { mode: 'sonder', sf: 'offenmin' }),
  preset('kante', 'Eine ganze Kante ist optimal', 'A whole edge is optimal', { mode: 'sonder', sf: 'kante' }),
  preset('ueber', 'Überflüssige Bedingung', 'Redundant constraint', { mode: 'sonder', sf: 'ueber' }),
  preset('misch', 'Mischung selbst finden', 'Find the mix yourself', { mode: 'misch', mx: 6, my: 4 }),
  preset('billigst', 'Billigste Mischung', 'Cheapest mix', { mode: 'misch', mx: 2, my: 4 }),
  preset('eigen', 'Eigene Bedingungen', 'Own constraints', { mode: 'gerade', sit: 'eigen', a1: 3, b1: 2, c1: 18, r1: 'le', a2: 1, b2: 3, c2: 15, r2: 'le', goal: 'max', p: 4, q: 5, zl: 0.8 }),
  preset('aufgabe', 'Aufgabe 1 üben', 'Practise task 1', { mode: 'ueben', qn: 1, qa: '' }),
];
