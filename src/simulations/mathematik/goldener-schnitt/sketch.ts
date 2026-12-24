/**
 * Skizzen zu den Aufgaben: zeigen die gegebenen Größen, nie die Lösung.
 * Sie füllen den freien Platz unter der Frage.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, line, polygon, text, type View } from './common';
import { pentagon, type Pt } from './model';
import { drawPicture, CAPTIONS } from './tiles';
import type { Sketch } from './tasks';

/** Zahlen in den Beschriftungen stehen mit Komma; auf Englisch mit Punkt. */
const inLanguage = (s: Sketch, lang: string): Sketch => (lang === 'en' ? (Object.fromEntries(Object.entries(s).map(([k, x]) => [k, typeof x === 'string' ? x.replace(/(\d),(\d)/g, '$1.$2') : x])) as unknown as Sketch) : s);

export function drawSketch(v: View, r: Rect, sketch: Sketch): void {
  if (r.h < 46 || r.w < 120) return;
  const s = inLanguage(sketch, v.lang);
  switch (s.kind) {
    case 'segment':
      return segment(v, r, s);
    case 'rect':
      return rectangle(v, r, s);
    case 'pentagon':
      return penta(v, r, s);
    case 'sequence':
      return sequence(v, r, s.cells);
    case 'triangle':
      return triangle(v, r, s);
    case 'circle':
      return circle(v, r, s);
    default: {
      const h = Math.min(r.h - 4, 300);
      drawPicture(v, { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h: h - 18 }, s.image);
      text(v, CAPTIONS[s.image][v.lang], r.x + r.w / 2, r.y + (r.h - h) / 2 + h - 4, { size: 12.5, color: v.th.muted, align: 'center' });
    }
  }
}

function segment(v: View, r: Rect, s: Extract<Sketch, { kind: 'segment' }>): void {
  const th = v.th;
  const y = r.y + r.h / 2;
  const x0 = r.x + 14;
  const x1 = r.x + r.w - 14;
  const x = x0 + (x1 - x0) * s.share;
  const half = Math.max(5, Math.min(22, r.h * 0.12));
  const bar = (a: number, b: number, col: string) => polygon(v, [[a, y - half], [b, y - half], [b, y + half], [a, y + half]], { fill: withAlpha(col, 0.35), stroke: col, width: 2.5 });
  bar(x0, x, th.series[0]!);
  bar(x, x1, th.series[3]!);
  line(v, [x, y - half - 9], [x, y + half + 9], th.text, 2.5);
  const size = half > 14 ? 18 : 15;
  text(v, s.major, (x0 + x) / 2, y - half - 10, { size, weight: 700, align: 'center', color: th.series[0]! });
  text(v, s.minor, (x + x1) / 2, y - half - 10, { size, weight: 700, align: 'center', color: th.series[3]! });
  if (s.whole && r.h / 2 > half + 40) {
    const ym = y + half + 18;
    line(v, [x0, ym], [x1, ym], th.text, 1.2);
    line(v, [x0, ym - 5], [x0, ym + 5], th.text, 1.2);
    line(v, [x1, ym - 5], [x1, ym + 5], th.text, 1.2);
    text(v, s.whole, (x0 + x1) / 2, ym + 20, { size, weight: 700, align: 'center' });
  }
}

function rectangle(v: View, r: Rect, s: Extract<Sketch, { kind: 'rect' }>): void {
  const th = v.th;
  const maxW = r.w - 96;
  const maxH = r.h - 36;
  if (maxH < 30) return;
  const w = Math.min(maxW, maxH * s.ratio, 420);
  const h = w / s.ratio;
  const x = r.x + (r.w - w) / 2 - 20;
  const y = r.y + (r.h - h) / 2 + 8;
  polygon(v, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { fill: withAlpha(th.series[0]!, 0.18), stroke: th.series[0]!, width: 2.5 });
  if (s.golden && w > 90) {
    line(v, [x + h, y], [x + h, y + h], th.series[3]!, 1.6, [6, 4]);
  }
  text(v, s.long, x + w / 2, y - 7, { size: 15, weight: 700, align: 'center' });
  text(v, s.short, x + w + 8, y + h / 2 + 5, { size: 15, weight: 700 });
}

function penta(v: View, r: Rect, s: Extract<Sketch, { kind: 'pentagon' }>): void {
  const th = v.th;
  const R = Math.min((r.w - 90) / 1.91, (r.h - 30) / 1.81, 140);
  if (R < 24) return;
  const p = pentagon(R);
  const cx = r.x + r.w / 2;
  const cy = r.y + (r.h - 1.81 * R) / 2 + R;
  const P = ([x, y]: Pt): [number, number] => [cx + x, cy + y];
  polygon(v, p.v.map(P), { stroke: th.text, width: 2, fill: withAlpha(th.series[0]!, 0.08) });
  line(v, P(p.v[1]!), P(p.v[4]!), th.series[2]!, 3.5);
  line(v, P(p.v[1]!), P(p.v[2]!), th.series[1]!, 5);
  const side = P([(p.v[1]![0] + p.v[2]![0]) / 2, (p.v[1]![1] + p.v[2]![1]) / 2]);
  chip(v, `a = ${s.side}`, side[0] + 40, side[1] + 6, { color: th.series[1]!, size: 14 });
  const dia = P([0, (p.v[1]![1] + p.v[4]![1]) / 2]);
  chip(v, `d = ${s.diagonal}`, dia[0], dia[1] - 14, { color: th.series[2]!, size: 14 });
}

