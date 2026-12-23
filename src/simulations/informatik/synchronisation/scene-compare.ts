/** Ansicht „Vergleich“: nebenläufig oder parallel, Zeitleiste und Gesamtzeiten. */
import { roundRect, type Rect } from '../../../sim-core';
import { badColor, banner, box, line, mainColor, measure, okColor, text, tint, title, type Message, type Tv, type View } from './common';
import { coreRows, schedule, WORK, type Phase, type Timeline } from './model';
import { photos } from './tiles';

export interface CompareState {
  threads: number;
  cores: number;
  locked: number;
  /** Sperre weggelassen. */
  unsafe: boolean;
  /** Abspielstand in Zeiteinheiten; `-1` zeigt alles. */
  cursor: number;
  hidden: boolean;
}

export const timeline = (s: Pick<CompareState, 'threads' | 'cores' | 'locked' | 'unsafe'>): Timeline => schedule(s.threads, s.cores, s.unsafe ? 0 : s.locked);
/** Gesamtzeit für 1 bis 8 Threads bei sonst gleichen Einstellungen. */
export const totals = (s: CompareState): number[] => Array.from({ length: 8 }, (_, i) => timeline({ ...s, threads: i + 1 }).total);
export const bestThreads = (list: readonly number[]): number => list.indexOf(Math.min(...list)) + 1;

export function compareMessage(v: Tv, s: CompareState): Message {
  if (s.hidden) return { text: v.tr('cmpHidden'), tone: 'info' };
  const t = timeline(s).total;
  if (s.unsafe && s.locked > 0 && s.threads > 1) return { text: v.tr('cmpUnsafe', { t }), tone: 'no' };
  const list = totals(s);
  const best = bestThreads(list);
  if (!s.unsafe && s.locked === 100) return { text: v.tr('cmpAll', { t, one: list[0]! }), tone: 'no' };
  if (s.threads > best) return { text: v.tr('cmpMany', { n: s.threads, t, b: best, u: list[best - 1]! }), tone: 'no' };
  if (s.threads === 1) return { text: v.tr('cmpOne', { t }), tone: 'info' };
  return { text: v.tr('cmpOk', { n: s.threads, t, one: list[0]! }), tone: 'ok' };
}

const PHASES: readonly Phase[] = ['setup', 'free', 'lock', 'wait', 'ready'];

/** Kästchen einer Phase; jede Phase hat Farbe und Muster. */
function cell(v: View, r: Rect, p: Phase): void {
  if (p === 'done' || p === 'ready') {
    if (p === 'ready') {
      v.g.save();
      v.g.fillStyle = v.th.muted;
      v.g.fillRect(r.x + 1, r.y + r.h / 2 - 1, r.w - 2, 2);
      v.g.restore();
    }
    return;
  }
  const g = v.g;
  const col = p === 'setup' ? v.th.muted : p === 'free' ? mainColor(v) : p === 'lock' ? v.th.series[3]! : badColor(v);
  g.save();
  g.beginPath();
  g.rect(r.x + 0.5, r.y, Math.max(1, r.w - 1), r.h);
  g.fillStyle = tint(v, col, true);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 1.2;
  g.stroke();
  g.clip();
  g.beginPath();
  if (p === 'lock')
    for (let x = r.x - r.h; x < r.x + r.w; x += 6) {
      g.moveTo(x, r.y + r.h);
      g.lineTo(x + r.h, r.y);
    }
  if (p === 'wait') {
    g.moveTo(r.x + r.w * 0.25, r.y + r.h / 2);
    g.lineTo(r.x + r.w * 0.75, r.y + r.h / 2);
  }
  g.stroke();
  g.restore();
}

function coreBox(v: View, r: Rect, cores: 1 | 2): void {
  box(v, r);
  line(v, v.tr(cores === 1 ? 'oneCore' : 'twoCores'), r.x + 8, r.y + 17, r.w - 14, { size: 13, weight: 700 });
  const rows = coreRows(cores);
  const cw = (r.w - 58) / 6;
  rows.forEach((row, k) => {
    const y = r.y + 25 + k * 23;
    text(v, v.tr('coreNo', { n: k + 1 }), r.x + 8, y + 14, { size: 12, color: v.th.muted });
    row.forEach((t, i) => {
      const cr: Rect = { x: r.x + 50 + i * cw, y, w: cw - 3, h: 19 };
      box(v, cr, { fill: tint(v, v.th.series[t ? 3 : 0]!, true), stroke: v.th.series[t ? 3 : 0]!, radius: t ? 2 : 9 });
      text(v, t ? 'B' : 'A', cr.x + cr.w / 2, cr.y + 14, { size: 12, weight: 700, align: 'center' });
    });
  });
}

