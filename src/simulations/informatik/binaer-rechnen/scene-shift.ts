/**
 * Ansicht „Schieben und Multiplizieren“: Shift nach links als Verdoppeln,
 * nach rechts als Halbieren (logisch oder arithmetisch) und die schriftliche
 * Multiplikation als Summe verschobener Zeilen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { formatHex } from '../../../sim-core/info';
import { bitBox, bits, card, chip, columnLayout, measure, num, paragraph, placeHeader, text, verdict, type ColumnLayout, type View } from './common';
import { bitAt, multiply, shiftLeft, shiftRight, towardZero, type Shift } from './model';
import { captionHeight, drawTile, type ImageKey } from './tiles';

export type ShiftMode = 'links' | 'rechts' | 'mal';

export interface ShiftState {
  n: number;
  mode: ShiftMode;
  /** Bitmuster. */
  z: number;
  k: number;
  arithmetic: boolean;
  mx: number;
  my: number;
  /** Schon gerechnete Zeilen der Multiplikation. */
  ms: number;
  /** Fortschritt der Schiebebewegung (0 … 1). */
  progress: number;
}

/** Zahl mit höchstens drei Nachkommastellen, deutsches Komma. */
const half = (v: View, x: number): string => v.fmt.num(x, 4);

function shiftRows(v: View, r: Rect, sh: Shift, s: ShiftState): number {
  const n = sh.n;
  const h = v.compact ? 32 : Math.max(42, Math.min(54, r.h / 8));
  const extra = Math.min(sh.k, 4);
  const left = s.mode === 'links';
  const labelW = Math.max(measure(v, v.tr('rowBefore'), 13, 700), measure(v, v.tr('rowAfter'), 13, 700)) + 6;
  const slots = n + extra;
  const cols: ColumnLayout = columnLayout(r.x + labelW, r.w - labelW, slots, v.compact ? 34 : 52);
  // Spalte der Stelle i: links geschoben liegen die Überhänge links, rechts geschoben rechts
  const pos = (i: number) => cols.cx[left ? i : i + extra]!;
  const w = Math.min(cols.cw - 3, v.compact ? 34 : 42);
  const beforeY = r.y + 20;
  const afterY = beforeY + h + (v.compact ? 46 : 62);
  placeHeader(v, pos, cols.cw, r.y + 12, n, false);
  text(v, v.tr('rowBefore'), r.x, beforeY + h / 2 + 1, { size: 13, weight: 700, base: 'middle' });
  text(v, v.tr('rowAfter'), r.x, afterY + h / 2 + 1, { size: 13, weight: 700, base: 'middle' });
  const lostFrom = left ? n - sh.k : 0;
  const lostTo = left ? n - 1 : sh.k - 1;
  for (let i = 0; i < n; i++) {
    const lost = !v.hidden && sh.k > 0 && i >= lostFrom && i <= lostTo;
    bitBox(v, { x: pos(i) - w / 2, y: beforeY, w, h }, bitAt(sh.before, i), { color: lost ? v.th.series[1] : v.th.series[0], cross: lost });
    v.hit(`z${i}`, { x: pos(i) - cols.cw / 2, y: beforeY - 3, w: cols.cw, h: h + 6 }, v.tr('kBitPlain', { i, v: bitAt(sh.before, i) }));
  }
  // Pfeile: jede Ziffer wandert um k Stellen
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const to = left ? i + sh.k : i - sh.k;
    if (to < 0 || to >= n || sh.k === 0) continue;
    g.beginPath();
    g.moveTo(pos(i), beforeY + h + 4);
    g.lineTo(pos(to), afterY - 6);
    g.stroke();
  }
  g.restore();
  // Ergebniszeile; während der Bewegung wandern die Ziffern
  for (let i = 0; i < n; i++) {
    const fill = left ? i < sh.k : i >= n - sh.k;
    const from = left ? i - sh.k : i + sh.k;
    const x = fill ? pos(i) : pos(from) + (pos(i) - pos(from)) * s.progress;
    const value = v.hidden ? null : fill ? sh.filled : bitAt(sh.before, from);
    bitBox(v, { x: x - w / 2, y: afterY, w, h }, value, { color: fill ? v.th.series[4] : v.th.series[2], dashed: fill && !v.hidden });
  }
  // herausgefallene Bits neben der Zeile
  for (let k = 0; k < extra; k++) {
    const i = left ? n + k : -1 - k;
    const source = left ? i - sh.k : i + sh.k;
    if (source >= 0 && source < n) bitBox(v, { x: pos(i) - w / 2, y: afterY, w, h }, v.hidden ? null : bitAt(sh.before, source), { color: v.th.series[1], dashed: true, cross: !v.hidden });
  }
  // Rahmen um die Bitbreite
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  const xa = pos(n - 1) - cols.cw / 2 - 1;
  const xb = pos(0) + cols.cw / 2 + 1;
  g.strokeRect(xa, afterY - 4, xb - xa, h + 8);
  g.restore();
  text(v, v.tr('widthBox', { n }), (xa + xb) / 2, afterY + h + 20, { size: 12, color: v.th.muted, align: 'center' });
  if (sh.k > 4) text(v, v.tr('moreLost', { k: sh.k }), r.x + r.w, afterY + h + 36, { size: 12, color: v.th.muted, align: 'right' });
  return afterY + h + (sh.k > 4 ? 52 : 40) - r.y;
}

