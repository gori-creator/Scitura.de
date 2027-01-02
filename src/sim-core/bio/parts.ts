/** Kleine Bauteile vieler Biologie-Ansichten: Fotos einpassen, Schilder auf Fotos, Karten nebeneinander, Balken mit Wert. */
import { roundRect, withAlpha } from '../draw';
import type { Rect } from '../surface';
import { chip, fit, type Frame, type PanelView } from './panel';
import { label, loc, type BiText } from './view';

/** deckender Kartengrund, auch unter Schrift auf Fotos */
export const ink = (v: PanelView): string => (v.th.dark ? '#10161f' : '#ffffff');

/** Foto einpassen (ganz sichtbar, unten mittig); false, wenn es (noch) fehlt */
export function photo(v: PanelView, key: string, r: Rect): boolean {
  const img = v.image(key);
  if (!img) return false;
  const k = Math.min(r.w / img.width, r.h / img.height);
  const w = img.width * k;
  const h = img.height * k;
  v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + r.h - h, w, h);
  return true;
}

/** Foto füllt die Fläche, Überstand abgeschnitten, Ecken rund; false, wenn es (noch) fehlt */
export function cover(v: PanelView, key: string, r: Rect, radius = 10): boolean {
  const img = v.image(key);
  if (!img) return false;
  const g = v.g;
  const k = Math.max(r.w / img.width, r.h / img.height);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.clip();
  g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
  g.restore();
  return true;
}

/** Schild mit deckendem Grund */
export function plate(v: PanelView, r: Rect, text: string, color: string, size = 13, strong = false): void {
  const g = v.g;
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(ink(v), 0.88);
  g.fill();
  g.fillStyle = withAlpha(color, strong ? (v.th.dark ? 0.42 : 0.26) : v.th.dark ? 0.24 : 0.13);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = strong ? 2 : 1.2;
  g.stroke();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size: fit(v, text, size, r.w - 10, 650), weight: 650, align: 'center' });
}

/** Zwei Karten: nebeneinander (`wide`: Anteil der linken) oder auf dem Handy untereinander (`tall`: Anteil der oberen) */
export function split(r: Rect, f: Frame, wide: number, tall: number): [Rect, Rect] {
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  if (f.narrow) {
    const h = Math.round((H - f.gap) * tall);
    return [{ x, y, w: W, h }, { x, y: y + h + f.gap, w: W, h: H - h - f.gap }];
  }
  const w = Math.round((W - f.gap) * wide);
  return [{ x, y, w, h: H }, { x: x + w + f.gap, y, w: W - w - f.gap, h: H }];
}

/** Name und Wert über einem Balken, Höhe 30; `share` von 0 bis 1, `null` verdeckt den Wert */
export function meter(v: PanelView, x: number, y: number, w: number, name: string, value: string, share: number | null, color: string): void {
  const g = v.g;
  label(v, name, x, y + 7, { size: fit(v, name, 13, w - 62) });
  label(v, share === null ? '?' : value, x + w, y + 7, { size: 13.5, weight: 700, align: 'right' });
  roundRect(g, x, y + 17, w, 9, 4.5);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  if (share === null || share <= 0) return;
  roundRect(g, x, y + 17, Math.max(5, w * Math.min(1, share)), 9, 4.5);
  g.fillStyle = color;
  g.fill();
}

/** Knöpfe in Reihen; gibt die Höhe zurück (`draw: false` misst nur) */
export function chipRow(v: PanelView, x: number, y: number, w: number, items: readonly { id: string; name: BiText; on: boolean; color: string }[], cols: number, draw = true): number {
  const rows = Math.ceil(items.length / cols);
  if (draw)
    items.forEach((it, i) => {
      const row = Math.floor(i / cols);
      const n = row === rows - 1 ? items.length - row * cols : cols;
      const bw = (w - (n - 1) * 7) / n;
      const q: Rect = { x: x + (i % cols) * (bw + 7), y: y + row * 40, w: bw, h: 33 };
      const name = loc(v, it.name);
      chip(v, q, name, it.on, it.color, 14);
      v.hit(it.id, q, name);
    });
  return rows * 40 - 7;
}

/** Fotos zu einer Aufgabe: nebeneinander, in hohen Flächen zu zweit oder (zwei Fotos) übereinander */
export function photoRow(v: PanelView, r: Rect, pics: readonly string[]): void {
  const n = pics.length;
  const cols = n === 1 || (n === 2 && r.h > r.w * 1.15) ? 1 : r.w > r.h * 1.6 ? n : 2;
  const rows = Math.ceil(n / cols);
  const w = (r.w - 16) / cols;
  const h = (r.h - 16) / rows;
  pics.forEach((p, i) => photo(v, p, { x: r.x + 8 + (i % cols) * w + 5, y: r.y + 8 + Math.floor(i / cols) * h + 4, w: w - 10, h: h - 8 }));
}
