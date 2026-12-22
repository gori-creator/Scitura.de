/**
 * Ansicht „Register“: 4 oder 8 D-Flipflops mit gemeinsamem Takt, paralleles
 * Laden oder Schieben, Wert und Zahl der möglichen Werte.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSwitch, formatBits, strokeSignal, subscriptNumber } from '../../../sim-core/info';
import { bitBox, card, chip, heading, paragraph, sub, text, type View } from './common';
import { bitsMsb, shiftRegister, valuesOf, type Bit, type RegWidth, type ShiftDir } from './model';
import { chipRow } from './parts';
import { tileRow } from './tiles';

export interface RegisterState {
  n: RegWidth;
  op: 'laden' | 'schieben';
  /** Werte an den Dateneingängen (paralleles Laden). */
  input: number;
  value: number;
  serial: Bit;
  dir: ShiftDir;
  power: boolean;
  /** Inhalt nach den letzten Takten, ältester zuerst. */
  history: readonly number[];
}

/** Inhalt nach dem nächsten Takt. */
export function nextValue(s: Pick<RegisterState, 'n' | 'op' | 'input' | 'value' | 'serial' | 'dir'>): number {
  return s.op === 'laden' ? s.input : shiftRegister(s.value, s.serial, s.dir, s.n).value;
}

export function registerSentence(v: Pick<View, 'tr' | 'hidden'>, s: RegisterState): string {
  if (!s.power) return v.tr('regOff');
  if (v.hidden) return v.tr(s.op === 'laden' ? 'regAskLoad' : 'regAskShift');
  return v.tr('regNow', { b: formatBits(s.value, s.n), v: s.value });
}

/** Die Flipflops mit Eingängen und Ausgängen; `slot` = Breite je Stelle. */
function drawCells(v: View, r: Rect, s: RegisterState): void {
  const g = v.g;
  const th = v.th;
  const load = s.op === 'laden';
  const side = load ? 0 : Math.min(62, r.w * 0.14);
  const gap = s.n === 8 ? (v.compact ? 3 : 8) : v.compact ? 8 : 18;
  const cw = Math.min(92, (r.w - 2 * side - (s.n - 1) * gap) / s.n);
  const total = s.n * cw + (s.n - 1) * gap;
  const x0 = r.x + (r.w - total) / 2;
  const inH = load ? Math.min(40, r.h * 0.18) : 0;
  const top = r.y + 16 + inH + (load ? 16 : 6);
  const bh = Math.min(96, r.h - (top - r.y) - 74);
  const input = bitsMsb(s.input, s.n);
  const value = bitsMsb(s.value, s.n);
  const clockY = top + bh + 20;
  value.forEach((bitValue, i) => {
    const k = s.n - 1 - i;
    const x = x0 + i * (cw + gap);
    const cx = x + cw / 2;
    if (load) {
      text(v, `D${sub(k)}`, cx, r.y + 11, { size: 11.5, weight: 700, align: 'center', color: th.muted });
      const sr: Rect = { x, y: r.y + 16, w: cw, h: inH };
      const d = input[i]!;
      if (cw >= 52) drawSwitch(g, th, sr, '', d === 1);
      else bitBox(v, sr, d, { color: th.series[3]! });
      v.hit(`e${k}`, sr, v.tr('kInput', { n: `D${k}`, v: d }));
      strokeSignal(g, th, [{ x: cx, y: sr.y + sr.h }, { x: cx, y: top }], s.power ? d : 0, 14);
    }
    g.save();
    roundRect(g, x, top, cw, bh, 4);
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.16 : 0.07);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.6;
    g.stroke();
    // Taktdreieck unten: nur die Flanke zählt
    const tri = Math.min(8, cw * 0.22);
    g.beginPath();
    g.moveTo(cx - tri, top + bh);
    g.lineTo(cx, top + bh - tri * 1.3);
    g.lineTo(cx + tri, top + bh);
    g.stroke();
    g.restore();
    strokeSignal(g, th, [{ x: cx, y: top + bh }, { x: cx, y: clockY }], 0, 12);
    const size = Math.min(cw - 8, bh * 0.45, 40);
    bitBox(v, { x: cx - size / 2, y: top + (bh - size) / 2 - 4, w: size, h: size }, !s.power ? null : bitValue, { color: th.series[0]! });
    text(v, `Q${sub(k)}`, cx, clockY + 18, { size: 11.5, weight: 700, align: 'center', color: th.muted });
  });
  // gemeinsame Taktleitung
  strokeSignal(g, th, [{ x: x0 + cw / 2, y: clockY }, { x: x0 + total - cw / 2, y: clockY }], 0, 12);
  chip(v, { x: r.x + r.w / 2 - 70, y: clockY + 26, w: 140, h: 34 }, v.tr('clockPulse'), { active: s.power });
  v.hit('clk', { x: r.x + r.w / 2 - 70, y: clockY + 26, w: 140, h: 34 }, v.tr('clockPulse'));
  if (!load) {
    const left = s.dir === 'l';
    const serialBox: Rect = { x: left ? x0 + total + 8 : x0 - side + 2, y: top + bh / 2 - 17, w: side - 10, h: 34 };
    const outBox: Rect = { x: left ? x0 - side + 2 : x0 + total + 8, y: serialBox.y, w: side - 10, h: 34 };
    bitBox(v, serialBox, s.serial, { color: th.series[3]! });
    v.hit('si', serialBox, v.tr('kInput', { n: v.tr('serialIn'), v: s.serial }));
    text(v, v.tr('serialIn'), serialBox.x + serialBox.w / 2, serialBox.y - 8, { size: 11.5, align: 'center', color: th.muted });
    const out = shiftRegister(s.value, s.serial, s.dir, s.n).out;
    bitBox(v, outBox, v.hidden || !s.power ? null : out, { color: th.series[1]!, dashed: true });
    text(v, v.tr('serialOut'), outBox.x + outBox.w / 2, outBox.y - 8, { size: 11.5, align: 'center', color: th.muted });
    // Pfeile in Schieberichtung
    for (let i = 0; i <= s.n; i++) {
      const x = i === 0 ? x0 - 5 : i === s.n ? x0 + total + 5 : x0 + i * (cw + gap) - gap / 2;
      const y = top + bh - 16;
      const d = left ? -1 : 1;
      g.save();
      g.strokeStyle = th.series[4]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 3 * d, y - 6);
      g.lineTo(x + 3 * d, y);
      g.lineTo(x - 3 * d, y + 6);
      g.stroke();
      g.restore();
    }
  }
}

