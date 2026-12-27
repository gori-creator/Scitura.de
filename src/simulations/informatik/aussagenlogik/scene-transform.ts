/**
 * Ansicht „Umformen“: Gesetze nebeneinander vergleichen, zwei eigene Ausdrücke
 * auf Gleichheit prüfen oder einen Ausdruck schrittweise vereinfachen.
 */
import { type Rect } from '../../../sim-core';
import { banner, box, buttonRow, card, fitSize, heading, measure, paragraph, table, text, wrap, type Cell, type View } from './common';
import { assignment, differences, format, parse, tableOf, variables, type Node, type ParseError } from './model';
import { COMPARISONS, derive, RULE_IDS, type Derivation, type RuleId } from './rules';
import { parseMessage } from './scene-table';
import { tileIfRoom } from './tiles';

export interface CompareView {
  kind: 'regel' | 'vergleich';
  rule: RuleId;
  left: string;
  right: string;
  hidden: boolean;
}

export interface Sides {
  left: Node;
  right: Node;
}

export function sidesOf(s: CompareView): Sides | ParseError {
  if (s.kind === 'regel') return COMPARISONS[s.rule];
  const a = parse(s.left);
  if (!a.ok) return a.error;
  const b = parse(s.right);
  return b.ok ? { left: a.node, right: b.node } : b.error;
}

export function verdictText(v: Pick<View, 'tr'>, sides: Sides): { equal: boolean; text: string } {
  const d = differences(sides.left, sides.right);
  const n = 1 << d.vars.length;
  if (!d.rows.length) return { equal: true, text: v.tr('eqYes', { n }) };
  const row = d.rows[0]!;
  const at = assignment(d.vars, row);
  return { equal: false, text: v.tr('eqNo', { k: d.rows.length, n, where: d.vars.map((x) => `${x} = ${at[x]}`).join(', '), l: d.left[row]!, r: d.right[row]! }) };
}

export function drawCompare(v: View, r: Rect, s: CompareView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[2]!);
  const x = c.x + 10;
  const full = c.w - 20;
  const bottom = c.y + c.h - 8;
  const wide = c.w >= 600 && !v.compact;
  let y = c.y + 8;
  if (s.kind === 'regel') {
    const chips = RULE_IDS.map((id) => ({ id: `rl-${id}`, label: v.tr(`rl_${id}`), active: s.rule === id }));
    y += buttonRow(v, x, y, full, chips, wide ? 4 : 2, wide ? 34 : 44) + 8;
  }
  const sides = sidesOf(s);
  if ('code' in sides) {
    y += banner(v, x, y, full, parseMessage(v, sides), 'warn', 120) + 8;
    paragraph(v, v.tr('exprHelp'), x, y, full, { size: 13, color: v.th.muted, maxLines: 6 });
    return;
  }
  const tw = wide ? Math.round(full * 0.56) : full;
  const d = differences(sides.left, sides.right);
  const rows = 1 << d.vars.length;
  for (const [name, node, label] of [
    ['L', sides.left, v.tr('left')],
    ['R', sides.right, v.tr('right')],
  ] as const) {
    const s2 = `${name} = ${format(node)}`;
    const size = fitSize(v, s2, tw - 70, 17, 700, true);
    text(v, s2, x, y + 17, { size, weight: 700, mono: true });
    if (wide) text(v, label, x + measure(v, s2, size, 700, true) + 12, y + 17, { size: 12, color: v.th.muted });
    y += 24;
  }
  y += 4;
  const body: Cell[][] = Array.from({ length: rows }, (_, row) => {
    const a = assignment(d.vars, row);
    const differs = !s.hidden && d.rows.includes(row);
    const cell = (val: 0 | 1): Cell => (s.hidden ? { text: '?' } : { text: String(val), value: val, mark: differs ? 'diff' : null });
    return [...d.vars.map((n): Cell => ({ text: String(a[n]) })), cell(d.left[row]!), cell(d.right[row]!)];
  });
  const spec = { head: [...d.vars, 'L', 'R'], rows: body, split: d.vars.length };
  const verdict = verdictText(v, sides);
  const why = s.kind === 'regel' ? v.tr(`why_${s.rule}`) : v.tr('whyOwn');
  if (wide) {
    table(v, { x, y, w: tw, h: bottom - y }, spec, 50, 70);
    const lx = x + tw + 16;
    const lw = full - tw - 16;
    let ly = y - 52;
    ly += banner(v, lx, ly, lw, s.hidden ? v.tr('hidResult') : verdict.text, s.hidden ? 'plain' : verdict.equal ? 'ok' : 'no', 140) + 10;
    if (!s.hidden) ly += paragraph(v, why, lx, ly, lw, { size: 13.5, maxLines: 9 }) + 10;
    tileIfRoom(v, { x: lx, y: ly, w: lw, h: bottom - ly }, 'drehkreuz', '', 210);
    return;
  }
  const th = table(v, { x, y, w: tw, h: Math.min((rows + 1) * 28, bottom - y - 130) }, spec, 30, 70);
  y += th + 10;
  y += banner(v, x, y, full, s.hidden ? v.tr('hidResult') : verdict.text, s.hidden ? 'plain' : verdict.equal ? 'ok' : 'no', 100) + 8;
  if (!s.hidden && bottom - y > 20) y += paragraph(v, why, x, y, full, { size: 13, maxLines: Math.floor((bottom - y) / 18) }) + 8;
  tileIfRoom(v, { x, y, w: full, h: bottom - y }, 'drehkreuz', '', 150);
}

