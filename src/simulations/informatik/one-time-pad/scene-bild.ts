/**
 * Ansicht „Bild verschlüsseln“: kleine Schwarz-Weiß-Bilder mit Zufallsbildern
 * XOR verknüpfen. Bei wiederverwendetem Schlüssel zeigt Geheim 1 ⊕ Geheim 2
 * beide Motive übereinander.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { PIC_H, PIC_W, type MotifId, type PicturePair } from './model';
import { drawTile } from './tiles';

export interface BildState {
  pics: PicturePair;
  m1: MotifId;
  m2: MotifId;
  same: boolean;
  /** Aufgedeckte Bildzeilen 0 … PIC_H. */
  rows: number;
  hidden: boolean;
}

export function bildMessage(v: Pick<View, 'tr'>, s: BildState): string {
  if (s.hidden) return v.tr('bHidden');
  if (s.rows < PIC_H) return fill(v.tr('bStep'), { n: s.rows, m: PIC_H });
  return v.tr(s.same ? 'bSame' : 'bNew');
}

/** Pixelraster mit Überschrift; Zeilen ab `rows` bleiben leer. */
function picture(v: View, r: Rect, bits: readonly number[], title: string, o: { rows?: number; hidden?: boolean; accent?: string } = {}): void {
  const g = v.g;
  const th = v.th;
  const titleH = 17;
  const s = Math.min(r.w / PIC_W, (r.h - titleH) / PIC_H);
  const w = s * PIC_W;
  const h = s * PIC_H;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + titleH;
  text(v, title, r.x + r.w / 2, r.y + 12, { size: 12, weight: 700, align: 'center', color: o.accent ?? th.text });
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.02);
  g.fillRect(x, y, w, h);
  g.fillStyle = th.text;
  const rows = o.rows ?? PIC_H;
  if (!o.hidden)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < PIC_W; i++) if (bits[j * PIC_W + i]) g.fillRect(x + i * s, y + j * s, s + 0.4, s + 0.4);
  roundRect(g, x - 1, y - 1, w + 2, h + 2, 3);
  g.strokeStyle = o.accent ?? withAlpha(th.text, 0.35);
  g.lineWidth = o.accent ? 2 : 1;
  g.stroke();
  g.restore();
  if (o.hidden) text(v, '?', x + w / 2, y + h / 2, { size: 28, weight: 700, align: 'center', base: 'middle', color: th.muted });
}

export function drawBild(v: View, r: Rect, s: BildState): void {
  const th = v.th;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const full = r.w - 2 * pad;
  const { pics } = s;
  const cols = 3;
  const gap = 8;
  const areaW = wide ? full * 0.56 : full;
  const cellW = (areaW - (cols - 1) * gap) / cols;
  const cellH = cellW * (PIC_H / PIC_W) + 20;
  const rows: [number[], string][][] = [
    [
      [pics.p1, v.tr('bPic1')],
      [pics.k1, v.tr('bKey1')],
      [pics.c1, v.tr('bC1')],
    ],
    [
      [pics.p2, v.tr('bPic2')],
      [pics.k2, v.tr(s.same ? 'bKey1' : 'bKey2')],
      [pics.c2, v.tr('bC2')],
    ],
  ];
  let y = r.y + pad;
  rows.forEach((row, j) => {
    row.forEach(([bits, title], i) => picture(v, { x: x0 + i * (cellW + gap), y, w: cellW, h: cellH }, bits, title, { accent: s.same && i === 1 ? th.series[1]! : undefined, hidden: s.hidden && i === 2 }));
    if (wide) text(v, j === 0 ? v.tr('bRow1') : v.tr('bRow2'), x0, y + cellH + 10, { size: 12, color: th.muted });
    y += cellH + (wide ? 18 : 6);
  });
  const title = v.tr(s.same ? 'bMixSame' : 'bMixNew');
  const note = s.hidden ? v.tr('bHidden') : v.tr(s.same ? 'bSame' : 'bNew');
  const bottom = r.y + r.h - pad;
  if (wide) {
    const x = x0 + areaW + 14;
    const w = full - areaW - 14;
    const h = w * (PIC_H / PIC_W) + 20;
    picture(v, { x, y: r.y + pad, w, h }, pics.mix, title, { rows: s.rows, hidden: s.hidden, accent: s.same ? th.series[1]! : th.series[2]! });
    let yy = r.y + pad + h + 8;
    yy += paragraph(v, note, x, yy, w, { size: 13.5 }) + 8;
    const rest = bottom - yy;
    if (rest > 70) drawTile(v, { x, y: yy, w, h: rest }, 'folien', v.tr('bFolien'));
    const restL = bottom - y;
    if (restL > 80) drawTile(v, { x: x0, y, w: areaW, h: restL }, 'muenze', v.tr('bCoin'));
  } else {
    const room = bottom - y;
    const h = Math.min(room - 84, full * (PIC_H / PIC_W) + 20);
    picture(v, { x: x0, y, w: full, h }, pics.mix, title, { rows: s.rows, hidden: s.hidden, accent: s.same ? th.series[1]! : th.series[2]! });
    y += h + 8;
    y += paragraph(v, note, x0, y, full, { size: 12.5, maxLines: 5 }) + 6;
    if (bottom - y > 100) drawTile(v, { x: x0, y, w: full, h: bottom - y }, 'folien', v.tr('bFolien'));
  }
}
