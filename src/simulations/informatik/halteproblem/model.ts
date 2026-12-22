/**
 * Rechenlogik ohne Zeichnen: Collatz-Folge, einfache Halte-Prüfer, der
 * Widerspruch, die Diagonaltabelle und die Fälle zum Einordnen.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { PROGRAMS, trace, type ProgramDef, type Truth } from './programs';

/* ---------------- Collatz ---------------- */

export const MAX_START = 1_000_000_000;
/** Sicherheitsgrenze der Folgenlänge (für Startzahlen bis 10⁹ reichen rund 1000). */
export const COLLATZ_CAP = 5000;

export interface Collatz {
  start: number;
  /** Alle Glieder als Ganzzahlen ohne Überlauf. */
  seq: bigint[];
  steps: number;
  peak: bigint;
  peakAt: number;
  reachedOne: boolean;
}

export const clampStart = (n: number): number => Math.max(1, Math.min(MAX_START, Math.round(Number.isFinite(n) ? n : 1)));

export function collatz(start: number, cap = COLLATZ_CAP): Collatz {
  const s = clampStart(start);
  const one = BigInt(1);
  const two = BigInt(2);
  const three = BigInt(3);
  let n = BigInt(s);
  const seq = [n];
  let peak = n;
  let peakAt = 0;
  while (n !== one && seq.length <= cap) {
    n = n % two === BigInt(0) ? n / two : three * n + one;
    seq.push(n);
    if (n > peak) {
      peak = n;
      peakAt = seq.length - 1;
    }
  }
  return { start: s, seq, steps: seq.length - 1, peak, peakAt, reachedOne: n === one };
}

/** Schnellwahl mit bekannten, auffälligen Startzahlen. */
export const QUICK_STARTS: readonly number[] = [1, 7, 27, 97, 871, 6171, 77031, 837799];

/* ---------------- Einfache Halte-Prüfer ---------------- */

export type CheckerId = 'loop' | 'bound' | 'repeat' | 'careful';
export type Answer = Truth;

export interface Checker {
  id: CheckerId;
  name: Txt;
  rule: Txt;
  usesK: boolean;
}

export const CHECKERS: readonly Checker[] = [
  { id: 'loop', name: txt('Schleifen-Blick', 'Loop glance'), rule: txt('Hat das Programm keine Schleife, sagt er „hält“. Sonst sagt er „läuft ewig“.', 'If the program has no loop it says “halts”. Otherwise it says “runs forever”.'), usesK: false },
  { id: 'bound', name: txt('Geduld bis k', 'Patience up to k'), rule: txt('Er führt höchstens k Schritte aus. Hält das Programm bis dahin, sagt er „hält“, sonst „läuft ewig“.', 'It runs at most k steps. If the program halts by then it says “halts”, otherwise “runs forever”.'), usesK: true },
  { id: 'repeat', name: txt('Wiederholungs-Finder', 'Repeat finder'), rule: txt('Er führt höchstens k Schritte aus. Wiederholt sich ein Zustand, sagt er „läuft ewig“. In allen anderen Fällen sagt er „hält“.', 'It runs at most k steps. If a state repeats it says “runs forever”. In every other case it says “halts”.'), usesK: true },
  { id: 'careful', name: txt('Vorsichtiger Prüfer', 'Careful checker'), rule: txt('Er sagt „hält“ nach einem vollen Lauf und „läuft ewig“ bei wiederholtem Zustand. Sonst sagt er ehrlich „weiß nicht“.', 'It says “halts” after a complete run and “runs forever” on a repeated state. Otherwise it honestly says “don’t know”.'), usesK: true },
];

export const checkerById = (id: string): Checker => CHECKERS.find((c) => c.id === id) ?? CHECKERS[0]!;

export const hasLoop = (def: ProgramDef): boolean => def.lines.some((l) => /^\s*(while|for)\b/.test(l));

export function judge(checker: CheckerId, def: ProgramDef, k: number): Answer {
  if (checker === 'loop') return hasLoop(def) ? 'forever' : 'halts';
  const t = trace(def, k);
  if (t.halted) return 'halts';
  if (checker === 'bound') return 'forever';
  if (t.repeat) return 'forever';
  return checker === 'repeat' ? 'halts' : 'unknown';
}

