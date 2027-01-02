/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Die Werte wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus den Funktionen des
 * Modells.
 */
import { seededRandom } from '../../../sim-core';
import { formatBits } from '../../../sim-core/info';
import { addColumns, flags, multiply, negate, parseBits, parseSigned, patternOf, readSigned, shiftLeft, shiftRight, subtract } from './model';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}
const T = (de: string, en: string): Txt => ({ de, en });

/** Material über der Frage. */
export type Material =
  | { type: 'add'; a: number; b: number; n: number; signed?: boolean }
  | { type: 'col'; a: 0 | 1; b: 0 | 1; c: 0 | 1 }
  | { type: 'row'; pattern: number; n: number; signed?: boolean }
  | { type: 'mul'; a: number; b: number };

/** Wie die Antwort eingegeben wird: Bitfolge, ganze Zahl oder Auswahl. */
export type AnswerType = 'bits' | 'number' | 'choice';

export interface BinTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  type: AnswerType;
  question: Txt;
  material: Material;
  /** Antworten zum Antippen (nur bei `choice`). */
  options: Txt[] | null;
  /** Bei Auswahl der Index, sonst der gesuchte Wert. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
type Body = Pick<BinTask, 'type' | 'question' | 'material' | 'options' | 'answer' | 'solution'>;

const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const nb = (v: number, w: number) => formatBits(v, w).replace(/ /g, '\u00a0');
const signed = (x: number) => (x < 0 ? `−${-x}` : String(x));
const inParen = (x: number) => (x < 0 ? `(${signed(x)})` : String(x));

/** Mischen; die richtige Antwort steht vorher an Stelle 0. */
function shuffle<X>(items: readonly X[], r: Rand): { items: X[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(0) };
}

/* ----------------------------- Grundniveau ----------------------------- */

function addTask(r: Rand): Body {
  const a = int(r, 3, 15);
  const b = int(r, 3, 15);
  const res = addColumns(a, b, 4);
  const w = res.carry ? 5 : 4;
  return {
    type: 'bits',
    question: T(`Addiere schriftlich: ${nb(a, 4)}₂ + ${nb(b, 4)}₂. Gib das Ergebnis als Binärzahl ein.`, `Add on paper: ${nb(a, 4)}₂ + ${nb(b, 4)}₂. Enter the result as a binary number.`),
    material: { type: 'add', a, b, n: 4 },
    options: null,
    answer: res.total,
    solution: T(
      `Von rechts Spalte für Spalte mit Übertrag: ${nb(res.total, w)}₂. Probe: ${a} + ${b} = ${res.total}.`,
      `Column by column from the right with carries: ${nb(res.total, w)}₂. Check: ${a} + ${b} = ${res.total}.`,
    ),
  };
}

function columnTask(r: Rand): Body {
  const a = int(r, 0, 1) as 0 | 1;
  const b = int(r, 0, 1) as 0 | 1;
  const c = (a + b === 0 ? 1 : int(r, 0, 1)) as 0 | 1;
  const sum = a + b + c;
  const all = [0, 1, 2, 3].map((v) => T(`Ziffer ${v & 1}, Übertrag ${v >> 1}`, `digit ${v & 1}, carry ${v >> 1}`));
  const o = shuffle([all[sum]!, ...all.filter((_, i) => i !== sum)], r);
  return {
    type: 'choice',
    question: T(`In einer Spalte stehen ${a} und ${b}, der Übertrag von rechts ist ${c}. Welche Ziffer schreibst du, welcher Übertrag entsteht?`, `A column holds ${a} and ${b}, the carry from the right is ${c}. Which digit do you write, which carry arises?`),
    material: { type: 'col', a, b, c },
    options: o.items,
    answer: o.answer,
    solution: T(
      `${a} + ${b} + ${c} = ${sum} = ${sum.toString(2)}₂: Ziffer ${sum & 1}, Übertrag ${sum >> 1}.`,
      `${a} + ${b} + ${c} = ${sum} = ${sum.toString(2)}₂: digit ${sum & 1}, carry ${sum >> 1}.`,
    ),
  };
}

