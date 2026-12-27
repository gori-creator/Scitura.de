/**
 * Ansicht „Volladdierer“: drei Eingänge, zwei Halbaddierer und ein ODER,
 * als Gatterbild oder als Bausteine, dazu die acht Zeilen der Tafel.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formatBits, signalColor, strokeSignal } from '../../../sim-core/info';
import { card, carrySym, chip, heading, paragraph, sumSym, text, type View } from './common';
import { fullAdd, fullCircuit, inputsOfRow, outputValue, rowOf, type Bit, type FullResult } from './model';
import { drawNet, drawTable, type TableColumn } from './scene-parts';
import { captionHeight, drawTile } from './tiles';

export interface FullState {
  a: Bit;
  b: Bit;
  cin: Bit;
  blocks: boolean;
}

export function fullEquation(a: Bit, b: Bit, cin: Bit, hidden = false): string {
  const value = a + b + cin;
  return hidden ? `${a} + ${b} + ${cin} = ?` : `${a} + ${b} + ${cin} = ${formatBits(value, 2)}₂ = ${value}`;
}

/**
 * Bausteinbild: zwei Kästen „Halbaddierer“ und ein ODER. Entworfen auf
 * 420 × 200 und in das Rechteck eingepasst.
 */
function drawBlocks(v: View, r: Rect, s: FullState, res: FullResult): void {
  const g = v.g;
  const th = v.th;
  const W = 420;
  const H = 208;
  const k = Math.min(r.w / W, r.h / H, 1.5);
  const ox = r.x + (r.w - W * k) / 2;
  const oy = r.y + (r.h - H * k) / 2;
  const P = (x: number, y: number) => ({ x: ox + x * k, y: oy + y * k });
  const val = (x: Bit): Bit | null => (v.hidden ? null : x);
  const wire = (pts: [number, number][], x: Bit | null) => strokeSignal(g, th, pts.map(([a, b]) => P(a, b)), x, 14 * k);
  const tag = (x: number, y: number, label: string, value: Bit | null, align: CanvasTextAlign = 'left') => {
    const p = P(x, y);
    text(v, `${label} = ${value === null ? '?' : value}`, p.x, p.y, { size: Math.max(11, 12.5 * k), mono: true, weight: 700, align, color: value === 1 ? signalColor(th, 1) : th.text });
  };
  const box = (x: number, y: number, w: number, h: number, label: string) => {
    const p = P(x, y);
    roundRect(g, p.x, p.y, w * k, h * k, 7 * k);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.24 : 0.11);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.setLineDash([]);
    g.stroke();
    const lines = label.split('\n');
    lines.forEach((ln, i) => text(v, ln, p.x + (w * k) / 2, p.y + (h * k) / 2 + (i - (lines.length - 1) / 2) * 14 * k + 1, { size: Math.max(11, 12 * k), weight: 700, align: 'center', base: 'middle' }));
  };
  const A = val(s.a);
  const B = val(s.b);
  const C = val(s.cin);
  const s1 = val(res.first.s);
  const c1 = val(res.first.c);
  const S = val(res.s);
  const c2 = val(res.second.c);
  const out = val(res.c);
  wire(
    [
      [34, 40],
      [78, 40],
    ],
    A,
  );
  wire(
    [
      [34, 150],
      [190, 150],
      [190, 70],
      [208, 70],
    ],
    C,
  );
  wire(
    [
      [158, 40],
      [208, 40],
    ],
    s1,
  );
  wire(
    [
      [288, 40],
      [378, 40],
    ],
    S,
  );
  wire(
    [
      [158, 72],
      [174, 72],
      [174, 188],
      [318, 188],
      [318, 164],
      [330, 164],
    ],
    c1,
  );
  wire(
    [
      [288, 72],
      [312, 72],
      [312, 140],
      [330, 140],
    ],
    c2,
  );
  wire(
    [
      [366, 152],
      [378, 152],
    ],
    out,
  );
  box(78, 24, 80, 64, v.tr('haBlock'));
  box(208, 24, 80, 64, v.tr('haBlock'));
  box(330, 128, 36, 48, '≥1');
  const disc = (x: number, y: number, label: string, value: Bit | null, tap?: string) => {
    const p = P(x, y);
    const rad = 15 * k;
    g.beginPath();
    g.arc(p.x, p.y, rad, 0, Math.PI * 2);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(signalColor(th, value), value === 1 ? (th.dark ? 0.45 : 0.3) : 0.08);
    g.fill();
    g.strokeStyle = value === 1 ? signalColor(th, 1) : th.text;
    g.lineWidth = 2;
    g.setLineDash(value === null ? [4, 3] : []);
    g.stroke();
    g.setLineDash([]);
    text(v, value === null ? '?' : String(value), p.x, p.y + 1, { size: Math.max(12, 16 * k), mono: true, weight: 700, align: 'center', base: 'middle' });
    text(v, label, p.x, p.y - rad - 5, { size: Math.max(11, 12.5 * k), weight: 700, align: 'center' });
    if (tap) v.hit(tap, { x: p.x - 23, y: p.y - 23, w: 46, h: 46 }, v.tr('kSwitch', { n: label, v: value ?? 0 }));
  };
  disc(19, 40, 'A', s.a, 'sw0');
  disc(19, 92, 'B', s.b, 'sw1');
  wire(
    [
      [34, 92],
      [54, 92],
      [54, 70],
      [78, 70],
    ],
    B,
  );
  disc(19, 150, carrySym(v.lang, 'in'), s.cin, 'sw2');
  disc(393, 40, sumSym(v.lang), S);
  disc(393, 152, carrySym(v.lang, 'out'), out);
  tag(183, 16, 's₁', s1, 'center');
  tag(168, 116, v.lang === 'de' ? 'ü₁' : 'c₁', c1, 'right');
  tag(316, 92, v.lang === 'de' ? 'ü₂' : 'c₂', c2);
}

