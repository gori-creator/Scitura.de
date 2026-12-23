/** Ansicht „Semaphor“: Parkhaus mit n Plätzen sowie Erzeuger und Verbraucher mit Puffer. */
import { roundRect, type Rect } from '../../../sim-core';
import { arrow, badColor, banner, box, card, line, mainColor, okColor, text, tint, title, type Message, type Tv, type View } from './common';
import { simulateBuffer, simulatePark, type Buffer, type Park } from './model';
import { photos } from './tiles';

export interface ParkState {
  places: number;
  events: string;
  sem: boolean;
  hidden: boolean;
}
export interface BufferState {
  size: number;
  events: string;
  sem: boolean;
  hidden: boolean;
}

export function parkMessage(v: Tv, s: ParkState): Message {
  if (s.hidden) return { text: v.tr('semHidden'), tone: 'info' };
  const park = simulatePark(s.places, s.events, s.sem);
  const last = park.events[park.events.length - 1];
  if (!s.sem) return park.clash ? { text: v.tr('parkClash', { n: park.clash }), tone: 'no' } : { text: v.tr('parkNoSem'), tone: 'info' };
  if (!last) return { text: v.tr('parkStart', { n: s.places }), tone: 'info' };
  if (last.result === 'in') return { text: v.tr('parkIn', { c: last.car, v: park.value }), tone: 'info' };
  if (last.result === 'wait') return { text: v.tr('parkWait', { c: last.car }), tone: 'no' };
  if (last.result === 'none') return { text: v.tr('parkNone'), tone: 'info' };
  if (last.woken !== null) return { text: v.tr('parkWake', { c: last.car, w: last.woken }), tone: 'ok' };
  return { text: v.tr('parkOut', { c: last.car, v: park.value }), tone: 'info' };
}

export function parkLog(v: Tv, park: Park): string[] {
  return park.events.map((e) => {
    if (e.result === 'in') return v.tr('logIn', { c: e.car });
    if (e.result === 'wait') return v.tr('logWait', { c: e.car });
    if (e.result === 'none') return v.tr('logNone');
    return e.woken === null ? v.tr('logOut', { c: e.car }) : v.tr('logWake', { c: e.car, w: e.woken });
  });
}

/** Auto von oben mit Nummer. */
function car(v: View, r: Rect, n: number, waiting = false): void {
  const g = v.g;
  const col = waiting ? badColor(v) : v.th.series[(n - 1) % 2 === 0 ? 0 : 3]!;
  g.save();
  g.fillStyle = v.th.muted;
  for (const [x, y] of [
    [r.x + 5, r.y - 2],
    [r.x + r.w - 15, r.y - 2],
    [r.x + 5, r.y + r.h - 3],
    [r.x + r.w - 15, r.y + r.h - 3],
  ] as const)
    g.fillRect(x, y, 10, 5);
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(10, r.h / 3));
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = tint(v, col, true);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, String(n), r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size: 14, weight: 700, align: 'center', base: 'middle' });
}

/** Parkplätze in Reihen; gibt die Höhe zurück. */
function lot(v: View, r: Rect, s: ParkState, park: Park): void {
  card(v, r, mainColor(v));
  const open = !s.sem || park.value > 0;
  line(v, v.tr('garage', { n: s.places }), r.x + 10, r.y + 20, r.w - 20, { size: 13.5, weight: 700 });
  const inner: Rect = { x: r.x + 8, y: r.y + 30, w: r.w - 16, h: r.h - 66 };
  const count = Math.max(s.places, Math.min(s.places + 6, park.inside.length));
  const cols = v.compact ? 3 : Math.min(6, Math.max(3, count));
  const rows = Math.ceil(count / cols);
  const cw = inner.w / cols;
  const ch = Math.min(64, inner.h / rows);
  for (let i = 0; i < count; i++) {
    const slot: Rect = { x: inner.x + (i % cols) * cw + 3, y: inner.y + Math.floor(i / cols) * ch + 3, w: cw - 6, h: ch - 6 };
    const extra = i >= s.places;
    box(v, slot, { stroke: extra ? badColor(v) : undefined, dash: extra ? [4, 3] : [], width: extra ? 2 : 1, radius: 5 });
    const n = park.inside[i];
    if (n !== undefined && !s.hidden) car(v, { x: slot.x + 6, y: slot.y + 5, w: slot.w - 12, h: slot.h - 10 }, n, extra);
    else text(v, s.hidden ? '?' : v.tr('freeSlot'), slot.x + slot.w / 2, slot.y + slot.h / 2 + 4, { size: 12, color: v.th.muted, align: 'center' });
  }
  // Schranke unten: gehoben bei freiem Platz, sonst waagerecht
  const g = v.g;
  const bx = r.x + 14;
  const by = r.y + r.h - 12;
  g.save();
  g.fillStyle = v.th.muted;
  g.fillRect(bx - 4, by - 16, 9, 18);
  g.strokeStyle = s.hidden ? v.th.muted : open ? okColor(v) : badColor(v);
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(bx, by - 14);
  if (s.hidden || !open) g.lineTo(bx + 46, by - 14);
  else g.lineTo(bx + 34, by - 22);
  g.stroke();
  g.restore();
  line(v, s.hidden ? v.tr('barrierHidden') : v.tr(open ? 'barrierOpen' : 'barrierShut'), bx + 56, by - 8, r.w - 80, { size: 13, weight: 600 });
}

