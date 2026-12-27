/**
 * Ansicht „Genauigkeit täuscht“: 100 Teile, wenige davon defekt, und drei
 * Regeln. „Immer in Ordnung“ hat eine hohe Genauigkeit und findet nichts.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bottomBanner, heading, table, text, type Message, type View, type Words } from './common';
import { drawMetrics } from './scene-errors';
import { metrics, PARTS, partsOf, percentText, RARE_RULES, rareMatrix, says, type RareRule } from './model';
import { confusion, legend, matrixHeight, type LegendItem } from './plot';
import { drawTiles } from './tiles';

export interface RareState {
  d: number;
  rule: RareRule;
  t: number;
  hidden: boolean;
}

export function rareMessage(v: Words, s: RareState): Message {
  const parts = partsOf(s.d);
  const m = rareMatrix(parts, s.rule, s.t);
  if (s.hidden) return { text: v.tr('rareHidden'), tone: 'info' };
  const a = percentText(metrics(m).accuracy, v.lang);
  if (s.rule === 'immer') return { text: `${v.tr('rareImmer', { a })}${s.d <= 20 ? ` ${v.tr('rareFools')}` : ''}`, tone: 'no' };
  if (s.rule === 'alles') return { text: v.tr('rareAlles', { s: m.tp + m.fp, tp: m.tp }), tone: 'no' };
  return { text: v.tr('rarePruef', { tp: m.tp, d: s.d, fp: m.fp, a }), tone: m.fn === 0 && m.fp <= m.tp ? 'ok' : 'info' };
}

/** Ein Teil: Sechskant, defekte rot mit ✗; „gemeldet“ mit dickem Rahmen. */
function part(v: View, r: Rect, defect: boolean, said: boolean): void {
  const g = v.g;
  const col = defect ? v.th.series[1]! : v.th.muted;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const rad = Math.min(r.w, r.h) * 0.36;
  g.save();
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    const x = cx + rad * Math.cos(a);
    const y = cy + rad * Math.sin(a);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.closePath();
  g.fillStyle = withAlpha(col, defect ? 0.85 : 0.22);
  g.fill();
  g.strokeStyle = withAlpha(col, 0.9);
  g.lineWidth = 1.2;
  g.stroke();
  if (defect) {
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    const k = rad * 0.45;
    g.beginPath();
    g.moveTo(cx - k, cy - k);
    g.lineTo(cx + k, cy + k);
    g.moveTo(cx + k, cy - k);
    g.lineTo(cx - k, cy + k);
    g.stroke();
  }
  if (said) {
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = Math.max(2.4, r.w * 0.11);
    roundRect(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 4);
    g.stroke();
  }
  g.restore();
}

function grid(v: View, r: Rect, s: RareState): number {
  const parts = partsOf(s.d);
  const cell = Math.floor(Math.min(r.w / 10, r.h / 10));
  const x0 = r.x + (r.w - cell * 10) / 2;
  for (let i = 0; i < PARTS; i++) {
    const p = parts[i]!;
    part(v, { x: x0 + (i % 10) * cell, y: r.y + Math.floor(i / 10) * cell, w: cell, h: cell }, p.defect, !s.hidden && says(s.rule, p, s.t));
  }
  return cell * 10;
}

/** Vergleich der drei Regeln: Genauigkeit und Trefferquote. */
export function ruleRows(v: Words, s: RareState): string[][] {
  const parts = partsOf(s.d);
  const rows: string[][] = [[v.tr('ruleHead'), v.tr('accuracy'), v.tr('recallShort')]];
  for (const rule of RARE_RULES) {
    const x = metrics(rareMatrix(parts, rule, s.t));
    rows.push([v.tr(`ruleName_${rule}`), s.hidden ? '?' : percentText(x.accuracy, v.lang), s.hidden ? '?' : percentText(x.recall, v.lang)]);
  }
  return rows;
}

export function drawRare(v: View, r: Rect, s: RareState): void {
  const m = rareMatrix(partsOf(s.d), s.rule, s.t);
  text(v, v.tr('rareTitle', { d: s.d }), 8, 19, { size: v.compact ? 14 : 16, weight: 700, max: r.w - 120 });
  text(v, v.tr('invented'), r.w - 8, 19, { size: 12, color: v.th.muted, align: 'right' });
  const msg = rareMessage(v, s);
  const bottom = bottomBanner(v, r, msg) - 6;
  const items: LegendItem[] = [
    { label: v.tr('rareLegendBad'), draw: (w, x, y) => part(w, { x: x - 8, y: y - 8, w: 16, h: 16 }, true, false) },
    { label: v.tr('rareLegendSaid'), draw: (w, x, y) => part(w, { x: x - 8, y: y - 8, w: 16, h: 16 }, false, true) },
  ];
  const mt = { said: [v.tr('rareBad'), v.tr('rareGood')] as [string, string], real: [v.tr('rareBad'), v.tr('rareGood')] as [string, string] };
  const device = s.rule === 'pruef' ? v.tr('rareDevice', { t: s.t }) : '';
  if (!v.compact) {
    const lw = Math.round(r.w * 0.46);
    const lh = legend(v, 8, 28, lw, items);
    const gh = grid(v, { x: 8, y: 32 + lh, w: lw, h: bottom - 32 - lh - (device ? 20 : 4) }, s);
    if (device) text(v, device, 8 + lw / 2, 32 + lh + gh + 14, { size: 12.5, color: v.th.muted, align: 'center', max: lw });
    const x = 8 + lw + 14;
    const w = r.w - x - 8;
    let y = 28;
    y += confusion(v, { x, y, w, h: matrixHeight(v) }, m, mt, s.hidden) + 8;
    y += drawMetrics(v, x, y, w, m, { hidden: s.hidden }) + 6;
    y += table(v, { x, y, w, h: 0 }, ruleRows(v, s), { widths: [1.5, 1, 1.1], mark: RARE_RULES.indexOf(s.rule) + 1 }) + 8;
    drawTiles(v, { x, y, w, h: bottom - y }, [{ key: 'mutter' }, { key: 'schraube' }, { key: 'sortierband' }]);
    return;
  }
  const lh = legend(v, 8, 26, r.w - 16, items);
  const mh = matrixHeight(v);
  const rest = mh + drawMetrics(v, 0, 0, r.w - 20, m, { dry: true }) + 4 * 21 + (device ? 20 : 0) + 16;
  const gh = Math.max(160, Math.min(r.w - 16, bottom - 30 - lh - rest));
  let y = 30 + lh;
  const used = grid(v, { x: 8, y, w: r.w - 16, h: gh }, s);
  y += used + 2;
  if (device) {
    heading(v, device, 10, y + 12, { max: r.w - 20 });
    y += 20;
  }
  y += confusion(v, { x: 8, y: y + 2, w: r.w - 16, h: mh }, m, mt, s.hidden) + 6;
  y += drawMetrics(v, 10, y, r.w - 20, m, { hidden: s.hidden }) + 4;
  y += table(v, { x: 10, y, w: r.w - 20, h: 0 }, ruleRows(v, s), { widths: [1.5, 1, 1], size: 12.5, mark: RARE_RULES.indexOf(s.rule) + 1 }) + 6;
  drawTiles(v, { x: 8, y, w: r.w - 16, h: bottom - y }, [{ key: 'mutter' }, { key: 'schraube' }, { key: 'sortierband' }]);
}
