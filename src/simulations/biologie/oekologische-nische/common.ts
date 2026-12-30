/** Gemeinsame Hilfen der Ansichten: Figuren einpassen, Foto statt Zeichnung, Szenenfarben, Kopfzeilen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, fit, label, measure, type PanelView } from '../../../sim-core/bio';

export type Draw = (g: CanvasRenderingContext2D) => void;

export interface FigureOpts {
  /** Feld der Zeichnung */
  w?: number;
  h?: number;
  flip?: boolean;
  angle?: number;
}

/** Zeichnung mit eigenem Feld (w × h) mittig in das Rechteck einpassen */
export function figure(v: PanelView, r: Rect, draw: Draw, o: FigureOpts = {}): void {
  const g = v.g;
  const fw = o.w ?? 100;
  const fh = o.h ?? 100;
  const s = Math.min(r.w / fw, r.h / fh);
  g.save();
  g.translate(r.x + r.w / 2, r.y + r.h / 2);
  g.rotate(o.angle ?? 0);
  g.scale(o.flip ? -s : s, s);
  g.translate(-fw / 2, -fh / 2);
  draw(g);
  g.restore();
}

/** Foto (Kopf rechts, freigestellt), sonst die Zeichnung */
export function photoOr(v: PanelView, key: string, r: Rect, draw: Draw, o: FigureOpts = {}): void {
  const img = v.image(key);
  if (!img) {
    figure(v, r, draw, o);
    return;
  }
  figure(v, r, (g) => {
    const fw = o.w ?? 100;
    const fh = o.h ?? 100;
    const s = Math.min(fw / img.width, fh / img.height);
    g.drawImage(img, (fw - img.width * s) / 2, (fh - img.height * s) / 2, img.width * s, img.height * s);
  }, o);
}

/** Foto als Hintergrund, wie CSS `cover`; im Dunkelmodus mit Schleier. false = kein Bild */
export function coverPhoto(v: PanelView, key: string, r: Rect, radius = 10): boolean {
  const img = v.image(key);
  if (!img) return false;
  const g = v.g;
  const s = Math.max(r.w / img.width, r.h / img.height);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.clip();
  g.drawImage(img, r.x + (r.w - img.width * s) / 2, r.y + (r.h - img.height * s) / 2, img.width * s, img.height * s);
  if (v.th.dark) {
    g.fillStyle = withAlpha(v.th.bg, 0.45);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
  return true;
}

/** Szenenfarbe: hell, im Dunkelmodus die zweite */
export const tone = (v: PanelView, light: string, dark: string): string => (v.th.dark ? dark : light);

export function vGrad(v: PanelView, y0: number, y1: number, colors: readonly string[]): CanvasGradient {
  const gr = v.g.createLinearGradient(0, y0, 0, y1);
  colors.forEach((c, i) => gr.addColorStop(i / (colors.length - 1), c));
  return gr;
}

/** Karte, deren Inhalt auf die abgerundete Fläche beschnitten wird */
export function scene(v: PanelView, r: Rect, draw: () => void): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  draw();
  g.restore();
}

/** Schildchen mit Grund, mittig auf (x, y), an die Grenzen geklemmt */
export function badge(v: PanelView, text: string, x: number, y: number, bounds: Rect, o: { size?: number; color?: string; weight?: number } = {}): void {
  const size = fit(v, text, o.size ?? 13, bounds.w - 20, o.weight ?? 650);
  v.g.font = `${o.weight ?? 650} ${size}px ${v.th.font}`;
  const w = v.g.measureText(text).width + 16;
  const h = size + 10;
  const bx = Math.min(bounds.x + bounds.w - w - 4, Math.max(bounds.x + 4, x - w / 2));
  const by = Math.min(bounds.y + bounds.h - h - 4, Math.max(bounds.y + 4, y - h / 2));
  const g = v.g;
  g.save();
  roundRect(g, bx, by, w, h, h / 2);
  g.fillStyle = withAlpha(v.th.dark ? '#141c29' : '#ffffff', 0.9);
  g.fill();
  if (o.color) {
    g.strokeStyle = o.color;
    g.lineWidth = 1.5;
    g.stroke();
  }
  g.restore();
  label(v, text, bx + w / 2, by + h / 2 + 0.5, { size, weight: o.weight ?? 650, align: 'center' });
}

export interface Choice {
  id: string;
  text: string;
  on: boolean;
  draw?: (r: Rect) => void;
}

/** Zeile von Tasten im Bild, optional mit kleinem Bild über dem Namen */
export function chipRow(v: PanelView, r: Rect, items: readonly Choice[], color: string, gap = 6): void {
  const w = (r.w - (items.length - 1) * gap) / items.length;
  items.forEach((it, i) => {
    const q: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    const parts = it.text.split(' + ');
    if (!it.draw && parts.length === 2 && measure(v, it.text, 12, 650) > q.w - 10) {
      // zwei Namen auf zwei Zeilen, damit nichts gequetscht wird
      chip(v, q, '', it.on, color);
      [`${parts[0]} +`, parts[1]!].forEach((t, k) => label(v, t, q.x + q.w / 2, q.y + q.h / 2 - 7 + k * 15, { size: fit(v, t, 12.5, q.w - 6, 650), weight: 650, align: 'center' }));
    } else if (!it.draw) chip(v, q, it.text, it.on, color);
    else {
      chip(v, q, '', it.on, color);
      // neben oder über dem Namen
      const side = q.w > 190;
      const size = fit(v, it.text, 13, side ? q.w * 0.58 : q.w - 6, 650);
      it.draw(side ? { x: q.x + 8, y: q.y + 4, w: q.w * 0.34, h: q.h - 8 } : { x: q.x + 4, y: q.y + 3, w: q.w - 8, h: q.h - 23 });
      label(v, it.text, side ? q.x + q.w * 0.68 : q.x + q.w / 2, side ? q.y + q.h / 2 : q.y + q.h - 11, { size, weight: 650, align: 'center' });
    }
    v.hit(it.id, q, it.text);
  });
}