function drawShiftView(v: View, inner: Rect, s: ShiftState): void {
  const wide = !v.compact;
  const left = s.mode === 'links';
  const sh = left ? shiftLeft(s.z, s.k, s.n) : shiftRight(s.z, s.k, s.n, s.arithmetic);
  const leftW = wide ? inner.w * 0.58 : inner.w;
  let y = inner.y + shiftRows(v, { x: inner.x, y: inner.y, w: leftW, h: inner.h }, sh, s);
  const factor = 2 ** sh.k;
  const x = sh.unsigned;
  const sg = sh.signed;
  const lines: { ok: boolean; line: string }[] = [];
  if (v.hidden) y += paragraph(v, v.tr(v.blocked ? 'locked' : 'shiftHidden'), inner.x, y, leftW, { size: 13.5, weight: 600, maxLines: 4 }) + 6;
  else if (left) {
    lines.push({ ok: x.exact === x.after, line: v.tr(x.exact === x.after ? 'shlOk' : 'shlNo', { a: x.before, f: factor, e: x.exact, s: x.after }) });
    lines.push({ ok: sg.exact === sg.after, line: v.tr(sg.exact === sg.after ? 'shlSignedOk' : 'shlSignedNo', { a: num(sg.before), f: factor, e: num(sg.exact), s: num(sg.after) }) });
  } else if (s.arithmetic) {
    const exact = Number.isInteger(sg.exact);
    lines.push({ ok: exact, line: v.tr(exact ? 'sarExact' : 'sarRound', { a: num(sg.before), f: factor, e: half(v, sg.exact), s: num(sg.after) }) });
  } else {
    const exact = Number.isInteger(x.exact);
    lines.push({ ok: exact, line: v.tr(exact ? 'shrExact' : 'shrRound', { a: x.before, f: factor, e: half(v, x.exact), s: x.after }) });
  }
  for (const l of lines) y += verdict(v, l.ok, l.line, inner.x, y, leftW, { size: 13.5, maxLines: 4 }) + 6;

  const px = wide ? inner.x + leftW + 22 : inner.x;
  const pw = wide ? inner.w - leftW - 22 : inner.w;
  let py = wide ? inner.y : y + 4;
  const bottom = inner.y + inner.h;
  if (!left && !v.hidden) {
    text(v, v.tr('compareHead'), px, py + 12, { size: 12.5, weight: 700, color: v.th.muted });
    py += 18;
    const log = shiftRight(s.z, s.k, s.n, false);
    const ari = shiftRight(s.z, s.k, s.n, true);
    const sv = ari.signed.before;
    const rows: [string, string, boolean][] = [
      [v.tr('cmpLogical'), `${bits(log.after, s.n)}₂ = ${log.after}`, !s.arithmetic],
      [v.tr('cmpArith'), `${bits(ari.after, s.n)}₂ = ${num(ari.signed.after)}`, s.arithmetic],
    ];
    for (const [name, value, active] of rows) {
      const br = { x: px, y: py, w: pw, h: 44 };
      chip(v, br, '', { active });
      v.hit(active ? 'noop' : 'ar', br, name);
      text(v, name, px + 8, py + 17, { size: 12.5, weight: 700 });
      text(v, value, px + 8, py + 36, { size: 13.5, mono: true });
      py += 50;
    }
    if (sv < 0) py += paragraph(v, v.tr('roundNote', { a: num(sv), f: factor, fl: num(ari.signed.after), tz: num(towardZero(sv, s.k)) }), px, py, pw, { size: 13, color: v.th.muted, maxLines: 6 }) + 8;
    else py += paragraph(v, v.tr('roundPlain'), px, py, pw, { size: 13, color: v.th.muted, maxLines: 4 }) + 8;
  } else {
    py += paragraph(v, v.tr(left ? 'shlNote' : 'shrNote'), px, py, pw, { size: 13.5, color: v.th.muted, maxLines: 6 }) + 10;
    if (!v.hidden && s.n % 4 === 0) py += paragraph(v, v.tr('hexShift', { a: formatHex(sh.before, s.n / 4), b: formatHex(sh.after, s.n / 4) }), px, py, pw, { size: 13, color: v.th.muted, maxLines: 3 }) + 10;
  }
  const [key, cap]: [ImageKey, string] = left ? ['papier', 'capPaper'] : ['sparschwein', 'capPiggy'];
  tileBelow(v, { x: px, y: py, w: pw, h: bottom - py }, key, cap);
}

