/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Die Werte wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus den Funktionen des
 * Modells.
 */
import { seededRandom } from '../../../sim-core';
import { formatBits } from '../../../sim-core/info';
import {
  actionOf,
  bit,
  clampInt,
  clockSamples,
  countAfter,
  dFlipFlop,
  dLatch,
  dividedFrequency,
  forbiddenRun,
  nextBefore,
  parsePattern,
  patternText,
  restLevel,
  SAMPLES,
  samplesOf,
  settle,
  shiftRegister,
  SLOTS,
  valuesOf,
  type Action,
  type Bit,
  type GateKind,
} from './model';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}
const T = (de: string, en: string): Txt => ({ de, en });

/** Material über der Frage. */
export type Material =
  | { type: 'latch'; kind: GateKind; s: Bit; r: Bit; q: Bit | null }
  | { type: 'pulses'; steps: (readonly [Bit, Bit])[] }
  | { type: 'wave'; d: string; t: number; show: 'latch' | 'ff' }
  | { type: 'shift'; value: number; serial: Bit[] }
  | { type: 'divider'; stages: number }
  | { type: 'forbidden'; kind: GateKind; speed: 'oben' | 'unten' }
  | { type: 'picture' };

export interface FlipFlopTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  material: Material;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  mono?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
type Body = Omit<FlipFlopTask, 'n' | 'kind' | 'level'>;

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

const ACTIONS: readonly Action[] = ['set', 'reset', 'hold', 'forbidden'];
const actionText: Record<Action, Txt> = {
  set: T('Setzen: Q wird 1', 'Set: Q becomes 1'),
  reset: T('Zurücksetzen: Q wird 0', 'Reset: Q becomes 0'),
  hold: T('Speichern: Q bleibt', 'Hold: Q stays'),
  forbidden: T('Verbotener Zustand', 'Forbidden state'),
};

const stateText = (q: Bit) => T(`Q = ${q}, Q\u0304 = ${q ? 0 : 1}`, `Q = ${q}, Q\u0304 = ${q ? 0 : 1}`);
const bin = (v: number, width: number) => formatBits(v, width).replace(/ /g, '\u00a0');

/** 0: Q nach dem Anlegen von S und R am NOR-Flipflop. */
function norStep(r: Rand): Body {
  const q = anyBit(r);
  const [s, rr] = pick(r, [
    [1, 0],
    [0, 1],
    [0, 0],
  ] as const);
  const res = settle('nor', q ? '1' : '0', s, rr);
  const right = res.end.q;
  const o = shuffle(
    [stateText(right), stateText(right ? 0 : 1), T('beide Ausgänge 0', 'both outputs 0')],
    r,
  );
  const why = actionOf('nor', s, rr) === 'hold' ? T('Beide Eingänge sind 0: Der alte Wert bleibt gespeichert.', 'Both inputs are 0: the old value stays stored.') : s ? T('S = 1 setzt: Q = 1.', 'S = 1 sets: Q = 1.') : T('R = 1 setzt zurück: Q = 0.', 'R = 1 resets: Q = 0.');
  return {
    question: T(`NOR-Flipflop: Gespeichert ist Q = ${q}. Jetzt liegen S = ${s} und R = ${rr} an. Was zeigen die Ausgänge danach?`, `NOR flip-flop: Q = ${q} is stored. Now S = ${s} and R = ${rr} are applied. What do the outputs show afterwards?`),
    material: { type: 'latch', kind: 'nor', s, r: rr, q },
    options: o.items,
    answer: o.answer,
    solution: why,
  };
}

