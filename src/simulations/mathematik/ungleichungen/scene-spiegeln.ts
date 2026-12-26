/**
 * Ansicht „Zahlenstrahl spiegeln“: Zwei Zahlen A und B werden mit derselben
 * Rechnung verändert. Nur beim Malnehmen und Teilen mit einer negativen Zahl
 * wird an der Null gespiegelt, und die Reihenfolge dreht sich um.
 */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cardRows, dot, fit, font, num, numberLine, seg, type Axis, type View } from './common';
import { applyOp, order, reverses, type Op } from './model';

export const OP_SIGN: Record<Op, string> = { plus: '+', minus: '−', mal: '·', durch: ':' };
export const par = (v: View, x: number): string => (x < 0 ? `(${num(v, x)})` : num(v, x));

function point(v: View, a: Axis, x: number, y: number, name: string, value: number, color: string, up: number): void {
  const px = a.X(x);
  dot(v, px, y, 8, color);
  fit(v, `${name} = ${num(v, value)}`, Math.max(46, Math.min(v.W - 46, px)), y - up, 110, 800, v.fs, color);
}

export function drawSpiegeln(v: View, u: number): void {
  const { g, th, p, W, H, fs } = v;
  const op = p.so as Op;
  const k = p.sk;
  const A = p.sa;
  const B = p.sb;
  const A2 = applyOp(A, op, k);
  const B2 = applyOp(B, op, k);
  const colA = th.series[0]!;
  const colB = th.series[1]!;
  const all = [A, B, A2 ?? 0, B2 ?? 0];
  const big = Math.max(5, ...all.map(Math.abs));
  const R = big <= 6 ? 7 : big <= 10 ? 12 : big <= 18 ? 20 : big <= 36 ? 40 : 60;
  const x0 = v.narrow ? 26 : 48;
  const x1 = W - (v.narrow ? 26 : 48);
  const before = order(A, B);
  const after = A2 === null || B2 === null ? null : order(A2, B2);
  const opText = `${OP_SIGN[op]} ${par(v, k)}`;
  const flips = reverses(op, k);

  const head = Math.max(fs * 3, H * 0.09);
  const chipH = v.narrow ? Math.max(104, H * 0.2) : Math.max(70, H * 0.14);
  const cardH = Math.max(64, H * (v.narrow ? 0.15 : 0.14));
  const stage = H - head - chipH - cardH - 24;
  const y1 = head + Math.max(fs * 3, stage * 0.22);
  const y2 = head + stage - Math.max(fs * 4.2, stage * 0.24);

  fit(v, `${num(v, A)} ${before} ${num(v, B)}   | ${opText}`, W / 2, head * 0.55, W - 20, 800, fs * 1.45, th.text);

  fit(v, v.tr('before'), x0 - 14, y1 - fs * 2.7, 120, 700, fs * 0.9, th.muted, 'left');
  const top = numberLine(v, x0, x1, y1, -R, R);
  point(v, top, A, y1, 'A', A, colA, fs * (Math.abs(top.X(A) - top.X(B)) < 100 ? 2.6 : 1.3));
  point(v, top, B, y1, 'B', B, colB, fs * 1.3);

  fit(v, v.tr('after'), x0 - 14, y2 - fs * 2.7, 120, 700, fs * 0.9, th.muted, 'left');
  const bot = numberLine(v, x0, x1, y2, -R, R);

  // Spiegelachse durch die Null
  if (flips) {
    g.save();
    g.setLineDash([6, 5]);
    g.strokeStyle = withAlpha(th.series[3]!, 0.9);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bot.X(0), y1 + fs * 2);
    g.lineTo(bot.X(0), y2 - fs * 0.8);
    g.stroke();
    g.restore();
  }

  if (A2 !== null && B2 !== null && !v.veiled) {
    // erst an der Null spiegeln, dann mit dem Betrag strecken oder verschieben
    const at = (x: number, x2: number): number => {
      if (!flips) return x + (x2 - x) * seg(u, 0.1, 0.9);
      const m = seg(u, 0.05, 0.55);
      const s = seg(u, 0.6, 0.95);
      const mirrored = x - 2 * x * m;
      return mirrored + (x2 - -x) * s;
    };
    const travel = seg(u, 0.05, 0.95);
    const yAt = y1 + (y2 - y1) * travel;
    for (const [x, x2, col, name] of [
      [A, A2, colA, 'A'],
      [B, B2, colB, 'B'],
    ] as const) {
      // Weg von oben nach unten
      g.save();
      g.strokeStyle = withAlpha(col, 0.55);
      g.lineWidth = 2;
      g.beginPath();
      const sx = top.X(x);
      const ex = bot.X(x2);
      const s0 = y1 + fs * 1.9;
      const e0 = y2 - fs * 0.7;
      g.moveTo(sx, s0);
      g.bezierCurveTo(sx, (s0 + e0) / 2, ex, (s0 + e0) / 2, ex, e0);
      g.stroke();
      g.restore();
      drawArrowHead(g, ex, e0 + 2, Math.PI / 2, 10, col);
      if (u < 1) dot(v, bot.X(at(x, x2)), yAt, 7, col);
      // Beschriftung unter den Zahlen, damit kein Pfeil sie kreuzt
      else point(v, bot, x2, y2, name, x2, col, -fs * (name === 'A' && Math.abs(bot.X(A2) - bot.X(B2)) < 100 ? 3.7 : 2.4));
    }
  }

  const card: Rect = { x: 8, y: head + stage + 8, w: W - 16, h: cardH };
  if (after === null) cardRows(v, card, [{ text: v.tr('divZero'), weight: 800 }], th.series[3]);
  else if (v.veiled) cardRows(v, card, [{ text: v.tr('veil'), color: th.muted }], th.series[0]);
  else
    cardRows(
      v,
      card,
      [
        { text: `${num(v, A2!)} ${after} ${num(v, B2!)}`, weight: 800, scale: 1.3 },
        { text: v.tr(k === 0 && (op === 'mal') ? 'zeroNote' : before === '=' ? 'equalNote' : after !== before ? 'flipYes' : 'flipNo'), weight: 600, color: after !== before ? th.series[3]! : th.series[2]! },
      ],
      after !== before ? th.series[3] : th.series[2],
    );

  // Vergleich: dieselbe Zahl mit allen vier Rechnungen
  const j = Math.abs(k) || 2;
  const list: [Op, number][] = [
    ['plus', -j],
    ['minus', j],
    ['mal', j],
    ['mal', -j],
  ];
  const cols = v.narrow ? 2 : 4;
  const gap = 8;
  const cw = (W - 16 - (cols - 1) * gap) / cols;
  const rows = 4 / cols;
  const ch = (chipH - (rows - 1) * gap) / rows;
  const cy0 = H - chipH - 8;
  list.forEach(([o, value], i) => {
    const x = 8 + (i % cols) * (cw + gap);
    const y = cy0 + Math.floor(i / cols) * (ch + gap);
    const a2 = applyOp(A, o, value)!;
    const b2 = applyOp(B, o, value)!;
    const turned = order(a2, b2) !== before;
    const col = v.veiled ? th.muted : turned ? th.series[3]! : th.series[2]!;
    const chosen = o === op && value === k;
    const r: Rect = { x, y, w: cw, h: ch };
    roundRect(g, x, y, cw, ch, 10);
    g.fillStyle = withAlpha(col, chosen ? 0.24 : 0.1);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = chosen ? 2.8 : 1.3;
    g.stroke();
    const label = `${OP_SIGN[o]} ${par(v, value)}`;
    g.font = font(v, 800, fs);
    fit(v, label, x + cw / 2, y + ch * 0.3, cw - 8, 800, Math.min(fs * 1.2, ch * 0.32), th.text);
    if (!v.veiled) fit(v, `${num(v, a2)} ${order(a2, b2)} ${num(v, b2)}  ${v.tr(turned ? 'turns' : 'stays')}`, x + cw / 2, y + ch * 0.7, cw - 8, 600, Math.min(fs, ch * 0.28), col);
    v.hit(`op:${o}:${value}`, r, label);
  });
}
