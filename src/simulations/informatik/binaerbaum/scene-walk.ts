/** Ansicht „Durchlaufen“: Preorder, Inorder, Postorder Knoten für Knoten antippen. */
import { type Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { drawTree, valueRow } from './draw-tree';
import { badColor, codeBox, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { codeIn, PRINT_LINE, WALK } from './programs';
import { drawTile, type ImageKey } from './tiles';
import { at, traverse, type Order, type Path, type Tree } from './tree';

export type WalkTree = 'suchbaum' | 'rechnung';
export interface WalkView {
  tree: Tree;
  kind: WalkTree;
  order: Order;
  path: Path[];
  step: number;
  wrong: Path | null;
  bad: boolean;
  hidden: boolean;
}
export const TILE: Readonly<Record<Order, ImageKey>> = { pre: 'inhaltsverzeichnis', in: 'woerterbuch', post: 'umzugskisten' };

/** Warum der angetippte Knoten noch nicht dran ist. */
function whyNot(v: Tv, s: WalkView, p: Path): string {
  const x = at(s.tree, p)!.label;
  const done = s.path.slice(0, s.step);
  if (done.includes(p)) return v.tr('dNoTwice', { x });
  const open = (side: 'l' | 'r') => traverse(at(s.tree, p + side), s.order, p + side).some((q) => !done.includes(q));
  if (s.order !== 'pre' && open('l')) return v.tr('dNoLeft', { x });
  if (s.order === 'post' && open('r')) return v.tr('dNoRight', { x });
  // Der Knoten selbst wäre bereit, aber weiter oben ist noch etwas zu tun
  const next = s.path[s.step]!;
  if (p.startsWith(next)) return v.tr('dNoParent', { x, k: at(s.tree, next)!.label });
  return v.tr('dNoOther', { x, k: at(s.tree, commonRoot(next, p))!.label });
}
function commonRoot(a: Path, b: Path): Path {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}
export function walkMessage(v: Tv, s: WalkView): Message {
  if (s.bad && s.kind === 'suchbaum') return { text: v.tr('ownBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (s.step >= s.path.length) return { text: v.tr(`dDone_${s.kind}_${s.order}`), tone: 'ok' };
  if (s.wrong !== null) return { text: whyNot(v, s, s.wrong), tone: 'no' };
  if (!s.step) return { text: v.tr('dStart', { o: v.tr(`order_${s.order}`) }), tone: 'info' };
  return { text: v.tr('dNext', { x: at(s.tree, s.path[s.step - 1]!)!.label }), tone: 'info' };
}

export function drawWalk(v: View, r: Rect, s: WalkView): void {
  const wide = !v.compact;
  const done = s.hidden ? [] : s.path.slice(0, s.step);
  const over = s.step >= s.path.length;
  titleRow(v, v.tr('dTitle', { o: v.tr(`order_${s.order}`) }), r.w, wide ? v.tr('dCount', { k: done.length, n: s.path.length }) : '');
  const bottom = footer(v, r, walkMessage(v, s));
  const lw = wide ? 480 : r.w - 16;
  const outY = 34;
  heading(v, v.tr('dOut'), 8, outY + 9);
  valueRow(
    v,
    { x: 8, y: outY + 15, w: lw },
    s.path.map((_, i) => ({ label: done[i] === undefined ? '' : at(s.tree, done[i])!.label, color: done[i] === undefined ? undefined : okColor(v), open: done[i] === undefined })),
    44,
  );
  const codeH = 124;
  const top = outY + 54;
  const treeH = bottom - top - (wide ? 0 : codeH + 8);
  drawTree(v, { x: 8, y: top, w: lw, h: treeH }, s.tree, {
    room: 7,
    look: (p) => {
      const i = done.indexOf(p);
      const x = at(s.tree, p)!.label;
      return {
        color: i >= 0 ? okColor(v) : s.wrong === p ? badColor(v) : undefined,
        thick: s.wrong === p || (i >= 0 && i === done.length - 1),
        badge: i >= 0 ? String(i + 1) : undefined,
        tap: s.hidden || over || s.bad ? undefined : { id: `d-${p}`, label: v.tr('dTap', { x }) },
      };
    },
  });
  const code = codeIn(WALK[s.order], v.lang);
  if (!wide) {
    codeBox(v, { x: 8, y: bottom - codeH, w: lw, maxH: codeH }, code, done.length ? PRINT_LINE[s.order] : 0);
    return;
  }
  const x = lw + 24;
  const w = r.w - x - 8;
  const h = codeBox(v, { x, y: 34, w, maxH: 130 }, code, done.length ? PRINT_LINE[s.order] : 0);
  let y = 34 + h + 10;
  drawTile(v, { x, y, w, h: 130 }, s.kind === 'rechnung' ? 'taschenrechner' : TILE[s.order]);
  y += 138;
  paragraph(v, v.tr(`dStory_${s.kind}_${s.order}`), x, y, w, { size: 13, maxLines: Math.floor((bottom - y) / 18) });
}
