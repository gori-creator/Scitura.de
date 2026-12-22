/** Ansicht „Üben“: Aufgabe mit Neuron oder kleinen Diagrammen, Antworten zum Antippen, Zahl eintragen oder Neuron selbst einstellen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { neuronOutput, weightedSum, type Neuron } from '../../../sim-core/info';
import { card, chip, heading, paragraph, text, wrap, type View } from './common';
import { inputName, neuronOf, parseSetting, weightName } from './model';
import { badColor, drawPlane, link, mainColor, marker, neuronCircle, okColor, valueBox, type Tv } from './parts';
import { judgeTune, type NeuronTask, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart (nur bei Aufgaben ohne eigene Zeichnung). */
const TASK_TILE: Partial<Record<number, ImageKey>> = { 3: 'schalter', 4: 'waage', 5: 'nervenzelle', 7: 'dimmer', 8: 'zaun', 9: 'zaun' };
/** Aufgabenart 11 wechselt das Thema: XOR, Trenngerade, Stufenfunktion, Lernregel. */
const DEEP_TILES: readonly ImageKey[] = ['treppenlicht', 'zaun', 'schalter', 'waage'];

export interface QuizState {
  n: number;
  task: NeuronTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
/** Rückmeldung zur eigenen Einstellung: der erste Fall, der nicht stimmt. */
export function judgeText(v: Tv, s: Pick<QuizState, 'task' | 'answer'>): string {
  const g = s.task.tune;
  const bad = g && judgeTune(g, s.answer);
  if (!g || !bad) return '';
  const n = parseSetting(s.answer, g.inputs.length);
  return v.tr('fCase', { x: bad.row.x.join(' '), o: n ? neuronOutput(n, bad.row.x) : '?', t: bad.row.t, k: bad.count });
}
/** Einstellung, von der aus die Knöpfe weiterzählen (leer: alles 0). */
export const settingOf = (task: NeuronTask, answer: string): Neuron => {
  const k = task.tune?.inputs.length ?? 2;
  return parseSetting(answer, k) ?? neuronOf(...new Array<number>(k + 1).fill(0));
};

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const area: Rect = { x, y, w: full, h: c.y + c.h - 8 - y };
  if (task.tune) drawTune(v, area, s, solution);
  else drawPlain(v, area, s, solution, accent);
}

/** Neuron mit Zahlen: Eingaben, Gewichte, Schwellenwert, Ergebnis verdeckt. */
function drawSketch(v: View, r: Rect, n: Neuron, x: readonly number[]): void {
  const boxW = 66;
  const boxH = Math.min(44, (r.h - 16) / 3);
  const gap = (r.h - x.length * boxH) / Math.max(1, x.length - 1);
  const cx = r.x + r.w * 0.68;
  const cy = r.y + r.h / 2;
  x.forEach((q, i) => {
    const y = r.y + i * (boxH + gap) + boxH / 2;
    link(v, r.x + boxW, y, cx - 26, cy + (i - 1) * 16, n.w[i]!, q === 1, 0.45);
    valueBox(v, { x: r.x, y: y - boxH / 2, w: boxW, h: boxH }, inputName(i), q);
  });
  link(v, cx + 36, cy, r.x + r.w - 14, cy, 0.4, true, 0.75, '?');
  neuronCircle(v, cx, cy, 36, '?', v.fmt.num(n.s, 2), null);
}
/** Drei kleine Diagramme A, B, C. */
function drawPlanes(v: View, r: Rect, task: NeuronTask): void {
  const w = (r.w - 16) / 3;
  task.planes!.forEach((set, i) => {
    const x = r.x + i * (w + 8);
    text(v, 'ABC'[i]!, x + w / 2, r.y + 12, { size: 14, weight: 700, align: 'center' });
    drawPlane(v, { x, y: r.y + 16, w, h: r.h - 16 }, set, neuronOf(0, 0, 0), { bare: true, mini: true });
  });
}

function drawPlain(v: View, r: Rect, s: QuizState, solution: boolean, accent: string): void {
  const { task } = s;
  const wide = !v.compact;
  const { x } = r;
  let { y } = r;
  let w = r.w;
  const tile = task.kind === 11 ? DEEP_TILES[Math.floor((task.n - 1) / 12) % 4] : TASK_TILE[task.kind];
  const figure = task.sketch ? 'sketch' : task.planes ? 'planes' : null;
  if (wide) {
    const tw = figure ? 330 : 270;
    const right: Rect = { x: x + r.w - tw, y, w: tw, h: figure === 'planes' ? 128 : 206 };
    if (task.sketch) drawSketch(v, right, task.sketch.n, task.sketch.x);
    else if (task.planes) drawPlanes(v, right, task);
    else if (tile) drawTile(v, right, tile);
    w = r.w - tw - 20;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (!wide && figure) {
    const h = task.sketch ? 156 : 122;
    const box: Rect = { x, y, w: r.w, h };
    if (task.sketch) drawSketch(v, box, task.sketch.n, task.sketch.x);
    else drawPlanes(v, box, task);
    y += h + 10;
  }
  const bottom = r.y + r.h;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 48 : 46;
    task.options.forEach((o, i) => {
      drawOption(v, { x, y, w, h: rowH }, o[v.lang], i, s, solution, accent);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 12, { size: 16, weight: 700 });
      y += 26;
    }
  }
  // Schmal: Das Bild steht unten, wenn neben der Rückmeldung noch Platz ist
  let end = bottom;
  if (!wide && tile && bottom - y > 250) {
    const h = Math.min(170, bottom - y - 120);
    drawTile(v, { x, y: bottom - h, w: r.w, h }, tile);
    end -= h + 8;
  }
  if (s.verdict) drawVerdict(v, x, y, w, end, s, solution);
}

