/** Ansicht „Rasterisierung“: eine Figur im Pixelraster, mit und ohne Kantenglättung; ein Pixel in der Lupe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { footer, frame, panel, titleRow, type Message, type Tv } from './parts';
import { areaOf, CORNERS, RADIUS, samples, SUB, type Grid } from './raster';
import { drawTile } from './tiles';

/** Farbe der Figur und des Hintergrunds als Zahlen (Daten, nicht Farbschema). */
const FIGURE = [47, 111, 208] as const;
const PAPER = [255, 255, 255] as const;
/** Mischfarbe aus Figur und Hintergrund. */
export const mix = (share: number): string => `rgb(${FIGURE.map((c, i) => Math.round(share * c + (1 - share) * PAPER[i]!)).join(', ')})`;

export interface RasterView {
  grid: Grid;
  /** Ausgewählter Pixel (Spalte und Zeile, ab 0). */
  px: number;
  py: number;
  /** Aufgabenlink: Nur Raster und Umriss sind zu sehen. */
  hidden: boolean;
}
export const picked = (s: RasterView): number => s.grid.cells[s.py * s.grid.n + s.px] ?? 0;

export function rasterMessage(tv: Tv, s: RasterView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('rHidden'), tone: 'info' };
  const at = { x: s.px + 1, y: s.py + 1 };
  const share = picked(s);
  if (!s.grid.smooth) return { text: tr(share ? 'rIn' : 'rOut', at), tone: 'info' };
  const k = share * SUB * SUB;
  if (k === 0) return { text: tr('rNone', at), tone: 'info' };
  if (share === 1) return { text: tr('rFull', at), tone: 'info' };
  return { text: tr('rMix', { ...at, k, p: fmt.num(100 * share, 0) }), tone: 'info' };
}

/** Lage des Rasters (auch für das Antippen gebraucht). */
export function gridRect(compact: boolean, r: Rect): Rect {
  const size = Math.max(1, compact ? Math.min(r.w - 16, r.h - 250) : r.h - 104);
  return { x: compact ? (r.w - size) / 2 : 8, y: 34, w: size, h: size };
}