/** 1: Bei welchen Eingängen speichert das Flipflop? */
function holdInputs(r: Rand): Body {
  const kind: GateKind = r() < 0.5 ? 'nor' : 'nand';
  const rest = restLevel(kind);
  const names = kind === 'nor' ? ['S', 'R'] : ['S\u0304', 'R\u0304'];
  const pairs: (readonly [Bit, Bit])[] = [
    [rest, rest],
    [bit(1 - rest), bit(1 - rest)],
    [1, 0],
    [0, 1],
  ];
  const o = shuffle(
    pairs.map(([a, b]) => T(`${names[0]} = ${a}, ${names[1]} = ${b}`, `${names[0]} = ${a}, ${names[1]} = ${b}`)),
    r,
  );
  return {
    question: T(`Bei welchen Eingängen speichert das ${kind.toUpperCase()}-Flipflop seinen Wert?`, `For which inputs does the ${kind.toUpperCase()} flip-flop keep its value?`),
    material: { type: 'picture' },
    options: o.items,
    mono: true,
    answer: o.answer,
    solution:
      kind === 'nor'
        ? T('NOR ist bei 1 aktiv. Gespeichert wird, wenn nichts aktiv ist: S = 0 und R = 0.', 'NOR is active at 1. It holds when nothing is active: S = 0 and R = 0.')
        : T('NAND ist bei 0 aktiv. Gespeichert wird, wenn nichts aktiv ist: S̄ = 1 und R̄ = 1.', 'NAND is active at 0. It holds when nothing is active: S̄ = 1 and R̄ = 1.'),
  };
}

/** 2: NAND-Fassung (bei 0 aktiv). */
function nandAction(r: Rand): Body {
  const s = anyBit(r);
  const rr = anyBit(r);
  const right = actionOf('nand', s, rr);
  const o = shuffle([actionText[right], ...ACTIONS.filter((a) => a !== right).map((a) => actionText[a])], r);
  return {
    question: T(`NAND-Flipflop: An den Eingängen liegen S\u0304 = ${s} und R\u0304 = ${rr}. Was bedeutet das?`, `NAND flip-flop: the inputs are S\u0304 = ${s} and R\u0304 = ${rr}. What does that mean?`),
    material: { type: 'latch', kind: 'nand', s, r: rr, q: null },
    options: o.items,
    answer: o.answer,
    solution: T(`Beim NAND-Flipflop wirkt eine 0. S\u0304 = ${s}, R\u0304 = ${rr} heißt: ${actionText[right].de}.`, `In a NAND flip-flop a 0 is active. S\u0304 = ${s}, R\u0304 = ${rr} means: ${actionText[right].en}.`),
  };
}

/** 3: Folge von Impulsen. */
function pulses(r: Rand): Body {
  const steps: (readonly [Bit, Bit])[] = [pick(r, [[1, 0], [0, 1]] as const)];
  while (steps.length < 5) steps.push(pick(r, [[0, 0], [0, 0], [1, 0], [0, 1]] as const));
  let before = '0' as ReturnType<typeof nextBefore>;
  for (const [s, rr] of steps) before = nextBefore('nor', before, s, rr);
  const q = before === '1' ? 1 : 0;
  const list = steps.map(([s, rr]) => `(${s}|${rr})`).join(', ');
  return {
    question: T(`Am NOR-Flipflop liegen nacheinander an (S|R): ${list}. Welchen Wert hat Q am Ende (0 oder 1)?`, `A NOR flip-flop gets one after another (S|R): ${list}. What is Q at the end (0 or 1)?`),
    material: { type: 'pulses', steps },
    options: null,
    answer: q,
    solution: T(`Nur die letzte Änderung mit S = 1 oder R = 1 zählt, (0|0) speichert. Ergebnis: Q = ${q}.`, `Only the last step with S = 1 or R = 1 counts, (0|0) holds. Result: Q = ${q}.`),
  };
}

/** 4: Zahl der Werte. */
function values(r: Rand): Body {
  const n = pick(r, [2, 3, 4, 5, 6, 8] as const);
  return {
    question: T(`Ein Register besteht aus ${n} Flipflops. Wie viele verschiedene Werte kann es speichern?`, `A register is made of ${n} flip-flops. How many different values can it store?`),
    material: { type: 'picture' },
    options: null,
    answer: valuesOf(n),
    solution: T(`Jedes Flipflop speichert 1 Bit. ${n} Bit ergeben 2 hoch ${n} = ${valuesOf(n)} Werte, von 0 bis ${valuesOf(n) - 1}.`, `Each flip-flop stores 1 bit. ${n} bits give 2 to the power of ${n} = ${valuesOf(n)} values, from 0 to ${valuesOf(n) - 1}.`),
  };
}

