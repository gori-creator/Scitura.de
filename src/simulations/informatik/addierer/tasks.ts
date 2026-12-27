/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die
 * anderen auf erhöhtem Niveau. Die Werte wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus den Funktionen des
 * Modells.
 */
import { seededRandom } from '../../../sim-core';
import { formatBits } from '../../../sim-core/info';
import {
  bit,
  carryName,
  fullAdd,
  gateCount,
  halfAdd,
  longestPath,
  netlist,
  outputValue,
  ripple,
  simulate,
  snapshot,
  stableAt,
  type Bit,
  type FirstStage,
  type Width,
} from './model';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}
const T = (de: string, en: string): Txt => ({ de, en });

/** Material über der Frage. */
export type Material =
  | { type: 'half'; a: Bit; b: Bit }
  | { type: 'full'; a: Bit; b: Bit; c: Bit }
  | { type: 'sum'; n: Width; x: number; y: number }
  | { type: 'chain'; n: number; first: FirstStage }
  | { type: 'gates' };

export interface AdderTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  material: Material;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten in Schreibmaschinenschrift. */
  mono?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;

const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <X>(r: Rand, items: readonly X[]): X => items[int(r, 0, items.length - 1)]!;
const anyBit = (r: Rand): Bit => bit(r() < 0.5);

/** Mischen; die richtige Antwort steht vorher an Stelle 0. */
function shuffle<X>(items: readonly X[], r: Rand): { items: X[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(0) };
}

/** Die richtige Antwort und die übrigen verschiedenen (höchstens vier insgesamt). */
function choose<X>(right: X, others: readonly X[], key: (x: X) => string): X[] {
  const out = [right];
  for (const o of others) if (out.length < 4 && !out.some((x) => key(x) === key(o))) out.push(o);
  return out;
}

const bin = (v: number, width: number) => formatBits(v, width).replace(/ /g, '\u00a0');
const two = (value: number) => T(`Ü = ${value >> 1}, S = ${value & 1}`, `c = ${value >> 1}, s = ${value & 1}`);

function halfOut(r: Rand) {
  const a = anyBit(r);
  const b = anyBit(r);
  const res = halfAdd(a, b);
  const v = outputValue(res);
  const o = shuffle(choose(v, [0, 1, 2, 3], String), r);
  return {
    question: T(`Ein Halbaddierer bekommt A = ${a} und B = ${b}. Was liegt an den Ausgängen?`, `A half adder gets A = ${a} and B = ${b}. What appears at the outputs?`),
    material: { type: 'half' as const, a, b },
    options: o.items.map(two),
    answer: o.answer,
    solution: T(
      `S = A ⊕ B = ${res.s}, Ü = A ∧ B = ${res.c}. Als Zahl: ${bin(v, 2)}₂ = ${a + b}.`,
      `s = A ⊕ B = ${res.s}, c = A ∧ B = ${res.c}. As a number: ${bin(v, 2)}₂ = ${a + b}.`,
    ),
  };
}

function gateFor(r: Rand) {
  const wantSum = r() < 0.5;
  const names = [T('XOR', 'XOR'), T('UND', 'AND'), T('ODER', 'OR'), T('NAND', 'NAND')];
  const right = wantSum ? 0 : 1;
  const o = shuffle([names[right]!, ...names.filter((_, i) => i !== right)], r);
  return {
    question: wantSum
      ? T('Welches Gatter liefert im Halbaddierer die Summe S?', 'Which gate gives the sum s in a half adder?')
      : T('Welches Gatter liefert im Halbaddierer den Übertrag Ü?', 'Which gate gives the carry c in a half adder?'),
    material: { type: 'gates' as const },
    options: o.items,
    answer: o.answer,
    solution: wantSum
      ? T('Die Summe ist 1, wenn genau ein Eingang 1 ist: XOR. Bei 1 + 1 ist sie 0, der Übertrag 1.', 'The sum is 1 when exactly one input is 1: XOR. For 1 + 1 it is 0 and the carry is 1.')
      : T('Ein Übertrag entsteht nur, wenn beide Eingänge 1 sind: UND.', 'A carry only arises when both inputs are 1: AND.'),
  };
}

