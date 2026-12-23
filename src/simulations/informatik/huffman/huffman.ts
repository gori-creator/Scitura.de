/**
 * Rechenkern: Häufigkeiten zählen, Huffman-Baum aus Zweierschritten bauen,
 * codieren, decodieren, Codelängen vergleichen.
 */
export const MAX_TEXT = 24;
/** So viele verschiedene Zeichen passen als Blätter nebeneinander. */
export const MAX_SYMBOLS = 12;
/** Leerzeichen im Speicher und in Links; angezeigt wird ␣. */
export const GAP = '_';
export const showSymbol = (s: string): string => (s === GAP ? '␣' : s);

/** Nur Großbuchstaben und Leerzeichen, höchstens `MAX_TEXT` Zeichen. */
export function readText(raw: string): string {
  return [...raw.toUpperCase().replace(/\s/g, GAP)]
    .filter((c) => /[A-Z_]/.test(c))
    .slice(0, MAX_TEXT)
    .join('');
}
export interface Count {
  s: string;
  n: number;
}
/** Häufigkeiten, alphabetisch; das Leerzeichen steht am Ende. */
export function countSymbols(text: string): Count[] {
  const map = new Map<string, number>();
  for (const s of text) map.set(s, (map.get(s) ?? 0) + 1);
  return [...map].map(([s, n]) => ({ s, n })).sort((a, b) => (a.s < b.s ? -1 : 1));
}

export interface Node {
  /** Blätter 0 bis k − 1 in der Reihenfolge der Häufigkeiten, dann die verbundenen Knoten. */
  id: number;
  n: number;
  /** Zeichen; nur bei Blättern. */
  s?: string;
  left?: Node;
  right?: Node;
}
/** Warteschlange am Anfang: Blätter nach Anzahl, bei Gleichstand alphabetisch. */
export function leaves(counts: readonly Count[]): Node[] {
  return counts.map((c, id): Node => ({ id, n: c.n, s: c.s })).sort((a, b) => a.n - b.n || a.id - b.id);
}
/** Verbindet zwei Bäume der Warteschlange; der vordere kommt nach links, der neue stellt sich hinter gleich große. */
export function join(queue: readonly Node[], a: number, b: number, id: number): Node[] {
  const two = queue.filter((x) => x.id === a || x.id === b);
  const rest = queue.filter((x) => x.id !== a && x.id !== b);
  const made: Node = { id, n: two[0]!.n + two[1]!.n, left: two[0]!, right: two[1]! };
  const at = rest.filter((x) => x.n <= made.n).length;
  return [...rest.slice(0, at), made, ...rest.slice(at)];
}
/** Sind das zwei kleinste Bäume? Bei Gleichstand gilt jede passende Wahl. */
export function allowed(queue: readonly Node[], a: number, b: number): boolean {
  const pair = queue.filter((x) => x.id === a || x.id === b);
  return a !== b && pair.length === 2 && pair[0]!.n === queue[0]!.n && pair[1]!.n === queue[1]!.n;
}
/** Schritte aus dem Link (je zwei Kennungen als Zeichen); hört beim ersten ungültigen auf. */
export function build(counts: readonly Count[], steps: string): { queue: Node[]; done: number; steps: string } {
  let queue = leaves(counts);
  let done = 0;
  for (let i = 0; i + 1 < steps.length; i += 2) {
    const [a, b] = [parseInt(steps[i]!, 36), parseInt(steps[i + 1]!, 36)];
    if (!allowed(queue, a, b)) break;
    queue = join(queue, a, b, counts.length + done);
    done++;
  }
  return { queue, done, steps: steps.slice(0, done * 2) };
}
/** Alle fehlenden Schritte ergänzen; immer die zwei vordersten. */
export function finish(counts: readonly Count[], steps = '', atMost = Infinity): string {
  const state = build(counts, steps);
  let { queue } = state;
  let out = state.steps;
  for (let k = 0; queue.length > 1 && k < atMost; k++) {
    const [a, b] = [queue[0]!.id, queue[1]!.id];
    out += a.toString(36) + b.toString(36);
    queue = join(queue, a, b, counts.length + state.done + k);
  }
  return out;
}
export const fullTree = (counts: readonly Count[]): Node => build(counts, finish(counts)).queue[0]!;

