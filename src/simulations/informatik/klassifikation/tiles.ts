/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „klassifikation“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Diagramme, Punkte, Tabellen und
 * Matrizen sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  apfel: 'apfel.webp',
  birne: 'birne.webp',
  apfelRot: 'apfel-rot.webp',
  apfelGruen: 'apfel-gruen.webp',
  katze: 'katze.webp',
  hund: 'hund.webp',
  hundKlein: 'hund-klein.webp',
  waage: 'digitalwaage.webp',
  brief: 'briefumschlag.webp',
  briefkasten: 'briefkasten.webp',
  rauchmelder: 'rauchmelder.webp',
  schraube: 'schraube.webp',
  mutter: 'mutter.webp',
  karteikasten: 'karteikasten.webp',
  kiste: 'holzkiste.webp',
  obstschale: 'obstschale.webp',
  sortierband: 'sortierband.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und optionaler Unterschrift unter dem Bild. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  if (r.w < 30 || r.h < 30) return;
  const g = v.g;
  const th = v.th;
  const capH = caption && r.h >= 70 ? 17 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - capH };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  if (capH) text(v, caption!, r.x + r.w / 2, r.y + r.h - 4, { size: 12, color: th.muted, align: 'center', max: r.w });
}

/** Kacheln nebeneinander in einem Bereich; bei zu wenig Platz bleibt er leer. */
export function drawTiles(v: View, area: Rect, keys: readonly { key: ImageKey; caption?: string }[]): void {
  if (area.h < 56 || !keys.length) return;
  const h = Math.min(200, area.h);
  const gap = 10;
  const n = Math.min(keys.length, Math.max(1, Math.floor((area.w + gap) / (90 + gap))));
  const w = Math.min(h * 1.5, (area.w - gap * (n - 1)) / n);
  let x = area.x + (area.w - (w * n + gap * (n - 1))) / 2;
  const y = area.y + (area.h - h) / 2;
  for (const k of keys.slice(0, n)) {
    drawTile(v, { x, y, w, h }, k.key, k.caption);
    x += w + gap;
  }
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = withAlpha(th.text, 0.65);
  const fill = (i: number, a = 0.45) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, rad = 3, c?: string) => {
    roundRect(g, x, y, w, h, rad);
    paint(c);
  };
  const disc = (x: number, y: number, rad: number, c?: string) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    paint(c);
  };
  const oval = (x: number, y: number, rx: number, ry: number, c?: string) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(c);
  };
  const path = (pts: [number, number][], c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (close) g.closePath();
    paint(c);
  };
  const apple = (c: string, x = 80, y = 66, k = 1) => {
    g.beginPath();
    g.moveTo(x, y - 24 * k);
    g.bezierCurveTo(x + 18 * k, y - 40 * k, x + 46 * k, y - 26 * k, x + 41 * k, y + 2 * k);
    g.bezierCurveTo(x + 37 * k, y + 30 * k, x + 17 * k, y + 40 * k, x, y + 31 * k);
    g.bezierCurveTo(x - 17 * k, y + 40 * k, x - 37 * k, y + 30 * k, x - 41 * k, y + 2 * k);
    g.bezierCurveTo(x - 46 * k, y - 26 * k, x - 18 * k, y - 40 * k, x, y - 24 * k);
    paint(c);
    path([[x, y - 24 * k], [x + 5 * k, y - 44 * k]]);
    oval(x + 19 * k, y - 42 * k, 13 * k, 6 * k, fill(2, 0.7));
  };
  const animal = (x: number, y: number, k: number, ears: 'cat' | 'dog', c: string) => {
    oval(x, y + 18 * k, 26 * k, 30 * k, c);
    disc(x, y - 24 * k, 20 * k, c);
    if (ears === 'cat') {
      path([[x - 19 * k, y - 32 * k], [x - 17 * k, y - 56 * k], [x - 3 * k, y - 44 * k]], c, true);
      path([[x + 19 * k, y - 32 * k], [x + 17 * k, y - 56 * k], [x + 3 * k, y - 44 * k]], c, true);
    } else {
      oval(x - 22 * k, y - 22 * k, 7 * k, 17 * k, c);
      oval(x + 22 * k, y - 22 * k, 7 * k, 17 * k, c);
    }
    disc(x - 7 * k, y - 27 * k, 2.5 * k, th.text);
    disc(x + 7 * k, y - 27 * k, 2.5 * k, th.text);
    oval(x, y - 17 * k, 4 * k, 3 * k, th.text);
  };
  const screwAt = (x: number, y: number) => {
    box(x, y, 16, 40, 3, fill(5, 0.3));
    box(x - 12, y - 6, 40, 12, 3, fill(5, 0.5));
    for (const k of [14, 22, 30]) path([[x, y + k], [x + 16, y + k + 4]]);
    path([[x, y + 40], [x + 8, y + 52], [x + 16, y + 40]], fill(5, 0.3), true);
  };
  const nutAt = (x: number, y: number, rad: number) => {
    path(Array.from({ length: 6 }, (_, i) => [x + rad * Math.cos((i * Math.PI) / 3), y + rad * Math.sin((i * Math.PI) / 3)] as [number, number]), fill(5, 0.4), true);
    disc(x, y, rad * 0.45, th.bg);
  };
  switch (key) {
    case 'apfel':
      apple(fill(1, 0.55));
      break;
    case 'apfelRot':
      apple(fill(1, 0.75));
      break;
    case 'apfelGruen':
      apple(fill(2, 0.55));
      break;
    case 'birne':
      g.beginPath();
      g.moveTo(80, 28);
      g.bezierCurveTo(98, 28, 96, 54, 102, 64);
      g.bezierCurveTo(122, 80, 112, 112, 80, 110);
      g.bezierCurveTo(48, 112, 38, 80, 58, 64);
      g.bezierCurveTo(64, 54, 62, 28, 80, 28);
      paint(fill(3, 0.55));
      path([[80, 28], [85, 12]]);
      oval(94, 18, 12, 5, fill(2, 0.7));
      break;
    case 'katze':
      animal(80, 70, 1, 'cat', fill(3, 0.35));
      break;
    case 'hund':
      animal(80, 70, 1.1, 'dog', fill(3, 0.5));
      break;
    case 'hundKlein':
      animal(80, 78, 0.75, 'dog', fill(3, 0.25));
      break;
    case 'waage':
      box(30, 62, 100, 40, 8, fill(0, 0.25));
      box(50, 76, 60, 18, 3, fill(2, 0.3));
      path([[24, 56], [136, 56]]);
      path([[80, 56], [80, 62]]);
      apple(fill(1, 0.4), 80, 36, 0.55);
      break;
    case 'brief':
      box(30, 32, 100, 62, 4, fill(3, 0.3));
      path([[30, 36], [80, 70], [130, 36]]);
      break;
    case 'briefkasten':
      box(44, 24, 72, 74, 12, fill(1, 0.45));
      box(58, 40, 44, 8, 2, withAlpha(th.text, 0.2));
      box(56, 62, 48, 22, 3);
      path([[80, 98], [80, 116]]);
      break;
    case 'rauchmelder':
      oval(80, 58, 48, 20, fill(0, 0.2));
      oval(80, 46, 40, 16, fill(0, 0.35));
      for (let i = -2; i <= 2; i++) path([[80 + i * 14, 40], [80 + i * 14, 52]]);
      disc(108, 62, 3, fill(1, 0.9));
      for (const x of [52, 80, 108]) {
        g.beginPath();
        g.moveTo(x, 110);
        g.bezierCurveTo(x - 10, 100, x + 10, 92, x, 84);
        g.stroke();
      }
      break;
    case 'schraube':
      screwAt(72, 26);
      break;
    case 'mutter':
      nutAt(80, 62, 40);
      break;
    case 'karteikasten':
      box(30, 58, 100, 52, 4, fill(3, 0.4));
      for (let i = 0; i < 4; i++) box(40 + i * 8, 24 + i * 9, 74, 40, 2, i % 2 ? fill(0, 0.18) : withAlpha(th.bg, 0.9));
      box(30, 70, 100, 40, 4, fill(3, 0.4));
      box(62, 82, 36, 14, 2, th.bg);
      break;
    case 'kiste':
      box(26, 44, 108, 66, 3, fill(3, 0.35));
      for (const y of [66, 88]) path([[26, y], [134, y]]);
      apple(fill(1, 0.4), 60, 44, 0.6);
      apple(fill(2, 0.4), 104, 45, 0.6);
      break;
    case 'obstschale':
      apple(fill(1, 0.45), 56, 56, 0.7);
      oval(108, 70, 20, 24, fill(3, 0.5));
      oval(108, 46, 11, 15, fill(3, 0.5));
      path([[22, 74], [138, 74], [118, 108], [42, 108]], fill(0, 0.3), true);
      break;
    case 'sortierband':
      box(14, 70, 132, 22, 11, fill(0, 0.3));
      for (let i = 0; i < 6; i++) disc(28 + i * 21, 81, 6, withAlpha(th.text, 0.15));
      screwAt(36, 26);
      nutAt(108, 54, 16);
      break;
  }
  g.restore();
}
