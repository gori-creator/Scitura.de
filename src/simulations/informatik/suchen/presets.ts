/** Beispiele der Simulation „Linear Search und Binary Search“. */
const L = (de: string, en: string) => ({ de, en });
/** Werte eines Beispiels mit genauen Typen (Auswahlwerte bleiben Literale). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'guess100', label: L('Zahlen raten: 1 bis 100', 'Guess the number: 1 to 100'), values: val({ mode: 'raten', rw: 'du', rn: '100', sd: 6 }) },
  { id: 'comp1000', label: L('Der Computer errät deine Zahl (1 bis 1000)', 'The computer guesses your number (1 to 1000)'), values: val({ mode: 'raten', rw: 'comp', rn: '1000' }) },
  { id: 'cards-animals', label: L('Karten aufdecken: Tiere von A bis Z', 'Turn over cards: animals from A to Z'), values: val({ mode: 'karten', cn: 15, so: true, da: 'tiere', hl: true, zf: false, sd: 3 }) },
  { id: 'cards-mixed', label: L('Karten aufdecken: gemischte Zahlen', 'Turn over cards: shuffled numbers'), values: val({ mode: 'karten', cn: 15, so: false, da: 'zahlen', zf: false, sd: 1 }) },
  { id: 'cards-missing', label: L('Karten aufdecken: Ist die Zahl überhaupt dabei?', 'Turn over cards: is the number there at all?'), values: val({ mode: 'karten', cn: 15, so: true, da: 'zahlen', hl: false, zf: true, sd: 2 }) },
  { id: 'linear', label: L('Linear Search Schritt für Schritt', 'Linear Search step by step'), values: val({ mode: 'schritt', alg: 'linear', so: false, n: 12, tp: 7, ms: false, sd: 2 }) },
  { id: 'binary', label: L('Binary Search in 15 Elementen', 'Binary Search in 15 elements'), values: val({ mode: 'schritt', alg: 'binary', so: true, n: 15, tp: 10, ms: false, sd: 1 }) },
  { id: 'missing', label: L('Binary Search: x kommt nicht vor', 'Binary Search: x does not occur'), values: val({ mode: 'schritt', alg: 'binary', so: true, n: 15, tp: 5, ms: true, sd: 1 }) },
  { id: 'unsorted', label: L('Binary Search in unsortierter Liste: falsches Ergebnis', 'Binary Search in an unsorted list: wrong result'), values: val({ mode: 'schritt', alg: 'binary', so: false, n: 15, tp: 4, ms: false, sd: 1 }) },
  { id: 'first', label: L('x steht ganz vorn: Hier ist Linear Search schneller', 'x is right at the front: here Linear Search is faster'), values: val({ mode: 'schritt', alg: 'binary', so: true, n: 15, tp: 0, ms: false, sd: 1 }) },
  { id: 'cost100', label: L('Vergleiche messen bis n = 100', 'Measure comparisons up to n = 100'), values: val({ mode: 'messen', cv: 'n', mx: '100', nk: 64, yz: false }) },
  { id: 'cost-million', label: L('Eine Million Elemente: 20 Vergleiche', 'One million elements: 20 comparisons'), values: val({ mode: 'messen', cv: 'n', mx: '1000000', nk: 1000000, yz: true }) },
  { id: 'per-place', label: L('Vergleiche je Platz', 'Comparisons per position'), values: val({ mode: 'messen', cv: 'platz', n: 15 }) },
  { id: 'worth', label: L('Lohnt sich Sortieren bei 1000 Elementen?', 'Is sorting worth it for 1000 elements?'), values: val({ mode: 'lohnt', nl: '1000', sv: 'merge', k: 30 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
