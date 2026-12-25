/** Ansicht „Üben“: Aufgabe mit Skizze, Antworten zum Antippen oder Zahl, passende Fotos. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, measure, paragraph, text, wrap, type View } from './common';
import { drawSketch } from './sketches';
import type { PowerTask } from './tasks';
import { photos } from './tiles';

export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface QuizState {
  n: number;
  task: PowerTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen, nie im Aufgabenmodus. */
export const showSolution = (s: { verdict: Verdict | null; tries: number; veiled: boolean }): boolean =>
  !s.veiled && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  box(v, c, { stroke: accent, width: 1.5 });
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('quizScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  const head = `${v.tr('quizTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'quizBasic' : 'quizAdvanced')}`;
  text(v, head, x, y + 16, { size: v.compact ? 14 : 16, weight: 700, color: accent });
  if (!v.compact && measure(v, head, 16, 700) + measure(v, score, 12.5) + 24 < full) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 30;
  y += paragraph(v, task.text[v.lang], x, y, full, { size: v.compact ? 14 : 16, weight: 500 }) + 8;
  if (task.choices) {
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], full - 58, 13);
      const h = Math.max(36, lines.length * 17 + 10);
      option(v, { x, y, w: full, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, task.unit ? v.tr('quizHowNum', { u: task.unit }) : v.tr('quizHowCount'), x, y, full, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('quizYour', { a: `${mine}${task.unit && !mine.includes(task.unit) ? `\u00a0${task.unit}` : ''}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'quizOk' : bad ? 'quizNo' : 'quizBad'), x, y, full, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    const show = showSolution({ verdict: s.verdict, tries: s.tries, veiled: v.veiled });
    if (show) y += paragraph(v, task.solution[v.lang], x, y, full, { size: 13.5, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('quizAgain'), x, y, full, { size: 13, color: v.th.muted }) + 4;
  }
  // Skizze und Fotos füllen den Rest der Karte
  const free = c.y + c.h - 8 - y - 6;
  const list = task.photos.map((key) => ({ key, caption: v.tr(`ph_${key}`) }));
  if (task.sketch === 'frage') {
    // Denkfragen: die Fotos nutzen den ganzen Rest der Karte
    photos(v, { x, y: y + 6, w: full, h: free }, list, 300);
    return;
  }
  if (!v.compact && full > 520) {
    const sw = Math.round(full * 0.56);
    const h = Math.min(free, Math.round(sw * 0.9));
    const top = y + 6 + (free - h) / 2;
    drawSketch(v, { x, y: top, w: sw, h }, task);
    photos(v, { x: x + sw + 8, y: top, w: full - sw - 8, h }, list, 300);
  } else if (free >= 260) {
    const sh = Math.min(Math.round(free * 0.55), Math.round(full * 0.68));
    drawSketch(v, { x, y: y + 6, w: full, h: sh }, task);
    photos(v, { x, y: y + 12 + sh, w: full, h: free - sh - 6 }, list, 260);
  } else drawSketch(v, { x, y: y + 6, w: full, h: free }, task);
}

function option(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution({ verdict: s.verdict, tries: s.tries, veiled: v.veiled }) && i + 1 === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
