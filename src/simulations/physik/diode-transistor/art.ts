/**
 * Fotos der Simulation „Diode und Transistor“: eine klare 5-mm-LED, die je
 * Farbe eingefärbt wird und leuchten kann, und eine Solar-Gartenleuchte für
 * den Dämmerungsschalter. Ohne Foto zeichnet index.ts wie bisher.
 */

import { drawImageDimmed } from '../../../sim-core';

/** Lage der Teile im LED-Foto (Bildpunkte des Originals, 256 × 512). */
export const LED_PHOTO = {
  cx: 127.5,
  domeL: 85.5,
  domeR: 169.5,
  top: 12,
  cylBottom: 132,
  collarL: 79,
  collarR: 175,
  collarBottom: 150,
  legA: 108, // langes Bein = Anode
  legK: 146, // kurzes Bein = Kathode
  legKEnd: 376,
} as const;

/** Glaskörper der Gartenleuchte (Bildpunkte des Originals, 384 × 640). */
export const LAMP_PHOTO = {
  top: 30,
  tip: 620,
  cx: 190,
  glass: [
    [92, 117],
    [289, 117],
    [247, 257],
    [232, 266],
    [146, 266],
    [133, 257],
  ] as const,
  glowY: 185,
} as const;

function domePath(g: CanvasRenderingContext2D, x: (v: number) => number, y: (v: number) => number, s: number): void {
  const P = LED_PHOTO;
  const r = ((P.domeR - P.domeL) / 2) * s;
  const cyTop = y(P.top) + r;
  g.beginPath();
  g.moveTo(x(P.domeL + 0.8), y(P.cylBottom));
  g.lineTo(x(P.domeL + 0.8), cyTop);
  g.arc(x(P.cx), cyTop, r - 0.8 * s, Math.PI, 0);
  g.lineTo(x(P.domeR - 0.8), y(P.cylBottom));
  g.lineTo(x(P.collarR - 0.8), y(P.cylBottom + 2));
  g.lineTo(x(P.collarR - 0.8), y(P.collarBottom - 3));
  g.lineTo(x(P.collarL + 0.8), y(P.collarBottom - 3));
  g.lineTo(x(P.collarL + 0.8), y(P.cylBottom + 2));
  g.closePath();
}

/**
 * LED aus dem Foto: Kuppel oben, Mitte bei cx, Kuppelspitze bei `top`, Breite
 * der Kuppel `domeW`. Beinchen werden nach `legLen` (Bildschirmpunkte unter dem
 * Kragen) abgeschnitten. `color` färbt das Gehäuse, `k` (0 … 1) lässt es
 * leuchten. Gibt die Enden der Beinchen zurück (Anode links, Kathode rechts).
 */
