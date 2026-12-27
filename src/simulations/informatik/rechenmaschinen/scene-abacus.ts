/** Ansicht „Abakus“: Perlen antippen, Zahl ablesen, Stelle für Stelle addieren. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { addSteps, beadsUsed, RODS, rodsOf, type AddStep } from './model';
import { footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface AbacusState {
  /** Ausgangszahl, zweite Zahl und wie viele Stellen schon addiert sind. */
  start: number;
  add: number;
  step: number;
  steps: AddStep[];
  /** Zahl, die der Abakus gerade zeigt. */
  value: number;
  hidden: boolean;
  /** Verdeckt wurde „Nächste Stelle addieren“ versucht. */
  held?: boolean;
}
export function abacusState(start: number, add: number, step: number): Omit<AbacusState, 'hidden' | 'held'> {
  const steps = add > 0 ? addSteps(start, add) : [];
  const at = Math.min(steps.length, Math.max(0, Math.floor(step)));
  return { start, add, step: at, steps, value: at ? steps[at - 1]!.value : start };
}
export const placeName = (v: Pick<Tv, 'tr'>, place: number): string => v.tr(`place${place}`);
export function abacusMessage(v: Tv, s: AbacusState): Message {
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr(s.step ? 'aAskSum' : 'aAsk', { a: s.add }), tone: 'info' };
  const last = s.steps[s.step - 1];
  if (!last) return { text: v.tr(s.value ? 'aShows' : 'aEmpty', { n: v.fmt.num(s.value, 0), k: beadsUsed(s.value) }), tone: 'info' };
  const vars = { p: placeName(v, last.place), a: last.before, b: last.add, s: last.sum, r: last.sum % 10, n: v.fmt.num(s.value, 0) };
  if (s.step === s.steps.length) return { text: v.tr('aDone', { ...vars, x: v.fmt.num(s.start, 0), y: v.fmt.num(s.add, 0) }), tone: 'ok' };
  return { text: v.tr(last.carry ? 'aCarry' : 'aStep', vars), tone: 'info' };
}
export function drawAbacus(v: View, r: Rect, s: AbacusState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, s.add ? v.tr('aTask', { b: v.fmt.num(s.add, 0) }) : '');
  const end = footer(v, r, abacusMessage(v, s));
  const frame: Rect = wide ? { x: 8, y: 32, w: r.w - 230, h: end - 32 } : { x: 8, y: 32, w: r.w - 16, h: Math.min(end - 32, 430) };
  drawFrame(v, frame, s);
  if (wide) {
    const x = r.w - 208;
    const h = Math.max(40, Math.min(280, end - 32 - 82));
    drawTile(v, { x, y: 32, w: 200, h }, 'soroban');
    drawKey(v, { x, y: 32 + h + 14, w: 200, h: 60 });
  } else {
    const y = frame.y + frame.h + 8;
    if (end - y > 60) drawKey(v, { x: 10, y, w: r.w - 20, h: 60 });
    if (end - y > 150) drawTile(v, { x: 8, y: y + 68, w: r.w - 16, h: end - y - 72 }, 'soroban');
  }
}
/** Werte der Perlen als kurze Merkhilfe. */
function drawKey(v: View, r: Rect): void {
  ['aKeyFive', 'aKeyOne', 'aKeyBar'].forEach((k, i) => text(v, v.tr(k), r.x, r.y + 14 + i * 21, { size: 12.5, color: v.th.muted }));
}
/** Abakus als Abbildung: ohne Tippflächen, Ziffern bleiben verdeckt. */
export function drawPicture(v: View, r: Rect, n: number): void {
  drawFrame({ ...v, hit: () => undefined }, r, { ...abacusState(n, 0, 0), hidden: true });
}
function drawFrame(v: View, r: Rect, s: AbacusState): void {
  const g = v.g;
  const wood = withAlpha(warmColor(v), v.th.dark ? 0.3 : 0.22);
  const labelH = 40;
  const inner: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: Math.max(60, r.h - labelH - 16) };
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h - labelH, 10);
  g.strokeStyle = wood;
  g.lineWidth = 8;
  g.stroke();
  // Oben eine Perle und eine Lücke, unten vier Perlen und eine Lücke, dazwischen der Steg
  const bar = 10;
  const slot = (inner.h - bar) / 7;
  const beam = inner.y + slot * 2;
  g.fillStyle = withAlpha(warmColor(v), v.th.dark ? 0.55 : 0.5);
  g.fillRect(inner.x - 4, beam, inner.w + 8, bar);
  g.restore();
  const rods = rodsOf(s.value);
  const pitch = inner.w / RODS;
  const active = s.steps[s.step - 1];
  rods.forEach((rod, i) => {
    const place = RODS - 1 - i;
    const cx = inner.x + pitch * (i + 0.5);
    const focus = !s.hidden && active?.place === place;
    if (focus) {
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.2 : 0.1);
      g.fillRect(cx - pitch / 2 + 2, inner.y, pitch - 4, inner.h);
    }
    g.fillStyle = withAlpha(v.th.text, 0.35);
    g.fillRect(cx - 2, inner.y, 4, inner.h);
    const bw = Math.min(pitch - 8, 66);
    const bead = (k: number, y: number, on: boolean) => {
      drawBead(v, cx, y + slot / 2, bw, slot - 3, on);
      const label = k === 0 ? v.tr('aTapFive', { p: placeName(v, place) }) : v.tr('aTapOne', { k, p: placeName(v, place) });
      v.hit(`b${i}-${k}`, { x: cx - pitch / 2, y, w: pitch, h: slot }, label);
    };
    bead(0, inner.y + (rod.five ? slot : 0), rod.five);
    for (let k = 1; k <= 4; k++) bead(k, beam + bar + (k - 1 + (k > rod.ones ? 1 : 0)) * slot, k <= rod.ones);
    const y = r.y + r.h - labelH;
    text(v, s.hidden ? '?' : String(rod.digit), cx, y + 20, { size: 17, weight: 700, align: 'center', color: focus ? mainColor(v) : v.th.text });
    text(v, v.tr(`short${place}`), cx, y + 36, { size: 11, align: 'center', color: v.th.muted });
  });
}
/** Doppelkegel; zählende Perlen sind gefüllt und tragen einen Punkt. */
function drawBead(v: View, x: number, y: number, w: number, h: number, on: boolean): void {
  const g = v.g;
  const col = warmColor(v);
  g.save();
  g.beginPath();
  g.moveTo(x - w * 0.22, y - h / 2);
  g.lineTo(x + w * 0.22, y - h / 2);
  g.lineTo(x + w / 2, y);
  g.lineTo(x + w * 0.22, y + h / 2);
  g.lineTo(x - w * 0.22, y + h / 2);
  g.lineTo(x - w / 2, y);
  g.closePath();
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(col, on ? 0.85 : v.th.dark ? 0.3 : 0.22);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.2;
  g.stroke();
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x + w / 2, y);
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  if (on) {
    g.beginPath();
    g.arc(x, y, Math.max(1, Math.min(4, h * 0.16)), 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
  }
  g.restore();
}
