/**
 * Ansicht „Zweierkomplement“: Gegenzahl bilden (alle Bits umkehren, 1
 * addieren), Subtrahieren als Addieren und Bitmuster mit und ohne Vorzeichen
 * lesen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { formatHex, twosRange } from '../../../sim-core/info';
import { bitBox, bits, card, chip, columnLayout, measure, num, paren, paragraph, placeHeader, text, verdict, type ColumnLayout, type View } from './common';
import { bitAt, bitList, negate, patternOf, readSigned, subtract, type Negation } from './model';
import { drawColumnGrid } from './scene-add';
import { captionHeight, drawTile, type ImageKey } from './tiles';

export type TcMode = 'neg' | 'sub' | 'wert';

export interface TcState {
  n: number;
  mode: TcMode;
  /** Zahl, deren Gegenzahl gesucht wird. */
  value: number;
  a: number;
  b: number;
  /** Bitmuster der Ansicht „Bitmuster lesen“. */
  pattern: number;
  /** Schritt (Gegenzahl: 0–2, Subtrahieren: 0–3). */
  ts: number;
}

const bitsArr = (p: number, n: number) => bitList(p, n).reverse();

/** Zeile: Beschriftung links, Bits, gelesene Zahl rechts. */
function row(v: View, cols: ColumnLayout, r: Rect, y: number, h: number, label: string, values: (number | null)[], value: string, o: { color?: string; tap?: (i: number) => void } = {}): void {
  text(v, label, r.x, y + h / 2 + 1, { size: 13, weight: 700, base: 'middle' });
  values.forEach((bit, i) => {
    const w = Math.min(cols.cw - 3, v.compact ? 34 : 42);
    bitBox(v, { x: cols.cx[i]! - w / 2, y, w, h }, bit, { color: o.color });
  });
  text(v, value, r.x + r.w, y + h / 2 + 1, { size: 14, weight: 700, mono: true, align: 'right', base: 'middle' });
}

/** Spalten zwischen Beschriftung links und Zahl rechts. */
function rowColumns(v: View, r: Rect, n: number, labels: string[]): ColumnLayout {
  const labelW = Math.max(...labels.map((l) => measure(v, l, 13, 700))) + 6;
  const valueW = measure(v, `−${2 ** (n - 1)}`, 14, 700, true) + 8;
  return columnLayout(r.x + labelW, r.w - labelW - valueW, n, v.compact ? 34 : 52);
}

/** Drei Zeilen: Zahl, umgekehrt, plus 1. Gibt die Höhe zurück. */
function negationRows(v: View, r: Rect, neg: Negation, ts: number, name: string, extra: string[] = []): number {
  const n = neg.n;
  const h = v.compact ? 28 : Math.max(36, Math.min(48, r.h / 9));
  const labels = [v.tr('rowNumber', { name }), v.tr('rowInvert'), v.tr('rowPlus'), ...extra];
  const cols = rowColumns(v, r, n, labels);
  placeHeader(v, (i) => cols.cx[i]!, cols.cw, r.y + 12, n, true);
  let y = r.y + 20;
  const gap = 6;
  row(v, cols, r, y, h, labels[0]!, bitsArr(neg.pattern, n), num(neg.value), { color: v.th.series[0] });
  y += h + gap;
  const shown1 = ts >= 1 && !v.hidden;
  row(v, cols, r, y, h, labels[1]!, shown1 ? bitsArr(neg.inverted, n) : new Array(n).fill(null), shown1 ? num(readSigned(neg.inverted, n)) : '?', { color: v.th.series[3] });
  y += h + gap;
  const shown2 = ts >= 2 && !v.hidden;
  row(v, cols, r, y, h, labels[2]!, shown2 ? bitsArr(neg.negated, n) : new Array(n).fill(null), shown2 ? num(readSigned(neg.negated, n)) : '?', { color: v.th.series[2] });
  return 20 + 3 * (h + gap);
}

