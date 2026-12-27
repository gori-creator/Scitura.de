/** „Üben“: Aufgabenkarte mit Auswahl oder Zahl, Skizze (Graph, Tabelle) und Lösungsweg. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { picture } from './scene-kind';
import { box3d, card, chip, label, para, wrap, type View } from './ui';
import type { GraphSpec, Task } from './tasks';

export interface QuizState {
  q: number;
  task: Task;
  answer: string;
  /** null: noch nicht geprüft; got null: Eingabe fehlt */
  verdict: { ok: boolean; got: number | null } | null;
  tries: number;
  level: 0 | 1 | 2;
}

export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => !!s.verdict && s.verdict.got !== null && (s.verdict.ok || s.tries >= 2);

function graphs(v: View, r: Rect, spec: GraphSpec): void {
  const g = v.g;
  const th = v.th;
  const f = (c: GraphSpec['curves'][number], x: number) => (c.m !== undefined ? c.a + c.m * x : c.a * (c.b ?? 1) ** x);
  let max = 0;
  for (const c of spec.curves) max = Math.max(max, f(c, 0), f(c, spec.span));
  const single = spec.curves.length === 1;
  const gap = 8;
  const w = (r.w - gap * (spec.curves.length - 1)) / spec.curves.length;
  spec.curves.forEach((c, i) => {
    const x0 = r.x + i * (w + gap);
    const left = x0 + 20;
    const bottom = r.y + r.h - 16;
    const top = r.y + 18;
    const right = x0 + w - 8;
    const px = (x: number) => left + (x / spec.span) * (right - left);
    const py = (y: number) => bottom - (y / (max * 1.05)) * (bottom - top);
    g.strokeStyle = th.grid;
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k <= spec.span; k++) {
      g.moveTo(px(k), top);
      g.lineTo(px(k), bottom);
    }
    g.stroke();
    g.strokeStyle = th.axis;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(left, top);
    g.lineTo(left, bottom);
    g.lineTo(right, bottom);
    g.stroke();
    label(v, String(c.a), left - 5, py(c.a) + 4, 18, { size: 11, color: th.muted, align: 'right' });
    label(v, '1', px(1), bottom + 12, 14, { size: 11, color: th.muted, align: 'center' });
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.8;
    g.save();
    g.beginPath();
    g.rect(left, top - 2, right - left, bottom - top + 4);
    g.clip();
    g.beginPath();
    for (let k = 0; k <= 60; k++) {
      const x = (k / 60) * spec.span;
      const y = py(f(c, x));
      if (k) g.lineTo(px(x), y);
      else g.moveTo(px(x), y);
    }
    g.stroke();
    g.restore();
    if (!single) label(v, `${'ABC'[i]}`, (left + right) / 2, r.y + 14, w, { size: 14, weight: 700, align: 'center' });
  });
}

function tableSketch(v: View, r: Rect, t: NonNullable<Task['table']>): number {
  const g = v.g;
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.05);
  g.fillRect(r.x, r.y, r.w, 62);
  const head = v.compact ? 62 : 110;
  const colW = (r.w - head) / 5;
  [t.x[v.lang], t.y[v.lang]].forEach((name, k) => {
    const y = r.y + 22 + k * 28;
    label(v, name, r.x + 6, y, head - 8, { size: 12.5, weight: 700, color: v.th.muted });
    for (let i = 0; i < 5; i++) label(v, k ? v.fmt.num(t.values[i]!, 2) : String(i), r.x + head + colW * (i + 0.5), y, colW - 3, { size: 14, weight: k ? 700 : 500, align: 'center' });
  });
  return 70;
}