function table(v: View): TableColumn[] {
  const rows = Array.from({ length: 8 }, (_, k) => inputsOfRow(k, 3));
  const res = rows.map(([a, b, c]) => fullAdd(a!, b!, c!));
  const q = (x: number) => (v.hidden ? '?' : String(x));
  return [
    { label: 'A', cells: rows.map((r) => String(r[0])) },
    { label: 'B', cells: rows.map((r) => String(r[1])) },
    { label: carrySym(v.lang, 'in'), cells: rows.map((r) => String(r[2])) },
    { label: carrySym(v.lang, 'out'), cells: res.map((r) => q(r.c)), result: true },
    { label: sumSym(v.lang), cells: res.map((r) => q(r.s)), result: true },
    { label: v.tr('colValue'), cells: res.map((r) => q(outputValue(r))), flex: 1.3 },
  ];
}

export function drawFullView(v: View, r: Rect, s: FullState): void {
  const pad = 8;
  const { a, b, cin } = s;
  const res = fullAdd(a, b, cin);
  const picture = (rr: Rect, maxU: number) => {
    if (s.blocks) drawBlocks(v, rr, s, res);
    else drawNet(v, rr, fullCircuit(), { inNames: ['A', 'B', carrySym(v.lang, 'in')], outNames: [sumSym(v.lang), carrySym(v.lang, 'out')], inputs: [a, b, cin], taps: ['sw0', 'sw1', 'sw2'], maxU, veil: v.hidden });
  };
  const chips = (rr: Rect) => {
    const w = (rr.w - 8) / 2;
    (['gatter', 'baustein'] as const).forEach((k, i) => {
      const cr: Rect = { x: rr.x + i * (w + 8), y: rr.y, w, h: rr.h };
      chip(v, cr, v.tr(k === 'gatter' ? 'asGates' : 'asBlocks'), { active: (k === 'baustein') === s.blocks, size: w < 200 ? 12 : 13.5 });
      v.hit(`fv-${k}`, cr, v.tr(k === 'gatter' ? 'asGates' : 'asBlocks'));
    });
  };
  const rowLabel = (k: number) => v.tr('kRow', { s: inputsOfRow(k, 3).map((x, i) => `${['A', 'B', carrySym(v.lang, 'in')][i]} = ${x}`).join(', ') });
  const eq = fullEquation(a, b, cin, v.hidden);
  const c1 = v.lang === 'de' ? 'ü₁' : 'c₁';
  const c2 = v.lang === 'de' ? 'ü₂' : 'c₂';
  const steps = v.hidden
    ? v.tr('fullAsk')
    : v.tr('fullSteps', { a, b, s1: res.first.s, c1: res.first.c, cin, s: res.s, c2: res.second.c, c: res.c, n1: c1, n2: c2, in: carrySym(v.lang, 'in'), out: carrySym(v.lang, 'out'), S: sumSym(v.lang) });
  // Der Merksatz beantwortet, was verdeckt gefragt ist
  const tip = v.hidden ? '' : v.tr('neverBoth', { n1: c1, n2: c2 });

  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + pad;
    chips({ x, y, w, h: 44 });
    y += 50;
    picture({ x, y, w, h: 188 }, 18);
    y += 194;
    text(v, eq, x + w / 2, y + 16, { size: 19, mono: true, weight: 700, align: 'center' });
    y += 24;
    y += drawTable(v, { x, y, w, h: 9 * 22 }, table(v), rowOf([a, b, cin]), rowLabel) + 6;
    y += paragraph(v, steps, x, y, w, { size: 12.5, maxLines: 5 }) + 4;
    const free = r.y + r.h - pad - y;
    if (tip && free > 36) paragraph(v, tip, x, y, w, { size: 12, color: v.th.muted, maxLines: Math.floor(free / 16) });
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.6, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[0]);
  card(v, right);
  const lx = left.x + 14;
  const lw = left.w - 28;
  chips({ x: lx, y: left.y + 14, w: lw, h: 36 });
  const bottom = left.y + left.h - 12;
  const textH = 116;
  picture({ x: lx, y: left.y + 62, w: lw, h: bottom - textH - (left.y + 62) }, 24);
  let y = bottom - textH + 4;
  text(v, eq, lx + lw / 2, y + 22, { size: 23, mono: true, weight: 700, align: 'center' });
  y += 34;
  y += paragraph(v, steps, lx, y, lw, { size: 13, maxLines: 3, align: 'center' }) + 2;
  if (tip) paragraph(v, tip, lx, y, lw, { size: 12, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - y) / 16)), align: 'center' });

  const rx = right.x + 12;
  const rw = right.w - 24;
  heading(v, v.tr('tableHead'), rx, right.y + 22);
  const th = drawTable(v, { x: rx, y: right.y + 30, w: rw, h: 9 * 26 }, table(v), rowOf([a, b, cin]), rowLabel);
  const ty = right.y + 30 + th + 12;
  const free = right.y + right.h - 10 - ty;
  if (free > 80) {
    const cap = v.tr('capChip');
    const w = Math.min(rw, (free - captionHeight(v, cap, rw)) * 1.7);
    drawTile(v, { x: rx + (rw - w) / 2, y: ty, w, h: free }, 'baustein', cap);
  }
}
