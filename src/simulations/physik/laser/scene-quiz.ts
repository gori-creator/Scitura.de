/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, dot, line, mainColor, okColor, packet, paragraph, polyline, say, text, warnColor, wrap, type View } from './common';
import type { Sketch } from './tasks';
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
    { key: 'leuchte', caption: say(v, 'Experimentierleuchte', 'lab lamp') },
    { key: 'cd', caption: say(v, 'CD', 'CD') },
    { key: 'scanner', caption: say(v, 'Kassenscanner', 'checkout scanner') },
    { key: 'drucker', caption: say(v, 'Laserdrucker', 'laser printer') },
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
    let top = y + 6;
    if (bottom - top >= 120) {
      const h = Math.min(140, (bottom - top) * 0.5);
      sketch(v, { x, y: top, w, h }, task.sketch);
      top += h + 8;
    }
    photoGrid(v, x, top, w, bottom, list.slice(4, 8), 240);
  } else {
    let top = y + 4;
    if (bottom - top >= 226) {
      sketch(v, { x, y: top, w: full, h: Math.min(100, bottom - top - 126) }, task.sketch);
      top += Math.min(100, bottom - top - 126) + 8;
    }
    photoGrid(v, x, top, full, bottom, list.slice(0, 4), 150);
  }
}

/** Skizze zum Thema der Aufgabe, ohne Zahlen und ohne die gefragte Größe zu zeigen. */
function sketch(v: View, r: Rect, kind: Sketch): void {
  box(v, r);
  const cy = r.y + r.h / 2;
  const x0 = r.x + 16;
  const x1 = r.x + r.w - 16;
  const soft = withAlpha(v.th.text, 0.45);
  if (kind === 'levels') {
    polyline(v, [[x0, r.y + r.h * 0.78], [x1, r.y + r.h * 0.78]], v.th.text, 2);
    polyline(v, [[x0, r.y + r.h * 0.3], [x1, r.y + r.h * 0.3]], v.th.text, 2);
    for (let i = 0; i < 6; i++) dot(v, x0 + 14 + i * 16, r.y + r.h * 0.78 - 6, 4, mainColor(v));
    for (let i = 0; i < 2; i++) dot(v, x0 + 14 + i * 16, r.y + r.h * 0.3 - 6, 4, warnColor(v));
    text(v, 'E₂', x1, r.y + r.h * 0.3 - 6, { align: 'right', size: 12, color: v.th.muted });
    text(v, 'E₁', x1, r.y + r.h * 0.78 - 6, { align: 'right', size: 12, color: v.th.muted });
  } else if (kind === 'photons') {
    for (let k = 0; k < 4; k++) packet(v, x0 + 40 + (k * (x1 - x0 - 80)) / 3, cy + (k % 2 ? 10 : -10), 0, 12, badColor(v));
  } else if (kind === 'echo') {
    box(v, { x: x0, y: cy - 16, w: 34, h: 32 }, { fill: soft });
    polyline(v, [[x1, r.y + 10], [x1, r.y + r.h - 10]], v.th.text, 5);
    polyline(v, [[x0 + 40, cy - 6], [x1 - 6, cy - 6]], badColor(v), 1.6, [6, 4]);
    polyline(v, [[x1 - 6, cy + 8], [x0 + 40, cy + 8]], mainColor(v), 1.6, [6, 4]);
    text(v, say(v, 'hin', 'out'), (x0 + x1) / 2, cy - 12, { align: 'center', size: 12, color: badColor(v) });
    text(v, say(v, 'zurück', 'back'), (x0 + x1) / 2, cy + 24, { align: 'center', size: 12, color: mainColor(v) });
  } else if (kind === 'spot') {
    polyline(v, [[x0, cy - 3], [x1, cy - r.h * 0.3]], badColor(v), 1.6);
    polyline(v, [[x0, cy + 3], [x1, cy + r.h * 0.3]], badColor(v), 1.6);
    polyline(v, [[x1, r.y + 10], [x1, r.y + r.h - 10]], v.th.text, 4);
    text(v, 'θ', x0 + 46, cy + 4, { size: 14 });
  } else if (kind === 'cavity') {
    polyline(v, [[x0, r.y + 14], [x0, r.y + r.h - 14]], v.th.text, 6);
    polyline(v, [[x1 - 26, r.y + 14], [x1 - 26, r.y + r.h - 14]], mainColor(v), 6);
    for (let k = 0; k < 2; k++) packet(v, x0 + 40 + (k * (x1 - x0 - 90)), cy + (k ? 8 : -8), 0, 10, badColor(v));
    polyline(v, [[x1 - 22, cy], [x1, cy]], badColor(v), 3);
    text(v, 'L', (x0 + x1) / 2, r.y + r.h - 10, { align: 'center', size: 13 });
  } else {
    const R = Math.min(r.h * 0.36, 34);
    const cx = x0 + (x1 - x0) * 0.65;
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    for (const k of [-1, 1]) polyline(v, [[x0, cy + k * 8], [cx - R, cy + k * 8], [cx + R, cy]], warnColor(v), 1.8);
  }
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
