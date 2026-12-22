/**
 * Ansicht „TCP“: Zeitdiagramm. Jede Zeile ist eine Sendung (nach Sendezeit
 * geordnet), links und rechts stehen die Zeitpunkte beim Losschicken und
 * Ankommen. Antippen lässt genau diese Sendung verloren gehen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, banner, box, infoColor, line, measure, okColor, paragraph, text, textHeight, type View } from './common';
import { type Msg, type Run, type TcpEvent } from './model';
import { maybeTile } from './tiles';

export interface TcpState {
  run: Run;
  count: number;
  /** 0: alles zeigen, sonst bis zu diesem Ereignis. */
  step: number;
  hidden: boolean;
}

/** Sichtbare Ereignisse. */
export const shownEvents = (s: TcpState): readonly TcpEvent[] => (s.step > 0 ? s.run.events.slice(0, s.step) : s.run.events);

/** Kurze Bezeichnung einer Sendung. */
export function msgLabel(v: Pick<View, 'tr'>, m: Msg, hidden: boolean): string {
  const base =
    m.kind === 'syn' ? 'SYN' : m.kind === 'synack' ? 'SYN-ACK' : m.kind === 'ack0' ? 'ACK' : m.kind === 'ack' ? `ACK ${hidden ? '?' : m.n}` : v.tr('dataN', { n: m.n });
  return m.attempt > 1 && m.kind !== 'ack' ? `${base} ${v.tr('again')}` : base;
}

/** Satz zum Ereignis. */
export function eventText(v: Pick<View, 'tr'>, e: TcpEvent, hidden: boolean): string {
  if (e.type === 'timeout') return v.tr(e.what === 'syn' ? 'tTimeoutSyn' : 'tTimeout', { t: e.t, n: e.n });
  const m = e.msg;
  const key = m.kind === 'syn' ? 'tSyn' : m.kind === 'synack' ? 'tSynAck' : m.kind === 'ack0' ? 'tAck0' : m.kind === 'ack' ? 'tAck' : m.attempt > 1 ? 'tDataAgain' : 'tData';
  return v.tr(key, { t: m.sent, n: hidden && m.kind === 'ack' ? '?' : m.n }) + (m.lost ? ` ${v.tr('tLost')}` : '');
}

export function tcpMessage(v: Pick<View, 'tr'>, s: TcpState): { text: string; tone: 'info' | 'ok' | 'no' } {
  if (s.step > 0 && s.step < s.run.events.length) {
    const e = s.run.events[s.step - 1]!;
    return { text: eventText(v, e, s.hidden), tone: e.type === 'timeout' || e.msg.lost ? 'no' : 'info' };
  }
  const losses = s.run.events.filter((e) => e.type === 'msg' && e.msg.lost).length;
  if (s.hidden) return { text: v.tr('tHidden'), tone: 'info' };
  return { text: v.tr(!losses ? 'tDone' : s.run.retransmits ? 'tDoneLost' : 'tDoneCovered', { n: s.count, t: s.run.end, l: losses, r: s.run.retransmits }), tone: s.run.complete ? 'ok' : 'no' };
}