function carryCount(r: Rand): Body {
  const a = int(r, 5, 15);
  const b = int(r, 5, 15);
  const res = addColumns(a, b, 4);
  const count = res.columns.filter((c) => c.cout === 1).length;
  const places = res.columns.filter((c) => c.cout === 1).map((c) => c.i);
  return {
    type: 'number',
    question: T(`Bei wie vielen Spalten entsteht bei ${nb(a, 4)}₂ + ${nb(b, 4)}₂ ein Übertrag (1)?`, `In how many columns of ${nb(a, 4)}₂ + ${nb(b, 4)}₂ does a carry (1) arise?`),
    material: { type: 'add', a, b, n: 4 },
    options: null,
    answer: count,
    solution: count
      ? T(`Ein Übertrag entsteht in ${count === 1 ? 'Stelle' : 'den Stellen'} ${places.join(', ')} (rechts ist Stelle 0): ${count} Spalte${count === 1 ? '' : 'n'}.`, `A carry arises in ${count === 1 ? 'place' : 'places'} ${places.join(', ')} (the rightmost is place 0): ${count} column${count === 1 ? '' : 's'}.`)
      : T('In keiner Spalte stehen zwei Einsen oder drei: kein Übertrag.', 'No column holds two or three ones: no carry.'),
  };
}

function storedTask(r: Rand): Body {
  const a = int(r, 6, 15);
  const b = int(r, 16 - a, 15);
  const res = addColumns(a, b, 4);
  return {
    type: 'number',
    question: T(`Ein Rechner speichert nur 4 Bit ohne Vorzeichen. Er rechnet ${a} + ${b}. Welche Zahl steht danach im Speicher?`, `A computer stores only 4 bits, unsigned. It computes ${a} + ${b}. Which number is in memory afterwards?`),
    material: { type: 'add', a, b, n: 4 },
    options: null,
    answer: res.result,
    solution: T(
      `${a} + ${b} = ${res.total} = ${nb(res.total, 5)}₂. Die vorderste 1 (Carry) passt nicht hinein, übrig bleibt ${nb(res.result, 4)}₂ = ${res.result}.`,
      `${a} + ${b} = ${res.total} = ${nb(res.total, 5)}₂. The leading 1 (carry) does not fit, what remains is ${nb(res.result, 4)}₂ = ${res.result}.`,
    ),
  };
}

function shiftTask(r: Rand): Body {
  const k = int(r, 1, 3);
  const a = int(r, 3, (1 << (8 - k)) - 1);
  const res = shiftLeft(a, k, 8);
  return {
    type: 'number',
    question: T(`Schiebe ${nb(a, 8)}₂ um ${k} Stelle${k === 1 ? '' : 'n'} nach links (8 Bit, rechts kommen Nullen nach). Welche Dezimalzahl entsteht?`, `Shift ${nb(a, 8)}₂ left by ${k} place${k === 1 ? '' : 's'} (8 bits, zeros enter on the right). Which decimal number results?`),
    material: { type: 'row', pattern: a, n: 8 },
    options: null,
    answer: res.after,
    solution: T(
      `Jede Stelle nach links verdoppelt: ${a} · ${2 ** k} = ${res.after}, binär ${nb(res.after, 8)}₂.`,
      `Each place to the left doubles: ${a} · ${2 ** k} = ${res.after}, binary ${nb(res.after, 8)}₂.`,
    ),
  };
}

function invertTask(r: Rand): Body {
  const a = int(r, 1, 254);
  const inv = 255 - a;
  return {
    type: 'bits',
    question: T(`Kehre in ${nb(a, 8)}₂ alle Bits um (aus 0 wird 1 und umgekehrt). Gib das Ergebnis ein.`, `Invert all bits of ${nb(a, 8)}₂ (0 becomes 1 and vice versa). Enter the result.`),
    material: { type: 'row', pattern: a, n: 8 },
    options: null,
    answer: inv,
    solution: T(`Jede Stelle wird einzeln umgedreht: ${nb(inv, 8)}₂.`, `Each place is flipped on its own: ${nb(inv, 8)}₂.`),
  };
}

/* --------------------------- erhöhtes Niveau --------------------------- */

