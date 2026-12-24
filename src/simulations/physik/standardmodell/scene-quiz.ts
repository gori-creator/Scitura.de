/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, say, text, wrap, type View } from './common';
import type { Task, Verdict } from './tasks';
import { photoGrid, type ImageKey } from './tiles';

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

export const scoreText = (v: Pick<View, 'lang'>, s: QuizState['score']): string =>
  say(v, `Richtig: ${s.right} von ${s.total}, in Folge: ${s.streak}`, `Correct: ${s.right} of ${s.total}, streak: ${s.streak}`);

/** Fotos der Aufgabe, danach Ergänzungen (ohne Doppelte). */
export function quizShots(v: Pick<View, 'lang'>, task: Task): { key: ImageKey; caption: string }[] {
  const extras: { key: ImageKey; caption: string }[] = [
    { key: 'lupe', caption: say(v, 'genau hinsehen', 'look closely') },
    { key: 'detektor', caption: say(v, 'Teilchendetektor', 'particle detector') },
    { key: 'therapie', caption: say(v, 'Teilchen in der Medizin', 'particles in medicine') },
    { key: 'zaehlgeraet', caption: say(v, 'messen', 'measure') },
    { key: 'tunnel', caption: say(v, 'Beschleuniger', 'accelerator') },
  ];
  const seen = new Set<ImageKey>();
  return [...task.photos.map((p) => ({ key: p.key, caption: p.caption[v.lang] })), ...extras].filter((p) => !seen.has(p.key) && !!seen.add(p.key));
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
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
  const side = Math.min(300, full * 0.38);
  const w = wide ? full - side - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13, weight: 500 }) + 8;
  if (task.options) {
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 12.5);
      const h = Math.max(36, lines.length * 16 + 10);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, `${say(v, 'Zahl eintragen', 'Enter a number')}${task.unit ? ` (${task.unit})` : ''}, ${say(v, 'dann „Prüfen“.', 'then “Check”.')}`, x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, say(v, `Deine Antwort: ${mine}`, `Your answer: ${mine}`), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const msg = ok ? say(v, '✓ Richtig!', '✓ Correct!') : bad ? say(v, '✗ Noch nicht richtig.', '✗ Not yet right.') : say(v, 'Bitte eine Antwort antippen oder eine Zahl eintragen.', 'Please tap an answer or enter a number.');
    y += paragraph(v, msg, x, y, w, { size: 14, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 12.5, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, say(v, 'Versuch es noch einmal.', 'Try once more.'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  }
  const list = quizShots(v, task);
  if (wide) {
    photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, 4), 170);
    photoGrid(v, x, Math.max(y + 6, c.y + 250), w, bottom, list.slice(4, 8), 240);
  } else photoGrid(v, x, y + 4, full, bottom, list.slice(0, 4), 150);
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 16, { size: 12.5, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
