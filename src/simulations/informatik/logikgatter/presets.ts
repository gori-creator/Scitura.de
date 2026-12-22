/** Beispiele der Simulation (Auswahl unter der Zeichenfläche). */
import { encodeCircuit, type GateType } from '../../../sim-core/info';
import { goalById, nandGoal, type NandGoal } from './model';

const L = (de: string, en: string) => ({ de, en });

const gate = (gt: GateType, a = false, b = false) => ({ mode: 'gatter' as const, gt, a, b });
const goal = (zl: string, solved: boolean, sw = [false, false, false]) => ({ mode: 'bauen' as const, zl, cb: solved ? encodeCircuit(goalById(zl).solution!) : '', a: sw[0]!, b: sw[1]!, c: sw[2]!, d: false });
const nand = (nz: NandGoal['id'], solved: boolean) => ({ mode: 'nand' as const, nz, cn: solved ? encodeCircuit(nandGoal(nz).solution) : '', a: false, b: false });
const table = (n: '2' | '3' | '4', f: string, vf: 'dnf' | 'kurz') => ({ mode: 'tafel' as const, n, f, vf, a: false, b: false, c: false, d: false });

export const PRESETS = [
  { id: 'und', label: L('UND: Presse mit zwei Tastern', 'AND: press with two buttons'), values: gate('and', true) },
  { id: 'oder', label: L('ODER: Glocke mit zwei Knöpfen', 'OR: bell with two buttons'), values: gate('or', true) },
  { id: 'xor', label: L('XOR: Treppenlicht', 'XOR: staircase light'), values: gate('xor', true) },
  { id: 'beide', label: L('ODER gegen XOR: beide Schalter an', 'OR versus XOR: both switches on'), values: gate('or', true, true) },
  { id: 'warn', label: L('NAND: Warnlampe im Auto', 'NAND: warning lamp in a car'), values: gate('nand', true, true) },
  { id: 'lueften', label: L('Bauen: Lüfter im Bad', 'Build: bathroom fan'), values: goal('lueften', false) },
  { id: 'alarm', label: L('Fertige Schaltung: Alarmanlage', 'Finished circuit: alarm system'), values: goal('alarm', true, [true, false, true]) },
  { id: 'xorbau', label: L('XOR aus UND, ODER und NICHT', 'XOR from AND, OR and NOT'), values: goal('xor', true, [true, false, false]) },
  { id: 'mehrheit', label: L('Mehrheit aus drei', 'Majority of three'), values: goal('mehrheit', true, [true, true, false]) },
  { id: 'demorgan', label: L('De Morgan: NAND aus NICHT und ODER', 'De Morgan: NAND from NOT and OR'), values: goal('demorgan', true) },
  { id: 'dnf', label: L('Normalform der Mehrheit', 'Normal form of the majority'), values: table('3', '00010111', 'dnf') },
  { id: 'kv', label: L('Vereinfachte Mehrheit mit KV-Diagramm', 'Simplified majority with Karnaugh map'), values: table('3', '00010111', 'kurz') },
  { id: 'ecken', label: L('KV-Diagramm: vier Ecken, ein Block', 'Karnaugh map: four corners, one block'), values: table('4', '1010000010100000', 'kurz') },
  { id: 'nandnot', label: L('NICHT aus einem NAND', 'NOT from one NAND'), values: nand('not', true) },
  { id: 'nandxor', label: L('XOR aus vier NAND', 'XOR from four NAND'), values: nand('xor', true) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben' as const, qn: 1, qa: '' } },
];
