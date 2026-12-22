/**
 * Rechenlogik der Suchbäume: einfügen, suchen, löschen, durchlaufen, Höhe.
 * Bäume werden nie verändert, jede Funktion liefert einen neuen Baum.
 * Ein Knoten wird über seinen Weg von der Wurzel benannt: '' = Wurzel, 'lr' = links, dann rechts.
 */
import { seededRandom } from '../../../sim-core';

export interface TreeNode {
  value: number;
  /** Beschriftung (bei Rechenbäumen ein Rechenzeichen). */
  label: string;
  left: Tree;
  right: Tree;
}
export type Tree = TreeNode | null;
export type Path = string;

export const DEFAULT_VALUES = '50 30 70 20 40 60 80 35';
export const MIN_VALUES = 3;
export const MAX_VALUES = 10;

const leaf = (value: number): TreeNode => ({ value, label: String(value), left: null, right: null });

/** Fügt ein; ein schon vorhandener Wert ändert nichts. */
export function insert(t: Tree, x: number): TreeNode {
  if (!t) return leaf(x);
  if (x < t.value) return { ...t, left: insert(t.left, x) };
  if (x > t.value) return { ...t, right: insert(t.right, x) };
  return t;
}
export const build = (values: readonly number[]): Tree => values.reduce<Tree>((t, x) => insert(t, x), null);

export const size = (t: Tree): number => (t ? 1 + size(t.left) + size(t.right) : 0);
/** Höhe = Zahl der Ebenen. */
export const height = (t: Tree): number => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0);
/** Kleinste mögliche Höhe für n Werte. */
export const bestHeight = (n: number): number => Math.ceil(Math.log2(n + 1));

export function at(t: Tree, path: Path): Tree {
  let k = t;
  for (const c of path) k = c === 'l' ? (k?.left ?? null) : (k?.right ?? null);
  return k;
}
/** Weg zu einem Wert oder `null`. */
export function find(t: Tree, x: number): Path | null {
  const run = search(t, x);
  return run.found ? run.visited.at(-1)! : null;
}

export type Decision = 'l' | 'r' | 'hit' | 'none';
export interface SearchRun {
  /** Angesehene Knoten der Reihe nach. */
  visited: Path[];
  /** Entscheidung je Schritt; bei „nicht da“ kommt am Ende noch `none` ohne Knoten dazu. */
  steps: { path: Path; act: Decision }[];
  found: boolean;
  /** Freier Platz, an dem die Suche endet. */
  end: Path;
}
export function search(t: Tree, x: number): SearchRun {
  const steps: SearchRun['steps'] = [];
  const visited: Path[] = [];
  let path = '';
  let k = t;
  while (k) {
    visited.push(path);
    if (x === k.value) {
      steps.push({ path, act: 'hit' });
      return { visited, steps, found: true, end: path };
    }
    const go = x < k.value ? 'l' : 'r';
    steps.push({ path, act: go });
    k = go === 'l' ? k.left : k.right;
    path += go;
  }
  steps.push({ path, act: 'none' });
  return { visited, steps, found: false, end: path };
}
/** Werte, die nach den ersten `step` Entscheidungen noch in Frage kommen. */
export const remaining = (t: Tree, run: SearchRun, step: number): number => size(at(t, step < run.steps.length ? run.steps[step]!.path : run.end));
/** Vergleiche bei Linear Search in der Reihenfolge der Liste. */
export function linearSteps(values: readonly number[], x: number): number {
  const i = values.indexOf(x);
  return i < 0 ? values.length : i + 1;
}

