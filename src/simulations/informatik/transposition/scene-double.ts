/** Ansicht „Zweimal verschlüsseln“: zwei Skytalen hintereinander und alle Paare. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, cipherColor, doneColor, label, paragraph, plainColor, strip, stripLayout, text, type Tone, type View } from './common';
import { STICK_MAX, STICK_MIN, twice } from './model';
import { drawTile } from './tiles';

export interface DoubleState {
  plain: string;
  u: number;
  v: number;
  hidden: boolean;
  message: string;
  tone: Tone;
}

export function drawDouble(v: View, r: Rect, s: DoubleState): void {
  const pad = 8;
  const x = r.x + pad;
  const full = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;
  let y = r.y + pad;
  y += banner(v, x, y, full, s.message, s.tone, v.compact ? 56 : 40) + 8;
  const side = v.compact ? 0 : 290;
  const left = side ? full - side - 14 : full;
  const t = twice(s.plain, s.u, s.v);
  const n = s.plain.length;
  const blank = [...s.plain].map(() => '');
  const cellsFor = (str: string): string[] => (s.hidden ? blank : [...str]);
  const top = y;
  y += label(v, x, y, v.tr('plain'), plainColor(v));
  y += strip(v, x, y, left, [...s.plain], { color: plainColor(v) }) + 6;
  y += label(v, x, y, v.tr('dFirst', { u: s.u }), cipherColor(v));
  y += strip(v, x, y, left, cellsFor(t.first), { color: cipherColor(v) }) + 6;
  y += label(v, x, y, v.tr('dSecond', { v: s.v }), v.th.series[4]!);
  y += strip(v, x, y, left, cellsFor(t.second), { color: v.th.series[4]! }) + 6;
  if (!s.hidden) {
    const same = t.back ? v.tr('dBack') : v.tr('dNotBack');
    y += paragraph(v, same, x, y, left, { size: 13.5, weight: 700, color: t.back ? doneColor(v) : v.th.text, maxLines: 3 }) + 6;
  }

  const matrix = (mx: number, my: number, mw: number): number => {
    let yy = my;
    yy += label(v, mx, yy, v.tr('dAll', { n }));
    const count = STICK_MAX - STICK_MIN + 1;
    const cs = Math.min(30, (mw - 24) / count);
    text(v, v.tr('dAxes'), mx, yy + 13, { size: 12, color: v.th.muted });
    yy += 20;
    for (let i = 0; i < count; i++) {
      text(v, String(STICK_MIN + i), mx + 24 + i * cs + cs / 2, yy + 13, { size: 12, align: 'center', weight: 700 });
      text(v, String(STICK_MIN + i), mx + 12, yy + 20 + i * cs + cs / 2 + 1, { size: 12, align: 'center', base: 'middle', weight: 700 });
    }
    yy += 20;
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        const a = STICK_MIN + i;
        const b = STICK_MIN + j;
        const rr: Rect = { x: mx + 24 + j * cs, y: yy + i * cs, w: cs, h: cs };
        const back = twice(s.plain, a, b).back;
        const active = a === s.u && b === s.v;
        const g = v.g;
        g.save();
        roundRect(g, rr.x + 1, rr.y + 1, rr.w - 2, rr.h - 2, 4);
        g.fillStyle = back && !s.hidden ? withAlpha(doneColor(v), v.th.dark ? 0.4 : 0.28) : withAlpha(v.th.text, 0.05);
        g.fill();
        g.strokeStyle = active ? v.th.text : withAlpha(v.th.text, 0.18);
        g.lineWidth = active ? 2.5 : 1;
        g.stroke();
        g.restore();
        if (back && !s.hidden) text(v, '✓', rr.x + rr.w / 2, rr.y + rr.h / 2 + 1, { size: 14, weight: 700, align: 'center', base: 'middle' });
        v.hit(`pair-${a}-${b}`, rr, v.tr('dPair', { u: a, v: b }));
      }
    }
    return yy + count * cs - my;
  };

  if (side) {
    const sx = x + left + 14;
    matrix(sx, top, side);
    if (bottom - y >= 80) {
      const w = (left - 10) / 2;
      const h = Math.min(150, bottom - y);
      drawTile(v, { x, y, w, h }, 'brief', s.hidden ? '' : v.tr('capTwice'));
      drawTile(v, { x: x + w + 10, y, w, h }, 'geschenk', s.hidden ? '' : v.tr('capGift'));
    }
    return;
  }
  const need = 58 + 8 * Math.min(30, (full - 24) / 8);
  if (bottom - y >= need - 4) y += matrix(x, y, full) + 8;
  else y += matrix(x, y, Math.max(200, 24 + 8 * Math.max(22, (bottom - y - 58) / 8))) + 8;
  if (bottom - y >= 70 && stripLayout(left, n).rows > 0) drawTile(v, { x, y, w: full, h: Math.min(120, bottom - y) }, 'geschenk');
}
