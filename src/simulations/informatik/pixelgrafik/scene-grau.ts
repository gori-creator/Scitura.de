/**
 * Ansicht „Graustufen“: Gitter mit Grauwerten, gerundet auf die Farbtiefe
 * (1, 2, 4 oder 8 Bit). Unter dem Gitter die Stufen als Pinsel, rechts
 * Zähler, ein Vergleich der Farbtiefen am Verlauf und der Text im Format PGM.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { GRAY_DEPTHS, grayLevel, levelGray, levels, pgmText, quantizeGray, storage, usedLevels, type GrayGrid, superscript } from './model';
import { cssColor, drawHeader, drawPixelGrid, drawStats, drawTextBox, type GridGeom } from './scene-grid';
import { drawTile } from './tiles';

export interface GrayState {
  grid: GrayGrid;
  bits: number;
  /** Grauwert des Pinsels (0–255, wird auf die Farbtiefe gerundet). */
  brush: number;
  title: string;
  idea: string;
  /** Stufen in die Pixel schreiben. */
  digits: boolean;
  mark: { x: number; y: number } | null;
}

const gray = (v: number) => ({ r: v, g: v, b: v });

/** Pinsel-Leiste: je Stufe ein Feld (bei 8 Bit 16 Felder zu je 16 Werten). */
export function paletteSteps(bits: number): { value: number; label: string }[] {
  const L = levels(bits);
  if (L <= 16) return Array.from({ length: L }, (_, k) => ({ value: levelGray(k, bits), label: String(k) }));
  return Array.from({ length: 16 }, (_, k) => {
    const v = Math.round((k * 255) / 15);
    return { value: v, label: String(v) };
  });
}

