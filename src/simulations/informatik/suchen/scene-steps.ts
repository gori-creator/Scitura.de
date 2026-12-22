/**
 * Ansicht „Schritt für Schritt“: Liste mit Zeigern, Programm mit
 * hervorgehobener Zeile, Variablen, Zähler und der Verlauf der Bereiche.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { StepPlayer } from '../../../sim-core/info';
import { card, codeHeight, drawCode, drawList, drawVars, heading, listHeight, measure, narrowIndent, paragraph, text, type View } from './common';
import { drawTile } from './tiles';
import { ALGO_NAME, CODE, maxBinary, type Range, type SearchRun, type SearchState } from './model';

export interface StepsState {
  run: SearchRun;
  player: StepPlayer<SearchState>;
  sorted: boolean;
  /** Zähler verdecken (Aufgabenmodus). */
  hidden: boolean;
}

/** Verlauf: je Vergleich ein Balken über den Bereich, der davor noch möglich war. */
function drawRanges(v: View, r: Rect, hist: readonly Range[], n: number, cells: readonly Rect[] | null): void {
  const rowH = Math.min(17, r.h / Math.max(1, maxBinary(n)));
  const left = (i: number) => (cells ? cells[i]!.x : r.x + (i / n) * r.w);
  const right = (i: number) => (cells ? cells[i]!.x + cells[i]!.w : r.x + ((i + 1) / n) * r.w);
  const g = v.g;
  hist.forEach((q, k) => {
    const y = r.y + k * rowH;
    const a = left(q.l) + 2;
    const b = right(q.r) - 2;
    const h = rowH - 5;
    g.save();
    roundRect(g, a, y, b - a, h, Math.min(5, h / 2));
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.4 : 0.24);
    g.fill();
    g.fillStyle = v.th.series[3]!;
    const mx = (left(q.m) + right(q.m)) / 2;
    g.beginPath();
    g.arc(mx, y + h / 2, Math.max(4, h / 2), 0, Math.PI * 2);
    g.fill();
    g.restore();
    const count = q.r - q.l + 1;
    const label = v.tr(count === 1 ? 'sRange1' : 'sRange', { n: count });
    const lw = measure(v, label, 11.5);
    if (b + lw + 6 <= r.x + r.w) text(v, label, b + 6, y + h / 2, { size: 11.5, color: v.th.muted, base: 'middle' });
    else if (a - lw - 6 >= r.x) text(v, label, a - 6, y + h / 2, { size: 11.5, color: v.th.muted, base: 'middle', align: 'right' });
  });
}

