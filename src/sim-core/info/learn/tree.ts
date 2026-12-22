/**
 * Entscheidungsbaum lernen: Für jeden gemischten Ast alle Fragen ausprobieren,
 * die mit der größten Verbesserung nehmen, dann weiter mit den beiden neuen
 * Ästen. Ja-Nein-Merkmale ergeben eine Frage, Messwerte eine Frage je Grenze
 * („x ≤ Grenze?“) in der Mitte zwischen zwei benachbarten Werten.
 */
import { countLabels, majority, type Example, type Feature } from './data';

export interface TreeQuestion {
  feature: number;
  /** Nur bei Messwerten: ja, wenn der Wert höchstens so groß ist. */
  limit: number | null;
}
export interface TreeNode {
  /** Weg von der Wurzel: `j` und `n` für ja und nein, leer für die Wurzel. */
  path: string;
  rows: readonly Example[];
  counts: number[];
  /** Klasse, die ein Blatt hier vorhersagt. */
  label: number;
  question: TreeQuestion | null;
  yes: TreeNode | null;
  no: TreeNode | null;
}
/** Maß für die Mischung: falsch Zugeordnete, Gini oder Entropie. */
export type Mix = 'errors' | 'gini' | 'entropy';

export const answer = (q: TreeQuestion, x: readonly number[]): boolean => (q.limit === null ? x[q.feature]! > 0 : x[q.feature]! <= q.limit);
export const sameQuestion = (a: TreeQuestion | null, b: TreeQuestion | null): boolean => a?.feature === b?.feature && a?.limit === b?.limit;

/** Mischung einer Gruppe: 0 heißt sortenrein. */
export function mix(counts: readonly number[], kind: Mix): number {
  const n = counts.reduce((s, c) => s + c, 0);
  if (n === 0) return 0;
  const p = counts.map((c) => c / n);
  if (kind === 'errors') return 1 - Math.max(...p);
  if (kind === 'gini') return 1 - p.reduce((s, q) => s + q * q, 0);
  return -p.reduce((s, q) => s + (q > 0 ? q * Math.log2(q) : 0), 0) + 0;
}

export interface Candidate {
  question: TreeQuestion;
  yes: number[];
  no: number[];
  /** Mittlere Mischung nach der Frage, nach Gruppengröße gewichtet. */
  after: number;
  /** Um so viel sinkt die Mischung. */
  gain: number;
}

const EPS = 1e-9;

/** Alle Fragen, die beide Äste füllen, in fester Reihenfolge (Merkmal, dann Grenze). */
export function questionsFor(rows: readonly Example[], features: readonly Feature[]): TreeQuestion[] {
  return features.flatMap((f, feature): TreeQuestion[] => {
    const values = [...new Set(rows.map((r) => r.x[feature]!))].sort((a, b) => a - b);
    if (values.length < 2) return [];
    if (f.kind === 'yesno') return [{ feature, limit: null }];
    return values.slice(1).map((v, i) => ({ feature, limit: (v + values[i]!) / 2 }));
  });
}
export function rateQuestion(rows: readonly Example[], classes: number, question: TreeQuestion, kind: Mix): Candidate {
  const yes = countLabels(
    rows.filter((r) => answer(question, r.x)),
    classes,
  );
  const all = countLabels(rows, classes);
  const no = all.map((c, i) => c - yes[i]!);
  const n = rows.length || 1;
  const size = (c: number[]) => c.reduce((s, x) => s + x, 0);
  const after = (size(yes) * mix(yes, kind) + size(no) * mix(no, kind)) / n;
  return { question, yes, no, after, gain: Math.max(0, mix(all, kind) - after) };
}
/** Alle Fragen bewertet, beste zuerst; bei Gleichstand gilt die feste Reihenfolge. */
export function rankQuestions(rows: readonly Example[], features: readonly Feature[], classes: number, kind: Mix): Candidate[] {
  return questionsFor(rows, features)
    .map((q, i) => ({ c: rateQuestion(rows, classes, q, kind), i }))
    .sort((a, b) => (Math.abs(a.c.gain - b.c.gain) < EPS ? a.i - b.i : b.c.gain - a.c.gain))
    .map((e) => e.c);
}
/** Beste Frage je Merkmal, beste zuerst (für die Anzeige). */
export function bestPerFeature(ranked: readonly Candidate[]): Candidate[] {
  const seen = new Set<number>();
  return ranked.filter((c) => !seen.has(c.question.feature) && seen.add(c.question.feature));
}

export function leaf(rows: readonly Example[], classes: number, path = ''): TreeNode {
  const counts = countLabels(rows, classes);
  return { path, rows, counts, label: majority(counts), question: null, yes: null, no: null };
}
export const isPure = (n: TreeNode): boolean => n.counts.filter((c) => c > 0).length <= 1;

