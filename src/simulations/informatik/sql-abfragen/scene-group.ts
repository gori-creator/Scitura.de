/** Ansicht „Gruppieren“: Zeilen mit gleichem Wert bilden eine Gruppe, je Gruppe entsteht eine Zahl. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, text, type View } from './common';
import { clickTable, groupRun, groupSql, GROUPINGS, type AggId } from './model';
import { banner, cellText, grid, groupColor, mainColor, okColor, sqlBox, tableColumns, titleRow, type Tone, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface GroupState {
  id: string;
  fn: AggId;
  /** HAVING COUNT(*) >= having; 0 = ohne. */
  having: number;
  /** Gewählte Gruppe (0-basiert). */
  pick: number;
  hidden: boolean;
}
export interface GroupRow {
  key: string;
  /** Name in Sätzen; bei Zahlen und NULL mit der Spalte davor („leser_id 1“). */
  name: string;
  /** Zeilennummern in der Tabelle. */
  rows: readonly number[];
  values: number[];
  result: number;
  kept: boolean;
}

export function groupRows(v: Pick<View, 'fmt' | 'lang'>, s: Pick<GroupState, 'id' | 'fn' | 'having'>): GroupRow[] {
  const spec = GROUPINGS.find((g) => g.id === s.id) ?? GROUPINGS[0];
  const t = clickTable(spec.table, v.lang);
  // Ohne HAVING rechnen, damit auch die aussortierten Gruppen sichtbar bleiben
  const stage = groupRun(s.id, s.fn, 0, v.lang).stages.find((x) => x.kind === 'group')!;
  return stage.after.rows.map((r, i) => {
    const rows = stage.groups![i]!;
    const key = cellText(v, r.values[0]!);
    return { key, name: typeof r.values[0] === 'string' ? key : `${t.columns[spec.by]!.name} ${key}`, rows, values: rows.map((k) => Number(t.rows[k]![spec.value])), result: Number(r.values[1]), kept: rows.length >= s.having };
  });
}

/** Rechnung zu einer Gruppe in Worten. */
export function groupCalc(v: Tv, s: Pick<GroupState, 'fn'>, g: GroupRow): string {
  const num = (x: number) => v.fmt.num(x, 1);
  const list = g.values.map(num);
  const sum = g.values.reduce((a, b) => a + b, 0);
  const plus = list.join(' + ');
  const n = g.rows.length;
  if (s.fn === 'count') return v.tr(n === 1 ? 'gCountOne' : 'gCount', { g: g.name, n });
  if (s.fn === 'sum') return v.tr('gCalc', { g: g.name, c: n > 1 ? `${plus} = ${num(sum)}` : num(sum) });
  if (s.fn === 'avg') return v.tr('gCalc', { g: g.name, c: `${n > 1 ? `(${plus})` : plus} ${v.lang === 'de' ? ':' : '÷'} ${n} ${Math.abs(g.result * 10 - Math.round(g.result * 10)) > 1e-9 ? '≈' : '='} ${num(g.result)}` });
  if (n === 1) return v.tr('gSingle', { g: g.name, c: num(g.result) });
  return v.tr(s.fn === 'min' ? 'gMin' : 'gMax', { g: g.name, l: list.join(', '), c: num(g.result) });
}

export function groupMessage(v: Tv, s: GroupState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const list = groupRows(v, s);
  const g = list[s.pick] ?? list[0]!;
  if (s.having > 1) {
    const kept = list.filter((x) => x.kept).length;
    if (!g.kept) return { text: v.tr(g.rows.length === 1 ? 'gDroppedOne' : 'gDropped', { g: g.name, n: g.rows.length, h: s.having }), tone: 'no' };
    return { text: `${groupCalc(v, s, g)} ${v.tr('gHaving', { k: kept, n: list.length })}`, tone: 'ok' };
  }
  return { text: `${groupCalc(v, s, g)} ${v.tr('gGroups', { n: list.length })}`, tone: 'info' };
}