function sequence(v: View, r: Rect, cells: readonly string[]): void {
  const th = v.th;
  const gap = 6;
  const perRow = Math.max(3, Math.min(cells.length, Math.floor((r.w + gap) / 46)));
  const rows = Math.ceil(cells.length / perRow);
  const cw = Math.min(70, (r.w - (perRow - 1) * gap) / perRow);
  const ch = Math.min(56, Math.max(26, (r.h - (rows - 1) * gap) / rows));
  const top = r.y + (r.h - rows * ch - (rows - 1) * gap) / 2;
  cells.forEach((c, i) => {
    const inRow = Math.min(perRow, cells.length - Math.floor(i / perRow) * perRow);
    const x = r.x + (r.w - (inRow * cw + (inRow - 1) * gap)) / 2 + (i % perRow) * (cw + gap);
    const y = top + Math.floor(i / perRow) * (ch + gap);
    const open = c === '?';
    v.g.save();
    v.g.fillStyle = withAlpha(th.series[open ? 1 : 0]!, open ? 0.25 : 0.14);
    v.g.strokeStyle = th.series[open ? 1 : 0]!;
    v.g.lineWidth = 1.5;
    v.g.fillRect(x, y, cw, ch);
    v.g.strokeRect(x, y, cw, ch);
    v.g.restore();
    text(v, c, x + cw / 2, y + ch / 2 + 1, { size: Math.min(20, ch * 0.45), weight: 700, align: 'center', base: 'middle' });
  });
}

function triangle(v: View, r: Rect, s: Extract<Sketch, { kind: 'triangle' }>): void {
  const th = v.th;
  const w = Math.min(r.w - 130, (r.h - 44) * 2, 420);
  if (w < 60) return;
  const h = w / 2;
  const x = r.x + (r.w - w) / 2 - 30;
  const y = r.y + (r.h - h) / 2 + h - 4;
  polygon(v, [[x, y], [x + w, y], [x + w, y - h]], { fill: withAlpha(th.series[0]!, 0.14), stroke: th.text, width: 2 });
  line(v, [x, y], [x + w, y - h], th.series[1]!, 3);
  line(v, [x + w - 12, y], [x + w - 12, y - 12], th.muted, 1.2);
  line(v, [x + w - 12, y - 12], [x + w, y - 12], th.muted, 1.2);
  text(v, 'A', x - 15, y + 6, { size: 14, weight: 700 });
  text(v, 'B', x + w + 6, y + 14, { size: 14, weight: 700 });
  text(v, 'C', x + w + 6, y - h + 4, { size: 14, weight: 700 });
  text(v, `AB = ${s.ab}`, x + w / 2, y + 20, { size: 14, weight: 700, align: 'center' });
  text(v, `BC = ${s.bc}`, x + w + 8, y - h / 2 + 4, { size: 13, weight: 700 });
  chip(v, `AC = ${s.ac}`, x + w / 2 - 14, y - h / 2 - 16, { size: 14, color: th.series[1]! });
}

function circle(v: View, r: Rect, s: Extract<Sketch, { kind: 'circle' }>): void {
  const th = v.th;
  const R = Math.min((r.h - 24) / 2, (r.w - 120) / 2, 130);
  if (R < 20) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const cut = -Math.PI / 2 + (137.5 * Math.PI) / 180;
  const sector = (from: number, to: number, col: string) => {
    v.g.beginPath();
    v.g.moveTo(cx, cy);
    v.g.arc(cx, cy, R, from, to);
    v.g.closePath();
    v.g.fillStyle = withAlpha(col, 0.35);
    v.g.fill();
    v.g.strokeStyle = th.text;
    v.g.lineWidth = 1.5;
    v.g.stroke();
  };
  sector(-Math.PI / 2, cut, th.series[1]!);
  sector(cut, (3 * Math.PI) / 2, th.series[0]!);
  const mid = (a: number, b: number) => [cx + (R + 24) * Math.cos((a + b) / 2), cy + (R + 24) * Math.sin((a + b) / 2)] as const;
  const [ax, ay] = mid(-Math.PI / 2, cut);
  const [bx, by] = mid(cut, (3 * Math.PI) / 2);
  chip(v, s.small || v.say('klein', 'small'), ax, ay, { size: 14 });
  chip(v, s.large || v.say('groß', 'large'), bx, by, { size: 14 });
}
