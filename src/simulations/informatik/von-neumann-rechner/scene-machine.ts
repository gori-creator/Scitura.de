/** Ansichten „Aufbau“ (Teile antippen) und „Befehlszyklus“ (ein Befehl in Teilschritten). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { disassemble, isJump, wordBits, type MachinePhase } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import { markOf, type Run } from './model';
import { addressColor, banner, dataColor, drawMachine, machineLayout, mainColor, num, titleRow, type CellForm, type Message, type PartId, type Tv } from './scene-parts';
import { drawTile, type ImageKey } from './tiles';

/** Vergleich aus dem Alltag zu jedem Teil. */
export const PART_TILE: Record<PartId, ImageKey> = {
  sw: 'taktstock',
  bz: 'lesezeichen',
  br: 'rezept',
  rw: 'taschenrechner',
  ak: 'notizzettel',
  alu: 'taschenrechner',
  sp: 'schliessfach',
  bus: 'foerderband',
  ea: 'tastatur',
};

export interface BuildState {
  part: PartId;
  form: CellForm;
  hidden: boolean;
}
export const buildMessage = (v: Tv, s: BuildState): Message => (s.hidden ? { text: v.tr('guess'), tone: 'info' } : { text: v.tr(`x_${s.part}`), tone: 'info' });

export function drawBuild(v: View, r: Rect, s: BuildState, run: Run): void {
  titleRow(v, v.tr('bTitle'), r.w);
  const pad = 8;
  const m = buildMessage(v, s);
  if (v.compact) {
    const l = machineLayout(v, { x: pad, y: 30, w: r.w - 2 * pad, h: 408 });
    drawMachine(v, l, run, run.start, { picked: s.part, form: s.form, tap: true });
    let y = l.rects.sp.y + l.rects.sp.h + 8;
    y += banner(v, pad, y, r.w - 2 * pad, m, 44) + 6;
    if (!s.hidden && r.h - y > 60) drawTile(v, { x: pad, y, w: r.w - 2 * pad, h: r.h - y - 6 }, PART_TILE[s.part], r.h - y > 110 ? v.tr(`t_${s.part}`) : '');
    return;
  }
  const l = machineLayout(v, { x: pad, y: 34, w: 500, h: r.h - 42 });
  drawMachine(v, l, run, run.start, { picked: s.part, form: s.form, tap: true });
  const x = pad + 500 + 14;
  const w = r.w - x - pad;
  text(v, s.hidden ? '?' : v.tr(`p_${s.part}`), x, 50, { size: 17, weight: 700, color: mainColor(v) });
  let y = 60;
  y += banner(v, x, y, w, m, 60) + 12;
  if (!s.hidden) drawTile(v, { x, y, w, h: Math.min(230, r.h - y - 60) }, PART_TILE[s.part], v.tr(`t_${s.part}`));
}

/* ------------------------------------------------------------------ */
/* Befehlszyklus                                                       */
/* ------------------------------------------------------------------ */

