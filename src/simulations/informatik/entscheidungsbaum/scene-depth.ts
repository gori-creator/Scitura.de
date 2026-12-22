/** Ansicht „Zu tief?“: Flächen des Baums im Diagramm, daneben die Fehler je Tiefe bei Trainings- und Testdaten. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { treePredict } from '../../../sim-core/info';
import { measure, paragraph, text, type View } from './common';
import type { DataItem, DataSet } from './datasets';
import { bestDepth, DEEPEST, regions, type DepthRow } from './model';
import { badColor, banner, classColor, legend, mainColor, marker, titleRow, type Message, type Tv } from './scene-parts';

export type Shown = 'beide' | 'train' | 'test';
export interface DepthState {
  rows: readonly DepthRow[];
  depth: number;
  show: Shown;
  hidden: boolean;
}

/** Bereich des Diagramms in mm. */
const AREA = { x0: 54, x1: 92, y0: 50, y1: 110 };

export function depthMessage(v: Tv, s: DepthState): Message {
  const r = s.rows[s.depth]!;
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const best = bestDepth(s.rows);
  const vars = { d: s.depth, a: r.train, b: r.test, best };
  if (s.depth === best) return { text: v.tr('oBest', vars), tone: 'ok' };
  if (r.test > s.rows[best]!.test && s.depth > best) return { text: v.tr('oOver', vars), tone: 'no' };
  if (s.depth < best) return { text: v.tr('oUnder', vars), tone: 'info' };
  return { text: v.tr('oSame', vars), tone: 'info' };
}

export function drawDepth(v: View, r: Rect, ds: DataSet, s: DepthState): void {
  titleRow(v, v.tr('oTitle', { d: s.depth }), r.w, v.compact ? '' : v.tr('oQuestions', { n: s.rows[s.depth]!.questions }));
  const m = depthMessage(v, s);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const h = r.h - bh - 50;
    legend(v, ds, 8, 42);
    drawKey(v, r.w - 340, 42);
    drawScatter(v, { x: 8, y: 56, w: 404, h: h - 24 }, ds, s);
    drawErrors(v, { x: 430, y: 56, w: r.w - 438, h: h - 24 }, s);
    return;
  }
  legend(v, ds, 8, 36);
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  const y0 = r.h - bh - 14;
  const chartH = 196;
  drawErrors(v, { x: 4, y: y0 - chartH, w: r.w - 6, h: chartH }, s);
  drawKey(v, 8, y0 - chartH - 10);
  drawScatter(v, { x: 6, y: 48, w: r.w - 12, h: y0 - chartH - 26 - 48 }, ds, s);
}