function negSentence(v: View, neg: Negation, ts: number): string {
  if (v.hidden) return v.tr(v.blocked ? 'locked' : 'tcHidden');
  if (ts <= 0) return v.tr('negStep0', { x: num(neg.value), b: bits(neg.pattern, neg.n) });
  if (ts === 1) return v.tr('negStep1', { s: num(readSigned(neg.inverted, neg.n)) });
  if (neg.isMin) return v.tr('negMin', { x: num(neg.value), min: num(neg.value), max: twosRange(neg.n).max });
  return v.tr('negStep2', { x: num(neg.value), y: num(readSigned(neg.negated, neg.n)) });
}

/** Der falsche Weg (nur erstes Bit kippen) durchgestrichen neben dem richtigen. */
function drawWrongWay(v: View, r: Rect, neg: Negation): number {
  const n = neg.n;
  let y = r.y;
  text(v, v.tr('wrongHead'), r.x, y + 12, { size: 12.5, weight: 700, color: v.th.series[1]! });
  y += 18;
  const h = 26;
  const cols = columnLayout(r.x, Math.min(r.w, n * 28 + 40), n, 26);
  const shift = r.x - cols.left;
  const moved = { ...cols, cx: cols.cx.map((c) => c + shift) };
  bitsArr(neg.wrongPattern, n).forEach((bit, i) => {
    const w = Math.min(moved.cw - 2, 24);
    bitBox(v, { x: moved.cx[i]! - w / 2, y, w, h }, bit, { color: v.th.series[1], dashed: i === n - 1, active: i === n - 1 });
  });
  y += h + 6;
  y += verdict(v, false, v.tr('wrongNote', { y: num(neg.wrongValue), t: num(-neg.value) }), r.x, y, r.w, { size: 13, maxLines: 4 });
  return y - r.y + 4;
}

function drawNeg(v: View, left: Rect, right: Rect, s: TcState, bottom: number): void {
  const neg = negate(s.value, s.n);
  let y = left.y + negationRows(v, left, neg, s.ts, v.tr('nameX'));
  y += paragraph(v, negSentence(v, neg, s.ts), left.x, y + 2, left.w, { size: 14, weight: 600, maxLines: 5 }) + 10;
  let py = v.compact ? y : right.y;
  const px = v.compact ? left.x : right.x;
  const pw = v.compact ? left.w : right.w;
  // Bei der kleinsten Zahl gibt es keine Gegenzahl: keine Probe, kein Vergleich
  if (s.ts >= 2 && !v.hidden && !neg.isMin) {
    text(v, v.tr('proofHead'), px, py + 12, { size: 12.5, weight: 700, color: v.th.muted });
    py += 18;
    const sum = neg.pattern + neg.negated;
    py += paragraph(v, `${bits(neg.pattern, s.n)} + ${bits(neg.negated, s.n)} = ${bits(sum, sum >= 2 ** s.n ? s.n + 1 : s.n)}`, px, py, pw, { size: 13, mono: true, maxLines: 3 }) + 2;
    py += paragraph(v, neg.value === 0 ? v.tr('proofZero') : v.tr('proofText', { n: s.n }), px, py, pw, { size: 13, color: v.th.muted, maxLines: 3 }) + 10;
    if (!v.compact || bottom - py > 100) py += drawWrongWay(v, { x: px, y: py, w: pw, h: bottom - py }, neg) + 8;
  }
  tileBelow(v, { x: px, y: py, w: pw, h: bottom - py }, 'aufzug', 'capLift');
}