/** Puffer beim Empfänger: übergeben, wartet oder fehlt. */
function buffer(v: View, x: number, y: number, w: number, s: TcpState, now: number): number {
  const label = v.tr('bufTitle');
  text(v, label, x, y + 13, { size: 12.5, weight: 700 });
  y += 19;
  const gap = 5;
  const cw = Math.min(120, (w - gap * (s.count - 1)) / s.count);
  for (let n = 1; n <= s.count; n++) {
    const done = s.run.delivered.some((d) => d.n === n && d.t <= now);
    const got = (s.run.arrivedAt.get(n) ?? Infinity) <= now;
    const rr: Rect = { x: x + (n - 1) * (cw + gap), y, w: cw, h: 36 };
    const col = s.hidden ? v.th.text : done ? okColor(v) : got ? v.th.series[3]! : v.th.text;
    const known = !s.hidden && (done || got);
    box(v, rr, { fill: known ? col : undefined, alpha: 0.18, stroke: known ? col : withAlpha(v.th.text, 0.3), dash: done || s.hidden ? [] : [4, 4] });
    const state = s.hidden ? '?' : v.tr(done ? 'bufDone' : got ? 'bufWait' : 'bufNo');
    text(v, `${n} ${done && !s.hidden ? '✓' : ''}`, rr.x + rr.w / 2, rr.y + 11, { size: 13, weight: 700, align: 'center', base: 'middle' });
    text(v, state, rr.x + rr.w / 2, rr.y + 27, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
  }
  return y + 40;
}

export function drawTcp(v: View, r: Rect, s: TcpState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  text(v, v.tr(v.compact ? 'tcpTitleShort' : 'tcpTitle'), x, 22, { size: v.compact ? 14.5 : 16, weight: 700 });
  const all = shownEvents(s);
  if (s.step > 0) text(v, v.tr('stepShort', { i: s.step, n: s.run.events.length }), r.w - pad, 22, { size: 12.5, color: v.th.muted, align: 'right' });

  // Seite mit Bild nur, wenn genug Breite da ist
  const sideW = v.compact ? 0 : Math.min(230, w * 0.28);
  const dw = w - (sideW ? sideW + 16 : 0);
  const timeW = 46;
  const xa = x + timeW;
  const xb = x + dw - timeW;
  let y = 34;
  text(v, v.tr('sideA'), xa, y + 13, { size: 12.5, weight: 700 });
  text(v, v.tr('sideB'), xb, y + 13, { size: 12.5, weight: 700, align: 'right' });
  y += 20;

  const msg = tcpMessage(v, s);
  const bannerH = textHeight(v, `✓ ${msg.text}`, (sideW ? dw : w) - 22, v.compact ? 13 : 14, 600) + 14;
  const below = bannerH + 68;
  const room = r.h - y - below;
  const rowH = Math.max(25, Math.min(34, room / Math.max(1, all.length)));
  const cap = Math.max(3, Math.floor(room / rowH));
  const skipped = all.length > cap ? all.length - (cap - 1) : 0;
  const list = all.slice(skipped);
  if (skipped) {
    text(v, v.tr('earlier', { n: skipped }), x + dw / 2, y + rowH / 2 + 4, { size: 12, color: v.th.muted, align: 'center' });
    y += rowH;
  }
  // Lebenslinien, hinter den Zeilen
  line(v, xa, y, xa, y + list.length * rowH, withAlpha(v.th.text, 0.35), 1.5);
  line(v, xb, y, xb, y + list.length * rowH, withAlpha(v.th.text, 0.35), 1.5);
  list.forEach((e, i) => {
    const cy = y + rowH / 2;
    const isCurrent = s.step > 0 && skipped + i === s.step - 1;
    if (isCurrent) box(v, { x, y: y + 1, w: dw, h: rowH - 2 }, { fill: infoColor(v), alpha: 0.12, stroke: infoColor(v) });
    if (e.type === 'timeout') {
      const t = v.tr(e.what === 'syn' ? 'timeoutSynShort' : 'timeoutShort', { t: e.t, n: e.n });
      const tw = Math.min(dw - 8, measure(v, t, 12.5, 700) + 18);
      box(v, { x: xa - 2, y: cy - 11, w: tw, h: 22 }, { fill: badColor(v), alpha: 0.12, stroke: badColor(v), dash: [4, 3] });
      text(v, t, xa + 7, cy + 0.5, { size: 12.5, weight: 700, base: 'middle' });
    } else {
      const m = e.msg;
      const right = m.from === 'client';
      const col = m.lost ? badColor(v) : m.kind === 'data' ? infoColor(v) : m.kind === 'ack' ? okColor(v) : v.th.series[4]!;
      const label = msgLabel(v, m, s.hidden);
      const lw = measure(v, label, 12.5, 700) + 12;
      const mid = (xa + xb) / 2;
      const from = right ? xa : xb;
      const to = right ? xb : xa;
      const dir = right ? 1 : -1;
      // Die Beschriftung sitzt in einer Lücke des Pfeils
      line(v, from, cy, mid - (dir * lw) / 2, cy, col, 2);
      if (m.lost) {
        const end = mid + (dir * lw) / 2 + dir * Math.min(26, (Math.abs(to - mid) - lw / 2) * 0.5);
        line(v, mid + (dir * lw) / 2, cy, end, cy, col, 2, [4, 3]);
        text(v, '✗', end + dir * 8, cy + 0.5, { size: 15, weight: 700, color: col, align: 'center', base: 'middle' });
      } else arrow(v, mid + (dir * lw) / 2, cy, to, cy, col, 2);
      text(v, label, mid, cy + 0.5, { size: 12.5, weight: 700, align: 'center', base: 'middle' });
      text(v, `${m.sent} ms`, right ? xa - 4 : xb + 4, cy + 0.5, { size: 12, base: 'middle', align: right ? 'right' : 'left', color: v.th.muted });
      if (!m.lost) text(v, `${m.arrival} ms`, right ? xb + 4 : xa - 4, cy + 0.5, { size: 12, base: 'middle', align: right ? 'left' : 'right', color: v.th.muted });
      v.hit(`msg-${m.key}`, { x, y, w: dw, h: rowH }, v.tr(m.lost ? 'tapRepair' : 'tapDrop', { m: msgLabel(v, m, s.hidden), t: m.sent }));
    }
    y += rowH;
  });
  y += 6;
  const last = s.step > 0 ? all[all.length - 1] : undefined;
  const now = !last ? Infinity : last.type === 'msg' ? last.msg.arrival : last.t;
  y = buffer(v, x, y, dw, s, now) + 4;
  y += banner(v, x, y, sideW ? dw : w, msg.text, msg.tone) + 8;
  if (sideW) {
    const sx = x + dw + 16;
    let sy = 34;
    sy += maybeTile(v, { x: sx, y: sy, w: sideW, h: 140 }, 'einschreiben', v.tr('cap_ack'));
    sy += paragraph(v, v.tr('tcpSimple'), sx, sy, sideW, { size: 12.5, color: v.th.muted }) + 10;
    maybeTile(v, { x: sx, y: sy, w: sideW, h: Math.min(130, r.h - sy - 30) }, 'stoppuhr', v.tr('cap_timer'));
  } else maybeTile(v, { x, y, w, h: Math.min(110, r.h - y - 8) }, 'einschreiben', '', 70);
}
