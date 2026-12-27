/** Ansicht „Bestand und Fluss“: Wasserbecken mit Zufluss und Abfluss, Minute für Minute. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawChart } from './chart';
import { chip, text, type View } from './common';
import { balance, basin, CAP, MAX_MIN, type Minute, type OutMode } from './model';
import { badColor, equals, footer, mainColor, okColor, panel, stepper, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TankState {
  start: number;
  zu: number;
  mode: OutMode;
  ab: number;
  n: number;
  minutes: Minute[];
  level: number;
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ versucht. */
  held?: boolean;
}
export function tankState(start: number, zu: number, mode: OutMode, ab: number, n: number, hidden = false): TankState {
  const minutes = basin(start, zu, mode, ab, Math.min(MAX_MIN, Math.max(0, n)));
  return { start, zu, mode, ab, n: minutes.length, minutes, level: minutes.at(-1)?.after ?? start, hidden };
}
const abText = (v: Tv, s: Pick<TankState, 'mode' | 'ab'>): string => (s.mode === 'fest' ? `${s.ab} l/min` : v.tr('tShare', { p: s.ab }));
export function tankMessage(v: Tv, s: TankState): Message {
  const n = (x: number) => v.fmt.num(x, 1);
  const m = s.minutes.at(-1);
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || !m) return { text: v.tr('tAsk', { b: n(s.start), z: s.zu, a: abText(v, s) }), tone: 'info' };
  const line = v.tr('tLine', { n: s.n, b: n(m.before), z: n(m.zu), a: n(m.ab), q: equals([m.before, m.zu, -m.ab], m.after + m.over, 1), c: n(m.after + m.over) });
  if (m.over > 0) return { text: `${line} ${v.tr('tOver', { o: n(m.over) })}`, tone: 'no' };
  if (m.after === 0) return { text: `${line} ${v.tr('tEmpty')}`, tone: 'no' };
  const d = m.zu - m.ab;
  if (Math.abs(d) < 0.05) return { text: `${line} ${v.tr(m.zu > 0 ? 'tEven' : 'tStill')}`, tone: 'ok' };
  return { text: `${line} ${v.tr(d > 0 ? 'tMore' : 'tLess')}`, tone: 'info' };
}
export function drawTankView(v: View, r: Rect, s: TankState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('tTitle'), r.w, v.tr('tMinute', { n: s.n }));
  const end = footer(v, r, tankMessage(v, s));
  const w = wide ? 300 : r.w - 16;
  const tank: Rect = { x: 8, y: 30, w, h: wide ? end - 30 - 104 : 190 };
  drawTank(v, tank, s);
  let y = tank.y + tank.h + 6;
  const half = (w - 6) / 2;
  stepper(v, { x: 8, y, w: half, h: 46 }, v.tr('tIn'), `${s.zu} l/min`, 'z', okColor(v));
  stepper(v, { x: 8 + half + 6, y, w: half, h: 46 }, v.tr('tOut'), abText(v, s), 'a', badColor(v));
  y += 52;
  (['fest', 'anteil'] as const).forEach((m, i) => {
    const q: Rect = { x: 8 + i * (half + 6), y, w: half, h: 44 };
    const label = v.tr(`of_${m}`);
    chip(v, q, label, { active: s.mode === m, size: 12.5 });
    v.hit(`m${i}`, q, label);
  });
  y += 52;
  const area: Rect = wide ? { x: 324, y: 34, w: r.w - 332, h: 250 } : { x: 8, y, w: r.w - 16, h: Math.min(320, end - y) };
  const points = s.hidden ? [[0, s.start] as const] : [[0, s.start] as const, ...s.minutes.map((m, i) => [i + 1, m.after] as const)];
  const even = balance(s.zu, s.mode, s.ab);
  drawChart(v, area, [{ points, color: mainColor(v), label: v.tr('tCurve'), dots: true }], {
    x: v.tr('tTime'),
    y: v.tr('tLitre'),
    xMax: MAX_MIN,
    yMax: CAP,
    level: !s.hidden && even !== null && even <= CAP && s.n > 0 ? { y: even, label: v.tr('tBalance', { b: v.fmt.num(even, 0) }) } : null,
  });
  if (wide) {
    drawLedger(v, { x: 324, y: 292, w: 262, h: end - 292 }, s);
    drawTile(v, { x: 594, y: 292, w: r.w - 602, h: end - 292 }, 'badewanne');
  }
}
/** Becken mit Hahn, Wasserstand und Ablauf; die Strahlen sind so breit wie der Fluss. */
function drawTank(v: View, r: Rect, s: TankState): void {
  const g = v.g;
  const b: Rect = { x: r.x + 44, y: r.y + 34, w: r.w - 96, h: Math.max(20, r.h - 52) };
  const m = s.minutes.at(-1);
  const level = s.hidden ? s.start : s.level;
  const h = (level / CAP) * b.h;
  const flowOut = s.hidden || !m ? (s.mode === 'fest' ? s.ab : (s.ab / 100) * s.start) : m.ab;
  g.save();
  // Zufluss
  const pipe = withAlpha(v.th.text, 0.35);
  g.fillStyle = pipe;
  g.fillRect(r.x, r.y + 8, 76, 10);
  g.fillRect(r.x + 66, r.y + 8, 10, 16);
  if (s.zu > 0) {
    g.fillStyle = withAlpha(okColor(v), 0.75);
    const w = 2 + s.zu * 0.6;
    g.fillRect(r.x + 71 - w / 2, r.y + 24, w, Math.max(0, b.y + b.h - h - r.y - 24));
  }
  // Wasser und Becken
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.5 : 0.35);
  g.fillRect(b.x, b.y + b.h - h, b.w, h);
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(b.x, b.y);
  g.lineTo(b.x, b.y + b.h);
  g.lineTo(b.x + b.w, b.y + b.h);
  g.lineTo(b.x + b.w, b.y);
  g.stroke();
  // Ablauf
  g.fillStyle = pipe;
  g.fillRect(b.x + b.w, b.y + b.h - 12, 30, 10);
  if (flowOut > 0.01) {
    g.fillStyle = withAlpha(badColor(v), 0.7);
    const w = 2 + Math.min(20, flowOut) * 0.6;
    g.fillRect(b.x + b.w + 25 - w / 2, b.y + b.h - 2, w, r.y + r.h - b.y - b.h + 2);
  }
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  for (let l = 0; l <= CAP; l += 50) {
    const y = b.y + b.h - (l / CAP) * b.h;
    g.beginPath();
    g.moveTo(b.x - 7, y);
    g.lineTo(b.x, y);
    g.stroke();
    if (l < CAP || b.h > 60) text(v, String(l), b.x - 10, y, { size: 11.5, align: 'right', base: 'middle', color: v.th.muted });
  }
  const label = s.hidden && s.n > 0 ? '?' : `${v.fmt.num(level, 1)} l`;
  const pw = 92;
  const ly = b.y + b.h / 2;
  roundRect(g, b.x + b.w / 2 - pw / 2 + 14, ly - 17, pw, 34, 8);
  g.fillStyle = withAlpha(v.th.bg, 0.85);
  g.fill();
  g.restore();
  text(v, label, b.x + b.w / 2 + 14, ly + 1, { size: 20, weight: 700, align: 'center', base: 'middle' });
}
/** Rechnung der letzten Minute. */
function drawLedger(v: View, r: Rect, s: TankState): void {
  panel(v, r);
  const m = s.minutes.at(-1);
  const n = (x: number) => (s.hidden ? '?' : v.fmt.num(x, 1));
  text(v, v.tr('tLedger', { n: Math.max(1, s.n) }), r.x + 12, r.y + 20, { size: 13, weight: 700 });
  const next = m ?? basin(s.start, s.zu, s.mode, s.ab, 1)[0]!;
  const rows: [string, string, string][] = [
    [v.tr('tBefore'), n(next.before), v.th.text],
    [`+ ${v.tr('tIn')}`, n(next.zu), okColor(v)],
    [`− ${v.tr('tOut')}`, n(next.ab), badColor(v)],
    [`= ${v.tr('tAfter')}`, m ? n(next.after) : '?', mainColor(v)],
  ];
  const lh = Math.min(25, (r.h - 30) / 4);
  rows.forEach(([a, b, color], i) => {
    const y = r.y + 30 + (i + 0.6) * lh;
    text(v, a, r.x + 12, y, { size: 13.5, base: 'middle', color, weight: i === 3 ? 700 : 400 });
    text(v, b, r.x + r.w - 14, y, { size: 14, weight: 700, align: 'right', base: 'middle' });
  });
}