function halfValue(r: Rand) {
  const a = anyBit(r);
  const b = anyBit(r);
  const v = a + b;
  const o = shuffle(choose(v, [1, 2, 3, 0], String), r);
  return {
    question: T(`Welche Binärzahl „Ü S“ zeigt der Halbaddierer bei A = ${a} und B = ${b}?`, `Which binary number “c s” does the half adder show for A = ${a} and B = ${b}?`),
    material: { type: 'half' as const, a, b },
    options: o.items.map((x) => T(`${bin(x, 2)}₂`, `${bin(x, 2)}₂`)),
    mono: true,
    answer: o.answer,
    solution: T(
      `${a} + ${b} = ${v}, als zweistellige Binärzahl ${bin(v, 2)}₂. 11₂ wäre 3 und kommt beim Halbaddierer nie vor.`,
      `${a} + ${b} = ${v}, as a two-digit binary number ${bin(v, 2)}₂. 11₂ would be 3 and never occurs with a half adder.`,
    ),
  };
}

function fullOut(r: Rand) {
  const a = anyBit(r);
  const b = anyBit(r);
  const c = anyBit(r);
  const res = fullAdd(a, b, c);
  const v = outputValue(res);
  const o = shuffle(choose(v, [0, 1, 2, 3], String), r);
  return {
    question: T(`Ein Volladdierer bekommt A = ${a}, B = ${b} und den Übertrag Üₑ = ${c}. Was liegt an den Ausgängen?`, `A full adder gets A = ${a}, B = ${b} and the carry-in cᵢ = ${c}. What appears at the outputs?`),
    material: { type: 'full' as const, a, b, c },
    options: o.items.map(two),
    answer: o.answer,
    solution: T(
      `Drei Bits zusammen: ${a} + ${b} + ${c} = ${v} = ${bin(v, 2)}₂. S = ${res.s}, Üₐ = ${res.c}.`,
      `Three bits together: ${a} + ${b} + ${c} = ${v} = ${bin(v, 2)}₂. s = ${res.s}, cₒ = ${res.c}.`,
    ),
  };
}

function add4(r: Rand) {
  const x = int(r, 1, 15);
  const y = int(r, 1, 15);
  const res = ripple({ n: 4, first: 'voll' }, { x, y, cin: 0 });
  return {
    question: T('Rechne schriftlich. Welchen Wert hat die ganze Summe (mit Übertrag) als Dezimalzahl?', 'Add on paper. What is the value of the whole sum (including the carry) as a decimal number?'),
    material: { type: 'sum' as const, n: 4 as Width, x, y },
    options: null,
    answer: res.total,
    solution: T(
      `${bin(x, 4)}₂ + ${bin(y, 4)}₂ = ${bin(res.total, res.overflow ? 5 : 4)}₂ = ${res.total}${res.overflow ? ' (Übertrag Ü₄ = 1, die 4-Bit-Summe läuft über)' : ''}.`,
      `${bin(x, 4)}₂ + ${bin(y, 4)}₂ = ${bin(res.total, res.overflow ? 5 : 4)}₂ = ${res.total}${res.overflow ? ' (carry c₄ = 1, the 4-bit sum overflows)' : ''}.`,
    ),
  };
}

function overflow(r: Rand) {
  const n: Width = r() < 0.5 ? 4 : 8;
  const max = (1 << n) - 1;
  const wantOver = r() < 0.5;
  const x = wantOver ? int(r, Math.ceil(max / 2), max) : int(r, 0, Math.floor(max / 2));
  const y = wantOver ? int(r, max - x + 1, max) : int(r, 0, max - x);
  const res = ripple({ n, first: 'voll' }, { x, y, cin: 0 });
  return {
    question: T(`Passt die Summe in ein ${n}-Bit-Ergebnis?`, `Does the sum fit into ${n === 8 ? 'an' : 'a'} ${n}-bit result?`),
    material: { type: 'sum' as const, n, x, y },
    options: [T('Ja, ohne Überlauf', 'Yes, no overflow'), T('Nein, Überlauf', 'No, overflow')],
    answer: res.overflow ? 1 : 0,
    solution: T(
      `${x} + ${y} = ${res.total}. Mit ${n} Bit geht es bis ${max}; ${res.overflow ? `also Überlauf (Ü${n === 4 ? '₄' : '₈'} = 1, es bleiben ${res.sum}).` : 'also passt es.'}`,
      `${x} + ${y} = ${res.total}. ${n} bits reach ${max}; ${res.overflow ? `so it overflows (c${n === 4 ? '₄' : '₈'} = 1, ${res.sum} remains).` : 'so it fits.'}`,
    ),
  };
}

