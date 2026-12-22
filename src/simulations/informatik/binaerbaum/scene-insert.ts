/** Ansicht „Einfügen“: den freien Platz für den nächsten Wert antippen. */
import { type Rect } from '../../../sim-core';
import { paragraph, type View } from './common';
import { drawTree, valueRow } from './draw-tree';
import { badColor, codeBox, footer, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn, INSERT } from './programs';
import { drawTile } from './tiles';
import { at, bestHeight, build, find, height, search, splitPoint, type Path, type Tree } from './tree';

export interface InsertView {
  values: readonly number[];
  /** Schon eingefügt. */
  k: number;
  tree: Tree;
  wrong: Path | null;
  bad: boolean;
  hidden: boolean;
}
export const insertState = (values: readonly number[], k: number): Pick<InsertView, 'values' | 'k' | 'tree'> => {
  const done = Math.min(k, values.length);
  return { values, k: done, tree: build(values.slice(0, done)) };
};
/** Richtiger Platz für den nächsten Wert oder `null`, wenn alle eingefügt sind. */
export const nextPlace = (s: Pick<InsertView, 'values' | 'k' | 'tree'>): Path | null => (s.k < s.values.length ? search(s.tree, s.values[s.k]!).end : null);

export function insertMessage(v: Tv, s: InsertView): Message {
  if (s.bad) return { text: v.tr('ownBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const right = nextPlace(s);
  if (right === null) return { text: v.tr('eDone', { h: height(s.tree), b: bestHeight(s.values.length) }), tone: 'ok' };
  const x = s.values[s.k]!;
  if (s.wrong !== null) {
    const p = splitPoint(s.wrong, right);
    return { text: v.tr(right[p.length] === 'l' ? 'eNoLess' : 'eNoMore', { x, k: at(s.tree, p)!.value }), tone: 'no' };
  }
  if (!s.k) return { text: v.tr('eRoot', { x }), tone: 'info' };
  return { text: v.tr(s.k === 1 ? 'eFirst' : 'eNext', { y: s.values[s.k - 1]!, x }), tone: 'info' };
}

export function drawInsert(v: View, r: Rect, s: InsertView): void {
  const wide = !v.compact;
  const right = nextPlace(s);
  titleRow(v, v.tr('eTitle'), r.w, v.tr('eCount', { k: s.k, n: s.values.length }));
  const bottom = footer(v, r, insertMessage(v, s));
  const lw = wide ? 424 : r.w - 16;
  valueRow(
    v,
    { x: 8, y: 32, w: lw },
    s.values.map((x, i) => ({ label: String(x), color: i < s.k ? okColor(v) : i === s.k ? warmColor(v) : undefined, thick: i === s.k })),
    44,
  );
  const top = 68;
  const extra = wide ? 0 : bottom - top > 380 ? 56 + 110 : 56;
  const last = s.k ? find(s.tree, s.values[s.k - 1]!) : null;
  drawTree(v, { x: 8, y: top, w: lw, h: bottom - top - extra }, s.tree, {
    levels: Math.min(5, height(build(s.values)) + 1),
    look: (p) => ({ color: p === last && s.k > 1 ? okColor(v) : undefined, thick: p === last && s.k > 1 }),
    slot: (p) => (right === null ? null : { color: s.wrong === p ? badColor(v) : undefined, label: s.wrong === p ? '✗' : '+', thick: s.wrong === p, tap: s.hidden || s.bad ? undefined : { id: `e-${p}`, label: slotName(v, s.tree, p) } }),
  });
  const nums = [
    { label: v.tr('hHeight'), value: s.hidden ? '?' : String(height(s.tree)) },
    { label: v.tr('hBest', { n: s.k }), value: String(bestHeight(s.k)) },
  ];
  if (!wide) {
    stats(v, { x: 8, y: bottom - extra + 6, w: lw, h: 48 }, nums);
    if (extra > 100) drawTile(v, { x: 8, y: bottom - 104, w: lw, h: 102 }, 'setzling');
    return;
  }
  const x = lw + 24;
  const w = r.w - x - 8;
  const h = codeBox(v, { x, y: 34, w, maxH: 184 }, codeIn(INSERT, v.lang), 0, '', false);
  let y = 34 + h + 8;
  stats(v, { x, y, w, h: 50 }, nums);
  y += 58;
  drawTile(v, { x, y, w: 118, h: bottom - y }, 'setzling');
  paragraph(v, v.tr('eStory'), x + 126, y, w - 126, { size: 12.5, maxLines: Math.floor((bottom - y) / 17) });
}
/** Name eines freien Platzes: „links unter 40“. */
export function slotName(v: Tv, t: Tree, p: Path): string {
  if (!p) return v.tr('eTapRoot');
  return v.tr(p.endsWith('l') ? 'eTapLeft' : 'eTapRight', { k: at(t, p.slice(0, -1))!.label });
}