/** Zeitleiste: je Thread eine Reihe; gibt die Höhe zurück. */
export function gantt(v: View, x: number, y: number, w: number, s: CompareState, laneH: number): number {
  const t = timeline(s);
  const lw = 34;
  const step = (w - lw) / t.total;
  t.lanes.forEach((lane, i) => {
    text(v, `T${i + 1}`, x, y + i * laneH + laneH / 2 + 1, { size: 12.5, weight: 700, base: 'middle' });
    lane.forEach((p, k) => {
      if (s.cursor >= 0 && k >= s.cursor) return;
      cell(v, { x: x + lw + k * step, y: y + i * laneH + 2, w: step, h: laneH - 4 }, s.hidden ? 'done' : p);
    });
    v.g.save();
    v.g.strokeStyle = tint(v, v.th.text, true);
    v.g.beginPath();
    v.g.moveTo(x + lw, y + (i + 1) * laneH);
    v.g.lineTo(x + w, y + (i + 1) * laneH);
    v.g.stroke();
    v.g.restore();
  });
  const bottom = y + t.lanes.length * laneH + 14;
  text(v, '0', x + lw, bottom, { size: 12, color: v.th.muted });
  text(v, s.hidden ? '?' : v.tr('timeEnd', { t: t.total }), x + w, bottom, { size: 12, color: v.th.muted, align: 'right' });
  return t.lanes.length * laneH + 20;
}

export function phaseLegend(v: View, x: number, y: number, w: number): number {
  let px = x;
  let py = y;
  for (const p of PHASES) {
    const label = v.tr(`ph_${p}`);
    const need = 24 + measure(v, label, 12) + 14;
    if (px + need > x + w && px > x) {
      px = x;
      py += 18;
    }
    cell(v, { x: px, y: py + 2, w: 18, h: 12 }, p);
    text(v, label, px + 24, py + 13, { size: 12 });
    px += need;
  }
  return py - y + 20;
}

/** Säulen der Gesamtzeit für 1 bis 8 Threads; antippbar. */
export function timeBars(v: View, r: Rect, s: CompareState): void {
  const list = totals(s);
  const top = Math.max(...list);
  line(v, v.tr('barsHead'), r.x, r.y + 13, r.w, { size: 12.5, weight: 700, color: v.th.muted });
  const bw = r.w / 8;
  const base = r.y + r.h - 18;
  const space = base - r.y - 38;
  list.forEach((t, i) => {
    const h = s.hidden ? 12 : (t / top) * space;
    const x = r.x + i * bw + bw * 0.15;
    const on = i + 1 === s.threads;
    const col = !s.hidden && i + 1 === bestThreads(list) ? okColor(v) : mainColor(v);
    v.g.save();
    roundRect(v.g, x, base - h, bw * 0.7, h, 3);
    v.g.fillStyle = tint(v, col, true);
    v.g.fill();
    v.g.strokeStyle = on ? v.th.text : col;
    v.g.lineWidth = on ? 2.4 : 1;
    v.g.stroke();
    v.g.restore();
    text(v, s.hidden ? '?' : String(t), x + bw * 0.35, base - h - 5, { size: 12, weight: on ? 700 : 400, align: 'center' });
    text(v, String(i + 1), x + bw * 0.35, base + 15, { size: 12, weight: on ? 700 : 400, align: 'center', color: on ? v.th.text : v.th.muted });
    v.hit(`th-${i + 1}`, { x: r.x + i * bw, y: r.y + 16, w: bw, h: r.h - 16 }, v.tr('barAria', { n: i + 1, t: s.hidden ? '?' : t }));
  });
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const wide = !v.compact;
  title(v, v.tr('cmpTitle'), r.w, wide ? v.tr('work', { w: WORK }) : '');
  const w = r.w - 16;
  let y = 32;
  const half = (w - 8) / 2;
  coreBox(v, { x: 8, y, w: half, h: 74 }, 1);
  coreBox(v, { x: 16 + half, y, w: half, h: 74 }, 2);
  y += 80;
  text(v, v.tr('ganttHead', { n: s.threads, c: s.cores }), 8, y + 13, { size: 12.5, weight: 700 });
  y += 20;
  y += gantt(v, 8, y, w, s, wide ? 17 : 18);
  y += phaseLegend(v, 8, y, w) + 4;
  const list = [{ key: 'laptop' as const, caption: 'pLaptop' }, { key: 'server' as const, caption: 'pServer' }, { key: 'uhr' as const, caption: 'pClock' }, { key: 'schaltuhr' as const, caption: 'pTimer' }];
  if (wide) {
    const bw = 420;
    const room = Math.max(96, Math.min(130, r.h - y - 58));
    timeBars(v, { x: 8, y, w: bw, h: room }, s);
    photos(v, bw + 24, y, w - bw - 16, y + room, list, 130);
    y += room + 4;
    banner(v, 8, y, w, compareMessage(v, s));
  } else {
    timeBars(v, { x: 8, y, w, h: 116 }, s);
    y += 122;
    y += banner(v, 8, y, w, compareMessage(v, s)) + 6;
    photos(v, 8, y, w, r.h - 8, list, 130);
  }
}
