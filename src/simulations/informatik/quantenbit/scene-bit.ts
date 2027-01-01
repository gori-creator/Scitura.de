/** Ansicht „Bit und Quantenbit“: Schalter links, Pfeil auf dem Einheitskreis rechts. */
import { withAlpha, type Rect } from '../../../sim-core';
import { amp, banner, box, card, line, mainColor, oneColor, paragraph, pct, table, title, zeroColor, type Message, type Tv, type View } from './common';
import { fromAngle, probabilities, SQRT_HALF, type Qubit } from './model';
import { bitBox, circle, probabilityBar } from './parts';
import { drawTile, photos } from './tiles';

export interface BitState {
  /** Winkel des Pfeils in Grad. */
  angle: number;
  /** Stellung des klassischen Schalters. */
  classic: 0 | 1;
  hidden: boolean;
}

export function bitMessage(v: Tv, s: BitState): Message {
  const q = fromAngle(s.angle);
  const [a, b] = q;
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (a === 0 || b === 0) return { text: v.tr('bitSure', { b: a === 0 ? 1 : 0 }), tone: 'info' };
  if (a < 0 && b < 0) return { text: v.tr('bitGlobal'), tone: 'info' };
  if (a < 0 || b < 0) return { text: v.tr('bitNeg'), tone: 'info' };
  return { text: v.tr('bitMix'), tone: 'info' };
}

/** Zeilen der Tabelle: Ergebnis, Amplitude, Quadrat. */
export function bitRows(v: Tv, q: Qubit, hidden: boolean): string[][] {
  const p = probabilities(q);
  return ([0, 1] as const).map((i) => [
    `${i}`,
    Math.abs(q[i]) === SQRT_HALF ? `${q[i] < 0 ? '−' : ''}1/√2 ≈ ${amp(v, Math.abs(q[i]))}` : amp(v, q[i]),
    hidden ? '?' : pct(v, p[i]),
  ]);
}

function toggle(v: View, r: Rect, on: 0 | 1): void {
  const g = v.g;
  const w = Math.min(72, r.w);
  const h = Math.min(34, r.h);
  const x = r.x + (r.w - w) / 2;
  const y = r.y + (r.h - h) / 2;
  g.save();
  box(v, { x, y, w, h }, { fill: withAlpha(on ? oneColor(v) : zeroColor(v), 0.25), stroke: on ? oneColor(v) : zeroColor(v), width: 2 });
  g.beginPath();
  g.arc(on ? x + w - h / 2 : x + h / 2, y + h / 2, h / 2 - 4, 0, Math.PI * 2);
  g.fillStyle = v.th.text;
  g.fill();
  g.restore();
}

function classicCard(v: View, r: Rect, s: BitState): void {
  card(v, r, zeroColor(v));
  line(v, v.tr('classic'), r.x + 12, r.y + 22, r.w - 24, { size: 14, weight: 700 });
  const row = v.compact;
  if (row) {
    toggle(v, { x: r.x + 12, y: r.y + 32, w: 76, h: 36 }, s.classic);
    bitBox(v, { x: r.x + 100, y: r.y + 32, w: 44, h: 36 }, s.classic);
    paragraph(v, v.tr('classicText'), r.x + 156, r.y + 32, r.w - 168, { size: 12.5, color: v.th.muted });
  } else {
    toggle(v, { x: r.x, y: r.y + 40, w: r.w, h: 40 }, s.classic);
    bitBox(v, { x: r.x + r.w / 2 - 30, y: r.y + 96, w: 60, h: 56 }, s.classic);
    let y = r.y + 164;
    y += paragraph(v, v.tr('classicText'), r.x + 12, y, r.w - 24, { size: 13, color: v.th.muted, align: 'center' });
    y += paragraph(v, v.tr('classicHint'), r.x + 12, y + 4, r.w - 24, { size: 12.5, color: v.th.muted, align: 'center' }) + 12;
    if (r.y + r.h - y > 70) drawTile(v, { x: r.x + 10, y, w: r.w - 20, h: Math.min(110, r.y + r.h - y - 10) }, 'schalter');
  }
  v.hit('cb', r, `${v.tr('classic')}: ${s.classic}`);
}

