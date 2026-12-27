/** Ansicht „Minimax“: kleiner Zahlenbaum Schritt für Schritt, mit Alpha-Beta. */
import type { Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, mainColor, okColor, paragraph, titleRow, type Message, type Tv, type View } from './common';
import { isMax, leavesSeen, miniSteps, type MiniNode, type MiniStep } from './model';
import { drawTile } from './tiles';
import { drawTree, type DrawNode } from './tree-draw';

export interface MiniState {
  tree: MiniNode;
  width: number;
  depth: number;
  /** Alpha-Beta abschneiden. */
  prune: boolean;
  /** Gezeigte Schritte. */
  step: number;
  hidden: boolean;
  /** „Weiter“ wurde verdeckt gedrückt. */
  blocked?: boolean;
  /** Eigene Blattwerte sind eingetragen, passen aber nicht. */
  badLeaves?: boolean;
}
export const stepsOf = (s: Pick<MiniState, 'tree' | 'prune'>): MiniStep[] => miniSteps(s.tree, s.prune);
export const clampStep = (s: Pick<MiniState, 'tree' | 'prune' | 'step'>): number => Math.max(0, Math.min(stepsOf(s).length, Math.round(s.step)));
export const leavesTotal = (s: Pick<MiniState, 'width' | 'depth'>): number => s.width ** s.depth;

export function miniMessage(v: Tv, s: MiniState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.badLeaves && (s.hidden || clampStep(s) === 0)) return { text: v.tr('miniLeavesBad', { n: leavesTotal(s) }), tone: 'no' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const steps = stepsOf(s);
  const i = clampStep(s);
  if (i === 0) return { text: v.tr(s.prune ? 'miniStartAb' : 'miniStart'), tone: 'info' };
  const step = steps[i - 1]!;
  if (step.kind === 'leaf') return { text: v.tr('miniLeaf', { x: step.value }), tone: 'info' };
  if (step.kind === 'cut') return { text: v.tr(step.max ? 'miniCutMax' : 'miniCutMin', { h: step.have, b: step.bound }), tone: 'no' };
  const done = i === steps.length;
  const t = v.tr(step.max ? 'miniMax' : 'miniMin', { list: step.from.join(', '), x: step.value });
  return { text: done ? `${t} ${v.tr('miniDone', { x: step.value, k: leavesSeen(steps), n: leavesTotal(s) })}` : t, tone: done ? 'ok' : 'info' };
}

export function miniDrawTree(s: MiniState, colors: { max: string; min: string; done: string; cut: string }): DrawNode {
  const steps = stepsOf(s).slice(0, s.hidden ? 0 : clampStep(s));
  const value = new Map<string, number>();
  const cut = new Set<string>();
  for (const st of steps) {
    if (st.kind === 'cut') cut.add(st.path);
    else value.set(st.path, st.value);
  }
  const now = steps[steps.length - 1]?.path;
  const go = (node: MiniNode, gone: boolean): DrawNode => {
    const off = gone || cut.has(node.path);
    const known = value.get(node.path);
    const leaf = node.leaf !== null;
    return {
      id: node.path || 'r',
      label: cut.has(node.path) ? '✂' : leaf ? String(node.leaf) : known === undefined ? '?' : String(known),
      color: leaf ? (known === undefined ? undefined : colors.done) : isMax(node.depth) ? colors.max : colors.min,
      dashed: !leaf && !isMax(node.depth),
      faded: off,
      cut: off,
      thick: node.path === now,
      children: node.children.map((c) => go(c, off)),
    };
  };
  return go(s.tree, false);
}

export function drawMini(v: View, r: Rect, s: MiniState): void {
  titleRow(v, v.tr('miniTitle'), r.w);
  const m = miniMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const area: Rect = { x: 8, y: 32, w: r.w - 16, h: r.h - 32 - bh - 16 };
  let y = area.y;
  const order = Array.from({ length: s.depth }, (_, d) => (isMax(d) ? 'MAX' : 'MIN')).join(', ');
  y += paragraph(v, v.tr(v.compact ? 'miniOrderAcross' : 'miniOrderDown', { list: order }), area.x, y, area.w, { size: v.compact ? 13 : 14, weight: 700 }) + 2;
  y += paragraph(v, v.tr('miniLegend'), area.x, y, area.w, { size: 12.5, color: v.th.muted }) + 2;
  if (!s.hidden) {
    const seen = leavesSeen(stepsOf(s).slice(0, clampStep(s)));
    y += paragraph(v, v.tr('miniCount', { k: seen, n: leavesTotal(s) }), area.x, y, area.w, { size: 13, weight: 600, color: mainColor(v) }) + 6;
  }
  const h = area.y + area.h - y;
  const tree = miniDrawTree(s, { max: mainColor(v), min: badColor(v), done: okColor(v), cut: badColor(v) });
  if (v.compact) drawTree(v, { x: area.x, y, w: area.w, h: Math.min(h, leavesTotal(s) * 40 + 20) }, tree);
  else drawTree(v, { x: area.x, y, w: area.w, h: Math.min(h, (s.depth + 1) * 92) }, tree);
  const used = v.compact ? Math.min(h, leavesTotal(s) * 40 + 20) : Math.min(h, (s.depth + 1) * 92);
  if (h - used > 80) drawTile(v, { x: area.x, y: y + used + 4, w: Math.min(area.w, 340), h: Math.min(180, h - used - 4) }, 'weggabelung', v.tr('capForkMini'));
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