/** Bewertung einer Antwort: „weiß nicht“ ist nie falsch, aber unvollständig. */
export type Rating = 'right' | 'wrong' | 'open' | 'nobody';

export function rate(answer: Answer, truth: Truth): Rating {
  if (answer === 'unknown') return 'open';
  if (truth === 'unknown') return 'nobody';
  return answer === truth ? 'right' : 'wrong';
}

export interface Result {
  program: ProgramDef;
  answer: Answer;
  rating: Rating;
}

const cache = new Map<string, Result[]>();

/** Alle Programme testen; das Ergebnis wird gemerkt, weil jedes Bild es braucht. */
export function testAll(checker: CheckerId, k: number): Result[] {
  const key = `${checker} ${k}`;
  let list = cache.get(key);
  if (!list) {
    list = PROGRAMS.map((program) => {
      const answer = judge(checker, program, k);
      return { program, answer, rating: rate(answer, program.truth) };
    });
    if (cache.size > 40) cache.clear();
    cache.set(key, list);
  }
  return list;
}

/* ---------------- Der Widerspruch ---------------- */

export const STRANGE_CODE: readonly string[] = ['def strange(p):', '    if halts(p, p):', '        while True:', '            pass', '    else:', '        return'];

export type Guess = 'offen' | 'ja' | 'nein';

export interface ProofStep {
  /** Zeile in STRANGE_CODE (1-basiert), 0 = keine. */
  line: number;
  text: Txt;
}

/** Beweisschritte; ohne gewählte Antwort endet die Folge bei der Frage. */
export function proofSteps(guess: Guess): ProofStep[] {
  const base: ProofStep[] = [
    { line: 0, text: txt('Annahme: Es gibt ein Programm halts(p, x). Es antwortet immer nach endlich vielen Schritten und immer richtig, ob p mit der Eingabe x hält.', 'Assumption: there is a program halts(p, x). It always answers after finitely many steps, and always correctly, whether p halts on input x.') },
    { line: 1, text: txt('Daraus lässt sich strange bauen. Die Eingabe p ist selbst ein Programm (als Text).', 'From it we can build strange. Its input p is itself a program (as text).') },
    { line: 2, text: txt('Nun rufen wir strange(strange) auf. Zuerst fragt es halts(strange, strange). Was antwortet halts? Lege es fest.', 'Now we call strange(strange). First it asks halts(strange, strange). What does halts answer? You decide.') },
  ];
  if (guess === 'offen') return base;
  const yes = guess === 'ja';
  return [
    ...base,
    yes
      ? { line: 3, text: txt('halts sagt True: „strange(strange) hält.“ Dann nimmt strange den Zweig mit while True.', 'halts says True: “strange(strange) halts.” Then strange takes the branch with while True.') }
      : { line: 6, text: txt('halts sagt False: „strange(strange) läuft ewig.“ Dann nimmt strange den else-Zweig.', 'halts says False: “strange(strange) runs forever.” Then strange takes the else branch.') },
    yes
      ? { line: 4, text: txt('Diese Schleife hat keinen Ausgang. strange(strange) läuft also ewig.', 'This loop has no exit. So strange(strange) runs forever.') }
      : { line: 6, text: txt('return beendet den Aufruf. strange(strange) hält also.', 'return ends the call. So strange(strange) halts.') },
    { line: 2, text: yes
      ? txt('Widerspruch: halts hatte „hält“ behauptet, das Programm läuft aber ewig. Die Antwort True war falsch.', 'Contradiction: halts claimed “halts”, but the program runs forever. The answer True was wrong.')
      : txt('Widerspruch: halts hatte „läuft ewig“ behauptet, das Programm hält aber. Die Antwort False war falsch.', 'Contradiction: halts claimed “runs forever”, but the program halts. The answer False was wrong.') },
    { line: 0, text: txt('Beide Antworten sind falsch, und halts muss antworten. Also gibt es halts nicht. Das gilt auf jedem Rechner, auch auf einem beliebig schnellen: Im Beweis kommt keine Zeit vor.', 'Both answers are wrong, and halts has to answer. So halts does not exist. This holds on every computer, however fast: time plays no part in the proof.') },
  ];
}

/* ---------------- Diagonaltabelle ---------------- */

export const MIN_SIZE = 2;
export const MAX_SIZE = 6;
export const clampSize = (n: number): number => Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(Number.isFinite(n) ? n : 4)));

