/**
 * Rechenlogik der Ansichten: Bäume als kurzer Text (für Links), eigener Baum,
 * Lernablauf in Halbschritten, Testlauf, Fehler je Tiefe, Flächen im Diagramm.
 */
import type { Formatter } from '../../../sim-core';
import {
  answerQuestion,
  askInTree,
  bestPerFeature,
  confusion,
  countLabels,
  learnTree,
  mistakes,
  rankQuestions,
  rateQuestion,
  treeDepth,
  treeLeaf,
  treeLeaves,
  treeNodeAt,
  treePredict,
  treeWalk,
  type DecisionNode,
  type MixKind,
  type QuestionRating,
  type TreeQuestion,
  type TreeStep,
} from '../../../sim-core/info';
import type { DataItem, DataSet, Txt } from './datasets';

export type Lang = 'de' | 'en';

/** Ein selbst gebauter Baum hat höchstens so viele Fragen auf einem Weg. */
export const MAX_DEPTH = 4;

/* ------------------------------------------------------------------ */
/* Baum als Text                                                       */
/* ------------------------------------------------------------------ */

const LETTERS = 'abcdefgh';

/** Frage als Kürzel: Buchstabe des Merkmals, bei Messwerten das Doppelte der Grenze (`a25` = 12,5). */
export const encodeQuestion = (q: TreeQuestion): string => LETTERS[q.feature]! + (q.limit === null ? '' : String(Math.round(q.limit * 2)));

export function decodeQuestion(code: string, ds: DataSet): TreeQuestion | null {
  const m = /^([a-h])(\d{0,4})$/.exec(code);
  if (!m) return null;
  const feature = LETTERS.indexOf(m[1]!);
  const f = ds.features[feature];
  if (!f || (f.kind === 'number') !== (m[2] !== '')) return null;
  return { feature, limit: f.kind === 'number' ? Number(m[2]) / 2 : null };
}

/** Baum von oben nach unten, ja-Ast zuerst; `-` ist ein Blatt. Striche am Ende fallen weg. */
export function encodeTree(root: DecisionNode): string {
  const parts = (n: DecisionNode): string => (n.question ? encodeQuestion(n.question) + parts(n.yes!) + parts(n.no!) : '-');
  return parts(root).replace(/-+$/, '');
}

/** Liest den Text; Fragen, die nichts teilen, unbekannt sind oder zu tief stehen, werden übergangen. */
export function decodeTree(code: string, ds: DataSet, rows: readonly DataItem[] = ds.train, maxDepth = MAX_DEPTH): DecisionNode {
  const classes = ds.classes.length;
  const tokens = code.match(/-|[a-h]\d{0,4}/g) ?? [];
  let tree = treeLeaf(rows, classes);
  let i = 0;
  const read = (path: string, use: boolean): void => {
    const t = tokens[i++];
    if (t === undefined || t === '-') return;
    const q = decodeQuestion(t, ds);
    const node = use ? treeNodeAt(tree, path) : null;
    const ok = Boolean(q && node && path.length < maxDepth && splits(node.rows, q));
    if (ok) tree = askInTree(tree, path, q, classes);
    // Auch bei einer übergangenen Frage müssen ihre Äste gelesen werden
    if (i > 80) return;
    read(`${path}j`, ok);
    read(`${path}n`, ok);
  };
  read('', true);
  return tree;
}

/** Bekommen beide Äste mindestens ein Beispiel? */
export function splits(rows: readonly { x: readonly number[] }[], q: TreeQuestion): boolean {
  const yes = rows.filter((r) => answerQuestion(q, r.x)).length;
  return yes > 0 && yes < rows.length;
}

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

/** „Hat es Federn?“ oder „Temperatur ≤ 12,5 °C?“ */
export function questionText(ds: DataSet, q: TreeQuestion, lang: Lang, fmt: Formatter): string {
  const f = ds.features[q.feature]!;
  return q.limit === null ? `${f.ask[lang]}?` : `${f.ask[lang]} ≤ ${fmt.num(q.limit)} ${f.unit ?? ''}?`.replace(' ?', '?');
}
/** Kurz für enge Kästen: „Federn?“ oder „Temp. ≤ 12,5?“ */
export function shortQuestion(ds: DataSet, q: TreeQuestion, lang: Lang, fmt: Formatter): string {
  const f = ds.features[q.feature]!;
  return q.limit === null ? `${f.short[lang]}?` : `${f.short[lang]} ≤ ${fmt.num(q.limit)}?`;
}
/** Kürzester Text: „H ≤ 62“ oder „Federn?“ */
export function tinyQuestion(ds: DataSet, q: TreeQuestion, lang: Lang, fmt: Formatter): string {
  const f = ds.features[q.feature]!;
  return q.limit === null ? f.short[lang] : `${(f.sign ?? f.short)[lang]} ≤ ${fmt.num(q.limit)}`;
}
/** „4 Säugetiere, 1 Fisch“ */
export function countText(ds: DataSet, counts: readonly number[], lang: Lang): string {
  return counts
    .map((c, i) => (c ? `${c} ${(c === 1 ? (ds.classes[i]!.single ?? ds.classes[i]!.one) : ds.classes[i]!.many)[lang]}` : ''))
    .filter(Boolean)
    .join(', ');
}
/** Wert eines Merkmals: ja, nein oder Zahl mit Einheit. */
export function valueText(ds: DataSet, feature: number, x: number, words: { yes: string; no: string }, fmt: Formatter, unit = true): string {
  const f = ds.features[feature]!;
  return f.kind === 'yesno' ? (x ? words.yes : words.no) : `${fmt.num(x)}${unit && f.unit ? ` ${f.unit}` : ''}`;
}
export const pick = (t: Txt, lang: Lang): string => t[lang];

