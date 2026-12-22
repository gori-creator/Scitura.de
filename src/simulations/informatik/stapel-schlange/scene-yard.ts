/** Ansicht „Rangieren“: Wagen über ein Stapelgleis in die Zielreihenfolge bringen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { badColor, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { obstacle, solveYard, YARD_COUNT, type Yard } from './stack';
import { drawTile } from './tiles';

export interface YardView {
  target: number[];
  /** Eigene Reihenfolge nicht lesbar. */
  bad: boolean;
  state: Yard;
  /** „Geht nicht“ wurde gewählt. */
  claim: boolean;
  hidden: boolean;
}

export function yardMessage(v: Tv, s: YardView): Message {
  if (s.bad) return { text: v.tr('yBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { state: y, target } = s;
  if (s.claim) {
    const o = obstacle(target);
    return o ? { text: v.tr('yRight', { ...o }), tone: 'ok' } : { text: v.tr('yPossible'), tone: 'no' };
  }
  if (y.done) return { text: v.tr('yDone', { k: y.moves.length }), tone: 'ok' };
  if (y.wrong) return { text: v.tr('yWrong', { x: y.out.at(-1)!, w: target[y.out.length - 1]! }), tone: 'no' };
  if (!y.moves) return { text: v.tr('yAsk', { t: target.join(', ') }), tone: 'info' };
  const next = target[y.out.length]!;
  // Der gesuchte Wagen steht im Gleis, aber nicht vorn: So geht es nicht mehr weiter
  if (y.stack.includes(next) && y.stack.at(-1) !== next) return { text: v.tr('yStuck', { x: next, k: y.stack.at(-1)! }), tone: 'no' };
  return { text: v.tr(y.moves.at(-1) === 'e' ? 'yIn' : 'yOut', { x: y.moves.at(-1) === 'e' ? y.stack.at(-1)! : y.out.at(-1)!, n: next }), tone: 'info' };
}

function car(v: View, b: Rect, label: number, color: string, thick = false): void {
  const g = v.g;
  g.save();
  roundRect(g, b.x + 2, b.y + 2, b.w - 4, b.h - 10, 5);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.32 : 0.2);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = thick ? 2.8 : 1.6;
  g.stroke();
  g.fillStyle = v.th.text;
  for (const f of [0.28, 0.72]) {
    g.beginPath();
    g.arc(b.x + b.w * f, b.y + b.h - 6, 4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, String(label), b.x + b.w / 2, b.y + (b.h - 8) / 2 + 1, { size: 18, weight: 700, align: 'center', base: 'middle', mono: true });
}
function rail(v: View, x1: number, x2: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(x1, y);
  g.lineTo(x2, y);
  g.stroke();
  g.restore();
}

export function drawYard(v: View, r: Rect, s: YardView): void {
  const wide = !v.compact;
  const { state: y, target } = s;
  const n = target.length;
  titleRow(v, v.tr('yTitle'), r.w);
  const bottom = footer(v, r, yardMessage(v, s));
  const area: Rect = { x: 8, y: 32, w: wide ? 500 : r.w - 16, h: 0 };
  const cw = Math.min(wide ? 56 : 49, area.w / n);
  const ch = 50;
  // Ziel
  heading(v, v.tr('yTarget'), area.x, area.y + 12);
  const tx = area.x + 92;
  target.forEach((t, i) => {
    const got = y.out[i];
    const col = got === undefined ? v.th.muted : got === t ? okColor(v) : badColor(v);
    text(v, String(t), tx + i * 30, area.y + 13, { size: 17, weight: 700, mono: true, align: 'center', color: col });
    if (got !== undefined) text(v, got === t ? '✓' : '✗', tx + i * 30, area.y + 28, { size: 12, weight: 700, align: 'center', color: col });
  });
  // Oben das durchgehende Gleis, darunter das Stapelgleis
  const ty = area.y + 58;
  heading(v, v.tr('yOutLabel'), area.x, ty - 6);
  text(v, v.tr('yInLabel'), area.x + area.w, ty - 6, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  rail(v, area.x, area.x + area.w, ty + ch - 2);
  y.out.forEach((c, i) => car(v, { x: area.x + i * cw, y: ty, w: cw, h: ch }, c, target[i] === c ? okColor(v) : badColor(v)));
  const off = s.hidden || s.claim || y.done || y.wrong || s.bad;
  y.waiting.forEach((c, i) => {
    const b: Rect = { x: area.x + area.w - (y.waiting.length - i) * cw, y: ty, w: cw, h: ch };
    car(v, b, c, mainColor(v), i === 0 && !off);
    // ohne Beschriftung: Für Tastatur und Vorlesen gibt es die Knöpfe unten
    if (i === 0 && !off) v.hit('e', b);
  });
  const sy = ty + ch + 22;
  const by = bottom - 58;
  const slot = Math.min(50, (by - sy - 8) / n);
  const sx = area.x + area.w / 2 - 42;
  heading(v, v.tr('ySiding'), area.x, sy + 12, warmColor(v));
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(sx - 4, ty + ch - 2);
  g.lineTo(sx - 4, sy + n * slot + 2);
  g.lineTo(sx + 88, sy + n * slot + 2);
  g.lineTo(sx + 88, ty + ch - 2);
  g.stroke();
  g.restore();
  y.stack.forEach((c, i) => {
    const b: Rect = { x: sx, y: sy + (n - 1 - i) * slot, w: 84, h: slot };
    const top = i === y.stack.length - 1;
    car(v, b, c, warmColor(v), top && !off);
    if (top && !off) v.hit('a', b);
  });
  const bw = (area.w - 12) / 3;
  const button = (i: number, key: string, id: string, can: boolean, active = false) => {
    const b: Rect = { x: area.x + i * (bw + 6), y: by, w: bw, h: 50 };
    chip(v, b, v.tr(key), { disabled: !can, active, size: wide ? 13 : 12 });
    if (can) v.hit(id, b, v.tr(key));
  };
  button(0, 'yPop', 'a', !off && y.stack.length > 0);
  button(1, 'yPush', 'e', !off && y.waiting.length > 0);
  button(2, 'yNever', 'x', !off, s.claim);
  if (!wide) {
    const y1 = sy + n * slot + 12;
    if (by - y1 > 70) drawTile(v, { x: 8, y: y1, w: r.w - 16, h: by - y1 - 8 }, 'rangiergleis');
    return;
  }
  const x = area.x + area.w + 18;
  const w = r.w - x - 8;
  drawTile(v, { x, y: 32, w, h: 150 }, 'rangiergleis');
  const used = paragraph(v, v.tr('yStory'), x, 190, w, { size: 13, maxLines: 7 });
  const open = !s.hidden && (y.done || s.claim);
  if (open) {
    const ph = 62;
    const ok = solveYard(target) !== null;
    const { can, all } = YARD_COUNT[n]!;
    panel(v, { x, y: 198 + used, w, h: ph });
    paragraph(v, v.tr(ok ? 'yCountYes' : 'yCountNo', { n, k: ok ? can : all - can, a: all }), x + 10, 204 + used, w - 20, { size: 13, weight: 600, maxLines: 3 });
  }
}
