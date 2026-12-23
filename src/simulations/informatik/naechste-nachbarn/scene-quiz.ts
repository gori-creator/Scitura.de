/** Ansicht „Üben“: Aufgabe mit Raster oder Tabelle, Antworten zum Antippen oder eine Zahl. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, mainColor, measure, okColor, paragraph, text, wrap, type View } from './common';
import { classColor, freeSpot, marker, queryMark, type Box } from './parts';
import type { Task, Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
/** Alltagsbild je Aufgabenart; bei Rechenaufgaben ohne Zeichnung. */
export const TASK_TILE: readonly ImageKey[] = ['lineal', 'stadtraster', 'obstschale', 'kartons', 'karteikasten', 'laptop', 'kinokarte', 'waage', 'messschieber', 'popcorn', 'obstschale', 'regal'];

/** Kleines Raster mit Punkten; die Beschriftungen weichen Punkten aus. */
function drawGrid(v: View, r: Rect, q: NonNullable<Task['grid']>): void {
  const g = v.g;
  const th = v.th;
  const side = Math.min(r.w - 26, r.h - 22);
  const p = { x: r.x + 22 + (r.w - 26 - side) / 2, y: r.y + 2, w: side, h: side };
  const px = (x: number) => p.x + (x / q.size) * p.w;
  const py = (y: number) => p.y + p.h - (y / q.size) * p.h;
  g.save();
  g.lineWidth = 1;
  for (let i = 0; i <= q.size; i++) {
    g.strokeStyle = withAlpha(th.text, i % 5 ? 0.1 : 0.22);
    g.beginPath();
    g.moveTo(px(i), p.y);
    g.lineTo(px(i), p.y + p.h);
    g.moveTo(p.x, py(i));
    g.lineTo(p.x + p.w, py(i));
    g.stroke();
  }
  g.restore();
  const step = side / q.size < 16 ? 4 : 2;
  for (let i = 0; i <= q.size; i += step) {
    text(v, String(i), px(i), p.y + p.h + 15, { size: 12, align: 'center', color: th.muted });
    if (i) text(v, String(i), p.x - 6, py(i), { size: 12, align: 'right', base: 'middle', color: th.muted });
  }
  const taken: Box[] = [{ x: px(q.query.x) - 13, y: py(q.query.y) - 13, w: 26, h: 26 }, ...q.points.map((n) => ({ x: px(n.x) - 7, y: py(n.y) - 7, w: 14, h: 14 }))];
  for (const n of q.points) {
    if (n.c === undefined) {
      g.save();
      g.fillStyle = mainColor(v);
      g.beginPath();
      g.arc(px(n.x), py(n.y), 5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    } else marker(v, n.c, px(n.x), py(n.y), 5);
    const box = freeSpot(px(n.x), py(n.y), measure(v, n.label, 13, 700) + 6, 16, taken, p, q.points.map((m) => [px(m.x), py(m.y)] as const));
    if (!box) continue;
    taken.push(box);
    g.save();
    g.fillStyle = withAlpha(th.bg, 0.9);
    g.fillRect(box.x, box.y, box.w, box.h);
    g.restore();
    text(v, n.label, box.x + box.w / 2, box.y + box.h / 2 + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
  }
  queryMark(v, px(q.query.x), py(q.query.y), 8);
}

function drawTable(v: View, r: Rect, t: NonNullable<Task['table']>): void {
  const g = v.g;
  const rowH = 24;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
  const cw = (r.w - 8) / t.heads.length;
  let headH = 0;
  t.heads.forEach((h, i) => {
    const lines = wrap(v, h[v.lang], cw - 6, 12, 700);
    headH = Math.max(headH, lines.length * 15);
    lines.forEach((ln, k) => text(v, ln, r.x + 4 + (i + 0.5) * cw, r.y + 17 + k * 15, { size: 12, weight: 700, align: 'center', color: v.th.muted }));
  });
  t.rows.forEach((row, k) =>
    row.forEach((c, i) => text(v, c[v.lang], r.x + 4 + (i + 0.5) * cw, r.y + headH + 12 + (k + 0.5) * rowH, { size: 13.5, weight: i ? 600 : 700, align: 'center', base: 'middle' })),
  );
}
const tableHeight = (t: NonNullable<Task['table']>): number => 16 + 30 + t.rows.length * 24;

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? mainColor(v) : classColor(v, 1);
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 24;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const bottom = c.y + c.h - 10;
  const figured = !!(task.grid || task.table);
  const fw = wide ? 320 : full;
  const figureH = task.grid ? (wide ? Math.min(360, bottom - c.y - 52) : 240) : task.table ? tableHeight(task.table) : 0;
  const w = wide ? full - fw - 18 : full;
  const side = wide ? x + w + 18 : x;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  const figure = (fr: Rect) => (task.grid ? drawGrid(v, fr, task.grid) : task.table && drawTable(v, fr, task.table));
  const tile = TASK_TILE[task.kind - 1]!;
  if (wide) {
    if (figured) figure({ x: side, y: c.y + 48, w: fw, h: figureH });
    else drawTile(v, { x: side, y: c.y + 48, w: fw, h: Math.min(340, bottom - c.y - 48) }, tile);
  } else if (figured) {
    figure({ x, y, w: full, h: figureH });
    y += figureH + 8;
  }
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const two = task.options.every((o) => o[v.lang].length < 12);
    const cols = two ? 2 : 1;
    const rowH = wide ? 46 : two ? 44 : 50;
    const ow = (w - (cols - 1) * 6) / cols;
    task.options.forEach((o, i) => drawOption(v, { x: x + (i % cols) * (ow + 6), y: y + Math.floor(i / cols) * (rowH + 6), w: ow, h: rowH }, o[v.lang], i, s, solution, accent));
    y += Math.ceil(task.options.length / cols) * (rowH + 6);
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 14, { size: 16, weight: 700 });
      y += 26;
    }
  }
  // Bei Aufgaben mit Zeichnung steht das Alltagsbild unter den Antworten, wenn Platz bleibt
  let end = bottom;
  const room = wide ? (figured ? bottom - y - 110 : 0) : bottom - y - 130;
  if (room > 70) {
    const h = Math.min(wide ? 250 : 160, room);
    drawTile(v, { x, y: bottom - h, w: wide ? Math.min(w, 360) : full, h }, tile);
    end -= h + 8;
  }
  if (s.verdict) drawVerdict(v, x, y + 2, w, end, s, solution);
}

function drawOption(v: View, rr: Rect, label: string, i: number, s: QuizState, solution: boolean, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = solution && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const g = v.g;
  g.save();
  roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
  g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
  g.lineWidth = selected || correct ? 2 : 1;
  g.setLineDash(wrong ? [5, 3] : []);
  g.stroke();
  g.restore();
  const mid = rr.y + rr.h / 2;
  text(v, `${i + 1}`, rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 54, size);
  if (lines.length > 2) {
    size = 12;
    lines = wrap(v, label, rr.w - 54, size).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: correct ? okColor(v) : badColor(v), align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}

function drawVerdict(v: View, x: number, y0: number, w: number, bottom: number, s: QuizState, solution: boolean): void {
  let y = y0;
  const { task, verdict } = s;
  const col = verdict === 'ok' ? okColor(v) : verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mark = verdict === 'ok' ? '✓ ' : verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 17)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
