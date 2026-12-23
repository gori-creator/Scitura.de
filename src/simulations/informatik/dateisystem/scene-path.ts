/** Ansicht „Pfade“: Start und Ziel im Baum, absoluter und relativer Pfad, Weg Schritt für Schritt. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { absolutePath, folderOf, nodeOr, relativePath, route, type Node, type Tree } from './fs';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { pathBox, pathLine } from './scene-tree';
import { drawTile } from './tiles';
import { drawTree, type Mark } from './tree-view';

export interface PathView {
  tree: Tree;
  /** Startordner. */
  from: Node;
  to: Node;
  hidden: boolean;
}
/** Beide Kürzel dürfen aus alten Links stammen; der Start ist immer ein Ordner. */
export function pathView(tree: Tree, from: string, to: string): Omit<PathView, 'hidden'> {
  return { tree, from: nodeOr(tree, folderOf(tree, from)), to: nodeOr(tree, to) };
}
/** Der Weg in Worten, zum Beispiel „2 nach oben, 4 nach unten“. */
export function wayText(tv: Tv, s: Pick<PathView, 'tree' | 'from' | 'to'>): string {
  const { up, down } = route(s.tree, s.from.id, s.to.id);
  return tv.tr('pWay', { u: up.length, d: down.length });
}
export function pathMessage(tv: Tv, s: PathView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('pHidden', { a: s.from.name[lang], b: s.to.name[lang] }), tone: 'info' };
  const { up, down, top } = route(s.tree, s.from.id, s.to.id);
  if (!up.length && !down.length) return { text: tr('pHere'), tone: 'info' };
  if (!up.length) return { text: tr('pDown', { d: down.length }), tone: 'info' };
  return { text: tr(down.length ? 'pBoth' : 'pUp', { u: up.length, o: top.name[lang], d: down.length }), tone: 'info' };
}
export function drawPath(v: View, r: Rect, s: PathView): void {
  const { tr, lang } = v;
  const { tree, from, to } = s;
  const wide = !v.compact;
  titleRow(v, tr('pTitle'), r.w, s.hidden ? '' : wayText(v, s));
  const bottom = footer(v, r, pathMessage(v, s));
  const infoH = wide ? 0 : 50;
  const area: Rect = { x: 12, y: 36, w: wide ? 450 : r.w - 20, h: Math.max(60, bottom - 36 - infoH) };
  const { up, down } = route(tree, from.id, to.id);
  const marks = new Map<string, Mark>([
    [from.id, { color: warmColor(v), tag: `${tr('tagStart')} ` }],
    [to.id, { color: okColor(v), tag: `${tr('tagGoal')} ` }],
  ]);
  if (from.id === to.id) marks.set(to.id, { color: okColor(v), tag: `${tr('tagBoth')} ` });
  const edges = new Map<string, string>();
  if (!s.hidden) {
    // Aufwärts und abwärts in zwei Farben; die Zahl der Schritte steht oben rechts
    up.forEach((n) => edges.set(n.id, badColor(v)));
    down.forEach((n) => edges.set(n.id, mainColor(v)));
  }
  drawTree(v, tree, area, { marks, edges, hit: 'n' });
  const x = wide ? area.x + area.w + 18 : 8;
  const w = r.w - 8 - x;
  const show = (p: string) => (s.hidden ? '?' : p);
  const abs = show(absolutePath(tree, to.id, lang));
  const rel = show(relativePath(tree, from.id, to.id, lang));
  if (!wide) {
    pathLine(v, x, bottom - infoH + 16, w, tr('tShort'), abs);
    pathLine(v, x, bottom - infoH + 38, w, tr('pShort'), rel);
    return;
  }
  let y = 40;
  heading(v, tr('pAbs'), x, y + 11);
  y += 17;
  y += pathBox(v, x, y, w, abs) + 12;
  heading(v, tr('pRel', { a: from.name[lang] }), x, y + 11);
  y += 17;
  y += pathBox(v, x, y, w, rel) + 12;
  y += paragraph(v, tr('pRule'), x, y, w, { size: 13, color: v.th.muted, maxLines: 7 }) + 12;
  if (bottom - y > 70) drawTile(v, { x, y, w, h: bottom - y }, 'wegweiser', tr('picWegweiser'));
}