export function drawBit(v: View, r: Rect, s: BitState): void {
  title(v, v.tr('bitTitle'), r.w, v.compact ? '' : v.tr('model'));
  const q = fromAngle(s.angle);
  const p = probabilities(q);
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 32;
  let qr: Rect;
  if (v.compact) {
    classicCard(v, { x: 8, y, w: bw, h: 78 }, s);
    y += 84;
    qr = { x: 8, y, w: bw, h: 0 };
  } else {
    const cw = Math.min(210, bw * 0.3);
    qr = { x: 8 + cw + 8, y, w: bw - cw - 8, h: 0 };
  }
  // Neben dem Kreis muss die Tabelle mit ihren Überschriften Platz haben
  const R = v.compact ? 74 : Math.min(112, (r.h - 330) / 2 + 30, Math.max(60, (qr.w - 330) / 2));
  const circleH = 2 * R + 40;
  const tableW = v.compact ? qr.w - 20 : Math.min(300, qr.w - (2 * R + 96));
  const headH = 30;
  const barH = 46;
  const qh = v.compact ? headH + circleH + 66 + barH + 26 : headH + Math.max(circleH, 140) + barH + 22;
  qr.h = qh;
  card(v, qr, mainColor(v));
  line(v, v.tr('qubit'), qr.x + 12, qr.y + 22, qr.w - 24, { size: 14, weight: 700 });
  const cx = v.compact ? qr.x + qr.w / 2 : qr.x + 12 + R + 38;
  const cy = qr.y + headH + R + 20;
  circle(v, cx, cy, R, q, { parts: true });
  v.hit('arrow', { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R });
  const tx = v.compact ? qr.x + 10 : cx + R + 48;
  let ty = v.compact ? qr.y + headH + circleH : qr.y + headH + 20;
  if (!v.compact) {
    line(v, v.tr('angle', { a: v.fmt.num(s.angle, 0) }), tx, ty, qr.x + qr.w - tx - 8, { size: 13.5, weight: 700 });
    ty += 12;
  }
  ty += table(v, tx, ty, v.compact ? tableW : Math.min(300, qr.x + qr.w - tx - 10), [v.tr('colName'), v.tr('colAmp'), v.tr('colProb')], bitRows(v, q, s.hidden), { widths: [1, 1.5, 1], rowH: 22 }) + 8;
  if (!v.compact && ty < qr.y + headH + circleH - 30) line(v, s.hidden ? '?' : v.tr('sumLine', { p0: pct(v, p[0]), p1: pct(v, p[1]) }), tx, ty + 14, qr.x + qr.w - tx - 8, { size: 13, color: v.th.muted });
  const barY = qr.y + qr.h - barH - (v.compact ? 24 : 8);
  probabilityBar(v, qr.x + 12, barY, qr.w - 24, p[0], p[1], s.hidden);
  if (v.compact) line(v, v.tr('angle', { a: v.fmt.num(s.angle, 0) }), qr.x + 12, qr.y + qr.h - 8, qr.w - 24, { size: 12.5, color: v.th.muted });
  if (!v.compact) classicCard(v, { x: 8, y: 32, w: qr.x - 16, h: qr.h }, s);
  y = qr.y + qr.h + 6;
  y += banner(v, 8, y, bw, bitMessage(v, s)) + 6;
  if (bottom - y > 34) {
    const h = paragraph(v, v.tr('bitLimit'), 10, y, bw - 4, { size: 12.5, color: v.th.muted });
    y += h + 8;
  }
  const list: Parameters<typeof photos>[5] = [{ key: 'muenze', caption: 'pCoin' }, { key: 'kompass', caption: 'pCompass' }, { key: 'uhr', caption: 'pClock' }];
  photos(v, 8, y, bw, bottom, v.compact || qr.h < 300 ? [{ key: 'schalter', caption: 'pSwitch' }, ...list] : list, 150);
}