function drawSub(v: View, left: Rect, right: Rect, s: TcState, bottom: number): void {
  const sub = subtract(s.a, s.b, s.n);
  const n = s.n;
  const h = 200;
  let y = left.y;
  text(v, `${num(sub.a)} − ${paren(sub.b)} = ${num(sub.a)} + ${paren(-sub.b)}`, left.x, y + 15, { size: 16, weight: 700, mono: true });
  y += 24;
  y += negationRows(v, { ...left, y }, sub.neg, s.ts, 'b');
  const show = s.ts >= 3 && !v.hidden;
  if (show) {
    text(v, v.tr('subAdd'), left.x, y + 14, { size: 13, weight: 700, color: v.th.muted });
    y += 20;
    y += drawColumnGrid(v, { x: left.x, y, w: left.w, h }, sub.add, n, { signed: true, current: false, labels: ['a', '+ (−b)'] }) + 4;
  }
  const px = v.compact ? left.x : right.x;
  const pw = v.compact ? left.w : right.w;
  let py = v.compact ? y : right.y;
  if (v.hidden) py += paragraph(v, v.tr(v.blocked ? 'locked' : 'tcHidden'), px, py, pw, { size: 14, weight: 600, maxLines: 4 }) + 8;
  else if (s.ts >= 3) {
    py += verdict(v, !sub.overflow, v.tr(sub.overflow ? 'subNo' : 'subOk', { e: num(sub.exact), s: num(sub.stored) }), px, py, pw, { size: 14, maxLines: 4 }) + 6;
    if (sub.add.carry) py += paragraph(v, v.tr('subCarry'), px, py, pw, { size: 13, color: v.th.muted, maxLines: 3 }) + 6;
  } else py += paragraph(v, v.tr(`subStep${s.ts}`), px, py, pw, { size: 14, weight: 600, maxLines: 4 }) + 8;
  tileBelow(v, { x: px, y: py, w: pw, h: bottom - py }, 'konto', 'capAccount');
}

/** Zahlenstrahl mit Marke; `lo` und `hi` sind die Enden. */
function numberLine(v: View, r: Rect, lo: number, hi: number, value: number | null, label: string, color: string): void {
  const g = v.g;
  text(v, label, r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  const y = r.y + 34;
  const x0 = r.x + 6;
  const x1 = r.x + r.w - 6;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  const xOf = (val: number) => x0 + ((val - lo) / (hi - lo)) * (x1 - x0);
  for (const t of [lo, ...(lo < 0 ? [0] : []), hi]) {
    g.beginPath();
    g.moveTo(xOf(t), y - 5);
    g.lineTo(xOf(t), y + 5);
    g.stroke();
  }
  if (value !== null) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(xOf(value), y, 7, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, num(lo), x0, y + 20, { size: 12, mono: true, color: v.th.muted });
  if (lo < 0) text(v, '0', xOf(0), y + 20, { size: 12, mono: true, color: v.th.muted, align: 'center' });
  text(v, num(hi), x1, y + 20, { size: 12, mono: true, color: v.th.muted, align: 'right' });
}

/** Summe der Stellenwerte als Rechnung: „−128 + 4 + 1“. */
export function placeTerms(pattern: number, n: number, signed: boolean): string {
  const parts: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    if (!bitAt(pattern, i)) continue;
    const w = signed && i === n - 1 ? -(2 ** i) : 2 ** i;
    parts.push(parts.length ? (w < 0 ? `− ${-w}` : `+ ${w}`) : num(w));
  }
  return parts.length ? parts.join(' ') : '0';
}