/** 5: Zahl der Flipflops für die Werte 0 bis max. */
function howMany(r: Rand): Body {
  const max = pick(r, [5, 9, 12, 23, 59, 99, 200] as const);
  let n = 1;
  while (valuesOf(n) <= max) n++;
  return {
    question: T(`Ein Register soll alle Zahlen von 0 bis ${max} speichern können. Wie viele Flipflops braucht man mindestens?`, `A register must be able to store all numbers from 0 to ${max}. How many flip-flops are needed at least?`),
    material: { type: 'picture' },
    options: null,
    answer: n,
    solution: T(`Mit ${n - 1} Flipflops kommt man nur bis ${valuesOf(n - 1) - 1}, mit ${n} bis ${valuesOf(n) - 1}.`, `With ${n - 1} flip-flops you only reach ${valuesOf(n - 1) - 1}, with ${n} you reach ${valuesOf(n) - 1}.`),
  };
}

function waveTask(r: Rand, show: 'latch' | 'ff'): Body {
  const c = clockSamples();
  let d = '';
  let sig: Bit[] = [];
  let other: Bit[] = [];
  let t = 0;
  // Ein Muster und eine Stelle suchen, an der sich Latch und Flipflop unterscheiden
  for (let tries = 0; tries < 40; tries++) {
    d = patternText(Array.from({ length: SLOTS }, () => anyBit(r)));
    const data = samplesOf(parsePattern(d));
    const l = dLatch(data, c);
    const f = dFlipFlop(data, c);
    sig = show === 'latch' ? l : f;
    other = show === 'latch' ? f : l;
    const places = Array.from({ length: SAMPLES }, (_, i) => i).filter((i) => i % 2 === 0 && i > 3 && l[i] !== f[i]);
    if (places.length) {
      t = pick(r, places);
      break;
    }
    t = 2 * int(r, 2, SLOTS - 1);
  }
  const q = sig[t]!;
  const slot = t / 2 + 1;
  const name = show === 'latch' ? T('D-Latches', 'D latch') : T('D-Flipflops', 'D flip-flop');
  return {
    question: T(`Q ist am Anfang 0. Welchen Wert hat der Ausgang Q des ${name.de} am Anfang von Abschnitt ${slot} (0 oder 1)?`, `Q is 0 at the start. What is the output Q of the ${name.en} at the beginning of section ${slot} (0 or 1)?`),
    material: { type: 'wave', d, t, show },
    options: null,
    answer: q,
    solution:
      show === 'latch'
        ? T(`Das Latch folgt D, solange C = 1 ist, und hält sonst den letzten Wert: Q = ${q}. Das Flipflop hätte hier ${other[t]}.`, `The latch follows D while C = 1 and otherwise keeps the last value: Q = ${q}. The flip-flop would show ${other[t]} here.`)
        : T(`Das Flipflop übernimmt D nur bei steigenden Flanken; maßgeblich ist die letzte davor: Q = ${q}. Das Latch hätte hier ${other[t]}.`, `The flip-flop takes D only at rising edges; the last one before counts: Q = ${q}. The latch would show ${other[t]} here.`),
  };
}

/** 8: Inhalt eines Schieberegisters. */
function shift(r: Rand): Body {
  const start = int(r, 0, 15);
  const serial: Bit[] = [anyBit(r), anyBit(r), anyBit(r)];
  let v = start;
  const steps: string[] = [];
  for (const b of serial) {
    v = shiftRegister(v, b, 'l', 4).value;
    steps.push(bin(v, 4));
  }
  return {
    question: T(`4-Bit-Schieberegister, Inhalt ${bin(start, 4)}. Es schiebt nach links, rechts kommen nacheinander ${serial.join(', ')} herein. Welchen Wert hat es nach 3 Takten (dezimal)?`, `4-bit shift register, content ${bin(start, 4)}. It shifts left; ${serial.join(', ')} enter on the right one after another. What is its value after 3 clock pulses (decimal)?`),
    material: { type: 'shift', value: start, serial },
    options: null,
    answer: v,
    solution: T(`Nach den Takten: ${steps.join(', ')}. Dezimal ${v}.`, `After the pulses: ${steps.join(', ')}. Decimal ${v}.`),
  };
}