function drawPalette(v: View, r: Rect, s: GrayState): number {
  const steps = paletteSteps(s.bits);
  const L = levels(s.bits);
  const perRow = v.compact && steps.length > 8 ? 8 : steps.length;
  const rowsN = Math.ceil(steps.length / perRow);
  const gap = 4;
  const bw = (r.w - gap * (perRow - 1)) / perRow;
  const bh = v.compact ? 44 : Math.max(32, Math.min(44, bw));
  const brushQ = quantizeGray(s.brush, s.bits);
  steps.forEach((st, i) => {
    const cx = i % perRow;
    const cy = Math.floor(i / perRow);
    const rr: Rect = { x: r.x + cx * (bw + gap), y: r.y + cy * (bh + gap), w: bw, h: bh };
    const q = quantizeGray(st.value, s.bits);
    const g = v.g;
    g.fillStyle = cssColor(gray(q));
    g.fillRect(rr.x, rr.y, rr.w, rr.h);
    const sel = L <= 16 ? q === brushQ : Math.abs(st.value - s.brush) < 9;
    g.save();
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(v.th.text, 0.3);
    g.lineWidth = sel ? 3 : 1;
    g.strokeRect(rr.x + (sel ? 1.5 : 0.5), rr.y + (sel ? 1.5 : 0.5), rr.w - (sel ? 3 : 1), rr.h - (sel ? 3 : 1));
    g.restore();
    if (bw >= 22 && L <= 16) text(v, st.label, rr.x + rr.w / 2, rr.y + rr.h / 2 + 0.5, { size: 11.5, mono: true, align: 'center', base: 'middle', color: q >= 140 ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)' });
    v.hit(`lv${st.value}`, rr, L <= 16 ? v.tr('brushLevel', { k: st.label, g: q }) : v.tr('brushValue', { g: st.value }));
  });
  return rowsN * bh + (rowsN - 1) * gap;
}

/** Vier Verläufe von Schwarz nach Weiß, gerundet auf 1, 2, 4 und 8 Bit. */
function drawDepthCompare(v: View, r: Rect, current: number): void {
  const g = v.g;
  text(v, v.tr('compareTitle'), r.x, r.y + 13, { size: 12.5, weight: 700, color: v.th.muted });
  const labelW = 54;
  const rowH = (r.h - 22) / GRAY_DEPTHS.length;
  GRAY_DEPTHS.forEach((b, i) => {
    const y = r.y + 20 + i * rowH;
    const active = b === current;
    text(v, `${b} ${v.lang === 'de' ? 'Bit' : b === 1 ? 'bit' : 'bits'}`, r.x, y + rowH / 2 + 0.5, { size: 12, base: 'middle', weight: active ? 700 : 400, color: active ? v.th.series[0]! : v.th.text });
    const x0 = r.x + labelW;
    const w = r.w - labelW;
    // Eine Fläche mit harten Stufen (8 Bit: fließend), damit keine Nähte entstehen
    const L = levels(b);
    const grad = g.createLinearGradient(x0, 0, x0 + w, 0);
    if (L > 16) {
      grad.addColorStop(0, cssColor(gray(0)));
      grad.addColorStop(1, cssColor(gray(255)));
    } else
      for (let k = 0; k < L; k++) {
        const col = cssColor(gray(levelGray(k, b)));
        grad.addColorStop(k / L, col);
        grad.addColorStop((k + 1) / L, col);
      }
    g.fillStyle = grad;
    g.fillRect(x0, y + 2, w, rowH - 5);
    g.save();
    g.strokeStyle = active ? v.th.series[0]! : withAlpha(v.th.text, 0.3);
    g.lineWidth = active ? 2 : 1;
    g.strokeRect(x0, y + 2, w, rowH - 5);
    g.restore();
  });
}

export function drawGrau(v: View, r: Rect, s: GrayState): GridGeom {
  const pad = 14;
  const g = s.grid;
  const wide = !v.compact;
  const lw = wide ? Math.round(r.w * 0.56) : r.w;
  let y = r.y + pad;
  y += drawHeader(v, r.x + pad, y, lw - 2 * pad, s.title, s.idea) + 4;
  const palRows = v.compact && paletteSteps(s.bits).length > 8 ? 2 : 1;
  const palH = palRows * 44 + (palRows - 1) * 4 + 26;
  const availH = r.y + r.h - y - palH - pad;
  const cell = wide ? Math.max(8, Math.min(44, Math.floor(Math.min((lw - 2 * pad) / g.w, availH / g.h)))) : Math.max(8, Math.min(44, Math.floor((r.w - 2 * pad) / g.w), Math.floor((availH - 112) / g.h)));
  const gm: GridGeom = { x: r.x + pad, y, cell, cols: g.w, rows: g.h };
  drawPixelGrid(v, gm, {
    color: (x, yy) => gray(quantizeGray(g.values[yy]![x]!, s.bits)),
    label: s.digits ? (x, yy) => String(grayLevel(g.values[yy]![x]!, s.bits)) : undefined,
    mark: s.mark,
  });
  y = gm.y + cell * g.h + 10;
  const bq = quantizeGray(s.brush, s.bits);
  text(v, v.tr('brushNow', { k: grayLevel(s.brush, s.bits), g: bq }), r.x + pad, y + 12, { size: 12.5, weight: 600 });
  y += 18;
  y += drawPalette(v, { x: r.x + pad, y, w: (wide ? lw : r.w) - 2 * pad, h: 0 }, s) + 12;

  const L = levels(s.bits);
  const st = storage(g.w, g.h, s.bits);
  const stats = [
    { label: v.tr('sLevels'), value: `2${superscript(s.bits)} = ${v.fmt.num(L, 0)}` },
    { label: v.tr('sUsed'), value: String(usedLevels(g, s.bits)) },
    { label: v.tr('sBits'), value: `${g.w * g.h} × ${s.bits} = ${v.hideSize ? '?' : v.fmt.num(st.bits, 0)}` },
    { label: v.tr('sBytes'), value: v.hideSize ? '?' : v.fmt.num(st.bytes, 3) },
  ];
  const pgm = pgmText(g, s.bits).split('\n');
  if (wide) {
    const px = r.x + lw + 4;
    const pw = r.x + r.w - px - pad;
    let py = r.y + pad;
    py += drawStats(v, { x: px, y: py, w: pw, h: 0 }, stats, 2) + 10;
    drawDepthCompare(v, { x: px, y: py, w: pw, h: 104 }, s.bits);
    py += 112;
    const room = r.y + r.h - pad - py;
    const tile = room > 260 && pw >= 200;
    const boxH = tile ? room - 130 : room;
    drawTextBox(v, { x: px, y: py, w: pw, h: boxH }, v.tr('pgmTitle'), pgm, 12);
    if (tile) drawTile(v, { x: px, y: py + boxH + 10, w: Math.min(pw, 210), h: 120 }, 'stick', v.tr('tileStick'));
  } else {
    // Zähler nur, wenn danach noch der Vergleich der Farbtiefen passt
    if (r.y + r.h - pad - y >= 118 + 104) y += drawStats(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: 0 }, stats, 2) + 10;
    drawDepthCompare(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: 104 }, s.bits);
    y += 112;
    const boxH = Math.min(r.y + r.h - pad - y, pgm.length * 17 + 36);
    if (boxH >= pgm.length * 16 + 34) drawTextBox(v, { x: r.x + pad, y, w: r.w - 2 * pad, h: boxH }, v.tr('pgmTitle'), pgm, 12);
  }
  return gm;
}
