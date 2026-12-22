/** Beispiele der Simulation (Auswahl unter der Zeichenfläche). */
const L = (de: string, en: string) => ({ de, en });

const half = (a: boolean, b: boolean, sg: 'xor' | 'or' = 'xor') => ({ mode: 'halb' as const, a, b, sg });
const full = (a: boolean, b: boolean, c: boolean, fv: 'gatter' | 'baustein' = 'gatter') => ({ mode: 'voll' as const, a, b, c, fv });
const adder = (n: '4' | '8', x: number, y: number, o: { c?: boolean; h0?: 'voll' | 'halb'; t?: number } = {}) => ({ mode: 'werk' as const, n, x, y, c: o.c ?? false, h0: o.h0 ?? ('voll' as const), t: o.t ?? 40 });
const time = (n: '4' | '8', x: number, y: number, o: { c?: boolean; h0?: 'voll' | 'halb'; t?: number } = {}) => ({ ...adder(n, x, y, o), mode: 'zeit' as const });

export const PRESETS = [
  { id: 'ha11', label: L('Halbaddierer: 1 + 1', 'Half adder: 1 + 1'), values: half(true, true) },
  { id: 'oder', label: L('Falscher Versuch: Summe mit ODER', 'Wrong idea: sum with OR'), values: half(true, true, 'or') },
  { id: 'va111', label: L('Volladdierer: 1 + 1 + 1', 'Full adder: 1 + 1 + 1'), values: full(true, true, true) },
  { id: 'block', label: L('Volladdierer als Bausteine', 'Full adder as building blocks'), values: full(true, false, true, 'baustein') },
  { id: 'fuenf', label: L('Addierwerk: 5 + 3', 'Adder: 5 + 3'), values: adder('4', 5, 3) },
  { id: 'kette', label: L('1111 + 0001: der Übertrag läuft', '1111 + 0001: the carry ripples'), values: adder('4', 15, 1, { t: 2 }) },
  { id: 'voll31', label: L('1111 + 1111 + 1', '1111 + 1111 + 1'), values: adder('4', 15, 15, { c: true }) },
  { id: 'halb0', label: L('Stelle 0 mit Halbaddierer', 'Position 0 with a half adder'), values: adder('4', 15, 1, { h0: 'halb' }) },
  { id: 'byte', label: L('8 Bit: 200 + 100 läuft über', '8 bit: 200 + 100 overflows'), values: adder('8', 200, 100) },
  { id: 'vorz', label: L('8 Bit: 127 + 1', '8 bit: 127 + 1'), values: adder('8', 127, 1) },
  { id: 'weg', label: L('Längster Weg: 1111 + 0000 mit Übertrag 1', 'Longest path: 1111 + 0000 with carry 1'), values: time('4', 15, 0, { c: true }) },
  { id: 'lauf4', label: L('Laufzeit: 4 Bit, 1111 + 0001', 'Delay: 4 bit, 1111 + 0001'), values: time('4', 15, 1) },
  { id: 'lauf8', label: L('Laufzeit: 8 Bit, 11111111 + 1', 'Delay: 8 bit, 11111111 + 1'), values: time('8', 255, 1) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben' as const, qn: 1, qa: '' } },
];