function drawValue(v: View, left: Rect, right: Rect, s: TcState, bottom: number): void {
  const n = s.n;
  const p = patternOf(s.pattern, n);
  const h = v.compact ? 32 : 56;
  const cols = columnLayout(left.x, left.w, n, v.compact ? 34 : 54);
  placeHeader(v, (i) => cols.cx[i]!, cols.cw, left.y + 12, n, true);
  let y = left.y + 20;
  bitsArr(p, n).forEach((bit, i) => {
    const w = Math.min(cols.cw - 3, 44);
    bitBox(v, { x: cols.cx[i]! - w / 2, y, w, h }, bit, { color: i === n - 1 ? v.th.series[1] : v.th.series[0] });
    v.hit(`bp${i}`, { x: cols.cx[i]! - cols.cw / 2, y: y - 4, w: cols.cw, h: h + 8 }, v.tr('kBitPlain', { i, v: bit }));
  });
  y += h + 10;
  y += paragraph(v, v.tr('tapBits'), left.x, y, left.w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 8;
  const uns = p;
  const sig = readSigned(p, n);
  const lines: [string, string][] = [
    [v.tr('readPlain'), v.hidden ? '?' : `${placeTerms(p, n, false)} = ${uns}`],
    [v.tr('readTwos'), v.hidden ? '?' : `${placeTerms(p, n, true)} = ${num(sig)}`],
  ];
  for (const [head, line] of lines) {
    text(v, head, left.x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    y += paragraph(v, line, left.x, y, left.w, { size: 15, weight: 700, mono: true, maxLines: 4 }) + 8;
  }
  if (n % 4 === 0 && !v.hidden) y += paragraph(v, v.tr('hexShort', { h: formatHex(p, n / 4) }), left.x, y, left.w, { size: 13, color: v.th.muted, maxLines: 2 }) + 8;

  const px = v.compact ? left.x : right.x;
  const pw = v.compact ? left.w : right.w;
  let py = v.compact ? y : right.y;
  const r = twosRange(n);
  numberLine(v, { x: px, y: py, w: pw, h: 60 }, 0, 2 ** n - 1, v.hidden ? null : uns, v.tr('lineUnsigned'), v.th.series[0]!);
  py += 62;
  numberLine(v, { x: px, y: py, w: pw, h: 60 }, r.min, r.max, v.hidden ? null : sig, v.tr('lineSigned'), v.th.series[1]!);
  py += 66;
  py += paragraph(v, v.tr('rangeNote', { n, min: num(r.min), max: r.max }), px, py, pw, { size: 13, color: v.th.muted, maxLines: 4 }) + 8;
  tileBelow(v, { x: px, y: py, w: pw, h: bottom - py }, 'thermo', 'capThermo');
}

function tileBelow(v: View, r: Rect, key: ImageKey, cap: string): void {
  if (r.h < 80) return;
  const caption = v.tr(cap);
  const w = Math.min(r.w, 280);
  drawTile(v, { x: r.x + (r.w - w) / 2, y: r.y, w, h: Math.min(r.h, w * 0.55 + captionHeight(v, caption, w)) }, key, caption);
}

export function drawTcView(v: View, r: Rect, s: TcState): void {
  const wide = !v.compact;
  const pad = wide ? 16 : 6;
  if (wide) card(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, v.th.series[3]);
  const inner: Rect = { x: r.x + pad + 4, y: r.y + pad, w: r.w - 2 * pad - 8, h: r.h - 2 * pad };
  // Reiter für die drei Teile
  const tabs: [TcMode, string][] = [
    ['neg', v.tr('tabNeg')],
    ['sub', v.tr('tabSub')],
    ['wert', v.tr('tabValue')],
  ];
  const tw = (Math.min(inner.w, 520) - 16) / 3;
  tabs.forEach(([id, label], i) => {
    const br = { x: inner.x + i * (tw + 8), y: inner.y, w: tw, h: 34 };
    chip(v, br, label, { active: s.mode === id, size: 13.5 });
    v.hit(`tv-${id}`, br, label);
  });
  const top = inner.y + 44;
  const leftW = wide ? inner.w * 0.6 : inner.w;
  const left: Rect = { x: inner.x, y: top, w: leftW, h: inner.y + inner.h - top };
  const right: Rect = { x: inner.x + leftW + 22, y: top, w: inner.w - leftW - 22, h: left.h };
  const bottom = inner.y + inner.h;
  if (s.mode === 'neg') drawNeg(v, left, right, s, bottom);
  else if (s.mode === 'sub') drawSub(v, left, right, s, bottom);
  else drawValue(v, left, right, s, bottom);
}
