/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „pixelgrafik“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik aus der Spalte
 * „Ersatzgrafik“. Gitter, Bits und Zahlen bleiben immer gezeichnet.
 * Die Fotos `foto1`–`foto3` sind Inhalt der Ansicht „Auflösung“ und werden
 * dort gerastert (siehe scene-aufl.ts).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  foto1: 'papagei.webp',
  foto2: 'obstschale.webp',
  foto3: 'leuchtturm.webp',
  perlen: 'buegelperlen.webp',
  stick: 'kreuzstich.webp',
  licht: 'scheinwerfer.webp',
  tusche: 'tuschkasten.webp',
  mosaik: 'mosaik.webp',
  kamera: 'kamera.webp',
  karte: 'speicherkarte.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und kurzer Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: string, caption: string): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 8, 12).slice(0, 3) : [];
  const capH = capLines.length * 16 + (capLines.length ? 6 : 0);
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.25);
      g.fillRect(pic.x, pic.y, pic.w, pic.h);
    }
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/** Ersatzgrafiken (docs/BILDER.md, Spalte „Ersatzgrafik“). */
function drawFallback(v: View, r: Rect, key: string): void {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h);
  const line = withAlpha(th.text, 0.6);
  const fillA = (i: number, a = 0.35) => withAlpha(th.series[i % th.series.length]!, a);
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = line;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (key) {
    case 'perlen': {
      // Raster aus Kreisen (Stiftplatte), ein Herz aus gefüllten Perlen
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
      const n = 7;
      const m = heart.length;
      const d = Math.min((r.w * 0.8) / n, (r.h * 0.8) / m);
      const x0 = cx - (d * n) / 2;
      const y0 = cy - (d * m) / 2;
      for (let y = 0; y < m; y++)
        for (let x = 0; x < n; x++) {
          g.beginPath();
          g.arc(x0 + d * (x + 0.5), y0 + d * (y + 0.5), d * 0.38, 0, Math.PI * 2);
          g.fillStyle = heart[y]![x] === '1' ? fillA(1, 0.65) : withAlpha(th.text, 0.08);
          g.fill();
          g.lineWidth = 1;
          g.stroke();
        }
      break;
    }
    case 'stick': {
      // Kreuzchen im Raster in drei Grautönen
      const n = 7;
      const d = Math.min((r.w * 0.8) / n, (r.h * 0.8) / 5);
      const x0 = cx - (d * n) / 2;
      const y0 = cy - (d * 5) / 2;
      g.lineWidth = 1;
      g.strokeStyle = withAlpha(th.text, 0.18);
      for (let i = 0; i <= n; i++) {
        g.beginPath();
        g.moveTo(x0 + i * d, y0);
        g.lineTo(x0 + i * d, y0 + 5 * d);
        g.stroke();
      }
      for (let j = 0; j <= 5; j++) {
        g.beginPath();
        g.moveTo(x0, y0 + j * d);
        g.lineTo(x0 + n * d, y0 + j * d);
        g.stroke();
      }
      const shades = ['0012100', '0122210', '1223221', '0122210', '0012100'];
      g.lineWidth = 2;
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < n; x++) {
          const k = Number(shades[y]![x]);
          if (!k) continue;
          g.strokeStyle = withAlpha(th.text, 0.25 + k * 0.22);
          const px = x0 + x * d;
          const py = y0 + y * d;
          g.beginPath();
          g.moveTo(px + d * 0.2, py + d * 0.2);
          g.lineTo(px + d * 0.8, py + d * 0.8);
          g.moveTo(px + d * 0.8, py + d * 0.2);
          g.lineTo(px + d * 0.2, py + d * 0.8);
          g.stroke();
        }
      break;
    }
    case 'licht': {
      // drei Kreise, die sich überlappen
      const rad = s * 0.24;
      const pts = [
        [cx - rad * 0.55, cy - rad * 0.3],
        [cx + rad * 0.55, cy - rad * 0.3],
        [cx, cy + rad * 0.5],
      ] as const;
      pts.forEach(([x, y], i) => {
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fillStyle = fillA([1, 2, 0][i]!, 0.3);
        g.fill();
        g.stroke();
      });
      break;
    }
    case 'tusche': {
      // Farbnäpfchen in einem Kasten
      const w = r.w * 0.82;
      const h = s * 0.42;
      g.beginPath();
      roundRect(g, cx - w / 2, cy - h / 2, w, h, 6);
      g.fillStyle = withAlpha(th.text, th.dark ? 0.08 : 0.05);
      g.fill();
      g.stroke();
      const n = 6;
      const d = w / n;
      for (let i = 0; i < n; i++) {
        g.beginPath();
        g.ellipse(cx - w / 2 + d * (i + 0.5), cy, d * 0.36, h * 0.3, 0, 0, Math.PI * 2);
        g.fillStyle = fillA(i, 0.55);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'mosaik': {
      // Steinchen im Raster: ein einfacher Fisch
      const fish = ['00000000', '00111000', '01111101', '11011111', '01111101', '00111000', '00000000'];
      const n = 8;
      const m = fish.length;
      const d = Math.min((r.w * 0.8) / n, (r.h * 0.8) / m);
      const x0 = cx - (d * n) / 2;
      const y0 = cy - (d * m) / 2;
      for (let y = 0; y < m; y++)
        for (let x = 0; x < n; x++) {
          g.beginPath();
          roundRect(g, x0 + x * d + 1, y0 + y * d + 1, d - 2, d - 2, 2);
          g.fillStyle = fish[y]![x] === '1' ? fillA(4, 0.6) : fillA(0, 0.18);
          g.fill();
        }
      break;
    }
    case 'kamera': {
      // Kamera-Umriss: Gehäuse, Objektiv, Auslöser
      const w = s * 0.72;
      const h = s * 0.46;
      g.beginPath();
      roundRect(g, cx - w / 2, cy - h / 2 + 6, w, h, 8);
      g.fillStyle = withAlpha(th.text, th.dark ? 0.12 : 0.08);
      g.fill();
      g.stroke();
      g.beginPath();
      roundRect(g, cx + w * 0.18, cy - h / 2 - 2, w * 0.16, 9, 3);
      g.stroke();
      g.beginPath();
      g.arc(cx, cy + 6, h * 0.32, 0, Math.PI * 2);
      g.fillStyle = fillA(0, 0.3);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(cx, cy + 6, h * 0.16, 0, Math.PI * 2);
      g.stroke();
      break;
    }
    case 'karte': {
      // Speicherkarte mit Kontakten und abgeschrägter Ecke
      const w = s * 0.44;
      const h = s * 0.6;
      const x = cx - w / 2;
      const y = cy - h / 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w * 0.72, y);
      g.lineTo(x + w, y + h * 0.18);
      g.lineTo(x + w, y + h);
      g.lineTo(x, y + h);
      g.closePath();
      g.fillStyle = withAlpha(th.text, th.dark ? 0.12 : 0.08);
      g.fill();
      g.stroke();
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        roundRect(g, x + w * 0.1 + i * w * 0.16, y + 6, w * 0.1, h * 0.18, 2);
        g.fillStyle = fillA(3, 0.6);
        g.fill();
      }
      break;
    }
    default: {
      // Ersatz für fehlende Fotos ohne eigene Grafik: kleines Pixelraster
      const n = 6;
      const d = Math.min(r.w, r.h) * 0.12;
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < n; x++) {
          g.fillStyle = fillA(x + y, 0.4);
          g.fillRect(cx - (n * d) / 2 + x * d, cy - 2 * d + y * d, d - 1, d - 1);
        }
    }
  }
  g.restore();
}