function semBox(v: View, r: Rect, name: string, value: string, code: readonly string[]): void {
  card(v, r, v.th.series[4]!);
  if (r.w < 190) {
    line(v, `${v.tr('semaphore')} ${name}`, r.x + 8, r.y + 19, r.w - 12, { size: 12.5, weight: 700 });
    text(v, value, r.x + r.w / 2, r.y + r.h - 7, { size: 24, weight: 700, align: 'center' });
  } else {
    text(v, `${v.tr('semaphore')} ${name}`, r.x + 10, r.y + 20, { size: 13, weight: 700 });
    text(v, value, r.x + r.w - 14, r.y + 36, { size: 30, weight: 700, align: 'right' });
  }
  code.forEach((c, i) => text(v, c, r.x + 10, r.y + 42 + i * 17, { size: 12.5, mono: true, color: v.th.muted }));
}

function log(v: View, r: Rect, lines: readonly string[], hidden: boolean): void {
  box(v, r);
  text(v, v.tr('logHead'), r.x + 8, r.y + 16, { size: 12.5, weight: 700, color: v.th.muted });
  const fit = Math.max(0, Math.floor((r.h - 26) / 17));
  const from = Math.max(0, lines.length - fit);
  if (hidden) text(v, '?', r.x + 8, r.y + 36, { size: 13 });
  else lines.slice(from).forEach((s, i) => line(v, `${from + i + 1}. ${s}`, r.x + 8, r.y + 34 + i * 17, r.w - 14, { size: 12.5 }));
}

export function drawPark(v: View, r: Rect, s: ParkState): void {
  const wide = !v.compact;
  title(v, v.tr('parkTitle'), r.w);
  const park = simulatePark(s.places, s.events, s.sem);
  const w = r.w - 16;
  const value = s.hidden ? '?' : v.fmt.num(park.value);
  const code = s.sem ? [v.tr('codeIn'), v.tr('codeOut')] : [v.tr('codeNoSem')];
  const queue = (area: Rect) => {
    box(v, area, {});
    text(v, v.tr('queue'), area.x + 8, area.y + 17, { size: 12.5, weight: 700, color: v.th.muted });
    if (s.hidden) text(v, '?', area.x + 8, area.y + 40, { size: 14 });
    else if (!park.queue.length) text(v, v.tr('nobody'), area.x + 8, area.y + 40, { size: 13 });
    else park.queue.forEach((n, i) => car(v, { x: area.x + 8 + i * Math.min(52, (area.w - 16) / 6), y: area.y + 24, w: Math.min(46, (area.w - 16) / 6 - 6), h: 26 }, n, true));
  };
  let y = 32;
  if (wide) {
    const left = w - 230;
    lot(v, { x: 8, y, w: left, h: 200 }, s, park);
    semBox(v, { x: 16 + left, y, w: 222, h: 90 }, v.tr('nameFree'), value, code);
    log(v, { x: 16 + left, y: y + 96, w: 222, h: 164 }, parkLog(v, park), s.hidden);
    queue({ x: 8, y: y + 206, w: left, h: 58 });
    y += 270;
    y += banner(v, 8, y, w, parkMessage(v, s)) + 6;
  } else {
    semBox(v, { x: 8, y, w, h: 80 }, v.tr('nameFree'), value, code);
    y += 86;
    lot(v, { x: 8, y, w, h: s.places > 3 || park.inside.length > 3 ? 196 : 140 }, s, park);
    y += (s.places > 3 || park.inside.length > 3 ? 196 : 140) + 6;
    queue({ x: 8, y, w, h: 58 });
    y += 64;
    y += banner(v, 8, y, w, parkMessage(v, s)) + 6;
    if (r.h - y > 120) {
      const h = Math.min(100, r.h - y - 100);
      if (h >= 60) {
        log(v, { x: 8, y, w, h }, parkLog(v, park), s.hidden);
        y += h + 6;
      }
    }
  }
  photos(v, 8, y, w, r.h - 8, [{ key: 'parkhaus', caption: 'pGarage' }, { key: 'schranke', caption: 'pBarrier' }, { key: 'drehkreuz', caption: 'pTurnstile' }], 150);
}

