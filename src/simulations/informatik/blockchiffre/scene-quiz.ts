/** Ansicht „Üben“: Aufgabe mit Bitfeld oder Tabelle, Antworten zum Antippen oder Eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import { grid, gridHeight, gridWidth, sboxHeight, sboxTable, table, tableHeight } from './parts';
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

const HOW = { hex4: 'qHowHex4', hex1: 'qHowHex1', bits4: 'qHowBits4', int: 'qHowInt', choice: 'qHow' } as const;

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = r.w >= 620;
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
  y += paragraph(v, task.question[v.lang], x, y, full, { size: wide ? 15 : 13.5, weight: 600 }) + 8;

  const f = task.figure;
  const sideW = wide && f?.kind !== 'sbox' ? Math.min(340, Math.round(full * 0.44)) : 0;
  const w = sideW ? full - sideW - 16 : full;
  const top = y;
  const figure = (fx: number, fy: number, fw: number): number => {
    if (!f) return 0;
    if (f.kind === 'sbox') {
      sboxTable(v, fx, fy, fw, new Set());
      return sboxHeight(fw);
    }
    if (f.kind === 'grid') {
      const cell = 32;
      grid(v, fx + (fw - gridWidth(cell)) / 2, fy, cell, f.value, { hex: false, marks: 'row', cols: true });
      return gridHeight(cell, false) + 17;
    }
    const widths = f.head.length === 3 ? [0.5, 0.7, 1.6] : fw < 400 ? [1.25, 1] : [1, 1];
    table(v, fx, fy, fw, f.head.map((h) => h[v.lang]), f.rows, { widths, mono: true, rowH: 24 });
    return tableHeight(f.rows.length, 24);
  };
  if (f && !sideW) y += figure(x, y, full) + 10;

  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, { size: 13 });
      const h = Math.max(44, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
    });
  } else {
    y += paragraph(v, v.tr(HOW[task.format]), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    const rr = { x, y, w: Math.min(w, 320), h: 40 };
    box(v, rr, { stroke: accent, width: 1.6, dash: mine ? [] : [5, 4] });
    line(v, v.tr('qYour', { a: mine || '…' }), x + 10, y + 26, rr.w - 20, { size: 15, weight: 700 });
    y += 48;
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13 }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  if (sideW) {
    const sx = c.x + c.w - 12 - sideW;
    let sy = top;
    if (f) sy += figure(sx, sy, sideW) + 10;
    if (bottom - sy > 90) drawTile(v, { x: sx, y: sy, w: sideW, h: Math.min(bottom - sy, 400) }, task.photo);
  } else if (bottom - y > 90) {
    const h = Math.min(210, bottom - y - 4);
    drawTile(v, { x, y: y + 4, w: full, h }, task.photo);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2.2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
