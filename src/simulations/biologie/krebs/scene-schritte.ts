/** Ansicht „Schritte“: Deckgewebe im Schnitt, je nach Zahl der Veränderungen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, paragraph, split, T, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { cell, odd, tag, tissue } from './draw';
import { STAGE_MAX } from './model';
import { STAGES } from './names';

export function drawSchritte(v: PanelView, r: Rect, n: number, t: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.6);
  const s = STAGES[n]!;

  card(v, a, v.th.series[3]!);
  const top = cardTitle(v, a, T(v, 'Gewebe im Schnitt', 'Section through tissue'), v.th.series[3]!);
  const view = { x: a.x + 8, y: top + 2, w: a.w - 16, h: a.y + a.h - top - 24 };
  const geo = tissue(v, view, n, t);
  label(v, T(v, 'schematisch, nicht maßstäblich', 'schematic, not to scale'), a.x + a.w - 12, a.y + a.h - 11, { size: 11.5, align: 'right', color: v.th.muted });
  if (n >= 5) {
    // anderes Organ mit kleiner Tochtergeschwulst
    const rad = Math.min(view.w * 0.13, view.h * 0.14);
    const cx = view.x + view.w - rad - 8;
    const cy = view.y + rad + 8;
    zoomCircle(v, cx, cy, rad, (box) => {
      v.g.fillStyle = withAlpha(v.th.series[3]!, 0.16);
      v.g.fillRect(box.x, box.y, box.w, box.h);
      const c = rad * 0.3;
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) cell(v, cx + i * c * 1.75 + (j % 2) * c * 0.8, cy + j * c * 1.6, c * 0.82, c * 0.74, false, { color: v.th.dark ? '#6d5a52' : '#f0c9ae' });
      for (const [dx, dy] of [
        [0, 0],
        [0.34, 0.1],
        [0.08, 0.34],
        [-0.28, 0.18],
      ] as const)
        cell(v, cx + dx * rad, cy + dy * rad, rad * 0.22, rad * 0.2, true, { seed: Math.round(dx * 50) + 30 });
    }, { x: geo.cx + geo.cw * 2.8, y: geo.vy });
    tag(v, view, T(v, 'anderes Organ', 'another organ'), cx, cy + rad + 14, 'center');
  }

  const accent = v.hide ? v.th.series[4]! : n >= 3 ? odd(v) : v.th.series[2]!;
  card(v, b, accent);
  const x = b.x + 14;
  const w = b.w - 28;
  let y = b.y + 12;
  label(v, T(v, 'Zahl der Veränderungen', 'Number of changes'), x, y + 8, { size: 13, color: v.th.muted });
  y += 20;
  const bw = (w - 5 * STAGE_MAX) / (STAGE_MAX + 1);
  for (let i = 0; i <= STAGE_MAX; i++) {
    const q = { x: x + i * (bw + 5), y, w: bw, h: 32 };
    chip(v, q, String(i), i === n, accent, 15);
    v.hit(`n-${i}`, q, `${T(v, 'Veränderungen', 'changes')}: ${i}`);
  }
  y += 42;
  const end = b.y + b.h - 10;
  if (v.hide) {
    veil(v, { x, y, w, h: Math.min(120, end - y) }, T(v, 'Lösung verdeckt', 'answer hidden'));
    return;
  }
  const title = loc(v, s.title);
  label(v, title, x, y + 9, { size: fit(v, title, 16, w, 700), weight: 700 });
  y += 24;
  label(v, loc(v, s.state), x, y + 8, { size: 13, weight: 650, color: n >= 3 ? odd(v) : v.th.series[2] });
  y += 24;
  const limit = T(v, 'Modell: Zahl und Reihenfolge der Schritte sind von Krebsart zu Krebsart verschieden.', 'Model: number and order of the steps differ from one kind of cancer to another.');
  const room = end - y;
  const used = paragraph(v, loc(v, s.text), x, y, w, { size: 14, maxH: room > 130 ? room - 44 : room });
  if (end - y - used > 30) paragraph(v, limit, x, y + used + 8, w, { size: 12.5, color: v.th.muted, maxH: end - y - used - 8 });
}
