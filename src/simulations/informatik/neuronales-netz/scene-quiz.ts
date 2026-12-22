/** Ansicht „Üben“: Aufgabe mit Zeichnung, Antworten zum Antippen, Zahl eintragen oder ein Netz selbst bauen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { networkSize } from '../../../sim-core/info';
import { card, chip, measure, paragraph, text, wrap, type View } from './common';
import { netName, sizesOf } from './model';
import { badColor, drawCurve, drawNet, mainColor, okColor, panel, type Tv } from './parts';
import { CURVE_EPOCHS, judgeBuild, parseBuild, type NetTask, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart (nur bei Aufgaben ohne eigene Zeichnung). */
const TASK_TILE: Partial<Record<number, ImageKey>> = { 7: 'tal' };
/** Bei den Wissensfragen wechselt das Bild mit dem Thema. */
const WORD_TILES: readonly ImageKey[] = ['mischpult', 'heft', 'stoppuhr', 'zahnraeder'];
const DEEP_TILES: readonly ImageKey[] = ['heft', 'wanderer', 'zahnraeder', 'mischpult'];
function tileOf(task: NetTask): ImageKey | undefined {
  const round = Math.floor((task.n - 1) / 12);
  if (task.kind === 3 || task.kind === 5) return WORD_TILES[(round * 2 + (task.kind === 5 ? 1 : 0)) % 4];
  return task.kind === 11 ? DEEP_TILES[round % 4] : TASK_TILE[task.kind];
}

export interface QuizState {
  n: number;
  task: NetTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
/** Netz, von dem aus die Knöpfe weiterzählen (leer: ein Neuron, keine zweite Schicht). */
export const buildOf = (answer: string): [number, number] => parseBuild(answer) ?? [1, 0];
/** Rückmeldung zum eigenen Netz. */
export function judgeText(v: Tv, s: Pick<QuizState, 'task' | 'answer'>): string {
  const g = s.task.build;
  if (!g) return '';
  const b = buildOf(s.answer);
  const bad = judgeBuild(g, b);
  if (!bad) return '';
  return bad === 'layers' ? v.tr(g.layers === 1 ? 'bLayer1' : 'bLayer2') : bad === 'neurons' ? v.tr('bNeurons', { n: b[0] + b[1], g: g.neurons! }) : v.tr('bSize', { n: networkSize(sizesOf(...b)), g: g.size });
}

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
  if (task.build) drawBuild(v, area, s, solution);
  else drawPlain(v, area, s, solution, accent);
}

/** Ein Neuron mit zwei Eingaben, Gewichten und Bias. */
function drawNeuron(v: View, r: Rect, q: NonNullable<NetTask['neuron']>): void {
  const g = v.g;
  const cx = r.x + r.w * 0.66;
  const cy = r.y + r.h / 2;
  const circle = (x: number, y: number, rad: number, col: string) => {
    g.save();
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.25 : 0.12);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  };
  q.x.forEach((x, i) => {
    const y = r.y + r.h * (i ? 0.78 : 0.22);
    const w = q.w[i]!;
    const col = w < 0 ? badColor(v) : okColor(v);
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 1.5 + Math.abs(w);
    g.setLineDash(w < 0 ? [7, 5] : []);
    g.beginPath();
    g.moveTo(r.x + 50, y);
    g.lineTo(cx - 34, cy + (i ? 10 : -10));
    g.stroke();
    g.restore();
    circle(r.x + 28, y, 22, mainColor(v));
    text(v, v.fmt.num(x, 2), r.x + 28, y + 0.5, { size: 15, weight: 700, align: 'center', base: 'middle' });
    text(v, `x${i ? '₂' : '₁'}`, r.x + 58, y + (i ? 20 : -12), { size: 13, weight: 700, color: v.th.muted });
    const s = `w${i ? '₂' : '₁'} = ${v.fmt.num(w, 2)}`;
    const lw = measure(v, s, 13.5, 700) + 10;
    const mx = (r.x + 50 + cx - 34) / 2;
    const my = (y + cy + (i ? 10 : -10)) / 2;
    g.save();
    roundRect(g, mx - lw / 2, my - 11, lw, 22, 6);
    g.fillStyle = v.th.bg;
    g.fill();
    g.restore();
    text(v, s, mx, my + 0.5, { size: 13.5, weight: 700, align: 'center', base: 'middle' });
  });
  circle(cx, cy, 34, mainColor(v));
  text(v, 'z = ?', cx, cy + 0.5, { size: 15, weight: 700, align: 'center', base: 'middle' });
  text(v, `${v.tr('bias')} b = ${v.fmt.num(q.b, 2)}`, cx, cy + 54, { size: 13.5, weight: 700, align: 'center' });
}
/** Drei Fehlerkurven A, B, C. */
function drawCurves(v: View, r: Rect, list: NonNullable<NetTask['curves']>): void {
  const w = (r.w - 16) / 3;
  list.forEach((train, i) => {
    const x = r.x + i * (w + 8);
    text(v, 'ABC'[i]!, x + w / 2, r.y + 12, { size: 14, weight: 700, align: 'center' });
    drawCurve(v, { x, y: r.y + 18, w, h: r.h - 36 }, { train, epoch: CURVE_EPOCHS, end: CURVE_EPOCHS, mini: true });
  });
  text(v, `${v.tr('epochAxis')} →`, r.x + r.w, r.y + r.h - 3, { size: 12, align: 'right', color: v.th.muted });
  text(v, `↑ ${v.tr('error')}`, r.x, r.y + r.h - 3, { size: 12, color: v.th.muted });
}
/** Tabelle; Einträge mit „n:“ sind Zahlen. */
function drawTable(v: View, r: Rect, t: NonNullable<NetTask['table']>): void {
  panel(v, r);
  const cw = (r.w - 12) / t.heads.length;
  const rowH = (r.h - 28) / t.rows.length;
  t.heads.forEach((h, i) => text(v, h[v.lang], r.x + 6 + (i + 0.5) * cw, r.y + 18, { size: 12, weight: 700, align: 'center', color: v.th.muted }));
  t.rows.forEach((row, k) =>
    row.forEach((c, i) => text(v, c.startsWith('n:') ? v.fmt.num(Number(c.slice(2)), 2) : c, r.x + 6 + (i + 0.5) * cw, r.y + 26 + (k + 0.5) * rowH, { size: 14, weight: i ? 700 : 500, align: 'center', base: 'middle' })),
  );
}
type Drawer = { h: number; draw: (r: Rect) => void };
/** Zeichnung zur Aufgabe mit ihrer Höhe. */
function figureOf(v: View, task: NetTask): Drawer | null {
  if (task.neuron) return { h: v.compact ? 160 : 200, draw: (r) => drawNeuron(v, r, task.neuron!) };
  if (task.sizes) return { h: v.compact ? 170 : 210, draw: (r) => drawNet(v, r, task.sizes!, null) };
  if (task.curves) return { h: 136, draw: (r) => drawCurves(v, r, task.curves!) };
  if (task.table) return { h: 34 + task.table.rows.length * 28, draw: (r) => drawTable(v, r, task.table!) };
  return null;
}

