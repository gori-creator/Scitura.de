/** Ansicht „Elementbaum“: Welches Element steckt in welchem? */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { drawCode } from './code';
import { DOCS, elementAt, type DocView } from './data';
import { childElements, depthOf, ownText, type ElementNode } from './dom';
import { box, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { tagText } from './scene-struct';

export interface TreeState extends DocView {
  hidden: boolean;
}
export interface Family {
  parent: ElementNode | null;
  children: ElementNode[];
  siblings: ElementNode[];
}
export function familyOf(e: ElementNode): Family {
  return { parent: e.parent, children: childElements(e), siblings: e.parent ? childElements(e.parent).filter((q) => q !== e) : [] };
}
export function treeMessage(v: Tv, s: TreeState): Message {
  const e = s.els[s.sel]!;
  if (s.hidden) return { text: v.tr('bAsk', { t: tagText(e), n: e.line + 1 }), tone: 'info' };
  const f = familyOf(e);
  if (!f.parent) return { text: v.tr('bRoot', { t: tagText(e), k: f.children.length }), tone: 'info' };
  return { text: v.tr('bNode', { t: tagText(e), p: tagText(f.parent), k: f.children.length, g: f.siblings.length }), tone: 'info' };
}
export interface Spot {
  el: ElementNode;
  /** Platz von links: Blätter bekommen je eine Spalte, Eltern stehen mittig darüber. */
  col: number;
  depth: number;
}
/** Baum anordnen; gibt die Knoten und die Zahl der Blätter zurück. */
export function arrange(root: ElementNode): { spots: Spot[]; leaves: number; depth: number } {
  const spots: Spot[] = [];
  let leaves = 0;
  let deepest = 0;
  const visit = (e: ElementNode, depth: number): number => {
    deepest = Math.max(deepest, depth);
    const spot: Spot = { el: e, col: 0, depth };
    spots.push(spot);
    const kids = childElements(e).map((c) => visit(c, depth + 1));
    spot.col = kids.length ? (kids[0]! + kids.at(-1)!) / 2 : leaves++;
    return spot.col;
  };
  visit(root, 0);
  return { spots, leaves, depth: deepest };
}
const short = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
/** Farbe und Rolle eines Knotens gegenüber dem gewählten. */
function roleIn(v: View, e: ElementNode, sel: ElementNode, f: Family): { color: string; name: string; active: boolean } {
  if (e === sel) return { color: mainColor(v), name: '', active: true };
  if (e === f.parent) return { color: warmColor(v), name: v.tr('bParent'), active: true };
  if (f.children.includes(e)) return { color: okColor(v), name: v.tr('bChild'), active: true };
  return { color: v.th.muted, name: '', active: false };
}
export function drawTree(v: View, r: Rect, s: TreeState): void {
  titleRow(v, v.tr('bTitle'), r.w, DOCS[s.id].name[v.lang]);
  const end = footer(v, r, treeMessage(v, s));
  const wide = !v.compact;
  const e = s.els[s.sel]!;
  if (s.hidden) {
    const rowH = wide ? 34 : 32;
    drawCode(v, { x: 8, y: 44, w: wide ? 420 : r.w - 16, h: 0 }, rowH, { lines: s.lines, kind: 'html', from: e.line, tap: (i) => `e${elementAt(s.els, i) + 1}` });
    if (wide) text(v, '?', 600, (44 + end) / 2, { size: 60, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  if (wide) drawNodes(v, { x: 8, y: 38, w: r.w - 16, h: end - 38 }, s, e);
  else drawList(v, { x: 8, y: 34, w: r.w - 16, h: end - 34 }, s, e);
}
/** Breit: Baum mit der Wurzel oben. */
function drawNodes(v: View, r: Rect, s: TreeState, sel: ElementNode): void {
  const { spots, leaves, depth } = arrange(s.dom.root);
  const f = familyOf(sel);
  const w = Math.min(120, r.w / leaves - 10);
  const h = 46;
  const step = (r.h - h - 26) / Math.max(1, depth);
  const colW = r.w / leaves;
  const at = (q: Spot): Rect => ({ x: r.x + (q.col + 0.5) * colW - w / 2, y: r.y + 14 + q.depth * step, w, h });
  const g = v.g;
  g.save();
  for (const q of spots) {
    if (!q.el.parent) continue;
    const a = at(spots.find((p) => p.el === q.el.parent)!);
    const b = at(q);
    const near = q.el === sel || q.el.parent === sel;
    g.strokeStyle = near ? mainColor(v) : withAlpha(v.th.text, 0.35);
    g.lineWidth = near ? 2.6 : 1.4;
    g.beginPath();
    g.moveTo(a.x + a.w / 2, a.y + a.h);
    g.lineTo(b.x + b.w / 2, b.y);
    g.stroke();
  }
  g.restore();
  spots.forEach((q) => {
    const b = at(q);
    const role = roleIn(v, q.el, sel, f);
    box(v, b, role.color, { active: role.active, fill: role.active ? 0.2 : 0.05 });
    text(v, q.el.tag, b.x + b.w / 2, b.y + 16, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle' });
    const own = ownText(q.el) || (q.el.tag === 'img' ? (q.el.attrs.src ?? '') : '');
    if (own) {
      let n = own.length;
      while (n > 3 && measure(v, short(own, n), 11.5) > b.w - 8) n--;
      text(v, short(own, n), b.x + b.w / 2, b.y + 34, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
    }
    if (role.name) {
      // Heller Grund, damit die Linie nicht durch das Wort läuft
      const nw = measure(v, role.name, 11.5, 700) + 8;
      g.save();
      g.fillStyle = v.th.bg;
      g.fillRect(b.x + b.w / 2 - nw / 2, b.y - 16, nw, 14);
      g.restore();
    }
    if (role.name) text(v, role.name, b.x + b.w / 2, b.y - 8, { size: 11.5, weight: 700, align: 'center', base: 'middle', color: role.color });
    const i = s.els.indexOf(q.el);
    v.hit(`e${i + 1}`, b, v.tr('labNode', { n: i + 1, t: tagText(q.el) }));
  });
}
/** Schmal: eingerückte Liste, jede Zeile ein Element. */
function drawList(v: View, r: Rect, s: TreeState, sel: ElementNode): void {
  const f = familyOf(sel);
  const rowH = Math.min(48, r.h / s.els.length);
  const indent = 26;
  const g = v.g;
  const mid = (i: number) => r.y + i * rowH + rowH / 2;
  s.els.forEach((e, i) => {
    const x = r.x + depthOf(e) * indent;
    if (e.parent) {
      const p = s.els.indexOf(e.parent);
      g.save();
      const near = e === sel || e.parent === sel;
      g.strokeStyle = near ? mainColor(v) : withAlpha(v.th.text, 0.35);
      g.lineWidth = near ? 2.4 : 1.3;
      g.beginPath();
      g.moveTo(x - indent + 12, mid(p) + rowH / 2 - 4);
      g.lineTo(x - indent + 12, mid(i));
      g.lineTo(x, mid(i));
      g.stroke();
      g.restore();
    }
    const role = roleIn(v, e, sel, f);
    const b: Rect = { x, y: r.y + i * rowH + 3, w: r.x + r.w - x, h: rowH - 6 };
    box(v, b, role.color, { active: role.active, fill: role.active ? 0.2 : 0.05 });
    text(v, e.tag, b.x + 10, mid(i) + 1, { size: 14, weight: 700, mono: true, base: 'middle' });
    const from = b.x + 18 + measure(v, e.tag, 14, 700, true);
    const nameW = role.name ? measure(v, role.name, 12, 700) + 14 : 0;
    if (role.name) text(v, role.name, b.x + b.w - 8, mid(i) + 1, { size: 12, weight: 700, align: 'right', base: 'middle', color: role.color });
    const own = ownText(e) || (e.tag === 'img' ? (e.attrs.src ?? '') : '');
    let n = own.length;
    while (n > 3 && measure(v, short(own, n), 12) > b.x + b.w - from - nameW - 6) n--;
    if (own) text(v, short(own, n), from, mid(i) + 1, { size: 12, base: 'middle', color: v.th.muted });
    v.hit(`e${i + 1}`, { x: r.x, y: r.y + i * rowH, w: r.w, h: rowH }, v.tr('labNode', { n: i + 1, t: tagText(e) }));
  });
}
