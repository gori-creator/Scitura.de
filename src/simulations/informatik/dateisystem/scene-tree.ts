/** Ansicht „Ordnerbaum“: Ordner öffnen, Eintrag wählen; Pfad, Tiefe und Inhalt ablesen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, paragraph, text, wrap, type View } from './common';
import { absolutePath, below, chain, childrenOf, count, depthOf, endingOf, folderOf, nodeOr, ROOT, type Node, type Tree, type TreeId } from './fs';
import { footer, mainColor, panel, titleRow, valueRows, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { drawTree, nodeIcon, type Mark } from './tree-view';

export interface TreeView {
  id: TreeId;
  tree: Tree;
  node: Node;
  /** Liste mit Einrückung oder Baum mit Ästen. */
  shape: 'liste' | 'baum';
  hidden: boolean;
}
/** Sichtbare Zeilen der Liste: Nur die Ordner auf dem Weg zum gewählten Eintrag sind offen. */
export function openRows(t: Tree, selected: string): { node: Node; depth: number; open: boolean }[] {
  const open = new Set(chain(t, folderOf(t, selected)).map((n) => n.id));
  const rows = (n: Node): { node: Node; depth: number; open: boolean }[] => [{ node: n, depth: depthOf(t, n.id), open: open.has(n.id) }, ...(open.has(n.id) ? childrenOf(t, n.id).flatMap(rows) : [])];
  return rows(nodeOr(t, ROOT));
}
/** Text zum Inhalt eines Ordners, zum Beispiel „1 Ordner, 2 Dateien“. */
export const contentText = (tv: Tv, list: readonly Node[]): string => {
  const c = count(list);
  if (!c.folders && !c.files) return tv.tr('tEmpty');
  return [c.folders ? tv.tr('tFolders', { a: c.folders }) : '', c.files ? tv.tr('tFiles', { b: c.files }) : ''].filter(Boolean).join(', ');
};
export function treeMessage(tv: Tv, s: TreeView): Message {
  const { tr, lang } = tv;
  const { node, tree } = s;
  const n = node.name[lang];
  if (s.hidden) return { text: tr('tHidden', { n }), tone: 'info' };
  if (node.id === ROOT) return { text: tr('tRoot'), tone: 'info' };
  if (node.folder) return { text: tr('tFolder', { n, c: contentText(tv, childrenOf(tree, node.id)) }), tone: 'info' };
  return { text: tr('tFile', { n, o: nodeOr(tree, node.parent!).name[lang] }), tone: 'info' };
}

function drawList(v: View, r: Rect, s: TreeView, rowH: number): void {
  const g = v.g;
  openRows(s.tree, s.node.id).forEach(({ node, depth, open }, i) => {
    const y = r.y + i * rowH;
    const x = r.x + 8 + depth * (v.compact ? 20 : 24);
    const row: Rect = { x: r.x, y, w: r.w, h: rowH };
    if (node.id === s.node.id) {
      g.save();
      roundRect(g, row.x + 2, row.y + 1, row.w - 4, row.h - 2, 7);
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.14);
      g.fill();
      g.strokeStyle = mainColor(v);
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    const mid = y + rowH / 2;
    if (node.folder) text(v, open ? '▾' : '▸', x, mid, { size: 14, base: 'middle', color: v.th.muted });
    nodeIcon(v, node, x + 14, mid - 9, 18, open);
    text(v, node.name[v.lang], x + 40, mid, { size: 14, weight: node.id === s.node.id ? 700 : 500, base: 'middle' });
    v.hit(`n${node.id}`, row, v.tr(node.folder ? 'labFolder' : 'labFile', { n: node.name[v.lang] }));
  });
}
/** Pfad in fester Schriftbreite auf hellem Grund; gibt die Höhe zurück. */
export function pathBox(v: View, x: number, y: number, w: number, s: string, big = 14): number {
  let size = big;
  // Lange Pfade erst kleiner schreiben, dann umbrechen
  while (size > 11 && measure(v, s, size, 700, true) > w - 20) size -= 0.5;
  const lines = wrap(v, s, w - 20, size, 700, true).length;
  const h = Math.round(size * 1.4) * lines + 12;
  panel(v, { x, y, w, h });
  paragraph(v, s, x + 10, y + 5, w - 20, { size, weight: 700, mono: true });
  return h;
}

