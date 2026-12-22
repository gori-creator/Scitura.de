/** Gemeinsame Teile der Ansichten: Farben, Titel, Meldung, SQL-Text und Tabellen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { queryLines, SQL_KEYWORDS, type Query, type SqlValue, type Table } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import { showValue } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
/** Farben der Gruppen; ab der sechsten Gruppe von vorn, die Nummer unterscheidet sie weiter. */
export const groupColor = (v: Pick<View, 'th'>, i: number): string => v.th.series[[0, 3, 2, 4, 1][i % 5]!]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? okColor(v) : tone === 'no' ? badColor(v) : mainColor(v);
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s;
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

/** Wert als Text in der Sprache der Seite. */
export const cellText = (v: Pick<View, 'fmt'>, x: SqlValue): string => showValue(x, (n) => v.fmt.num(n, 1));

export function titleRow(v: View, s: string, w: number, step?: { i: number; n: number }): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (step) text(v, v.tr(v.compact ? 'stepShort' : 'stepOf', { i: step.i, n: step.n }), w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* SQL-Text                                                            */
/* ------------------------------------------------------------------ */

const KEYWORDS = new Set<string>(SQL_KEYWORDS);

/** SQL-Zeilen im Kasten, Schlüsselwörter fett; `active` hinterlegt eine Zeile. Gibt die Höhe zurück. */
export function sqlBox(v: View, x: number, y: number, w: number, lines: readonly string[], active = -1): number {
  let size = v.compact ? 12 : 13.5;
  // Lieber etwas kleiner als eine Bedingung in zwei Zeilen
  const longest = Math.max(...lines.map((l) => l.length));
  while (size > 11.5 && longest * measure(v, 'M', size, 400, true) > w - 24) size -= 0.5;
  const lh = v.compact ? 18 : 20;
  const cw = measure(v, 'M', size, 400, true);
  const g = v.g;
  const rows = lines.flatMap((line, i) => wrap(v, line, longest * cw > w - 20 ? w - 24 - 2 * cw : w, size, 400, true).map((s, k) => ({ s: k ? `  ${s}` : s, i })));
  const h = rows.length * lh + 10;
  g.save();
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.restore();
  rows.forEach(({ s, i }, k) => {
    const ry = y + 5 + k * lh;
    if (i === active) {
      g.save();
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.35 : 0.18);
      g.fillRect(x + 3, ry, w - 6, lh);
      g.restore();
    }
    let at = x + 10;
    // Text in Anführungszeichen bleibt normal, auch wenn darin ein Schlüsselwort steht
    for (const part of s.split(/('[^']*'|[^\p{L}_]+)/u)) {
      if (!part) continue;
      const key = KEYWORDS.has(part);
      text(v, part, at, ry + lh / 2 + 0.5, { size, mono: true, weight: key ? 700 : 400, base: 'middle', color: key ? mainColor(v) : v.th.text });
      at += cw * [...part].length;
    }
  });
  return h;
}
export const linesOf = (q: Query): string[] => queryLines(q);

/** Unzerlegter Text mit markierter Fehlerstelle. */
export function errorBox(v: View, x: number, y: number, w: number, sql: string, pos: number, length: number): number {
  const size = v.compact ? 12.5 : 14;
  const lh = 22;
  const cw = measure(v, 'M', size, 400, true);
  const per = Math.max(10, Math.floor((w - 20) / cw));
  const chars = [...`${sql} `];
  // Lage jedes Zeichens; Wörter kommen als Ganzes in die nächste Zeile
  const at: { col: number; row: number }[] = [];
  let [col, row] = [0, 0];
  chars.forEach((c, i) => {
    const end = chars.indexOf(' ', i);
    const word = i === 0 || chars[i - 1] === ' ' ? (end < 0 ? chars.length : end) - i : 1;
    if (col > 0 && col + Math.min(word, per) > per && c !== ' ') [col, row] = [0, row + 1];
    at.push({ col, row });
    col++;
  });
  const rows = row + 1;
  const h = rows * lh + 10;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.restore();
  chars.forEach((c, i) => {
    const cx = x + 10 + at[i]!.col * cw;
    const cy = y + 5 + at[i]!.row * lh;
    const bad = i >= pos && i < pos + Math.max(1, length);
    if (bad) {
      g.save();
      g.fillStyle = withAlpha(badColor(v), 0.3);
      g.fillRect(cx, cy + 1, cw, lh - 4);
      g.fillStyle = badColor(v);
      g.fillRect(cx, cy + lh - 4, cw, 2);
      g.restore();
    }
    text(v, c, cx, cy + lh / 2, { size, mono: true, weight: bad ? 700 : 400, base: 'middle' });
  });
  return h;
}

/* ------------------------------------------------------------------ */
/* Tabellen                                                            */
/* ------------------------------------------------------------------ */

export interface GridColumn {
  name: string;
  /** Unterstreichung im Kopf: Primär- oder Fremdschlüssel. */
  key?: 'primary' | 'foreign' | null;
  /** Ausgeblendete Spalte (blass, mit Strich). */
  off?: boolean;
  mark?: boolean;
}
export interface GridOptions {
  rowH?: number;
  headH?: number;
  /** Schmalste Spalte, damit sie sich antippen lässt. */
  minCol?: number;
  size?: number;
  /** Farbe einer Zeile oder `null`. */
  tint?: (row: number) => string | null;
  /** Zeile fällt weg: blass und durchgestrichen. */
  dropped?: (row: number) => boolean;
  /** Rahmen um einzelne Zellen. */
  boxed?: (row: number, col: number) => boolean;
  /** Tabelle auf die ganze Breite ziehen. */
  stretch?: boolean;
  maxH?: number;
  tapCell?: (row: number, col: number, r: Rect) => void;
  tapHead?: (col: number, r: Rect) => void;
}
export interface GridBox {
  w: number;
  h: number;
  /** Zahl der gezeichneten Zeilen. */
  shown: number;
  rowRect: (row: number) => Rect;
}

export const tableColumns = (t: Table): GridColumn[] => t.columns.map((c) => ({ name: c.name, key: c.key === 'primary' ? 'primary' : c.key ? 'foreign' : null }));

/** Natürliche Breiten der Spalten. */
export function gridWidths(v: View, columns: readonly GridColumn[], rows: readonly (readonly SqlValue[])[], size: number, minCol = 0): number[] {
  return columns.map((c, i) => Math.max(minCol, measure(v, c.name, size - 0.5, 700) + 12, ...rows.map((r) => measure(v, cellText(v, r[i] ?? null), size) + 12)));
}

/** Text auf eine Breite kürzen. */
function fit(v: View, s: string, w: number, size: number, weight: number): string {
  if (measure(v, s, size, weight) <= w) return s;
  let k = s.length;
  while (k > 1 && measure(v, `${s.slice(0, k)}…`, size, weight) > w) k--;
  return `${s.slice(0, k)}…`;
}

/** Tabelle mit Kopfzeile. Zu breite Tabellen werden erst kleiner, dann gekürzt; zu lange enden mit „… n weitere“. */
export function grid(v: View, x: number, y: number, maxW: number, columns: readonly GridColumn[], rows: readonly (readonly SqlValue[])[], o: GridOptions = {}): GridBox {
  const g = v.g;
  const rowH = o.rowH ?? (v.compact ? 20 : 22);
  const headH = o.headH ?? rowH + 2;
  let size = o.size ?? (v.compact ? 12 : 13);
  let widths = gridWidths(v, columns, rows, size, o.minCol);
  const sum = () => widths.reduce((s, n) => s + n, 0);
  while (sum() > maxW && size > 11) {
    size = Math.max(11, size - 0.5);
    widths = gridWidths(v, columns, rows, size, o.minCol);
  }
  const total = sum();
  if (total > maxW) widths = widths.map((n) => (n * maxW) / total);
  else if (o.stretch) widths = widths.map((n) => n + (maxW - total) / widths.length);
  const w = Math.min(maxW, sum());
  const room = o.maxH ? Math.max(1, Math.floor((o.maxH - headH) / rowH)) : rows.length;
  const cut = rows.length > room;
  const shown = cut ? Math.max(0, room - 1) : rows.length;
  const h = headH + (cut ? shown + 1 : shown) * rowH;
  const lefts = widths.map((_, i) => x + widths.slice(0, i).reduce((s, n) => s + n, 0));

  g.save();
  roundRect(g, x, y, w, Math.max(headH, h), 6);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.04 : 0.02);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.22);
  g.lineWidth = 1;
  g.stroke();
  g.clip();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.14 : 0.08);
  g.fillRect(x, y, w, headH);
  columns.forEach((c, i) => {
    if (!c.mark) return;
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.35 : 0.2);
    g.fillRect(lefts[i]!, y, widths[i]!, headH);
  });
  for (let r = 0; r < shown; r++) {
    const ry = y + headH + r * rowH;
    const tint = o.tint?.(r);
    if (tint) {
      g.fillStyle = withAlpha(tint, v.th.dark ? 0.3 : 0.17);
      g.fillRect(x, ry, w, rowH);
    }
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(x, ry, w, 1);
  }
  g.restore();

  columns.forEach((c, i) => {
    const lx = lefts[i]! + 6;
    const label = fit(v, c.name, widths[i]! - 9, size - 0.5, 700);
    const cy = y + headH / 2;
    text(v, label, lx, cy, { size: size - 0.5, weight: 700, base: 'middle', color: c.off ? v.th.muted : v.th.text });
    if (c.key || c.off) {
      g.save();
      g.strokeStyle = c.off ? v.th.muted : v.th.text;
      g.lineWidth = 1.2;
      if (c.key === 'foreign' && !c.off) g.setLineDash([3, 2]);
      const ly = c.off ? cy : cy + size / 2 + 2;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx + measure(v, label, size - 0.5, 700), ly);
      g.stroke();
      g.restore();
    }
    o.tapHead?.(i, { x: lefts[i]!, y, w: widths[i]!, h: headH });
  });
  for (let r = 0; r < shown; r++) {
    const ry = y + headH + r * rowH;
    const out = o.dropped?.(r) ?? false;
    columns.forEach((c, i) => {
      const value = rows[r]![i] ?? null;
      const pale = out || c.off || value === null;
      const label = fit(v, cellText(v, value), widths[i]! - 9, size, 400);
      g.save();
      if (out || c.off) g.globalAlpha = 0.6;
      text(v, label, lefts[i]! + 6, ry + rowH / 2 + 0.5, { size, base: 'middle', color: pale ? v.th.muted : v.th.text });
      g.restore();
      if (o.boxed?.(r, i)) {
        g.save();
        roundRect(g, lefts[i]! + 1.5, ry + 1.5, widths[i]! - 3, rowH - 3, 5);
        g.strokeStyle = mainColor(v);
        g.lineWidth = 2.2;
        g.stroke();
        g.restore();
      }
      o.tapCell?.(r, i, { x: lefts[i]!, y: ry, w: widths[i]!, h: rowH });
    });
    if (out) {
      g.save();
      g.strokeStyle = withAlpha(v.th.muted, 0.55);
      g.beginPath();
      g.moveTo(x + 4, ry + rowH / 2);
      g.lineTo(x + w - 4, ry + rowH / 2);
      g.stroke();
      g.restore();
    }
  }
  if (cut) text(v, v.tr('more', { n: rows.length - shown }), x + 6, y + headH + shown * rowH + rowH / 2, { size: 11.5, base: 'middle', color: v.th.muted });
  if (!rows.length) text(v, v.tr('empty'), x + 2, y + headH + 15, { size: 12.5, color: v.th.muted });
  return { w, h: rows.length ? h : headH + 22, shown, rowRect: (r) => ({ x, y: y + headH + r * rowH, w, h: rowH }) };
}
