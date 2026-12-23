/** Ansicht „Rückkopplungen“: verstärkende und dämpfende Wirkungen als Rechenmodell in Runden. */
import { withAlpha, type Rect } from '../../../sim-core';
import { BASE_WARMING, feedbackLimit, feedbackSteps, totalFactor, type Factors } from './model';
import { airColor, arrow, box, chips, extraColor, heatColor, landColor, legend, line, myth, paragraph, table, text, title, wrap, type View } from './common';
import { drawTile, photos, type ImageKey } from './tiles';

export interface FeedbackState {
  factors: Factors;
  rounds: number;
  hidden: boolean;
}

export const MAX_ROUNDS = 12;

export function feedbackMessage(v: Pick<View, 'tr' | 'fmt'>, s: FeedbackState): string {
  if (s.hidden) return v.tr('rVeiled');
  const f = totalFactor(s.factors);
  const steps = feedbackSteps(BASE_WARMING, f, s.rounds);
  const end = feedbackLimit(BASE_WARMING, f);
  return v.tr('rMsg', {
    n: s.rounds,
    s: v.fmt.num(steps[steps.length - 1]!.total, 2),
    f: v.fmt.signed(f, 2),
    e: end === null ? '∞' : v.fmt.num(end, 2),
  });
}

interface Loop {
  key: string;
  factor: number;
  color: string;
  photo: ImageKey;
}

function loops(v: View, s: FeedbackState): Loop[] {
  return [
    { key: 'water', factor: s.factors.water, color: airColor(v), photo: 'wolken' },
    { key: 'ice', factor: s.factors.ice, color: landColor(v), photo: 'eisberg' },
    { key: 'cloud', factor: s.factors.clouds, color: extraColor(v), photo: 'wetterballon' },
  ];
}

/** Eine Kette aus drei Kästen: wärmer → Folge → Wirkung; die Zahl steht rechts davon. */
function chain(v: View, r: Rect, l: Loop): void {
  const fw = v.compact ? 46 : 58;
  const gap = v.compact ? 12 : 18;
  const bw = (r.w - fw - 2 * gap) / 3;
  const size = 12;
  // Ein negativer Wolkenfaktor dämpft statt zu verstärken
  const effect = l.key === 'cloud' && l.factor <= 0 ? (l.factor < 0 ? 'r_cloud2neg' : 'r_cloud2zero') : `r_${l.key}2`;
  const parts = [v.tr('rWarmer'), v.tr(`r_${l.key}1`), v.tr(effect)];
  parts.forEach((p, i) => {
    const x = r.x + i * (bw + gap);
    box(v, { x, y: r.y, w: bw, h: r.h }, { fill: withAlpha(l.color, v.th.dark ? 0.2 : 0.1), stroke: withAlpha(l.color, 0.7), radius: 7 });
    const lines = wrap(v, p, bw - 6, size).slice(0, 3);
    lines.forEach((ln, k) => text(v, ln, x + bw / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 13.5, { size, align: 'center', base: 'middle' }));
    if (i < 2) arrow(v, x + bw + 1, r.y + r.h / 2, x + bw + gap - 1, r.y + r.h / 2, { color: l.color, width: 2 });
  });
  text(v, v.fmt.signed(l.factor, 2), r.x + r.w, r.y + r.h / 2 + 1, { size: 14, weight: 800, align: 'right', base: 'middle', color: v.th.text });
}

/** Balken der Gesamterwärmung nach jeder Runde, gestrichelt der Grenzwert. */
function chart(v: View, r: Rect, s: FeedbackState): void {
  const g = v.g;
  box(v, r);
  const f = totalFactor(s.factors);
  const steps = feedbackSteps(BASE_WARMING, f, MAX_ROUNDS);
  const end = feedbackLimit(BASE_WARMING, f)!;
  const max = Math.max(4, Math.ceil(Math.max(end, BASE_WARMING) + 0.5));
  const left = r.x + 34;
  const right = r.x + r.w - 8;
  const top = r.y + 26;
  const bottom = r.y + r.h - 30;
  const py = (d: number) => bottom - ((bottom - top) * Math.max(0, d)) / max;
  line(v, v.tr('rAxisY'), r.x + 8, r.y + 17, r.w - 16, { size: 12.5, weight: 700 });
  const stepT = max > 10 ? 4 : max > 5 ? 2 : 1;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  for (let d = 0; d <= max; d += stepT) {
    g.beginPath();
    g.moveTo(left, py(d));
    g.lineTo(right, py(d));
    g.stroke();
  }
  const cw = (right - left) / (MAX_ROUNDS + 1);
  steps.forEach((st) => {
    if (st.n > s.rounds || s.hidden) return;
    const x = left + st.n * cw + cw * 0.15;
    g.fillStyle = withAlpha(airColor(v), 0.55);
    g.fillRect(x, py(st.total - st.add), cw * 0.7, bottom - py(st.total - st.add));
    g.fillStyle = heatColor(v);
    g.fillRect(x, Math.min(py(st.total - st.add), py(st.total)), cw * 0.7, Math.abs(py(st.total - st.add) - py(st.total)));
  });
  if (!s.hidden) {
    g.setLineDash([6, 4]);
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(left, py(end));
    g.lineTo(right, py(end));
    g.stroke();
  }
  g.restore();
  for (let d = 0; d <= max; d += stepT) text(v, v.fmt.num(d, 0), left - 5, py(d) + 4, { size: 12, align: 'right', color: v.th.muted });
  for (let n = 0; n <= MAX_ROUNDS; n += 2) text(v, String(n), left + n * cw + cw / 2, bottom + 15, { size: 12, align: 'center', color: v.th.muted });
  text(v, v.tr('rAxisX'), (left + right) / 2, bottom + 27, { size: 12, align: 'center', color: v.th.muted });
}

