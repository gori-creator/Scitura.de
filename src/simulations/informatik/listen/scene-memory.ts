/** Ansicht „Im Speicher“: Feld am Stück, Knoten verstreut; das i-te Element finden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, wrap, type View } from './common';
import { addressOf, BASE, CELL, MEM_COLS, MEM_ROWS, NONE, type Memory } from './linked';
import { badColor, deepColor, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { line } from './shapes';
import { drawTile } from './tiles';

export type MemKind = 'feld' | 'liste';
export interface MemoryView {
  kind: MemKind;
  list: readonly number[];
  mem: Memory;
  /** Gesuchter Index. */
  i: number;
  /** Feld: angetippte Zelle; Liste: zuletzt falsch angetippte Zelle. `null` = keine. */
  tapped: number | null;
  /** Liste: so viele Knoten sind schon erreicht. */
  reached: number;
  hidden: boolean;
}
export const targetCell = (s: Pick<MemoryView, 'kind' | 'mem' | 'i'>): number => (s.kind === 'feld' ? s.mem.field + s.i : s.mem.nodes[s.i]!.cell);
export const found = (s: MemoryView): boolean => (s.kind === 'feld' ? s.tapped === targetCell(s) : s.reached > s.i);

export function memoryMessage(v: Tv, s: MemoryView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const target = addressOf(targetCell(s));
  const vars = { i: s.i, x: s.list[s.i]!, a: target, b: addressOf(s.mem.field), c: CELL, d: s.i * CELL };
  if (s.kind === 'feld') {
    if (s.tapped === null) return { text: v.tr('mAskField', vars), tone: 'info' };
    if (found(s)) return { text: v.tr('mField', vars), tone: 'ok' };
    const k = s.tapped - s.mem.field;
    return { text: v.tr(k >= 0 && k < s.list.length ? 'mFieldNo' : 'mFieldOut', { ...vars, k }), tone: 'no' };
  }
  if (found(s)) return { text: v.tr(s.i === 0 ? 'mList0' : s.i === 1 ? 'mList1' : 'mList', vars), tone: 'ok' };
  const last = s.reached ? s.mem.nodes[s.reached - 1]! : null;
  const next = addressOf(last ? last.to : s.mem.nodes[0]!.cell);
  if (s.tapped !== null) return { text: v.tr(last ? 'mNext' : 'mFirst', { ...vars, n: next, k: s.reached - 1 }), tone: 'no' };
  if (!last) return { text: v.tr('mAskList', { ...vars, n: next }), tone: 'info' };
  return { text: v.tr('mGo', { ...vars, k: s.reached - 1, x: last.value, n: next }), tone: 'info' };
}