export function drawRaster(v: View, r: Rect, s: RasterView): void {
  const { tr, fmt } = v;
  const wide = !v.compact;
  const { grid } = s;
  titleRow(v, tr('rTitle'), r.w, tr('rGrid', { n: grid.n }));
  const bottom = footer(v, r, rasterMessage(v, s));
  const box = gridRect(v.compact, r);
  drawGrid(v, box, s);
  if (!s.hidden) v.hit('pixel', box, tr('labPixel'));
  const side: Rect = wide ? { x: box.x + box.w + 24, y: box.y, w: r.w - box.w - 40, h: bottom - box.y } : { x: 8, y: box.y + box.h + 8, w: r.w - 16, h: bottom - box.y - box.h - 8 };
  const lens = wide ? 150 : Math.min(108, side.h - 26);
  if (lens < 30) return;
  heading(v, tr('rLens', { x: s.px + 1, y: s.py + 1 }), side.x, side.y + 12);
  const lensBox: Rect = { x: side.x, y: side.y + 20, w: lens, h: lens };
  if (s.hidden) {
    panel(v, lensBox);
    text(v, '?', lensBox.x + lens / 2, lensBox.y + lens / 2, { size: 36, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  } else drawLens(v, lensBox, s);
  const tx = side.x + lens + 14;
  const tw = side.x + side.w - tx;
  let y = side.y + 18;
  y += paragraph(v, tr(grid.smooth ? 'rRuleSmooth' : 'rRule'), tx, y, tw, { size: 12.5, color: v.th.muted, maxLines: 6 }) + 6;
  const q = (n: number) => (s.hidden ? '?' : fmt.num(n, 0));
  const lines: [string, string][] = [[tr('rFullName'), q(grid.full)], ...(grid.smooth ? ([[tr('rMixName'), q(grid.mixed)]] as [string, string][]) : []), [tr('rArea'), fmt.num(areaOf(grid.figure) * grid.n * grid.n, 1)]];
  for (const [name, value] of lines) {
    text(v, name, tx, y + 13, { size: 12.5 });
    text(v, value, tx + tw, y + 13, { size: 13.5, weight: 700, align: 'right' });
    y += 20;
  }
  const ty = Math.max(y, lensBox.y + lens) + 14;
  if (wide && bottom - ty > 90) {
    const w = (side.w - 12) / 2;
    drawTile(v, { x: side.x, y: ty, w, h: bottom - ty }, 'mosaik', tr('picMosaic'));
    drawTile(v, { x: side.x + w + 12, y: ty, w, h: bottom - ty }, 'stich', tr('picStitch'));
  }
}

function drawGrid(v: View, r: Rect, s: RasterView): void {
  const g = v.g;
  const { n, cells } = s.grid;
  const c = r.w / n;
  g.save();
  g.fillStyle = mix(0);
  g.fillRect(r.x, r.y, r.w, r.h);
  if (!s.hidden)
    cells.forEach((share, i) => {
      if (!share) return;
      g.fillStyle = mix(share);
      g.fillRect(r.x + (i % n) * c, r.y + Math.floor(i / n) * c, c + 0.5, c + 0.5);
    });
  g.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 1; i < n; i++) {
    g.moveTo(r.x + i * c, r.y);
    g.lineTo(r.x + i * c, r.y + r.h);
    g.moveTo(r.x, r.y + i * c);
    g.lineTo(r.x + r.w, r.y + i * c);
  }
  g.stroke();
  outlineOf(g, s.grid.figure, r.x, r.y, r.w);
  g.lineWidth = 2;
  g.strokeStyle = '#b01050';
  g.stroke();
  // Ohne Glättung entscheidet der Mittelpunkt: Er ist bei großen Pixeln eingezeichnet
  if (c >= 16 && !s.grid.smooth)
    cells.forEach((_, i) => {
      g.beginPath();
      g.arc(r.x + ((i % n) + 0.5) * c, r.y + (Math.floor(i / n) + 0.5) * c, 1.6, 0, Math.PI * 2);
      g.fillStyle = 'rgba(0, 0, 0, 0.6)';
      g.fill();
    });
  if (!s.hidden) {
    g.lineWidth = 4;
    g.strokeStyle = '#ffffff';
    g.strokeRect(r.x + s.px * c, r.y + s.py * c, c, c);
    g.lineWidth = 2;
    g.strokeStyle = '#111418';
    g.strokeRect(r.x + s.px * c, r.y + s.py * c, c, c);
  }
  g.restore();
  frame(v, r);
}
/** Pfad des Umrisses; `size` ist die Kantenlänge des Einheitsquadrats. */
function outlineOf(g: CanvasRenderingContext2D, f: Grid['figure'], x: number, y: number, size: number): void {
  g.beginPath();
  if (f === 'kreis') g.arc(x + size / 2, y + size / 2, RADIUS * size, 0, Math.PI * 2);
  else {
    CORNERS[f].forEach(([a, b], i) => (i ? g.lineTo(x + a * size, y + b * size) : g.moveTo(x + a * size, y + b * size)));
    g.closePath();
  }
}
/** Ein Pixel stark vergrößert: Umriss und Messpunkte. */
function drawLens(v: View, r: Rect, s: RasterView): void {
  const g = v.g;
  const { grid } = s;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  g.fillStyle = mix(0);
  g.fillRect(r.x, r.y, r.w, r.h);
  const size = r.w * grid.n;
  outlineOf(g, grid.figure, r.x - s.px * r.w, r.y - s.py * r.h, size);
  g.fillStyle = withAlpha(mix(1), 0.35);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = '#b01050';
  g.stroke();
  const dot = (x: number, y: number, hit: boolean, rad: number) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = hit ? '#16325c' : '#ffffff';
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = '#16325c';
    g.stroke();
  };
  if (grid.smooth) samples(grid.figure, grid.n, s.px, s.py).forEach((hit, k) => dot(r.x + (((k % SUB) + 0.5) * r.w) / SUB, r.y + ((Math.floor(k / SUB) + 0.5) * r.h) / SUB, hit, r.w / 26));
  else dot(r.x + r.w / 2, r.y + r.h / 2, picked(s) > 0, r.w / 16);
  g.restore();
  frame(v, r);
}