export function drawSteps(v: View, r: Rect, s: StepsState): void {
  const wide = !v.compact && r.w >= 600;
  const pad = wide ? 12 : 8;
  const { run } = s;
  const st = s.player.step.state;
  const n = run.list.length;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const binary = run.algo === 'binary';
  let y = r.y + pad;

  // Kopf
  text(v, ALGO_NAME[run.algo], x, y + 16, { size: wide ? 18 : 16, weight: 700 });
  const head = measure(v, ALGO_NAME[run.algo], wide ? 18 : 16, 700);
  const sub = v.tr(s.sorted ? 'sSorted' : 'sMixed', { n });
  text(v, sub, x + head + 12, y + 16, { size: 12.5, color: s.sorted || !binary ? v.th.muted : v.th.series[1]!, weight: s.sorted || !binary ? 400 : 700 });
  text(v, `x = ${run.x}`, x + w, y + 16, { size: wide ? 18 : 16, weight: 700, mono: true, align: 'right' });
  y += 30;

  // Liste
  const range = st.result === 'found' || st.result === 'wrong' ? undefined : { l: st.l, r: st.r };
  const list = drawList(v, x, y, w, { values: run.list, roles: st.roles, range, ptrs: st.ptrs, target: -1 });
  list.cells.forEach((c, i) => v.hit(`el${i}`, c, v.tr('sPick', { v: run.list[i]!, i })));
  y += listHeight(n, w, true) + 4;

  const code = wide ? CODE[run.algo] : narrowIndent(CODE[run.algo]);
  const sentence = s.player.describe(v.lang);
  const tone = st.result === 'found' ? v.th.series[2]! : st.result === 'wrong' ? v.th.series[1]! : v.th.series[0]!;
  const progress = s.player.length > 1 ? s.player.index / (s.player.length - 1) : 1;
  const drawSentence = (box: Rect, size: number, lines: number) => {
    card(v, box, tone);
    const mark = st.result === 'found' ? '✓ ' : st.result === 'wrong' ? '✗ ' : '';
    paragraph(v, mark + sentence, box.x + 12, box.y + 8, box.w - 22, { size, maxLines: lines, weight: 500 });
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, 0.12);
    v.g.fillRect(box.x + 12, box.y + box.h - 7, box.w - 24, 3);
    v.g.fillStyle = tone;
    v.g.fillRect(box.x + 12, box.y + box.h - 7, (box.w - 24) * progress, 3);
    v.g.restore();
  };
  const cmp = s.player.step.counters.comparisons ?? 0;
  const worst = binary ? maxBinary(n) : n;
  const drawCount = (cx: number, cy: number) => {
    const label = v.tr('sCount');
    text(v, label, cx, cy + 14, { size: 13.5, color: v.th.muted });
    const lw = measure(v, label, 13.5);
    const value = s.hidden ? '?' : String(cmp);
    text(v, value, cx + lw + 8, cy + 16, { size: 20, weight: 700, mono: true });
    text(v, s.hidden ? '' : v.tr('sWorst', { k: worst }), cx + lw + 18 + measure(v, value, 20, 700, true), cy + 14, { size: 12.5, color: v.th.muted });
  };
  const bottom = r.y + r.h - pad;

  if (wide) {
    const codeH = codeHeight(code.length, binary ? 11 : 14);
    const histH = binary ? Math.min(maxBinary(n) * 17, bottom - y - codeH - 10) : 0;
    if (histH > 0) drawRanges(v, { x, y, w, h: histH }, st.history, n, list.rows === 1 ? list.cells : null);
    y += histH + 8;
    const leftW = Math.round(w * 0.53);
    const boxR: Rect = { x: x + leftW + 14, y, w: w - leftW - 14, h: bottom - y };
    drawCode(v, boxR, code, s.player.step.line, v.tr('codeTitle'));
    const tileW = 128;
    const sentH = 96;
    drawSentence({ x, y, w: leftW - tileW - 12, h: sentH }, 14, 4);
    drawTile(v, { x: x + leftW - tileW, y, w: tileW, h: sentH }, binary ? 'lexikon' : 'schluessel', '');
    let ly = y + sentH + 12;
    drawVars(v, st.vars, x, ly + 11, leftW);
    ly += 34;
    drawCount(x, ly);
    ly += 30;
    if (bottom - ly > 34) paragraph(v, v.tr(binary ? 'tileLexikon' : 'tileSchluessel'), x, ly, leftW, { size: 12.5, color: v.th.muted, maxLines: Math.min(3, Math.floor((bottom - ly) / 18)) });
    return;
  }

  const size = 11;
  const codeH = codeHeight(code.length, size);
  const fixed = 72 + 8 + 30 + 28 + codeH + 8;
  const room = bottom - y - fixed;
  if (binary && room >= maxBinary(n) * 11 + 20) {
    const hh = Math.min(maxBinary(n) * 17, room - 20);
    heading(v, v.tr('sHistory'), x, y + 11);
    drawRanges(v, { x, y: y + 18, w, h: hh }, st.history, n, list.rows === 1 ? list.cells : null);
    y += hh + 22;
  }
  drawSentence({ x, y, w, h: 72 }, 13.5, 3);
  y += 80;
  drawVars(v, st.vars, x, y + 11, w);
  y += 28;
  drawCount(x, y);
  y += 28;
  drawCode(v, { x, y, w, h: bottom - y }, code, s.player.step.line, v.tr('codeTitle'));
}
