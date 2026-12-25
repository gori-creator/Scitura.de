/**
 * Plättchen: Addieren und Subtrahieren. Blaue Plättchen zählen +1, rote −1; ein
 * blaues und ein rotes heben sich auf. Rechenzeichen und Vorzeichen stehen
 * getrennt beschriftet darüber.
 */
import { drawCard, ease, roundRect, text, textOn, withAlpha, type Rect } from '../../../sim-core';
import { baseSize, clamp, kit, seg, type View } from './common';
import { addend, chipPlan, type Op } from './model';

export const opOf = (x: string): Op => (x === 'plus' ? 'plus' : 'minus');

export function drawChipScene(v: View, W: number, H: number, u: number): void {
  const { g, th, p, tr } = v;
  const { n, par, font, colOf, fitText, paragraph, wrapLines } = kit(v);
  const S = baseSize(W, H);
  const narrow = W < 560;
  const m = S * 0.8;
  const op = opOf(p.po);
  const plan = chipPlan(p.pa, op, p.pb);
  const veil = v.veiled;
  const signed = (x: number) => (x > 0 ? `+${n(x)}` : n(x));

  // Kopf: die Aufgabe in drei Kästen mit Beschriftung darunter
  const boxH = S * 2.4;
  const bw = Math.min(S * 5, W * 0.2);
  const ow = Math.min(S * 3.6, W * 0.16);
  const gap = S * (narrow ? 0.6 : 1.6);
  const total = bw * 2 + ow + gap * 2;
  let x = (W - total) / 2;
  const items: { t: string; w: number; col: string; cap: string; op?: boolean }[] = [
    { t: `(${signed(p.pa)})`, w: bw, col: colOf(p.pa), cap: tr('capSign') },
    { t: op === 'plus' ? '+' : '−', w: ow, col: th.series[3]!, cap: tr('capOp'), op: true },
    { t: `(${signed(p.pb)})`, w: bw, col: colOf(p.pb), cap: tr('capSign') },
  ];
  for (const it of items) {
    g.save();
    roundRect(g, x, m, it.w, boxH, 10);
    g.fillStyle = withAlpha(it.col, 0.12);
    g.fill();
    g.strokeStyle = it.col;
    g.lineWidth = 2;
    if (it.op) g.setLineDash([6, 4]);
    g.stroke();
    g.restore();
    fitText(it.t, x + it.w / 2, m + boxH / 2 + 1, it.w - 8, 800, S * 1.4, it.col, 'center');
    fitText(it.cap, x + it.w / 2, m + boxH + S * 0.85 + (narrow && it.op ? S * 1.3 : 0), it.w + gap - 4, 600, Math.max(12, S * 0.72), it.op ? th.series[3]! : th.muted, 'center');
    x += it.w + gap;
  }

  // Ablauf: a legen, Nullpaare, dazulegen oder wegnehmen, Paare aufheben
  const uLay = seg(u, 0, 0.2);
  // verdeckt: nur die Plättchen der ersten Zahl, sonst ließe sich das Ergebnis abzählen
  const uZero = veil ? 0 : seg(u, 0.22, 0.44);
  const uMove = veil ? 0 : seg(u, 0.48, 0.74);
  const uCancel = veil ? 0 : seg(u, 0.78, 1);
  const headBottom = m + boxH + S * (narrow ? 2.9 : 1.7);

  // Erklärung unten
  const lines: { t: string; c: string; w: number }[] = [];
  lines.push({ t: tr('chipStart', { v: signed(p.pa) }), c: th.text, w: 500 });
  if (!veil && op === 'minus' && plan.zeroPairs > 0) lines.push({ t: tr(plan.zeroPairs === 1 ? 'chipZero1' : 'chipZero', { n: plan.zeroPairs }), c: th.series[2]!, w: 600 });
  lines.push({ t: tr(op === 'plus' ? 'chipAdd' : 'chipTake', { v: signed(p.pb) }), c: th.series[3]!, w: 600 });
  const resText = veil ? '?' : n(plan.result);
  lines.push({ t: `${par(p.pa)} ${op === 'plus' ? '+' : '−'} ${par(p.pb)} = ${resText}`, c: veil ? th.text : colOf(plan.result), w: 800 });
  if (!veil && op === 'minus') lines.push({ t: tr('chipRule', { a: par(p.pa), b: par(p.pb), c: par(addend(op, p.pb)), r: n(plan.result) }), c: th.muted, w: 500 });
  if (!veil && op === 'plus' && p.pa < 0 && p.pb < 0) lines.push({ t: tr('chipTwoMinus'), c: th.series[1]!, w: 600 });
  const fs = Math.max(12, Math.min(S * 0.9, 16));
  const textW = W - 2 * m - S * 1.6;
  const textH = lines.reduce((h, l) => h + wrapLines(l.t, textW, l.w, fs).length * Math.round(fs * 1.38) + 3, 0) + S * 0.9;
  const card: Rect = { x: m, y: H - textH - S * 0.4, w: W - 2 * m, h: textH };
  drawCard(g, card, th, th.series[0]);
  let y = card.y + S * 0.45;
  lines.forEach((l, i) => {
    const at = i === 0 ? 0 : i === lines.length - 1 && lines.length > 3 ? 0.9 : 0.2 + (i - 1) * 0.2;
    const hh = wrapLines(l.t, textW, l.w, fs).length * Math.round(fs * 1.38);
    if (u >= at) paragraph(l.t, card.x + S * 0.8, y, textW, l.w, fs, l.c);
    y += hh + 3;
  });

  // Plättchenfeld: obere Reihe +1, untere Reihe −1
  const posAll = plan.start.pos + plan.zeroPairs + (op === 'plus' ? plan.change.pos : 0);
  const negAll = plan.start.neg + plan.zeroPairs + (op === 'plus' ? plan.change.neg : 0);
  const cols = Math.max(8, posAll, negAll);
  const field: Rect = { x: m, y: headBottom, w: W - 2 * m, h: card.y - headBottom - S * 0.6 };
  // bei vielen Plättchen am Handy je Vorzeichen zwei Reihen
  const rows = field.w / cols < 24 ? 2 : 1;
  const perRow = Math.ceil(cols / rows);
  const d = Math.max(8, Math.min(field.w / perRow, (field.h - S) / (2 * rows + 0.6), S * 3.2));
  const rad = d * 0.42;
  const x0 = field.x + (field.w - perRow * d) / 2 + d / 2;
  const gapRows = d * 0.5;
  const yTop = field.y + (field.h - 2 * rows * d - gapRows) / 2 + d / 2;
  const at = (i: number, neg: boolean): [number, number] => [x0 + (i % perRow) * d, yTop + Math.floor(i / perRow) * d + (neg ? rows * d + gapRows : 0)];

  g.strokeStyle = withAlpha(th.text, 0.2);
  g.setLineDash([3, 5]);
  g.beginPath();
  const yMid = yTop + (rows - 0.5) * d + gapRows / 2;
  g.moveTo(field.x + 4, yMid);
  g.lineTo(field.x + field.w - 4, yMid);
  g.stroke();
  g.setLineDash([]);

  function chip(i: number, neg: boolean, alpha: number, zero: boolean, gone: number, drop = 0): void {
    if (alpha <= 0) return;
    const [cx, cy0] = at(i, neg);
    const cy = cy0 - drop;
    const col = neg ? th.series[1]! : th.series[0]!;
    g.save();
    g.globalAlpha = alpha;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    if (zero) {
      // Nullpaar: gestrichelter Ring
      g.strokeStyle = th.series[2]!;
      g.lineWidth = Math.max(2, rad * 0.2);
      g.setLineDash([rad * 0.5, rad * 0.35]);
      g.beginPath();
      g.arc(cx, cy, rad + 1, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }
    text(g, neg ? '−' : '+', cx, cy + 1, { font: font(800, Math.max(12, rad * 1.3)), color: textOn(col, th) });
    g.restore();
    if (gone > 0) {
      g.strokeStyle = th.text;
      g.globalAlpha = gone;
      g.lineWidth = Math.max(2, rad * 0.18);
      g.beginPath();
      g.moveTo(cx - rad, cy + rad);
      g.lineTo(cx + rad, cy - rad);
      g.stroke();
      g.globalAlpha = 1;
    }
  }

  for (const neg of [false, true]) {
    const start = neg ? plan.start.neg : plan.start.pos;
    const change = neg ? plan.change.neg : plan.change.pos;
    const all = neg ? negAll : posAll;
    for (let i = 0; i < all; i++) {
      const isStart = i < start;
      const isZero = !isStart && i < start + plan.zeroPairs;
      const isAdded = !isStart && !isZero;
      let alpha = isStart ? clamp(uLay * start - i, 0, 1) : isZero ? uZero : uMove;
      // weggenommen werden beim Subtrahieren die letzten passenden Plättchen
      const removed = op === 'minus' && i >= start + plan.zeroPairs - change;
      const gone = removed ? uMove : 0;
      // am Ende heben sich die Paare auf
      const cancels = i < plan.cancel;
      alpha *= 1 - 0.72 * gone;
      if (cancels) alpha *= 1 - 0.72 * uCancel;
      chip(i, neg, alpha, isZero, gone, isAdded && op === 'plus' ? (1 - ease.outCubic(uMove)) * S * 2 : 0);
    }
  }
  // Verbindungen der Paare, die sich aufheben
  if (uCancel > 0 && op === 'plus') {
    g.strokeStyle = withAlpha(th.series[2]!, uCancel);
    g.lineWidth = 2.5;
    for (let i = 0; i < plan.cancel; i++) {
      const [ax, ay] = at(i, false);
      const [bx, by] = at(i, true);
      g.beginPath();
      g.moveTo(ax, ay + rad);
      g.lineTo(bx, by - rad);
      g.stroke();
    }
  }
}
