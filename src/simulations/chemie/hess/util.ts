/**
 * Hilfen der Zeichenteile: Rechtecke, Zahlen mit Einheit, Textumbruch,
 * Rechenkarte mit Zeilen und Knöpfe (Faktoren, Auswahl) auf der Zeichenfläche.
 */
import { drawCard, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import type { Localized } from './model';

export type Lang = 'de' | 'en';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const tr = (l: Localized, lang: Lang): string => l[lang];

export function inBox(b: Box, x: number, y: number, pad = 3): boolean {
  return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
}

export function inset(b: Box, d: number): Box {
  return {
    x: b.x + d,
    y: b.y + d,
    w: Math.max(0, b.w - 2 * d),
    h: Math.max(0, b.h - 2 * d),
  };
}

/** Box waagrecht teilen: Anteil `f` links, Rest rechts, `gap` dazwischen. */
export function splitX(b: Box, f: number, gap = 8): [Box, Box] {
  const w1 = (b.w - gap) * f;
  return [
    { x: b.x, y: b.y, w: w1, h: b.h },
    { x: b.x + w1 + gap, y: b.y, w: b.w - w1 - gap, h: b.h },
  ];
}

/** Box senkrecht teilen: Anteil `f` oben. */
export function splitY(b: Box, f: number, gap = 8): [Box, Box] {
  const h1 = (b.h - gap) * f;
  return [
    { x: b.x, y: b.y, w: b.w, h: h1 },
    { x: b.x, y: b.y + h1 + gap, w: b.w, h: b.h - h1 - gap },
  ];
}

/** Enthalpie mit Vorzeichen und Einheit: „−393,5 kJ/mol“. */
export function kj(v: number, lang: Lang, decimals = 1, unit = 'kJ/mol'): string {
  return `${formatNumber(v, lang, { decimals, fixed: true, signed: true })} ${unit}`;
}

/** Zahl ohne Vorzeichen-Zwang (echtes Minus, Dezimalkomma). */
export function num(v: number, lang: Lang, decimals = 1): string {
  return formatNumber(v, lang, { decimals, fixed: true });
}

/** Zerlegt Text in Zeilen, die in `maxW` passen (Wortgrenzen). */
export function wrap(g: CanvasRenderingContext2D, text: string, maxW: number, font: string): string[] {
  g.font = font;
  const words = text.split(' ');
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width <= maxW || !line) line = test;
    else {
      out.push(line);
      line = w;
    }
  }
  if (line) out.push(line);
  return out;
}

/** Zeile der Rechenkarte: optional eine kleine Überschrift, dann der Text. */
export interface Line {
  label?: string;
  text: string;
  color?: string;
  bold?: boolean;
  /** Wert verdecken (Aufgaben mit `_hide`). */
  hidden?: boolean;
  /** Kleiner, grauer Hinweis. */
  note?: boolean;
}

/**
 * Rechenkarte: Titel, dann Zeilen; die Schrift wird kleiner, bis alles passt.
 * Im schmalen Layout (`compact`) entfallen die kleinen Überschriften.
 * Gibt die benutzte Höhe zurück.
 */
