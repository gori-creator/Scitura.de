/** Ansicht „Lernregel“: Beispiel für Beispiel rechnen, vergleichen und bei einem Fehler die Werte ändern. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { NeuronStep } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import type { PointSet } from './data';
import { compareText, mistakesUntil, neuronAt, sumText, weightName, type Course, type Phase } from './model';
import { drawPictures } from './scene-line';
import { badColor, banner, drawPlane, mainColor, okColor, panel, setLegend, titleRow, type Message, type Tv } from './parts';

export interface LearnState {
  set: PointSet;
  course: Course;
  at: number;
  rate: number;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
const phaseOf = (s: LearnState): Phase => s.course.phases[s.at]!;

export function learnMessage(v: Tv, s: LearnState): Message {
  const p = phaseOf(s);
  const { step } = p;
  const row = s.set.rows[step.index]!;
  const f = v.fmt;
  const point = `(${f.num(row.x[0]!, 2)} | ${f.num(row.x[1]!, 2)})`;
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden && p.kind !== 'look') return { text: v.tr('guess'), tone: 'info' };
  if (p.kind === 'done') return { text: v.tr('lDone', { n: s.course.run.mistakes.length }), tone: 'ok' };
  if (p.kind === 'stuck') {
    const { loop } = s.course;
    return { text: loop ? v.tr('lLoop', { a: loop[0], b: loop[1] }) : v.tr('lStuck', { n: s.course.run.mistakes.length }), tone: 'no' };
  }
  if (p.kind === 'fix') return { text: v.tr(step.error > 0 ? 'lUp' : 'lDown', { p: point }), tone: 'info' };
  if (s.hidden) return { text: v.tr('lGuess', { p: point }), tone: 'info' };
  return step.error ? { text: v.tr('lWrong', { p: point, o: step.out, t: row.t }), tone: 'no' } : { text: v.tr('lRight', { p: point, o: step.out }), tone: 'ok' };
}

export function drawLearn(v: View, r: Rect, s: LearnState): void {
  const p = phaseOf(s);
  const ended = p.kind === 'done' || p.kind === 'stuck';
  titleRow(
    v,
    v.tr('lTitle', { s: v.compact ? s.set.label[v.lang].split(' (')[0]! : s.set.label[v.lang] }),
    r.w,
    ended && s.hidden ? '' : v.tr(v.compact ? 'lRoundShort' : 'lRound', { n: p.step.epoch, k: p.step.index + 1, m: s.set.rows.length }),
  );
  const m = learnMessage(v, s);
  const look = { selected: ended ? null : p.step.index, old: p.kind === 'fix' && !s.hidden ? p.step.before : null, hidden: s.hidden, bare: ended && s.hidden };
  const n = s.hidden ? p.step.before : neuronAt(p);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    setLegend(v, s.set, 8, 40);
    drawPlane(v, { x: 6, y: 52, w: 400, h: r.h - bh - 66 }, s.set, n, look);
    const x = 420;
    const w = r.w - x - 8;
    drawWork(v, { x, y: 34, w, h: 250 }, s, p);
    drawRounds(v, { x, y: 292, w, h: r.h - bh - 308 }, s);
    return;
  }
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  setLegend(v, s.set, 8, 38);
  const workH = 196;
  const roundsH = 78;
  const y2 = r.h - bh - 14 - roundsH;
  const y1 = y2 - 6 - workH;
  drawPlane(v, { x: 4, y: 48, w: r.w - 8, h: y1 - 54 }, s.set, n, look);
  drawWork(v, { x: 8, y: y1, w: r.w - 16, h: workH }, s, p);
  drawRounds(v, { x: 8, y: y2, w: r.w - 16, h: roundsH }, s);
}

/** Rechnung zum Beispiel und die Änderung der drei Werte. */
function drawWork(v: View, r: Rect, s: LearnState, p: Phase): void {
  panel(v, r);
  const f = v.fmt;
  const { step } = p;
  const row = s.set.rows[step.index]!;
  const x = r.x + 10;
  const w = r.w - 20;
  const size = v.compact ? 12.5 : 13.5;
  const lh = v.compact ? 19 : 22;
  let y = r.y + 6;
  if (p.kind === 'done' || p.kind === 'stuck') {
    heading(v, v.tr('lEnd'), x, y + 13);
    y += 20;
    if (s.hidden) {
      text(v, '?', x, y + 16, { size: 18, weight: 700 });
      return;
    }
    y += paragraph(v, `${step.after.w.map((q, i) => `${weightName(i)} = ${f.num(q, 2)}`).join('   ')}   S = ${f.num(step.after.s, 2)}`, x, y, w, { size: 15, weight: 700, maxLines: 1 }) + 8;
    y += paragraph(v, v.tr(p.kind === 'done' ? 'lDoneNote' : s.set.id === 'xor' ? 'lXorNote' : 'lStuckNote'), x, y, w, { size: 13.5, color: v.th.muted, maxLines: 7 });
    const free: Rect = { x, y: y + 6, w, h: r.y + r.h - y - 12 };
    if (!v.compact && free.h > 70) drawPictures(v, free, s.set);
    return;
  }
  const show = !s.hidden;
  heading(v, v.tr('lExample', { a: f.num(row.x[0]!, 2), b: f.num(row.x[1]!, 2), t: row.t }), x, y + 13);
  y += 19;
  const line = (label: string, value: string, col?: string) => {
    text(v, label, x, y + 14, { size, color: v.th.muted });
    const lw = v.compact ? 62 : 74;
    paragraph(v, value, x + lw, y + 14 - size + 2, w - lw, { size, weight: 600, maxLines: 1, color: col });
    y += lh;
  };
  line(v.tr('sum'), show ? sumText(step.before, row.x, f) : '?');
  line(v.tr('out'), show ? `${step.out}, ${v.tr('because')} ${compareText(step.sum, step.before.s, f)}` : '?');
  line(v.tr('error'), show ? `${row.t} − ${step.out} = ${f.num(step.error)}` : '?', show ? (step.error ? badColor(v) : okColor(v)) : undefined);
  y += 6;
  drawChange(v, { x, y, w, h: r.y + r.h - y - 6 }, s, step, p.kind === 'fix' && show, size, lh);
}
function drawChange(v: View, r: Rect, s: LearnState, step: NeuronStep, changed: boolean, size: number, lh: number): void {
  const f = v.fmt;
  const row = s.set.rows[step.index]!;
  heading(v, v.tr(changed ? 'lChange' : step.error || s.hidden ? 'lBefore' : 'lKeep'), r.x, r.y + 12);
  const y = r.y + 18;
  const sign = (q: number) => (q < 0 ? `(${f.num(q, 2)})` : f.num(q, 2));
  [...step.before.w, step.before.s].forEach((old, i) => {
    const isS = i === step.before.w.length;
    const name = isS ? 'S' : weightName(i);
    const after = isS ? step.after.s : step.after.w[i]!;
    const yy = y + i * lh + 14;
    text(v, name, r.x, yy, { size, weight: 700 });
    if (!changed) {
      text(v, `= ${f.num(old, 2)}`, r.x + 26, yy, { size });
      return;
    }
    const calc = `= ${f.num(old, 2)} ${isS ? '−' : '+'} ${f.num(s.rate, 1)} · ${sign(step.error)}${isS ? '' : ` · ${f.num(row.x[i]!, 2)}`} = `;
    text(v, calc, r.x + 26, yy, { size });
    text(v, f.num(after, 2), r.x + 26 + measure(v, calc, size), yy, { size, weight: 700, color: after !== old ? mainColor(v) : v.th.text });
  });
  const yy = y + 3 * lh + 6;
  if (!v.compact && r.y + r.h - yy > 18) paragraph(v, v.tr('lRule'), r.x, yy, r.w, { size: 12, color: v.th.muted, maxLines: 2 });
}

