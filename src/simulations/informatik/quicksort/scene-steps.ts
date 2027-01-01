/**
 * Ansicht „Schritt für Schritt“: oben der Baum der Teile, darunter der
 * Teil, an dem gerade gearbeitet wird, daneben das Programm mit aktiver Zeile.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel, quickCode, type DivideStep, type DivideTrace, type PartNode, type PivotRule } from '../../../sim-core/info';
import { bracket, drawCell, twinsOf, itemLabel, type CellLook } from './cells';
import { heading, paragraph, text, type View } from './common';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface StepsState {
  rule: PivotRule;
  trace: DivideTrace;
  at: number;
  hidden: boolean;
  /** Eigene Zahlen wurden nicht wörtlich übernommen. */
  dropped?: boolean;
}

/** Behielten gleiche Werte ihre Reihenfolge? */
const stableEnd = (st: DivideStep): boolean => st.f.every((x, i) => i === 0 || x.v !== st.f[i - 1]!.v || x.id > st.f[i - 1]!.id);
/** Schritt, der gezeigt wird; verdeckt bleibt der Anfang stehen. */
export const shownStep = (s: StepsState): DivideStep => s.trace.steps[s.hidden ? 0 : s.at]!;

/* ---------------- Meldung ---------------- */
function stepsMessageText(v: Tv, s: StepsState): Message {
  const info = (key: string, vars: Record<string, string | number> = {}): Message => ({ text: v.tr(key, vars), tone: 'info' });
  if (s.hidden) return info('hiddenMsg');
  const st = shownStep(s);
  const twins = twinsOf(s.trace.input);
  const seg = st.nodes.find((n) => n.id === st.seg);
  const name = (i: number, list = st.f) => itemLabel(list[i]!, twins);
  // Leere Liste: Sie hat nur den Schluss-Schritt, der Hinweis muss davor kommen
  if (!s.trace.input.length) return { text: v.tr('noInput'), tone: 'no' };
  if (st.kind === 'start') return info('kStart', { n: s.trace.input.length });
  if (st.kind === 'end') return { text: `${v.tr('sEnd', { k: s.trace.cmp })}${stableEnd(st) ? '' : ` ${v.tr('kUnstable')}`}`, tone: 'ok' };
  if (st.kind === 'single') return info('kSingle', { a: name(seg!.lo) });
  const p = st.part!;
  const pivot = name(st.kind === 'place' ? p.k : seg!.hi);
  if (st.kind === 'pivot') return info(p.m === seg!.hi ? 'kPivot' : 'kPivotSwap', { a: pivot, i: p.m });
  if (st.kind === 'place') return { text: v.tr('kPlace', { a: pivot, i: p.k }), tone: 'ok' };
  // Nach dem Tausch liegt der kleinere Wert direkt vor der Grenze
  return p.smaller ? info('kSmaller', { a: name(p.k - 1), p: pivot }) : info('kNot', { a: name(p.i), p: pivot });
}
/** Wurde von den eigenen Zahlen etwas weggelassen, steht das in der Meldung. */
export function stepsMessage(v: Tv, s: StepsState): Message {
  const m = stepsMessageText(v, s);
  return s.dropped && !s.hidden ? { ...m, text: `${m.text} ${v.tr('ownDropped')}` } : m;
}

/* ---------------- Baum der Teile ---------------- */
function nodeLook(v: View, st: DivideStep, n: PartNode, index: number): CellLook {
  const active = n.id === st.seg;
  if (n.pivot === index && n.state === 'split') return { color: okColor(v), strong: true };
  if (n.state === 'done') return { color: okColor(v), strong: true };
  if (n.pivot === index) return { color: deepColor(v), strong: true };
  if (active && st.part && st.kind !== 'place') {
    if (index < st.part.k) return { color: mainColor(v) };
    if (index <= st.part.i) return { color: warmColor(v) };
  }
  return { faded: n.state === 'split' && !active };
}
function drawTree(v: View, r: Rect, s: StepsState, st: DivideStep): void {
  const g = v.g;
  const n = s.trace.input.length;
  if (!n) return;
  const twins = twinsOf(s.trace.input);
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
    g.moveTo(p.pivot !== undefined ? x0 + (p.pivot + 0.5) * cw : mid(p), y(p.depth) + ch);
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
      drawCell(v, x0 + i * cw + left, y(node.depth), cw - left - right, ch, it, twins, nodeLook(v, st, node, i));
    });
  }
}

/* ---------------- Der aktuelle Teil, vergrößert ---------------- */
function drawZoom(v: View, r: Rect, s: StepsState, st: DivideStep): void {
  if (st.kind === 'start' || st.kind === 'end') {
    // Am Anfang und am Ende ist kein Teil in Arbeit: Platz für Bild und Idee
    const w = v.compact ? 112 : 170;
    const key: ImageKey = st.kind === 'end' ? 'nadel' : 'aepfel';
    drawTile(v, { x: r.x, y: r.y, w, h: r.h }, key);
    const idea = v.tr(st.kind === 'end' ? 'kSum' : 'kIdea');
    paragraph(v, idea, r.x + w + 12, r.y + 2, r.w - w - 12, { size: v.compact ? 12.5 : 14, maxLines: Math.floor(r.h / 18) });
    return;
  }
  const seg = st.nodes.find((x) => x.id === st.seg)!;
  const twins = twinsOf(s.trace.input);
  const n = seg.hi - seg.lo + 1;
  panel(v, r);
  const cw = Math.min(v.compact ? 40 : 46, (r.w - 24) / n);
  const h = v.compact ? 28 : 32;
  const left = r.x + (r.w - cw * n) / 2;
  const y = r.y + 10;
  const X = (i: number) => left + (i - seg.lo) * cw;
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
function drawCode(v: View, r: Rect, s: StepsState, st: DivideStep): number {
  const all = quickCode(s.rule);
  const line = st.line;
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
  titleRow(v, 'Quicksort', r.w, s.hidden ? '' : v.tr('stepOf', { k: s.at, n: max }));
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
    drawTree(v, { x, y: 32, w, h: 166 }, s, st);
    drawZoom(v, { x, y: 202, w, h: 110 }, s, st);
    stats(v, { x, y: 317, w, h: 46 }, items);
    drawCode(v, { x, y: 369, w, h: bottom - 369 }, s, st);
    return;
  }
  const lw = 292;
  const h = drawCode(v, { x: 8, y: 34, w: lw, h: bottom - 34 }, s, st);
  const room = bottom - 34 - h - 12;
  if (room > 90) drawTile(v, { x: 8, y: 34 + h + 12, w: lw, h: room }, 'sieb', v.tr('tSieve'));
  const x = 8 + lw + 14;
  const w = r.w - x - 8;
  heading(v, v.tr('treeHead'), x, 45);
  // Baum und Ausschnitt teilen sich den Platz über den Kennzahlen
  const treeH = Math.min(176, Math.round((bottom - 120) * 0.58));
  const zoomY = 56 + treeH;
  drawTree(v, { x, y: 50, w, h: treeH }, s, st);
  drawZoom(v, { x, y: zoomY, w, h: Math.min(122, bottom - 58 - zoomY) }, s, st);
  stats(v, { x, y: bottom - 52, w, h: 52 }, items);
}
