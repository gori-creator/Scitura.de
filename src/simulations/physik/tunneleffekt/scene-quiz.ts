/** Ansicht „Üben“: Aufgabe mit Fotos, Antworten zum Antippen oder Zahl eintragen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { altColor, arrow, badColor, box, card, dot, mainColor, okColor, paragraph, polyline, say, text, warnColor, wrap, line, type View } from './common';
import type { Sketch, Task, Verdict } from './tasks';
import { photoGrid, shot, type Shot } from './tiles';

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
export function quizShots(task: Task): Shot[] {
  const extras = [shot('lupe'), shot('laptop'), shot('wafer'), shot('kamera'), shot('handy'), shot('sdkarte')];
  const seen = new Set<string>();
  return [...task.photos, ...extras].filter((p) => !seen.has(p.key) && !!seen.add(p.key));
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : altColor(v);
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
      option(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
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
  const list = quizShots(task);
  if (wide) {
    photoGrid(v, c.x + c.w - 12 - side, c.y + 56, side, bottom, list.slice(0, 6), 170);
    let top = y + 6;
    if (bottom - top >= 120) {
      const h = Math.min(170, bottom - top - 120 >= 130 ? (bottom - top) * 0.45 : bottom - top);
      sketch(v, { x, y: top, w, h }, task.sketch);
      top += h + 8;
    }
    photoGrid(v, x, top, w, bottom, list.slice(6, 10), 230);
  } else {
    let top = y + 4;
    if (bottom - top >= 232) {
      const h = Math.min(120, bottom - top - 122);
      sketch(v, { x, y: top, w: full, h }, task.sketch);
      top += h + 8;
    }
    photoGrid(v, x, top, full, bottom, list.slice(0, 6), 150);
  }
}

/** Skizze zum Thema der Aufgabe, ohne Zahlen und ohne die gefragte Größe zu zeigen. */
function sketch(v: View, r: Rect, kind: Sketch): void {
  box(v, r);
  const cy = r.y + r.h / 2;
  const x0 = r.x + 16;
  const x1 = r.x + r.w - 16;
  const mid = (x0 + x1) / 2;
  const base = r.y + r.h - 24;
  const top = r.y + 14;
  const g = v.g;
  const barrier = (height: number): void => {
    g.save();
    roundRect(g, mid - 22, base - height, 44, height, 3);
    g.fillStyle = withAlpha(altColor(v), 0.3);
    g.fill();
    g.restore();
    polyline(v, [[x0, base], [mid - 22, base], [mid - 22, base - height], [mid + 22, base - height], [mid + 22, base], [x1, base]], v.th.text, 2);
  };
  if (kind === 'barrier' || kind === 'wave') {
    const h = (base - top) * 0.9;
    barrier(h);
    const e = base - h * 0.55;
    polyline(v, [[x0, e], [x1, e]], badColor(v), 1.4, [6, 4]);
    text(v, 'E', x0 + 2, e - 6, { size: 13, weight: 700, color: badColor(v), halo: true });
    text(v, 'V', mid, base - h - 4, { size: 13, weight: 700, align: 'center' });
    text(v, 'd', mid, base + 17, { size: 13, weight: 700, align: 'center' });
    if (kind === 'wave') {
      const pts: [number, number][] = [];
      const amp = (base - top) * 0.2;
      for (let px = x0; px <= mid - 22; px += 2) pts.push([px, base - h * 0.3 - amp * Math.sin((px - mid + 22) / 9)]);
      polyline(v, pts, mainColor(v), 2);
      text(v, '?', (mid + 22 + x1) / 2, base - h * 0.3 + 5, { size: 18, weight: 700, align: 'center', color: v.th.muted });
    }
  } else if (kind === 'stm') {
    const sy = base - 4;
    for (let i = 0; i < 9; i++) dot(v, x0 + 16 + (i * (x1 - x0 - 32)) / 8, sy, 10, withAlpha(mainColor(v), 0.6));
    const tipY = sy - 34;
    g.save();
    g.beginPath();
    g.moveTo(mid, tipY);
    g.lineTo(mid - 24, top);
    g.lineTo(mid + 24, top);
    g.closePath();
    g.fillStyle = withAlpha(v.th.text, 0.22);
    g.fill();
    g.strokeStyle = v.th.text;
    g.stroke();
    g.restore();
    arrow(v, mid + 40, tipY, mid + 40, sy - 14, v.th.text, 1.2, 6);
    arrow(v, mid + 40, sy - 14, mid + 40, tipY, v.th.text, 1.2, 6);
    text(v, say(v, 'Abstand', 'gap'), mid + 48, (tipY + sy - 14) / 2 + 4, { size: 12, color: v.th.muted });
  } else if (kind === 'alpha') {
    const cx = x0 + 46;
    for (let i = 0; i < 14; i++) dot(v, cx + Math.cos(i * 2.4) * 4 * Math.sqrt(i), cy + Math.sin(i * 2.4) * 4 * Math.sqrt(i), 6, i % 2 ? mainColor(v) : warnColor(v));
    arrow(v, cx + 28, cy, x1 - 52, cy, okColor(v), 2);
    for (const [dx, dy, c] of [[-4, -4, warnColor(v)], [4, -4, mainColor(v)], [-4, 4, mainColor(v)], [4, 4, warnColor(v)]] as const) dot(v, x1 - 36 + dx, cy + dy, 5, c);
    text(v, 'α', x1 - 36, cy - 18, { size: 15, weight: 700, align: 'center' });
    text(v, say(v, 'Kern', 'nucleus'), cx, base + 17, { size: 12, color: v.th.muted, align: 'center' });
  } else if (kind === 'count') {
    barrier((base - top) * 0.8);
    for (let i = 0; i < 5; i++) dot(v, x0 + 14 + i * 16, base - 12, 6, mainColor(v));
    arrow(v, x0 + 96, base - 12, mid - 30, base - 12, mainColor(v), 1.8);
    text(v, '?', (mid + 22 + x1) / 2, base - 12, { size: 18, weight: 700, align: 'center', color: v.th.muted });
  } else {
    const y = [top, top + (base - top) * 0.4, top + (base - top) * 0.7];
    for (const [k, c] of [mainColor(v), warnColor(v), okColor(v)].entries()) box(v, { x: x0 + 8, y: y[k]!, w: x1 - x0 - 16, h: (base - top) * 0.24 }, { fill: withAlpha(c, 0.25) });
    for (let i = 0; i < 6; i++) dot(v, x0 + 40 + i * 22, y[1]! + (base - top) * 0.12, 5, mainColor(v));
  }
}

function option(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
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
