/** Ansicht „Assembler“: Programm Befehl für Befehl ausführen, Zeilen antippen und ändern. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { disassemble, MAX_NUMBER, splitAsm, toNumber, type AsmError, type MachineCycle } from '../../../sim-core/info';
import { chip, heading, measure, paragraph, text, wrap, type View } from './common';
import { dataCells, EDIT_OPS, markOf, MAX_CYCLES, stateAfter, type Run } from './model';
import { badColor, banner, listing, num, register, titleRow, type Message, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface ProgramState {
  source: string;
  run: Run | { error: AsmError };
  /** Zahl der schon ausgeführten Befehle. */
  done: number;
  edit: boolean;
  /** Gewählte Zeile ab 0. */
  line: number;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}

export const errorText = (v: Tv, e: AsmError): string => v.tr('eLine', { n: e.line + 1 }) + v.tr(`e_${e.code}`, { f: e.found });

/** Was der Befehl getan hat, in einem Satz. */
export function didText(v: Tv, run: Run, c: MachineCycle): string {
  const { def, operand } = c.instruction;
  if (c.after.stop && c.after.stop !== 'halt') return v.tr(`stop_${c.after.stop}`, { a: operand, i: c.at });
  const op = def!.op;
  const mark = def!.operand === 'address' ? markOf(run, operand) : '';
  const vars = {
    i: disassemble(c.after.ir)!,
    a: mark ? `${operand} (${mark})` : String(operand),
    n: operand,
    x: def!.operand === 'address' && operand < c.before.memory.length ? num(toNumber(c.before.memory[operand]!)) : num(operand),
    k: num(c.before.acc),
    r: num(c.after.acc),
    p: c.after.pc,
  };
  const jumped = c.steps.some((s) => s.kind === 'jump');
  const key = op === 'JZ' || op === 'JN' ? `d_${op}${jumped ? '1' : '0'}` : def!.operand === 'value' ? `d_${op}v` : `d_${op}`;
  return v.tr(key, vars) + (c.after.overflow && (op === 'ADD' || op === 'SUB') ? ` ${v.tr('overflow')}` : '');
}

export function programMessage(v: Tv, s: ProgramState): Message {
  if ('error' in s.run) return { text: errorText(v, s.run.error), tone: 'no' };
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.edit) return { text: v.tr('aEdit', { n: s.line + 1 }), tone: 'info' };
  const { run } = s;
  if (s.done === 0) return { text: v.tr('aStart', { n: run.program.size }), tone: 'info' };
  const c = run.cycles[Math.min(s.done, run.cycles.length) - 1]!;
  if (s.done >= run.cycles.length && run.endless) return { text: v.tr('aEndless', { n: MAX_CYCLES }), tone: 'no' };
  const stop = c.after.stop;
  if (stop === 'halt') return { text: v.tr('aHalt', { n: run.cycles.length, o: c.after.output.map(num).join(', ') || v.tr('aNoOut') }), tone: 'ok' };
  return { text: didText(v, run, c), tone: stop || c.after.overflow ? 'no' : 'info' };
}

/** Quelltext mit markierter Fehlerzeile. */
function drawSource(v: View, r: Rect, source: string, e: AsmError): number {
  const lines = splitAsm(source);
  const rowH = 24;
  const room = Math.max(3, Math.floor((r.h - 8) / rowH));
  const first = Math.max(0, Math.min(lines.length - room, e.line - Math.floor(room / 2)));
  const shown = lines.slice(first, first + room);
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, shown.length * rowH + 8, 7);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
  g.fill();
  g.restore();
  shown.forEach((l, i) => {
    const y = r.y + 4 + i * rowH;
    const bad = first + i === e.line;
    if (bad) {
      g.save();
      g.fillStyle = withAlpha(badColor(v), v.th.dark ? 0.35 : 0.18);
      g.fillRect(r.x + 3, y, r.w - 6, rowH);
      g.restore();
    }
    text(v, String(first + i + 1), r.x + 28, y + rowH / 2, { size: 12, mono: true, align: 'right', base: 'middle', color: v.th.muted });
    const s = wrap(v, l || ' ', r.w - 50, 13, 400, true)[0]!;
    text(v, bad ? `${s}  ✗` : s, r.x + 40, y + rowH / 2, { size: 13, mono: true, weight: bad ? 700 : 400, base: 'middle' });
  });
  return shown.length * rowH + 8;
}

