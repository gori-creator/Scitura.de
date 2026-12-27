/** „Üben“: Bild zur Aufgabe auf dem Holztisch, daneben Frage, Antwort und Lösungsweg. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { FAIR_CASES } from './fair';
import { box, chocoPiece, cup, plate, sliceAngle, wedge } from './food';
import { inset, tiles } from './layout';
import { gridFor } from './model';
import { drawFigure } from './scene-fair';
import { drawShare } from './scene-share';
import { shadowOn, tag, write, type Block, type View } from './ui';
import type { Picture, Task } from './tasks';

export interface QuizState {
  q: number;
  level: 0 | 1 | 2;
  task: Task;
  answer: string;
  sel: number;
  verdict: { ok: boolean; empty: boolean } | null;
  tries: number;
}

export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries' | 'level'>): boolean => !!s.verdict && !s.verdict.empty && (s.verdict.ok || s.tries >= 2);

/** Ganze Pizza oder Leiste mit n Teilen; `on(i)` färbt. */
function pieces(v: View, a: Rect, shape: 'pizza' | 'strip', n: number, on: (i: number) => boolean, tap: boolean): void {
  const g = v.g;
  if (shape === 'pizza') {
    const R = Math.min(a.w, a.h) / 2;
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2;
    plate(v, cx, cy, R);
    for (let j = 0; j < n; j++) {
      wedge(v, cx, cy, R * 0.86, j, n, { dim: !on(j) });
      if (!tap) continue;
      const a0 = sliceAngle(j, n) + Math.PI / 2;
      const mid = (sliceAngle(j, n) + sliceAngle(j + 1, n)) / 2;
      v.hit({
        id: `q${j}`,
        label: v.say(`Teil ${j + 1} von ${n}`, `Part ${j + 1} of ${n}`),
        r: { x: cx + Math.cos(mid) * R * 0.55 - 16, y: cy + Math.sin(mid) * R * 0.55 - 16, w: 32, h: 32 },
        contains: (px, py) => {
          if (Math.hypot(px - cx, py - cy) > R) return false;
          let ang = Math.atan2(py - cy, px - cx) + Math.PI / 2;
          if (ang < 0) ang += Math.PI * 2;
          return ang >= a0 && ang < a0 + (Math.PI * 2) / n;
        },
      });
    }
    return;
  }
  const h = Math.min(110, a.h * 0.45);
  const y = a.y + (a.h - h) / 2;
  box(v, { x: a.x, y: y - 8, w: a.w, h: h + 16 }, v.th.bg);
  const pw = (a.w - 16) / n;
  for (let i = 0; i < n; i++) {
    const r: Rect = { x: a.x + 8 + i * pw + 1.5, y, w: pw - 3, h };
    roundRect(g, r.x, r.y, r.w, r.h, Math.min(7, pw / 4));
    g.fillStyle = on(i) ? v.th.series[3]! : withAlpha(v.th.muted, 0.16);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.5;
    g.stroke();
    if (tap) v.hit({ id: `q${i}`, label: v.say(`Teil ${i + 1} von ${n}`, `Part ${i + 1} of ${n}`), r });
  }
}

