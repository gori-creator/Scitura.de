/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, box, card, line, mainColor, okColor, paragraph, say, text, wrap, type View } from './common';
import type { NuclearTask } from './tasks';
import { photoGrid, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: NuclearTask;
  answer: string;
  /** null = noch nicht geprüft */
  verdict: boolean | null;
  invalid: boolean;
  tries: number;
  score: { right: number; all: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === true || (s.verdict === false && s.tries >= 2);

export const scoreText = (v: Pick<View, 'lang'>, s: QuizState['score']): string => say(v, `Richtig: ${s.right} von ${s.all}, in Folge: ${s.streak}`, `Correct: ${s.right} of ${s.all}, streak: ${s.streak}`);

/** Weitere passende Motive, damit neben kurzen Aufgaben keine Fläche leer bleibt. */
const EXTRAS: readonly ImageKey[] = ['reactor', 'uranerz', 'kuehlturm', 'turbine', 'brennelement', 'leitwarte'];

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : altColor(v);
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const level = task.level === 'basic' ? say(v, 'Grundniveau', 'basic level') : say(v, 'erhöhtes Niveau', 'advanced level');
  line(v, `${say(v, 'Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 16, full, { size: wide ? 16 : 14, weight: 700, color: accent });
  y += 20;
  line(v, scoreText(v, s.score), x, y + 16, full, { size: 12, color: v.th.muted });
  y += 26;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.min(300, full * 0.36) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.text[v.lang], x, y, w, { size: wide ? 16 : 14, weight: 500 }) + 10;
  if (task.choices) {
    task.choices.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(42, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
    });
  } else {
    y += paragraph(v, `${say(v, 'Zahl eintragen', 'Enter a number')}${task.unit ? ` (${say(v, 'in', 'in')} ${task.unit})` : ''}, ${say(v, 'dann „Prüfen“.', 'then “Check”.')}`, x, y, w, { size: 13, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, say(v, `Deine Antwort: ${mine}`, `Your answer: ${mine}`), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict !== null || s.invalid) {
    const msg = s.invalid
      ? say(v, 'Bitte eine Antwort antippen oder eine Zahl eintragen.', 'Please tap an answer or enter a number.')
      : s.verdict
        ? say(v, '✓ Richtig!', '✓ Correct!')
        : say(v, '✗ Noch nicht richtig.', '✗ Not yet right.');
    y += paragraph(v, msg, x, y, w, { size: 14, weight: 700, color: s.invalid ? v.th.muted : s.verdict ? okColor(v) : badColor(v) }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (s.verdict === false) y += paragraph(v, say(v, 'Versuch es noch einmal.', 'Try once more.'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  const own = task.photos;
  const rest = EXTRAS.filter((k) => !own.includes(k));
  if (wide) {
    const sx = c.x + c.w - 12 - sideW;
    photoGrid(v, sx, c.y + 56, sideW, bottom, own.slice(0, 3), 200);
    photoGrid(v, x, y + 8, w, bottom, rest.slice(0, 4), 220);
  } else photoGrid(v, x, y + 6, full, bottom, [...own, ...rest].slice(0, 6), 190);
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i + 1 === s.task.answer;
  const wrong = s.verdict === false && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