/** Register, Ausgabe und Datenzellen; gibt die Höhe zurück. */
function drawValues(v: View, x: number, y: number, w: number, run: Run, s: ProgramState, room: number): number {
  const st = stateAfter(run, s.hidden ? 0 : s.done);
  const last = s.done > 0 && !s.hidden ? run.cycles[Math.min(s.done, run.cycles.length) - 1]! : null;
  const g3 = (w - 16) / 3;
  const accNew = last !== null && last.before.acc !== last.after.acc;
  register(v, { x, y, w: g3, h: 46 }, v.tr('bz'), String(st.pc), { color: v.th.series[3]! });
  register(v, { x: x + g3 + 8, y, w: g3, h: 46 }, v.tr('ak'), num(st.acc), { active: accNew });
  const waiting = st.input.length - st.read;
  register(v, { x: x + 2 * (g3 + 8), y, w: g3, h: 46 }, v.tr('eaIn'), waiting ? st.input.slice(st.read).map(num).join(' ') : '–', { color: v.th.series[3]! });
  let used = 54;
  heading(v, v.tr('aOut'), x + 2, y + used + 9);
  const outs = st.output.map(num);
  let out = outs.join(', ') || '–';
  while (outs.length > 1 && measure(v, out, 15, 700, true) > w - 80) {
    outs.shift();
    out = `… ${outs.join(', ')}`;
  }
  text(v, out, x + 72, y + used + 9, { size: 15, weight: 700, mono: true });
  used += 20;
  const cells = dataCells(run);
  if (!cells.length) return used;
  // Datenzellen nebeneinander, so viele wie passen
  const per = Math.max(3, Math.floor((w + 6) / 84));
  const cw = (w + 6) / per - 6;
  cells.forEach((a, i) => {
    const row = Math.floor(i / per);
    if ((row + 1) * 48 > room - used) return;
    const name = markOf(run, a);
    const wrote = last?.steps.some((q) => q.kind === 'write' && q.cell === a) ?? false;
    const line = run.program.lines.find((l) => l.address === a);
    const word = st.memory[a]!;
    register(v, { x: x + (i % per) * (cw + 6), y: y + used + row * 48, w: cw, h: 42 }, name ? `${a} · ${name}` : v.tr('aCell', { a }), line && line.op !== 'DAT' ? (disassemble(word) ?? num(toNumber(word))) : num(toNumber(word)), {
      active: wrote,
    });
  });
  return used + Math.min(Math.ceil(cells.length / per), Math.floor((room - used) / 48)) * 48;
}

/** Tastenfeld zum Ändern der gewählten Zeile; gibt die Höhe zurück. */
export function drawPalette(v: View, x: number, y: number, w: number, s: Pick<ProgramState, 'source' | 'line'>): number {
  const line = splitAsm(s.source)[s.line] ?? '';
  const op = /(?:^|:)\s*(\p{L}+)/u.exec(line.replace(/^[^:]*:/, ':'))?.[1]?.toUpperCase() ?? '';
  const H = v.compact ? 46 : 40;
  const gap = 5;
  const keys: { id: string; label: string; name: string; on?: boolean }[][] = [
    EDIT_OPS.slice(0, 6).map((o) => ({ id: `op-${o}`, label: o, name: v.tr('kOp', { o }), on: o === op })),
    [...EDIT_OPS.slice(6).map((o) => ({ id: `op-${o}`, label: o, name: v.tr('kOp', { o }), on: o === op })), { id: 'ed-hash', label: '#', name: v.tr('kHash'), on: line.includes('#') }],
    [
      { id: 'ed-up', label: '▲', name: v.tr('kUp') },
      { id: 'ed-down', label: '▼', name: v.tr('kDown') },
      { id: 'ed-minus', label: '−', name: v.tr('kMinus') },
      { id: 'ed-plus', label: '+', name: v.tr('kPlus') },
      { id: 'ed-add', label: v.tr('kAddS'), name: v.tr('kAdd') },
      { id: 'ed-del', label: v.tr('kDelS'), name: v.tr('kDel') },
    ],
  ];
  keys.forEach((row, k) => {
    const cw = (w + gap) / row.length - gap;
    row.forEach((q, i) => {
      const r: Rect = { x: x + i * (cw + gap), y: y + k * (H + gap), w: cw, h: H };
      chip(v, r, q.label, { active: q.on, size: q.label.length > 4 ? 11.5 : 13 });
      v.hit(q.id, r, q.name);
    });
  });
  return keys.length * (H + gap);
}

