/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die
 * anderen auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus einem echten Lauf
 * des Programms im Modell (`runProgram`), nicht aus einer zweiten Rechnung.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { runProgram, type RunOutcome } from './model';

export const TASK_COUNT = 12;

export interface CodeTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programm über der Frage. */
  code: string;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten in Schreibmaschinenschrift (Ausgaben, Werte). */
  monoOptions?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  /** Einheit der Zahlenantwort (selten). */
  unit?: Txt;
  solution: Txt;
}

function run(code: string): RunOutcome {
  const r = runProgram(code);
  if (r.syntax) throw new Error(`Programm ungültig: ${code}`);
  return r;
}

/** Ausgabe eines Laufs als eine Zeichenkette (Zeilen mit „ / “). */
function outText(r: RunOutcome): string {
  return r.output.join(' / ');
}

function shuffle<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

/** Auswahl aus richtiger Antwort und Ablenkern (doppelte werden ersetzt). */
function choices(correct: string, wrongs: string[], rand: () => number, fill: (k: number) => string): { options: Txt[]; answer: number } {
  const list = [correct];
  for (const w of wrongs) if (!list.includes(w)) list.push(w);
  for (let k = 1; list.length < 4 && k < 50; k++) {
    const f = fill(k);
    if (!list.includes(f)) list.push(f);
  }
  const s = shuffle(list.slice(0, 4), 0, rand);
  return { options: s.items.map((x) => txt(x, x)), answer: s.answer };
}

const int = (rand: () => number, a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: () => number, items: readonly T[]): T => items[Math.floor(rand() * items.length)]!;

