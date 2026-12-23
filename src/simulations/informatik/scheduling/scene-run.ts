/** Ansicht „Zeitstrahl“: Zustandsdiagramm, Warteschlange, Gantt-Zeitstrahl und Tabelle Schritt für Schritt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, procColor, table, text, title, token, type TableOptions, type Tv, type View } from './common';
import { ALG_NAMES } from './data';
import { drawGantt, ganttHeight } from './gantt';
import { eventsAt, queueAt, remainingAt, segmentAt, stateAt, type Run, type State } from './model';
import { photos } from './tiles';

export interface RunState {
  run: Run;
  /** Angezeigter Zeitpunkt (0 bis Ende). */
  t: number;
  hidden: boolean;
}

/** Ein bis drei Sätze: was zur Zeit t geschieht und wer jetzt rechnet. */
export function runMessage(v: Tv, s: RunState): string {
  const { run, t } = s;
  if (s.hidden) return v.tr('guess');
  const name = (p: number) => run.procs[p]!.name;
  const parts: string[] = [v.tr('time', { t })];
  for (const e of eventsAt(run, t)) {
    if (e.kind === 'idle' || e.kind === 'start' || e.kind === 'switch') continue;
    parts.push(v.tr(`ev_${e.kind}`, { p: name(e.p) }));
  }
  const seg = segmentAt(run, t);
  if (!seg) parts.push(v.tr('allDone'));
  else if (seg.kind === 'idle') parts.push(v.tr('ev_idle'));
  else if (seg.kind === 'switch') parts.push(v.tr('ev_switch', { p: name(seg.p) }));
  else parts.push(v.tr(seg.from === t ? 'ev_start' : 'ev_keep', { p: name(seg.p), r: remainingAt(run, seg.p, t) }));
  return parts.join(' ');
}

export const queueText = (v: Tv, s: RunState): string => {
  const list = queueAt(s.run, s.t).map((p) => s.run.procs[p]!.name);
  return list.length ? v.tr('queue', { q: list.join(' → ') }) : v.tr('queueEmpty');
};

/* ---------------- Zustandsdiagramm ---------------- */

/** Höhe des Diagramms. */
const DIAGRAM_H = 188;

function arrow(v: View, pts: readonly (readonly [number, number])[], active: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = active ? v.th.text : withAlpha(v.th.text, 0.3);
  g.lineWidth = active ? 2.6 : 1.2;
  g.beginPath();
  pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  const [x1, y1] = pts[pts.length - 1]!;
  const [x0, y0] = pts[pts.length - 2]!;
  const a = Math.atan2(y1 - y0, x1 - x0);
  for (const s of [-0.5, 0.5]) {
    g.moveTo(x1, y1);
    g.lineTo(x1 - Math.cos(a + s) * 8, y1 - Math.sin(a + s) * 8);
  }
  g.stroke();
  g.restore();
}

/** Marken eines Zustands in Reihen; die Reihenfolge von links nach rechts zählt. */
function tokens(v: View, r: Rect, list: readonly number[], run: Run): void {
  const per = Math.max(1, Math.floor((r.w - 4) / 25));
  list.forEach((p, i) => {
    const row = Math.floor(i / per);
    const inRow = Math.min(per, list.length - row * per);
    const x = r.x + r.w / 2 + ((i % per) - (inRow - 1) / 2) * 25;
    token(v, p, run.procs[p]!.name, x, r.y + 38 + row * 26, 11);
  });
}