export function drawProgram(v: View, r: Rect, s: ProgramState): void {
  const pad = 8;
  const full = r.w - 2 * pad;
  const m = programMessage(v, s);
  const { run } = s;
  const bad = 'error' in run;
  titleRow(
    v,
    v.tr(bad ? 'aTitleBad' : s.edit ? 'aTitleEdit' : 'aTitle'),
    r.w,
    bad || s.hidden || s.edit ? '' : v.tr(v.compact ? 'aCountShort' : 'aCount', { i: Math.min(s.done, run.cycles.length), n: run.endless ? `${run.cycles.length}+` : run.cycles.length }),
  );
  const st = bad ? null : stateAfter(run, s.hidden ? 0 : s.done);
  const current = st && !st.stop ? st.pc : null;
  const lines = splitAsm(s.source);
  // Marken ohne eigenen Befehl zählen als Zeile, haben aber keine Zelle
  const picked = s.edit && !bad ? (run.program.lines[Math.min(s.line, lines.length - 1)]?.address ?? null) : null;

  if (v.compact) {
    let y = 30;
    y += banner(v, pad, y, full, m, 44) + 6;
    const below = s.edit ? 158 : 176;
    if (bad) y += drawSource(v, { x: pad, y, w: full, h: r.h - y - (s.edit ? below : 60) }, s.source, run.error) + 8;
    else y += listing(v, { x: pad, y, w: full, h: r.h - y - below }, run, { current: s.edit ? null : current, picked }) + 8;
    if (s.edit) y += drawPalette(v, pad, y, full, s);
    else if (!bad) y += drawValues(v, pad, y, full, run, s, r.h - y - 4);
    if (r.h - y > 70) drawTile(v, { x: pad, y, w: full, h: Math.min(170, r.h - y - 6) }, 'rezept', r.h - y > 120 ? v.tr('t_prog') : '');
    return;
  }
  const lw = 372;
  const x = pad + lw + 16;
  const w = r.w - x - pad;
  if (bad) drawSource(v, { x: pad, y: 34, w: lw, h: r.h - 42 }, s.source, run.error);
  else {
    listing(v, { x: pad, y: 34, w: lw, h: r.h - 42 }, run, {
      current: s.edit ? null : current,
      picked,
      hex: true,
      tap: s.edit ? (a, q) => v.hit(`line-${run.program.lines.findIndex((l) => l.address === a)}`, q) : undefined,
    });
  }
  let y = 34;
  y += banner(v, x, y, w, m, 60) + 10;
  if (s.edit) {
    y += drawPalette(v, x, y, w, s) + 4;
    y += paragraph(v, v.tr('aEditNote', { m: num(MAX_NUMBER) }), x + 2, y, w - 4, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 8;
  } else if (!bad) y += drawValues(v, x, y, w, run, s, r.h - y - 90) + 4;
  if (r.h - y > 80) drawTile(v, { x, y, w, h: Math.min(190, r.h - y - 8) }, 'rezept', v.tr('t_prog'));
}
