/**
 * Hilfen der Zeichenteile: Rechtecke, Textumbruch, Rechenweg-Karte mit
 * Zeilen, Knöpfe auf der Zeichenfläche und Zahlen mit Vorzeichen.
 */
import { drawCard, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import type { Loc } from './model';

export type Lang = 'de' | 'en';
export type { Loc };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Text der Sprache. */
export const tr = (l: Loc, lang: Lang): string => l[lang];

/** Liegt der Punkt (mit Rand `pad` für Finger) im Rechteck? */
export function inBox(b: Box, x: number, y: number, pad = 4): boolean {
  return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
}

/** Rechteck um `d` an allen Seiten verkleinern. */
export function inset(b: Box, d: number): Box {
  return { x: b.x + d, y: b.y + d, w: Math.max(0, b.w - 2 * d), h: Math.max(0, b.h - 2 * d) };
}

/** Zahl mit festen Nachkommastellen und echtem Minus. */
export function fixed(v: number, digits: number, lang: Lang, signed = false): string {
  return formatNumber(v, lang, { decimals: digits, signed, fixed: true });
}

/** Zahl mit `n` geltenden Ziffern (für Stoffmengen, Wärme). */
export function sig(v: number, lang: Lang, n = 3): string {
  if (!Number.isFinite(v)) return '–';
  if (v === 0) return '0';
  const digits = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
  return formatNumber(v, lang, { decimals: Math.min(6, digits) });
}

/** Text in Zeilen umbrechen, höchstens `maxW` breit (an Leerzeichen). */
export function wrapText(g: CanvasRenderingContext2D, text: string, maxW: number, font: string): string[] {
  g.save();
  g.font = font;
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxW) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  g.restore();
  return out;
}

/** Eine Zeile im Rechenweg. */
export interface Step {
  /** Kleine Überschrift (grau) über der Zeile. */
  head?: string;
  text: string;
  color?: string;
  strong?: boolean;
  /** Ergebnis verdeckt (Aufgabenmodus, Vorhersage offen). */
  hidden?: boolean;
}

/**
 * Karte mit Titel und Rechenweg; Schrift wird kleiner, bis alles passt
 * (mindestens 10,5 px). `compact` lässt die grauen Überschriften weg (schmale
 * Bildschirme). Gibt die genutzte Höhe zurück.
 */
export function drawSteps(g: CanvasRenderingContext2D, t: ChemTheme, r: Box, title: string, steps: readonly Step[], accent?: string, hiddenText = '?', compact = false): number {
  if (r.h < 40 || r.w < 80) return 0;
  const textW = r.w - 26;
  let size = Math.max(11, Math.min(14, r.w / 27));
  let rows: { text: string; color: string; weight: number; head: boolean }[] = [];
  for (;;) {
    rows = [];
    const font = `600 ${size}px ${t.font}`;
    for (const s of steps) {
      if (s.head && !compact) rows.push({ text: s.head, color: t.muted, weight: 500, head: true });
      const parts = wrapText(g, s.hidden ? hiddenText : s.text, textW, font);
      for (const p of parts) rows.push({ text: p, color: s.color ?? t.text, weight: s.strong ? 700 : 600, head: false });
    }
    if (36 + rows.length * size * 1.42 <= r.h || size <= 10.5) break;
    size -= 0.5;
  }
  const lh = size * 1.42;
  const h = Math.min(r.h, 36 + rows.length * lh);
  drawCard(g, { x: r.x, y: r.y, w: r.w, h }, t, accent);
  subText(g, title, r.x + 13, r.y + 18, { size: Math.max(12.5, size + 1), family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  let y = r.y + 39;
  for (const row of rows) {
    if (y > r.y + h - 5) break;
    subText(g, row.text, r.x + 13, y, { size: row.head ? size - 1.5 : size, family: t.font, weight: row.weight, color: row.color, align: 'left', baseline: 'middle' });
    y += lh;
  }
  return h;
}

/** Knopf auf der Zeichenfläche. */
export interface Hit {
  id: string;
  label: string;
  rect: Box;
}

/**
 * Knöpfe nebeneinander (Pillenform); der gewählte ist gefüllt. Werden sie zu
 * breit, schrumpfen alle gleichmäßig. Gibt die Knöpfe mit Lage zurück.
 */
export function drawPills(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, maxW: number, items: readonly { id: string; label: string; color?: string }[], selected: string | null): Hit[] {
  const size = 13;
  const gap = 8;
  const h = 32;
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const widths = items.map((it) => g.measureText(it.label).width + 28);
  g.restore();
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
  const k = total > maxW ? maxW / total : 1;
  const hits: Hit[] = [];
  let cx = x;
  items.forEach((it, i) => {
    const w = widths[i]! * k;
    const color = it.color ?? t.series[0]!;
    const on = it.id === selected;
    g.save();
    g.fillStyle = on ? color : withAlpha(color, t.dark ? 0.18 : 0.1);
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    roundRect(g, cx, y, w, h, h / 2);
    g.fill();
    g.stroke();
    g.restore();
    subText(g, it.label, cx + w / 2, y + h / 2, { size: size * Math.min(1, k * 1.1), family: t.font, weight: 700, color: on ? (t.dark ? t.bg : '#ffffff') : t.text, baseline: 'middle' });
    hits.push({ id: it.id, label: it.label, rect: { x: cx, y, w, h } });
    cx += w + gap * k;
  });
  return hits;
}

/** Kleines Schild (Beschriftung mit Hof) an einem Gerät. */
export function tag(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, align: CanvasTextAlign = 'center', color?: string, size = 11): void {
  subText(g, text, x, y, { size, family: t.font, weight: 600, color: color ?? t.muted, align, halo: t.bg, haloWidth: 3 });
}

/** Beschriftung auf deckendem Schild (Schrift auf Fotos bleibt lesbar). */
export function plate(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, align: CanvasTextAlign = 'center', color?: string): void {
  g.save();
  g.font = `600 11px ${t.font}`;
  const w = g.measureText(text).width + 12;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w + 6 : x - 6;
  g.fillStyle = withAlpha(t.bg, 0.94);
  roundRect(g, x0, y - 9, w, 18, 5);
  g.fill();
  g.restore();
  subText(g, text, x, y, { size: 11, family: t.font, weight: 600, color: color ?? t.muted, align, baseline: 'middle' });
}
