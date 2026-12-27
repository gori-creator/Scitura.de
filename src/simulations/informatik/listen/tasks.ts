/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { runSource, txt, type Txt } from '../../../sim-core/info';
import { runField, sourceOf, values } from './field';
import { addressOf, codeIn, listOf, memoryOf, MOVES, NONE, playLink, SOLUTION, type LinkOp } from './linked';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programm oder Speicherauszug. */
  code: string | null;
  /** Feld, das gezeichnet wird. */
  list: readonly number[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
const same = (s: string): Txt => txt(s, s);
const int = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const some = (rand: Rand, n: number) => values(n, int(rand, 1, 900));
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = [...items];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { options, answer: options.indexOf(items[0]!) };
}
/** Behält jede Antwort nur einmal (die erste bleibt vorn). */
const unique = (items: readonly string[], max = 4): Txt[] => [...new Set(items)].slice(0, max).map(same);
const show = (list: readonly number[]) => `[${list.join(', ')}]`;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

/* ---------------- Grundniveau ---------------- */

/** 1: Index und Wert. */
const kindIndex: Maker = (rand, round) => {
  const list = some(rand, int(rand, 5, 8));
  const n = list.length;
  const i = int(rand, 1, n - 2);
  const x = list[i]!;
  const v = round % 3;
  if (v === 0)
    return {
      question: txt(`Welchen Wert hat f[${i}]?`, `What is the value of f[${i}]?`),
      list,
      answer: x,
      solution: txt(`Der Index beginnt bei 0. f[${i}] ist deshalb der ${i + 1}. Wert von links: ${x}.`, `The index starts at 0. So f[${i}] is value number ${i + 1} from the left: ${x}.`),
    };
  const plain = { code: `f = ${show(list)}` };
  if (v === 1)
    return {
      ...plain,
      question: txt(`An welchem Index steht der Wert ${x}?`, `At which index is the value ${x}?`),
      answer: i,
      solution: txt(
        `Zähle ab 0: ${list
          .slice(0, i + 1)
          .map((y, k) => `f[${k}] = ${y}`)
          .join(', ')}.`,
        `Count from 0: ${list
          .slice(0, i + 1)
          .map((y, k) => `f[${k}] = ${y}`)
          .join(', ')}.`,
      ),
    };
  return {
    ...plain,
    question: txt('Welchen Index hat der letzte Wert?', 'Which index does the last value have?'),
    answer: n - 1,
    solution: txt(`Es sind ${n} Werte. Der erste hat den Index 0, der letzte also ${n} − 1 = ${n - 1}.`, `There are ${n} values. The first has index 0, so the last has ${n} − 1 = ${n - 1}.`),
  };
};

/** 2: Was gibt das Programm aus? */
const kindOutput: Maker = (rand, round) => {
  const id = (['summe', 'minimum', 'suche'] as const)[round % 3]!;
  const list = id === 'summe' ? Array.from({ length: 4 }, () => int(rand, 1, 9)) : some(rand, 5);
  const k = int(rand, 1, 4);
  const input = { id, list, i: 0, w: id === 'suche' ? list[k]! : 0 };
  const answer = Number(runField(input).output[0]);
  const why = {
    summe: txt(`Die Schleife zählt alle Werte zusammen: ${list.join(' + ')} = ${answer}.`, `The loop adds up all values: ${list.join(' + ')} = ${answer}.`),
    minimum: txt(`m merkt sich den kleinsten Wert bis hierher. Am Ende ist m = ${answer}.`, `m keeps the smallest value so far. In the end m = ${answer}.`),
    suche: txt(`Gesucht wird x = ${input.w}. Der Wert steht an Index ${answer}. Ausgegeben wird der Index, nicht der Wert.`, `The program searches for x = ${input.w}. The value is at index ${answer}. The index is printed, not the value.`),
  }[id];
  return { question: txt('Was gibt das Programm aus?', 'What does the program print?'), code: sourceOf(input), answer, solution: why };
};

