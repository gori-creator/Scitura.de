/**
 * Kleine Zeichen- und Texthilfen der Korrosion. Farben kommen immer aus
 * dem Theme (`ctx.theme`); Stofffarben stehen in `model.ts`.
 */

import { drawCard, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';

export type Theme = ChemTheme;
export type Lang = 'de' | 'en';
export interface Localized {
  de: string;
  en: string;
}
export const L = (de: string, en: string): Localized => ({ de, en });

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Pt {
  x: number;
  y: number;
}

/** Liegt (x, y) in der Box (mit Rand `pad`)? */
export function inBox(b: Box, x: number, y: number, pad = 0): boolean {
  return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
}

/** Linear zwischen zwei Punkten. */
export function lerpPt(a: Pt, b: Pt, f: number): Pt {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

/** Punkt auf einem Linienzug beim Anteil f (0 … 1) der Gesamtlänge. */
export function alongPath(path: readonly Pt[], f: number): Pt {
  if (path.length < 2) return path[0] ?? { x: 0, y: 0 };
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y);
  let rest = Math.max(0, Math.min(1, f)) * total;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= d || i === path.length - 1) return lerpPt(a, b, d ? Math.min(1, rest / d) : 0);
    rest -= d;
  }
  return path[path.length - 1]!;
}

/** Rollen-Farben: Oxidation, Reduktion, Elektronen, Kationen, Anionen, Schutz. */
export function roleColors(t: Theme): { ox: string; red: string; electron: string; cation: string; anion: string; protect: string; time: string } {
  return { ox: t.series[1]!, red: t.series[0]!, electron: t.series[3]!, cation: t.series[4]!, anion: t.series[2]!, protect: t.series[2]!, time: t.series[5] ?? t.series[0]! };
}

/** Karte mit Akzentstreifen (Kern-Baustein). */
export function card(g: CanvasRenderingContext2D, t: Theme, r: Box, accent?: string): void {
  drawCard(g, r, t, accent);
}

/** Bricht Text in Zeilen der Breite `width` um (Schrift `font`). */
export function wrapLines(g: CanvasRenderingContext2D, text: string, width: number, font: string): string[] {
  g.save();
  g.font = font;
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > width) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  g.restore();
  return out;
}

export interface CardLine {
  text: string;
  /** Kleine graue Überschrift statt Inhalt. */
  head?: boolean;
  color?: string;
  bold?: boolean;
}

/**
 * Karte mit Titel und Zeilen; zu viel Text wird kleiner gesetzt, bis er passt.
 * `r` ist der höchstens verfügbare Platz, die Karte endet unter dem Text.
 * Gibt die Unterkante der Karte zurück.
 */
