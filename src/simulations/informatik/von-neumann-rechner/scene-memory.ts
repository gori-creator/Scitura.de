/** Ansicht „Befehl oder Zahl?“: Speicherzellen antippen und auf vier Arten lesen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { CELLS, wordBits } from '../../../sim-core/info';
import { heading, measure, text, type View } from './common';
import { markOf, readCell, type Run } from './model';
import { banner, cellText, mainColor, num, okColor, titleRow, type CellForm, type Message, type Tv } from './scene-parts';
import { drawWord } from './scene-machine';
import { drawTile } from './tiles';

export interface MemoryState {
  cell: number;
  /** Inhalt nach dem Programmlauf statt vor dem Start. */
  after: boolean;
  form: CellForm;
  hidden: boolean;
}

/** Was das Programm mit der Zelle meint. */
export function cellRole(run: Run, a: number): 'code' | 'data' | 'empty' {
  const line = run.program.lines.find((l) => l.address === a);
  if (!line) return run.end.memory[a] !== 0 ? 'data' : 'empty';
  return line.op === 'DAT' ? 'data' : 'code';
}
const shownState = (run: Run, s: MemoryState) => (s.after ? run.end : run.start);

export function memoryMessage(v: Tv, run: Run, s: MemoryState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const c = readCell(shownState(run, s).memory[s.cell]!);
  const role = cellRole(run, s.cell);
  const ran = role === 'data' && run.cycles.some((q) => q.at === s.cell);
  const changed = role === 'code' && s.after && run.start.memory[s.cell] !== run.end.memory[s.cell];
  const vars = { a: s.cell, z: num(c.number), i: c.instruction ?? '' };
  if (changed) return { text: v.tr('sChanged', vars), tone: 'no' };
  if (ran) return { text: v.tr('sRan', vars), tone: 'no' };
  if (role === 'data' && c.instruction === null) return { text: v.tr('sNoCode', vars), tone: 'info' };
  return { text: v.tr(role === 'code' ? 'sCode' : role === 'data' ? 'sData' : 'sEmpty', vars), tone: 'info' };
}

/** Vier Lesarten untereinander; gibt die Höhe zurück. */
function drawReadings(v: View, x: number, y: number, w: number, run: Run, s: MemoryState): number {
  const c = readCell(shownState(run, s).memory[s.cell]!);
  const mark = markOf(run, s.cell);
  const role = cellRole(run, s.cell);
  heading(v, v.tr('sCell', { a: s.cell, m: mark ? ` · ${mark}` : '' }), x + 2, y + 11);
  let used = 18;
  const rows: [string, string, boolean][] = [
    ['sAsCode', c.instruction ?? v.tr('sNone'), role === 'code'],
    ['sAsNumber', num(c.number), role === 'data'],
    ['sAsHex', c.hex, false],
  ];
  if (v.compact) rows.push(['sAsBits', wordBits(c.word), false]);
  const rh = v.compact ? 24 : 32;
  for (const [key, value, meant] of rows) {
    const g = v.g;
    g.save();
    roundRect(g, x, y + used, w, rh - 4, 5);
    g.fillStyle = meant && !s.hidden ? withAlpha(okColor(v), v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    g.fill();
    g.restore();
    const my = y + used + (rh - 4) / 2 + 0.5;
    text(v, v.tr(key), x + 9, my, { size: 12.5, base: 'middle', color: v.th.muted });
    text(v, s.hidden && (key === 'sAsCode' || key === 'sAsNumber') ? '?' : value, x + w - 9, my, { size: 14.5, weight: 700, mono: true, align: 'right', base: 'middle' });
    if (meant && !s.hidden) {
      const lw = measure(v, v.tr(key), 12.5);
      text(v, v.tr('sMeant'), x + 17 + lw, my, { size: 11.5, weight: 700, base: 'middle', color: okColor(v) });
    }
    used += rh;
  }
  if (v.compact) return used;
  used += 4;
  return used + drawWord(v, x, y + used, w, c.word);
}

export function drawMemory(v: View, r: Rect, run: Run, s: MemoryState): void {
  titleRow(v, v.tr(v.compact ? 'sTitleShort' : 'sTitle'), r.w, v.tr(s.after ? 'sAfter' : 'sBefore'));
  const pad = 8;
  const st = shownState(run, s);
  const m = memoryMessage(v, run, s);
  const cols = 4;
  const rows = CELLS / cols;
  const full = r.w - 2 * pad;
  const gw = v.compact ? full : 440;
  let y = 32;
  if (v.compact) y += banner(v, pad, y, full, m, 58) + 6;
  const rh = v.compact ? 46 : (r.h - y - 10) / rows;
  const cw = gw / cols;
  const g = v.g;
  for (let a = 0; a < CELLS; a++) {
    const q: Rect = { x: pad + Math.floor(a / rows) * cw, y: y + (a % rows) * rh, w: cw, h: rh };
    const role = cellRole(run, a);
    const col = role === 'code' ? mainColor(v) : role === 'data' ? okColor(v) : v.th.text;
    const pick = a === s.cell;
    g.save();
    roundRect(g, q.x + 2, q.y + 2, q.w - 4, q.h - 4, 6);
    g.fillStyle = s.hidden || role === 'empty' ? withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035) : withAlpha(col, v.th.dark ? 0.26 : 0.12);
    g.fill();
    g.strokeStyle = pick ? v.th.series[4]! : withAlpha(v.th.text, 0.2);
    g.lineWidth = pick ? 3 : 1;
    g.stroke();
    g.restore();
    text(v, String(a), q.x + 7, q.y + 14, { size: 11, color: v.th.muted });
    const mark = markOf(run, a);
    if (mark) {
      let t = mark;
      while (t.length > 3 && measure(v, t, 11) > q.w - 34) t = `${t.replace('…', '').slice(0, -1)}…`;
      text(v, t, q.x + q.w - 7, q.y + 14, { size: 11, align: 'right', color: v.th.muted });
    }
    const label = s.hidden ? readCell(st.memory[a]!).hex : cellText(run, st, a, s.form);
    let size = v.compact ? 12.5 : 14;
    while (size > 11 && measure(v, label, size, 700, true) > q.w - 10) size -= 0.5;
    text(v, label, q.x + q.w / 2, q.y + q.h / 2 + 7, { size, weight: 700, mono: true, align: 'center', base: 'middle', color: role === 'empty' ? v.th.muted : v.th.text });
    v.hit(`cell-${a}`, q, v.tr('sTap', { a, w: label }));
  }
  if (v.compact) {
    drawReadings(v, pad, y + rows * rh + 6, full, run, s);
    return;
  }
  const x = pad + gw + 16;
  const w = r.w - x - pad;
  let ry = 34;
  ry += banner(v, x, ry, w, m, 76) + 12;
  ry += drawReadings(v, x, ry, w, run, s) + 10;
  if (r.h - ry > 80) drawTile(v, { x, y: ry, w, h: Math.min(190, r.h - ry - 8) }, 'schliessfach', v.tr('t_sp'));
}
