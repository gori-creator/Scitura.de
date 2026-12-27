/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar);
 * Lösungen rechnet der Modellrechner aus. Bei drei Arten schreibt man das
 * Programm selbst; geprüft wird mit mehreren Eingaben.
 */
import { seededRandom } from '../../../sim-core';
import { assemble, disassemble, runMachine, startState, toWord, wordHex, type AsmError } from '../../../sim-core/info';
import { busCount, markText, mustRun, txt, type Txt } from './model';

export const TASK_COUNT = 12;

export interface ProgramGoal {
  model: Txt;
  /** Prüffälle: Eingaben und erwartete Ausgabe. */
  tests: { input: number[]; output: number[] }[];
}
export interface AsmTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programm zur Aufgabe (wird als Liste gezeigt) oder `null`. */
  code: Txt | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  program: ProgramGoal | null;
  solution: Txt;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
const same = (s: string): Txt => txt(s, s);

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: [Txt, Txt, Txt];
  why: Txt;
}

const PARTS: Fact[] = [
  {
    q: txt('Welcher Teil addiert und subtrahiert?', 'Which part adds and subtracts?'),
    items: [txt('das Rechenwerk', 'the arithmetic unit'), txt('das Steuerwerk', 'the control unit'), txt('das Speicherwerk', 'the memory')],
    why: txt('Das Rechenwerk addiert und subtrahiert. Das Steuerwerk sagt ihm nur, wann es was tun soll.', 'The arithmetic unit adds and subtracts. The control unit only tells it what to do and when.'),
  },
  {
    q: txt('Wo steht die Adresse des nächsten Befehls?', 'Where is the address of the next instruction?'),
    items: [txt('im Befehlszähler', 'in the program counter'), txt('im Akkumulator', 'in the accumulator'), txt('im Befehlsregister', 'in the instruction register')],
    why: txt('Der Befehlszähler enthält die Adresse. Im Befehlsregister steht der Befehl, der gerade ausgeführt wird.', 'The program counter holds the address. The instruction register holds the instruction being executed.'),
  },
  {
    q: txt('Worüber wandern Daten zwischen Prozessor und Speicher?', 'What do data travel on between processor and memory?'),
    items: [txt('über den Datenbus', 'the data bus'), txt('über den Adressbus', 'the address bus'), txt('über den Befehlszähler', 'the program counter')],
    why: txt('Der Adressbus nennt nur die Zelle. Der Inhalt läuft über den Datenbus.', 'The address bus only names the cell. The content travels on the data bus.'),
  },
  {
    q: txt('Welcher Teil liest den Befehl und steuert die anderen Teile?', 'Which part reads the instruction and controls the other parts?'),
    items: [txt('das Steuerwerk', 'the control unit'), txt('das Rechenwerk', 'the arithmetic unit'), txt('die Ein- und Ausgabe', 'input and output')],
    why: txt('Das Steuerwerk dekodiert den Befehl und schaltet die passenden Wege frei.', 'The control unit decodes the instruction and opens the right paths.'),
  },
];
const CYCLE: Fact[] = [
  {
    q: txt('In welcher Reihenfolge läuft ein Befehlszyklus?', 'In which order does an instruction cycle run?'),
    items: [txt('Holen, Dekodieren, Ausführen', 'fetch, decode, execute'), txt('Dekodieren, Holen, Ausführen', 'decode, fetch, execute'), txt('Holen, Ausführen, Dekodieren', 'fetch, execute, decode')],
    why: txt('Erst muss der Befehl da sein, dann wird er entschlüsselt, dann ausgeführt.', 'First the instruction has to be there, then it is decoded, then executed.'),
  },
  {
    q: txt('Wann wird der Befehlszähler um 1 erhöht?', 'When does the program counter increase by 1?'),
    items: [txt('beim Holen jedes Befehls', 'when fetching each instruction'), txt('nur bei einem Sprung', 'only at a jump'), txt('erst nach HALT', 'only after HALT')],
    why: txt('Beim Holen zählt er weiter. Ein Sprung überschreibt ihn danach mit einer neuen Adresse.', 'It counts on while fetching. A jump then overwrites it with a new address.'),
  },
  {
    q: txt('Was macht JMP 3 mit dem Befehlszähler?', 'What does JMP 3 do to the program counter?'),
    items: [txt('Er bekommt den Wert 3.', 'It gets the value 3.'), txt('Er wird um 3 größer.', 'It grows by 3.'), txt('Er bleibt gleich.', 'It stays the same.')],
    why: txt('JMP schreibt die Zieladresse in den Befehlszähler. Der nächste Befehl kommt aus Zelle 3.', 'JMP writes the target address into the program counter. The next instruction comes from cell 3.'),
  },
];
const BOTTLENECK: Fact[] = [
  {
    q: txt('Warum spricht man vom Von-Neumann-Flaschenhals?', 'Why do people speak of the von Neumann bottleneck?'),
    items: [
      txt('Befehle und Daten teilen sich einen Weg zum Speicher.', 'Instructions and data share one path to memory.'),
      txt('Der Speicher hat zu wenige Zellen.', 'The memory has too few cells.'),
      txt('Das Rechenwerk kann nur addieren.', 'The arithmetic unit can only add.'),
    ],
    why: txt('Über denselben Bus geht immer nur eins: Befehl oder Daten. Das andere wartet.', 'Only one thing can use the same bus at a time: instruction or data. The other one waits.'),
  },
  {
    q: txt('Was ist bei der Harvard-Architektur anders?', 'What is different in the Harvard architecture?'),
    items: [
      txt('Befehle und Daten haben getrennte Speicher und Wege.', 'Instructions and data have separate memories and paths.'),
      txt('Es gibt kein Steuerwerk.', 'There is no control unit.'),
      txt('Befehle werden rückwärts ausgeführt.', 'Instructions run backwards.'),
    ],
    why: txt('So kann der nächste Befehl schon kommen, während noch Daten unterwegs sind.', 'So the next instruction can arrive while data are still on their way.'),
  },
  {
    q: txt('Der Speicher ist langsam. Der Prozessor rechnet nun doppelt so schnell. Was gilt?', 'Memory is slow. The processor now calculates twice as fast. What is true?'),
    items: [
      txt('Das Programm wird weniger als doppelt so schnell.', 'The program gets less than twice as fast.'),
      txt('Das Programm wird genau doppelt so schnell.', 'The program gets exactly twice as fast.'),
      txt('Das Programm wird langsamer.', 'The program gets slower.'),
    ],
    why: txt('Nur das Rechnen wird kürzer. Die Wartezeit auf den Speicher bleibt.', 'Only the calculating gets shorter. The waiting time for memory stays.'),
  },
];
export const taskFacts = { PARTS, CYCLE, BOTTLENECK };