function valueText(v: View, s: RegisterState): string {
  if (!s.power) return 'Q = —';
  return `Q = ${formatBits(s.value, s.n)}${subscriptNumber(2)} = ${s.value}`;
}

export function drawRegisterView(v: View, r: Rect, s: RegisterState): void {
  const pad = 8;
  const ops = (cr: Rect) =>
    chipRow(v, cr, [
      { id: 'rm-laden', label: v.tr('opLoad'), active: s.op === 'laden' },
      { id: 'rm-schieben', label: v.tr('opShift'), active: s.op === 'schieben' },
    ]);
  const widths = (cr: Rect) =>
    chipRow(v, cr, [
      { id: 'n-4', label: v.tr('bits', { n: 4 }), active: s.n === 4 },
      { id: 'n-8', label: v.tr('bits', { n: 8 }), active: s.n === 8 },
    ]);
  const dirs = (cr: Rect) =>
    chipRow(v, cr, [
      { id: 'dr-l', label: v.tr('dirLeft'), active: s.dir === 'l' },
      { id: 'dr-r', label: v.tr('dirRight'), active: s.dir === 'r' },
    ]);
  const power = (cr: Rect) => {
    chip(v, cr, v.tr(s.power ? 'powerOn' : 'powerOff'), { active: s.power, size: 12.5 });
    v.hit('power', cr, v.tr(s.power ? 'powerOn' : 'powerOff'));
  };
  const sentence = registerSentence(v, s);
  const note = v.hidden ? sentence : v.tr(s.op === 'laden' ? 'regLoadNote' : s.dir === 'l' ? 'regShiftLeft' : 'regShiftRight');
  const count = v.tr('regCount', { n: s.n, p: `2${s.n === 4 ? '⁴' : '⁸'}`, m: valuesOf(s.n), max: valuesOf(s.n) - 1 });
  const color = s.power ? v.th.text : v.th.series[1]!;
  const tiles = [
    { key: 'riegel', caption: v.tr('capRam') },
    s.op === 'laden' ? { key: 'dip' as const, caption: v.tr('capDip') } : { key: 'laufschrift' as const, caption: v.tr('capTicker') },
    { key: 'stecker', caption: v.tr('capPlug') },
    { key: 'stick', caption: v.tr('capStick') },
  ] as const;
  const history = (x: number, y: number, w: number): number => {
    heading(v, v.tr('historyHead'), x, y + 11);
    const shown = s.history.slice(-4);
    const cw = w / 4;
    shown.forEach((value, i) => {
      const age = shown.length - 1 - i;
      text(v, age === 0 ? v.tr('histNow') : `−${age}`, x + (i + 0.5) * cw, y + 30, { size: 11, align: 'center', color: v.th.muted });
      text(v, formatBits(value, s.n), x + (i + 0.5) * cw, y + 47, { size: s.n === 8 ? 11.5 : 14, mono: true, weight: age === 0 ? 700 : 400, align: 'center' });
    });
    return 54;
  };

  if (v.compact) {
    const x = r.x + pad;
    const w = r.w - 2 * pad;
    let y = r.y + pad;
    ops({ x, y, w, h: 44 });
    y += 48;
    widths({ x, y, w: w * 0.56, h: 44 });
    power({ x: x + w * 0.56 + 6, y, w: w * 0.44 - 6, h: 44 });
    y += 48;
    if (s.op === 'schieben') {
      dirs({ x, y, w, h: 40 });
      y += 44;
    }
    const ch = s.op === 'laden' ? 250 : 200;
    drawCells(v, { x, y, w, h: ch }, s);
    y += ch + 4;
    text(v, valueText(v, s), x + w / 2, y + 16, { size: 17, weight: 700, mono: true, align: 'center', color });
    y += 26;
    y += paragraph(v, count, x, y, w, { size: 13, maxLines: 3 }) + 4;
    y += paragraph(v, s.power ? note : sentence, x, y, w, { size: 12.5, color: s.power ? v.th.muted : color, maxLines: 4 }) + 6;
    if (r.y + r.h - y > 56) y += history(x, y, w) + 4;
    tileRow(v, { x, y, w, h: r.y + r.h - pad - y }, tiles, 130);
    return;
  }

  const main: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: 300 };
  card(v, main, v.th.series[0]);
  ops({ x: main.x + 12, y: main.y + 10, w: 280, h: 30 });
  widths({ x: main.x + 302, y: main.y + 10, w: 150, h: 30 });
  if (s.op === 'schieben') dirs({ x: main.x + 462, y: main.y + 10, w: 150, h: 30 });
  power({ x: main.x + main.w - 122, y: main.y + 10, w: 110, h: 30 });
  drawCells(v, { x: main.x + 14, y: main.y + 50, w: main.w - 28, h: main.h - 56 }, s);
  const by = main.y + main.h + pad;
  const bh = r.y + r.h - pad - by;
  const left: Rect = { x: main.x, y: by, w: main.w * 0.46, h: bh };
  const right: Rect = { x: left.x + left.w + pad, y: by, w: main.w - left.w - pad, h: bh };
  card(v, left);
  card(v, right);
  let x = left.x + 12;
  let w = left.w - 24;
  let y = left.y + 10;
  text(v, valueText(v, s), x, y + 16, { size: 19, weight: 700, mono: true, color });
  y += 24;
  y += paragraph(v, count, x, y, w, { size: 13, maxLines: 2 }) + 4;
  y += paragraph(v, s.power ? note : sentence, x, y, w, { size: 12, color: s.power ? v.th.muted : color, maxLines: 3 }) + 4;
  if (left.y + left.h - y > 54) history(x, y, w);
  x = right.x + 10;
  w = right.w - 20;
  tileRow(v, { x, y: right.y + 8, w, h: right.h - 14 }, tiles, right.h - 14);
}
