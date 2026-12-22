/**
 * Ansichten „Merge Sort“ und „Quicksort“: oben der Baum der Teile, darunter der
 * Teil, an dem gerade gearbeitet wird, daneben das Programm mit aktiver Zeile.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { bracket, drawCell, hasTwins, itemLabel, type CellLook } from './cells';
import { heading, paragraph, text, type View } from './common';
import { MERGE_CODE, MERGE_SORT_CODE, quickCode, type Node, type PivotRule, type SortStep, type SortTrace } from './model';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface StepsState {
  algo: 'merge' | 'quick';
  rule: PivotRule;
  trace: SortTrace;
  at: number;
  hidden: boolean;
}

/** Schritt, der gezeigt wird; verdeckt bleibt der Anfang stehen. */
export const shownStep = (s: StepsState): SortStep => s.trace.steps[s.hidden ? 0 : s.at]!;

/* ---------------- Meldung ---------------- */
export function stepsMessage(v: Tv, s: StepsState): Message {
  const info = (key: string, vars: Record<string, string | number> = {}): Message => ({ text: v.tr(key, vars), tone: 'info' });
  if (s.hidden) return info('hiddenMsg');
  const st = shownStep(s);
  const twins = hasTwins(s.trace.input);
  const seg = st.nodes.find((n) => n.id === st.seg);
  const size = seg ? seg.hi - seg.lo + 1 : 0;
  const name = (i: number, list = st.f) => itemLabel(list[i]!, twins);
  if (st.kind === 'start') return s.trace.input.length ? info(s.algo === 'merge' ? 'mStart' : 'kStart', { n: s.trace.input.length }) : { text: v.tr('noInput'), tone: 'no' };
  if (st.kind === 'end') return { text: v.tr('sEnd', { k: s.trace.cmp }), tone: 'ok' };
  if (st.kind === 'open') return info('mOpen', { n: size, a: Math.ceil(size / 2), b: Math.floor(size / 2) });
  if (st.kind === 'single') return info(s.algo === 'merge' ? 'mSingle' : 'kSingle', { a: name(seg!.lo) });
  if (st.kind === 'written') return { text: v.tr('mWritten', { n: size }), tone: 'ok' };
  if (st.kind === 'take' || st.kind === 'rest') {
    const { mid, i, k, from, before } = st.merge!;
    const x = name(from, before);
    if (st.kind === 'rest') return info(from <= mid ? 'mRestLeft' : 'mRestRight', { a: x });
    return info(from <= mid ? 'mLeft' : 'mRight', { a: name(i, before), b: name(k, before) });
  }
  const p = st.part!;
  const pivot = name(st.kind === 'place' ? p.k : seg!.hi);
  if (st.kind === 'pivot') return info(p.m === seg!.hi ? 'kPivot' : 'kPivotSwap', { a: pivot, i: p.m });
  if (st.kind === 'place') return { text: v.tr('kPlace', { a: pivot, i: p.k }), tone: 'ok' };
  // Nach dem Tausch liegt der kleinere Wert direkt vor der Grenze
  return p.smaller ? info('kSmaller', { a: name(p.k - 1), p: pivot }) : info('kNot', { a: name(p.i), p: pivot });
}

