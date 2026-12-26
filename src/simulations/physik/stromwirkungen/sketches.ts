/** Skizzen zu den Aufgaben: zeigen den Aufbau mit den gegebenen Zahlen, nie die Lösung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, coldColor, segment, tag, text, warnColor, type View } from './common';
import { meter, source, wire } from './parts';
import type { CurrentTask } from './tasks';

function resistor(v: View, cx: number, cy: number, w: number, h: number): void {
  const g = v.g;
  g.save();
  roundRect(g, cx - w / 2, cy - h / 2, w, h, 4);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

/** Stromkreis aus Quelle links und Bauteil rechts; gibt die Mitte des rechten Zweigs zurück. */
function loop(v: View, c: Rect, mains = false): { x: number; y: number; x0: number } {
  const x0 = c.x + c.w * 0.2;
  const x1 = c.x + c.w * 0.62;
  const y0 = c.y + 24;
  const y1 = c.y + c.h - 24;
  wire(v, [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ]);
  if (mains) {
    // Wechselspannung: Kreis mit Welle statt Batterie
    const g = v.g;
    const cy = (y0 + y1) / 2;
    g.save();
    g.beginPath();
    g.arc(x0, cy, 15, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    for (let k = -9; k <= 9; k++) g.lineTo(x0 + k, cy - 5 * Math.sin((k / 9) * Math.PI));
    g.stroke();
    g.restore();
  } else source(v, x0, (y0 + y1) / 2);
  return { x: x1, y: (y0 + y1) / 2, x0 };
}

export function drawSketch(v: View, r: Rect, task: CurrentTask): void {
  if (r.h < 70 || r.w < 120) return;
  box(v, r);
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const w = Math.min(r.w - 16, 420);
  const h = Math.min(r.h - 16, 260);
  const c: Rect = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h / 2;
  const L = task.labels.map((l) => l[v.lang]);
  const amber = warnColor(v);
  switch (task.sketch) {
    case 'geraet': {
      const m = loop(v, c, task.labels[0]!.de.startsWith('230'));
      resistor(v, m.x, m.y, 26, 50);
      tag(v, L[0]!, m.x0 + 40, m.y, v.th.text, c, 'left');
      tag(v, L[1]!, m.x + 24, m.y - 14, amber, c, 'left');
      tag(v, L[2]!, m.x + 24, m.y + 16, coldColor(v), c, 'left');
      break;
    }
    case 'koerper': {
      const m = loop(v, c, task.labels[0]!.de.startsWith('230'));
      resistor(v, m.x, m.y, 26, 50);
      meter(v, (m.x + m.x0) / 2, c.y + 24);
      tag(v, L[0]!, m.x0 + 24, m.y, v.th.text, c, 'left');
      tag(v, L[1]!, m.x + 24, m.y - 14, amber, c, 'left');
      tag(v, L[2]!, m.x + 24, m.y + 16, coldColor(v), c, 'left');
      break;
    }
    case 'leiste': {
      const y0 = cy - 26;
      wire(v, [
        [c.x + 4, y0],
        [c.x + c.w - 30, y0],
      ]);
      tag(v, `16\u00a0A`, c.x + 34, y0 - 18, amber, c);
      const step = (c.w - 90) / 3;
      L.forEach((label, i) => {
        const x = c.x + 80 + step * i + step / 2;
        segment(v, x, y0, x, y0 + 30, v.th.text, 2);
        resistor(v, x, y0 + 44, 24, 32);
        tag(v, label, x, y0 + 74, v.th.text, c);
      });
      break;
    }
    case 'galvanik': {
      const bw = Math.min(150, c.w * 0.55);
      const top = c.y + 40;
      const bot = c.y + c.h - 30;
      g.fillStyle = withAlpha(coldColor(v), 0.16);
      g.fillRect(cx - bw / 2, top + 12, bw, bot - top - 12);
      wire(v, [
        [cx - bw / 2, top],
        [cx - bw / 2, bot],
        [cx + bw / 2, bot],
        [cx + bw / 2, top],
      ]);
      for (const s of [-1, 1]) {
        g.fillStyle = withAlpha(v.th.text, 0.45);
        g.fillRect(cx + s * bw * 0.28 - 5, top - 4, 10, bot - top - 10);
        wire(v, [
          [cx + s * bw * 0.28, top - 4],
          [cx + s * bw * 0.28, c.y + 16],
          [cx + s * 10, c.y + 16],
        ]);
      }
      g.save();
      g.translate(cx, c.y + 16);
      g.rotate(-Math.PI / 2);
      source(v, 0, 0);
      g.restore();
      text(v, '+', cx - 20, c.y + 8, { size: 14, weight: 700, align: 'center' });
      text(v, '−', cx + 20, c.y + 8, { size: 14, weight: 700, align: 'center' });
      tag(v, L[0]!, c.x + 30, cy, amber, c);
      tag(v, L[1]!, c.x + c.w - 30, cy, coldColor(v), c);
      tag(v, 'm = ?', cx, c.y + c.h - 12, v.th.text, c);
      break;
    }
    case 'spulen': {
      for (const [i, x] of [c.x + c.w * 0.27, c.x + c.w * 0.73].entries()) {
        const ww = Math.min(90, c.w * 0.3);
        g.fillStyle = withAlpha(v.th.muted, 0.5);
        g.fillRect(x - ww / 2 - 10, cy - 8, ww + 20, 16);
        g.strokeStyle = coldColor(v);
        g.lineWidth = 2;
        const n = i ? 9 : 5;
        for (let k = 0; k < n; k++) {
          g.beginPath();
          g.ellipse(x - ww / 2 + 6 + (k * (ww - 12)) / (n - 1), cy, 4, 18, 0, 0, Math.PI * 2);
          g.stroke();
        }
        tag(v, L[i * 2]!, x, cy - 38, v.th.text, c);
        tag(v, L[i * 2 + 1]!, x, cy + 38, i ? coldColor(v) : amber, c);
      }
      break;
    }
    case 'leitung': {
      g.fillStyle = withAlpha(amber, 0.5);
      roundRect(g, c.x + 30, cy - 10, c.w - 60, 20, 8);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.stroke();
      arrow(v, c.x + 6, cy, c.x + 30, cy, v.th.text, 3);
      arrow(v, c.x + c.w - 30, cy, c.x + c.w - 6, cy, v.th.text, 3);
      tag(v, L[0]!, cx, cy - 28, v.th.text, c);
      tag(v, L[1]!, c.x + 40, cy - 28, amber, c);
      tag(v, L[2]!, c.x + 40, cy + 30, coldColor(v), c);
      tag(v, L[3]!, cx + c.w * 0.18, cy + 30, v.th.text, c);
      break;
    }
    case 'fi': {
      const yL = cy - 30;
      const yN = cy + 30;
      wire(v, [
        [c.x + 4, yL],
        [c.x + c.w - 4, yL],
      ], '#8a5a2b', 3.5);
      wire(v, [
        [c.x + 4, yN],
        [c.x + c.w - 4, yN],
      ], coldColor(v), 3.5);
      g.fillStyle = withAlpha(v.th.text, 0.08);
      roundRect(g, cx - 32, cy - 48, 64, 96, 8);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.stroke();
      text(v, 'FI', cx, cy + 5, { size: 15, weight: 700, align: 'center' });
      arrow(v, c.x + 40, yL, c.x + 66, yL, '#8a5a2b', 3);
      arrow(v, c.x + 66, yN, c.x + 40, yN, coldColor(v), 3);
      tag(v, `L: ${L[0]!}`, c.x + c.w * 0.18, yL - 18, v.th.text, c);
      tag(v, `N: ${L[1]!}`, c.x + c.w * 0.18, yN + 20, v.th.text, c);
      tag(v, 'ΔI = ?', c.x + c.w * 0.82, cy, amber, c);
      break;
    }
    case 'kosten': {
      const bw = Math.min(220, c.w - 20);
      g.fillStyle = withAlpha(v.th.text, 0.05);
      roundRect(g, cx - bw / 2, cy - 50, bw, 100, 8);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.stroke();
      L.forEach((label, i) => text(v, label, cx, cy - 24 + i * 24, { size: 15, weight: 700, align: 'center' }));
      text(v, v.tr('sk_cost'), cx, cy + 66, { size: 13, color: v.th.muted, align: 'center' });
      break;
    }
    default:
      break;
  }
  g.restore();
}
