/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Programme wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus der Rechenlogik.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { CASES, collatz, KIND_NAMES, KINDS, seededTable, strangeRow, type Table } from './model';
import { trace, type ProgramDef } from './programs';

export const TASK_COUNT = 12;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programmzeilen zur Aufgabe. */
  code: readonly string[] | null;
  /** Diagonaltabelle zur Aufgabe. */
  table: Table | null;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

/** Ein Programm für Aufgaben (ohne Anzeige-Angaben). */
export const taskProgram = (lines: readonly string[]): ProgramDef => ({
  id: 'straight',
  title: txt('', ''),
  short: txt('', ''),
  lines,
  truth: 'halts',
  method: 'run',
  proof: txt('', ''),
  watch: 'x',
  image: 'lupe',
});

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg, höchstens vier. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export const rowString = (row: readonly boolean[]): string => row.map((h) => (h ? 'h' : '∞')).join(' ');

/** Startzahlen mit höchstens 20 Collatz-Schritten. */
const SMALL_STARTS: readonly number[] = [3, 5, 6, 10, 11, 12, 13, 17, 20, 21, 22, 23, 24, 26, 34, 35, 36, 40, 44, 45, 46, 52, 53, 56, 58, 60, 64, 68, 69, 70];

/** Wahre und falsche Sätze zum Halteproblem. */
export const TRUE_STATEMENTS: readonly Txt[] = [
  txt('Für manche Programme kann man beweisen, dass sie nie halten.', 'For some programs one can prove that they never halt.'),
  txt('Hält ein Programm, so lässt sich das durch Ausführen feststellen.', 'If a program halts, running it will show that.'),
  txt('Kein Verfahren entscheidet für alle Programme und Eingaben, ob sie halten.', 'No procedure decides for all programs and inputs whether they halt.'),
  txt('Das Halteproblem ist halbentscheidbar.', 'The halting problem is semi-decidable.'),
  txt('Ob nach höchstens 100 Schritten gehalten wird, ist entscheidbar.', 'Whether a program halts within 100 steps is decidable.'),
  txt('Auch ein beliebig schneller Rechner löst das Halteproblem nicht.', 'Even an arbitrarily fast computer does not solve the halting problem.'),
];

export const FALSE_STATEMENTS: readonly Txt[] = [
  txt('Man muss nur lange genug warten, dann weiß man es.', 'You only have to wait long enough to know.'),
  txt('Mit einem schnelleren Rechner ließe sich das Halteproblem lösen.', 'A faster computer could solve the halting problem.'),
  txt('Bei keinem einzigen Programm weiß man, ob es hält.', 'Not for a single program is it known whether it halts.'),
  txt('Das Halteproblem ist nur noch nicht gelöst worden.', 'The halting problem just has not been solved yet.'),
  txt('Die Collatz-Frage beweist, dass es unentscheidbar ist.', 'The Collatz question proves that it is undecidable.'),
  txt('Läuft ein Programm sehr lange, so hält es nie.', 'If a program runs very long it never halts.'),
  txt('Ein Programm, das nicht hält, ist immer fehlerhaft geschrieben.', 'A program that does not halt is always badly written.'),
];

