/** Skizzen zu den Aufgaben: Sie zeigen nur das, was im Aufgabentext steht, nie das Ergebnis. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawSunglasses } from './art';
import { arrow, path, segment, text, type View } from './common';
import type { Sketch } from './tasks';

const DEG = Math.PI / 180;

/** Filter von vorn: Kreis mit Strichen in Durchlassrichtung (0° = senkrecht). */
function disc(v: View, x: number, y: number, r: number, angle: number | null, label: string, glass = false): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(glass ? v.th.series[0]! : v.th.text, glass ? 0.08 : 0.07);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  if (angle !== null) {
    const c = Math.cos(angle * DEG);
    const s = Math.sin(angle * DEG);
    for (const o of [-0.5, 0, 0.5]) {
      const h = Math.sqrt(1 - o * o) * r * 0.85;
      segment(v, x + c * o * r - s * h, y + s * o * r + c * h, x + c * o * r + s * h, y + s * o * r - c * h, v.th.series[3]!, 2);
    }
  } else if (!glass) text(v, '?', x, y, { size: Math.min(30, r), weight: 800, align: 'center', base: 'middle' });
  text(v, label, x, y + r + 16, { size: 12.5, weight: 700, align: 'center' });
}

function filters(v: View, r: Rect, s: Extract<Sketch, { type: 'filters' }>): void {
  const items: { angle: number | null; label: string; glass?: boolean }[] = s.angles.map((a) => ({ angle: a, label: `${v.fmt.num(a, 0)}°` }));
  if (s.glass) items.splice(1, 0, { angle: null, label: v.tr('skGlass'), glass: true });
  if (s.unknownLast) items.push({ angle: null, label: 'θ = ?' });
  const n = items.length;
  const lead = 44;
  const slot = Math.min((r.w - lead) / n, 150);
  // die Zeile steht in der Mitte
  r = { x: r.x + (r.w - lead - slot * n) / 2, y: r.y, w: lead + slot * n, h: r.h };
  const rad = Math.max(12, Math.min(slot * 0.4, r.h * 0.34, 54));
  const cy = r.y + r.h * 0.5 - 8;
  // Licht von links: unpolarisiert als Stern, polarisiert senkrecht schwingend
  const lx = r.x + 16;
  if (s.unpolarised) for (let k = 0; k < 4; k++) segment(v, lx - 11 * Math.sin(k * 45 * DEG), cy - 11 * Math.cos(k * 45 * DEG), lx + 11 * Math.sin(k * 45 * DEG), cy + 11 * Math.cos(k * 45 * DEG), v.th.series[0]!, 2);
  else arrow(v, lx, cy + 14, lx, cy - 14, v.th.series[0]!, 2.5);
  segment(v, lx + 12, cy, r.x + r.w - slot / 2, cy, v.th.muted, 1, [4, 4]);
  items.forEach((it, i) => disc(v, r.x + lead + slot * (i + 0.5), cy, rad, it.angle, it.label, it.glass));
}

/** Einfallender und gespiegelter Strahl an einer waagerechten Fläche. */
function reflection(v: View, r: Rect, label: string): void {
  const cx = r.x + r.w / 2;
  const sy = r.y + r.h * 0.74;
  const len = Math.min(r.h * 0.75, r.w * 0.4);
  const a = 50 * DEG;
  segment(v, cx - len, sy, cx + len, sy, v.th.text, 2);
  segment(v, cx, sy - len * 0.9, cx, sy + 14, v.th.muted, 1, [4, 4]);
  arrow(v, cx - len * Math.sin(a), sy - len * Math.cos(a), cx, sy, v.th.series[3]!, 3);
  arrow(v, cx, sy, cx + len * Math.sin(a), sy - len * Math.cos(a), v.th.series[3]!, 3);
  text(v, label, cx - len * Math.sin(a), sy - len * Math.cos(a) - 7, { size: 14, weight: 700, align: 'center' });
}

