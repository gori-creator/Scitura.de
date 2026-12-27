/** Ansicht „Baum bauen“: Zeichen zählen und immer die zwei kleinsten Bäume verbinden. */
import type { Rect } from '../../../sim-core';
import { heading, type View } from './common';
import { build, countSymbols, finish, fixedLength, fullTree, MAX_SYMBOLS, readCodes, readText, totalBits, totalCount, type Code, type Count, type Node } from './huffman';
import { bars, codeTable, footer, letters, mainColor, okColor, titleRow, type Message, type Row, type Tv } from './parts';
import { drawTile } from './tiles';
import { drawTrees, height } from './tree';

/** Kurzform im Link für „fertig gebaut“. */
export const ALL_STEPS = '*';
export interface TextState {
  word: string;
  counts: Count[];
  error: 'empty' | 'many' | null;
}
export function textState(raw: string): TextState {
  const word = readText(raw);
  const counts = countSymbols(word);
  return { word, counts, error: !word ? 'empty' : counts.length > MAX_SYMBOLS ? 'many' : null };
}
export interface BuildView extends TextState {
  queue: Node[];
  steps: string;
  done: number;
  /** Codes, sobald nur noch ein Baum da ist. */
  code: Code | null;
  fixed: number;
  bits: number;
  mean: number;
  /** Ebenen des Baumes bei weiterem Bauen; hält den Platz fest. */
  levels: number;
  selected: number | null;
  /** Zuletzt angetippte, aber nicht erlaubte Paarung. */
  refused: readonly [number, number] | null;
  hidden: boolean;
}
export function buildView(raw: string, steps: string): Omit<BuildView, 'selected' | 'refused' | 'hidden'> {
  const base = textState(raw);
  if (base.error) return { ...base, queue: [], steps: '', done: 0, code: null, fixed: 0, bits: 0, mean: 0, levels: 1 };
  const { counts, word } = base;
  const state = build(counts, steps === ALL_STEPS ? finish(counts) : steps);
  // Die Zahl der Bits hängt nicht davon ab, wie bei Gleichstand gewählt wird
  const bits = totalBits(counts, readCodes(fullTree(counts)));
  const end = build(counts, finish(counts, state.steps)).queue[0]!;
  return {
    ...base,
    queue: state.queue,
    steps: state.steps,
    done: state.done,
    code: state.queue.length === 1 ? readCodes(state.queue[0]!) : null,
    fixed: word.length * fixedLength(counts.length),
    bits,
    mean: bits / totalCount(counts),
    levels: Math.max(1, height(end)),
  };
}
export function errorMessage(tv: Tv, error: 'empty' | 'many'): Message {
  return { text: tv.tr(`err_${error}`, { n: MAX_SYMBOLS }), tone: 'no' };
}
export function buildMessage(tv: Tv, s: BuildView): Message {
  const { tr, fmt } = tv;
  if (s.error) return errorMessage(tv, s.error);
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.counts.length === 1) return { text: tr('bOne'), tone: 'info' };
  if (s.code) {
    const vars = { b: s.bits, f: s.fixed, m: fmt.num(s.mean, 2), d: s.fixed - s.bits };
    return s.bits < s.fixed ? { text: tr('bDone', vars), tone: 'ok' } : { text: tr(s.counts.length === 2 ? 'bTwo' : 'bEven', vars), tone: 'info' };
  }
  if (s.refused) return { text: tr('bRefused', { a: s.refused[0], b: s.refused[1] }), tone: 'no' };
  if (s.selected !== null) return { text: tr('bSelected', { n: s.queue.find((x) => x.id === s.selected)?.n ?? 0 }), tone: 'info' };
  if (s.done === 0) return { text: tr('bStart', { k: s.queue.length }), tone: 'info' };
  const made = newest(s);
  return { text: tr('bStep', { i: s.done, a: made.left!.n, b: made.right!.n, c: made.n, k: s.queue.length }), tone: 'info' };
}
/** Der zuletzt verbundene Baum hat die höchste Kennung. */
const newest = (s: BuildView): Node => [...s.queue].sort((a, b) => b.id - a.id)[0]!;

/** Zeilen der Tabelle: häufige Zeichen zuerst. */
export const tableRows = (counts: readonly Count[], code: Code | null): Row[] => [...counts].sort((a, b) => b.n - a.n || (a.s < b.s ? -1 : 1)).map((c) => ({ ...c, code: code?.get(c.s) ?? null }));

export function drawBuild(v: View, r: Rect, s: BuildView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('bTitle'), r.w, s.error ? '' : tr('chars', { n: s.word.length }));
  const bottom = footer(v, r, buildMessage(v, s));
  const w = r.w - 16;
  let y = 34;
  y += letters(v, 8, y, w, s.word, () => null) + 8;
  if (s.error) return;
  const code = s.hidden ? null : s.code;
  const barY = bottom - 50;
  const rows = tableRows(s.counts, code);
  // Verdeckt: nur die Blätter vom Anfang, der Baum wäre schon die Lösung
  const trees = s.hidden ? build(s.counts, '').queue : s.queue;
  const side = wide ? 216 : 0;
  const tableH = wide ? 0 : 22 + Math.ceil(rows.length / 2) * 19;
  heading(v, tr(trees.length > 1 ? 'bQueue' : 'bTree'), 8, y + 11);
  const area: Rect = { x: 8, y: y + 20, w: w - side, h: Math.max(20, barY - 12 - tableH - y - 20) };
  drawTrees(v, area, trees, { levels: s.levels, fromBelow: true, selected: s.selected, tappable: !s.hidden && trees.length > 1 });
  if (wide) {
    const x = 8 + w - side + 22;
    const used = codeTable(v, { x, y, w: side - 22, h: barY - y - 10 }, rows, 1);
    const free = barY - 14 - y - used - 10;
    if (free > 90) drawTile(v, { x, y: y + used + 10, w: side - 22, h: free }, 'morse', tr('picMorse'));
  } else codeTable(v, { x: 10, y: barY - 8 - tableH, w, h: tableH }, rows, 2);
  bars(v, { x: 8, y: barY, w, h: 46 }, [
    { name: tr('fixedName'), value: s.fixed, label: tr('bits', { n: s.fixed }), color: v.th.muted },
    { name: tr('huffName'), value: code ? s.bits : null, label: tr('bits', { n: s.bits }), color: s.bits < s.fixed ? okColor(v) : mainColor(v) },
  ]);
}
