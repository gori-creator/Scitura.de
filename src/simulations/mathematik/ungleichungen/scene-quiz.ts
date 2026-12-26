/** Ansicht „Üben“: Aufgabe, Antworten, Skizze zur Aufgabe und Fotos. */
import { drawCard, roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import { dot, endDot, fit, font, lines, num, numberLine, paragraph, ray, type View } from './common';
import { fillTiles } from './tiles';
import type { Figure, QuizTask } from './tasks';

export interface QuizState {
  n: number;
  task: QuizTask;
  answer: string;
  verdict: boolean | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder dem zweiten Fehlversuch. */
export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === true || (s.verdict === false && s.tries >= 2);

function figure(v: View, r: Rect, f: Figure): void {
  const { g, th } = v;
  if (r.h < 56 || f.kind === 'none') return;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.025);
  g.fill();
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (f.kind === 'term') {
    const big = Math.min(36, v.fs * 2, r.h / 3);
    if (f.text) fit(v, f.text, cx, f.sub ? cy + big * 0.55 : cy, r.w - 20, 800, big, th.text);
    if (f.sub) fit(v, f.sub[v.lang], cx, f.text ? cy - big * 0.75 : cy, r.w - 20, 700, big * (f.text ? 0.8 : 0.7), th.series[0]!);
    return;
  }
  if (f.kind === 'halfplane') {
    const s = Math.min(r.w, r.h) - 16;
    const unit = s / 14;
    const X = (x: number) => cx + x * unit;
    const Y = (y: number) => cy - y * unit;
    g.save();
    g.beginPath();
    g.rect(cx - 7 * unit, cy - 7 * unit, 14 * unit, 14 * unit);
    g.clip();
    g.strokeStyle = th.grid;
    g.lineWidth = 1;
    for (let k = -7; k <= 7; k++) {
      g.beginPath();
      g.moveTo(X(k), Y(-7));
      g.lineTo(X(k), Y(7));
      g.moveTo(X(-7), Y(k));
      g.lineTo(X(7), Y(k));
      g.stroke();
    }
    g.strokeStyle = th.axis;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X(-7), Y(0));
    g.lineTo(X(7), Y(0));
    g.moveTo(X(0), Y(-7));
    g.lineTo(X(0), Y(7));
    g.stroke();
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(X(-7), Y(-7 * f.m + f.n));
    g.lineTo(X(7), Y(7 * f.m + f.n));
    g.stroke();
    g.restore();
    dot(v, X(f.px), Y(f.py), 6, th.series[1]!);
    text(g, 'P', X(f.px) - 12, Y(f.py) - 11, { font: font(v, 800, 14), color: th.series[1]! });
    return;
  }
  const x0 = r.x + 22;
  const x1 = r.x + r.w - 24;
  if (f.kind === 'ray') {
    const R = Math.max(8, Math.abs(f.at) + 3);
    const a = numberLine(v, x0, x1, cy, -R, R);
    const col = th.series[0]!;
    ray(v, a, cy, f.left ? -1e6 : f.at, f.left ? f.at : 1e6, col);
    endDot(v, a.X(f.at), cy, f.closed, col, 8);
    return;
  }
  const big = Math.max(8, ...f.marks.map((x) => Math.abs(x) + 3));
  const R = Math.ceil(big);
  const a = numberLine(v, x0, x1, cy + 8, -R, R);
  f.marks.forEach((x) => {
    dot(v, a.X(x), cy + 8, 5, th.series[0]!);
    fit(v, num(v, x), a.X(x), cy - 16, 60, 800, v.fs, th.series[0]!);
  });
}

