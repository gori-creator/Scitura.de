/** Ansicht „Wettlauf“: zwei Threads auf einem Konto, dazu alle 20 Verzahnungen. */
import type { Rect } from '../../../sim-core';
import {
  badge,
  banner,
  box,
  card,
  CODE_LINE,
  codePanel,
  line,
  mainColor,
  okColor,
  badColor,
  paragraph,
  scheduleStrip,
  text,
  threadColor,
  threadLines,
  tint,
  title,
  type Message,
  type Tv,
  type View,
} from './common';
import { allDone, correctResult, lossOf, raceMachine, raceTable, runSchedule, type Case } from './model';
import { drawTile, photos } from './tiles';

export interface RaceState {
  c: Case;
  schedule: string;
  hidden: boolean;
}

export function raceMessage(v: Tv, s: RaceState): Message {
  const m = raceMachine(s.c);
  const { state, rows } = runSchedule(m, s.schedule);
  const right = v.fmt.num(correctResult(s.c));
  if (s.hidden) return { text: v.tr('raceHidden'), tone: 'info' };
  if (!rows.length) return { text: v.tr('raceStart', { a: v.fmt.num(s.c.start), r: right }), tone: 'info' };
  if (allDone(m, state)) {
    const lost = lossOf(s.c, s.schedule);
    if (lost === 'keine') return { text: v.tr('raceOk', { r: right }), tone: 'ok' };
    return { text: v.tr('raceLost', { x: v.fmt.num(state.shared), r: right, t: lost.toUpperCase() }), tone: 'no' };
  }
  const t = rows[rows.length - 1]!.thread;
  const reg = state.reg[t];
  const other = state.reg[1 - t];
  const stale = typeof other === 'number' && state.pc[1 - t]! < 3 && other !== state.shared;
  if (stale) return { text: v.tr('raceStale', { t: t === 0 ? 'B' : 'A', x: v.fmt.num(other), k: v.fmt.num(state.shared) }), tone: 'no' };
  return { text: v.tr('raceStep', { t: t === 0 ? 'A' : 'B', x: reg === null || reg === undefined ? '–' : v.fmt.num(reg), k: v.fmt.num(state.shared) }), tone: 'info' };
}

function threadCard(v: View, r: Rect, s: RaceState, t: 0 | 1): void {
  const m = raceMachine(s.c);
  const { state } = runSchedule(m, s.schedule);
  card(v, r, threadColor(v, t));
  badge(v, t, r.x + 20, r.y + 18, 11);
  text(v, `Thread ${t === 0 ? 'A' : 'B'}`, r.x + 38, r.y + 23, { size: 14, weight: 700 });
  const reg = state.reg[t];
  line(v, `${v.tr('old')} = ${s.hidden ? '?' : reg === null || reg === undefined ? '–' : v.fmt.num(reg)}`, r.x + 10, r.y + 44, r.w - 16, { size: 13, mono: true, weight: 700 });
  codePanel(v, r.x + 5, r.y + 52, r.w - 10, threadLines(v, m, state, t), threadColor(v, t));
  v.hit(`run-${t === 0 ? 'a' : 'b'}`, r, v.tr('stepOf', { t: t === 0 ? 'A' : 'B' }));
}

function accountCard(v: View, r: Rect, s: RaceState): void {
  const { state } = runSchedule(raceMachine(s.c), s.schedule);
  card(v, r, mainColor(v));
  const pw = Math.min(92, r.w * 0.34);
  if (r.h > 60) drawTile(v, { x: r.x + r.w - pw - 6, y: r.y + 8, w: pw, h: r.h - 16 }, 'sparschwein');
  line(v, v.tr('shared'), r.x + 10, r.y + 20, r.w - pw - 20, { size: 12.5, weight: 600, color: v.th.muted });
  text(v, v.tr('account'), r.x + 10, r.y + 40, { size: 14, mono: true, weight: 700 });
  text(v, s.hidden ? '?' : v.fmt.num(state.shared), r.x + 10, r.y + 64, { size: r.h > 100 ? 26 : 22, weight: 700 });
  if (r.h > 110) line(v, v.tr('should', { r: s.hidden ? '?' : v.fmt.num(correctResult(s.c)) }), r.x + 10, r.y + r.h - 12, r.w - pw - 18, { size: 12.5, color: v.th.muted });
}

/** Alle Verzahnungen als antippbare Kacheln; gibt die Höhe zurück. */
export function raceGrid(v: View, x: number, y: number, w: number, s: RaceState, cols: number): number {
  const rows = raceTable(s.c);
  const gap = 4;
  const cw = (w - (cols - 1) * gap) / cols;
  const ch = 34;
  rows.forEach((row, i) => {
    const r: Rect = { x: x + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (ch + gap), w: cw, h: ch };
    const sel = s.schedule === row.schedule;
    const col = s.hidden ? v.th.muted : row.ok ? okColor(v) : badColor(v);
    box(v, r, { fill: s.hidden ? undefined : tint(v, col), stroke: sel ? v.th.text : col, width: sel ? 2.4 : 1, radius: 6 });
    text(v, row.schedule.toUpperCase(), r.x + r.w / 2, r.y + 14, { size: 12, mono: true, weight: sel ? 700 : 400, align: 'center' });
    text(v, s.hidden ? '?' : `${v.fmt.num(row.shared)} ${row.ok ? '✓' : '✗'}`, r.x + r.w / 2, r.y + 29, { size: 12, weight: 700, align: 'center' });
    v.hit(`sq-${row.schedule}`, r, v.tr('orderAria', { o: row.schedule.toUpperCase().split('').join(' ') }));
  });
  return Math.ceil(rows.length / cols) * (ch + gap);
}

export function drawRace(v: View, r: Rect, s: RaceState): void {
  const wide = !v.compact;
  const rows = raceTable(s.c);
  const good = rows.filter((x) => x.ok).length;
  title(v, v.tr('raceTitle'), r.w, wide && !s.hidden ? v.tr('should', { r: v.fmt.num(correctResult(s.c)) }) : '');
  const w = r.w - 16;
  let y = 32;
  if (wide) {
    const side = Math.round((w - 16) * 0.32);
    const h = 52 + 3 * CODE_LINE + 10;
    threadCard(v, { x: 8, y, w: side, h }, s, 0);
    accountCard(v, { x: 16 + side, y, w: w - 2 * side - 16, h }, s);
    threadCard(v, { x: 8 + w - side, y, w: side, h }, s, 1);
    y += h + 6;
  } else {
    accountCard(v, { x: 8, y, w, h: 74 }, s);
    y += 80;
    const half = (w - 6) / 2;
    const h = 52 + 3 * CODE_LINE + 8;
    threadCard(v, { x: 8, y, w: half, h }, s, 0);
    threadCard(v, { x: 14 + half, y, w: half, h }, s, 1);
    y += h + 6;
  }
  y += scheduleStrip(v, 8, y, w, runSchedule(raceMachine(s.c), s.schedule).rows, 6) + 4;
  y += paragraph(v, s.hidden ? v.tr('allOrdersHidden') : v.tr('allOrders', { n: rows.length, k: good }), 8, y, w, { size: 12.5, weight: 700 }) + 4;
  y += raceGrid(v, 8, y, w, s, wide ? 5 : 4) + 2;
  y += banner(v, 8, y, w, raceMessage(v, s)) + 6;
  photos(v, 8, y, w, r.h - 8, [{ key: 'kontoauszug', caption: 'pStatement' }, { key: 'sparschwein', caption: 'pPiggy' }, { key: 'bund', caption: 'pKeys' }], 150);
}
