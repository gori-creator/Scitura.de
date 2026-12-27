/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { codeIn, COUNTERS, type Counter } from './programs';
import { at, bestHeight, build, CALC, childrenFit, evaluate, freeSlots, height, labels, randomValues, remove, search, size, substitutes, traverse, violation, withValue, type Order, type Path, type Tree, type TreeNode } from './tree';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  tree: Tree;
  code: Txt | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
const same = (s: string): Txt => txt(s, s);
/** Mischt eine Liste, ohne sie zu verändern. */
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Behält jede Antwort nur einmal (die erste bleibt vorn). */
const unique = (items: readonly string[], max = 4): Txt[] => [...new Set(items)].slice(0, max).map(same);
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number, seed: number) => Draft;

const line = (t: Tree, order: Order) => labels(t, order).join(', ');
const visited = (t: Tree, x: number) => search(t, x).visited.map((p) => at(t, p)!.value);
const ORDER_NAME: Record<Order, string> = { pre: 'Preorder', in: 'Inorder', post: 'Postorder' };
/** Beschreibt einen freien Platz. */
const slotText = (t: Tree, p: Path): Txt => {
  const k = at(t, p.slice(0, -1))!.label;
  return p.endsWith('l') ? txt(`links unter ${k}`, `left below ${k}`) : txt(`rechts unter ${k}`, `right below ${k}`);
};
/** Eine Zahl, die noch nicht im Baum steht und deren Suche mindestens `deep` Knoten braucht. */
function newValue(t: Tree, rand: Rand, deep = 2): number {
  for (;;) {
    const x = 11 + Math.floor(rand() * 88);
    const run = search(t, x);
    if (!run.found && run.visited.length >= deep) return x;
  }
}

/* ---------------- Grundniveau ---------------- */

/** 1: Welche Knoten werden angesehen? */
const kindPath: Maker = (rand, _round, seed) => {
  const t = build(randomValues(seed, 8));
  const deep = traverse(t, 'pre').filter((p) => p.length >= 2 && p.length <= 3);
  const x = at(t, pick(deep, rand))!.value;
  const way = visited(t, x);
  const flat = traverse(t, 'pre').map((p) => at(t, p)!.value);
  const wrongTurn = at(t, search(t, x).end[0] === 'l' ? 'r' : 'l');
  return {
    question: txt(`Gesucht wird ${x}. Welche Knoten sieht die Suche an, der Reihe nach?`, `We search for ${x}. Which nodes does the search look at, in order?`),
    tree: t,
    ...choice(unique([way.join(', '), flat.slice(0, flat.indexOf(x) + 1).join(', '), ...(wrongTurn ? [[way[0], wrongTurn.value, ...way.slice(2)].join(', ')] : []), way.slice(1).join(', '), [...way].reverse().join(', ')]), rand),
    solution: txt(`An jedem Knoten: kleiner nach links, größer nach rechts. Das ergibt ${way.join(', ')}.`, `At each node: smaller to the left, larger to the right. That gives ${way.join(', ')}.`),
  };
};

/** 2: Wie viele Knoten, bis klar ist, dass ein Wert fehlt? */
const kindMissing: Maker = (rand, _round, seed) => {
  const t = build(randomValues(seed + 300, 8));
  const x = newValue(t, rand, 3);
  const way = visited(t, x);
  return {
    question: txt(`Gesucht wird ${x}. Wie viele Knoten sieht die Suche an, bis klar ist, dass ${x} fehlt?`, `We search for ${x}. How many nodes does the search look at until it is clear that ${x} is missing?`),
    tree: t,
    answer: way.length,
    solution: txt(`Angesehen werden ${way.join(', ')}. Danach kommt ein freier Platz: ${way.length} Knoten.`, `It looks at ${way.join(', ')}. Then there is a free place: ${way.length} nodes.`),
  };
};

