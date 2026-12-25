/** Stäbe und Tücher als Foto oder Zeichnung (für Reiben, Elektroskop und Influenz). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';
import type { Material } from './model';
import { DRAWINGS } from './drawings';
import { penFor } from './tiles';

/** Farbe eines Stoffs für die gezeichnete Ersatzgrafik. */
export const MAT_COL: Record<Material, string> = {
  hair: '#7a5634',
  glass: '#a8d8ea',
  wool: '#d9a96b',
  silk: '#e7b7c9',
  paper: '#ece6d6',
  wood: '#b07a45',
  amber: '#e0a030',
  rubber: '#4a505a',
  pvc: '#8c7ae6',
};

const ROD_PHOTO: Partial<Record<Material, { key: string; crop: Rect }>> = {
  pvc: { key: 'pvc', crop: { x: 30, y: 23, w: 707, h: 81 } },
  glass: { key: 'glass', crop: { x: 0, y: 0, w: 1600, h: 107 } },
};
const CLOTH_PHOTO: Partial<Record<Material, { key: string; crop: Rect }>> = {
  wool: { key: 'wool', crop: { x: 15, y: 39, w: 353, h: 305 } },
  silk: { key: 'silk', crop: { x: 15, y: 68, w: 353, h: 248 } },
};

/** Stab waagrecht in r; Enden bleiben rund, nur das Mittelstück wird gestreckt. */
export function rod(v: View, r: Rect, mat: Material): void {
  const g = v.g;
  const ph = ROD_PHOTO[mat];
  const img = ph && v.image(ph.key);
  g.save();
  if (ph && img && img.naturalWidth > 0) {
    const c = ph.crop;
    const cap = c.h * 0.7;
    const d = Math.min(r.w / 2, cap * (r.h / c.h));
    g.drawImage(img, c.x, c.y, cap, c.h, r.x, r.y, d, r.h);
    g.drawImage(img, c.x + cap, c.y, c.w - 2 * cap, c.h, r.x + d, r.y, r.w - 2 * d, r.h);
    g.drawImage(img, c.x + c.w - cap, c.y, cap, c.h, r.x + r.w - d, r.y, d, r.h);
  } else {
    const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    gr.addColorStop(0, MAT_COL[mat]);
    gr.addColorStop(0.35, '#ffffff');
    gr.addColorStop(1, MAT_COL[mat]);
    roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}

/** Tuch, eingepasst und zentriert in r. */
export function cloth(v: View, r: Rect, mat: Material): void {
  const g = v.g;
  const ph = CLOTH_PHOTO[mat];
  const img = ph && v.image(ph.key);
  g.save();
  if (ph && img && img.naturalWidth > 0) {
    const c = ph.crop;
    const s = Math.min(r.w / c.w, r.h / c.h);
    g.drawImage(img, c.x, c.y, c.w, c.h, r.x + (r.w - c.w * s) / 2, r.y + (r.h - c.h * s) / 2, c.w * s, c.h * s);
  } else {
    g.beginPath();
    g.moveTo(r.x, r.y + 6);
    for (let k = 0; k <= 8; k++) g.lineTo(r.x + (k * r.w) / 8, r.y + (k % 2 ? 0 : 6));
    g.lineTo(r.x + r.w, r.y + r.h - 6);
    for (let k = 8; k >= 0; k--) g.lineTo(r.x + (k * r.w) / 8, r.y + r.h - (k % 2 ? 0 : 6));
    g.closePath();
    g.fillStyle = MAT_COL[mat];
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.stroke();
  }
  g.restore();
}

/** Gezeichnete Ersatzgrafik eines Gegenstands in r (z. B. Stativ). */
export const sketchIn = (v: View, r: Rect, key: keyof typeof DRAWINGS): void => penFor(v, r, DRAWINGS[key]);
