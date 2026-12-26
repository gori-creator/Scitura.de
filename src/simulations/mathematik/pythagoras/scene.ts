/**
 * Hintergründe der Anwendungen: Himmel und Wiese (Leiter), Zimmerwand mit
 * Schreibtisch (Bildschirm), Wiese von oben (Abkürzung). Fotos, wenn geladen,
 * sonst gezeichnet. Die Farben der Gegenstände sind keine Reihenfarben.
 */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';

interface SceneTheme {
  dark: boolean;
  bg: string;
}

/** Bild füllend in `r`, unten bündig. */
function cover(g: CanvasRenderingContext2D, img: HTMLImageElement, r: Rect): void {
  const k = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight);
  const sw = r.w / k;
  const sh = r.h / k;
  g.drawImage(img, (img.naturalWidth - sw) / 2, img.naturalHeight - sh, sw, sh, r.x, r.y, r.w, r.h);
}

function clipped(g: CanvasRenderingContext2D, r: Rect, paint: () => void): void {
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  paint();
  g.restore();
}

function veil(g: CanvasRenderingContext2D, theme: SceneTheme, r: Rect, alpha: number): void {
  if (!theme.dark) return;
  g.fillStyle = withAlpha(theme.bg, alpha);
  g.fillRect(r.x, r.y, r.w, r.h);
}

export function ladderScene(g: CanvasRenderingContext2D, theme: SceneTheme, r: Rect, ground: number, sky: HTMLImageElement | null | undefined): void {
  clipped(g, r, () => {
    const above = { x: r.x, y: r.y, w: r.w, h: ground - r.y };
    if (sky) cover(g, sky, above);
    else {
      const grad = g.createLinearGradient(0, r.y, 0, ground);
      grad.addColorStop(0, '#8fc0ee');
      grad.addColorStop(1, '#e6f3fc');
      g.fillStyle = grad;
      g.fillRect(above.x, above.y, above.w, above.h);
    }
    const lawn = g.createLinearGradient(0, ground, 0, r.y + r.h);
    lawn.addColorStop(0, '#7fae52');
    lawn.addColorStop(1, '#5d8a3c');
    g.fillStyle = lawn;
    g.fillRect(r.x, ground, r.w, r.y + r.h - ground);
    veil(g, theme, r, 0.5);
  });
}

export function screenScene(g: CanvasRenderingContext2D, theme: SceneTheme, r: Rect, top: number, desk: HTMLImageElement | null | undefined): void {
  clipped(g, r, () => {
    const wall = g.createLinearGradient(0, r.y, 0, top);
    wall.addColorStop(0, theme.dark ? '#232a36' : '#eef0f3');
    wall.addColorStop(1, theme.dark ? '#2b3341' : '#dfe3e9');
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, top - r.y);
    // Tischplatte beginnt knapp über der Unterkante des Fußes (Blick leicht von oben)
    const y = top - 6;
    const h = r.y + r.h - y;
    if (desk) g.drawImage(desk, r.x, y, r.w, h);
    else {
      g.fillStyle = '#c99561';
      g.fillRect(r.x, y, r.w, h);
    }
    veil(g, theme, { x: r.x, y, w: r.w, h }, 0.45);
  });
}

export function fieldScene(g: CanvasRenderingContext2D, theme: SceneTheme, r: Rect, field: Rect): void {
  clipped(g, r, () => {
    g.fillStyle = theme.dark ? '#22402a' : '#a9d49a';
    g.fillRect(r.x, r.y, r.w, r.h);
    // Bäume und Büsche von oben, nur außerhalb der Wiese und der Beschriftungen
    const rand = seededRandom(7);
    for (let i = 0; i < 90; i++) {
      const x = r.x + rand() * r.w;
      const y = r.y + rand() * r.h;
      const rad = 7 + rand() * 10;
      if (x > field.x - 30 && x < field.x + field.w + 90 && y > field.y - 30 && y < field.y + field.h + 40) continue;
      g.fillStyle = theme.dark ? '#2f5a35' : '#5f9e55';
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = theme.dark ? '#3a6b40' : '#74b366';
      g.beginPath();
      g.arc(x - rad * 0.25, y - rad * 0.25, rad * 0.6, 0, Math.PI * 2);
      g.fill();
    }
  });
}