/** 3: Wie viele Werte werden verschoben? */
const kindShifts: Maker = (rand, round) => {
  const n = int(rand, 5, 9);
  const list = some(rand, n);
  const insert = round % 2 === 0;
  const p = int(rand, 0, n - 2);
  const k = insert ? n - p : n - 1 - p;
  return insert
    ? {
        question: txt(
          `An Index ${p} soll ein neuer Wert eingefügt werden. Rechts ist noch Platz. Wie viele Werte müssen verschoben werden?`,
          `A new value is to be inserted at index ${p}. There is still room on the right. How many values have to be shifted?`,
        ),
        list,
        answer: k,
        solution: txt(`Alle Werte ab Index ${p} rücken einen Platz nach rechts: ${n} − ${p} = ${k}.`, `All values from index ${p} on move one place to the right: ${n} − ${p} = ${k}.`),
      }
    : {
        question: txt(
          `Der Wert an Index ${p} soll gelöscht werden. Es darf keine Lücke bleiben. Wie viele Werte müssen verschoben werden?`,
          `The value at index ${p} is to be deleted. No gap may remain. How many values have to be shifted?`,
        ),
        list,
        answer: k,
        solution: txt(`Alle Werte hinter Index ${p} rücken einen Platz nach links: ${n} − 1 − ${p} = ${k}.`, `All values behind index ${p} move one place to the left: ${n} − 1 − ${p} = ${k}.`),
      };
};

/** 4: passende Anweisung. */
const kindStatement: Maker = (rand, round) => {
  const list = some(rand, 6);
  const k = int(rand, 2, 4);
  const w = int(rand, 10, 99);
  const nth: Record<number, Txt> = { 2: txt('zweite', 'second'), 3: txt('dritte', 'third'), 4: txt('vierte', 'fourth') };
  if (round % 2 === 0)
    return {
      question: txt(`Welche Anweisung schreibt ${w} an die ${nth[k]!.de} Stelle von links?`, `Which statement writes ${w} to the ${nth[k]!.en} place from the left?`),
      list,
      ...choice([`f[${k - 1}] = ${w}`, `f[${k}] = ${w}`, `f[${w}] = ${k - 1}`, `f = ${w}`].map(same), rand),
      solution: txt(`Der erste Platz hat den Index 0. Die ${nth[k]!.de} Stelle hat deshalb den Index ${k - 1}.`, `The first place has index 0. So the ${nth[k]!.en} place has index ${k - 1}.`),
    };
  return {
    question: txt('Welche Schleife besucht jeden Wert von f genau einmal?', 'Which loop visits every value of f exactly once?'),
    list,
    ...choice(['for i in range(len(f)):', 'for i in range(1, len(f)):', 'for i in range(len(f) + 1):', 'for i in range(len(f) - 1):'].map(same), rand),
    solution: txt('range(len(f)) zählt von 0 bis len(f) − 1. Das sind genau die gültigen Indizes.', 'range(len(f)) counts from 0 to len(f) − 1. These are exactly the valid indexes.'),
  };
};

