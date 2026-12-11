/**
 * Kleine Zeichen- und Texthilfen für die Ionenbindung (übernommen aus dem Schalenmodell). Farben kommen immer
 * aus dem Theme (`ctx.theme`).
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

/** Weicher Übergang 0 … 1. */
export const ease = (f: number): number => {
  const x = Math.max(0, Math.min(1, f));
  return x * x * (3 - 2 * x);
};

/**
 * Farben der Teilchen und Rollen: Proton (rot), Neutron (grau), Elektron (blau),
 * α-Teilchen, Hinweis, richtig/Erfolg, Akzent.
 */
export function roleColors(t: Theme): { proton: string; neutron: string; electron: string; alpha: string; warn: string; ok: string; accent: string } {
  return {
    proton: t.series[1]!,
    neutron: mixColor(t.muted, t.text, 0.25),
    electron: t.series[0]!,
    alpha: t.series[3]!,
    warn: t.series[5] ?? t.series[1]!,
    ok: t.series[2]!,
    accent: t.series[4]!,
  };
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
  for (const raw of text.split('\n')) {
    // Zahl und Einheit („283 pm“, „801 °C“) nicht auseinanderreißen
    const para = raw.replace(/(\d) (pm|nm|°C|%|u)(?=[\s,.;:)]|$)/g, '$1\u00a0$2');
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > width) {
        out.push(line.replace(/\u00a0/g, ' '));
        line = word;
      } else line = next;
    }
    out.push(line.replace(/\u00a0/g, ' '));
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
 * Zeilen ohne Karte in eine Box setzen; zu viel Text wird kleiner gesetzt
 * (nicht unter 11 px, kleiner zeichnet die Zeichenfläche ohnehin nicht),
 * dann enger gesetzt. Passt es dann noch nicht, entfallen ganze Zeilen von hinten (die erste
 * bleibt immer). Gibt die Unterkante des Textes zurück.
 */
export function drawLines(g: CanvasRenderingContext2D, t: Theme, r: Box, lines: readonly CardLine[], maxSize = 13): number {
  const MIN = 11;
  const layout = (size: number, list: readonly CardLine[], lh = 1.38) => {
    const rows: { text: string; size: number; color: string; weight: number }[] = [];
    for (const l of list) {
      const s = Math.max(MIN, l.head ? size - 1.5 : size);
      const weight = l.bold || (!l.head && l.color) ? 700 : l.head ? 600 : 500;
      for (const piece of wrapLines(g, l.text, r.w, `${weight} ${s}px ${t.font}`)) rows.push({ text: piece, size: s, color: l.color ?? (l.head ? t.muted : t.text), weight });
    }
    return { rows, height: rows.reduce((a, b) => a + b.size * lh, 0) };
  };
  const draw = (size: number, rows: { text: string; size: number; color: string; weight: number }[], lh = 1.38) => {
    let y = r.y + size * 0.9;
    for (const row of rows) {
      subText(g, row.text, r.x, y, { size: row.size, family: t.font, weight: row.weight, color: row.color, align: 'left' });
      y += row.size * lh;
    }
    return y;
  };
  for (let size = Math.max(MIN, maxSize); size >= MIN; size -= 0.5) {
    const { rows, height } = layout(size, lines);
    if (height <= r.h) return draw(size, rows);
  }
  // dann enger gesetzt (Zeilenabstand 1,2), erst danach ganze Zeilen weglassen
  const tight = layout(MIN, lines, 1.2);
  if (tight.height <= r.h) return draw(MIN, tight.rows, 1.2);
  for (let n = lines.length - 1; n >= 1; n--) {
    const { rows, height } = layout(MIN, lines.slice(0, n), 1.2);
    if (height <= r.h || n === 1) return draw(MIN, rows, 1.2);
  }
  return draw(MIN, layout(MIN, lines, 1.2).rows, 1.2);
}

/**
 * Karte mit Titel und Zeilen; zu viel Text wird kleiner gesetzt, bis er passt.
 * Gibt die Unterkante des Textes zurück.
 */
export function linesCard(g: CanvasRenderingContext2D, t: Theme, r: Box, title: string, lines: readonly CardLine[], accent?: string, maxSize = 13): number {
  card(g, t, r, accent);
  const x = r.x + (accent ? 18 : 14);
  const w = r.w - (accent ? 30 : 26);
  if (title) subText(g, title, x, r.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const top = title ? r.y + 30 : r.y + 10;
  return drawLines(g, t, { x, y: top, w, h: r.y + r.h - 8 - top }, lines, maxSize);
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

/** Formel als Unicode-Text (Tief-/Hochzahlen), z. B. „SO4^2-“ → „SO₄²⁻“, „MnO4-“ → „MnO₄⁻“. */
export function fmtFormula(f: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const m = /^(\d+\s+)?(.*?)(\^(\d*)([+-]))?$/.exec(f.trim())!;
  let body = (m[2] ?? '').replace(/\d/g, (d) => sub[Number(d)]!);
  const coef = m[1] ?? '';
  if (!m[3] && /[+-]$/.test(body)) body = body.slice(0, -1) + (body.endsWith('+') ? '⁺' : '⁻');
  const charge = m[3] ? (m[4] ? m[4].replace(/\d/g, (d) => sup[Number(d)]!) : '') + (m[5] === '+' ? '⁺' : '⁻') : '';
  return `${coef}${body}${charge}`;
}

/** Farben der Ionen: Kation orange, Anion grün (wie Chlor), aus dem Theme. */
export function ionColors(t: Theme): { cation: string; anion: string } {
  return { cation: t.series[3]!, anion: t.series[2]! };
}
