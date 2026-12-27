/** Ansicht „Grafik“: Baum, Koch-Kurve, Schneeflocke, Sierpinski-Dreieck aus dem gezeigten Programm. */
import { type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { drawFigure, lineCount, relativeLength, type Segment } from './model';
import { codeBox, footer, mainColor, panel, titleRow, type Message, type Tv } from './parts';
import type { Figure } from './programs';
import { drawTile, type ImageKey } from './tiles';

export interface FigureState {
  figure: Figure;
  depth: number;
  angle: number;
  factor: number;
  /** Anteil der gezeichneten Strecken in Prozent. */
  shown: number;
  color: 'tiefe' | 'teil';
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
const TILES: Record<string, readonly [ImageKey, string]> = { baum: ['winterbaum', 'gTree'], koch: ['farn', 'gFern'], flocke: ['eiskristall', 'gIce'], dreieck: ['romanesco', 'gRomanesco'] };

export function figureMessage(v: Tv, s: FigureState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const n = lineCount(s.figure.id, s.depth);
  if (s.shown < 100) return { text: v.tr(s.figure.id === 'baum' ? 'gDrawingTree' : 'gDrawing', { k: v.fmt.num(Math.floor((n * s.shown) / 100)), n: v.fmt.num(n) }), tone: 'info' };
  if (s.depth === 0) return { text: v.tr(s.figure.id === 'baum' ? 'gZeroTree' : 'gZero'), tone: 'info' };
  return { text: v.tr(s.figure.id === 'baum' ? 'gTreeSay' : 'gSay', { t: s.depth, n: v.fmt.num(n), q: s.figure.id === 'dreieck' ? 3 : 4 }), tone: 'info' };
}

export function drawFigureScene(v: View, r: Rect, s: FigureState): void {
  const wide = !v.compact;
  titleRow(v, `${s.figure.label[v.lang]}`, r.w, v.tr('gDepth', { t: s.depth }));
  const bottom = footer(v, r, figureMessage(v, s));
  const art: Rect = wide ? { x: 8, y: 34, w: 400, h: bottom - 34 } : { x: 8, y: 32, w: r.w - 16, h: 232 };
  panel(v, art);
  if (s.hidden) text(v, '?', art.x + art.w / 2, art.y + art.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  else drawSegments(v, { x: art.x + 14, y: art.y + 14, w: art.w - 28, h: art.h - 28 }, s);
  const source = s.figure.source(s.depth, s.angle, s.factor);
  if (wide) {
    const x = art.x + art.w + 14;
    const w = r.w - x - 8;
    const h = codeBox(v, { x, y: 34, w, maxH: 276 }, source);
    const y = 34 + h + 8;
    drawTable(v, { x, y, w: 196, h: bottom - y }, s);
    const [key, cap] = TILES[s.figure.id]!;
    drawTile(v, { x: x + 206, y, w: w - 206, h: bottom - y }, key, v.tr(cap));
    return;
  }
  const y = art.y + art.h + 8;
  const cw = Math.min(208, r.w - 16 - 128);
  codeBox(v, { x: 8, y, w: cw, maxH: bottom - y }, source);
  const x = 8 + cw + 8;
  drawTable(v, { x, y, w: r.w - 8 - x, h: 150 }, s);
  const [key] = TILES[s.figure.id]!;
  drawTile(v, { x, y: y + 158, w: r.w - 8 - x, h: Math.min(116, bottom - y - 158) }, key);
}

/** Tiefe, Zahl der Strecken und Gesamtlänge für die letzten Tiefen. */
function drawTable(v: View, r: Rect, s: FigureState): void {
  const rows = Math.max(2, Math.min(5, Math.floor((r.h - 34) / 18)));
  const from = Math.max(0, Math.min(s.depth - rows + 2, s.figure.maxDepth - rows + 1));
  const cols = v.compact ? [r.x + 8, r.x + r.w * 0.6, r.x + r.w] : [r.x + 24, r.x + r.w * 0.58, r.x + r.w - 4];
  text(v, v.compact ? 't' : v.tr('gColDepth'), cols[0]!, r.y + 12, { size: 12, weight: 600, align: 'center', color: v.th.muted });
  text(v, v.tr(s.figure.id === 'baum' ? 'gColBranches' : 'gColLines'), cols[1]!, r.y + 12, { size: 12, weight: 600, align: 'right', color: v.th.muted });
  text(v, v.tr('gColLength'), cols[2]!, r.y + 12, { size: 12, weight: 600, align: 'right', color: v.th.muted });
  // Verdeckte Aufgabe: Anfang als Starthilfe und die gesuchte Tiefe
  const list = Array.from({ length: rows }, (_, k) => (s.hidden ? (k === rows - 1 ? Math.max(k, s.depth) : k) : from + k));
  for (const [k, t] of list.entries()) {
    const y = r.y + 31 + k * 18;
    const on = t === s.depth;
    // Die ersten beiden Zeilen bleiben sichtbar
    const known = !s.hidden || t < Math.min(2, s.depth);
    const o = { size: 13, weight: on ? 700 : 400, color: on ? mainColor(v) : v.th.text } as const;
    text(v, `${on && !v.compact ? '▸ ' : ''}${t}`, cols[0]!, y, { ...o, align: 'center' });
    text(v, known ? v.fmt.num(lineCount(s.figure.id, t)) : '?', cols[1]!, y, { ...o, align: 'right' });
    text(v, known ? `${v.fmt.num(relativeLength(s.figure.id, t, s.factor), v.compact ? 1 : 2)} ℓ` : '?', cols[2]!, y, { ...o, align: 'right' });
  }
  const end = r.y + 31 + rows * 18;
  if (r.y + r.h - end > 12) paragraph(v, v.tr(s.figure.id === 'baum' ? 'gEllTree' : s.figure.id === 'koch' ? 'gEll' : 'gEllShape'), r.x, end - 8, r.w, { size: 12, color: v.th.muted, maxLines: 2 });
}

export function drawSegments(v: View, r: Rect, s: Omit<FigureState, 'hidden'>): void {
  const g = v.g;
  const { segments, box } = drawFigure(s.figure.id, s.depth, s.angle, s.factor);
  if (!segments.length) {
    text(v, v.tr('gNothing'), r.x + r.w / 2, r.y + r.h / 2, { size: 14, align: 'center', color: v.th.muted });
    return;
  }
  const scale = Math.min(r.w / Math.max(box.w, 1), r.h / Math.max(box.h, 1));
  const ox = r.x + (r.w - box.w * scale) / 2 - box.x * scale;
  const oy = r.y + (r.h + box.h * scale) / 2 + box.y * scale;
  const count = Math.ceil((segments.length * s.shown) / 100);
  const list = segments.slice(0, count);
  const colorOf = (q: Segment) => v.th.series[(s.color === 'teil' ? q.part : s.figure.id === 'baum' ? q.depth - 1 : 0) % v.th.series.length]!;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Je Farbe und Stärke ein Pfad: schnell auch bei tausenden Strecken
  const groups = new Map<string, Segment[]>();
  for (const q of list) {
    const width = s.figure.id === 'baum' ? Math.max(1, 8 * 0.72 ** (q.depth - 1)) : Math.max(1, 3 - s.depth * 0.35);
    const key = `${colorOf(q)}|${width}`;
    const l = groups.get(key);
    if (l) l.push(q);
    else groups.set(key, [q]);
  }
  for (const [key, l] of groups) {
    const cut = key.lastIndexOf('|');
    g.strokeStyle = key.slice(0, cut);
    g.lineWidth = Number(key.slice(cut + 1));
    g.beginPath();
    for (const q of l) {
      g.moveTo(ox + q.x1 * scale, oy - q.y1 * scale);
      g.lineTo(ox + q.x2 * scale, oy - q.y2 * scale);
    }
    g.stroke();
  }
  const tip = list[list.length - 1];
  if (s.shown < 100 && tip) {
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(ox + tip.x2 * scale, oy - tip.y2 * scale, 5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
