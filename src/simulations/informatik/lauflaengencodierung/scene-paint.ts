/** Ansicht „Bild packen“: kleines Bild malen und Lauf für Lauf packen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { SMALL } from './motifs';
import { footer, inkColor, mainColor, onInk, sizeBars, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { depth, encode, encodeRows, longest, packedBits, percent, plainBits, type Run } from './rle';

/** Drei Bits für die Länge: Ein Lauf hat 1 bis 8 Pixel. */
export const LENGTH_BITS = 3;
export type RowEnd = 'neu' | 'weiter';
export interface PaintView {
  data: number[];
  runs: Run[];
  /** So viele Läufe sind schon gepackt. */
  step: number;
  end: RowEnd;
  /** Bits je Pixel: 1 bei höchstens zwei Farben, sonst 2. */
  c: number;
  plain: number;
  packed: number;
  hidden: boolean;
}
export function paintView(data: number[], end: RowEnd, step: number): Omit<PaintView, 'hidden'> {
  const max = longest(LENGTH_BITS);
  const runs = end === 'neu' ? encodeRows(data, SMALL, max) : encode(data, max);
  const c = depth(new Set(data).size);
  return { data, runs, step: Math.min(step, runs.length), end, c, plain: plainBits(data.length, c), packed: packedBits(runs.length, LENGTH_BITS, c) };
}
/** Erster Pixel eines Laufs. */
export const startOf = (runs: readonly Run[], i: number): number => runs.slice(0, i).reduce((s, r) => s + r.n, 0);

export function paintMessage(tv: Tv, s: PaintView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!s.step) return { text: tr('pStart'), tone: 'info' };
  if (s.step < s.runs.length) {
    const r = s.runs[s.step - 1]!;
    return { text: tr('pStep', { i: s.step, n: r.n, c: tr(`c${r.v}`) }), tone: 'info' };
  }
  const p = percent(s.packed, s.plain);
  // Genau gleich groß: weder gut noch schlecht
  if (p === 100) return { text: tr('pEven', { r: s.runs.length, b: s.packed }), tone: 'info' };
  return { text: tr(p > 100 ? 'pWorse' : 'pDone', { r: s.runs.length, a: s.plain, b: s.packed, p: fmt.num(p, 0) }), tone: p > 100 ? 'no' : 'ok' };
}

export function drawPaint(v: View, r: Rect, s: PaintView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('pTitle'), r.w, tr('pPixels', { n: s.data.length }));
  const bottom = footer(v, r, paintMessage(v, s));
  const top = 34;
  const cell = wide ? Math.min(46, (bottom - top - 46) / SMALL) : (r.w - 14) / SMALL;
  const x0 = wide ? 8 : (r.w - cell * SMALL) / 2;
  drawPicture(v, x0, top, cell, s);
  const side = cell * SMALL;
  if (wide) {
    const x = x0 + side + 22;
    heading(v, tr('pRuns'), x, top + 11);
    const used = drawRuns(v, { x, y: top + 20, w: r.w - x - 8, h: 0 }, 34, s);
    const y = top + 20 + used + 8;
    const ty = y + paragraph(v, tr('pNote', { c: s.c, s: LENGTH_BITS + s.c }), x, y, r.w - x - 8, { size: 13, color: v.th.muted, maxLines: Math.max(1, Math.floor((top + side - y) / 18)) }) + 10;
    if (top + side - ty > 90) drawTile(v, { x, y: ty, w: r.w - x - 8, h: top + side - ty }, 'kreuzstich', tr('picStitch'));
    sizeBars(v, { x: 8, y: top + side + 8, w: r.w - 16, h: Math.min(48, bottom - top - side - 8) }, s.plain, done(s) ? s.packed : null, (n) => tr('bits', { n }));
  } else {
    const barH = 40;
    const y = top + side + 8;
    const rows = Math.max(1, Math.ceil(s.step / SMALL));
    drawRuns(v, { x: 8, y, w: r.w - 16, h: 0 }, Math.min(24, (bottom - barH - 4 - y) / Math.max(rows, 5)), s);
    sizeBars(v, { x: 8, y: bottom - barH, w: r.w - 16, h: barH }, s.plain, done(s) ? s.packed : null, (n) => tr('bits', { n }));
  }
}
const done = (s: PaintView): boolean => !s.hidden && s.step === s.runs.length;

