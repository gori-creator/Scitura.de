/** Ansicht „Ausführen“: Diagramm mit aktueller Stelle, Belegungstabelle, Zähler und Ausgabe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, text, type View } from './common';
import { drawDiagram, type Diagram } from './draw';
import { footer, mainColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { sourceOf, type Algo } from './programs';
import { ALGO_TILE } from './scene-forms';
import { labelOf, readParts, walkParts, type Part } from './struct';
import { traceOf, type Trace, type TraceStep } from './trace';
import { drawTile } from './tiles';

export interface RunView {
  algo: Algo;
  parts: Part[];
  trace: Trace;
  values: readonly number[];
  /** Zahl der ausgeführten Schritte. */
  step: number;
  diagram: Diagram;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function runView(algo: Algo, lang: 'de' | 'en', values: readonly number[], step: number, diagram: Diagram): Omit<RunView, 'hidden'> {
  const source = sourceOf(algo, lang);
  const trace = traceOf(source, values.slice(0, algo.inputs.length));
  return { algo, parts: readParts(source), trace, values, step: Math.min(Math.max(0, step), trace.steps.length), diagram };
}
export const currentStep = (s: Pick<RunView, 'trace' | 'step'>): TraceStep | undefined => s.trace.steps[s.step - 1];
/** Zähler bis zum aktuellen Schritt. */
export function counts(s: Pick<RunView, 'trace' | 'step'>): { rounds: number; checks: number } {
  const loops = s.trace.steps.slice(0, s.step).filter((t) => t.kind === 'cond' && t.loop);
  return { rounds: loops.filter((t) => t.value).length, checks: loops.length };
}
export const outputList = (out: readonly string[]): string => out.join(', ');

export function runMessage(v: Tv, s: RunView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const t = currentStep(s);
  if (!t) return { text: v.tr('aStart'), tone: 'info' };
  const part = [...walkParts(s.parts)].find((p) => p.id === t.line);
  if (t.kind === 'end') return { text: v.tr('aEnd', { k: s.trace.steps.length - 1, o: outputList(s.trace.output) }), tone: 'ok' };
  if (t.kind === 'limit') return { text: v.tr(s.trace.fault ? 'aZero' : 'aLimit'), tone: 'no' };
  if (t.kind === 'print') return { text: v.tr('aOut', { x: t.out! }), tone: 'info' };
  if (t.kind === 'cond' && part?.k === 'loop' && part.count) {
    const name = /^for (\w+) /.exec(part.head)![1]!;
    return { text: v.tr(t.value ? 'aForYes' : 'aForNo', { i: name, x: t.vars[name] ?? '' }), tone: 'info' };
  }
  if (t.kind === 'cond' && part) {
    const c = labelOf(part).replace(/^while /, '');
    const key = part.k === 'loop' ? (t.value ? 'aLoopYes' : 'aLoopNo') : t.value ? 'aYes' : part.k === 'if' && part.no.length ? 'aNo' : 'aSkip';
    return { text: v.tr(key, { c }), tone: 'info' };
  }
  const list = t.changed.map((n) => `${n} = ${t.vars[n]}`).join(', ');
  return { text: v.tr(t.kind === 'input' ? 'aInput' : 'aSet', { l: list }), tone: 'info' };
}