/** Skizze in `r`. */
export function drawSketch(v: View, r: Rect, s: Sketch): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  switch (s.type) {
    case 'filters':
      filters(v, r, s);
      break;
    case 'brewster':
      reflection(v, r, 'θ = ?');
      break;
    case 'reflect':
      reflection(v, r, v.tr('skUnpol'));
      break;
    case 'rope': {
      const w = Math.min(r.w - 20, 360);
      const amp = Math.min(r.h * 0.22, 36);
      const x0 = cx - w / 2;
      if (s.wave === 'light' || s.wave === 'radio' || s.wave === 'sound') {
        // Wellenart nicht zeigen: Sie wäre schon die Antwort
        segment(v, x0, cy, x0 + w, cy, v.th.series[0]!, 2, [6, 6]);
        text(v, '?', cx, cy - 12, { size: 26, weight: 800, color: v.th.series[0]!, align: 'center' });
      } else if (s.wave === 'spring') {
        for (let x = x0; x <= x0 + w; x += 7) {
          const xx = x + 7 * Math.sin((x - x0) / 14);
          segment(v, xx, cy - amp, xx, cy + amp, v.th.series[0]!, 2);
        }
      } else {
        const pts: [number, number][] = [];
        for (let x = 0; x <= w; x += 4) pts.push([x0 + x, cy - amp * Math.sin(x / 22)]);
        path(v, pts, v.th.series[0]!, 3);
      }
      arrow(v, cx - 30, cy + amp + 20, cx + 30, cy + amp + 20, v.th.muted, 2);
      text(v, v.tr('travel'), cx, cy + amp + 38, { size: 12, color: v.th.muted, align: 'center' });
      break;
    }
    case 'lcd': {
      const h = Math.min(r.h * 0.34, 50);
      const w = Math.min(r.w * 0.8, 320);
      const xs = [cx - w / 2, cx, cx + w / 2];
      segment(v, xs[0]! - 14, cy, xs[2]! + 14, cy, v.th.muted, 1, [4, 4]);
      for (const x of [xs[0]!, xs[2]!]) {
        g.fillStyle = withAlpha(v.th.text, 0.14);
        g.fillRect(x - 5, cy - h, 10, h * 2);
      }
      segment(v, xs[0]!, cy - h + 6, xs[0]!, cy + h - 6, v.th.series[3]!, 3);
      text(v, '⊙', xs[2]!, cy, { size: 16, weight: 700, color: v.th.series[3]!, align: 'center', base: 'middle' });
      g.strokeStyle = v.th.series[2]!;
      g.lineWidth = 2;
      g.strokeRect(cx - 30, cy - h, 60, h * 2);
      text(v, s.on ? 'U > 0' : 'U = 0', cx, cy - h - 8, { size: 13, weight: 700, align: 'center' });
      text(v, v.tr('skCrossed'), cx, cy + h + 18, { size: 12, color: v.th.muted, align: 'center' });
      break;
    }
    case 'sky': {
      const R = Math.min(r.w * 0.34, r.h - 30);
      const oy = r.y + r.h - 16;
      segment(v, cx - R - 20, oy, cx + R + 20, oy, v.th.muted, 1.5);
      g.beginPath();
      g.arc(cx, oy, R, Math.PI, Math.PI * 2);
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 1.5;
      g.stroke();
      g.beginPath();
      g.arc(cx - R, oy, 12, 0, Math.PI * 2);
      g.fillStyle = v.th.series[3]!;
      g.fill();
      segment(v, cx, oy, cx, oy - R, v.th.text, 2);
      text(v, 'P', cx + 10, oy - R * 0.6, { size: 14, weight: 700 });
      break;
    }
    case 'head': {
      const w = Math.min(r.w * 0.4, 130);
      g.save();
      g.translate(cx, cy);
      g.rotate(-s.tilt * DEG);
      drawSunglasses(g, v.th, v.image('cinema'), 0, 0, w);
      g.restore();
      segment(v, cx - w, cy, cx + w, cy, v.th.muted, 1, [4, 4]);
      text(v, `${v.fmt.num(s.tilt, 0)}°`, cx + w + 8, cy - 8, { size: 13, weight: 700 });
      break;
    }
    case 'glasses':
      // das Foto der Brille steht darunter
      break;
  }
}
