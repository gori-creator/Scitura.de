/**
 * Ansicht „Schritt für Schritt“: Code mit der Zeile, die gerade läuft,
 * Satz zum Schritt, Variablen (alt → neu), Tracetabelle (eine Zeile je
 * Zuweisung, Bedingung, Ausgabe und Rückgabe), Aufrufstapel und Ausgabe.
 * Alles kommt aus den aufgezeichneten Schritten des Modells.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { roleColor } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import type { FrameView, Trace, VarRow } from './model';
import { drawCode } from './scene-code';
import { drawOutput, drawStatus, fitMono, statusHeight, type Status } from './scene-write';
import { drawTile } from './tiles';

export interface TraceState {
  lines: readonly string[];
  active: number;
  error: number;
  callLine: number;
  call: string;
  result: string | null;
  vars: readonly VarRow[];
  stack: readonly FrameView[];
  output: readonly string[];
  trace: Trace;
  /** Zeilen der Tracetabelle bis zu diesem Schritt. */
  rows: number;
  /** Zeile der Tracetabelle zu diesem Schritt (−1: keine). */
  row: number;
  status: Status;
  k: number;
  n: number;
}

/** Variablen mit Bereich; geänderte Werte als „alt → neu“ (nicht nur Farbe). */
export function drawVars(v: View, r: Rect, vars: readonly VarRow[], rowH = 24): number {
  const g = v.g;
  heading(v, v.tr('varsHead'), r.x, r.y + 12);
  let y = r.y + 20;
  if (!vars.length) {
    text(v, v.tr('varsNone'), r.x, y + 14, { size: 12.5, color: v.th.muted });
    return 40;
  }
  const labels = vars.map((x) => (x.scope ? `${x.name} (${x.scope})` : x.name));
  const nameW = Math.min(r.w * 0.45, Math.max(56, ...labels.map((l) => measure(v, l, 13, 700, true) + 16)));
  const maxRows = Math.max(1, Math.floor((r.h - 22) / (rowH + 3)));
  // geänderte Variablen bleiben sichtbar, auch wenn nicht alle passen
  let shown = vars.map((row, i) => ({ row, label: labels[i]! }));
  if (shown.length > maxRows) {
    const changed = shown.filter((x) => x.row.changed);
    const rest = shown.filter((x) => !x.row.changed);
    shown = [...rest.slice(-(maxRows - changed.length)), ...changed].slice(-maxRows);
  }
  for (const { row, label } of shown) {
    const rr: Rect = { x: r.x, y, w: r.w, h: rowH };
    const scopeCol = row.scope ? roleColor(v.th, 'current') : v.th.text;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 5);
    g.fillStyle = row.changed ? withAlpha(v.th.series[0]!, v.th.dark ? 0.28 : 0.13) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    if (row.scope) {
      g.fillStyle = withAlpha(scopeCol, 0.7);
      g.fillRect(rr.x, rr.y + 3, 3, rr.h - 6);
    }
    g.restore();
    text(v, label, rr.x + 8, rr.y + rowH / 2 + 1, { size: 13, mono: true, weight: 700, base: 'middle' });
    const value = row.changed && row.old !== null ? `${row.old} → ${row.value}` : row.created && row.changed ? `${row.value}  (${v.tr('varNew')})` : row.value;
    const vx = rr.x + Math.max(nameW, measure(v, label, 13, 700, true) + 16);
    text(v, fitMono(v, value, rr.x + rr.w - vx - 8, 13), vx, rr.y + rowH / 2 + 1, {
      size: 13,
      mono: true,
      base: 'middle',
      color: row.changed ? v.th.series[0] : v.th.text,
      weight: row.changed ? 700 : 400,
    });
    y += rowH + 3;
  }
  return y - r.y;
}

