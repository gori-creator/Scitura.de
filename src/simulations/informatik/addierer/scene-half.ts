/**
 * Ansicht „Halbaddierer“: Schaltbild mit zwei Schaltern, Rechnung als
 * Binärzahl und Wahrheitstafel. Mit „Summe mit ODER“ sieht man, warum ein
 * ODER-Gatter nicht addieren kann.
 */
import type { Rect } from '../../../sim-core';
import { formatBits } from '../../../sim-core/info';
import { card, carryWord, chip, heading, paragraph, sumSym, text, type View } from './common';
import { halfAdd, halfCircuit, inputsOfRow, orAdd, outputValue, rowOf, type Bit } from './model';
import { drawNet, drawTable, type TableColumn } from './scene-parts';
import { captionHeight, drawTile } from './tiles';

export interface HalfState {
  a: Bit;
  b: Bit;
  useOr: boolean;
}

/** „1 + 1 = 10₂ = 2“ bzw. beim ODER-Versuch „1 + 1 → 11₂ = 3“. */
export function halfEquation(a: Bit, b: Bit, useOr: boolean, hidden = false): string {
  const res = useOr ? orAdd(a, b) : halfAdd(a, b);
  const value = outputValue(res);
  if (hidden) return `${a} + ${b} = ?`;
  return `${a} + ${b} ${useOr && value !== a + b ? '→' : '='} ${formatBits(value, 2)}₂ = ${value}`;
}

function table(v: View, s: HalfState): TableColumn[] {
  const rows = [0, 1, 2, 3].map((k) => inputsOfRow(k, 2));
  const res = rows.map(([a, b]) => (s.useOr ? orAdd(a!, b!) : halfAdd(a!, b!)));
  const q = (x: number) => (v.hidden ? '?' : String(x));
  return [
    { label: 'A', cells: rows.map((r) => String(r[0])) },
    { label: 'B', cells: rows.map((r) => String(r[1])) },
    { label: carryWord(v.lang), cells: res.map((r) => q(r.c)), result: true },
    { label: sumSym(v.lang), cells: res.map((r) => q(r.s)), result: true },
    {
      label: v.tr('colValue'),
      cells: res.map((r) => q(outputValue(r))),
      flex: 1.3,
      marks: s.useOr && !v.hidden ? rows.map((r, k) => (outputValue(res[k]!) === r[0]! + r[1]! ? 'ok' : 'no')) : undefined,
    },
  ];
}

export function drawHalfView(v: View, r: Rect, s: HalfState): void {
  const pad = 8;
  const { a, b, useOr } = s;
  const res = useOr ? orAdd(a, b) : halfAdd(a, b);
  const wrong = !v.hidden && outputValue(res) !== a + b;
  const c = halfCircuit(useOr);
  const net = (rr: Rect, maxU: number) =>
    drawNet(v, rr, c, { inNames: ['A', 'B'], outNames: [sumSym(v.lang), carryWord(v.lang)], inputs: [a, b], taps: ['sw0', 'sw1'], maxU, veil: v.hidden });
  const chips = (rr: Rect) => {
    const w = (rr.w - 8) / 2;
    (['xor', 'or'] as const).forEach((k, i) => {
      const cr: Rect = { x: rr.x + i * (w + 8), y: rr.y, w, h: rr.h };
      chip(v, cr, v.tr(k === 'xor' ? 'sumXor' : 'sumOr'), { active: (k === 'or') === useOr, size: w < 200 ? 12 : 13.5 });
      v.hit(`sg-${k}`, cr, v.tr(k === 'xor' ? 'sumXor' : 'sumOr'));
    });
  };
  const rowLabel = (k: number) => v.tr('kRow', { s: inputsOfRow(k, 2).map((x, i) => `${'AB'[i]} = ${x}`).join(', ') });
  const note = v.hidden ? v.tr('halfAsk') : useOr ? v.tr(wrong ? 'orWrong' : 'orRight') : a && b ? v.tr('oneOne') : v.tr('halfRule');
  const eq = halfEquation(a, b, useOr, v.hidden);
  const eqColor = wrong ? v.th.series[1]! : v.th.text;

  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + pad;
    chips({ x, y, w, h: 44 });
    y += 50;
    net({ x, y, w, h: 168 }, 22);
    y += 176;
    text(v, eq, x + w / 2, y + 16, { size: 22, mono: true, weight: 700, align: 'center', color: eqColor });
    text(v, v.tr('eqCaption', { u: carryWord(v.lang), s: sumSym(v.lang) }), x + w / 2, y + 36, { size: 12, align: 'center', color: v.th.muted });
    y += 46;
    y += drawTable(v, { x, y, w, h: 150 }, table(v, s), rowOf([a, b]), rowLabel) + 8;
    y += paragraph(v, note, x, y, w, { size: 13, maxLines: 4, color: wrong ? v.th.series[1]! : v.th.text }) + 8;
    const free = r.y + r.h - pad - y;
    if (free > 96) drawTile(v, { x: x + w / 2 - 110, y, w: 220, h: Math.min(free, 170) }, 'brett', v.tr('capBoard'));
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.56, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[0]);
  card(v, right);
  const lx = left.x + 14;
  const lw = left.w - 28;
  chips({ x: lx, y: left.y + 14, w: lw, h: 36 });
  const bottom = left.y + left.h - 12;
  const eqH = 66;
  net({ x: lx, y: left.y + 62, w: lw, h: bottom - eqH - 56 - (left.y + 62) }, 26);
  const ey = bottom - eqH - 46;
  text(v, eq, lx + lw / 2, ey + 22, { size: 27, mono: true, weight: 700, align: 'center', color: eqColor });
  text(v, v.tr('eqCaption', { u: carryWord(v.lang), s: sumSym(v.lang) }), lx + lw / 2, ey + 46, { size: 12.5, align: 'center', color: v.th.muted });
  paragraph(v, note, lx, ey + 56, lw, { size: 13.5, maxLines: 3, color: wrong ? v.th.series[1]! : v.th.text, align: 'center' });

  const rx = right.x + 12;
  const rw = right.w - 24;
  heading(v, v.tr('tableHead'), rx, right.y + 22);
  const th = drawTable(v, { x: rx, y: right.y + 30, w: rw, h: 5 * 29 }, table(v, s), rowOf([a, b]), rowLabel);
  let y = right.y + 30 + th + 14;
  heading(v, v.tr('buildHead'), rx, y + 8);
  y += 18;
  const free = right.y + right.h - 10 - y;
  const pw = (rw - 10) / 2;
  const capH = Math.max(captionHeight(v, v.tr('capBoard'), pw), captionHeight(v, v.tr('capAbacus'), pw));
  const th2 = Math.min(free, pw * 0.8 + capH);
  if (th2 > 70) {
    drawTile(v, { x: rx, y, w: pw, h: th2 }, 'brett', v.tr('capBoard'));
    drawTile(v, { x: rx + pw + 10, y, w: pw, h: th2 }, 'abakus', v.tr('capAbacus'));
  }
}
