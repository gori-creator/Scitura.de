/** Ansicht „Üben“: Aufgabe mit Zeichnung, Antworten zum Antippen oder eine Zahl. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import { leafCount, miniTree, type MiniNode } from './model';
import { drawBoard } from './scene-ttt';
import type { Figure, Task, Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';
import { drawTree, type DrawNode } from './tree-draw';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
/** Alltagsbild je Aufgabenart. */
export const TASK_TILE: readonly ImageKey[] = ['streichhoelzer', 'muenzen', 'xobrett', 'spielsteine', 'weggabelung', 'wuerfel', 'spielsteine', 'pokal', 'weggabelung', 'sanduhr', 'notizblock', 'schachbrett'];

function quizTree(n: MiniNode): DrawNode {
  return {
    id: n.path || 'r',
    label: n.leaf !== null ? String(n.leaf) : '?',
    thick: n.leaf === null,
    dashed: n.leaf === null && n.depth % 2 === 1,
    children: n.children.map(quizTree),
  };
}
function drawFigure(v: View, r: Rect, f: NonNullable<Figure>): void {
  const g = v.g;
  if (f.type === 'board') drawBoard(v, r, f.board, { numbers: true });
  else if (f.type === 'tree') drawTree(v, r, quizTree(miniTree(f.width, f.depth, f.leaves)));
  else {
    const per = Math.max(1, Math.min(f.n, Math.floor(r.w / 22)));
    const rows = Math.ceil(f.n / per);
    const cw = Math.min(34, r.w / per);
    const rh = Math.min(70, r.h / rows);
    for (let i = 0; i < f.n; i++) {
      const x = r.x + (r.w - cw * per) / 2 + (i % per) * cw + cw / 2;
      const y = r.y + Math.floor(i / per) * rh + 4;
      g.save();
      roundRect(g, x - 3, y + 6, 6, rh - 14, 3);
      g.fillStyle = withAlpha(v.th.series[3]!, 0.55);
      g.fill();
      g.beginPath();
      g.arc(x, y + 6, 5, 0, Math.PI * 2);
      g.fillStyle = badColor(v);
      g.fill();
      g.restore();
    }
  }
}
function figureHeight(f: Figure, w: number, compact: boolean): number {
  if (!f) return 0;
  if (f.type === 'board') return Math.min(w, compact ? 210 : 300);
  if (f.type === 'tree') return compact ? Math.min(300, leafCount(f.width, f.depth) * 30 + 10) : (f.depth + 1) * 74;
  const per = Math.max(1, Math.floor(w / 22));
  return Math.ceil(f.n / per) * (compact ? 50 : 70);
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? mainColor(v) : badColor(v);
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
  const fw = wide ? Math.min(360, full * 0.42) : full;
  const w = wide ? full - fw - 18 : full;
  const side = wide ? x + w + 18 : x;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 9 }) + 8;
  const tile = TASK_TILE[task.kind - 1]!;
  const figH = figureHeight(task.figure, fw, v.compact);
  if (wide) {
    if (task.figure) {
      drawFigure(v, { x: side, y: c.y + 48, w: fw, h: Math.min(figH, bottom - c.y - 48) }, task.figure);
      const room = bottom - (c.y + 48 + figH) - 10;
      if (room > 80) drawTile(v, { x: side, y: bottom - Math.min(220, room), w: fw, h: Math.min(220, room) }, tile);
    } else drawTile(v, { x: side, y: c.y + 48, w: fw, h: Math.min(340, bottom - c.y - 48) }, tile);
  } else if (task.figure) {
    drawFigure(v, { x, y, w: full, h: figH }, task.figure);
    y += figH + 8;
  }
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const two = task.options.every((o) => o[v.lang].length < 20);
    const cols = two ? (task.options.length === 3 && !wide ? 1 : task.options.length) : 1;
    const rowH = wide ? 46 : two ? 44 : 52;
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
  let end = bottom;
  // Schmal: das Alltagsbild steht unter den Antworten, wenn Platz bleibt
  const room = wide ? 0 : bottom - y - (s.verdict ? 130 : 8);
  if (room > 80) {
    const h = Math.min(170, room);
    drawTile(v, { x, y: bottom - h, w: full, h }, tile);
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
  text(v, `${i + 1}`, rr.x + 14, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 50, size);
  if (lines.length > 2) {
    size = 12;
    lines = wrap(v, label, rr.w - 50, size).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 28, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle' }));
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
