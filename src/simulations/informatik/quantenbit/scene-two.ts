/** Ansicht „Zwei Qubits“: vier Amplituden, Verschränkung, Messungen und „keine Nachricht“. */
import type { Rect } from '../../../sim-core';
import { banner, card, chips, line, mainColor, paragraph, pct, table, text, title, type Chip, type Message, type Tv, type View } from './common';
import {
  ALICE,
  BASIS,
  bobAfter,
  collapsedPair,
  determinant,
  finalPair,
  isEntangled,
  marginalOne,
  MAX_PAIR_OPS,
  PAIR_OPS,
  pairOutcome,
  pairProbabilities,
  randomFor,
  samplePairs,
  type Pair,
  type PairOp,
} from './model';
import { gateBox, signedBars } from './parts';
import { photos } from './tiles';

export const PAIR_SHOTS = 1000;

export interface TwoState {
  ops: readonly PairOp[];
  /** Ein Paar wurde gemessen (Zustand ist das Ergebnis). */
  measured: boolean;
  /** 1000 Paare wurden gemessen. */
  many: boolean;
  seed: number;
  hidden: boolean;
}

export const preparedPair = (s: Pick<TwoState, 'ops'>): Pair => finalPair(s.ops);
export const measuredIndex = (s: Pick<TwoState, 'ops' | 'seed'>): number => pairOutcome(preparedPair(s), randomFor(s.seed)());
export const currentPair = (s: TwoState): Pair => (s.measured ? collapsedPair(measuredIndex(s)) : preparedPair(s));
export const manyCounts = (s: Pick<TwoState, 'ops' | 'seed'>): [number, number, number, number] => samplePairs(preparedPair(s), s.seed + 100, PAIR_SHOTS);

export function twoMessage(v: Tv, s: TwoState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.measured) {
    const i = BASIS[measuredIndex(s)]!;
    return { text: v.tr('zOne', { a: i[0]!, b: i[1]! }), tone: 'ok' };
  }
  const state = preparedPair(s);
  if (isEntangled(state)) return { text: v.tr('zEntangled'), tone: 'ok' };
  return { text: s.ops.includes('CN') ? v.tr('zProduct') : `${v.tr('zProduct')} ${v.tr('zAnother')}`, tone: 'info' };
}

export function detLine(v: Tv, state: Pair): string {
  return v.tr('zDet', { v: v.fmt.num(determinant(state), 3) });
}

export function singleLine(v: Tv, state: Pair): string {
  return v.tr('zSingle', { a: pct(v, marginalOne(state, 1)), b: pct(v, marginalOne(state, 2)) });
}

export function countLines(v: Tv, s: TwoState): string[] {
  const c = manyCounts(s);
  return [...BASIS.map((o, i) => v.tr('zCount', { o, k: v.fmt.num(c[i]!, 0) })), v.tr('zSame', { k: v.fmt.num(c[0] + c[3], 0), n: v.fmt.num(PAIR_SHOTS, 0) })];
}

export const aliceRows = (v: Tv, state: Pair, hidden: boolean): string[][] => ALICE.map((a) => [v.tr(`act_${a}`), hidden ? '?' : pct(v, bobAfter(state, a))]);

export function twoChips(v: Tv): Chip[] {
  const who = (op: PairOp) => (op[1] === '1' ? v.tr('alice') : v.tr('bob'));
  return [
    ...PAIR_OPS.map((op) =>
      op === 'CN'
        ? { id: 'zop-CN', label: v.tr('zCnotShort'), aria: v.tr('zAdd', { g: v.tr('zCnot') }) }
        : { id: `zop-${op}`, label: `${op[0]} ${who(op)}`, aria: v.tr('zAdd', { g: v.tr('zGateAt', { g: op[0]!, who: who(op) }) }) },
    ),
    { id: 'zdel', label: v.tr('gRemove') },
    { id: 'zclear', label: v.tr('gClear') },
  ];
}

/** Schaltbild: zwei Leitungen mit den Gattern in Reihenfolge; CNOT als Punkt und Kreuzkreis. */
function circuit(v: View, r: Rect, ops: readonly PairOp[]): void {
  const g = v.g;
  const nameW = 46;
  const ys = [r.y + 18, r.y + 58];
  const x0 = r.x + nameW + 34;
  [v.tr('alice'), v.tr('bob')].forEach((name, i) => {
    text(v, name, r.x, ys[i]! + 5, { size: 13, weight: 700 });
    text(v, '|0⟩', r.x + nameW, ys[i]! + 5, { size: 13 });
    g.save();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0, ys[i]!);
    g.lineTo(r.x + r.w, ys[i]!);
    g.stroke();
    g.restore();
  });
  const step = (r.x + r.w - x0) / MAX_PAIR_OPS;
  const bw = Math.min(34, step - 6);
  ops.forEach((op, i) => {
    const x = x0 + (i + 0.5) * step;
    if (op !== 'CN') {
      gateBox(v, { x: x - bw / 2, y: ys[op[1] === '1' ? 0 : 1]! - 15, w: bw, h: 30 }, op[0]!);
      return;
    }
    g.save();
    g.strokeStyle = v.th.text;
    g.fillStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, ys[0]!);
    g.lineTo(x, ys[1]! + 11);
    g.stroke();
    g.beginPath();
    g.arc(x, ys[0]!, 5.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(x, ys[1]!, 11, 0, Math.PI * 2);
    g.moveTo(x - 11, ys[1]!);
    g.lineTo(x + 11, ys[1]!);
    g.stroke();
    g.restore();
  });
}

