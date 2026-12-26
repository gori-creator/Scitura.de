/** Ansicht „Üben“: Aufgabe, Antworten zum Antippen oder eine Zahl, Skizze, zwei Fotos. */
import { type Rect } from '../../../sim-core';
import { card, frame, paragraph, panel, text, wrap, type View } from './common';
import { drawSketch } from './sketch';
import { drawTile } from './tiles';
import type { Task, Verdict } from './tasks';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder dem zweiten Fehlversuch. */
export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'no' && s.tries >= 2);

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const accent = v.th.series[0]!;
  const c: Rect = { x: 6, y: 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  let y = c.y + 10;
  const level = task.level === 'basic' ? v.say('Grundniveau', 'basic') : v.say('erhöhtes Niveau', 'advanced');
  text(v, `${v.say('Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.say(`${s.score.right} von ${s.score.total} richtig, Serie ${s.score.streak}`, `${s.score.right} of ${s.score.total} correct, streak ${s.score.streak}`);
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 24;
  const bottom = c.y + c.h - 8;
  const full = c.w - 28;
  // Zwei Kacheln: breit übereinander rechts, schmal nebeneinander unten
  const side = wide ? Math.min(230, full * 0.3) : 0;
  const tileH = wide ? 0 : Math.min(110, Math.max(84, (bottom - y) * 0.18));
  if (wide) {
    const h = (bottom - y - 8) / 2;
    drawTile(v, { x: c.x + c.w - 14 - side, y, w: side, h }, task.tiles[0]);
    drawTile(v, { x: c.x + c.w - 14 - side, y: y + h + 8, w: side, h }, task.tiles[1]);
  } else {
    const w = (full - 8) / 2;
    drawTile(v, { x, y: bottom - tileH, w, h: tileH }, task.tiles[0]);
    drawTile(v, { x: x + w + 8, y: bottom - tileH, w, h: tileH }, task.tiles[1]);
  }
  const w = wide ? full - side - 14 : full;
  const end = wide ? bottom : bottom - tileH - 6;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15.5 : 13.5, weight: 500, maxLines: 9 }) + 6;

  const solved = showsSolution(s);
  if (task.options) {
    text(v, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 46, 13);
      const h = Math.max(wide ? 36 : 32, lines.length * 17 + 10);
      const rect: Rect = { x, y, w, h };
      const chosen = s.answer === String(i + 1);
      const right = solved && task.answer === i + 1;
      const color = right ? v.th.series[2]! : chosen ? v.th.series[1]! : accent;
      frame(v, rect, color, { active: chosen || right });
      text(v, right ? '✓' : String(i + 1), x + 12, y + h / 2 + 1, { size: 13, weight: 700, base: 'middle' });
      lines.forEach((ln, k) => text(v, ln, x + 34, y + h / 2 - ((lines.length - 1) * 17) / 2 + k * 17 + 4.5, { size: 13 }));
      v.hit(`qa:${i + 1}`, rect, o[v.lang]);
      y += h + 5;
    });
  } else {
    const unit = task.unit[v.lang];
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 38 };
    frame(v, rect, accent, { active: s.answer !== '' });
    const shown = s.answer === '' ? '…' : s.answer;
    text(v, `${v.say('Deine Antwort', 'Your answer')}: ${shown}${unit ? ' ' + unit : ''}`, x + 12, y + 24, { size: 14, weight: 700 });
    y += 44;
    const places = task.places;
    const hint =
      places === 0
        ? v.say('Zahl ins Feld unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number in the field below, then “Check”.')
        : v.say(`Zahl ins Feld unter der Bühne eintragen (${places === 1 ? 'eine Nachkommastelle' : places === 2 ? 'zwei Nachkommastellen' : 'drei Nachkommastellen'}), dann „Prüfen“.`, `Enter the number in the field below (${places} decimal place${places === 1 ? '' : 's'}), then “Check”.`);
    y += paragraph(v, hint, x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  }

  if (s.verdict === 'invalid') y += paragraph(v, v.say('Bitte eine Zahl eintragen oder eine Antwort antippen.', 'Please enter a number or tap an answer.'), x, y, w, { size: 13, weight: 700, color: v.th.series[1]! }) + 4;
  else if (s.verdict) {
    const ok = s.verdict === 'ok';
    y += paragraph(v, ok ? v.say('✓ Richtig!', '✓ Correct!') : solved ? v.say('✗ Noch nicht. Hier die Lösung:', '✗ Not yet. Here is the solution:') : v.say('✗ Noch nicht. Versuch es noch einmal.', '✗ Not yet. Try once more.'), x, y, w, { size: 14, weight: 700 }) + 4;
  }
  if (solved) {
    const sol = task.solution[v.lang];
    const lines = wrap(v, sol, w - 20, 13);
    const h = lines.length * 18 + 14;
    panel(v, { x, y, w, h }, 0.06);
    paragraph(v, sol, x + 10, y + 6, w - 20, { size: 13 });
    y += h + 6;
  }
  drawSketch(v, { x, y, w, h: end - y }, task.sketch);
}