function drawPlain(v: View, r: Rect, s: QuizState, solution: boolean, accent: string): void {
  const { task } = s;
  const wide = !v.compact;
  const { x } = r;
  let { y } = r;
  let w = r.w;
  const tile = tileOf(task);
  const figure = figureOf(v, task);
  if (wide) {
    const tw = figure ? 330 : 270;
    if (figure) figure.draw({ x: x + r.w - tw, y, w: tw, h: figure.h });
    else if (tile) drawTile(v, { x: x + r.w - tw, y, w: tw, h: 206 }, tile);
    w = r.w - tw - 20;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (!wide && figure) {
    figure.draw({ x, y, w: r.w, h: figure.h });
    y += figure.h + 10;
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
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : task.build ? 'qEmpty' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (task.build && verdict === 'wrong') y += paragraph(v, judgeText(v, s), x, y, w, { size: 13.5, maxLines: 3 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}

/** Netz selbst bauen: je Schicht eine Zeile mit − und +, daneben das Bild des Netzes. */
function drawBuild(v: View, r: Rect, s: QuizState, solution: boolean): void {
  const layers = buildOf(s.answer);
  const wide = !v.compact;
  const lw = wide ? r.w - 330 : r.w;
  let { y } = r;
  y += paragraph(v, s.task.question[v.lang], r.x, y, lw, { size: wide ? 15 : 13.5, weight: 500, maxLines: 6 }) + 10;
  const rowH = 54;
  layers.forEach((value, i) => {
    const b = 46;
    const mid = y + rowH / 2 - 3;
    const name = v.tr(i ? 'layer2' : 'layer1');
    const x1 = r.x + lw - b;
    const x0 = x1 - b - 52;
    wrap(v, name, x0 - r.x - 8, 13.5, 600).forEach((ln, k, all) => text(v, ln, r.x, mid + (k - (all.length - 1) / 2) * 17, { size: 13.5, weight: 600, base: 'middle' }));
    for (const [id, bx, sign] of [
      ['down', x0, '−'],
      ['up', x1, '+'],
    ] as const) {
      const box: Rect = { x: bx, y: y + 1, w: b, h: rowH - 8 };
      chip(v, box, sign, { size: 19, disabled: solution });
      if (!solution) v.hit(`${id}-${i}`, box, v.tr(id === 'up' ? 'more' : 'less', { n: name }));
    }
    text(v, String(value), (x0 + b + x1) / 2, mid, { size: 18, weight: 700, align: 'center', base: 'middle' });
    y += rowH;
  });
  const sizes = sizesOf(...layers);
  text(v, v.tr('bYours', { s: netName(sizes) }), r.x, y + 16, { size: 14, weight: 700 });
  y += 26;
  if (wide) drawNet(v, { x: r.x + r.w - 306, y: r.y + 4, w: 306, h: 260 }, sizes, null);
  else {
    drawNet(v, { x: r.x, y, w: r.w, h: 170 }, sizes, null);
    y += 180;
  }
  if (s.verdict) drawVerdict(v, r.x, y, lw, r.y + r.h, s, solution);
}
