/**
 * Ansicht „Bedingungen im Programm“: Programmzeilen, einstellbare Werte, die
 * Auswertung Schritt für Schritt mit Rangfolge und Kurzschluss.
 */
import { type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { formatCond, parseCond, runCond, showValue, truthy, type CondError, type CondRun, type CondStep, type CNode } from './cond';
import { banner, box, card, chip, fitSize, heading, measure, paragraph, text, wrap, type View } from './common';
import { envOf, type CondScene } from './scenarios';
import { tileIfRoom } from './tiles';

export interface CondView {
  scene: CondScene;
  /** Eigene Bedingung aus dem Link; leer = die der Szene. */
  source: string;
  values: number[];
  k: number;
  hidden: boolean;
  /** Weitergehen war gesperrt, weil die Lösung verdeckt ist. */
  blocked?: boolean;
}

export type CondData = { source: string; node: CNode; run: CondRun } | { source: string; error: CondError };

export function condData(s: Pick<CondView, 'scene' | 'source' | 'values'>): CondData {
  const source = s.source.trim() || s.scene.cond;
  const p = parseCond(source, s.scene.vars.map((x) => x.name));
  return p.ok ? { source, node: p.node, run: runCond(p.node, envOf(s.scene, s.values)) } : { source, error: p.error };
}

export const condMessage = (v: Pick<View, 'tr'>, e: CondError, scene: CondScene): string => v.tr(`ce_${e.code}`, { w: e.what, names: scene.vars.map((x) => x.name).join(', ') });

/** Ein Satz zum Schritt `i` (auch für Bildschirmleser). */
export function stepText(v: Pick<View, 'tr'>, step: CondStep): string {
  if (step.kind === 'skip') return v.tr('stSkip', { s: step.source });
  if (step.kind === 'error') return v.tr('stError', { s: step.source });
  const value = showValue(step.value!);
  if (step.kind === 'value') return v.tr(truthy(step.value!) ? 'stValueT' : 'stValueF', { s: step.source, v: value });
  return `${step.filled} → ${value}`;
}

export function resultSentence(v: Pick<View, 'tr'>, s: CondView, run: CondRun): string {
  if (run.result === null) return v.tr('rError');
  const yes = truthy(run.result);
  const shown = typeof run.result === 'boolean' ? showValue(run.result) : v.tr(yes ? 'rCountsT' : 'rCountsF', { v: run.result });
  const then = s.scene.loop ? v.tr(yes ? 'rLoop' : 'rLoopEnd') : v.tr(yes ? 'rThen' : s.scene.other ? 'rElse' : 'rNothing');
  return `${v.tr('rValue', { v: shown })} ${then}`;
}

/** Bedingung auf mehrere Zeilen verteilt, wenn sie zu lang für die Breite ist. */
export function codeLines(source: string, scene: CondScene, max: number): { lines: string[]; thenAt: number; elseAt: number } {
  const word = scene.loop ? 'while' : 'if';
  let head: string[] = [`${word} ${source}:`];
  if (head[0]!.length > max) {
    // In Klammern darf eine Zeile in Python umbrochen werden
    const words = source.split(' ');
    head = [];
    let line = `${word} (`;
    for (const w of words) {
      if (!line.endsWith('(') && line.length + w.length + 3 > max) {
        head.push(line.trimEnd());
        line = '        ';
      }
      line += `${w} `;
    }
    head.push(`${line.trimEnd()}):`);
  }
  const lines = [...head, `    ${scene.then}`];
  if (scene.other) lines.push('else:', `    ${scene.other}`);
  return { lines, thenAt: head.length, elseAt: scene.other ? head.length + 2 : -1 };
}

function steppers(v: View, x: number, y: number, w: number, s: CondView): number {
  const h = v.compact ? 44 : 34;
  s.scene.vars.forEach((va, i) => {
    const top = y + i * (h + 5);
    const value = s.values[i]!;
    const nameW = Math.min(140, w * 0.4);
    text(v, va.name, x, top + h / 2, { size: fitSize(v, va.name, nameW - 6, 14, 700, true), weight: 700, mono: true, base: 'middle' });
    const rw = Math.min(200, w - nameW);
    const rx = x + nameW;
    if (va.kind === 'bool') {
      chip(v, { x: rx, y: top, w: rw, h }, { id: `flip${i}`, label: showValue(value === 1), aria: `${va.name} = ${showValue(value === 1)}`, active: value === 1 });
      return;
    }
    chip(v, { x: rx, y: top, w: 44, h }, { id: `dec${i}`, label: '−', aria: v.tr('decAria', { n: va.name, v: value }), disabled: value <= va.min }, 18);
    box(v, { x: rx + 49, y: top, w: rw - 98, h }, {});
    text(v, String(value), rx + rw / 2, top + h / 2, { size: 16, weight: 700, mono: true, align: 'center', base: 'middle' });
    chip(v, { x: rx + rw - 44, y: top, w: 44, h }, { id: `inc${i}`, label: '+', aria: v.tr('incAria', { n: va.name, v: value }), disabled: value >= va.max }, 18);
  });
  return s.scene.vars.length * (h + 5);
}

function stepList(v: View, r: Rect, s: CondView, run: CondRun): void {
  const rowH = Math.max(36, Math.min(46, r.h / Math.max(1, run.steps.length)));
  const k = Math.min(s.k, run.steps.length);
  const room = Math.max(1, Math.floor(r.h / rowH));
  const from = Math.max(0, Math.min(k - room, run.steps.length - room));
  if (s.hidden) {
    paragraph(v, v.tr(s.blocked ? 'locked' : 'hidSteps'), r.x, r.y, r.w, { size: 13.5, color: v.th.muted, maxLines: 3 });
    return;
  }
  if (!k) {
    paragraph(v, v.tr('pressStep'), r.x, r.y, r.w, { size: 13.5, color: v.th.muted, maxLines: 3 });
    return;
  }
  run.steps.slice(from, Math.min(k, from + room)).forEach((st, i) => {
    const n = from + i;
    const y = r.y + i * rowH;
    const current = n === k - 1;
    const skip = st.kind === 'skip';
    const yes = st.value !== null && truthy(st.value);
    const col = st.kind === 'error' ? v.th.series[1]! : skip ? v.th.muted : yes ? v.th.series[2]! : v.th.series[1]!;
    box(v, { x: r.x, y: y + 2, w: r.w, h: rowH - 4 }, { color: col, fill: current ? 0.2 : 0.06, line: current ? 2.5 : 1, dash: skip, radius: 7 });
    text(v, String(n + 1), r.x + 14, y + rowH / 2, { size: 12.5, color: v.th.muted, align: 'center', base: 'middle' });
    const right = skip ? v.tr('skipped') : st.kind === 'error' ? v.tr('errShort') : `→ ${showValue(st.value!)}`;
    const rw = measure(v, right, 13.5, 700, true);
    const left = skip || st.kind === 'error' || st.kind === 'value' ? st.source : st.filled;
    const size = fitSize(v, left, r.w - rw - 48, 13.5, 400, true);
    const lines = wrap(v, left, r.w - rw - 48, size, 400, true);
    text(v, lines.length > 1 ? `${lines[0]} …` : left, r.x + 28, y + rowH / 2, { size, mono: true, base: 'middle', color: skip ? v.th.muted : v.th.text });
    text(v, right, r.x + r.w - 8, y + rowH / 2, { size: 13.5, weight: 700, mono: true, align: 'right', base: 'middle' });
  });
}

export function drawCond(v: View, r: Rect, s: CondView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[3]!);
  const x = c.x + 10;
  const full = c.w - 20;
  const bottom = c.y + c.h - 8;
  const wide = c.w >= 600 && !v.compact;
  const lw = wide ? Math.round(full * 0.48) : full;
  let y = c.y + 8;
  const data = condData(s);
  const done = 'run' in data && !s.hidden && s.k >= data.run.steps.length;

  text(v, s.scene.title[v.lang], x, y + 14, { size: 15, weight: 700 });
  y += 24;
  const size = 13.5;
  const chW = measure(v, 'x', size, 400, true);
  const code = codeLines(data.source, s.scene, Math.max(20, Math.floor((lw - 44) / chW)));
  const lineH = 19;
  const h = code.lines.length * lineH + 20;
  let active = -1;
  if (done && 'run' in data && data.run.result !== null) active = truthy(data.run.result) ? code.thenAt : code.elseAt;
  drawCodePanel(v.g, v.th, { x, y, w: lw, h, lines: code.lines, active, size, numbers: !v.compact });
  y += h + 8;
  heading(v, v.tr('valuesHead'), x, y);
  y += 20;
  y += steppers(v, x, y, lw, s) + 6;

  let rx = x;
  let rw = full;
  let ry = y;
  if (wide) {
    // links unten Hinweis und Bild, rechts die Auswertung
    // Der Hinweis zur Szene nennt oft die Auflösung; verdeckt entfällt er
    if (!s.hidden) y += paragraph(v, s.scene.note[v.lang], x, y, lw, { size: 13, color: v.th.muted, maxLines: 5 }) + 8;
    tileIfRoom(v, { x, y, w: lw, h: bottom - y }, s.scene.image, '', 190);
    rx = x + lw + 14;
    rw = full - lw - 14;
    ry = c.y + 8;
  }
  if ('error' in data) {
    ry += banner(v, rx, ry, rw, condMessage(v, data.error, s.scene), 'warn', 120) + 8;
    paragraph(v, v.tr('condHelp'), rx, ry, rw, { size: 13, color: v.th.muted, maxLines: 6 });
    return;
  }
  heading(v, v.tr('readAs'), rx, ry);
  ry += 18;
  ry += paragraph(v, formatCond(data.node, true), rx, ry, rw, { size: 13.5, weight: 700, mono: true, maxLines: 3 }) + 6;
  const result = done ? resultSentence(v, s, data.run) : '';
  const resH = result ? (wide ? 64 : 74) : 0;
  const noteH = wide ? 0 : 56;
  const listH = Math.max(36, Math.min(data.run.steps.length * (wide ? 46 : 36), bottom - ry - resH - noteH));
  stepList(v, { x: rx, y: ry, w: rw, h: listH }, s, data.run);
  ry += listH + 6;
  if (result) ry += banner(v, rx, ry, rw, result, data.run.result === null ? 'warn' : truthy(data.run.result) ? 'ok' : 'no', 90) + 8;
  if (wide) return;
  if (!s.hidden && bottom - ry > 30) ry += paragraph(v, s.scene.note[v.lang], rx, ry, rw, { size: 12.5, color: v.th.muted, maxLines: Math.min(4, Math.floor((bottom - ry) / 17)) }) + 6;
  tileIfRoom(v, { x, y: ry, w: full, h: bottom - ry }, s.scene.image, '', 150);
}