function picture(v: View, p: Picture, a: Rect, s: QuizState): void {
  const g = v.g;
  if (p.k === 'pieces' && p.shape === 'choco') {
    // noch vorhandene Stücke dunkel, weggegessene blass
    const { cols, rows } = gridFor(p.n);
    const cell = Math.min((a.w - 20) / cols, (a.h - 20) / rows, 110);
    for (let i = 0; i < p.n; i++) chocoPiece(v, { x: a.x + (a.w - cell * cols) / 2 + (i % cols) * cell, y: a.y + (a.h - cell * rows) / 2 + Math.floor(i / cols) * cell, w: cell, h: cell }, { dim: i >= p.filled });
  } else if (p.k === 'pieces') pieces(v, a, p.shape === 'pizza' ? 'pizza' : 'strip', p.n, (i) => i < p.filled, false);
  else if (p.k === 'cups') tiles(a, 2, 0.82, 8).forEach((t, w) => void cup(v, t, p.n, Math.max(0, Math.min(p.n, p.filled - w * p.n)), { labels: true }));
  else if (p.k === 'color') {
    const solved = !!s.verdict?.ok;
    pieces(v, { ...a, h: a.h - 30 }, p.shape, p.n, (i) => (s.sel & (1 << i)) !== 0, !solved);
    let count = 0;
    for (let i = 0; i < p.n; i++) if (s.sel & (1 << i)) count++;
    tag(v, v.say(`gefärbt: ${count} von ${p.n}`, `coloured: ${count} of ${p.n}`), a.x + a.w / 2, a.y + a.h - 12, { size: 15 });
  } else if (p.k === 'strip') {
    const h = Math.min(90, a.h * 0.3);
    const y = a.y + (a.h - h) / 2;
    box(v, { x: a.x, y: y - 46, w: a.w, h: h + 92 }, v.th.bg);
    write(v, p.top[v.lang], a.x + a.w / 2, y - 24, { size: 19, weight: 800, maxW: a.w - 16 });
    const pw = (a.w - 24) / p.n;
    for (let i = 0; i < p.n; i++) {
      roundRect(g, a.x + 12 + i * pw + 1.5, y, pw - 3, h, Math.min(7, pw / 4));
      g.fillStyle = i < p.z ? v.th.series[3]! : withAlpha(v.th.muted, 0.16);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.lineWidth = 1.5;
      g.stroke();
    }
    write(v, p.bottom[v.lang], a.x + a.w / 2, y + h + 26, { size: 21, weight: 800, color: v.th.series[0], maxW: a.w - 16 });
  } else if (p.k === 'share') drawShare(v, a, { m: p.m, kids: p.kids, st: 0, move: 1 });
  else if (p.k === 'wholes') {
    // `wholes` ganze Pizzen ungeschnitten, danach `rest` Stücke von n-teiligen Pizzen
    const total = p.wholes + Math.max(1, Math.ceil(p.rest / p.n));
    tiles(a, total, 1, 12).forEach((t, w) => {
      const R = t.w / 2;
      plate(v, t.x + R, t.y + R, R);
      if (w < p.wholes) wedge(v, t.x + R, t.y + R, R * 0.84, 0, 1);
      else for (let j = 0; j < p.n && (w - p.wholes) * p.n + j < p.rest; j++) wedge(v, t.x + R, t.y + R, R * 0.84, j, p.n);
    });
  } else if (p.k === 'line') {
    const y = a.y + a.h / 2 + 10;
    box(v, { x: a.x, y: y - 62, w: a.w, h: 112 }, v.th.bg);
    const x0 = a.x + 22;
    const unit = (a.w - 44) / p.wholes;
    g.strokeStyle = v.th.axis;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x0 - 8, y);
    g.lineTo(x0 + unit * p.wholes + 12, y);
    g.stroke();
    for (let j = 0; j <= p.wholes * p.n; j++) {
      const x = x0 + (j * unit) / p.n;
      const whole = j % p.n === 0;
      g.lineWidth = whole ? 3 : 1.6;
      g.beginPath();
      g.moveTo(x, y - (whole ? 13 : 8));
      g.lineTo(x, y + (whole ? 13 : 8));
      g.stroke();
      if (whole) write(v, String(j / p.n), x, y + 30, { size: 20, weight: 800 });
    }
    const x = x0 + (p.pos * unit) / p.n;
    g.fillStyle = v.th.series[1]!;
    g.beginPath();
    g.moveTo(x, y - 12);
    g.lineTo(x - 11, y - 30);
    g.lineTo(x + 11, y - 30);
    g.fill();
    write(v, '?', x, y - 46, { size: 22, weight: 800, color: v.th.series[1] });
  } else if (p.k === 'clock') {
    const R = Math.min(a.w, a.h) / 2;
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2;
    g.save();
    shadowOn(v, 12, 6);
    g.fillStyle = v.th.bg;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.75);
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, R * 0.8, -Math.PI / 2, -Math.PI / 2 + (p.z / p.n) * Math.PI * 2);
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.lineWidth = i % 3 === 0 ? 4 : 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(ang) * R * 0.85, cy + Math.sin(ang) * R * 0.85);
      g.lineTo(cx + Math.cos(ang) * R * 0.95, cy + Math.sin(ang) * R * 0.95);
      g.stroke();
    }
    write(v, '60', cx, cy - R * 0.66, { size: Math.max(13, R * 0.14), weight: 800 });
    tag(v, v.say('? Minuten', '? minutes'), cx, cy + R * 0.45, { size: 17 });
  } else {
    const side = Math.min(a.w, a.h);
    const r: Rect = { x: a.x + (a.w - side) / 2, y: a.y + (a.h - side) / 2, w: side, h: side };
    box(v, r, v.th.dark ? '#2b3342' : '#eef1f6');
    drawFigure(v, inset(r, 14), FAIR_CASES[p.nr - 1]!, { grid: showsSolution(s) && !v.veiled });
  }
}