/** 3: Wo kommt der neue Wert hin? */
const kindPlace: Maker = (rand, _round, seed) => {
  const t = build(randomValues(seed + 600, 7));
  const x = newValue(t, rand, 3);
  const end = search(t, x).end;
  const others = shuffle(
    freeSlots(t).filter((p) => p !== end),
    rand,
  );
  // Die andere Seite desselben Knotens ist die häufigste Verwechslung
  const twin = end.slice(0, -1) + (end.endsWith('l') ? 'r' : 'l');
  others.sort((a, b) => Number(b === twin) - Number(a === twin));
  const way = visited(t, x);
  return {
    question: txt(`${x} wird eingefügt. Wo kommt der neue Knoten hin?`, `${x} is inserted. Where does the new node go?`),
    tree: t,
    ...choice(
      [end, ...others.slice(0, 3)].map((p) => slotText(t, p)),
      rand,
    ),
    solution: txt(`Der Weg ist ${way.join(', ')}. Der nächste Platz ist frei: ${slotText(t, end).de}.`, `The way is ${way.join(', ')}. The next place is free: ${slotText(t, end).en}.`),
  };
};

/** 4: Höhe aus der Reihenfolge des Einfügens. */
const kindHeight: Maker = (_rand, round, seed) => {
  const list = round % 4 === 3 ? [...randomValues(seed + 900, 6)].sort((a, b) => a - b) : randomValues(seed + 900, 7, 3, 5);
  const t = build(list);
  const h = height(t);
  const sorted = h === list.length;
  return {
    question: txt(
      `Diese Werte werden der Reihe nach in einen leeren Suchbaum eingefügt: ${list.join(', ')}. Welche Höhe hat er? (Höhe = Zahl der Ebenen)`,
      `These values are inserted one after another into an empty search tree: ${list.join(', ')}. What is its height? (height = number of levels)`,
    ),
    answer: h,
    solution: sorted
      ? txt(`Sortiert eingefügt kommt jeder Wert rechts unter den letzten. Es entsteht eine Kette der Höhe ${h}.`, `Inserted in sorted order, each value goes right below the last one. The result is a chain of height ${h}.`)
      : txt(`Ein tiefster Weg ist ${deepest(t).join(', ')}, also ${h} Ebenen.`, `A deepest way is ${deepest(t).join(', ')}, so ${h} levels.`),
  };
};
function deepest(t: Tree): number[] {
  const p = traverse(t, 'pre').find((q) => q.length + 1 === height(t))!;
  return visited(t, at(t, p)!.value);
}

/** 5: Ausgabe bei Inorder. */
const kindInorder: Maker = (rand, round, seed) => {
  const t = build(randomValues(seed + 1200, 6, 3, 4));
  const want: Order = round % 3 === 2 ? 'pre' : 'in';
  const all = [want, ...(['pre', 'in', 'post'] as const).filter((o) => o !== want)].map((o) => line(t, o));
  const levels = traverse(t, 'pre').sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  return {
    question: txt(`Was gibt ${ORDER_NAME[want]} aus?`, `What does ${ORDER_NAME[want]} print?`),
    tree: t,
    ...choice(unique([...all, levels.map((p) => at(t, p)!.label).join(', '), [...labels(t, want)].reverse().join(', ')]), rand),
    solution:
      want === 'in'
        ? txt(`Inorder: linker Teilbaum, Knoten, rechter Teilbaum. Beim Suchbaum ist das sortiert: ${all[0]}.`, `Inorder: left subtree, node, right subtree. In a search tree this is sorted: ${all[0]}.`)
        : txt(`Preorder: Knoten, linker Teilbaum, rechter Teilbaum: ${all[0]}.`, `Preorder: node, left subtree, right subtree: ${all[0]}.`),
  };
};