export interface CycleState {
  /** Teilschritt ab 1. */
  step: number;
  t: number;
  form: CellForm;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
export const PHASES: readonly MachinePhase[] = ['fetch', 'decode', 'execute'];

/** Meldung zu einem Teilschritt. */
export function cycleMessage(v: Tv, run: Run, s: CycleState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const m = run.micro[Math.min(run.micro.length, s.step) - 1]!;
  const { step } = m;
  const ins = run.cycles[m.cycle]!.instruction;
  const name = disassemble(step.before.ir) ?? '?';
  const vars = {
    a: step.cell ?? step.value,
    w: step.kind === 'instruction' ? (disassemble(step.value) ?? num(step.value)) : num(step.value),
    i: name,
    k: num(step.before.acc),
    r: num(step.after.acc),
    n: step.after.pc,
    x: num(ins.def?.operand === 'address' && ins.operand < 32 ? toSigned(step.before.memory[ins.operand]!) : ins.operand),
  };
  if (step.kind === 'fault') return { text: v.tr(`stop_${step.after.stop}`, vars), tone: 'no' };
  if (step.kind === 'calc') {
    const plus = ins.def!.op === 'ADD';
    return { text: v.tr(plus ? 'm_add' : 'm_sub', vars) + (step.after.overflow ? ` ${v.tr('overflow')}` : ''), tone: step.after.overflow ? 'no' : 'info' };
  }
  if (step.kind === 'read' && ins.def!.op !== 'LOAD') return { text: v.tr('m_readAlu', vars), tone: 'info' };
  if (step.kind === 'immediate' && ins.def!.op !== 'LOAD') return { text: v.tr('m_immediateAlu', vars), tone: 'info' };
  if (step.kind === 'jump' && ins.def!.op !== 'JMP') return { text: v.tr(ins.def!.op === 'JZ' ? 'm_jumpZero' : 'm_jumpNeg', vars), tone: 'info' };
  if (step.kind === 'noJump') return { text: v.tr(ins.def!.op === 'JZ' ? 'm_noZero' : 'm_noNeg', vars), tone: 'info' };
  return { text: v.tr(`m_${step.kind}`, vars), tone: step.kind === 'halt' ? 'ok' : 'info' };
}
const toSigned = (w: number): number => (w > 2047 ? w - 4096 : w);

/** Drei Phasen als Leiste, die laufende hervorgehoben. */
function phaseBar(v: View, x: number, y: number, w: number, phase: MachinePhase | null): void {
  const g = v.g;
  const label = (p: MachinePhase, i: number) => (v.compact ? `${i + 1} ${v.tr(`ph_${p}`)}` : v.tr(`ph_${p}`));
  // Breiten nach Textlänge, damit „Dekodieren“ und „Ausführen“ nicht zusammenstoßen
  const need = PHASES.map((p, i) => measure(v, label(p, i), 12, 700) + 10);
  const spare = (w - need.reduce((a, b) => a + b, 0) - 18) / 3;
  let left = x;
  PHASES.forEach((p, i) => {
    const cw = need[i]! + spare + 6;
    const cx = left;
    left += cw;
    const on = p === phase;
    g.save();
    roundRect(g, cx, y, cw - 6, 26, 13);
    g.fillStyle = on ? withAlpha(mainColor(v), v.th.dark ? 0.4 : 0.2) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    g.fill();
    if (on) {
      g.strokeStyle = mainColor(v);
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    text(v, label(p, i), cx + (cw - 6) / 2, y + 13.5, { size: 12, weight: on ? 700 : 500, align: 'center', base: 'middle', color: on ? v.th.text : v.th.muted });
  });
}

/** Bitmuster eines Befehls, Befehlscode und Operand getrennt gefärbt; gibt die Höhe zurück. */
export function drawWord(v: View, x: number, y: number, w: number, word: number): number {
  const bits = wordBits(word).split(' ');
  let size = 18;
  while (size > 12 && measure(v, wordBits(word), size, 700, true) > w - 20) size--;
  const cw = measure(v, '0', size, 700, true);
  const g = v.g;
  let at = x + 6;
  bits.forEach((b, i) => {
    const col = i === 0 ? dataColor(v) : addressColor(v);
    g.save();
    roundRect(g, at - 4, y, cw * 4 + 8, size + 12, 5);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.15);
    g.fill();
    g.restore();
    text(v, b, at, y + (size + 12) / 2 + 0.5, { size, weight: 700, mono: true, base: 'middle' });
    if (i < 2) text(v, v.tr(i === 0 ? 'wCode' : 'wOperand'), at - 2, y + size + 26, { size: 11, weight: 600, color: col });
    at += cw * 4 + 14;
  });
  return size + 32;
}

export function drawCycle(v: View, r: Rect, s: CycleState, run: Run): void {
  const total = run.micro.length;
  const m = run.micro[Math.min(total, s.step) - 1]!;
  const shown = s.hidden ? null : m.step;
  titleRow(v, v.tr(v.compact ? 'cTitleShort' : 'cTitle'), r.w, s.hidden ? '' : v.tr(v.compact ? 'cCountShort' : 'cCount', { b: m.cycle + 1, i: m.index + 1, n: run.cycles[m.cycle]!.steps.length }));
  const pad = 8;
  const msg = cycleMessage(v, run, s);
  // Beim Abspielen kommt der Wert erst am Ende an. Verdeckt immer der Stand vor dem ersten Befehl.
  const state = s.hidden ? run.cycles[0]!.before : s.t < 0.85 ? m.step.before : m.step.after;
  const opt = { step: shown, t: s.t >= 1 ? 0.55 : s.t, form: s.form };
  if (v.compact) {
    const w = r.w - 2 * pad;
    phaseBar(v, pad, 30, w + 6, shown?.phase ?? null);
    const l = machineLayout(v, { x: pad, y: 64, w, h: 408 });
    drawMachine(v, l, run, state, opt);
    let y = l.rects.sp.y + l.rects.sp.h + 8;
    y += banner(v, pad, y, w, msg, 44) + 6;
    if (r.h - y > 62) drawTile(v, { x: pad, y, w, h: r.h - y - 6 }, shown?.phase === 'decode' ? 'taktstock' : 'foerderband');
    return;
  }
  const l = machineLayout(v, { x: pad, y: 34, w: 500, h: r.h - 42 });
  drawMachine(v, l, run, state, opt);
  const x = pad + 500 + 14;
  const w = r.w - x - pad;
  phaseBar(v, x, 36, w + 6, shown?.phase ?? null);
  let y = 72;
  y += banner(v, x, y, w, msg, 92) + 12;
  if (shown && (shown.phase !== 'fetch' || m.index >= 1)) {
    heading(v, v.tr('cReg', { i: disassemble(state.ir) ?? '?' }), x + 2, y + 10);
    y += 18;
    y += drawWord(v, x, y, w, state.ir) + 6;
    const ins = run.cycles[m.cycle]!.instruction;
    if (ins.def?.operand === 'address' && ins.operand < 32) {
      const mark = markOf(run, ins.operand);
      y += paragraph(v, v.tr(isJump(ins.def.op) ? 'cJump' : 'cCell', { a: ins.operand, m: mark ? ` (${mark})` : '' }), x + 2, y, w - 4, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
    } else if (ins.def?.operand === 'value') y += paragraph(v, v.tr('cValue', { a: ins.operand }), x + 2, y, w - 4, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
  }
  if (r.h - y > 90) drawTile(v, { x, y, w, h: Math.min(190, r.h - y - 8) }, shown?.phase === 'decode' ? 'taktstock' : 'foerderband', v.tr(shown?.phase === 'decode' ? 't_sw' : 't_bus'));
}
