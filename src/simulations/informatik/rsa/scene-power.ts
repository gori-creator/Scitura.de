/**
 * Ansicht „Schnelles Potenzieren“: Exponent binär, dann je Bit quadrieren und
 * bei einer 1 noch multiplizieren; Vergleich mit dem einzelnen Malnehmen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, fitted, paragraph, text, title, type Tone, type View } from './common';
import { photos } from './fill-photos';
import { fastPower, superscript, type FastPower } from './model';
import { formula, table } from './parts';

export interface PowerState {
  base: number;
  exp: number;
  n: number;
  /** Ist der Exponent der private Schlüssel d? */
  secret: boolean;
  step: number;
  hidden: boolean;
}

/** Schritt 1: das höchste Bit; danach je Bit ein Schritt. */
export const powerLength = (s: Pick<PowerState, 'base' | 'exp' | 'n'>): number => fastPower(s.base, s.exp, s.n).bits.length;

/** Wert nach den ersten `step` Bits. */
export function valueAfter(run: FastPower, step: number): number {
  const done = run.ops.filter((o) => o.bit < step);
  return done.length ? done[done.length - 1]!.after : run.base;
}

type Tr = Pick<View, 'tr'>;

export function powerMessage(v: Tr, s: PowerState): { text: string; tone: Tone } {
  const run = fastPower(s.base, s.exp, s.n);
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.step >= run.bits.length) return { text: v.tr('wDone', { b: run.base, sx: superscript(run.exp), n: run.n, r: run.result, k: run.ops.length, naive: run.naive }), tone: 'ok' };
  if (s.step === 1) return { text: v.tr('wStart', { x: run.exp, bits: run.bits, b: run.base }), tone: 'info' };
  const i = s.step - 1;
  const ops = run.ops.filter((o) => o.bit === i);
  const [sq, mul] = [ops[0]!, ops[1]];
  return { text: v.tr(mul ? 'wBit1' : 'wBit0', { i: i + 1, v: sq.before, q: sq.after, b: run.base, r: mul?.after ?? sq.after, n: run.n }), tone: 'info' };
}

export function drawPower(v: View, r: Rect, s: PowerState): void {
  const x = 8;
  const w = r.w - 16;
  const run = fastPower(s.base, s.exp, s.n);
  const h = s.hidden;
  const xs = h && s.secret ? '?' : String(run.exp);
  let y = title(v, v.tr('wTitle'), x, w, v.tr('stepOf', { i: Math.min(s.step, run.bits.length), n: run.bits.length }));
  formula(v, `${run.base}^${xs} mod ${run.n} = ${h || s.step < run.bits.length ? '?' : run.result}`, x, y + 24, 20, undefined, w);
  y += 36;
  // Binärschreibweise: ein Kästchen je Bit, darunter der Stellenwert
  const bits = h && s.secret ? ['?'] : [...run.bits];
  y += paragraph(v, v.tr('wBinary', { x: xs }), x, y - 2, w, { size: 12.5, color: v.th.muted }) + 2;
  const bw = Math.min(40, (w - (bits.length - 1) * 4) / bits.length);
  bits.forEach((b, i) => {
    const on = i < s.step;
    const now = i === s.step - 1;
    const bx = x + i * (bw + 4);
    const g = v.g;
    g.save();
    roundRect(g, bx, y, bw, 28, 6);
    g.fillStyle = withAlpha(v.th.series[0]!, on ? (v.th.dark ? 0.32 : 0.18) : 0.04);
    g.fill();
    g.strokeStyle = now ? v.th.series[0]! : withAlpha(v.th.text, 0.25);
    g.lineWidth = now ? 2.5 : 1;
    g.stroke();
    g.restore();
    text(v, b, bx + bw / 2, y + 15, { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' });
    if (bw >= 22 && b !== '?') text(v, String(2 ** (bits.length - 1 - i)), bx + bw / 2, y + 42, { size: 12, align: 'center', color: v.th.muted });
  });
  y += bw >= 22 ? 50 : 36;
  const rows: string[][] = [];
  if (!(h && s.secret)) {
    for (let i = 0; i < Math.min(s.step, run.bits.length); i++) {
      const [sq, mul] = run.ops.filter((o) => o.bit === i);
      const show = (t: string) => (h ? '?' : t);
      rows.push([run.bits[i]!, i === 0 ? '–' : `${i === 1 || !h ? sq!.before : '?'}² → ${show(String(sq!.after))}`, mul ? `${h ? '?' : mul.before}·${run.base} → ${show(String(mul.after))}` : '–', show(String(valueAfter(run, i + 1)))]);
    }
  }
  y +=
    table(
      v,
      x,
      y,
      w,
      [
        { title: v.tr('wBit'), share: 0.7 },
        { title: v.tr('wSquare'), share: 2.2 },
        { title: v.tr('wMultiply'), share: 2.2 },
        { title: v.tr('wValue'), share: 1.1 },
      ],
      rows.length ? rows : [['?', '?', '?', '?']],
      (i) => (rows.length && i === s.step - 1 && !h ? v.th.series[0]! : null),
      v.compact ? (rows.length > 9 ? 17 : 20) : rows.length > 9 ? 19 : 22,
    ) + 8;
  // Aufwand als Balken
  const bars: [string, number | null][] = [
    [v.tr('wFast'), h ? null : run.ops.length],
    [v.tr('wNaive'), h ? null : run.naive],
  ];
  const lw = v.compact ? 128 : 190;
  const max = Math.max(1, run.naive);
  bars.forEach(([label, n], i) => {
    const by = y + i * 24;
    fitted(v, label, x, by + 14, lw - 6, { size: 12.5 });
    const full = w - lw - 56;
    const len = n === null ? 8 : Math.max(4, (full * n) / max);
    const g = v.g;
    g.save();
    roundRect(g, x + lw, by + 4, len, 13, 4);
    g.fillStyle = withAlpha(v.th.series[i === 0 ? 2 : 1]!, 0.75);
    g.fill();
    g.restore();
    text(v, n === null ? '?' : v.fmt.num(n, 0), x + lw + len + 6, by + 15, { size: 13, weight: 700, mono: true });
  });
  y += 52;
  const msg = powerMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  if (r.h - y > (v.compact ? 130 : 180)) y += paragraph(v, v.tr('wWhy'), x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  photos(v, x, y, w, r.h - 4, [
    { key: 'rechner', caption: 'pCalc' },
    { key: 'zahnraeder', caption: 'pGears' },
    { key: 'zahlenschloss', caption: 'pCombo' },
  ]);
}
