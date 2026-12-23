/** Ansicht „Kopieren“: Eine Formel wandert in andere Zellen; `$` hält Spalte oder Zeile fest. */
import type { Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { calculate, COPY_TABLES, formatOf, sheetOf, valueText, type Table } from './data';
import { addr, formulaText, refText, shift, shiftRef, type Content, type Expr, type Ref, type Value } from './formula';
import { drawGrid } from './grid';
import { arrow, badColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export type CopyId = keyof typeof COPY_TABLES;
export const COPY_IDS = Object.keys(COPY_TABLES) as CopyId[];
export const LOCKS = ['frei', 'spalte', 'zeile', 'beide'] as const;
export type Lock = (typeof LOCKS)[number];
const locked = (r: Ref, k: Lock): Ref => ({ ...r, absCol: k === 'spalte' || k === 'beide', absRow: k === 'zeile' || k === 'beide' });
const ref = (key: string, k: Lock = 'frei'): Ref => locked({ col: key.charCodeAt(0) - 65, row: Number(key[1]), absCol: false, absRow: false }, k);

interface Setup {
  /** Zelle mit der ersten Formel. */
  from: string;
  first: Ref;
  second: string;
  /** Zellen, für die die Formel gebraucht wird. */
  range: readonly string[];
  /** Start: Zielzelle. */
  to: string;
  /** Was in der Zielzelle herauskommen soll. */
  want: (cell: (key: string) => number, key: string) => number;
  photo: ImageKey;
}
export const SETUPS: Record<CopyId, Setup> = {
  kiosk: { from: 'D2', first: ref('B2'), second: 'C2', range: ['D3', 'D4', 'D5'], to: 'D4', want: (c, k) => c(`B${k[1]}`) * c(`C${k[1]}`), photo: 'bon' },
  rabatt: { from: 'C2', first: ref('B2'), second: 'E1', range: ['C3', 'C4', 'C5'], to: 'C3', want: (c, k) => c(`B${k[1]}`) * c('E1'), photo: 'preisschild' },
  reihe: {
    from: 'B2',
    first: ref('A2', 'spalte'),
    second: 'B1',
    range: 'BCDE'
      .split('')
      .flatMap((s) => [2, 3, 4, 5].map((z) => `${s}${z}`))
      .filter((k) => k !== 'B2'),
    to: 'D4',
    want: (c, k) => c(`A${k[1]}`) * c(`${k[0]}1`),
    photo: 'zaehlrahmen',
  },
};
export interface CopyView {
  id: CopyId;
  table: Table;
  setup: Setup;
  lock: Lock;
  to: string;
  all: boolean;
  source: Expr;
  target: Expr;
  /** Verschiebung in Spalten und Zeilen. */
  move: readonly [number, number];
  value: (key: string) => Value;
  /** Zellen mit einer kopierten Formel. */
  filled: readonly string[];
  /** Falsche Werte unter den gebrauchten Zellen. */
  wrong: readonly string[];
  hidden: boolean;
}
const moveOf = (a: string, b: string): [number, number] => [b.charCodeAt(0) - a.charCodeAt(0), Number(b[1]) - Number(a[1])];
/** Zellen, in die man kopieren kann: alle leeren unterhalb der Kopfzeile. */
export function freeCells(id: CopyId): string[] {
  const t = COPY_TABLES[id];
  const out: string[] = [];
  for (let r = 2; r <= t.rows; r++) for (let c = 0; c < t.cols; c++) if (t.cells[addr(c, r)] === undefined && addr(c, r) !== SETUPS[id].from) out.push(addr(c, r));
  return out;
}
export function copyView(idRaw: string, lockRaw: string, toRaw: string, all: boolean, lang: Tv['lang']): Omit<CopyView, 'hidden'> {
  const id = COPY_IDS.find((k) => k === idRaw) ?? 'kiosk';
  const lock = LOCKS.find((k) => k === lockRaw) ?? 'frei';
  const setup = SETUPS[id];
  const table = COPY_TABLES[id];
  const to = freeCells(id).includes(toRaw) ? toRaw : setup.to;
  const source: Expr = { kind: 'bin', op: '*', left: { kind: 'ref', ref: setup.first }, right: { kind: 'ref', ref: ref(setup.second, lock) } };
  const sheet = new Map<string, Content>(sheetOf(table, lang));
  sheet.set(setup.from, source);
  const filled = [...new Set([...(all ? setup.range : []), to])];
  for (const k of filled) sheet.set(k, shift(source, ...moveOf(setup.from, k)));
  const cell = calculate(sheet);
  const value = (k: string) => cell(k.charCodeAt(0) - 65, Number(k[1]));
  const wrong = filled.filter((k) => {
    if (!setup.range.includes(k)) return false;
    const x = value(k);
    return typeof x !== 'number' || Math.abs(x - setup.want((q) => value(q) as number, k)) > 1e-9;
  });
  return { id, table, setup, lock, to, all, source, target: sheet.get(to) as Expr, move: moveOf(setup.from, to), value, filled, wrong };
}
export function copyMessage(v: Tv, s: CopyView): Message {
  const f = formulaText(s.target, v.lang);
  if (s.hidden) return { text: v.tr('kAsk', { a: s.setup.from, z: s.to }), tone: 'info' };
  if (!s.setup.range.includes(s.to) && !s.all) return { text: v.tr('kFree', { z: s.to, f }), tone: 'info' };
  if (s.wrong.length) return s.all ? { text: v.tr('kWrongAll', { n: s.wrong.length, l: s.wrong[0]! }), tone: 'no' } : { text: v.tr('kWrong', { z: s.to, f }), tone: 'no' };
  if (s.all) return { text: v.tr('kGoodAll'), tone: 'ok' };
  return { text: v.tr('kGood', { z: s.to, f }), tone: 'ok' };
}
/** Was aus einem Bezug wird: „C2 → C4“ und warum. */
export function refNote(v: Tv, r: Ref, [dc, dr]: readonly [number, number]): { change: string; why: string } {
  const key = r.absCol && r.absRow ? 'kBoth' : r.absCol ? 'kCol' : r.absRow ? 'kRow' : 'kRel';
  return { change: `${refText(r)} → ${refText(shiftRef(r, dc, dr))}`, why: v.tr(key) };
}

export function drawCopy(v: View, r: Rect, s: CopyView): void {
  const { tr } = v;
  titleRow(v, tr('kTitle'), r.w, tr(`cop_${s.id}`));
  const bottom = footer(v, r, copyMessage(v, s));
  const wide = !v.compact;
  const w = wide ? Math.min(480, r.w * 0.63) : r.w - 16;
  const box = (x: number, y: number, bw: number, key: string, f: string, color: string) => {
    const b: Rect = { x, y, w: bw, h: 34 };
    panel(v, b);
    v.g.fillStyle = color;
    v.g.fillRect(b.x, b.y + 5, 3, b.h - 10);
    text(v, key, b.x + 10, b.y + 17, { size: 14, weight: 700, base: 'middle' });
    let size = 16;
    while (size > 11 && measure(v, f, size, 700, true) > bw - 48) size -= 0.5;
    text(v, f, b.x + 40, b.y + 17, { size, weight: 700, mono: true, base: 'middle' });
  };
  const half = (w - 24) / 2;
  box(8, 34, half, s.setup.from, formulaText(s.source, v.lang), mainColor(v));
  text(v, '→', 8 + half + 12, 51, { size: 16, weight: 700, align: 'center', base: 'middle' });
  box(8 + half + 24, 34, half, s.to, s.hidden ? '=?' : formulaText(s.target, v.lang), warmColor(v));
  const top = 78;
  const rowH = Math.min(wide ? 60 : 46, (bottom - top - 24 - 22) / s.table.rows);
  const h = 24 + rowH * s.table.rows;
  const free = freeCells(s.id);
  const at = drawGrid(
    v,
    { x: 8, y: top, w, h },
    {
      cols: s.table.cols,
      rows: s.table.rows,
      selected: s.to,
      tap: (key) => (free.includes(key) ? tr('labTarget', { z: key }) : null),
      cell: (key) => {
        const x = s.value(key);
        const done = s.filled.includes(key);
        const judged = done && !s.hidden && s.setup.range.includes(key);
        const bad = s.wrong.includes(key);
        return {
          text: done && s.hidden ? '?' : valueText(x, v.fmt, v.lang, formatOf(s.table, key)),
          right: typeof x !== 'string',
          bold: key.endsWith('1') || done,
          frame: key === s.setup.from ? mainColor(v) : judged ? (bad ? badColor(v) : okColor(v)) : done ? warmColor(v) : undefined,
          dash: bad && judged,
          mark: judged ? (bad ? '✗' : '✓') : undefined,
          markColor: bad ? badColor(v) : okColor(v),
        };
      },
    },
  );
  drawMove(v, at(s.setup.from), at(s.to));
  let y = top + h + (wide ? 18 : 16);
  text(v, tr('kTap'), 10, y, { size: 12, color: v.th.muted });
  const x = wide ? w + 24 : 8;
  const pw = r.w - x - 8;
  y = wide ? 34 : y + 8;
  const [dc, dr] = s.move;
  text(v, tr('kMove', { c: signed(v, dc), r: signed(v, dr) }), x, y + 14, { size: 13, weight: 700 });
  y += 24;
  for (const rr of [s.setup.first, ref(s.setup.second, s.lock)]) {
    const note = refNote(v, rr, s.move);
    text(v, s.hidden ? `${refText(rr)} → ?` : note.change, x, y + 14, { size: 14.5, weight: 700, mono: true });
    if (wide) {
      y += 20;
      y += paragraph(v, s.hidden ? '' : note.why, x, y, pw, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 8;
    } else {
      paragraph(v, s.hidden ? '' : note.why, x + 124, y, pw - 124, { size: 12, color: v.th.muted, maxLines: 2 });
      y += 34;
    }
  }
  const room = bottom - y;
  if (room > 60) drawTile(v, { x, y, w: pw, h: room }, s.setup.photo, wide ? tr(`cap_${s.setup.photo}`) : '');
}
const signed = (v: Tv, n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${v.fmt.num(-n, 0)}` : '0');
/** Pfeil von der ersten Formel zur Zielzelle, an den Rändern der Zellen. */
function drawMove(v: View, a: Rect, b: Rect): void {
  const c = (r: Rect): [number, number] => [r.x + r.w / 2, r.y + r.h / 2];
  const [p, q] = [c(a), c(b)];
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (d < 1) return;
  const cut = (r: Rect): number => Math.min(r.w / 2 / Math.max(1e-6, Math.abs(q[0] - p[0]) / d), r.h / 2 / Math.max(1e-6, Math.abs(q[1] - p[1]) / d));
  const u: [number, number] = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  const s = cut(a) - 10;
  const e = d - cut(b) + 9;
  if (e - s > 8) arrow(v, [p[0] + u[0] * s, p[1] + u[1] * s], [p[0] + u[0] * e, p[1] + u[1] * e], mainColor(v), true);
}
