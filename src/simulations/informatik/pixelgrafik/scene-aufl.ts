/**
 * Ansicht „Auflösung und Speicher“: ein Foto (oder die gezeichnete Szene)
 * in B × H Pixeln und einer Farbtiefe. Ein Pixel antippen zeigt seine
 * Farbe als Zahlen. Rechts: Speicherbedarf mit Rechenweg und ein Vergleich
 * mehrerer Farbtiefen bei einfacher und doppelter Auflösung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { bestUnit, binaryUnit, colorCount, isColorDepth, storage, toHex, type Raster, superscript } from './model';
import { cssColor, drawStats, drawTextBox, type GridGeom } from './scene-grid';
import { drawTile } from './tiles';

export interface AuflState {
  raster: Raster;
  /** Gerastertes Bild als Zeichenfläche (1 Bildpunkt je Pixel). */
  rasterCanvas: HTMLCanvasElement | null;
  /** Quelle in voller Auflösung (für das kleine Original). */
  sourceCanvas: HTMLCanvasElement | null;
  /** Name des Bildes; `photo = false` heißt gezeichnete Szene (Foto fehlt). */
  imageTitle: string;
  photo: boolean;
  /** Format für die Rechnung (eigene Auflösung oder festes Format). */
  calc: { w: number; h: number; label: string | null; id: string };
  sel: { x: number; y: number } | null;
}

function depthName(v: View, d: number): string {
  return isColorDepth(d) ? v.tr('depthColor', { d }) : d === 1 ? v.tr('depthBW') : v.tr('depthGray', { d });
}

/** Einheiten auf Englisch klein und im Plural („768 pixels“, „24 bits“). */
export function units(v: View): { px: string; bit: string; byte: string } {
  return v.lang === 'de' ? { px: 'Pixel', bit: 'Bit', byte: 'Byte' } : { px: 'pixels', bit: 'bits', byte: 'bytes' };
}

/** Tiefe als Beschriftung („1 bit“, „8 bits“). */
export function bitLabel(v: View, d: number): string {
  return `${d} ${v.lang === 'de' ? 'Bit' : d === 1 ? 'bit' : 'bits'}`;
}

/** Byte-Angabe mit passender Einheit. */
export function sizeText(v: View, bytes: number): string {
  const u = bestUnit(bytes);
  const dec = u.unit === 'Byte' ? 3 : u.value >= 100 ? 1 : 2;
  return `${v.fmt.num(u.value, dec)} ${u.unit === 'Byte' ? units(v).byte : u.unit}`;
}

function drawImage(v: View, area: Rect, s: AuflState): GridGeom {
  const R = s.raster;
  const cell = Math.min(area.w / R.w, area.h / R.h);
  const w = cell * R.w;
  const h = cell * R.h;
  const x = area.x + (area.w - w) / 2;
  const y = area.y;
  const g = v.g;
  g.save();
  if (s.rasterCanvas) {
    g.imageSmoothingEnabled = false;
    g.drawImage(s.rasterCanvas, x, y, w, h);
  } else {
    for (let yy = 0; yy < R.h; yy++)
      for (let xx = 0; xx < R.w; xx++) {
        g.fillStyle = cssColor(R.pixels[yy]![xx]!);
        g.fillRect(x + xx * cell, y + yy * cell, cell + 0.5, cell + 0.5);
      }
  }
  if (cell >= 10) {
    g.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < R.w; i++) {
      const px = Math.round(x + i * cell) + 0.5;
      g.moveTo(px, y);
      g.lineTo(px, y + h);
    }
    for (let j = 1; j < R.h; j++) {
      const py = Math.round(y + j * cell) + 0.5;
      g.moveTo(x, py);
      g.lineTo(x + w, py);
    }
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.strokeRect(x, y, w, h);
  if (s.sel) {
    const sx = x + s.sel.x * cell;
    const sy = y + s.sel.y * cell;
    const m = Math.max(cell, 8);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.strokeRect(sx + cell / 2 - m / 2 - 1.5, sy + cell / 2 - m / 2 - 1.5, m + 3, m + 3);
    g.strokeStyle = '#000000';
    g.lineWidth = 1.5;
    g.strokeRect(sx + cell / 2 - m / 2 - 1.5, sy + cell / 2 - m / 2 - 1.5, m + 3, m + 3);
  }
  g.restore();
  if (s.sel && cell < 10) drawLens(v, { x, y, w, h }, s.raster, s.sel);
  return { x, y, cell, cols: R.w, rows: R.h };
}

