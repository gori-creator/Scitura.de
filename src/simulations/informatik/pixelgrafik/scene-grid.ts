/**
 * Gemeinsame Bausteine der Ansichten: Pixelgitter, Zählerkästen,
 * Textkasten (PBM/PGM) und Lage eines Gitters auf der Bühne.
 *
 * Pixelfarben sind Inhalt (das Bild selbst) und kommen deshalb aus den
 * Bilddaten, nicht aus dem Farbschema; Linien, Rahmen und Texte kommen aus
 * dem Farbschema.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import type { RGB } from './model';

export interface GridGeom {
  x: number;
  y: number;
  /** Kantenlänge eines Pixels in Bühnenpixeln. */
  cell: number;
  /** Zahl der Spalten und Zeilen. */
  cols: number;
  rows: number;
}

export function gridRect(gm: GridGeom): Rect {
  return { x: gm.x, y: gm.y, w: gm.cols * gm.cell, h: gm.rows * gm.cell };
}

/** Pixel unter einem Punkt oder `null`. */
export function cellAt(gm: GridGeom | null, px: number, py: number): { x: number; y: number } | null {
  if (!gm) return null;
  const x = Math.floor((px - gm.x) / gm.cell);
  const y = Math.floor((py - gm.y) / gm.cell);
  if (x < 0 || y < 0 || x >= gm.cols || y >= gm.rows) return null;
  return { x, y };
}

export function cssColor(c: RGB): string {
  return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}

/** Schwarz oder Weiß für Text auf einer Pixelfarbe (je nach Helligkeit). */
export function inkOn(c: RGB): string {
  const y = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  return y >= 140 ? 'rgba(0, 0, 0, 0.82)' : 'rgba(255, 255, 255, 0.92)';
}

export interface GridOptions {
  /** Farbe je Pixel. */
  color: (x: number, y: number) => RGB;
  /** Beschriftung in einem Pixel (z. B. Stufe) oder `null`. */
  label?: (x: number, y: number) => string | null;
  /** Pixel noch nicht aufgebaut (gestrichelt leer). */
  hidden?: (x: number, y: number) => boolean;
  /** Markierte Zeile (z. B. beim Aufbau Zeile für Zeile). */
  row?: number;
  /** Markiertes Pixel (Tastatur, Auswahl). */
  mark?: { x: number; y: number } | null;
  /** Gitterlinien zeichnen (ab etwa 6 px Kantenlänge sinnvoll). */
  lines?: boolean;
}

export function drawPixelGrid(v: View, gm: GridGeom, o: GridOptions): void {
  const g = v.g;
  const th = v.th;
  const r = gridRect(gm);
  g.save();
  for (let y = 0; y < gm.rows; y++)
    for (let x = 0; x < gm.cols; x++) {
      const px = gm.x + x * gm.cell;
      const py = gm.y + y * gm.cell;
      if (o.hidden?.(x, y)) {
        g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.03);
        g.fillRect(px, py, gm.cell, gm.cell);
        continue;
      }
      const c = o.color(x, y);
      g.fillStyle = cssColor(c);
      // halbes Pixel Überlappung gegen feine Lücken beim Skalieren
      g.fillRect(px, py, gm.cell + 0.5, gm.cell + 0.5);
      const lab = o.label?.(x, y);
      if (lab && gm.cell >= 18) {
        text(v, lab, px + gm.cell / 2, py + gm.cell / 2 + 0.5, {
          size: Math.max(11, Math.min(14, gm.cell * 0.4)),
          weight: 600,
          align: 'center',
          base: 'middle',
          color: inkOn(c),
          mono: true,
        });
      }
    }
  if (o.lines !== false && gm.cell >= 6) {
    g.strokeStyle = withAlpha(th.text, th.dark ? 0.32 : 0.22);
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 1; x < gm.cols; x++) {
      const px = Math.round(gm.x + x * gm.cell) + 0.5;
      g.moveTo(px, r.y);
      g.lineTo(px, r.y + r.h);
    }
    for (let y = 1; y < gm.rows; y++) {
      const py = Math.round(gm.y + y * gm.cell) + 0.5;
      g.moveTo(r.x, py);
      g.lineTo(r.x + r.w, py);
    }
    g.stroke();
  }
  // Rahmen
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.lineWidth = 1.5;
  g.strokeRect(r.x, r.y, r.w, r.h);
  if (o.row !== undefined && o.row >= 0 && o.row < gm.rows) {
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    g.strokeRect(r.x - 2, gm.y + o.row * gm.cell - 1, r.w + 4, gm.cell + 2);
  }
  if (o.mark) {
    g.strokeStyle = th.series[4] ?? th.series[0]!;
    g.lineWidth = 3;
    g.strokeRect(gm.x + o.mark.x * gm.cell + 1.5, gm.y + o.mark.y * gm.cell + 1.5, gm.cell - 3, gm.cell - 3);
  }
  g.restore();
}