export function drawLedPhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  top: number,
  domeW: number,
  legLen: number,
  color: string,
  k: number,
  selected: boolean,
  outline: string,
): { anode: [number, number]; cathode: [number, number] } {
  const P = LED_PHOTO;
  const s = domeW / (P.domeR - P.domeL);
  const x = (v: number) => cx + (v - P.cx) * s;
  const y = (v: number) => top + (v - P.top) * s;
  const srcBottom = Math.min(P.legKEnd - 2, P.collarBottom + legLen / s);
  // Gehäuse, dann die Beinchen einzeln: das Kathodenbein bleibt sichtbar kürzer
  const head = P.collarBottom + 3;
  g.drawImage(img, 0, 0, img.naturalWidth, head, x(0), y(0), img.naturalWidth * s, head * s);
  const kBottom = head + (srcBottom - head) * 0.72;
  const leg = (lx: number, bottom: number) => g.drawImage(img, lx - 8, head, 16, bottom - head, x(lx - 8), y(head), 16 * s, (bottom - head) * s);
  leg(P.legA, srcBottom);
  leg(P.legK, kBottom);
  // Einfärben: Gehäuse wie farbiger Kunststoff, beim Leuchten heller Kern
  g.save();
  domePath(g, x, y, s);
  g.clip();
  const box = [x(P.collarL), y(P.top), (P.collarR - P.collarL) * s, (P.collarBottom - P.top) * s] as const;
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.92 - 0.12 * k;
  g.fillStyle = color;
  g.fillRect(...box);
  if (k > 0.01) {
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = Math.min(1, k) * 0.85;
    const r = (P.domeR - P.domeL) * s;
    const gr = g.createRadialGradient(x(P.cx), y(P.top + 60), 0, x(P.cx), y(P.top + 60), r);
    gr.addColorStop(0, 'rgba(255,255,255,0.85)');
    gr.addColorStop(0.25, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(...box);
  }
  g.restore();
  if (selected) {
    g.save();
    domePath(g, x, y, s);
    g.strokeStyle = outline;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  const end = y(srcBottom);
  return { anode: [x(P.legA), end], cathode: [x(P.legK), y(kBottom)] };
}

/**
 * Solar-Gartenleuchte aus dem Foto, steckt bei (cx, ground) im Boden; Höhe h
 * von der Haube bis zur Spitze des Spießes (der untere Teil steckt in der
 * Erde und wird abgeschnitten). `k` (0 … 1) = Helligkeit der Lampe,
 * `amb` (0 … 1) = Umgebungslicht (nachts dunkler).
 */
export function drawGardenLamp(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  ground: number,
  h: number,
  k: number,
  amb: number,
): void {
  const P = LAMP_PHOTO;
  const s = h / (P.tip - P.top);
  // Spieß steckt zu einem Viertel in der Erde
  const groundSrc = P.tip - (P.tip - 300) * 0.3;
  const x = (v: number) => cx + (v - P.cx) * s;
  const y = (v: number) => ground + (v - groundSrc) * s;
  const glass = () => {
    g.beginPath();
    P.glass.forEach(([gx, gy], i) => (i ? g.lineTo(x(gx), y(gy)) : g.moveTo(x(gx), y(gy))));
    g.closePath();
  };
  // Lichtkegel auf dem Boden und Schein
  if (k > 0.01) {
    g.save();
    g.globalCompositeOperation = 'screen';
    const r = 140 * s * (1 + k);
    const gr = g.createRadialGradient(x(P.cx), y(P.glowY), 0, x(P.cx), y(P.glowY), r * 1.6);
    gr.addColorStop(0, `rgba(255,214,140,${0.75 * k})`);
    gr.addColorStop(0.4, `rgba(255,190,100,${0.28 * k})`);
    gr.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = gr;
    g.fillRect(x(P.cx) - r * 1.6, y(P.glowY) - r * 1.6, r * 3.2, r * 3.2);
    const pool = g.createRadialGradient(x(P.cx), ground, 0, x(P.cx), ground, r * 1.4);
    pool.addColorStop(0, `rgba(255,205,130,${0.55 * k})`);
    pool.addColorStop(1, 'rgba(255,205,130,0)');
    g.fillStyle = pool;
    g.beginPath();
    g.ellipse(x(P.cx), ground + 2, r * 1.4, r * 0.32, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.save();
  g.beginPath();
  g.rect(x(0) - 2, y(0) - 2, img.naturalWidth * s + 4, ground - y(0) + 3);
  g.clip();
  // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
  drawImageDimmed(g, img, 0.4 + 0.6 * amb, x(0), y(0), img.naturalWidth * s, img.naturalHeight * s);
  // Glas: aus = mattes Grau (nachts dunkel), an = leuchtendes Foto
  glass();
  g.clip();
  const off = g.createLinearGradient(0, y(117), 0, y(266));
  const v = (c: number) => Math.round(c * (0.35 + 0.65 * amb));
  off.addColorStop(0, `rgb(${v(222)},${v(226)},${v(232)})`);
  off.addColorStop(1, `rgb(${v(176)},${v(182)},${v(190)})`);
  g.globalAlpha = 1 - Math.min(1, k);
  g.fillStyle = off;
  g.fillRect(x(80), y(110), 220 * s, 170 * s);
  g.globalAlpha = Math.min(1, k);
  g.drawImage(img, x(0), y(0), img.naturalWidth * s, img.naturalHeight * s);
  g.restore();
}