function gates(r: Rand) {
  const n = pick(r, [4, 8, 16, 32]);
  const first: FirstStage = r() < 0.5 ? 'halb' : 'voll';
  const count = gateCount({ n: n as Width, first });
  return {
    question: T(
      `Ein ${n}-Bit-Addierwerk hat ${first === 'halb' ? 'an Stelle 0 einen Halbaddierer und sonst Volladdierer' : 'nur Volladdierer'}. Halbaddierer: 2 Gatter, Volladdierer: 5 Gatter. Wie viele Gatter sind es?`,
      `${n === 8 ? 'An' : 'A'} ${n}-bit adder has ${first === 'halb' ? 'a half adder at position 0 and full adders elsewhere' : 'full adders only'}. Half adder: 2 gates, full adder: 5 gates. How many gates are there?`,
    ),
    material: { type: 'chain' as const, n, first },
    options: null,
    answer: count,
    solution: T(
      first === 'halb' ? `1 · 2 + ${n - 1} · 5 = ${count}.` : `${n} · 5 = ${count}.`,
      first === 'halb' ? `1 · 2 + ${n - 1} · 5 = ${count}.` : `${n} · 5 = ${count}.`,
    ),
  };
}

function longest(r: Rand) {
  const n = pick(r, [4, 8, 16, 32]);
  const first: FirstStage = r() < 0.5 ? 'halb' : 'voll';
  const t = longestPath(n, first);
  return {
    question: T(
      `${n}-Bit-Addierwerk, Stelle 0 mit ${first === 'halb' ? 'Halbaddierer' : 'Volladdierer'}, jedes Gatter braucht 1 Einheit. Nach wie vielen Einheiten steht der letzte Übertrag spätestens fest?`,
      `${n}-bit adder, position 0 is a ${first === 'halb' ? 'half adder' : 'full adder'}, each gate takes 1 unit. After how many units is the last carry certainly settled?`,
    ),
    material: { type: 'chain' as const, n, first },
    options: null,
    answer: t,
    solution: T(
      `${first === 'halb' ? 'Stelle 0 braucht 1 Einheit (UND)' : 'Stelle 0 braucht 3 Einheiten (XOR, UND, ODER)'}, jede weitere Stelle 2 (UND und ODER): ${first === 'halb' ? `1 + ${n - 1} · 2` : `3 + ${n - 1} · 2`} = ${t}.`,
      `${first === 'halb' ? 'Position 0 takes 1 unit (AND)' : 'Position 0 takes 3 units (XOR, AND, OR)'}, each further position 2 (AND and OR): ${first === 'halb' ? `1 + ${n - 1} · 2` : `3 + ${n - 1} · 2`} = ${t}.`,
    ),
  };
}

function carries(r: Rand) {
  const x = int(r, 5, 15);
  const y = int(r, 1, 15);
  const res = ripple({ n: 4, first: 'voll' }, { x, y, cin: 0 });
  const list = res.carries.slice(1);
  const count = list.reduce<number>((a, c) => a + c, 0);
  return {
    question: T('Wie viele der Überträge Ü₁ bis Ü₄ sind 1?', 'How many of the carries c₁ to c₄ are 1?'),
    material: { type: 'sum' as const, n: 4 as Width, x, y },
    options: null,
    answer: count,
    solution: T(
      `Ü₁ … Ü₄ = ${list.join(', ')}, also ${count}. Ein Übertrag entsteht, wenn an einer Stelle mindestens zwei der drei Bits 1 sind.`,
      `c₁ … c₄ = ${list.join(', ')}, so ${count}. A carry arises when at least two of the three bits at a position are 1.`,
    ),
  };
}

const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];

function stable(r: Rand) {
  const k = int(r, 2, 4);
  // Die Kette 1111 + 0001 trägt den Übertrag durch alle Stellen
  const x = 15;
  const y = 1;
  const tl = simulate(netlist({ n: 4, first: 'voll' }), { x, y, cin: 0 });
  const t = stableAt(tl, carryName(k));
  return {
    question: T(
      `1111 + 0001 mit Volladdierern und Üₑ = 0, jedes Gatter 1 Einheit. Nach wie vielen Einheiten ist der Übertrag Ü${SUB[k]} richtig?`,
      `1111 + 0001 with full adders and carry-in 0, each gate 1 unit. After how many units is the carry c${SUB[k]} correct?`,
    ),
    material: { type: 'sum' as const, n: 4 as Width, x, y },
    options: null,
    answer: t,
    solution: T(
      `Ü₁ entsteht aus A₀ ∧ B₀ (1 Gatter) und geht durch ein ODER: t = 2. Jede weitere Stelle braucht UND und ODER, also 2 mehr: Ü${SUB[k]} nach ${t}.`,
      `c₁ arises from A₀ ∧ B₀ (1 gate) and passes one OR: t = 2. Each further position needs AND and OR, 2 more: c${SUB[k]} after ${t}.`,
    ),
  };
}

