/** Ansicht „Aufrufstapel“: Programm, offene Aufrufe als Kästen übereinander, Ausgabe. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { repr, type CallNode, type CallTrace } from '../../../sim-core/info';
import { measure, paragraph, text, type View } from './common';
import { STACK_LIMIT } from './model';
import { badColor, codeBox, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import type { Fault, Input, Program } from './programs';
import { drawTile, type ImageKey } from './tiles';

export interface StackState {
  program: Program;
  input: Input;
  fault: Fault;
  trace: CallTrace;
  at: number;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
const TILES: Record<string, ImageKey> = { fakt: 'matroschka', summe: 'treppe', potenz: 'teller', welle: 'bumerang', ggt: 'gitter', quer: 'domino', wort: 'spiegel' };

const valueText = (v: CallNode['value']): string => (v === undefined || v === null ? '' : repr(v));
/** Rechnung eines fertigen Aufrufs, z. B. „4 * 6 = 24“. */
export function workOf(s: Pick<StackState, 'program' | 'trace'>, node: CallNode): string {
  const kid = node.children[node.children.length - 1];
  const val = valueText(node.value);
  if (kid === undefined || !val) return val;
  const work = s.program.waits(node.args, valueText(s.trace.nodes[kid]!.value));
  return work === val ? val : `${work} = ${val}`;
}

/** Idee des Programms; mit eingebautem Fehler steht dort, was falsch ist. */
export const ideaText = (v: Pick<Tv, 'tr' | 'lang'>, p: StackState['program'], fault: Fault): string =>
  !p.faults || fault === 'ok' ? p.idea[v.lang] : v.tr(fault === 'ohne' ? 'sFaultOhne' : 'sFaultGleich');

export function stackMessage(v: Tv, s: StackState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  const step = s.trace.steps[s.at]!;
  const node = s.trace.nodes[step.node];
  const name = node?.label ?? '';
  const n = step.stack.length;
  const say = (key: string, tone: Message['tone'] = 'info', vars: Record<string, string | number> = {}): Message => ({ text: v.tr(key, { c: name, n, ...vars }), tone });
  if (step.k === 'start') return say('sStart');
  if (step.k === 'call') return say(n === 1 ? 'sCall1' : 'sCall');
  if (step.k === 'cond') return step.yes ? say('sBase', 'ok') : say(s.program.faults && s.fault === 'gleich' ? 'sNoBaseSame' : 'sNoBase');
  if (step.k === 'print') return n ? say('sPrint') : s.hidden ? { text: v.tr('guess'), tone: 'info' } : say('sResult', 'ok', { o: s.trace.output[step.printed - 1] ?? '' });
  if (step.k === 'limit') return say('sLimit', 'no', { m: STACK_LIMIT });
  if (step.k === 'return') {
    const val = valueText(node!.value);
    if (!val) return say(n ? 'sBack' : 'sBackMain');
    return say(n ? 'sReturn' : 'sReturnMain', 'info', { r: s.hidden ? '?' : val });
  }
  return s.hidden ? { text: v.tr('guess'), tone: 'info' } : say('sEnd', 'ok', { k: s.trace.nodes.length, m: s.trace.maxStack });
}

interface Row {
  label: string;
  note: string;
  look: 'main' | 'wait' | 'top' | 'back' | 'gap';
}
/** Zeilen des Stapels von unten nach oben. */
export function stackRows(v: Tv, s: StackState, room: number): Row[] {
  const step = s.trace.steps[s.at]!;
  const { nodes } = s.trace;
  const next = (i: number): string => {
    const up = step.stack[i + 1] ?? (step.k === 'return' ? step.node : undefined);
    return up === undefined ? '' : nodes[up]!.label;
  };
  const rows: Row[] = step.stack.map((id, i) => {
    const node = nodes[id]!;
    const call = next(i);
    const isTop = i === step.stack.length - 1;
    return {
      label: node.label,
      note: call && !(isTop && step.k === 'return') ? s.program.waits(node.args, call) : isTop && step.k === 'return' ? s.program.waits(node.args, s.hidden ? '?' : valueText(nodes[step.node]!.value) || '✓') : '',
      look: isTop ? 'top' : 'wait',
    };
  });
  if (step.k === 'return') {
    const node = nodes[step.node]!;
    rows.push({ label: node.label, note: valueText(node.value) ? (s.hidden ? '?' : workOf(s, node)) : v.tr('sDone'), look: 'back' });
  }
  const main: Row = { label: v.tr('main'), note: '', look: 'main' };
  if (rows.length + 1 <= room) return [main, ...rows];
  const above = Math.max(2, room - 4);
  const gap: Row = { label: v.tr('sMore', { n: rows.length - above - 1 }), note: '', look: 'gap' };
  return [main, rows[0]!, gap, ...rows.slice(-above)];
}