export function linesCard(g: CanvasRenderingContext2D, t: Theme, r: Box, title: string, lines: readonly CardLine[], accent?: string): number {
  const x = r.x + (accent ? 18 : 14);
  const w = r.w - (accent ? 30 : 26);
  // Schrift nicht unter 11 px (Kern-Mindestgröße). Passt es nicht, entfallen zuerst die grauen
  // Zwischenüberschriften, dann ganze Absätze vom Ende – nie wird mitten im Satz abgeschnitten.
  const layout = (size: number, ls: readonly CardLine[]) => {
    const rows: { text: string; size: number; color: string; weight: number }[] = [];
    for (const l of ls) {
      const s = l.head ? size - 1.5 : size;
      const weight = l.bold || (!l.head && l.color) ? 700 : l.head ? 600 : 500;
      for (const piece of wrapLines(g, l.text, w, `${weight} ${s}px ${t.font}`)) rows.push({ text: piece, size: s, color: l.color ?? (l.head ? t.muted : t.text), weight });
    }
    const extra = (wrapLines(g, title, w, `700 ${size + 1}px ${t.font}`).length - 1) * (size + 4);
    return { rows, height: 30 + extra + rows.reduce((a, b) => a + b.size * 1.38, 0) };
  };
  const draw = (size: number, rows: { text: string; size: number; color: string; weight: number }[], height: number) => {
    const h = Math.min(r.h, height + 10);
    card(g, t, { ...r, h }, accent);
    const tl = wrapLines(g, title, w, `700 ${size + 1}px ${t.font}`);
    tl.forEach((line, k) => subText(g, line, x, r.y + 20 + k * (size + 4), { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left' }));
    let y = r.y + 30 + size * 0.9 + (tl.length - 1) * (size + 4);
    for (const row of rows) {
      subText(g, row.text, x, y, { size: row.size, family: t.font, weight: row.weight, color: row.color, align: 'left' });
      y += row.size * 1.38;
    }
    return r.y + h;
  };
  for (let size = 13; size >= 12.5; size -= 0.5) {
    const { rows, height } = layout(size, lines);
    if (height <= r.h - 8) return draw(size, rows, height);
  }
  let rest = lines.filter((l) => !l.head);
  for (;;) {
    const { rows, height } = layout(11.5, rest);
    if (height <= r.h - 8 || rest.length <= 1) return draw(11.5, rows, height);
    rest = rest.slice(0, -1);
  }
}

/** Pfeil von (x1, y1) nach (x2, y2) mit gefüllter Spitze. */
export function arrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 8): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head);
  g.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Kleines Etikett mit Hintergrund; gibt die Breite zurück. */
export function pill(g: CanvasRenderingContext2D, t: Theme, label: string, x: number, y: number, color: string, size = 12): number {
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = g.measureText(label).width + 14;
  const h = size + 9;
  g.fillStyle = withAlpha(color, t.dark ? 0.28 : 0.14);
  roundRect(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  g.restore();
  subText(g, label, x, y + 0.5, { size, family: t.font, weight: 700, color: t.dark ? mixColor(color, t.text, 0.4) : color });
  return w;
}

/** Breite eines Etiketts ohne zu zeichnen. */
export function pillWidth(g: CanvasRenderingContext2D, t: Theme, label: string, size = 12): number {
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = g.measureText(label).width + 14;
  g.restore();
  return w;
}

/** Etikett auf deckendem Grund (lesbar auf Metall und Bildern). */
export function solidPill(g: CanvasRenderingContext2D, t: Theme, label: string, x: number, y: number, color: string, size = 12): number {
  const w = pillWidth(g, t, label, size);
  const h = size + 9;
  g.save();
  g.fillStyle = withAlpha(t.bg, 0.92);
  roundRect(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  g.restore();
  return pill(g, t, label, x, y, color, size);
}

/**
 * Schriftgröße, bei der `text` höchstens `maxW` breit ist (höchstens `size`).
 * 0, wenn dafür kleiner als `min` nötig wäre.
 */
export function fitFont(g: CanvasRenderingContext2D, text: string, maxW: number, size: number, family: string, weight = 700, min = 8.5): number {
  g.save();
  g.font = `${weight} ${size}px ${family}`;
  const w = g.measureText(text).width;
  g.restore();
  if (w <= maxW) return size;
  const s = (size * maxW) / Math.max(1, w);
  return s >= min ? s : 0;
}

/** Bild so groß wie möglich in die Box, unten bündig. */
export function fitBottom(img: { width: number; height: number }, box: Box): Box {
  const s = Math.min(box.w / img.width, box.h / img.height);
  const w = img.width * s;
  const h = img.height * s;
  return { x: box.x + (box.w - w) / 2, y: box.y + box.h - h, w, h };
}

/**
 * Textzeilen auf einer deckenden Plakette (lesbar auf Bildern, Wasser und
 * Metall). `y` ist die Mitte der ersten Zeile; `align: 'left'` beginnt bei `x`.
 */
export function plate(g: CanvasRenderingContext2D, t: Theme, lines: readonly string[], x: number, y: number, o: { size?: number; weight?: number; color?: string; align?: 'left' | 'center' | 'right' } = {}): void {
  const size = o.size ?? 11.5;
  const weight = o.weight ?? 700;
  const align = o.align ?? 'center';
  const lh = size * 1.3;
  g.save();
  g.font = `${weight} ${size}px ${t.font}`;
  const w = Math.max(...lines.map((l) => g.measureText(l).width));
  const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  g.fillStyle = withAlpha(t.bg, 0.93);
  roundRect(g, left - 5, y - lh / 2 - 2, w + 10, lines.length * lh + 4, 6);
  g.fill();
  g.restore();
  lines.forEach((line, k) => subText(g, line, x, y + k * lh, { size, family: t.font, weight, color: o.color ?? t.text, align, baseline: 'middle' }));
}
