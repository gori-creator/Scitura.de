/**
 * Ansicht „Pivot und schlechtester Fall“: die Form des Baums der Teile für
 * größere Eingaben und alle Pivot-Regeln im Vergleich.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bestDepth, bestQuick, pairs, PIVOT_RULES, quickShape, type InputKind, type PivotRule, type QuickShape } from '../../../sim-core/info';
import { heading, text, type View } from './common';

import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface PivotState {
  kind: InputKind;
  rule: PivotRule;
  n: number;
  input: readonly number[];
  shape: QuickShape;
  /** Ergebnis je Pivot-Regel. */
  all: Record<PivotRule, { cmp: number; depth: number }>;
  hidden: boolean;
}
export function pivotState(kind: InputKind, rule: PivotRule, n: number, input: readonly number[], hidden: boolean): PivotState {
  const shapes = Object.fromEntries(PIVOT_RULES.map((r) => [r, quickShape(input, r)])) as Record<PivotRule, QuickShape>;
  return { kind, rule, n, input, shape: shapes[rule], all: shapes, hidden };
}
/** Einordnung: Wie nah liegt das Ergebnis am schlechtesten Fall? */
export function pivotGrade(cmp: number, n: number): 'best' | 'good' | 'mid' | 'bad' {
  if (cmp >= 0.8 * pairs(n)) return 'bad';
  if (cmp > 1.75 * bestQuick(n)) return 'mid';
  return cmp <= 1.05 * bestQuick(n) ? 'best' : 'good';
}
export function pivotMessage(v: Tv, s: PivotState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { cmp, depth } = s.shape;
  const g = pivotGrade(cmp, s.n);
  return {
    text: v.tr(g === 'bad' ? 'pBad' : g === 'best' ? 'pBest' : g === 'mid' ? 'pMid' : 'pGood', { k: v.fmt.num(cmp), d: depth, b: v.fmt.num(bestQuick(s.n)), w: v.fmt.num(pairs(s.n)) }),
    tone: g === 'bad' ? 'no' : g === 'best' ? 'ok' : 'info',
  };
}

function drawShape(v: View, r: Rect, s: PivotState): void {
  const g = v.g;
  panel(v, r);
  const x = r.x + 10;
  const w = r.w - 20;
  const cw = w / s.n;
  // Eingabe als kleine Balken
  const ih = v.compact ? 34 : 52;
  const top = Math.max(...s.input);
  g.save();
  g.fillStyle = withAlpha(mainColor(v), 0.6);
  s.input.forEach((val, i) => {
    const h = 3 + (val / top) * (ih - 6);
    g.fillRect(x + i * cw + cw * 0.1, r.y + 6 + ih - h, cw * 0.8, h);
  });
  g.restore();
  text(v, v.tr('pInput'), x, r.y + ih + 20, { size: 12, color: v.th.muted });
  const y = r.y + ih + 28;
  const avail = r.h - ih - 36;
  if (s.hidden) {
    text(v, '?', r.x + r.w / 2, y + avail / 2, { size: 34, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const row = Math.min(20, avail / s.shape.depth);
  g.save();
  for (const part of s.shape.parts) {
    const sx = x + part.lo * cw;
    const sw = (part.hi - part.lo + 1) * cw;
    const sy = y + part.depth * row;
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.4 : 0.25);
    g.fillRect(sx + 0.3, sy, Math.max(0.6, sw - 0.6), Math.max(0.7, row * 0.8));
    g.fillStyle = deepColor(v);
    g.fillRect(x + part.pivot * cw + cw * 0.15, sy, Math.max(0.8, cw * 0.7), Math.max(0.8, row * 0.8));
  }
  // Bis hierher reicht ein ausgeglichener Baum
  const by = y + bestDepth(s.n) * row;
  if (s.shape.depth > bestDepth(s.n)) {
    g.strokeStyle = okColor(v);
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(x, by);
    g.lineTo(x + w, by);
    g.stroke();
  }
  g.restore();
}

function drawRules(v: View, r: Rect, s: PivotState, rowH: number): void {
  const g = v.g;
  const worst = pairs(s.n);
  PIVOT_RULES.forEach((rule, k) => {
    const y = r.y + k * rowH;
    const { cmp, depth } = s.all[rule];
    const on = rule === s.rule;
    const box: Rect = { x: r.x, y, w: r.w, h: rowH - 5 };
    g.save();
    g.fillStyle = on ? withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.12) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fill();
    g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    const bw = r.w - 20;
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(r.x + 10, y + rowH - 16, bw, 6);
    if (!s.hidden) {
      g.fillStyle = pivotGrade(cmp, s.n) === 'bad' ? badColor(v) : okColor(v);
      g.fillRect(r.x + 10, y + rowH - 16, Math.min(1, cmp / worst) * bw, 6);
    }
    g.restore();
    const name = v.tr(`rule_${rule}`);
    text(v, (on ? '● ' : '') + name, r.x + 10, y + 18, { size: 13, weight: on ? 700 : 500 });
    text(v, s.hidden ? '?' : v.fmt.num(cmp), r.x + r.w - 10, y + 18, { size: 13.5, weight: 700, mono: true, align: 'right' });
    v.hit(`rule-${rule}`, { ...box, h: rowH }, s.hidden ? name : v.tr('pRuleAria', { r: name, k: v.fmt.num(cmp), d: depth }));
  });
}

export function drawPivot(v: View, r: Rect, s: PivotState): void {
  titleRow(v, v.tr(v.compact ? 'pTitleShort' : 'pTitle'), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, pivotMessage(v, s));
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const items = [
    { label: v.tr('stCmp'), value: q(s.shape.cmp), color: badColor(v) },
    { label: v.tr('stDepth'), value: q(s.shape.depth) },
    { label: v.tr('pBestCase'), value: q(bestQuick(s.n)), color: okColor(v) },
    { label: v.tr('pWorstCase'), value: q(pairs(s.n)) },
  ];
  if (v.compact) {
    const w = r.w - 16;
    const rules = 5 * 47;
    const y = bottom - rules;
    drawShape(v, { x: 8, y: 32, w, h: y - 32 - 64 }, s);
    stats(v, { x: 8, y: y - 56, w, h: 50 }, items.slice(0, 3));
    drawRules(v, { x: 8, y, w, h: rules }, s, 47);
    return;
  }
  const lw = 456;
  drawShape(v, { x: 8, y: 34, w: lw, h: bottom - 34 - 64 }, s);
  stats(v, { x: 8, y: bottom - 56, w: lw, h: 56 }, items);
  const x = lw + 22;
  const w = r.w - x - 8;
  heading(v, v.tr('pRules'), x, 45);
  drawRules(v, { x, y: 52, w, h: 5 * 49 }, s, 49);
  const y = 52 + 5 * 49 + 4;
  const [key, cap] = pivotTile(s);
  drawTile(v, { x, y, w, h: bottom - y }, key, v.tr(cap));
}
/** Bild zum Ergebnis; verdeckt nur die Wippe, sonst verriete es die Antwort. */
function pivotTile(s: PivotState): [ImageKey, string] {
  if (s.hidden) return ['wippe', 'tSeesaw'];
  if (s.kind === 'duplicates') return ['muenzen', 'tCoins'];
  if (pivotGrade(s.shape.cmp, s.n) === 'bad') return s.kind === 'sorted' ? ['treppe', 'tStairs'] : ['schnecke', 'tSnail'];
  return s.rule === 'zufall' ? ['wuerfel', 'tDice'] : ['hase', 'tHare'];
}