/** 1000 gemessene Paare als Karte; gibt die Höhe zurück. */
function manyCard(v: View, x: number, y: number, w: number, s: TwoState): number {
  const h = v.compact ? 104 : 132;
  card(v, { x, y, w, h }, mainColor(v));
  let cy = y + 6;
  cy += paragraph(v, v.tr('zMany', { n: v.fmt.num(PAIR_SHOTS, 0) }), x + 10, cy, w - 20, { size: 13, weight: 700 }) + 2;
  if (s.hidden) {
    paragraph(v, v.tr('guess'), x + 10, cy, w - 20, { size: 12.5 });
    return h;
  }
  const lines = countLines(v, s);
  lines.slice(0, 4).forEach((l, i) => line(v, l, x + 10 + (i % 2) * (w / 2 - 6), cy + 13 + Math.floor(i / 2) * 17, w / 2 - 14, { size: 13 }));
  cy += 36;
  paragraph(v, lines[4]!, x + 10, cy, w - 20, { size: v.compact ? 12.5 : 13, weight: 600 });
  return h;
}

/** Was Alice tut: am Handy quer (eine Zeile Werte), sonst als Liste. */
function aliceTable(v: View, x: number, y: number, w: number, s: TwoState): number {
  let h = paragraph(v, v.tr('zAliceHead'), x + 2, y, w - 4, { size: 13, weight: 700 }) + 3;
  const rows = aliceRows(v, preparedPair(s), s.hidden);
  if (v.compact) {
    h += table(v, x, y + h, w, ['Alice', ...ALICE.map((a) => v.tr(`short_${a}`))], [[v.tr('zAliceCol'), ...rows.map((r) => r[1]!)]], { widths: [1.5, 1, 0.8, 0.8, 0.8, 1], rowH: 20 });
  } else h += table(v, x, y + h, w, ['Alice', v.tr('zAliceCol')], rows, { widths: [1.3, 1], rowH: 21 });
  return h + 5;
}

export function drawTwo(v: View, r: Rect, s: TwoState): void {
  title(v, v.tr('zTitle'), r.w, v.compact ? '' : v.tr('model'));
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 30;
  y += chips(v, 8, y, bw, twoChips(v), 5, v.compact ? 36 : 34) + 6;
  circuit(v, { x: 12, y, w: Math.min(bw - 8, 520), h: 76 }, s.ops);
  y += 76;

  const state = currentPair(s);
  const p = pairProbabilities(state);
  const percents = p.map((q) => (s.hidden ? '?' : pct(v, q)));
  const lw = v.compact ? bw : Math.min(420, bw * 0.56);
  const barsH = v.compact ? 140 : 210;
  const top = y;
  line(v, v.tr('zBars'), 10, y + 13, lw - 4, { size: 12.5, weight: 700 });
  y += 17;
  signedBars(v, { x: 8, y, w: lw, h: barsH }, state, BASIS, s.hidden, percents);
  y += barsH + 6;
  if (!s.hidden) {
    y += paragraph(v, detLine(v, state), 10, y, lw - 4, { size: 13, weight: 700 });
    y += paragraph(v, singleLine(v, state), 10, y, lw - 4, { size: 12.5 }) + 4;
  }
  y += banner(v, 8, y, lw, twoMessage(v, s)) + 6;

  const rx = v.compact ? 8 : 16 + lw;
  const rw = v.compact ? bw : r.w - 8 - rx;
  let ry = v.compact ? y : top;
  if (s.many && bottom - ry >= (v.compact ? 104 : 132)) ry += manyCard(v, rx, ry, rw, s) + 6;
  if (bottom - ry >= (v.compact ? 62 : 165)) {
    ry += aliceTable(v, rx, ry, rw, s);
    if (!s.hidden && bottom - ry > 36) ry += paragraph(v, v.tr('zNoMsg'), rx + 2, ry, rw - 4, { size: 12.5, color: v.th.muted }) + 6;
  }
  photos(v, rx, ry, rw, bottom, [{ key: 'quantenchip', caption: 'pChipQ' }, { key: 'brief', caption: 'pLetter' }, { key: 'schloss', caption: 'pLock' }], 130);
}