/** true = „Programm i hält bei Eingabe j“. */
export type Table = boolean[][];

export function seededTable(n: number, seed: number): Table {
  const rand = seededRandom(seed * 97 + n * 13 + 5);
  rand();
  return Array.from({ length: n }, () => Array.from({ length: n }, () => rand() < 0.5));
}

export const encodeTable = (t: Table): string => t.map((r) => r.map((c) => (c ? '1' : '0')).join('')).join('');

/** Code aus dem Link; ungültig oder falsche Länge ergibt die Starttabelle. */
export function decodeTable(code: string, n: number): Table {
  const size = clampSize(n);
  if (code.length !== size * size || !/^[01]+$/.test(code)) return seededTable(size, 1);
  return Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => code[i * size + j] === '1'));
}

export const toggle = (t: Table, i: number, j: number): Table => t.map((r, a) => r.map((c, b) => (a === i && b === j ? !c : c)));

/** Zeile von strange: auf der Diagonale immer das Gegenteil. */
export const strangeRow = (t: Table): boolean[] => t.map((r, i) => !r[i]);

/** Gibt es eine Zeile der Tabelle, die mit strange übereinstimmt? (Antwort immer nein.) */
export const rowOfStrange = (t: Table): number => {
  const s = strangeRow(t);
  return t.findIndex((r) => r.every((c, j) => c === s[j]));
};

/* ---------------- Einordnen ---------------- */

/** a entscheidbar und schnell, b entscheidbar aber zu langsam, c nur halbentscheidbar, d nicht einmal das. */
export type Kind = 'a' | 'b' | 'c' | 'd';
export const KINDS: readonly Kind[] = ['a', 'b', 'c', 'd'];

export const KIND_NAMES: Record<Kind, Txt> = {
  a: txt('entscheidbar und schnell', 'decidable and fast'),
  b: txt('lösbar, aber zu langsam', 'solvable but too slow'),
  c: txt('nur halbentscheidbar', 'only semi-decidable'),
  d: txt('nicht einmal halbentscheidbar', 'not even semi-decidable'),
};

export const KIND_HELP: Record<Kind, Txt> = {
  a: txt('Ein Verfahren antwortet immer richtig mit Ja oder Nein, in brauchbarer Zeit.', 'A procedure always answers yes or no correctly, in reasonable time.'),
  b: txt('Ein Verfahren liefert immer die Antwort, braucht aber für größere Eingaben astronomisch lange.', 'A procedure always delivers the answer but takes astronomically long for larger inputs.'),
  c: txt('Jedes Ja findet man irgendwann. Bei Nein kann man ewig warten. Nicht entscheidbar.', 'Every yes is found eventually. For no you may wait forever. Not decidable.'),
  d: txt('Nicht einmal jedes Ja lässt sich nach endlicher Zeit bestätigen.', 'Not even every yes can be confirmed in finite time.'),
};

export interface Case {
  short: Txt;
  text: Txt;
  kind: Kind;
  why: Txt;
}

const C = (short: Txt, text: Txt, kind: Kind, why: Txt): Case => ({ short, text, kind, why });

