/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { runSource, txt, type Txt } from '../../../sim-core/info';
import { jobsFor, printPlan, SLOTS } from './queue';
import { checkBrackets, obstacle, permutations, playUndo, solveYard } from './stack';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programm oder Liste von Schritten. */
  code: Txt | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
const same = (s: string): Txt => txt(s, s);
const int = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
/** Mischt eine Liste, ohne sie zu verändern. */
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Behält jede Antwort nur einmal (die erste bleibt vorn). */
const unique = (items: readonly string[], max = 4): Txt[] => [...new Set(items)].slice(0, max).map(same);
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

/** Zufällige Folge von Operationen: h = hinein, t = heraus; am Ende liegen noch mindestens zwei Werte da. */
function program(rand: Rand, puts: number, takes: number): string {
  let s = 'hh';
  let [h, t, n] = [puts - 2, takes, 2];
  while (h + t > 0) {
    const take = t > 0 && n > 1 && (h === 0 || rand() < 0.5);
    s += take ? 't' : 'h';
    if (take) [t, n] = [t - 1, n - 1];
    else [h, n] = [h - 1, n + 1];
  }
  return s;
}
/** Führt die Folge aus; liefert Zeilen, Entnommenes und den Rest. */
function execute(ops: string, list: readonly number[], stack: boolean) {
  const [put, take] = stack ? ['push', 'pop'] : ['enqueue', 'dequeue'];
  const inside: number[] = [];
  const out: number[] = [];
  let k = 0;
  const lines = [...ops].map((o) => {
    if (o === 'h') {
      inside.push(list[k]!);
      return `${put}(${list[k++]})`;
    }
    out.push(stack ? inside.pop()! : inside.shift()!);
    return `${take}()`;
  });
  return { lines, out, inside, next: stack ? inside.at(-1)! : inside[0]! };
}
const digits = (rand: Rand, n: number) => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand).slice(0, n);

/* ---------------- Grundniveau ---------------- */

/** 1: Welcher Wert kommt als Nächstes heraus? */
const kindNext: Maker = (rand, round) => {
  const stack = round % 2 === 0;
  const ops = program(rand, 4, 2);
  const e = execute(ops, digits(rand, 4), stack);
  const rest = e.inside.join(', ');
  return {
    question: stack
      ? txt('Der Stapel war leer. Diese Operationen laufen ab. Welcher Wert kommt beim nächsten pop() heraus?', 'The stack was empty. These operations run. Which value comes out with the next pop()?')
      : txt('Die Schlange war leer. Diese Operationen laufen ab. Welcher Wert kommt beim nächsten dequeue() heraus?', 'The queue was empty. These operations run. Which value comes out with the next dequeue()?'),
    code: same(e.lines.join('\n')),
    answer: e.next,
    solution: stack
      ? txt(`Von unten nach oben liegen noch ${rest} im Stapel. Oben liegt ${e.next}.`, `From bottom to top ${rest} are still in the stack. ${e.next} is on top.`)
      : txt(`Von vorn nach hinten stehen noch ${rest} in der Schlange. Vorn steht ${e.next}.`, `From front to back ${rest} are still in the queue. ${e.next} is at the front.`),
  };
};

/** 2: Reihenfolge der entnommenen Werte. */
const kindOrder: Maker = (rand, round) => {
  const stack = round % 2 === 0;
  let e: ReturnType<typeof execute>;
  let other: ReturnType<typeof execute>;
  // Stapel und Schlange sollen verschiedene Antworten geben
  do {
    const ops = program(rand, 4, 3);
    const list = digits(rand, 4);
    e = execute(ops, list, stack);
    other = execute(ops, list, !stack);
  } while (e.out.join() === other.out.join());
  const [a, b, c] = e.out as [number, number, number];
  return {
    question: stack
      ? txt('In welcher Reihenfolge kommen die Werte aus dem Stapel?', 'In which order do the values come out of the stack?')
      : txt('In welcher Reihenfolge kommen die Werte aus der Schlange?', 'In which order do the values come out of the queue?'),
    code: same(e.lines.join('\n')),
    ...choice(unique([e.out, other.out, [c, b, a], [b, a, c], [a, c, b]].map((x) => x.join(', '))), rand),
    solution: stack
      ? txt(`Jedes pop() nimmt den Wert, der gerade oben liegt: ${e.out.join(', ')}.`, `Each pop() takes the value that is on top at that moment: ${e.out.join(', ')}.`)
      : txt(`Jedes dequeue() nimmt den Wert, der am längsten wartet: ${e.out.join(', ')}.`, `Each dequeue() takes the value that has waited longest: ${e.out.join(', ')}.`),
  };
};

