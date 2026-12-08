/**
 * Labortisch als Hintergrund einer Versuchsszene: Foto `labortisch.webp`
 * (Bildwunschliste Runde 16, Nr. 1) wie CSS `cover`, die Tischkante an einer
 * vorgegebenen Höhe; ohne Foto eine gezeichnete Arbeitsplatte mit Wand.
 * Bisher zeichneten mehrere Simulationen das selbst (z. B. `nernst/scene.ts`);
 * neue Simulationen nehmen diesen Baustein.
 */
import { withAlpha } from '../../draw';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';

export interface LabBenchOptions {
  /** Fläche, die der Tisch ausfüllt (Bühne oder Teilbereich) */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Höhe der Tischkante (Oberfläche, auf der Geräte stehen) */
  top: number;
  theme: ChemTheme;
  /** Foto des leeren Labortischs (`ctx.images.get('bench')`) oder `null` */
  image?: (CanvasImageSource & { width: number; height: number }) | null;
  /**
   * Lage der Tischkante im Foto als Anteil der Bildhöhe (Standard 0,75:
   * „Arbeitsplatte im unteren Viertel“ laut Bildprompt).
   */
  photoTop?: number;
}

/** Zeichnet den Labortisch (Foto oder Ersatz) und gibt die Tischkante zurück. */
export function drawLabBench(g: CanvasRenderingContext2D, o: LabBenchOptions): number {
  const t = o.theme;
  g.save();
  g.beginPath();
  g.rect(o.x, o.y, o.w, o.h);
  g.clip();
  const img = o.image;
  if (img && img.width > 0 && img.height > 0) {
    const edge = o.photoTop ?? 0.75;
    // so groß, dass Breite und beide Teile (über/unter der Kante) gefüllt sind
    const above = o.top - o.y;
    const below = o.y + o.h - o.top;
    const scale = Math.max(o.w / img.width, above / (edge * img.height), below / ((1 - edge) * img.height));
    const iw = img.width * scale;
    const ih = img.height * scale;
    g.drawImage(img, o.x + (o.w - iw) / 2, o.top - edge * ih, iw, ih);
    // Dunkelmodus: Schleier, damit Geräte und Schrift sich abheben
    if (t.dark) {
      g.fillStyle = withAlpha(t.bg, 0.5);
      g.fillRect(o.x, o.y, o.w, o.h);
    }
    g.restore();
    return o.top;
  }
  // Wand mit leichtem Verlauf
  const wall = g.createLinearGradient(0, o.y, 0, o.top);
  wall.addColorStop(0, t.dark ? mixColor(t.bg, '#ffffff', 0.03) : mixColor(t.bg, t.grid, 0.25));
  wall.addColorStop(1, t.dark ? mixColor(t.bg, '#ffffff', 0.06) : mixColor(t.bg, t.grid, 0.55));
  g.fillStyle = wall;
  g.fillRect(o.x, o.y, o.w, o.top - o.y);
  // Fliesenfugen andeuten
  g.strokeStyle = withAlpha(t.grid, t.dark ? 0.25 : 0.45);
  g.lineWidth = 1;
  const tile = 46;
  for (let yy = o.top - tile; yy > o.y; yy -= tile) {
    g.beginPath();
    g.moveTo(o.x, yy + 0.5);
    g.lineTo(o.x + o.w, yy + 0.5);
    g.stroke();
  }
  for (let xx = o.x + tile; xx < o.x + o.w; xx += tile) {
    g.beginPath();
    g.moveTo(xx + 0.5, o.y);
    g.lineTo(xx + 0.5, o.top);
    g.stroke();
  }
  // Arbeitsplatte
  const desk = t.dark ? mixColor(t.bg, '#ffffff', 0.1) : mixColor(t.bg, t.muted, 0.16);
  const grad = g.createLinearGradient(0, o.top, 0, o.y + o.h);
  grad.addColorStop(0, mixColor(desk, '#ffffff', t.dark ? 0.08 : 0.4));
  grad.addColorStop(1, desk);
  g.fillStyle = grad;
  g.fillRect(o.x, o.top, o.w, o.y + o.h - o.top);
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.beginPath();
  g.moveTo(o.x, o.top + 0.5);
  g.lineTo(o.x + o.w, o.top + 0.5);
  g.stroke();
  g.restore();
  return o.top;
}