/** Pixel je Seite in der Lupe. */
const LENS = 9;

/** Lupe: die Pixel rund um das gewählte, in der gegenüberliegenden oberen Ecke. */
function drawLens(v: View, img: Rect, R: Raster, sel: { x: number; y: number }): void {
  const g = v.g;
  const size = Math.round(Math.min(126, img.w * 0.34));
  const c = size / LENS;
  const left = sel.x >= R.w / 2;
  const x0 = left ? img.x + 8 : img.x + img.w - size - 8;
  const y0 = img.y + 8;
  const half = (LENS - 1) / 2;
  g.save();
  g.fillStyle = v.th.bg;
  g.fillRect(x0 - 3, y0 - 3, size + 6, size + 6);
  for (let j = 0; j < LENS; j++)
    for (let i = 0; i < LENS; i++) {
      const p = R.pixels[sel.y - half + j]?.[sel.x - half + i];
      if (!p) continue;
      g.fillStyle = cssColor(p);
      g.fillRect(x0 + i * c, y0 + j * c, c - 0.7, c - 0.7);
    }
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 2;
  g.strokeRect(x0 - 3, y0 - 3, size + 6, size + 6);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 3.5;
  g.strokeRect(x0 + half * c - 0.5, y0 + half * c - 0.5, c, c);
  g.strokeStyle = '#000000';
  g.lineWidth = 1.5;
  g.strokeRect(x0 + half * c - 0.5, y0 + half * c - 0.5, c, c);
  g.restore();
}

function drawOriginal(v: View, r: Rect, s: AuflState): void {
  const g = v.g;
  text(v, v.tr('original'), r.x, r.y + 12, { size: 12, weight: 700, color: v.th.muted });
  const box: Rect = { x: r.x, y: r.y + 18, w: r.w, h: r.h - 18 };
  if (s.sourceCanvas) {
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(s.sourceCanvas, box.x, box.y, box.w, box.h);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    g.strokeRect(box.x, box.y, box.w, box.h);
    g.restore();
  }
}

/** Rechenweg des Speicherbedarfs. */
export function calcLines(v: View, w: number, h: number, d: number): string[] {
  const e = units(v);
  if (v.hideSize) return [`${v.fmt.num(w, 0)} × ${v.fmt.num(h, 0)} = ? ${e.px}`, `? × ${bitLabel(v, d)} = ? ${e.bit}`, `? ${e.bit} : 8 = ? ${e.byte}`];
  const st = storage(w, h, d);
  const n = (x: number, dec = 3) => v.fmt.num(x, dec);
  const u = bestUnit(st.bytes);
  const b = binaryUnit(st.bytes);
  const lines = [`${n(w, 0)} × ${n(h, 0)} = ${n(st.pixels, 0)} ${e.px}`, `${n(st.pixels, 0)} × ${bitLabel(v, d)} = ${n(st.bits, 0)} ${e.bit}`, `${n(st.bits, 0)} ${e.bit} : 8 = ${n(st.bytes)} ${e.byte}`];
  if (u.unit !== 'Byte') lines.push(`≈ ${sizeText(v, st.bytes)} (${n(b.value, 2)} ${b.unit})`);
  return lines;
}

/** Farbtiefen im Vergleich: 1, 8, 24 Bit und die gewählte. */
function compareDepths(s: AuflState): number[] {
  return [...new Set([1, 8, 24, s.raster.depth])].sort((a, b) => a - b);
}

function compareHeight(s: AuflState, rowH: number): number {
  return 60 + compareDepths(s).length * rowH;
}