/** Hochzahl als Unicode-Zeichen, z. B. 24 → ²⁴. */
export function superscript(n: number): string {
  return String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
}

/** Kleiner Kasten mit Beschriftung oben und Wert darunter. */
export function drawStat(v: View, r: Rect, label: string, value: string, accent?: string): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(accent ?? th.text, th.dark ? 0.1 : 0.05);
  g.fill();
  g.restore();
  text(v, label, r.x + 9, r.y + 17, { size: 12, color: th.muted });
  let size = 15;
  while (size > 11 && measure(v, value, size, 700, true) > r.w - 16) size -= 0.5;
  text(v, value, r.x + 9, r.y + r.h - 10, { size, weight: 700, mono: true, color: accent ?? th.text });
}

/** Zähler in einem Raster von Kästen (2 oder 4 Spalten). Gibt die Höhe zurück. */
export function drawStats(v: View, r: Rect, items: { label: string; value: string; accent?: string }[], cols: number): number {
  const gap = 8;
  const bw = (r.w - gap * (cols - 1)) / cols;
  const bh = 50;
  items.forEach((it, i) => {
    const cx = i % cols;
    const cy = Math.floor(i / cols);
    drawStat(v, { x: r.x + cx * (bw + gap), y: r.y + cy * (bh + gap), w: bw, h: bh }, it.label, it.value, it.accent);
  });
  const rowsN = Math.ceil(items.length / cols);
  return rowsN * bh + (rowsN - 1) * gap;
}

/**
 * Kasten mit Überschrift und Zeilen in Schreibmaschinenschrift (z. B. PBM).
 * Zu viele Zeilen werden mit „…“ gekürzt.
 */
export function drawTextBox(v: View, r: Rect, title: string, lines: string[], size = 12.5): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.14);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, title, r.x + 10, r.y + 18, { size: 12.5, weight: 700, color: th.muted });
  const lh = Math.round(size * 1.35);
  const room = Math.max(1, Math.floor((r.h - 30) / lh));
  let fs = size;
  const widest = Math.max(0, ...lines.map((l) => measure(v, l, fs, 400, true)));
  if (widest > r.w - 20) fs = Math.max(11, (fs * (r.w - 20)) / widest);
  const shown = lines.length > room ? [...lines.slice(0, room - 1), '…'] : lines;
  g.save();
  g.beginPath();
  g.rect(r.x + 4, r.y + 24, r.w - 8, r.h - 26);
  g.clip();
  shown.forEach((ln, i) => text(v, ln, r.x + 10, r.y + 26 + fs + i * lh, { size: fs, mono: true }));
  g.restore();
}

/** Titel und Satz oben in einer Ansicht. Gibt die belegte Höhe zurück. */
export function drawHeader(v: View, x: number, y: number, w: number, title: string, idea: string, maxIdea = 2): number {
  text(v, title, x, y + 16, { size: v.compact ? 15 : 16.5, weight: 700, color: v.th.series[0]! });
  const h = paragraph(v, idea, x, y + 22, w, { size: v.compact ? 12.5 : 13.5, color: v.th.muted, maxLines: maxIdea });
  return 26 + h;
}

/** Auswahlknopf auf der Bühne (Reiter, Farbtiefe, Pinsel). */
export function drawToggle(v: View, r: Rect, label: string, active: boolean, accent?: string): void {
  const g = v.g;
  const th = v.th;
  const a = accent ?? th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = active ? withAlpha(a, th.dark ? 0.3 : 0.15) : withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = active ? a : withAlpha(th.text, 0.22);
  g.lineWidth = active ? 2 : 1;
  g.stroke();
  g.restore();
  let size = 13;
  while (size > 11 && measure(v, label, size, 600) > r.w - 10) size -= 0.5;
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size, weight: 600, align: 'center', base: 'middle' });
}