const LIFO = txt('Stapel, denn zuletzt hinein heißt zuerst heraus.', 'Stack, because last in means first out.');
const FIFO = txt('Schlange, denn zuerst hinein heißt zuerst heraus.', 'Queue, because first in means first out.');
const NOT_LIFO = txt('Schlange, denn zuletzt hinein heißt zuerst heraus.', 'Queue, because last in means first out.');
const NOT_FIFO = txt('Stapel, denn zuerst hinein heißt zuerst heraus.', 'Stack, because first in means first out.');
const CASES: readonly { stack: boolean; de: string; en: string }[] = [
  { stack: true, de: 'Ein Browser soll mit „Zurück“ immer die zuletzt besuchte Seite zeigen.', en: 'With “Back”, a browser is to show the page visited last.' },
  { stack: false, de: 'Eine Hotline soll Anrufe in der Reihenfolge annehmen, in der sie eingehen.', en: 'A hotline is to answer calls in the order in which they come in.' },
  { stack: true, de: 'Ein Zeichenprogramm soll den letzten Strich rückgängig machen können.', en: 'A drawing program is to be able to undo the last stroke.' },
  { stack: false, de: 'Eine Tastatur schickt Zeichen schneller, als das Programm sie lesen kann. Keins darf überholt werden.', en: 'A keyboard sends characters faster than the program can read them. None may be overtaken.' },
  { stack: true, de: 'Ein Programm soll prüfen, ob jede geöffnete Klammer passend geschlossen wird.', en: 'A program is to check whether every opened bracket is closed correctly.' },
  { stack: false, de: 'Ein Fahrkartenautomat soll Bestellungen aus dem Netz gerecht abarbeiten.', en: 'A ticket machine is to process orders from the net fairly.' },
];
/** 3: passende Struktur mit Begründung. */
const kindChoose: Maker = (rand, round) => {
  const c = CASES[round % CASES.length]!;
  const items = c.stack ? [LIFO, FIFO, NOT_LIFO, NOT_FIFO] : [FIFO, LIFO, NOT_FIFO, NOT_LIFO];
  return {
    question: txt(`${c.de} Welche Struktur passt und warum?`, `${c.en} Which structure fits, and why?`),
    ...choice(items, rand),
    solution: c.stack
      ? txt('Gebraucht wird immer das Neueste zuerst. Das ist LIFO, also ein Stapel.', 'The newest is always needed first. That is LIFO, so a stack.')
      : txt('Gebraucht wird immer das Älteste zuerst. Das ist FIFO, also eine Schlange.', 'The oldest is always needed first. That is FIFO, so a queue.'),
  };
};

const GOOD = ['(a + [b · c])', '[x · {y + (z)}]', '{(a) + [b]}', '((a + b) · c)', '[(a) (b) {c}]', '{[a] · [b + (c)]}'];
const BAD: readonly string[][] = [
  ['(a + [b · c)]', '((a + b)', 'a + b) · (c'],
  ['[x · (y + z])', '{x + [y]', ')x(+ [y]'],
  ['{(a + [b)]}', '(a)) + [b]', '[a + (b]'],
];
/** 4: Welcher Text hat passende Klammern? */
const kindCorrect: Maker = (rand, round) => {
  const good = GOOD[round % GOOD.length]!;
  return {
    question: txt('In welchem Text passen alle Klammern?', 'In which text do all brackets match?'),
    ...choice([good, ...BAD[round % BAD.length]!].map(same), rand),
    solution: txt(`Nur bei ${good} ist der Stapel am Ende leer und jede schließende Klammer passt zur obersten.`, `Only with ${good} is the stack empty at the end, and every closing bracket matches the top one.`),
  };
};

const DEEP = ['([a] + {b})', '((a) [b (c)])', '{[(a)] + b}', '(a) + [b] + (c)', '[{(a) + (b)}]', '({[(x)]})'];
/** 5: größte Höhe des Stapels bei der Klammerprüfung. */
const kindHeight: Maker = (_rand, round) => {
  const t = DEEP[round % DEEP.length]!;
  const steps = checkBrackets(t).steps;
  const max = Math.max(...steps.map((s) => s.after.length));
  const full = steps.find((s) => s.after.length === max)!.after.join(' ');
  return {
    question: txt(`Das Programm prüft die Klammern in ${t}. Wie viele Klammern liegen höchstens gleichzeitig im Stapel?`, `The program checks the brackets in ${t}. What is the largest number of brackets in the stack at the same time?`),
    answer: max,
    solution: txt(`Am vollsten ist der Stapel mit ${full}. Das ${max === 1 ? 'ist 1 Klammer' : `sind ${max} Klammern`}.`, `The stack is fullest with ${full}. That is ${max} ${max === 1 ? 'bracket' : 'brackets'}.`),
  };
};

