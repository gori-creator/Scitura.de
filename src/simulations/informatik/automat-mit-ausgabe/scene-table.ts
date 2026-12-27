/**
 * Ansicht „Tafel und Diagramm“: Automatentafel und Zustandsdiagramm heben sich
 * gegenseitig hervor; das Eingabewort wird Zeichen für Zeichen gelesen und
 * das Ausgabewort wächst mit.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, paragraph, text, type View } from './common';
import { EPS, inputWord, outputWord, runMealy, zName, type Labels, type Machine } from './model';
import { drawGraph, drawTable, drawTapes } from './parts';
import { drawTile, machineImage } from './tiles';

export interface TableState {
  machine: Machine;
  word: string;
  /** Zahl der gelesenen Zeichen. */
  pos: number;
  selected: { state: number; sym: number } | null;
  /** Ausgabewort verdeckt (Aufgaben-Links): Lesen gesperrt. */
  hidden?: boolean;
  /** Gesperrtes Lesen angetippt: Hinweis statt wortlos nichts. */
  blocked?: boolean;
}

export const machineLabels = (x: Machine, lang: 'de' | 'en'): Labels => ({ inputs: x.inputs, outputs: x.outputs, states: x.states.map((s) => s[lang]) });

/** Der aktuelle Schritt als Satz. */
export function readText(v: Pick<View, 'tr'>, s: Pick<TableState, 'machine' | 'word' | 'pos' | 'hidden' | 'blocked'>): string {
  const { machine, word, pos } = s;
  const run = runMealy(machine.m, word);
  if (!word) return v.tr('tEmpty');
  if (s.hidden && s.blocked) return v.tr('locked');
  if (pos === 0) return v.tr(s.hidden ? 'tStartHidden' : 'tStart', { z: zName(run.path[0]!) });
  const o = run.outs[pos - 1];
  const step = v.tr('tStep', {
    k: pos,
    n: word.length,
    a: zName(run.path[pos - 1]!),
    c: inputWord(word[pos - 1]!, machine.m.d.alphabet, machine.inputs),
    b: zName(run.path[pos]!),
    o: o === null || o === undefined ? EPS : machine.outputs[o]!,
  });
  return pos < word.length ? step : `${step} ${v.tr('tDone', { w: outputWord(run.outs, machine.outputs) })}`;
}

/** Ein- und Ausgabeband des Laufs. */
export function tapes(v: Pick<View, 'tr'>, machine: Machine, word: string, pos: number) {
  const run = runMealy(machine.m, word);
  return [
    { title: v.tr('in'), cells: [...word].map((c) => machine.inputs[machine.m.d.alphabet.indexOf(c)]! as string | null) },
    {
      title: v.tr('out'),
      cells: [...word].map((_, i) => {
        const o = run.outs[i];
        return i >= pos ? null : o === null || o === undefined ? EPS : machine.outputs[o]!;
      }),
    },
  ];
}

export function drawTableView(v: View, r: Rect, s: TableState): void {
  const { machine, word, pos, selected } = s;
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const labels = machineLabels(machine, v.lang);
  const run = runMealy(machine.m, word);
  const now = run.path[pos]!;
  const read = pos > 0 ? { from: run.path[pos - 1]!, sym: machine.m.d.alphabet.indexOf(word[pos - 1]!) } : null;
  const active = selected ? { from: selected.state, sym: selected.sym } : read;
  const graph = { current: now, active, pick: true };
  const tuple = [
    `Z = {${machine.m.d.states.map((_, i) => zName(i)).join(', ')}}`,
    `E = {${machine.inputs.join(', ')}}   A = {${machine.outputs.join(', ')}}`,
    v.tr('tTuple'),
  ];
  const memo = selected
    ? v.tr('tArrow', {
        z: zName(selected.state),
        c: machine.inputs[selected.sym]!,
        to: zName(machine.m.d.delta[selected.state]![selected.sym]!),
        o: (() => {
          const o = machine.m.lambda[selected.state]![selected.sym];
          return o === null || o === undefined ? EPS : machine.outputs[o]!;
        })(),
      })
    : v.tr('tMemory', { z: zName(now), s: machine.states[now]![v.lang] });
  const keys = [
    ...machine.inputs.map((c, i) => ({ id: `add${i}`, label: `+ ${c}`, aria: v.tr('tAdd', { c }) })),
    { id: 'del', label: '⌫', aria: v.tr('tDel'), disabled: !word },
  ];

  if (v.compact) {
    let y = r.y + 6;
    text(v, machine.title[v.lang], x, y + 14, { size: 15, weight: 700, maxWidth: w - 76 });
    drawTile(v, { x: x + w - 72, y, w: 72, h: 54 }, machineImage(machine.id));
    y += 21;
    y += Math.max(36, paragraph(v, machine.rule[v.lang], x, y, w - 80, { size: 12.5, maxLines: 4 })) + 4;
    y += drawTapes(v, x, y, w, tapes(v, machine, word, pos), pos, true) + 2;
    y += buttonRow(v, x, y, w, keys, 80) + 6;
    y += banner(v, x, y, w, readText(v, s), 'plain', 42) + 6;
    const bottom = r.y + r.h - 6;
    const rowH = machine.inputs.length > 2 ? 40 : 44;
    const th = 24 + machine.m.d.states.length * rowH;
    const gh = Math.max(180, Math.min(280, bottom - y - th - 58));
    drawGraph(v, { x, y, w, h: gh }, machine.m, labels, graph);
    y += gh + 6;
    y += drawTable(v, x, y, w, machine.m, labels, { current: now, selected: selected ?? (read ? { state: read.from, sym: read.sym } : null), hit: true, rowH }) + 6;
    paragraph(v, memo, x, y, w, { size: 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 17)) });
    return;
  }

  const side = 290;
  const gw = w - side - 14;
  const bottom = r.y + r.h - pad;
  const gh = r.h - 2 * pad - 62 - 56;
  drawGraph(v, { x, y: r.y + pad, w: gw, h: gh }, machine.m, labels, graph);
  let y = r.y + pad + gh + 6;
  y += drawTapes(v, x, y, gw, tapes(v, machine, word, pos), pos, true) + 2;
  banner(v, x, y, gw, readText(v, s), 'plain', bottom - y);

  const sx = x + gw + 14;
  y = r.y + pad;
  y += paragraph(v, machine.title[v.lang], sx, y, side, { size: 16, weight: 700, maxLines: 1 }) + 2;
  y += paragraph(v, machine.rule[v.lang], sx, y, side, { size: 12.5, maxLines: 3 }) + 6;
  y += buttonRow(v, sx, y, side, keys, 56) + 10;
  y += drawTable(v, sx, y, side, machine.m, labels, { current: now, selected: selected ?? (read ? { state: read.from, sym: read.sym } : null), hit: true }) + 8;
  y += paragraph(v, memo, sx, y, side, { size: 12.5, maxLines: 3 }) + 8;
  for (const line of tuple) y += paragraph(v, line, sx, y, side, { size: 12, color: v.th.muted, maxLines: 2 });
  const rest = bottom - y - 8;
  if (rest >= 50) drawTile(v, { x: sx, y: y + 8, w: side, h: Math.min(rest, 120) }, machineImage(machine.id));
}