function drawCompare(v: View, r: Rect, s: AuflState, rowH = 26): number {
  const { w, h } = s.calc;
  const depths = compareDepths(s);
  const c1 = r.x + Math.min(170, r.w * 0.42);
  const c2 = r.x + r.w;
  text(v, v.tr('cmpTitle'), r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  text(v, `${v.fmt.num(w, 0)} × ${v.fmt.num(h, 0)}`, c1, r.y + 32, { size: 11.5, color: v.th.muted, align: 'right' });
  text(v, `${v.fmt.num(2 * w, 0)} × ${v.fmt.num(2 * h, 0)}`, c2, r.y + 32, { size: 11.5, color: v.th.muted, align: 'right' });
  depths.forEach((d, i) => {
    const y = r.y + 40 + i * rowH;
    const active = d === s.raster.depth;
    if (active) {
      const g = v.g;
      g.save();
      roundRect(g, r.x - 4, y, r.w + 8, rowH - 2, 6);
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.2 : 0.1);
      g.fill();
      g.restore();
    }
    text(v, bitLabel(v, d), r.x + 2, y + rowH / 2, { size: 12.5, base: 'middle', weight: active ? 700 : 400 });
    text(v, v.hideSize ? '?' : sizeText(v, storage(w, h, d).bytes), c1, y + rowH / 2, { size: 12.5, base: 'middle', align: 'right', mono: true });
    text(v, v.hideSize ? '?' : sizeText(v, storage(2 * w, 2 * h, d).bytes), c2, y + rowH / 2, { size: 12.5, base: 'middle', align: 'right', mono: true });
  });
  const bottom = r.y + 40 + depths.length * rowH;
  text(v, v.tr('cmpNote'), r.x, bottom + 14, { size: 12, color: v.th.muted });
  return bottom + 20 - r.y;
}

function drawSelection(v: View, r: Rect, s: AuflState): number {
  if (!s.sel) {
    return paragraph(v, v.tr('selHint'), r.x, r.y, r.w, { size: 12.5, color: v.th.muted, maxLines: 2 });
  }
  const c = s.raster.pixels[s.sel.y]![s.sel.x]!;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, 40, 40, 6);
  g.fillStyle = cssColor(c);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  const d = s.raster.depth;
  const head = v.tr('selPixel', { x: s.sel.x + 1, y: s.sel.y + 1 });
  text(v, head, r.x + 50, r.y + 14, { size: 12.5, weight: 700 });
  let detail: string;
  if (isColorDepth(d)) detail = `R ${c.r}  G ${c.g}  B ${c.b} = ${toHex(c)}`;
  else if (d === 1) detail = c.r > 0 ? v.tr('selWhite') : v.tr('selBlack');
  else detail = v.tr('selGray', { g: c.r });
  text(v, detail, r.x + 50, r.y + 33, { size: 12.5, mono: true });
  return 44;
}