export type Order = 'pre' | 'in' | 'post';
export const ORDERS: readonly Order[] = ['pre', 'in', 'post'];
export function traverse(t: Tree, order: Order, path: Path = ''): Path[] {
  if (!t) return [];
  const l = traverse(t.left, order, path + 'l');
  const r = traverse(t.right, order, path + 'r');
  return order === 'pre' ? [path, ...l, ...r] : order === 'in' ? [...l, path, ...r] : [...l, ...r, path];
}
export const labels = (t: Tree, order: Order): string[] => traverse(t, order).map((p) => at(t, p)!.label);
/** Freie Plätze, also alle Stellen für ein neues Blatt. */
export function freeSlots(t: Tree, path: Path = ''): Path[] {
  return t ? [...freeSlots(t.left, path + 'l'), ...freeSlots(t.right, path + 'r')] : [path];
}
/** Erster Knoten, an dem sich zwei Wege trennen; dort fällt die falsche Entscheidung. */
export function splitPoint(a: Path, b: Path): Path {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

/* ---------------- Löschen ---------------- */

export type DeleteCase = 'leaf' | 'one' | 'two';
export const CASES: readonly DeleteCase[] = ['leaf', 'one', 'two'];
export function caseOf(k: TreeNode): DeleteCase {
  return k.left && k.right ? 'two' : k.left || k.right ? 'one' : 'leaf';
}
const smallest = (t: TreeNode): number => (t.left ? smallest(t.left) : t.value);
const largest = (t: TreeNode): number => (t.right ? largest(t.right) : t.value);
/** Mögliche Ersatzwerte: größter links, kleinster rechts. */
export const substitutes = (k: TreeNode): number[] => (k.left && k.right ? [largest(k.left), smallest(k.right)] : []);

/** Löscht `x`; bei zwei Kindern tritt `sub` an seine Stelle (sonst der kleinste Wert rechts). */
export function remove(t: Tree, x: number, sub?: number): Tree {
  if (!t) return null;
  if (x < t.value) return { ...t, left: remove(t.left, x, sub) };
  if (x > t.value) return { ...t, right: remove(t.right, x, sub) };
  if (!t.left) return t.right;
  if (!t.right) return t.left;
  const [low, high] = substitutes(t);
  const y = sub === low ? low! : high!;
  return { value: y, label: String(y), left: y === low ? remove(t.left, y) : t.left, right: y === low ? t.right : remove(t.right, y) };
}
export interface Deletion {
  x: number;
  sub: number | null;
}
/** Liest „50:60 20“: 50 gelöscht und durch 60 ersetzt, dann 20 gelöscht. Ungültiges beendet die Folge. */
export function playDeletions(start: Tree, raw: string): { tree: Tree; list: Deletion[] } {
  let tree = start;
  const list: Deletion[] = [];
  for (const part of raw.trim().split(/\s+/)) {
    const m = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(part);
    if (!m) break;
    const x = Number(m[1]);
    const path = find(tree, x);
    if (path === null) break;
    const node = at(tree, path)!;
    const sub = m[2] === undefined ? null : Number(m[2]);
    if (caseOf(node) === 'two' ? sub === null || !substitutes(node).includes(sub) : sub !== null) break;
    tree = remove(tree, x, sub ?? undefined);
    list.push({ x, sub });
  }
  return { tree, list };
}
export const writeDeletions = (list: readonly Deletion[]): string => list.map((d) => (d.sub === null ? String(d.x) : `${d.x}:${d.sub}`)).join(' ');

/* ---------------- Prüfen ---------------- */

/** Erster Knoten (Preorder), der die Suchbaum-Eigenschaft verletzt, oder `null`. */
export function violation(t: Tree, lo = -Infinity, hi = Infinity, path: Path = ''): Path | null {
  if (!t) return null;
  if (t.value <= lo || t.value >= hi) return path;
  return violation(t.left, lo, t.value, path + 'l') ?? violation(t.right, t.value, hi, path + 'r');
}
/** Passt jeder Knoten zu seinem Elternknoten? (genügt nicht!) */
export function childrenFit(t: Tree): boolean {
  if (!t) return true;
  const ok = (!t.left || t.left.value < t.value) && (!t.right || t.right.value > t.value);
  return ok && childrenFit(t.left) && childrenFit(t.right);
}
/** Ersetzt den Wert an einer Stelle (ohne Prüfung, für die Aufgabe „Ist das ein Suchbaum?“). */
export function withValue(t: Tree, path: Path, value: number): Tree {
  if (!t) return null;
  if (!path) return { ...t, value, label: String(value) };
  return path[0] === 'l' ? { ...t, left: withValue(t.left, path.slice(1), value) } : { ...t, right: withValue(t.right, path.slice(1), value) };
}

/* ---------------- Eingaben und Zufall ---------------- */

/** Liest 3 bis 10 ganze Zahlen von 0 bis 99, jede höchstens einmal; sonst `null`. */
export function parseValues(raw: string): number[] | null {
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < MIN_VALUES || parts.length > MAX_VALUES || !parts.every((p) => /^\d{1,2}$/.test(p))) return null;
  const list = parts.map(Number);
  return new Set(list).size === list.length ? list : null;
}
/** `count` verschiedene zweistellige Zahlen, deren Suchbaum weder perfekt noch eine Kette ist. */
export function randomValues(seed: number, count = 8, lo = 4, hi = 5): number[] {
  const rand = seededRandom(seed * 7919 + 13);
  for (;;) {
    const set = new Set<number>();
    while (set.size < count) set.add(11 + Math.floor(rand() * 88));
    const h = height(build([...set]));
    if (h >= lo && h <= hi) return [...set];
  }
}
/** Ein Suchziel zu einer Zahlenreihe: abwechselnd vorhanden und nicht vorhanden, nie die Wurzel. */
export function targetIn(values: readonly number[], seed: number): number {
  const rand = seededRandom(seed * 104729 + 5);
  const deep = values.filter((x) => search(build(values), x).visited.length >= 3);
  if (seed % 3) return deep[Math.floor(rand() * deep.length)]!;
  for (;;) {
    const x = 11 + Math.floor(rand() * 88);
    if (!values.includes(x)) return x;
  }
}

