/**
 * Ansicht „Takt“: taktzustandsgesteuertes D-Latch gegen
 * taktflankengesteuertes D-Flipflop im Zeitdiagramm, dazu das getaktete
 * RS-Flipflop.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGate, strokeSignal } from '../../../sim-core/info';
import { card, heading, paragraph, text, type View } from './common';
import { drawDiagram, type DiagramRow } from './diagram';
import { clockedRs, clockSamples, dFlipFlop, dLatch, parsePattern, risingEdges, SAMPLES, samplesOf, type Level } from './model';
import { chipRow } from './parts';
import { drawBlock } from './schematic';
import { tileRow } from './tiles';

export interface ClockState {
  type: 'd' | 'rs';
  d: string;
  r: string;
  /** Zeit in halben Abschnitten (0 … 31). */
  t: number;
}

export const clockTime = (t: number): number => Math.max(0, Math.min(Math.floor(t), SAMPLES - 1));

export interface ClockSignals {
  c: (0 | 1)[];
  d: (0 | 1)[];
  r: (0 | 1)[];
  latch: (0 | 1)[];
  ff: (0 | 1)[];
  rs: Level[];
}

export function signalsOf(s: ClockState): ClockSignals {
  const c = clockSamples();
  const d = samplesOf(parsePattern(s.d));
  const r = samplesOf(parsePattern(s.r));
  return { c, d, r, latch: dLatch(d, c), ff: dFlipFlop(d, c), rs: clockedRs(d, r, c) };
}

const levelText = (x: Level): string => (x === 'x' ? '?' : x === 'v' ? '0' : String(x));

/** Satz zur aktuellen Zeit (auch für Bildschirmleser). */
export function clockSentence(v: Pick<View, 'tr' | 'hidden' | 'blocked'>, s: ClockState): string {
  if (v.hidden) return v.tr(v.blocked ? 'locked' : s.type === 'd' ? 'ckAsk' : 'ckAskRs');
  const sig = signalsOf(s);
  const t = clockTime(s.t);
  const c = sig.c[t]!;
  const edge = risingEdges(sig.c).includes(t);
  if (s.type === 'rs') {
    const q = sig.rs[t]!;
    if (q === 'v') return v.tr('ckRsBad');
    if (q === 'x') return v.tr('ckRsUnknown');
    return v.tr(c ? 'ckRsOpen' : 'ckRsClosed', { q: levelText(q) });
  }
  if (edge) return v.tr('ckEdge', { d: sig.d[t]!, q: sig.ff[t]! });
  const diff = sig.latch[t] !== sig.ff[t];
  const base = v.tr(c ? 'ckHigh' : 'ckLow', { l: sig.latch[t]!, f: sig.ff[t]! });
  return diff ? `${base} ${v.tr('ckDiffer')}` : base;
}

/** Zahl der halben Abschnitte, in denen Latch und Flipflop verschieden sind. */
export function differences(s: ClockState): number {
  const sig = signalsOf(s);
  return sig.latch.filter((x, i) => x !== sig.ff[i]).length;
}

function rows(v: View, s: ClockState, sig: ClockSignals): DiagramRow[] {
  const th = v.th;
  const tap = (key: 'd' | 'r', name: string) => ({
    width: 2,
    id: (cell: number) => `${key}${cell}`,
    label: (cell: number) => v.tr('kCell', { n: name, k: cell + 1, v: parsePattern(key === 'd' ? s.d : s.r)[cell]! }),
  });
  const clock: DiagramRow = { label: 'C', values: sig.c, color: th.series[4]!, rule: true };
  if (s.type === 'rs')
    return [
      clock,
      { label: 'S', values: sig.d, color: th.series[3]!, tap: tap('d', 'S') },
      { label: 'R', values: sig.r, color: th.series[3]!, tap: tap('r', 'R'), rule: true },
      { label: 'Q', values: sig.rs, color: th.series[0]!, veil: v.hidden },
    ];
  return [
    clock,
    { label: 'D', values: sig.d, color: th.series[3]!, tap: tap('d', 'D'), rule: true },
    { label: v.tr('rowLatch'), values: sig.latch, color: th.series[0]!, veil: v.hidden },
    { label: v.tr('rowFf'), values: sig.ff, color: th.series[2]!, veil: v.hidden },
  ];
}

