/**
 * Karten neben der Bühne: Überschrift mit farbigem Punkt und Textzeilen, die
 * Formeln mit echten Hochzahlen setzen. Die Kartenhöhe richtet sich nach dem
 * Inhalt; reicht der Platz nicht, wird erst die Schrift kleiner, dann fallen
 * entbehrliche Karten weg.
 */
import { drawCard, type Rect } from '../../../sim-core';
import { measureRich, rich } from '../../../sim-core/math';

export interface Row {
  text: string;
  color?: string;
  muted?: boolean;
  bold?: boolean;
  /** Größere Schrift (Formel, Ergebnis). */
  big?: boolean;
  /** Zusätzlicher Abstand davor. */
  gap?: number;
}

export interface Card {
  title: string;
  color: string;
  rows: Row[];
  /** Darf wegfallen, wenn der Platz nicht reicht. */
  optional?: boolean;
}

interface CardTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
}

interface Line {
  text: string;
  x: number;
  h: number;
  size: number;
  gap: number;
  row: Row;
}

/** Leerzeichen in „^(…)“ schützen, damit eine Hochzahl nicht umbricht. */
const protect = (s: string) => s.replace(/\^\([^()]*(\([^()]*\))?[^()]*\)/g, (m) => m.replace(/ /g, '\u00a0'));

function layoutRows(g: CanvasRenderingContext2D, theme: CardTheme, rows: Row[], width: number, size: number): Line[] {
  const out: Line[] = [];
  for (const row of rows) {
    const sz = row.big ? size + 3 : size;
    const h = Math.round(sz * 1.55);
    const st = { size: sz, family: theme.font, weight: row.bold || row.big ? 700 : 500, color: '' };
    let cur = '';
    let first = true;
    const push = () => {
      out.push({ text: cur, x: first ? 0 : 10, h, size: sz, row, gap: first ? (row.gap ?? 0) : 0 });
      first = false;
      cur = '';
    };
    for (const word of protect(row.text).split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      if (!cur || measureRich(g, next, st) <= width - (first ? 0 : 10)) cur = next;
      else {
        push();
        cur = word;
      }
    }
    if (cur) push();
  }
  return out;
}

const PAD = 12;
const HEAD = 26;
const GAP = 8;

/** Alle Karten zu einer (Handy): Überschriften werden zu fetten Zeilen. */
const merge = (list: Card[]): Card => ({
  title: list[0]!.title,
  color: list[0]!.color,
  rows: list.flatMap((c, i) => (i ? [{ text: c.title, bold: true, color: c.color, gap: 6 }, ...c.rows] : c.rows)),
});

/**
 * Zeichnet die Karten untereinander in die Spalte `col`. `compact` fasst sie zu
 * einer Karte zusammen; entbehrliche Teile bleiben nur, wenn sie hineinpassen.
 */
export function drawCards(g: CanvasRenderingContext2D, theme: CardTheme, col: Rect, cards: Card[], compact = false, maxSize = 14.5): void {
  const inner = col.w - 2 * PAD;
  let list = cards.filter((c) => c.rows.length);
  if (compact && list.length > 1) {
    const all = merge(list);
    const height = layoutRows(g, theme, all.rows, inner, 12).reduce((s, l) => s + l.h + l.gap, 0) + 2 * PAD + HEAD - 4;
    list = [height <= col.h ? all : merge(list.filter((c) => !c.optional))];
  }
  let size = maxSize;
  const measure = () =>
    list.map((card) => {
      const lines = layoutRows(g, theme, card.rows, inner, size);
      return { card, lines, h: PAD + HEAD + lines.reduce((s, l) => s + l.h + l.gap, 0) + PAD - 4 };
    });
  let boxes = measure();
  const total = () => boxes.reduce((s, b) => s + b.h, 0) + GAP * (boxes.length - 1);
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
    const r = { x: col.x, y, w: col.w, h: b.h };
    drawCard(g, r, theme, b.card.color);
    const ty = y + PAD + 7;
    g.fillStyle = b.card.color;
    g.beginPath();
    g.arc(r.x + PAD + 4.5, ty, 4.5, 0, Math.PI * 2);
    g.fill();
    g.font = `750 13.5px ${theme.font}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillStyle = theme.text;
    g.fillText(b.card.title, r.x + PAD + 15, ty, inner - 15);
    let ly = y + PAD + HEAD - 4;
    for (const l of b.lines) {
      ly += l.gap;
      const color = l.row.color ?? (l.row.muted ? theme.muted : theme.text);
      rich(g, l.text, r.x + PAD + l.x, ly + l.h / 2 + 1, { size: l.size, family: theme.font, weight: l.row.bold || l.row.big ? 700 : 500, color });
      ly += l.h;
    }
    y += b.h + GAP;
  }
}
