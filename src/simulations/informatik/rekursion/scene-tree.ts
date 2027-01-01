/** Ansicht „Aufrufbaum“: wer ruft wen auf, was wird doppelt berechnet, was spart Merken? */
import { withAlpha, type Rect } from '../../../sim-core';
import { countCalls, drawCallTree, layoutTree, repr, type CallNode, type CallTrace } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { fibCalls } from './model';
import { codeBox, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import type { TreeProgram } from './programs';
import { drawTile } from './tiles';

export interface TreeState {
  program: TreeProgram;
  n: number;
  m: number;
  memo: boolean;
  trace: CallTrace;
  at: number;
  /** Angetippter Aufruf (Text), alle gleichen werden hervorgehoben. */
  pick: string;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
/** Knoten, die bis zu diesem Schritt begonnen haben. */
export const seenNodes = (s: Pick<TreeState, 'trace' | 'at'>): CallNode[] => s.trace.nodes.filter((n) => n.opened <= s.at);
/** Aufrufe, deren Text schon einmal vorkam. */
export const repeated = (nodes: readonly CallNode[]): number => nodes.length - countCalls(nodes).size;

export function treeMessage(v: Tv, s: TreeState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const step = s.trace.steps[s.at]!;
  const node = s.trace.nodes[step.node];
  if (step.k === 'start') return { text: v.tr('bStart'), tone: 'info' };
  if (step.k === 'call') return { text: v.tr('bCall', { c: node!.label, n: step.node + 1 }), tone: 'info' };
  if (step.k === 'return') return { text: v.tr('bReturn', { c: node!.label, r: repr(node!.value ?? null) }), tone: 'info' };
  const all = s.trace.nodes.length;
  const twice = repeated(s.trace.nodes);
  if (s.program.id === 'kette') return { text: v.tr('bChain', { n: all }), tone: 'ok' };
  if (s.memo) return { text: v.tr('bMemo', { n: all }), tone: 'ok' };
  return twice ? { text: v.tr('bTwice', { n: all, k: twice }), tone: 'no' } : { text: v.tr('bNone', { n: all }), tone: 'ok' };
}

export function drawTree(v: View, r: Rect, s: TreeState): void {
  const wide = !v.compact;
  titleRow(v, `${wide ? `${v.tr('bTitle')}: ` : ''}${s.program.label[v.lang]}`, r.w, s.hidden ? '' : v.tr('stepOf', { k: s.at, n: s.trace.steps.length - 1 }));
  const bottom = footer(v, r, treeMessage(v, s));
  const seen = s.hidden ? s.trace.nodes.slice(0, 1) : seenNodes(s);
  const counts = countCalls(seen);
  const step = s.trace.steps[s.at]!;
  const open = new Set(step.stack);
  const firsts = new Set<string>();
  const first = new Set<number>();
  for (const n of seen) {
    if (!firsts.has(n.label)) first.add(n.id);
    firsts.add(n.label);
  }
  const long = s.memo && s.program.id === 'wege';
  const treeH = wide ? (long ? 190 : 224) : long ? 244 : 264;
  const box: Rect = { x: 8, y: 34, w: r.w - 16, h: treeH };
  const shown = new Set(seen.map((n) => n.id));
  const boxes = drawCallTree(v.g, v.th, box, s.trace.nodes, layoutTree(s.trace.nodes), (id) => {
    if (!shown.has(id)) return null;
    const n = s.trace.nodes[id]!;
    const args = n.args.map(repr).join(',');
    const again = !first.has(id);
    const picked = s.pick === n.label;
    return {
      labels: [n.label, args],
      value: s.hidden || n.value === undefined || n.closed > s.at ? undefined : repr(n.value),
      color: picked ? okColor(v) : again ? warmColor(v) : mainColor(v),
      active: picked || (step.k !== 'end' && id === step.node),
      waiting: open.has(id) && id !== step.node,
      strong: again || picked,
    };
  });
  for (const b of boxes) {
    const n = s.trace.nodes[b.id]!;
    // Mindestens fingergroß; bei Überschneidung zählt der nächste Aufruf
    const w = Math.max(b.w, 46);
    const h = Math.max(b.h + 16, 46);
    v.hit(`node-${b.id}`, { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h }, first.has(b.id) ? v.tr('bNode', { c: n.label, k: counts.get(n.label) ?? 1 }) : undefined);
  }
  let y = 34 + treeH + 4;
  // Legende
  const g = v.g;
  let lx = 8;
  for (const [key, col] of [
    ['bNew', mainColor(v)],
    ['bAgain', warmColor(v)],
  ] as const) {
    g.save();
    g.fillStyle = withAlpha(col, key === 'bAgain' ? 0.45 : 0.15);
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.beginPath();
    g.rect(lx, y + 2, 13, 11);
    g.fill();
    g.stroke();
    g.restore();
    const label = v.tr(key);
    text(v, label, lx + 18, y + 12, { size: 12 });
    lx += 18 + label.length * 6.6 + 18;
  }
  if (s.pick && counts.has(s.pick) && !s.hidden) text(v, v.tr('bPicked', { c: s.pick, k: counts.get(s.pick)! }), r.w - 8, y + 12, { size: 12.5, weight: 700, align: 'right', color: okColor(v) });
  y += 20;
  const items = [
    { label: v.tr('calls'), value: s.hidden ? '?' : v.fmt.num(seen.length) },
    { label: v.tr('bRepeats'), value: s.hidden ? '?' : v.fmt.num(repeated(seen)), color: !s.hidden && repeated(seen) ? warmColor(v) : undefined },
    { label: v.tr('bOpen'), value: s.hidden ? '?' : v.fmt.num(step.stack.length) },
  ];
  if (!wide) {
    stats(v, { x: 8, y, w: r.w - 16, h: 48 }, items);
    y += 54;
    if (bottom - y > 60) codeBox(v, { x: 8, y, w: r.w - 16, maxH: bottom - y }, s.program.source(s.n, s.m, s.memo), s.hidden ? 0 : step.line);
    return;
  }
  const cw = 356;
  codeBox(v, { x: 8, y, w: cw, maxH: bottom - y }, s.program.source(s.n, s.m, s.memo), s.hidden ? 0 : step.line);
  const x = cw + 20;
  const w = r.w - x - 8;
  stats(v, { x, y, w, h: 50 }, items);
  const ty = y + 58;
  if (s.program.id === 'fib') drawGrowth(v, { x, y: ty, w: w - 88, h: bottom - ty }, s);
  else paragraph(v, s.program.idea[v.lang], x, ty, w - 88, { size: 13, maxLines: 4 });
  drawTile(v, { x: r.w - 84, y: ty, w: 76, h: bottom - ty }, s.program.id === 'wege' ? 'gitter' : s.program.id === 'kette' ? 'matroschka' : s.memo ? 'notizen' : 'kaninchen');
}

/** Wie stark wächst die Zahl der Aufrufe von fib(n)? */
function drawGrowth(v: View, r: Rect, s: TreeState): void {
  const cols = [10, 20, 30];
  // Die letzte Spalte braucht den meisten Platz (siebenstellige Zahlen)
  const x = (i: number) => r.x + r.w * [0.5, 0.72, 1][i]!;
  text(v, 'fib(n)', r.x, r.y + 12, { size: 12, mono: true, color: v.th.muted });
  cols.forEach((n, i) => text(v, `n = ${n}`, x(i), r.y + 12, { size: 12, align: 'right', color: v.th.muted }));
  for (const [k, memo] of [false, true].entries()) {
    const y = r.y + 31 + k * 19;
    text(v, v.tr(memo ? 'bWith' : 'bWithout'), r.x, y, { size: 12, weight: s.memo === memo ? 700 : 400 });
    cols.forEach((n, i) => text(v, s.hidden ? '?' : v.fmt.num(fibCalls(n, memo)), x(i), y, { size: 12, align: 'right', weight: s.memo === memo ? 700 : 400 }));
  }
}