const LIMIT_WRONG: readonly Txt[] = [
  txt('Dass das Programm ewig läuft.', 'That the program runs forever.'),
  txt('Dass es beim nächsten Schritt hält.', 'That it halts at the next step.'),
  txt('Dass es einen Fehler enthält.', 'That it contains a bug.'),
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe der Arten mit neuen Werten von vorn). */
export function makeTask(n: number): Task {
  const nn = Math.max(1, Math.min(999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 131 + 3);
  rand();
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n: nn, kind, level: (kind <= 6 ? 'basic' : 'advanced') as Task['level'], code: null as readonly string[] | null, table: null as Table | null, options: null as Txt[] | null };

  switch (kind) {
    case 1: {
      // Hält es an?
      const d = int(2, 5);
      const halts = rand() < 0.5;
      const a = d * int(2, 7) + (halts ? 0 : int(1, d - 1));
      const code = [`x = ${a}`, 'while x != 0:', `    x = x - ${d}`, 'print(x)'];
      const yes = txt('Es hält.', 'It halts.');
      const no = txt('Es läuft ewig.', 'It runs forever.');
      return {
        ...base,
        code,
        options: [yes, no],
        answer: halts ? 0 : 1,
        question: txt('Hält dieses Programm?', 'Does this program halt?'),
        solution: halts
          ? txt(`${a} ist durch ${d} teilbar: x erreicht nach ${a / d} Durchläufen genau 0, das Programm hält.`, `${a} is divisible by ${d}: x reaches exactly 0 after ${a / d} passes, the program halts.`)
          : txt(`${a} ist nicht durch ${d} teilbar: x springt an 0 vorbei und wird negativ, dann immer kleiner. Die Bedingung bleibt wahr.`, `${a} is not divisible by ${d}: x jumps past 0, turns negative and keeps shrinking. The condition stays true.`),
      };
    }
    case 2: {
      const halve = round % 2 === 1;
      const a = halve ? int(5, 200) : int(8, 60);
      const d = int(2, 6);
      const code = halve ? [`x = ${a}`, 'while x > 1:', '    x = x // 2', 'print(x)'] : [`x = ${a}`, 'while x > 0:', `    x = x - ${d}`, 'print(x)'];
      const values = [a];
      let x = a;
      while (halve ? x > 1 : x > 0) values.push((x = halve ? Math.floor(x / 2) : x - d));
      const count = values.length - 1;
      const shown = values.map((n) => String(n).replace('-', '−')).join(', ');
      return {
        ...base,
        code,
        answer: count,
        question: txt('Wie oft wird die eingerückte Zeile ausgeführt?', 'How often is the indented line executed?'),
        solution: txt(`x nimmt nacheinander ${shown} an: ${count} Durchläufe.`, `x takes the values ${shown}: ${count} passes.`),
      };
    }
    case 3:
    case 4: {
      const start = SMALL_STARTS[(round * 7 + int(0, SMALL_STARTS.length - 1)) % SMALL_STARTS.length]!;
      const c = collatz(start);
      const list = c.seq.join(' → ');
      const peak = Number(c.peak);
      return {
        ...base,
        answer: kind === 3 ? c.steps : peak,
        question:
          kind === 3
            ? txt(`Collatz-Regel: gerade Zahl halbieren, ungerade Zahl mal 3 plus 1, bis 1 erreicht ist. Wie viele Rechenschritte braucht der Start ${start}?`, `Collatz rule: halve an even number, triple an odd number and add 1, until 1. How many operations does the start ${start} need?`)
            : txt(`Collatz-Regel: gerade Zahl halbieren, ungerade Zahl mal 3 plus 1, bis 1 erreicht ist. Was ist die größte Zahl der Folge mit Start ${start}?`, `Collatz rule: halve an even number, triple an odd number and add 1, until 1. What is the largest number in the sequence starting at ${start}?`),
        solution: kind === 3 ? txt(`${list}: ${c.steps} Schritte.`, `${list}: ${c.steps} operations.`) : txt(`${list}: Größte Zahl ist ${peak}.`, `${list}: the largest number is ${peak}.`),
      };
    }
    case 5: {
      const lim = [100, 1000, 10000, 500, 5000, 200][round % 6]! + int(0, 9) * 10;
      return {
        ...base,
        ...choice([txt(`Nur, dass es in ${lim} Schritten nicht gehalten hat.`, `Only that it did not halt within ${lim} steps.`), ...shuffle(LIMIT_WRONG, rand)], rand),
        question: txt(`Ein Programm hat nach ${lim} Schritten noch nicht angehalten. Was weiß man sicher?`, `A program has not halted after ${lim} steps. What do we know for certain?`),
        solution: txt('Es könnte beim nächsten Schritt halten oder nie. Eine Schrittgrenze beweist nichts; dafür braucht man eine Begründung, zum Beispiel einen wiederholten Zustand.', 'It might halt at the next step or never. A step limit proves nothing; that takes an argument, for example a repeated state.'),
      };
    }
    case 6: {
      const a = int(1, 9);
      const b = int(10, 40);
      const forever: readonly string[] = [
        `x = ${a}; while x > 0: x = x + ${int(1, 5)}`,
        `x = ${a}; while x != ${a + 2 * int(3, 9) + 1}: x = x + 2`,
        `x = ${a}; while x > 0: x = ${2 * a + 1} - x`,
      ];
      const halting: readonly string[] = [`x = ${b}; while x > 0: x = x - ${int(1, 5)}`, `x = ${a}; while x < ${b}: x = x * 2`, `x = ${b}; while x > 1: x = x // 2`];
      const right = forever[round % forever.length]!;
      const same = (s: string) => txt(s, s);
      return {
        ...base,
        ...choice([same(right), ...shuffle(halting, rand).map(same)], rand),
        question: txt('Welches Programm läuft ewig?', 'Which program runs forever?'),
        solution: txt(`${right}: Die Bedingung kann nie falsch werden. Die anderen drei erreichen ihr Ende.`, `${right}: the condition can never become false. The other three reach their end.`),
      };
    }
    case 7: {
      const says = (round + int(0, 1)) % 2 === 0;
      const word = says ? 'True' : 'False';
      const forever = txt('strange(strange) läuft ewig.', 'strange(strange) runs forever.');
      const halts = txt('strange(strange) hält.', 'strange(strange) halts.');
      return {
        ...base,
        code: ['def strange(p):', '    if halts(p, p):', '        while True:', '            pass', '    else:', '        return'],
        options: [forever, halts],
        answer: says ? 0 : 1,
        question: txt(`Angenommen, halts(strange, strange) liefert ${word}. Was tut strange(strange) wirklich?`, `Suppose halts(strange, strange) returns ${word}. What does strange(strange) really do?`),
        solution: says
          ? txt('halts behauptet „hält“, strange geht in die Endlosschleife und läuft ewig. Widerspruch.', 'halts claims “halts”, strange enters the endless loop and runs forever. Contradiction.')
          : txt('halts behauptet „läuft ewig“, strange kehrt sofort zurück und hält. Widerspruch.', 'halts claims “runs forever”, strange returns at once and halts. Contradiction.'),
      };
    }
    case 8: {
      const size = 3 + (round % 2);
      const table = seededTable(size, nn);
      const s = strangeRow(table);
      const right = rowString(s);
      const diag = table.map((r, i) => r[i]!);
      const flipped = s.map((h, i) => (i === int(0, size - 1) ? !h : h));
      const others = [rowString(diag), rowString(table[0]!), rowString(flipped), rowString(table[size - 1]!), rowString(s.map((h) => !h)), rowString([...s].reverse()), rowString(s.map((h, i) => (i === 0 ? !h : h))), rowString(s.map((h, i) => (i === 1 ? !h : h)))];
      const same = (t: string) => txt(t, t);
      return {
        ...base,
        table,
        ...choice([right, ...others].map(same), rand),
        question: txt('h bedeutet „hält“, ∞ „läuft ewig“. strange tut bei Eingabe ⟨Pi⟩ das Gegenteil von Pi. Wie lautet seine Zeile?', 'h means “halts”, ∞ “runs forever”. On input ⟨Pi⟩ strange does the opposite of Pi. What is its row?'),
        solution: txt(`Auf der Diagonale steht ${rowString(diag)}, das Gegenteil ist ${right}. Diese Zeile unterscheidet sich von jeder Zeile Pi an Stelle i.`, `The diagonal reads ${rowString(diag)}, its opposite is ${right}. This row differs from every row Pi at position i.`),
      };
    }
    case 9: {
      // Gegenbeispiel zum Prüfer „Geduld bis k“
      const k = int(3, 8) * 10;
      const prog = (start: number) => [`x = ${start}`, 'while x > 0:', '    x = x - 1'];
      const steps = (start: number) => trace(taskProgram(prog(start)), 1000).count;
      const long = Math.floor(k / 2) + int(3, 30);
      const short = shuffle([int(2, 4), int(5, 7), int(8, 9)], rand);
      const same = (start: number) => txt(`x = ${start}; while x > 0: x = x − 1`, `x = ${start}; while x > 0: x = x − 1`);
      return {
        ...base,
        ...choice([same(long), ...short.map(same)], rand),
        question: txt(`Ein Prüfer führt höchstens ${k} Schritte aus und sagt dann „läuft ewig“, wenn das Programm noch läuft. Bei welchem Programm irrt er sich?`, `A checker runs at most ${k} steps and then says “runs forever” if the program is still running. For which program is it wrong?`),
        solution: txt(`Mit x = ${long} braucht das Programm ${steps(long)} Schritte, mehr als ${k}. Es hält trotzdem, der Prüfer irrt. Die anderen sind rechtzeitig fertig.`, `With x = ${long} the program needs ${steps(long)} steps, more than ${k}. It still halts, so the checker is wrong. The others finish in time.`),
      };
    }
    case 10: {
      const i = (round * 5 + nn) % CASES.length;
      const c = CASES[i]!;
      const options = KINDS.map((k) => KIND_NAMES[k]);
      return {
        ...base,
        options: [...options],
        answer: KINDS.indexOf(c.kind),
        question: txt(`Wie ist dieses Problem einzuordnen? ${c.text.de}`, `How is this problem classified? ${c.text.en}`),
        solution: txt(`${KIND_NAMES[c.kind].de}. ${c.why.de}`, `${KIND_NAMES[c.kind].en}. ${c.why.en}`),
      };
    }
    case 11: {
      const right = TRUE_STATEMENTS[round % TRUE_STATEMENTS.length]!;
      return {
        ...base,
        ...choice([right, ...shuffle(FALSE_STATEMENTS, rand)], rand),
        question: txt('Welche Aussage ist richtig?', 'Which statement is correct?'),
        solution: txt(`Richtig ist: ${right.de}`, `Correct: ${right.en}`),
      };
    }
    default: {
      const m = int(5, 16);
      const d = int(1, m - 1);
      const period = m / gcd(m, d);
      return {
        ...base,
        code: ['x = 0', 'while True:', `    x = (x + ${d}) % ${m}`],
        answer: period,
        question: txt('Nach wie vielen Durchläufen der Schleife ist zum ersten Mal wieder x = 0?', 'After how many passes of the loop is x = 0 again for the first time?'),
        solution: txt(
          `Nach t Durchläufen ist x = (${d} · t) % ${m}. Zum ersten Mal 0 bei t = ${period}. Der Zustand wiederholt sich, also läuft das Programm ewig.`,
          `After t passes x = (${d} · t) % ${m}. It is 0 for the first time at t = ${period}. The state repeats, so the program runs forever.`,
        ),
      };
    }
  }
}

export type CheckResult = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): CheckResult {
  const s = answer.trim();
  if (!/^\d{1,9}$/.test(s)) return 'invalid';
  const value = Number(s);
  if (task.options) return value >= 1 && value <= task.options.length ? (value - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  return value === task.answer ? 'ok' : 'wrong';
}

