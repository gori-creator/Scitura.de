/**
 * Ansicht „Rechnung modulo“: Spalten für Alice, das Öffentliche und Bob, dazu
 * die Nebenrechnung mit schnellem Potenzieren (Quadrieren und Multiplizieren).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, card, heading, measure, nameTag, paragraph, text, whoColor, type Tone, type View } from './common';
import { exchange, power, squareMultiply, type Exchange, type Setup } from './model';
import { drawTiles } from './tiles';

export const CALC_STEPS = 6;
export const SIDES = ['A', 'B', 'KA', 'KB'] as const;
export type Side = (typeof SIDES)[number];

export interface CalcState extends Setup {
  step: number;
  side: Side;
  hidden: boolean;
}

export function calcMessage(v: Pick<View, 'tr'>, s: CalcState): { text: string; tone: Tone } {
  if (s.hidden && s.step >= 3) return { text: v.tr('calcHidden'), tone: 'info' };
  const e = exchange(s);
  return { text: v.tr(`calc${s.step}`, { p: s.p, g: s.g, k: e.KA }), tone: s.step === CALC_STEPS ? 'ok' : 'info' };
}

/** Basis und Exponent der gewählten Nebenrechnung. */
export function sidePower(e: Exchange, side: Side): { base: number; exp: number } {
  if (side === 'A') return { base: e.g, exp: e.a };
  if (side === 'B') return { base: e.g, exp: e.b };
  if (side === 'KA') return { base: e.B, exp: e.a };
  return { base: e.A, exp: e.b };
}

/** Welche Nebenrechnung im Schritt gezeigt wird: K erst, wenn es berechnet ist. */
export const visibleSide = (step: number, side: Side): Side => (step < 5 && (side === 'KA' || side === 'KB') ? (side === 'KA' ? 'A' : 'B') : side);

interface Line {
  s: string;
  strong?: boolean;
  muted?: boolean;
  strike?: boolean;
}

function lines(v: View, list: Line[], x: number, y: number, w: number, lh: number): void {
  list.forEach((ln, i) => {
    const yy = y + i * lh + lh - 5;
    const size = ln.strong ? 14 : 13;
    text(v, ln.s, x, yy, { size, weight: ln.strong ? 700 : 400, color: ln.muted ? v.th.muted : v.th.text, max: w });
    if (ln.strike) {
      const tw = Math.min(w, measure(v, ln.s, size));
      v.g.save();
      v.g.strokeStyle = v.th.series[1]!;
      v.g.lineWidth = 1.5;
      v.g.beginPath();
      v.g.moveTo(x, yy - 4);
      v.g.lineTo(x + tw, yy - 4);
      v.g.stroke();
      v.g.restore();
    }
  });
}

function personLines(v: View, s: CalcState, e: Exchange, who: 'alice' | 'bob'): Line[] {
  const alice = who === 'alice';
  const secretName = alice ? 'a' : 'b';
  const own = alice ? 'A' : 'B';
  const other = alice ? 'B' : 'A';
  const up = alice ? 'ᵃ' : 'ᵇ';
  const exp = alice ? e.a : e.b;
  const pubOwn = alice ? e.A : e.B;
  const pubOther = alice ? e.B : e.A;
  const key = alice ? e.KA : e.KB;
  const q = (n: number) => (s.hidden ? '?' : String(n));
  const out: Line[] = [{ s: s.step >= 2 ? `${v.tr('secretNum')}: ${secretName} = ${exp}` : `${v.tr('secretNum')}: ${secretName} = ?`, strong: s.step === 2 }];
  if (s.step >= 3) out.push({ s: `${own} = ${power(e.g, exp, e.p)}`, muted: true }, { s: `${own} = ${q(pubOwn)}`, strong: true });
  else out.push({ s: `${own} = g${up} mod p`, muted: true }, { s: `${own} = ?`, muted: true });
  out.push({ s: s.step >= 4 ? `${v.tr('gets')} ${other} = ${q(pubOther)}` : `${v.tr('gets')} ${other} = ?`, muted: s.step < 4 });
  if (s.step >= 5) out.push({ s: `K = ${s.hidden ? `${other}${up} mod ${e.p}` : power(pubOther, exp, e.p)}`, muted: true }, { s: `K = ${q(key)}`, strong: true });
  else out.push({ s: `K = ${other}${up} mod p`, muted: true }, { s: 'K = ?', muted: true });
  return out;
}