/** 6: Welcher Wert verletzt die Suchbaum-Eigenschaft? */
const kindValid: Maker = (rand, round, seed) => {
  const good = randomValues(seed + 1500, 8);
  const base = build(good);
  const yes = txt('Ja, es ist ein Suchbaum.', 'Yes, it is a search tree.');
  const no = (x: number) => txt(`Nein, ${x} steht im falschen Teilbaum.`, `No, ${x} is in the wrong subtree.`);
  const deep = traverse(base, 'pre').filter((p) => p.length >= 2);
  if (round % 4 === 3) {
    const wrong = shuffle(deep, rand).slice(0, 3);
    return {
      question: txt('Ist das ein Suchbaum?', 'Is this a search tree?'),
      tree: base,
      ...choice([yes, ...wrong.map((p) => no(at(base, p)!.value))], rand),
      solution: txt(`Ja: Inorder gibt ${line(base, 'in')} aus, das ist sortiert.`, `Yes: inorder prints ${line(base, 'in')}, which is sorted.`),
    };
  }
  // Ein Blatt ab Ebene 3 so ändern, dass es noch zum Elternknoten passt, aber nicht zur Wurzel
  const root = base!.value;
  for (const p of shuffle(
    deep.filter((q) => !at(base, q)!.left && !at(base, q)!.right && q[0] !== q.at(-1)),
    rand,
  )) {
    const inLeft = p[0] === 'l';
    const span = Array.from({ length: 9 }, (_, i) => (inLeft ? root + 1 + i : root - 1 - i)).filter((x) => x > 0 && x < 100 && !good.includes(x));
    for (const x of shuffle(span, rand)) {
      const t = withValue(base, p, x);
      if (!childrenFit(t) || violation(t) === null) continue;
      const others = shuffle(
        deep.filter((q) => q !== p),
        rand,
      ).slice(0, 2);
      return {
        question: txt('Ist das ein Suchbaum?', 'Is this a search tree?'),
        tree: t,
        ...choice([no(x), yes, ...others.map((q) => no(at(t, q)!.value))], rand),
        solution: txt(
          `${x} passt zum Knoten darüber, steht aber ${inLeft ? 'links' : 'rechts'} von der Wurzel ${root} und ist ${inLeft ? 'größer' : 'kleiner'}.`,
          `${x} fits the node above it, but it is to the ${inLeft ? 'left' : 'right'} of the root ${root} and is ${inLeft ? 'larger' : 'smaller'}.`,
        ),
      };
    }
  }
  return kindValid(rand, 3, seed + 1);
};

/* ---------------- Erhöhtes Niveau ---------------- */

/** 7: Preorder und Postorder. */
const kindOrders: Maker = (rand, round, seed) => {
  if (round % 3 === 2) {
    const order: Order = round % 2 ? 'pre' : 'post';
    const show = (o: Order) => labels(CALC, o).join(' ');
    return {
      question: txt(
        `Der Baum gehört zur Rechnung (3 + 4) · (9 − 2) = ${evaluate(CALC)}. Was gibt ${ORDER_NAME[order]} aus?`,
        `The tree belongs to the calculation (3 + 4) · (9 − 2) = ${evaluate(CALC)}. What does ${ORDER_NAME[order]} print?`,
      ),
      tree: CALC,
      ...choice([show(order), show(order === 'pre' ? 'post' : 'pre'), show('in'), [...labels(CALC, order)].reverse().join(' ')].map(same), rand),
      solution:
        order === 'post'
          ? txt(`Postorder: erst beide Teilbäume, dann das Rechenzeichen: ${show(order)}.`, `Postorder: first both subtrees, then the operator: ${show(order)}.`)
          : txt(`Preorder: erst das Rechenzeichen, dann beide Teilbäume: ${show(order)}.`, `Preorder: first the operator, then both subtrees: ${show(order)}.`),
    };
  }
  const t = build(randomValues(seed + 1800, 7, 3, 4));
  const want: Order = round % 3 ? 'pre' : 'post';
  const other: Order = want === 'pre' ? 'post' : 'pre';
  return {
    question: txt(`Was gibt ${ORDER_NAME[want]} aus?`, `What does ${ORDER_NAME[want]} print?`),
    tree: t,
    ...choice(unique([line(t, want), line(t, other), line(t, 'in'), [...labels(t, want)].reverse().join(', ')]), rand),
    solution:
      want === 'pre'
        ? txt(`Preorder: Knoten, links, rechts. Die Wurzel ${t!.label} steht vorn.`, `Preorder: node, left, right. The root ${t!.label} comes first.`)
        : txt(`Postorder: links, rechts, Knoten. Die Wurzel ${t!.label} steht am Ende.`, `Postorder: left, right, node. The root ${t!.label} comes last.`),
  };
};

