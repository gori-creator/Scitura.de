/** Ansicht „Tower of Hanoi“: Lösung des Programms mit offenen Aufrufen oder selbst spielen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { minMoves, PEGS, solved, topDisc, type HanoiPlan, type Move, type Towers } from './model';
import { codeBox, footer, mainColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { hanoiSource } from './programs';
import { drawTile } from './tiles';

export interface HanoiState {
  n: number;
  self: boolean;
  towers: Towers;
  /** Zahl der gezogenen Züge. */
  at: number;
  plan: HanoiPlan;
  /** Selbst spielen: gewählter Stab. */
  picked: number | null;
  /** Meldung nach einem verbotenen Zug oder ein Tipp. */
  note: 'bad' | 'empty' | 'limit' | null;
  tip: Move | null;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}

/** In welchem der drei Teile des ersten Aufrufs liegt Zug k (1-basiert)? */
export function phaseOf(n: number, k: number): 1 | 2 | 3 {
  const mid = minMoves(n - 1) + 1;
  return k < mid ? 1 : k === mid ? 2 : 3;
}

export function hanoiMessage(v: Tv, s: HanoiState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  const min = minMoves(s.n);
  if (s.self) {
    if (s.note) return { text: v.tr(s.note === 'bad' ? 'hBad' : s.note === 'limit' ? 'hLimit' : 'hEmpty', { k: s.at }), tone: 'no' };
    if (solved(s.towers)) return s.at === min ? { text: v.tr('hBest', { k: s.at }), tone: 'ok' } : { text: v.tr('hSolved', { k: s.at, m: s.hidden ? '?' : min }), tone: 'ok' };
    if (s.tip) return { text: v.tr('hTip', { d: s.tip.disc, a: PEGS[s.tip.from], b: PEGS[s.tip.to] }), tone: 'info' };
    if (s.picked !== null) return { text: v.tr('hPicked', { d: topDisc(s.towers, s.picked) ?? '', p: PEGS[s.picked as 0] }), tone: 'info' };
    return { text: v.tr('hSelf'), tone: 'info' };
  }
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.at === 0) return { text: v.tr('hStart', { n: s.n }), tone: 'info' };
  if (s.at === min) return { text: v.tr('hEnd', { n: s.n, k: min }), tone: 'ok' };
  const m = s.plan.moves[s.at - 1]!;
  const move = v.tr('hMove', { k: s.at, d: m.disc, a: PEGS[m.from], b: PEGS[m.to] });
  return { text: `${move} ${v.tr(`hPart${phaseOf(s.n, s.at)}`, { m: s.n - 1, n: s.n })}`, tone: 'info' };
}

const discColor = (v: Pick<View, 'th'>, d: number): string => v.th.series[(d - 1) % v.th.series.length]!;

export function drawHanoi(v: View, r: Rect, s: HanoiState): void {
  const wide = !v.compact;
  const min = minMoves(s.n);
  titleRow(v, `Tower of Hanoi${wide ? ` · ${v.tr('hDiscs', { n: s.n })}` : ''}`, r.w, s.self ? v.tr('hMoves', { k: s.at }) : s.hidden ? '' : v.tr('moveOf', { k: s.at, n: min }));
  const bottom = footer(v, r, hanoiMessage(v, s));
  const towers: Rect = { x: 8, y: 34, w: wide ? 440 : r.w - 16, h: s.self ? (wide ? 300 : 196) : wide ? Math.min(228, bottom - 34 - 152) : s.n <= 4 ? 126 : 184 };
  drawTowers(v, towers, s);
  let y = towers.y + towers.h + 10;
  if (!s.self) {
    drawRuler(v, { x: 8, y, w: towers.w, h: wide ? 80 : 82 }, s);
    y += wide ? 86 : 88;
  }
  if (wide) {
    const x = 462;
    const w = r.w - x - 8;
    if (s.self) {
      paragraph(v, v.tr('hRules'), x, 34, w, { size: 13.5, maxLines: 9 });
      drawTile(v, { x, y: 200, w, h: bottom - 200 }, 'hanoi');
      stats(v, { x: 8, y, w: towers.w, h: 54 }, statItems(v, s));
      return;
    }
    const h = codeBox(v, { x, y: 34, w, maxH: 178 }, hanoiSource(s.n), activeLine(s));
    drawOpenCalls(v, { x, y: 34 + h + 10, w, h: bottom - 44 - h }, s);
    stats(v, { x: 8, y, w: towers.w, h: Math.min(54, bottom - y) }, statItems(v, s));
    return;
  }
  // Bei wenigen Scheiben steht statt der Kennzahlen das Programm da (Zug und Zugzahl stehen im Titel)
  if (!s.self && s.n <= 4) {
    const calls = 22 + s.n * 20;
    y += codeBox(v, { x: 8, y, w: r.w - 16, maxH: bottom - y - calls - 8 }, hanoiSource(s.n), activeLine(s)) + 8;
    drawOpenCalls(v, { x: 8, y, w: r.w - 16, h: bottom - y }, s);
    return;
  }
  stats(v, { x: 8, y, w: r.w - 16, h: 48 }, statItems(v, s));
  y += 56;
  if (s.self) {
    y += paragraph(v, v.tr('hRules'), 8, y, r.w - 16, { size: 12.5, maxLines: 6 }) + 6;
    if (bottom - y > 80) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, 'hanoi');
  } else drawOpenCalls(v, { x: 8, y, w: r.w - 16, h: bottom - y }, s);
}
const statItems = (v: View, s: HanoiState) => [
  { label: v.tr('hDone'), value: s.hidden && !s.self ? '?' : v.fmt.num(s.at) },
  { label: v.tr('hMin'), value: s.hidden ? '?' : `2${sup(s.n)} − 1 = ${minMoves(s.n)}` },
];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number): string => [...String(n)].map((d) => SUP[Number(d)]).join('');
function activeLine(s: HanoiState): number {
  if (s.hidden || !s.at) return 0;
  return s.plan.moves[s.at - 1]!.disc === 1 ? 3 : 6;
}