function publicLines(v: View, s: CalcState, e: Exchange): Line[] {
  const q = (n: number) => (s.hidden ? '?' : String(n));
  const out: Line[] = [{ s: `p = ${e.p}, g = ${e.g}`, strong: true }];
  out.push({ s: s.step >= 4 ? `A = ${q(e.A)}, B = ${q(e.B)}` : 'A = ?, B = ?', strong: s.step >= 4, muted: s.step < 4 });
  if (s.step >= 6 && !s.hidden) {
    const x = (e.A * e.B) % e.p;
    out.push({ s: `A · B mod p = ${x}`, strike: x !== e.KA, strong: true });
    out.push({ s: x === e.KA ? '= K (Zufall)' : '≠ K', muted: true });
  }
  return out;
}

export function drawCalc(v: View, r: Rect, s: CalcState): void {
  const e = exchange(s);
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const msg = calcMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 0 : 40) + 8;

  const gap = 8;
  const lh = 19;
  const head = 34;
  const cardH = head + 6 * lh + 8;
  const person = (rect: Rect, who: 'alice' | 'bob') => {
    card(v, rect, whoColor(v, who));
    nameTag(v, { x: rect.x + 8, y: rect.y + 6, w: rect.w - 16, h: 26 }, who);
    lines(v, personLines(v, s, e, who), rect.x + 10, rect.y + head, rect.w - 18, lh);
  };
  const pub = (rect: Rect) => {
    card(v, rect, v.th.text);
    text(v, v.tr(v.compact && rect.w < 200 ? 'colCommonShort' : 'cardPublic'), rect.x + rect.w / 2, rect.y + 22, { size: 14, weight: 700, align: 'center', max: rect.w - 10 });
    const list = publicLines(v, s, e);
    if (v.compact) lines(v, [list[0]!, list[1]!, ...(list[2] ? [{ ...list[2], s: `${list[2].s} ${list[3]!.s}`, strike: false }] : [])], rect.x + 10, rect.y + 30, rect.w - 18, lh);
    else lines(v, list, rect.x + 10, rect.y + head, rect.w - 18, lh + 2);
  };
  if (v.compact) {
    const pubH = 30 + 3 * lh + 6;
    pub({ x, y, w, h: pubH });
    y += pubH + gap;
    const half = (w - gap) / 2;
    person({ x, y, w: half, h: cardH }, 'alice');
    person({ x: x + half + gap, y, w: half, h: cardH }, 'bob');
    y += cardH + gap;
  } else {
    const cw = (w - 2 * gap) / 3;
    person({ x, y, w: cw, h: cardH }, 'alice');
    pub({ x: x + cw + gap, y, w: cw, h: cardH });
    person({ x: x + 2 * (cw + gap), y, w: cw, h: cardH }, 'bob');
    y += cardH + gap;
  }

  const bottom = r.y + r.h - pad;
  if (s.step < 3 || s.hidden) {
    if (!s.hidden) {
      const h = paragraph(v, v.tr('sideNone'), x, y, w, { size: 13, color: v.th.muted });
      y += h + 6;
    }
    drawTiles(v, { x, y, w, h: bottom - y }, ['postkarte', 'umschlag', 'schloesser']);
    return;
  }
  const side = visibleSide(s.step, s.side);
  const sideW = v.compact ? w : Math.min(w, 470);
  const used = sideCalc(v, { x, y, w: sideW, h: bottom - y }, e, side, s.step);
  if (v.compact) drawTiles(v, { x, y: y + used + 6, w, h: bottom - y - used - 6 }, ['postkarte', 'umschlag']);
  else drawTiles(v, { x: x + sideW + gap, y, w: w - sideW - gap, h: Math.min(used, bottom - y) }, ['postkarte', 'umschlag']);
}

