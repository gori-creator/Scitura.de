/** Ansicht „Codieren und decodieren“: Bits Zeichen für Zeichen schreiben und am Baum wieder lesen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { clash, decode, encode, fixedCode, fixedLength, flip, fullTree, readCodes, readings, shortCode, showSymbol, someReadings, type Code } from './huffman';
import { badColor, codeTable, deepColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { errorMessage, tableRows, textState, type TextState } from './scene-build';
import { drawTile } from './tiles';
import { codeTree, drawTrees, height } from './tree';

export type CodeKind = 'huffman' | 'fest' | 'kurz';
export interface CodeView extends TextState {
  kind: CodeKind;
  code: Code;
  /** Gesendete Bits. */
  sent: string;
  /** Empfangene Bits, vielleicht mit einem gekippten. */
  got: string;
  /** Stelle des gekippten Bits ab 1, 0 ohne Fehler. */
  error: TextState['error'];
  flipAt: number;
  /** Gelesene Bits. */
  read: number;
  out: ReturnType<typeof decode>;
  /** Wie viele Texte zur Bitfolge passen (nur beim zu kurzen Code mehr als einer). */
  ways: number;
  hidden: boolean;
}
export function codeView(raw: string, kind: CodeKind, flipAt: number, read: number): Omit<CodeView, 'hidden'> {
  const base = textState(raw);
  const { counts, word } = base;
  if (base.error) return { ...base, kind, code: new Map(), sent: '', got: '', flipAt: 0, read: 0, out: decode('', new Map()), ways: 0 };
  const code = kind === 'huffman' ? readCodes(fullTree(counts)) : kind === 'fest' ? fixedCode(counts) : shortCode(counts);
  const sent = encode(word, code);
  // Beim zu kurzen Code gibt es kein Lesen Bit für Bit
  const at = kind === 'kurz' || flipAt > sent.length ? 0 : flipAt;
  const got = flip(sent, at);
  const n = kind === 'kurz' ? 0 : Math.min(read, got.length);
  return { ...base, kind, code, sent, got, flipAt: at, read: n, out: decode(got.slice(0, n), code), ways: readings(got, code) };
}
/** Sind Bits und Text zugleich sichtbar? Verdeckt nur, was gerade gefragt ist. */
const hideBits = (s: CodeView): boolean => s.hidden && s.kind !== 'kurz' && !s.flipAt;

export function codeMessage(tv: Tv, s: CodeView): Message {
  const { tr, fmt } = tv;
  if (s.error) return errorMessage(tv, s.error);
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.kind === 'kurz') {
    const pair = clash(s.code);
    if (!pair) return { text: tr('cFree', { b: s.got.length }), tone: 'info' };
    const [a, b] = pair;
    return { text: tr('cClash', { b: s.got.length, w: fmt.num(s.ways, 0), x: showSymbol(a), y: showSymbol(b), c: s.code.get(a)!, d: s.code.get(b)! }), tone: 'no' };
  }
  if (s.read === 0) return { text: tr('cStart', { b: s.sent.length, n: s.word.length }), tone: 'info' };
  if (s.read < s.got.length) {
    const last = s.out.text.at(-1);
    return s.out.rest || !last ? { text: tr('cPath', { r: s.out.rest, i: s.read }), tone: 'info' } : { text: tr('cLeaf', { s: showSymbol(last), i: s.read }), tone: 'info' };
  }
  const wrong = damage(s);
  if (!s.flipAt) return { text: tr(s.word.length === 1 ? 'cDoneOne' : 'cDone', { b: s.sent.length, n: s.word.length }), tone: 'ok' };
  return { text: tr(s.out.rest ? 'cFlipRest' : 'cFlip', { i: s.flipAt, d: wrong, r: s.out.rest }), tone: 'no' };
}
/** So viele Stellen des gelesenen Textes stimmen nicht mit dem gesendeten überein. */
export function damage(s: Pick<CodeView, 'word' | 'out'>): number {
  const n = Math.max(s.word.length, s.out.text.length);
  return Array.from({ length: n }, (_, i) => i).filter((i) => s.word[i] !== s.out.text[i]).length;
}

