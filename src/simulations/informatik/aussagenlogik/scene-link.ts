/**
 * Ansicht „Verknüpfungen“: zwei Aussagen aus dem Alltag umschalten, eine
 * Verknüpfung wählen, Ergebnis als Satz und als Zeile der Wahrheitstafel.
 */
import { type Rect } from '../../../sim-core';
import { banner, box, buttonRow, card, fitSize, paragraph, table, text, wrap, type Cell, type View } from './common';
import { apply, OP_IDS, OP_SYMBOL, OP_WORD, type OpId, type Scene } from './scenarios';
import type { Bit } from './model';
import { ruleText } from './tasks';
import { tileIfRoom } from './tiles';

export interface LinkView {
  scene: Scene;
  op: OpId;
  a: Bit;
  b: Bit;
  symbols: boolean;
  hidden: boolean;
}

export const linkValue = (s: LinkView): Bit => apply(s.op, s.a, s.b);

/** Erklärung zur aktuellen Belegung; hier werden die typischen Irrtümer benannt. */
export function linkNote(v: Pick<View, 'tr'>, s: LinkView): string {
  if (s.op === 'und') return v.tr('nAnd');
  if (s.op === 'oder') return v.tr(s.a && s.b ? 'nOrBoth' : 'nOr');
  if (s.op === 'xoder') return v.tr(s.a && s.b ? 'nXorBoth' : 'nXor');
  if (s.op === 'nicht') return v.tr('nNot');
  return v.tr(s.a && !s.b ? 'nIfBroken' : !s.a && s.b ? 'nIfConverse' : !s.a ? 'nIfFalse' : 'nIfTrue');
}

/** Überschrift der Ergebnisspalte, ohne Symbole in Worten. */
export function columnHead(v: Pick<View, 'tr'>, op: OpId, symbols: boolean, converse = false): string {
  if (converse) return symbols ? 'B → A' : v.tr('hIfBA');
  if (symbols) return OP_SYMBOL[op];
  return v.tr(op === 'und' ? 'hAnd' : op === 'oder' ? 'hOr' : op === 'xoder' ? 'hXor' : op === 'nicht' ? 'hNot' : 'hIfAB');
}

/** Zweite Vergleichsspalte: die Verknüpfung, mit der man die gewählte leicht verwechselt. */
export function rival(op: OpId): { op: OpId; converse: boolean } | null {
  if (op === 'oder') return { op: 'xoder', converse: false };
  if (op === 'xoder') return { op: 'oder', converse: false };
  if (op === 'wenn') return { op: 'wenn', converse: true };
  return null;
}

const WORD = ['w0', 'w1'] as const;

function truthRows(v: View, r: Rect, s: LinkView, maxRow: number): number {
  const unary = s.op === 'nicht';
  const other = rival(s.op);
  const combos: [Bit, Bit][] = unary
    ? [
        [0, 0],
        [1, 0],
      ]
    : [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ];
  const cell = (val: Bit, result: boolean): Cell => (result && s.hidden ? { text: '?' } : { text: v.tr(WORD[val]), value: val });
  const head = ['A', ...(unary ? [] : ['B']), columnHead(v, s.op, s.symbols), ...(other ? [columnHead(v, other.op, s.symbols, other.converse)] : [])];
  return table(
    v,
    r,
    {
      head,
      split: unary ? 1 : 2,
      widths: head.map((_, i) => (i < (unary ? 1 : 2) ? 1 : 1.9)),
      current: unary ? s.a : s.a * 2 + s.b,
      rows: combos.map(([a, b]) => [cell(a, false), ...(unary ? [] : [cell(b, false)]), cell(apply(s.op, a, b), true), ...(other ? [cell(other.converse ? apply(other.op, b, a) : apply(other.op, a, b), true)] : [])]),
      rowHit: (j) => ({ id: `row${combos[j]![0]}${unary ? s.b : combos[j]![1]}`, label: `${v.tr('rowAria')} A ${v.tr(WORD[combos[j]![0]])}${unary ? '' : `, B ${v.tr(WORD[combos[j]![1]])}`}` }),
    },
    maxRow,
    100,
  );
}

function statement(v: View, r: Rect, name: 'A' | 'B', value: Bit, sentence: string, unused: boolean): void {
  const col = value ? v.th.series[2]! : v.th.series[1]!;
  box(v, r, unused ? {} : { color: col, fill: v.th.dark ? 0.2 : 0.1, line: 2 });
  text(v, name, r.x + 15, r.y + r.h / 2, { size: 18, weight: 700, align: 'center', base: 'middle' });
  const tag = v.tr(WORD[value]);
  const tagW = 56;
  const w = r.w - 30 - tagW - 8;
  let size = 14.5;
  let lines = wrap(v, sentence, w, size);
  while (lines.length > 2 && size > 12) lines = wrap(v, sentence, w, (size -= 0.5));
  lines.slice(0, 2).forEach((ln, i) => text(v, ln, r.x + 30, r.y + r.h / 2 + (i - (Math.min(2, lines.length) - 1) / 2) * (size + 3), { size, base: 'middle' }));
  box(v, { x: r.x + r.w - tagW - 4, y: r.y + r.h / 2 - 13, w: tagW, h: 26 }, { color: col, fill: 0.2, dash: !value });
  text(v, tag, r.x + r.w - tagW / 2 - 4, r.y + r.h / 2, { size: fitSize(v, tag, tagW - 6, 13.5, 700), weight: 700, align: 'center', base: 'middle' });
  v.hit(name === 'A' ? 'tga' : 'tgb', r, `${name}: ${sentence} ${tag}. ${v.tr('toggleAria')}`);
}

