/**
 * Ansicht „Der Widerspruch“: Teil „Beweis“ mit dem Programm strange und dem
 * Ablauf als Schaubild, Teil „Tabelle“ mit dem Diagonalargument.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { banner, box, buttonRow, heading, paragraph, text, type Button, type Tone, type View } from './common';
import { MAX_SIZE, MIN_SIZE, proofSteps, strangeRow, STRANGE_CODE, type Guess, type Table } from './model';
import { tileIfRoom } from './tiles';

export interface ProofView {
  guess: Guess;
  k: number;
  hidden: boolean;
  /** Weitergehen war gesperrt, weil die Lösung verdeckt ist. */
  blocked?: boolean;
}

/** Mit verdeckter Lösung endet der Beweis bei der Frage. */
export const HIDDEN_END = 2;

const answerButtons = (v: View, s: ProofView): Button[] =>
  (['ja', 'nein'] as const).map((a) => ({ id: `an${a}`, label: v.tr(a === 'ja' ? 'saysTrue' : 'saysFalse'), aria: v.tr(a === 'ja' ? 'ariaTrue' : 'ariaFalse'), active: s.guess === a }));

function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, width: number): void {
  const g = v.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a));
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - 10 * Math.cos(a - 0.4), y2 - 10 * Math.sin(a - 0.4));
  g.lineTo(x2 - 10 * Math.cos(a + 0.4), y2 - 10 * Math.sin(a + 0.4));
  g.fill();
  g.restore();
}