export function drawCode(v: View, r: Rect, s: CodeView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('cTitle'), r.w, s.error || hideBits(s) ? '' : tr('bits', { n: s.sent.length }));
  const bottom = footer(v, r, codeMessage(v, s));
  if (s.error) return;
  const w = r.w - 16;
  let y = 34;
  y += drawStrip(v, 8, y, w, s) + 8;
  const rows = tableRows(s.counts, s.code);
  const trouble = s.kind === 'kurz';
  const side = wide ? 224 : 0;
  const tree = codeTree(s.code);
  // Wege, auf denen der gelesene Anfang gerade steht; direkt nach einem Zeichen dessen ganzer Code
  const last = s.out.text.at(-1);
  const path = s.hidden || !s.read ? undefined : s.out.rest || (last ? s.code.get(last)! : '');
  const lit = path && s.out.rest === '' ? last! : null;
  if (wide) {
    heading(v, tr('cTree'), 8, y + 11);
    drawTrees(v, { x: 8, y: y + 20, w: w - side, h: bottom - y - 24 }, [tree], { levels: height(tree), fromBelow: false, path });
    const x = 8 + w - side + 22;
    const used = codeTable(v, { x, y, w: side - 22, h: bottom - y - 4 }, rows, 1, lit);
    const box: Rect = { x, y: y + used + 10, w: side - 22, h: bottom - y - used - 14 };
    if (trouble) drawReadings(v, box, s);
    else if (box.h > 90) drawTile(v, box, 'gabel', tr('picFork'));
    return;
  }
  const tableH = 22 + Math.ceil(rows.length / 2) * 19;
  codeTable(v, { x: 10, y: bottom - tableH, w, h: tableH }, rows, 2, lit);
  const end = bottom - tableH - 8;
  if (trouble) {
    const h = Math.min(130, (end - y) / 2);
    drawReadings(v, { x: 8, y, w, h }, s);
    y += h + 6;
  }
  heading(v, tr('cTree'), 8, y + 11);
  drawTrees(v, { x: 8, y: y + 20, w, h: end - y - 20 }, [tree], { levels: height(tree), fromBelow: false, path });
}

/** Einige der möglichen Texte zu einer mehrdeutigen Bitfolge. */
function drawReadings(v: View, r: Rect, s: CodeView): void {
  if (r.h < 30) return;
  let y = r.y;
  y += paragraph(v, s.hidden ? v.tr('cWaysHidden') : v.tr('cWays', { w: v.fmt.num(s.ways, 0) }), r.x, y, r.w, { size: 13, weight: 700, color: badColor(v), maxLines: 2 }) + 2;
  if (s.hidden) return;
  const lines = Math.max(0, Math.min(6, Math.floor((r.y + r.h - y) / 19)));
  for (const t of someReadings(s.got, s.code, lines)) {
    y += paragraph(v, [...t].map(showSymbol).join(''), r.x, y, r.w, { size: 13, mono: true, maxLines: 1 }) + 1;
  }
}

