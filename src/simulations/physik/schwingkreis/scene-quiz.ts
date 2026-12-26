/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, paragraph, text, wrap, type View } from './common';
import type { LcTask } from './tasks';
import { drawTile, photos } from './tiles';

export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface QuizState {
  n: number;
  task: LcTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  /** Aufgabenmodus: keine Lösung zeigen. */
  veiled: boolean;
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen, nie im Aufgabenmodus. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries' | 'veiled'>): boolean =>
  !s.veiled && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  box(v, c, { stroke: accent, width: 1.5 });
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
  const sideW = wide ? Math.min(300, full * 0.38) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.text[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  if (task.choices) {
    y += paragraph(v, v.tr('qHow'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(38, lines.length * 17 + 10);
      option(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum', { u: task.unit }), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine}${mine.includes(task.unit) ? '' : ` ${task.unit}`}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qBad'), x, y, w, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  if (wide) {
    drawTile(v, { x: c.x + c.w - 12 - sideW, y: c.y + 40, w: sideW, h: 190 }, task.photo, v.tr(`ph_${task.photo}`));
    const top = Math.max(y + 6, c.y + 240);
    const h = Math.min(290, bottom - top);
    photos(v, { x, y: top + Math.max(0, (bottom - top - h) / 2), w: full, h }, task.extra.map((key) => ({ key, caption: v.tr(`ph_${key}`) })), 260);
  } else if (bottom - y > 62) {
    // Am Handy bleibt bei kurzen Aufgaben viel Höhe: dann zwei Fotoreihen
    const list = [task.photo, ...task.extra].map((key) => ({ key, caption: v.tr(`ph_${key}`) }));
    const two = bottom - y - 4 >= 300;
    const h = two ? Math.min(200, (bottom - y - 12) / 2) : Math.min(230, bottom - y - 4);
    photos(v, { x, y: y + 4, w: full, h }, list.slice(0, 2), 180);
    if (two) photos(v, { x, y: y + h + 12, w: full, h }, list.slice(2), 180);
  }
}

function option(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i + 1 === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
