/** Karten im Bild: Bühne mit zartem Raster, Textkarten mit farbigen Teilen. */
import { drawCard, roundRect, withAlpha, type Rect } from '../../../sim-core';

export interface Theme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
}

export interface Part {
  t: string;
  c?: string;
}

/** Eine Zeile: entweder aus farbigen Teilen (wird bei Bedarf verkleinert) oder Fließtext (bricht um). */
export interface Line {
  parts?: Part[];
  text?: string;
  color?: string;
  size: number;
  bold?: boolean;
  /** Schrift für Formelzeichen (kursiv) */
  math?: string;
}

/** Karte für die Zeichnung mit zartem Raster. */
export function stageCard(g: CanvasRenderingContext2D, r: Rect, theme: Theme): void {
  drawCard(g, r, theme);
  g.save();
  roundRect(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 11);
  g.clip();
  g.strokeStyle = withAlpha(theme.text, theme.dark ? 0.06 : 0.045);
  g.lineWidth = 1;
  g.beginPath();
  for (let x = r.x + 24; x < r.x + r.w; x += 24) {
    g.moveTo(Math.round(x) + 0.5, r.y);
    g.lineTo(Math.round(x) + 0.5, r.y + r.h);
  }
  for (let y = r.y + 24; y < r.y + r.h; y += 24) {
    g.moveTo(r.x, Math.round(y) + 0.5);
    g.lineTo(r.x + r.w, Math.round(y) + 0.5);
  }
  g.stroke();
  g.restore();
}

export function wrapText(g: CanvasRenderingContext2D, value: string, maxW: number, font: string): string[] {
  g.font = font;
  const out: string[] = [];
  let line = '';
  // „a · b“ nicht am Malpunkt trennen
  for (const w of value.replace(/ · /g, '\u00a0·\u00a0').split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

const PAD = 14;

interface Row {
  parts: Part[];
  font: string;
  color: string;
  h: number;
}

function layout(g: CanvasRenderingContext2D, lines: Line[], maxW: number, theme: Theme): Row[] {
  const rows: Row[] = [];
  for (const l of lines) {
    const font = (size: number) => (l.math ? `italic ${l.bold ? '600 ' : ''}${size}px ${l.math}` : `${l.bold ? '600 ' : ''}${size}px ${theme.font}`);
    const color = l.color ?? theme.text;
    if (l.parts) {
      let size = l.size;
      const width = () => {
        g.font = font(size);
        return l.parts!.reduce((s, p) => s + g.measureText(p.t).width, 0);
      };
      while (size > 12 && width() > maxW) size -= 1;
      rows.push({ parts: l.parts, font: font(size), color, h: size * 1.5 });
    } else {
      for (const t of wrapText(g, l.text ?? '', maxW, font(l.size))) rows.push({ parts: [{ t }], font: font(l.size), color, h: l.size * 1.4 });
    }
  }
  return rows;
}

/**
 * Textkarte in Inhaltshöhe (höchstens `r.h`); gibt die benutzte Höhe zurück.
 * `title` steht klein darüber.
 */
export function textCard(g: CanvasRenderingContext2D, r: Rect, theme: Theme, title: string, lines: Line[], accent?: string, fill = false, whole = false): number {
  const rows = layout(g, lines, r.w - 2 * PAD, theme);
  const head = title ? 22 : 0;
  const need = head + rows.reduce((s, row) => s + row.h, 0) + 2 * PAD - 4;
  // lieber gar keine Karte als eine mit abgeschnittenem Satz
  if (whole && need > r.h) return 0;
  const h = fill ? r.h : Math.min(r.h, need);
  drawCard(g, { ...r, h }, theme, accent);
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  let y = r.y + PAD - 2 + (fill ? Math.max(0, (h - need) / 2) : 0);
  if (title) {
    g.font = `600 12px ${theme.font}`;
    g.fillStyle = theme.muted;
    g.fillText(title, r.x + PAD, y + 8);
    y += head;
  }
  for (const row of rows) {
    if (y + row.h > r.y + h - 2) break;
    g.font = row.font;
    let x = r.x + PAD;
    for (const p of row.parts) {
      g.fillStyle = p.c ?? row.color;
      g.fillText(p.t, x, y + row.h / 2);
      x += g.measureText(p.t).width;
    }
    y += row.h;
  }
  return h;
}