/** Knoten zu einem Weg oder `null`. */
export function nodeAt(root: TreeNode, path: string): TreeNode | null {
  let n: TreeNode | null = root;
  for (const c of path) n = n && (c === 'j' ? n.yes : n.no);
  return n;
}
/** Neuer Baum, in dem beim Weg `path` diese Frage steht (`null` = wieder ein Blatt). Der alte bleibt unverändert. */
export function ask(root: TreeNode, path: string, question: TreeQuestion | null, classes: number): TreeNode {
  const at = (n: TreeNode, rest: string): TreeNode => {
    if (rest) {
      if (!n.question) return n;
      return rest[0] === 'j' ? { ...n, yes: at(n.yes!, rest.slice(1)) } : { ...n, no: at(n.no!, rest.slice(1)) };
    }
    if (!question) return { ...n, question: null, yes: null, no: null };
    // Eine leere Gruppe sagt dasselbe voraus wie der Ast darüber
    const child = (rows: Example[], way: string): TreeNode => {
      const l = leaf(rows, classes, n.path + way);
      return rows.length ? l : { ...l, label: n.label };
    };
    return {
      ...n,
      question,
      yes: child(
        n.rows.filter((r) => answer(question, r.x)),
        'j',
      ),
      no: child(
        n.rows.filter((r) => !answer(question, r.x)),
        'n',
      ),
    };
  };
  return at(root, path);
}

/** Alle Knoten: Wurzel zuerst, dann Ebene für Ebene von links (ja) nach rechts (nein). */
export function allNodes(root: TreeNode): TreeNode[] {
  const list = [root];
  for (let i = 0; i < list.length; i++) if (list[i]!.question) list.push(list[i]!.yes!, list[i]!.no!);
  return list;
}
export const leaves = (root: TreeNode): TreeNode[] => allNodes(root).filter((n) => !n.question);
export const questionCount = (root: TreeNode): number => allNodes(root).filter((n) => n.question).length;
/** Größte Zahl an Fragen auf einem Weg. */
export const depth = (root: TreeNode): number => Math.max(...allNodes(root).map((n) => n.path.length));

/** Alle Knoten auf dem Weg eines Beispiels, das Blatt zuletzt. */
export function walk(root: TreeNode, x: readonly number[]): TreeNode[] {
  const way = [root];
  let n = root;
  while (n.question) {
    n = answer(n.question, x) ? n.yes! : n.no!;
    way.push(n);
  }
  return way;
}
export const predict = (root: TreeNode, x: readonly number[]): number => walk(root, x).at(-1)!.label;

export interface LearnOptions {
  mix: Mix;
  /** So viele Fragen darf ein Weg höchstens haben. */
  maxDepth: number;
  /** Kleinere Gruppen werden nicht mehr geteilt. */
  minSize: number;
}
export interface LearnStep {
  /** Bearbeiteter Ast. */
  path: string;
  /** Bewertete Fragen, beste zuerst; leer, wenn nicht gefragt wird. */
  ranked: Candidate[];
  /** Gewählte Frage oder der Grund, warum hier ein Blatt bleibt. */
  chosen: TreeQuestion | null;
  reason: 'split' | 'pure' | 'depth' | 'small' | 'useless';
  before: TreeNode;
  after: TreeNode;
}

/** Lernt Ebene für Ebene; jeder Schritt behandelt genau einen Ast. */
export function learnTree(rows: readonly Example[], features: readonly Feature[], classes: number, o: LearnOptions): { tree: TreeNode; steps: LearnStep[] } {
  let tree = leaf(rows, classes);
  const steps: LearnStep[] = [];
  const queue = [''];
  while (queue.length) {
    const path = queue.shift()!;
    const node = nodeAt(tree, path)!;
    const before = tree;
    let reason: LearnStep['reason'] = 'split';
    let ranked: Candidate[] = [];
    if (isPure(node)) reason = 'pure';
    else if (path.length >= o.maxDepth) reason = 'depth';
    else if (node.rows.length < o.minSize) reason = 'small';
    else {
      ranked = rankQuestions(node.rows, features, classes, o.mix);
      // Hilft keine Frage weiter, bleibt der Ast gemischt
      if (!ranked.length || ranked[0]!.gain < EPS) reason = 'useless';
    }
    const chosen = reason === 'split' ? ranked[0]!.question : null;
    if (chosen) {
      tree = ask(tree, path, chosen, classes);
      queue.push(`${path}j`, `${path}n`);
    }
    steps.push({ path, ranked, chosen, reason, before, after: tree });
  }
  return { tree, steps };
}
