/** Ansicht „Filtern per Klick“: Zellen werden Bedingungen, Spaltenköpfe schalten Spalten. */
import { type Rect } from '../../../sim-core';
import { type SqlRun, type Table } from '../../../sim-core/info';
import { heading, type View } from './common';
import { cellCondition, clickRun, clickSql, clickTable, parseCells, shownColumns, type ClickState } from './model';
import { banner, grid, mainColor, sqlBox, tableColumns, titleRow, type Tone, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface ClickView extends ClickState {
  veil: boolean;
}

/** Bleibt die Zeile im Ergebnis? */
export function keptRows(run: SqlRun, t: Table): boolean[] {
  const kept = new Set(run.result.rows.map((r) => r.source[0]));
  return t.rows.map((_, i) => kept.has(i));
}

export function clickMessage(v: Tv, s: ClickView): { text: string; tone: Tone } {
  const t = clickTable(s.table, v.lang);
  if (s.veil) return { text: v.tr('guess'), tone: 'info' };
  const cells = parseCells(s.cells, t);
  const cols = shownColumns(s.hidden, t).length;
  const n = clickRun(s, v.lang).result.rows.length;
  const size = v.tr(n === 1 ? 'kSizeOne' : 'kSize', { n, a: t.rows.length, c: cols, k: t.columns.length });
  if (!cells.length) return { text: cols === t.columns.length ? v.tr('kStart') : `${v.tr('kCols')} ${size}`, tone: 'info' };
  const both = cells.length === 2 && s.link === 'und' && cells[0]!.col === cells[1]!.col && s.ops[0] === 'e' && s.ops[1] === 'e';
  if (both) return { text: v.tr('kNever', { s: t.columns[cells[0]!.col]!.name }), tone: 'no' };
  if (!n) return { text: v.tr('kNone'), tone: 'no' };
  return { text: `${v.tr(cells.length === 1 ? 'kOne' : s.link === 'und' ? 'kAnd' : 'kOr', { b: cells.map((c, i) => cellCondition(c, s.ops[i]!, t)).join(' / ') })} ${size}`, tone: 'ok' };
}

export function drawClick(v: View, r: Rect, s: ClickView): void {
  titleRow(v, v.tr('kTitle'), r.w);
  const t = clickTable(s.table, v.lang);
  const pad = 8;
  const full = r.w - 2 * pad;
  const cells = parseCells(s.cells, t);
  const show = shownColumns(s.hidden, t);
  const run = clickRun(s, v.lang);
  const keep = keptRows(run, t);
  const lines = clickSql(s, v.lang);
  const columns = tableColumns(t).map((c, i) => ({ ...c, off: !show.includes(i) }));
  const tap = {
    boxed: (row: number, col: number) => cells.some((c) => c.row === row && c.col === col),
    dropped: (row: number) => !s.veil && !keep[row],
    tint: (row: number) => (!s.veil && cells.length && keep[row] ? mainColor(v) : null),
    tapCell: (row: number, col: number, q: Rect) => {
      const x = t.rows[row]![col]!;
      if (x !== null) v.hit(`cell-${row}-${col}`, q, v.tr('kCell', { s: t.columns[col]!.name, w: String(x), n: row + 1 }));
    },
    tapHead: (col: number, q: Rect) => v.hit(`head-${col}`, q, v.tr(show.includes(col) ? 'kHide' : 'kShow', { s: t.columns[col]!.name })),
  };
  const m = clickMessage(v, s);
  if (v.compact) {
    // Neun Zeilen zu gut 44 px brauchen fast die ganze Höhe: SQL dann auf höchstens drei Zeilen
    const long = t.rows.length > 8;
    let y = long ? 27 : 30;
    y += sqlBox(v, pad, y, full, long && lines.length > 3 ? [`${lines[0]} ${lines[1]}`, ...lines.slice(2)] : lines) + (long ? 4 : 6);
    y += banner(v, pad, y, full, m.text, m.tone, 40) + (long ? 4 : 6);
    const rowH = long ? 45.3 : 46;
    y += grid(v, pad, y, full, columns, t.rows, { ...tap, rowH, headH: rowH, minCol: 46, size: 12.5, stretch: true }).h + 8;
    if (r.h - y > 70) drawTile(v, { x: pad, y, w: full, h: Math.min(150, r.h - y - 6) }, 'sieb', r.h - y > 110 ? v.tr('kTile') : '');
    return;
  }
  const lw = 400;
  heading(v, v.tr('kTable', { t: t.name }), pad + 2, 44);
  const box = grid(v, pad, 52, lw, columns, t.rows, { ...tap, rowH: 36, headH: 38, minCol: 50, size: 13.5, stretch: true });
  const x = pad + lw + 16;
  const w = r.w - x - pad;
  let y = 34;
  y += sqlBox(v, x, y, w, lines) + 10;
  y += banner(v, x, y, w, m.text, m.tone, 40) + 10;
  heading(v, v.tr('kResult'), x + 2, y + 12);
  y += 20;
  if (s.veil) drawTile(v, { x, y, w, h: Math.min(180, r.h - y - 8) }, 'sieb', v.tr('kTile'));
  else {
    y +=
      grid(
        v,
        x,
        y,
        w,
        run.result.columns.map((c) => ({ name: c.name })),
        run.result.rows.map((q) => q.values),
        { maxH: r.h - y - 10 },
      ).h + 10;
    if (r.h - y > 100) drawTile(v, { x, y, w, h: r.h - y - 8 }, 'sieb', v.tr('kTile'));
  }
  const low = 52 + box.h + 12;
  if (r.h - low > 90) drawTile(v, { x: pad, y: low, w: lw, h: r.h - low - 8 }, s.table === 'tier' || s.table === 'gehege' ? 'zoo' : 'buecherregal', v.tr('keyNote'));
}
