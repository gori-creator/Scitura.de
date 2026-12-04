/**
 * Freigestellte Personenfotos in Simulationen (Bilder-Runde 10).
 *
 * Das Foto wird so eingepasst, dass die Figur von Scheitel bis Sohle genau
 * `h` CSS-Pixel hoch ist und mit der Sohle auf `footY` steht. Die Simulation
 * gibt dazu an, wo im Bild (Bildpixel) Scheitel, Sohle und Standpunkt liegen.
 * Zurück kommt eine Umrechnung Bildpixel → Zeichenfläche, damit Kraftpfeile,
 * Stromwege und Messpunkte genau an Kopf, Herz, Hand und Füßen sitzen – auch
 * gespiegelt. Ohne Foto zeichnet die Simulation weiter ihre Ersatzfigur.
 */
import { scaledSprite } from './sprites';

type Source = CanvasImageSource & { width: number; height: number };

export interface PersonPhotoOptions {
  /** Waagerechte Lage des Standpunkts (Mitte zwischen den Füßen) in CSS-Pixeln. */
  x: number;
  /** Bodenlinie (Sohle) in CSS-Pixeln. */
  footY: number;
  /** Körpergröße (Scheitel bis Sohle) in CSS-Pixeln. */
  h: number;
  /** Scheitel, Sohle und Standpunkt der Figur im Bild (Bildpixel). */
  top: number;
  bottom: number;
  footX: number;
  /** Waagerecht spiegeln (Blickrichtung umdrehen). */
  flip?: boolean;
  /** Pixeldichte der Zeichenfläche (`surface.dpr`). */
  dpr: number;
  /** Schleier über der Figur (nur auf den Bildpunkten der Person), z. B. im Dunkelmodus. */
  veil?: string;
  /** Weicher Schatten am Boden unter den Füßen. */
  groundShadow?: { dark: boolean; width?: number };
}

/** Umrechnung Bildpixel → Zeichenfläche (CSS-Pixel). */
export type PhotoMap = (ix: number, iy: number) => [number, number];

const veiled = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();

/** Kopie eines Sprites, bei der der Schleier nur auf den nicht durchsichtigen Pixeln liegt. */
function veiledSprite(sprite: HTMLCanvasElement, color: string): HTMLCanvasElement {
  let cache = veiled.get(sprite);
  if (!cache) {
    cache = new Map();
    veiled.set(sprite, cache);
  }
  const hit = cache.get(color);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = sprite.width;
  canvas.height = sprite.height;
  const g = canvas.getContext('2d')!;
  g.drawImage(sprite, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = color;
  g.fillRect(0, 0, canvas.width, canvas.height);
  cache.set(color, canvas);
  return canvas;
}

/** Bildpunkt-Umrechnung ohne zu zeichnen (z. B. für Trefferflächen vor dem Zeichnen). */
export function personPhotoMap(img: Source, o: Omit<PersonPhotoOptions, 'dpr' | 'veil' | 'groundShadow'>): PhotoMap {
  const scale = o.h / (o.bottom - o.top);
  const fx = o.flip ? img.width - o.footX : o.footX;
  const left = o.x - fx * scale;
  const top = o.footY - o.bottom * scale;
  return (ix, iy) => [left + (o.flip ? img.width - ix : ix) * scale, top + iy * scale];
}

/** Personenfoto zeichnen; gibt die Umrechnung Bildpixel → Zeichenfläche zurück. */
export function drawPersonPhoto(g: CanvasRenderingContext2D, img: Source, o: PersonPhotoOptions): PhotoMap {
  const map = personPhotoMap(img, o);
  const scale = o.h / (o.bottom - o.top);
  const w = img.width * scale;
  const h = img.height * scale;
  const [x0, y0] = map(o.flip ? img.width : 0, 0);
  if (o.groundShadow) {
    const sw = (o.groundShadow.width ?? 0.32) * o.h;
    const sh = g.createRadialGradient(o.x, o.footY, 0, o.x, o.footY, sw / 2);
    sh.addColorStop(0, o.groundShadow.dark ? 'rgba(0,0,0,0.45)' : 'rgba(20,30,45,0.22)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.save();
    g.translate(o.x, o.footY);
    g.scale(1, 0.18);
    g.translate(-o.x, -o.footY);
    g.fillStyle = sh;
    g.beginPath();
    g.arc(o.x, o.footY, sw / 2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  let sprite = scaledSprite(img, w, h, o.dpr, { flipX: o.flip });
  if (o.veil) sprite = veiledSprite(sprite, o.veil);
  g.drawImage(sprite, x0, y0, w, h);
  return map;
}
