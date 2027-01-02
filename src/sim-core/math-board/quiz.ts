/** Ansicht „Üben“ der Tafel-Simulationen: Aufgabe, Angaben, Antworten zum Antippen oder eine Zahl, Skizze und zwei Fotokacheln. */
import { roundRect, withAlpha, type Rect } from '../index';
import { card, fitSize, lineHeights, measure, panel, paragraph, text, wrap, type Txt, type View } from './common';
import { plain } from './formula';

/** Was die Übungsansicht von einer Aufgabe braucht. `K`: Schlüssel der Fotokacheln, `S`: Skizze. */
export interface QuizTask<K = unknown, S = unknown> {
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen (Formelzeilen) */
  figure: Txt[] | null;
  options: Txt[] | null;
  answer: number;
  unit: string;
  solution: Txt;
  tiles: readonly [K, K];
  /** Bild zur Aufgabe; verrät die Lösung nicht */
  sketch: S | null;
  /** Bild, das nach der Lösung an die Stelle der Skizze tritt */
  after?: S;
}

export interface QuizState<K = unknown, S = unknown> {
  n: number;
  task: QuizTask<K, S>;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Eigene Zeichnungen der Simulation. */
export interface QuizArt<K, S, V extends View = View> {
  tile: (v: V, r: Rect, key: K) => void;
  sketch: (v: V, r: Rect, sketch: S) => void;
  /** Größte Höhe der Skizze auf breiten Bühnen (px) */
  maxSketch?: number;
  /** Bei Antwortknöpfen und wenig Platz nur die Skizze zeigen, keine Fotos */
  sketchFirst?: boolean;
}

export function drawQuiz<K, S, V extends View = View>(v: V, r: Rect, s: QuizState<K, S>, o: QuizArt<K, S, V>): void {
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
  if (wide) {
    const h = (bottom - y - 8) / 2;
    o.tile(v, { x: c.x + c.w - 14 - side, y, w: side, h }, task.tiles[0]);
    o.tile(v, { x: c.x + c.w - 14 - side, y: y + h + 8, w: side, h }, task.tiles[1]);
  }
  const w = wide ? full - side - 16 : full;
  // Schmal bleibt unten Platz für Skizze und Kacheln
  const end = wide ? bottom : bottom - 230;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (task.figure) {
    const lines = task.figure.map((f) => f[v.lang]);
    let size = 15;
    while (size > 11 && lines.some((l) => measure(v, l, size, 700) > w - 22)) size -= 0.5;
    const hs = lineHeights(v, lines, size, 700);
    const h = hs.reduce((sum, l) => sum + l.h, 0) + 10;
    panel(v, { x, y, w, h });
    let ly = y + 5;
    lines.forEach((l, i) => {
      text(v, l, x + 11, ly + hs[i]!.asc, { size, weight: 700 });
      ly += hs[i]!.h;
    });
    y += h + 8;
  }
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  if (task.options) {
    text(v, v.say('Tippe eine Antwort an, dann „Prüfen“.', 'Tap an answer, then “Check”.'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    // Zeilenhöhe nach längster Antwort
    const heights = task.options.map((o) => lineHeights(v, wrap(v, o[v.lang], w - 52, 13), 13).reduce((sum, l) => sum + l.h, 0));
    task.options.forEach((o, i) => {
      const h = Math.max(30, heights[i]! + 8);
      option(v, { x, y, w, h }, o[v.lang], i, s, solution);
      y += h + 5;
    });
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
  drawBottom(v, task, (solution && task.after) || task.sketch, o, { x, y: y + 6, w, h: bottom - y - 6 }, wide);
}

/** Skizze (und schmal die Fotos) füllen den Rest der Karte. */
function drawBottom<K, S, V extends View>(v: V, task: QuizTask<K, S>, sketch: S | null, o: QuizArt<K, S, V>, r: Rect, wide: boolean): void {
  if (wide) {
    if (sketch && r.h >= 90) o.sketch(v, { ...r, h: Math.min(o.maxSketch ?? 360, r.h) }, sketch);
    return;
  }
  // Mit Antwortknöpfen ist am Handy wenig Platz: dann nur die Skizze, dafür lesbar
  if (o.sketchFirst && task.options && r.h < 330) {
    if (sketch && r.h >= 90) o.sketch(v, r, sketch);
    return;
  }
  let sketchH = sketch ? Math.min(300, r.h - Math.max(96, Math.min(220, r.h * 0.4)) - 8) : 0;
  if (sketchH < 100) sketchH = 0;
  const h = Math.max(92, Math.min(300, r.h - (sketchH ? sketchH + 8 : 0)));
  const bottom = r.y + r.h;
  if (sketchH && sketch) o.sketch(v, { x: r.x, y: bottom - h - 8 - sketchH, w: r.w, h: sketchH }, sketch);
  const tw = (r.w - 8) / 2;
  task.tiles.forEach((k, i) => o.tile(v, { x: r.x + i * (tw + 8), y: bottom - h, w: tw, h }, k));
}

/** Antwortfeld zum Antippen (Nummer, Text, nach dem Prüfen ✓ oder ✗). */
export function option(v: View, rr: Rect, label: string, i: number, s: Pick<QuizState, 'answer' | 'verdict' | 'task'>, solution: boolean): void {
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
  const hs = lineHeights(v, lines, 13);
  let top = mid - hs.reduce((sum, l) => sum + l.h, 0) / 2;
  lines.forEach((ln, k) => {
    text(v, ln, rr.x + 32, top + hs[k]!.asc, { size: 13 });
    top += hs[k]!.h;
  });
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 15, weight: 700, color: col, align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${plain(label, v.lang)}`);
}