export function bufferMessage(v: Tv, s: BufferState): Message {
  if (s.hidden) return { text: v.tr('semHidden'), tone: 'info' };
  const b = simulateBuffer(s.size, s.events, s.sem);
  const last = b.events[b.events.length - 1];
  if (!last) return { text: v.tr(s.sem ? 'bufStart' : 'bufNoSem', { n: s.size }), tone: 'info' };
  if (last.result === 'lost') return { text: v.tr('bufLost', { p: last.item }), tone: 'no' };
  if (last.result === 'empty') return { text: v.tr('bufEmpty'), tone: 'no' };
  if (last.result === 'wait') return { text: v.tr(last.kind === 'put' ? 'bufFull' : 'bufNothing'), tone: 'no' };
  if (last.result === 'busy') return { text: v.tr(last.kind === 'put' ? 'bufStillP' : 'bufStillC'), tone: 'info' };
  if (last.woke === 'producer') return { text: v.tr('bufWokeP', { p: last.item }), tone: 'ok' };
  if (last.woke === 'consumer') return { text: v.tr('bufWokeC', { p: last.item }), tone: 'ok' };
  return { text: v.tr(last.kind === 'put' ? 'bufPut' : 'bufTake', { p: last.item }), tone: 'info' };
}

export function bufferLog(v: Tv, b: Buffer): string[] {
  return b.events.map((e) => {
    const who = v.tr(e.kind === 'put' ? 'producer' : 'consumer');
    if (e.result === 'done') return v.tr(e.kind === 'put' ? 'logPut' : 'logTake', { p: e.item });
    if (e.result === 'lost') return v.tr('logLost', { p: e.item });
    if (e.result === 'empty') return v.tr('logEmpty');
    return v.tr(e.result === 'wait' ? 'logBlock' : 'logStill', { who });
  });
}

function actor(v: View, r: Rect, name: string, waits: boolean, hidden: boolean, id: string, aria: string): void {
  card(v, r, waits && !hidden ? badColor(v) : mainColor(v));
  line(v, name, r.x + 8, r.y + 21, r.w - 14, { size: 13.5, weight: 700 });
  line(v, hidden ? '?' : v.tr(waits ? 'waits' : 'ready'), r.x + 8, r.y + 40, r.w - 14, { size: 13, weight: 600, color: waits && !hidden ? v.th.text : v.th.muted });
  v.hit(id, r, aria);
}