function drawMulView(v: View, inner: Rect, s: ShiftState): void {
  const wide = !v.compact;
  const m = multiply(s.mx, s.my);
  const leftW = wide ? inner.w * 0.6 : inner.w;
  const n = Math.max(m.width, m.widthA, m.widthB, 4);
  const labelW = 34;
  const cols = columnLayout(inner.x + labelW, leftW - labelW - 4, n, v.compact ? 30 : 36);
  const rowsCount = 2 + m.rows.length + 1;
  const h = Math.max(24, Math.min(v.compact ? 28 : 36, (v.compact ? 300 : inner.h - 90) / (rowsCount + 0.6)));
  let y = inner.y + 4;
  const w = Math.min(cols.cw - 2, 28);
  const line = (pattern: number, len: number, label: string, o: { color?: string; shiftBy?: number; dim?: boolean } = {}) => {
    text(v, label, cols.left - 8, y + h / 2 + 1, { size: 15, weight: 700, align: 'right', base: 'middle' });
    for (let i = 0; i < len; i++) {
      const col = i + (o.shiftBy ?? 0);
      if (col >= n) continue;
      bitBox(v, { x: cols.cx[col]! - w / 2, y: y + 2, w, h: h - 4 }, bitAt(pattern, i), { color: o.color });
    }
    y += h;
  };
  line(m.a, m.widthA, '', { color: v.th.series[0] });
  line(m.b, m.widthB, '·', { color: v.th.series[2] });
  const rule = () => {
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(cols.left - 24, y + 2);
    g.lineTo(cols.right + 2, y + 2);
    g.stroke();
    g.restore();
    y += 6;
  };
  rule();
  m.rows.forEach((row) => {
    const shown = row.i < s.ms && !v.hidden;
    const sy = y;
    if (shown) line(row.bit ? m.a : 0, m.widthA, row.i ? '+' : '', { color: v.th.series[3], shiftBy: row.i });
    else {
      text(v, row.i ? '+' : '', cols.left - 8, y + h / 2 + 1, { size: 15, weight: 700, align: 'right', base: 'middle' });
      for (let k = 0; k < m.widthA; k++) {
        const col = k + row.i;
        if (col < n) bitBox(v, { x: cols.cx[col]! - w / 2, y: y + 2, w, h: h - 4 }, null);
      }
      y += h;
    }
    // Nullen rechts der Zeile: verschobene Stellen
    for (let i = 0; i < row.i; i++) text(v, '·', cols.cx[i]!, sy + h / 2 + 1, { size: 15, align: 'center', base: 'middle', color: v.th.muted });
  });
  rule();
  const done = s.ms >= m.rows.length && !v.hidden;
  text(v, '=', cols.left - 8, y + h / 2 + 1, { size: 16, weight: 700, align: 'right', base: 'middle' });
  for (let i = 0; i < m.width; i++) bitBox(v, { x: cols.cx[i]! - w / 2, y: y + 2, w, h: h - 4 }, done ? bitAt(m.product, i) : null, { color: v.th.series[2] });
  y += h + 10;

  const px = wide ? inner.x + leftW + 22 : inner.x;
  const pw = wide ? inner.w - leftW - 22 : inner.w;
  let py = wide ? inner.y : y;
  const bottom = inner.y + inner.h;
  text(v, `${m.a} · ${m.b}${done ? ` = ${m.product}` : ''}`, px, py + 16, { size: 18, weight: 700 });
  py += 26;
  if (v.hidden) py += paragraph(v, v.tr(v.blocked ? 'locked' : 'mulHidden'), px, py, pw, { size: 13.5, maxLines: 3 }) + 8;
  else {
    for (const row of m.rows.slice(0, s.ms)) {
      const t = row.bit ? v.tr('mulRow', { i: row.i, v: row.value, t: row.total }) : v.tr('mulRowZero', { i: row.i, t: row.total });
      py += paragraph(v, t, px, py, pw, { size: 13, maxLines: 2 }) + 2;
    }
    if (done) py += verdict(v, true, v.tr('mulOk', { a: m.a, b: m.b, p: m.product }), px, py + 4, pw, { size: 14, maxLines: 3 }) + 10;
    else py += paragraph(v, v.tr('mulNext'), px, py + 4, pw, { size: 13, color: v.th.muted, maxLines: 3 }) + 10;
  }
  tileBelow(v, { x: px, y: py, w: pw, h: bottom - py }, 'rechner', 'capCalc');
}

