/** Ansicht „Üben“: Aufgabe mit Karte oder Tabelle, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import { drawMap } from './parts';
import type { Task, Verdict } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 26;
  const bottom = c.y + c.h - 8;
  const hasFigure = !!task.map || !!task.table;
  const sideW = wide ? Math.min(330, full * 0.42) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;

  const figure = (area: Rect) => {
    if (task.map) {
      const labels = showSolution(s) && task.map.points.length > 1 ? task.map.points.map((p) => (task.map!.centers.length > 1 ? nearest(p, task.map!.centers) : 0)) : null;
      drawMap(v, area, { points: task.map.points, labels, centers: task.map.centers, range: [0, task.map.domain, 0, task.map.domain], axes: ['x', 'y'], square: true });
    } else if (task.table) drawTable(v, area, s);
  };
  const tableH = task.table ? 24 * (task.table.rows.length + 1) : 0;
  if (wide) {
    const sx = c.x + c.w - 12 - sideW;
    const top = c.y + 34;
    if (hasFigure) {
      const h = task.map ? Math.min(sideW + 20, bottom - top) : tableH;
      figure({ x: sx, y: top, w: sideW, h });
      const rest = bottom - top - h - 8;
      if (rest > 90) drawTile(v, { x: sx, y: top + h + 8, w: sideW, h: Math.min(rest, 210) }, task.photo);
    } else drawTile(v, { x: sx, y: top, w: sideW, h: Math.min(260, bottom - top) }, task.photo);
  } else if (hasFigure) {
    const h = task.map ? Math.min(250, full) : tableH;
    figure({ x, y, w: full, h });
    y += h + 8;
  }

  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(44, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  // Schmal: Das Foto steht unten, wenn noch Platz ist
  if (!wide && bottom - y > 90) {
    const h = Math.min(190, bottom - y - 4);
    drawTile(v, { x, y: bottom - h, w: full, h }, task.photo);
  }
}

const nearest = (p: readonly number[], centers: readonly (readonly number[])[]): number => {
  const d = centers.map((c) => (p[0]! - c[0]!) ** 2 + (p[1]! - c[1]!) ** 2);
  return d.indexOf(Math.min(...d));
};

function drawTable(v: View, r: Rect, s: QuizState): void {
  const t = s.task.table!;
  const cw = r.w / t.head.length;
  const rowH = 24;
  box(v, { x: r.x, y: r.y, w: r.w, h: rowH * (t.rows.length + 1) });
  t.head.forEach((h, i) => line(v, h[v.lang], r.x + (i + 0.5) * cw, r.y + 17, cw - 6, { size: 12, weight: 700, color: v.th.muted, align: 'center' }));
  t.rows.forEach((row, k) => row.forEach((c, i) => line(v, c[v.lang], r.x + (i + 0.5) * cw, r.y + (k + 1) * rowH + 17, cw - 6, { size: 14, weight: i ? 600 : 400, align: 'center' })));
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
