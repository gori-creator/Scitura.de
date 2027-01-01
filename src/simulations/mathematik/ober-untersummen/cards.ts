/**
 * Karten neben dem Graphen: Werte der Summen als Kacheln, ein kleines Diagramm
 * „Verlauf über n“ und eine Textkarte (Zufluss). Verdeckte Ergebnisse
 * erscheinen als „?“ bzw. ohne Kurven.
 */
import { drawCard, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measureRich, rich, richFit } from '../../../sim-core/math';

export interface CardTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  grid: string;
  font: string;
}

export interface Tile {
  label: string;
  /** null = verdeckt */
  value: string | null;
  color: string;
  /** Deckkraft des Farbfelds wie die Rechtecke im Graphen; ohne Angabe ein Strich. */
  swatch?: number;
}

/** Kacheln in zwei Spalten; gibt die untere Kante zurück. */
export function drawTiles(g: CanvasRenderingContext2D, theme: CardTheme, col: Rect, tiles: Tile[], hidden: string): number {
  const gap = 8;
  const tw = (col.w - gap) / 2;
  const th = 58;
  tiles.forEach((tile, i) => {
    const r = { x: col.x + (i % 2) * (tw + gap), y: col.y + Math.floor(i / 2) * (th + gap), w: tw, h: th };
    drawCard(g, r, theme, tile.color);
    g.save();
    if (tile.swatch !== undefined) {
      g.fillStyle = withAlpha(tile.color, tile.swatch);
      g.strokeStyle = tile.color;
      g.lineWidth = 1.4;
      roundRect(g, r.x + 10, r.y + 10, 11, 11, 2);
      g.fill();
      g.stroke();
    } else {
      g.fillStyle = tile.color;
      g.beginPath();
      g.arc(r.x + 15.5, r.y + 15.5, 4.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    richFit(g, tile.label, r.x + 27, r.y + 16, { size: 12.5, family: theme.font, weight: 650, color: theme.muted }, r.w - 34, 11);
    richFit(g, tile.value ?? hidden, r.x + 10, r.y + 40, { size: tile.value === null ? 13 : 20, family: theme.font, weight: 800, color: tile.value === null ? theme.muted : theme.text }, r.w - 20, 12);
  });
  return col.y + Math.ceil(tiles.length / 2) * (th + gap) - gap;
}

export interface Series {
  label: string;
  color: string;
  values: number[];
}

export interface Chart {
  title: string;
  /** Streifenzahlen (aufsteigend) zu den Werten. */
  ns: number[];
  current: number;
  series: Series[];
  /** Exakter Wert als gestrichelte Linie. */
  exact: { label: string; value: number } | null;
  note: string;
  /** Text statt der Kurven, wenn alles verdeckt ist. */
  veiled: string | null;
  fmt: (v: number) => string;
}

function wrap(g: CanvasRenderingContext2D, text: string, width: number, size: number, family: string): string[] {
  const st = { size, family, color: '' };
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measureRich(g, next, st) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawChart(g: CanvasRenderingContext2D, theme: CardTheme, r: Rect, c: Chart): void {
  drawCard(g, r, theme, c.series[0]!.color);
  const pad = 12;
  const inner = r.w - 2 * pad;
  richFit(g, c.title, r.x + pad, r.y + 17, { size: 13.5, family: theme.font, weight: 750, color: theme.text }, inner);
  if (c.veiled !== null) {
    wrap(g, c.veiled, inner, 12.5, theme.font).forEach((line, i) => rich(g, line, r.x + pad, r.y + 42 + i * 18, { size: 12.5, family: theme.font, color: theme.muted }));
    return;
  }
  // Legende
  let lx = r.x + pad;
  const items = [...c.series.map((s) => ({ label: s.label, color: s.color, dash: false })), ...(c.exact ? [{ label: c.exact.label, color: theme.text, dash: true }] : [])];
  for (const item of items) {
    g.save();
    g.strokeStyle = item.color;
    g.lineWidth = 3;
    if (item.dash) g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(lx, r.y + 36);
    g.lineTo(lx + 14, r.y + 36);
    g.stroke();
    g.restore();
    lx += 19 + rich(g, item.label, lx + 19, r.y + 36, { size: 12, family: theme.font, weight: 600, color: theme.muted }) + 14;
  }
  let note = wrap(g, c.note, inner, 12, theme.font);
  if (r.h - 52 - 22 - note.length * 17 < 70) note = [];
  const all = [...c.series.flatMap((s) => s.values), ...(c.exact ? [c.exact.value] : [])];
  const dataMin = Math.min(...all);
  const dataMax = Math.max(...all);
  let min = dataMin;
  let max = dataMax;
  const span = max - min || Math.abs(max) || 1;
  min -= span * 0.08;
  max += span * 0.08;
  g.font = `500 11.5px ${theme.font}`;
  const yl = [c.fmt(dataMax), c.fmt(dataMin)];
  const left = r.x + pad + Math.max(...yl.map((s) => g.measureText(s).width)) + 6;
  const right = r.x + r.w - pad - 6;
  const top = r.y + 52;
  const bottom = r.y + r.h - 24 - note.length * 17;
  if (bottom - top < 30) return;
  const top2 = Math.log2(c.ns[c.ns.length - 1]!) || 1;
  const X = (n: number) => left + (Math.log2(n) / top2) * (right - left);
  const Y = (v: number) => bottom - ((v - min) / (max - min)) * (bottom - top);
  g.save();
  g.strokeStyle = theme.grid;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  // aktuelles n
  g.strokeStyle = withAlpha(theme.text, 0.3);
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(X(c.current), top);
  g.lineTo(X(c.current), bottom);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = theme.muted;
  g.textBaseline = 'middle';
  g.textAlign = 'right';
  g.fillText(yl[0]!, left - 5, Y(dataMax));
  if (Y(dataMin) - Y(dataMax) > 14) g.fillText(yl[1]!, left - 5, Y(dataMin));
  g.textAlign = 'center';
  for (const n of [1, 4, 16, 64]) g.fillText(String(n), X(n), bottom + 12);
  g.textAlign = 'right';
  g.fillText('n', right + 4, bottom + 12);
  if (c.exact) {
    g.strokeStyle = theme.text;
    g.lineWidth = 1.5;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(left, Y(c.exact.value));
    g.lineTo(right, Y(c.exact.value));
    g.stroke();
    g.setLineDash([]);
  }
  for (const s of c.series) {
    g.strokeStyle = s.color;
    g.fillStyle = s.color;
    g.lineWidth = 2.2;
    g.beginPath();
    s.values.forEach((v, i) => (i ? g.lineTo(X(c.ns[i]!), Y(v)) : g.moveTo(X(c.ns[i]!), Y(v))));
    g.stroke();
    s.values.forEach((v, i) => {
      g.beginPath();
      g.arc(X(c.ns[i]!), Y(v), c.ns[i] === c.current ? 4.5 : 2.2, 0, Math.PI * 2);
      g.fill();
    });
  }
  g.restore();
  note.forEach((line, i) => rich(g, line, r.x + pad, r.y + r.h - 8 - (note.length - i - 0.5) * 17, { size: 12, family: theme.font, color: theme.muted }));
}

export interface Line {
  text: string;
  color?: string;
  muted?: boolean;
  big?: boolean;
}

/** Karte mit Überschrift und Textzeilen; Höhe nach Inhalt (höchstens `r.h`). */
export function drawTextCard(g: CanvasRenderingContext2D, theme: CardTheme, r: Rect, title: string, accent: string, lines: Line[]): void {
  const pad = 12;
  const inner = r.w - 2 * pad;
  let size = 14;
  const layout = () =>
    lines.flatMap((l) => {
      const sz = l.big ? size + 3 : size;
      return wrap(g, l.text, inner, sz, theme.font).map((text, i) => ({ ...l, text, sz, first: i === 0 }));
    });
  let rows = layout();
  const height = () => 34 + rows.reduce((s, l) => s + l.sz * 1.5 + (l.first ? 2 : 0), 0) + 8;
  while (height() > r.h && size > 12) {
    size -= 0.5;
    rows = layout();
  }
  drawCard(g, { ...r, h: Math.min(r.h, height()) }, theme, accent);
  richFit(g, title, r.x + pad, r.y + 18, { size: 13.5, family: theme.font, weight: 750, color: theme.text }, inner);
  let y = r.y + 34;
  for (const l of rows) {
    const h = l.sz * 1.5 + (l.first ? 2 : 0);
    if (y + h > r.y + r.h) break;
    rich(g, l.text, r.x + pad, y + h / 2, { size: l.sz, family: theme.font, weight: l.big ? 800 : 500, color: l.color ?? (l.muted ? theme.muted : theme.text) });
    y += h;
  }
}