/** Schaubild: Aufruf → halts → Zweig; darunter Behauptung und Wirklichkeit. */
/** Gibt die belegte Höhe zurück. */
function diagram(v: View, r: Rect, s: ProofView): number {
  const k = s.hidden ? Math.min(s.k, HIDDEN_END) : s.k;
  const guess = k >= 2 ? s.guess : 'offen';
  const taken = k >= 3 ? guess : 'offen';
  const cx = r.x + r.w / 2;
  const strong = v.th.series[0]!;
  const faint = withAlpha(v.th.text, 0.35);
  const node = (rr: Rect, label: string, active: boolean, sub = '') => {
    box(v, rr, active ? { color: strong, fill: v.th.dark ? 0.24 : 0.12, line: 2.5 } : {});
    text(v, label, rr.x + rr.w / 2, rr.y + rr.h / 2 - (sub ? 8 : 0), { size: 13, weight: 700, align: 'center', base: 'middle', mono: true });
    if (sub) text(v, sub, rr.x + rr.w / 2, rr.y + rr.h / 2 + 10, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
  };
  const unit = Math.max(30, Math.min(46, (r.h - 70) / 5));
  const top: Rect = { x: cx - 100, y: r.y, w: 200, h: unit - 6 };
  node(top, 'strange(strange)', k >= 1 && k < 3);
  const mid: Rect = { x: cx - 122, y: top.y + top.h + 18, w: 244, h: unit + 4 };
  arrow(v, cx, top.y + top.h, cx, mid.y, k >= 2 ? strong : faint, 2);
  const answer = guess === 'offen' ? v.tr('answerOpen') : v.tr(guess === 'ja' ? 'answerTrue' : 'answerFalse');
  node(mid, 'halts(strange, strange)', k >= 2 && k < 3, answer);
  const by = mid.y + mid.h + 26;
  const bw = Math.min(170, (r.w - 10) / 2);
  const left: Rect = { x: cx - bw - 5, y: by, w: bw, h: unit + 4 };
  const right: Rect = { x: cx + 5, y: by, w: bw, h: unit + 4 };
  arrow(v, cx - 40, mid.y + mid.h, left.x + bw / 2, by, taken === 'ja' ? strong : faint, taken === 'ja' ? 3 : 1.5);
  arrow(v, cx + 40, mid.y + mid.h, right.x + bw / 2, by, taken === 'nein' ? strong : faint, taken === 'nein' ? 3 : 1.5);
  node(left, 'while True ⟳', taken === 'ja', v.tr('brForever'));
  node(right, 'return ■', taken === 'nein', v.tr('brHalts'));
  let y = by + left.h + 10;
  if (guess === 'offen' || r.y + r.h - y < 46) return y - r.y;
  const contradiction = k >= 5;
  const row = (label: string, value: string, tone: Tone) => {
    const h = 21;
    text(v, label, r.x + 4, y + 15, { size: 13, color: v.th.muted });
    text(v, value, r.x + r.w - 4, y + 15, { size: 13.5, weight: 700, align: 'right', color: tone === 'no' ? v.th.series[1]! : v.th.text });
    y += h;
  };
  row(v.tr('claimed'), v.tr(guess === 'ja' ? 'wHalts' : 'wForever') + (contradiction ? ' ✗' : ''), contradiction ? 'no' : 'plain');
  row(v.tr('really'), k >= 4 ? v.tr(guess === 'ja' ? 'wForever' : 'wHalts') : '…', 'plain');
  return y - r.y;
}

export function drawProof(v: View, r: Rect, s: ProofView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const steps = proofSteps(s.guess);
  const k = Math.min(s.k, steps.length - 1, s.hidden ? HIDDEN_END : Infinity);
  const step = steps[k]!;
  const tone: Tone = k >= 5 ? 'no' : 'plain';
  const code = (cx: number, cy: number, cw: number, ch: number) => drawCodePanel(v.g, v.th, { x: cx, y: cy, w: cw, h: ch, lines: STRANGE_CODE, active: step.line, size: 14 });
  const count = v.tr('proofStep', { k: k + 1, n: steps.length });
  const note = s.hidden && s.blocked ? v.tr('locked') : s.hidden && s.k >= HIDDEN_END ? v.tr('hidProof') : '';

  if (v.compact) {
    let y = r.y + 4;
    code(x, y, w, 132);
    y += 138;
    text(v, count, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    y += banner(v, x, y, w, step.text[v.lang], tone, 124) + 6;
    if (k >= 2) y += buttonRow(v, x, y, w, answerButtons(v, s), 2) + 8;
    if (note) y += paragraph(v, note, x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
    const dh = Math.min(250, r.y + r.h - 4 - y);
    y += diagram(v, { x, y, w, h: dh }, s) + 8;
    tileIfRoom(v, { x, y, w, h: r.y + r.h - 4 - y }, 'spiegel', '', 130);
    return;
  }

  const lw = Math.round(w * 0.5);
  let y = r.y + pad;
  text(v, v.tr('proofTitle'), x, y + 16, { size: 17, weight: 700 });
  y += 26;
  code(x, y, lw, 148);
  y += 156;
  text(v, count, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  y += banner(v, x, y, lw, step.text[v.lang], tone, 120) + 8;
  if (k >= 2) y += buttonRow(v, x, y, lw, answerButtons(v, s), 2) + 8;
  if (note) y += paragraph(v, note, x, y, lw, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
  tileIfRoom(v, { x, y, w: lw, h: r.y + r.h - pad - y }, 'spiegel', v.tr('capMirror'), 170);
  const sx = x + lw + 14;
  const sw = w - lw - 14;
  const dh = Math.min(330, r.h - 2 * pad);
  const used = diagram(v, { x: sx, y: r.y + pad, w: sw, h: dh }, s) + 10;
  tileIfRoom(v, { x: sx, y: r.y + pad + used, w: sw, h: r.h - 2 * pad - used }, 'stempel', '', 240);
}

export interface DiagonalView {
  table: Table;
  /** Ausgewählte Zeile (1 … n), 0 = keine. */
  row: number;
  hidden: boolean;
}

export function rowText(v: Pick<View, 'tr'>, s: DiagonalView): string {
  if (s.hidden) return v.tr('hidDiag');
  const i = s.row - 1;
  if (i < 0 || i >= s.table.length) return v.tr('diagAsk');
  return v.tr(s.table[i]![i] ? 'diagRowH' : 'diagRowF', { i: s.row });
}

export function drawDiagonal(v: View, r: Rect, s: DiagonalView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const n = s.table.length;
  const s2 = strangeRow(s.table);
  const gw = v.compact ? w : Math.round(w * 0.56);
  const labelW = 66;
  const cell = Math.min(v.compact ? 52 : 56, (gw - labelW) / n, (v.compact ? r.h * 0.42 : r.h - 2 * pad - 70) / (n + 1.4));
  let y = r.y + pad;
  text(v, v.tr(v.compact ? 'diagHeadShort' : 'diagHead'), x, y + 13, { size: 13, weight: 700 });
  y += 24;
  const gx = x + labelW;
  for (let j = 0; j < n; j++) text(v, `⟨P${j + 1}⟩`, gx + cell * j + cell / 2, y + 13, { size: cell < 44 ? 11 : 12.5, align: 'center', mono: true, color: v.th.muted });
  y += 20;
  const draw = (rx: number, ry: number, halts: boolean | null, o: { diag?: boolean; dashed?: boolean; hi?: boolean }) => {
    const rr: Rect = { x: rx + 2, y: ry + 2, w: cell - 4, h: cell - 4 };
    box(v, rr, { color: halts === null ? undefined : v.th.series[halts ? 2 : 3]!, fill: v.th.dark ? 0.24 : 0.14, dash: o.dashed, line: o.diag ? 3 : 1, radius: 6 });
    if (o.hi) box(v, { x: rx, y: ry, w: cell, h: cell }, { color: v.th.series[0]!, fill: 0, line: 2.5, radius: 8 });
    text(v, halts === null ? '?' : halts ? 'h' : '∞', rx + cell / 2, ry + cell / 2, { size: Math.min(20, cell * 0.45), weight: 700, align: 'center', base: 'middle' });
  };
  for (let i = 0; i < n; i++) {
    const cy = y + i * cell;
    const lr: Rect = { x, y: cy + 2, w: labelW - 6, h: cell - 4 };
    box(v, lr, s.row === i + 1 ? { color: v.th.series[0]!, fill: 0.18, line: 2 } : {});
    text(v, `P${i + 1}`, lr.x + lr.w / 2, lr.y + lr.h / 2, { size: 13, weight: 700, align: 'center', base: 'middle', mono: true });
    v.hit(`row${i + 1}`, lr, v.tr('ariaRow', { i: i + 1 }));
    for (let j = 0; j < n; j++) {
      draw(gx + j * cell, cy, s.table[i]![j]!, { diag: i === j, hi: s.row === i + 1 && j === i });
      v.hit(`bit${i}-${j}`, { x: gx + j * cell, y: cy, w: cell, h: cell }, v.tr('ariaCell', { i: i + 1, j: j + 1, v: v.tr(s.table[i]![j] ? 'wHalts' : 'wForever') }));
    }
  }
  const sy = y + n * cell + 10;
  text(v, 'strange', x + 4, sy + cell / 2, { size: 13, weight: 700, base: 'middle', mono: true, color: v.th.series[4] });
  for (let j = 0; j < n; j++) draw(gx + j * cell, sy, s.hidden ? null : s2[j]!, { dashed: true, hi: s.row === j + 1 });
  let by = sy + cell + 8;
  text(v, v.tr('diagLegend'), x, by + 10, { size: 12, color: v.th.muted });
  by += 18;

  const sizes: Button[] = [];
  for (let m = MIN_SIZE; m <= MAX_SIZE; m++) sizes.push({ id: `size${m}`, label: `${m}`, aria: v.tr('ariaSize', { n: m }), active: m === n });
  const side = (sx: number, sy0: number, sw: number) => {
    let yy = sy0;
    heading(v, v.tr('diagSize'), sx, yy);
    yy += 17;
    yy += buttonRow(v, sx, yy, sw, sizes, sizes.length) + 8;
    yy += banner(v, sx, yy, sw, rowText(v, s), s.row && !s.hidden ? 'no' : 'plain', 90) + 8;
    if (!s.hidden) yy += banner(v, sx, yy, sw, v.tr('diagEnd'), 'ok', 130) + 8;
    return yy;
  };
  if (v.compact) {
    const yy = side(x, by + 2, w);
    tileIfRoom(v, { x, y: yy, w, h: r.y + r.h - 4 - yy }, 'wuerfel', '', 120);
  } else {
    const sx = x + gw + 14;
    const sw = w - gw - 14;
    const yy = side(sx, r.y + pad, sw);
    tileIfRoom(v, { x: sx, y: yy, w: sw, h: r.y + r.h - pad - yy }, 'wuerfel', v.tr('capDice'), 170);
    tileIfRoom(v, { x, y: by + 4, w: gw, h: r.y + r.h - pad - by - 4 }, 'spiegel', '', 130);
  }
}
