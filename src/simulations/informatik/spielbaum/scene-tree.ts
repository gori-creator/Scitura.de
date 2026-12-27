/** Ansicht „Spielbaum“: NIM-Baum aufklappen, von unten bewerten, zusammenfassen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { nimMoves, nimTree, nimTreeCounts, nimWinning, type GameNode, type NimRules } from './model';
import { drawTile } from './tiles';
import { drawTree, type DrawNode } from './tree-draw';

export interface TreeState {
  n: number;
  rules: NimRules;
  /** Ganze Ebenen aufgeklappt. */
  levels: number;
  /** Einzeln umgeschaltete Knoten (Wege, `0` ist die Wurzel). */
  toggled: ReadonlySet<string>;
  /** Bewertet bis zu dieser Stufe (0 gar nicht, n + 1 alles). */
  stage: number;
  merged: boolean;
  hidden: boolean;
  /** „Nächste Stufe bewerten“ wurde verdeckt gedrückt. */
  blocked?: boolean;
}
export const nodeKey = (path: string): string => path || '0';
export const isOpen = (s: Pick<TreeState, 'levels' | 'toggled'>, node: GameNode): boolean => node.depth < s.levels !== s.toggled.has(nodeKey(node.path));
/** Wert steht fest, wenn die Stufe bis zur Restzahl reicht. */
export const isRated = (s: Pick<TreeState, 'stage' | 'hidden'>, rest: number): boolean => !s.hidden && rest < s.stage;

/** Sichtbare Knoten: Kinder nur unter aufgeklappten. */
export function visibleTree(s: TreeState, v: Tv): DrawNode {
  const colors = { ok: '', no: '' };
  const go = (node: GameNode): DrawNode => {
    const open = node.children.length > 0 && isOpen(s, node);
    const rated = isRated(s, node.rest);
    const win = nimWinning(node.rest, s.rules);
    return {
      id: nodeKey(node.path),
      label: rated ? `${node.rest}${v.tr(win ? 'letterWin' : 'letterLose')}` : String(node.rest),
      color: rated ? (win ? colors.ok : colors.no) : undefined,
      dashed: rated && !win,
      thick: node.children.length > 0 && !open,
      tap: node.children.length ? { id: `node-${nodeKey(node.path)}`, label: v.tr(open ? 'treeClose' : 'treeOpen', { n: node.rest }) } : undefined,
      children: open ? node.children.map(go) : [],
    };
  };
  return go(nimTree(s.n, s.rules.max));
}
function paint(node: DrawNode, ok: string, no: string): void {
  if (node.color !== undefined) node.color = node.dashed ? no : ok;
  node.children.forEach((c) => paint(c, ok, no));
}
export const shownNodes = (node: DrawNode): number => 1 + node.children.reduce((a, c) => a + shownNodes(c), 0);

export function treeMessage(v: Tv, s: TreeState): Message {
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'guess'), tone: 'info' };
  const c = nimTreeCounts(s.n, s.rules.max);
  if (s.merged) return { text: v.tr('treeMerged', { p: c.positions, k: c.nodes }), tone: 'ok' };
  if (s.stage > s.n) return { text: v.tr(nimWinning(s.n, s.rules) ? 'treeRootWin' : 'treeRootLose', { n: s.n }), tone: 'ok' };
  if (s.stage > 0) return { text: v.tr('treeStage', { r: s.stage - 1 }), tone: 'info' };
  return { text: v.tr('treeStart'), tone: 'info' };
}

/** Jede Stellung einmal: eine Reihe (schmal: Spalte) mit Bögen für die Züge. */
function drawMerged(v: View, r: Rect, s: TreeState): void {
  const g = v.g;
  const across = !v.compact;
  const total = s.n + 1;
  const step = (across ? r.w : r.h) / total;
  const size = Math.min(44, step * 0.62);
  const at = (i: number) => (across ? { x: r.x + (s.n - i + 0.5) * step, y: r.y + r.h * 0.62 } : { x: r.x + 34, y: r.y + (s.n - i + 0.5) * step });
  for (let i = 1; i <= s.n; i++)
    for (const k of nimMoves(i, s.rules)) {
      const a = at(i);
      const b = at(i - k);
      const col = v.th.series[[0, 3, 1][k - 1]!]!;
      g.save();
      g.strokeStyle = withAlpha(col, 0.85);
      g.lineWidth = k === 1 ? 1.6 : 2.2;
      g.setLineDash(k === 3 ? [6, 3] : []);
      g.beginPath();
      if (across) {
        g.moveTo(a.x, a.y - size / 2);
        g.quadraticCurveTo((a.x + b.x) / 2, a.y - size / 2 - (r.h * 0.34 * k) / s.rules.max - 8, b.x, b.y - size / 2);
      } else {
        g.moveTo(a.x + size / 2, a.y);
        g.quadraticCurveTo(a.x + size / 2 + Math.min(r.w - 80, 60 * k), (a.y + b.y) / 2, b.x + size / 2, b.y);
      }
      g.stroke();
      g.restore();
    }
  for (let i = s.n; i >= 0; i--) {
    const p = at(i);
    const rated = isRated(s, i);
    const win = nimWinning(i, s.rules);
    const col = rated ? (win ? okColor(v) : badColor(v)) : withAlpha(v.th.text, 0.55);
    g.save();
    roundRect(g, p.x - size / 2, p.y - size / 2, size, size, 8);
    g.fillStyle = v.th.bg;
    g.fill();
    if (rated) {
      g.fillStyle = withAlpha(col, 0.18);
      g.fill();
    }
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.setLineDash(rated && !win ? [4, 3] : []);
    g.stroke();
    g.restore();
    text(v, rated ? `${i}${v.tr(win ? 'letterWin' : 'letterLose')}` : String(i), p.x, p.y + 1, { size: 14, weight: 700, align: 'center', base: 'middle' });
  }
}