function tileBelow(v: View, r: Rect, key: ImageKey, cap: string): void {
  if (r.h < 80) return;
  const caption = v.tr(cap);
  const w = Math.min(r.w, 300);
  drawTile(v, { x: r.x + (r.w - w) / 2, y: r.y, w, h: Math.min(r.h, w * 0.6 + captionHeight(v, caption, w)) }, key, caption);
}

export function drawShiftScene(v: View, r: Rect, s: ShiftState): void {
  const wide = !v.compact;
  const pad = wide ? 16 : 6;
  if (wide) card(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, v.th.series[2]);
  const inner: Rect = { x: r.x + pad + 4, y: r.y + pad, w: r.w - 2 * pad - 8, h: r.h - 2 * pad };
  const tabs: [ShiftMode, string][] = [
    ['links', v.tr('tabLeft')],
    ['rechts', v.tr('tabRight')],
    ['mal', v.tr('tabMul')],
  ];
  const tw = (Math.min(inner.w, 540) - 16) / 3;
  tabs.forEach(([id, label], i) => {
    const br = { x: inner.x + i * (tw + 8), y: inner.y, w: tw, h: 34 };
    chip(v, br, label, { active: s.mode === id, size: 13.5 });
    v.hit(`sv-${id}`, br, label);
  });
  const body: Rect = { x: inner.x, y: inner.y + 46, w: inner.w, h: inner.h - 46 };
  if (s.mode === 'mal') drawMulView(v, body, s);
  else drawShiftView(v, body, s);
}
