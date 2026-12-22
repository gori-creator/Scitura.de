/** Beispiele der Simulation „Aussagenlogik und Wahrheitstafeln“. */
import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'umbrella', label: L('Regenschirm: oder', 'Umbrella: or'), values: val({ mode: 'verkn', sc: 'regen', op: 'oder', a: true, b: true, sym: false }) },
  { id: 'door', label: L('Zwei Schlösser: und', 'Two locks: and'), values: val({ mode: 'verkn', sc: 'tuer', op: 'und', a: true, b: false, sym: false }) },
  { id: 'menu', label: L('Eis oder Kuchen: entweder-oder', 'Ice cream or cake: either-or'), values: val({ mode: 'verkn', sc: 'menu', op: 'xoder', a: true, b: true, sym: false }) },
  { id: 'promise', label: L('Fahrradlicht: wenn, dann', 'Bicycle light: if, then'), values: val({ mode: 'verkn', sc: 'licht', op: 'wenn', a: false, b: true, sym: true }) },
  { id: 'table', label: L('Tafel mit Zwischenspalten', 'Table with helper columns'), values: val({ mode: 'tafel', ex: 'A and (B or not C)', sm: false, fl: '', ck: false, zw: true }) },
  { id: 'fill', label: L('Tafel selbst ausfüllen', 'Fill in a table yourself'), values: val({ mode: 'tafel', ex: 'not (A and B) or C', sm: true, fl: '', ck: false, zw: true }) },
  { id: 'ride', label: L('Achterbahn: if age >= 12 and …', 'Roller coaster: if age >= 12 and …'), values: val({ mode: 'bed', cs: 'bahn', ce: '', vv: '13,135', k: 40 }) },
  { id: 'trap', label: L('Falle: x > 3 or 5', 'Trap: x > 3 or 5'), values: val({ mode: 'bed', cs: 'oder5', ce: '', vv: '2', k: 40 }) },
  { id: 'short', label: L('Kurzschluss: keine Division durch 0', 'Short circuit: no division by 0'), values: val({ mode: 'bed', cs: 'kurz', ce: '', vv: '0,20', k: 40 }) },
  { id: 'precedence', label: L('Rangfolge: not, and, or', 'Precedence: not, and, or'), values: val({ mode: 'bed', cs: 'rang', ce: '', vv: '1,0,1', k: 40 }) },
  { id: 'demorgan', label: L('De Morgan', 'De Morgan'), values: val({ mode: 'umform', um: 'regel', rl: 'dmAnd' }) },
  { id: 'mistake', label: L('Häufiger Fehler beim Verneinen', 'Common mistake when negating'), values: val({ mode: 'umform', um: 'regel', rl: 'wrong' }) },
  { id: 'simplify', label: L('Schrittweise vereinfachen', 'Simplify step by step'), values: val({ mode: 'umform', um: 'schritte', us: 'not (not A or B) or (A and B)', k: 40 }) },
  { id: 'corners', label: L('KV: Block über alle Ecken', 'Karnaugh: block across the corners'), values: val({ mode: 'kv', nv: 4, tt: '1010000010100000', se: '', bl: '', lo: true }) },
  { id: 'kvown', label: L('KV: selbst Blöcke bilden', 'Karnaugh: make blocks yourself'), values: val({ mode: 'kv', nv: 3, tt: '01110111', se: '', bl: '', lo: false }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