/* ------------------------ Schrittweise vereinfachen ------------------- */

export interface StepsView {
  source: string;
  k: number;
  hidden: boolean;
  /** Weitergehen war gesperrt, weil die Lösung verdeckt ist. */
  blocked?: boolean;
}

export type StepsData = Derivation[] | ParseError;

export function stepsData(source: string): StepsData {
  const p = parse(source);
  return p.ok ? derive(p.node) : p.error;
}

export function derivationSentence(v: Pick<View, 'tr'>, list: readonly Derivation[], k: number): string {
  const at = Math.min(k, list.length - 1);
  const step = list[at]!;
  if (!step.law) return v.tr(list.length === 1 ? 'simplest' : 'startExpr', { e: step.text });
  return `${v.tr(`law_${step.law}`)}: ${step.text}`;
}

export function drawSteps(v: View, r: Rect, s: StepsView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[2]!);
  const x = c.x + 10;
  const full = c.w - 20;
  const bottom = c.y + c.h - 8;
  const wide = c.w >= 600 && !v.compact;
  let y = c.y + 8;
  const list = stepsData(s.source);
  if (!Array.isArray(list)) {
    y += banner(v, x, y, full, parseMessage(v, list), 'warn', 120) + 8;
    paragraph(v, v.tr('exprHelp'), x, y, full, { size: 13, color: v.th.muted, maxLines: 6 });
    return;
  }
  const lw = wide ? Math.round(full * 0.58) : full;
  heading(v, v.tr('stepsHead'), x, y);
  y += 20;
  const k = s.hidden ? 0 : Math.min(s.k, list.length - 1);
  const vars = variables(list[0]!.node);
  const rows = 1 << vars.length;
  const tableH = (rows + 1) * (v.compact ? 20 : 26);
  const rowH = 44;
  const listBottom = wide ? bottom - 70 : bottom - tableH - 80;
  const room = Math.max(1, Math.floor((listBottom - y) / rowH));
  const from = Math.max(0, k + 1 - room);
  list.slice(from, k + 1).forEach((st, i) => {
    const n = from + i;
    const top = y + i * rowH;
    const cur = n === k;
    box(v, { x, y: top + 2, w: lw, h: rowH - 4 }, cur ? { color: v.th.series[0]!, fill: 0.14, line: 2.5 } : {});
    const law = st.law ? `${n}. ${v.tr(`law_${st.law}`)}` : v.tr('startLine');
    text(v, law, x + 9, top + 17, { size: fitSize(v, law, lw - 16, 12, 400), color: v.th.muted });
    const size = fitSize(v, st.text, lw - 18, 15.5, 700, true);
    const lines = wrap(v, st.text, lw - 18, size, 700, true);
    text(v, lines.length > 1 ? `${lines[0]} …` : st.text, x + 9, top + 35, { size, weight: 700, mono: true });
  });
  let ly = y + (k + 1 - from) * rowH + 8;
  const done = !s.hidden && k === list.length - 1;
  const note = s.hidden ? v.tr(s.blocked ? 'locked' : 'hidSteps') : list.length === 1 ? v.tr('simplest', { e: list[0]!.text }) : done ? v.tr('simpleDone', { a: list[0]!.text, b: list[k]!.text }) : v.tr('pressStep');
  ly += banner(v, x, ly, lw, note, done ? 'ok' : 'plain', 76) + 8;

  const now = tableOf(list[k]!.node, vars);
  const start = tableOf(list[0]!.node, vars);
  const body: Cell[][] = start.map((val, row) => {
    const a = assignment(vars, row);
    return [...vars.map((n): Cell => ({ text: String(a[n]) })), { text: String(val), value: val }, { text: String(now[row]), value: now[row] }];
  });
  const spec = { head: [...vars, v.tr('startCol'), v.tr('nowCol')], rows: body, split: vars.length };
  if (wide) {
    const tx = x + lw + 16;
    const tw = full - lw - 16;
    let ty = c.y + 8;
    heading(v, v.tr('sameTable'), tx, ty);
    ty += 22;
    ty += table(v, { x: tx, y: ty, w: tw, h: bottom - ty }, spec, 42, 60) + 10;
    tileIfRoom(v, { x: tx, y: ty, w: tw, h: bottom - ty }, 'waage', '', 190);
    return;
  }
  if (bottom - ly >= (rows + 1) * 17) ly += table(v, { x, y: ly, w: full, h: Math.min(tableH, bottom - ly) }, spec, 24, 60) + 8;
  tileIfRoom(v, { x, y: ly, w: full, h: bottom - ly }, 'waage', '', 140);
}
