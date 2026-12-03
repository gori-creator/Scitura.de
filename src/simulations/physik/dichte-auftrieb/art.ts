/**
 * Fotos der Simulation „Dichte und Auftrieb“: ein Bild an der Wand („in echt“)
 * mit Meer, echtem Frachter bzw. U-Boot, deren Tiefgang dem Modell im Becken
 * folgt, und der Hintergrund „Himmel über Hügeln“ beim Heißluftballon.
 * Ohne Fotos zeichnet index.ts wie bisher (kein Wandbild).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';

/** Lage der Teile in den Fotos (Bildpunkte des Originals). */
export const PHOTO = {
  /** Frachter 1024 × 512: Rumpf von Deck bis Kiel, Länge */
  ship: { x0: 23, x1: 1000, hullTop: 338, keel: 401 },
  /** U-Boot 1024 × 384: Druckkörper oben/unten, Länge */
  sub: { x0: 23, x1: 1003, hullTop: 195, keel: 316 },
  /** Meer 1600 × 900: Horizont; Ausschnitt für den Streifen über der Wasserlinie */
  sea: { horizon: 476, cropTop: 300, cropBottom: 560 },
  /** Himmel und Hügel 1600 × 900: Höhe des Wiesenrands hinter den Hügeln */
  hills: { ground: 790 },
} as const;

/**
 * Wandbild „in echt“ im Rechteck R: oben Meer (Foto), unten Schnitt unter Wasser.
 * `ratio` = Eintauchtiefe / Rumpfhöhe des Modells (0 … 1 schwimmt; > 1 taucht
 * oder sinkt), `below` (0 … 1) = Lage unter Wasser, wenn ganz eingetaucht
 * (0 knapp unter der Oberfläche, 1 am Grund).
 */
export function drawSeaPicture(
  g: CanvasRenderingContext2D,
  dark: boolean,
  R: Rect,
  sea: HTMLImageElement,
  boat: HTMLImageElement,
  kind: 'ship' | 'sub',
  ratio: number,
  below: number,
  caption: string,
  font: string,
): void {
  // Rahmen
  g.save();
  g.shadowColor = dark ? 'rgba(0,0,0,0.5)' : 'rgba(20,30,45,0.22)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 3;
  g.fillStyle = dark ? '#3a4352' : '#ffffff';
  roundRect(g, R.x, R.y, R.w, R.h, 6);
  g.fill();
  g.restore();
  const b = 5;
  const I: Rect = { x: R.x + b, y: R.y + b, w: R.w - 2 * b, h: R.h - 2 * b };
  g.save();
  roundRect(g, I.x, I.y, I.w, I.h, 3);
  g.clip();
  const wl = I.y + I.h * 0.4;
  // Meer über der Wasserlinie (Ausschnitt um den Horizont)
  const S = PHOTO.sea;
  const sh = S.cropBottom - S.cropTop;
  const sw = Math.min(sea.naturalWidth, (sh * I.w) / (wl - I.y));
  g.drawImage(sea, (sea.naturalWidth - sw) / 2, S.cropTop, sw, sh, I.x, I.y, I.w, wl - I.y + 1);
  // unter Wasser
  const deep = g.createLinearGradient(0, wl, 0, I.y + I.h);
  deep.addColorStop(0, dark ? '#2a5f80' : '#4b8fb8');
  deep.addColorStop(1, dark ? '#0b2338' : '#14466b');
  g.fillStyle = deep;
  g.fillRect(I.x, wl, I.w, I.y + I.h - wl);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 3; i++) {
    const x = I.x + I.w * (0.15 + i * 0.3);
    g.beginPath();
    g.moveTo(x, wl);
    g.lineTo(x + I.w * 0.08, wl);
    g.lineTo(x + I.w * 0.2, I.y + I.h);
    g.lineTo(x + I.w * 0.1, I.y + I.h);
    g.closePath();
    g.fill();
  }
  const bed = I.y + I.h - Math.max(5, I.h * 0.07);
  g.fillStyle = dark ? '#5a4f3a' : '#c8ad7c';
  g.fillRect(I.x, bed, I.w, I.y + I.h - bed);
  // Schiff bzw. U-Boot: Rumpf so tief eingetaucht wie das Modell
  const P = kind === 'ship' ? PHOTO.ship : PHOTO.sub;
  const s = (I.w * (kind === 'ship' ? 0.82 : 0.66)) / (P.x1 - P.x0);
  const hullH = (P.keel - P.hullTop) * s;
  let keelY: number;
  if (ratio <= 1) keelY = wl + Math.max(0, ratio) * hullH;
  else keelY = wl + hullH + Math.min(1, Math.max(0, below)) * Math.max(0, bed - 2 - wl - hullH);
  keelY = Math.min(keelY, bed - 1);
  const bx = I.x + (I.w - (P.x1 - P.x0) * s) / 2 - P.x0 * s;
  const by = keelY - P.keel * s;
  g.drawImage(boat, bx, by, boat.naturalWidth * s, boat.naturalHeight * s);
  // eingetauchten Teil tönen (Blick durchs Wasser)
  const top = Math.max(wl, by);
  const bottom = Math.min(I.y + I.h, by + boat.naturalHeight * s);
  if (bottom > top) {
    g.fillStyle = withAlpha(dark ? '#0d3350' : '#1d5e8a', 0.42);
    g.fillRect(I.x, top, I.w, bottom - top);
  }
  // Wasseroberfläche
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(I.x, wl);
  g.lineTo(I.x + I.w, wl);
  g.stroke();
  // Beschriftung unten links auf dem Wasser
  g.font = font;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.fillText(caption, I.x + 7, I.y + I.h - Math.max(5, I.h * 0.07) - 9);
  g.restore();
}

/**
 * Hintergrund „Himmel über Hügeln“: füllt die Fläche, der Hügelrand des Fotos
 * liegt auf `groundY`. Im Dunkelmodus abgedunkelt.
 */
export function drawHillsPhoto(g: CanvasRenderingContext2D, dark: boolean, bg: string, img: HTMLImageElement, r: Rect, groundY: number): void {
  const H = PHOTO.hills.ground;
  const k = Math.max(r.w / img.naturalWidth, (groundY - r.y) / H, (r.y + r.h - groundY) / (img.naturalHeight - H));
  const x = r.x + (r.w - img.naturalWidth * k) / 2;
  g.drawImage(img, x, groundY - H * k, img.naturalWidth * k, img.naturalHeight * k);
  if (dark) {
    g.fillStyle = withAlpha(bg, 0.5);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
}
