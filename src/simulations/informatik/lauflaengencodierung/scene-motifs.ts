/** Ansicht „Bilder vergleichen“: acht Motive, Leserichtung und Bits für die Länge. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { MOTIFS, MOTIF_KEYS, SIDE, type Motif } from './motifs';
import { badColor, drawPixels, footer, inkColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { byColumns, encode, longest, packedBits, percent, plainBits, type Run } from './rle';
import { drawTile } from './tiles';

export type Reading = 'zeilen' | 'spalten';
export const K_MAX = 8;
const PLAIN = plainBits(SIDE * SIDE, 1);
/** Läufe eines Motivs in Leserichtung mit `k` Bits für die Länge. */
export const motifRuns = (m: Motif, dir: Reading, k: number): Run[] => encode(dir === 'zeilen' ? MOTIFS[m] : byColumns(MOTIFS[m], SIDE), longest(k));
/** So viel Prozent des Motivs bleiben übrig. */
export const motifPercent = (m: Motif, dir: Reading, k: number): number => percent(packedBits(motifRuns(m, dir, k).length, k, 1), PLAIN);
/** Beste Zahl an Bits für die Länge (bei Gleichstand die kleinere). */
export function bestLength(m: Motif, dir: Reading): number {
  let best = 1;
  for (let k = 2; k <= K_MAX; k++) if (motifPercent(m, dir, k) < motifPercent(m, dir, best)) best = k;
  return best;
}
export interface MotifView {
  motif: Motif;
  dir: Reading;
  k: number;
  runs: Run[];
  percent: number;
  hidden: boolean;
}
export const motifView = (motif: Motif, dir: Reading, k: number): Omit<MotifView, 'hidden'> => ({ motif, dir, k, runs: motifRuns(motif, dir, k), percent: motifPercent(motif, dir, k) });

export function motifMessage(tv: Tv, s: MotifView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { r: s.runs.length, b: s.k + 1, t: packedBits(s.runs.length, s.k, 1), a: PLAIN, p: fmt.num(s.percent, 0) };
  return { text: tr(s.percent < 100 ? 'mGood' : s.percent > 100 ? 'mBad' : 'mEven', vars), tone: s.percent < 100 ? 'ok' : s.percent > 100 ? 'no' : 'info' };
}