export function drawQuiz(v: View, area: Rect, s: QuizState): void {
  picture(v, s.task.picture, inset(area, 18), s);
}

export function quizFeedback(v: View, s: QuizState): { text: string; ok: boolean; neutral: boolean } | null {
  const { verdict, task } = s;
  if (!verdict) return null;
  if (verdict.empty) {
    const need = task.input === 'color' ? v.say('Tippe zuerst auf Teile.', 'Tap some parts first.') : task.input === 'choice' ? v.say('Tippe zuerst eine Antwort an.', 'Tap an answer first.') : v.say('Trag zuerst deine Antwort ein.', 'Enter your answer first.');
    return { text: need, ok: false, neutral: true };
  }
  if (verdict.ok) return { text: v.say('✓ Richtig!', '✓ Correct!'), ok: true, neutral: false };
  return { text: showsSolution(s) ? v.say('✗ Noch nicht. So geht es:', '✗ Not yet. Here is how:') : `${v.say('✗ Noch nicht. Tipp:', '✗ Not yet. Hint:')} ${task.hint[v.lang]}`, ok: false, neutral: false };
}

export function quizPanel(v: View, s: QuizState): Block[] {
  const { task } = s;
  const say = v.say;
  const blocks: Block[] = [
    { t: 'text', text: say(`Aufgabe ${s.q}`, `Task ${s.q}`) + (s.level ? ` · ${s.level === 1 ? say('leicht', 'easy') : say('schwerer', 'harder')}` : ''), size: 13, color: v.th.muted },
    { t: 'text', text: task.question[v.lang], size: 18, weight: 700 },
  ];
  const solved = showsSolution(s) && !v.veiled;
  if (task.options) {
    blocks.push({
      t: 'chips',
      chips: task.options.map((o, i) => {
        const chosen = s.answer.trim() === String(i + 1);
        const right = solved && task.answer === i + 1;
        return { id: `ans:${i + 1}`, label: `${right ? '✓ ' : ''}${o[v.lang]}`, active: chosen || right, color: right ? v.th.series[2] : chosen ? v.th.series[1] : v.th.series[0] };
      }),
    });
  } else if (task.input !== 'color') {
    const unit = task.unit ? ` ${task.unit[v.lang]}` : '';
    blocks.push({ t: 'text', text: `${say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer}${unit}`, size: 17, weight: 700, color: v.th.series[0] });
  }
  const fb = quizFeedback(v, s);
  if (!fb) {
    const how = task.input === 'color' || task.input === 'choice' ? say('Dann „Prüfen“.', 'Then “Check”.') : say('Antwort unter der Bühne eintragen, dann „Prüfen“.', 'Enter it below, then “Check”.');
    blocks.push({ t: 'text', text: how, size: 13.5, color: v.th.muted });
    return blocks;
  }
  blocks.push({ t: 'text', text: fb.text, size: 16, weight: 800, color: fb.neutral ? v.th.muted : v.th.series[fb.ok ? 2 : 1] });
  if (solved) for (const l of task.solution) blocks.push({ t: 'text', text: l[v.lang], size: 15 });
  return blocks;
}
