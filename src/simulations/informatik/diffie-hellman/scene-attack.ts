/**
 * Ansicht „Angriff“: Eve kennt p, g, A, B und probiert x = 1, 2, 3, …, bis
 * g hoch x mod p = A ist. Daneben die Zahl der Versuche für größere p.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, card, heading, measure, nameTag, paragraph, text, whoColor, type Tone, type View } from './common';
import { attack, ATTACK_SIZES, modPow, power, type Attack, type AttackSize, type Setup } from './model';
import { drawTiles } from './tiles';

/** Höchstzahl der Schritte beim Ansehen; größere Zahlen werden in Sprüngen gezeigt. */
export const ATTACK_STEPS = 12;

export interface AttackState {
  size: AttackSize;
  own: Setup;
  step: number;
  hidden: boolean;
}

/** Verdeckt darf die Zahl der Schritte nichts über x verraten: immer gleich viele. */
export const attackLength = (a: Attack, hidden = false): number => (hidden ? ATTACK_STEPS : Math.min(a.x, ATTACK_STEPS));

/** Nummer des Versuchs im Schritt k (1 … attackLength). */
export function triesAt(a: Attack, step: number): number {
  const n = attackLength(a);
  return step >= n ? a.x : Math.max(1, Math.ceil((step * a.x) / n));
}

export function attackMessage(v: Pick<View, 'tr' | 'fmt'>, s: AttackState): { text: string; tone: Tone } {
  const a = attack(s.size, s.own);
  const done = s.step >= attackLength(a);
  if (s.hidden) return { text: v.tr('attackHidden'), tone: 'info' };
  if (done) return { text: `${v.tr('found', { n: v.fmt.num(a.x), x: a.x, k: a.K })} ${v.tr('found2')}`, tone: 'no' };
  return { text: `${v.tr('searching', { A: a.A })} ${v.tr('tried', { n: v.fmt.num(triesAt(a, s.step)) })}`, tone: 'info' };
}

/** Balken auf logarithmischer Skala: Anteil von log10(10 · x) bis log10(10⁷). */
export const barShare = (x: number): number => Math.max(0.02, Math.min(1, Math.log10(10 * x) / Math.log10(1e7)));

export function growthRows(own: Setup): { size: AttackSize; p: number; x: number }[] {
  return (['eigen', ...ATTACK_SIZES] as AttackSize[]).map((size) => {
    const a = attack(size, own);
    return { size, p: a.p, x: a.x };
  });
}

function tries(v: View, r: Rect, a: Attack, s: AttackState): void {
  // Verdeckt zählt die Liste ab x = 1 mit, statt beim Treffer zu enden
  const t = s.hidden ? s.step : triesAt(a, s.step);
  const done = !s.hidden && s.step >= attackLength(a);
  const rowH = 20;
  const count = Math.max(1, Math.floor((r.h - 22) / rowH));
  const from = Math.max(1, t - count + 1);
  heading(v, v.tr('tries'), r.x, r.y + 13);
  for (let i = 0; i < count; i++) {
    const x = from + i;
    if (x > t) break;
    const y = r.y + 20 + i * rowH;
    const val = modPow(a.g, x, a.p);
    const hit = done && val === a.A && x === a.x;
    if (hit || (x === t && !done)) {
      v.g.fillStyle = withAlpha(hit ? v.th.series[1]! : v.th.series[3]!, 0.2);
      v.g.fillRect(r.x - 4, y, r.w, rowH);
    }
    const shown = s.hidden ? '?' : String(val);
    const row = a.p > 1009 ? v.tr('tryRowLong', { x, y: shown }) : v.tr('tryRow', { x, f: power(a.g, x, a.p), y: shown });
    text(v, row, r.x, y + 15, { size: 13, weight: hit ? 700 : 400, max: r.w - 22 });
    if (!s.hidden) text(v, hit ? '✓' : '✗', r.x + r.w - 12, y + 15, { size: 13, weight: 700, color: hit ? v.th.series[1]! : v.th.muted, align: 'center' });
  }
}

function growth(v: View, r: Rect, s: AttackState): number {
  const rows = growthRows(s.own);
  const rowH = 22;
  heading(v, v.tr('growTitle'), r.x, r.y + 13);
  const labelW = Math.min(118, Math.max(...rows.map((q) => measure(v, label(v, q), 12.5))) + 8);
  const numW = measure(v, '1.000.000', 12.5) + 6;
  const barW = r.w - labelW - numW;
  rows.forEach((q, i) => {
    const y = r.y + 20 + i * rowH;
    const active = q.size === s.size;
    if (active) {
      v.g.fillStyle = withAlpha(v.th.series[3]!, 0.16);
      v.g.fillRect(r.x - 4, y + 1, r.w + 8, rowH - 2);
    }
    text(v, label(v, q), r.x, y + 16, { size: 12.5, weight: active ? 700 : 400, max: labelW - 4 });
    // Auch die eigenen Zahlen: Nach der Wahl einer anderen Größe stünde hier sonst das gesuchte x
    const hide = s.hidden && (active || q.size === 'eigen');
    if (!hide) {
      v.g.fillStyle = withAlpha(v.th.series[1]!, active ? 0.85 : 0.5);
      v.g.fillRect(r.x + labelW, y + 6, barW * barShare(q.x), rowH - 11);
    }
    text(v, hide ? '?' : v.fmt.num(q.x), r.x + r.w, y + 16, { size: 12.5, weight: active ? 700 : 400, align: 'right' });
    const rr = { x: r.x - 4, y, w: r.w + 8, h: rowH };
    v.hit(`size-${q.size}`, rr, label(v, q));
  });
  return 20 + rows.length * rowH;
}

const label = (v: Pick<View, 'tr' | 'fmt'>, q: { size: AttackSize; p: number }): string => (q.size === 'eigen' ? v.tr('growOwn', { p: q.p }) : `p = ${v.fmt.num(q.p)}`);

export function drawAttack(v: View, r: Rect, s: AttackState): void {
  const a = attack(s.size, s.own);
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const bottom = r.y + r.h - pad;
  const msg = attackMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 0 : 40) + 8;

  const left = v.compact ? w : Math.min(360, w * 0.48);
  const knownH = 54;
  card(v, { x, y, w: left, h: knownH }, whoColor(v, 'eve'));
  nameTag(v, { x: x + 8, y: y + 6, w: 90, h: 24 }, 'eve');
  text(v, v.tr('eveKnows'), x + 108, y + 23, { size: 13, color: v.th.muted, max: left - 116 });
  text(v, `p = ${a.p}, g = ${a.g}, A = ${a.A}, B = ${a.B}`, x + 10, y + 47, { size: 13.5, weight: 700, max: left - 20 });
  const top = y + knownH + 8;
  const listH = v.compact ? 20 + 6 * 20 : bottom - top - 4;
  tries(v, { x: x + 6, y: top, w: left - 12, h: listH }, a, s);

  const rx = v.compact ? x : x + left + 20;
  const rw = v.compact ? w : w - left - 20;
  let ry = v.compact ? top + listH + 8 : y;
  ry += growth(v, { x: rx + 4, y: ry, w: rw - 8, h: 0 }, s) + 8;
  ry += paragraph(v, v.tr('realSize'), rx, ry, rw, { size: 12.5, color: v.th.muted });
  drawTiles(v, { x: rx, y: ry + 6, w: rw, h: bottom - ry - 6 }, ['lupe', 'zahlen', 'stoppuhr']);
}