/** Aufrufstapel: innerster Aufruf oben, mit Parametern und Aufrufzeile. */
export function drawStack(v: View, r: Rect, stack: readonly FrameView[], h = 26): number {
  const g = v.g;
  heading(v, v.tr('stackHead'), r.x, r.y + 12);
  let y = r.y + 20;
  const frames = [...stack].reverse();
  const maxRows = Math.max(1, Math.floor((r.h - 20) / (h + 4)));
  const hidden = Math.max(0, frames.length - maxRows);
  const shown = hidden ? [...frames.slice(0, maxRows - 1), frames[frames.length - 1]!] : frames;
  shown.forEach((f, i) => {
    const top = i === 0;
    const rr: Rect = { x: r.x, y, w: r.w, h };
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 6);
    g.fillStyle = top ? withAlpha(v.th.series[4]!, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.strokeStyle = top ? v.th.series[4]! : withAlpha(v.th.text, 0.18);
    g.lineWidth = top ? 1.5 : 1;
    g.stroke();
    g.restore();
    if (f.name === null) text(v, v.tr('mainProgram'), rr.x + 8, rr.y + h / 2 + 1, { size: 12.5, base: 'middle', weight: top ? 700 : 400 });
    else {
      const where = v.tr(rr.w > 300 ? 'calledIn' : 'calledShort', { n: f.callLine });
      const ww = measure(v, where, 11.5) + 10;
      text(v, where, rr.x + rr.w - 8, rr.y + h / 2 + 1, { size: 11.5, base: 'middle', align: 'right', color: v.th.muted });
      text(v, fitMono(v, `${f.name}(${f.args})`, rr.w - 16 - ww, 12.5), rr.x + 8, rr.y + h / 2 + 1, { size: 12.5, base: 'middle', weight: top ? 700 : 400, mono: true });
    }
    y += h + 4;
    if (hidden && i === maxRows - 2) {
      text(v, v.tr('stackHidden', { n: hidden }), rr.x + 8, y + 9, { size: 12, color: v.th.muted });
      y += 16;
    }
  });
  return y - r.y;
}

