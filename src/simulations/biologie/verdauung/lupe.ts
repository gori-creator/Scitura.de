/** Lupenbilder zu den sieben Stationen des Verdauungswegs (im Kreis mit Radius R). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import type { StationId } from './model';
import { organColors } from './organs';

const wrap1 = (x: number): number => ((x % 1) + 1) % 1;

function blob(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, rot = 0): void {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}

export function drawLupe(v: PanelView, box: Rect, id: StationId): void {
  const g = v.g;
  const c = organColors(v);
  const R = box.w / 2;
  const cx = box.x + R;
  const cy = box.y + R;
  const t = v.still ? 0.6 : v.time;
  const bg = (col: string) => {
    g.fillStyle = col;
    g.fillRect(box.x, box.y, box.w, box.h);
  };
  const dark = v.th.dark;
  const pale = (col: string, k = 0.75) => mixColor(col, dark ? '#10161f' : '#ffffff', k);
  const s = R / 80;
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.translate(-cx, -cy);
  const big: Rect = { x: cx - 80, y: cy - 80, w: 160, h: 160 };
  box = big;
  const tooth = (x: number, y: number, down: boolean) => {
    const h = down ? 24 : -24;
    g.beginPath();
    g.moveTo(x - 10, y);
    g.quadraticCurveTo(x - 11, y + h * 0.95, x, y + h);
    g.quadraticCurveTo(x + 11, y + h * 0.95, x + 10, y);
    g.closePath();
    g.fillStyle = dark ? '#d9dee6' : '#ffffff';
    g.fill();
    g.strokeStyle = withAlpha('#5a4a3a', 0.6);
    g.lineWidth = 1.2;
    g.stroke();
  };
  if (id === 'mund') {
    bg(pale(c.mouth, 0.45));
    const bite = Math.abs(Math.sin(t * 2.4)) * 9;
    blob(g, cx, cy - 62, 90, 30, c.stomach);
    for (let i = -3; i <= 3; i++) tooth(cx + i * 22, cy - 42 + bite / 2, true);
    blob(g, cx, cy + 66, 90, 30, mixColor(c.stomach, c.mouth, 0.3));
    for (let i = -3; i <= 3; i++) tooth(cx + i * 22, cy + 44 - bite / 2, false);
    blob(g, cx - 6, cy + 2, 30, 17, c.food, 0.15);
    for (let i = 0; i < 7; i++) {
      const a = i * 1.1 + t * 0.6;
      drawSphere(g, cx - 6 + Math.cos(a) * 40, cy + Math.sin(a) * 19, 4, v.th.series[0]!, { dark });
    }
  } else if (id === 'speiseroehre') {
    bg(pale(c.skin, 0.2));
    const pos = wrap1(t * 0.28);
    const y0 = box.y - 10 + pos * (box.h + 20);
    const half = (y: number) => 24 + 15 * Math.exp(-(((y - y0) / 18) ** 2)) - 17 * Math.exp(-(((y - y0 + 38) / 15) ** 2));
    for (const [extra, col] of [
      [16, c.gullet],
      [0, pale(c.mouth, 0.35)],
    ] as const) {
      g.beginPath();
      for (let y = box.y - 4; y <= box.y + box.h + 4; y += 4) g.lineTo(cx - half(y) - extra, y);
      for (let y = box.y + box.h + 4; y >= box.y - 4; y -= 4) g.lineTo(cx + half(y) + extra, y);
      g.closePath();
      g.fillStyle = col;
      g.fill();
    }
    blob(g, cx, y0 + 4, 26, 19, c.food);
    // Ringmuskel drückt hinter dem Bissen
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 3.5;
    g.lineCap = 'round';
    for (const side of [-1, 1]) {
      const x = cx + side * 58;
      g.beginPath();
      g.moveTo(x, y0 - 38);
      g.lineTo(x - side * 18, y0 - 38);
      g.moveTo(x - side * 11, y0 - 45);
      g.lineTo(x - side * 19, y0 - 38);
      g.lineTo(x - side * 11, y0 - 31);
      g.stroke();
    }
  } else if (id === 'magen') {
    bg(pale(v.th.series[3]!, 0.72));
    const squeeze = Math.sin(t * 1.6) * 5;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + side * 90, box.y - 4);
      for (let y = box.y - 4; y <= box.y + box.h + 4; y += 6) g.lineTo(cx + side * (56 - squeeze - 9 * Math.abs(Math.sin((y - cy) / 15))), y);
      g.lineTo(cx + side * 90, box.y + box.h + 4);
      g.closePath();
      g.fillStyle = c.stomach;
      g.fill();
    }
    blob(g, cx, cy + 34, 36, 22, c.food);
    blob(g, cx - 10, cy + 28, 9, 6, mixColor(c.food, '#ffffff', 0.35));
    // Säure und Pepsin
    for (let i = 0; i < 7; i++) {
      const f = wrap1(t * 0.3 + i / 7);
      const side = i % 2 ? 1 : -1;
      blob(g, cx + side * (46 - f * 26), cy - 50 + f * 62 + (i % 3) * 8, 3.6, 5, v.th.series[3]!);
    }
    // Eiweißkette, die zerschnitten wird
    const cutting = wrap1(t * 0.18) > 0.5;
    for (let i = 0; i < 9; i++) {
      const gap = cutting && i >= 5 ? 9 : 0;
      drawSphere(g, cx - 34 + i * 8 + gap, cy - 16 + Math.sin(i * 1.3) * 6 - (cutting && i >= 5 ? 8 : 0), 4.6, v.th.series[4]!, { dark });
    }
  } else if (id === 'zwoelf') {
    bg(pale(c.skin, 0.2));
    g.fillStyle = c.small;
    g.fillRect(box.x, cy - 30, box.w, 90);
    g.fillStyle = pale(c.small, 0.55);
    g.fillRect(box.x, cy - 16, box.w, 62);
    for (const [x, col] of [
      [cx - 30, c.gall],
      [cx + 30, c.pancreas],
    ] as const) {
      g.strokeStyle = col;
      g.lineWidth = 14;
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(x + (x < cx ? -22 : 22), box.y - 6);
      g.quadraticCurveTo(x, cy - 50, x, cy - 18);
      g.stroke();
      for (let i = 0; i < 6; i++) {
        const f = wrap1(t * 0.5 + i / 6);
        drawSphere(g, x + Math.sin(i * 2.4 + t) * 6 * f, cy - 14 + f * 46, 4, col, { dark });
      }
    }
    for (let i = 0; i < 4; i++) blob(g, cx - 55 + wrap1(t * 0.1 + i / 4) * 130 - 10, cy + 36 + (i % 2) * 5, 11, 7, c.food);
  } else if (id === 'duenndarm') {
    bg(pale(c.food, 0.82));
    g.fillStyle = c.small;
    g.fillRect(box.x, cy + 52, box.w, 40);
    for (let i = -3; i <= 3; i++) {
      const x = cx + i * 26;
      const sway = Math.sin(t * 1.4 + i) * 4;
      g.beginPath();
      g.moveTo(x - 11, cy + 56);
      g.bezierCurveTo(x - 9, cy + 20, x - 12 + sway, cy - 16, x + sway, cy - 16);
      g.bezierCurveTo(x + 12 + sway, cy - 16, x + 9, cy + 20, x + 11, cy + 56);
      g.closePath();
      g.fillStyle = c.small;
      g.fill();
      g.strokeStyle = c.edge;
      g.lineWidth = 1;
      g.stroke();
      g.strokeStyle = withAlpha(v.th.series[1]!, 0.8);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, cy + 52);
      g.quadraticCurveTo(x + sway / 2, cy + 20, x + sway, cy - 6);
      g.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const f = wrap1(t * 0.22 + i / 12);
      drawSphere(g, cx - 70 + ((i * 47) % 140), cy - 70 + f * 72, 4.4, v.th.series[i % 2 ? 0 : 4]!, { dark, alpha: Math.sin(Math.PI * f) });
    }
  } else if (id === 'dickdarm') {
    bg(pale(c.large, 0.55));
    for (const side of [-1, 1])
      for (let i = -3; i <= 3; i++) blob(g, cx + i * 34, cy + side * 72, 24, 30, c.large);
    blob(g, cx - 4, cy + 4, 56, 24, mixColor(c.food, '#3a2000', 0.4));
    // Ballaststoffe
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x = cx - 40 + i * 15;
      g.beginPath();
      g.moveTo(x, cy - 2 + (i % 3) * 6);
      g.lineTo(x + 9, cy + 8 - (i % 2) * 8);
      g.stroke();
    }
    // Bakterien
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + t * 0.35;
      g.save();
      g.translate(cx + Math.cos(a) * 52, cy + Math.sin(a * 1.3) * 34);
      g.rotate(a * 1.5);
      roundRect(g, -8, -3.5, 16, 7, 3.5);
      g.fillStyle = v.th.series[4]!;
      g.fill();
      g.restore();
    }
    // Wasser wandert in die Wand
    for (let i = 0; i < 8; i++) {
      const f = wrap1(t * 0.3 + i / 8);
      const side = i % 2 ? 1 : -1;
      drawSphere(g, cx - 56 + i * 16, cy + side * (18 + f * 40), 3.8, v.th.series[0]!, { dark, alpha: 1 - f });
    }
  } else {
    bg(pale(c.skin, 0.2));
    g.fillStyle = c.large;
    g.beginPath();
    g.moveTo(cx - 58, box.y - 4);
    g.bezierCurveTo(cx - 70, cy + 10, cx - 30, cy + 40, cx - 14, box.y + box.h + 4);
    g.lineTo(cx + 14, box.y + box.h + 4);
    g.bezierCurveTo(cx + 30, cy + 40, cx + 70, cy + 10, cx + 58, box.y - 4);
    g.closePath();
    g.fill();
    for (let i = 0; i < 3; i++) blob(g, cx + Math.sin(i * 2) * 8, cy - 44 + i * 28, 30 - i * 4, 17, mixColor(c.food, '#3a2000', 0.5), 0.2 * (i - 1));
    // Schließmuskel
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 7;
    g.lineCap = 'round';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + side * 30, cy + 58);
      g.lineTo(cx + side * 16, cy + 60);
      g.stroke();
    }
  }
  g.restore();
}