/* ---------------- Baum der Teile ---------------- */
function nodeLook(v: View, s: StepsState, st: SortStep, n: Node, index: number): CellLook {
  const active = n.id === st.seg;
  if (s.algo === 'quick') {
    if (n.pivot === index && n.state === 'split') return { color: okColor(v), strong: true };
    if (n.state === 'done') return { color: okColor(v), strong: true };
    if (n.pivot === index) return { color: deepColor(v), strong: true };
    if (active && st.part && st.kind !== 'place') {
      if (index < st.part.k) return { color: mainColor(v) };
      if (index <= st.part.i) return { color: warmColor(v) };
    }
    return { faded: n.state === 'split' && !active };
  }
  if (n.state === 'done') {
    // Schon weiterverarbeitet: Der Oberteil ist fertig
    const parent = st.nodes.find((x) => x.id === n.parent);
    return { color: okColor(v), faded: parent?.state === 'done' };
  }
  if (n.state === 'work') return { color: warmColor(v) };
  return { color: active ? mainColor(v) : undefined, faded: n.state === 'split' && !active };
}
function drawTree(v: View, r: Rect, s: StepsState, st: SortStep): void {
  const g = v.g;
  const n = s.trace.input.length;
  if (!n) return;
  const twins = hasTwins(s.trace.input);
  const cw = Math.min(56, r.w / n);
  const x0 = r.x + (r.w - cw * n) / 2;
  const row = Math.min(44, r.h / Math.max(1, s.trace.depth));
  const ch = Math.min(32, row * 0.74);
  if (st.kind === 'start') {
    s.trace.input.forEach((it, i) => drawCell(v, x0 + i * cw, r.y + 14, cw, 32, it, twins, { color: mainColor(v) }));
    for (let i = 0; i < n; i++) text(v, String(i), x0 + (i + 0.5) * cw, r.y + 62, { size: 11.5, align: 'center', color: v.th.muted });
    text(v, v.tr('treeIndex'), x0, r.y + 80, { size: 12, color: v.th.muted });
    return;
  }
  const y = (d: number) => r.y + d * row + 3;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.2;
  for (const node of st.nodes) {
    const p = st.nodes.find((q) => q.id === node.parent);
    if (!p || row - ch < 5) continue;
    const mid = (a: { lo: number; hi: number }) => x0 + ((a.lo + a.hi + 1) / 2) * cw;
    g.beginPath();
    g.moveTo(s.algo === 'quick' && p.pivot !== undefined ? x0 + (p.pivot + 0.5) * cw : mid(p), y(p.depth) + ch);
    g.lineTo(mid(node), y(node.depth));
    g.stroke();
  }
  g.restore();
  for (const node of st.nodes) {
    // Kleiner Abstand zwischen Nachbarteilen, damit man die Grenzen sieht
    const inset = Math.min(3, cw * 0.08);
    node.items.forEach((it, t) => {
      const i = node.lo + t;
      const left = t === 0 ? inset : 0;
      const right = i === node.hi ? inset : 0;
      drawCell(v, x0 + i * cw + left, y(node.depth), cw - left - right, ch, it, twins, nodeLook(v, s, st, node, i));
    });
  }
}

