/** Ansicht „Verbund“: Zeile für Zeile wird verglichen, passende Paare werden verbunden. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { joinData, type JoinData } from './model';
import { banner, cellText, grid, groupColor, mainColor, sqlBox, tableColumns, titleRow, type GridColumn, type Tone, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface JoinState {
  id: string;
  cross: boolean;
  /** 1 = nur die Tabellen, dann je Zeile links ein Schritt, zuletzt das Ergebnis. */
  step: number;
  hidden: boolean;
}

export const joinSteps = (id: string, lang: Tv['lang']): number => joinData(id, false, lang).left.rows.length + 2;

export function joinMessage(v: Tv, s: JoinState): { text: string; tone: Tone } {
  const d = joinData(s.id, s.cross, v.lang);
  const n = d.left.rows.length;
  const vars = { l: d.left.name, r: d.right.name, n, m: d.right.rows.length, p: n * d.right.rows.length, k: d.matches.length };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.step <= 1) return { text: v.tr(s.cross ? 'jStartCross' : 'jStart', vars), tone: 'info' };
  if (s.step >= n + 2) {
    const lone = lonely(d);
    if (s.cross) return { text: v.tr('jEndCross', vars), tone: 'no' };
    return { text: `${v.tr('jEnd', vars)}${lone ? ` ${v.tr('jLone', { t: d.right.name, w: lone })}` : ''}`, tone: 'ok' };
  }
  const i = s.step - 2;
  const hits = d.matches.filter((x) => x.l === i);
  const value = d.left.rows[i]![d.spec.leftCol]!;
  const name = `${d.left.columns[d.spec.leftCol]!.name} = ${cellText(v, value)}`;
  if (s.cross) return { text: v.tr('jRowCross', { ...vars, i: i + 1 }), tone: 'info' };
  if (value === null) return { text: v.tr('jNull', { ...vars, i: i + 1 }), tone: 'no' };
  const partner = d.right.rows[hits[0]!.r]!;
  return { text: v.tr('jRow', { ...vars, i: i + 1, w: name, x: cellText(v, partner[1]!) }), tone: 'info' };
}

/** Zeilen rechts, die keinen Partner haben (Namen). */
function lonely(d: JoinData): string {
  return d.right.rows
    .filter((_, r) => !d.matches.some((m) => m.r === r))
    .map((r) => String(r[1]))
    .join(', ');
}

