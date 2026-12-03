/**
 * Kopfzeile über einem Koordinatensystem: Aufgaben- oder Statustexte und eine
 * Legende der Kurven (Linienmuster + Text). Das Koordinatensystem beginnt
 * darunter (Plot-Option `region`), damit nichts über Achsen und Kurven liegt.
 */
import { drawCard } from '../../../sim-core';

export type HeaderLine = { text: string; color?: string; bold?: boolean };
export type HeaderKey = { text: string; color: string; dash?: boolean; wide?: boolean };

interface HeaderTheme {
  dark: boolean;
  bg: string;
  text: string;
  font: string;
}

/** Bricht Text in Zeilen der Breite `maxW` um (mit der gerade gesetzten Schrift). */
export function wrapText(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/**
 * Zeichnet die Kopfzeile über die ganze Breite `width` und gibt die belegte
 * Höhe (mit Rand) zurück – die Oberkante für das Koordinatensystem.
 */
export function drawHeader(g: CanvasRenderingContext2D, theme: HeaderTheme, width: number, lines: HeaderLine[], keys: HeaderKey[], accent?: string): number {
  const narrow = width < 520;
  const size = narrow ? 13 : 15;
  const keySize = narrow ? 12 : 14;
  const pad = narrow ? 10 : 14;
  const x0 = 8;
  const w = width - 16;
  const maxW = w - 2 * pad;
  const font = (bold?: boolean, px = size) => `${bold ? '600' : 'normal'} ${px}px ${theme.font}`;
  const rows: HeaderLine[] = [];
  for (const l of lines) {
    g.font = font(l.bold);
    for (const t of wrapText(g, l.text, maxW)) rows.push({ ...l, text: t });
  }
  // Legende fließend umbrechen
  g.font = font(false, keySize);
  const sw = narrow ? 18 : 24;
  const gap = narrow ? 14 : 22;
  const keyRows: { key: HeaderKey; x: number }[][] = [];
  let row: { key: HeaderKey; x: number }[] = [];
  let kx = 0;
  for (const key of keys) {
    const kw = sw + 6 + g.measureText(key.text).width;
    if (row.length && kx + kw > maxW) {
      keyRows.push(row);
      row = [];
      kx = 0;
    }
    row.push({ key, x: kx });
    kx += kw + gap;
  }
  if (row.length) keyRows.push(row);
  const lh = size * 1.35;
  const kh = keySize * 1.5;
  const h = Math.round(pad * 1.4 + rows.length * lh + keyRows.length * kh + (rows.length && keyRows.length ? 4 : 0));
  drawCard(g, { x: x0, y: 8, w, h }, theme, rows.length ? accent : undefined);
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  let y = 8 + pad * 0.7 + lh / 2;
  for (const r of rows) {
    g.font = font(r.bold);
    g.fillStyle = r.color ?? theme.text;
    g.fillText(r.text, x0 + pad, y);
    y += lh;
  }
  if (rows.length && keyRows.length) y += 4 - (lh - kh) / 2;
  else if (keyRows.length) y += (kh - lh) / 2;
  g.font = font(false, keySize);
  for (const kr of keyRows) {
    for (const { key, x } of kr) {
      const lx = x0 + pad + x;
      g.save();
      g.strokeStyle = key.color;
      g.lineWidth = key.wide ? 7 : 3;
      g.globalAlpha = key.wide ? 0.5 : 1;
      g.lineCap = 'round';
      if (key.dash) g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(lx + 2, y);
      g.lineTo(lx + sw - 2, y);
      g.stroke();
      g.restore();
      g.fillStyle = theme.text;
      g.fillText(key.text, lx + sw + 6, y);
    }
    y += kh;
  }
  return h + 14;
}
