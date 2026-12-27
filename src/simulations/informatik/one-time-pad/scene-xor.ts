/**
 * Ansicht „XOR“: Klartext- und Schlüsselbits antippen, zweimal XOR mit
 * demselben Schlüssel, Tafel mit vier Fällen, zwei Schalter und eine Lampe,
 * auf Wunsch zum Vergleich die Addition mit Übertrag.
 */
import { drawCard, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { bitCells, heading, paragraph, text, type View } from './common';
import { bitText, byteBits, printable, xorBit } from './model';
import { drawTile } from './tiles';

export interface XorState {
  a: number;
  b: number;
  /** Ausgewählte Spalte 0 … 7 (links = 0). */
  sel: number;
  /** 0 nur Eingaben, 1 Geheimtext, 2 Schlüssel noch einmal, 3 Klartext zurück. */
  step: number;
  add: boolean;
  hidden: boolean;
}

const describe = (v: View, n: number): string => (printable(n) ? fill(v.tr('xChar'), { n, c: n === 32 ? '␣' : String.fromCharCode(n) }) : fill(v.tr('xCtrl'), { n }));

export function xorMessage(v: Pick<View, 'tr'>, s: XorState): string {
  const i = s.sel;
  const a = byteBits(s.a)[i]!;
  const b = byteBits(s.b)[i]!;
  if (s.hidden) return v.tr('xHidden');
  return fill(v.tr(a === b ? 'xSame' : 'xDiff'), { n: i + 1, a, b, c: xorBit(a, b) });
}

/** Übertrag (ins nächste Bit) und Summenbits einer Addition, links das höchste Bit. */
export function addRows(a: number, b: number): { carry: number[]; sum: number[]; total: number } {
  const carry = new Array<number>(8).fill(0);
  const sum = new Array<number>(8).fill(0);
  let c = 0;
  for (let k = 0; k < 8; k++) {
    carry[7 - k] = c;
    const t = ((a >> k) & 1) + ((b >> k) & 1) + c;
    sum[7 - k] = t & 1;
    c = t >> 1;
  }
  return { carry, sum, total: a + b };
}

interface Row {
  label: string;
  note: string;
  bits: number[];
  accent: string;
  hidden: boolean;
  hit?: string;
  dim?: boolean;
}

function lamp(v: View, r: Rect, a: number, b: number, c: number | null): void {
  const g = v.g;
  const th = v.th;
  drawCard(g, r, th, th.series[3]!);
  text(v, v.tr('xSwitches'), r.x + 10, r.y + 18, { size: 12.5, weight: 700, color: th.muted });
  const sw = Math.min(46, (r.w - 40) / 3.4);
  const top = r.y + 30;
  const h = Math.min(r.h - 66, sw * 1.55);
  const xs = [r.x + r.w * 0.2, r.x + r.w * 0.5];
  [a, b].forEach((bit, i) => {
    const x = xs[i]! - sw / 2;
    g.save();
    roundRect(g, x, top, sw, h, 8);
    g.fillStyle = withAlpha(th.text, th.dark ? 0.1 : 0.05);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1.5;
    g.stroke();
    roundRect(g, x + 8, bit ? top + 6 : top + h / 2, sw - 16, h / 2 - 6, 5);
    g.fillStyle = bit ? th.series[0]! : withAlpha(th.text, 0.35);
    g.fill();
    g.restore();
    text(v, `${i === 0 ? 'A' : 'B'} = ${bit}`, xs[i]!, top + h + 18, { size: 13, weight: 700, align: 'center' });
  });
  const lx = r.x + r.w * 0.8;
  const ly = top + h * 0.42;
  const rad = Math.min(sw * 0.55, h * 0.4);
  const on = c === 1;
  g.save();
  if (on) {
    g.beginPath();
    g.arc(lx, ly, rad * 1.6, 0, Math.PI * 2);
    g.fillStyle = withAlpha(th.series[3]!, 0.3);
    g.fill();
  }
  g.beginPath();
  g.arc(lx, ly, rad, 0, Math.PI * 2);
  g.fillStyle = on ? th.series[3]! : withAlpha(th.text, 0.1);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.lineWidth = 1.5;
  g.stroke();
  g.beginPath();
  g.rect(lx - rad * 0.45, ly + rad, rad * 0.9, rad * 0.55);
  g.fillStyle = withAlpha(th.text, 0.25);
  g.fill();
  g.stroke();
  g.restore();
  text(v, c === null ? '?' : v.tr(on ? 'xLampOn' : 'xLampOff'), lx, top + h + 18, { size: 13, weight: 700, align: 'center' });
}

function table(v: View, r: Rect, a: number, b: number, hidden: boolean): void {
  const g = v.g;
  const th = v.th;
  drawCard(g, r, th, th.series[0]!);
  text(v, v.tr('xTable'), r.x + 10, r.y + 18, { size: 12.5, weight: 700, color: th.muted });
  const cols = [r.x + r.w * 0.2, r.x + r.w * 0.45, r.x + r.w * 0.78];
  const rowH = Math.min(26, (r.h - 48) / 5);
  const y0 = r.y + 30;
  ['A', 'B', 'A ⊕ B'].forEach((s, i) => text(v, s, cols[i]!, y0 + rowH / 2, { size: 13, weight: 700, align: 'center', base: 'middle' }));
  g.fillStyle = withAlpha(th.text, 0.3);
  g.fillRect(r.x + 8, y0 + rowH - 1, r.w - 16, 1);
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ].forEach(([x, y], k) => {
    const yy = y0 + rowH * (k + 1);
    const active = x === a && y === b;
    if (active) {
      g.save();
      roundRect(g, r.x + 8, yy + 1, r.w - 16, rowH - 2, 5);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.28 : 0.16);
      g.fill();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    const out = hidden ? '?' : String(xorBit(x!, y!));
    [String(x), String(y), out].forEach((s, i) => text(v, s, cols[i]!, yy + rowH / 2 + 1, { size: 14, mono: true, weight: active ? 700 : 400, align: 'center', base: 'middle' }));
  });
}

