/**
 * Ansicht „Verfahren Schritt für Schritt“: Balken oder Karten, Code mit
 * hervorgehobener Zeile, Zähler, Variablen und ein Satz zum Schritt.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { counterItems, drawCodePanel, drawCounters, StepPlayer, type ArrayStyle } from '../../../sim-core/info';
import { card, codeFontSize, codePanelHeight, drawSortArray, drawVars, legendRow, legendSorted, narrowIndent, paragraph, text, type View } from './common';
import { drawSideTile, RATIO } from './tiles';
import { ALGO_NAME, ALGO_SHORT, CODE, counterNames, STABLE, type Algo, type SortRun, type SortState } from './model';

export interface StepsState {
  algo: Algo;
  run: SortRun;
  player: StepPlayer<SortState>;
  /** Vorheriger Zustand und Fortschritt des Übergangs (0 … 1). */
  prev: SortState | null;
  anim: number;
  style: ArrayStyle;
  tags: boolean;
  /** Auswahl der Reihung als Satz, z. B. „Zufällig, 8 Elemente“. */
  inputLabel: string;
}

export function drawSteps(v: View, r: Rect, s: StepsState): void {
  const st = s.player.step.state;
  const pad = 12;
  const wide = r.w >= 600 && !v.compact;
  const lines = v.compact ? narrowIndent(CODE[s.algo]) : CODE[s.algo];
  const stepText = s.player.describe(v.lang);
  const names = counterNames(s.algo);
  const items = counterItems(s.player.step.counters, names, v.lang);
  const accent = v.th.series[0]!;

  const title = ALGO_NAME[s.algo][v.lang];
  const stable = STABLE[s.algo] ? v.tr('stableYes') : v.tr('stableNo');

  const drawTitle = (x: number, y: number, w: number): number => {
    text(v, title, x, y + 16, { size: wide ? 17 : 15, weight: 700 });
    const sub = `${s.inputLabel} · ${stable}`;
    if (wide) text(v, v.tr('stepsMore', { alg: ALGO_SHORT[s.algo === 'bubblestop' ? 'bubble' : s.algo][v.lang] }), r.x + r.w - pad, r.y + r.h - 6, { size: 12, color: v.th.muted, align: 'right' });
    text(v, sub, x, y + (wide ? 38 : 36), { size: 12.5, color: v.th.muted });
    return wide ? 46 : 44;
  };

  const drawSentence = (box: Rect): void => {
    card(v, box, accent);
    paragraph(v, stepText, box.x + 12, box.y + 9, box.w - 24, { size: wide ? 15 : 13.5, maxLines: 3, weight: 500 });
    // Fortschritt
    const barY = box.y + box.h - 7;
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, 0.12);
    v.g.fillRect(box.x + 12, barY, box.w - 24, 3);
    v.g.fillStyle = accent;
    v.g.fillRect(box.x + 12, barY, (box.w - 24) * (s.player.length > 1 ? s.player.index / (s.player.length - 1) : 1), 3);
    v.g.restore();
  };

  const drawLegend = (x: number, y: number): void => {
    let cx = x;
    cx += legendRow(v, ['current', 'compare', 'swap', 'done'], x, y);
    if (st.sorted > 0 && !v.compact) legendSorted(v, cx, y);
  };

  if (wide) {
    // Code rechts braucht Platz für die längste Zeile (Tausch in Zeile 6), daher 45 : 55
    const leftW = Math.round(r.w * 0.45);
    const left: Rect = { x: r.x + pad, y: r.y + pad, w: leftW - pad - 6, h: r.h - 2 * pad };
    const right: Rect = { x: r.x + leftW + 6, y: r.y + pad, w: r.w - leftW - 6 - pad, h: r.h - 2 * pad };
    let y = left.y;
    y += drawTitle(left.x, y, left.w);
    drawLegend(left.x, y + 8);
    y += 22;
    const sentenceH = 84;
    const arr: Rect = { x: left.x, y, w: left.w, h: left.y + left.h - y - sentenceH - 12 };
    drawSortArray(v, arr, st, { style: s.style, tags: s.tags, anim: { prev: s.prev, t: s.anim } });
    drawSentence({ x: left.x, y: left.y + left.h - sentenceH, w: left.w, h: sentenceH });
    // rechts: Code, Zähler, Variablen
    const size = codeFontSize(lines, right.w, 15, true);
    const need = codePanelHeight(lines.length, size);
    const countersH = 58;
    const varsH = 34;
    const codeH = Math.min(need, right.h - countersH - varsH - 16);
    drawCodePanel(v.g, v.th, { x: right.x, y: right.y, w: right.w, h: codeH, lines, active: s.player.step.line, title: v.tr('codeTitle'), size });
    drawCounters(v.g, v.th, { x: right.x, y: right.y + codeH + 14, w: right.w, items, size: 15 });
    drawVars(v, st.vars, right.x, right.y + codeH + 14 + countersH + 10, right.w);
    // Foto zum Verfahren unter Zählern und Variablen (deren Zeile ist immer freigehalten)
    const top = right.y + codeH + 14 + countersH + 10 + 18;
    const h = Math.min(105, right.y + right.h - top);
    const key = s.algo === 'insertion' ? 'karten' : s.algo === 'selection' ? 'kloetze' : 'blasen';
    if (h >= 52) drawSideTile(v, key, right.x, top, h, Math.min(190, right.w - h * RATIO[key] - 10));
    return;
  }

  // schmal: alles untereinander
  const x = r.x + 8;
  const w = r.w - 16;
  let y = r.y + 8;
  y += drawTitle(x, y, w);
  drawLegend(x, y + 6);
  y += 18;
  const size = codeFontSize(lines, w, 14, false);
  const codeH = codePanelHeight(lines.length, size);
  const sentenceH = 76;
  const countersH = 46;
  const varsH = 28;
  const fixed = sentenceH + countersH + varsH + codeH + 4 * 6;
  const arr: Rect = { x, y, w, h: Math.max(130, r.y + r.h - 8 - y - fixed) };
  drawSortArray(v, arr, st, { style: s.style, tags: s.tags, anim: { prev: s.prev, t: s.anim } });
  y = arr.y + arr.h + 6;
  drawSentence({ x, y, w, h: sentenceH });
  y += sentenceH + 6;
  drawCounters(v.g, v.th, { x, y, w, items, size: 13 });
  y += countersH + 2;
  drawVars(v, st.vars, x, y + 8, w);
  y += varsH + 2;
  drawCodePanel(v.g, v.th, { x, y, w, h: codeH, lines, active: s.player.step.line, title: v.tr('codeTitle'), size, numbers: false });
}
