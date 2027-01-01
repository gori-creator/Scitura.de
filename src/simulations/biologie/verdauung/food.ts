/** Lebensmittel der Ansicht „Mahlzeit“: Fotos, sonst gezeichnet. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import type { FoodId } from './model';

function photo(v: PanelView, key: string, r: Rect, round = false): boolean {
  const img = v.image(key);
  if (!img) return false;
  const g = v.g;
  const k = Math.min(r.w / img.width, r.h / img.height);
  const w = img.width * k;
  const h = img.height * k;
  g.save();
  if (round) {
    roundRect(g, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h, w * 0.16);
    g.clip();
  }
  if (v.th.dark) g.globalAlpha = 0.9;
  g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  g.restore();
  return true;
}

function bread(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  const crust = mixColor(v.th.series[3]!, '#4a2500', 0.45);
  const crumb = mixColor(v.th.series[3]!, '#fff3d6', 0.7);
  g.beginPath();
  g.moveTo(cx - 34 * s, cy + 36 * s);
  g.lineTo(cx - 36 * s, cy - 6 * s);
  g.bezierCurveTo(cx - 52 * s, cy - 34 * s, cx - 14 * s, cy - 46 * s, cx, cy - 42 * s);
  g.bezierCurveTo(cx + 14 * s, cy - 46 * s, cx + 52 * s, cy - 34 * s, cx + 36 * s, cy - 6 * s);
  g.lineTo(cx + 34 * s, cy + 36 * s);
  g.closePath();
  g.fillStyle = crumb;
  g.fill();
  g.strokeStyle = crust;
  g.lineWidth = 5 * s;
  g.lineJoin = 'round';
  g.stroke();
  g.fillStyle = withAlpha(crust, 0.3);
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.arc(cx + (((i * 29) % 56) - 28) * s, cy + (((i * 17) % 56) - 24) * s, (1.4 + (i % 3)) * s, 0, Math.PI * 2);
    g.fill();
  }
}

function drawn(v: PanelView, id: FoodId, cx: number, cy: number, s: number): void {
  const g = v.g;
  const dark = v.th.dark;
  if (id === 'brot' || id === 'butterbrot') {
    bread(v, cx, cy, s);
    if (id === 'butterbrot') {
      g.beginPath();
      g.moveTo(cx - 24 * s, cy - 18 * s);
      g.bezierCurveTo(cx + 4 * s, cy - 32 * s, cx + 30 * s, cy - 14 * s, cx + 22 * s, cy + 6 * s);
      g.bezierCurveTo(cx + 26 * s, cy + 28 * s, cx - 4 * s, cy + 22 * s, cx - 18 * s, cy + 26 * s);
      g.bezierCurveTo(cx - 34 * s, cy + 12 * s, cx - 18 * s, cy + 4 * s, cx - 24 * s, cy - 18 * s);
      g.fillStyle = mixColor(v.th.series[3]!, '#fff176', 0.75);
      g.fill();
    }
  } else if (id === 'ei') {
    g.beginPath();
    g.ellipse(cx, cy, 30 * s, 40 * s, 0, 0, Math.PI * 2);
    g.fillStyle = dark ? '#dfe4ea' : '#fbfbf6';
    g.fill();
    g.strokeStyle = withAlpha('#6a5a40', 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    drawSphere(g, cx, cy + 6 * s, 16 * s, v.th.series[3]!, { dark });
  } else if (id === 'apfel') {
    drawSphere(g, cx - 9 * s, cy + 4 * s, 30 * s, v.th.series[1]!, { dark, outline: false });
    drawSphere(g, cx + 9 * s, cy + 4 * s, 30 * s, v.th.series[1]!, { dark, outline: false });
    g.strokeStyle = mixColor(v.th.series[3]!, '#3a1c00', 0.6);
    g.lineWidth = 4 * s;
    g.beginPath();
    g.moveTo(cx, cy - 20 * s);
    g.quadraticCurveTo(cx - 1 * s, cy - 34 * s, cx + 6 * s, cy - 40 * s);
    g.stroke();
    g.beginPath();
    g.ellipse(cx + 18 * s, cy - 32 * s, 13 * s, 6 * s, -0.4, 0, Math.PI * 2);
    g.fillStyle = v.th.series[2]!;
    g.fill();
  } else {
    // Bohnen in einer Schale
    const col = mixColor(v.th.series[1]!, '#3a0a00', 0.4);
    for (let i = 0; i < 11; i++) {
      const x = cx + [-28, -10, 9, 27, -19, 0, 18, -9, 11, -26, 26][i]! * s;
      const y = cy + [0, -3, -1, 2, -13, -15, -12, -24, -22, -10, -9][i]! * s;
      g.save();
      g.translate(x, y);
      g.rotate((i * 1.7) % 3);
      g.beginPath();
      g.ellipse(0, 0, 13 * s, 8.5 * s, 0, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = withAlpha('#ffffff', 0.45);
      g.lineWidth = 1.4 * s;
      g.beginPath();
      g.arc(0, 1 * s, 7 * s, 3.6, 4.9);
      g.stroke();
      g.restore();
    }
    g.beginPath();
    g.moveTo(cx - 46 * s, cy + 2 * s);
    g.quadraticCurveTo(cx, cy + 14 * s, cx + 46 * s, cy + 2 * s);
    g.bezierCurveTo(cx + 40 * s, cy + 46 * s, cx - 40 * s, cy + 46 * s, cx - 46 * s, cy + 2 * s);
    g.fillStyle = mixColor(v.th.series[0]!, dark ? '#10161f' : '#ffffff', 0.35);
    g.fill();
  }
}

export function drawFood(v: PanelView, id: FoodId, r: Rect): void {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h) / 100;
  if (id === 'brot' && photo(v, 'bread', r)) return;
  if (id === 'ei' && photo(v, 'egg', r, true)) return;
  if (id === 'apfel' && photo(v, 'apple', r)) return;
  if (id === 'bohnen' && photo(v, 'beans', r)) return;
  if (id === 'butterbrot') {
    if (photo(v, 'sandwich', r)) return;
    // Behelf: Brotscheibe und davor ein Stück Butter
    if (['bread', 'butter'].map((key) => v.image(key)).every(Boolean)) {
      photo(v, 'bread', { x: r.x, y: r.y, w: r.w * 0.86, h: r.h * 0.86 });
      photo(v, 'butter', { x: r.x + r.w * 0.4, y: r.y + r.h * 0.42, w: r.w * 0.6, h: r.h * 0.6 });
      return;
    }
  }
  drawn(v, id, cx, cy, s);
}