/* ---------------- Der aktuelle Teil, vergrößert ---------------- */
function drawZoom(v: View, r: Rect, s: StepsState, st: SortStep): void {
  if (st.kind === 'start' || st.kind === 'end') {
    // Am Anfang und am Ende ist kein Teil in Arbeit: Platz für Bild und Idee
    const w = v.compact ? 112 : 170;
    const key: ImageKey = st.kind === 'end' ? 'puzzle' : s.algo === 'merge' ? 'hefte' : 'aepfel';
    drawTile(v, { x: r.x, y: r.y, w, h: r.h }, key);
    const idea = st.kind === 'end' ? v.tr(s.algo === 'merge' ? 'mSum' : 'kSum') : v.tr(s.algo === 'merge' ? 'mIdea' : 'kIdea');
    paragraph(v, idea, r.x + w + 12, r.y + 2, r.w - w - 12, { size: v.compact ? 12.5 : 14, maxLines: Math.floor(r.h / 18) });
    return;
  }
  const seg = st.nodes.find((x) => x.id === st.seg)!;
  const twins = hasTwins(s.trace.input);
  const n = seg.hi - seg.lo + 1;
  panel(v, r);
  const gap = 18;
  const cw = Math.min(v.compact ? 40 : 46, (r.w - 24 - gap) / n);
  const h = v.compact ? 28 : 32;
  const wide = cw * n + gap;
  const left = r.x + (r.w - wide) / 2;
  const y = r.y + 10;
  if (st.merge || st.kind === 'open' || st.kind === 'written') {
    const mid = st.merge?.mid ?? Math.floor((seg.lo + seg.hi) / 2);
    const src = st.merge?.before ?? st.f;
    const X = (i: number) => left + (i - seg.lo) * cw + (st.kind !== 'written' && i > mid ? gap : st.kind === 'written' ? gap / 2 : 0);
    for (let i = seg.lo; i <= seg.hi; i++) {
      const m = st.merge;
      const used = m ? (i <= mid ? i < m.i || i === m.from : i < m.k || i === m.from) : false;
      const inPlay = m && (i === m.i || i === m.k) && st.kind === 'take';
      const look: CellLook =
        st.kind === 'written' ? { color: okColor(v) } : m ? { color: i <= mid ? mainColor(v) : deepColor(v), strong: Boolean(inPlay) || i === m.from, faded: used && i !== m.from } : { color: i <= mid ? mainColor(v) : deepColor(v) };
      drawCell(v, X(i), y, cw, h, src[i]!, twins, look);
    }
    if (st.kind === 'written') {
      text(v, v.tr('zWritten'), r.x + r.w / 2, y + h + 24, { size: 13, align: 'center', color: okColor(v), weight: 600 });
      return;
    }
    if (!st.merge) {
      bracket(v, X(seg.lo), X(mid) + cw, y + h + 4, v.tr('zLeft'), mainColor(v));
      bracket(v, X(mid + 1), X(seg.hi) + cw, y + h + 4, v.tr('zRight'), deepColor(v));
      return;
    }
    const { i, k, c, from } = st.merge;
    if (i <= mid) text(v, 'i', X(i) + cw / 2, y + h + 14, { size: 13, weight: 700, align: 'center', mono: true, color: mainColor(v) });
    if (k <= seg.hi) text(v, 'k', X(k) + cw / 2, y + h + 14, { size: 13, weight: 700, align: 'center', mono: true, color: deepColor(v) });
    const y2 = y + h + 22;
    for (let t = 0; t < n; t++)
      drawCell(v, left + gap / 2 + t * cw, y2, cw, h, c[t] ?? null, twins, { color: c[t] ? (t === c.length - 1 ? (from <= mid ? mainColor(v) : deepColor(v)) : warmColor(v)) : undefined, strong: t === c.length - 1 });
    text(v, v.tr('zNew'), r.x + r.w / 2, y2 + h + 16, { size: 12, align: 'center', color: v.th.muted });
    return;
  }
  const X = (i: number) => left + gap / 2 + (i - seg.lo) * cw;
  if (st.kind === 'single') {
    drawCell(v, X(seg.lo), y, cw, h, st.f[seg.lo]!, twins, { color: okColor(v), strong: true });
    text(v, v.tr('zSingle'), r.x + r.w / 2, y + h + 24, { size: 13, align: 'center', color: v.th.muted });
    return;
  }
  // Quicksort: Bereiche beim Zerlegen
  const p = st.part!;
  const placed = st.kind === 'place';
  const at = placed ? p.k : seg.hi;
  for (let i = seg.lo; i <= seg.hi; i++) {
    const color = i === at ? (placed ? okColor(v) : deepColor(v)) : i < p.k ? mainColor(v) : placed || i <= p.i ? warmColor(v) : undefined;
    const now = st.kind === 'look' && (p.smaller ? i === p.k - 1 : i === p.i);
    drawCell(v, X(i), y, cw, h, st.f[i]!, twins, { color, strong: i === at || now });
  }
  const by = y + h + 4;
  const small = v.tr('zSmall');
  const big = v.tr('zBig');
  // Schmale Bereiche bekommen nur die Klammer, das Zeichen steht in der Legende
  const put = (a: number, b: number, label: string, short: string, color: string) => {
    if (b < a) return;
    const w = (b - a + 1) * cw;
    bracket(v, X(a), X(b) + cw, by, w > label.length * 7 ? label : short, color);
  };
  put(seg.lo, p.k - 1, small, '<', mainColor(v));
  if (placed) put(p.k + 1, seg.hi, big, '≥', warmColor(v));
  else {
    put(p.k, Math.min(p.i, seg.hi - 1), big, '≥', warmColor(v));
    put(Math.max(p.i + 1, seg.lo), seg.hi - 1, v.tr('zOpen'), '?', v.th.muted);
  }
  put(at, at, 'Pivot', 'P', placed ? okColor(v) : deepColor(v));
  if (r.h > 100) text(v, v.tr('zLegend'), r.x + r.w / 2, by + 42, { size: 12, align: 'center', color: v.th.muted });
}

