/** Ansicht „Rechteck und Spirale“: Quadrate abschneiden und Formate vergleichen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, footer, line, polygon, text, titleRow, veilCard, panel, type Base, type Message, type Txt, type View, L } from './common';
import { aspect, cutSquares, logSpiral, RATIOS, type Cutting, type RatioId, type Square } from './model';
import { drawTiles, type ImageKey } from './tiles';

export type SpiralKind = 'keine' | 'bogen' | 'log' | 'beide';

export interface RectState {
  ratio: RatioId;
  depth: number;
  spiral: SpiralKind;
}

export const RECT_NAMES: Record<RatioId, Txt> = {
  gold: L('Goldenes Rechteck (φ : 1)', 'Golden rectangle (φ : 1)'),
  a4: L('DIN A4 (297 : 210)', 'A4 paper (297 : 210)'),
  v169: L('Breitbild 16 : 9', 'Widescreen 16 : 9'),
  v43: L('Bildschirm 4 : 3', 'Screen 4 : 3'),
  v32: L('Foto 3 : 2', 'Photo 3 : 2'),
};

export const RECT_TILES: Record<RatioId, [ImageKey, ImageKey]> = {
  gold: ['nautilus', 'rahmen'],
  a4: ['a4', 'karopapier'],
  v169: ['fernseher', 'handy'],
  v43: ['monitor', 'kamera'],
  v32: ['kamera', 'rahmen'],
};

export const rectData = (s: RectState): Cutting => cutSquares(RATIOS[s.ratio].w, RATIOS[s.ratio].h, s.depth);

export function rectMessage(b: Base, s: RectState): Message {
  if (b.veiled) return { text: b.say('Schneide Quadrate ab und beobachte, welche Form übrig bleibt.', 'Cut off squares and watch what shape is left.'), tone: 'info' };
  const c = rectData(s);
  if (s.ratio === 'gold') return { text: b.say('Nach jedem Quadrat bleibt wieder ein goldenes Rechteck. Das hört nie auf.', 'After each square a golden rectangle is left again. This never ends.'), tone: 'ok' };
  if (c.done) return { text: b.say('Hier geht der Schnitt auf: Irgendwann bleibt nichts mehr übrig. Beim goldenen Rechteck passiert das nie.', 'Here the cutting finishes: eventually nothing is left. With the golden rectangle that never happens.'), tone: 'no' };
  if (s.ratio === 'a4') return { text: b.say('DIN A4 ist kein goldenes Rechteck: Der Rest hat eine andere Form. A4 hat etwa das Verhältnis √2.', 'A4 is not a golden rectangle: the remainder has a different shape. A4 has a ratio of about √2.'), tone: 'no' };
  return { text: b.say('Der Rest hat eine andere Form als das Ausgangsrechteck.', 'The remainder has a different shape from the original rectangle.'), tone: 'info' };
}

export function rectResult(b: Base, s: RectState): string {
  const c = rectData(s);
  const list = c.ratios.slice(0, 6).map((x) => b.fmt.fixed(x, 3)).join('; ');
  return b.say(`Verhältnis lang : kurz (Ausgang, dann Reste): ${list}`, `Ratio long : short (start, then remainders): ${list}`);
}

export function drawRectangle(v: View, r: Rect, s: RectState): void {
  const bottom = footer(v, r, rectMessage(v, s));
  titleRow(v, RECT_NAMES[s.ratio][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, RECT_TILES[s.ratio]);
  const m = a.main;
  const sideH = stripBands(v, m.w, rectData(s).ratios.length) * (v.compact ? 40 : 66) + 8;
  drawFigure(v, { x: m.x, y: m.y, w: m.w, h: m.h - sideH - 8 }, s);
  const side: Rect = { x: m.x, y: m.y + m.h - sideH, w: m.w, h: sideH };
  drawRatios(v, side, s);
}

function drawRatios(v: View, r: Rect, s: RectState): void {
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const c = rectData(s);
  strip(v, r, c.ratios.map((_, i) => (i === 0 ? v.say('Start', 'start') : String(i))), c.ratios.map((x) => v.fmt.fixed(x, 3)));
}

const stripBands = (v: View, width: number, count: number): number => Math.max(1, Math.ceil(count / Math.max(1, Math.floor((width - (v.compact ? 90 : 104)) / (v.compact ? 40 : 48)))));

/** Liegende Tabelle: eine Spalte je Schnitt, die letzte ist hervorgehoben; schmal in zwei Zeilen. */
function strip(v: View, r: Rect, cuts: string[], values: string[]): void {
  panel(v, r, 0.035);
  const headW = v.compact ? 82 : 96;
  const bands = stripBands(v, r.w, cuts.length);
  const per = Math.ceil(cuts.length / bands);
  const bh = (r.h - 8) / bands;
  const cw = Math.min(58, (r.w - headW - 8) / per);
  for (let b = 0; b < bands; b++) {
    const y = r.y + 4 + b * bh;
    text(v, v.say('Schnitt', 'cut'), r.x + 8, y + bh / 2 - 6, { size: 12.5, weight: 700 });
    text(v, v.say('lang : kurz', 'long : short'), r.x + 8, y + bh / 2 + 13, { size: 12.5, weight: 700 });
    for (let i = b * per; i < Math.min(cuts.length, (b + 1) * per); i++) {
      const x = r.x + headW + (i - b * per) * cw;
      if (i === cuts.length - 1) {
        v.g.fillStyle = withAlpha(v.th.series[1]!, 0.2);
        v.g.fillRect(x + 1, y + 2, cw - 2, bh - 4);
      }
      text(v, cuts[i]!, x + cw / 2, y + bh / 2 - 6, { size: 12, align: 'center', color: v.th.muted });
      text(v, values[i]!, x + cw / 2, y + bh / 2 + 13, { size: 12.5, weight: 600, align: 'center' });
    }
  }
}

