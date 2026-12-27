/**
 * Ansicht „Beispiele verstehen“: Was tut jeder Zustand, wie sieht der ganze
 * Lauf als Band-Zeit-Bild aus und was kommt bei anderen Wörtern heraus?
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import type { Example } from './machines';
import { columns, ruleText, show, showTape, simulate, stateName, type Machine, type Result, type Run } from './model';
import { SAMPLES } from './scene-run';
import { drawHistory, drawTable } from './tape';
import { drawTile } from './tiles';

export interface LearnView {
  m: Machine;
  example: Example | null;
  word: string;
  run: Run;
  /** Ausgewählter Zustand. */
  state: number;
  limit: number;
  /** Ergebnisse verdecken (Aufgaben-Links). */
  hidden: boolean;
}

/** „1 Schritt“ oder „5 Schritte“, „1 Eins“ oder „4 Einsen“ („?“, solange verdeckt). */
export const stepsText = (v: Pick<View, 'tr'>, n: number | '?'): string => v.tr(n === 1 ? 'oneStep' : 'nSteps', { n });
export const onesText = (v: Pick<View, 'tr'>, n: number | '?'): string => v.tr(n === 1 ? 'oneOne' : 'nOnes', { n });

/** Kurzes Ergebnis eines Laufs. */
export function outcome(v: Pick<View, 'tr'>, example: Pick<Example, 'kind'> | null, r: Result): { text: string; ok: boolean | null } {
  if (!r.halted) return { text: v.tr('resLimit', { k: r.count }), ok: null };
  if (example?.kind === 'compute' && r.accepted) return { text: v.tr('resTape', { t: showTape(r.last.tape) }), ok: true };
  return { text: v.tr(r.accepted ? 'resAccept' : 'resReject'), ok: r.accepted };
}

/** Regeln eines Zustands als Zeilen „a → X R q1“. */
export function rulesOf(v: Pick<View, 'tr'>, m: Machine, q: number): string[] {
  const list = columns(m).flatMap((s, i) => (m.rules[q]![i] ? [`${show(s)} → ${ruleText(m, m.rules[q]![i]!)}`] : []));
  return list.length ? list : [v.tr('noRule')];
}

/** Liste der Zustände mit ihrer Aufgabe (verdeckt mit ihren Regeln); gibt die Höhe zurück. */
function roles(v: View, x: number, y: number, w: number, h: number, s: LearnView): number {
  const g = v.g;
  const n = s.m.rules.length;
  const textW = w - 44;
  let size = v.compact ? 12.5 : 13;
  const lines = () => s.m.rules.map((_, q) => wrap(v, s.example && !s.hidden ? s.example.roles[q]![v.lang] : rulesOf(v, s.m, q).join(',  '), textW, size).slice(0, 2));
  let all = lines();
  const height = () => all.reduce((sum, l) => sum + Math.max(v.compact ? 24 : 28, l.length * size * 1.3 + 8), 0) + (n - 1) * 3;
  while (height() > h && size > 11) {
    size -= 0.5;
    all = lines();
  }
  let cy = y;
  all.forEach((l, q) => {
    const rh = Math.max(v.compact ? 24 : 28, l.length * size * 1.3 + 8);
    const active = q === s.state;
    g.save();
    roundRect(g, x, cy, w, rh, 7);
    g.fillStyle = active ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    if (active) {
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    text(v, stateName(s.m, q) + (s.m.ends.includes(q) ? '*' : ''), x + 8, cy + rh / 2, { size: 13, weight: 700, mono: true, base: 'middle' });
    l.forEach((ln, i) => text(v, ln, x + 40, cy + rh / 2 + (i - (l.length - 1) / 2) * size * 1.3, { size, base: 'middle' }));
    v.hit(`st${q}`, { x, y: cy, w, h: rh }, `${stateName(s.m, q)}: ${l.join(' ')}`);
    cy += rh + 3;
  });
  return cy - y;
}

/** Beispielwörter mit Ergebnis. */
function words(v: View, x: number, y: number, w: number, h: number, s: LearnView): void {
  const list = s.example ? SAMPLES[s.example.id] : [s.word];
  const rh = v.compact ? 44 : 30;
  const gap = 4;
  const cols = v.compact ? 2 : Math.max(1, Math.floor(w / 190));
  const bw = (w - gap * (cols - 1)) / cols;
  const rows = Math.max(1, Math.floor((h + gap) / (rh + gap)));
  list.slice(0, rows * cols).forEach((word, i) => {
    const r: Rect = { x: x + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (rh + gap), w: bw, h: rh };
    const res = simulate(s.m, word, s.limit);
    const out = outcome(v, s.example, res);
    const label = `${word || 'ε'}: ${s.hidden ? '?' : out.text}`;
    chip(v, r, '', { active: word === s.word });
    const mark = s.hidden || out.ok === null ? '' : out.ok ? '✓ ' : '✗ ';
    let size = 13;
    while (size > 11 && wrap(v, mark + label, bw - 12, size, 600).length > 1) size -= 0.5;
    wrap(v, mark + label, bw - 12, size, 600)
      .slice(0, 2)
      .forEach((ln, k, a) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (a.length - 1) / 2) * 14, { size, weight: 600, align: 'center', base: 'middle' }));
    v.hit(`smp${word}`, r, v.tr('sample', { w: word || v.tr('emptyWord') }));
  });
}

