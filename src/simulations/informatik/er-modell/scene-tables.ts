/** Ansicht „Tabellen“: Schritt für Schritt vom ER-Diagramm zum relationalen Schema. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, type View } from './common';
import { drawTable, tableH } from './draw';
import { cardText, foreignKeys, homeOf, modelOf, readCards, rowsOf, schemaOf, STEPS, type Card, type Model } from './erm';
import { footer, titleRow, type Message, type Tv } from './parts';
import { drawEr } from './scene-er';
import { drawTile, MODEL_TILE } from './tiles';
import { say } from './words';

export type TablesLook = 'schema' | 'daten';
export interface TablesView {
  model: Model;
  cards: [Card, Card];
  step: number;
  look: TablesLook;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function tablesView(key: string, raw: string, step: number, look: TablesLook): Omit<TablesView, 'hidden'> {
  const model = modelOf(key);
  return { model, cards: readCards(model, raw), step: Math.min(Math.max(0, step), STEPS), look };
}
/** Was in diesem Schritt neu ist: Tabelle und Spalten. */
export function news(s: Pick<TablesView, 'model' | 'cards' | 'step'>): { table: string; cols: string[] } | null {
  if (!s.step) return null;
  if (s.step <= 3) return { table: s.model.entities[s.step - 1]!.name, cols: [] };
  const i = s.step - 4;
  const rel = s.model.relations[i]!;
  const home = homeOf(i, s.cards[i]!);
  if (home < 0) return { table: rel.table, cols: [] };
  const from = s.model.entities[home === i ? i + 1 : i]!;
  return { table: s.model.entities[home]!.name, cols: [from.key, ...rel.attrs] };
}
/** `short`: auf dem Handy ohne Zusatz und Zählung, beides steht im Schema darüber. */
export function tablesMessage(tv: Tv, s: TablesView, short = false): Message {
  const { tr, lang } = tv;
  if (s.hidden && s.blocked) return { text: tr('locked'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!s.step) return { text: tr('sStart'), tone: 'info' };
  const n = (x: string) => say(x, lang);
  if (s.step <= 3) return { text: tr('sEntity', { e: n(s.model.entities[s.step - 1]!.name), k: n(s.model.entities[s.step - 1]!.key) }), tone: 'info' };
  const i = s.step - 4;
  const rel = s.model.relations[i]!;
  const c = s.cards[i]!;
  const [a, b] = [s.model.entities[i]!, s.model.entities[i + 1]!];
  const extra = rel.attrs.length && !short ? ` ${tr('sExtra', { x: rel.attrs.map(n).join(', ') })}` : '';
  const end = s.step === STEPS && !short ? ` ${tr('sEnd', { t: schemaOf(s.model, s.cards).length, f: foreignKeys(schemaOf(s.model, s.cards)) })}` : '';
  const tone = s.step === STEPS ? 'ok' : 'info';
  if (c === 'nm') return { text: tr('sMany', { t: n(rel.table), a: n(a.key), b: n(b.key) }) + extra + end, tone };
  const home = homeOf(i, c) === i ? a : b;
  const other = home === a ? b : a;
  return { text: tr(c === '11' ? 'sOne' : 'sFew', { c: cardText(c), h: n(home.name), k: n(other.key), o: n(other.name) }) + extra + end, tone };
}
export function drawTables(v: View, r: Rect, s: TablesView): void {
  const wide = !v.compact;
  titleRow(v, `${s.model.title[v.lang]}: ${v.tr('sTitle')}`, r.w, v.tr('sStep', { n: s.step, m: STEPS }));
  const bottom = footer(v, r, tablesMessage(v, s, !wide));
  const data = s.look === 'daten';
  const now = s.hidden ? null : news(s);
  // Mit Beispieldaten stehen nur die Tabellen der aktuellen Beziehung da
  const rel = s.step >= 4 ? s.step - 4 : -1;
  const focus = !wide && data;
  const from = focus ? (rel >= 0 ? rel : Math.min(1, Math.max(0, s.step - 2))) : 0;
  const top = wide ? 40 : 32;
  const eh = wide ? bottom - top : focus ? 176 : 268;
  const active = !s.step || s.hidden ? undefined : s.step <= 3 ? `e${s.step - 1}` : `r${rel}`;
  drawEr(v, { x: 8, y: top, w: wide ? 336 : r.w - 16, h: eh }, s.model, { cards: s.cards, tap: true, active, from, to: focus ? from + 1 : 2 });
  const x = wide ? 372 : 8;
  const w = wide ? r.w - x - 8 : r.w - 16;
  let y = wide ? top : top + eh + 6;
  if (wide) {
    heading(v, v.tr(data ? 'sData' : 'sSchema'), x, y + 8);
    y += 18;
  }
  const show = s.hidden ? 0 : s.step;
  const tables = schemaOf(s.model, s.cards, show);
  const rows = rowsOf(s.model, s.cards, show);
  const list = tables.map((t, i) => ({ t, rows: rows[i]!, i })).filter(({ t, i }) => !data || (t.rel >= 0 ? t.rel === rel : rel >= 0 ? i === rel || i === rel + 1 : wide || i >= from));
  const line = wide ? 18 : data ? 16 : 17;
  const full = list.reduce((h, q) => h + tableH(data ? q.rows.length : 0, line), 0);
  const gap = Math.max(3, Math.min(wide ? 16 : 10, (bottom - y - full) / Math.max(1, list.length)));
  for (const q of list) {
    const on = now?.table === q.t.name;
    y += drawTable(v, x, y, w, q.t, { rows: data ? q.rows : undefined, active: on, fresh: on && now.cols.length ? (c) => now.cols.includes(c) : undefined, line }) + gap;
  }
  if (!list.length) {
    y += paragraph(v, v.tr(s.hidden ? 'sHide' : 'sEmpty'), x, y, w, { size: 13.5, color: v.th.muted }) + 10;
    if (bottom - y > 90) drawTile(v, { x, y, w, h: Math.min(bottom - y, wide ? 260 : 170) }, MODEL_TILE[s.model.key]!);
  } else if (bottom - y > 34 && wide) {
    paragraph(v, v.tr('sLegend'), x, bottom - 34, w, { size: 12, color: v.th.muted, maxLines: 2 });
    const free = bottom - 44 - y;
    if (free > 80) drawTile(v, { x, y, w, h: Math.min(free, 230) }, MODEL_TILE[s.model.key]!);
  }
}