function drawOption(v: View, rr: Rect, label: string, i: number, s: QuizState, solution: boolean, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = solution && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const g = v.g;
  g.save();
  roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
  g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
  g.lineWidth = selected || correct ? 2 : 1;
  g.setLineDash(wrong ? [5, 3] : []);
  g.stroke();
  g.restore();
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 18, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 60, size);
  // Drei Zeilen passen nur knapp: erst etwas kleiner versuchen
  if (lines.length > 2) {
    size = 12.5;
    lines = wrap(v, label, rr.w - 60, size).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 36, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, mid, { size: 16, weight: 700, color: correct ? okColor(v) : badColor(v), align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}

function drawVerdict(v: View, x: number, y0: number, w: number, bottom: number, s: QuizState, solution: boolean): void {
  let y = y0;
  const { task, verdict } = s;
  const col = verdict === 'ok' ? okColor(v) : verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mark = verdict === 'ok' ? '✓ ' : verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : task.tune ? 'qEmpty' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (task.tune && verdict === 'wrong') y += paragraph(v, judgeText(v, s), x, y, w, { size: 13.5, maxLines: 3 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}

/** Neuron selbst einstellen: je Wert eine Zeile mit − und +, daneben die gewünschten Ausgaben. */
function drawTune(v: View, r: Rect, s: QuizState, solution: boolean): void {
  const goal = s.task.tune!;
  const n = settingOf(s.task, s.answer);
  const wide = !v.compact;
  const lw = wide ? r.w - 236 : r.w;
  const bottom = r.y + r.h;
  let { y } = r;
  y += paragraph(v, s.task.question[v.lang], r.x, y, lw, { size: wide ? 15 : 13.5, weight: 500, maxLines: 6 }) + 8;
  const rowH = 52;
  [...n.w, n.s].forEach((value, i) => {
    const isS = i === n.w.length;
    const b = 46;
    const name = isS ? 'S' : weightName(i);
    const mid = y + rowH / 2 - 3;
    const sub = isS ? v.tr('threshold') : goal.inputs[i]![v.lang];
    text(v, name, r.x, mid, { size: 15, weight: 700, base: 'middle' });
    const nameW = r.w - 34 - 2 * b - 74;
    const lines = wrap(v, sub, wide ? lw - 40 - 2 * b - 78 : nameW, 12.5);
    if (sub !== inputName(i)) lines.slice(0, 2).forEach((ln, k, all) => text(v, ln, r.x + 34, mid + (k - (all.length - 1) / 2) * 15, { size: 12.5, base: 'middle', color: v.th.muted }));
    const x1 = r.x + lw - b;
    const x0 = x1 - b - 66;
    for (const [id, bx, sign] of [
      ['down', x0, '−'],
      ['up', x1, '+'],
    ] as const) {
      const box: Rect = { x: bx, y: y + 1, w: b, h: rowH - 6 };
      chip(v, box, sign, { size: 19, disabled: solution });
      if (!solution) v.hit(`${id}-${i}`, box, v.tr(id === 'up' ? 'more' : 'less', { n: name }));
    }
    text(v, v.fmt.num(value, 2), (x0 + b + x1) / 2, mid, { size: 17, weight: 700, align: 'center', base: 'middle', color: value < 0 ? badColor(v) : v.th.text });
    y += rowH;
  });
  if (wide) {
    drawWanted(v, { x: r.x + r.w - 212, y: r.y, w: 212, h: Math.min(r.h, 34 + goal.rows.length * 27) }, s, solution);
    if (s.verdict) drawVerdict(v, r.x, y + 4, lw, bottom, s, solution);
    return;
  }
  const cols = goal.rows.length > 4 ? 2 : 1;
  const h = 24 + (goal.rows.length / cols) * 24;
  drawWanted(v, { x: r.x, y: y + 4, w: r.w, h }, s, solution, cols);
  if (s.verdict) drawVerdict(v, r.x, y + h + 10, r.w, bottom, s, solution);
}
/** Gewünschte Ausgaben; nach dem Prüfen mit ✓ und ✗. */
function drawWanted(v: View, r: Rect, s: QuizState, solution: boolean, cols = 1): void {
  const goal = s.task.tune!;
  const n = parseSetting(s.answer, goal.inputs.length);
  heading(v, v.tr('fWanted'), r.x, r.y + 13);
  const per = goal.rows.length / cols;
  const rowH = (r.h - 22) / per;
  const w = r.w / cols;
  goal.rows.forEach((q, i) => {
    const x = r.x + Math.floor(i / per) * w;
    const y = r.y + 22 + (i % per) * rowH + rowH / 2;
    const tight = cols > 1;
    text(v, q.x.join(tight ? ' ' : '  '), x + 4, y, { size: 14, base: 'middle' });
    const tx = x + (tight ? 22 : 26) + q.x.length * (tight ? 12 : 17);
    text(v, '→', tx - 10, y, { size: 13, base: 'middle', align: 'center', color: v.th.muted });
    marker(v, q.t, tx + 12, y, 5);
    text(v, String(q.t), tx + 28, y, { size: 14, weight: 700, base: 'middle', align: 'center' });
    if (n && s.verdict && s.verdict !== 'invalid' && (solution || s.tries > 0)) {
      const ok = neuronOutput(n, q.x) === q.t;
      text(v, `${ok ? '✓' : '✗'} Σ ${v.fmt.num(weightedSum(n, q.x), 2)}`, tx + (tight ? 37 : 42), y, { size: 12.5, weight: 700, base: 'middle', color: ok ? okColor(v) : badColor(v) });
    }
  });
}