export function drawLearn(v: View, r: Rect, s: LearnView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const title = s.example ? s.example.title[v.lang] : v.tr('ownMachine');
  const task = s.example ? s.example.task[v.lang] : v.tr('ownTask');
  const history = s.run.steps.map((st) => st.state);
  const out = outcome(v, s.example, s.run.result);
  const summary = `${s.word || 'ε'}: ${stepsText(v, s.run.result.count)}, ${s.hidden ? '?' : out.text}`;
  const rules = `${stateName(s.m, s.state)}: ${rulesOf(v, s.m, s.state).join(',   ')}`;

  if (v.compact) {
    let y = r.y + 4;
    text(v, title, x, y + 15, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, task, x, y, w, { size: 13, maxLines: 2 }) + 4;
    y += roles(v, x, y, w, 236, s) + 2;
    y += paragraph(v, rules, x, y, w, { size: 12.5, mono: true, maxLines: 3 }) + 6;
    const wordsH = 92;
    const hh = Math.max(90, r.y + r.h - y - wordsH - 28);
    text(v, summary, x, y + 12, { size: 13, weight: 700 });
    y += 18;
    drawHistory(v, { x, y, w, h: hh }, history, history.length - 1);
    y += hh + 6;
    words(v, x, y, w, r.y + r.h - 4 - y, s);
    return;
  }

  const left = Math.round(w * 0.46);
  let y = r.y + pad;
  text(v, title, x, y + 16, { size: 17, weight: 700 });
  y += 22;
  y += paragraph(v, task, x, y, left, { size: 13, maxLines: 3 }) + 6;
  heading(v, v.tr('rolesTitle'), x, y + 11);
  y += 17;
  y += roles(v, x, y, left, Math.min(250, r.y + r.h - pad - y - 66), s) + 4;
  const tableRoom = r.y + r.h - pad - y - 30;
  const rowH = Math.min(30, (tableRoom - 22) / s.m.rules.length);
  if (rowH >= 19) y += drawTable(v, x, y, left, s.m, { row: s.state, rowH, stateHits: false }) + 6;
  else y += paragraph(v, rules, x, y, left, { size: 12.5, mono: true, maxLines: 3 }) + 6;
  const note = r.y + r.h - pad - y;
  if (note >= 30) paragraph(v, v.tr('modelNote'), x, y, left, { size: 12.5, color: v.th.muted, maxLines: 2 });

  const sx = x + left + 14;
  const sw = w - left - 14;
  let sy = r.y + pad;
  text(v, summary, sx, sy + 14, { size: 14, weight: 700 });
  sy += 22;
  heading(v, v.tr('historyTitle'), sx, sy + 11);
  sy += 17;
  const wordsH = 92;
  const hh = r.y + r.h - pad - sy - wordsH - 26;
  const withTile = sw >= 380;
  const hw = withTile ? sw - 128 : sw;
  drawHistory(v, { x: sx, y: sy, w: hw, h: hh }, history, history.length - 1);
  if (withTile) {
    drawTile(v, { x: sx + hw + 8, y: sy, w: 120, h: 100 }, s.example?.id ?? 'rolle');
    drawTile(v, { x: sx + hw + 8, y: sy + 108, w: 120, h: Math.min(96, hh - 108) }, 'stift');
  }
  sy += hh + 8;
  heading(v, v.tr('wordsTitle'), sx, sy + 11);
  sy += 17;
  words(v, sx, sy, sw, r.y + r.h - pad - sy, s);
}
