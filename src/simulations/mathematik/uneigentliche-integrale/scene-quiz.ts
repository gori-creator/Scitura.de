/** Ansicht „Üben“: Aufgabe, Angaben, Antworten zum Antippen oder eine Zahl eintragen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, fitSize, measure, paragraph, panel, text, wrap, type View } from './common';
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

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const accent = v.th.series[0]!;
  const c: Rect = { x: 8, y: 8, w: r.w - 16, h: r.h - 16 };
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  let y = c.y + 12;
  const title = `${v.say('Aufgabe', 'Task')} ${s.n} · ${task.level === 'basic' ? v.say('Grundniveau', 'basic') : v.say('erhöhtes Niveau', 'advanced')}`;
  text(v, title, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.say(`${s.score.right} von ${s.score.total} richtig, Serie ${s.score.streak}`, `${s.score.right} of ${s.score.total} correct, streak ${s.score.streak}`);
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 28;
  const bottom = c.y + c.h - 10;
  const full = c.w - 28;
  // Zwei Kacheln: breit untereinander rechts, schmal nebeneinander unten
  const side = wide ? 214 : 0;
  // Schmal: Platz freihalten, die Kacheln füllen danach den Rest
  const tileH = wide ? 0 : 110;
  if (wide) {
    const th = (bottom - y - 8) / 2;
    const h = Math.min(task.options ? 170 : 225, th);
    drawTile(v, { x: c.x + c.w - 14 - side, y, w: side, h }, task.tiles[0]);
    drawTile(v, { x: c.x + c.w - 14 - side, y: y + h + 8, w: side, h }, task.tiles[1]);
  }
  const w = wide ? full - side - 16 : full;
  const end = wide ? bottom : bottom - tileH - 8;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (task.figure) {
    const lines = task.figure.map((f) => f[v.lang]);
    let size = 15;
    while (size > 11 && lines.some((l) => measure(v, l, size, 700, true) > w - 22)) size -= 0.5;
    const h = lines.length * 21 + 10;
    panel(v, { x, y, w, h });
    lines.forEach((l, i) => text(v, l, x + 11, y + 20 + i * 21, { size, weight: 700, mono: true }));
    y += h + 8;
  }
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  if (task.options) {
    text(v, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    // Zeilenhöhe nach längster Antwort
    const rows = task.options.map((o) => wrap(v, o[v.lang], w - 52, 13, 400).length);
    task.options.forEach((o, i) => {
      const h = Math.max(30, rows[i]! * 16 + 10);
      option(v, { x, y, w, h }, o[v.lang], i, s, solution);
      y += h + 5;
    });
  } else {
    const unit = task.unit ? v.say(` in ${task.unit}`, ` in ${task.unit}`) : '';
    y += paragraph(v, v.say(`Trage deine Antwort${unit} unten ein, dann „Prüfen“.`, `Enter your answer${unit} below, then “Check”.`), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 4;
    const mine = s.answer.trim();
    const label = v.say(`Deine Antwort: ${mine || '…'}`, `Your answer: ${mine || '…'}`);
    text(v, label, x, y + 16, { size: fitSize(v, label, w, 16, 700), weight: 700 });
    y += 28;
  }
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const head =
      s.verdict === 'ok'
        ? v.say('✓ Richtig!', '✓ Correct!')
        : s.verdict === 'wrong'
          ? solution
            ? v.say('✗ Noch nicht richtig. Lösung:', '✗ Not yet. Solution:')
            : v.say('✗ Noch nicht richtig. Versuch es noch einmal.', '✗ Not yet. Try again.')
          : v.say('Bitte eine Zahl eintragen oder eine Antwort antippen.', 'Please enter a number or tap an answer.');
    y += paragraph(v, head, x, y + 2, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 4;
    if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted, maxLines: Math.max(3, Math.floor((end - y) / 18)) });
  }
  if (!wide) {
    const tw = (full - 8) / 2;
    const h = Math.max(92, Math.min(320, bottom - y - 10));
    task.tiles.forEach((k, i) => drawTile(v, { x: x + i * (tw + 8), y: bottom - h, w: tw, h }, k));
  }
}

function option(v: View, rr: Rect, label: string, i: number, s: QuizState, solution: boolean): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = solution && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? v.th.series[0]! : withAlpha(v.th.text, 0.2);
  const g = v.g;
  g.save();
  roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
  g.fillStyle = correct || wrong || selected ? withAlpha(col, 0.16) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = selected || correct ? 2 : 1;
  if (wrong) g.setLineDash([5, 3]);
  g.stroke();
  g.restore();
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: v.th.series[0]! });
  const lines = wrap(v, label, rr.w - 52, 13, 400);
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 16, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 15, weight: 700, color: col, align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}