/* ---------------- Programm ---------------- */
/** Ausschnitt um die aktive Zeile, wenn nicht alles in die Höhe passt. */
export function codeWindow(lines: readonly string[], active: number, rows: number): { lines: string[]; active: number } {
  if (lines.length <= rows) return { lines: [...lines], active };
  const from = Math.max(0, Math.min(lines.length - rows, active - 1 - Math.floor(rows / 2)));
  return { lines: lines.slice(from, from + rows), active: active > 0 ? active - from : 0 };
}
/** Programm zum Schritt; gibt die belegte Höhe zurück. */
function drawCode(v: View, r: Rect, s: StepsState, st: SortStep): number {
  const split = MERGE_SORT_CODE.length;
  const inMerge = s.algo === 'merge' && st.line > split;
  const all = s.algo === 'quick' ? quickCode(s.rule) : inMerge ? MERGE_CODE : MERGE_SORT_CODE;
  const line = inMerge ? st.line - split : st.line;
  const size = v.compact ? 12 : 12.5;
  const rows = Math.floor((r.h - 18) / (Math.max(11.1, size) * 1.45));
  // Breit: lieber etwas kleiner als abgeschnitten
  const win = v.compact ? codeWindow(all, line, rows) : { lines: [...all], active: line };
  const h = Math.min(r.h, win.lines.length * size * 1.45 + 18);
  drawCodePanel(v.g, v.th, { x: r.x, y: r.y, w: r.w, h, lines: win.lines, active: win.active, size, numbers: false });
  return h;
}

/* ---------------- Ansicht ---------------- */
export function drawSteps(v: View, r: Rect, s: StepsState): void {
  const st = shownStep(s);
  const max = s.trace.steps.length - 1;
  titleRow(v, s.algo === 'merge' ? 'Merge Sort' : 'Quicksort', r.w, s.hidden ? '' : v.tr('stepOf', { k: s.at, n: max }));
  const bottom = footer(v, r, stepsMessage(v, s));
  const q = (x: number | string) => (s.hidden ? '?' : String(x));
  const items = [
    { label: v.tr('stCmp'), value: q(st.cmp), color: badColor(v) },
    { label: v.tr('stDepth'), value: q(s.trace.depth) },
    { label: v.tr('stParts'), value: q(st.nodes.length) },
  ];
  if (v.compact) {
    const x = 8;
    const w = r.w - 16;
    drawTree(v, { x, y: 32, w, h: 176 }, s, st);
    drawZoom(v, { x, y: 214, w, h: 112 }, s, st);
    stats(v, { x, y: 334, w, h: 48 }, items);
    drawCode(v, { x, y: 390, w, h: bottom - 390 }, s, st);
    return;
  }
  const lw = 292;
  const h = drawCode(v, { x: 8, y: 34, w: lw, h: bottom - 34 }, s, st);
  const room = bottom - 34 - h - 12;
  if (room > 90) drawTile(v, { x: 8, y: 34 + h + 12, w: lw, h: room }, s.algo === 'merge' ? 'pizza' : 'sieb', v.tr(s.algo === 'merge' ? 'tPizza' : 'tSieve'));
  const x = 8 + lw + 14;
  const w = r.w - x - 8;
  heading(v, v.tr('treeHead'), x, 45);
  drawTree(v, { x, y: 50, w, h: 176 }, s, st);
  drawZoom(v, { x, y: 236, w, h: 122 }, s, st);
  stats(v, { x, y: 366, w, h: bottom - 366 }, items);
}