/** Karte mit der Nebenrechnung; gibt ihre Höhe zurück. */
function sideCalc(v: View, r: Rect, e: Exchange, side: Side, step: number): number {
  const { base, exp } = sidePower(e, side);
  const run = squareMultiply(base, exp, e.p);
  const rowH = 18;
  const chipH = v.compact ? 44 : 30;
  const chips = step >= 5 ? SIDES : SIDES.slice(0, 2);
  const sum = v.tr('sideCount', { s: run.squarings, m: run.multiplications, e: exp, b: base });
  const sumLines = Math.ceil(measure(v, sum, 12.5) / (r.w - 24)) + 1;
  const h = 10 + chipH + 20 + 18 + (run.steps.length + 1) * rowH + sumLines * 17 + 8;
  card(v, { ...r, h }, v.th.series[3]!);
  const x = r.x + 10;
  const inner = r.w - 20;
  let y = r.y + 8;
  const cw = (inner - (chips.length - 1) * 6) / chips.length;
  chips.forEach((c, i) => {
    const rr = { x: x + i * (cw + 6), y, w: cw, h: chipH };
    const active = c === side;
    const g = v.g;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 8);
    g.fillStyle = withAlpha(v.th.series[3]!, active ? (v.th.dark ? 0.3 : 0.16) : 0.04);
    g.fill();
    g.strokeStyle = active ? v.th.series[3]! : withAlpha(v.th.text, 0.22);
    g.lineWidth = active ? 2 : 1;
    g.stroke();
    g.restore();
    const label = v.tr(`pick${c}`);
    text(v, label, rr.x + rr.w / 2, rr.y + rr.h / 2 + 1, { size: 13, weight: 600, align: 'center', base: 'middle', max: rr.w - 6 });
    v.hit(`side-${c}`, rr, label);
  });
  y += chipH + 6;
  heading(v, v.tr('sideTitle', { f: power(base, exp, e.p) }), x, y + 13, v.th.text);
  y += 18;
  text(v, v.tr('sideBits', { e: exp, bits: run.bits }), x, y + 13, { size: 12.5, color: v.th.muted, max: inner });
  y += 18;
  const cols = [0, 0.14, 0.52, 1].map((f) => x + f * inner);
  const headers = [v.tr('sideBit'), v.tr('sideSquare'), v.tr('sideTimes', { b: base })];
  headers.forEach((s, i) => text(v, s, cols[i]!, y + 13, { size: 12, weight: 700, color: v.th.muted, max: cols[i + 1]! - cols[i]! - 4 }));
  y += rowH;
  run.steps.forEach((st, i) => {
    if (i % 2 === 0) {
      v.g.fillStyle = withAlpha(v.th.text, 0.045);
      v.g.fillRect(x - 3, y + 1, inner + 6, rowH);
    }
    const sq = i === 0 ? '1' : `${st.before}² → ${st.squared}`;
    const times = st.bit ? `${st.squared} · ${base} → ${st.after}` : '–';
    text(v, String(st.bit), cols[0]! + 4, y + 14, { size: 13, weight: 700, mono: true });
    text(v, sq, cols[1]!, y + 14, { size: 13, max: cols[2]! - cols[1]! - 4 });
    text(v, times, cols[2]!, y + 14, { size: 13, weight: i === run.steps.length - 1 && st.bit ? 700 : 400, max: cols[3]! - cols[2]! });
    y += rowH;
  });
  const used = paragraph(v, sum, x, y + 4, inner, { size: 12.5, color: v.th.muted });
  return y + used + 10 - r.y;
}
