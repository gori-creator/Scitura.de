/** Ansicht „Reihenfolge legen“: Karten der Reihe nach antippen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cardTitle, card, drawIon, drawNaChannel, frame, label, paragraph, drawChannel, type PanelView } from '../../../sim-core/bio';
import { drawAch } from './draw-synapse';
import { STEPS, type StepId } from './model';

export interface OrderState {
  cards: readonly StepId[];
  /** Karte je Nummer; null = Nummer ist frei */
  picked: readonly (StepId | null)[];
  /** geprüft? */
  checked: boolean;
}

function icon(v: PanelView, id: StepId, x: number, y: number, k: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  if (id === 'ankunft') {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.beginPath();
    for (const [a, b] of [[-15, 6], [-7, 6], [-3, -12], [2, 11], [6, 6], [15, 6]] as const) g.lineTo(a, b);
    g.stroke();
  } else if (id === 'calcium') {
    drawChannel(g, v.th, 0, 0, { width: 24, height: 28, open: 1, color: v.th.series[3]! });
    drawIon(v, 0, -2, 5, 'ca');
  } else if (id === 'vesikel') {
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-16, 10);
    g.lineTo(-7, 10);
    g.arc(0, -1, 11, Math.PI * 0.72, Math.PI * 2.28);
    g.lineTo(16, 10);
    g.stroke();
    drawAch(v, 0, -3, 2.8);
    drawAch(v, 0, 9, 2.8);
  } else if (id === 'diffusion') {
    for (const [a, b] of [[-9, -8], [5, -9], [-4, 1], [10, 2], [-10, 10], [4, 11]] as const) drawAch(v, a, b, 2.9);
  } else if (id === 'bindung') {
    drawChannel(g, v.th, 0, 5, { width: 26, height: 20, open: 0.4, color: v.th.series[0]! });
    drawAch(v, -8, -8, 3);
    drawAch(v, 9, -8, 3);
  } else if (id === 'einstrom') {
    drawNaChannel(v, 0, 0, 24, 26, 'offen');
    drawIon(v, 0, -9, 4.6, 'na');
    drawIon(v, 0, 3, 4.6, 'na');
  } else {
    drawAch(v, 0, -6, 4.2, 0);
    drawAch(v, 0, 8, 4.2, 1);
  }
  g.restore();
}

export function drawOrder(v: PanelView, r: Rect, s: OrderState): void {
  const f = frame(r);
  const { pad, inner } = f;
  const all: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const g = v.g;
  const done = s.checked && STEPS.every((id, i) => id === s.picked[i]);
  const accent = s.checked ? (done ? v.th.series[2]! : v.th.series[1]!) : v.th.series[4]!;
  card(v, all, accent);
  let y = cardTitle(v, all, v.tr('orderTitle'), accent, v.tr('orderShort'));
  const x = all.x + inner;
  const w = all.w - 2 * inner;
  const text = s.checked ? (done ? v.tr('orderOk') : v.tr('orderNo', { n: s.picked.filter((id, i) => id === STEPS[i]).length })) : v.tr('orderHow');
  y += paragraph(v, text, x, y, w, { size: 13.5, color: s.checked ? accent : undefined, maxH: 40 }) + 8;
  const cols = f.narrow ? 1 : 2;
  const rows = Math.ceil(s.cards.length / cols);
  const gap = f.narrow ? 6 : 10;
  const cw = (w - (cols - 1) * gap) / cols;
  const ch = Math.min(82, (all.y + all.h - y - 10 - (rows - 1) * gap) / rows);
  // gelöst: in der richtigen Reihenfolge zeigen
  const list = done ? STEPS : s.cards;
  list.forEach((id, i) => {
    const b: Rect = { x: x + Math.floor(i / rows) * (cw + gap), y: y + (i % rows) * (ch + gap), w: cw, h: ch };
    const at = s.picked.indexOf(id);
    const on = at >= 0;
    const ok = STEPS[at] === id;
    const c = !on ? v.th.muted : s.checked ? v.th.series[ok ? 2 : 1]! : v.th.series[4]!;
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fillStyle = withAlpha(c, on ? 0.16 : 0.07);
    g.fill();
    g.strokeStyle = withAlpha(c, on ? 0.9 : 0.35);
    g.lineWidth = on ? 1.8 : 1;
    g.stroke();
    const cy = b.y + b.h / 2;
    g.beginPath();
    g.arc(b.x + 22, cy, 13, 0, Math.PI * 2);
    g.fillStyle = on ? c : withAlpha(v.th.text, 0.08);
    g.fill();
    if (on) label(v, String(at + 1), b.x + 22, cy + 0.5, { size: 14, weight: 750, align: 'center', color: v.th.dark ? '#0f1620' : '#ffffff' });
    icon(v, id, b.x + 60, cy, Math.min(1, ch / 44));
    const tw = b.w - 92;
    const probe = paragraph(v, v.tr(`ca_${id}`), b.x + 84, 0, tw, { size: 13.5, draw: false, maxH: b.h - 4 });
    paragraph(v, v.tr(`ca_${id}`), b.x + 84, cy - probe / 2, tw, { size: 13.5, maxH: b.h - 4 });
    if (!done) v.hit(`o_${id}`, b, v.tr(`ca_${id}`));
  });
}