/** Knappe Zeile: links die Bezeichnung, rechts der Wert in fester Schriftbreite. */
export function pathLine(v: View, x: number, y: number, w: number, label: string, value: string, color = v.th.text): void {
  text(v, label, x, y, { size: 12.5, color: v.th.muted, base: 'middle' });
  const room = w - measure(v, label, 12.5) - 10;
  let size = 13;
  while (size > 11 && measure(v, value, size, 700, true) > room) size -= 0.5;
  text(v, value, x + w, y, { size, weight: 700, mono: true, align: 'right', base: 'middle', color });
}

export function drawFolders(v: View, r: Rect, s: TreeView): void {
  const { tr, lang } = v;
  const { node, tree } = s;
  const wide = !v.compact;
  titleRow(v, tr('tTitle'), r.w, contentText(v, below(tree, ROOT)));
  const bottom = footer(v, r, treeMessage(v, s));
  const top = 36;
  const infoH = wide ? 0 : 50;
  const left: Rect = { x: 8, y: top, w: wide ? 440 : r.w - 16, h: Math.max(60, bottom - top - infoH) };
  if (s.shape === 'baum') {
    const marks = new Map<string, Mark>([[node.id, { color: mainColor(v) }]]);
    const edges = new Map(chain(tree, node.id).map((n) => [n.id, mainColor(v)] as const));
    drawTree(v, tree, { ...left, x: left.x + 4, w: left.w - 8 }, { marks, edges, hit: 'n' });
  } else {
    const rows = openRows(tree, node.id).length;
    drawList(v, left, s, Math.max(1, Math.min(wide ? 40 : 46, left.h / rows)));
  }
  const show = (x: string) => (s.hidden ? '?' : x);
  const path = show(absolutePath(tree, node.id, lang));
  const x = wide ? left.x + left.w + 20 : 8;
  const w = r.w - 8 - x;
  if (!wide) {
    // Auf dem Handy zwei knappe Zeilen, damit die Zeilen im Baum groß genug zum Tippen bleiben
    pathLine(v, x, bottom - infoH + 16, w, tr('tShort'), path);
    pathLine(v, x, bottom - infoH + 38, w, tr('tDepth'), show(String(depthOf(tree, node.id))));
    return;
  }
  let y = 40;
  heading(v, tr('tPath'), x, y + 11);
  y += 18;
  y += pathBox(v, x, y, w, path) + 6;
  const rows: [string, string][] = [[tr('tDepth'), show(String(depthOf(tree, node.id)))], node.folder ? [tr('tInside'), show(contentText(v, childrenOf(tree, node.id)))] : [tr('tEnding'), show(`.${endingOf(node.name[lang])}`)]];
  if (node.folder) rows.push([tr('tAll'), show(contentText(v, below(tree, node.id)))]);
  y += valueRows(v, { x, y, w, h: 0 }, rows, 24) + 12;
  y += paragraph(v, tr('tRule'), x, y, w, { size: 13, color: v.th.muted, maxLines: 5 }) + 10;
  if (bottom - y < 70) return;
  const area: Rect = { x, y, w, h: bottom - y };
  // Von einer Datei zeigt die Kachel den Inhalt
  if (s.id === 'schule' && node.id === 'h') drawTile(v, area, 'hund', tr('picInhalt', { n: node.name[lang] }));
  else drawTile(v, area, node.folder ? 'schrank' : 'mappe', tr(node.folder ? 'picSchrank' : 'picMappe'));
}
