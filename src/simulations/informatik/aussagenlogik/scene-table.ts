/**
 * Ansicht „Wahrheitstafel“: eigener Ausdruck, Zwischenspalten Z1, Z2 … mit
 * Erklärung darunter, auf Wunsch zum Selbstausfüllen.
 */
import { type Rect } from '../../../sim-core';
import { banner, card, fitSize, heading, paragraph, table, text, wrap, type Cell, type View } from './common';
import { assignment, checkFill, columns, decodeFill, format, parse, variables, type Column, type ParseError } from './model';
import { tileIfRoom } from './tiles';

export interface ExprView {
  source: string;
  inter: boolean;
  self: boolean;
  fill: string;
  checked: boolean;
  hidden: boolean;
}

export interface ExprTable {
  vars: string[];
  cols: Column[];
  /** Angezeigte Spalten (ohne Zwischenspalten nur die letzte). */
  shown: Column[];
}

export function exprTable(source: string, inter: boolean): ExprTable | ParseError {
  const p = parse(source);
  if (!p.ok) return p.error;
  const vars = variables(p.node);
  const cols = columns(p.node, vars);
  return { vars, cols, shown: inter ? cols : cols.slice(-1) };
}

export const isError = (t: ExprTable | ParseError): t is ParseError => 'code' in t;

export const parseMessage = (v: Pick<View, 'tr'>, e: ParseError): string => v.tr(`pe_${e.code}`, { w: e.what, at: e.at + 1 });

const heads = (t: ExprTable): string[] => t.shown.map((_, i) => (i === t.shown.length - 1 ? 'X' : `Z${i + 1}`));

/** Zeilen der Erklärung, z. B. „Z2 = A ∧ Z1“. */
export const legend = (t: ExprTable): string[] => {
  const h = heads(t);
  return t.shown.map((c, i) => `${h[i]} = ${t.shown.length > 1 ? c.short : c.text}`);
};

export function drawExpr(v: View, r: Rect, s: ExprView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[4]!);
  const x = c.x + 10;
  const full = c.w - 20;
  const bottom = c.y + c.h - 8;
  let y = c.y + 8;
  const t = exprTable(s.source, s.inter);
  if (isError(t)) {
    heading(v, v.tr('exprHead'), x, y);
    y += 22;
    y += paragraph(v, s.source || '—', x, y, full, { size: 18, weight: 700, mono: true, maxLines: 3 }) + 8;
    y += banner(v, x, y, full, parseMessage(v, t), 'warn', 120) + 10;
    y += paragraph(v, v.tr('exprHelp'), x, y, full, { size: 13, color: v.th.muted, maxLines: 6 }) + 10;
    tileIfRoom(v, { x, y, w: full, h: bottom - y }, 'klemmbrett', '', 220);
    return;
  }
  const root = t.cols[t.cols.length - 1]!.node;
  const title = `X = ${format(root)}`;
  const size = fitSize(v, title, full, v.compact ? 18 : 21, 700, true, 12);
  text(v, title, x, y + size + 2, { size, weight: 700, mono: true });
  y += size + 14;

  const rows = 1 << t.vars.length;
  const names = heads(t);
  const cells = decodeFill(s.fill, rows, t.shown.length);
  const res = checkFill(cells, t.shown);
  const body: Cell[][] = Array.from({ length: rows }, (_, row) => {
    const a = assignment(t.vars, row);
    return [
      ...t.vars.map((n): Cell => ({ text: String(a[n]) })),
      ...t.shown.map((col, i): Cell => {
        if (!s.self) return s.hidden ? { text: '?' } : { text: String(col.values[row]), value: col.values[row] };
        const val = cells[row]![i]!;
        const mark = s.checked && val !== null && !s.hidden ? (val === col.values[row] ? 'ok' : 'no') : null;
        return { text: val === null ? '?' : String(val), value: val, mark, hit: `f${row}-${i}`, aria: `${names[i]}, ${t.vars.map((n) => `${n} = ${a[n]}`).join(', ')}: ${val ?? v.tr('empty')}` };
      }),
    ];
  });
  const spec = { head: [...t.vars, ...names], rows: body, split: t.vars.length };

  const status = s.self
    ? s.checked && !s.hidden
      ? res.wrong === 0 && res.open === 0
        ? { text: v.tr('fillAll', { n: res.total }), tone: 'ok' as const }
        : { text: v.tr('fillState', { r: res.right, w: res.wrong, o: res.open }), tone: res.wrong ? ('no' as const) : ('warn' as const) }
      : { text: v.tr(s.hidden && s.checked ? 'hidResult' : 'fillHow'), tone: 'plain' as const }
    : null;
  const ones = t.cols[t.cols.length - 1]!.values.filter(Boolean).length;
  const count = s.hidden || s.self ? '' : v.tr('onesRows', { k: ones, n: rows });

  const drawLegend = (lx: number, ly: number, lw: number, cols: number): number => {
    const lines = legend(t);
    const per = Math.ceil(lines.length / cols);
    const cw = lw / cols;
    let used = 0;
    for (let col = 0; col < cols; col++) {
      let yy = ly;
      for (const line of lines.slice(col * per, (col + 1) * per)) {
        const sz = fitSize(v, line, cw - 8, 13.5, 400, true, 12);
        const parts = wrap(v, line, cw - 8, sz, 400, true);
        for (const p of parts) {
          text(v, p, lx + col * cw, yy + 13, { size: sz, mono: true });
          yy += 18;
        }
      }
      used = Math.max(used, yy - ly);
    }
    return used;
  };

  const wide = c.w >= 600 && !v.compact;
  if (wide) {
    const tw = Math.min(Math.round(full * 0.68), spec.head.length * 72);
    table(v, { x, y, w: tw, h: bottom - y }, spec, 30, 72);
    const lx = x + tw + 18;
    const lw = full - tw - 18;
    let ly = y;
    heading(v, v.tr('legendHead'), lx, ly);
    ly += 20 + drawLegend(lx, ly + 20, lw, 1) + 10;
    if (status) ly += banner(v, lx, ly, lw, status.text, status.tone, 110) + 8;
    else if (count) ly += paragraph(v, count, lx, ly, lw, { size: 13.5, weight: 600, maxLines: 3 }) + 8;
    ly += paragraph(v, v.tr('bitHint'), lx, ly, lw, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 8;
    tileIfRoom(v, { x: lx, y: ly, w: lw, h: bottom - ly }, 'steckbrett', '', 200);
    return;
  }
  const legendCols = t.shown.length > 4 ? 2 : 1;
  const legendH = Math.ceil(t.shown.length / legendCols) * 18 + 8;
  const statusH = status ? 62 : 40;
  const h = table(v, { x: x - 4, y, w: full + 8, h: Math.max(17 * (rows + 1), bottom - y - legendH - statusH - 6) }, spec, 40, 70);
  y += h + 10;
  y += drawLegend(x, y, full, legendCols) + 8;
  if (status) y += banner(v, x, y, full, status.text, status.tone, Math.max(30, bottom - y)) + 6;
  else if (count && bottom - y > 18) y += paragraph(v, count, x, y, full, { size: 13, weight: 600, maxLines: 2 }) + 6;
  tileIfRoom(v, { x, y, w: full, h: bottom - y }, 'steckbrett', '', 170);
}