function drawGrid(v: View, r: Rect, s: MemoryView): void {
  const g = v.g;
  const cw = r.w / MEM_COLS;
  const ch = r.h / MEM_ROWS;
  const values = new Map<number, { t: string; ptr: boolean; order: number }>();
  if (s.kind === 'feld') s.list.forEach((x, k) => values.set(s.mem.field + k, { t: String(x), ptr: false, order: k }));
  else
    s.mem.nodes.forEach((n, k) => {
      values.set(n.cell, { t: String(n.value), ptr: false, order: k });
      values.set(n.cell + 1, { t: n.to === NONE ? 'None' : String(addressOf(n.to)), ptr: true, order: k });
    });
  const done = found(s) && !s.hidden;
  for (let c = 0; c < MEM_COLS * MEM_ROWS; c++) {
    const box: Rect = { x: r.x + (c % MEM_COLS) * cw, y: r.y + Math.floor(c / MEM_COLS) * ch, w: cw, h: ch };
    const val = values.get(c);
    const seen = val !== undefined && s.kind === 'liste' && val.order < s.reached;
    const goal = done && val !== undefined && val.order === s.i && !val.ptr;
    const wrong = s.tapped === c && !done;
    const col = goal ? okColor(v) : wrong ? badColor(v) : val ? (val.ptr ? deepColor(v) : mainColor(v)) : null;
    g.save();
    roundRect(g, box.x + 1.5, box.y + 1.5, cw - 3, ch - 3, 4);
    g.fillStyle = col ? withAlpha(col, goal || seen ? 0.34 : 0.13) : withAlpha(v.th.text, 0.025);
    g.fill();
    g.strokeStyle = col && (goal || seen || wrong) ? col : withAlpha(v.th.text, 0.16);
    g.lineWidth = goal || wrong ? 2.6 : seen ? 2 : 1;
    g.stroke();
    g.restore();
    text(v, String(addressOf(c)), box.x + 5, box.y + 13, { size: 11, color: v.th.muted });
    if (val) text(v, val.t, box.x + cw / 2, box.y + ch - 11, { size: val.ptr ? (cw < 50 ? 12.5 : 14) : 16, weight: 700, mono: true, align: 'center', color: val.ptr ? deepColor(v) : undefined });
    if (!s.hidden && (s.kind === 'feld' ? val : val && !val.ptr)) {
      const wide = s.kind === 'liste' ? 2 : 1;
      v.hit(`m-${c}`, { ...box, w: cw * wide }, v.tr('mTap', { a: addressOf(c), x: val!.t }));
    }
  }
  if (s.kind === 'liste') {
    const mid = (c: number) => [r.x + ((c % MEM_COLS) + 0.5) * cw, r.y + (Math.floor(c / MEM_COLS) + 0.5) * ch] as const;
    // Pfeile von Rand zu Rand, damit die Zahlen in den Zellen lesbar bleiben
    for (let k = 1; k < s.reached; k++) {
      const a = mid(s.mem.nodes[k - 1]!.cell + 1);
      const b = mid(s.mem.nodes[k]!.cell);
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.min(cw / 2 / Math.max(1e-6, Math.abs(dx)), ch / 2 / Math.max(1e-6, Math.abs(dy)), 0.45);
      line(v, [a[0] + dx * t, a[1] + dy * t], [b[0] - dx * t, b[1] - dy * t], withAlpha(deepColor(v), 0.7), 2.4);
    }
  }
}

export function drawMemory(v: View, r: Rect, s: MemoryView): void {
  const wide = !v.compact;
  titleRow(v, v.tr(`mTitle_${s.kind}`, { i: s.i }), r.w);
  const bottom = footer(v, r, memoryMessage(v, s));
  const facts = (x: number, y: number, w: number): number => {
    const isField = s.kind === 'feld';
    const rows = isField ? [v.tr('mStartField', { b: addressOf(s.mem.field) }), v.tr('mBytes', { c: CELL }), v.tr('mFormula', { c: CELL })] : [`start = ${addressOf(s.mem.nodes[0]!.cell)}`, v.tr('mNode')];
    let h = 0;
    for (const t of rows) h += Math.max(1, wrap(v, t, w - 20, 13.5, 600).length) * 19 + 4;
    panel(v, { x, y, w, h: h + 12 });
    let yy = y + 6;
    for (const t of rows) yy += paragraph(v, t, x + 10, yy, w - 20, { size: 13.5, weight: 600 }) + 4;
    return h + 12;
  };
  if (wide) {
    const gw = 432;
    drawGrid(v, { x: 8, y: 34, w: gw, h: bottom - 34 }, s);
    const x = gw + 24;
    const w = r.w - x - 8;
    let y = 34 + facts(x, 34, w) + 10;
    heading(v, v.tr('mWhy'), x, y + 10);
    y += 17;
    y += paragraph(v, v.tr(`mStory_${s.kind}`, { b: BASE }), x, y, w, { size: 13.5, maxLines: 7 }) + 8;
    drawTile(v, { x, y, w, h: bottom - y }, s.kind === 'feld' ? 'speicherriegel' : 'schnitzeljagd');
    return;
  }
  const fh = facts(8, 32, r.w - 16);
  const gh = MEM_ROWS * 49;
  drawGrid(v, { x: 8, y: 40 + fh, w: r.w - 16, h: gh }, s);
  const y = 48 + fh + gh;
  if (bottom - y > 50) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, s.kind === 'feld' ? 'speicherriegel' : 'schnitzeljagd');
}