export function drawXor(v: View, r: Rect, s: XorState): void {
  const wide = r.w >= 600;
  const pad = 8;
  const c = s.a ^ s.b;
  const th = v.th;
  const veil = (step: number) => s.hidden || s.step < step;
  const rows: Row[] = [
    { label: v.tr('xPlain'), note: describe(v, s.a), bits: byteBits(s.a), accent: th.series[0]!, hidden: false, hit: 'a' },
    { label: v.tr('xKey'), note: v.tr('xTap'), bits: byteBits(s.b), accent: th.series[3]!, hidden: false, hit: 'b' },
    { label: v.tr('xCipher'), note: veil(1) ? v.tr('xLater') : describe(v, c), bits: byteBits(c), accent: th.series[4]!, hidden: veil(1) },
    { label: v.tr('xKeyAgain'), note: v.tr('xSameKey'), bits: byteBits(s.b), accent: th.series[3]!, hidden: veil(2) },
    { label: v.tr('xBack'), note: veil(3) ? v.tr('xLater') : describe(v, c ^ s.b), bits: byteBits(c ^ s.b), accent: th.series[2]!, hidden: veil(3) },
  ];
  if (s.add) {
    const add = addRows(s.a, s.b);
    rows.push(
      { label: v.tr('xCarry'), note: v.tr('xCarryNote'), bits: add.carry, accent: th.series[1]!, hidden: s.hidden, dim: true },
      { label: v.tr('xSum'), note: s.hidden ? v.tr('xLater') : fill(v.tr(add.total > 255 ? 'xSumOver' : 'xSumNote'), { a: s.a, b: s.b, s: add.total, x: c }), bits: add.sum, accent: th.series[1]!, hidden: s.hidden, dim: true },
    );
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: wide ? r.w * 0.64 - pad : r.w - 2 * pad, h: r.h - 2 * pad };
  const labelW = wide ? 128 : 0;
  const bottomSpace = wide ? 0 : 190;
  const rowH = Math.min(wide ? (s.add ? 66 : 88) : 52, (left.h - bottomSpace - 4) / rows.length);
  const cellH = Math.max(22, Math.min(wide ? 56 : 42, rowH - (wide ? 18 : 22)));
  rows.forEach((row, k) => {
    const y = left.y + k * rowH;
    if (wide) {
      text(v, row.label, left.x, y + cellH / 2 - 2, { size: 13, weight: 700, color: row.accent, base: 'middle' });
      bitCells(v, { x: left.x + labelW, y, w: left.w - labelW, h: cellH }, row.bits, { accent: row.accent, mark: s.sel, hidden: row.hidden, hit: row.hit ?? `col${k}_`, label: row.hit ? (i) => fill(v.tr('xBitSay'), { row: row.label, n: i + 1 }) : undefined });
      text(v, row.note, left.x + labelW, y + cellH + 13, { size: 12, color: th.muted });
    } else {
      text(v, row.label, left.x, y + 12, { size: 12.5, weight: 700, color: row.accent });
      text(v, row.note, left.x + left.w, y + 12, { size: 12, color: th.muted, align: 'right' });
      bitCells(v, { x: left.x, y: y + 17, w: left.w, h: cellH }, row.bits, { accent: row.accent, mark: s.sel, hidden: row.hidden, hit: row.hit ?? `col${k}_`, label: row.hit ? (i) => fill(v.tr('xBitSay'), { row: row.label, n: i + 1 }) : undefined });
    }
  });
  const a = byteBits(s.a)[s.sel]!;
  const b = byteBits(s.b)[s.sel]!;
  const lampC = s.hidden ? null : xorBit(a, b);
  const column = fill(v.tr('xColumn'), { n: s.sel + 1 });
  if (wide) {
    const x = left.x + left.w + 14;
    const w = r.x + r.w - pad - x;
    heading(v, column, x, r.y + pad + 12);
    const th1 = Math.min(170, r.h * 0.3);
    table(v, { x, y: r.y + pad + 20, w, h: th1 }, a, b, s.hidden);
    const lh = Math.min(170, r.h * 0.3);
    lamp(v, { x, y: r.y + pad + 30 + th1, w, h: lh }, a, b, lampC);
    const ty = r.y + pad + 40 + th1 + lh;
    const th2 = r.y + r.h - pad - ty;
    if (th2 > 90) drawTile(v, { x, y: ty, w, h: th2 }, 'schalter', s.hidden ? '' : v.tr('xPhoto'));
  } else {
    const y = left.y + rows.length * rowH + 8;
    heading(v, column, left.x, y + 10);
    const h = Math.min(170, r.y + r.h - pad - y - 18);
    const half = (left.w - 8) / 2;
    table(v, { x: left.x, y: y + 16, w: half, h }, a, b, s.hidden);
    lamp(v, { x: left.x + half + 8, y: y + 16, w: half, h }, a, b, lampC);
    const ty = y + 16 + h + 8;
    const th2 = r.y + r.h - pad - ty;
    if (th2 > 90) drawTile(v, { x: left.x, y: ty, w: left.w, h: th2 }, 'schalter', s.hidden ? '' : v.tr('xPhoto'));
    else if (th2 > 30 && !s.hidden) paragraph(v, v.tr('xPhoto'), left.x, ty, left.w, { size: 12, color: th.muted, maxLines: 2 });
  }
}

export const xorResult = (s: XorState): string => bitText(s.a ^ s.b);