export function drawQuiz(v: View, s: QuizState): void {
  const { task } = s;
  const { g, th, W, H } = v;
  const wide = W >= 560;
  const accent = th.series[0]!;
  const c: Rect = { x: 8, y: 8, w: W - 16, h: H - 16 };
  drawCard(g, c, th, accent);
  const x = c.x + 14;
  let y = c.y + 8;
  const level = task.level === 'basic' ? v.say('Grundniveau', 'basic') : v.say('erhöhtes Niveau', 'advanced');
  fit(v, `${v.say('Aufgabe', 'Task')} ${s.n} · ${level}`, x, y + 12, c.w - 28, 700, wide ? 16.5 : 14.5, accent, 'left');
  const score = v.say(`${s.score.right} von ${s.score.total} richtig, Serie ${s.score.streak}`, `${s.score.right} of ${s.score.total} correct, streak ${s.score.streak}`);
  if (wide) text(g, score, c.x + c.w - 14, y + 12, { font: font(v, 500, 13), color: th.muted, align: 'right' });
  else {
    y += 19;
    text(g, score, x, y + 12, { font: font(v, 500, 12.5), color: th.muted, align: 'left' });
  }
  y += 30;
  const bottom = c.y + c.h - 10;
  const full = c.w - 28;
  const solved = showsSolution(s) && !v.veiled;
  const photos = task.photos;
  // Breit mit Fotos: Frage und Antworten links, Skizze und Fotos rechts.
  // Sonst alles untereinander, die Skizze füllt den Rest über die ganze Breite.
  const split = wide && photos.length > 0;
  const w = split ? Math.round(full * 0.58) : full;
  y += paragraph(v, task.question[v.lang], x, y, w, 600, wide ? 18 : 15, th.text) + (wide ? 14 : 8);

  if (task.choices) {
    text(g, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 7, { font: font(v, 500, 12.5), color: th.muted, align: 'left' });
    y += 20;
    const size = wide ? 16 : 13.5;
    const cols = wide && !split ? 2 : 1;
    const cw = (w - (cols - 1) * 8) / cols;
    const rowH = Math.max(wide ? 46 : 34, ...task.choices.map((o) => lines(v, o[v.lang], cw - 46, 500, size).length * Math.round(size * 1.38) + 10));
    const step = rowH + (wide ? 8 : 5);
    const top = y;
    task.choices.forEach((o, i) => {
      const out = lines(v, o[v.lang], cw - 46, 500, size);
      const rect: Rect = { x: x + (i % cols) * (cw + 8), y: top + Math.floor(i / cols) * step, w: cw, h: rowH };
      const chosen = s.answer === String(i + 1);
      const right = solved && task.answer === i + 1;
      const color = right ? th.series[2]! : chosen ? th.series[1]! : accent;
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
      g.fillStyle = withAlpha(color, chosen || right ? 0.22 : 0.08);
      g.fill();
      g.strokeStyle = chosen || right ? color : withAlpha(color, 0.5);
      g.lineWidth = chosen || right ? 2.5 : 1.2;
      g.stroke();
      const mid = rect.y + rect.h / 2;
      text(g, right ? '✓' : String(i + 1), rect.x + 14, mid + 1, { font: font(v, 700, 13), color: th.text });
      const lh = Math.round(size * 1.38);
      out.forEach((l, j) => text(g, l, rect.x + 34, mid - ((out.length - 1) * lh) / 2 + j * lh + 1, { font: font(v, 500, size), color: th.text, align: 'left' }));
      v.hit(`qa:${i + 1}`, rect, o[v.lang]);
    });
    y += Math.ceil(task.choices.length / cols) * step;
  } else {
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 42 };
    roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
    g.fillStyle = withAlpha(accent, s.answer !== '' ? 0.22 : 0.08);
    g.fill();
    g.strokeStyle = withAlpha(accent, 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    fit(v, `${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer}`, x + 12, y + 22, rect.w - 20, 700, 15, th.text, 'left');
    y += 48;
    y += paragraph(v, v.say('Zahl ins Feld unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number in the field below, then “Check”.'), x, y, w, 500, 12.5, th.muted) + 6;
  }

  if (s.verdict === 'invalid') y += paragraph(v, v.tr('qBad'), x, y, w, 700, 13, th.series[1]!) + 6;
  else if (s.verdict !== null) {
    const msg = s.verdict ? v.say('✓ Richtig!', '✓ Correct!') : solved ? v.say('✗ Noch nicht. Hier die Lösung:', '✗ Not yet. Here is the solution:') : v.say('✗ Noch nicht. Versuch es noch einmal.', '✗ Not yet. Try once more.');
    y += paragraph(v, msg, x, y, w, 700, 14, th.text) + 4;
  }

  // Tipp oder Lösungsweg; Höhe vorab, damit Skizze und Fotos den Rest füllen
  const info = solved ? task.solution[v.lang] : `${v.say('Tipp', 'Hint')}: ${task.tip[v.lang]}`;
  let size = wide ? 14 : 12.5;
  const height = () => lines(v, info, w - 20, 500, size).length * Math.round(size * 1.38) + 12;
  while (size > 12 && y + height() > bottom) size -= 0.5;
  const infoBox = (yy: number) => {
    const h = height();
    roundRect(g, x, yy, w, h, 8);
    g.fillStyle = withAlpha(th.text, th.dark ? (solved ? 0.12 : 0.07) : solved ? 0.06 : 0.035);
    g.fill();
    paragraph(v, info, x + 10, yy + 6, w - 20, 500, size, solved ? th.text : th.muted);
  };

  if (split) {
    infoBox(y + 2);
    const area: Rect = { x: x + w + 14, y: c.y + 42, w: full - w - 14, h: bottom - (c.y + 42) };
    const below = bottom - (y + height() + 10);
    if (task.figure.kind === 'none') fillTiles(v, area, photos);
    else if (below >= 130) {
      figure(v, area, task.figure);
      const h = Math.min(220, below);
      fillTiles(v, { x, y: bottom - h, w, h }, photos);
    } else {
      const fh = Math.min(area.h * 0.45, area.w * 0.8);
      figure(v, { ...area, h: fh }, task.figure);
      fillTiles(v, { x: area.x, y: area.y + fh + 8, w: area.w, h: area.h - fh - 8 }, photos);
    }
    return;
  }
  // Eine Spalte: Tipp direkt unter den Antworten, dann Skizze und Fotos bis unten
  infoBox(y + 2);
  y += height() + 10;
  const rest = bottom - y;
  if (rest < 60) return;
  if (!photos.length) return figure(v, { x, y, w: full, h: rest }, task.figure);
  if (task.figure.kind === 'none') return fillTiles(v, { x, y: y + Math.max(0, (rest - 260) / 2), w: full, h: Math.min(260, rest) }, photos);
  if (rest >= 190) {
    const ph = Math.min(150, rest * 0.45);
    figure(v, { x, y, w: full, h: rest - ph - 8 }, task.figure);
    fillTiles(v, { x, y: bottom - ph, w: full, h: ph }, photos);
  } else fillTiles(v, { x, y, w: full, h: rest }, photos);
}

