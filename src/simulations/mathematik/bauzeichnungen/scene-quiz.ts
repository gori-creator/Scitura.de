/** Ansicht „Üben“: Aufgabe, Antworten zum Antippen oder eine Zahl eintragen, Skizze und Fotos. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, fitSize, paragraph, panel, text, type View } from './common';
import type { Task, Verdict } from './tasks';
import { drawTile } from './tiles';
import { plain } from '../../../sim-core/math-board';
import { drawSketch } from './sketch';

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
  const side = wide ? 196 : 0;
  if (wide) {
    const h = (bottom - y - 8) / 2;
    drawTile(v, { x: c.x + c.w - 14 - side, y, w: side, h }, task.tiles[0]);
    drawTile(v, { x: c.x + c.w - 14 - side, y: y + h + 8, w: side, h }, task.tiles[1]);
  }
  const w = wide ? full - side - 16 : full;
  // Schmal bleibt unten Platz für Skizze und Kacheln
  const end = wide ? bottom : bottom - 230;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  if (task.options) {
    text(v, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    // Die Antworten sind kurz („Zeichnung A“): drei Knöpfe nebeneinander
    const ow = (w - 12) / task.options.length;
    task.options.forEach((o, i) => option(v, { x: x + i * (ow + 6), y, w: ow, h: 44 }, o[v.lang], i, s, solution));
    y += 49;
  } else {
    const unit = task.unit ? ` in ${task.unit}` : '';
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
    if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 14, maxLines: Math.max(3, Math.floor((end - y) / 18)) });
  }
  drawBottom(v, task, { x, y: y + 6, w, h: bottom - y - 6 }, wide);
}

/** Skizze (und schmal die Fotos) füllen den Rest der Karte. */
function drawBottom(v: View, task: Task, r: Rect, wide: boolean): void {
  if (wide) {
    drawSketch(v, r, task.sketch);
    return;
  }
  const photo = Math.max(92, Math.min(150, r.h * 0.26));
  const sketchH = r.h - photo - 8;
  const bottom = r.y + r.h;
  if (sketchH >= 100) drawSketch(v, { x: r.x, y: r.y, w: r.w, h: sketchH }, task.sketch);
  const tw = (r.w - 8) / 2;
  const h = sketchH >= 100 ? photo : r.h;
  task.tiles.forEach((k, i) => drawTile(v, { x: r.x + i * (tw + 8), y: bottom - h, w: tw, h }, k));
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
  const mark = correct ? ' ✓' : wrong ? ' ✗' : '';
  const full = `${label}${mark}`;
  text(v, full, rr.x + rr.w / 2, mid, { size: fitSize(v, full, rr.w - 8, 14, 700), weight: 700, align: 'center', base: 'middle', color: v.th.text });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${plain(label, v.lang)}`);
}
