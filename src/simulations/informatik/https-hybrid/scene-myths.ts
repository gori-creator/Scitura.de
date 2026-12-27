/**
 * Ansicht „Irrtümer“: sechs verbreitete Behauptungen mit Widerlegung und einem
 * kleinen gezeichneten Beleg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, drawLock, fitted, paragraph, paragraphHeight, text, title, type View } from './common';
import { MYTHS, readableAt, sessionKey } from './model';
import { drawTiles, type ImageKey } from './tiles';
import { warnLines } from './scene-cert';

const PHOTOS: Record<number, ImageKey[]> = {
  1: ['schloss', 'laptop'],
  2: ['tresor', 'schachtel'],
  3: ['umschlag', 'netz'],
  4: ['schrank', 'handy'],
  5: ['bund', 'zahlen'],
  6: ['ausweis', 'siegel'],
};

export const mythIndex = (n: unknown): number => Math.max(1, Math.min(MYTHS, Math.round(Number(n)) || 1));

export function mythText(v: Pick<View, 'tr'>, i: number): { claim: string; why: string } {
  return { claim: v.tr(`m${i}c`), why: v.tr(`m${i}e`) };
}

/** Gezeichneter Beleg; gibt die Höhe zurück. */
function evidence(v: View, x: number, y: number, w: number, i: number): number {
  const size = 13;
  const row = (yy: number, s: string, col: string, weight = 400) => {
    box(v, { x, y: yy, w, h: 28 }, { fill: withAlpha(col, 0.14), stroke: withAlpha(col, 0.6), radius: 7 });
    fitted(v, s, x + 34, yy + 14, w - 42, { size, weight, base: 'middle' });
    return 34;
  };
  let yy = y;
  if (i === 1) {
    yy += row(yy, v.tr('mVisLock'), v.th.series[2]!, 700);
    drawLock(v, x + 18, y + 16, 20, v.th.series[2]!, false);
    yy += row(yy, v.tr('mVisFraud'), v.th.series[1]!, 700);
    text(v, '!', x + 18, y + 49, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
  } else if (i === 2) {
    fitted(v, v.tr('mVisKey'), x, yy + 12, w, { size, weight: 700 });
    box(v, { x, y: yy + 18, w: Math.max(14, w * 0.06), h: 18 }, { fill: withAlpha(v.th.series[1]!, 0.6), radius: 4 });
    yy += 42;
    fitted(v, v.tr('mVisData'), x, yy + 12, w, { size, weight: 700 });
    box(v, { x, y: yy + 18, w, h: 18 }, { fill: withAlpha(v.th.series[2]!, 0.6), radius: 4 });
    yy += 40;
  } else if (i === 3) {
    for (const [k, col] of [['mVisTo', 1], ['mVisWhen', 1], ['mVisSize', 1], ['mVisBody', 2]] as const) {
      yy += row(yy, v.tr(k), v.th.series[col]!);
      text(v, col === 1 ? '•' : '✓', x + 18, yy - 20, { size: 14, align: 'center', base: 'middle' });
    }
  } else if (i === 4) {
    for (const m of ['transport', 'e2e'] as const) {
      const read = readableAt(m, 'server');
      yy += row(yy, `${v.tr(`en_${m}`)} · ${v.tr('pl_server')}: ${v.tr(read ? 'readable' : 'locked')}`, v.th.series[read ? 1 : 2]!, 700);
      drawLock(v, x + 18, yy - 18, 20, v.th.series[read ? 1 : 2]!, read);
    }
  } else if (i === 5) {
    for (const s of [1, 2, 3]) {
      yy += row(yy, `${v.tr('mVisSession', { s })}: ${v.tr('mVisKeyK', { k: sessionKey(s) })}`, v.th.series[0]!, 700);
      text(v, String(s), x + 18, yy - 20, { size: 14, weight: 700, align: 'center', base: 'middle' });
    }
  } else {
    const lines = [v.tr('warnHead'), ...warnLines(v, { input: { name: false, valid: true, issuer: false }, fraud: false, hidden: false })];
    for (const l of lines) {
      const h = paragraphHeight(v, l, w - 20, size, 700) + 10;
      box(v, { x, y: yy, w, h }, { fill: withAlpha(v.th.series[1]!, 0.14), stroke: v.th.series[1]!, radius: 7 });
      paragraph(v, l, x + 10, yy + 4, w - 20, { size, weight: 700 });
      yy += h + 6;
    }
  }
  return yy - y;
}

export function drawMyths(v: View, r: Rect, ir: number, hidden = false): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  const i = mythIndex(ir);
  let y = title(v, v.tr('mTitle'), x, w);
  const cw = (w - 5 * 6) / 6;
  for (let k = 1; k <= MYTHS; k++) {
    const rr = { x: x + (k - 1) * (cw + 6), y: y - 4, w: cw, h: v.compact ? 44 : 30 };
    chip(v, rr, String(k), { active: k === i, size: 14 });
    v.hit(`ir-${k}`, rr, v.tr('mLabel', { i: k }));
  }
  y += (v.compact ? 44 : 30) + 4;
  const t = mythText(v, i);
  const size = v.compact ? 15 : 18;
  const h = paragraphHeight(v, t.claim, w - 24, size, 700) + 16;
  box(v, { x, y, w, h }, { fill: withAlpha(v.th.series[1]!, 0.08), stroke: v.th.series[1]!, width: 1.5 });
  paragraph(v, t.claim, x + 12, y + 7, w - 24, { size, weight: 700 });
  y += h + 8;
  if (hidden) {
    y += banner(v, x, y, w, v.tr('guess'), 'info') + 8;
    drawTiles(v, { x, y, w, h: bottom - y }, PHOTOS[i]!, 200);
    return;
  }
  y += banner(v, x, y, w, v.tr('mWrong'), 'bad') + 8;
  const wide = w >= 560;
  if (wide) {
    const lw = Math.round(w * 0.5);
    paragraph(v, t.why, x, y, lw - 12, { size: 15 });
    const used = evidence(v, x + lw, y, w - lw, i);
    const ty = y + Math.max(used, paragraphHeight(v, t.why, lw - 12, 15)) + 12;
    drawTiles(v, { x, y: ty, w, h: bottom - ty }, PHOTOS[i]!, 150);
  } else {
    y += paragraph(v, t.why, x, y, w, { size: 14 }) + 10;
    y += evidence(v, x, y, w, i) + 8;
    drawTiles(v, { x, y, w, h: bottom - y }, PHOTOS[i]!, 200);
  }
}