/** Fehler je Runde als Säulen. */
function drawRounds(v: View, r: Rect, s: LearnState): void {
  const g = v.g;
  heading(v, v.tr('lRounds'), r.x, r.y + 12);
  const list = mistakesUntil(s.course.phases, s.at);
  const all = s.course.run.mistakes;
  const n = Math.max(8, s.hidden ? 8 : list.length > 12 ? 20 : Math.min(all.length, 12));
  const p: Rect = { x: r.x, y: r.y + 30, w: r.w, h: r.h - 46 };
  const w = p.w / n;
  const top = Math.max(...all, 1);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.beginPath();
  g.moveTo(p.x, p.y + p.h);
  g.lineTo(p.x + p.w, p.y + p.h);
  g.stroke();
  g.restore();
  if (s.hidden) {
    text(v, '?', p.x + p.w / 2, p.y + p.h / 2, { size: 18, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const now = phaseOf(s).step.epoch;
  for (let k = 0; k < n; k++) {
    const x = p.x + k * w;
    if (n <= 12 || (k + 1) % 5 === 0 || k === 0) text(v, String(k + 1), x + w / 2, p.y + p.h + 13, { size: 11, align: 'center', color: v.th.muted, weight: k + 1 === now ? 700 : 400 });
    const e = list[k];
    if (e === undefined) continue;
    const h = (e / top) * p.h;
    g.save();
    roundRect(g, x + w * 0.18, p.y + p.h - h, w * 0.64, Math.max(h, 2), 2);
    g.fillStyle = withAlpha(e ? badColor(v) : okColor(v), k + 1 === now ? 0.85 : 0.5);
    g.fill();
    g.restore();
    text(v, String(e), x + w / 2, p.y + p.h - h - 4, { size: 11.5, weight: 700, align: 'center' });
  }
}
