/**
 * Reagenzglasständer aus Holz mit drei oder fünf Löchern: Foto (`staender.webp`, 640 × 443, oder
 * `staender-5.webp`, 925 × 443) oder Zeichnung.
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

export type RackHoles = 3 | 5;

export interface TubeRackOptions {
  /** Linke Kante und Standfläche */
  x: number;
  bottom: number;
  w: number;
  /** Zahl der Löcher (Standard 3); das Foto muss dazu passen */
  holes?: RackHoles;
  theme: ChemTheme;
  /** Foto des Ständers oder `null` */
  image?: (CanvasImageSource & { width: number; height: number }) | null;
  /** Zeichnet Glas `index` an seinen Platz */
  tube: (index: number, spot: TubeSpot) => void;
}

// Maße des Fotos in Pixeln: Höhe, erstes Loch, Lochabstand, Lochrand, Glasbreite, Überstand der Gläser
const PX = { h: 443, first: 178, pitch: 142.7, rx: 50.5, ry: 17.3, holeY: 71, tube: 75.5, above: 102 };
const photoWidth = (holes: RackHoles): number => 640 + (holes - 3) * PX.pitch;

/** Höhe des Ständers mit drei Löchern im Verhältnis zur Breite */
export const RACK_ASPECT = PX.h / 640;
/** So weit ragen die Gläser über den Ständer mit drei Löchern hinaus (Anteil der Breite) */
export const RACK_TUBE_ABOVE = PX.above / 640;

/** Größte Breite des Ständers, mit der er samt Gläsern in w × h passt */
export function fitTubeRack(holes: RackHoles, w: number, h: number): number {
  return Math.min(w, (h * photoWidth(holes)) / (PX.h + PX.above * 0.4));
}

const RAIL = [0.16, 0.286] as const;
const BAR = [0.632, 0.73] as const;
const FOOT = 0.87;

/** Zeichnet den Ständer mit drei Gläsern; gibt die Plätze zurück (z. B. für Beschriftungen). */
export function drawTubeRack(g: CanvasRenderingContext2D, o: TubeRackOptions): TubeSpot[] {
  const n = o.holes ?? 3;
  const k = o.w / photoWidth(n);
  const h = PX.h * k;
  const holes = Array.from({ length: n }, (_, i) => o.x + (PX.first + i * PX.pitch) * k);
  const holeY = o.bottom - h + PX.holeY * k;
  const y = o.bottom - h;
  const img = o.image && o.image.width > 0 ? o.image : null;
  const paint = (): void => {
    if (img) g.drawImage(img, o.x, y, o.w, h);
    else drawnRack(g, o.x, y, o.w, h, o.theme, holes, k);
  };
  g.save();
  paint();
  if (img && o.theme.dark) dim(g, img, o.x, y, o.w, h);
  const spots = holes.map((x): TubeSpot => ({ x, bottom: y + FOOT * h, h: FOOT * h + PX.above * k, w: PX.tube * k }));
  spots.forEach((s, i) => o.tube(i, s));
  // Lochrand und Querleiste noch einmal vor die Gläser setzen
  g.beginPath();
  g.rect(o.x, y + RAIL[0] * h, o.w, (RAIL[1] - RAIL[0]) * h);
  for (const x of holes) {
    // vordere Hälfte des Lochs freilassen, dort sieht man das Glas noch
    g.moveTo(x + PX.rx * k, holeY);
    g.ellipse(x, holeY, PX.rx * k, PX.ry * k, 0, 0, Math.PI);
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

function drawnRack(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: ChemTheme, holes: readonly number[], k: number): void {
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
  for (const cx of holes) {
    g.beginPath();
    g.ellipse(cx, y + PX.holeY * k, PX.rx * k, PX.ry * k * 1.1, 0, 0, Math.PI * 2);
    g.fill();
  }
}