const EDITS = ['abcuud', 'abuuca', 'abcuur', 'abucr', 'abcuurd', 'abuabu'];
/** 6: Rückgängig und Wiederholen im Textprogramm. */
const kindUndo: Maker = (rand, round) => {
  const raw = EDITS[round % EDITS.length]!;
  const s = playUndo(raw);
  const word = (list: readonly string[]) => list.join('').toUpperCase() || '–';
  const line = (de: boolean) => [...raw].map((m) => (m === 'u' ? (de ? 'Rückgängig' : 'Undo') : m === 'r' ? (de ? 'Wiederholen' : 'Redo') : de ? `Tippe ${m.toUpperCase()}` : `Type ${m.toUpperCase()}`)).join('\n');
  const right = word(s.done);
  const typed = [...raw]
    .filter((m) => m !== 'u' && m !== 'r')
    .join('')
    .toUpperCase();
  // Letzter Eintrag: Ein leeres Wiederholen hätte noch etwas zurückgeholt
  const wrong = [typed, word(s.done.slice(0, -1)), right + typed.at(-1)!, typed.slice(0, -1), [...right].reverse().join('')].filter((x) => x !== right && x !== '–' && x !== '');
  return {
    question: txt(
      'Ein leeres Textfeld. Jemand macht diese Schritte. Ist nichts zu wiederholen, passiert bei „Wiederholen“ nichts. Was steht am Ende da?',
      'An empty text field. Someone takes these steps. If there is nothing to redo, “Redo” does nothing. What is there at the end?',
    ),
    code: txt(line(true), line(false)),
    ...choice(unique([right, ...wrong]), rand),
    solution: txt(
      `Rückgängig nimmt den obersten Schritt vom Stapel. Neues Tippen leert den Wiederholen-Stapel. Am Ende steht da: ${right}.`,
      `Undo takes the top step off the stack. New typing empties the redo stack. At the end there is: ${right}.`,
    ),
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

const YES = permutations(4).filter((p) => solveYard(p) !== null);
const NO = permutations(4).filter((p) => solveYard(p) === null);
/** 7: Welche Reihenfolge ist mit einem Stapel möglich bzw. unmöglich? */
const kindYard: Maker = (rand, round) => {
  const wantNo = round % 2 === 0;
  const right = shuffle(wantNo ? NO : YES, rand)[0]!;
  const others = shuffle(wantNo ? YES : NO, rand).slice(0, 3);
  const intro = txt('Die Wagen 1, 2, 3, 4 fahren in dieser Folge ein und dürfen in einem Stapelgleis warten.', 'Wagons 1, 2, 3, 4 arrive in this order and may wait in a siding that works as a stack.');
  const list = right.join(', ');
  const o = obstacle(right);
  return {
    question: wantNo ? txt(`${intro.de} Welche Ausfahrt ist unmöglich?`, `${intro.en} Which exit order is impossible?`) : txt(`${intro.de} Welche Ausfahrt ist möglich?`, `${intro.en} Which exit order is possible?`),
    ...choice(
      [right, ...others].map((p) => same(p.join(', '))),
      rand,
    ),
    solution: o
      ? txt(
          `Bei ${list} fährt ${o.c} aus, während ${o.a} und ${o.b} im Gleis stehen. ${o.b} steht vor ${o.a}, also kann ${o.a} nicht vor ${o.b} heraus.`,
          `With ${list}, ${o.c} drives out while ${o.a} and ${o.b} are in the siding. ${o.b} is in front of ${o.a}, so ${o.a} cannot leave before ${o.b}.`,
        )
      : txt(
          `Für ${list} gibt es die Züge ${solveYard(right)!.replace(/e/g, 'hinein ').replace(/a/g, 'heraus ').trim().split(' ').join(', ')}.`,
          `For ${list} the moves are ${solveYard(right)!.replace(/e/g, 'x ').replace(/a/g, 'out ').replace(/x/g, 'in').trim().split(' ').join(', ')}.`,
        ),
  };
};

/** 8: Index im Ring. */
const kindRing: Maker = (rand, round) => {
  const n = int(rand, 2, 5);
  // Der Ring soll wirklich herumlaufen
  const a = int(rand, SLOTS - n, SLOTS - 1);
  const p = (a + n) % SLOTS;
  const last = (a + n - 1) % SLOTS;
  const start = txt(
    `Eine Schlange liegt als Ring in einem Feld mit ${SLOTS} Plätzen (Index 0 bis ${SLOTS - 1}). Der vorderste Wert steht an Index ${a}, es sind ${n} Werte.`,
    `A queue is stored as a ring in an array with ${SLOTS} places (index 0 to ${SLOTS - 1}). The front value is at index ${a}, there are ${n} values.`,
  );
  if (round % 2 === 0)
    return {
      question: txt(`${start.de} An welchen Index kommt der nächste neue Wert?`, `${start.en} At which index is the next new value stored?`),
      answer: p,
      solution: txt(`(a + n) % ${SLOTS} = (${a} + ${n}) % ${SLOTS} = ${a + n} % ${SLOTS} = ${p}.`, `(a + n) % ${SLOTS} = (${a} + ${n}) % ${SLOTS} = ${a + n} % ${SLOTS} = ${p}.`),
    };
  return {
    question: txt(`${start.de} An welchem Index steht der hinterste Wert?`, `${start.en} At which index is the last value?`),
    answer: last,
    solution: txt(`Vom Anfang geht es n − 1 = ${n - 1} ${n === 2 ? 'Platz' : 'Plätze'} weiter: (${a} + ${n - 1}) % ${SLOTS} = ${last}.`, `From the start it is n − 1 = ${n - 1} ${n === 2 ? 'place' : 'places'} further: (${a} + ${n - 1}) % ${SLOTS} = ${last}.`),
  };
};

/** 9: Wartezeit am Drucker. */
const kindPrinter: Maker = (rand, round) => {
  const rule = round % 2 ? 'stapel' : 'schlange';
  const jobs = jobsFor(int(rand, 1, 900)).slice(0, 4);
  const plan = printPlan(jobs, rule);
  const who = plan.find((p) => p.job === (rule === 'stapel' ? 1 : 2 + (round % 4 ? 1 : 0)))!;
  const j = jobs[who.job]!;
  const order = plan.map((p) => jobs[p.job]!.name).join(', ');
  const code = (de: boolean) => jobs.map((x) => (de ? `${x.name}: Ankunft Minute ${x.at}, Seiten: ${x.pages}` : `${x.name}: arrival minute ${x.at}, pages: ${x.pages}`)).join('\n');
  return {
    question:
      rule === 'schlange'
        ? txt(
            `Der Drucker arbeitet als Schlange, eine Seite dauert eine Minute. Wie viele Minuten wartet Auftrag ${j.name} auf seinen Beginn?`,
            `The printer works as a queue, one page takes one minute. How many minutes does job ${j.name} wait until it starts?`,
          )
        : txt(
            `Der Drucker nimmt immer den neuesten Auftrag (Stapel), eine Seite dauert eine Minute. Begonnenes wird zu Ende gedruckt. Ein Auftrag, der genau beim Freiwerden des Druckers eintrifft, zählt schon mit. Wie viele Minuten wartet Auftrag ${j.name}?`,
            `The printer always takes the newest job (stack), one page takes one minute. What has started is finished first. A job arriving just as the printer becomes free already counts. How many minutes does job ${j.name} wait?`,
          ),
    code: txt(code(true), code(false)),
    answer: who.wait,
    solution: txt(`Reihenfolge: ${order}. ${j.name} beginnt in Minute ${who.start}: ${who.start} − ${j.at} = ${who.wait}.`, `Order: ${order}. ${j.name} starts in minute ${who.start}: ${who.start} − ${j.at} = ${who.wait}.`),
  };
};

/** 10: Ausgabe eines Programms mit append und pop. */
const kindProgram: Maker = (rand, round) => {
  const [a, b, c, d] = digits(rand, 4) as [number, number, number, number];
  const queue = round % 2 === 1;
  const take = queue ? 's.pop(0)' : 's.pop()';
  const code = [`s = [${a}, ${b}, ${c}]`, `x = ${take}`, `s.append(${d})`, `s.append(x)`, `y = ${take}`, `z = ${take}`, 'print(10 * y + z)'].join('\n');
  const answer = Number(runSource(code).output[0]);
  const [y, z] = [Math.floor(answer / 10), answer % 10];
  return {
    question: queue
      ? txt('pop(0) nimmt den ersten Wert der Liste, append hängt hinten an. Was gibt das Programm aus?', 'pop(0) takes the first value of the list, append adds at the end. What does the program print?')
      : txt('pop() nimmt den letzten Wert der Liste, append hängt hinten an. Was gibt das Programm aus?', 'pop() takes the last value of the list, append adds at the end. What does the program print?'),
    code: same(code),
    answer,
    solution: queue
      ? txt(`Die Liste arbeitet als Schlange. Erst ist x = ${a}, dann y = ${y} und z = ${z}. Ausgabe: ${answer}.`, `The list works as a queue. First x = ${a}, then y = ${y} and z = ${z}. Output: ${answer}.`)
      : txt(`Die Liste arbeitet als Stapel. Erst ist x = ${c}, dann y = ${y} und z = ${z}. Ausgabe: ${answer}.`, `The list works as a stack. First x = ${c}, then y = ${y} and z = ${z}. Output: ${answer}.`),
  };
};

/** 11: Aufwand der Umsetzungen. */
const kindEffort: Maker = (rand, round) => {
  if (round % 2 === 0) {
    const n = int(rand, 5, 9) * 10;
    return {
      question: txt(
        `Eine Schlange liegt in einem Feld, der vorderste Wert steht immer an Index 0. Es sind ${n} Werte. Zweimal wird dequeue() ausgeführt. Wie viele Werte werden insgesamt verschoben?`,
        `A queue is stored in an array, the front value is always at index 0. There are ${n} values. dequeue() runs twice. How many values are shifted in total?`,
      ),
      answer: 2 * n - 3,
      solution: txt(`Zuerst rücken ${n} − 1 = ${n - 1} Werte nach, danach nur noch ${n - 2}. Zusammen: ${2 * n - 3}.`, `First ${n} − 1 = ${n - 1} values move up, then only ${n - 2}. Together: ${2 * n - 3}.`),
    };
  }
  return {
    question: txt(
      'Ein Stapel soll in einer einfach verketteten Liste liegen, die nur den Zeiger start kennt. Wo legt man hinein und wo nimmt man heraus?',
      'A stack is to be stored in a singly linked list that only knows the pointer start. Where do you put in and where do you take out?',
    ),
    ...choice(
      [
        txt('vorn hinein, vorn heraus', 'in at the front, out at the front'),
        txt('hinten hinein, hinten heraus', 'in at the end, out at the end'),
        txt('hinten hinein, vorn heraus', 'in at the end, out at the front'),
        txt('vorn hinein, hinten heraus', 'in at the front, out at the end'),
      ],
      rand,
    ),
    solution: txt(
      'Vorn genügen ein oder zwei Zeiger. Hinten müsste man jedes Mal durch die ganze Liste laufen. Hinten hinein und vorn heraus wäre eine Schlange.',
      'At the front one or two pointers are enough. At the end you would have to walk through the whole list each time. In at the end and out at the front would be a queue.',
    ),
  };
};

const BROKEN = ['(a+[b)]', '[a]+(b))', '{(a+b]}', '([x]·y}', '(a)]+[b]', '[{a}·(b]'];
/** 12: An welchem Zeichen bricht die Klammerprüfung ab? */
const kindBreak: Maker = (_rand, round) => {
  const t = BROKEN[round % BROKEN.length]!;
  const run = checkBrackets(t);
  const last = run.steps.at(-1)!;
  const top = last.before.at(-1);
  return {
    question: txt(`An welchem Zeichen bricht die Klammerprüfung mit einem Fehler ab? Zähle ab 1 und zähle alle Zeichen mit: ${t}`, `At which character does the bracket check stop with an error? Count from 1 and count all characters: ${t}`),
    answer: run.at + 1,
    solution: top
      ? txt(`Zeichen ${run.at + 1} ist „${last.char}“. Oben im Stapel liegt aber „${top}“. Das passt nicht.`, `Character ${run.at + 1} is “${last.char}”. But “${top}” is on top of the stack. That does not match.`)
      : txt(`Zeichen ${run.at + 1} ist „${last.char}“. Der Stapel ist da schon leer.`, `Character ${run.at + 1} is “${last.char}”. The stack is already empty at that point.`),
  };
};

const MAKERS: readonly Maker[] = [kindNext, kindOrder, kindChoose, kindCorrect, kindHeight, kindUndo, kindYard, kindRing, kindPrinter, kindProgram, kindEffort, kindBreak];

export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 13), Math.floor((n - 1) / TASK_COUNT));
  return { code: null, options: null, ...draft, n, kind, level: kind <= BASIC ? 'basic' : 'advanced' };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, raw: string): Verdict {
  const s = raw.trim().replace(/[\s\u202f]/g, '');
  if (!/^\d+$/.test(s)) return 'invalid';
  const x = Number(s);
  if (!task.options) return x === task.answer ? 'ok' : 'wrong';
  return x < 1 || x > task.options.length ? 'invalid' : x - 1 === task.answer ? 'ok' : 'wrong';
}
