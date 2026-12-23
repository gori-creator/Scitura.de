/**
 * Ansicht „Spuren eines Tages“: Zeitstrahl mit acht Spuren der erfundenen
 * Person Kim. Aus den Einzelangaben entsteht ein Profil; manche Schlüsse sind
 * falsch.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, grid, paragraph, paragraphHeight, text, title, type View } from './common';
import { EVENTS, type Device, type TraceEvent } from './data';
import { profile } from './model';
import { drawTile, photos, type ImageKey } from './tiles';

export interface DayState {
  step: number;
  truth: boolean;
  noPlace: boolean;
  hidden: boolean;
}

export const DAY_STEPS = EVENTS.length;

const DEVICE_PHOTO: Record<Device, ImageKey> = { uhr: 'uhr', karte: 'fahrkarte', handy: 'handy', bon: 'kassenbon', foto: 'kamera', kalender: 'laptop' };
const DEVICE_CAPTION: Record<Device, string> = { uhr: 'pWatch', karte: 'pTicket', handy: 'pPhone', bon: 'pBon', foto: 'pCamera', kalender: 'pLaptop' };

type Tr = Pick<View, 'tr' | 'lang'>;

const skipped = (e: TraceEvent, s: DayState): boolean => s.noPlace && !!e.photo;
const showTruth = (s: DayState): boolean => s.truth && !s.hidden;

/** Bewertung eines Schlusses als Text mit Zeichen. */
export function judgement(v: Tr, e: TraceEvent, s: DayState): string {
  if (!showTruth(s)) return v.tr('dUnsure');
  return e.right ? `✓ ${v.tr('dRight')}` : `✗ ${v.tr('dWrong', { x: e.truth![v.lang] })}`;
}

export function dayMessage(v: Tr, s: DayState): string {
  const e = EVENTS[s.step - 1]!;
  if (skipped(e, s)) return `${e.time}: ${v.tr('dNoPlace')}`;
  return `${e.time}: ${e.what[v.lang]}. ${v.tr('dGuess', { x: e.guess[v.lang] })} ${judgement(v, e, s)}`;
}

function timeline(v: View, x: number, y: number, w: number, s: DayState, rowH: number): number {
  let ry = y;
  EVENTS.forEach((e, i) => {
    const on = i === s.step - 1;
    const past = i < s.step;
    const rr: Rect = { x, y: ry, w, h: rowH - 3 };
    const col = v.th.series[0]!;
    box(v, rr, on ? { fill: withAlpha(col, v.th.dark ? 0.26 : 0.15), stroke: col, width: 2.5, radius: 6 } : { radius: 6 });
    text(v, e.time, x + 8, ry + rr.h / 2, { size: 12.5, weight: 700, base: 'middle', mono: true, color: past ? v.th.text : v.th.muted });
    const label = skipped(e, s) ? '–' : e.what[v.lang];
    fitted(v, label, x + 56, ry + rr.h / 2, w - 80, { size: 12.5, base: 'middle', weight: on ? 700 : 400, color: past ? v.th.text : v.th.muted });
    if (past && showTruth(s) && !skipped(e, s)) text(v, e.right ? '✓' : '✗', x + w - 14, ry + rr.h / 2, { size: 15, weight: 700, align: 'center', base: 'middle', color: v.th.series[e.right ? 2 : 1]! });
    v.hit(`d${i + 1}`, rr, `${e.time}: ${e.what[v.lang]}`);
    ry += rowH;
  });
  return ry - y;
}

function detail(v: View, x: number, y: number, w: number, s: DayState): number {
  const e = EVENTS[s.step - 1]!;
  if (skipped(e, s)) return banner(v, x, y, w, v.tr('dNoPlace'), 'ok');
  const lines = [v.tr('dStored', { x: e.data[v.lang] }), v.tr('dGuess', { x: e.guess[v.lang] }), judgement(v, e, s)];
  const inner = w - 20;
  const h = lines.reduce((a, l, i) => a + paragraphHeight(v, l, inner, 13, i === 1 ? 700 : 400) + 4, 12);
  box(v, { x, y, w, h }, { stroke: v.th.series[0]!, width: 1.5 });
  let ry = y + 6;
  lines.forEach((l, i) => (ry += paragraph(v, l, x + 10, ry, inner, { size: 13, weight: i === 1 ? 700 : 400 }) + 4));
  return h;
}

function profileTable(v: View, x: number, y: number, w: number, s: DayState, rowH: number): number {
  const list = profile(s.step, s.noPlace);
  text(v, v.tr('dProfile', { n: list.length }), x, y + 13, { size: 13, weight: 700 });
  const rows = list.map((c) => [{ text: c.event.guess[v.lang] }, { text: showTruth(s) ? (c.right ? '✓' : '✗') : '?' }]);
  return 18 + grid(v, x, y + 18, w, [v.lang === 'de' ? 'Kim …' : 'Kim …', ''], [5, 0.7], rows, { rowH, size: 12, mark: (i) => (showTruth(s) && !list[i]!.right ? v.th.series[1]! : null) });
}

export function drawDay(v: View, r: Rect, s: DayState): void {
  const x = 8;
  const w = r.w - 16;
  const wide = !v.compact && w >= 640;
  let y = title(v, v.tr('dTitle'), x, w, wide ? v.tr('stepOf', { i: s.step, n: DAY_STEPS }) : '');
  const lw = wide ? Math.round(w * 0.46) : w;
  const rowH = wide ? Math.max(28, Math.min(38, (r.h - y - 60) / EVENTS.length)) : 25;
  const tr: Rect = { x, y, w: lw, h: rowH * EVENTS.length };
  y += timeline(v, tr.x, tr.y, tr.w, s, rowH) + 6;
  const truthChip = (cx: number, cy: number, cw: number) => {
    const rr: Rect = { x: cx, y: cy, w: cw, h: 38 };
    const col = v.th.series[2]!;
    box(v, rr, s.truth ? { fill: withAlpha(col, 0.2), stroke: col, width: 2 } : {});
    fitted(v, `${s.truth ? '✓ ' : ''}${v.tr('dTruth')}`, cx + cw / 2, cy + 19, cw - 10, { size: 13, weight: 700, align: 'center', base: 'middle' });
    v.hit('dtruth', rr, v.tr('dTruth'));
  };
  truthChip(x, y, Math.min(lw, 220));
  y += 46;
  const e = EVENTS[s.step - 1]!;
  if (wide) {
    photos(v, x, y, lw, r.h - 4, [{ key: 'spuren', caption: 'pPrints' }]);
    const rx = x + lw + 14;
    const rw = w - lw - 14;
    let ry = 34;
    ry += detail(v, rx, ry, rw, s) + 8;
    ry += profileTable(v, rx, ry, rw, s, 22) + 8;
    const h = r.h - ry - 4;
    if (h > 80) drawTile(v, { x: rx, y: ry, w: rw, h: Math.min(h, 220) }, DEVICE_PHOTO[e.device], v.tr(DEVICE_CAPTION[e.device]));
    return;
  }
  y += detail(v, x, y, w, s) + 8;
  const need = 42 + s.step * 20;
  if (r.h - y >= need) y += profileTable(v, x, y, w, s, 20) + 8;
  photos(v, x, y, w, r.h - 4, [{ key: DEVICE_PHOTO[e.device], caption: DEVICE_CAPTION[e.device] }]);
}