/** Speicherauszug: Adresse, Wert, Zeiger (nach Adresse sortiert). */
function dump(list: readonly number[], seed: number): { code: string; order: number[] } {
  const mem = memoryOf(list, seed);
  const rows = [...mem.nodes].sort((a, b) => a.cell - b.cell);
  const code = [`start = ${addressOf(mem.nodes[0]!.cell)}`, ...rows.map((n) => `${addressOf(n.cell)}: ${n.value}  next = ${n.to === NONE ? 'None' : addressOf(n.to)}`)].join('\n');
  return { code, order: rows.map((n) => n.value) };
}
/** 5: Liste aus dem Speicher lesen. */
const kindMemory: Maker = (rand, round) => {
  let list: number[];
  let d: ReturnType<typeof dump>;
  // Die Reihenfolge im Speicher soll nicht schon die richtige sein
  do {
    list = some(rand, 4);
    d = dump(list, int(rand, 1, 900));
  } while (d.order.join() === list.join());
  const intro = txt('Jede Zeile ist ein Knoten: Adresse, Wert und Zeiger auf den nächsten Knoten.', 'Each line is a node: address, value and pointer to the next node.');
  const path = list.join(' → ');
  const solution = txt(`Beginne bei start und folge den Zeigern: ${path} → None.`, `Begin at start and follow the pointers: ${path} → None.`);
  if (round % 2) return { question: txt(`${intro.de} Welcher Wert steht in der Liste an Index 2?`, `${intro.en} Which value is at index 2 of the list?`), code: d.code, answer: list[2]!, solution };
  const swapped = [list[0]!, list[2]!, list[1]!, list[3]!];
  return {
    question: txt(`${intro.de} In welcher Reihenfolge stehen die Werte in der Liste?`, `${intro.en} In which order are the values in the list?`),
    code: d.code,
    ...choice(unique([list, d.order, [...list].reverse(), swapped].map((x) => x.join(', '))), rand),
    solution,
  };
};

