/** Ansicht „Zeitschritt“: Euler-Verfahren mit großen und kleinen Schritten gegen den genauen Wert. */
import type { Rect } from '../../../sim-core';
import { drawChart, type Series } from './chart';
import { heading, text, type View } from './common';
import { EULER, EULER_IDS, eulerAt, exact, net, ROOM, run, STEPS, T_CHECK, T_END, type EulerId } from './model';
import { badColor, chips, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface StepState {
  id: EulerId;
  dt: number;
  list: number[];
  /** Werte zum Vergleichszeitpunkt. */
  at: number;
  real: number;
  /** Größter Fehler in den ersten 30 Minuten und sein Anteil (Tee: am Abstand zum Raum, sonst am genauen Wert). */
  worst: number;
  share: number;
  hidden: boolean;
}
export function stepState(id: EulerId, dt: number, hidden = false): StepState {
  const list = run(EULER[id], dt, Math.round(T_END / dt));
  let [worst, share] = [0, 0];
  list.forEach((b, i) => {
    const t = i * dt;
    if (t > T_CHECK) return;
    const off = Math.abs(b - exact(id, t));
    worst = Math.max(worst, off);
    share = Math.max(share, off / (id === 'tee' ? EULER.tee.start - ROOM : exact(id, t)));
  });
  return { id, dt, list, at: eulerAt(id, dt, T_CHECK), real: exact(id, T_CHECK), worst, share, hidden };
}
export const showStep = (v: Tv, id: EulerId, x: number): string => (id === 'tee' ? `${v.fmt.num(x, 1)} °C` : v.fmt.num(x, 0));
/** Wie gut trifft das Euler-Verfahren den genauen Wert? */
export type Quality = 'hot' | 'cold' | 'far' | 'near' | 'good';
export function quality(s: Pick<StepState, 'id' | 'dt' | 'at' | 'share'>): Quality {
  if (s.id === 'tee' && s.at > EULER.tee.start) return 'hot';
  if (s.id === 'tee' && s.dt * EULER.tee.outflow.c > 1) return 'cold';
  return s.share > 0.08 ? 'far' : s.share > 0.03 ? 'near' : 'good';
}
export function stepMessage(v: Tv, s: StepState): Message {
  const d = v.fmt.num(s.dt, 1);
  if (s.hidden) return { text: v.tr('eAsk', { d }), tone: 'info' };
  const q = quality(s);
  return {
    text: v.tr(`eQ_${q}`, { d, a: showStep(v, s.id, s.at), r: showStep(v, s.id, s.real), e: showStep(v, s.id, s.worst), n: v.fmt.num(T_END / s.dt, 0) }),
    tone: q === 'hot' || q === 'cold' || q === 'far' ? 'no' : q === 'good' ? 'ok' : 'info',
  };
}
export function drawStep(v: View, r: Rect, s: StepState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('eTitle'), r.w, wide ? v.tr('eCount', { n: v.fmt.num(T_END / s.dt, 0) }) : '');
  const end = footer(v, r, stepMessage(v, s));
  const w = wide ? 280 : r.w - 16;
  let y = 30;
  y +=
    chips(
      v,
      8,
      y,
      w,
      EULER_IDS.map((id, i) => ({ id: `e${i}`, label: v.tr(`es_${id}`), active: id === s.id })),
      2,
    ) + 8;
  heading(v, v.tr('eStep'), 8, y + 10);
  y += 16;
  y +=
    chips(
      v,
      8,
      y,
      w,
      STEPS.map((d, i) => ({ id: `d${i}`, label: `${v.fmt.num(Number(d), 1)} min`, active: Number(d) === s.dt })),
      3,
    ) + 8;
  const table: Rect = { x: 8, y, w, h: 122 };
  drawTable(v, table, s);
  y += table.h + 8;
  if (wide && end - y > 60) drawTile(v, { x: 8, y, w, h: end - y }, s.id === 'tee' ? 'stoppuhr' : 'petrischale');
  const fine: [number, number][] = Array.from({ length: 61 }, (_, i) => [(i * T_END) / 60, exact(s.id, (i * T_END) / 60)]);
  const list: Series[] = [{ points: fine, color: warmColor(v), label: v.tr('eExact'), dash: true }];
  if (!s.hidden) list.unshift({ points: s.list.map((b, i) => [i * s.dt, b] as const), color: mainColor(v), label: v.tr('eEuler'), dots: s.dt >= 2 });
  const area: Rect = wide ? { x: 304, y: 34, w: r.w - 312, h: end - 34 } : { x: 8, y: y + 2, w: r.w - 16, h: Math.min(320, end - y - 2) };
  drawChart(v, area, list, {
    x: v.tr('eMinutes'),
    y: v.tr(s.id === 'tee' ? 'eTemp' : 'eNumber'),
    xMax: T_END,
    at: T_CHECK,
    level: s.id === 'tee' ? { y: ROOM, label: v.tr('lRoom') } : null,
  });
}
/** Die ersten Schritte und der Vergleich nach 30 Minuten. */
function drawTable(v: View, r: Rect, s: StepState): void {
  panel(v, r);
  const n = (x: number) => (s.hidden ? '?' : showStep(v, s.id, x));
  const row = (i: number, a: string, b: string, o: { color?: string; weight?: number } = {}) => {
    const y = r.y + 16 + i * 22;
    text(v, a, r.x + 10, y, { size: 12.5, base: 'middle', color: o.color ?? v.th.muted, weight: o.weight });
    text(v, b, r.x + r.w - 10, y, { size: 13, base: 'middle', align: 'right', weight: 700, color: o.color });
  };
  const flow = net(EULER[s.id], s.list[0]!);
  row(0, v.tr('eStart'), showStep(v, s.id, s.list[0]!));
  row(1, v.tr('eFirst', { d: v.fmt.num(s.dt, 1), f: v.fmt.signed(flow, 1) }), n(s.list[1]!));
  row(2, v.tr('eAt', { t: T_CHECK }), n(s.at), { color: mainColor(v), weight: 700 });
  row(3, v.tr('eReal', { t: T_CHECK }), showStep(v, s.id, s.real), { color: warmColor(v), weight: 700 });
  row(4, v.tr('eOff'), n(s.worst), { color: badColor(v), weight: 700 });
}
