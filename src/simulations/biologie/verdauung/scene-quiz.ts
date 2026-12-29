/** Bilder zu den Übungsaufgaben: Liste zum Ordnen, markiertes Organ, Tropfen, Rohr. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, wrap, type PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { drawBody, fitBody, organColors } from './organs';
import type { TaskFigure } from './tasks';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'liste') {
    const h = Math.min(58, r.h / 4 - 6);
    const w = Math.min(r.w, 340);
    const x = r.x + (r.w - w) / 2;
    const y0 = r.y + (r.h - 4 * (h + 6)) / 2;
    f.items.forEach((item, i) => {
      const y = y0 + i * (h + 6);
      const c = v.th.series[i % 5]!;
      roundRect(g, x, y, w, h, 10);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.22 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(c, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      label(v, String(i + 1), x + 16, y + h / 2 + 0.5, { size: 17, weight: 750, align: 'center' });
      const size = h < 34 ? 12 : 14;
      const lines = h < 34 ? [item[v.lang]] : wrap(v, item[v.lang], w - 40, size, 600).slice(0, 3);
      lines.forEach((t, k) => label(v, t, x + 32, y + h / 2 + (k - (lines.length - 1) / 2) * (size + 3), { size: fit(v, t, size, w - 36, 600), weight: 600 }));
    });
    return;
  }
  if (f.type === 'teil') {
    drawBody(v, fitBody(r), { mark: f.organ });
    return;
  }
  if (f.type === 'tropfen') {
    const oil = mixColor(v.th.series[3]!, '#ffd21f', 0.6);
    const R = Math.min(r.w * 0.2, r.h * 0.34);
    const cy = r.y + r.h / 2;
    drawSphere(g, r.x + r.w * 0.24, cy, R, oil, { dark: v.th.dark });
    label(v, '→', r.x + r.w * 0.5, cy, { size: 26, align: 'center' });
    // viele kleine Tropfen (nur als Bild, nicht abzählbar)
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4;
      const d = R * 1.05 * Math.sqrt(i / 26);
      drawSphere(g, r.x + r.w * 0.76 + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.16, oil, { dark: v.th.dark });
    }
    return;
  }
  // aufgeschnittenes Rohrstück
  const c = organColors(v);
  const len = r.w * 0.72;
  const R = Math.min(r.h * 0.28, len * 0.22);
  const x0 = r.x + (r.w - len) / 2;
  const cy = r.y + r.h / 2 - 6;
  const gr = g.createLinearGradient(0, cy - R, 0, cy + R);
  gr.addColorStop(0, mixColor(c.small, '#000000', 0.15));
  gr.addColorStop(0.45, mixColor(c.small, '#ffffff', 0.25));
  gr.addColorStop(1, mixColor(c.small, '#000000', 0.25));
  g.beginPath();
  g.moveTo(x0, cy - R);
  g.lineTo(x0 + len, cy - R);
  g.ellipse(x0 + len, cy, R * 0.34, R, 0, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x0, cy + R);
  g.ellipse(x0, cy, R * 0.34, R, 0, Math.PI / 2, -Math.PI / 2);
  g.fillStyle = gr;
  g.fill();
  g.beginPath();
  g.ellipse(x0 + len, cy, R * 0.34, R, 0, 0, Math.PI * 2);
  g.fillStyle = mixColor(c.small, '#000000', 0.4);
  g.fill();
  label(v, 'l', x0 + len / 2, cy + R + 14, { size: 16, weight: 700, align: 'center' });
  label(v, 'd', x0 + len + R * 0.34 + 12, cy, { size: 16, weight: 700 });
}
