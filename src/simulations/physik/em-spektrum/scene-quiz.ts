/** Ansicht „Üben“: Aufgabe, Antworten zum Antippen oder Zahl eintragen, Skizze und Fotos. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, line, paragraph, say, text, wrap, type View } from './common';
import { drawSketch } from './sketch';
import type { SpecTask } from './tasks';
import { caption, drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: SpecTask;
  answer: string;
  /** null = noch nicht geprüft */
  verdict: boolean | null;
  invalid: boolean;
  tries: number;
  score: { right: number; all: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === true || (s.verdict === false && s.tries >= 2);

export const scoreText = (lang: 'de' | 'en', s: QuizState['score']): string => say({ lang }, `Richtig: ${s.right} von ${s.all}, in Folge: ${s.streak}`, `Correct: ${s.right} of ${s.all}, streak: ${s.streak}`);

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const th = v.th;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? th.series[0]! : th.series[3]!;
  box(v, c, { stroke: withAlpha(accent, 0.6), width: 1.5 });
  const wide = !v.compact;
  const x = c.x + 12;
  const w = c.w - 24;
  let y = c.y + 8;
  const level = task.level === 'basic' ? say(v, 'Grundniveau', 'basic level') : say(v, 'erhöhtes Niveau', 'advanced level');
  line(v, `${say(v, 'Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 16, w, { size: wide ? 16 : 14, weight: 700, color: accent });
  y += 20;
  line(v, scoreText(v.lang, s.score), x, y + 16, w, { size: 12, color: th.muted });
  y += 26;
  const bottom = c.y + c.h - 8;
  y += paragraph(v, task.text[v.lang], x, y, w, { size: wide ? 17 : 14.5, weight: 600 }) + 10;
  if (task.choices) {
    const choices = task.choices;
    const fits = choices.every((o) => wrap(v, o[v.lang], (w - 6) / 2 - 44, wide ? 14 : 13).length <= 2);
    const cols = choices.length > 3 && fits ? 2 : 1;
    const cw = (w - (cols - 1) * 6) / cols;
    const size = wide ? 14 : 13;
    const h = Math.max(36, Math.max(...task.choices.map((o) => wrap(v, o[v.lang], cw - 58, size).length)) * 18 + 12);
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], cw - 58, size);
      drawOption(v, { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (h + 6), w: cw, h }, lines, o[v.lang], i, s, accent, size);
    });
    y += Math.ceil(task.choices.length / cols) * (h + 6);
  } else {
    y += paragraph(v, `${say(v, 'Zahl eintragen', 'Enter a number')}${task.unit ? ` (in ${task.unit})` : ''}, ${say(v, 'dann „Prüfen“.', 'then “Check”.')}`, x, y, w, { size: 13, color: th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, say(v, `Deine Antwort: ${mine}`, `Your answer: ${mine}`), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict !== null || s.invalid) {
    const msg = s.invalid ? say(v, 'Bitte eine Antwort antippen oder eine Zahl eintragen.', 'Please tap an answer or enter a number.') : s.verdict ? say(v, '✓ Richtig!', '✓ Correct!') : say(v, '✗ Noch nicht richtig.', '✗ Not yet right.');
    y += paragraph(v, msg, x, y, w, { size: 15, weight: 700, color: s.invalid ? th.muted : s.verdict ? th.series[2]! : th.series[1]! }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13 }) + 4;
    else if (s.verdict === false) y += paragraph(v, say(v, 'Versuch es noch einmal.', 'Try once more.'), x, y, w, { size: 13, color: th.muted }) + 4;
  }
  // Skizze und nur die zur Aufgabe gehörenden Fotos füllen den Rest.
  const free: Rect = { x, y: y + 6, w, h: bottom - y - 6 };
  if (free.h < 60) return;
  const list = task.photos;
  if (wide) {
    const sw = Math.round(free.w * 0.6);
    const sh = Math.min(free.h, 340);
    const top = free.y + (free.h - sh) / 2;
    drawSketch(v, { x: free.x, y: top, w: sw, h: sh }, task.sketch);
    const pw = free.w - sw - 10;
    const n = Math.min(list.length, sh >= 260 ? 2 : 1);
    const th2 = (sh - (n - 1) * 8) / n;
    list.slice(0, n).forEach((k, i) => drawTile(v, { x: free.x + sw + 10, y: top + i * (th2 + 8), w: pw, h: th2 }, k, caption(v, k)));
  } else {
    const photoH = Math.min(200, Math.max(80, free.h * 0.42));
    const sh = Math.min(320, free.h - photoH - 8);
    const total = sh >= 90 ? sh + 8 + photoH : Math.min(photoH, free.h);
    const top = free.y + Math.max(0, (free.h - total) / 2);
    let py = top;
    if (sh >= 90) {
      drawSketch(v, { x: free.x, y: top, w: free.w, h: sh }, task.sketch);
      py = top + sh + 8;
    }
    const n = Math.min(list.length, 2);
    const tw = (free.w - (n - 1) * 8) / n;
    list.slice(0, n).forEach((k, i) => drawTile(v, { x: free.x + i * (tw + 8), y: py, w: tw, h: sh >= 90 ? photoH : total }, k, caption(v, k)));
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string, size: number): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i + 1 === s.task.answer;
  const wrong = s.verdict === false && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 15, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 18, { size, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