/* ------------------------------------------------------------------ */
/* Selbst bauen                                                        */
/* ------------------------------------------------------------------ */

/** Trainingsdaten, auf Wunsch ohne eine Klasse. */
export const trainRows = (ds: DataSet, without: number | null = null): DataItem[] => ds.train.filter((r) => r.label !== without);

/** Mögliche Grenzen eines Messwerts in einer Gruppe, aufsteigend. */
export function limitsFor(rows: readonly { x: readonly number[] }[], feature: number): number[] {
  const values = [...new Set(rows.map((r) => r.x[feature]!))].sort((a, b) => a - b);
  return values.slice(1).map((v, i) => (v + values[i]!) / 2);
}
/** Nächste mögliche Grenze zum Wunschwert; ohne Wunsch die mittlere. */
export function nearestLimit(limits: readonly number[], wish: number | null): number | null {
  if (!limits.length) return null;
  if (wish === null) return limits[Math.floor((limits.length - 1) / 2)]!;
  return limits.reduce((best, l) => (Math.abs(l - wish) < Math.abs(best - wish) ? l : best));
}

/** Eine Zeile je Merkmal: die Frage mit ihrer Aufteilung in dieser Gruppe. */
export interface Offer {
  question: TreeQuestion;
  rating: QuestionRating;
  /** Teilt die Frage überhaupt? */
  useful: boolean;
  /** Bei Messwerten alle Grenzen dieser Gruppe. */
  limits: number[];
}
export function offers(ds: DataSet, rows: readonly DataItem[], wishes: ReadonlyMap<number, number>, mix: MixKind = 'gini'): Offer[] {
  return ds.features.map((f, feature) => {
    const limits = f.kind === 'number' ? limitsFor(rows, feature) : [];
    const wish = wishes.get(feature) ?? null;
    const question: TreeQuestion = { feature, limit: f.kind === 'number' ? (nearestLimit(limits, wish) ?? wish ?? rows[0]?.x[feature] ?? 0) : null };
    return { question, rating: rateQuestion(rows, ds.classes.length, question, mix), useful: splits(rows, question), limits };
  });
}
/** Gewünschte Grenzen als Text: `a25b130`. */
export function decodeWishes(code: string, ds: DataSet): Map<number, number> {
  const m = new Map<number, number>();
  for (const t of code.match(/[a-h]\d{1,4}/g) ?? []) {
    const q = decodeQuestion(t, ds);
    if (q && q.limit !== null) m.set(q.feature, q.limit);
  }
  return m;
}
export const encodeWishes = (m: ReadonlyMap<number, number>): string => [...m].map(([feature, limit]) => encodeQuestion({ feature, limit })).join('');

/** Nächster noch gemischter Ast, der weiter geteilt werden kann (Ebene für Ebene). */
export function nextMixed(root: DecisionNode, ds: DataSet): string | null {
  const open = treeLeaves(root).filter((n) => n.counts.filter((c) => c > 0).length > 1 && n.path.length < MAX_DEPTH && rankQuestions(n.rows, ds.features, ds.classes.length, 'gini').length > 0);
  open.sort((a, b) => a.path.length - b.path.length);
  return open[0]?.path ?? null;
}
/** Weg im Baum aus einem Link: alles, was es nicht gibt, wird abgeschnitten. */
export function cleanPath(root: DecisionNode, path: string): string {
  let p = /^[jn]*$/.test(path) ? path : '';
  while (p && !treeNodeAt(root, p)) p = p.slice(0, -1);
  return p;
}

/* ------------------------------------------------------------------ */
/* Lernen lassen                                                       */
/* ------------------------------------------------------------------ */

/** Halbschritt: erst werden die Fragen bewertet, dann wird die beste eingesetzt. */
export interface LearnPhase {
  kind: 'rate' | 'choose' | 'stop' | 'done';
  /** Lernschritt dazu; bei `done` der letzte. */
  step: TreeStep;
  tree: DecisionNode;
}
export function learnPhases(steps: readonly TreeStep[], tree: DecisionNode): LearnPhase[] {
  const list = steps.flatMap((step): LearnPhase[] =>
    step.reason === 'split'
      ? [
          { kind: 'rate', step, tree: step.before },
          { kind: 'choose', step, tree: step.after },
        ]
      : [{ kind: 'stop', step, tree: step.after }],
  );
  return [...list, { kind: 'done', step: steps.at(-1)!, tree }];
}
export function learn(ds: DataSet, o: { mix?: MixKind; maxDepth?: number; without?: number | null } = {}) {
  return learnTree(trainRows(ds, o.without ?? null), ds.features, ds.classes.length, { mix: o.mix ?? 'gini', maxDepth: o.maxDepth ?? 3, minSize: 2 });
}
/** Bewertung für die Anzeige: je Merkmal die beste Frage. */
export const featureRanking = (step: TreeStep): QuestionRating[] => bestPerFeature(step.ranked);