export function drawBuffer(v: View, r: Rect, s: BufferState): void {
  const wide = !v.compact;
  title(v, v.tr('bufTitle'), r.w);
  const b = simulateBuffer(s.size, s.events, s.sem);
  const w = r.w - 16;
  let y = 32;
  const belt = (area: Rect) => {
    const g = v.g;
    box(v, area);
    line(v, v.tr('buffer', { n: s.size }), area.x + 8, area.y + 17, area.w - 14, { size: 12.5, weight: 700, color: v.th.muted });
    const n = Math.max(s.size, b.items.length);
    const cw = (area.w - 12) / n;
    const size = Math.min(cw - 6, area.h - 40);
    const top = area.y + 26;
    for (let i = 0; i < n; i++) {
      const slot: Rect = { x: area.x + 6 + i * cw + (cw - size) / 2, y: top, w: size, h: size };
      box(v, slot, { dash: [4, 3], radius: 5 });
      const item = b.items[i];
      if (s.hidden) text(v, '?', slot.x + slot.w / 2, slot.y + slot.h / 2 + 5, { size: 14, align: 'center' });
      else if (item !== undefined) {
        const inner: Rect = { x: slot.x + 3, y: slot.y + 3, w: slot.w - 6, h: slot.h - 6 };
        box(v, inner, { fill: tint(v, v.th.series[3]!, true), stroke: v.th.series[3]!, width: 2, radius: 3 });
        text(v, String(item), inner.x + inner.w / 2, inner.y + inner.h / 2 + 0.5, { size: 14, weight: 700, align: 'center', base: 'middle' });
      }
    }
    g.save();
    g.fillStyle = v.th.muted;
    g.fillRect(area.x + 6, top + size + 4, area.w - 12, 3);
    for (let i = 0; i <= 8; i++) {
      g.beginPath();
      g.arc(area.x + 10 + (i * (area.w - 20)) / 8, top + size + 10, 3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  };
  const counter = (area: Rect, name: string, value: number) => semBox(v, area, name, s.hidden ? '?' : v.fmt.num(value), []);
  const prod = (area: Rect) => actor(v, area, v.tr('producer'), b.producerWaits, s.hidden, 'put', v.tr('aPut'));
  const cons = (area: Rect) => actor(v, area, v.tr('consumer'), b.consumerWaits, s.hidden, 'take', v.tr('aTake'));
  const codes = (area: Rect, title2: string, code: readonly string[]) => {
    box(v, area);
    line(v, title2, area.x + 8, area.y + 17, area.w - 12, { size: 12.5, weight: 700, color: v.th.muted });
    code.forEach((c, i) => line(v, c, area.x + 8, area.y + 36 + i * 17, area.w - 12, { size: 12.5, mono: true }));
  };
  const pCode = s.sem ? [v.tr('pc1'), v.tr('pc2'), v.tr('pc3')] : [v.tr('pc2')];
  const cCode = s.sem ? [v.tr('cc1'), v.tr('cc2'), v.tr('cc3')] : [v.tr('cc2')];
  if (wide) {
    prod({ x: 8, y, w: 120, h: 96 });
    belt({ x: 152, y, w: w - 288, h: 96 });
    cons({ x: r.w - 128, y, w: 120, h: 96 });
    arrow(v, [132, y + 58], [148, y + 58], { color: v.th.muted });
    arrow(v, [r.w - 148, y + 58], [r.w - 132, y + 58], { color: v.th.muted });
    y += 102;
    const cw = (w - 12) / 3;
    counter({ x: 8, y, w: cw / 2 - 3, h: 52 }, v.tr('nameFree'), b.free);
    counter({ x: 11 + cw / 2, y, w: cw / 2 - 3, h: 52 }, v.tr('nameUsed'), b.used);
    codes({ x: 14 + cw, y, w: cw, h: 96 }, v.tr('producer'), pCode);
    codes({ x: 20 + 2 * cw, y, w: cw, h: 96 }, v.tr('consumer'), cCode);
    log(v, { x: 8, y: y + 58, w: cw, h: 150 }, bufferLog(v, b), s.hidden);
    y += 102;
    const bx = 14 + cw;
    const bh = banner(v, bx, y, w - cw - 6, bufferMessage(v, s));
    photos(v, bx, y + bh + 8, w - cw - 6, r.h - 8, [{ key: 'foerderband', caption: 'pBelt' }, { key: 'eier', caption: 'pEggs' }, { key: 'paket', caption: 'pParcel' }], 150);
  } else {
    const half = (w - 6) / 2;
    prod({ x: 8, y, w: half, h: 50 });
    cons({ x: 14 + half, y, w: half, h: 50 });
    y += 56;
    belt({ x: 8, y, w, h: 92 });
    y += 98;
    counter({ x: 8, y, w: half, h: 50 }, v.tr('nameFree'), b.free);
    counter({ x: 14 + half, y, w: half, h: 50 }, v.tr('nameUsed'), b.used);
    y += 56;
    const ch = 24 + pCode.length * 17 + 6;
    codes({ x: 8, y, w: half, h: ch }, v.tr('producer'), pCode);
    codes({ x: 14 + half, y, w: half, h: ch }, v.tr('consumer'), cCode);
    y += ch + 6;
    y += banner(v, 8, y, w, bufferMessage(v, s)) + 6;
    const h = Math.min(110, r.h - y - 100);
    if (h >= 60) {
      log(v, { x: 8, y, w, h }, bufferLog(v, b), s.hidden);
      y += h + 6;
    }
    photos(v, 8, y, w, r.h - 8, [{ key: 'foerderband', caption: 'pBelt' }, { key: 'eier', caption: 'pEggs' }, { key: 'paket', caption: 'pParcel' }], 140);
  }
}
