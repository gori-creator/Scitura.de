/** Ansicht „Messen“: ein Qubit einzeln und viele gleich vorbereitete Qubits. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, card, line, mainColor, oneColor, paragraph, pct, title, text, zeroColor, type Message, type Tv, type View } from './common';
import { collapsed, countOnes, fromAngle, probabilities, repeatMeasure, runningShare, sampleBits, type Qubit } from './model';
import { bitBox, circle } from './parts';
import { photos } from './tiles';

/** Mögliche Zahlen von Messungen. */
export const COUNTS = [10, 100, 1000, 10000] as const;
export const MAX_REPEAT = 6;

export interface MeasureState {
  angle: number;
  /** Zahl der Messungen am einzelnen Qubit (0 = noch keine). */
  measured: number;
  seed: number;
  /** Zahl der vielen Messungen. */
  n: number;
  /** Beim Abspielen: nur die ersten `shown` zählen. */
  shown: number;
  hidden: boolean;
}

export const singleResults = (s: MeasureState): (0 | 1)[] => repeatMeasure(fromAngle(s.angle), s.seed, Math.max(0, Math.min(MAX_REPEAT, s.measured)));

/** Zustand des einzelnen Qubits nach den bisherigen Messungen. */
export function singleState(s: MeasureState): Qubit {
  const results = singleResults(s);
  return results.length ? collapsed(results[0]!) : fromAngle(s.angle);
}

export function measureMessage(v: Tv, s: MeasureState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const [p0, p1] = probabilities(fromAngle(s.angle));
  if (p0 === 0 || p1 === 0) return { text: v.tr('mSure', { b: p1 === 1 ? 1 : 0 }), tone: 'info' };
  const results = singleResults(s);
  if (!results.length) return { text: v.tr('mStart'), tone: 'info' };
  if (results.length === 1) return { text: v.tr('mFirst', { b: results[0]! }), tone: 'ok' };
  return { text: v.tr('mAgain', { n: results.length, b: results[0]! }), tone: 'ok' };
}

export interface ManyResult {
  n: number;
  ones: number;
  share: number;
  /** Abweichung zur Wahrscheinlichkeit in Prozentpunkten. */
  off: number;
}

export function manyResult(s: MeasureState): ManyResult {
  const q = fromAngle(s.angle);
  const n = Math.max(1, Math.min(s.n, s.shown));
  const bits = sampleBits(q, s.seed, s.n);
  const ones = countOnes(bits, n);
  return { n, ones, share: ones / n, off: Math.abs(ones / n - probabilities(q)[1]) * 100 };
}

/** Verlauf der relativen Häufigkeit mit logarithmischer Achse; Beschriftung nur außerhalb. */
function chart(v: View, r: Rect, s: MeasureState): void {
  const g = v.g;
  const q = fromAngle(s.angle);
  const p1 = probabilities(q)[1];
  const left = r.x + 40;
  const right = r.x + r.w - 8;
  const top = r.y + 6;
  const bottom = r.y + r.h - 34;
  const logMax = Math.log10(s.n);
  const px = (i: number) => left + (Math.log10(i) / logMax) * (right - left);
  const py = (y: number) => bottom - y * (bottom - top);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  for (const y of [0, 0.5, 1]) {
    g.beginPath();
    g.moveTo(left, py(y));
    g.lineTo(right, py(y));
    g.stroke();
  }
  g.restore();
  for (const y of [0, 0.5, 1]) text(v, v.fmt.num(y, 1), left - 6, py(y) + 4, { size: 12, color: v.th.muted, align: 'right' });
  for (let k = 1; k <= s.n; k *= 10) {
    g.fillStyle = withAlpha(v.th.text, 0.4);
    g.fillRect(px(k), bottom, 1.4, 4);
    text(v, v.fmt.num(k, 0), px(k), bottom + 17, { size: 12, color: v.th.muted, align: k === 1 ? 'left' : k === s.n ? 'right' : 'center' });
  }
  line(v, v.tr('mAxis'), (left + right) / 2, bottom + 32, right - left, { size: 12, color: v.th.muted, align: 'center' });
  if (s.hidden) {
    text(v, '?', (left + right) / 2, (top + bottom) / 2, { size: 28, weight: 700, align: 'center', color: v.th.muted });
    return;
  }
  g.save();
  g.strokeStyle = oneColor(v);
  g.setLineDash([6, 4]);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(left, py(p1));
  g.lineTo(right, py(p1));
  g.stroke();
  g.setLineDash([]);
  const share = runningShare(sampleBits(q, s.seed, s.n));
  const n = Math.max(1, Math.min(s.n, s.shown));
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.beginPath();
  // Logarithmische Achse: nur so viele Punkte wie Bildpunkte nötig sind
  let lastX = -10;
  for (let i = 1; i <= n; i++) {
    const x = px(i);
    if (x - lastX < 0.7 && i !== n) continue;
    if (lastX < 0) g.moveTo(x, py(share[i - 1]!));
    else g.lineTo(x, py(share[i - 1]!));
    lastX = x;
  }
  g.stroke();
  g.restore();
}