export function drawGroup(v: View, r: Rect, s: GroupState): void {
  titleRow(v, v.tr('gTitle'), r.w);
  const spec = GROUPINGS.find((g) => g.id === s.id) ?? GROUPINGS[0];
  const t = clickTable(spec.table, v.lang);
  const pad = 8;
  const full = r.w - 2 * pad;
  const list = groupRows(v, s);
  const pick = Math.min(s.pick, list.length - 1);
  const sql = groupSql(s.id, s.fn, s.having, v.lang);
  const m = groupMessage(v, { ...s, pick });
  const g = v.g;
  let y = 32;
  if (v.compact) {
    y += sqlBox(v, pad, y, full, sql) + 6;
    y += banner(v, pad, y, full, m.text, m.tone, 58) + 8;
  } else {
    const h = sqlBox(v, pad, y, 300, sql);
    banner(v, pad + 314, y, full - 314, m.text, m.tone, h);
    y += Math.max(h, 60) + 10;
  }
  const lw = v.compact ? 0 : 330;
  if (!v.compact) {
    heading(v, v.tr('kTable', { t: t.name }), pad + 2, y + 12);
    const owner = (row: number) => list.findIndex((x) => x.rows.includes(row));
    const cols = tableColumns(t).map((c, i) => ({ ...c, mark: i === spec.by || (s.fn !== 'count' && i === spec.value) }));
    const box = grid(v, pad, y + 20, lw, cols, t.rows, { rowH: 26, stretch: true, tint: (i) => (s.hidden ? null : groupColor(v, owner(i))) });
    const low = y + 20 + box.h + 12;
    if (r.h - low > 90) drawTile(v, { x: pad, y: low, w: lw, h: r.h - low - 8 }, 'waesche');
  }
  const x = pad + (lw ? lw + 18 : 0);
  const w = r.w - x - pad;
  const resW = v.compact ? 74 : 96;
  const keyW = Math.min(w * 0.34, Math.max(64, measure(v, t.columns[spec.by]!.name, 12.5, 700) + 20, ...list.map((q) => measure(v, q.key, 13.5, 700) + 26)));
  heading(v, t.columns[spec.by]!.name, x + 12, y + 12);
  heading(v, s.fn === 'count' ? v.tr('gRows') : t.columns[spec.value]!.name, x + keyW + 4, y + 12);
  text(v, s.fn === 'count' ? 'COUNT(*)' : s.fn.toUpperCase(), x + w - 10, y + 12, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  y += 20;
  const rowH = Math.max(46, Math.min(v.compact ? 54 : 52, (r.h - y - 90) / list.length));
  list.forEach((q, i) => {
    const rr: Rect = { x, y, w, h: rowH - 4 };
    const col = s.hidden ? v.th.muted : groupColor(v, i);
    const out = !s.hidden && !q.kept;
    g.save();
    if (out) g.globalAlpha = 0.55;
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 8);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.24 : 0.12);
    g.fill();
    g.strokeStyle = i === pick && !s.hidden ? mainColor(v) : withAlpha(col, 0.6);
    g.lineWidth = i === pick && !s.hidden ? 2.4 : 1;
    if (out) g.setLineDash([5, 4]);
    g.stroke();
    g.setLineDash([]);
    const cy = rr.y + rr.h / 2;
    text(v, q.key, x + 10, cy, { size: 13.5, weight: 700, base: 'middle' });
    // Werte der Gruppe als Kärtchen
    const labels = s.fn === 'count' ? q.rows.map((k) => String(k + 1)) : q.values.map((n) => v.fmt.num(n, 1));
    let cx = x + keyW;
    for (const l of labels) {
      const cw = measure(v, l, 13) + 12;
      if (cx + cw > x + w - resW) break;
      roundRect(g, cx, cy - 12, cw, 24, 5);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.4 : 0.22);
      g.fill();
      text(v, l, cx + cw / 2, cy + 0.5, { size: 13, align: 'center', base: 'middle' });
      cx += cw + 4;
    }
    text(v, s.hidden ? '?' : out ? '✗' : v.fmt.num(q.result, 1), x + w - 10, cy, { size: 15, weight: 700, align: 'right', base: 'middle', color: s.hidden || out ? v.th.muted : okColor(v) });
    g.restore();
    v.hit(`group-${i}`, { x: rr.x, y: rr.y - 1, w: rr.w, h: rowH - 1 }, v.tr('gPick', { g: q.key, n: q.rows.length }));
    y += rowH;
  });
  y += 6;
  const room = r.h - y - 8;
  if (room > 70) drawTile(v, { x, y, w, h: Math.min(v.compact ? 170 : 200, room) }, 'muenzen', room > 105 ? v.tr('gTile') : '');
}
