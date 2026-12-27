/** Ansicht „Sperre und Monitor“: kritischer Abschnitt, Warteschlange, alle Abläufe. */
import { roundRect, type Rect } from '../../../sim-core';
import {
  badColor,
  badge,
  banner,
  box,
  card,
  CODE_LINE,
  codePanel,
  line,
  mainColor,
  okColor,
  padlock,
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
import { allDone, correctResult, explore, lockMachine, runSchedule, waitsFor, type Case, type LockMode, type Machine, type State } from './model';
import { photos } from './tiles';

export interface LockState {
  c: Case;
  mode: LockMode;
  schedule: string;
  hidden: boolean;
}

export interface Summary {
  total: number;
  good: number;
  /** Höchstens so viele Threads waren gleichzeitig zwischen Lesen und Schreiben. */
  inside: number;
}

/** Ein Thread ist im kritischen Abschnitt, sobald er gelesen und noch nicht geschrieben hat. */
export function inCritical(m: Machine, s: State, t: number): boolean {
  const program = m.programs[t]!;
  const read = program.findIndex((i) => i.op === 'read');
  const write = program.findIndex((i) => i.op === 'write');
  return s.pc[t]! > read && s.pc[t]! <= write;
}

const cache = new Map<string, Summary>();
export function lockSummary(c: Case, mode: LockMode): Summary {
  const key = `${c.id}-${mode}`;
  let out = cache.get(key);
  if (!out) {
    const m = lockMachine(c, mode);
    const found = explore(m);
    out = {
      total: found.runs.length,
      good: found.runs.filter((r) => r.shared === correctResult(c)).length,
      inside: Math.max(...found.states.map((s) => m.programs.filter((_, t) => inCritical(m, s, t)).length)),
    };
    cache.set(key, out);
  }
  return out;
}

export function lockMessage(v: Tv, s: LockState): Message {
  const m = lockMachine(s.c, s.mode);
  const { state, rows } = runSchedule(m, s.schedule);
  const sum = lockSummary(s.c, s.mode);
  if (s.hidden) return { text: v.tr('lockHidden'), tone: 'info' };
  const last = rows[rows.length - 1];
  if (last?.waited) {
    const t = last.thread;
    return { text: v.tr('lockWait', { t: t === 0 ? 'A' : 'B', o: t === 0 ? 'B' : 'A', s: waitsFor(m, state, t).join(', ') }), tone: 'info' };
  }
  if (allDone(m, state)) {
    const right = correctResult(s.c);
    return state.shared === right
      ? { text: v.tr('lockDoneOk', { r: v.fmt.num(right), k: sum.good, n: sum.total }), tone: sum.good === sum.total ? 'ok' : 'info' }
      : { text: v.tr('lockDoneBad', { x: v.fmt.num(state.shared), r: v.fmt.num(right) }), tone: 'no' };
  }
  return { text: v.tr(`lock_${s.mode}`), tone: s.mode === 'ganz' ? 'info' : 'no' };
}

function threadCard(v: View, r: Rect, s: LockState, t: 0 | 1): void {
  const m = lockMachine(s.c, s.mode);
  const { state } = runSchedule(m, s.schedule);
  card(v, r, threadColor(v, t));
  badge(v, t, r.x + 20, r.y + 18, 11);
  text(v, `Thread ${t === 0 ? 'A' : 'B'}`, r.x + 38, r.y + 23, { size: 14, weight: 700 });
  const reg = state.reg[t];
  line(v, `${v.tr('old')} = ${s.hidden ? '?' : reg === null || reg === undefined ? '–' : v.fmt.num(reg)}`, r.x + 10, r.y + 42, r.w - 16, { size: 13, mono: true, weight: 700 });
  // Verdeckt: Das Wartezeichen würde verraten, ob die Sperre greift
  const lines = threadLines(v, m, state, t).map((l) => (s.hidden && l.state === 'wait' ? { ...l, state: 'now' as const } : l));
  codePanel(v, r.x + 5, r.y + 48, r.w - 10, lines, threadColor(v, t));
  v.hit(`run-${t === 0 ? 'a' : 'b'}`, r, v.tr('stepOf', { t: t === 0 ? 'A' : 'B' }));
}

/** Monitor als Raum mit Tür: wer drin ist, wer davor wartet, was innen gespeichert ist. */
function room(v: View, r: Rect, s: LockState): void {
  const m = lockMachine(s.c, s.mode);
  const { state } = runSchedule(m, s.schedule);
  const g = v.g;
  card(v, r, mainColor(v));
  line(v, v.tr(s.mode === 'ganz' ? 'roomMonitor' : s.mode === 'keine' ? 'roomNone' : s.mode === 'eigene' ? 'roomOwn' : 'roomWrite'), r.x + 10, r.y + 20, r.w - 20, { size: 13.5, weight: 700 });
  // Verdeckt bleibt der Raum leer: Zwei Threads zugleich darin wären die Lösung
  const inside = s.hidden ? [] : [0, 1].filter((t) => inCritical(m, state, t));
  const waiting = s.hidden ? [] : [0, 1].filter((t) => waitsFor(m, state, t).length > 0);
  const top = r.y + 30;
  const bodyH = r.h - 36;
  const outW = Math.max(70, r.w * 0.26);
  const roomR: Rect = { x: r.x + outW, y: top, w: r.w - outW - 8, h: bodyH };
  box(v, roomR, { fill: tint(v, inside.length > 1 ? badColor(v) : mainColor(v)), stroke: inside.length > 1 ? badColor(v) : mainColor(v), width: 2 });
  text(v, v.tr('outside'), r.x + 8, top + 14, { size: 12, color: v.th.muted });
  waiting.forEach((t, i) => {
    badge(v, t, r.x + 24, top + 34 + i * 28, 11);
    text(v, v.tr('waits'), r.x + 40, top + 39 + i * 28, { size: 12, weight: 600 });
  });
  if (s.mode !== 'keine') {
    const closed = !s.hidden && Object.keys(state.owner).length > 0;
    padlock(v, roomR.x - 13, top + bodyH - 30, 26, closed);
  }
  text(v, v.tr('inRoom'), roomR.x + 20, top + 16, { size: 12, color: v.th.muted });
  inside.forEach((t, i) => badge(v, t, roomR.x + 32 + i * 34, top + 38, 13));
  if (!inside.length) text(v, s.hidden ? '?' : v.tr('nobody'), roomR.x + 20, top + 43, { size: 13, weight: 700 });
  const account = `${v.tr('account')} = ${s.hidden ? '?' : v.fmt.num(state.shared)}`;
  text(v, account, roomR.x + roomR.w - 10, top + bodyH - 10, { size: 14, mono: true, weight: 700, align: 'right' });
  if (s.mode !== 'keine') {
    const owners = Object.entries(state.owner).map(([k, t]) => v.tr('holds', { s: k, t: t === 0 ? 'A' : 'B' }));
    line(v, s.hidden ? '?' : owners.join(' · ') || v.tr('free'), roomR.x + 20, top + 66, roomR.w - 26, { size: 12.5, weight: 600, color: v.th.muted });
  }
  g.save();
  roundRect(g, roomR.x - 3, top + 24, 6, 30, 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.restore();
}

/** Balken „richtige von allen Abläufen“; gibt die Höhe zurück. */
export function summaryBar(v: View, x: number, y: number, w: number, sum: Summary, hidden: boolean): number {
  const label = hidden ? v.tr('runsHidden') : v.tr('runs', { k: sum.good, n: sum.total });
  const h = paragraph(v, label, x, y, w, { size: 12.5, weight: 700 }) + 4;
  const bar: Rect = { x, y: y + h, w, h: 14 };
  box(v, bar, { radius: 7 });
  if (!hidden) {
    const good = (sum.good / sum.total) * w;
    const g = v.g;
    g.save();
    roundRect(g, bar.x, bar.y, bar.w, bar.h, 7);
    g.clip();
    g.fillStyle = okColor(v);
    g.fillRect(bar.x, bar.y, good, bar.h);
    g.fillStyle = badColor(v);
    g.fillRect(bar.x + good, bar.y, w - good, bar.h);
    g.restore();
  }
  return h + 18;
}

export const MONITOR_CODE: Record<'de' | 'en', readonly string[]> = {
  de: ['monitor Konto:', '    stand = 100', '    def buchen(betrag):', '        alt = stand', '        stand = alt + betrag'],
  en: ['monitor Account:', '    balance = 100', '    def book(amount):', '        old = balance', '        balance = old + amount'],
};

function pseudocode(v: View, r: Rect): void {
  box(v, r);
  text(v, v.tr('monitorHead'), r.x + 10, r.y + 17, { size: 12.5, weight: 700, color: v.th.muted });
  MONITOR_CODE[v.lang].forEach((ln, i) => {
    const indent = ln.length - ln.trimStart().length;
    text(v, ln.trimStart(), r.x + 12 + indent * 4, r.y + 36 + i * 17, { size: 13, mono: true });
  });
}

export function drawLock(v: View, r: Rect, s: LockState): void {
  const wide = !v.compact;
  title(v, v.tr('lockTitle'), r.w);
  const w = r.w - 16;
  let y = 32;
  const longest = Math.max(...lockMachine(s.c, s.mode).programs.map((p) => p.length));
  const cardH = 48 + longest * CODE_LINE + 8;
  if (wide) {
    const cw = Math.min(210, (w - 320 - 16) / 2);
    threadCard(v, { x: 8, y, w: cw, h: cardH }, s, 0);
    threadCard(v, { x: 16 + cw, y, w: cw, h: cardH }, s, 1);
    room(v, { x: 24 + 2 * cw, y, w: w - 2 * cw - 16, h: cardH }, s);
    y += cardH + 6;
  } else {
    room(v, { x: 8, y, w, h: 112 }, s);
    y += 118;
    const half = (w - 6) / 2;
    threadCard(v, { x: 8, y, w: half, h: cardH }, s, 0);
    threadCard(v, { x: 14 + half, y, w: half, h: cardH }, s, 1);
    y += cardH + 6;
  }
  const trace = runSchedule(lockMachine(s.c, s.mode), s.schedule);
  y += scheduleStrip(v, 8, y, w, s.hidden ? trace.rows.map((row) => ({ ...row, waited: false })) : trace.rows, 10) + 2;
  y += summaryBar(v, 8, y, w, lockSummary(s.c, s.mode), s.hidden);
  y += banner(v, 8, y, w, lockMessage(v, s)) + 6;
  const codeH = 36 + MONITOR_CODE[v.lang].length * 17;
  const list = [{ key: 'badtuer' as const, caption: 'pBath' }, { key: 'schluessel' as const, caption: 'pKey' }, { key: 'kiste' as const, caption: 'pChest' }];
  if (wide) {
    const cw = 270;
    if (y + codeH <= r.h - 4) pseudocode(v, { x: 8, y, w: cw, h: codeH });
    photos(v, 16 + cw, y, w - cw - 8, r.h - 8, list, 140);
  } else {
    if (y + codeH <= r.h - 4) {
      pseudocode(v, { x: 8, y, w, h: codeH });
      y += codeH + 6;
    }
    photos(v, 8, y, w, r.h - 8, list, 140);
  }
}