/* ---------------- Rechenbaum ---------------- */

const op = (label: string, left: Tree, right: Tree): TreeNode => ({ value: 0, label, left, right });
/** Baum zur Rechnung (3 + 4) · (9 − 2). */
export const CALC: TreeNode = op('·', op('+', leaf(3), leaf(4)), op('−', leaf(9), leaf(2)));
/** Wert eines Rechenbaums (Kinder zuerst, wie bei Postorder). */
export function evaluate(t: TreeNode): number {
  if (!t.left || !t.right) return Number(t.label);
  const a = evaluate(t.left);
  const b = evaluate(t.right);
  return t.label === '+' ? a + b : t.label === '−' ? a - b : a * b;
}

/* ---------------- Höhe und Reihenfolge ---------------- */

export const KEYS = 7;
/** Liest die gewählte Reihenfolge der Werte 1 bis 7 (jeder höchstens einmal). */
export const parseOrder = (raw: string): number[] => [...new Set([...raw].filter((c) => /[1-7]/.test(c)))].map(Number);
/** Alle Reihenfolgen der Werte 1 bis 7: 7! */
export const ALL_ORDERS = 5040;
/** Anteil je Höhe, im Test durch Abzählen belegt. */
export const ORDERS_WITH_HEIGHT: Readonly<Record<number, number>> = { 3: 80, 4: 2240, 5: 2048, 6: 608, 7: 64 };
export type Goal = 'frei' | 'flach' | 'kette';
/** Lässt sich das Ziel mit dieser angefangenen Reihenfolge noch erreichen? */
export function reachable(order: readonly number[], goal: Goal): boolean {
  if (goal === 'frei') return true;
  const want = goal === 'flach' ? bestHeight(KEYS) : KEYS;
  const rest = Array.from({ length: KEYS }, (_, i) => i + 1).filter((x) => !order.includes(x));
  if (!rest.length) return height(build(order)) === want;
  return rest.some((x) => reachable([...order, x], goal));
}

/* ---------------- Aufwand im Vergleich ---------------- */

export const STRUCTURES = ['feld', 'liste', 'flach', 'kette'] as const;
export type Structure = (typeof STRUCTURES)[number];
export const WORK = ['suchen', 'einfuegen', 'kleinster', 'wechsel'] as const;
export type Work = (typeof WORK)[number];
export const SIZES = [7, 127, 1023, 1048575] as const;
/**
 * Schritte im schlechtesten Fall (ansehen, verschieben oder umhängen):
 * sortiertes Feld mit Binary Search, unsortierte verkettete Liste,
 * ausgeglichener Suchbaum, zur Kette entarteter Suchbaum. `wechsel` = einmal einfügen, dann einmal suchen.
 */
export function cost(work: Work, s: Structure, n: number): number {
  const k = bestHeight(n);
  if (work === 'suchen') return { feld: k, liste: n, flach: k, kette: n }[s];
  if (work === 'einfuegen') return { feld: k + n, liste: 1, flach: k + 1, kette: n + 1 }[s];
  if (work === 'kleinster') return { feld: 1, liste: n, flach: k, kette: n }[s];
  return cost('einfuegen', s, n) + cost('suchen', s, n + 1);
}
export function cheapest(work: Work, n: number): Structure[] {
  const best = Math.min(...STRUCTURES.map((s) => cost(work, s, n)));
  return STRUCTURES.filter((s) => cost(work, s, n) === best);
}