/** Runde 0 bis 2 und die aktuelle Runde. */
export function roundRows(v: Pick<View, 'fmt' | 'tr'>, s: FeedbackState): string[][] {
  const steps = feedbackSteps(BASE_WARMING, totalFactor(s.factors), s.rounds);
  const pick = steps.length <= 4 ? steps : [...steps.slice(0, 3), steps[steps.length - 1]!];
  return pick.map((st) => [String(st.n), s.hidden ? '?' : v.fmt.signed(st.add, 2), s.hidden ? '?' : v.fmt.num(st.total, 2)]);
}

const actionChips = (v: View, s: FeedbackState) => [
  { id: 'round-0', label: v.tr('rStart'), active: s.rounds === 0 },
  { id: 'round-next', label: v.tr('rNext') },
  { id: 'round-12', label: v.tr('rAll'), active: s.rounds === MAX_ROUNDS },
];

export function drawFeedback(v: View, r: Rect, s: FeedbackState): void {
  const x = 10;
  const w = r.w - 20;
  const bottom = r.h - 6;
  title(v, v.tr('rTitle'), r.w);
  let y = 30;
  const h = v.compact ? 44 : 38;
  for (const l of loops(v, s)) {
    chain(v, { x, y, w, h }, l);
    y += h + 6;
  }
  // Dämpfung: immer da, steckt im Anfangswert
  const damp = s.hidden ? v.tr('rDampOpen') : v.tr('rDamp', { d: v.fmt.num(BASE_WARMING, 2) });
  const dh = wrap(v, damp, w - 16, 12).length * 16 + 10;
  box(v, { x, y, w, h: dh }, { dash: [5, 3] });
  paragraph(v, damp, x + 8, y + 4, w - 16, { size: 12 });
  y += dh + 6;
  const head = [v.tr('rRound'), v.tr('rAdd'), v.tr('rSum')];
  const key = [
    { label: v.tr('rBefore'), color: airColor(v) },
    { label: v.tr('rAdded'), color: heatColor(v) },
    { label: v.tr('rLimit'), color: v.th.text, dashed: true },
  ];
  if (!v.compact) {
    const lw = Math.round(w * 0.6);
    const rx = x + lw + 12;
    const rw = w - lw - 12;
    chart(v, { x, y, w: lw, h: 170 }, s);
    let ry = y;
    ry += table(v, rx, ry, rw, head, roundRows(v, s), { widths: [0.8, 1, 1], rowH: 22 }) + 8;
    chips(v, rx, ry, rw, actionChips(v, s), 3, 34);
    y += 176;
    y += legend(v, x, y, w, key) + 6;
    y += paragraph(v, feedbackMessage(v, s), x, y, w, { size: 13.5, weight: 600 }) + 6;
    y += myth(v, x, y, w, v.tr('mRueck')) + 8;
    photos(v, x, y, w, bottom, [{ key: 'gletscher', caption: 'cGlacier' }, { key: 'polarmeer', caption: 'cPolar' }, { key: 'wolken', caption: 'cVapour' }, { key: 'wetterballon', caption: 'cBalloon' }, { key: 'satellit', caption: 'cSatellite' }], 110);
  } else {
    chart(v, { x, y, w, h: 136 }, s);
    y += 140;
    y += legend(v, x, y, w, key) + 4;
    y += chips(v, x, y, w, actionChips(v, s), 3, 32) + 6;
    y += table(v, x, y, w, head, roundRows(v, s).slice(-2), { widths: [0.8, 1, 1], rowH: 19 }) + 6;
    y += myth(v, x, y, w, v.tr('mRueckShort')) + 6;
    if (bottom - y > 60) drawTile(v, { x, y, w, h: bottom - y }, 'gletscher');
  }
}