function drawTowers(v: View, r: Rect, s: HanoiState): void {
  const g = v.g;
  const colW = r.w / 3;
  const base = r.y + r.h - 24;
  // Am Handy ist das Feld bei wenigen Scheiben niedriger, dann reichen kürzere Stäbe
  const slots = v.compact && !s.self && s.n <= 4 ? Math.max(3, s.n) : Math.max(5, s.n);
  const dh = Math.min(26, (r.h - 60) / slots);
  const widest = colW - 14;
  g.save();
  roundRect(g, r.x, base, r.w, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fill();
  const last = !s.self && !s.hidden && s.at ? s.plan.moves[s.at - 1]! : null;
  for (let p = 0; p < 3; p++) {
    const cx = r.x + (p + 0.5) * colW;
    const top = base - dh * slots - 16;
    roundRect(g, cx - 4, top, 8, base - top, 4);
    g.fillStyle = withAlpha(v.th.text, 0.25);
    g.fill();
    if (s.self) {
      const box: Rect = { x: r.x + p * colW + 3, y: r.y, w: colW - 6, h: r.h + 6 };
      if (s.picked === p || s.tip?.from === p || s.tip?.to === p) {
        roundRect(g, box.x, box.y, box.w, box.h, 10);
        g.strokeStyle = s.picked === p ? mainColor(v) : warmColor(v);
        g.lineWidth = 2;
        g.setLineDash(s.picked === p ? [] : [6, 4]);
        g.stroke();
        g.setLineDash([]);
      }
      const d = topDisc(s.towers, p);
      v.hit(`peg-${p}`, box, d ? v.tr('hPeg', { p: PEGS[p as 0], d }) : v.tr('hPegEmpty', { p: PEGS[p as 0] }));
    }
    s.towers[p]!.forEach((d, i) => {
      const w = 26 + ((widest - 26) * d) / s.n;
      const lift = s.picked === p && i === s.towers[p]!.length - 1 ? 12 : 0;
      const y = base - (i + 1) * dh - lift;
      const col = discColor(v, d);
      roundRect(g, cx - w / 2, y + 1, w, dh - 2, Math.min(9, dh / 2));
      g.fillStyle = v.th.bg;
      g.fill();
      g.fillStyle = withAlpha(col, v.th.dark ? 0.55 : 0.4);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = last && last.disc === d ? 3.2 : 1.5;
      g.stroke();
      text(v, String(d), cx, y + dh / 2 + 0.5, { size: Math.min(14, dh - 4), weight: 700, align: 'center', base: 'middle' });
    });
    text(v, PEGS[p as 0], cx, r.y + r.h - 1, { size: 14, weight: 700, align: 'center' });
  }
  if (last) {
    // Bogen vom alten zum neuen Stab
    const [x1, x2] = [r.x + (last.from + 0.5) * colW, r.x + (last.to + 0.5) * colW];
    const y = base - dh * slots - 18;
    g.strokeStyle = mainColor(v);
    g.fillStyle = mainColor(v);
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x1, y);
    g.quadraticCurveTo((x1 + x2) / 2, y - 22, x2, y);
    g.stroke();
    const d = Math.sign(x2 - x1);
    g.beginPath();
    g.moveTo(x2 + d, y + 3);
    g.lineTo(x2 - d * 11, y - 1);
    g.lineTo(x2 - d * 5, y - 10);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/** Alle Züge als Balken: Höhe = Nummer der Scheibe. Das Muster links und rechts der Mitte ist gleich. */
function drawRuler(v: View, r: Rect, s: HanoiState): void {
  const g = v.g;
  const { moves } = s.plan;
  const plot: Rect = { x: r.x, y: r.y + 31, w: r.w, h: r.h - 47 };
  text(v, v.tr('hRuler'), r.x, r.y + 11, { size: 12, weight: 600, color: v.th.muted });
  if (s.hidden) {
    text(v, '?', plot.x + plot.w / 2, plot.y + plot.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const bw = plot.w / moves.length;
  g.save();
  moves.forEach((m, i) => {
    const h = (plot.h * m.disc) / s.n;
    const col = discColor(v, m.disc);
    const done = i < s.at;
    g.fillStyle = withAlpha(col, done ? 0.85 : 0.25);
    g.fillRect(plot.x + i * bw + Math.min(2, bw * 0.12), plot.y + plot.h - h, Math.max(1, bw - Math.min(4, bw * 0.24)), h);
    if (bw > 18) text(v, String(m.disc), plot.x + (i + 0.5) * bw, plot.y + plot.h - h - 3, { size: 11, weight: 700, align: 'center' });
  });
  g.restore();
  const mid = minMoves(s.n - 1);
  const labels: [string, number, number][] = [
    [v.tr('hTower', { m: s.n - 1 }), 0, mid],
    [String(s.n), mid, mid + 1],
    [v.tr('hTower', { m: s.n - 1 }), mid + 1, moves.length],
  ];
  if (s.n > 1)
    labels.forEach(([label, a, b], k) => {
      const [x1, x2] = [plot.x + a * bw, plot.x + b * bw];
      const y = plot.y + plot.h + 3;
      const on = s.at > 0 && phaseOf(s.n, s.at) === k + 1;
      g.save();
      g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.4);
      g.lineWidth = on ? 3 : 1.5;
      g.beginPath();
      g.moveTo(x1 + 1, y);
      g.lineTo(x2 - 1, y);
      g.stroke();
      g.restore();
      if (k !== 1 && measure(v, label, 11.5) < x2 - x1) text(v, label, (x1 + x2) / 2, y + 12, { size: 11.5, align: 'center', weight: on ? 700 : 400, color: on ? v.th.text : v.th.muted });
    });
  v.hit('ruler', { x: plot.x, y: r.y, w: plot.w, h: r.h });
}
/** Welcher Zug liegt unter der Tippstelle (1-basiert)? */
export const moveAt = (r: Rect, px: number, n: number): number => Math.max(1, Math.min(minMoves(n), Math.ceil(((px - r.x) / r.w) * minMoves(n))));

/** Offene Aufrufe beim aktuellen Zug, vom ersten bis zum innersten. */
function drawOpenCalls(v: View, r: Rect, s: HanoiState): void {
  text(v, v.tr('hOpen'), r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  if (s.hidden || !s.at) {
    paragraph(v, v.tr(s.hidden ? 'hOpenHidden' : 'hOpenNone'), r.x, r.y + 20, r.w, { size: 13, color: v.th.muted, maxLines: 4 });
    return;
  }
  const { stack } = s.plan.moves[s.at - 1]!;
  const rowH = Math.min(26, (r.h - 20) / Math.max(stack.length, Math.min(s.n, 6)));
  stack.forEach((id, i) => {
    const node = s.plan.trace.nodes[id]!;
    const y = r.y + 20 + i * rowH;
    const inner = i === stack.length - 1;
    const x = r.x + Math.min(12, (r.w * 0.3) / s.n) * i;
    const g = v.g;
    g.save();
    roundRect(g, x, y, r.x + r.w - x, rowH - 3, 6);
    g.fillStyle = withAlpha(inner ? mainColor(v) : v.th.series[4]!, inner ? (v.th.dark ? 0.32 : 0.18) : v.th.dark ? 0.15 : 0.07);
    g.fill();
    g.restore();
    const label = `hanoi(${node.args.join(', ')})`;
    const size = Math.max(11, Math.min(13, rowH - 6));
    text(v, label, x + 8, y + (rowH - 3) / 2 + 0.5, { size, base: 'middle', mono: true, weight: inner ? 700 : 400 });
    if (measure(v, label, size, 700, true) + 80 < r.x + r.w - x && inner) text(v, v.tr('hNow'), r.x + r.w - 8, y + (rowH - 3) / 2 + 0.5, { size: 12, base: 'middle', align: 'right', color: v.th.muted });
  });
}