export const CASES: readonly Case[] = [
  C(txt('Zahl gerade?', 'Number even?'), txt('Ist eine gegebene ganze Zahl gerade?', 'Is a given integer even?'), 'a', txt('Ein Blick auf die letzte Ziffer genügt.', 'One look at the last digit is enough.')),
  C(txt('Hält es je?', 'Does it halt?'), txt('Hält ein gegebenes Programm mit gegebener Eingabe?', 'Does a given program halt on a given input?'), 'c', txt('Hält es, merkt man das beim Ausführen. Ein allgemeines „Nein“ kann kein Verfahren liefern (Halteproblem).', 'If it halts, running it shows that. No procedure can deliver a general “no” (halting problem).')),
  C(txt('Alle Rundreisen', 'All round trips'), txt('Die kürzeste Rundreise durch 30 Städte finden, indem man alle Reihenfolgen durchprobiert.', 'Find the shortest round trip through 30 cities by trying every order.'), 'b', txt('Es sind rund 4 · 10³⁰ Rundreisen. Das Verfahren endet, aber nicht zu unseren Lebzeiten.', 'There are about 4 · 10³⁰ round trips. The procedure ends, but not in our lifetime.')),
  C(txt('Läuft ewig?', 'Runs forever?'), txt('Läuft ein gegebenes Programm mit gegebener Eingabe ewig?', 'Does a given program run forever on a given input?'), 'd', txt('Könnte man jedes „ewig“ bestätigen, wäre zusammen mit dem Ausführen das Halteproblem entscheidbar.', 'If every “forever” could be confirmed, then together with running the program the halting problem would be decidable.')),
  C(txt('In 1000 Schritten?', 'Within 1000 steps?'), txt('Hält ein gegebenes Programm nach höchstens 1000 Schritten?', 'Does a given program halt within 1000 steps?'), 'a', txt('1000 Schritte ausführen, dann steht die Antwort fest. Die feste Grenze macht den Unterschied.', 'Run 1000 steps and the answer is known. The fixed bound makes the difference.')),
  C(txt('Gibt es je aus?', 'Ever prints?'), txt('Gibt ein gegebenes Programm irgendwann etwas aus?', 'Does a given program ever print something?'), 'c', txt('Die erste Ausgabe sieht man beim Ausführen. Dass nie eine kommt, lässt sich allgemein nicht feststellen (Satz von Rice).', 'Running it shows the first output. That none ever comes cannot be determined in general (Rice’s theorem).')),
  C(txt('64 Scheiben', '64 discs'), txt('Alle Züge der Türme von Hanoi mit 64 Scheiben ausgeben.', 'Print all moves of the Towers of Hanoi with 64 discs.'), 'b', txt('2⁶⁴ − 1 Züge: berechenbar, aber bei einer Milliarde Zügen je Sekunde dauert es rund 585 Jahre.', '2⁶⁴ − 1 moves: computable, but at a billion moves per second it takes about 585 years.')),
  C(txt('Immer dasselbe?', 'Always the same?'), txt('Liefern zwei gegebene Programme bei jeder Eingabe dasselbe?', 'Do two given programs give the same result for every input?'), 'd', txt('Weder Ja noch Nein lässt sich allgemein nach endlicher Zeit bestätigen.', 'Neither yes nor no can be confirmed in finite time in general.')),
  C(txt('Automat: Wort?', 'Automaton: word?'), txt('Akzeptiert ein gegebener endlicher Automat ein gegebenes Wort?', 'Does a given finite automaton accept a given word?'), 'a', txt('Ein Schritt je Zeichen, dann ist man fertig.', 'One step per character and you are done.')),
  C(txt('Leeres Band', 'Blank tape'), txt('Hält eine gegebene Turingmaschine, wenn sie auf leerem Band startet?', 'Does a given Turing machine halt when started on a blank tape?'), 'c', txt('Laufen lassen findet jedes Halten. Entscheidbar ist es nicht.', 'Running it finds every halt. It is not decidable.')),
  C(txt('Alle Auswahlen', 'All selections'), txt('Aus 100 Dingen die beste Auswahl finden, indem man alle 2¹⁰⁰ Auswahlen durchprobiert.', 'Find the best selection of 100 items by trying all 2¹⁰⁰ selections.'), 'b', txt('2¹⁰⁰ sind rund 10³⁰ Fälle: endlich viele, aber praktisch unerreichbar.', '2¹⁰⁰ is about 10³⁰ cases: finitely many, but out of reach in practice.')),
  C(txt('Hält immer?', 'Always halts?'), txt('Hält ein gegebenes Programm bei jeder Eingabe?', 'Does a given program halt on every input?'), 'd', txt('Schwerer als das Halteproblem: Unendlich viele Eingaben müssten alle halten.', 'Harder than the halting problem: all of infinitely many inputs would have to halt.')),
];

export const emptySort = (): string => '0'.repeat(CASES.length);
const CODES = '0abcd';

/** Zuordnung aus dem Link: je Fall eine Ziffer 0 (offen) bis 4. */
export function decodeSort(code: string): (Kind | null)[] {
  const ok = code.length === CASES.length && /^[0-4]+$/.test(code);
  return CASES.map((_, i) => (ok && code[i] !== '0' ? (CODES[Number(code[i])] as Kind) : null));
}

export const encodeSort = (list: readonly (Kind | null)[]): string => list.map((k) => (k ? CODES.indexOf(k) : 0)).join('');

export const countRight = (list: readonly (Kind | null)[]): number => list.filter((k, i) => k === CASES[i]!.kind).length;
