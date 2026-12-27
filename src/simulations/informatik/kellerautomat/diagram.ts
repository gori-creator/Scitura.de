/**
 * Zustandsdiagramm eines Kellerautomaten (über den Zeichenbaustein der
 * endlichen Automaten) und die Regeltabelle mit hervorgehobener nächster Regel.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dfaFit, drawDfa, layoutDfa, MONO_FONT, monoFont, type Dfa, type DfaLayout } from '../../../sim-core/info';
import { measure, type View } from './common';
import { ruleLabel, ruleText, type Lang, type Pda, type Rule } from './model';

/** Höchstens so viele Regeln werden an einen Pfeil geschrieben. */
const LABEL_MAX = 3;

/**
 * Anordnung des Zustandsdiagramms (ohne Zeichnen, damit sie prüfbar ist).
 * Auf dem Handy steht an Pfeilen mit mehreren Regeln nur deren Anzahl.
 */
export function diagramLayout(
  r: Rect,
  m: Pda,
  at: readonly (readonly [number, number])[],
  o: { compact: boolean; lang: Lang; measure: (s: string) => number; count: (n: number) => string },
): { d: Dfa; lay: DfaLayout; pairs: string[] } {
  const pairs: string[] = [];
  for (const rule of m.rules) {
    const key = `${rule.q}>${rule.p}`;
    if (!pairs.includes(key)) pairs.push(key);
  }
  const d: Dfa = {
    alphabet: pairs,
    start: 0,
    states: Array.from({ length: m.states }, (_, i) => ({ x: at[i]![0], y: at[i]![1], accept: m.finals.includes(i) })),
    delta: Array.from({ length: m.states }, (_, q) => pairs.map((key) => (key.startsWith(`${q}>`) ? Number(key.split('>')[1]) : null))),
  };
  const lay = layoutDfa(d, dfaFit(r, d), o.measure, () => '', r, undefined, (from, syms) => {
    if (o.compact && m.states >= 5) return '';
    const list = m.rules.filter((x) => x.q === from && syms.some((k) => pairs[k] === `${x.q}>${x.p}`));
    return list.length > (o.compact ? 1 : LABEL_MAX) ? o.count(list.length) : list.map((x) => ruleLabel(x, o.lang)).join('\n');
  });
  return { d, lay, pairs };
}

export function drawDiagram(v: View, r: Rect, m: Pda, at: readonly (readonly [number, number])[], o: { current?: number | null; used?: Rule | null } = {}): void {
  const g = v.g;
  g.save();
  g.font = monoFont(14, 600);
  const { d, lay, pairs } = diagramLayout(r, m, at, { compact: v.compact, lang: v.lang, measure: (s) => g.measureText(s).width, count: (n) => v.tr('nRules', { n }) });
  g.restore();
  const used = o.used;
  drawDfa(g, v.th, d, lay, {
    current: o.current ?? null,
    active: used ? { from: used.q, sym: pairs.indexOf(`${used.q}>${used.p}`) } : null,
    mono: MONO_FONT,
  });
}

/** Höhe der Tabelle bei gegebener Zeilenhöhe und Spaltenzahl. */
export const tableHeight = (rules: number, cols: number, rowH: number): number => Math.ceil(rules / cols) * rowH + 2;

/** Spaltenzahl, bei der die Regeln in Breite und Höhe passen. */
export function tableLayout(v: View, rules: readonly Rule[], w: number, h: number): { cols: number; rowH: number; size: number } {
  const longest = rules.reduce((a, r) => Math.max(a, measure(v, ruleText(r, v.lang), 13, 600, true)), 0);
  // Handy: Spalten nur, wenn die längste Regel in 12 px ganz hineinpasst
  const fit = Math.max(1, Math.floor(w / (v.compact ? (longest * 12) / 13 + 22 : longest * 0.82 + 20)));
  let cols = 1;
  while (cols < Math.min(3, fit) && (v.compact || Math.ceil(rules.length / cols) * 24 > h)) cols++;
  const rowH = v.compact ? 17 : Math.max(17, Math.min(26, h / Math.max(1, Math.ceil(rules.length / cols))));
  const colW = w / cols;
  const size = v.compact ? 12 : Math.max(11, Math.min(13.5, rowH * 0.62, ((colW - 18) / Math.max(1, longest)) * 13));
  return { cols, rowH, size };
}

/** Regeln als Tabelle; „▶“ und Rahmen: nächste Regel, gestrichelt: eben angewandt. */
export function drawRules(v: View, x: number, y: number, w: number, h: number, rules: readonly Rule[], o: { next?: Rule | null; used?: Rule | null } = {}): number {
  if (!rules.length) return 0;
  const g = v.g;
  const th = v.th;
  const { cols, rowH: fitH, size } = tableLayout(v, rules, w, h);
  // Der Rahmen um die nächste Regel braucht auf dem Handy etwas Luft
  const rowH = v.compact && (o.next || o.used) ? Math.max(fitH, 22) : fitH;
  const rows = Math.ceil(rules.length / cols);
  const colW = w / cols;
  // Ohne Hervorhebung braucht es keinen Platz für die Marke „▶“
  const indent = o.next || o.used ? 16 : 4;
  rules.forEach((rule, i) => {
    const cx = x + Math.floor(i / rows) * colW;
    const cy = y + (i % rows) * rowH;
    const next = o.next === rule;
    const used = o.used === rule;
    if (next || used) {
      g.save();
      roundRect(g, cx, cy + 1, colW - 6, rowH - 2, 5);
      g.fillStyle = withAlpha(th.series[0]!, next ? (th.dark ? 0.4 : 0.2) : 0.07);
      g.fill();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = next ? 2 : 1;
      g.setLineDash(next ? [] : [4, 3]);
      g.stroke();
      g.restore();
    }
    g.save();
    g.font = monoFont(size, next ? 700 : 400);
    g.fillStyle = th.text;
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    if (next) g.fillText('▶', cx + 3, cy + rowH / 2 + 1);
    g.fillText(ruleText(rule, v.lang), cx + indent, cy + rowH / 2 + 1, colW - indent - 6);
    g.restore();
  });
  return rows * rowH;
}

