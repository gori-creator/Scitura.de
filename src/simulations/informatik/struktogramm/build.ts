/** Bauen: Bausteine zu einem Struktogramm zusammensetzen und mit Testfällen prüfen (rein, ohne Zeichnung). */
import { runSource, txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';
import { codeIn, runnable } from './programs';
import { MAX_STEPS } from './trace';
import type { Part } from './struct';

export type BlockKind = 'act' | 'io' | 'if' | 'ifelse' | 'while' | 'for';
export interface Block {
  kind: BlockKind;
  /** Text in der deutschen Lehrsprache (ohne Doppelpunkt am Ende). */
  text: string;
}
export interface Job {
  name: Txt;
  goal: Txt;
  inputs: readonly string[];
  /** Bausteine in der angebotenen Reihenfolge; einer davon kann überflüssig sein. */
  blocks: readonly Block[];
  tests: readonly (readonly number[])[];
  /** Musterlösung in der Schreibweise des Links. */
  solution: string;
  tip: Txt;
}
const act = (text: string): Block => ({ kind: 'act', text });
const out = (text: string): Block => ({ kind: 'io', text: `print(${text})` });

export const JOBS: readonly Job[] = [
  {
    name: txt('Umfang', 'Perimeter'),
    goal: txt('Gib den Umfang eines Rechtecks mit den Seiten a und b aus.', 'Print the perimeter of a rectangle with sides a and b.'),
    inputs: ['a', 'b'],
    blocks: [out('u'), act('u = 2 * s'), act('s = a + b')],
    tests: [
      [3, 2],
      [5, 5],
      [1, 9],
    ],
    solution: 'cba',
    tip: txt('Erst rechnen, dann ausgeben. u braucht s.', 'Calculate first, then print. u needs s.'),
  },
  {
    name: txt('Fahrkarte', 'Ticket'),
    goal: txt('Unter 14 Jahren kostet die Fahrkarte 2 Euro, sonst 3 Euro. Gib den Preis aus.', 'Under the age of 14 the ticket costs 2 euros, otherwise 3 euros. Print the price.'),
    inputs: ['alter'],
    blocks: [act('preis = 3'), { kind: 'ifelse', text: 'if alter < 14' }, out('preis'), act('preis = 2')],
    tests: [[10], [14], [30]],
    solution: 'b(d)(a)c',
    tip: txt('In jeden Zweig gehört ein Preis. Mit 14 gilt schon der volle Preis.', 'Each branch needs one price. At 14 the full price already applies.'),
  },
  {
    name: txt('Tauschen', 'Swapping'),
    goal: txt('Tausche die Werte von a und b. Gib danach erst a, dann b aus.', 'Swap the values of a and b. Then print a first and b second.'),
    inputs: ['a', 'b'],
    blocks: [act('a = b'), out('b'), act('b = h'), act('h = a'), out('a')],
    tests: [
      [3, 8],
      [5, 1],
      [4, 4],
    ],
    solution: 'daceb',
    tip: txt('Bevor a überschrieben wird, muss der alte Wert in h gesichert sein.', 'Before a is overwritten, its old value must be saved in h.'),
  },
  {
    name: txt('Summe', 'Sum'),
    goal: txt('Addiere alle Zahlen von 1 bis n und gib nur die fertige Summe aus.', 'Add all numbers from 1 to n and print only the final sum.'),
    inputs: ['n'],
    blocks: [act('s = s + i'), out('s'), { kind: 'for', text: 'for i in range(1, n + 1)' }, act('s = 0')],
    tests: [[4], [1], [0]],
    solution: 'dc(a)b',
    tip: txt('In die Schleife gehört nur, was bei jeder Zahl neu geschieht.', 'Only what happens again for each number belongs into the loop.'),
  },
  {
    name: txt('Verdoppeln', 'Doubling'),
    goal: txt('Am Anfang gibt es 1 Seerose, jeden Tag doppelt so viele. Nach wie vielen Tagen sind es mindestens n?', 'There is 1 water lily at first, twice as many every day. After how many days are there at least n?'),
    inputs: ['n'],
    blocks: [act('tag = tag + 1'), act('m = 1'), out('tag'), { kind: 'while', text: 'while m < n' }, act('tag = 0'), act('m = 2 * m')],
    tests: [[8], [1], [20]],
    solution: 'bed(fa)c',
    tip: txt('Zwei Startwerte vor der Schleife, zwei Änderungen darin.', 'Two starting values before the loop, two changes inside it.'),
  },
  {
    name: txt('Größte von drei Zahlen', 'Largest of three numbers'),
    goal: txt('Gib die größte der Zahlen a, b und c aus.', 'Print the largest of the numbers a, b and c.'),
    inputs: ['a', 'b', 'c'],
    blocks: [{ kind: 'if', text: 'if c > m' }, act('m = b'), out('m'), act('m = a'), { kind: 'if', text: 'if b > m' }, act('m = c'), act('m = 0')],
    tests: [
      [7, 3, 5],
      [2, 9, 4],
      [1, 2, 3],
      [-5, -2, -9],
    ],
    solution: 'de(b)a(f)c',
    tip: txt('Beginne mit m = a. Mit m = 0 geht es bei negativen Zahlen schief.', 'Start with m = a. With m = 0 it goes wrong for negative numbers.'),
  },
  {
    name: txt('Vielfache zählen', 'Counting multiples'),
    goal: txt('Zähle, wie viele Zahlen von 1 bis n durch k teilbar sind.', 'Count how many numbers from 1 to n are divisible by k.'),
    inputs: ['n', 'k'],
    blocks: [act('z = z + 1'), { kind: 'if', text: 'if i % k == 0' }, act('z = 0'), out('z'), { kind: 'for', text: 'for i in range(1, n + 1)' }, act('z = z + i')],
    tests: [
      [10, 3],
      [12, 4],
      [5, 7],
    ],
    solution: 'ce(b(a))d',
    tip: txt('Die Verzweigung gehört in die Schleife: Jede Zahl wird geprüft.', 'The branch belongs into the loop: every number is tested.'),
  },
  {
    name: txt('Euclidean Algorithm', 'Euclidean algorithm'),
    goal: txt('Bestimme den größten gemeinsamen Teiler von a und b.', 'Find the greatest common divisor of a and b.'),
    inputs: ['a', 'b'],
    blocks: [act('b = r'), { kind: 'while', text: 'while b != 0' }, out('a'), act('a = b'), act('r = a % b'), out('b')],
    tests: [
      [12, 8],
      [7, 3],
      [6, 18],
    ],
    solution: 'b(eda)c',
    tip: txt('Erst den Rest merken, dann a und b ersetzen.', 'Remember the remainder first, then replace a and b.'),
  },
];

/* ---------------- Baum ---------------- */
export interface Node {
  /** Nummer des Bausteins ab 0. */
  b: number;
  yes: Node[];
  no: Node[];
}
const slotsOf = (k: BlockKind): number => (k === 'ifelse' ? 2 : k === 'if' || k === 'while' || k === 'for' ? 1 : 0);
const letterOf = (b: number): string => String.fromCharCode(97 + b);

export function writeTree(job: Job, list: readonly Node[]): string {
  return list
    .map((n) => {
      const k = slotsOf(job.blocks[n.b]!.kind);
      return letterOf(n.b) + (k ? `(${writeTree(job, n.yes)})` : '') + (k > 1 ? `(${writeTree(job, n.no)})` : '');
    })
    .join('');
}
/** Liest die Schreibweise des Links; Unbekanntes, Doppeltes und fehlende Klammern werden übergangen. */
export function readTree(job: Job, raw: string): Node[] {
  const used = new Set<number>();
  let i = 0;
  const list = (depth: number): Node[] => {
    const res: Node[] = [];
    while (i < raw.length && raw[i] !== ')') {
      const b = raw.charCodeAt(i++) - 97;
      const block = job.blocks[b];
      if (!block || used.has(b)) continue;
      used.add(b);
      const n: Node = { b, yes: [], no: [] };
      const k = slotsOf(block.kind);
      for (let s = 0; s < k && raw[i] === '('; s++) {
        i++;
        const body = list(depth + 1);
        if (raw[i] === ')') i++;
        if (s) n.no = body;
        else n.yes = body;
      }
      res.push(n);
    }
    // Eine überzählige Klammer außen darf den Rest nicht verschlucken
    if (!depth && i < raw.length) {
      i++;
      res.push(...list(0));
    }
    return res;
  };
  return list(0);
}
export const usedBlocks = (list: readonly Node[]): number[] => list.flatMap((n) => [n.b, ...usedBlocks(n.yes), ...usedBlocks(n.no)]);

/** Einfügestelle: in welcher Liste und vor welchem Eintrag. */
export interface Spot {
  list: Node[];
  index: number;
  /** Baustein, zu dessen Körper die Liste gehört (`null` = ganz außen), und welcher Körper. */
  owner: Node | null;
  branch: 0 | 1;
}
/** Alle Einfügestellen in Lesereihenfolge. */
export function spotsOf(job: Job, tree: Node[]): Spot[] {
  const res: Spot[] = [];
  const visit = (list: Node[], owner: Node | null, branch: 0 | 1): void => {
    list.forEach((n, index) => {
      res.push({ list, index, owner, branch });
      const k = slotsOf(job.blocks[n.b]!.kind);
      if (k) visit(n.yes, n, 0);
      if (k > 1) visit(n.no, n, 1);
    });
    res.push({ list, index: list.length, owner, branch });
  };
  visit(tree, null, 0);
  return res;
}
/** Stelle direkt nach einem Baustein. */
export const spotAfter = (spots: readonly Spot[], b: number): number => spots.findIndex((s) => s.index > 0 && s.list[s.index - 1]!.b === b);
/** Stelle in einem leeren Körper. */
export const spotInside = (spots: readonly Spot[], b: number, branch: 0 | 1): number => spots.findIndex((s) => s.owner?.b === b && s.branch === branch && s.index === 0);

/** Baustein an der Stelle einsetzen; danach steht die Marke im Körper oder dahinter. */
export function insertBlock(job: Job, raw: string, at: number, b: number): { raw: string; at: number } {
  const tree = readTree(job, raw);
  if (usedBlocks(tree).includes(b) || !job.blocks[b]) return { raw, at };
  const spots = spotsOf(job, tree);
  const s = spots[Math.min(at, spots.length - 1)]!;
  s.list.splice(s.index, 0, { b, yes: [], no: [] });
  const now = spotsOf(job, tree);
  const inside = slotsOf(job.blocks[b]!.kind) > 0;
  return { raw: writeTree(job, tree), at: inside ? spotInside(now, b, 0) : spotAfter(now, b) };
}
/** Baustein vor der Marke samt Inhalt zurücklegen; am Anfang eines Körpers den Baustein, zu dem er gehört. */
export function removeBlock(job: Job, raw: string, at: number): { raw: string; at: number } {
  const tree = readTree(job, raw);
  const spots = spotsOf(job, tree);
  let s = spots[Math.min(at, spots.length - 1)]!;
  if (!s.index && s.owner) s = spots[spotAfter(spots, s.owner.b)]!;
  if (!s.index) return { raw, at: 0 };
  s.list.splice(s.index - 1, 1);
  const { list, index } = s;
  return { raw: writeTree(job, tree), at: spotsOf(job, tree).findIndex((o) => o.list === list && o.index === index - 1) };
}

/* ---------------- Ansicht und Programm ---------------- */
/** Teile für das Struktogramm; `id` ist die Nummer des Bausteins ab 1. */
export function treeParts(job: Job, list: readonly Node[], lang: Lang): Part[] {
  return list.map((n): Part => {
    const { kind, text } = job.blocks[n.b]!;
    const label = codeIn(text, lang);
    const id = n.b + 1;
    if (kind === 'if' || kind === 'ifelse') return { k: 'if', id, cond: label.replace(/^if /, ''), yes: treeParts(job, n.yes, lang), no: treeParts(job, n.no, lang) };
    if (kind === 'while' || kind === 'for') return { k: 'loop', id, head: label, count: kind === 'for', body: treeParts(job, n.yes, lang) };
    return kind === 'io' ? { k: 'io', id, text: label, input: false } : { k: 'act', id, text: label };
  });
}
/** Programmtext mit Eingabezeile. */
export function treeSource(job: Job, list: readonly Node[], lang: Lang): string {
  const lines = (nodes: readonly Node[], pad: string): string[] =>
    nodes.flatMap((n) => {
      const { kind, text } = job.blocks[n.b]!;
      if (!slotsOf(kind)) return [pad + text];
      const inner = (body: readonly Node[]) => (body.length ? lines(body, `${pad}    `) : [`${pad}    pass`]);
      return [`${pad}${text}:`, ...inner(n.yes), ...(kind === 'ifelse' ? [`${pad}else:`, ...inner(n.no)] : [])];
    });
  return codeIn([`# Eingabe: ${job.inputs.join(', ')}`, ...lines(list, '')].join('\n'), lang);
}
export interface TestResult {
  input: readonly number[];
  want: string[];
  /** Ausgabe des gebauten Struktogramms; `null` nach einem Fehler. */
  got: string[] | null;
  /** Grund, warum es nicht zu Ende lief. */
  fault: 'name' | 'endless' | 'other' | null;
  ok: boolean;
}
export function runTests(job: Job, raw: string): TestResult[] {
  const source = treeSource(job, readTree(job, raw), 'de');
  const right = treeSource(job, readTree(job, job.solution), 'de');
  return job.tests.map((input) => {
    const want = runSource(runnable(right, input)).output;
    const run = runSource(runnable(source, input), { maxSteps: MAX_STEPS });
    const fault = run.ok ? null : run.error?.kind === 'limit' ? 'endless' : run.error?.code === 'unknownName' ? 'name' : 'other';
    return { input, want, got: run.ok ? run.output : null, fault, ok: run.ok && run.output.join('\n') === want.join('\n') };
  });
}