export function drawDiagram(v: View, x: number, y: number, w: number, s: RunState): number {
  const { run, t } = s;
  const gap = Math.max(20, Math.min(46, w * 0.07));
  const readyW = (w - 2 * gap) * 0.46;
  const otherW = (w - 2 * gap - readyW) / 2;
  const boxH = 94;
  const boxes: Record<Exclude<State, 'neu'>, Rect> = {
    bereit: { x, y, w: readyW, h: boxH },
    rechnend: { x: x + readyW + gap, y, w: otherW, h: boxH },
    fertig: { x: x + readyW + gap + otherW + gap, y, w: otherW, h: boxH },
    wartend: { x: x + readyW + gap, y: y + boxH + 24, w: otherW, h: 70 },
  };
  const events = s.hidden ? [] : eventsAt(run, t);
  const has = (kind: string) => events.some((e) => e.kind === kind);
  const B = boxes.bereit;
  const R = boxes.rechnend;
  const F = boxes.fertig;
  const W = boxes.wartend;
  arrow(v, [[B.x + B.w + 2, y + 32], [R.x - 2, y + 32]], has('start'));
  arrow(v, [[R.x - 2, y + 62], [B.x + B.w + 2, y + 62]], has('preempt'));
  arrow(v, [[R.x + R.w + 2, y + 47], [F.x - 2, y + 47]], has('finish'));
  arrow(v, [[R.x + R.w / 2, R.y + R.h + 2], [W.x + W.w / 2, W.y - 2]], has('block'));
  arrow(v, [[W.x - 2, W.y + 35], [B.x + B.w / 2, W.y + 35], [B.x + B.w / 2, B.y + B.h + 2]], has('back'));
  const running = s.hidden ? -1 : run.procs.findIndex((_, p) => stateAt(run, p, t) === 'rechnend');
  for (const [state, r] of Object.entries(boxes) as [Exclude<State, 'neu'>, Rect][]) {
    const on = state === 'rechnend' && running >= 0;
    box(v, r, on ? { stroke: procColor(v, running), width: 2.4 } : {});
    text(v, v.tr(`st_${state}`), r.x + r.w / 2, r.y + 17, { size: 12.5, weight: 700, align: 'center', color: v.th.muted });
    if (s.hidden) text(v, '?', r.x + r.w / 2, r.y + 48, { size: 18, weight: 700, align: 'center' });
    else tokens(v, r, state === 'bereit' ? queueAt(run, t) : run.procs.map((_, p) => p).filter((p) => stateAt(run, p, t) === state), run);
  }
  return DIAGRAM_H;
}

export function procTable(v: View, s: RunState, sel: number): TableOptions {
  // Neben dem Diagramm wird es mit der Prioritätsspalte eng: kurze Überschriften
  const short = !v.compact && s.run.opts.alg === 'prio';
  const { run, t, hidden } = s;
  const prio = run.opts.alg === 'prio';
  return {
    head: [v.tr(short ? 'hNameS' : 'hName'), v.tr(short ? 'hArrivalS' : 'hArrival'), v.tr(short ? 'hBurstS' : 'hBurst'), ...(prio ? [v.tr('hPrio')] : []), v.tr('hRest'), v.tr('hState')],
    widths: [1.1, 1.1, 1.45, ...(prio ? [1.2] : []), 0.75, 1.6],
    rows: run.procs.map((p, i) => [p.name, String(p.arrival), String(p.burst), ...(prio ? [String(p.prio)] : []), hidden ? '?' : String(remainingAt(run, i, t)), hidden ? '?' : v.tr(`st_${stateAt(run, i, t)}`)]),
    procs: run.procs.map((_, i) => i),
    at: sel,
    tap: 'sel',
    rowH: 22,
  };
}

export function drawRun(v: View, r: Rect, s: RunState, sel: number): void {
  const { run, t } = s;
  title(v, ALG_NAMES[run.opts.alg]!, r.w, s.hidden ? '' : v.tr('clock', { t, e: run.end }));
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  y += banner(v, x, y, w, runMessage(v, s)) + 8;
  const wide = !v.compact;
  const leftW = wide ? Math.round(w * 0.5) : w;
  const top = y;
  drawDiagram(v, x, y, leftW, s);
  y += DIAGRAM_H + 8;
  if (!s.hidden) text(v, queueText(v, s), x, y + 12, { size: 12.5, weight: 600 });
  y += 20;
  const tab = procTable(v, s, sel);
  if (wide) {
    const tx = x + leftW + 12;
    const tw = w - leftW - 12;
    const th = table(v, tx, top, tw, tab);
    y = Math.max(y, top + th + 8);
  }
  const barH = wide ? 30 : 26;
  y += drawGantt(v, x, y, w, run, { end: run.end, upto: t + 1, now: t < run.end ? t : undefined, barH, veil: s.hidden }) + 4;
  if (!wide) y += table(v, x, y, w, tab) + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'kasse', caption: 'pQueue' },
    { key: 'laptop', caption: 'pLaptop' },
    { key: 'prozessor', caption: 'pCpu' },
    { key: 'nummer', caption: 'pNumber' },
  ], 210);
}