/** 8: Welcher Wert kann die Wurzel ersetzen? */
const kindReplace: Maker = (rand, round, seed) => {
  const t = build(randomValues(seed + 2100, 8))!;
  if (!t.left || !t.right) return kindReplace(rand, round, seed + 1);
  const [low, high] = substitutes(t) as [number, number];
  const right = round % 2 ? low : high;
  const others = shuffle(
    traverse(t, 'pre')
      .map((p) => at(t, p)!.value)
      .filter((x) => x !== low && x !== high && x !== t.value),
    rand,
  );
  // Die Kinder der Wurzel sind die häufigste falsche Wahl
  const kids = [t.left.value, t.right.value];
  others.sort((a, b) => Number(kids.includes(b)) - Number(kids.includes(a)));
  return {
    question: txt(
      `Die Wurzel ${t.value} wird gelöscht. Welcher Wert kann ihren Platz einnehmen, ohne dass sonst Knoten umsortiert werden?`,
      `The root ${t.value} is deleted. Which value can take its place without reordering any other nodes?`,
    ),
    tree: t,
    ...choice(
      [right, ...others.slice(0, 3)].map((x) => same(String(x))),
      rand,
    ),
    solution: txt(`Möglich sind der größte Wert links (${low}) und der kleinste Wert rechts (${high}).`, `Possible are the largest value on the left (${low}) and the smallest value on the right (${high}).`),
  };
};

/** 9: Platz und Höhe ausgeglichener Bäume. */
const kindLevels: Maker = (rand, round) => {
  const h = 3 + Math.floor(rand() * 7);
  const n = 2 ** h - 1;
  if (round % 2 === 0)
    return {
      question: txt(`Wie viele Werte passen höchstens in einen Binärbaum der Höhe ${h}?`, `What is the largest number of values that fit into a binary tree of height ${h}?`),
      answer: n,
      solution: txt(`Jede Ebene fasst doppelt so viele wie die darüber: 1 + 2 + 4 + … = 2^${h} − 1 = ${n}.`, `Each level holds twice as many as the one above: 1 + 2 + 4 + … = 2^${h} − 1 = ${n}.`),
    };
  const m = 2 ** (h - 1) + Math.floor(rand() * 2 ** (h - 1));
  return {
    question: txt(`Ein Suchbaum soll ${m} Werte speichern. Welche Höhe hat er mindestens?`, `A search tree has to store ${m} values. What is its smallest possible height?`),
    answer: bestHeight(m),
    solution: txt(`Höhe ${h - 1} fasst nur ${2 ** (h - 1) - 1} Werte, Höhe ${h} fasst ${n}. Also mindestens ${h}.`, `Height ${h - 1} holds only ${2 ** (h - 1) - 1} values, height ${h} holds ${n}. So at least ${h}.`),
  };
};

/** 10: Welche Reihenfolge ergibt denselben Baum? */
const kindSameTree: Maker = (rand, _round, seed) => {
  const list = randomValues(seed + 2400, 5, 3, 4);
  const t = build(list);
  const shape = line(t, 'pre');
  const orders = Array.from({ length: 60 }, () => shuffle(list, rand)).filter((o) => o.join() !== list.join());
  // Erst Preorder (geht immer), dann falsche Reihenfolgen mit derselben Wurzel
  const right = orders.find((o) => line(build(o), 'pre') === shape) ?? labels(t, 'pre').map(Number);
  const wrong = orders.filter((o) => line(build(o), 'pre') !== shape).sort((a, b) => Number(b[0] === list[0]) - Number(a[0] === list[0]));
  return {
    question: txt('Welche Reihenfolge beim Einfügen ergibt genau diesen Baum?', 'Which order of insertion gives exactly this tree?'),
    tree: t,
    ...choice(unique([right, ...wrong].map((o) => o.join(', '))), rand),
    solution: txt('Jeder Knoten muss vor allen Knoten darunter kommen. Sonst ist die Reihenfolge frei.', 'Each node has to come before all nodes below it. Apart from that the order is free.'),
  };
};

