/** Ansicht „Üben“: Aufgabe, Antworten, Bild zur Aufgabe oder Fotos. */
import { type Rect } from '../../../sim-core';
import { box, card, paragraph, paraHeight, panel, text, wrap, type View } from './common';
import { dot, fillRegion, graph, constraintLines } from './graph';
import { fillTiles } from './tiles';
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

function figure(v: View, r: Rect, task: Task, solved: boolean): void {
  const f = task.figure!;
  panel(v, r, 0.025);
  const a = graph(v, { x: r.x + 4, y: r.y + 2, w: r.w - 8, h: r.h - 4 }, { xmax: f.xmax, ymax: f.ymax, xLabel: 'x', yLabel: 'y' });
  fillRegion(v, a, f.cons);
  const marks = solved ? (f.mark ?? []) : [];
  for (const p of marks) a.used.push({ x: a.X(p[0]), y: a.Y(p[1]), r: 9 });
  constraintLines(v, a, f.cons, f.shade ? 0 : f.cons.length);
  if (f.shade) constraintLines(v, a, f.cons, 1);
  for (const p of marks) dot(v, a, p, v.th.series[2]!, { radius: 7 });
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const accent = v.th.series[0]!;
  const c: Rect = { x: 8, y: 8, w: r.w - 16, h: r.h - 16 };
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  let y = c.y + 10;
  const level = task.level === 'basic' ? v.say('Grundniveau', 'basic') : v.say('erhöhtes Niveau', 'advanced');
  text(v, `${v.say('Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 14, { size: wide ? 16.5 : 14.5, weight: 700, color: accent });
  const score = v.say(`${s.score.right} von ${s.score.total} richtig, Serie ${s.score.streak}`, `${s.score.right} of ${s.score.total} correct, streak ${s.score.streak}`);
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 13, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const bottom = c.y + c.h - 10;
  const full = c.w - 28;
  const solved = showsSolution(s) && !v.veiled;
  const hasFigure = !!task.figure && (task.figure.inQuestion === true || solved);
  // Breit mit Bild: zwei Spalten; sonst Text über die ganze Breite, Fotos darunter
  const columns = wide && hasFigure;
  const w = columns ? Math.round(full * 0.56) : full;
  const grid = wide && !hasFigure ? 2 : 1;
  // ohne Fotos werden Schrift und Antwortfelder größer und stehen mittig, damit der Platz genutzt ist
  const roomy = task.tiles.length === 0 && (wide || !hasFigure);
  const qStyle = { size: wide ? (roomy ? 22 : 18) : roomy ? 15.5 : 13.5, weight: 500 };
  const oSize = wide ? (roomy ? 19 : 16) : roomy ? 15 : 13;
  const cw = (w - (grid - 1) * 10) / grid;
  const gap = wide ? (roomy ? 12 : 8) : roomy ? 9 : 5;
  const minH = wide ? (roomy ? 72 : 44) : roomy ? 48 : 30;
  const height = Math.max(minH, ...(task.options ?? []).map((o) => wrap(v, o[v.lang], cw - 46, oSize).length * 19 + 10));
  const tipStyle = { size: wide ? 14 : 12.5, color: v.th.muted };
  const tip = `${v.say('Tipp', 'Hint')}: ${task.tip[v.lang]}`;
  if (roomy && !solved) {
    const answers = task.options ? 18 + Math.ceil(task.options.length / grid) * (height + gap) : 100;
    const verdict = s.verdict ? 28 : 0;
    const total = paraHeight(v, task.question[v.lang], w, qStyle.size, qStyle.weight) + 18 + answers + verdict + paraHeight(v, tip, w - 20, tipStyle.size) + 20;
    y += Math.max(0, (bottom - y - total) / 2);
  }

  y += paragraph(v, task.question[v.lang], x, y, w, qStyle) + (roomy ? 18 : 8);

  if (task.options) {
    text(v, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], cw - 46, oSize);
      const rect: Rect = { x: x + (i % grid) * (cw + 10), y: y + Math.floor(i / grid) * (height + gap), w: cw, h: height };
      const chosen = s.answer === String(i + 1);
      const right = solved && task.answer === i + 1;
      const color = right ? v.th.series[2]! : chosen ? v.th.series[1]! : accent;
      box(v, rect, color, { active: chosen || right });
      const mid = rect.y + rect.h / 2;
      text(v, right ? '✓' : String(i + 1), rect.x + 12, mid + 1, { size: 13, weight: 700, base: 'middle' });
      lines.forEach((ln, k) => text(v, ln, rect.x + 34, mid - ((lines.length - 1) * 17) / 2 + k * 17 + 4.5, { size: oSize }));
      v.hit(`qa:${i + 1}`, rect, o[v.lang]);
    });
    y += Math.ceil(task.options.length / grid) * (height + gap);
  } else {
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 42 };
    box(v, rect, accent, { active: s.answer !== '' });
    text(v, `${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer} ${task.unit}`, x + 12, y + 26, { size: 15, weight: 700 });
    y += 50;
    y += paragraph(v, v.say('Zahl ins Feld unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number in the field below, then “Check”.'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
  }

  if (s.verdict === 'invalid') y += paragraph(v, v.say('Bitte eine Zahl eintragen oder eine Antwort antippen.', 'Please enter a number or tap an answer.'), x, y, w, { size: 13, weight: 700, color: v.th.series[1]! }) + 6;
  else if (s.verdict) {
    const msg =
      s.verdict === 'ok'
        ? v.say('✓ Richtig!', '✓ Correct!')
        : solved
          ? v.say('✗ Noch nicht. Hier die Lösung:', '✗ Not yet. Here is the solution:')
          : v.say('✗ Noch nicht. Versuch es noch einmal.', '✗ Not yet. Try once more.');
    y += paragraph(v, msg, x, y, w, { size: 14, weight: 700 }) + 4;
  }
  if (!solved) {
    const h = paraHeight(v, tip, w - 20, tipStyle.size) + 12;
    if (y + h < bottom - (wide ? 0 : task.tiles.length ? 100 : 0)) {
      panel(v, { x, y: y + 2, w, h }, 0.04);
      paragraph(v, tip, x + 10, y + 7, w - 20, tipStyle);
      y += h + 8;
    }
  }
  if (solved) {
    const sol = task.solution[v.lang];
    const size = wide ? 14 : 12.5;
    const h = paraHeight(v, sol, w - 20, size) + 12;
    panel(v, { x, y, w, h }, 0.06);
    paragraph(v, sol, x + 10, y + 5, w - 20, { size });
    y += h + 8;
  }

  // Bild zur Aufgabe und Fotos füllen den Rest
  const area: Rect = columns ? { x: x + w + 14, y: c.y + 42, w: c.x + c.w - 14 - (x + w + 14), h: bottom - (c.y + 42) } : { x, y: y + 2, w: full, h: bottom - y - 2 };
  if (hasFigure && area.h >= 130) {
    const photos = task.tiles.length > 0;
    const fh = !photos ? Math.min(area.h, area.w * 1.35) : columns ? Math.min(area.h - 108, area.w * 1.05) : area.h > 290 ? area.h - 100 : area.h;
    const fy = photos ? area.y : area.y + (area.h - fh) / 2;
    figure(v, { x: area.x, y: fy, w: area.w, h: fh }, task, solved);
    if (photos) fillTiles(v, { x: area.x, y: area.y + fh + 8, w: area.w, h: area.h - fh - 8 }, task.tiles);
  } else if (wide) fillTiles(v, area, task.tiles);
  else fillTiles(v, area.h > 250 ? { ...area, y: area.y + (area.h - 250) / 2, h: 250 } : area, task.tiles);
}