/** Die Züge der zusammengefassten Darstellung als Text, größte Stellung zuerst. */
export const moveList = (v: Tv, s: Pick<TreeState, 'n' | 'rules'>): string[] =>
  Array.from({ length: s.n }, (_, i) => s.n - i).map((i) => v.tr('treeFrom', { n: i, list: nimMoves(i, s.rules).map((k) => i - k).join(', ') }));

export function drawTreeScene(v: View, r: Rect, s: TreeState): void {
  titleRow(v, v.tr('treeTitle'), r.w);
  const m = treeMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const c = nimTreeCounts(s.n, s.rules.max);
  const root = visibleTree(s, v);
  paint(root, okColor(v), badColor(v));
  const area: Rect = { x: 8, y: 32, w: r.w - 16, h: r.h - 32 - bh - 16 };
  let y = area.y;
  y += paragraph(v, v.tr('treeHead', { n: s.n, m: s.rules.max }), area.x, y, area.w, { size: v.compact ? 13 : 14, weight: 700 }) + 2;
  y += paragraph(v, v.tr(s.merged ? 'treeArcs' : 'treeLegend'), area.x, y, area.w, { size: 12.5, color: v.th.muted }) + 2;
  const counts = s.hidden ? v.tr('guess') : v.tr(s.merged ? 'treeCountsMerged' : 'treeCounts', { a: shownNodes(root), k: c.nodes, l: c.leaves, p: c.positions });
  y += paragraph(v, counts, area.x, y, area.w, { size: 12.5, weight: 600, color: mainColor(v) }) + 6;
  const rest: Rect = { x: area.x, y, w: area.w, h: area.y + area.h - y };
  if (s.merged) {
    // Bögen kreuzen sich, deshalb nennt eine Liste dieselben Züge noch einmal
    const list = moveList(v, s);
    if (v.compact) {
      const h = Math.min(rest.h, (s.n + 1) * 66);
      drawMerged(v, { ...rest, w: rest.w * 0.55, h }, s);
      const x = rest.x + rest.w * 0.58;
      let ty = rest.y;
      for (const line of list) ty += paragraph(v, line, x, ty, rest.w * 0.42, { size: 13 }) + 6;
      drawTile(v, { x, y: ty + 4, w: rest.w * 0.42, h: Math.min(170, rest.y + rest.h - ty - 4) }, 'lupe', v.tr('capLens'));
    } else {
      const h = Math.min(250, rest.h * 0.6);
      drawMerged(v, { ...rest, h }, s);
      let ty = rest.y + h + 8;
      const cw = Math.min(230, rest.w / 3);
      const rows = Math.ceil(list.length / 2);
      list.forEach((line, i) => text(v, line, rest.x + Math.floor(i / rows) * cw, ty + 14 + (i % rows) * 20, { size: 13.5 }));
      drawTile(v, { x: rest.x + 2 * cw, y: ty, w: Math.min(280, rest.w - 2 * cw), h: Math.min(180, rest.y + rest.h - ty) }, 'lupe', v.tr('capLens'));
    }
  } else {
    // Kleine Bäume lassen Platz für ein Bild
    const small = shownNodes(root) <= 8;
    const h = small ? rest.h * (v.compact ? 0.66 : 0.7) : rest.h;
    drawTree(v, { ...rest, h }, root, { levels: small ? 2 : 0 });
    if (small) drawTile(v, { x: rest.x, y: rest.y + h + 4, w: Math.min(rest.w, 340), h: rest.h - h - 4 }, 'weggabelung', v.tr('capFork'));
  }
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
