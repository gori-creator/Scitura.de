/** Ansicht „Farben verringern“: aus 16 Stufen werden 8, 4 oder 2, das Bild packt besser und verliert Einzelheiten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { SHADES, SIDE, type Shade } from './motifs';
import { badColor, drawPixels, footer, mainColor, okColor, rampColor, titleRow, type Message, type Tv } from './parts';
import { depth, encode, LEVELS, longest, packedBits, percent, plainBits, reduce, shown, worst } from './rle';
import { drawTile, type ImageKey } from './tiles';

/** Vier Bits für die Länge: Läufe bis 16 Pixel, also höchstens eine Zeile lang. */
export const LOSS_BITS = 4;
export const CHOICES = [16, 8, 4, 2] as const;
export type Levels = (typeof CHOICES)[number];
export const FULL = plainBits(SIDE * SIDE, depth(LEVELS));

export interface LossRow {
  n: Levels;
  /** Bits je Pixel. */
  c: number;
  runs: number;
  bits: number;
  percent: number;
  worst: number;
}
/** Zahlen zu einer Stufenzahl; verglichen wird immer mit dem ungepackten Original. */
export function lossRow(shade: Shade, n: Levels): LossRow {
  const data = SHADES[shade];
  const c = depth(n);
  const runs = encode(
    data.map((x) => reduce(x, n)),
    longest(LOSS_BITS),
  ).length;
  const bits = packedBits(runs, LOSS_BITS, c);
  return { n, c, runs, bits, percent: percent(bits, FULL), worst: worst(data, n) };
}
export interface LossView {
  shade: Shade;
  n: Levels;
  rows: LossRow[];
  row: LossRow;
  hidden: boolean;
}
export function lossView(shade: Shade, n: Levels): Omit<LossView, 'hidden'> {
  const rows = CHOICES.map((c) => lossRow(shade, c));
  return { shade, n, rows, row: rows.find((r) => r.n === n)! };
}
export function lossMessage(tv: Tv, s: LossView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { n: s.n, p: fmt.num(s.row.percent, 0), w: fmt.num(s.row.worst, 1) };
  if (s.n === LEVELS) return { text: tr(s.row.percent > 100 ? 'vNoneBad' : 'vNone', vars), tone: s.row.percent > 100 ? 'no' : 'ok' };
  return { text: tr('vLoss', vars), tone: 'info' };
}
const PHOTO: Record<Shade, ImageKey> = { abend: 'leuchtturm', kugel: 'papagei', foto: 'kamera' };

export function drawLoss(v: View, r: Rect, s: LossView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('vTitle'), r.w, tr(wide ? 'vSize' : 'vSizeS', { a: FULL }));
  const bottom = footer(v, r, lossMessage(v, s));
  const top = 34;
  const gap = wide ? 16 : 10;
  const side = wide ? Math.min(216, bottom - top - 18 - 150) : (r.w - 16 - gap) / 2;
  const data = SHADES[s.shade];
  heading(v, tr('vBefore'), 8, top + 11);
  drawPixels(
    v,
    { x: 8, y: top + 18, w: side, h: side },
    SIDE,
    data.map((x) => rampColor(s.shade, x)),
  );
  const x2 = 8 + side + gap;
  heading(v, tr('vAfter', { n: s.n }), x2, top + 11);
  drawPixels(
    v,
    { x: x2, y: top + 18, w: side, h: side },
    SIDE,
    data.map((x) => rampColor(s.shade, shown(reduce(x, s.n), s.n))),
  );
  let y = top + 18 + side + 8;
  if (wide) {
    const x3 = x2 + side + gap;
    heading(v, tr('vScale'), x3, top + 11);
    drawScale(v, { x: x3, y: top + 18, w: r.w - 8 - x3, h: 34 }, s);
    drawTile(v, { x: x3, y: top + 62, w: r.w - 8 - x3, h: side - 44 }, PHOTO[s.shade], s.hidden ? '' : tr('picPhoto'));
    drawTable(v, { x: 8, y, w: r.w - 16, h: bottom - y }, s);
    return;
  }
  drawScale(v, { x: 8, y, w: r.w - 16, h: 26 }, s);
  y += 34;
  y = drawTable(v, { x: 8, y, w: r.w - 16, h: 142 }, s) + 6;
  y += paragraph(v, tr('vNoteS'), 8, y, r.w - 16, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  if (bottom - y > 80) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, PHOTO[s.shade], s.hidden ? '' : tr('picPhoto'));
}
/** Alle 16 Stufen und darunter, was aus ihnen wird. */
function drawScale(v: View, r: Rect, s: LossView): void {
  const g = v.g;
  const w = r.w / LEVELS;
  for (let i = 0; i < LEVELS; i++) {
    g.fillStyle = rampColor(s.shade, i);
    g.fillRect(r.x + i * w, r.y, w + 0.4, r.h / 2 - 1);
    g.fillStyle = rampColor(s.shade, shown(reduce(i, s.n), s.n));
    g.fillRect(r.x + i * w, r.y + r.h / 2 + 1, w + 0.4, r.h / 2 - 1);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, r.h / 2 - 1);
  g.strokeRect(r.x, r.y + r.h / 2 + 1, r.w, r.h / 2 - 1);
}
/** Eine Zeile je Stufenzahl; gibt die Unterkante zurück. */
function drawTable(v: View, r: Rect, s: LossView): number {
  const { tr } = v;
  const g = v.g;
  const wide = !v.compact;
  const at = wide ? [60, 170, 270, 390] : [44, 92, 142, 208];
  const cols = wide ? ['vLevels', 'vBits', 'vRuns', 'vWorst'] : ['vLevelsS', 'vBitsS', 'vRuns', 'vWorstS'];
  cols.forEach((c, i) => text(v, tr(c), r.x + at[i]!, r.y + 12, { size: 12, weight: 700, align: 'right', color: v.th.muted }));
  text(v, tr(wide ? 'vKeep' : 'vKeepS'), r.x + at[3]! + 16, r.y + 12, { size: 12, weight: 700, color: v.th.muted });
  const rowH = Math.min(30, (r.h - 20) / CHOICES.length);
  const bx = r.x + at[3]! + 16;
  const bw = r.x + r.w - bx - 52;
  const max = Math.max(...s.rows.map((e) => e.percent), 100);
  s.rows.forEach((e, i) => {
    const y = r.y + 18 + i * rowH;
    const on = e.n === s.n;
    if (on) {
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.22 : 0.1);
      g.fillRect(r.x, y, r.w, rowH);
    }
    const mid = y + rowH / 2;
    const o = { size: 13.5, weight: on ? 700 : 400, align: 'right', base: 'middle' } as const;
    [String(e.n), String(e.c), s.hidden ? '?' : String(e.runs), s.hidden ? '?' : v.fmt.num(e.worst, 1)].forEach((t, k) => text(v, t, r.x + at[k]!, mid, o));
    if (!s.hidden) {
      g.fillStyle = withAlpha(e.percent > 100 ? badColor(v) : okColor(v), on ? 0.9 : 0.5);
      g.fillRect(bx, y + 6, Math.max(2, (bw * e.percent) / max), rowH - 12);
    }
    text(v, s.hidden ? '?' : `${v.fmt.num(e.percent, 0)}${v.lang === 'de' ? '\u00a0' : ''}%`, r.x + r.w - 2, mid, { ...o, weight: 700 });
  });
  return r.y + 18 + CHOICES.length * rowH;
}
