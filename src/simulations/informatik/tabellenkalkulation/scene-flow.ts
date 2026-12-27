/** Ansicht „Datenfluss“: Eine Formel als Diagramm verketteter Funktionen. */
import type { Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { calculate, FLOW_TABLE, sheetOf, valueText } from './data';
import { cellsOf, errorText, evaluate, failed, fnName, formulaText, parse, show, type Expr, type Parsed, type Value } from './formula';
import { drawGrid } from './grid';
import { arrow, box, centered, deepColor, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export const FLOWS = { rabatt: '=SUM(B2:B4)*0.9', versand: '=IF(SUM(B2:B4)>=30;0;4)', mittel: '=ROUND(AVERAGE(B2:B4);1)', einkauf: '=B2*C2+B3*C3' } as const;
export type FlowId = keyof typeof FLOWS | 'eigen';
export const FLOW_IDS = [...(Object.keys(FLOWS) as (keyof typeof FLOWS)[]), 'eigen'] as const;
export const MAX_LEAVES = 5;
export const MAX_DEPTH = 4;

export interface Node {
  expr: Expr;
  /** Rechenschritt (ab 1); Eingaben haben 0. */
  order: number;
  children: Node[];
  value: Value;
  /** Eingaben eines Bereichs einzeln. */
  list: Value[] | null;
  /** Höhe über den Eingaben und Lage von links (in Eingabe-Breiten). */
  level: number;
  x: number;
}
export interface FlowView {
  id: FlowId;
  parsed: Parsed;
  root: Node | null;
  nodes: readonly Node[];
  steps: number;
  step: number;
  leaves: number;
  tooBig: boolean;
  hidden: boolean;
}
export function flowView(idRaw: string, own: string, step: number, lang: Tv['lang']): Omit<FlowView, 'hidden'> {
  const id = FLOW_IDS.find((k) => k === idRaw) ?? 'rabatt';
  const parsed = id === 'eigen' ? parse(own, lang) : parse(FLOWS[id], 'de');
  if (!parsed.ok) return { id, parsed, root: null, nodes: [], steps: 0, step: 0, leaves: 0, tooBig: false };
  const cell = calculate(sheetOf(FLOW_TABLE, lang));
  const nodes: Node[] = [];
  let leaves = 0;
  let steps = 0;
  const build = (e: Expr): Node => {
    const args = e.kind === 'bin' ? [e.left, e.right] : e.kind === 'call' ? e.args : e.kind === 'neg' ? [e.arg] : [];
    const children = args.map(build);
    const node: Node = {
      expr: e,
      order: args.length ? ++steps : 0,
      children,
      value: e.kind === 'range' ? null : evaluate(e, cell),
      list: e.kind === 'range' ? cellsOf(e.from, e.to).map(([c, r]) => cell(c, r)) : null,
      level: children.length ? 1 + Math.max(...children.map((c) => c.level)) : 0,
      x: children.length ? (children[0]!.x + children.at(-1)!.x) / 2 : leaves++,
    };
    nodes.push(node);
    return node;
  };
  const root = build(parsed.expr);
  return { id, parsed, root, nodes, steps, step: Math.max(0, Math.min(steps, Math.floor(step) || 0)), leaves, tooBig: leaves > MAX_LEAVES || root.level > MAX_DEPTH };
}
/** Beschriftung eines Kastens: Funktionsname oder Rechenzeichen. */
export function nodeName(n: Node, lang: Tv['lang']): string {
  const e = n.expr;
  if (e.kind === 'call') return fnName(e.fn, lang);
  if (e.kind === 'bin') return { '*': '·', '/': lang === 'de' ? ':' : '÷', '-': '−', '>=': '≥', '<=': '≤', '<>': '≠' }[e.op as '*'] ?? e.op;
  return e.kind === 'neg' ? '−' : show(e, lang);
}
const nodeValue = (v: Tv, n: Node): string => (n.list ? n.list.map((x) => valueText(x, v.fmt, v.lang) || '–').join(' | ') : valueText(n.value, v.fmt, v.lang) || '0');
export function flowMessage(v: Tv, s: FlowView): Message {
  const { tr } = v;
  if (!s.parsed.ok) return { text: tr(`f_${s.parsed.problem}`, { w: s.parsed.word }), tone: s.parsed.problem === 'empty' ? 'info' : 'no' };
  if (s.tooBig) return { text: tr('dBig'), tone: 'no' };
  if (!s.steps) return { text: tr('dNone'), tone: 'info' };
  if (s.hidden) return { text: tr('dAsk'), tone: 'info' };
  if (!s.step) return { text: tr('dStart', { n: s.steps }), tone: 'info' };
  const n = s.nodes.find((k) => k.order === s.step)!;
  if (failed(n.value)) return { text: tr(`e_${n.value.error}`, { e: errorText(n.value.error, v.lang), z: '' }), tone: 'no' };
  const inputs = n.children.flatMap((c) => (c.list ? c.list.map((x) => valueText(x, v.fmt, v.lang) || '0') : [nodeValue(v, c)]));
  const i = inputs.length > 1 ? `${inputs.slice(0, -1).join(', ')}${tr('dAnd')}${inputs.at(-1)!}` : inputs[0]!;
  // Rechenzeichen stehen in Anführungszeichen, sonst sind sie im Satz kaum zu sehen
  const name = nodeName(n, v.lang);
  const f = n.expr.kind === 'call' ? name : v.lang === 'de' ? `„${name}“` : `“${name}”`;
  return { text: tr(s.step === s.steps ? 'dLast' : 'dStep', { f, i, x: nodeValue(v, n) }), tone: s.step === s.steps ? 'ok' : 'info' };
}
const PHOTOS: Record<FlowId, ImageKey> = { rabatt: 'preisschild', versand: 'paket', mittel: 'messbecher', einkauf: 'einkaufswagen', eigen: 'laptop' };
export function drawFlow(v: View, r: Rect, s: FlowView): void {
  const { tr } = v;
  titleRow(v, tr('dTitle'), r.w, s.steps && !s.tooBig ? tr('dCount', { k: s.step, n: s.steps }) : '');
  const bottom = footer(v, r, flowMessage(v, s));
  const wide = !v.compact;
  const w = wide ? Math.min(490, r.w * 0.65) : r.w - 16;
  panel(v, { x: 8, y: 34, w, h: 34 });
  const f = s.parsed.ok ? formulaText(s.parsed.expr, v.lang) : '=?';
  let size = wide ? 16 : 14;
  while (size > 11 && measure(v, f, size, 700, true) > w - 20) size -= 0.5;
  text(v, f, 18, 51, { size, weight: 700, mono: true, base: 'middle' });
  const side: Rect = wide ? { x: w + 24, y: 34, w: r.w - w - 32, h: bottom - 34 } : { x: 8, y: bottom - 128, w: r.w - 16, h: 128 };
  const area: Rect = { x: 8, y: 78, w, h: (wide ? bottom : side.y - 10) - 78 };
  if (s.root && !s.tooBig && s.steps) drawTree(v, area, s, s.root);
  // Die Werte, mit denen das Diagramm rechnet
  const cell = calculate(sheetOf(FLOW_TABLE, v.lang));
  const gridH = wide ? 24 + 4 * 34 : side.h;
  const gw = wide ? side.w : side.w * 0.64;
  drawGrid(
    v,
    { x: side.x, y: side.y, w: gw, h: gridH },
    {
      cols: FLOW_TABLE.cols,
      rows: FLOW_TABLE.rows,
      cell: (key) => {
        const x = cell(key.charCodeAt(0) - 65, Number(key[1]));
        return { text: valueText(x, v.fmt, v.lang), right: typeof x === 'number', bold: key.endsWith('1') };
      },
    },
  );
  const photo = PHOTOS[s.id];
  if (wide) drawTile(v, { x: side.x, y: side.y + gridH + 14, w: side.w, h: side.h - gridH - 14 }, photo, tr(`cap_${photo}`));
  else drawTile(v, { x: side.x + gw + 8, y: side.y, w: side.w - gw - 8, h: side.h }, photo);
}
function drawTree(v: View, r: Rect, s: FlowView, root: Node): void {
  const { tr } = v;
  const cw = r.w / Math.max(2, s.leaves);
  const rowsN = root.level + 2;
  const lh = r.h / rowsN;
  const bh = Math.min(46, lh * 0.66);
  const shiftX = s.leaves < 2 ? cw / 2 : 0;
  const pos = (n: Node): Rect => {
    const w = Math.min(n.order ? 150 : 128, cw * (n.order ? 1.5 : 0.94), r.w);
    const x = r.x + shiftX + (n.x + 0.5) * cw;
    return { x: Math.max(r.x, Math.min(r.x + r.w - w, x - w / 2)), y: r.y + n.level * lh, w, h: bh };
  };
  const mid = (b: Rect) => b.x + b.w / 2;
  for (const n of s.nodes)
    n.children.forEach((c, i) => {
      const from = pos(c);
      const to = pos(n);
      const on = c.order <= s.step && n.order <= s.step;
      // Eingänge nebeneinander, in der Reihenfolge der Formel
      const x = to.x + ((i + 1) * to.w) / (n.children.length + 1);
      arrow(v, [mid(from), from.y + bh + 1], [x, to.y - 3], on ? mainColor(v) : v.th.muted, n.order === s.step);
    });
  for (const n of s.nodes) {
    const b = pos(n);
    const done = n.order <= s.step;
    if (!n.order) {
      box(v, b, deepColor(v));
      const plain = n.expr.kind === 'num' || n.expr.kind === 'text';
      if (plain) centered(v, nodeName(n, v.lang), b, { size: 14, weight: 700 });
      else {
        centered(v, nodeName(n, v.lang), { ...b, h: b.h / 2 }, { size: 12, mono: true });
        centered(v, nodeValue(v, n), { ...b, y: b.y + b.h / 2 - 2, h: b.h / 2 }, { size: 14, weight: 700 });
      }
      continue;
    }
    box(v, b, warmColor(v), { active: n.order === s.step, dash: !done });
    // Einzelne Rechenzeichen wären in Textgröße kaum zu sehen
    const name = nodeName(n, v.lang);
    centered(v, name, { ...b, h: b.h / 2 }, { size: name === '·' ? 26 : name.length < 3 ? 17 : 13, weight: 700 });
    const known = done && !s.hidden;
    centered(v, known ? nodeValue(v, n) : '?', { ...b, y: b.y + b.h / 2 - 2, h: b.h / 2 }, { size: 15, weight: 700, color: known ? v.th.text : v.th.muted });
  }
  const last = pos(root);
  const y = r.y + (root.level + 1) * lh;
  arrow(v, [mid(last), last.y + bh + 1], [mid(last), y - 3], v.th.muted, false);
  text(v, tr('dResult'), mid(last), y + 14, { size: 13.5, weight: 700, align: 'center' });
}
