/**
 * Ansicht „Uhr“: die Potenzen von g springen auf dem Zahlenkreis modulo p.
 * Erreicht g alle Reste, ist g ein Erzeuger. Die Zahlen stehen außen, die
 * Sprünge innen; die Werte stehen zusätzlich in der Tabelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, heading, paragraph, text, type Tone, type View } from './common';
import { discreteLog, generators, order, power, powersOf } from './model';
import { drawTiles } from './tiles';

export interface ClockState {
  p: number;
  g: number;
  /** Gezeigter Exponent x (1 … Ordnung). */
  step: number;
  /** Angetippte Zahl oder 0. */
  pick: number;
  hidden: boolean;
}

/** Verdeckt immer p − 1 Schritte, sonst würde die Länge die Ordnung verraten. */
export const clockLength = (p: number, g: number, hidden = false): number => (hidden ? p - 1 : order(g, p));

export function clockMessage(v: Pick<View, 'tr'>, s: ClockState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('clockHidden'), tone: 'info' };
  const { p, g } = s;
  if (s.pick > 0) {
    const x = discreteLog(g, s.pick, p);
    return x === null ? { text: v.tr('pickMiss', { y: s.pick, g }), tone: 'no' } : { text: v.tr('pickHit', { y: s.pick, x, f: power(g, x, p) }), tone: 'info' };
  }
  const o = order(g, p);
  if (s.step >= o) return o === p - 1 ? { text: v.tr('isGen', { g, o, m: p - 1 }), tone: 'ok' } : { text: v.tr('notGen', { g, o, m: p - 1 }), tone: 'no' };
  return { text: v.tr('jump', { x: s.step, f: power(g, s.step, p), y: powersOf(g, p)[s.step - 1]! }), tone: 'info' };
}

/** Erzeuger von p als Text, bei langen Listen gekürzt. */
export function generatorText(v: Pick<View, 'tr'>, p: number): string {
  const list = generators(p);
  const l = list.slice(0, 14).join(', ');
  return v.tr('genList', { p, l: list.length > 14 ? v.tr('genMore', { l, n: list.length }) : l });
}

/** Ab dieser Größe stehen keine Zahlen mehr am Kreis. */
export const LABEL_LIMIT = 43;