/** 9: Frequenz hinter dem Teiler. */
function divider(r: Rand): Body {
  const k = int(r, 1, 5);
  const f = valuesOf(k) * pick(r, [1, 2, 5, 25, 100, 250] as const);
  const out = dividedFrequency(f, k);
  return {
    question: T(`Ein Takt mit ${f} Hz läuft durch ${k} Teilerstufen (jedes Flipflop mit Q\u0304 auf D). Welche Frequenz in Hz hat der letzte Ausgang?`, `A clock of ${f} Hz passes through ${k} divider stages (each flip-flop with Q\u0304 fed back to D). What is the frequency of the last output in Hz?`),
    material: { type: 'divider', stages: Math.min(k, 4) },
    options: null,
    answer: out,
    solution: T(`Jede Stufe halbiert: ${f} : ${valuesOf(k)} = ${out} Hz.`, `Each stage halves: ${f} : ${valuesOf(k)} = ${out} Hz.`),
  };
}

/** 10: Zählerstand. */
function counter(r: Rand): Body {
  const p = int(r, 17, 60);
  const v = countAfter(p, 4);
  return {
    question: T(`Ein 4-Bit-Zähler steht auf 0. Welchen Wert zeigt er nach ${p} Takten?`, `A 4-bit counter is at 0. Which value does it show after ${p} clock pulses?`),
    material: { type: 'divider', stages: 4 },
    options: null,
    answer: v,
    solution: T(`Nach 16 Takten beginnt er wieder bei 0. ${p} geteilt durch 16 lässt den Rest ${v}.`, `After 16 pulses it starts at 0 again. ${p} divided by 16 leaves remainder ${v}.`),
  };
}

/** 11: Gleichzeitig loslassen, ein Gatter ist schneller. */
function race(r: Rand): Body {
  const kind: GateKind = r() < 0.5 ? 'nor' : 'nand';
  const speed = r() < 0.5 ? ('oben' as const) : ('unten' as const);
  const q = forbiddenRun(kind, '0', 'beide', speed).end.q;
  const names = kind === 'nor' ? T('S und R gleichzeitig von 1 auf 0', 'S and R at the same time from 1 to 0') : T('S̄ und R̄ gleichzeitig von 0 auf 1', 'S̄ and R̄ at the same time from 0 to 1');
  const which = speed === 'oben' ? T('obere (Ausgang Q)', 'upper one (output Q)') : T('untere (Ausgang Q̄)', 'lower one (output Q̄)');
  const o = shuffle([stateText(q), stateText(q ? 0 : 1), T('Q und Q̄ bleiben gleich', 'Q and Q̄ stay equal')], r);
  return {
    question: T(`${kind.toUpperCase()}-Flipflop im verbotenen Zustand: ${names.de} gehen. Das ${which.de} Gatter ist etwas schneller. Was bleibt?`, `${kind.toUpperCase()} flip-flop in the forbidden state: ${names.en}. The ${which.en} gate is a little faster. What remains?`),
    material: { type: 'forbidden', kind, speed },
    options: o.items,
    answer: o.answer,
    solution: T(
      `Das schnellere Gatter wechselt zuerst auf ${kind === 'nor' ? 1 : 0}. Das andere sieht diesen Wert und bleibt stehen: Q = ${q}. Sind beide Gatter praktisch gleich schnell, ist das Ergebnis nicht vorhersagbar.`,
      `The faster gate switches to ${kind === 'nor' ? 1 : 0} first. The other one sees that value and stays: Q = ${q}. If both gates are practically equally fast, the result cannot be predicted.`,
    ),
  };
}

const BUILDERS: ((r: Rand) => Body)[] = [norStep, holdInputs, nandAction, pulses, values, howMany, (r) => waveTask(r, 'latch'), (r) => waveTask(r, 'ff'), shift, divider, counter, race];

export function makeTask(n: number): FlipFlopTask {
  const num = clampInt(n, 1, 999, 1);
  const kind = (num - 1) % TASK_COUNT;
  const rand = seededRandom(7919 * num + 41);
  return { n: num, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand) };
}

/** Eingetippte Zahl: nur Ziffern. */
export function parseAnswer(text: string): number | null {
  const t = text.trim();
  return /^\d{1,6}$/.test(t) ? Number(t) : null;
}

export function checkTask(task: FlipFlopTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const x = parseAnswer(answer);
  if (x === null) return 'invalid';
  if (task.options && x >= task.options.length) return 'invalid';
  return x === task.answer ? 'ok' : 'wrong';
}
