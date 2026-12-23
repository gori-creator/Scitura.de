/** Ansicht „WENN“: Jede Zeile prüft die Bedingung für sich. */
import type { Rect } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { centered, arrow, badColor, box, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { text, type View } from './common';
import { calculate, valueText, type Format } from './data';
import { formulaText, type Content, type Expr, type Op } from './formula';
import { drawGrid } from './grid';
import { drawTile, type ImageKey } from './tiles';

export const OPS = { ge: '>=', gt: '>', eq: '=', le: '<=', lt: '<' } as const satisfies Record<string, Op>;
export type OpId = keyof typeof OPS;
export interface IfCase {
  head: readonly [Txt, Txt, Txt];
  names: readonly Txt[];
  values: readonly number[];
  yes: Txt | number;
  no: Txt | number;
  /** Startwert für die Grenze. */
  limit: number;
  format: Format;
  photo: ImageKey;
}
export const CASES = {
  punkte: {
    head: [txt('Name', 'Name'), txt('Punkte', 'Points'), txt('geschafft?', 'passed?')],
    names: ['Mira', 'Jonas', 'Lea', 'Can', 'Ida'].map((n) => txt(n, n)),
    values: [72, 50, 49, 31, 88],
    yes: txt('ja', 'yes'),
    no: txt('nein', 'no'),
    limit: 50,
    format: 'plain',
    photo: 'rotstift',
  },
  regen: {
    head: [txt('Tag', 'Day'), txt('Regen (mm)', 'Rain (mm)'), txt('Schirm?', 'Umbrella?')],
    names: [txt('Mo', 'Mon'), txt('Di', 'Tue'), txt('Mi', 'Wed'), txt('Do', 'Thu'), txt('Fr', 'Fri')],
    values: [0, 2, 5, 1, 12],
    yes: txt('Schirm', 'umbrella'),
    no: txt('keiner', 'none'),
    limit: 2,
    format: 'plain',
    photo: 'regenschirm',
  },
  versand: {
    head: [txt('Bestellung', 'Order'), txt('Wert', 'Value'), txt('Versand', 'Postage')],
    names: ['A', 'B', 'C', 'D', 'E'].map((n) => txt(`Paket ${n}`, `Parcel ${n}`)),
    values: [12, 30, 45, 29, 31],
    yes: 0,
    no: 4,
    limit: 30,
    format: 'eur',
    photo: 'paket',
  },
} as const satisfies Record<string, IfCase>;
export type CaseId = keyof typeof CASES;
export const CASE_IDS = Object.keys(CASES) as CaseId[];

export interface IfView {
  id: CaseId;
  c: IfCase;
  op: Op;
  limit: number;
  /** Gewählte Zeile der Tabelle (ab 2). */
  row: number;
  formula: (row: number) => Expr;
  /** Ist die Bedingung in dieser Zeile erfüllt? */
  test: (row: number) => boolean;
  out: (row: number) => string | number;
  count: number;
  hidden: boolean;
}
export function ifView(idRaw: string, opRaw: string, limit: number, rowRaw: number, lang: Tv['lang']): Omit<IfView, 'hidden'> {
  const id = CASE_IDS.find((k) => k === idRaw) ?? 'punkte';
  const c: IfCase = CASES[id];
  const op = OPS[(opRaw in OPS ? opRaw : 'ge') as OpId];
  const value = (x: Txt | number): Expr => (typeof x === 'number' ? { kind: 'num', value: x } : { kind: 'text', value: x[lang] });
  const cond = (row: number): Expr => ({ kind: 'bin', op, left: { kind: 'ref', ref: { col: 1, row, absCol: false, absRow: false } }, right: { kind: 'num', value: limit } });
  const formula = (row: number): Expr => ({ kind: 'call', fn: 'IF', args: [cond(row), value(c.yes), value(c.no)] });
  const sheet = new Map<string, Content>();
  c.values.forEach((x, i) => {
    sheet.set(`B${i + 2}`, x);
    sheet.set(`C${i + 2}`, formula(i + 2));
    sheet.set(`D${i + 2}`, cond(i + 2));
  });
  const cell = calculate(sheet);
  const test = (row: number) => cell(3, row) === true;
  return { id, c, op, limit, row: Math.max(2, Math.min(c.values.length + 1, Math.floor(rowRaw) || 2)), formula, test, out: (row) => cell(2, row) as string | number, count: c.values.filter((_, i) => test(i + 2)).length };
}
const shownOp = (op: Op): string => ({ '>=': '≥', '<=': '≤', '<>': '≠' })[op as '>='] ?? op;
export function ifMessage(v: Tv, s: IfView): Message {
  const x = s.c.values[s.row - 2]!;
  const vars = { z: `C${s.row}`, x, o: shownOp(s.op), g: s.limit };
  if (s.hidden) return { text: v.tr('iAsk', vars), tone: 'info' };
  return { text: v.tr(s.test(s.row) ? 'iYes' : 'iNo', { ...vars, a: valueText(s.out(s.row), v.fmt, v.lang, s.c.format) }), tone: 'info' };
}
export function drawIf(v: View, r: Rect, s: IfView): void {
  const { tr } = v;
  titleRow(v, tr('iTitle'), r.w, tr(`case_${s.id}`));
  const bottom = footer(v, r, ifMessage(v, s));
  const wide = !v.compact;
  const w = wide ? Math.min(400, r.w * 0.54) : r.w - 16;
  const bar: Rect = { x: 8, y: 34, w: r.w - 16, h: 34 };
  panel(v, bar);
  text(v, `C${s.row}`, bar.x + 10, bar.y + 17, { size: 14, weight: 700, base: 'middle' });
  text(v, formulaText(s.formula(s.row), v.lang), bar.x + 40, bar.y + 17, { size: wide ? 16 : 13, weight: 700, mono: true, base: 'middle' });
  const top = 78;
  const rows = s.c.values.length + 1;
  const rowH = Math.min(wide ? 52 : 40, (bottom - top - 24 - (wide ? 20 : 0)) / rows);
  const h = 24 + rowH * rows;
  drawGrid(
    v,
    { x: 8, y: top, w, h },
    {
      cols: 3,
      rows,
      selected: `C${s.row}`,
      // Eine ganze Zeile ist antippbar
      tap: (key) => (key[1] === '1' ? null : tr('labRow', { z: key[1]!, w: s.c.names[Number(key[1]) - 2]![v.lang] })),
      cell: (key) => {
        const col = key.charCodeAt(0) - 65;
        const i = Number(key[1]) - 2;
        if (i < 0) return { text: s.c.head[col as 0]![v.lang], bold: true };
        if (col === 0) return { text: s.c.names[i]![v.lang] };
        if (col === 1) return { text: valueText(s.c.values[i]!, v.fmt, v.lang, s.c.format), right: true };
        if (s.hidden) return { text: '?' };
        const ok = s.test(i + 2);
        return { text: valueText(s.out(i + 2), v.fmt, v.lang, s.c.format), bold: true, frame: ok ? okColor(v) : badColor(v), dash: !ok };
      },
    },
  );
  if (wide) text(v, tr('iTap'), 10, top + h + 16, { size: 12, color: v.th.muted });
  const area: Rect = wide ? { x: w + 28, y: top, w: r.w - w - 36, h: 210 } : { x: 8, y: top + h + 10, w: r.w - 16, h: Math.min(180, bottom - top - h - 14) };
  drawDecision(v, area, s);
  const y = area.y + area.h + 14;
  if (bottom - y > 64) drawTile(v, { x: area.x, y, w: area.w, h: bottom - y }, s.c.photo, wide ? tr(`cap_${s.c.photo}`) : '');
}
/** Bedingung oben, darunter die beiden Wege. */
function drawDecision(v: View, r: Rect, s: IfView): void {
  const { tr } = v;
  const yes = s.test(s.row);
  const mid = r.x + r.w / 2;
  const bh = Math.max(34, r.h * 0.28);
  const top: Rect = { x: mid - 85, y: r.y, w: 170, h: bh };
  box(v, top, mainColor(v), { active: true });
  centered(v, `${v.fmt.num(s.c.values[s.row - 2]!, 0)} ${shownOp(s.op)} ${v.fmt.num(s.limit, 0)} ?`, top, { size: 17, weight: 700, mono: true });
  const w = r.w / 2 - 8;
  const y = r.y + r.h - bh;
  ([true, false] as const).forEach((branch, i) => {
    const on = !s.hidden && yes === branch;
    const color = branch ? okColor(v) : badColor(v);
    const b: Rect = { x: r.x + i * (w + 16), y, w, h: bh };
    const x = b.x + w / 2;
    const a: [number, number] = [mid + (i ? 50 : -50), top.y + bh + 2];
    arrow(v, a, [x, y - 4], on ? color : v.th.muted, on);
    box(v, b, color, { active: on, dash: !on });
    const out = branch ? s.c.yes : s.c.no;
    centered(v, typeof out === 'number' ? valueText(out, v.fmt, v.lang, s.c.format) : out[v.lang], b, { size: 16, weight: on ? 700 : 500 });
    text(v, `${on ? '✓ ' : ''}${tr(branch ? 'iTrue' : 'iFalse')}`, i ? b.x + b.w : b.x, (a[1] + y) / 2, { size: 12.5, weight: 700, align: i ? 'right' : 'left', base: 'middle', color: on ? v.th.text : v.th.muted });
  });
}
