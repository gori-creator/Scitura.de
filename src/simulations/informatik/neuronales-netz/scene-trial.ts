/** Ansicht „Versuche“: mehrere Netze im Vergleich, nur eine Einstellung ist verschieden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import type { PointSet } from './data';
import { hits, TRIAL_EPOCHS, TRIALS, trainTo, type Course, type Vary } from './model';
import { banner, drawCurve, drawMap, mainColor, setLegend, titleRow, type Message, type Tv } from './parts';

export interface TrialState {
  set: PointSet;
  vary: Vary;
  /** Fertig gerechnete Verläufe; `null` = wird noch gerechnet. */
  courses: readonly (Course | null)[];
  selected: number;
  hidden: boolean;
}
/** Name eines Versuchs, z. B. „3 Neuronen“ oder „Lernrate 0,1“. */
export function trialName(v: Tv, vary: Vary, i: number): string {
  const q = TRIALS[vary][i]!;
  if (vary === 'kind') return q === 'relu' ? 'ReLU' : q === 'tanh' ? 'tanh' : 'Sigmoid';
  return v.tr(vary === 'n1' ? (q === 1 ? 'vOne' : 'vNeurons') : vary === 'rate' ? 'vRate' : 'vSeed', { n: v.fmt.num(q as number, 2) });
}

/** Fehler auf drei Stellen; ein sehr kleiner Fehler ist nicht null, sondern „unter 0,001“. */
export const errorText = (v: Tv, e: number): string => (e > 0 && e < 0.001 ? v.tr('vTiny', { n: v.fmt.num(0.001, 3) }) : v.fmt.num(e, 3));

export function trialMessage(v: Tv, s: TrialState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const c = s.courses[s.selected];
  if (!c) return { text: v.tr('vBusy'), tone: 'info' };
  const net = trainTo(c, TRIAL_EPOCHS);
  const n = s.set.train.length;
  const k = hits(net, s.set.train);
  return { text: v.tr('vNow', { s: trialName(v, s.vary, s.selected), k, n, m: hits(net, s.set.test), t: s.set.test.length, e: errorText(v, c.train[TRIAL_EPOCHS]!) }), tone: k >= n * 0.95 ? 'ok' : 'no' };
}

export function drawTrial(v: View, r: Rect, s: TrialState): void {
  titleRow(v, v.tr('vTitle', { s: s.set.label[v.lang] }), r.w, v.compact ? '' : v.tr('vEach', { n: TRIAL_EPOCHS }));
  const bh = banner(v, 8, r.h - (v.compact ? 66 : 52), r.w - 16, trialMessage(v, s), v.compact ? 58 : 44);
  setLegend(v, s.set, 8, 40);
  const n = s.courses.length;
  const cols = v.compact ? (n > 3 ? 2 : 1) : 3;
  const rows = Math.ceil(n / cols);
  const top = 54;
  const gap = 8;
  const w = (r.w - 16 - gap * (cols - 1)) / cols;
  const tall = !v.compact && n <= 3;
  const h = Math.min(tall ? 380 : 230, (r.h - bh - 16 - top - gap * (rows - 1)) / rows);
  s.courses.forEach((c, i) => drawCell(v, { x: 8 + (i % cols) * (w + gap), y: top + Math.floor(i / cols) * (h + gap), w, h }, s, c, i));
}

function drawCell(v: View, r: Rect, s: TrialState, c: Course | null, i: number): void {
  const g = v.g;
  const on = i === s.selected;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = on ? withAlpha(mainColor(v), v.th.dark ? 0.16 : 0.08) : withAlpha(v.th.text, 0.025);
  g.fill();
  g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.18);
  g.lineWidth = on ? 2.4 : 1;
  g.stroke();
  g.restore();
  const name = trialName(v, s.vary, i);
  text(v, name, r.x + 8, r.y + 17, { size: 13, weight: 700 });
  const net = c ? trainTo(c, TRIAL_EPOCHS) : null;
  const score = (rows: PointSet['train']) => (s.hidden || !net ? '?' : `${hits(net, rows)}/${rows.length}`);
  v.hit(`trial-${i}`, r, name);
  // Hohe Kachel: Karte oben, Kurve und Zahlen darunter
  if (r.h > r.w * 1.2) {
    const side = r.w - 14;
    drawMap(v, { x: r.x + 7, y: r.y + 26, w: side, h: side }, s.set, { rows: s.set.train, net: s.hidden ? null : net, mini: true });
    const y = r.y + side + 34;
    if (net) drawCurve(v, { x: r.x + 7, y, w: side * 0.5, h: r.y + r.h - y - 8 }, { train: c!.train, epoch: TRIAL_EPOCHS, end: TRIAL_EPOCHS, hidden: s.hidden, mini: true });
    const x = r.x + 7 + side * 0.5 + 10;
    text(v, v.tr('vErrShort'), x, y + 12, { size: 11.5, color: v.th.muted });
    text(v, `${v.tr('vTrain')} ${score(s.set.train)}`, x, y + 36, { size: 12.5, weight: 600 });
    text(v, `Test ${score(s.set.test)}`, x, y + 55, { size: 12.5, weight: 600 });
    return;
  }
  // Schmale Kachel: Zahlen in zwei Zeilen unter der Karte
  if (r.w < 200) {
    const side = Math.min(r.h - 66, r.w * 0.58);
    drawMap(v, { x: r.x + 7, y: r.y + 25, w: side, h: side }, s.set, { rows: s.set.train, net: s.hidden ? null : net, mini: true });
    const cx = r.x + side + 14;
    text(v, v.tr('vErrShort'), cx, r.y + 35, { size: 11, color: v.th.muted });
    if (net) drawCurve(v, { x: cx, y: r.y + 40, w: r.x + r.w - 7 - cx, h: side - 15 }, { train: c!.train, epoch: TRIAL_EPOCHS, end: TRIAL_EPOCHS, hidden: s.hidden, mini: true });
    text(v, `${v.tr('vTrain')} ${score(s.set.train)}`, r.x + 8, r.y + 25 + side + 16, { size: 12, weight: 600 });
    text(v, `Test ${score(s.set.test)}`, r.x + 8, r.y + 25 + side + 32, { size: 12, weight: 600 });
    return;
  }
  const side = Math.min(r.h - 32, r.w * 0.56);
  const y = r.y + 25 + (r.h - 32 - side) / 2;
  drawMap(v, { x: r.x + 7, y, w: side, h: side }, s.set, { rows: s.set.train, net: s.hidden ? null : net, mini: true });
  const x = r.x + side + 15;
  const w = r.x + r.w - 8 - x;
  text(v, v.tr(measure(v, v.tr('vErr'), 11) > w ? 'vErrShort' : 'vErr'), x, y + 10, { size: 11, color: v.th.muted });
  if (net) drawCurve(v, { x, y: y + 14, w, h: Math.max(24, side - 50) }, { train: c!.train, epoch: TRIAL_EPOCHS, end: TRIAL_EPOCHS, hidden: s.hidden, mini: true });
  text(v, `${v.tr('vTrain')} ${score(s.set.train)}`, x, y + side - 19, { size: 11.5, weight: 600 });
  text(v, `Test ${score(s.set.test)}`, x, y + side - 3, { size: 11.5, weight: 600 });
}