export function makeTask(n: number): CodeTask {
  const kind = ((Math.max(1, Math.floor(n)) - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 7919 + 29);
  const level = kind <= 6 ? 'basic' : 'advanced';
  const base = { n, kind, level } as const;
  switch (kind) {
    case 1: {
      // Zuweisungen der Reihe nach
      const a = int(rand, 2, 6);
      const d = int(rand, 1, 4);
      const code = `a = ${a}\nb = a + ${d}\na = a * 2\nprint(a, b)`;
      const r = run(code);
      const correct = outText(r);
      const c = choices(correct, [`${a * 2} ${a * 2 + d}`, `${a} ${a + d}`, `${a * 2} ${a + d * 2}`], rand, (k) => `${a * 2 + k} ${a + d}`);
      return {
        ...base,
        question: txt('Was gibt das Programm aus?', 'What does the program output?'),
        code,
        ...c,
        monoOptions: true,
        solution: txt(
          `b bekommt den Wert ${a} + ${d} = ${a + d}. Danach ändert sich nur a (${a} → ${a * 2}); b merkt sich den Wert, nicht die Rechnung. Ausgabe: ${correct}.`,
          `b gets the value ${a} + ${d} = ${a + d}. Afterwards only a changes (${a} → ${a * 2}); b keeps the value, not the calculation. Output: ${correct}.`,
        ),
      };
    }
    case 2: {
      // Tausch ohne Hilfsvariable geht schief
      const x = int(rand, 2, 9);
      let y = int(rand, 2, 9);
      if (y === x) y = x + 1;
      const code = `x = ${x}\ny = ${y}\nx = y\ny = x\nprint(y)`;
      const r = run(code);
      return {
        ...base,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        code,
        options: null,
        answer: Number(r.output[0]),
        solution: txt(
          `Nach x = y ist x schon ${y}; der alte Wert ${x} ist verloren. y = x setzt y daher auf ${y}. Zum Tauschen braucht man eine Hilfsvariable (temp = x).`,
          `After x = y, x is already ${y}; the old value ${x} is lost. y = x therefore sets y to ${y}. Swapping needs a helper variable (temp = x).`,
        ),
      };
    }
    case 3: {
      // Durchläufe von range(a, b)
      const a = int(rand, 0, 3);
      const b = a + int(rand, 3, 8);
      const code = `count = 0\nfor i in range(${a}, ${b}):\n    count = count + 1\nprint(count)`;
      const r = run(code);
      return {
        ...base,
        question: txt('Wie oft läuft der Schleifenkörper? (Das Programm gibt es aus.)', 'How often does the loop body run? (The program outputs it.)'),
        code,
        options: null,
        answer: Number(r.output[0]),
        solution: txt(
          `range(${a}, ${b}) liefert ${a}, ${a + 1}, …, ${b - 1} – die obere Grenze ${b} gehört nicht dazu. Das sind ${b} − ${a} = ${b - a} Durchläufe.`,
          `range(${a}, ${b}) gives ${a}, ${a + 1}, …, ${b - 1} – the upper limit ${b} is not included. That is ${b} − ${a} = ${b - a} passes.`,
        ),
      };
    }
    case 4: {
      // while-Summe mit Schrittweite
      const step = int(rand, 1, 3);
      const lim = int(rand, 6, 12);
      const code = `s = 0\ni = 1\nwhile i <= ${lim}:\n    s = s + i\n    i = i + ${step}\nprint(s)`;
      const r = run(code);
      const vals: number[] = [];
      for (let i = 1; i <= lim; i += step) vals.push(i);
      return {
        ...base,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        code,
        options: null,
        answer: Number(r.output[0]),
        solution: txt(`i nimmt die Werte ${vals.join(', ')} an (solange i <= ${lim}). s = ${vals.join(' + ')} = ${r.output[0]}.`, `i takes the values ${vals.join(', ')} (as long as i <= ${lim}). s = ${vals.join(' + ')} = ${r.output[0]}.`),
      };
    }
    case 5: {
      // Ganzzahldivision und Rest
      const b = int(rand, 3, 7);
      const a = b * int(rand, 2, 6) + int(rand, 1, b - 1);
      const op = rand() < 0.5 ? '//' : '%';
      const code = `a = ${a}\nb = ${b}\nprint(a ${op} b)`;
      const r = run(code);
      const q = Math.floor(a / b);
      return {
        ...base,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        code,
        options: null,
        answer: Number(r.output[0]),
        solution: txt(`${a} = ${q} · ${b} + ${a - q * b}. a // b ist der ganzzahlige Teil (${q}), a % b der Rest (${a - q * b}).`, `${a} = ${q} · ${b} + ${a - q * b}. a // b is the integer part (${q}), a % b the remainder (${a - q * b}).`),
      };
    }
    case 6: {
      // Welcher Zweig läuft?
      const t = pick(rand, [5, 12, 18, 25, 30]);
      const code = `t = ${t}\nif t < 10:\n    print("kalt")\nelif t < 20:\n    print("mild")\nelif t < 28:\n    print("warm")\nelse:\n    print("heiß")`;
      const r = run(code);
      const all = ['kalt', 'mild', 'warm', 'heiß'];
      return {
        ...base,
        question: txt('Was gibt das Programm aus?', 'What does the program output?'),
        code,
        options: all.map((x) => txt(x, x)),
        monoOptions: true,
        answer: all.indexOf(r.output[0]!),
        solution: txt(
          `Die Bedingungen werden von oben geprüft. Bei t = ${t} trifft zuerst die Bedingung für „${r.output[0]}“ zu; danach wird nichts mehr geprüft.`,
          `The conditions are checked from the top. With t = ${t} the condition for “${r.output[0]}” is the first one that is true; nothing else is checked afterwards.`,
        ),
      };
    }
    case 7: {
      // Zeichen an Index k
      const word = pick(rand, ['Python', 'Schule', 'Daten', 'Rechner', 'Tabelle']);
      const k = int(rand, 1, word.length - 2);
      const code = `word = "${word}"\nk = ${k}\nprint(word[k], len(word))`;
      const r = run(code);
      const correct = outText(r);
      const c = choices(correct, [`${word[k - 1]} ${word.length}`, `${word[k + 1]} ${word.length}`, `${word[k]} ${word.length - 1}`], rand, (j) => `${word[(k + j + 1) % word.length]} ${word.length}`);
      return {
        ...base,
        question: txt('Was gibt das Programm aus?', 'What does the program output?'),
        code,
        ...c,
        monoOptions: true,
        solution: txt(
          `Der Index beginnt bei 0: word[0] ist „${word[0]}“, word[${k}] ist „${word[k]}“. len zählt alle ${word.length} Zeichen.`,
          `The index starts at 0: word[0] is “${word[0]}”, word[${k}] is “${word[k]}”. len counts all ${word.length} characters.`,
        ),
      };
    }
    case 8: {
      // Liste nach append und pop
      const a = int(rand, 1, 5);
      const b = int(rand, 6, 9);
      const c0 = int(rand, 2, 8);
      const code = `numbers = [${a}, ${b}]\nnumbers.append(${c0})\nlast = numbers.pop()\nnumbers.append(last * 2)\nprint(numbers)`;
      const r = run(code);
      const correct = outText(r);
      const c = choices(correct, [`[${a}, ${b}, ${c0}, ${c0 * 2}]`, `[${a * 2}, ${b}, ${c0}]`, `[${a}, ${b}, ${c0}]`], rand, (k) => `[${a}, ${b}, ${c0 * 2 + k}]`);
      return {
        ...base,
        question: txt('Was gibt das Programm aus?', 'What does the program output?'),
        code,
        ...c,
        monoOptions: true,
        solution: txt(
          `append hängt ${c0} hinten an: [${a}, ${b}, ${c0}]. pop entfernt das letzte Element und gibt es zurück (last = ${c0}). Danach wird ${c0 * 2} angehängt: ${correct}.`,
          `append adds ${c0} at the end: [${a}, ${b}, ${c0}]. pop removes the last element and returns it (last = ${c0}). Then ${c0 * 2} is appended: ${correct}.`,
        ),
      };
    }
    case 9: {
      // Rückgabewert einer Funktion
      const x = int(rand, 2, 6);
      const y = int(rand, 2, 6);
      const code = `def f(a, b):\n    c = a * b\n    return c - a\n\nprint(f(${x}, ${y}) + f(${y}, ${x}))`;
      const r = run(code);
      const f1 = x * y - x;
      const f2 = y * x - y;
      return {
        ...base,
        question: txt('Welche Zahl gibt das Programm aus?', 'Which number does the program output?'),
        code,
        options: null,
        answer: Number(r.output[0]),
        solution: txt(
          `f(${x}, ${y}) = ${x} · ${y} − ${x} = ${f1}; f(${y}, ${x}) = ${y} · ${x} − ${y} = ${f2}. Die Parameter bekommen die Werte in der Reihenfolge des Aufrufs. Summe: ${f1 + f2}.`,
          `f(${x}, ${y}) = ${x} · ${y} − ${x} = ${f1}; f(${y}, ${x}) = ${y} · ${x} − ${y} = ${f2}. The parameters get the values in the order of the call. Sum: ${f1 + f2}.`,
        ),
      };
    }
    case 10: {
      // Fehlerzeile finden
      const len = int(rand, 3, 5);
      const items = Array.from({ length: len }, () => int(rand, 1, 9));
      const variant = int(rand, 0, 1);
      const code =
        variant === 0
          ? `marks = [${items.join(', ')}]\ntotal = 0\nfor i in range(${len + 1}):\n    total = total + marks[i]\nprint(total)`
          : `marks = [${items.join(', ')}]\ntotal = 0\nfor m in marks:\n    total = total + m\nprint(totl / len(marks))`;
      const r = run(code);
      const line = r.error ? r.error.line : 0;
      return {
        ...base,
        question: txt('In welcher Zeile bricht das Programm mit einem Fehler ab?', 'In which line does the program stop with an error?'),
        code,
        options: null,
        answer: line,
        solution:
          variant === 0
            ? txt(
                `range(${len + 1}) liefert auch i = ${len}. Die Liste hat ${len} Elemente mit den Indizes 0 bis ${len - 1}: marks[${len}] gibt es nicht. Fehler in Zeile ${line}.`,
                `range(${len + 1}) also gives i = ${len}. The list has ${len} elements with the indices 0 to ${len - 1}: marks[${len}] does not exist. Error in line ${line}.`,
              )
            : txt(
                `In Zeile ${line} steht „totl“ statt „total“. Der Name hat nie einen Wert bekommen; die Meldung schlägt „total“ vor.`,
                `Line ${line} says “totl” instead of “total”. The name never got a value; the message suggests “total”.`,
              ),
      };
    }
    case 11: {
      // Wert in der Tracetabelle nach k Durchläufen
      const k = int(rand, 2, 4);
      const m = int(rand, 2, 3);
      const code = `s = 1\nfor i in range(1, 6):\n    s = s * ${m} - i\nprint(s)`;
      const r = run(code);
      const rows = r.trace.rows.filter((row) => row.cells.s !== undefined);
      // rows[0] ist s = 1, danach je Durchlauf eine Zeile
      const v = Number(rows[k]!.cells.s);
      const seq = rows.slice(0, k + 1).map((row) => row.cells.s);
      return {
        ...base,
        question: txt(`Welcher Wert steht in der Tracetabelle in der Spalte s nach dem ${k}. Durchlauf?`, `Which value is in column s of the trace table after pass ${k}?`),
        code,
        options: null,
        answer: v,
        solution: txt(`Spalte s Zeile für Zeile: ${seq.join(', ')}. In Durchlauf i rechnet die Zuweisung mit dem alten s: s · ${m} − i.`, `Column s row by row: ${seq.join(', ')}. In pass i the assignment uses the old s: s · ${m} − i.`),
      };
    }
    default: {
      // Zahl der Aufrufe bei Rekursion
      const d = int(rand, 1, 2);
      const start = int(rand, 5, 9);
      const code = `def f(n):\n    if n <= 0:\n        return 0\n    return n + f(n - ${d})\n\nprint(f(${start}))`;
      const r = run(code);
      const args: number[] = [];
      for (let x = start; ; x -= d) {
        args.push(x);
        if (x <= 0) break;
      }
      return {
        ...base,
        question: txt('Wie oft wird f insgesamt aufgerufen (der erste Aufruf zählt mit)?', 'How many times is f called in total (counting the first call)?'),
        code,
        options: null,
        answer: r.counts.calls,
        solution: txt(
          `Aufrufe mit n = ${args.join(', ')}; beim letzten gilt n <= 0 und die Rekursion endet. Das sind ${args.length} Aufrufe, der Stapel ist zuletzt ${args.length + 1} Ebenen hoch (mit dem Hauptprogramm). Ausgabe: ${r.output[0]}.`,
          `Calls with n = ${args.join(', ')}; in the last one n <= 0 holds and the recursion ends. That is ${args.length} calls; at the deepest point the stack has ${args.length + 1} levels (with the main program). Output: ${r.output[0]}.`,
        ),
      };
    }
  }
}

/** Zahl aus einer Eingabe (Dezimalkomma, Minuszeichen); `null` wenn keine Zahl. */
export function parseAnswer(input: string): number | null {
  const raw = input.trim().replace(',', '.').replace('−', '-');
  if (raw === '' || !/^-?\d+(\.\d+)?$/.test(raw)) return null;
  return Number(raw);
}

export function checkTask(task: CodeTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const v = parseAnswer(input);
  if (v === null) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) < 1e-9 ? 'ok' : 'wrong';
}
