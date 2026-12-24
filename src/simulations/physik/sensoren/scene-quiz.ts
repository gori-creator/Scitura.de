/** Ansicht „Üben“: Aufgabe mit Fotos, Skizze, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, box, card, dot, line, mainColor, okColor, paragraph, polyline, say, text, warnColor, wrap, type View } from './common';
import { BODY, instrument, node, resistor, symbolCell, wire } from './circuit';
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
    { key: 'personenwaage', caption: say(v, 'Personenwaage', 'bathroom scale') },
    { key: 'waschmaschine', caption: say(v, 'Waschmaschine', 'washing machine') },
    { key: 'handy', caption: say(v, 'Handy: viele Sensoren', 'phone: many sensors') },
    { key: 'kuehlschrank', caption: say(v, 'Kühlschrank', 'fridge') },
    { key: 'melder', caption: say(v, 'Bewegungsmelder', 'motion detector') },
    { key: 'parkhaus', caption: say(v, 'Parkhaus', 'car park') },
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
  if (task.symbols) {
    // Die vier Schaltzeichen stehen direkt unter der Frage.
    const h = wide ? 120 : 108;
    const cw = (w - 18) / 4;
    task.symbols.forEach((sym, i) => {
      const cell = { x: x + i * (cw + 6), y, w: cw, h };
      box(v, cell);
      symbolCell(v, cell, sym, 'ABCD'[i]!);
    });
    y += h + 8;
  }
  if (task.options) {
    if (task.symbols) {
      const bw = (w - 18) / 4;
      task.options.forEach((o, i) => drawOption(v, { x: x + i * (bw + 6), y, w: bw, h: 36 }, [o[v.lang]], o[v.lang], i, s, accent));
      y += 41;
    } else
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
  const withSketch = task.sketch !== 'symbols';
  const own = task.photos.length;
  if (wide) {
    const top = y + 6;
    if (withSketch && bottom - top >= 120) {
      // Die Skizze nimmt den ganzen freien Platz; Ergänzungsfotos braucht es dann nicht.
      photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, own), 230);
      bigSketch(v, { x, y: top, w, h: Math.min(330, bottom - top) }, task.sketch);
      return;
    }
    photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, 4), 170);
    photoGrid(v, x, top, w, bottom, list.slice(4, 4 + Math.max(1, Math.floor((w + 8) / 112))), 240);
  } else {
    let top = y + 4;
    if (withSketch && bottom - top >= 246) {
      const h = Math.min(230, bottom - top - 140);
      bigSketch(v, { x, y: top, w: full, h }, task.sketch);
      top += h + 8;
      photoGrid(v, x, top, full, bottom, list.slice(0, bottom - top >= 270 ? own : 2), 200);
      return;
    }
    photoGrid(v, x, top, full, bottom, list.slice(0, bottom - top >= 380 ? 6 : 4), 160);
  }
}

/** Skizze auf die freie Fläche vergrößern (höchstens 1,8-fach). */
function bigSketch(v: View, r: Rect, kind: Task['sketch']): void {
  const f = Math.max(1, Math.min(1.8, r.h / 150, r.w / (kind === 'chain' ? 330 : kind === 'sensor' ? 290 : 250)));
  v.g.save();
  v.g.translate(r.x, r.y);
  v.g.scale(f, f);
  sketch(v, { x: 0, y: 0, w: r.w / f, h: r.h / f }, kind);
  v.g.restore();
}