const fromFact = (f: Fact, rand: () => number): Pick<AsmTask, 'question' | 'options' | 'answer' | 'solution'> => ({ question: f.q, ...choice(f.items, rand), solution: f.why });
const outputs = (source: string, input: number[] = []) => [...mustRun(source, input).end.output];

/** Aufgabe Nr. `n` (1 … 999); die Art wechselt der Reihe nach. */
export function makeTask(n: number): AsmTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7919 + 13);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as AsmTask['level'], code: null, options: null, answer: 0, program: null };
  const pick = <T>(list: readonly T[]): T => list[round % list.length]!;

  switch (kind) {
    case 1:
      return { ...base, ...fromFact(pick(PARTS), rand) };
    case 2: {
      const [a, b, c] = [int(10, 40), int(5, 30), int(2, 9)];
      const code = same(`LOAD #${a} / ADD #${b} / SUB #${c} / HALT`);
      return {
        ...base,
        code,
        question: txt('Welche Zahl steht am Ende im Akkumulator?', 'Which number is in the accumulator at the end?'),
        answer: mustRun(code.de).end.acc,
        solution: txt(`${a} + ${b} − ${c} = ${a + b - c}`, `${a} + ${b} − ${c} = ${a + b - c}`),
      };
    }
    case 3: {
      // Direkt oder über die Adresse: LOAD 3 gegen LOAD #3
      const value = int(20, 90);
      const hash = round % 2 === 1;
      const code = same(`LOAD ${hash ? '#' : ''}3 / OUT / HALT / DAT ${value}`);
      return {
        ...base,
        code,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        answer: outputs(code.de)[0]!,
        solution: hash
          ? txt(`Mit # ist die Zahl selbst gemeint: 3. LOAD 3 ohne # hätte ${value} geholt.`, `With # the number itself is meant: 3. LOAD 3 without # would have fetched ${value}.`)
          : txt(`Ohne # ist 3 eine Adresse. In Zelle 3 steht ${value}.`, `Without # the 3 is an address. Cell 3 holds ${value}.`),
      };
    }
    case 4:
      return { ...base, ...fromFact(pick(CYCLE), rand) };
    case 5: {
      const k = int(3, 19);
      const tests = [4, 0, 25].map((x) => ({ input: [x], output: [x + k] }));
      return {
        ...base,
        question: txt(`Schreib ein Programm: Lies eine Zahl ein, addiere ${k} und gib das Ergebnis aus.`, `Write a program: read a number, add ${k} and output the result.`),
        program: { model: same(`IN / ADD #${k} / OUT / HALT`), tests },
        solution: txt('IN holt die Eingabe in den Akkumulator, dort wird auch gerechnet.', 'IN brings the input into the accumulator, and that is where the calculation happens.'),
      };
    }
    case 6: {
      // Verzweigung: Wohin geht es weiter?
      const a = int(3, 9);
      const zero = rand() < 0.5;
      const b = zero ? a : a - int(1, 2);
      const code = same(`LOAD #${a} / SUB #${b} / JZ 5 / OUT / HALT / HALT`);
      return {
        ...base,
        code,
        question: txt('Welche Zahl steht nach dem Befehl JZ 5 im Befehlszähler?', 'Which number is in the program counter after the instruction JZ 5?'),
        answer: mustRun(code.de).cycles[2]!.after.pc,
        solution: zero
          ? txt(`${a} − ${b} = 0, also wird gesprungen: Befehlszähler 5.`, `${a} − ${b} = 0, so it jumps: program counter 5.`)
          : txt(`${a} − ${b} = ${a - b}, nicht 0. Kein Sprung, es geht mit Zelle 3 weiter.`, `${a} − ${b} = ${a - b}, not 0. No jump, it goes on with cell 3.`),
      };
    }
    case 7: {
      const [k, d] = [int(2, 5), int(2, 6)];
      const code = markText(`LOAD #0 / schleife: ADD #${d} / STORE summe / LOAD n / SUB #1 / STORE n / JZ ende / LOAD summe / JMP schleife / ende: LOAD summe / OUT / HALT / n: DAT ${k} / summe: DAT 0`);
      return {
        ...base,
        code,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        answer: outputs(code.de)[0]!,
        solution: txt(`Die Schleife läuft ${k}-mal und addiert jedes Mal ${d}: ${k} · ${d} = ${k * d}.`, `The loop runs ${k} times and adds ${d} each time: ${k} · ${d} = ${k * d}.`),
      };
    }
    case 8: {
      const addr = int(10, 15);
      const ops = [
        [1, 3, 4],
        [4, 6, 3],
        [8, 9, 1],
        [3, 1, 6],
      ][round % 4]!;
      const [w, x, y] = ops.map((c) => disassemble(c * 256 + addr)!) as [string, string, string];
      const hex = wordHex(ops[0]! * 256 + addr);
      const table = '1 LOAD, 3 STORE, 4 ADD, 6 SUB, 8 JMP, 9 JZ';
      return {
        ...base,
        question: txt(`In einer Zelle steht hexadezimal ${hex}. Welcher Befehl ist das? (Codes: ${table})`, `A cell holds hexadecimal ${hex}. Which instruction is it? (codes: ${table})`),
        ...choice([same(w), same(x), same(y)], rand),
        solution: txt(
          `Die erste Ziffer ${hex[0]} ist der Befehl. ${hex.slice(1)} ist als Dezimalzahl ${addr}, also Zelle ${addr}.`,
          `The first digit ${hex[0]} is the instruction. ${hex.slice(1)} is ${addr} as a decimal number, so cell ${addr}.`,
        ),
      };
    }
    case 9: {
      const variant = round % 3;
      const pairs: [number, number][] = [
        [20, 6],
        [5, 5],
        [3, 11],
      ];
      return {
        ...base,
        question: [
          txt('Schreib ein Programm: Lies zwei Zahlen ein und gib ihre Summe aus.', 'Write a program: read two numbers and output their sum.'),
          txt('Schreib ein Programm: Lies zwei Zahlen ein und gib „zweite minus erste“ aus.', 'Write a program: read two numbers and output “second minus first”.'),
          txt('Schreib ein Programm: Lies zwei Zahlen ein und gib „das Doppelte der ersten plus die zweite“ aus.', 'Write a program: read two numbers and output “twice the first plus the second”.'),
        ][variant]!,
        program: {
          model: same(['IN / STORE 20 / IN / ADD 20 / OUT / HALT', 'IN / STORE 20 / IN / SUB 20 / OUT / HALT', 'IN / STORE 20 / ADD 20 / STORE 20 / IN / ADD 20 / OUT / HALT'][variant]!),
          tests: pairs.map(([a, b]) => ({ input: [a, b], output: [[a + b, b - a, 2 * a + b][variant]!] })),
        },
        solution: txt('Die erste Zahl muss in den Speicher, sonst überschreibt IN sie im Akkumulator.', 'The first number has to go to memory, or IN overwrites it in the accumulator.'),
      };
    }
    case 10: {
      const code = same(
        [
          ['LOAD 6', 'ADD 7', 'STORE 6', 'HALT'],
          ['LOAD #4', 'ADD 7', 'OUT', 'HALT'],
          ['LOAD 6', 'SUB #1', 'STORE 6', 'STORE 7', 'HALT'],
        ][round % 3]!.join(' / '),
      );
      const run = mustRun(code.de);
      const { fetch, data } = busCount(run.cycles);
      return {
        ...base,
        code,
        question: txt('Wie oft wird insgesamt auf den Speicher zugegriffen (Befehle holen und Daten)?', 'How many memory accesses are there in total (fetching instructions and data)?'),
        answer: fetch + data,
        solution: txt(
          `${fetch} Befehle holen und ${data}-mal Daten lesen oder schreiben: ${fetch} + ${data} = ${fetch + data}. HALT wird auch geholt, # braucht keinen Zugriff.`,
          `Fetch ${fetch} instructions and read or write data ${data === 1 ? 'once' : `${data} times`}: ${fetch} + ${data} = ${fetch + data}. HALT is fetched too, # needs no access.`,
        ),
      };
    }
    case 11:
      return { ...base, ...fromFact(pick(BOTTLENECK), rand) };
    default: {
      const goals: { q: Txt; model: string; f: (x: number) => number[]; inputs: number[]; why: Txt }[] = [
        {
          q: txt('Schreib ein Programm: Lies eine Zahl ab 1 ein und zähle rückwärts bis 1. Gib jede Zahl aus.', 'Write a program: read a number from 1 up and count down to 1. Output every number.'),
          model: 'IN / schleife: OUT / SUB #1 / JZ ende / JMP schleife / ende: HALT',
          f: (x) => Array.from({ length: x }, (_, i) => x - i),
          inputs: [3, 1, 6],
          why: txt('JZ beendet die Schleife bei 0, JMP springt zurück.', 'JZ ends the loop at 0, JMP jumps back.'),
        },
        {
          q: txt('Schreib ein Programm: Lies eine Zahl ein. Gib 1 aus, wenn sie negativ ist, sonst 0.', 'Write a program: read a number. Output 1 if it is negative, otherwise 0.'),
          model: 'IN / JN ende / LOAD #0 / OUT / HALT / ende: LOAD #1 / OUT / HALT',
          f: (x) => [x < 0 ? 1 : 0],
          inputs: [-4, 0, 7],
          why: txt('JN springt nur bei einer negativen Zahl. Jeder Zweig braucht sein eigenes HALT.', 'JN jumps only for a negative number. Each branch needs its own HALT.'),
        },
        {
          q: txt('Schreib ein Programm: Lies eine Zahl ein und gib ihr Dreifaches aus.', 'Write a program: read a number and output three times that number.'),
          model: 'IN / STORE 20 / ADD 20 / ADD 20 / OUT / HALT',
          f: (x) => [3 * x],
          inputs: [4, 0, 15],
          why: txt('Malnehmen kann der Rechner nicht, aber mehrmals addieren.', 'The computer cannot multiply, but it can add several times.'),
        },
      ];
      const g = pick(goals);
      return { ...base, question: g.q, program: { model: markText(g.model), tests: g.inputs.map((x) => ({ input: [x], output: g.f(x) })) }, solution: g.why };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Prüfen                                                              */
/* ------------------------------------------------------------------ */

export type Verdict = 'ok' | 'wrong' | 'invalid';
export type Judgement = { why: 'error'; error: AsmError } | { why: 'output'; input: number[]; got: number[]; want: number[] } | { why: 'stop'; reason: string; input: number[] } | { why: 'endless'; input: number[] };

/** Selbst geschriebenes Programm mit allen Prüffällen laufen lassen; `null` heißt richtig. */
export function judgeProgram(goal: ProgramGoal, source: string): Judgement | null {
  const p = assemble(source);
  if ('error' in p) return { why: 'error', error: p.error };
  for (const { input, output } of goal.tests) {
    const { end } = runMachine(startState(p.memory, input), 400);
    if (!end.stop) return { why: 'endless', input };
    if (end.stop !== 'halt') return { why: 'stop', reason: end.stop, input };
    const got = [...end.output];
    if (got.length !== output.length || got.some((x, i) => toWord(x) !== toWord(output[i]!))) return { why: 'output', input, got, want: output };
  }
  return null;
}

/** Antwort prüfen: Nummer, Zahl oder Programm. */
export function checkTask(task: AsmTask, input: string): Verdict {
  const s = input.trim();
  if (task.program) return s === '' ? 'invalid' : judgeProgram(task.program, s) ? 'wrong' : 'ok';
  const t = s.replace(/^−/, '-');
  if (!/^-?\d{1,6}$/.test(t)) return 'invalid';
  const x = Number(t);
  if (!task.options) return x === task.answer ? 'ok' : 'wrong';
  if (x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