/** 6: Vergleiche zählen. */
const kindCompare: Maker = (rand, round) => {
  const n = int(rand, 6, 10);
  if (round % 2 === 0) {
    const list = some(rand, n);
    const k = int(rand, 2, n - 1);
    return {
      question: txt(`Linear Search sucht den Wert ${list[k]} von links nach rechts. Mit wie vielen Werten wird verglichen?`, `Linear Search looks for the value ${list[k]} from left to right. With how many values is it compared?`),
      list,
      answer: k + 1,
      solution: txt(`Der Wert steht an Index ${k}. Verglichen werden die Plätze 0 bis ${k}, das sind ${k + 1}.`, `The value is at index ${k}. Places 0 to ${k} are compared, which makes ${k + 1}.`),
    };
  }
  const m = pick(rand, [20, 50, 100, 200]);
  return {
    question: txt(`Ein Programm sucht das Minimum von ${m} Werten. Es startet mit m = f[0]. Wie viele Vergleiche braucht es?`, `A program looks for the minimum of ${m} values. It starts with m = f[0]. How many comparisons does it need?`),
    answer: m - 1,
    solution: txt(`Jeder Wert außer dem ersten wird einmal mit m verglichen: ${m} − 1 = ${m - 1}.`, `Every value except the first is compared with m once: ${m} − 1 = ${m - 1}.`),
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

/** Anweisungen einer Zugfolge als Text. */
const codeOf = (op: LinkOp, moves: string) => [...moves].map((m) => MOVES[op].find((x) => x.id === m)!.code).join(',  ');
/** 7: Zeiger richtig umhängen. */
const kindPointers: Maker = (rand, round) => {
  const op = (['mitte', 'weg', 'vorn'] as const)[round % 3]!;
  const task: Record<typeof op, Txt> = {
    mitte: txt('Der Knoten neu soll direkt hinter den Knoten v. Welche Anweisungen sind richtig, in dieser Reihenfolge?', 'The node new is to go directly behind the node v. Which statements are correct, in this order?'),
    weg: txt('Der Knoten direkt hinter v soll aus der Liste. Welche Anweisung ist richtig?', 'The node directly behind v is to leave the list. Which statement is correct?'),
    vorn: txt('Der Knoten neu soll an den Anfang der Liste. Welche Anweisungen sind richtig, in dieser Reihenfolge?', 'The node new is to go to the front of the list. Which statements are correct, in this order?'),
  };
  const options: Record<typeof op, string[]> = { mitte: ['ba', 'ab', 'ca', 'b'], weg: ['c', 'a', 'b'], vorn: ['ca', 'ac', 'cb', 'a'] };
  const why: Record<typeof op, Txt> = {
    mitte: txt(
      'Zuerst zeigt neu auf den Rest der Liste. Erst danach darf v auf neu zeigen. Andersherum ist der Weg zum Rest verloren.',
      'First, new points to the rest of the list. Only then may v point to neu. The other way round, the way to the rest is lost.',
    ),
    weg: txt('v zeigt danach auf den übernächsten Knoten. Der Knoten dazwischen ist nicht mehr erreichbar.', 'After that v points to the node after the next one. The node in between can no longer be reached.'),
    vorn: txt('Zuerst zeigt neu auf den bisher ersten Knoten. Erst danach darf start auf neu zeigen.', 'First, new points to the node that was first so far. Only then may start point to new.'),
  };
  return {
    question: task[op],
    ...choice(
      options[op].map((m) => txt(codeOf(op, m), codeIn(codeOf(op, m), 'en'))),
      rand,
    ),
    solution: why[op],
  };
};

/** 8: Adresse berechnen. */
const kindAddress: Maker = (rand, round) => {
  const base = pick(rand, [1000, 2000, 2400, 5000]);
  const size = pick(rand, [2, 4, 8]);
  const i = int(rand, 5, 25);
  const a = base + i * size;
  if (round % 2)
    return {
      question: txt(`Ein Feld beginnt bei Adresse ${base}. Jeder Wert belegt ${size} Byte. Welcher Index gehört zur Adresse ${a}?`, `An array starts at address ${base}. Each value takes ${size} bytes. Which index belongs to address ${a}?`),
      answer: i,
      solution: txt(`(${a} − ${base}) : ${size} = ${a - base} : ${size} = ${i}.`, `(${a} − ${base}) ÷ ${size} = ${a - base} ÷ ${size} = ${i}.`),
    };
  return {
    question: txt(`Ein Feld beginnt bei Adresse ${base}. Jeder Wert belegt ${size} Byte. An welcher Adresse beginnt f[${i}]?`, `An array starts at address ${base}. Each value takes ${size} bytes. At which address does f[${i}] start?`),
    answer: a,
    solution: txt(`Anfang + Index · Größe = ${base} + ${i} · ${size} = ${a}.`, `start + index · size = ${base} + ${i} · ${size} = ${a}.`),
  };
};

/** 9: Feld oder Liste? */
const kindChoose: Maker = (rand, round) => {
  const cases: { q: Txt; items: [Txt, Txt, Txt, Txt]; why: Txt }[] = [
    {
      q: txt(
        'Eine Messstation speichert 1000 Messwerte. Oft wird der Wert Nummer i gebraucht. Neue Werte kommen nicht dazu. Was passt?',
        'A weather station stores 1000 readings. Often reading number i is needed. No new values are added. What fits?',
      ),
      items: [
        txt('Feld: Der Platz von f[i] wird direkt berechnet.', 'Array: the place of f[i] is calculated directly.'),
        txt('Liste: Der Zeiger start führt direkt zu Wert i.', 'List: the pointer start leads directly to value i.'),
        txt('Liste: Sie braucht weniger Speicher als das Feld.', 'List: it needs less memory than the array.'),
        txt('Feld: Einfügen am Anfang geht dort besonders schnell.', 'Array: inserting at the front is especially fast there.'),
      ],
      why: txt('Beim Feld genügt eine Rechnung. In der Liste müsste man i Zeigern folgen.', 'With the array, one calculation is enough. In the list you would have to follow i pointers.'),
    },
    {
      q: txt('Ein Programm fügt ständig neue Meldungen ganz vorn ein. Gelesen wird immer von vorn. Was passt?', 'A program keeps inserting new messages at the very front. Reading always starts at the front. What fits?'),
      items: [
        txt('Liste: Vorn einfügen ändert nur zwei Zeiger.', 'List: inserting at the front changes only two pointers.'),
        txt('Feld: Vorn einfügen ändert nur zwei Werte.', 'Array: inserting at the front changes only two values.'),
        txt('Feld: Der Index macht jedes Einfügen schnell.', 'Array: the index makes every insertion fast.'),
        txt('Liste: Sie findet jeden Wert mit einer Rechnung.', 'List: it finds every value with one calculation.'),
      ],
      why: txt('Im Feld müssten bei jeder Meldung alle Werte einen Platz weiter rücken.', 'In the array, all values would have to move one place for every message.'),
    },
    {
      q: txt('Mit Binary Search soll in 10 000 sortierten Werten gesucht werden. Was passt?', 'Binary Search is to be used on 10,000 sorted values. What fits?'),
      items: [
        txt('Feld: Die Mitte ist sofort erreichbar.', 'Array: the middle can be reached at once.'),
        txt('Liste: Die Mitte ist sofort erreichbar.', 'List: the middle can be reached at once.'),
        txt('Liste: Dort sind die Werte immer sortiert.', 'List: the values are always sorted there.'),
        txt('Beides gleich: Es sind ja gleich viele Werte.', 'Both the same: the number of values is equal.'),
      ],
      why: txt('Binary Search springt zur Mitte. In der Liste muss man dorthin erst tausenden Zeigern folgen.', 'Binary Search jumps to the middle. In the list you first have to follow thousands of pointers to get there.'),
    },
    {
      q: txt('Was kostet ein Knoten der Liste mehr als ein Platz im Feld?', 'What does a list node cost more than a place in an array?'),
      items: [
        txt('Speicher für den Zeiger auf den nächsten Knoten', 'Memory for the pointer to the next node'),
        txt('Speicher für den Index des Knotens', 'Memory for the index of the node'),
        txt('Speicher für eine Kopie des Werts', 'Memory for a copy of the value'),
        txt('Nichts, beide brauchen gleich viel.', 'Nothing, both need the same.'),
      ],
      why: txt('Jeder Knoten speichert neben dem Wert die Adresse des nächsten Knotens. Ein Index steht nirgends.', 'Besides the value, each node stores the address of the next node. An index is not stored anywhere.'),
    },
  ];
  const c = cases[round % cases.length]!;
  return { question: c.q, ...choice(c.items, rand), solution: c.why };
};

/** 10: Schritte bei großem n. */
const kindSteps: Maker = (rand, round) => {
  const n = pick(rand, [100, 500, 1000]);
  const i = int(rand, 2, n / 10) * 5;
  const items: Draft[] = [
    {
      question: txt(
        `Ein Feld hat ${n} Werte und noch freie Plätze. Ein neuer Wert kommt an Index 0. Wie viele Werte werden verschoben?`,
        `An array has ${n} values and some free places. A new value goes to index 0. How many values are shifted?`,
      ),
      answer: n,
      solution: txt(`Alle ${n} Werte rücken einen Platz weiter.`, `All ${n} values move one place on.`),
    },
    {
      question: txt(
        `Eine einfach verkettete Liste hat ${n} Knoten. Du bist beim ersten Knoten. Wie vielen Zeigern musst du bis zum Knoten mit Index ${i} folgen?`,
        `A singly linked list has ${n} nodes. You are at the first node. How many pointers must you follow to reach the node with index ${i}?`,
      ),
      answer: i,
      solution: txt(`Vom Knoten mit Index 0 führt jeder Zeiger einen Index weiter. Das sind ${i} Zeiger.`, `From the node with index 0, each pointer leads one index further. That makes ${i} pointers.`),
    },
    {
      question: txt(`Eine Liste hat ${n} Knoten. Ein neuer Knoten kommt ganz nach vorn. Wie viele Zeiger werden geändert?`, `A list has ${n} nodes. A new node goes to the very front. How many pointers are changed?`),
      answer: 2,
      solution: txt(`Der Zeiger des neuen Knotens und start. Die Zahl ${n} spielt keine Rolle.`, `The pointer of the new node and start. The number ${n} does not matter.`),
    },
  ];
  return items[round % items.length]!;
};

/** 11: Falsche Reihenfolge der Zeiger. */
const kindWrongOrder: Maker = (rand, round) => {
  const list = some(rand, 4);
  const w = [11, 22, 33, 44, 55].find((x) => !list.includes(x))!;
  const mitte = round % 2 === 0;
  const op: LinkOp = mitte ? 'mitte' : 'weg';
  const s = playLink({ op, list, k: 1, w }, 'a');
  const right = listOf(s.chain).join(' → ') + ' → None';
  const good = listOf(playLink({ op, list, k: 1, w }, SOLUTION[op]).chain).join(' → ') + ' → None';
  const other = mitte ? [...list, w] : [list[0]!, list[1]!, list[3]!, list[2]!];
  const all = [right, good, `${other.join(' → ')} → None`, `${list.join(' → ')} → None`];
  return {
    question: mitte
      ? txt(
          `Liste: ${list.join(' → ')} → None. v zeigt auf ${list[1]}. Der Knoten neu hat den Wert ${w} und zeigt auf None. Ausgeführt wird nur v.next = neu. Was steht jetzt in der Liste?`,
          `List: ${list.join(' → ')} → None. v points to ${list[1]}. The node new has the value ${w} and points to None. Only v.next = new is executed. What is in the list now?`,
        )
      : txt(
          `Liste: ${list.join(' → ')} → None. v zeigt auf ${list[1]}. Ausgeführt wird v.next = None. Was steht jetzt in der Liste?`,
          `List: ${list.join(' → ')} → None. v points to ${list[1]}. v.next = None is executed. What is in the list now?`,
        ),
    ...choice(unique(all), rand),
    solution: mitte
      ? txt(`v zeigt auf neu, und neu zeigt auf None. ${list[2]} und ${list[3]} sind von start aus nicht mehr erreichbar.`, `v points to new, and new points to None. ${list[2]} and ${list[3]} can no longer be reached from start.`)
      : txt(`Die Liste endet jetzt bei ${list[1]}. Alles dahinter ist verloren, nicht nur ein Knoten.`, `The list now ends at ${list[1]}. Everything behind it is lost, not just one node.`),
  };
};

/** 12: Verschieben in falscher Richtung. */
const kindWrongShift: Maker = (rand, round) => {
  const list = some(rand, 4);
  const p = round % 2;
  const code = [`f = [${list.join(', ')}, 0]`, `for i in range(${p}, 4):`, '    f[i + 1] = f[i]', 'print(f)'].join('\n');
  const right = runSource(code).output[0]!;
  const x = list[p]!;
  const shifted = show([...list.slice(0, p + 1), ...list.slice(p)]);
  return {
    question: txt('Jemand will Platz für einen neuen Wert schaffen und verschiebt von links nach rechts. Was gibt das Programm aus?', 'Someone wants to make room for a new value and shifts from left to right. What does the program print?'),
    code,
    ...choice(unique([right, shifted, show([...list, 0]), show([...list.slice(0, p), 0, ...list.slice(p)])]), rand),
    solution: txt(
      `${x} wird auf den Nachbarplatz kopiert und dann immer weiter. Alle Werte dahinter sind überschrieben. Richtig ist es von hinten.`,
      `${x} is copied to the next place and then on and on. All values behind it are overwritten. The right way is from the back.`,
    ),
  };
};

const MAKERS: readonly Maker[] = [kindIndex, kindOutput, kindShifts, kindStatement, kindMemory, kindCompare, kindPointers, kindAddress, kindChoose, kindSteps, kindWrongOrder, kindWrongShift];

export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 13), Math.floor((n - 1) / TASK_COUNT));
  return { code: null, list: null, options: null, ...draft, n, kind, level: kind <= BASIC ? 'basic' : 'advanced' };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, raw: string): Verdict {
  raw = joinThousands(raw, task.answer);
  const s = raw.trim().replace(/[\s\u202f]/g, '');
  if (!/^\d+$/.test(s)) return 'invalid';
  const x = Number(s);
  if (!task.options) return x === task.answer ? 'ok' : 'wrong';
  return x < 1 || x > task.options.length ? 'invalid' : x - 1 === task.answer ? 'ok' : 'wrong';
}
