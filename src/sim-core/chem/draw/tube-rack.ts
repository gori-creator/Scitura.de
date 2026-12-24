/**
 * Reagenzglasständer aus Holz mit drei Löchern: Foto (`staender.webp`, 640 × 443) oder Zeichnung.
 * Die Gläser stehen wirklich im Ständer: Lochrand und Querleiste liegen vor dem Glas.
 */
import { roundRect } from '../../draw';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';

export interface TubeSpot {
  /** Mitte des Glases */
  x: number;
  /** Unterkante des Glases */
  bottom: number;
  /** Höhe und Breite des Glases */
  h: number;
  w: number;
}

export interface TubeRackOptions {
  /** Linke Kante und Standfläche */
  x: number;
  bottom: number;
  w: number;
  theme: ChemTheme;
  /** Foto des Ständers oder `null` */
  image?: (CanvasImageSource & { width: number; height: number }) | null;
  /** Zeichnet Glas `index` an seinen Platz */
  tube: (index: number, spot: TubeSpot) => void;
}

/** Höhe des Ständers im Verhältnis zur Breite */
export const RACK_ASPECT = 443 / 640;
/** So weit ragen die Gläser über den Ständer hinaus (Anteil der Breite) */
export const RACK_TUBE_ABOVE = 0.16;
const HOLES = [0.278, 0.501, 0.724];
const HOLE = { y: 0.16, rx: 0.079, ry: 0.03 };
const RAIL = [0.16, 0.286] as const;
const BAR = [0.632, 0.73] as const;
const FOOT = 0.87;

/** Zeichnet den Ständer mit drei Gläsern; gibt die Plätze zurück (z. B. für Beschriftungen). */
export function drawTubeRack(g: CanvasRenderingContext2D, o: TubeRackOptions): TubeSpot[] {
  const h = o.w * RACK_ASPECT;
  const y = o.bottom - h;
  const img = o.image && o.image.width > 0 ? o.image : null;
  const paint = (): void => {
    if (img) g.drawImage(img, o.x, y, o.w, h);
    else drawnRack(g, o.x, y, o.w, h, o.theme);
  };
  g.save();
  paint();
  if (img && o.theme.dark) dim(g, img, o.x, y, o.w, h);
  const spots = HOLES.map((f): TubeSpot => ({ x: o.x + f * o.w, bottom: y + FOOT * h, h: FOOT * h + RACK_TUBE_ABOVE * o.w, w: o.w * 0.118 }));
  spots.forEach((s, i) => o.tube(i, s));
  // Lochrand und Querleiste noch einmal vor die Gläser setzen
  g.beginPath();
  g.rect(o.x, y + RAIL[0] * h, o.w, (RAIL[1] - RAIL[0]) * h);
  for (const f of HOLES) {
    // vordere Hälfte des Lochs freilassen, dort sieht man das Glas noch
    g.moveTo(o.x + (f + HOLE.rx) * o.w, y + HOLE.y * h);
    g.ellipse(o.x + f * o.w, y + HOLE.y * h, HOLE.rx * o.w, HOLE.ry * o.w * 0.9, 0, 0, Math.PI);
    g.closePath();
  }
  g.rect(o.x, y + BAR[0] * h, o.w, (BAR[1] - BAR[0]) * h);
  g.clip('evenodd');
  paint();
  if (img && o.theme.dark) dim(g, img, o.x, y, o.w, h);
  g.restore();
  return spots;
}

/** Dunkles Design: Foto etwas abdunkeln, ohne den Hintergrund zu ändern */
function dim(g: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, w: number, h: number): void {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.45;
  g.drawImage(img, x, y, w, h);
  g.restore();
}

function drawnRack(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: ChemTheme): void {
  const wood = t.dark ? '#8a6238' : '#d9a066';
  const dark = mixColor(wood, '#000000', 0.22);
  const board = (bx: number, by: number, bw: number, bh: number, c = wood): void => {
    g.fillStyle = c;
    roundRect(g, x + bx * w, y + by * h, bw * w, bh * h, 3);
    g.fill();
  };
  board(0, 0.79, 1, 0.21);
  board(0, 0.9, 1, 0.1, dark);
  board(0.04, 0, 0.11, 0.87);
  board(0.85, 0, 0.11, 0.87);
  board(0.12, 0.11, 0.76, 0.17);
  board(0.12, 0.215, 0.76, 0.07, dark);
  board(0.12, BAR[0], 0.76, BAR[1] - BAR[0]);
  g.fillStyle = mixColor(wood, '#000000', 0.5);
  for (const f of HOLES) {
    g.beginPath();
    g.ellipse(x + f * w, y + HOLE.y * h, HOLE.rx * w, HOLE.ry * w, 0, 0, Math.PI * 2);
    g.fill();
  }
}