function negateTask(r: Rand): Body {
  const x = int(r, 2, 127);
  const neg = negate(x, 8);
  return {
    type: 'bits',
    question: T(`Wie sieht −${x} als 8-Bit-Zweierkomplement aus? Gib die Bitfolge ein.`, `What does −${x} look like in 8-bit two’s complement? Enter the bit sequence.`),
    material: { type: 'row', pattern: neg.pattern, n: 8 },
    options: null,
    answer: neg.negated,
    solution: T(
      `${x} = ${nb(x, 8)}₂. Alle Bits umkehren: ${nb(neg.inverted, 8)}₂. Dann 1 addieren: ${nb(neg.negated, 8)}₂.`,
      `${x} = ${nb(x, 8)}₂. Invert all bits: ${nb(neg.inverted, 8)}₂. Then add 1: ${nb(neg.negated, 8)}₂.`,
    ),
  };
}

function readTask(r: Rand): Body {
  const p = int(r, 129, 254);
  const s = readSigned(p, 8);
  return {
    type: 'number',
    question: T(`Welche Zahl ist ${nb(p, 8)}₂ als 8-Bit-Zweierkomplement?`, `Which number is ${nb(p, 8)}₂ as 8-bit two’s complement?`),
    material: { type: 'row', pattern: p, n: 8, signed: true },
    options: null,
    answer: s,
    solution: T(
      `Die höchste Stelle zählt −128: −128 + ${p - 128} = ${signed(s)}. Ohne Vorzeichen wäre es ${p}.`,
      `The highest place counts −128: −128 + ${p - 128} = ${signed(s)}. Unsigned it would be ${p}.`,
    ),
  };
}

function subtractTask(r: Rand): Body {
  const a = int(r, 5, 60);
  const b = int(r, 5, 60);
  const s = subtract(a, b, 8);
  return {
    type: 'bits',
    question: T(`Rechne ${a} − ${b} mit 8 Bit, indem du das Zweierkomplement von ${b} addierst. Welches Bitmuster entsteht?`, `Compute ${a} − ${b} with 8 bits by adding the two’s complement of ${b}. Which bit pattern results?`),
    // nur b selbst zeigen: das Zweierkomplement ist der Lösungsweg
    material: { type: 'row', pattern: b, n: 8 },
    options: null,
    answer: s.result,
    solution: T(
      `−${b} = ${nb(s.neg.negated, 8)}₂. ${nb(patternOf(a, 8), 8)}₂ + ${nb(s.neg.negated, 8)}₂ = ${nb(s.result, 8)}₂ = ${signed(s.stored)}.${s.add.carry ? ' Die 1 vor den 8 Bit fällt weg.' : ''}`,
      `−${b} = ${nb(s.neg.negated, 8)}₂. ${nb(patternOf(a, 8), 8)}₂ + ${nb(s.neg.negated, 8)}₂ = ${nb(s.result, 8)}₂ = ${signed(s.stored)}.${s.add.carry ? ' The 1 in front of the 8 bits is dropped.' : ''}`,
    ),
  };
}

const flagCombo = (c: number, o: number) => T(`Carry ${c}, Overflow ${o}`, `Carry ${c}, Overflow ${o}`);

function flagTask(r: Rand, n: number): Body {
  // alle vier Fälle reihum, die Summanden zufällig
  const want = (Math.floor((n - 1) / TASK_COUNT) + int(r, 0, 3)) % 4;
  let a = 0;
  let b = 0;
  for (let guard = 0; guard < 400; guard++) {
    a = int(r, 0, 15);
    b = int(r, 0, 15);
    const f = flags(a, b, 4);
    if (Number(f.carry) * 2 + Number(f.overflow) === want) break;
  }
  const f = flags(a, b, 4);
  const right = Number(f.carry) * 2 + Number(f.overflow);
  const all = [0, 1, 2, 3].map((v) => flagCombo(v >> 1, v & 1));
  const o = shuffle([all[right]!, ...all.filter((_, i) => i !== right)], r);
  return {
    type: 'choice',
    question: T(`Addiere ${nb(a, 4)}₂ + ${nb(b, 4)}₂ mit 4 Bit. Was gilt für Carry und Overflow (Zweierkomplement)?`, `Add ${nb(a, 4)}₂ + ${nb(b, 4)}₂ with 4 bits. What holds for carry and overflow (two’s complement)?`),
    material: { type: 'add', a, b, n: 4, signed: true },
    options: o.items,
    answer: o.answer,
    solution: T(
      `Mit Vorzeichen: ${signed(f.signed.a)} + ${inParen(f.signed.b)} = ${signed(f.signed.exact)}, gespeichert ${signed(f.signed.stored)}: Overflow ${Number(f.overflow)}. Ohne Vorzeichen: ${a} + ${b} = ${a + b}: Carry ${Number(f.carry)}.`,
      `Signed: ${signed(f.signed.a)} + ${inParen(f.signed.b)} = ${signed(f.signed.exact)}, stored ${signed(f.signed.stored)}: overflow ${Number(f.overflow)}. Unsigned: ${a} + ${b} = ${a + b}: carry ${Number(f.carry)}.`,
    ),
  };
}

