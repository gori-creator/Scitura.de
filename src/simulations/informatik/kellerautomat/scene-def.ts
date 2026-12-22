/**
 * Ansicht „Aufbau“: das Sieben-Tupel des gewählten Beispiels, die Leseweise
 * einer Regel und die Vereinbarungen.
 */
import type { Rect } from '../../../sim-core';
import { card, heading, paragraph, text, type View } from './common';
import { drawDiagram, drawRules, tableHeight, tableLayout } from './diagram';
import type { Example } from './machines';
import { bracketLegend, BOTTOM, eps, ruleText, stateName, sym, type Lang } from './model';
import { drawTile } from './tiles';

export interface DefView {
  example: Example;
}

/** Zeilen des Tupels als Symbol, Wert und Erklärung. */
export function tupleLines(e: Example, lang: Lang): [string, string, string][] {
  const m = e.machine;
  const set = (xs: readonly string[]) => `{ ${xs.join(', ')} }`;
  const gamma = [...new Set(m.rules.flatMap((r) => [r.X, ...r.push]))].sort((a, b) => Number(a === BOTTOM) - Number(b === BOTTOM));
  return [
    ['Q', set(Array.from({ length: m.states }, (_, i) => stateName(i))), 'dQ'],
    ['Σ', set(m.inputs.map((c) => sym(c, lang))), 'dS'],
    ['Γ', set(gamma), 'dG'],
    ['δ', '', 'dD'],
    ['q0', stateName(0), 'dQ0'],
    ['#', BOTTOM, 'dB'],
    ['F', set(m.finals.map(stateName)), 'dF'],
  ];
}

export function drawDef(v: View, r: Rect, s: DefView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const compact = v.compact;
  const e = s.example;
  const m = e.machine;
  const sample = m.rules[0]!;
  const read = v.tr('defRule', { r: ruleText(sample, v.lang), q: stateName(sample.q), a: sym(sample.a, v.lang), x: sample.X, p: stateName(sample.p), y: eps(sample.push) });
  let y = r.y + (compact ? 4 : pad);
  y += paragraph(v, v.tr('defTitle'), x, y, w, { size: compact ? 15 : 17, weight: 700, maxLines: 2 }) + 2;
  y += paragraph(v, `${e.title[v.lang]}: ${e.set[v.lang]}`, x, y, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 8;

  const left = compact ? w : Math.min(380, w * 0.5);
  const rows = tupleLines(e, v.lang);
  const legend = bracketLegend(m.inputs, v.lang);
  const rowH = compact ? 34 : 40;
  const boxH = rows.length * rowH + 12;
  card(v, { x, y, w: left, h: boxH }, v.th.series[0]);
  rows.forEach(([sym, value, key], i) => {
    const cy = y + 10 + i * rowH;
    text(v, sym, x + 16, cy + 14, { size: 17, weight: 700, mono: true, color: v.th.series[0] });
    const label = key === 'dG' && legend ? legend : v.tr(key, { n: m.rules.length });
    if (value) {
      text(v, value, x + 52, cy + 13, { size: 14, weight: 700, mono: true });
      paragraph(v, label, x + 52, cy + 17, left - 62, { size: 11.5, color: v.th.muted, maxLines: 1 });
    } else paragraph(v, label, x + 52, cy + 6, left - 62, { size: 13, maxLines: 2 });
  });

  if (compact) {
    let by = y + boxH + 8;
    by += paragraph(v, read, x, by, w, { size: 13, maxLines: 5 }) + 8;
    by += paragraph(v, v.tr('defAccept'), x, by, w, { size: 12.5, maxLines: 6 }) + 6;
    by += paragraph(v, v.tr('defDet'), x, by, w, { size: 12.5, color: v.th.muted, maxLines: 7 }) + 6;
    const free = r.y + r.h - 4 - by;
    if (free >= 60) {
      const tw = (w - 8) / 2;
      drawTile(v, { x, y: by, w: tw, h: Math.min(120, free) }, 'klotz');
      drawTile(v, { x: x + tw + 8, y: by, w: tw, h: Math.min(120, free) }, 'untersetzer');
    }
    return;
  }
  const rx = x + left + 14;
  const rw = w - left - 14;
  let ry = y;
  heading(v, v.tr('rules'), rx, ry + 11);
  ry += 17;
  const layout = tableLayout(v, m.rules, rw, 190);
  ry += drawRules(v, rx, ry, rw, Math.min(190, tableHeight(m.rules.length, layout.cols, 22)), m.rules) + 8;
  ry += paragraph(v, read, rx, ry, rw, { size: 13, maxLines: 5 }) + 8;
  const free = r.y + r.h - pad - ry;
  if (free >= 130) drawDiagram(v, { x: rx, y: ry, w: rw, h: Math.min(230, free) }, m, e.at);
  let by = y + boxH + 8;
  by += paragraph(v, v.tr('defAccept'), x, by, left, { size: 12.5, maxLines: 6 }) + 6;
  by += paragraph(v, v.tr('defDet'), x, by, left, { size: 12.5, color: v.th.muted, maxLines: 7 }) + 6;
  const rest = r.y + r.h - pad - by;
  if (rest >= 56) {
    const keys = ['klotz', 'untersetzer', 'reifen'] as const;
    const tw = (left - 16) / 3;
    keys.forEach((key, i) => drawTile(v, { x: x + i * (tw + 8), y: by, w: tw, h: Math.min(130, rest) }, key));
  }
}
