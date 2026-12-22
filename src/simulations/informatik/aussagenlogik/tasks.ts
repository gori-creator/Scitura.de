/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Werte wechseln mit der Aufgabennummer (reproduzierbar);
 * jede Lösung kommt aus der Rechenlogik.
 */
import { seededRandom } from '../../../sim-core';
import { minimize, termsText, txt, type Txt } from '../../../sim-core/info';
import { decodeTableBits, kvLayout } from './kv';
import { AND, assignment, format, IMP, NOT, OR, tableOf, V, variables, type Bit, type Node } from './model';
import { formatCond, parseCond, runCond, showValue } from './cond';
import { apply, COND_SCENES, envOf, OP_WORD, SCENES, type CondScene, type OpId, type Scene } from './scenarios';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface TaskTable {
  head: string[];
  rows: string[][];
  /** Ab dieser Spalte stehen Ergebnisse. */
  split: number;
}

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  code: readonly string[] | null;
  table: TaskTable | null;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  image: ImageKey;
}

type Rand = () => number;
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const bit = (rand: Rand): Bit => (rand() < 0.5 ? 0 : 1);

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg, höchstens vier. */
function choice(items: Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && !!seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

/** Feste Reihenfolge (z. B. wahr, falsch); `right` ist der Index der richtigen Antwort. */
const fixed = (options: Txt[], right: number) => ({ options, answer: right });

export const TRUTH_WORD: [Txt, Txt] = [txt('falsch', 'false'), txt('wahr', 'true')];
const zeroOne = (v: number): string => String(v);
const both = (s: string): Txt => txt(s, s);

export function ruleText(scene: Scene, op: OpId): Txt {
  const a = scene.a[0];
  const b = scene.b[0];
  const strip = (s: string) => s.replace(/\.$/, '');
  const build = (lang: 'de' | 'en'): string => {
    const yes = strip(scene.yes[lang]);
    const q = (s: Txt) => (lang === 'de' ? `„${strip(s[lang])}“` : `“${strip(s[lang])}”`);
    const when = lang === 'de' ? 'genau dann, wenn' : 'exactly when';
    if (op === 'nicht') return `${yes} ${when} ${OP_WORD.nicht[lang]} ${q(a)}.`;
    if (op === 'wenn') return `${yes} ${when}: ${lang === 'de' ? 'WENN' : 'IF'} ${q(a)}, ${lang === 'de' ? 'DANN' : 'THEN'} ${q(b)}.`;
    return `${yes} ${when} ${q(a)} ${OP_WORD[op][lang]} ${q(b)}.`;
  };
  return txt(build('de'), build('en'));
}

const tableFor = (op: OpId, hole = -1): TaskTable => ({
  head: ['A', 'B', 'X'],
  split: 2,
  rows: [0, 1, 2, 3].map((r) => {
    const a = (r >> 1) as Bit;
    const b = (r & 1) as Bit;
    return [zeroOne(a), zeroOne(b), r === hole ? '?' : zeroOne(apply(op, a, b))];
  }),
});

const WHY_OP: Record<OpId, Txt> = {
  und: txt('UND ist nur wahr, wenn beide wahr sind.', 'AND is true only if both are true.'),
  oder: txt('ODER ist wahr, wenn mindestens eins wahr ist, auch wenn beide wahr sind.', 'OR is true if at least one is true, also if both are.'),
  xoder: txt('ENTWEDER-ODER ist wahr, wenn genau eins wahr ist.', 'EITHER-OR is true if exactly one is true.'),
  nicht: txt('NICHT dreht den Wahrheitswert um.', 'NOT flips the truth value.'),
  wenn: txt('WENN-DANN ist nur falsch, wenn A wahr und B falsch ist.', 'IF-THEN is false only if A is true and B is false.'),
};

/** Werte der Bedingungsvariablen für die Aufgabe (beliebig im erlaubten Bereich). */
function randomValues(scene: CondScene, rand: Rand): number[] {
  return scene.vars.map((v) => (v.kind === 'bool' ? bit(rand) : v.min + v.step * int(rand, 0, Math.floor((v.max - v.min) / v.step))));
}

const assignText = (scene: CondScene, values: readonly number[]): string[] => scene.vars.map((v, i) => `${v.name} = ${v.kind === 'bool' ? showValue(values[i] === 1) : values[i]}`);

const BASIC_CONDS = COND_SCENES.filter((s) => s.id === 'bahn' || s.id === 'heizung' || s.id === 'schleife');

/**
 * Satzteil in zwei Stellungen: nach „Wenn“ (Verb am Ende) und nach „dann“
 * (Verb vorn). Im Englischen ist beides gleich.
 */
export interface Clause {
  sub: Txt;
  main: Txt;
}
const clause = (subDe: string, mainDe: string, en: string): Clause => ({ sub: txt(subDe, en), main: txt(mainDe, en) });

/** Sätze „wenn p, dann q“ mit Verneinungen für die Aufgaben zur Umkehrung. */
export const IMPLICATIONS: readonly { p: Clause; q: Clause; np: Clause; nq: Clause }[] = [
  {
    p: clause('es regnet', 'regnet es', 'it rains'),
    q: clause('die Straße nass ist', 'ist die Straße nass', 'the street is wet'),
    np: clause('es nicht regnet', 'regnet es nicht', 'it does not rain'),
    nq: clause('die Straße nicht nass ist', 'ist die Straße nicht nass', 'the street is not wet'),
  },
  {
    p: clause('die Zahl durch 4 teilbar ist', 'ist die Zahl durch 4 teilbar', 'the number is divisible by 4'),
    q: clause('die Zahl gerade ist', 'ist die Zahl gerade', 'the number is even'),
    np: clause('die Zahl nicht durch 4 teilbar ist', 'ist die Zahl nicht durch 4 teilbar', 'the number is not divisible by 4'),
    nq: clause('die Zahl nicht gerade ist', 'ist die Zahl nicht gerade', 'the number is not even'),
  },
  {
    p: clause('das Tier ein Hund ist', 'ist das Tier ein Hund', 'the animal is a dog'),
    q: clause('das Tier ein Säugetier ist', 'ist das Tier ein Säugetier', 'the animal is a mammal'),
    np: clause('das Tier kein Hund ist', 'ist das Tier kein Hund', 'the animal is not a dog'),
    nq: clause('das Tier kein Säugetier ist', 'ist das Tier kein Säugetier', 'the animal is not a mammal'),
  },
  {
    p: clause('der Strom ausfällt', 'fällt der Strom aus', 'the power fails'),
    q: clause('die Lampe dunkel ist', 'ist die Lampe dunkel', 'the lamp is dark'),
    np: clause('der Strom nicht ausfällt', 'fällt der Strom nicht aus', 'the power does not fail'),
    nq: clause('die Lampe nicht dunkel ist', 'ist die Lampe nicht dunkel', 'the lamp is not dark'),
  },
  {
    p: clause('das Viereck ein Quadrat ist', 'ist das Viereck ein Quadrat', 'the quadrilateral is a square'),
    q: clause('das Viereck vier gleich lange Seiten hat', 'hat das Viereck vier gleich lange Seiten', 'the quadrilateral has four equal sides'),
    np: clause('das Viereck kein Quadrat ist', 'ist das Viereck kein Quadrat', 'the quadrilateral is not a square'),
    nq: clause('das Viereck nicht vier gleich lange Seiten hat', 'hat das Viereck nicht vier gleich lange Seiten', 'the quadrilateral does not have four equal sides'),
  },
];

const whenThen = (p: Clause, q: Clause): Txt => txt(`Wenn ${p.sub.de}, dann ${q.main.de}.`, `If ${p.sub.en}, then ${q.main.en}.`);

/** Kleinste Lösung als Text, z. B. „(¬A ∧ B) ∨ C“. */
export const minimalText = (table: readonly Bit[]): string => termsText(minimize(table));

const KV_TABLES: readonly string[] = [
  // 3 Variablen (8 Felder) und 4 Variablen (16 Felder), jeweils mit klaren Blöcken
  '11110000',
  '01010111',
  '10101010',
  '11001111',
  '00111100',
  '10111011',
  '1010000010100000',
  '0000111100001111',
  '1100110000110011',
  '1111000011001100',
  '0110011001100110',
];

function kvTable(bits: string): TaskTable {
  const n = Math.log2(bits.length);
  const kv = kvLayout(n);
  const table = decodeTableBits(bits, n);
  return {
    head: [`${kv.rowVars} \\ ${kv.colVars}`, ...kv.colCodes],
    split: 1,
    rows: kv.rowCodes.map((code, r) => [code, ...kv.colCodes.map((_, c) => zeroOne(table[kv.cell(r, c)]!))]),
  };
}

const literal = (rand: Rand, name: string): Node => (rand() < 0.3 ? NOT(V(name)) : V(name));
const neg = (n: Node): Node => (n.k === 'not' ? n.a : NOT(n));
const code = (n: Node): Txt => both(format(n, 'code'));
const sameTable = (a: Node, b: Node): boolean => {
  const vars = variables(a, b);
  return tableOf(a, vars).join('') === tableOf(b, vars).join('');
};

type Body = Omit<Task, 'n' | 'kind' | 'level'>;

const MAKERS: ((rand: Rand) => Body)[] = [
  // 1 Alltagssatz
  (rand) => {
    const scene = pick(SCENES, rand);
    const a = bit(rand);
    const b = bit(rand);
    const value = apply(scene.op, a, b);
    const said = (lang: 'de' | 'en') => (scene.op === 'nicht' ? scene.a[a ? 0 : 1][lang] : `${scene.a[a ? 0 : 1][lang]} ${scene.b[b ? 0 : 1][lang]}`);
    const rule = ruleText(scene, scene.op);
    return {
      question: txt(`Regel: ${rule.de} Jetzt gilt: ${said('de')} Was passiert?`, `Rule: ${rule.en} Now: ${said('en')} What happens?`),
      code: null,
      table: null,
      ...fixed([scene.yes, scene.no], value ? 0 : 1),
      solution: txt(`${WHY_OP[scene.op].de} Hier ist die Regel also ${TRUTH_WORD[value].de}: ${(value ? scene.yes : scene.no).de}`, `${WHY_OP[scene.op].en} So here the rule is ${TRUTH_WORD[value].en}: ${(value ? scene.yes : scene.no).en}`),
      image: scene.image,
    };
  },
  // 2 fehlende Tafelzeile
  (rand) => {
    const op = pick(['und', 'oder', 'xoder', 'wenn'] as const, rand);
    const row = int(rand, 0, 3);
    const a = (row >> 1) as Bit;
    const b = (row & 1) as Bit;
    const value = apply(op, a, b);
    return {
      question: txt(`Die Spalte X gehört zu „A ${OP_WORD[op].de} B“. Welcher Wert fehlt?`, `Column X belongs to “A ${OP_WORD[op].en} B”. Which value is missing?`),
      code: null,
      table: tableFor(op, row),
      ...fixed([both('0'), both('1')], value),
      solution: txt(`Für A = ${a} und B = ${b} ist X = ${value}. ${WHY_OP[op].de}`, `For A = ${a} and B = ${b}, X = ${value}. ${WHY_OP[op].en}`),
      image: 'klemmbrett',
    };
  },
  // 3 passende Verknüpfung
  (rand) => {
    const ops = ['und', 'oder', 'xoder', 'wenn'] as const;
    const op = pick(ops, rand);
    return {
      question: txt('Welche Verknüpfung liefert die Spalte X?', 'Which operation gives column X?'),
      code: null,
      table: tableFor(op),
      ...choice([OP_WORD[op], ...shuffle(ops.filter((o) => o !== op), rand).map((o) => OP_WORD[o])], rand),
      solution: txt(`Es ist ${OP_WORD[op].de}. ${WHY_OP[op].de}`, `It is ${OP_WORD[op].en}. ${WHY_OP[op].en}`),
      image: 'lupe',
    };
  },
  // 4 oder und entweder-oder
  (rand) => {
    const a = bit(rand);
    const b = bit(rand);
    const or = apply('oder', a, b);
    const xor = apply('xoder', a, b);
    const pair = (x: Bit, y: Bit): Txt => txt(`ODER ist ${TRUTH_WORD[x].de}, ENTWEDER-ODER ist ${TRUTH_WORD[y].de}`, `OR is ${TRUTH_WORD[x].en}, EITHER-OR is ${TRUTH_WORD[y].en}`);
    return {
      question: txt(`A ist ${TRUTH_WORD[a].de} und B ist ${TRUTH_WORD[b].de}. Was gilt?`, `A is ${TRUTH_WORD[a].en} and B is ${TRUTH_WORD[b].en}. What holds?`),
      code: null,
      table: null,
      ...choice([pair(or, xor), pair(or, (1 - xor) as Bit), pair((1 - or) as Bit, xor), pair((1 - or) as Bit, (1 - xor) as Bit)], rand),
      solution: txt(`ODER: mindestens eins wahr, also ${TRUTH_WORD[or].de}. ENTWEDER-ODER: genau eins wahr, also ${TRUTH_WORD[xor].de}.`, `OR: at least one true, so ${TRUTH_WORD[or].en}. EITHER-OR: exactly one true, so ${TRUTH_WORD[xor].en}.`),
      image: 'suppe',
    };
  },
  // 5 Bedingung auswerten
  (rand) => {
    const scene = pick(BASIC_CONDS, rand);
    const values = randomValues(scene, rand);
    const parsed = parseCond(scene.cond, scene.vars.map((v) => v.name));
    if (!parsed.ok) throw new Error(scene.id);
    const run = runCond(parsed.node, envOf(scene, values));
    const value = run.result === true;
    const steps = run.steps.filter((s) => s.kind === 'cmp' || s.kind === 'not').map((s) => `${s.filled} → ${showValue(s.value!)}`);
    const text = `${scene.cond}: ${[...steps, `${scene.cond} → ${showValue(value)}`].join('; ')}`;
    return {
      question: txt('Ist die Bedingung mit diesen Werten True oder False?', 'With these values, is the condition True or False?'),
      code: [...assignText(scene, values), `${scene.loop ? 'while' : 'if'} ${scene.cond}:`, `    ${scene.then}`],
      table: null,
      ...fixed([both('True'), both('False')], value ? 0 : 1),
      solution: both(text),
      image: scene.image,
    };
  },
  // 6 wahre Zeilen zählen
  (rand) => {
    const forms = [() => AND(literal(rand, 'A'), literal(rand, 'B')), () => OR(literal(rand, 'A'), literal(rand, 'B')), () => OR(AND(literal(rand, 'A'), literal(rand, 'B')), literal(rand, 'C')), () => AND(OR(literal(rand, 'A'), literal(rand, 'B')), literal(rand, 'C'))];
    const node = pick(forms, rand)();
    const table = tableOf(node);
    const vars = variables(node);
    const rows = table.flatMap((v, r) => (v ? [vars.map((name) => `${name}=${assignment(vars, r)[name]}`).join(' ')] : []));
    const ones = rows.length;
    return {
      question: txt(`In wie vielen der ${table.length} Zeilen der Wahrheitstafel ist der Ausdruck wahr?`, `In how many of the ${table.length} rows of the truth table is the expression true?`),
      code: [format(node, 'code')],
      table: null,
      options: null,
      answer: ones,
      solution: txt(`Wahr in ${ones} ${ones === 1 ? 'Zeile' : 'Zeilen'}: ${rows.join('; ')}.`, `True in ${ones} ${ones === 1 ? 'row' : 'rows'}: ${rows.join('; ')}.`),
      image: 'kartei',
    };
  },
  // 7 De Morgan
  (rand) => {
    const a = literal(rand, 'A');
    const b = literal(rand, 'B');
    const and = rand() < 0.5;
    const join = (x: Node, y: Node, useAnd: boolean) => (useAnd ? AND(x, y) : OR(x, y));
    const node = NOT(join(a, b, and));
    const right = join(neg(a), neg(b), !and);
    const wrong = [join(neg(a), neg(b), and), join(a, b, !and), join(neg(a), b, !and), join(a, neg(b), and)].filter((w) => !sameTable(w, node));
    return {
      question: txt('Welcher Ausdruck hat dieselbe Wahrheitstafel?', 'Which expression has the same truth table?'),
      code: [format(node, 'code')],
      table: null,
      ...choice([code(right), ...shuffle(wrong, rand).map(code)], rand),
      solution: txt(`De Morgan: Die Verneinung wandert in beide Teile, und aus ${and ? '„and“ wird „or“' : '„or“ wird „and“'}: ${format(right, 'code')}.`, `De Morgan: the negation moves into both parts and ${and ? '“and” becomes “or”' : '“or” becomes “and”'}: ${format(right, 'code')}.`),
      image: 'drehkreuz',
    };
  },
  // 8 Ausdruck zur Tafel
  (rand) => {
    const forms = [() => AND(literal(rand, 'A'), literal(rand, 'B'), literal(rand, 'C')), () => OR(AND(literal(rand, 'A'), literal(rand, 'B')), literal(rand, 'C')), () => AND(literal(rand, 'A'), OR(literal(rand, 'B'), literal(rand, 'C')))];
    const node = pick(forms, rand)();
    const table = tableOf(node);
    const wrong: Node[] = [];
    for (let i = 0; i < 40 && wrong.length < 3; i++) {
      const other = pick(forms, rand)();
      if (variables(other).length === 3 && !sameTable(other, node) && !wrong.some((w) => sameTable(w, other))) wrong.push(other);
    }
    const sym = (x: Node) => both(format(x));
    return {
      question: txt('Welcher Ausdruck passt zur Spalte X?', 'Which expression matches column X?'),
      code: null,
      table: {
        head: ['A', 'B', 'C', 'X'],
        split: 3,
        rows: table.map((v, r) => [...Object.values(assignment(['A', 'B', 'C'], r)).map(zeroOne), zeroOne(v)]),
      },
      ...choice([sym(node), ...wrong.map(sym)], rand),
      solution: txt(`Richtig ist ${format(node)}: Dieser Ausdruck ist genau in den Zeilen wahr, in denen in der Spalte X eine 1 steht.`, `The answer is ${format(node)}: this expression is true exactly in the rows where column X holds a 1.`),
      image: 'steckbrett',
    };
  },
  // 9 Kurzschluss
  (rand) => {
    const x = int(rand, 0, 9);
    const y = int(rand, 0, 9);
    const p = int(rand, 2, 7);
    const q = int(rand, 2, 7);
    const r = int(rand, 0, 9);
    const z = rand() < 0.5 ? r : int(rand, 0, 9);
    const source = pick([`x > ${p} and y < ${q} or z == ${r}`, `x > ${p} or y < ${q} and z == ${r}`, `x < ${p} and y > ${q} and z != ${r}`, `x < ${p} or y > ${q} or z != ${r}`], rand);
    const parsed = parseCond(source, ['x', 'y', 'z']);
    if (!parsed.ok) throw new Error(source);
    const run = runCond(parsed.node, { x, y, z });
    const done = run.steps.filter((s) => s.kind === 'cmp').map((s) => `${s.filled} → ${showValue(s.value!)}`);
    return {
      question: txt('Wie viele Vergleiche wertet Python hier aus (Kurzschlussauswertung)?', 'How many comparisons does Python evaluate here (short-circuit evaluation)?'),
      code: [`x = ${x}`, `y = ${y}`, `z = ${z}`, `if ${source}:`, '    print("yes")'],
      table: null,
      options: null,
      answer: run.comparisons,
      solution: txt(`${run.comparisons} ${run.comparisons === 1 ? 'Vergleich' : 'Vergleiche'}: ${done.join('; ')}. Gelesen als ${formatCond(parsed.node, true)}.`, `${run.comparisons} ${run.comparisons === 1 ? 'comparison' : 'comparisons'}: ${done.join('; ')}. Read as ${formatCond(parsed.node, true)}.`),
      image: 'spuelmaschine',
    };
  },
  // 10 Rangfolge
  (rand) => {
    const [a, b, c] = shuffle(['a', 'b', 'c', 'd'], rand) as [string, string, string];
    const [source, right, wrong] = pick(
      [
        [`${a} or ${b} and ${c}`, `${a} or (${b} and ${c})`, [`(${a} or ${b}) and ${c}`, `(${a} and ${b}) or ${c}`]],
        [`not ${a} and ${b}`, `(not ${a}) and ${b}`, [`not (${a} and ${b})`, `${a} and (not ${b})`]],
        [`not ${a} or ${b} and ${c}`, `(not ${a}) or (${b} and ${c})`, [`not (${a} or (${b} and ${c}))`, `((not ${a}) or ${b}) and ${c}`, `not ((${a} or ${b}) and ${c})`]],
        [`${a} and ${b} or not ${c}`, `(${a} and ${b}) or (not ${c})`, [`${a} and (${b} or (not ${c}))`, `${a} and (not (${b} or ${c}))`]],
      ] as [string, string, string[]][],
      rand,
    );
    return {
      question: txt('Wie liest Python diese Bedingung?', 'How does Python read this condition?'),
      code: [`if ${source}:`],
      table: null,
      ...choice([both(right), ...wrong.map(both)], rand),
      solution: txt(`Rangfolge: erst „not“, dann „and“, dann „or“: ${right}.`, `Precedence: first “not”, then “and”, then “or”: ${right}.`),
      image: 'ampel',
    };
  },
  // 11 KV-Blöcke
  (rand) => {
    const bits = pick(KV_TABLES, rand);
    const table = decodeTableBits(bits, Math.log2(bits.length));
    const terms = minimize(table);
    return {
      question: txt('KV-Diagramm: Wie viele Blöcke braucht die kürzeste Lösung mindestens?', 'Karnaugh map: how many blocks does the shortest solution need at least?'),
      code: null,
      table: kvTable(bits),
      options: null,
      answer: terms.length,
      solution: txt(`${terms.length} ${terms.length === 1 ? 'Block' : 'Blöcke'}: X = ${termsText(terms)}. Blöcke dürfen über den Rand gehen.`, `${terms.length} ${terms.length === 1 ? 'block' : 'blocks'}: X = ${termsText(terms)}. Blocks may wrap around the edge.`),
      image: 'presse',
    };
  },
  // 12 Umkehrung und Kontraposition
  (rand) => {
    const s = pick(IMPLICATIONS, rand);
    const contra = whenThen(s.nq, s.np);
    const none = txt('Keiner dieser Sätze folgt sicher.', 'None of these sentences follows for sure.');
    const rule = whenThen(s.p, s.q);
    const askConverse = rand() < 0.3;
    if (askConverse) {
      // Welcher Satz ist die Umkehrung?
      return {
        question: txt(`Gegeben: „${rule.de}“ Welcher Satz ist die Umkehrung?`, `Given: “${rule.en}” Which sentence is the converse?`),
        code: null,
        table: null,
        ...choice([whenThen(s.q, s.p), contra, whenThen(s.np, s.nq), whenThen(s.p, s.nq)], rand),
        solution: txt(`Die Umkehrung vertauscht Voraussetzung und Folgerung: „${whenThen(s.q, s.p).de}“ Sie folgt nicht aus dem Satz.`, `The converse swaps condition and conclusion: “${whenThen(s.q, s.p).en}” It does not follow from the sentence.`),
        image: 'klingel',
      };
    }
    return {
      question: txt(`Gegeben: „${rule.de}“ Welcher Satz folgt daraus sicher?`, `Given: “${rule.en}” Which sentence follows for sure?`),
      code: null,
      table: null,
      ...choice([contra, whenThen(s.q, s.p), whenThen(s.np, s.nq), none], rand),
      solution: txt(`Es folgt die Kontraposition: „${contra.de}“ Die Umkehrung und die Verneinung beider Teile folgen nicht: ${format(IMP(V('A'), V('B')))} ist gleich ${format(IMP(NOT(V('B')), NOT(V('A'))))}.`, `The contrapositive follows: “${contra.en}” The converse and the inverse do not: ${format(IMP(V('A'), V('B')))} equals ${format(IMP(NOT(V('B')), NOT(V('A'))))}.`),
      image: 'klingel',
    };
  },
];

export function makeTask(n: number): Task {
  const num = Math.min(999, Math.max(1, Math.round(n) || 1));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 7919 + 13);
  rand();
  return { n: num, kind, level: kind <= TASK_COUNT / 2 ? 'basic' : 'advanced', ...MAKERS[kind - 1]!(rand) };
}

export function checkTask(task: Task, answer: string): 'ok' | 'wrong' | 'invalid' {
  const s = answer.trim();
  if (!/^\d{1,3}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) return v >= 1 && v <= task.options.length ? (v - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  return v === task.answer ? 'ok' : 'wrong';
}
