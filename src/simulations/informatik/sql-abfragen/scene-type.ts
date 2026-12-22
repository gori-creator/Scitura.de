/** Ansicht „SQL tippen“: Abfrage in der Reihenfolge der Auswertung, Schritt für Schritt. */
import { type Rect } from '../../../sim-core';
import { conditionOperands, findTable, runSql, tokenizeSql, type Condition, type Operand, type Query, type Relation, type ResultColumn, type SqlError, type SqlRun, type Stage, type Table } from '../../../sim-core/info';
import { heading, paragraph, type View } from './common';
import { DATABASES, DB_NAMES, type DbId, type Lang } from './data';
import { lineOfStage } from './model';
import { banner, errorBox, grid, gridWidths, groupColor, linesOf, okColor, sqlBox, tableColumns, titleRow, type GridColumn, type Tone, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface TypeState {
  sql: string;
  db: DbId;
  /** 1 = Überblick, danach ein Schritt je Teil der Auswertung. */
  step: number;
  hidden: boolean;
}

export const typeRun = (s: Pick<TypeState, 'sql' | 'db'>, lang: Lang): SqlRun | { error: SqlError } => runSql(s.sql, DATABASES[s.db][lang]);
export function typeSteps(s: Pick<TypeState, 'sql' | 'db'>, lang: Lang): number {
  const r = typeRun(s, lang);
  return 'error' in r ? 1 : r.stages.length + 1;
}

/** Fehlermeldung in Worten; `want` mit # steht für eine Art von Wort. */
export function errorText(v: Tv, e: SqlError): string {
  const want = e.want?.startsWith('#') ? v.tr(`want_${e.want.slice(1)}`) : (e.want ?? '');
  if (e.code === 'expect') return v.tr(e.found ? 'e_expect' : 'e_expectEnd', { w: want, f: e.found });
  return v.tr(`e_${e.code}`, { f: e.found });
}

const nameList = (r: Relation) => r.columns.map((c) => c.name).join(', ');

export function typeMessage(v: Tv, s: TypeState): { text: string; tone: Tone } {
  const r = typeRun(s, v.lang);
  if ('error' in r) return { text: errorText(v, r.error), tone: 'no' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.step <= 1) return { text: v.tr('tStart', { n: r.stages.length }), tone: 'info' };
  const last = s.step > r.stages.length;
  const st = r.stages[Math.min(s.step, r.stages.length + 1) - 2]!;
  const [a, b] = [st.before.rows.length, st.after.rows.length];
  const k = r.stages.slice(0, s.step - 2).filter((x) => x.kind === 'join').length + 1;
  const ref = st.kind === 'join' ? r.query.from[k]! : r.query.from[0]!;
  const vars: Record<string, string | number> = { a, b, d: a - b, t: ref.name, p: st.pairs ?? 0, c: nameList(st.after), g: r.query.groupBy.map((x) => x.name).join(', ') };
  const key = st.kind === 'join' ? (ref.on ? 't_join' : 't_cross') : st.kind === 'group' && !r.query.groupBy.length ? 't_groupAll' : `t_${st.kind}`;
  // „= NULL“ ist erlaubt, passt aber nie: gleich sagen, wie es richtig geht
  const nullish = st.kind === 'where' && conditionOperands(r.query.where).some((o) => o.kind === 'value' && o.value === null);
  return { text: v.tr(key, vars) + (nullish ? ` ${v.tr('tNull')}` : '') + (last ? ` ${v.tr(b === 1 ? 'tEndOne' : 'tEnd', { n: b })}` : ''), tone: last ? 'ok' : 'info' };
}

/** Spalten, die in der Abfrage vorkommen (bei * alle); Verbund-Bedingungen erst ab der Tabelle Nr. `joined`. */
export function usedColumns(q: Query, columns: readonly ResultColumn[], joined = 0): boolean[] {
  const refs: { table: string | null; name: string }[] = [];
  const op = (o: Operand | null) => {
    if (o?.kind === 'column') refs.push(o);
    if (o?.kind === 'agg' && o.arg) refs.push(o.arg);
  };
  const cond = (c: Condition | null): void => {
    if (!c) return;
    if (c.kind === 'compare') {
      op(c.left);
      op(c.right);
    } else if (c.kind === 'null') op(c.arg);
    else if (c.kind === 'not') cond(c.arg);
    else {
      cond(c.left);
      cond(c.right);
    }
  };
  q.items.forEach((x) => op(x.expr));
  q.from.slice(joined).forEach((t) => cond(t.on));
  cond(q.where);
  q.groupBy.forEach(op);
  cond(q.having);
  q.orderBy.forEach((x) => op(x.expr));
  const low = (x: string | null) => (x ?? '').toLowerCase();
  const all = q.items.some((x) => !x.expr);
  return columns.map((c) => all || refs.some((f) => low(f.name) === low(c.name) && (!f.table || !c.table || low(f.table) === low(c.table))));
}

interface Shown {
  columns: GridColumn[];
  pick: number[];
  more: number;
}
/** Wählt die Spalten einer Zwischentabelle: benutzte zuerst, weitere nur, wenn Platz ist. */
function choose(v: View, rel: Relation, q: Query, w: number, raw: boolean, joined: number): Shown {
  const twice = (n: string) => rel.columns.filter((c) => c.name === n).length > 1;
  const cols: GridColumn[] = rel.columns.map((c) => ({ name: twice(c.name) && c.table ? `${c.table}.${c.name}` : c.name }));
  let pick = cols.map((_, i) => i);
  const need = (list: number[]) =>
    gridWidths(
      v,
      list.map((i) => cols[i]!),
      rel.rows.map((r) => list.map((i) => r.values[i]!)),
      12,
    ).reduce((s, n) => s + n, 0);
  if (raw) {
    // Erst unbenutzte Spalten weglassen, dann die Schlüssel schon verbundener Tabellen
    for (const from of [0, joined]) {
      if (need(pick) <= w) break;
      const used = usedColumns(q, rel.columns, from);
      pick = pick.filter((i) => used[i]);
    }
    if (!pick.length) pick = [0];
  }
  // Immer noch zu breit (SELECT * über mehrere Tabellen): hinten kürzen
  while (pick.length > 2 && need(pick) > w) pick.pop();
  return { columns: pick.map((i) => cols[i]!), pick, more: cols.length - pick.length };
}

function schemaText(v: View, db: DbId): string {
  return `${DB_NAMES[db][v.lang]}: ${DATABASES[db][v.lang].map((t) => `${t.name}(${t.columns.map((c) => c.name).join(', ')})`).join(' · ')}`;
}

/** Ausgangstabellen der Abfrage; auf dem Handy mit weniger Zeilen, wenn der Platz fehlt. */
function drawSources(v: View, x: number, y: number, w: number, h: number, run: SqlRun, db: DbId): { h: number; w: number } {
  const tables = run.query.from.flatMap((f) => findTable(DATABASES[db][v.lang], f.name) ?? []).filter((t, i, all) => all.indexOf(t) === i);
  const widths = tables.map((t) => gridWidths(v, tableColumns(t), t.rows, v.compact ? 11 : 12).reduce((s, n) => s + n, 0));
  const side = widths.reduce((s, n) => s + n, 0) + 10 * (tables.length - 1) <= w;
  let at = x;
  let used = 0;
  const each = side ? h : (h - 6) / tables.length;
  tables.forEach((t: Table, i) => {
    const ty = y + (side ? 0 : used);
    heading(v, t.name, at + 2, ty + 12);
    const box = grid(v, at, ty + 18, side ? widths[i]! + 1 : w, tableColumns(t), t.rows, { size: v.compact ? 11 : 12, maxH: each - 26, rowH: v.compact ? 18 : 21 });
    if (side) {
      at += widths[i]! + 11;
      used = Math.max(used, box.h + 22);
    } else used += box.h + 26;
  });
  return { h: used, w: side ? at - x : w };
}

export function drawType(v: View, r: Rect, s: TypeState): void {
  const run = typeRun(s, v.lang);
  const pad = 8;
  const full = r.w - 2 * pad;
  if ('error' in run) {
    titleRow(v, v.tr('tError'), r.w);
    const e = run.error;
    let len = 1;
    try {
      len = tokenizeSql(s.sql).find((t) => t.pos === e.pos)?.length ?? 1;
    } catch {
      len = Math.max(1, e.found.length);
    }
    let y = 34;
    y += errorBox(v, pad, y, full, s.sql, e.pos, len) + 10;
    y += banner(v, pad, y, full, errorText(v, e), 'no', 40) + 16;
    heading(v, v.tr('tSchema'), pad + 2, y + 10);
    y += 18;
    for (const db of ['bib', 'zoo'] as const) y += paragraph(v, schemaText(v, db), pad + 2, y, full - 4, { size: 13, color: v.th.muted }) + 6;
    if (r.h - y > 90) drawTile(v, { x: pad, y: y + 6, w: full, h: Math.min(220, r.h - y - 14) }, 'karteikasten', v.tr('tTileKasten'));
    return;
  }
  const n = run.stages.length + 1;
  const step = s.hidden ? 1 : Math.min(s.step, n);
  titleRow(v, v.tr(v.compact ? 'tTitleShort' : 'tTitle'), r.w, s.hidden ? undefined : { i: step, n });
  const lines = linesOf(run.query);
  const stage: Stage | null = step > 1 ? run.stages[step - 2]! : null;
  const m = typeMessage(v, { ...s, step });
  let y = 32;
  const sw = v.compact ? full : full - 214;
  const sqlH = sqlBox(v, pad, y, sw, lines, stage ? lineOfStage(run, step - 2, lines) : -1);
  if (!v.compact) drawTile(v, { x: pad + sw + 14, y, w: 200, h: Math.max(110, sqlH) }, 'lupe');
  y += (v.compact ? sqlH : Math.max(110, sqlH)) + 8;
  y += banner(v, pad, y, full, m.text, m.tone, 40) + 10;
  if (!stage) {
    const used = drawSources(v, pad, y, full, r.h - y - (v.compact ? 8 : 44), run, s.db);
    const left = r.h - y - used.h;
    const free = full - used.w - 16;
    if (!v.compact && free > 180) drawTile(v, { x: r.w - pad - Math.min(free, 380), y: y + 18, w: Math.min(free, 380), h: Math.max(120, used.h - 20) }, 'karteikasten', v.tr('tTileKasten'));
    if (v.compact && left > 90) drawTile(v, { x: pad, y: y + used.h + 6, w: full, h: Math.min(170, left - 14) }, 'lupe', left > 130 ? v.tr('tTile') : '');
    else if (!v.compact && left > 34) paragraph(v, v.tr('keyNote'), pad + 2, r.h - 30, full, { size: 12.5, color: v.th.muted, maxLines: 1 });
    return;
  }

  const filter = Boolean(stage.keep);
  const raw = (k: Stage['kind'], after: boolean) => ['from', 'join', 'where'].includes(k) || (!after && (k === 'group' || k === 'select') && !run.stages.some((x) => x.kind === 'group' && x !== stage));
  const colW = v.compact ? full : (full - 20) / 2;
  /** Nummer der Tabelle, die in diesem Schritt dazukommt (danach: alle verbunden). */
  const joined = stage.kind === 'join' ? run.stages.indexOf(stage) : run.query.from.length;
  const groupOf = new Map<number, number>();
  if (stage.kind === 'group') stage.groups!.forEach((g, i) => g.forEach((row) => groupOf.set(row, i)));
  const draw = (rel: Relation, after: boolean, x: number, top: number, maxH: number): number => {
    const c = choose(v, rel, run.query, colW, raw(stage.kind, after), joined);
    heading(v, v.tr((after ? 'tAfter' : 'tBefore') + (rel.rows.length === 1 ? 'One' : ''), { n: rel.rows.length }) + (c.more ? ` · ${v.tr(c.more === 1 ? 'tMoreColsOne' : 'tMoreCols', { n: c.more })}` : ''), x + 2, top + 12);
    return (
      20 +
      grid(
        v,
        x,
        top + 20,
        colW,
        c.columns,
        rel.rows.map((q) => c.pick.map((i) => q.values[i]!)),
        {
          maxH: maxH - 22,
          rowH: v.compact ? 20 : 23,
          dropped: (i) => !after && filter && !stage.keep![i],
          tint: (i) => (stage.kind === 'group' ? groupColor(v, after ? i : groupOf.get(i)!) : filter && (after || stage.keep![i]) ? okColor(v) : null),
        },
      ).h
    );
  };
  const room = r.h - y - 6;
  if (v.compact) {
    // Schmal: beim Aussortieren reicht die Tabelle mit den Strichen, sonst zählt das Ergebnis
    if (stage.kind === 'group') {
      const h = draw(stage.before, false, pad, y, room - 26 - 21 * (stage.after.rows.length + 1));
      draw(stage.after, true, pad, y + h + 6, room - h - 6);
      return;
    }
    const h = draw(filter ? stage.before : stage.after, !filter, pad, y, room);
    if (room - h > 90) drawTile(v, { x: pad, y: y + h + 10, w: full, h: Math.min(150, room - h - 12) }, filter ? 'sieb' : 'lupe');
    return;
  }
  if (stage.kind === 'from') {
    const h = draw(stage.after, true, pad, y, room);
    const x = pad + colW + 20;
    drawTile(v, { x, y: y + 18, w: colW, h: Math.min(170, Math.max(90, h - 18)) }, 'karteikasten', v.tr('tTileKasten'));
    return;
  }
  const h = Math.max(draw(stage.before, false, pad, y, room), draw(stage.after, true, pad + colW + 20, y, room));
  if (room - h > 110) drawTile(v, { x: pad, y: y + h + 14, w: full, h: Math.min(170, room - h - 16) }, 'karteikasten', v.tr('tTileKasten'));
}

/** Kurzform des Ergebnisses für die Anzeige „Ergebnis“. */
export function resultText(v: Tv, run: SqlRun): string {
  const { rows, columns } = run.result;
  return v.tr(rows.length === 1 ? 'resOne' : 'res', { n: rows.length, c: columns.map((c) => c.name).join(', ') });
}
