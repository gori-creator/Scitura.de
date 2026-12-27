/**
 * Ansicht „Schlüssel wiederverwendet“: zwei Texte mit gleichem Schlüssel (oder
 * ein Text, dessen Schlüssel sich wiederholt). Ein vermutetes Wort wird über
 * c₁ ⊕ c₂ geschoben; wo lesbare Zeichen entstehen, verrät es den anderen Text.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { chip, heading, paragraph, text, type View } from './common';
import { charOf, cribAt, hex, looksLikeText, readablePositions, type Reuse } from './model';
import { drawTile } from './tiles';

export interface CribState {
  art: 'zwei' | 'wdh';
  texts: [string, string];
  data: Reuse;
  crib: string;
  /** Stelle ab 1. */
  pos: number;
  show: boolean;
  hidden: boolean;
}

export function cribMessage(v: Pick<View, 'tr'>, s: CribState): string {
  if (s.hidden) return v.tr('cHidden');
  const out = cribAt(s.data.x, s.crib, s.pos);
  const t = out.map(charOf).join('').replace(/␣/g, ' ');
  return fill(v.tr(looksLikeText(out) ? 'cReadable' : 'cGarbage'), { p: s.pos, t, w: s.crib.trim() || s.crib });
}

export function drawCrib(v: View, r: Rect, s: CribState): void {
  const th = v.th;
  const g = v.g;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const full = r.w - 2 * pad;
  const n = s.data.x.length;
  const labelW = wide ? 120 : 0;
  const colW = Math.min(wide ? 40 : 30, (full - labelW) / n);
  const tx = x0 + labelW;
  let y = r.y + pad;

  text(v, v.tr(s.art === 'wdh' ? 'cTitleRep' : 'cTitleTwo'), x0, y + 14, { size: wide ? 16 : 14, weight: 700, color: th.series[1]! });
  y += 22;
  y += paragraph(v, v.tr(s.art === 'wdh' ? 'cHowRep' : 'cHowTwo'), x0, y, full, { size: 12.5, color: th.muted, maxLines: 3 }) + 4;

  const out = cribAt(s.data.x, s.crib, s.pos);
  const ok = looksLikeText(out);
  const at = (i: number) => i - (s.pos - 1);
  const inCrib = (i: number) => at(i) >= 0 && at(i) < s.crib.length;
  const rows: { name: string; cell: (i: number) => string; color?: string; bold?: boolean }[] = [
    { name: v.tr('cPos'), cell: (i) => String(i + 1), color: th.muted },
    { name: v.tr('cC1'), cell: (i) => hex(s.data.c1[i]!), color: th.series[4]! },
    { name: v.tr('cC2'), cell: (i) => hex(s.data.c2[i]!), color: th.series[4]! },
    { name: v.tr('cXor'), cell: (i) => hex(s.data.x[i]!), bold: true },
    { name: v.tr('cWord'), cell: (i) => (inCrib(i) ? charOf(s.crib.charCodeAt(at(i))) : ''), color: th.series[3]!, bold: true },
    { name: v.tr('cOther'), cell: (i) => (inCrib(i) ? (s.hidden ? '?' : charOf(out[at(i)]!)) : ''), color: s.hidden ? th.muted : ok ? th.series[2]! : th.series[1]!, bold: true },
  ];
  if (s.show && !s.hidden)
    rows.push(
      { name: v.tr(s.art === 'wdh' ? 'cB1' : 'cP1'), cell: (i) => charOf(s.data.p1[i]!), color: th.series[0]! },
      { name: v.tr(s.art === 'wdh' ? 'cB2' : 'cP2'), cell: (i) => charOf(s.data.p2[i]!), color: th.series[0]! },
    );
  const rh = wide ? 27 : 20;
  const lineH = wide ? rh : rh + 15;
  const size = Math.min(wide ? 14.5 : 13, colW * 0.62);
  // Markierung der Crib-Spalten
  const top = y;
  const height = rows.length * lineH;
  g.save();
  roundRect(g, tx + (s.pos - 1) * colW, top, Math.min(s.crib.length, n - s.pos + 1) * colW, height, 5);
  g.fillStyle = withAlpha(s.hidden ? th.muted : ok ? th.series[2]! : th.series[1]!, th.dark ? 0.2 : 0.11);
  g.fill();
  g.restore();
  rows.forEach((row, k) => {
    const yy = top + k * lineH;
    if (wide) text(v, row.name, x0, yy + rh / 2 + 1, { size: 12.5, weight: 700, base: 'middle', color: row.color });
    else text(v, row.name, x0, yy + 11, { size: 12, weight: 700, color: row.color ?? th.text });
    const cy = wide ? yy + rh / 2 + 1 : yy + 15 + rh / 2;
    for (let i = 0; i < n; i++) text(v, row.cell(i), tx + colW * (i + 0.5), cy, { size, mono: true, align: 'center', base: 'middle', weight: row.bold ? 700 : 400, color: k === 0 ? th.muted : undefined });
    g.fillStyle = withAlpha(th.text, 0.12);
    g.fillRect(x0, yy + lineH - 1, labelW + n * colW, 1);
  });
  for (let i = 0; i < n; i++) v.hit(`at${i + 1}`, { x: tx + i * colW, y: top, w: colW, h: lineH }, undefined);
  y = top + height + 8;

  const found = s.hidden ? [] : readablePositions(s.data.x, s.crib);
  heading(v, fill(v.tr('cFound'), { n: s.hidden ? '?' : found.length }), x0, y + 12);
  y += 20;
  const chipW = 44;
  const perRow = Math.max(1, Math.floor((full + 6) / (chipW + 6)));
  found.slice(0, perRow * 2).forEach((p, i) => {
    const rect: Rect = { x: x0 + (i % perRow) * (chipW + 6), y: y + Math.floor(i / perRow) * 40, w: chipW, h: 34 };
    chip(v, rect, String(p), { active: p === s.pos, accent: th.series[2]! });
    v.hit(`pos${p}`, rect, fill(v.tr('cPosSay'), { p }));
  });
  y += Math.max(1, Math.ceil(Math.min(found.length, perRow * 2) / perRow)) * 40 + 2;
  y += paragraph(v, cribMessage(v, s), x0, y, full, { size: 13.5, weight: 700, color: s.hidden ? th.muted : ok ? th.series[2]! : th.text, maxLines: 4 }) + 4;
  const bottom = r.y + r.h - pad;
  if (bottom - y > 30) y += paragraph(v, v.tr(s.art === 'wdh' ? 'cNoteRep' : 'cNoteTwo'), x0, y, full, { size: 12.5, color: th.muted, maxLines: 5 }) + 6;
  if (bottom - y > 90) {
    const w = wide ? full / 2 - 6 : full;
    drawTile(v, { x: x0, y, w, h: bottom - y }, 'abreissblock', v.tr('cPhoto'));
    if (wide) drawTile(v, { x: x0 + w + 12, y, w, h: bottom - y }, 'schalter', v.tr('cPhoto2'));
  }
}

export const cribResult = (s: CribState): string => cribAt(s.data.x, s.crib, s.pos).map(charOf).join('').replace(/␣/g, ' ');
