/**
 * Ansicht „und/oder“: zwei Bedingungen auf eigenen Zahlenstrahlen, darunter die
 * Lösungsmenge. Die Zahl x = t wird durch alle drei geprüft.
 */
import { withAlpha } from '../../../sim-core';
import { cardRows, dot, endDot, fit, num, numberLine, ray, type Axis, type View } from './common';
import { combinedKind, countIntegers, inCombined, type Combined } from './model';

export const combinedOf = (v: View): Combined => ({ lo: v.p.lo, loClosed: v.p.lr === 'le', hi: v.p.hi, hiClosed: v.p.hr === 'le', op: v.p.op as 'und' | 'oder' });

export function setText(v: View, c: Combined): string {
  const k = combinedKind(c);
  if (k === 'all') return v.tr('dAll');
  if (k === 'empty') return v.tr('dEmpty');
  if (k === 'two') return v.tr('dTwo', { r1: c.hiClosed ? '≤' : '<', v1: num(v, c.hi), r2: c.loClosed ? '≥' : '>', v2: num(v, c.lo) });
  const de = v.lang === 'de';
  return v.tr('dInterval', { a: c.loClosed ? '[' : de ? ']' : '(', lo: num(v, c.lo), hi: num(v, c.hi), b: c.hiClosed ? ']' : de ? '[' : ')' });
}

export function drawDoppelt(v: View, x: number, stamps: ReadonlySet<number>): void {
  const { g, th, W, H, fs } = v;
  const c = combinedOf(v);
  const x0 = v.narrow ? 24 : 48;
  const x1 = W - x0;
  const cardH = Math.max(v.narrow ? 140 : 108, H * (v.narrow ? 0.24 : 0.2));
  const rowH = (H - cardH - 16) / 3;
  const yOf = (i: number) => rowH * i + Math.min(rowH - fs * 2.6, rowH * 0.6);
  const cols = [th.series[0]!, th.series[1]!, th.series[2]!];
  const lowSym = c.loClosed ? '≥' : '>';
  const highSym = c.hiClosed ? '≤' : '<';
  const inA = c.loClosed ? x >= c.lo : x > c.lo;
  const inB = c.hiClosed ? x <= c.hi : x < c.hi;
  const inR = inCombined(c, x);
  const BIG = 1e3;
  const titles = [
    `${v.tr('dCond1', { r: lowSym, v: num(v, c.lo) })}   ${v.tr(c.loClosed ? 'endInShort' : 'endOutShort', { v: num(v, c.lo) })}`,
    `${v.tr('dCond2', { r: highSym, v: num(v, c.hi) })}   ${v.tr(c.hiClosed ? 'endInShort' : 'endOutShort', { v: num(v, c.hi) })}`,
    v.tr('dRes', { op: v.tr(c.op === 'und' ? 'dUnd' : 'dOder') }),
  ];
  const axes: Axis[] = [0, 1, 2].map((i) => {
    fit(v, titles[i]!, x0 - 14, yOf(i) - fs * 2.2, W - 24, 800, fs * 1.05, cols[i]!, 'left');
    return numberLine(v, x0, x1, yOf(i), -10, 10);
  });
  // Hilfslinien von den Grenzen nach unten
  g.save();
  g.setLineDash([3, 4]);
  g.strokeStyle = withAlpha(th.muted, 0.55);
  g.lineWidth = 1;
  for (const value of [c.lo, c.hi]) {
    for (const [from, to] of [
      [0, 1],
      [1, 2],
    ] as const) {
      g.beginPath();
      g.moveTo(axes[0]!.X(value), yOf(from) + fs * 1.9);
      g.lineTo(axes[0]!.X(value), yOf(to) - fs * 3);
      g.stroke();
    }
  }
  g.restore();

  const [a, b, r] = axes as [Axis, Axis, Axis];
  ray(v, a, yOf(0), c.lo, BIG, cols[0]!);
  endDot(v, a.X(c.lo), yOf(0), c.loClosed, cols[0]!);
  ray(v, b, yOf(1), -BIG, c.hi, cols[1]!);
  endDot(v, b.X(c.hi), yOf(1), c.hiClosed, cols[1]!);

  const kind = combinedKind(c);
  const col = cols[2]!;
  const y = yOf(2);
  if (!v.veiled) {
    if (kind === 'interval') {
      ray(v, r, y, c.lo, c.hi, col, 7);
      endDot(v, r.X(c.lo), y, c.loClosed, col);
      endDot(v, r.X(c.hi), y, c.hiClosed, col);
      for (let z = Math.ceil(c.lo); z <= Math.floor(c.hi); z++) if (inCombined(c, z)) dot(v, r.X(z), y - fs * 0.9, fs * 0.22, col);
    } else if (kind === 'all') ray(v, r, y, -BIG, BIG, col, 7);
    else if (kind === 'two') {
      ray(v, r, y, -BIG, c.hi, col, 7);
      ray(v, r, y, c.lo, BIG, col, 7);
      endDot(v, r.X(c.hi), y, c.hiClosed, col);
      endDot(v, r.X(c.lo), y, c.loClosed, col);
    } else fit(v, v.tr('noNumber'), W / 2, y + fs * 2.4, W - 40, 800, fs, col);
    for (const k of stamps) {
      const value = k / 2;
      dot(v, r.X(value), y + fs * 2.1, fs * 0.22, inCombined(c, value) ? col : th.series[3]!);
    }
  }
  // Probezeiger: Dreieck über jedem Strahl, gefüllt = Bedingung erfüllt
  const px = a.X(x);
  for (const [i, ok] of [inA, inB, inR].entries()) {
    if (i === 2 && v.veiled) continue;
    const yy = yOf(i) - fs * 1.1;
    g.beginPath();
    g.moveTo(px, yy + fs * 0.6);
    g.lineTo(px - fs * 0.45, yy - fs * 0.1);
    g.lineTo(px + fs * 0.45, yy - fs * 0.1);
    g.closePath();
    g.fillStyle = ok ? cols[i]! : th.bg;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = ok ? cols[i]! : th.muted;
    g.stroke();
  }

  const yes = (ok: boolean) => (ok ? '✓' : '✗');
  cardRows(
    v,
    { x: 8, y: H - cardH - 8, w: W - 16, h: cardH },
    v.veiled
      ? [{ text: v.tr('veil'), color: th.muted }]
      : [
          { text: setText(v, c), weight: 800, scale: 1.25 },
          { text: `x = ${num(v, x)}:  x ${lowSym} ${num(v, c.lo)} ${yes(inA)}   ${v.tr(c.op === 'und' ? 'dUnd' : 'dOder')}   x ${highSym} ${num(v, c.hi)} ${yes(inB)}   →  ${yes(inR)}` },
          { text: `${v.tr(c.op === 'und' ? 'dInfoUnd' : 'dInfoOder')} ${countIntegers(c) < 0 ? v.tr('dCountInf') : v.tr('dCount', { n: countIntegers(c) })}.`, weight: 500, color: th.muted },
        ],
    col,
  );
}