/** 11: Schlechtester Fall in Kette und ausgeglichenem Baum. */
const kindWorst: Maker = (rand, round) => {
  const h = 5 + Math.floor(rand() * 6);
  const n = 2 ** h - 1;
  const chain = round % 2 === 1;
  return {
    question: chain
      ? txt(
          `${n} Werte wurden aufsteigend sortiert in einen Suchbaum eingefügt. Wie viele Knoten sieht die Suche im schlechtesten Fall an?`,
          `${n} values were inserted into a search tree in ascending order. How many nodes does the search look at in the worst case?`,
        )
      : txt(
          `Ein Suchbaum mit ${n} Werten ist vollständig gefüllt (${h} Ebenen). Wie viele Knoten sieht die Suche im schlechtesten Fall an?`,
          `A search tree with ${n} values is completely filled (${h} levels). How many nodes does the search look at in the worst case?`,
        ),
    answer: chain ? n : h,
    solution: chain
      ? txt(`Der Baum ist eine Kette der Höhe ${n}. Im schlechtesten Fall werden alle ${n} Knoten angesehen.`, `The tree is a chain of height ${n}. In the worst case all ${n} nodes are looked at.`)
      : txt(`Je Ebene wird höchstens ein Knoten angesehen, also ${h}.`, `At most one node per level is looked at, so ${h}.`),
  };
};

/** 12: Was liefert das rekursive Programm? */
const COUNTER_IDS: readonly Counter[] = ['anzahl', 'hoehe', 'blaetter'];
export const countLeaves = (t: Tree): number => (t ? (!t.left && !t.right ? 1 : countLeaves(t.left) + countLeaves(t.right)) : 0);
const COUNT: Record<Counter, (t: TreeNode) => number> = { anzahl: size, hoehe: height, blaetter: countLeaves };
const MEANS: Record<Counter, Txt> = {
  anzahl: txt('Jeder Knoten zählt 1. f liefert die Zahl der Knoten', 'Each node counts 1. f returns the number of nodes'),
  hoehe: txt('Der größere Wert der beiden Teilbäume plus 1: f liefert die Höhe', 'The larger value of the two subtrees plus 1: f returns the height'),
  blaetter: txt('Nur Knoten ohne Kinder zählen 1. f liefert die Zahl der Blätter', 'Only nodes without children count 1. f returns the number of leaves'),
};
const kindProgram: Maker = (_rand, round, seed) => {
  const id = COUNTER_IDS[round % 3]!;
  const t = build(randomValues(seed + 2700, 6, 3, 4))!;
  const answer = COUNT[id](t);
  return {
    question: txt('k ist die Wurzel dieses Baums. Was liefert f(k)?', 'k is the root of this tree. What does f(k) return?'),
    tree: t,
    code: txt(codeIn(COUNTERS[id], 'de'), codeIn(COUNTERS[id], 'en')),
    answer,
    solution: txt(`${MEANS[id].de}: ${answer}.`, `${MEANS[id].en}: ${answer}.`),
  };
};

const MAKERS: readonly Maker[] = [kindPath, kindMissing, kindPlace, kindHeight, kindInorder, kindValid, kindOrders, kindReplace, kindLevels, kindSameTree, kindWorst, kindProgram];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6151 + 29);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', code: null, options: null, tree: null, ...MAKERS[kind - 1]!(rand, round, n) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Prüft die Eingabe: Nummer der Antwort oder eine ganze Zahl. */
export function checkTask(task: Task, raw: string): Verdict {
  raw = joinThousands(raw, task.answer);
  const s = raw.trim();
  if (!/^\d{1,7}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (!task.options) return x === task.answer ? 'ok' : 'wrong';
  if (x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