export function pointAt(cx: number, cy: number, radius: number, p: number, value: number): { x: number; y: number } {
  const a = (2 * Math.PI * value) / p - Math.PI / 2;
  return { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
}

function circle(v: View, r: Rect, s: ClockState): void {
  const g = v.g;
  const { p } = s;
  const labels = p <= LABEL_LIMIT;
  const size = Math.min(r.w, r.h);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = size / 2 - (labels ? 24 : 12);
  const powers = powersOf(s.g, p);
  const shown = s.hidden ? [] : powers.slice(0, s.step);
  const seen = new Set(shown);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  // Sprünge: von 1 (= g hoch 0) zu g, g², …; ältere blasser
  const seq = shown.length ? [1, ...shown] : [];
  for (let i = 1; i < seq.length; i++) {
    const a = pointAt(cx, cy, R - 5, p, seq[i - 1]!);
    const b = pointAt(cx, cy, R - 5, p, seq[i]!);
    const last = i === seq.length - 1;
    g.strokeStyle = last ? v.th.series[3]! : withAlpha(v.th.series[0]!, Math.max(0.18, 0.55 - (seq.length - i) * 0.04));
    g.lineWidth = last ? 2.5 : 1.3;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    if (last) {
      const an = Math.atan2(b.y - a.y, b.x - a.x);
      g.fillStyle = v.th.series[3]!;
      g.beginPath();
      g.moveTo(b.x, b.y);
      g.lineTo(b.x - 11 * Math.cos(an - 0.4), b.y - 11 * Math.sin(an - 0.4));
      g.lineTo(b.x - 11 * Math.cos(an + 0.4), b.y - 11 * Math.sin(an + 0.4));
      g.closePath();
      g.fill();
    }
  }
  const current = shown.length ? shown[shown.length - 1]! : 0;
  const dot = Math.max(3, Math.min(7, (Math.PI * R) / p - 1.5));
  for (let value = 0; value < p; value++) {
    const q = pointAt(cx, cy, R, p, value);
    g.beginPath();
    g.arc(q.x, q.y, value === 0 ? dot - 1 : dot, 0, Math.PI * 2);
    g.fillStyle = value === 0 ? withAlpha(v.th.text, 0.15) : seen.has(value) ? v.th.series[0]! : v.th.bg;
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = value === 0 ? withAlpha(v.th.text, 0.35) : seen.has(value) ? v.th.series[0]! : withAlpha(v.th.text, 0.55);
    g.stroke();
    if (value === current && current) {
      g.beginPath();
      g.arc(q.x, q.y, dot + 4, 0, Math.PI * 2);
      g.strokeStyle = v.th.series[3]!;
      g.lineWidth = 2.5;
      g.stroke();
    }
    if (value === s.pick && s.pick > 0 && !s.hidden) {
      g.save();
      g.setLineDash([3, 2]);
      g.beginPath();
      g.arc(q.x, q.y, dot + 5, 0, Math.PI * 2);
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }
    if (labels) {
      const t = pointAt(cx, cy, R + (value === current ? 20 : 15), p, value);
      text(v, String(value), t.x, t.y + 1, { size: 12, weight: value === current || value === 1 ? 700 : 400, color: value === 0 ? v.th.muted : v.th.text, align: 'center', base: 'middle' });
    }
    if (value > 0) {
      const hit = Math.max(12, Math.min(34, (2 * Math.PI * R) / p));
      v.hit(`rest-${value}`, { x: q.x - hit / 2, y: q.y - hit / 2, w: hit, h: hit }, p <= 23 ? String(value) : undefined);
    }
  }
  g.restore();
}

/** Tabelle x → g hoch x, Fenster um den aktuellen Exponenten. */
function table(v: View, r: Rect, s: ClockState): number {
  const powers = powersOf(s.g, s.p);
  const cols = Math.max(4, Math.floor(r.w / 40));
  const cw = r.w / cols;
  const ch = 34;
  const cells = clockLength(s.p, s.g, s.hidden);
  const rows = Math.ceil(cells / cols);
  const fit = Math.max(1, Math.min(rows, Math.floor((r.h - 20) / ch)));
  const currentRow = Math.floor((s.step - 1) / cols);
  const from = Math.max(0, Math.min(rows - fit, currentRow - fit + 1));
  heading(v, v.tr('tableTitle'), r.x, r.y + 13);
  for (let i = from * cols; i < Math.min(cells, (from + fit) * cols); i++) {
    const x = r.x + (i % cols) * cw;
    const y = r.y + 20 + (Math.floor(i / cols) - from) * ch;
    const visible = !s.hidden && i < s.step;
    const now = !s.hidden && i === s.step - 1;
    const g = v.g;
    g.save();
    roundRect(g, x + 1, y + 1, cw - 2, ch - 3, 5);
    g.fillStyle = now ? withAlpha(v.th.series[3]!, v.th.dark ? 0.3 : 0.18) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = now ? v.th.series[3]! : withAlpha(v.th.text, 0.18);
    g.lineWidth = now ? 2 : 1;
    g.stroke();
    g.restore();
    text(v, String(i + 1), x + cw / 2, y + 13, { size: 12, color: v.th.muted, align: 'center' });
    text(v, visible ? String(powers[i]) : '·', x + cw / 2, y + 28, { size: 13.5, weight: 700, align: 'center' });
  }
  return 20 + fit * ch;
}

export function drawClock(v: View, r: Rect, s: ClockState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const bottom = r.y + r.h - pad;
  const msg = clockMessage(v, s);
  const info = (ix: number, iy: number, iw: number): number => {
    let used = 0;
    const done = !s.hidden && s.step >= order(s.g, s.p);
    if (!s.hidden) used += paragraph(v, done ? v.tr('orderIs', { g: s.g, p: s.p, o: order(s.g, s.p) }) : v.tr('hard'), ix, iy, iw, { size: 13, color: done ? v.th.text : v.th.muted, weight: done ? 600 : 400 }) + 2;
    if (done) used += paragraph(v, generatorText(v, s.p), ix, iy + used, iw, { size: 13, color: v.th.muted }) + 2;
    return used;
  };
  if (v.compact) {
    y += banner(v, x, y, w, msg.text, msg.tone) + 6;
    const side = Math.min(w, 320);
    circle(v, { x, y, w, h: side }, s);
    y += side + 4;
    y += info(x, y, w);
    y += table(v, { x, y: y + 4, w, h: Math.min(160, bottom - y - 4) }, s) + 8;
    drawTiles(v, { x, y, w, h: bottom - y }, ['uhr', 'lupe']);
    return;
  }
  const side = Math.min(bottom - y, w * 0.52);
  circle(v, { x, y, w: side, h: side }, s);
  const rx = x + side + 14;
  const rw = w - side - 14;
  y += banner(v, rx, y, rw, msg.text, msg.tone, 40) + 8;
  y += info(rx, y, rw);
  y += table(v, { x: rx, y: y + 4, w: rw, h: Math.max(60, bottom - y - 80) }, s) + 10;
  drawTiles(v, { x: rx, y, w: rw, h: bottom - y }, ['uhr', 'lupe']);
}