export function drawStack(v: View, r: Rect, s: StackState): void {
  const wide = !v.compact;
  const step = s.trace.steps[s.at]!;
  titleRow(v, `${wide ? `${v.tr('sTitle')}: ` : ''}${s.program.label[v.lang]}`, r.w, v.tr('stepOf', { k: s.at, n: s.trace.steps.length - 1 }));
  const bottom = footer(v, r, stackMessage(v, s));
  const source = s.program.source(s.input, s.program.faults ? s.fault : 'ok');
  const lw = wide ? 340 : r.w - 16;
  const ch = codeBox(v, { x: 8, y: 32, w: lw, maxH: wide ? 200 : 172 }, source, step.line);
  let y = 32 + ch + 8;
  const stackBox: Rect = wide ? { x: lw + 22, y: 32, w: r.w - lw - 30, h: bottom - 32 } : { x: 8, y, w: lw, h: bottom - y };
  const lines = s.hidden ? [] : s.trace.output.slice(0, step.printed);
  const waveOut = s.program.id === 'welle';
  if (wide) {
    y += paragraph(v, ideaText(v, s.program, s.fault), 8, y, lw, { size: 13.5, maxLines: 3 }) + 8;
    text(v, v.tr('output'), 8, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    // Viele Zeilen in Spalten
    const rows = waveOut ? 4 : 1;
    const oh = rows * 17 + 10;
    panel(v, { x: 70, y: y - 2, w: lw - 62, h: oh });
    const shown = lines.slice(-rows * 4);
    if (shown.length < lines.length) shown[0] = '…';
    if (!shown.length) text(v, s.hidden && step.printed ? '?' : '–', 80, y + 13, { size: 13, mono: true, color: v.th.muted });
    shown.forEach((ln, i) => text(v, ln, 78 + Math.floor(i / rows) * 68, y + 13 + (i % rows) * 17, { size: waveOut ? 12 : 13, mono: true, weight: 700 }));
    y += oh + 8;
    if (bottom - y > 70) drawTile(v, { x: 8, y, w: lw, h: bottom - y }, TILES[s.program.id]!);
  } else if (lines.length && waveOut) {
    paragraph(v, `${v.tr('output')}: ${lines.join(', ')}`, 8, bottom - 50, lw, { size: 12.5, maxLines: 3 });
    stackBox.h -= 58;
  }
  drawFrames(v, stackBox, s);
}

function drawFrames(v: View, r: Rect, s: StackState): void {
  const g = v.g;
  const total = Math.min(s.trace.maxStack + 1, 40);
  // Zeilenhöhe nach dem höchsten Stapel dieses Programms, damit nichts springt
  const most = Math.max(4, Math.floor((r.h - 22) / 34));
  const rowH = Math.min(46, (r.h - 22) / Math.min(total + 1, most));
  const rows = stackRows(v, s, Math.floor((r.h - 22) / rowH));
  text(v, v.tr('sNewest'), r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  rows.forEach((row, i) => {
    const y = r.y + r.h - (i + 1) * rowH;
    const h = rowH - 5;
    if (row.look === 'gap') {
      text(v, row.label, r.x + r.w / 2, y + h / 2, { size: 13, weight: 600, align: 'center', base: 'middle', color: v.th.muted });
      return;
    }
    const col = row.look === 'main' ? v.th.muted : row.look === 'back' ? okColor(v) : row.look === 'top' ? mainColor(v) : v.th.series[4]!;
    const shift = row.look === 'back' ? 14 : 0;
    g.save();
    roundRect(g, r.x + shift, y, r.w - shift, h, 7);
    g.fillStyle = withAlpha(col, row.look === 'top' ? (v.th.dark ? 0.3 : 0.16) : v.th.dark ? 0.14 : 0.07);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = row.look === 'top' ? 2.5 : 1.4;
    g.setLineDash(row.look === 'back' ? [6, 4] : []);
    g.stroke();
    g.restore();
    const mid = y + h / 2 + 0.5;
    const size = v.compact ? 13 : 14.5;
    text(v, row.label, r.x + shift + 10, mid, { size: row.look === 'main' ? 13 : size, weight: 700, base: 'middle', mono: row.look !== 'main' });
    if (!row.note) return;
    const left = r.x + shift + 10 + measure(v, row.label, size, 700, true) + 14;
    const word = row.look === 'back' ? '→' : row.look === 'top' ? '' : v.tr('sWaits');
    const right = r.x + r.w - 10;
    let ns = v.compact ? 12.5 : 13.5;
    while (ns > 11 && measure(v, row.note, ns, 400, true) > right - left) ns -= 0.5;
    const nw = measure(v, row.note, ns, 700, true);
    text(v, row.note, right, mid, { size: ns, base: 'middle', align: 'right', mono: true, weight: row.look === 'wait' ? 400 : 700, color: row.look === 'back' ? okColor(v) : v.th.text });
    if (word && right - nw - left > measure(v, word, 12)) text(v, word, right - nw - 8, mid, { size: 12, base: 'middle', align: 'right', color: v.th.muted });
  });
  if (s.trace.steps[s.at]!.k === 'limit') {
    g.save();
    g.strokeStyle = badColor(v);
    g.lineWidth = 2.5;
    g.setLineDash([8, 5]);
    g.beginPath();
    g.moveTo(r.x, r.y + r.h - rows.length * rowH - 3);
    g.lineTo(r.x + r.w, r.y + r.h - rows.length * rowH - 3);
    g.stroke();
    g.restore();
  }
}
