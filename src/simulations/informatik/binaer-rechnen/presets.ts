/** Beispiele der Simulation (Auswahl unter der Zeichenfläche). */
const L = (de: string, en: string) => ({ de, en });

const add = (x: number, y: number, o: { wd?: '4' | '8'; st?: number; tr?: boolean } = {}) => ({ mode: 'add' as const, wd: o.wd ?? ('4' as const), x, y, st: o.st ?? 16, tr: o.tr ?? false, dz: '' as const, cz: '' as const });
const over = (n: number, p: number, q: number, sg: boolean) => ({ mode: 'over' as const, n, sg, p, q });
const neg = (n: number, v: number, ts = 2) => ({ mode: 'tc' as const, tv: 'neg' as const, n, v, ts });
const sub = (n: number, a: number, b: number) => ({ mode: 'tc' as const, tv: 'sub' as const, n, a, b, ts: 3 });
const read = (n: number, bp: number) => ({ mode: 'tc' as const, tv: 'wert' as const, n, bp });
const shift = (n: number, z: number, k: number, dir: 'links' | 'rechts', ar = false) => ({ mode: 'shift' as const, sv: dir, n, z, k, ar });
const mul = (mx: number, my: number, ms = 6) => ({ mode: 'shift' as const, sv: 'mal' as const, mx, my, ms });

export const PRESETS = [
  { id: 'add11', label: L('1011 + 0110 = 17', '1011 + 0110 = 17'), values: add(11, 6) },
  { id: 'eins', label: L('1 + 1 + 1 = 11₂', '1 + 1 + 1 = 11₂'), values: add(3, 3, { st: 2 }) },
  { id: 'kette', label: L('Übertragskette 1111 + 0001', 'Carry chain 1111 + 0001'), values: add(15, 1) },
  { id: 'selbst', label: L('Selbst rechnen: 1101 + 0111', 'Do it yourself: 1101 + 0111'), values: add(13, 7, { st: 0, tr: true }) },
  { id: 'byte', label: L('8 Bit: 173 + 90', '8 bit: 173 + 90'), values: add(173, 90, { wd: '8' }) },
  { id: 'carry', label: L('Carry ohne Overflow: −1 + (−1)', 'Carry without overflow: −1 + (−1)'), values: over(4, -1, -1, true) },
  { id: 'ovf', label: L('Overflow ohne Carry: 127 + 1', 'Overflow without carry: 127 + 1'), values: over(8, 127, 1, true) },
  { id: 'beides', label: L('Beides: −128 + (−128)', 'Both: −128 + (−128)'), values: over(8, -128, -128, true) },
  { id: 'kilometer', label: L('Ohne Vorzeichen: 200 + 100 im Byte', 'Unsigned: 200 + 100 in a byte'), values: over(8, 200, 100, false) },
  { id: 'kreis', label: L('Zahlenkreis: 14 + 5 bei 4 Bit', 'Number circle: 14 + 5 with 4 bits'), values: over(4, 14, 5, false) },
  { id: 'neg5', label: L('Gegenzahl von 5 bilden', 'Negate 5'), values: neg(8, 5) },
  { id: 'kleinste', label: L('Sonderfall: −128 hat keine Gegenzahl', 'Special case: −128 has no opposite'), values: neg(8, -128) },
  { id: 'minus', label: L('13 − 20 als Addition', '13 − 20 as an addition'), values: sub(8, 13, 20) },
  { id: 'lesen', label: L('1000 0101 mit und ohne Vorzeichen', '1000 0101 signed and unsigned'), values: read(8, 133) },
  { id: 'doppelt', label: L('Verdoppeln: 13 um 1 nach links', 'Doubling: 13 shifted left by 1'), values: shift(8, 13, 1, 'links') },
  { id: 'rausgefallen', label: L('Links schieben: 100 · 4 passt nicht', 'Shift left: 100 · 4 does not fit'), values: shift(8, 100, 2, 'links') },
  { id: 'halb', label: L('Halbieren: −5 arithmetisch nach rechts', 'Halving: −5 arithmetic shift right'), values: shift(8, 251, 1, 'rechts', true) },
  { id: 'logisch', label: L('Dasselbe logisch: aus −5 wird 125', 'The same logically: −5 becomes 125'), values: shift(8, 251, 1, 'rechts') },
  { id: 'mal', label: L('1011 · 0101 = 55', '1011 · 0101 = 55'), values: mul(11, 5) },
  { id: 'mal63', label: L('Große Faktoren: 45 · 27', 'Larger factors: 45 · 27'), values: mul(45, 27) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben' as const, qn: 1, qa: '' } },
];
