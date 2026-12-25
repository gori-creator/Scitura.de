/** Ansicht „Üben“: Aufgabe mit Skizze und Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, paragraph, text, wrap, type View } from './common';
import { drawSketch } from './sketches';
import type { PolTask } from './tasks';
import { photos } from './tiles';

export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface QuizState {
  n: number;
  task: PolTask;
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
  const score = v.tr('quizScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('quizTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'quizBasic' : 'quizAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 30;
  y += paragraph(v, task.text[v.lang], x, y, full, { size: wide ? 16 : 14, weight: 500 }) + 8;
  if (task.choices) {
    y += paragraph(v, v.tr('quizHow'), x, y, full, { size: 12, color: v.th.muted }) + 4;
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], full - 58, 13);
      const h = Math.max(38, lines.length * 17 + 10);
      option(v, { x, y, w: full, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, task.unit ? v.tr('quizHowNum', { u: task.unit }) : v.tr('quizHowCount'), x, y, full, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('quizYour', { a: `${mine}${task.unit && !mine.includes(task.unit) ? `${task.unit === '°' ? '' : '\u00A0'}${task.unit}` : ''}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'quizOk' : bad ? 'quizNo' : 'quizBad'), x, y, full, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, full, { size: 13.5, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('quizAgain'), x, y, full, { size: 13, color: v.th.muted }) + 4;
  }
  // Skizze und Fotos zur Aufgabe füllen den Rest der Karte, senkrecht gemittelt
  const list = task.photos.map((key) => ({ key, caption: v.tr(`ph_${key}`) }));
  const free = c.y + c.h - 8 - y;
  if (free < 70) return;
  // Die Brillen-Skizze wäre nur eine Verdopplung des Fotos; sonst bekommen die Fotos mindestens 90 px
  const sh = task.sketch.type === 'glasses' ? 0 : Math.max(0, Math.min(wide ? 190 : 150, free * 0.5, free - 98));
  const ph = Math.min(wide ? 250 : 210, free - sh - 8);
  const top = y + Math.max(0, (free - sh - ph - 8) / 2);
  if (sh >= 60) drawSketch(v, { x, y: top, w: full, h: sh }, task.sketch);
  if (ph >= 56) photos(v, { x, y: top + sh + 8, w: full, h: ph }, list, 230);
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