/** Belegungstabelle: eine Zeile je Schritt; bei Platzmangel nur die letzten. */
function drawTable(v: View, r: Rect, s: RunView): void {
  const g = v.g;
  const { names } = s.trace;
  const rowH = v.compact ? 19 : 22;
  const max = Math.floor((r.h - rowH) / rowH);
  const done = s.hidden ? [] : s.trace.steps.slice(0, s.step).filter((t) => t.kind !== 'end' && t.kind !== 'limit');
  const shown = done.slice(-max);
  const from = done.length - shown.length;
  // Spalten: Schritt, Variablen, Prüfung, Ausgabe
  const edge = v.compact ? 30 : 46;
  const outW = v.compact ? 66 : 74;
  const checkW = v.compact ? 58 : 66;
  const vw = Math.min(74, (r.w - edge - outW - checkW) / names.length);
  const xs = [edge / 2, ...names.map((_, i) => edge + vw * (i + 0.5)), edge + vw * names.length + checkW / 2, edge + vw * names.length + checkW + outW / 2].map((x) => r.x + x);
  g.save();
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.22 : 0.12);
  g.fillRect(r.x, r.y, r.w, rowH);
  shown.forEach((_, i) => {
    g.fillStyle = withAlpha(i === shown.length - 1 ? mainColor(v) : v.th.text, i === shown.length - 1 ? 0.12 : i % 2 ? 0.02 : 0.05);
    g.fillRect(r.x, r.y + rowH * (i + 1), r.w, rowH - 1);
  });
  // Leere Zeilen andeuten: Hier wächst die Tabelle mit jedem Schritt
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  g.lineWidth = 1;
  g.setLineDash([3, 4]);
  for (let i = shown.length + 1; i <= max; i++) {
    const y = r.y + rowH * (i + 1) - 0.5;
    g.beginPath();
    g.moveTo(r.x, y);
    g.lineTo(r.x + r.w, y);
    g.stroke();
  }
  g.restore();
  const cell = (label: string, col: number, row: number, bold = false, mono = true, color?: string) => {
    let size = v.compact ? 12 : 13;
    const room = (col === 0 ? edge : col <= names.length ? vw : col === names.length + 1 ? checkW : outW) - 4;
    while (size > 11 && measure(v, label, size, bold ? 700 : 400, mono) > room) size -= 0.5;
    text(v, label, xs[col]!, r.y + rowH * (row + 0.5), { size, mono, weight: bold ? 700 : 400, align: 'center', base: 'middle', color });
  };
  cell(v.tr(v.compact ? 'tNoS' : 'tNo'), 0, 0, true, false);
  names.forEach((n, i) => cell(n, i + 1, 0, true));
  cell(v.tr('tCheck'), names.length + 1, 0, true, false);
  cell(v.tr('tOut'), names.length + 2, 0, true, false);
  shown.forEach((t, i) => {
    const row = i + 1;
    cell(String(from + i + 1), 0, row, false, true, v.th.muted);
    names.forEach((n, k) => {
      const x = t.vars[n];
      if (x === undefined) return;
      const fresh = t.changed.includes(n);
      cell(fresh ? `• ${x}` : x, k + 1, row, fresh, true, fresh ? warmColor(v) : v.th.muted);
    });
    if (t.kind === 'cond') cell(v.tr(t.value ? 'yes' : 'no'), names.length + 1, row, true, false);
    if (t.kind === 'print') cell(t.out!, names.length + 2, row, true);
  });
}

export function drawRun(v: View, r: Rect, s: RunView): void {
  const wide = !v.compact;
  titleRow(v, s.algo.name[v.lang], r.w, wide ? s.algo.about[v.lang] : '');
  const bottom = footer(v, r, runMessage(v, s));
  const t = s.hidden ? undefined : currentStep(s);
  const marks = { active: t?.line ?? 0, way: t?.kind === 'cond' ? { from: t.line, value: t.value === true } : undefined };
  const c = s.hidden ? null : counts(s);
  const out = s.hidden ? '?' : outputList(s.trace.output.slice(0, s.trace.steps.slice(0, s.step).filter((q) => q.kind === 'print').length)) || '–';
  const boxes = [
    { label: v.tr('cRounds'), value: c ? String(c.rounds) : '?' },
    { label: v.tr('cChecks'), value: c ? String(c.checks) : '?' },
    { label: v.tr('tOut'), value: out.length > (wide ? 14 : 11) ? `… ${out.split(', ').slice(-2).join(', ')}` : out, color: warmColor(v) },
  ];
  if (wide) {
    const h = drawDiagram(v, s.diagram, s.parts, { x: 8, y: 38, w: 350, h: bottom - 38 }, marks);
    const free = bottom - 38 - h - 14;
    if (free > 80) drawTile(v, { x: 8, y: bottom - free, w: 350, h: free }, ALGO_TILE[s.algo.key]!);
    const x = 376;
    const w = r.w - x - 8;
    heading(v, v.tr('tTitle'), x, 46);
    drawTable(v, { x, y: 54, w, h: bottom - 54 - 64 }, s);
    stats(v, { x, y: bottom - 54, w, h: 54 }, boxes);
    return;
  }
  const top = 30;
  const half = Math.round((bottom - top) * (s.diagram === 'pap' ? 0.62 : 0.55));
  drawDiagram(v, s.diagram, s.parts, { x: 8, y: top, w: r.w - 16, h: half }, marks);
  const y = top + half + 10;
  stats(v, { x: 8, y, w: r.w - 16, h: 48 }, boxes);
  drawTable(v, { x: 8, y: y + 56, w: r.w - 16, h: bottom - y - 56 }, s);
}