export type Code = Map<string, string>;
/** Codes ablesen: links 0, rechts 1. Ein einzelnes Zeichen bekommt 0. */
export function readCodes(tree: Node, at = ''): Code {
  if (tree.s !== undefined) return new Map([[tree.s, at || '0']]);
  return new Map([...readCodes(tree.left!, `${at}0`), ...readCodes(tree.right!, `${at}1`)]);
}
/** Kleinste Zahl an Bits, die `k` Muster unterscheidet. */
export function fixedLength(k: number): number {
  let b = 1;
  while (2 ** b < k) b++;
  return b;
}
export const binary = (x: number, w: number): string => x.toString(2).padStart(w, '0');
/** Feste Länge: durchgezählt. */
export function fixedCode(counts: readonly Count[]): Code {
  const w = fixedLength(counts.length);
  return new Map(counts.map((c, i) => [c.s, binary(i, w)]));
}
/** Die kürzesten Bitmuster überhaupt (0, 1, 00, 01 …), häufige zuerst: nicht präfixfrei. */
export function shortCode(counts: readonly Count[]): Code {
  const order = [...counts].sort((a, b) => b.n - a.n || (a.s < b.s ? -1 : 1));
  return new Map(order.map((c, i) => [c.s, (i + 2).toString(2).slice(1)]));
}
/** Paar aus Code und längerem Code, der so anfängt; `null`, wenn präfixfrei. */
export function clash(code: Code): [string, string] | null {
  for (const [a, x] of code) for (const [b, y] of code) if (a !== b && y.startsWith(x)) return [a, b];
  return null;
}
export const encode = (text: string, code: Code): string => [...text].map((s) => code.get(s)!).join('');
/** Bits für alle Zeichen zusammen. */
export const totalBits = (counts: readonly Count[], code: Code): number => counts.reduce((sum, c) => sum + c.n * code.get(c.s)!.length, 0);
export const totalCount = (counts: readonly Count[]): number => counts.reduce((sum, c) => sum + c.n, 0);

/** Liest die Bits von links; ein Zeichen ist fertig, sobald ein Code passt. */
export function decode(bits: string, code: Code): { text: string; rest: string; ends: number[] } {
  const back = new Map([...code].map(([s, c]) => [c, s]));
  let text = '';
  let rest = '';
  const ends: number[] = [];
  [...bits].forEach((b, i) => {
    rest += b;
    const s = back.get(rest);
    if (s === undefined) return;
    text += s;
    rest = '';
    ends.push(i + 1);
  });
  return { text, rest, ends };
}
/** Wie viele Texte ergeben genau diese Bitfolge? */
export function readings(bits: string, code: Code): number {
  const ways = [1];
  for (let i = 1; i <= bits.length; i++) ways.push([...code.values()].reduce((sum, c) => sum + (c.length <= i && bits.slice(i - c.length, i) === c ? ways[i - c.length]! : 0), 0));
  return ways[bits.length]!;
}
/** Die ersten Texte zu einer Bitfolge, längere Codes zuerst. */
export function someReadings(bits: string, code: Code, most: number): string[] {
  const list = [...code].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
  const out: string[] = [];
  const walk = (at: number, text: string): void => {
    if (out.length >= most) return;
    if (at === bits.length) out.push(text);
    else for (const [s, c] of list) if (bits.startsWith(c, at)) walk(at + c.length, text + s);
  };
  walk(0, '');
  return out;
}
/** Ein Bit umdrehen; `at` zählt ab 1, 0 lässt alles, wie es ist. */
export const flip = (bits: string, at: number): string => (at < 1 || at > bits.length ? bits : bits.slice(0, at - 1) + (bits[at - 1] === '0' ? '1' : '0') + bits.slice(at));

/** Untere Grenze der mittleren Codelänge (Entropie). */
export function entropy(counts: readonly Count[]): number {
  const all = totalCount(counts);
  return counts.reduce((sum, { n }) => sum - (n / all) * Math.log2(n / all), 0);
}
