/** Ansicht „Anomalien“: denselben Auftrag in einer Tabelle und zerlegt ausführen. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { formTables, insertRows, lostFacts, readRows, removeTarget, updateTargets, type Form, type Op } from './anomaly';
import { exampleOf, type Example } from './data';
import { footer, titleRow, type Message, type Tv } from './parts';
import { drawGrids, fitRow, type GridLook, type Item, type Mark } from './table';
import { drawTile, EXAMPLE_TILE } from './tiles';
import { say } from './words';

export interface AnomalyView {
  e: Example;
  op: Op;
  form: Form;
  /** Ändern: angetippte Zeilen. */
  rows: number[];
  /** Einfügen und Löschen: ausgeführt. */
  done: boolean;
  hidden: boolean;
}
export function anomalyView(key: string, op: Op, form: Form, raw: string, done: boolean): Omit<AnomalyView, 'hidden'> {
  const e = exampleOf(key);
  const t = updateTargets(e, form);
  return { e, op, form, rows: op === 'aendern' ? readRows(raw, formTables(e, form)[t.table]!.rows.length) : [], done };
}
/** Ist der Änderungsauftrag vollständig und ohne falsche Zeile erledigt? */
export function updated(s: Pick<AnomalyView, 'e' | 'form' | 'rows'>): boolean {
  const t = updateTargets(s.e, s.form);
  return t.rows.length === s.rows.length && t.rows.every((r) => s.rows.includes(r));
}
export function anomalyMessage(tv: Tv, s: AnomalyView): Message {
  const { tr, lang } = tv;
  const { e } = s;
  const n = (x: string) => say(x, lang);
  const one = s.form === 'eine';
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.op === 'aendern') {
    const t = updateTargets(e, s.form);
    const wrong = s.rows.find((r) => !t.rows.includes(r));
    const u = e.update;
    if (wrong !== undefined) return { text: tr('aWrong', { n: wrong + 1, of: n(u.of), v: n(u.value) }), tone: 'no' };
    if (!s.rows.length) return { text: tr('aTap'), tone: 'info' };
    const open = t.rows.length - s.rows.length;
    if (open) return { text: tr('aOpen', { k: open, c: n(u.col) }), tone: 'no' };
    return one ? { text: tr('aDoneOne', { k: t.rows.length }), tone: 'no' } : { text: tr('aDoneSplit', { t: n(formTables(e, 'zerlegt')[t.table]!.name) }), tone: 'ok' };
  }
  if (!s.done) return { text: tr(s.op === 'einfuegen' ? 'iAsk' : 'dAsk'), tone: 'info' };
  if (s.op === 'einfuegen') {
    if (one)
      return {
        text: tr('iFail', {
          c: e.pk
            .filter((k) => !(k in e.insert.values))
            .map(n)
            .join(', '),
        }),
        tone: 'no',
      };
    const names = insertRows(e, 'zerlegt').map((q) => n(formTables(e, 'zerlegt')[q.table]!.name));
    return { text: tr('iOk', { t: names.join(', ') }), tone: 'ok' };
  }
  if (!one) return { text: tr('dOk', { t: n(e.names.both!) }), tone: 'ok' };
  const lost = lostFacts(e, 'eine').map((f) => `${n(f.col)} ${n(f.was)}`);
  return { text: tr('dLost', { k: lost.length, l: lost.join(', ') }), tone: 'no' };
}
export function drawAnomaly(v: View, r: Rect, s: AnomalyView): void {
  const { e } = s;
  const wide = !v.compact;
  titleRow(v, `${e.title[v.lang]}: ${v.tr(`op_${s.op}`)}`, r.w, v.tr(`form_${s.form}`));
  const bottom = footer(v, r, anomalyMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 36 : 30;
  if (wide) {
    heading(v, v.tr('aJob'), 8, y + 10);
    y += 14;
  }
  const text = s.op === 'aendern' ? e.update.text : s.op === 'einfuegen' ? e.insert.text : e.remove.text;
  y += paragraph(v, text[v.lang], 8, y, w, { size: wide ? 15 : 13.5, weight: 600, maxLines: 3 }) + 8;

  const tables = formTables(e, s.form);
  const target = updateTargets(e, s.form);
  const added = s.op === 'einfuegen' && s.done && !s.hidden ? insertRows(e, s.form) : [];
  const gone = removeTarget(e, s.form);
  const lost = s.op === 'loeschen' && s.done && !s.hidden ? lostFacts(e, s.form) : [];
  const build = (rowH: number): Item[] =>
    tables.map((t, ti) => {
      const rows = t.rows.map((x) => [...x]);
      const plus = added.find((q) => q.table === ti);
      if (plus) rows.push(plus.row);
      const here = s.op === 'aendern' && ti === target.table;
      if (here && !s.hidden) for (const i of s.rows) rows[i]![target.col] = e.update.to;
      const cols = t.cols.map((c) => c.name);
      const mark = (row: number, col: number): Mark | null => {
        if (here && row >= 0 && col === target.col && s.rows.includes(row)) return s.hidden ? 'hot' : target.rows.includes(row) ? 'new' : 'bad';
        if (plus && row === t.rows.length) return plus.ok ? 'new' : t.cols[col]!.pk && !plus.row[col] ? 'bad' : null;
        if (lost.length && ti === gone.table && row === gone.row && lost.some((f) => f.col === cols[col])) return 'bad';
        return null;
      };
      const o: GridLook = {
        mark,
        fill: tables.length === 1,
        rowH: here ? 45 : rowH,
        struck: (row) => s.op === 'loeschen' && s.done && ti === gone.table && row === gone.row,
        active: here || !!plus || (s.op === 'loeschen' && ti === gone.table),
        minRows: s.op === 'einfuegen' && tables.length === 1 ? t.rows.length + 1 : 0,
        tapRow: here ? (row) => ({ id: `z-${row}`, label: `${v.tr('row', { n: row + 1 })}: ${t.rows[row]!.map((c) => say(c, v.lang)).join(', ')}` }) : undefined,
      };
      return { t: { ...t, rows }, o };
    });
  const gap = wide ? 16 : 7;
  const most = tables.length === 1 ? (wide ? 34 : 30) : wide ? 21 : 18;
  const p = drawGrids(v, { x: 8, y, w }, build(fitRow(v, w, bottom - y, most, build, gap)), gap);
  y += p.h + 10;
  if (bottom - y > (wide ? 60 : 90)) drawTile(v, { x: 8, y, w, h: Math.min(bottom - y, 210) }, EXAMPLE_TILE[e.key]!);
  else if (p.free.w > 150 && p.free.h > 90) drawTile(v, p.free, EXAMPLE_TILE[e.key]!);
}
