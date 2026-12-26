/**
 * Labortisch mit ruhiger Kachelwand hinter den Versuchen. Foto `labortisch.webp`
 * (1600 × 1000, Tischfläche zwischen y = 742 und 900); ohne Foto gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import type { View } from './common';

const IMG_W = 1600;
const IMG_H = 1000;
/** Bildzeile, auf der die Geräte stehen */
const STAND_Y = 825;

/** Füllt `box` mit Wand und Tisch; `base` ist die Standlinie der Geräte. */
export function drawBench(v: View, box: Rect, base: number): void {
  const g = v.g;
  const t = v.th;
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.clip();
  const img = v.image('bench');
  if (img) {
    const s = Math.max(box.w / IMG_W, (base - box.y) / STAND_Y, (box.y + box.h - base) / (IMG_H - STAND_Y));
    g.globalAlpha = t.dark ? 0.42 : 0.92;
    g.drawImage(img, box.x + (box.w - IMG_W * s) / 2, base - STAND_Y * s, IMG_W * s, IMG_H * s);
  } else {
    const wall = mixColor(t.bg, t.muted, t.dark ? 0.1 : 0.07);
    g.fillStyle = wall;
    g.fillRect(box.x, box.y, box.w, box.h);
    g.strokeStyle = withAlpha(t.muted, 0.18);
    g.lineWidth = 1;
    const top = base - 18;
    for (let y = top - 56; y > box.y; y -= 56) {
      g.beginPath();
      g.moveTo(box.x, y);
      g.lineTo(box.x + box.w, y);
      g.stroke();
    }
    for (let x = box.x + 40; x < box.x + box.w; x += 72) {
      g.beginPath();
      g.moveTo(x, box.y);
      g.lineTo(x, top);
      g.stroke();
    }
    g.fillStyle = mixColor(t.bg, t.muted, t.dark ? 0.24 : 0.2);
    g.fillRect(box.x, top, box.w, box.y + box.h - top);
    g.fillStyle = mixColor(t.bg, t.muted, t.dark ? 0.34 : 0.32);
    g.fillRect(box.x, base + 14, box.w, box.y + box.h - base - 14);
  }
  g.restore();
}

/** Bühne einer Versuchskarte: vom Titel bis zum unteren Kartenrand */
export function benchBox(card: Rect, y0: number): Rect {
  return { x: card.x + 3, y: y0 - 4, w: card.w - 6, h: card.y + card.h - y0 + 1 };
}