/** Tracetabelle wie auf Papier: je Zeile nur der geänderte Wert. */
export function drawTraceTable(v: View, r: Rect, tr: Trace, upto: number, current: number): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.stroke();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  heading(v, v.tr('traceHead'), r.x + 10, r.y + 16);
  if (upto === 0) {
    paragraph(v, v.tr('traceNone'), r.x + 10, r.y + 26, r.w - 20, { size: 12.5, color: v.th.muted, maxLines: 3 });
    g.restore();
    return;
  }
  const rowH = 22;
  const headY = r.y + 26;
  const scoped = tr.columns.some((c) => / \(/.test(c));
  const headH = scoped ? 34 : rowH;
  const maxRows = Math.max(1, Math.floor((r.h - 26 - headH - 6) / rowH));
  const end = upto;
  // Kandidaten: die letzten Zeilen bis zu diesem Schritt (mehr als Platz, falls Zeilen ohne sichtbare Spalte wegfallen)
  const rows = tr.rows.slice(Math.max(0, end - maxRows * 3), end);
  const anyCond = tr.rows.slice(0, end).some((x) => x.cond);
  const anyOut = tr.rows.slice(0, end).some((x) => x.out);
  // Spalten: Zeile, Variablen (nur bisher aufgetretene), Bedingung, Ausgabe
  const seen = new Set<string>();
  for (const row of tr.rows.slice(0, end)) for (const k of Object.keys(row.cells)) seen.add(k);
  let vars = tr.columns.filter((c) => seen.has(c));
  const lineW = 34;
  const size = 12.5;
  const cellW = (s: string, min: number) => Math.max(min, measure(v, s, size, 400, true) + 14);
  const split = (c: string): [string, string] => {
    const m = /^(.*) (\(.*\))$/.exec(c);
    return m ? [m[1]!, m[2]!] : [c, ''];
  };
  const cap = seen.size > 4 ? 96 : 130;
  const want = (c: string) => {
    const [name, scope] = split(c);
    const head = Math.max(cellW(name, 40), scope ? measure(v, scope, 11) + 12 : 0);
    return Math.min(cap, Math.max(head, ...rows.slice(-maxRows).map((x) => (x.cells[c] ? cellW(x.cells[c]!, 40) : 0))));
  };
  const condW = anyCond ? Math.min(170, Math.max(cellW(v.tr('colCond'), 70), ...rows.map((x) => (x.cond ? cellW(x.cond, 70) : 0)))) : 0;
  const outW = anyOut ? Math.min(150, Math.max(cellW(v.tr('colOut'), 60), ...rows.map((x) => (x.out ? cellW(x.out, 60) : 0)))) : 0;
  let widths = vars.map(want);
  const avail = r.w - 16 - lineW - condW - outW;
  // passen nicht alle Variablen, bleiben die zuletzt geänderten
  while (vars.length > 1 && widths.reduce((a, b) => a + b, 0) > avail) {
    const recent = new Set<string>();
    for (let i = rows.length - 1; i >= 0 && recent.size < vars.length - 1; i--) for (const k of Object.keys(rows[i]!.cells)) if (vars.includes(k)) recent.add(k);
    const drop = vars.findIndex((c) => !recent.has(c));
    vars = vars.filter((_, i) => i !== (drop >= 0 ? drop : 0));
    widths = vars.map(want);
  }
  const hiddenCols = seen.size - vars.length;
  // Zeilen ohne sichtbaren Eintrag entfallen (außer der aktuellen)
  const firstIdx = end - rows.length;
  const visible = rows.map((row, i) => ({ row, idx: firstIdx + i })).filter(({ row, idx }) => idx === current || row.cond || row.out || vars.some((c) => row.cells[c] !== undefined));
  const shownRows = visible.slice(-maxRows);
  const start = shownRows.length ? shownRows[0]!.idx : end;
  const scale = Math.min(
    1,
    avail /
      Math.max(
        1,
        widths.reduce((a, b) => a + b, 0),
      ),
  );
  widths = widths.map((w) => w * scale);
  const cols: { key: string; label: string; w: number; kind: 'line' | 'var' | 'cond' | 'out' }[] = [
    { key: '#', label: v.tr('colLine'), w: lineW, kind: 'line' },
    ...vars.map((c, i) => ({ key: c, label: c, w: widths[i]!, kind: 'var' as const })),
  ];
  if (anyCond) cols.push({ key: 'cond', label: v.tr('colCond'), w: condW, kind: 'cond' });
  if (anyOut) cols.push({ key: 'out', label: v.tr('colOut'), w: outW, kind: 'out' });
  // Kopfzeile
  let x = r.x + 8;
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
  g.fillRect(r.x + 4, headY, r.w - 8, headH);
  for (const c of cols) {
    const [name, scope] = c.kind === 'var' ? split(c.label) : [c.label, ''];
    const ny = scope ? headY + 11 : headY + headH / 2 + 1;
    text(v, fitMono(v, name, c.w - 8, size), x + 4, ny, { size, weight: 700, base: 'middle', mono: c.kind === 'var', color: c.kind === 'var' ? v.th.text : v.th.muted });
    if (scope) text(v, fitMono(v, scope, c.w - 8, 11), x + 4, headY + 25, { size: 11, base: 'middle', color: v.th.muted });
    x += c.w;
  }
  if (hiddenCols > 0) text(v, v.tr(hiddenCols === 1 ? 'colsHidden1' : 'colsHidden', { n: hiddenCols }), r.x + r.w - 10, r.y + 16, { size: 11.5, color: v.th.muted, align: 'right' });
  else if (start > 0) text(v, v.tr('rowsHidden', { n: start }), r.x + r.w - 10, r.y + 16, { size: 11.5, color: v.th.muted, align: 'right' });
  let y = headY + headH;
  shownRows.forEach(({ row, idx }) => {
    const cur = idx === current;
    if (cur) {
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.3 : 0.15);
      g.fillRect(r.x + 4, y, r.w - 8, rowH);
      g.fillStyle = v.th.series[0]!;
      g.fillRect(r.x + 4, y, 3, rowH);
    }
    g.strokeStyle = withAlpha(v.th.text, 0.1);
    g.beginPath();
    g.moveTo(r.x + 6, y + rowH);
    g.lineTo(r.x + r.w - 6, y + rowH);
    g.stroke();
    let cx = r.x + 8;
    for (const c of cols) {
      const val = c.kind === 'line' ? String(row.line) : c.kind === 'cond' ? row.cond : c.kind === 'out' ? row.out : (row.cells[c.key] ?? '');
      if (val) {
        const isFalse = c.kind === 'cond' && val.endsWith('False');
        text(v, fitMono(v, val, c.w - 8, size), cx + 4, y + rowH / 2 + 1, {
          size,
          mono: true,
          base: 'middle',
          weight: cur && c.kind !== 'line' ? 700 : 400,
          color: c.kind === 'line' ? v.th.muted : isFalse ? v.th.series[1] : c.kind === 'cond' ? v.th.series[2] : cur ? v.th.series[0] : v.th.text,
        });
      }
      cx += c.w;
    }
    y += rowH;
  });
  // senkrechte Trennlinien
  let lx = r.x + 8;
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  for (const c of cols.slice(0, -1)) {
    lx += c.w;
    g.beginPath();
    g.moveTo(lx, headY);
    g.lineTo(lx, Math.min(y, r.y + r.h - 4));
    g.stroke();
  }
  g.restore();
}