function drawFigure(v: View, r: Rect, s: RectState): void {
  const th = v.th;
  const { w, h } = RATIOS[s.ratio];
  const q = aspect(w, h);
  const legend = s.spiral === 'beide' || s.spiral === 'log' ? 24 : 0;
  const bw = Math.min(r.w - 48, (r.h - 26 - legend) * q);
  const scale = bw / w;
  if (bw < 60) return;
  const bh = h * scale;
  const ox = r.x + (r.w - bw) / 2;
  const oy = r.y + (r.h - legend - bh) / 2 + 8;
  const P = (x: number, y: number): [number, number] => [ox + x * scale, oy + y * scale];
  const c = rectData(s);
  const colors = [th.series[0]!, th.series[3]!, th.series[2]!, th.series[4]!];
  c.squares.forEach((sq, i) => {
    const pts = [P(sq.x, sq.y), P(sq.x + sq.s, sq.y), P(sq.x + sq.s, sq.y + sq.s), P(sq.x, sq.y + sq.s)];
    polygon(v, pts, { fill: withAlpha(colors[i % 4]!, 0.2), stroke: colors[i % 4]!, width: 1.5 });
    if (sq.s * scale > 34 && !(s.spiral !== 'keine')) chip(v, String(i + 1), ...P(sq.x + sq.s / 2, sq.y + sq.s / 2), { size: 13 });
  });
  polygon(v, [P(0, 0), P(w, 0), P(w, h), P(0, h)], { stroke: th.text, width: 2.5 });
  const showArc = s.spiral === 'bogen' || s.spiral === 'beide';
  const showLog = (s.spiral === 'log' || s.spiral === 'beide') && s.ratio === 'gold';
  if (showArc) for (const sq of c.squares) drawArc(v, sq, P, scale, th.series[1]!);
  if (showLog) {
    const pts = logSpiral()
      .points(Math.min(3, s.depth / 4 + 0.001), 24)
      .map(([x, y]) => P(x, y));
    v.g.save();
    v.g.strokeStyle = th.text;
    v.g.lineWidth = 1.6;
    v.g.setLineDash([5, 3]);
    v.g.beginPath();
    pts.forEach(([x, y], i) => (i ? v.g.lineTo(x, y) : v.g.moveTo(x, y)));
    v.g.stroke();
    v.g.restore();
  }
  if (legend) {
    const y = r.y + r.h - 8;
    const x = r.x + 4;
    if (showArc) {
      line(v, [x, y - 4], [x + 22, y - 4], th.series[1]!, 2.5);
      text(v, v.say('Viertelkreise', 'quarter circles'), x + 28, y, { size: 12.5 });
    }
    if (showLog) {
      const x2 = x + (showArc ? 130 : 0);
      line(v, [x2, y - 4], [x2 + 22, y - 4], th.text, 1.6, [5, 3]);
      text(v, v.say('goldene Spirale', 'golden spiral'), x2 + 28, y, { size: 12.5 });
    } else if (s.ratio !== 'gold') text(v, v.say('Keine goldene Spirale', 'No golden spiral'), x + (showArc ? 130 : 0), y, { size: 12.5, color: th.muted });
  }
  // Maße außen am Rechteck
  const label = s.ratio === 'gold' ? ['φ', '1'] : s.ratio === 'a4' ? ['297 mm', '210 mm'] : s.ratio === 'v169' ? ['16', '9'] : s.ratio === 'v43' ? ['4', '3'] : ['3', '2'];
  text(v, label[0]!, ox + bw / 2, oy - 6, { size: 13, weight: 700, align: 'center' });
  v.g.save();
  v.g.translate(ox - 8, oy + bh / 2);
  v.g.rotate(-Math.PI / 2);
  if (ox - r.x > 18) text(v, label[1]!, 0, 0, { size: 13, weight: 700, align: 'center' });
  v.g.restore();
}

function drawArc(v: View, sq: Square, P: (x: number, y: number) => [number, number], scale: number, color: string): void {
  const [cx, cy] = P(sq.cx, sq.cy);
  v.g.save();
  v.g.strokeStyle = color;
  v.g.lineWidth = 2.5;
  v.g.beginPath();
  v.g.arc(cx, cy, sq.s * scale, sq.from, sq.to, sq.to < sq.from);
  v.g.stroke();
  v.g.restore();
}