function drawPicture(v: View, x0: number, y0: number, cell: number, s: PaintView): void {
  const g = v.g;
  s.data.forEach((c, i) => {
    const row = Math.floor(i / SMALL);
    const col = i % SMALL;
    const r: Rect = { x: x0 + col * cell, y: y0 + row * cell, w: cell, h: cell };
    g.fillStyle = inkColor(c);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = withAlpha(v.th.muted, 0.5);
    g.lineWidth = 1;
    g.strokeRect(r.x, r.y, r.w, r.h);
    text(v, v.tr(`l${c}`), r.x + 6, r.y + 13, { size: 11, weight: 600, color: onInk(c) });
    v.hit(`p-${i}`, r, v.tr('pTap', { r: row + 1, c: col + 1, f: v.tr(`c${c}`) }));
  });
  if (s.hidden) return;
  for (let k = 0; k < s.step; k++) {
    const now = k === s.step - 1 && s.step < s.runs.length;
    drawRunFrame(v, x0, y0, cell, startOf(s.runs, k), s.runs[k]!.n, now);
  }
}
/** Rahmen um einen gepackten Lauf; über das Zeilenende hinweg in Stücken. */
function drawRunFrame(v: View, x0: number, y0: number, cell: number, from: number, n: number, now: boolean): void {
  const g = v.g;
  let i = from;
  let left = n;
  while (left > 0) {
    const col = i % SMALL;
    const len = Math.min(left, SMALL - col);
    const inset = now ? 4 : 8;
    const x = x0 + col * cell + inset;
    const y = y0 + Math.floor(i / SMALL) * cell + cell / 2 + (now ? -cell / 2 + inset : 0);
    g.save();
    if (now) {
      g.strokeStyle = warmColor(v);
      g.lineWidth = 4;
      roundRect(g, x, y, len * cell - 2 * inset, cell - 2 * inset, 6);
    } else {
      // Fertige Läufe: durchgezogener Strich mit Endpunkt
      g.strokeStyle = mainColor(v);
      g.lineWidth = 3.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + 4, y + 5);
      g.lineTo(x0 + (col + len) * cell - inset - 4, y + 5);
    }
    g.stroke();
    g.restore();
    i += len;
    left -= len;
  }
}
/** Gepackte Läufe als Kärtchen, sieben je Zeile; gibt die belegte Höhe zurück. */
function drawRuns(v: View, r: Rect, rowH: number, s: PaintView): number {
  const g = v.g;
  if (s.hidden || !s.step) {
    text(v, s.hidden ? '?' : '–', r.x + 4, r.y + 16, { size: 16, weight: 700, color: v.th.muted });
    return 24;
  }
  const w = Math.min(58, r.w / SMALL);
  s.runs.slice(0, s.step).forEach((run, k) => {
    const x = r.x + (k % SMALL) * w;
    const y = r.y + Math.floor(k / SMALL) * rowH;
    const now = k === s.step - 1 && s.step < s.runs.length;
    g.save();
    roundRect(g, x + 1, y + 1, w - 4, rowH - 4, 5);
    g.fillStyle = inkColor(run.v);
    g.fill();
    g.strokeStyle = now ? warmColor(v) : withAlpha(v.th.muted, 0.7);
    g.lineWidth = now ? 3 : 1;
    g.stroke();
    g.restore();
    text(v, `${run.n}${v.tr(`l${run.v}`)}`, x + w / 2 - 1, y + rowH / 2 - 1, { size: rowH > 28 ? 16 : 13, weight: 700, align: 'center', base: 'middle', color: onInk(run.v) });
  });
  return Math.ceil(s.step / SMALL) * rowH;
}
