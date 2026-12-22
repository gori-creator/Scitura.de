/** Beispiele der Simulation (Auswahl unter der Zeichenfläche). */
const L = (de: string, en: string) => ({ de, en });

const rs = (g: 'nor' | 'nand', s: boolean, r: boolean, a: '0' | '1', t = 6) => ({ mode: 'rs' as const, g, s, r, a, v: true, t });
const verb = (rel: 'beide' | 's' | 'r', w: 'gleich' | 'oben' | 'unten', t = 40, g: 'nor' | 'nand' = 'nor') => ({ mode: 'verb' as const, g, a: '0' as const, rel, w, t });
const clock = (ff: 'd' | 'rs', d: string, rp: string, t = 40) => ({ mode: 'takt' as const, ff, d, rp, t });
const reg = (n: '4' | '8', rm: 'laden' | 'schieben', e: number, st: number, o: { si?: boolean; dr?: 'l' | 'r' } = {}) => ({ mode: 'reg' as const, n, rm, e, st, si: o.si ?? true, dr: o.dr ?? ('l' as const), v: true });
const count = (k: number, p: number, fq: '16' | '1000' | '32768' = '16') => ({ mode: 'zahl' as const, k, p, fq });

export const PRESETS = [
  { id: 'haelt1', label: L('Speichert 1: S = 0, R = 0', 'Holds 1: S = 0, R = 0'), values: rs('nor', false, false, '1') },
  { id: 'haelt0', label: L('Speichert 0: dieselben Eingänge', 'Holds 0: the same inputs'), values: rs('nor', false, false, '0') },
  { id: 'setzen', label: L('Setzen, Gatter für Gatter', 'Setting, gate by gate'), values: rs('nor', true, false, '0', 1) },
  { id: 'ruecksetzen', label: L('Zurücksetzen', 'Resetting'), values: rs('nor', false, true, '1', 1) },
  { id: 'nand', label: L('NAND-Fassung: aktiv bei 0', 'NAND version: active at 0'), values: rs('nand', true, true, '1') },
  { id: 'verboten', label: L('Verboten, gleichzeitig losgelassen', 'Forbidden, released together'), values: verb('beide', 'gleich') },
  { id: 'schnell', label: L('Oberes Gatter ist schneller', 'Upper gate is faster'), values: verb('beide', 'oben') },
  { id: 'nacheinander', label: L('S zuerst loslassen', 'Release S first'), values: verb('s', 'gleich') },
  { id: 'latchff', label: L('Latch gegen Flipflop', 'Latch versus flip-flop'), values: clock('d', '0110101101001100', '0000000000000000') },
  { id: 'taktrs', label: L('Getaktetes RS-Flipflop', 'Clocked RS flip-flop'), values: clock('rs', '0110000000110000', '0000011000110000') },
  { id: 'laden', label: L('Register parallel laden', 'Parallel load into a register'), values: reg('4', 'laden', 11, 0) },
  { id: 'schieben', label: L('Schieberegister', 'Shift register'), values: reg('4', 'schieben', 0, 5) },
  { id: 'byte', label: L('8 Flipflops: 256 Werte', '8 flip-flops: 256 values'), values: reg('8', 'laden', 200, 200) },
  { id: 'teiler', label: L('Frequenzteiler: eine Stufe', 'Frequency divider: one stage'), values: count(1, 5) },
  { id: 'zaehler', label: L('Zähler bis 15', 'Counter up to 15'), values: count(4, 13) },
  { id: 'quarz', label: L('Uhrenquarz mit 32768 Hz', 'Watch crystal at 32768 Hz'), values: count(4, 16, '32768') },
  { id: 'aus', label: L('Strom aus', 'Power off'), values: { mode: 'rs' as const, g: 'nor' as const, s: false, r: false, a: '1' as const, v: false, t: 6 } },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben' as const, qn: 1, qa: '' } },
];