function formula(r: Rand) {
  const carry = r() < 0.6;
  const right = carry ? '(A ∧ B) ∨ (C ∧ (A ⊕ B))' : 'A ⊕ B ⊕ C';
  const wrong = carry ? ['(A ∨ B) ∧ C', 'A ⊕ B ⊕ C', 'A ∧ B ∧ C'] : ['A ∨ B ∨ C', '(A ∧ B) ∨ (C ∧ (A ⊕ B))', 'A ∧ B ∧ C'];
  const o = shuffle([right, ...wrong], r);
  return {
    question: carry
      ? T('Volladdierer mit Eingängen A, B und C (C = eingehender Übertrag). Welche Formel gibt den ausgehenden Übertrag?', 'Full adder with inputs A, B and C (C = carry-in). Which formula gives the carry-out?')
      : T('Volladdierer mit Eingängen A, B und C (C = eingehender Übertrag). Welche Formel gibt die Summe?', 'Full adder with inputs A, B and C (C = carry-in). Which formula gives the sum?'),
    material: { type: 'gates' as const },
    options: o.items.map((s) => T(s, s)),
    mono: true,
    answer: o.answer,
    solution: carry
      ? T('Übertrag 1, wenn A und B beide 1 sind, oder wenn genau eines davon 1 ist und der eingehende Übertrag auch.', 'Carry 1 if A and B are both 1, or if exactly one of them is 1 and the carry-in as well.')
      : T('Die Summe ist 1, wenn eine ungerade Zahl der drei Bits 1 ist: zweimal XOR.', 'The sum is 1 if an odd number of the three bits are 1: XOR twice.'),
  };
}

function glitch(r: Rand) {
  const x = 15;
  const y = 1;
  const tl = simulate(netlist({ n: 4, first: 'voll' }), { x, y, cin: 0 });
  const t = int(r, 2, 5);
  const now = snapshot(tl, t).sum;
  const o = shuffle(
    choose(
      now,
      [0, 14, 12, 8, 2, 4, 15],
      (v) => bin(v, 4),
    ),
    r,
  );
  return {
    question: T(
      `1111 + 0001 (Üₑ = 0, jedes Gatter 1 Einheit, vorher überall 0). Was zeigen die Summenausgänge S₃ S₂ S₁ S₀ nach ${t} Einheiten?`,
      `1111 + 0001 (carry-in 0, each gate 1 unit, everything 0 before). What do the sum outputs s₃ s₂ s₁ s₀ show after ${t} units?`,
    ),
    material: { type: 'sum' as const, n: 4 as Width, x, y },
    options: o.items.map((v) => T(bin(v, 4), bin(v, 4))),
    mono: true,
    answer: o.answer,
    solution: T(
      `Nach ${t} Einheiten steht ${bin(now, 4)}. Der Übertrag ist erst in den unteren Stellen angekommen; richtig (0000) wird es erst nach 7 Einheiten.`,
      `After ${t} units it shows ${bin(now, 4)}. The carry has only reached the lower positions; it is correct (0000) only after 7 units.`,
    ),
  };
}

const MAKERS = [halfOut, gateFor, halfValue, fullOut, add4, overflow, gates, longest, carries, stable, formula, glitch] as const;

/** Aufgabe Nr. `n` (ab 1); Nummern außerhalb werden auf 1 … 999 begrenzt. */
export function makeTask(n: number): AdderTask {
  const k = Math.round(Number(n));
  const nr = Number.isFinite(k) ? Math.min(999, Math.max(1, k)) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const rand = seededRandom(1000 + nr * 37);
  const body = MAKERS[kind]!(rand);
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...body };
}

/** Zahl aus der Eingabe (nur natürliche Zahlen) oder `null`. */
export function parseAnswer(s: string): number | null {
  const t = s.trim();
  return /^\d{1,6}$/.test(t) ? Number(t) : null;
}

export function checkTask(task: AdderTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const v = parseAnswer(answer);
  if (v === null) return 'invalid';
  if (task.options && v >= task.options.length) return 'invalid';
  return v === task.answer ? 'ok' : 'wrong';
}