/** „Vorher → nachher“: zwei Säulen mit den Angaben, das Gesuchte gestrichelt mit „?“. */
function beforeAfter(v: View, r: Rect, k: NonNullable<Task['sketch']>): void {
  const g = v.g;
  const th = v.th;
  const total = Math.min(r.w, 470);
  const x0 = r.x + (r.w - total) / 2;
  const floor = r.y + r.h - 12;
  const top = r.y + 58;
  const full = floor - top;
  const bw = Math.min(96, total * 0.24);
  const d = 14;
  const [h1, h2] = k.dir > 0 ? [full * 0.55, full] : k.dir < 0 ? [full, full * 0.55] : [full * 0.8, full * 0.8];
  box3d(v, x0, floor, total - d, 6, d, th.muted);
  const bar = (x: number, h: number, text: string, color: string) => {
    if (text === '?') {
      g.save();
      roundRect(g, x, floor - h, bw, h - 2, 4);
      g.fillStyle = withAlpha(color, 0.12);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.stroke();
      g.restore();
      label(v, '?', x + bw / 2, floor - h / 2 + 10, bw, { size: 28, weight: 700, align: 'center', color });
      return;
    }
    box3d(v, x, floor - h, bw, h, d, color);
    label(v, text, x + (bw + d) / 2, floor - h - d * 0.6 - 7, bw + 40, { size: 15, weight: 700, align: 'center' });
  };
  const xa = x0 + total * 0.08;
  const xb = x0 + total * 0.92 - bw - d;
  bar(xa, h1, k.from[v.lang], th.series[0]!);
  bar(xb, h2, k.to[v.lang], th.series[4]!);
  // Pfeil mit der Angabe zwischen den Säulen
  const ax = xa + bw + d + 14;
  const bx = xb - 12;
  const ay = floor - full * 0.32;
  g.save();
  g.strokeStyle = th.series[3]!;
  g.fillStyle = th.series[3]!;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx - 8, ay);
  g.stroke();
  g.beginPath();
  g.moveTo(bx, ay);
  g.lineTo(bx - 12, ay - 7);
  g.lineTo(bx - 12, ay + 7);
  g.fill();
  g.restore();
  const lines = wrap(v, k.over[v.lang], bx - ax, 14, 700);
  lines.forEach((ln, i) => label(v, ln, (ax + bx) / 2, ay - 12 - (lines.length - 1 - i) * 18, bx - ax, { size: 14, weight: 700, align: 'center', color: th.series[3]! }));
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const th = v.th;
  const inner = card(v, r, v.say(`Aufgabe ${s.q}`, `Task ${s.q}`), th.series[0]);
  const level = s.level === 0 ? v.say('Start', 'start') : s.level === 1 ? v.say('Grundlagen', 'basics') : v.say('erweitert', 'advanced');
  label(v, level, r.x + r.w - 12, r.y + 22, r.w * 0.4, { size: 12.5, color: th.muted, align: 'right' });
  const wide = !v.compact && !!task.graph && task.graph.curves.length === 1;
  const sideW = wide ? inner.w * 0.4 : 0;
  const w = inner.w - sideW - (wide ? 14 : 0);
  const x = inner.x;
  const bottom = inner.y + inner.h;
  let y = inner.y;
  y += para(v, task.question[v.lang], x, y, w, { size: v.compact ? 14.5 : 16, weight: 500, maxLines: 8 }) + 10;
  if (task.table) y += tableSketch(v, { x, y, w, h: 62 }, task.table);
  if (task.graph) {
    if (wide) graphs(v, { x: x + w + 14, y: inner.y, w: sideW, h: Math.min(inner.h * 0.9, 420) }, task.graph);
    else {
      const h = Math.min(v.compact ? 220 : 280, (bottom - y) * 0.55);
      graphs(v, { x, y, w, h }, task.graph);
      y += h + 10;
    }
  }
  const shownSolution = showsSolution(s) && !v.veiled;
  const chosen = (i: number) => s.answer.trim() === String(i + 1);
  if (task.options) {
    const short = task.options.every((o) => o[v.lang].length < 16);
    const cols = short ? task.options.length : 1;
    const bw = (w - 6 * (cols - 1)) / cols;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], bw - 20, 13);
      const h = Math.max(42, lines.length * 17 + 16);
      const right = shownSolution && task.answer === i + 1;
      const color = right ? th.series[2]! : chosen(i) ? th.series[1]! : th.series[0]!;
      const rect: Rect = { x: x + (short ? i * (bw + 6) : 0), y, w: bw, h };
      if (lines.length === 1) chip(v, rect, `${right ? '✓ ' : ''}${o[v.lang]}`, color, { active: chosen(i) || right, id: `ans:${i + 1}`, aria: o[v.lang] });
      else {
        chip(v, rect, '', color, { active: chosen(i) || right, id: `ans:${i + 1}`, aria: o[v.lang] });
        lines.forEach((ln, k) => label(v, ln, rect.x + rect.w / 2, rect.y + h / 2 - ((lines.length - 1) * 17) / 2 + k * 17 + 4.5, bw - 12, { size: 13, align: 'center' }));
      }
      if (!short) y += h + 6;
      else if (i === task.options!.length - 1) y += h + 6;
    });
  } else {
    const unit = task.unit[v.lang];
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 40 };
    chip(v, rect, '', th.series[0]!, { active: s.answer !== '' });
    label(v, `${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer} ${unit}`, x + 12, y + 25, rect.w - 20, { size: 14, weight: 700 });
    y += 48;
  }
  // Skizze bzw. Bild zur Aufgabe in die freie Fläche darunter (nur solange kein Lösungsweg Platz braucht)
  const free = bottom - y - 70;
  if (!shownSolution && free > 110) {
    const h = Math.min(free, v.compact ? 230 : 270);
    const area: Rect = { x, y: y + 60 + (free - h) / 2, w, h };
    if (task.sketch) beforeAfter(v, area, task.sketch);
    else if (task.picture) picture(v, task.picture, { ...area, x: x + w * 0.2, w: w * 0.6, h: Math.min(h, 200) });
  }
  if (!s.verdict) {
    para(v, task.options ? v.say('Antwort antippen, dann „Prüfen“.', 'Tap an answer, then “Check”.') : v.say('Zahl unter der Bühne eintragen, dann „Prüfen“.', 'Enter the number below, then “Check”.'), x, y, w, { size: 13, color: th.muted });
    return;
  }
  const msg = s.verdict.got === null
    ? v.say('Deine Antwort fehlt noch.', 'Your answer is still missing.')
    : s.verdict.ok
      ? v.say('✓ Richtig!', '✓ Correct!')
      : shownSolution
        ? v.say('✗ Noch nicht. So geht es:', '✗ Not yet. Here is how:')
        : v.say(`✗ Noch nicht. Tipp: ${task.hint.de}`, `✗ Not yet. Hint: ${task.hint.en}`);
  y += para(v, msg, x, y + 4, w, { size: 14, weight: 700, color: s.verdict.ok ? th.series[2]! : th.series[1]! }) + 10;
  if (shownSolution) {
    const size = 13.5;
    const lines = task.solution.flatMap((l) => wrap(v, l[v.lang], w - 20, size));
    const lh = Math.min(20, Math.max(14, (bottom - y - 8) / Math.max(1, lines.length)));
    v.g.fillStyle = withAlpha(th.series[2]!, 0.1);
    v.g.fillRect(x, y, w, lines.length * lh + 10);
    lines.forEach((ln, i) => label(v, ln, x + 10, y + 6 + (i + 0.75) * lh, w - 20, { size }));
  }
}