export function drawAufl(v: View, r: Rect, s: AuflState): GridGeom {
  const pad = 14;
  const R = s.raster;
  const d = R.depth;
  const wide = !v.compact;
  const head = `${s.imageTitle} · ${R.w} × ${R.h} ${units(v).px} · ${depthName(v, d)}`;
  const st = storage(s.calc.w, s.calc.h, d);
  const stats = [
    { label: v.tr('sPixels'), value: v.hideSize ? '?' : `${v.fmt.num(st.pixels, 0)}` },
    { label: v.tr('sColors'), value: `2${superscript(d)} = ${v.fmt.num(colorCount(d), 0)}` },
    { label: v.tr('sUsedColors'), value: v.fmt.num(R.used, 0) },
    { label: v.tr('sStorage'), value: v.hideSize ? '?' : sizeText(v, st.bytes), accent: v.th.series[0] },
  ];
  const calcTitle = s.calc.label ? v.tr('calcFor', { f: s.calc.label }) : v.tr('calcTitle');
  if (wide) {
    const lw = Math.round(r.w * 0.58);
    text(v, head, r.x + pad, r.y + pad + 14, { size: 15, weight: 700, color: v.th.series[0]! });
    let ly = r.y + pad + 24;
    if (!s.photo) {
      text(v, v.tr('sceneNote'), r.x + pad, ly + 12, { size: 12, color: v.th.muted });
      ly += 18;
    }
    const area: Rect = { x: r.x + pad, y: ly, w: lw - 2 * pad, h: r.y + r.h - pad - ly - 54 };
    const gm = drawImage(v, area, s);
    // Unter dem Bild: links das Original, rechts daneben das gewählte Pixel
    const uy = gm.y + gm.rows * gm.cell + 10;
    const oh = Math.min(120, r.y + r.h - pad - uy);
    const showOriginal = oh >= 70;
    const ow = showOriginal ? ((oh - 18) * 4) / 3 : 0;
    if (showOriginal) drawOriginal(v, { x: r.x + pad, y: uy, w: ow, h: oh }, s);
    const sx = r.x + pad + (showOriginal ? ow + 16 : 0);
    drawSelection(v, { x: sx, y: uy + (showOriginal ? 18 : 0), w: r.x + lw - pad - sx, h: 44 }, s);

    const px = r.x + lw + 4;
    const pw = r.x + r.w - pad - px;
    let y = r.y + pad;
    y += drawStats(v, { x: px, y, w: pw, h: 0 }, stats, 2) + 10;
    const lines = calcLines(v, s.calc.w, s.calc.h, d);
    const boxH = lines.length * 17 + 36;
    drawTextBox(v, { x: px, y, w: pw, h: boxH }, calcTitle, lines, 12.5);
    y += boxH + 10;
    if (s.calc.label) {
      y += paragraph(v, v.tr('formatNote', { w: R.w, h: R.h }), px, y, pw, { size: 12, color: v.th.muted, maxLines: 2 }) + 6;
    }
    y += drawCompare(v, { x: px + 4, y, w: pw - 8, h: 0 }, s) + 10;
    const room = r.y + r.h - pad - y;
    if (room >= 100) {
      const key = s.calc.id === 'mp12' ? 'kamera' : 'mosaik';
      const tw = Math.min(pw / 2 - 6, 190);
      drawTile(v, { x: px, y, w: tw, h: Math.min(room, 130) }, key, v.tr(key === 'kamera' ? 'tileKamera' : 'tileMosaik'));
      drawTile(v, { x: px + tw + 12, y, w: tw, h: Math.min(room, 130) }, 'karte', v.tr('tileKarte'));
    }
    return gm;
  }

  // schmal: Bild, gewähltes Pixel, Rechenweg, Vergleich (Zähler stehen unter dem Bild der Seite)
  let y = r.y + 10;
  y += paragraph(v, head, r.x + pad, y, r.w - 2 * pad, { size: 13, weight: 700, color: v.th.series[0]!, maxLines: 2 }) + 4;
  const iw = r.w - 2 * pad;
  const lines = calcLines(v, s.calc.w, s.calc.h, d);
  const boxH = lines.length * 16 + 34;
  const cmpH = compareHeight(s, 23);
  const ih = Math.min(iw * 0.75, r.y + r.h - 10 - y - 8 - 44 - 8 - boxH - 8 - cmpH);
  const gm = drawImage(v, { x: r.x + pad, y, w: iw, h: ih }, s);
  y += ih + 8;
  drawSelection(v, { x: r.x + pad, y, w: iw, h: 44 }, s);
  y += 44 + 8;
  drawTextBox(v, { x: r.x + pad, y, w: iw, h: boxH }, calcTitle, lines, 12);
  y += boxH + 8;
  if (r.y + r.h - y >= cmpH) y += drawCompare(v, { x: r.x + pad + 4, y, w: iw - 8, h: 0 }, s, 23) + 10;
  if (r.y + r.h - pad - y >= 108) drawStats(v, { x: r.x + pad, y, w: iw, h: 0 }, stats, 2);
  return gm;
}