export function drawTrace(v: View, r: Rect, s: TraceState): void {
  const pad = 10;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const title = v.tr('stepOf', { k: s.k, n: s.n });
  if (v.compact) {
    drawCompact(v, c, s, title);
    return;
  }
  const leftW = Math.max(300, Math.min(500, c.w * 0.42));
  const left: Rect = { x: c.x, y: c.y, w: leftW, h: c.h };
  const right: Rect = { x: c.x + leftW + 14, y: c.y, w: c.w - leftW - 14, h: c.h };

  text(v, title, left.x, left.y + 15, { size: 16, weight: 700, color: v.th.series[0] });
  let y = left.y + 24;
  const codeH = Math.min(left.h * 0.55, s.lines.length * 15 * 1.45 + 20);
  drawCode(v, { x: left.x, y, w: left.w, h: codeH }, { lines: s.lines, active: s.active, error: s.error, callLine: s.callLine, size: 15 });
  y += codeH + 8;
  const sh = Math.max(40, statusHeight(v, left.w, s.status, 4));
  drawStatus(v, { x: left.x, y, w: left.w, h: sh }, s.status, 4);
  y += sh + 8;
  drawVars(v, { x: left.x, y, w: left.w, h: left.y + left.h - y }, s.vars);

  // rechts: Tracetabelle oben, Aufrufstapel und Ausgabe unten
  const tableH = Math.max(150, right.h * 0.58);
  drawTraceTable(v, { x: right.x, y: right.y, w: right.w, h: tableH }, s.trace, s.rows, s.row);
  const by = right.y + tableH + 10;
  const bh = right.y + right.h - by;
  const half = (right.w - 12) / 2;
  const tile = bh >= 150 && half >= 230;
  const stackH = drawStack(v, { x: right.x, y: by, w: half, h: tile ? bh - 76 : bh }, s.stack);
  if (tile && by + stackH + 70 <= right.y + right.h) drawTile(v, { x: right.x, y: right.y + right.h - 66, w: 88, h: 66 }, 'stapel', '');
  drawOutput(v, { x: right.x + half + 12, y: by, w: half, h: bh }, s.output, s.call, s.result);
}

function drawCompact(v: View, c: Rect, s: TraceState, title: string): void {
  let y = c.y;
  text(v, title, c.x, y + 14, { size: 14.5, weight: 700, color: v.th.series[0] });
  y += 22;
  const codeH = Math.min(210, s.lines.length * 14 * 1.45 + 20);
  drawCode(v, { x: c.x, y, w: c.w, h: codeH }, { lines: s.lines, active: s.active, error: s.error, callLine: s.callLine, size: 14 });
  y += codeH + 8;
  const sh = Math.max(40, statusHeight(v, c.w, s.status, 4));
  drawStatus(v, { x: c.x, y, w: c.w, h: sh }, s.status, 4);
  y += sh + 8;
  const varsH = Math.min(150, Math.max(44, s.vars.length * 27 + 22));
  drawVars(v, { x: c.x, y, w: c.w, h: varsH }, s.vars);
  y += varsH + 6;
  // Reicht die Höhe nicht, werden zuerst die Ausgabe, dann der Aufrufstapel kürzer (nie unter zwei Ebenen)
  const stackFull = Math.min(130, s.stack.length * 30 + 22);
  const over = Math.max(0, stackFull + 6 + 110 + 10 + 80 - (c.y + c.h - y));
  const outH = 80 - Math.min(26, over);
  const stackH = Math.max(Math.min(stackFull, 92), stackFull - Math.max(0, over - 26));
  drawStack(v, { x: c.x, y, w: c.w, h: stackH }, s.stack);
  y += stackH + 6;
  const tableH = Math.max(104, c.y + c.h - y - outH - 10);
  drawTraceTable(v, { x: c.x, y, w: c.w, h: tableH }, s.trace, s.rows, s.row);
  y += tableH + 10;
  drawOutput(v, { x: c.x, y, w: c.w, h: Math.max(50, c.y + c.h - y) }, s.output, s.call, s.result);
}
