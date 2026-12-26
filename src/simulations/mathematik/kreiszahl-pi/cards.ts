/** Karten und Untergründe im Bild: Bühne, Holztisch, Fahrbahn und Textkarten. */
import { drawCard, roundRect, withAlpha, type Rect } from '../../../sim-core';

export interface Theme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
  series: readonly string[];
}

export interface Part {
  t: string;
  c?: string;
}

export interface Line {
  parts: Part[];
  size: number;
  bold?: boolean;
  color?: string;
}

const PAD = 14;

/** Zeilen aus farbigen Teilen; zu lange Zeilen werden verkleinert (bis 12 px). */
function fitLine(g: CanvasRenderingContext2D, l: Line, maxW: number, theme: Theme): string {
  let size = l.size;
  const font = () => `${l.bold ? '600 ' : ''}${size}px ${theme.font}`;
  const width = () => {
    g.font = font();
    return l.parts.reduce((s, p) => s + g.measureText(p.t).width, 0);
  };
  while (size > 12 && width() > maxW) size -= 1;
  return font();
}

export function drawLine(g: CanvasRenderingContext2D, l: Line, x: number, y: number, maxW: number, theme: Theme): void {
  g.font = fitLine(g, l, maxW, theme);
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  let cx = x;
  for (const p of l.parts) {
    g.fillStyle = p.c ?? l.color ?? theme.text;
    g.fillText(p.t, cx, y);
    cx += g.measureText(p.t).width;
  }
}

/** Textkarte in Inhaltshöhe (höchstens `r.h`) mit kleiner Überschrift; gibt die Höhe zurück. */
export function textCard(g: CanvasRenderingContext2D, r: Rect, theme: Theme, title: string, lines: Line[], accent?: string, fill = false): number {
  const head = title ? 22 : 0;
  const need = head + lines.reduce((s, l) => s + l.size * 1.5, 0) + 2 * PAD - 4;
  const h = fill ? r.h : Math.min(r.h, need);
  drawCard(g, { ...r, h }, theme, accent);
  let y = r.y + PAD - 2 + Math.max(0, (h - need) / 2);
  if (title) {
    g.font = `600 12px ${theme.font}`;
    g.fillStyle = theme.muted;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(title, r.x + PAD, y + 8);
    y += head;
  }
  for (const l of lines) {
    drawLine(g, l, r.x + PAD, y + l.size * 0.75, r.w - 2 * PAD, theme);
    y += l.size * 1.5;
  }
  return h;
}

/** Zeichnet ein Foto kachelnd in ein abgerundetes Rechteck; ohne Foto die Ersatzfüllung. */
export function fillRounded(g: CanvasRenderingContext2D, r: Rect, radius: number, img: HTMLImageElement | null, tile: number, fallback: () => void, veil: string | null): void {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.clip();
  if (img) {
    for (let x = r.x; x < r.x + r.w; x += tile) {
      for (let y = r.y; y < r.y + r.h; y += tile) g.drawImage(img, x, y, tile + 0.5, tile + 0.5);
    }
  } else fallback();
  if (veil) {
    g.fillStyle = veil;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}

/** Holztisch: Foto, sonst gezeichnete Bretter. */
export function woodTable(g: CanvasRenderingContext2D, r: Rect, theme: Theme, img: HTMLImageElement | null): void {
  drawCard(g, r, theme);
  fillRounded(
    g,
    { x: r.x + 1, y: r.y + 1, w: r.w - 2, h: r.h - 2 },
    12,
    img,
    360,
    () => {
      g.fillStyle = withAlpha(theme.series[3]!, 0.28);
      g.fillRect(r.x, r.y, r.w, r.h);
      g.strokeStyle = withAlpha(theme.series[3]!, 0.35);
      g.lineWidth = 1;
      g.beginPath();
      for (let y = r.y + 34; y < r.y + r.h; y += 34) {
        g.moveTo(r.x, y);
        g.lineTo(r.x + r.w, y);
      }
      g.stroke();
    },
    theme.dark ? withAlpha(theme.bg, 0.5) : withAlpha(theme.bg, 0.15),
  );
}

/** Kleines Schild in Hintergrundfarbe, damit Schrift auf Fotos lesbar bleibt. */
export function pill(g: CanvasRenderingContext2D, value: string, x: number, y: number, theme: Theme, color: string, align: 'left' | 'right' | 'center' = 'left', size = 14): void {
  g.font = `600 ${size}px ${theme.font}`;
  const w = g.measureText(value).width + 14;
  const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  roundRect(g, left, y - size * 0.85, w, size * 1.7, 6);
  g.fillStyle = withAlpha(theme.bg, 0.92);
  g.fill();
  g.fillStyle = color;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(value, left + 7, y + 0.5);
}
