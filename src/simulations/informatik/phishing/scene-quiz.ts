/** Ansicht „Üben“: Aufgabe mit Bild, Antworten antippen oder Zahl eingeben. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, breakLong, card, fitted, paragraph, paragraphHeight, text, wrap, type View } from './common';
import { txt as L, type Txt } from './model';
import type { Task } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel und Hilfe je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = { 1: 'lupe', 2: 'angelhaken', 3: 'handy', 4: 'rauchmelder', 5: 'siegel', 6: 'server', 7: 'lupe', 8: 'pinnwand', 9: 'umschlag', 10: 'platte', 11: 'tresor', 12: 'rauchmelder' };

export const TASK_HELP: Txt[] = [
  L('Suche den ersten einzelnen Schrägstrich. Lies den Teil davor von rechts.', 'Find the first single slash. Read the part before it from the right.'),
  L('Die Domain steht direkt vor dem ersten einzelnen Schrägstrich.', 'The domain stands just before the first single slash.'),
  L('Frag dich: Will der Satz dich drängen, locken oder etwas Geheimes haben?', 'Ask: does the sentence push you, lure you or want something secret?'),
  L('Welches Gefühl soll entstehen: Eile, Angst, Freude, Neugier?', 'Which feeling is meant to arise: haste, fear, joy, curiosity?'),
  L('Mitlesen, verändern, ausfallen oder sich ausgeben: was ist passiert?', 'Reading, altering, failing or impersonating: what happened?'),
  L('Wie kommt das Programm auf den Rechner, und was tut es?', 'How does the program get onto the computer and what does it do?'),
  L('Vor einem @ steht nur eine Benutzerangabe. Ein Port gehört nicht zum Namen.', 'Before an @ there is only user information. A port is not part of the name.'),
  L('Zähle nur Sätze, die drängen, drohen, locken oder Geheimes verlangen.', 'Count only sentences that push, threaten, lure or ask for secrets.'),
  L('Gehe alle vier Ziele der Reihe nach durch.', 'Go through all four goals one by one.'),
  L('Zähle die Tage bis zum Vorfall. Welche Kopien erreicht er?', 'Count the days up to the incident. Which copies can it reach?'),
  L('Sicher ist, was der Vorfall nicht erreicht.', 'What the incident cannot reach is safe.'),
  L('Erst den Schaden begrenzen, dann prüfen und melden.', 'First limit the damage, then check and report.'),
];

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export const solutionShown = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

export const scoreText = (v: Pick<View, 't'>, s: QuizState['score']): string => v.t(L('Richtig: {k} von {n} · Serie: {s}', 'Correct: {k} of {n} · streak: {s}'), { k: s.right, n: s.total, s: s.streak });

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 600 && !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 12;
  const lv = v.t(task.level === 'basic' ? L('Grundniveau', 'Basic level') : L('Erhöhtes Niveau', 'Advanced level'));
  text(v, `${v.t(L('Aufgabe {n}', 'Task {n}'), { n: s.n })} · ${lv}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = scoreText(v, s.score);
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 28;
  const solution = solutionShown(s);
  const tw = wide ? Math.min(230, c.w * 0.3) : 0;
  const w = full - (wide ? tw + 16 : 0);
  if (wide) drawTile(v, { x: x + w + 16, y, w: tw, h: Math.min(230, tw) }, TASK_TILE[task.kind]!);

  y += paragraph(v, v.t(task.question), x, y, w, { size: wide ? 15 : 14, weight: 500 }) + 10;
  if (task.options) {
    text(v, v.t(L('Antwort antippen oder Nummer eingeben:', 'Tap an answer or enter its number:')), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const size = v.compact ? 13 : 14;
      const long = v.t(o);
      const mono = long.startsWith('http');
      const lines = mono ? breakLong(v, long, w - 62, size) : wrap(v, long, w - 62, size);
      const rowH = Math.max(v.compact ? 44 : 36, lines.length * 18 + 12);
      const rr: Rect = { x, y, w, h: rowH };
      const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : accent;
      box(v, rr, { fill: correct || wrong || selected ? withAlpha(col, v.th.dark ? 0.22 : 0.12) : undefined, stroke: correct || wrong || selected ? col : undefined, width: correct || selected ? 2 : 1, dash: wrong ? [5, 3] : [] });
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 18, { size, base: 'middle', mono }));
      if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: col, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${long}`);
      y += rowH + 6;
    });
  } else {
    text(v, v.t(L('Zahl im Feld „Deine Antwort“ eingeben:', 'Enter a number in “Your answer”:')), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 20;
    const value = s.answer.trim();
    box(v, { x, y, w: Math.min(w, 300), h: 44 }, { stroke: value ? accent : undefined, width: value ? 2 : 1 });
    fitted(v, value ? v.t(L('Deine Antwort: {a}', 'Your answer: {a}'), { a: value }) : v.t(L('noch leer', 'still empty')), x + 12, y + 22, Math.min(w, 300) - 24, { size: 16, weight: 700, base: 'middle' });
    y += 54;
  }

  if (s.verdict) {
    const tone = s.verdict === 'ok' ? 'ok' : s.verdict === 'wrong' ? 'bad' : 'info';
    y += banner(v, x, y, w, verdictText(v, s.verdict), tone) + 8;
    if (solution) {
      text(v, v.t(L('Lösungsweg', 'Solution')), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
      y += 18;
      y += paragraph(v, v.t(task.solution), x, y, w, { size: 13.5 }) + 8;
    } else if (s.verdict === 'wrong') y += paragraph(v, v.t(L('Noch ein Versuch, dann erscheint der Lösungsweg.', 'One more try, then the solution appears.')), x, y, w, { size: 13, color: v.th.muted }) + 8;
  }
  const help = v.t(TASK_HELP[task.kind - 1]!);
  const hh = paragraphHeight(v, help, full, 13) + 22;
  let bottom = c.y + c.h - 8;
  if (!solution && bottom - y > hh) {
    bottom -= hh;
    text(v, v.t(L('Tipp', 'Hint')), x, bottom + 14, { size: 12.5, weight: 700, color: v.th.muted });
    paragraph(v, help, x, bottom + 20, full, { size: 13 });
  }
  const free = bottom - y - 8;
  if (free > 110) {
    const h = Math.min(wide ? 170 : 210, free);
    if (!wide) drawTile(v, { x, y: bottom - h, w: full, h }, TASK_TILE[task.kind]!);
    else drawTile(v, { x: x + (full - 260) / 2, y: bottom - h, w: 260, h }, TASK_TILE[(task.kind % 12) + 1]!);
  }
}

export function verdictText(v: Pick<View, 't'>, verdict: 'ok' | 'wrong' | 'invalid'): string {
  if (verdict === 'ok') return v.t(L('Richtig!', 'Correct!'));
  if (verdict === 'wrong') return v.t(L('Noch nicht richtig.', 'Not right yet.'));
  return v.t(L('Bitte eine gültige Zahl eingeben (bei Auswahl: 1 bis 4).', 'Please enter a valid number (for choices: 1 to 4).'));
}