/** Getaktetes RS: zwei UND-Gatter vor dem RS-Speicher. */
function drawClockedRs(v: View, r: Rect, now: { s: 0 | 1; r: 0 | 1; c: 0 | 1; q: Level }): void {
  const g = v.g;
  const th = v.th;
  const u = Math.min(r.w / 300, r.h / 110);
  const ox = r.x + (r.w - 300 * u) / 2;
  const oy = r.y + (r.h - 110 * u) / 2;
  const P = (x: number, y: number) => ({ x: ox + x * u, y: oy + y * u });
  const R = (x: number, y: number, w: number, h: number): Rect => ({ x: ox + x * u, y: oy + y * u, w: w * u, h: h * u });
  const wire = (pts: [number, number][], x: 0 | 1 | null) => strokeSignal(g, th, pts.map(([a, b]) => P(a, b)), v.hidden && x === null ? 0 : x, 13 * u);
  const set = (now.s && now.c) as 0 | 1;
  const reset = (now.r && now.c) as 0 | 1;
  wire(
    [
      [28, 18],
      [88, 18],
    ],
    now.s,
  );
  wire(
    [
      [28, 92],
      [88, 92],
    ],
    now.r,
  );
  wire(
    [
      [28, 55],
      [60, 55],
      [60, 38],
      [88, 38],
    ],
    now.c,
  );
  wire(
    [
      [60, 55],
      [60, 72],
      [88, 72],
    ],
    now.c,
  );
  wire(
    [
      [128, 28],
      [190, 28],
    ],
    set,
  );
  wire(
    [
      [128, 82],
      [190, 82],
    ],
    reset,
  );
  const q = v.hidden || now.q === 'x' || now.q === 'v' ? (v.hidden ? 0 : now.q === 'v' ? 0 : null) : now.q;
  wire(
    [
      [240, 28],
      [272, 28],
    ],
    q,
  );
  drawGate(g, th, R(88, 8, 40, 40), 'and', { style: v.style });
  drawGate(g, th, R(88, 62, 40, 40), 'and', { style: v.style });
  g.save();
  roundRect(g, ox + 190 * u, oy + 10 * u, 50 * u, 90 * u, 3);
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.09);
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  const lab = (s: string, x: number, y: number, align: CanvasTextAlign = 'center') => text(v, s, P(x, y).x, P(x, y).y, { size: 13, weight: 700, align, base: 'middle' });
  lab('S', 20, 18, 'right');
  lab('C', 20, 55, 'right');
  lab('R', 20, 92, 'right');
  lab('S', 198, 28, 'left');
  lab('R', 198, 82, 'left');
  lab(v.hidden ? 'Q' : `Q = ${levelText(now.q)}`, 246, 14, 'left');
}

