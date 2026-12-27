/**
 * Ansicht „Zähler“: D-Flipflops, deren Q̄ auf D zurückgeführt ist, halbieren
 * jeweils die Frequenz und zählen zusammen im Binärsystem.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formatBits, strokeSignal, subscriptNumber } from '../../../sim-core/info';
import { card, heading, paragraph, QN, sub, text, type View } from './common';
import { drawDiagram, type DiagramRow } from './diagram';
import { countAfter, counterRun, dividedFrequency, MAX_PULSES, QUARTZ_HZ, QUARTZ_STAGES, valuesOf, type Bit } from './model';
import { chipRow, drawTable } from './parts';
import { tileRow } from './tiles';

export interface CounterState {
  stages: number;
  pulses: number;
  /** Taktfrequenz in Hertz. */
  freq: number;
}

export function counterSentence(v: Pick<View, 'tr' | 'hidden' | 'blocked'>, s: CounterState): string {
  if (v.hidden) return v.tr(v.blocked ? 'locked' : 'cntAsk');
  const value = countAfter(s.pulses, s.stages);
  const m = valuesOf(s.stages);
  const base = v.tr(s.pulses === 1 ? 'cntOne' : 'cntMany', { p: s.pulses, b: formatBits(value, s.stages), v: value });
  return s.pulses >= m ? `${base} ${v.tr('cntWrap', { m })}` : base;
}

/** Kette der Stufen; `outs` = Ausgänge Q₀ …, `null` = verdeckt. */
function drawChain(v: View, r: Rect, stages: number, outs: (Bit | null)[], clock: Bit): void {
  const g = v.g;
  const th = v.th;
  const lead = 28;
  const slot = Math.min(130, (r.w - lead) / stages);
  const x0 = r.x + (r.w - lead - slot * stages) / 2 + lead;
  const bw = Math.min(58, slot - 26);
  const bh = Math.min(62, r.h - 34);
  const top = r.y + 24;
  const yd = top + bh * 0.26;
  const yc = top + bh * 0.74;
  text(v, 'C', x0 - 24, yc + 1, { size: 13, weight: 700, align: 'center', base: 'middle' });
  strokeSignal(g, th, [{ x: x0 - 16, y: yc }, { x: x0 + (slot - bw) / 2, y: yc }], clock, 12);
  for (let k = 0; k < stages; k++) {
    const x = x0 + k * slot + (slot - bw) / 2;
    const q = outs[k]!;
    const nq = q === null ? 0 : ((1 - q) as Bit);
    // Rückführung: Q̄ oben herum auf D
    strokeSignal(g, th, [{ x: x + bw, y: yc }, { x: x + bw + 7, y: yc }, { x: x + bw + 7, y: top - 10 }, { x: x - 7, y: top - 10 }, { x: x - 7, y: yd }, { x, y: yd }], nq, 10);
    // Q̄ taktet die nächste Stufe
    if (k < stages - 1) strokeSignal(g, th, [{ x: x + bw + 7, y: yc }, { x: x + slot, y: yc }], nq, 10);
    g.save();
    roundRect(g, x, top, bw, bh, 3);
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.09);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.moveTo(x, yc - 5);
    g.lineTo(x + 8, yc);
    g.lineTo(x, yc + 5);
    g.stroke();
    g.restore();
    text(v, 'D', x + 4, yd + 1, { size: 11, weight: 700, base: 'middle' });
    text(v, 'Q', x + bw - 4, yd + 1, { size: 11, weight: 700, base: 'middle', align: 'right' });
    text(v, QN, x + bw - 4, yc + 1, { size: 11, weight: 700, base: 'middle', align: 'right' });
    text(v, `Q${sub(k)} = ${q === null ? '?' : q}`, x + bw / 2, top + bh + 17, { size: 13, mono: true, weight: q === 1 ? 700 : 400, align: 'center' });
  }
}