export function drawPanel(g: CanvasRenderingContext2D, t: ChemTheme, r: Box, title: string, lines: readonly Line[], accent?: string, compact = false): number {
  if (r.w < 90 || r.h < 44) return 0;
  const textW = r.w - 24;
  let size = Math.max(11, Math.min(14, r.w / 28));
  type Row = { text: string; color: string; weight: number; small: boolean; li: number };
  let rows: Row[] = [];
  let short = compact;
  for (;;) {
    rows = [];
    for (const [li, l] of lines.entries()) {
      if (l.label && !short) rows.push({ text: l.label, color: t.muted, weight: 500, small: true, li });
      const body = l.hidden ? '?' : l.text;
      const font = `${l.bold ? 700 : 600} ${size}px ${t.font}`;
      for (const part of wrap(g, body, textW, font))
        rows.push({
          text: part,
          color: l.note ? t.muted : (l.color ?? t.text),
          weight: l.bold ? 700 : l.note ? 500 : 600,
          small: !!l.note,
          li,
        });
    }
    const need = 38 + rows.reduce((s, row) => s + (row.small ? size * 1.25 : size * 1.4), 0);
    if (need <= r.h) break;
    // Kleiner als 11 px geht nicht: Der Kern hebt kleinere Schrift auf 11 px an
    if (size <= 11) {
      // reicht der Platz auch klein nicht: Zwischenüberschriften weglassen
      if (short) break;
      short = true;
      size = Math.max(11, Math.min(14, r.w / 28));
      continue;
    }
    size -= 0.5;
  }
  // Passt es immer noch nicht, fallen zuerst die grauen Hinweise weg, dann ganze Zeilen von unten –
  // nie ein halber Absatz.
  const rowH = (row: Row) => (row.small ? size * 1.25 : size * 1.4);
  const total = () => 38 + rows.reduce((s, row) => s + rowH(row), 0);
  while (total() > r.h && rows.some((row) => row.small)) {
    const last = rows.map((row) => row.small).lastIndexOf(true);
    let first = last;
    while (first > 0 && rows[first - 1]!.small) first--;
    rows.splice(first, last - first + 1);
  }
  while (total() > r.h && rows.length > 1) {
    const li = rows[rows.length - 1]!.li;
    while (rows.length > 1 && rows[rows.length - 1]!.li === li) rows.pop();
  }
  const h = Math.min(r.h, total());
  drawCard(g, { x: r.x, y: r.y, w: r.w, h }, t, accent);
  subText(g, title, r.x + 12, r.y + 19, {
    size: Math.max(12.5, size + 1),
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  let y = r.y + 40;
  for (const row of rows) {
    if (y > r.y + h - 4) break;
    subText(g, row.text, r.x + 12, y, {
      size: row.small ? size - 1.5 : size,
      family: t.font,
      weight: row.weight,
      color: row.color,
      align: 'left',
      baseline: 'middle',
    });
    y += row.small ? size * 1.25 : size * 1.4;
  }
  return h;
}

/** Trefferfläche auf der Zeichenfläche (Antippen und Tastatur). */
export interface Hit {
  id: string;
  label: string;
  rect: Box;
}

/**
 * Reihe kleiner Knöpfe (z. B. Faktoren −2 … 2). Der gewählte ist gefüllt.
 * Gibt die Trefferflächen zurück; `id` jedes Knopfs ist `${prefix}:${value}`.
 */
export function drawChoiceRow(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  box: Box,
  prefix: string,
  items: readonly { value: string; label: string }[],
  selected: string,
  color: string,
  ariaPrefix: string,
): Hit[] {
  const hits: Hit[] = [];
  const n = items.length;
  const gap = 4;
  const w = Math.min(46, (box.w - gap * (n - 1)) / n);
  const h = Math.min(box.h, 28);
  const size = Math.max(10.5, Math.min(13, w * 0.36));
  items.forEach((it, i) => {
    const rect = { x: box.x + i * (w + gap), y: box.y + (box.h - h) / 2, w, h };
    const on = it.value === selected;
    roundRect(g, rect.x, rect.y, rect.w, rect.h, 7);
    g.fillStyle = on ? color : withAlpha(t.muted, t.dark ? 0.16 : 0.09);
    g.fill();
    if (!on) {
      g.strokeStyle = withAlpha(t.muted, 0.35);
      g.lineWidth = 1;
      g.stroke();
    }
    subText(g, it.label, rect.x + rect.w / 2, rect.y + rect.h / 2, {
      size,
      family: t.font,
      weight: on ? 700 : 600,
      color: on ? (t.dark ? '#0b1220' : '#ffffff') : t.text,
      align: 'center',
      baseline: 'middle',
    });
    hits.push({
      id: `${prefix}:${it.value}`,
      label: `${ariaPrefix} ${it.label}`,
      rect,
    });
  });
  return hits;
}

/** Kleines Schild mit Text (z. B. „Weg A“), gibt die Breite zurück. */
export function badge(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, color: string, size = 11.5, align: 'left' | 'center' | 'right' = 'left'): number {
  g.font = `700 ${size}px ${t.font}`;
  const w = g.measureText(text).width + size * 1.1;
  const h = size * 1.7;
  const x0 = align === 'left' ? x : align === 'center' ? x - w / 2 : x - w;
  roundRect(g, x0, y - h / 2, w, h, h / 2);
  g.fillStyle = withAlpha(color, t.dark ? 0.26 : 0.14);
  g.fill();
  subText(g, text, x0 + w / 2, y, {
    size,
    family: t.font,
    weight: 700,
    color,
    align: 'center',
    baseline: 'middle',
  });
  return w;
}

/** Durchgestrichener Text (gekürzte Teilchen). */
export function strikeText(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, size: number, color: string, strike: boolean): number {
  const w = subText(g, text, x, y, {
    size,
    family: t.font,
    weight: 600,
    color: strike ? withAlpha(color, 0.5) : color,
    align: 'left',
    baseline: 'middle',
  });
  if (strike) {
    g.strokeStyle = t.series[1]!;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - 1, y + size * 0.15);
    g.lineTo(x + w + 1, y - size * 0.25);
    g.stroke();
  }
  return w;
}
