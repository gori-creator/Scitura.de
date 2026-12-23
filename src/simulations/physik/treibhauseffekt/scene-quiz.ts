/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { airColor, box, card, extraColor, line, paragraph, text, wrap, type View } from './common';
import type { Task, Verdict } from './tasks';
import { drawTile, photos } from './tiles';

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
  const accent = task.level === 'basic' ? airColor(v) : extraColor(v);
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
  y += 28;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.min(250, full * 0.34) : 0;
  const w = wide ? full - sideW - 16 : full;
  if (wide) drawTile(v, { x: c.x + c.w - 12 - sideW, y: c.y + 40, w: sideW, h: 180 }, task.photo);
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 16 : 14, weight: 500 }) + 10;

  if (task.options) {
    y += paragraph(v, v.tr('qHow'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(wide ? 46 : 42, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum', { u: task.unit ?? '' }), x, y, w, { size: 13, color: v.th.muted }) + 8;
    const mine = s.answer.trim();
    box(v, { x, y, w: Math.min(w, 260), h: 40 }, { stroke: withAlpha(accent, 0.8), width: 1.6 });
    line(v, mine ? v.tr('qYour', { a: mine, u: task.unit ?? '' }) : v.tr('qEmpty'), x + 10, y + 25, Math.min(w, 260) - 20, { size: 15, weight: 700 });
    y += 48;
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13 }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  if (wide) {
    const from = Math.max(y + 8, c.y + 232);
    photos(v, x, from, full, bottom, task.more.map((key) => ({ key })), 240);
  } else if (bottom - y > 230) {
    const h = Math.min(150, (bottom - y - 12) / 2);
    photos(v, x, bottom - 2 * h - 8, full, bottom - h - 8, [{ key: task.photo }, { key: task.more[0]! }], h);
    photos(v, x, bottom - h, full, bottom, [{ key: task.more[1]! }, { key: task.more[2]! }], h);
  } else if (bottom - y > 80) {
    const h = Math.min(170, bottom - y - 4);
    drawTile(v, { x, y: bottom - h, w: full, h }, task.photo);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