/* ------------------------------------------------------------------ */
/* Testen                                                              */
/* ------------------------------------------------------------------ */

/** Ein Beispiel läuft durch den Baum; der letzte Halt ist das Blatt. */
export interface TestStop {
  example: number;
  /** Wie viele Fragen auf dem Weg schon beantwortet sind. */
  asked: number;
  node: DecisionNode;
  /** Am Blatt: vorhergesagte Klasse. */
  result: number | null;
}
export function testRun(tree: DecisionNode, rows: readonly DataItem[]): TestStop[] {
  return rows.flatMap((r, example) => treeWalk(tree, r.x).map((node, asked): TestStop => ({ example, asked, node, result: node.question ? null : node.label })));
}
export interface Report {
  total: number;
  right: number;
  /** Zeile = wahre Klasse, Spalte = Vorhersage. */
  matrix: number[][];
}
export function report(tree: DecisionNode, rows: readonly DataItem[], classes: number): Report {
  const predict = (x: readonly number[]) => treePredict(tree, x);
  return { total: rows.length, right: rows.length - mistakes(rows, predict), matrix: confusion(rows, classes, predict) };
}

/* ------------------------------------------------------------------ */
/* Zu tief?                                                            */
/* ------------------------------------------------------------------ */

export const DEEPEST = 6;
export interface DepthRow {
  depth: number;
  tree: DecisionNode;
  train: number;
  test: number;
  questions: number;
}
const depthCache = new Map<string, DepthRow[]>();
/** Fehler bei Trainings- und Testdaten für jede erlaubte Tiefe 0 … 6. */
export function depthTable(ds: DataSet, mix: MixKind = 'gini'): DepthRow[] {
  const key = `${ds.id}-${mix}`;
  const known = depthCache.get(key);
  if (known) return known;
  const rows = Array.from({ length: DEEPEST + 1 }, (_, depth): DepthRow => {
    const { tree } = learn(ds, { mix, maxDepth: depth });
    const predict = (x: readonly number[]) => treePredict(tree, x);
    return { depth, tree, train: mistakes(ds.train, predict), test: mistakes(ds.test, predict), questions: treeLeaves(tree).length - 1 };
  });
  depthCache.set(key, rows);
  return rows;
}
/** Tiefe mit den wenigsten Testfehlern; bei Gleichstand der kleinere Baum. */
export const bestDepth = (rows: readonly DepthRow[]): number => rows.reduce((b, r) => (r.test < b.test ? r : b)).depth;

/** Rechteckige Fläche im Diagramm, in der der Baum dieselbe Klasse vorhersagt. */
export interface Region {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  label: number;
  path: string;
}
export function regions(root: DecisionNode, box: { x0: number; x1: number; y0: number; y1: number }): Region[] {
  const walk = (n: DecisionNode, b: typeof box): Region[] => {
    if (!n.question) return [{ ...b, label: n.label, path: n.path }];
    const limit = n.question.limit!;
    return n.question.feature === 0 ? [...walk(n.yes!, { ...b, x1: limit }), ...walk(n.no!, { ...b, x0: limit })] : [...walk(n.yes!, { ...b, y1: limit }), ...walk(n.no!, { ...b, y0: limit })];
  };
  return walk(root, box);
}

/* ------------------------------------------------------------------ */
/* Platz im Bild                                                       */
/* ------------------------------------------------------------------ */

export interface Placed {
  node: DecisionNode;
  /** Mitte, 0 … 1 über die Breite. */
  at: number;
  /** Abstand zum nächsten Knoten derselben Ebene, 0 … 1 (am Rand doppelt bis zum Rand). */
  room: number;
  level: number;
  parent: DecisionNode | null;
}
/** Blätter gleichmäßig verteilen, jede Frage mittig über ihre beiden Äste. */
export function placeTree(root: DecisionNode): Placed[] {
  const n = treeLeaves(root).length;
  let used = 0;
  const list: Placed[] = [];
  const walk = (node: DecisionNode, parent: DecisionNode | null): number => {
    const at = node.question ? (walk(node.yes!, node) + walk(node.no!, node)) / 2 : (used++ + 0.5) / n;
    list.push({ node, at, room: 1, level: node.path.length, parent });
    return at;
  };
  walk(root, null);
  for (const p of list) {
    const others = list.filter((q) => q !== p && q.level === p.level).map((q) => Math.abs(q.at - p.at));
    p.room = Math.min(...others, 2 * p.at, 2 * (1 - p.at));
  }
  return list;
}
export { countLabels, treeDepth };