/** Oben der gesendete Text, in der Mitte die Bits, unten der gelesene Text; gibt die Höhe zurück. */
function drawStrip(v: View, x0: number, y0: number, w: number, s: CodeView): number {
  const g = v.g;
  const left = v.compact ? 0 : 74;
  const per = v.compact ? 24 : 48;
  const cw = Math.min(v.compact ? 20 : 24, (w - left) / per);
  const covered = hideBits(s);
  const total = covered ? s.word.length * 2 : s.got.length;
  const rowH = 74;
  // Lange Bitfolgen: auf dem Handy nur zwei Zeilen rund um die Lesestelle
  const rowsAll = Math.max(1, Math.ceil(total / per));
  const rowsN = v.compact ? Math.min(2, rowsAll) : rowsAll;
  const top = Math.max(0, Math.min(rowsAll - rowsN, Math.floor((s.read - 1) / per)));
  const seen = (i: number) => i >= top * per && i < (top + rowsN) * per;
  const at = (i: number) => ({ x: x0 + left + (i % per) * cw, y: y0 + (Math.floor(i / per) - top) * rowH });
  if (!v.compact) {
    (['cSent', 'cBits', 'cGot'] as const).forEach((key, k) => {
      if (k < 2 || s.kind !== 'kurz') text(v, v.tr(key), x0, y0 + 17 + k * 23, { size: 12.5, weight: 600, color: v.th.muted });
    });
  }
  /** Zeichen über oder unter den Bits von `a` bis `b`, notfalls über zwei Zeilen. */
  const span = (a: number, b: number, dy: number, label: string, color: string) => {
    for (let i = a; i < b;) {
      const end = Math.min(b, (Math.floor(i / per) + 1) * per);
      const p = at(i);
      if (!seen(i)) {
        i = end;
        continue;
      }
      const wide = (end - i) * cw;
      g.fillStyle = withAlpha(color, v.th.dark ? 0.32 : 0.16);
      g.fillRect(p.x + 1, p.y + dy, wide - 2, 21);
      text(v, i === a ? label : '…', p.x + wide / 2, p.y + dy + 11.5, { size: 14.5, weight: 700, align: 'center', base: 'middle' });
      i = end;
    }
  };
  let from = 0;
  [...s.word].forEach((c, k) => {
    const n = covered ? 2 : s.code.get(c)!.length;
    span(from, from + n, 0, showSymbol(c), k % 2 ? deepColor(v) : mainColor(v));
    from += n;
  });
  if (covered) {
    text(v, '?', at(0).x + 6, y0 + 40, { size: 17, weight: 700, color: v.th.muted });
    return rowsN * rowH;
  }
  [...s.got].forEach((b, i) => {
    if (!seen(i)) return;
    const p = at(i);
    const bad = i + 1 === s.flipAt;
    if (bad || i === s.read - 1) {
      g.fillStyle = withAlpha(bad ? badColor(v) : warmColor(v), v.th.dark ? 0.45 : 0.25);
      g.fillRect(p.x + 0.5, p.y + 24, cw - 1, 20);
    }
    if (bad) {
      g.strokeStyle = badColor(v);
      g.lineWidth = 2;
      g.strokeRect(p.x + 0.5, p.y + 24, cw - 1, 20);
    }
    const strong = s.kind === 'kurz' || s.read === 0 || i < s.read;
    text(v, b, p.x + cw / 2, p.y + 34.5, { size: 14.5, weight: strong ? 700 : 400, mono: true, align: 'center', base: 'middle', color: strong ? v.th.text : v.th.muted });
  });
  if (rowsN < rowsAll) {
    text(v, v.tr('cRows', { a: top * per + 1, b: Math.min(total, (top + rowsN) * per), n: total }), x0 + w, y0 + rowsN * rowH + 8, { size: 12, color: v.th.muted, align: 'right' });
  }
  if (s.kind === 'kurz') return rowsN * rowH - 24;
  if (s.hidden) {
    text(v, '?', at(0).x + 6, y0 + 63, { size: 17, weight: 700, color: v.th.muted });
    return rowsN * rowH;
  }
  let start = 0;
  s.out.ends.forEach((end, k) => {
    const c = s.out.text[k]!;
    span(start, end, 47, showSymbol(c), s.flipAt && s.word[k] !== c ? badColor(v) : okColor(v));
    start = end;
  });
  return rowsN * rowH;
}
/** Bits, die ein Code mit fester Länge für denselben Text braucht. */
export const fixedBits = (s: TextState): number => s.word.length * fixedLength(s.counts.length);
