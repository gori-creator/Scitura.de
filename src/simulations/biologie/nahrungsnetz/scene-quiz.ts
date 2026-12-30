/** Bilder zu den Übungsaufgaben: einzelne Lebewesen, Ketten, Pfeil. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';
import { arrow, drawOrganism, plate, speciesName, type Organism } from './common';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  const box = (items: readonly Organism[], arrows: boolean, hidden?: number) => {
    const n = items.length;
    const gapX = arrows ? Math.min(46, r.w * 0.1) : 14;
    const w = Math.min(150, (r.w - (n - 1) * gapX) / n);
    const s = Math.min(w, r.h - 36, 130);
    const x0 = r.x + (r.w - n * w - (n - 1) * gapX) / 2;
    const cy = r.y + (r.h - 24) / 2;
    items.forEach((id, i) => {
      const x = x0 + i * (w + gapX) + w / 2;
      if (i === hidden) {
        roundRect(g, x - s * 0.45, cy - s * 0.45, s * 0.9, s * 0.9, 12);
        g.fillStyle = withAlpha(v.th.series[4]!, 0.14);
        g.fill();
        label(v, '?', x, cy, { size: Math.min(40, s * 0.5), weight: 800, align: 'center' });
      } else {
        drawOrganism(v, id, x, cy, s);
        plate(v, speciesName(v, id), x, cy + s / 2 + 12, w + gapX * 0.6);
      }
      if (arrows && i + 1 < n) arrow(v, { x: x + w / 2 - 2, y: cy }, { x: x + w / 2 + gapX + 2, y: cy }, { color: v.th.series[2]!, vertical: false, width: 2.6 });
    });
  };
  if (f.type === 'arten') box(f.items, false);
  else if (f.type === 'kette') box(f.items, true, f.hidden);
  else {
    // Stufen eines Netzes: schmale Balken als Platzhalter (ohne Zahlen)
    const w = Math.min(r.w * 0.8, 320);
    const h = Math.min(30, r.h / 3 - 6);
    for (let i = 0; i < 3; i++) {
      const bw = w * (1 - i * 0.28);
      const y = r.y + r.h / 2 + (1 - i) * (h + 6) - h / 2;
      roundRect(g, r.x + (r.w - bw) / 2, y, bw, h, 6);
      g.fillStyle = withAlpha(v.th.series[4]!, 0.28);
      g.fill();
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 1.4;
      g.stroke();
      label(v, v.tr(`ts${i + 1}`), r.x + r.w / 2, y + h / 2 + 0.5, { size: 13, weight: 700, align: 'center' });
    }
  }
}
