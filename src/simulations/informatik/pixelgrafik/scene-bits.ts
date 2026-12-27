/**
 * Ansicht „Schwarz-Weiß als Bits“: Gitter malen, daneben je Zeile die
 * Bitfolge, rechts Zähler und der Text im Format PBM. Beim Aufbau
 * „Bits → Bild“ erscheinen die Zeilen nacheinander.
 */
import type { Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { countOnes, hexPerRow, pbmText, rowBits, storage, type BitGrid } from './model';
import { drawHeader, drawPixelGrid, drawStats, drawTextBox, drawToggle, type GridGeom } from './scene-grid';
import { drawTile } from './tiles';

export interface BitsState {
  grid: BitGrid;
  /** Festlegung: 1 = schwarz (wie PBM) oder 1 = weiß. */
  oneBlack: boolean;
  title: string;
  idea: string;
  /** Beim Aufbau: Zahl der schon gezeichneten Zeilen (Bruchteil = laufende Zeile); sonst `null`. */
  reveal: number | null;
  /** Ziffern 0/1 in die Pixel schreiben. */
  digits: boolean;
  mark: { x: number; y: number } | null;
}

const WHITE = { r: 255, g: 255, b: 255 };
const BLACK = { r: 0, g: 0, b: 0 };

/** Bitfolge einer Zeile in Vierergruppen, bei ganzen Vierern mit Hexadezimalwert. */
function rowLabel(g: BitGrid, y: number): { bits: string; hex: string } {
  const s = rowBits(g, y);
  const groups = s.replace(/(.{4})(?=.)/g, '$1 ');
  const hex = g.w % 4 === 0 ? parseInt(s, 2).toString(16).toUpperCase().padStart(hexPerRow(g.w), '0') : '';
  return { bits: groups, hex };
}

export function drawBits(v: View, r: Rect, s: BitsState): GridGeom {
  const pad = 14;
  const g = s.grid;
  const wide = !v.compact;
  const lw = wide ? Math.round(r.w * 0.6) : r.w;
  let y = r.y + pad;
  y += drawHeader(v, r.x + pad, y, lw - 2 * pad, s.title, s.idea) + 4;

  // Spalte mit den Bitfolgen
  const sample = rowLabel(g, 0);
  const sampleText = `${sample.bits}${sample.hex ? `  ${sample.hex}` : ''}`;
  const fsFor = (cell: number) => Math.max(11, Math.min(15, cell * 0.5));
  const legendH = 40;
  const availH = wide ? r.y + r.h - y - legendH - pad : 0;
  let cell: number;
  let below = false;
  if (wide) {
    let c = 40;
    for (; c > 8; c--) {
      const bw = measure(v, sampleText, fsFor(c), 400, true) + 18;
      if (c * g.w + bw <= lw - 2 * pad && c * g.h <= availH) break;
    }
    cell = c;
  } else {
    const bw = measure(v, sampleText, 12, 400, true) + 14;
    cell = Math.min(44, Math.floor((r.w - 2 * pad - bw) / g.w), Math.floor((r.y + r.h - y - 62) / g.h));
    if (cell < 26) {
      below = true;
      // Bitfolgen (mindestens 13 je Zeile) und Umschalter müssen darunter noch passen
      const rest = 12 + Math.max(g.h * 13, g.h <= 10 ? pbmText(g).split('\n').length * 15 + 34 : 224) + 8 + 40 + 10;
      cell = Math.max(12, Math.min(44, Math.floor((r.w - 2 * pad) / g.w), Math.floor((r.y + r.h - y - rest) / g.h)));
    }
  }
  const gm: GridGeom = { x: r.x + pad, y, cell, cols: g.w, rows: g.h };
  const reveal = s.reveal;
  const activeRow = reveal === null ? -1 : Math.min(g.h - 1, Math.floor(reveal));
  const isOne = (x: number, yy: number) => g.bits[yy]![x] === 1;
  drawPixelGrid(v, gm, {
    color: (x, yy) => (isOne(x, yy) === s.oneBlack ? BLACK : WHITE),
    hidden: reveal === null ? undefined : (_x, yy) => yy >= Math.floor(reveal),
    label: s.digits ? (x, yy) => String(g.bits[yy]![x]) : undefined,
    row: activeRow >= 0 ? activeRow : undefined,
    mark: s.mark,
  });

  // Bitfolgen neben bzw. unter dem Gitter
  const belowRoom = r.y + r.h - (y + cell * g.h + 12) - 58;
  const belowRow = Math.max(13, Math.min(18, Math.floor(belowRoom / g.h)));
  const fs = below ? Math.min(12.5, belowRow - 2) : fsFor(cell);
  const bx = below ? r.x + pad : gm.x + cell * g.w + 14;
  let by = below ? gm.y + cell * g.h + 12 : gm.y;
  const rowH = below ? belowRow : cell;
  for (let yy = 0; yy < g.h; yy++) {
    const lab = rowLabel(g, yy);
    const cy = by + yy * rowH + rowH / 2;
    const active = yy === activeRow;
    text(v, lab.bits, bx, cy + 0.5, { size: fs, mono: true, base: 'middle', weight: active ? 700 : 400, color: active ? v.th.series[0]! : v.th.text });
    if (lab.hex) {
      const bw = measure(v, lab.bits, fs, 400, true);
      text(v, lab.hex, bx + bw + 12, cy + 0.5, { size: Math.max(11, fs - 1), mono: true, base: 'middle', color: v.th.muted });
    }
  }
  // Schmal: neben den Bitfolgen steht der PBM-Text oder (hohe Gitter) die Zähler
  const pbm = pbmText(g).split('\n');
  const sideX = bx + measure(v, sampleText, fs, 400, true) + 14;
  const sideW = r.x + r.w - pad - sideX;
  const sidePbm = below && sideW >= measure(v, pbm[2] ?? '', 11, 400, true) + 22;
  const pbmH = pbm.length * 15 + 34;
  const sideStats = below && !sidePbm && g.h * rowH >= 200 && sideW >= 100;
  const sideY = by;
  if (below) by += Math.max(g.h * rowH, sidePbm ? pbmH : sideStats ? 224 : 0) + 8;
  else by = gm.y + cell * g.h + 10;

  // Festlegung umschalten
  const legW = Math.min(260, (below ? r.w : lw) - 2 * pad);
  const leg: Rect = { x: r.x + pad, y: by, w: legW, h: 40 };
  const legText = s.oneBlack ? v.tr('legendBlack') : v.tr('legendWhite');
  drawToggle(v, leg, `${legText}  ⇄`, true, v.th.series[3]);
  v.hit('inv', leg, `${legText}. ${v.tr('legendSwitch')}`);
  let yEnd = by + 48;

  // Zähler und PBM
  const ones = countOnes(g);
  const black = s.oneBlack ? ones : g.w * g.h - ones;
  const st = storage(g.w, g.h, 1);
  const stats = [
    { label: v.tr('sPixels'), value: `${g.w} × ${g.h} = ${v.fmt.num(st.pixels, 0)}` },
    { label: v.tr('sBlack'), value: String(black) },
    { label: v.tr('sBits'), value: v.hideSize ? '?' : String(st.bits) },
    { label: v.tr('sBytes'), value: v.hideSize ? '?' : v.fmt.num(st.bytes, 3) },
  ];
  if (wide) {
    const px = r.x + lw + 6;
    const pw = r.x + r.w - px - pad;
    let py = r.y + pad;
    py += drawStats(v, { x: px, y: py, w: pw, h: 0 }, stats, 2) + 10;
    const tileH = 120;
    const room = r.y + r.h - pad - py;
    const lh = Math.round(12.5 * 1.35);
    const boxH = Math.min(room - (room > 300 ? tileH + 10 : 0), pbm.length * lh + 36);
    drawTextBox(v, { x: px, y: py, w: pw, h: Math.max(60, boxH) }, v.tr('pbmTitle'), pbm);
    py += Math.max(60, boxH) + 10;
    if (r.y + r.h - pad - py >= tileH) drawTile(v, { x: px, y: py, w: Math.min(pw, 220), h: Math.min(r.y + r.h - pad - py, 150) }, 'perlen', v.tr('tilePerlen'));
  } else {
    if (sideStats) drawStats(v, { x: sideX, y: sideY, w: sideW, h: 0 }, stats, 1);
    else if (yEnd + 108 <= r.y + r.h - 8) yEnd += drawStats(v, { x: r.x + pad, y: yEnd, w: r.w - 2 * pad, h: 0 }, stats, 2) + 10;
    const lh = Math.round(12 * 1.35);
    const boxH = pbm.length * lh + 36;
    if (sidePbm) drawTextBox(v, { x: sideX, y: sideY, w: sideW, h: pbmH }, v.tr('pbmShort'), pbm, 10.8);
    else if (r.y + r.h - pad - yEnd >= boxH) drawTextBox(v, { x: r.x + pad, y: yEnd, w: r.w - 2 * pad, h: boxH }, v.tr('pbmTitle'), pbm, 12);
  }
  return gm;
}