function mulTask(r: Rand): Body {
  const a = int(r, 3, 13);
  const b = int(r, 3, 7);
  const m = multiply(a, b);
  return {
    type: 'bits',
    question: T(`Multipliziere schriftlich ${a.toString(2)}₂ · ${b.toString(2)}₂. Gib das Produkt als Binärzahl ein.`, `Multiply on paper ${a.toString(2)}₂ · ${b.toString(2)}₂. Enter the product as a binary number.`),
    material: { type: 'mul', a, b },
    options: null,
    answer: m.product,
    solution: T(
      `Für jede 1 im zweiten Faktor eine verschobene Zeile ${a.toString(2)} addieren: ${m.product.toString(2)}₂. Probe: ${a} · ${b} = ${m.product}.`,
      `For each 1 in the second factor add a shifted row ${a.toString(2)}: ${m.product.toString(2)}₂. Check: ${a} · ${b} = ${m.product}.`,
    ),
  };
}

function sarTask(r: Rand): Body {
  const k = int(r, 1, 2);
  let x = int(r, 3, 60);
  if (x % 2 ** k === 0) x += 1;
  const p = patternOf(-x, 8);
  const res = shiftRight(p, k, 8, true);
  return {
    type: 'number',
    question: T(`Ein 8-Bit-Register enthält −${x}. Es wird arithmetisch um ${k} Stelle${k === 1 ? '' : 'n'} nach rechts geschoben. Welche Zahl steht danach darin?`, `An 8-bit register holds −${x}. It is shifted right arithmetically by ${k} place${k === 1 ? '' : 's'}. Which number does it hold afterwards?`),
    material: { type: 'row', pattern: p, n: 8, signed: true },
    options: null,
    answer: res.signed.after,
    solution: T(
      `−${x} : ${2 ** k} ist keine ganze Zahl. Der arithmetische Shift rundet nach unten (Richtung −∞): ${signed(res.signed.after)}.`,
      `−${x} ÷ ${2 ** k} is not a whole number. The arithmetic shift rounds down (towards −∞): ${signed(res.signed.after)}.`,
    ),
  };
}

const MAKERS: ((r: Rand, n: number) => Body)[] = [addTask, columnTask, carryCount, storedTask, shiftTask, invertTask, negateTask, readTask, subtractTask, flagTask, mulTask, sarTask];

export function makeTask(number: number): BinTask {
  const n = Number.isFinite(number) ? Math.max(1, Math.min(999, Math.round(number))) : 1;
  const kind = (n - 1) % TASK_COUNT;
  const r = seededRandom(n * 7919 + 17);
  return { n, kind, level: kind < 6 ? 'basic' : 'advanced', ...MAKERS[kind]!(r, n) };
}

/** Eingabe lesen; `null`, wenn sie nicht zur Art der Antwort passt. */
export function parseAnswer(task: BinTask, input: string): number | null {
  if (task.type === 'bits') return parseBits(input);
  const value = parseSigned(input);
  if (value === null) return null;
  if (task.type === 'choice' && (value < 0 || value >= task.options!.length)) return null;
  return value;
}

export function checkTask(task: BinTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const value = parseAnswer(task, input);
  if (value === null) return 'invalid';
  return value === task.answer ? 'ok' : 'wrong';
}

/** Die richtige Antwort so, wie man sie eingibt (für Tests und Anzeige). */
export function answerText(task: BinTask): string {
  return task.type === 'bits' ? task.answer.toString(2) : String(task.answer);
}