/** Skizze zum Thema der Aufgabe, ohne Zahlen und ohne die gefragte Größe zu zeigen. */
function sketch(v: View, r: Rect, kind: Task['sketch']): void {
  box(v, r);
  const cy = r.y + r.h / 2;
  const x0 = r.x + 16;
  const x1 = r.x + r.w - 16;
  if (kind === 'chain' || kind === 'sensor') {
    const names =
      kind === 'chain'
        ? [say(v, 'Größe', 'quantity'), say(v, 'Sensor', 'sensor'), say(v, 'Signal', 'signal'), say(v, 'Aktor', 'actuator')]
        : [say(v, 'Umgebung', 'surroundings'), say(v, 'Sensor', 'sensor'), say(v, 'Signal', 'signal')];
    const gap = 16;
    const w = (x1 - x0 - gap * (names.length - 1)) / names.length;
    names.forEach((n, i) => {
      const x = x0 + i * (w + gap);
      box(v, { x, y: cy - 18, w, h: 36 }, i === 1 ? { stroke: mainColor(v), width: 2 } : {});
      line(v, n, x + w / 2, cy + 4, w - 4, { size: 12, align: 'center', weight: 600 });
      if (i < names.length - 1) arrow(v, x + w + 1, cy, x + w + gap - 1, cy, mainColor(v), 2);
    });
  } else if (kind === 'divider' || kind === 'loaded') {
    const x = r.x + r.w * 0.42;
    const top = r.y + 8;
    const bottom = r.y + r.h - 8;
    const s = Math.min(1, (r.h - 16) / 132);
    const y1 = cy - 31 * s;
    const y2 = cy + 31 * s;
    wire(v, [[x - 50, top], [x, top], [x, y1 - BODY.h * s]]);
    wire(v, [[x, y1 + BODY.h * s], [x, y2 - BODY.h * s]]);
    wire(v, [[x, y2 + BODY.h * s], [x, bottom], [x - 50, bottom]]);
    wire(v, [[x, cy], [x + 50, cy]]);
    resistor(v, x, y1, 'fest', v.th.text, s);
    resistor(v, x, y2, 'fest', v.th.text, s);
    node(v, x, cy);
    text(v, 'U', x - 62, cy + 4, { size: 14, weight: 700 });
    text(v, 'R₁', x + 16, y1 + 4, { size: 13 });
    text(v, 'R₂', x + 16, y2 + 4, { size: 13 });
    if (kind === 'loaded') {
      wire(v, [[x + 50, cy], [x + 70, cy], [x + 70, y2 - BODY.h * s]]);
      wire(v, [[x + 70, y2 + BODY.h * s], [x + 70, bottom], [x, bottom]]);
      resistor(v, x + 70, y2, 'fest', v.th.text, s);
      node(v, x, bottom);
      text(v, say(v, 'Last', 'load'), x + 86, y2 + 4, { size: 12 });
    } else instrument(v, x + 63, cy, 'V', 12);
  } else if (kind === 'echo') {
    box(v, { x: x0, y: cy - 16, w: 34, h: 32 }, { fill: withAlpha(v.th.text, 0.45) });
    polyline(v, [[x1, r.y + 10], [x1, r.y + r.h - 10]], v.th.text, 5);
    arrow(v, x0 + 40, cy - 8, x1 - 8, cy - 8, warnColor(v), 1.8);
    arrow(v, x1 - 8, cy + 10, x0 + 40, cy + 10, okColor(v), 1.8);
    text(v, say(v, 'hin', 'out'), (x0 + x1) / 2, cy - 14, { align: 'center', size: 12, color: warnColor(v) });
    text(v, say(v, 'zurück', 'back'), (x0 + x1) / 2, cy + 28, { align: 'center', size: 12, color: okColor(v) });
  } else if (kind === 'threshold') {
    polyline(v, [[x0, cy - 18], [x1, cy - 18]], v.th.series[4]!, 1.8, [6, 4]);
    polyline(v, [[x0, cy + 18], [x1, cy + 18]], warnColor(v), 1.8, [6, 4]);
    const pts = Array.from({ length: 61 }, (_, i) => {
      const t = i / 60;
      return [x0 + t * (x1 - x0), cy - Math.cos(t * 2 * Math.PI) * 30 + Math.sin(t * 90) * 3] as const;
    });
    polyline(v, pts, mainColor(v), 1.8);
    text(v, 'U', x0, r.y + 16, { size: 13, weight: 700 });
  } else if (kind === 'gauge') {
    box(v, { x: x0, y: cy - 30, w: 16, h: 60 }, { fill: withAlpha(v.th.text, 0.4) });
    polyline(v, [[x0 + 16, cy - 6], [x1 - 60, cy + 8], [x1 - 20, cy + 20]], v.th.text, 2);
    polyline(v, [[x0 + 16, cy + 6], [x1 - 60, cy + 20], [x1 - 20, cy + 32]], v.th.text, 2);
    for (let k = 0; k < 7; k++) polyline(v, [[x0 + 30 + k * 6, cy - 9 + k], [x0 + 30 + k * 6, cy - 20 + k]], warnColor(v), 1.8);
    arrow(v, x1 - 24, cy - 20, x1 - 24, cy + 14, v.th.text, 2);
    text(v, 'F', x1 - 14, cy - 6, { size: 14, weight: 700 });
  } else if (kind === 'calib') {
    polyline(v, [[x0, r.y + r.h - 16], [x1, r.y + r.h - 16]], v.th.text, 1.4);
    polyline(v, [[x0, r.y + r.h - 16], [x0, r.y + 10]], v.th.text, 1.4);
    polyline(v, [[x0 + 16, r.y + r.h - 28], [x1 - 14, r.y + 18]], mainColor(v), 2);
    for (const [a, b] of [[0.2, 0.22], [0.5, 0.46], [0.78, 0.8]] as const) dot(v, x0 + a * (x1 - x0), r.y + r.h - 16 - b * (r.h - 30), 5, warnColor(v));
    text(v, 'ϑ', x0 + 8, r.y + 20, { size: 13 });
    text(v, 'U', x1 - 6, r.y + r.h - 22, { size: 13 });
  } else {
    box(v, { x: r.x + r.w / 2 - 70, y: cy - 26, w: 140, h: 52 }, { fill: withAlpha(v.th.text, 0.08) });
    text(v, '– – . – – – °C', r.x + r.w / 2, cy + 6, { size: 17, align: 'center', weight: 700, color: v.th.muted });
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const answer = s.answer.trim();
  const selected = answer === String(i + 1) || (!!s.task.symbols && answer.toUpperCase() === 'ABCD'[i]);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  if (s.task.symbols) {
    text(v, lines[0]!, rr.x + rr.w / 2, mid, { size: 15, weight: 700, align: 'center', base: 'middle', color: accent });
  } else {
    text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
    lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 16, { size: 12.5, base: 'middle' }));
  }
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