/** Legende: gefüllt = Training, hohl = Test, Ring = falsch. */
function drawKey(v: View, x: number, y: number): void {
  const items: [string, () => void][] = [
    [v.tr('oTrain'), () => marker(v, 0, 0, 0, 4.5)],
    [v.tr('oTest'), () => marker(v, 0, 0, 0, 4.5, { hollow: true })],
    [v.tr('oWrong'), () => ring(v, 0, 0, 7)],
  ];
  let cx = x;
  for (const [label, draw] of items) {
    v.g.save();
    v.g.translate(cx + 8, y);
    draw();
    v.g.restore();
    text(v, label, cx + 20, y + 0.5, { size: 12, base: 'middle' });
    cx += 20 + measure(v, label, 12) + 14;
  }
}
function ring(v: View, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = badColor(v);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

function drawScatter(v: View, r: Rect, ds: DataSet, s: DepthState): void {
  const g = v.g;
  const th = v.th;
  const p: Rect = { x: r.x + 34, y: r.y + 16, w: r.w - 40, h: r.h - 52 };
  const px = (x: number) => p.x + ((x - AREA.x0) / (AREA.x1 - AREA.x0)) * p.w;
  const py = (y: number) => p.y + (1 - (y - AREA.y0) / (AREA.y1 - AREA.y0)) * p.h;
  const { tree } = s.rows[s.depth]!;
  if (!s.hidden)
    for (const q of regions(tree, AREA)) {
      const b = { x: px(q.x0), y: py(q.y1), w: px(q.x1) - px(q.x0), h: py(q.y0) - py(q.y1) };
      g.save();
      g.fillStyle = withAlpha(classColor(v, q.label), th.dark ? 0.2 : 0.13);
      g.fillRect(b.x, b.y, b.w, b.h);
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 1;
      g.strokeRect(b.x, b.y, b.w, b.h);
      g.restore();
    }
  g.save();
  g.strokeStyle = th.muted;
  g.lineWidth = 1.2;
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.restore();
  for (let x = 60; x <= 90; x += 10) text(v, String(x), px(x), p.y + p.h + 15, { size: 11.5, align: 'center', color: th.muted });
  for (let y = 60; y <= 110; y += 10) text(v, String(y), p.x - 5, py(y) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
  const [a, b] = ds.features;
  text(v, `${a!.ask[v.lang]} (${a!.unit}) →`, p.x + p.w, p.y + p.h + 31, { size: 12, weight: 600, align: 'right', color: th.muted });
  text(v, `↑ ${b!.ask[v.lang]} (${b!.unit})`, r.x + 2, r.y + 10, { size: 12, weight: 600, color: th.muted });
  const dots = (rows: readonly DataItem[], hollow: boolean) => {
    for (const row of rows) {
      const x = px(row.x[0]!);
      const y = py(row.x[1]!);
      marker(v, row.label, x, y, 3.8, { hollow });
      if (!s.hidden && treePredict(tree, row.x) !== row.label) ring(v, x, y, 7.5);
    }
  };
  if (s.show !== 'test') dots(ds.train, false);
  if (s.show !== 'train') dots(ds.test, true);
}

/** Fehler je Tiefe: Trainingsdaten durchgezogen mit Punkten, Testdaten gestrichelt mit Quadraten. */
function drawErrors(v: View, r: Rect, s: DepthState): void {
  const g = v.g;
  const th = v.th;
  const p: Rect = { x: r.x + 24, y: r.y + 24, w: r.w - 26, h: r.h - 62 };
  const cw = p.w / (DEEPEST + 1);
  const top = 20;
  const x = (d: number) => p.x + (d + 0.5) * cw;
  const y = (e: number) => p.y + (1 - e / top) * p.h;
  text(v, v.tr('oErrors'), r.x, r.y + 12, { size: 12.5, weight: 700, color: th.muted });
  g.save();
  g.fillStyle = withAlpha(mainColor(v), th.dark ? 0.24 : 0.12);
  roundRect(g, p.x + s.depth * cw, p.y - 6, cw, p.h + 28, 6);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.14);
  for (let e = 0; e <= top; e += 5) {
    g.beginPath();
    g.moveTo(p.x, y(e));
    g.lineTo(p.x + p.w, y(e));
    g.stroke();
  }
  g.restore();
  for (let e = 0; e <= top; e += 5) text(v, String(e), p.x - 5, y(e) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
  for (let d = 0; d <= DEEPEST; d++) {
    text(v, String(d), x(d), p.y + p.h + 19, { size: 12.5, weight: d === s.depth ? 700 : 400, align: 'center' });
    v.hit(`depth-${d}`, { x: p.x + d * cw - 1, y: p.y - 6, w: cw + 2, h: p.h + 28 }, v.tr('oDepth', { d }));
  }
  text(v, v.tr('oAxis'), p.x + p.w, p.y + p.h + 36, { size: 12, weight: 600, align: 'right', color: th.muted });
  if (s.hidden) {
    g.save();
    g.fillStyle = withAlpha(th.bg, 0.9);
    g.fillRect(p.x + 4, p.y + p.h / 2 - 24, p.w - 8, 50);
    g.restore();
    paragraph(v, v.tr('guess'), p.x + 10, p.y + p.h / 2 - 20, p.w - 20, { size: 13, color: th.muted, maxLines: 3 });
    return;
  }
  const line = (key: 'train' | 'test', color: string, dash: number[]) => {
    g.save();
    g.beginPath();
    s.rows.forEach((row, d) => (d ? g.lineTo(x(d), y(row[key])) : g.moveTo(x(d), y(row[key]))));
    g.strokeStyle = color;
    g.lineWidth = 2.5;
    g.setLineDash(dash);
    g.stroke();
    g.setLineDash([]);
    s.rows.forEach((row, d) => {
      g.beginPath();
      if (key === 'train') g.arc(x(d), y(row[key]), 4.5, 0, Math.PI * 2);
      else g.rect(x(d) - 4.5, y(row[key]) - 4.5, 9, 9);
      g.fillStyle = key === 'train' ? color : th.bg;
      g.fill();
      g.lineWidth = 2;
      g.stroke();
    });
    g.restore();
  };
  line('train', mainColor(v), []);
  line('test', badColor(v), [7, 4]);
  // Beschriftung im freien Feld oben rechts
  const lx = p.x + p.w * 0.42;
  [
    ['oTrainLine', mainColor(v), []],
    ['oTestLine', badColor(v), [7, 4]],
  ].forEach(([key, color, dash], i) => {
    const ly = p.y + 14 + i * 19;
    g.save();
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx + 26, ly);
    g.strokeStyle = color as string;
    g.lineWidth = 2.5;
    g.setLineDash(dash as number[]);
    g.stroke();
    g.restore();
    text(v, v.tr(key as string), lx + 32, ly + 0.5, { size: 12.5, weight: 600, base: 'middle' });
  });
}