export function drawCounterView(v: View, r: Rect, s: CounterState): void {
  const pad = 8;
  const run = counterRun(s.stages);
  const sample = Math.min(2 * s.pulses, MAX_PULSES * 2);
  // Nach p Takten steht die Marke hinter der p-ten steigenden Flanke
  const at = Math.max(0, sample - 1);
  const outs = Array.from({ length: s.stages }, (_, k) => (v.hidden ? null : run.q[k]![at]!));
  const value = countAfter(s.pulses, s.stages);
  const names = Array.from({ length: s.stages }, (_, k) => `Q${sub(k)}`);
  const rows: DiagramRow[] = [
    { label: 'C', values: run.clock, color: v.th.series[4]!, rule: true },
    ...names.map((label, k) => ({ label, values: run.q[k]!, color: v.th.series[k % 2 ? 2 : 0]!, veil: v.hidden })),
  ];
  const diagram = (dr: Rect) =>
    drawDiagram(v, dr, {
      rows,
      count: run.clock.length,
      now: at,
      edges: Array.from({ length: MAX_PULSES }, (_, i) => 2 * i + 1),
      tick: (i) => (i % 2 === 1 && (!v.compact || i % 4 === 3) ? String((i + 1) / 2) : ''),
      timeTap: true,
      labelW: 30,
    });
  const stageRow = (cr: Rect) =>
    chipRow(
      v,
      cr,
      [1, 2, 3, 4].map((k) => ({ id: `k-${k}`, label: v.tr(k === 1 ? 'stageOne' : 'stageMany', { k }), active: s.stages === k })),
      12.5,
    );
  const freqRow = (cr: Rect) =>
    chipRow(
      v,
      cr,
      [16, 1000, QUARTZ_HZ].map((f) => ({ id: `fq-${f}`, label: `${v.fmt.num(f)} Hz`, active: s.freq === f })),
      12.5,
    );
  const over = v.lang === 'de' ? ':' : '÷';
  const table = (x: number, y: number, w: number) =>
    drawTable(
      v,
      x,
      y,
      w,
      [v.tr('colAt'), v.tr('colFreq'), v.tr('colDiv')],
      [
        { cells: ['C', `${v.fmt.num(s.freq)} Hz`, `${over}1`] },
        ...names.map((n, k) => ({ cells: [n, v.hidden ? '?' : `${v.fmt.num(dividedFrequency(s.freq, k + 1))} Hz`, v.hidden ? '?' : `${over}${valuesOf(k + 1)}`] })),
      ],
      [1.6, 2.4, 1.6],
      21,
    );
  const sentence = counterSentence(v, s);
  const stand = v.hidden ? v.tr('cntValueAsk') : `${formatBits(value, s.stages)}${subscriptNumber(2)} = ${value}`;
  const quartz = v.tr('quartz', { f: v.fmt.num(QUARTZ_HZ), k: QUARTZ_STAGES });
  const tiles = [
    { key: 'uhr', caption: v.tr('capWatch') },
    { key: 'quarz', caption: v.tr('capQuartz2') },
    { key: 'stift', caption: v.tr('capPen') },
  ] as const;

  if (v.compact) {
    const x = r.x + pad;
    const w = r.w - 2 * pad;
    let y = r.y + pad;
    stageRow({ x, y, w, h: 40 });
    y += 44;
    drawChain(v, { x, y, w, h: 108 }, s.stages, outs, run.clock[at]!);
    y += 110;
    diagram({ x, y, w, h: 24 + (s.stages + 1) * 27 });
    y += 30 + (s.stages + 1) * 27;
    text(v, stand, x + w / 2, y + 16, { size: 17, weight: 700, mono: true, align: 'center' });
    y += 24;
    y += paragraph(v, sentence, x, y, w, { size: 12.5, maxLines: 3 }) + 6;
    freqRow({ x, y, w, h: 34 });
    y += 40;
    y += table(x, y, w) + 6;
    if (r.y + r.h - y > 40) y += paragraph(v, quartz, x, y, w, { size: 12, color: v.th.muted, maxLines: 4 }) + 8;
    tileRow(v, { x, y, w, h: r.y + r.h - pad - y }, tiles, 120);
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.63, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[2]);
  card(v, right);
  let x = left.x + 12;
  let w = left.w - 24;
  let y = left.y + 10;
  stageRow({ x, y, w, h: 30 });
  y += 38;
  drawChain(v, { x, y, w, h: 112 }, s.stages, outs, run.clock[at]!);
  y += 116;
  const dh = Math.min(left.y + left.h - 60 - y, 24 + (s.stages + 1) * 40);
  diagram({ x, y, w, h: dh });
  y += dh + 8;
  paragraph(v, sentence, x, y, w, { size: 13.5, weight: 700, maxLines: 3 });

  x = right.x + 12;
  w = right.w - 24;
  y = right.y + 12;
  heading(v, v.tr('cntValue'), x, y + 11);
  y += 18;
  text(v, stand, x, y + 18, { size: 21, weight: 700, mono: true });
  y += 32;
  freqRow({ x, y, w, h: 28 });
  y += 36;
  y += table(x, y, w) + 8;
  y += paragraph(v, quartz, x, y, w, { size: 12, color: v.th.muted, maxLines: 4 }) + 8;
  tileRow(v, { x, y, w, h: right.y + right.h - 8 - y }, tiles.slice(0, 2), 140);
}