export function drawClockView(v: View, r: Rect, s: ClockState): void {
  const pad = 8;
  const sig = signalsOf(s);
  const t = clockTime(s.t);
  const kinds = (cr: Rect) =>
    chipRow(v, cr, [
      { id: 'ff-d', label: v.tr('ckTypeD'), active: s.type === 'd' },
      { id: 'ff-rs', label: v.tr('ckTypeRs'), active: s.type === 'rs' },
    ]);
  const symbols = (sr: Rect, compact: boolean) => {
    if (s.type === 'rs') {
      drawClockedRs(v, sr, { s: sig.d[t]!, r: sig.r[t]!, c: sig.c[t]!, q: sig.rs[t]! });
      return;
    }
    const w = (sr.w - 8) / 2;
    (['latch', 'ff'] as const).forEach((kind, i) => {
      const x = sr.x + i * (w + 8);
      text(v, v.tr(kind === 'latch' ? 'latchName' : 'ffName'), x + w / 2, sr.y + 12, { size: compact ? 12 : 13.5, weight: 700, align: 'center' });
      const out = kind === 'latch' ? sig.latch[t]! : sig.ff[t]!;
      drawBlock(v, { x: x + 8, y: sr.y + 18, w: w - 16, h: sr.h - 38 }, kind, { q: v.hidden ? '?' : out });
      text(v, v.tr(kind === 'latch' ? 'latchRule' : 'ffRule'), x + w / 2, sr.y + sr.h - 6, { size: compact ? 11 : 12.5, align: 'center', color: v.th.muted });
    });
  };
  const diagram = (dr: Rect) =>
    drawDiagram(v, dr, {
      rows: rows(v, s, sig),
      count: SAMPLES,
      now: t,
      edges: s.type === 'd' ? risingEdges(sig.c) : [],
      tick: (i) => (i % 2 === 1 && (i % 4 === 1 || !v.compact) ? String((i + 1) / 2) : ''),
      paired: true,
      timeTap: true,
      labelW: v.compact ? 36 : 46,
    });
  const sentence = clockSentence(v, s);
  const bad = !v.hidden && s.type === 'rs' && (sig.rs[t] === 'v' || sig.rs[t] === 'x');
  const color = bad ? v.th.series[1]! : v.th.text;
  const hint = v.tr(s.type === 'd' ? 'ckTapD' : 'ckTapRs');
  const tiles = [
    { key: 'quarz', caption: v.tr('capQuartz') },
    { key: 'drehkreuz', caption: v.tr('capTurnstile') },
    { key: 'ampel', caption: v.tr('capSignal') },
  ] as const;

  if (v.compact) {
    const x = r.x + pad;
    const w = r.w - 2 * pad;
    let y = r.y + pad;
    kinds({ x, y, w, h: 44 });
    y += 50;
    symbols({ x, y, w, h: 136 }, true);
    y += 142;
    diagram({ x, y, w, h: 204 });
    y += 210;
    y += paragraph(v, sentence, x, y, w, { size: 13.5, weight: 700, maxLines: 4, color }) + 4;
    y += paragraph(v, hint, x, y, w, { size: 12, color: v.th.muted, maxLines: 3 }) + 8;
    tileRow(v, { x, y, w, h: r.y + r.h - pad - y }, tiles, 130);
    return;
  }

  const top: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: 270 };
  card(v, top, v.th.series[2]);
  heading(v, v.tr('diagramClock'), top.x + 14, top.y + 24);
  kinds({ x: top.x + top.w - 424, y: top.y + 8, w: 414, h: 30 });
  diagram({ x: top.x + 10, y: top.y + 44, w: top.w - 22, h: top.h - 52 });
  const by = top.y + top.h + pad;
  const bh = r.y + r.h - pad - by;
  const left: Rect = { x: top.x, y: by, w: top.w * 0.5, h: bh };
  const right: Rect = { x: left.x + left.w + pad, y: by, w: top.w - left.w - pad, h: bh };
  card(v, left);
  card(v, right);
  symbols({ x: left.x + 8, y: left.y + 8, w: left.w - 16, h: Math.min(left.h - 16, 160) }, false);
  const x = right.x + 12;
  const w = right.w - 24;
  let y = right.y + 10;
  y += paragraph(v, sentence, x, y, w, { size: 14, weight: 700, maxLines: 3, color }) + 4;
  y += paragraph(v, hint, x, y, w, { size: 12, color: v.th.muted, maxLines: 2 }) + 6;
  tileRow(v, { x, y, w, h: right.y + right.h - 6 - y }, tiles, 130);
}