export function drawJoin(v: View, r: Rect, s: JoinState): void {
  const d = joinData(s.id, s.cross, v.lang);
  const n = d.left.rows.length;
  const step = s.hidden ? 1 : Math.min(s.step, n + 2);
  titleRow(v, v.tr(s.cross ? 'jTitleCross' : 'jTitle'), r.w, s.hidden ? undefined : { i: step, n: n + 2 });
  const pad = 8;
  const full = r.w - 2 * pad;
  const now = step - 2;
  const done = (l: number) => step > 1 && l <= now;
  const g = v.g;
  const [ls, rs] = [d.spec.show.left as readonly number[], d.spec.show.right as readonly number[]];
  const pickCols = (cols: GridColumn[], idx: readonly number[]) => idx.map((i) => ({ ...cols[i]!, mark: i === (cols === lc ? d.spec.leftCol : d.spec.rightCol) }));
  const lc = tableColumns(d.left);
  const rc = tableColumns(d.right);

  let y = 32;
  const sqlW = v.compact ? full : 400;
  const sqlH = sqlBox(v, pad, y, sqlW, d.sql);
  const m = joinMessage(v, { ...s, step });
  if (v.compact) {
    y += sqlH + 6;
    y += banner(v, pad, y, full, m.text, m.tone, 60) + 6;
  } else {
    banner(v, pad + sqlW + 12, y, full - sqlW - 12, m.text, m.tone, sqlH);
    y += Math.max(sqlH, 66) + 10;
  }

  // Beide Tabellen nebeneinander, dazwischen Platz für die Verbindungen
  const gap = v.compact ? 34 : 60;
  const area = v.compact ? full : 396;
  const lw = (area - gap) * (v.compact ? 0.56 : 0.55);
  const rw = area - gap - lw;
  const rowH = v.compact ? 20 : 30;
  heading(v, d.left.name, pad + 2, y + 12);
  heading(v, d.right.name, pad + lw + gap + 2, y + 12);
  y += 18;
  const color = (rr: number) => groupColor(v, rr);
  const left = grid(
    v,
    pad,
    y,
    lw,
    pickCols(lc, ls),
    d.left.rows.map((x) => ls.map((i) => x[i]!)),
    {
      rowH,
      stretch: true,
      dropped: (l) => !s.cross && done(l) && !d.matches.some((x) => x.l === l),
      tint: (l) => (l === now ? mainColor(v) : null),
    },
  );
  const right = grid(
    v,
    pad + lw + gap,
    y,
    rw,
    pickCols(rc, rs),
    d.right.rows.map((x) => rs.map((i) => x[i]!)),
    { rowH, stretch: true, tint: (rr) => (step > 1 && !s.cross && d.matches.some((x) => x.r === rr && done(x.l)) ? color(rr) : null) },
  );
  g.save();
  for (const { l, r: rr } of d.matches) {
    if (!done(l) || (s.cross && l !== now && step < n + 2)) continue;
    const a = left.rowRect(l);
    const b = right.rowRect(rr);
    g.strokeStyle = s.cross ? withAlpha(mainColor(v), l === now ? 0.9 : 0.25) : color(rr);
    g.lineWidth = l === now ? 3 : 1.6;
    g.beginPath();
    g.moveTo(a.x + a.w + 1, a.y + a.h / 2);
    g.bezierCurveTo(a.x + a.w + gap / 2, a.y + a.h / 2, b.x - gap / 2, b.y + b.h / 2, b.x - 1, b.y + b.h / 2);
    g.stroke();
  }
  g.restore();

  // Ergebnis wächst mit jedem Schritt
  const rows = d.matches.filter((x) => done(x.l));
  const columns: GridColumn[] = [...ls.map((i) => ({ name: lc[i]!.name })), ...rs.map((i) => ({ name: lc.some((c) => c.name === rc[i]!.name) || rc[i]!.name === 'id' ? `${d.right.name}.${rc[i]!.name}` : rc[i]!.name }))];
  const values = rows.map((x) => [...ls.map((i) => d.left.rows[x.l]![i]!), ...rs.map((i) => d.right.rows[x.r]![i]!)]);
  const [x, w] = v.compact ? [pad, full] : [pad + area + 14, full - area - 14];
  let top = v.compact ? y + Math.max(left.h, right.h) + 8 : y - 18;
  if (step === 1) {
    const room = r.h - top - 8;
    if (room > 60) drawTile(v, { x, y: top, w, h: Math.min(v.compact ? 180 : 250, room) }, 'reissverschluss', room > 90 ? v.tr('jTile') : '');
    if (!v.compact && room > 280) text(v, v.tr('jKeys'), x + 2, top + 276, { size: 12, color: v.th.muted });
    return;
  }
  heading(v, v.tr(rows.length === 1 ? 'jResultOne' : 'jResult', { n: rows.length }), x + 2, top + 12);
  top += 18;
  // Beim Kreuzprodukt interessieren die neuesten Paare, darum das Ende zeigen
  const maxH = r.h - top - 8;
  const rh = v.compact ? 19 : 23;
  const room = Math.max(1, Math.floor((maxH - rh - 2) / rh) - 1);
  const cut = values.length > room + 1;
  const list = cut ? values.slice(values.length - room) : values;
  const src = cut ? rows.slice(rows.length - room) : rows;
  const box = grid(v, x, top, w, columns, list, { rowH: rh, size: v.compact ? 11.5 : 12, tint: (i) => (src[i]!.l === now ? mainColor(v) : null) });
  const free = r.h - top - box.h - 20;
  if (!cut && free > 100) drawTile(v, { x, y: top + box.h + 14, w, h: Math.min(v.compact ? 130 : 180, free) }, 'reissverschluss');
  if (cut) text(v, v.tr('jBefore', { n: values.length - room }), x + 2, top + box.h + 15, { size: 12, color: v.th.muted });
}