export function drawMotifs(v: View, r: Rect, s: MotifView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr(`m_${s.motif}`), r.w, tr(wide ? 'mSize' : 'mSizeS'));
  const bottom = footer(v, r, motifMessage(v, s));
  const top = 34;
  const side = wide ? Math.min(256, bottom - top - 130) : 152;
  drawPixels(v, { x: 8, y: top, w: side, h: side }, SIDE, MOTIFS[s.motif].map(inkColor));
  if (!s.hidden) drawStarts(v, 8, top, side / SIDE, s);
  if (wide) {
    let y = top + side + 6;
    y += paragraph(v, tr(readingKey(s)), 8, y, side, { size: 12, color: v.th.muted, maxLines: 2 }) + 6;
    drawLengths(v, { x: 8, y, w: side, h: bottom - y }, s);
    const x = 8 + side + 26;
    const w = r.w - x - 8;
    const end = drawAll(v, { x, y: top, w, h: 0 }, 25, s) + 12;
    const tw = (w - 12) / 2;
    if (bottom - end > 60) {
      drawTile(v, { x, y: end, w: tw, h: bottom - end }, 'zebra', s.hidden ? '' : tr('picZebra'));
      drawTile(v, { x: x + tw + 12, y: end, w: tw, h: bottom - end }, 'schach', s.hidden ? '' : tr('picChess'));
    }
    return;
  }
  const x = 8 + side + 12;
  const w = r.w - x - 8;
  const used = paragraph(v, tr(readingKey(s)), x, top, w, { size: 12, color: v.th.muted, maxLines: 4 });
  drawLengths(v, { x, y: top + used + 4, w, h: side - used - 4 }, s);
  const y = drawAll(v, { x: 8, y: top + side + 10, w: r.w - 16, h: 0 }, 24, s) + 10;
  if (bottom - y > 80) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, 'zebra', s.hidden ? '' : tr('picZebra'));
}
const readingKey = (s: MotifView): string => `${s.hidden ? 'mRead' : 'mMarks'}${s.dir === 'zeilen' ? 'Row' : 'Col'}`;
/** Kurzer Strich am Anfang jedes Laufs, quer zur Leserichtung. */
function drawStarts(v: View, x0: number, y0: number, cell: number, s: MotifView): void {
  const g = v.g;
  g.save();
  g.strokeStyle = warmColor(v);
  g.lineWidth = 2.5;
  g.beginPath();
  let at = 0;
  for (const run of s.runs) {
    const major = Math.floor(at / SIDE);
    const minor = at % SIDE;
    const [col, row] = s.dir === 'zeilen' ? [minor, major] : [major, minor];
    const x = x0 + col * cell + 1.5;
    const y = y0 + row * cell + 1.5;
    g.moveTo(x, y);
    g.lineTo(s.dir === 'zeilen' ? x : x + cell - 3, s.dir === 'zeilen' ? y + cell - 3 : y);
    at += run.n;
  }
  g.stroke();
  g.restore();
}
/** Säulen: So viel bleibt mit 1 bis 8 Bits für die Länge. */
function drawLengths(v: View, r: Rect, s: MotifView): void {
  const g = v.g;
  heading(v, v.tr(v.compact ? 'mLengthsS' : 'mLengths'), r.x, r.y + 11);
  const list = Array.from({ length: K_MAX }, (_, i) => motifPercent(s.motif, s.dir, i + 1));
  const max = Math.max(100, ...list);
  const best = bestLength(s.motif, s.dir);
  const w = r.w / K_MAX;
  const base = r.y + r.h - 18;
  const full = base - r.y - 20;
  const line = base - (full * 100) / max;
  list.forEach((p, i) => {
    const x = r.x + i * w;
    const on = i + 1 === s.k;
    if (!s.hidden) {
      const h = Math.max(2, (full * p) / max);
      g.fillStyle = withAlpha(p > 100 ? badColor(v) : okColor(v), on ? 0.9 : 0.35);
      g.fillRect(x + 2, base - h, w - 4, h);
    }
    text(v, `${i + 1}${!s.hidden && i + 1 === best ? '★' : ''}`, x + w / 2, base + 13, { size: 11.5, weight: on ? 700 : 400, align: 'center' });
    if (on) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.strokeRect(x + 1, base + 2, w - 2, 15);
    }
  });
  dashed(v, r.x, line, r.x + r.w, line);
}
function dashed(v: View, x1: number, y1: number, x2: number, y2: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.setLineDash([4, 3]);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
}
/** Alle Motive als Balken mit der Marke 100 %; gibt die Unterkante zurück. */
function drawAll(v: View, r: Rect, rowH: number, s: MotifView): number {
  const { tr } = v;
  const g = v.g;
  heading(v, tr(v.compact ? 'mAllS' : 'mAll', { k: s.k }), r.x, r.y + 11);
  const list = MOTIF_KEYS.map((m) => ({ m, p: motifPercent(m, s.dir, s.k) }));
  const max = Math.max(130, ...list.map((e) => e.p));
  const left = v.compact ? 92 : 140;
  const w = r.w - left - 52;
  const y0 = r.y + 18;
  list.forEach(({ m, p }, i) => {
    const y = y0 + i * rowH;
    const on = m === s.motif;
    text(v, `${on ? '▸ ' : ''}${tr(v.compact ? `n_${m}` : `m_${m}`)}`, r.x, y + rowH / 2, { size: 13, weight: on ? 700 : 400, base: 'middle' });
    if (!s.hidden) {
      g.fillStyle = withAlpha(p > 100 ? badColor(v) : okColor(v), on ? 0.9 : 0.5);
      g.fillRect(r.x + left, y + 4, Math.max(2, (w * p) / max), rowH - 9);
    }
    text(v, s.hidden ? '?' : `${v.fmt.num(p, 0)}${v.lang === 'de' ? '\u00a0' : ''}%`, r.x + r.w, y + rowH / 2, { size: 13, weight: 700, align: 'right', base: 'middle' });
  });
  const end = y0 + list.length * rowH;
  const x = r.x + left + (w * 100) / max;
  dashed(v, x, y0, x, end);
  return end;
}