function resultText(v: View, s: LinkView): string {
  if (s.hidden) return v.tr('hidResult');
  const val = linkValue(s);
  return `${v.tr(val ? 'resTrue' : 'resFalse')} ${(val ? s.scene.yes : s.scene.no)[v.lang]}`;
}

export function drawLink(v: View, r: Rect, s: LinkView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[0]!);
  const wide = c.w >= 600 && !v.compact;
  const x = c.x + 10;
  const full = c.w - 20;
  const ops = OP_IDS.map((op) => ({ id: `op-${op}`, label: OP_WORD[op][v.lang], active: s.op === op }));
  const unary = s.op === 'nicht';
  const rule = ruleText(s.scene, s.op)[v.lang];
  // Die Begründung zur Szene verrät das Ergebnis und entfällt, solange es verdeckt ist
  const fit = s.hidden ? '' : s.op === s.scene.op ? v.tr('fits', { why: s.scene.why[v.lang] }) : v.tr('fitsNot', { op: OP_WORD[s.scene.op][v.lang], why: s.scene.why[v.lang] });
  const bottom = c.y + c.h - 8;
  if (wide) {
    let y = c.y + 8;
    y += buttonRow(v, x, y, full, ops, 5, 34) + 10;
    const lw = Math.round(full * 0.47);
    const rx = x + lw + 14;
    const rw = full - lw - 14;
    let ly = y;
    ly += paragraph(v, `${v.tr('ruleHead')} ${rule}`, x, ly, lw, { size: 14.5, weight: 600, maxLines: 4 }) + 8;
    statement(v, { x, y: ly, w: lw, h: 52 }, 'A', s.a, s.scene.a[s.a ? 0 : 1][v.lang], false);
    ly += 58;
    statement(v, { x, y: ly, w: lw, h: 52 }, 'B', s.b, s.scene.b[s.b ? 0 : 1][v.lang], unary);
    ly += 60;
    ly += banner(v, x, ly, lw, resultText(v, s), s.hidden ? 'plain' : linkValue(s) ? 'ok' : 'no', 80) + 8;
    tileIfRoom(v, { x, y: ly, w: lw, h: bottom - ly }, s.scene.image, s.scene.title[v.lang], 240);
    let ry = y;
    ry += truthRows(v, { x: rx, y: ry, w: rw, h: 240 }, s, 46) + 14;
    ry += paragraph(v, s.hidden ? v.tr('thinkFirst') : linkNote(v, s), rx, ry, rw, { size: 13.5, weight: 600, maxLines: 5 }) + 8;
    if (fit) paragraph(v, fit, rx, ry, rw, { size: 13, color: v.th.muted, maxLines: Math.floor((bottom - ry) / 18) });
    return;
  }
  let y = c.y + 8;
  y += buttonRow(v, x, y, full, ops.slice(0, 3), 3, 44) + 5;
  y += buttonRow(v, x, y, full, ops.slice(3), 2, 44) + 8;
  y += paragraph(v, `${v.tr('ruleHead')} ${rule}`, x, y, full, { size: 13.5, weight: 600, maxLines: 4 }) + 6;
  statement(v, { x, y, w: full, h: 48 }, 'A', s.a, s.scene.a[s.a ? 0 : 1][v.lang], false);
  y += 53;
  statement(v, { x, y, w: full, h: 48 }, 'B', s.b, s.scene.b[s.b ? 0 : 1][v.lang], unary);
  y += 55;
  y += banner(v, x, y, full, resultText(v, s), s.hidden ? 'plain' : linkValue(s) ? 'ok' : 'no', 70) + 8;
  const space = bottom - y;
  y += truthRows(v, { x, y, w: full, h: Math.min(160, Math.max(120, space - 130)) }, s, 30) + 8;
  if (!s.hidden) y += paragraph(v, linkNote(v, s), x, y, full, { size: 12.5, weight: 600, maxLines: 5 }) + 6;
  if (bottom - y > 40) y += paragraph(v, fit, x, y, full, { size: 12.5, color: v.th.muted, maxLines: Math.min(3, Math.floor((bottom - y) / 17)) }) + 6;
  tileIfRoom(v, { x, y, w: full, h: bottom - y }, s.scene.image, s.scene.title[v.lang], 150);
}
