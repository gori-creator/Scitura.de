/**
 * Gemeinsame Hilfen der Zeichenteile: Sprache, Textumbruch, Textkarten mit
 * Zeilen, Gleichungen als Text, Plaketten für Ja/Nein-Knöpfe auf der Fläche.
 */
import { drawCard, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { aqueousColor, equationText, type ChemTheme, type Equation } from '../../../sim-core/chem';
import type { Tint } from './model';

/** Sprache der Seite (wie `ctx.lang`). */
export type Lang = 'de' | 'en';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Text in mehrere Zeilen umbrechen (an Leerzeichen), höchstens `maxW` breit. */
export function wrapLines(g: CanvasRenderingContext2D, text: string, maxW: number, font: string): string[] {
  g.save();
  g.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  g.restore();
  return lines;
}

/**
 * Textzeilen auf einer deckenden Plakette (lesbar auf Fotos und Linien),
 * mittig um `x`; `y` ist die Mitte der ersten Zeile.
 */
export function plateText(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  lines: readonly { text: string; size: number; weight?: number; color?: string }[],
  x: number,
  y: number,
): void {
  if (!lines.length) return;
  const lh = Math.max(...lines.map((l) => l.size)) * 1.35;
  g.save();
  let w = 0;
  for (const l of lines) {
    g.font = `${l.weight ?? 700} ${l.size}px ${t.font}`;
    w = Math.max(w, g.measureText(l.text).width);
  }
  g.fillStyle = withAlpha(t.bg, 0.94);
  roundRect(g, x - w / 2 - 5, y - lh / 2 - 2, w + 10, lines.length * lh + 4, 6);
  g.fill();
  g.restore();
  lines.forEach((l, i) => subText(g, l.text, x, y + i * lh, { size: l.size, family: t.font, weight: l.weight ?? 700, color: l.color ?? t.text, baseline: 'middle' }));
}

/** Gleichung als Text, wahlweise ohne Zustandsangaben. */
export function eqText(eq: Equation, states: boolean): string {
  return equationText(eq, { state: states });
}

/** Zeile einer Textkarte. */
export interface PanelLine {
  /** Kleine graue Überschrift über dem Inhalt */
  label?: string;
  text: string;
  color?: string;
  bold?: boolean;
  /** Inhalt verdeckt (Aufgabenmodus oder Vorhersage offen) */
  hidden?: boolean;
}

/**
 * Passt die Karte auch bei 11 px nicht, fallen zuerst die kleinen grauen Überschriften weg,
 * dann ganze Zeilen von unten – nie ein halber Absatz (vorher mitten im Satz abgeschnitten).
 */
function trimRows<R extends { label: boolean; li: number }>(rows: R[], max: number): R[] {
  if (rows.length <= max) return rows;
  let out = rows.filter((r) => !r.label);
  while (out.length > max && out.length > 1) {
    const li = out[out.length - 1]!.li;
    while (out.length > 1 && out[out.length - 1]!.li === li) out.pop();
  }
  return out;
}

/**
 * Karte mit Titel und beschrifteten Zeilen; lange Zeilen werden umgebrochen.
 * Gibt die genutzte Höhe zurück (höchstens `r.h`).
 */
export function drawLinesCard(g: CanvasRenderingContext2D, t: ChemTheme, r: Box, title: string, lines: readonly PanelLine[], accent?: string, hiddenText = '?'): number {
  const inner = r.w - 28;
  // Schrift verkleinern, bis alles passt (höchstens bis 11 px)
  let size = Math.max(11.5, Math.min(14, r.w / 26));
  let rows: { text: string; color: string; bold: boolean; label: boolean; li: number }[] = [];
  for (;;) {
    const font = `600 ${size}px ${t.font}`;
    rows = [];
    for (const [li, l] of lines.entries()) {
      if (l.label) rows.push({ text: l.label, color: t.muted, bold: false, label: true, li });
      const content = l.hidden ? hiddenText : l.text;
      for (const part of wrapLines(g, content, inner, font)) rows.push({ text: part, color: l.color ?? t.text, bold: l.bold ?? false, label: false, li });
    }
    if (34 + rows.length * size * 1.45 <= r.h || size <= 11) break;
    size -= 0.5;
  }
  rows = trimRows(rows, Math.floor((r.h - 34) / (size * 1.45)));
  const lh = size * 1.45;
  const h = Math.min(r.h, 34 + rows.length * lh);
  drawCard(g, { x: r.x, y: r.y, w: r.w, h }, t, accent);
  subText(g, title, r.x + 14, r.y + 18, { size: Math.max(13, size + 1), family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  let y = r.y + 38;
  for (const row of rows) {
    if (y > r.y + h - 6) break;
    subText(g, row.text, r.x + 14, y, { size: row.label ? size - 1.5 : size, family: t.font, weight: row.bold ? 700 : row.label ? 500 : 600, color: row.color, align: 'left', baseline: 'middle' });
    y += lh;
  }
  return h;
}

/** Höhe, die `drawLinesCard` für diese Zeilen bräuchte (ohne Begrenzung). */
export function linesCardHeight(g: CanvasRenderingContext2D, t: ChemTheme, w: number, lines: readonly PanelLine[], hiddenText = '?'): number {
  const size = Math.max(11.5, Math.min(14, w / 26));
  const font = `600 ${size}px ${t.font}`;
  let n = 0;
  for (const l of lines) {
    if (l.label) n++;
    n += wrapLines(g, l.hidden ? hiddenText : l.text, w - 28, font).length;
  }
  return 34 + n * size * 1.45;
}

/** Knopf auf der Zeichenfläche (Vorhersage, Tabelle leeren …). */
export interface CanvasButton {
  id: string;
  label: string;
  rect: Box;
}

/** Reihe von Knöpfen zeichnen; der aktive ist gefüllt. Gibt die Knöpfe mit Lage zurück. */
export function drawButtonRow(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  x: number,
  y: number,
  maxW: number,
  items: readonly { id: string; label: string }[],
  active: string | null,
  color: string,
): CanvasButton[] {
  const size = 13;
  const gap = 8;
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const widths = items.map((i) => g.measureText(i.label).width + 26);
  g.restore();
  const total = widths.reduce((s, w) => s + w, 0) + gap * (items.length - 1);
  const scale = total > maxW ? maxW / total : 1;
  let cx = x;
  const out: CanvasButton[] = [];
  items.forEach((item, i) => {
    const w = widths[i]! * scale;
    const h = 32;
    const on = item.id === active;
    g.save();
    g.fillStyle = on ? color : withAlpha(color, t.dark ? 0.16 : 0.1);
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    roundRect(g, cx, y, w, h, h / 2);
    g.fill();
    g.stroke();
    g.restore();
    subText(g, item.label, cx + w / 2, y + h / 2, { size: size * Math.min(1, scale * 1.08), family: t.font, weight: 700, color: on ? (t.dark ? t.bg : '#ffffff') : t.text, baseline: 'middle' });
    out.push({ id: item.id, label: item.label, rect: { x: cx, y, w, h } });
    cx += w + gap * scale;
  });
  return out;
}

/** Ist der Punkt in einem Rechteck (mit Rand für Finger)? */
export function inRect(r: Box, x: number, y: number, pad = 4): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

/** Lösungsfarbe aus dem einheitlichen Redox-Aussehen. */
export function tintColor(tint: Tint, strength: number, t: ChemTheme): string {
  return aqueousColor(tint, strength, t);
}

/** Zahl mit Vorzeichen („+0,34 V“, „−0,76 V“, „0,00 V“). */
export function signedVolt(v: number, lang: Lang, digits = 2): string {
  return `${formatNumber(v, lang, { decimals: digits, fixed: true, signed: true })} V`;
}

/** Wert ohne Plus („0,46 V“), Minus als „−“. */
export function plainVolt(v: number, lang: Lang, digits = 2): string {
  return `${formatNumber(v, lang, { decimals: digits, fixed: true })} V`;
}

/** Kleine Überschrift mit Linie darunter (Abschnitte in Seitenfeldern). */
export function sectionTitle(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, w: number): void {
  subText(g, text, x, y, { size: 12.5, family: t.font, weight: 700, color: t.muted, align: 'left', baseline: 'middle' });
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, y + 10);
  g.lineTo(x + w, y + 10);
  g.stroke();
  g.restore();
}