function singleCard(v: View, r: Rect, s: MeasureState): void {
  card(v, r, mainColor(v));
  line(v, v.tr('mOne'), r.x + 12, r.y + 22, r.w - 24, { size: 14, weight: 700 });
  const results = singleResults(s);
  const state = singleState(s);
  const before = results.length ? fromAngle(s.angle) : null;
  const R = v.compact ? 52 : Math.min(92, r.w / 2 - 50);
  const cx = v.compact ? r.x + R + 44 : r.x + r.w / 2;
  const cy = r.y + 34 + R + 18;
  circle(v, cx, cy, R, s.hidden && results.length ? fromAngle(s.angle) : state, { ghost: s.hidden ? null : before });
  if (!results.length) v.hit('arrow', { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R });
  const rx = v.compact ? cx + R + 36 : r.x + 12;
  const rw = v.compact ? r.x + r.w - rx - 10 : r.w - 24;
  let y = v.compact ? r.y + 34 : cy + R + 24;
  if (!results.length) y += paragraph(v, v.tr('mNone'), rx, y, rw, { size: 13, color: v.th.muted }) + 6;
  else {
    y += paragraph(v, v.tr(results.length === 1 ? 'mResult1' : 'mResults', { n: results.length }), rx, y, rw, { size: 12.5, color: v.th.muted }) + 6;
    const bw = Math.min(30, (rw - (MAX_REPEAT - 1) * 4) / (v.compact ? 3 : MAX_REPEAT));
    const cols = v.compact ? 3 : MAX_REPEAT;
    results.forEach((bit, i) => bitBox(v, { x: rx + (i % cols) * (bw + 4), y: y + Math.floor(i / cols) * 36, w: bw, h: 32 }, s.hidden ? null : bit));
    y += Math.ceil(results.length / cols) * 36 + 2;
    if (!s.hidden) paragraph(v, v.tr('mBefore'), rx, y, rw, { size: 12, color: v.th.muted });
  }
}

function manyCard(v: View, r: Rect, s: MeasureState): void {
  card(v, r, oneColor(v));
  line(v, v.tr('mMany'), r.x + 12, r.y + 22, r.w - 24, { size: 14, weight: 700 });
  const m = manyResult(s);
  const [p0, p1] = probabilities(fromAngle(s.angle));
  let y = r.y + 30;
  line(v, v.tr('mCount', { n: v.fmt.num(m.n, 0) }), r.x + 12, y + 14, r.w - 24, { size: 13, color: v.th.muted });
  y += 22;
  const x = r.x + 12;
  const w = r.w - 24;
  for (const bit of [0, 1] as const) {
    const count = bit ? m.ones : m.n - m.ones;
    line(v, v.tr('mFreq', { b: bit, k: s.hidden ? '?' : v.fmt.num(count, 0), s: s.hidden ? '?' : pct(v, count / m.n) }), x, y + 13, w, { size: 13, weight: 700, color: bit ? oneColor(v) : zeroColor(v) });
    y += 19;
    box(v, { x, y, w, h: 14 });
    if (!s.hidden) {
      const g = v.g;
      g.save();
      g.fillStyle = withAlpha(bit ? oneColor(v) : zeroColor(v), 0.75);
      g.fillRect(x + 1, y + 1, Math.max(0, ((w - 2) * count) / m.n), 12);
      // Zielmarke: die Wahrscheinlichkeit
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      const tx = x + 1 + (w - 2) * (bit ? p1 : p0);
      g.beginPath();
      g.moveTo(tx, y - 2);
      g.lineTo(tx, y + 17);
      g.stroke();
      g.restore();
    }
    y += 24;
  }
  const legend = [v.tr('mTarget', { p: s.hidden ? '?' : pct(v, p1) }), v.tr('mLine')];
  const legendH = 52;
  const chartH = Math.max(90, r.y + r.h - y - legendH - 8);
  chart(v, { x: r.x + 6, y, w: r.w - 12, h: chartH }, s);
  y += chartH + 4;
  for (const l of legend) y += paragraph(v, l, x, y, w, { size: 12, color: v.th.muted });
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): void {
  title(v, v.tr('mTitle'), r.w);
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 32;
  if (v.compact) {
    singleCard(v, { x: 8, y, w: bw, h: 186 }, s);
    y += 192;
    y += banner(v, 8, y, bw, measureMessage(v, s)) + 6;
    const h = Math.min(360, bottom - y);
    manyCard(v, { x: 8, y, w: bw, h }, s);
    y += h + 6;
  } else {
    const lw = Math.min(300, bw * 0.4);
    const h = Math.min(410, bottom - y - 70);
    singleCard(v, { x: 8, y, w: lw, h }, s);
    manyCard(v, { x: 16 + lw, y, w: bw - lw - 8, h }, s);
    y += h + 6;
    y += banner(v, 8, y, bw, measureMessage(v, s)) + 6;
  }
  if (!s.hidden && bottom - y > 40) y += paragraph(v, v.tr('mDiff', { d: v.fmt.num(manyResult(s).off, 1) }), 10, y, bw - 4, { size: 12.5, color: v.th.muted }) + 8;
  photos(v, 8, y, bw, bottom, [{ key: 'wuerfel', caption: 'pDie' }, { key: 'brille', caption: 'pFilter' }, { key: 'thermometer', caption: 'pThermo' }], 140);
}
