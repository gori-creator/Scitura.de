/** „Üben“: Aufgabenkarte mit Skizze, Auswahl oder Zahl und Lösungsweg. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { drawDoor } from './doors';
import { card, chip, label, mark, para, wrap, type View } from './ui';
import type { Sketch, Task } from './tasks';

export interface QuizState {
  q: number;
  task: Task;
  answer: string;
  /** null: noch nicht geprüft; got null: Eingabe fehlt */
  verdict: { ok: boolean; got: number | null } | null;
  tries: number;
}

export const showsSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => !!s.verdict && s.verdict.got !== null && (s.verdict.ok || s.tries >= 2);

function coinDot(v: View, x: number, y: number, r: number, gold: boolean): void {
  const g = v.g;
  g.fillStyle = gold ? '#f2b705' : '#c3cad3';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 1;
  g.stroke();
  label(v, gold ? 'G' : 'S', x, y + r * 0.38, r * 2, { size: Math.max(11, r), weight: 800, color: '#2b2320', align: 'center' });
}

function sketch(v: View, r: Rect, s: Sketch, solved: boolean): void {
  const g = v.g;
  const th = v.th;
  if (s.kind === 'doors') {
    const cols = s.n > 6 && r.w < 480 ? Math.ceil(s.n / 2) : s.n;
    const rows = Math.ceil(s.n / cols);
    const noteH = s.note ? 24 : 0;
    const dw = Math.min(118, (r.w - 8) / cols / 1.26, (r.h - noteH - 30 * rows) / rows / 1.7);
    const gap = dw * 0.26;
    const dh = dw * 1.7;
    const y0 = r.y + (r.h - rows * (dh + 30) - noteH) / 2 + 6;
    for (let i = 0; i < s.n; i++) {
      const inRow = Math.min(cols, s.n - Math.floor(i / cols) * cols);
      const x = r.x + (r.w - inRow * (dw + gap) + gap) / 2 + (i % cols) * (dw + gap);
      const y = y0 + Math.floor(i / cols) * (dh + 30);
      const open = s.opened.includes(i);
      const known = s.car !== undefined;
      drawDoor(v, { x, y, w: dw, h: dh }, { open: open ? 1 : 0, prize: i === s.car ? 'car' : 'goat', number: i + 1, frame: i === s.chosen ? th.series[0]! : null, small: dw < 34 });
      let text = i === s.chosen ? v.say('Wahl', 'pick') : '';
      if (known && i === s.car) text = text ? v.say('Wahl, Auto', 'pick, car') : v.say('Auto', 'car');
      label(v, text, x + dw / 2, y + dh + 17, dw + gap, { size: 12, weight: 700, color: i === s.chosen ? th.series[0]! : th.text, align: 'center' });
      if (!open && !known && i !== s.chosen) label(v, '?', x + dw / 2, y + dh * 0.68, dw, { size: Math.max(14, dw * 0.4), weight: 800, color: '#ffffff', align: 'center' });
    }
    if (s.note) label(v, s.note[v.lang], r.x + r.w / 2, y0 + rows * (dh + 30) + 14, r.w - 8, { size: 13, weight: 700, align: 'center' });
    return;
  }
  if (s.kind === 'tree') {
    const w = Math.min(r.w, 560);
    const x0 = r.x + (r.w - w) / 2;
    const h = Math.min(r.h, 250);
    const y0 = r.y + (r.h - h) / 2;
    const ends: [number, number, 'car' | 'goat'][] = [
      [x0 + w * 0.72, y0 + h * 0.2, 'car'],
      [x0 + w * 0.72, y0 + h * 0.8, 'goat'],
    ];
    for (const [x, y, k] of ends) {
      g.strokeStyle = k === s.ask ? th.series[0]! : th.muted;
      g.lineWidth = k === s.ask ? 4 : 1.8;
      g.beginPath();
      g.moveTo(x0 + 14, y0 + h / 2);
      g.lineTo(x, y);
      g.stroke();
      const mx = (x0 + 14 + x) / 2;
      const my = (y0 + h / 2 + y) / 2;
      const other = k === 'car' ? `1/${s.n}` : `${s.n - 1}/${s.n}`;
      const text = k === s.ask && !solved ? '?' : other;
      g.fillStyle = th.bg;
      roundRect(g, mx - 24, my - 12, 48, 24, 6);
      g.fill();
      label(v, k === s.ask ? text : '…', mx, my + 5, 46, { size: 15, weight: 800, color: k === s.ask ? th.series[0]! : th.muted, align: 'center' });
      chip(v, { x: x - 4, y: y - 17, w: Math.min(130, x0 + w - x), h: 34 }, k === 'car' ? v.say('Auto', 'car') : v.say('Ziege', 'goat'), th.series[3]!);
    }
    g.fillStyle = th.text;
    g.beginPath();
    g.arc(x0 + 14, y0 + h / 2, 5, 0, Math.PI * 2);
    g.fill();
    return;
  }
  if (s.kind === 'series') {
    const cols = Math.min(10, s.games);
    const rows = Math.ceil(s.games / cols);
    const cell = Math.min(40, (r.w - 8) / cols, (r.h - 26) / rows);
    const x0 = r.x + (r.w - cell * cols) / 2;
    const y0 = r.y + (r.h - cell * rows - 22) / 2;
    for (let i = 0; i < s.games; i++) mark(v, x0 + (i % cols) * cell + cell / 2, y0 + Math.floor(i / cols) * cell + cell / 2, cell * 0.36, i < s.wins);
    label(v, `${s.strategy[v.lang]}: ${s.wins} ✓ · ${s.games - s.wins} ✗`, r.x + r.w / 2, y0 + rows * cell + 18, r.w, { size: 13, weight: 700, align: 'center' });
    return;
  }
  if (s.kind === 'boxes') {
    const n = s.boxes.length;
    const bw = Math.min(150, (r.w - 8) / n - 8);
    const bh = Math.min(bw * 0.7, r.h - 24);
    const x0 = r.x + (r.w - n * (bw + 8) + 8) / 2;
    const y = r.y + (r.h - bh - 18) / 2;
    s.boxes.forEach((b, i) => {
      const x = x0 + i * (bw + 8);
      g.fillStyle = '#9a6a32';
      roundRect(g, x, y, bw, bh, 6);
      g.fill();
      for (const k of [0, 1]) coinDot(v, x + bw * (k ? 0.72 : 0.28), y + bh / 2, Math.min(bw * 0.19, bh * 0.34), b[k]!);
      label(v, v.say(`Nr. ${i + 1}`, `no. ${i + 1}`), x + bw / 2, y + bh + 16, bw, { size: 12, color: th.muted, align: 'center' });
    });
    return;
  }
  const cw = Math.min(160, (r.w - 24) / 3);
  const ch = Math.min(r.h - 12, cw * 1.25);
  const x0 = r.x + (r.w - 3 * cw - 24) / 2;
  const y = r.y + (r.h - ch) / 2;
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * (cw + 12);
    g.fillStyle = '#3f4453';
    roundRect(g, x, y, cw, ch, 8);
    g.fill();
    g.fillStyle = '#c4cad6';
    for (let k = 1; k < 5; k++) g.fillRect(x + (cw * k) / 5 - 2, y + 6, 4, ch - 34);
    g.fillStyle = i === s.ask ? th.series[0]! : '#ffffff';
    roundRect(g, x + cw / 2 - 16, y + 12, 32, 32, 6);
    g.fill();
    label(v, 'ABC'[i]!, x + cw / 2, y + 35, 30, { size: 19, weight: 800, color: i === s.ask ? textOn(th.series[0]!, th) : '#20232c', align: 'center' });
    const note = i === s.named ? v.say('nicht frei', 'stays') : i === s.ask ? (solved ? '' : '?') : '';
    label(v, note, x + cw / 2, y + ch - 10, cw - 6, { size: note === '?' ? 18 : 12, weight: 800, color: '#ffffff', align: 'center' });
  }
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const th = v.th;
  const inner = card(v, r, v.say(`Aufgabe ${s.q}`, `Task ${s.q}`));
  label(v, task.level === 1 ? v.say('Grundlagen', 'basics') : v.say('Erweitert', 'advanced'), r.x + r.w - 12, r.y + 22, r.w * 0.4, { size: 12.5, color: th.muted, align: 'right' });
  const w = inner.w;
  const x = inner.x;
  const bottom = inner.y + inner.h;
  let y = inner.y;
  y += para(v, task.question[v.lang], x, y, w, { size: v.compact ? 14 : 16.5, weight: 500, maxLines: 9 }) + 16;
  const shown = showsSolution(s);
  const short = !!task.options && task.options.length < 4 && task.options.every((o) => o[v.lang].length < 22) && w / task.options.length > 130;
  // Die Skizze bekommt, was Antworten und Rückmeldung nicht brauchen
  const answers = task.options ? (short ? 46 : task.options.length * (v.compact ? 58 : 44)) : 48;
  const sketchH = Math.max(70, Math.min(v.compact ? 270 : 300, bottom - y - answers - (shown ? (v.compact ? 140 : 100) : v.compact ? 56 : 36)));
  sketch(v, { x, y, w, h: sketchH }, task.sketch, shown);
  y += sketchH + 8;
  const chosen = (i: number) => s.answer.trim() === String(i + 1);
  if (task.options) {
    const bw = short ? (w - 6 * (task.options.length - 1)) / task.options.length : w;
    const all = task.options.map((o) => wrap(v, o[v.lang], bw - 20, 13));
    const same = Math.max(...all.map((l) => l.length));
    task.options.forEach((o, i) => {
      const lines = all[i]!;
      const h = Math.max(38, (short ? same : lines.length) * 17 + 12);
      const right = shown && task.answer === i + 1;
      const color = right ? th.series[2]! : chosen(i) ? th.series[1]! : th.series[0]!;
      const rect: Rect = { x: x + (short ? i * (bw + 6) : 0), y, w: bw, h };
      chip(v, rect, '', color, { active: chosen(i) || right, id: `ans:${i + 1}`, aria: o[v.lang] });
      lines.forEach((ln, k) => label(v, `${right && k === 0 ? '✓ ' : ''}${ln}`, rect.x + rect.w / 2, rect.y + h / 2 - ((lines.length - 1) * 17) / 2 + k * 17 + 4.5, bw - 12, { size: 13, weight: chosen(i) || right ? 700 : 500, align: 'center' }));
      if (!short || i === task.options!.length - 1) y += h + 6;
    });
  } else {
    const rect: Rect = { x, y, w: Math.min(w, 340), h: 40 };
    chip(v, rect, '', th.series[0]!, { active: s.answer !== '' });
    label(v, `${v.say('Deine Antwort', 'Your answer')}: ${s.answer === '' ? '…' : s.answer} ${task.unit[v.lang]}`, x + 12, y + 25, rect.w - 20, { size: 14, weight: 700 });
    y += 48;
  }
  if (!s.verdict) {
    para(v, task.options ? v.say('Antwort antippen, dann „Prüfen“.', 'Tap an answer, then “Check”.') : v.say('Zahl unter „Deine Antwort“ eintragen, dann „Prüfen“.', 'Enter the number under “Your answer”, then “Check”.'), x, y, w, { size: 13, color: th.muted });
    return;
  }
  const msg = s.verdict.got === null ? v.say('Deine Antwort fehlt noch.', 'Your answer is still missing.') : s.verdict.ok ? v.say('✓ Richtig!', '✓ Correct!') : shown ? v.say('✗ Noch nicht. So geht es:', '✗ Not yet. Here is how:') : v.say(`✗ Noch nicht. Tipp: ${task.hint.de}`, `✗ Not yet. Hint: ${task.hint.en}`);
  y += para(v, msg, x, y + 2, w, { size: 14, weight: 700, color: s.verdict.got !== null && s.verdict.ok ? th.series[2]! : th.series[1]! }) + 8;
  if (shown) {
    let size = 13.5;
    let lines = task.solution.flatMap((l) => wrap(v, l[v.lang], w - 20, size));
    while (size > 11 && lines.length * size * 1.4 + 10 > bottom - y) {
      size -= 0.5;
      lines = task.solution.flatMap((l) => wrap(v, l[v.lang], w - 20, size));
    }
    const lh = Math.min(20, Math.max(13, (bottom - y - 10) / Math.max(1, lines.length)));
    v.g.fillStyle = withAlpha(th.series[2]!, 0.1);
    v.g.fillRect(x, y, w, lines.length * lh + 10);
    lines.forEach((ln, i) => label(v, ln, x + 10, y + 6 + (i + 0.75) * lh, w - 20, { size }));
  }
}
