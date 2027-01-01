/**
 * Karten neben Zeichnung oder Koordinatensystem: Aufteilung der Bühne (Bild links,
 * Karten rechts; am Handy Bild oben, Karten darunter) und Karten mit Überschrift
 * (farbiger Punkt), Textzeilen und eigener Zeichnung. Die Kartenhöhe richtet sich
 * nach dem Inhalt.
 */
import { drawCard, roundRect, subText, type Rect } from '../index';

export interface Row {
  text: string;
  /** Vorangestellte Bezeichnung (gedämpft), Folgezeilen werden eingerückt. */
  label?: string;
  color?: string;
  muted?: boolean;
  bold?: boolean;
  /** Größere Schrift (Funktionsterm, Ergebnis). */
  big?: boolean;
  /** Zusätzlicher Abstand davor. */
  gap?: number;
  /** Farbmarke vor der Zeile (Bezug zum Bild). */
  dot?: string;
}

export interface Card {
  title: string;
  color: string;
  rows?: Row[];
  /** Eigene Zeichnung unter den Zeilen. */
  figure?: { height: (width: number) => number; paint: (r: Rect) => void };
  /** Darf wegfallen, wenn der Platz nicht reicht. */
  optional?: boolean;
  /** Karte füllt die ganze Höhe der Spalte (gleich hohe Karten in einer Reihe). */
  fill?: boolean;
}

interface CardTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
}

/** Ab dieser Form stehen die Karten rechts neben dem Graphen. */
export const isWide = (w: number, h: number): boolean => w >= 640 || w >= h * 1.3;

export function splitLayout(w: number, h: number, narrowPlot = 0.55): { wide: boolean; plot: Rect; col: Rect } {
  if (!isWide(w, h)) {
    const ph = Math.round(h * narrowPlot);
    return { wide: false, plot: { x: 0, y: 0, w, h: ph }, col: { x: 4, y: ph + 8, w: w - 8, h: h - ph - 12 } };
  }
  const colW = Math.round(Math.min(380, Math.max(236, w * 0.36)));
  return { wide: true, plot: { x: 0, y: 0, w: w - colW - 4, h }, col: { x: w - colW, y: 6, w: colW - 6, h: h - 12 } };
}

interface Line {
  label: string;
  text: string;
  x: number;
  h: number;
  size: number;
  row: Row;
  gap: number;
  first: boolean;
}

const bare = (s: string) => s.replace(/_\{?/g, '').replace(/\}/g, '');

function layoutRows(g: CanvasRenderingContext2D, theme: CardTheme, rows: Row[], width: number, size: number): Line[] {
  const out: Line[] = [];
  for (const row of rows) {
    const sz = row.big ? size + 2 : size;
    const h = Math.round(sz * 1.42);
    const font = `${row.bold || row.big ? 700 : 500} ${sz}px ${theme.font}`;
    let label = row.label ?? '';
    g.font = `600 ${sz}px ${theme.font}`;
    let indent = label ? g.measureText(`${label} `).width : 0;
    const mark = row.dot ? 15 : 0;
    g.font = font;
    let cur = '';
    let first = true;
    const push = () => {
      // Eine zusammengeschützte Rechnung, die nicht passt, wird kleiner statt umzubrechen
      const room = width - mark - (first ? indent : Math.min(indent, 14));
      const wide = g.measureText(bare(cur)).width;
      const fit = wide > room && wide > 0 ? Math.max(10, (sz * room) / wide) : sz;
      out.push({ label: first ? label : '', text: cur, x: mark + (first ? 0 : Math.min(indent, 14)), h, size: fit, row, gap: first ? (row.gap ?? 0) : 0, first });
      first = false;
      cur = '';
    };
    for (const word of row.text.split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      const room = width - mark - (first ? indent : Math.min(indent, 14));
      if (g.measureText(bare(next)).width <= room) cur = next;
      else if (cur) {
        push();
        cur = word;
      } else if (first && label) {
        // Schon das erste Wort passt nicht neben die Bezeichnung: eigene Zeile
        out.push({ label, text: '', x: mark, h, size: sz, row, gap: row.gap ?? 0, first: true });
        first = false;
        label = '';
        indent = 14;
        cur = word;
      } else cur = word;
    }
    if (cur) push();
  }
  return out;
}

const PAD = 12;
const HEAD = 26;
const GAP = 8;

/** Zeichnet die Karten untereinander in die Spalte `col`; gibt die untere Kante zurück. */
export function drawCards(g: CanvasRenderingContext2D, theme: CardTheme, col: Rect, cards: Card[], maxSize = 14): number {
  const inner = col.w - 2 * PAD;
  let list = cards;
  let size = maxSize;
  const measure = () =>
    list.map((card) => {
      const lines = layoutRows(g, theme, card.rows ?? [], inner, size);
      const textH = lines.reduce((s, l) => s + l.h + l.gap, 0);
      const figH = card.figure ? card.figure.height(inner) : 0;
      return { card, lines, textH, figH, h: PAD + HEAD + textH + (figH ? figH + (textH ? 6 : 0) : 0) + PAD - 4 };
    });
  let boxes = measure();
  const total = () => boxes.reduce((s, b) => s + b.h, 0) + GAP * (boxes.length - 1);
  // Erst die Schrift verkleinern (bis 12 px), dann entbehrliche Karten weglassen
  while (total() > col.h && size > 12) {
    size -= 0.5;
    boxes = measure();
  }
  while (total() > col.h && list.some((c) => c.optional)) {
    const drop = [...list].reverse().find((c) => c.optional)!;
    list = list.filter((c) => c !== drop);
    boxes = measure();
  }
  let y = col.y;
  for (const b of boxes) {
    const r = { x: col.x, y, w: col.w, h: b.card.fill ? col.h : b.h };
    drawCard(g, r, theme, b.card.color);
    const ty = y + PAD + 7;
    g.fillStyle = b.card.color;
    g.beginPath();
    g.arc(r.x + PAD + 4.5, ty, 4.5, 0, Math.PI * 2);
    g.fill();
    let tsz = 13.5;
    g.font = `750 ${tsz}px ${theme.font}`;
    while (g.measureText(b.card.title).width > inner - 15 && tsz > 12) g.font = `750 ${(tsz -= 0.5)}px ${theme.font}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillStyle = theme.text;
    g.fillText(b.card.title, r.x + PAD + 15, ty);
    let ly = y + PAD + HEAD - 4;
    for (const l of b.lines) {
      ly += l.gap;
      const cy = ly + l.h / 2;
      let x = r.x + PAD + l.x;
      if (l.row.dot && l.first) {
        g.fillStyle = l.row.dot;
        roundRect(g, r.x + PAD, cy - 4.5, 9, 9, 2);
        g.fill();
      }
      if (l.label) {
        g.font = `600 ${l.size}px ${theme.font}`;
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillStyle = theme.muted;
        g.fillText(l.label, x, cy);
        x += g.measureText(`${l.label} `).width;
      }
      if (l.text) {
        const color = l.row.color ?? (l.row.muted ? theme.muted : theme.text);
        subText(g, l.text, x, cy, { size: l.size, family: theme.font, weight: l.row.bold || l.row.big ? 700 : 500, color, align: 'left' });
      }
      ly += l.h;
    }
    if (b.card.figure) b.card.figure.paint({ x: r.x + PAD, y: ly + (b.textH ? 6 : 0), w: inner, h: b.figH });
    y += b.h + GAP;
  }
  return y - GAP;
}

/** Leerzeichen schützen, damit z. B. „(1 | 3)“ nicht getrennt wird. */
export const keep = (s: string): string => s.replace(/ /g, '\u00a0');
