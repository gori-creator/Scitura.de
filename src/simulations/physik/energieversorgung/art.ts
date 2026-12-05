/**
 * Fotos der Simulation „Energieversorgung“ an die richtige Stelle setzen: Windrad
 * (Turm aus dem Foto, Rotor gezeichnet, damit er sich drehen kann), Kühlturm mit
 * Dampffahne, Solarfeld, Hochspannungsmast und Batteriecontainer. Jede Funktion
 * gibt zurück, wo der Aufrufer weiterzeichnen soll (Nabe, Oberkante, Aufhängepunkt).
 * Ohne Foto zeichnet index.ts wie bisher.
 */

import { drawImageDimmed } from '../../../sim-core';

const TAU = Math.PI * 2;

/** Lage der Teile in den Fotos (Bildpunkte des Originals). */
export const PHOTO = {
  wind: {
    hubX: 256.7,
    hubY: 293,
    bottom: 741,
    blade: 266,
    hubR: 26,
    towerHalf: 34,
    towerTop: 322,
  },
  tower: { cx: 291.5, bottom: 627, baseW: 397, rimY: 140 },
  solar: { x0: 18, x1: 749, top: 83, bottom: 427 },
  mast: { cx: 191.5, top: 18, bottom: 752, wireX: 313, wireY: 205 },
  battery: { x0: 15, x1: 752, top: 70, bottom: 313 },
} as const;

/**
 * Windrad: Turm aus dem Foto (Fuß bei `ground`), Nabe bei (hx, hy), Rotor
 * gezeichnet und um `angle` gedreht. `dim` (0 … 1) dunkelt nachts ab.
 */
export function drawTurbinePhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  hx: number,
  hy: number,
  ground: number,
  angle: number,
  dim = 0,
): void {
  const P = PHOTO.wind;
  const s = (ground - hy) / (P.bottom - P.hubY);
  g.save();
  // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
  // Turm: nur der Streifen unterhalb der Nabe (dort liegen keine Flügel im Foto)
  const sx = P.hubX - P.towerHalf;
  const sy = P.towerTop;
  drawImageDimmed(g, img, dim > 0.01 ? 1 - dim * 0.6 : 1,
    sx,
    sy,
    P.towerHalf * 2,
    P.bottom - sy,
    hx - P.towerHalf * s,
    hy + (sy - P.hubY) * s,
    P.towerHalf * 2 * s,
    (P.bottom - sy) * s,
  );
  g.restore();
  // Gondel hinter der Nabe
  const shade = (c: number) => Math.round(c * (1 - dim * 0.6));
  const white = `rgb(${shade(246)},${shade(248)},${shade(250)})`;
  const grey = `rgb(${shade(196)},${shade(202)},${shade(210)})`;
  g.fillStyle = grey;
  g.beginPath();
  g.ellipse(
    hx,
    hy + P.hubR * 0.6 * s,
    P.hubR * 0.95 * s,
    P.hubR * 0.75 * s,
    0,
    0,
    TAU,
  );
  g.fill();
  // Flügel: schlank, an der Wurzel breiter, mit Schattenkante
  const len = P.blade * s;
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * TAU) / 3;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    const nx = -sn;
    const ny = c;
    const root = P.hubR * 0.7 * s;
    const w0 = P.hubR * 0.62 * s;
    const pt = (d: number, o: number): [number, number] => [
      hx + c * d + nx * o,
      hy + sn * d + ny * o,
    ];
    const grad = g.createLinearGradient(...pt(0, -w0), ...pt(0, w0));
    grad.addColorStop(0, white);
    grad.addColorStop(1, grey);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(...pt(root, -w0 * 0.45));
    g.quadraticCurveTo(
      ...pt(len * 0.22, -w0 * 0.95),
      ...pt(len * 0.45, -w0 * 0.55),
    );
    g.lineTo(...pt(len, -w0 * 0.08));
    g.lineTo(...pt(len, w0 * 0.05));
    g.quadraticCurveTo(...pt(len * 0.4, w0 * 0.45), ...pt(root, w0 * 0.45));
    g.closePath();
    g.fill();
    g.strokeStyle = `rgba(60,70,90,${0.25 + dim * 0.2})`;
    g.lineWidth = Math.max(0.6, s * 1.5);
    g.stroke();
  }
  // Nabe
  const hub = g.createRadialGradient(
    hx - P.hubR * 0.3 * s,
    hy - P.hubR * 0.3 * s,
    1,
    hx,
    hy,
    P.hubR * s,
  );
  hub.addColorStop(0, white);
  hub.addColorStop(1, grey);
  g.fillStyle = hub;
  g.beginPath();
  g.arc(hx, hy, P.hubR * s, 0, TAU);
  g.fill();
  g.strokeStyle = "rgba(60,70,90,0.3)";
  g.lineWidth = Math.max(0.6, s * 1.5);
  g.stroke();
}

/**
 * Kühlturm aus dem Foto mit Dampffahne: Fuß mittig bei (cx, base), Breite des
 * Fußes `w`. Gibt die Höhe der Oberkante (ohne Fahne) zurück.
 */
export function drawTowerPhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  base: number,
  w: number,
  dim = 0,
): number {
  const P = PHOTO.tower;
  const s = w / P.baseW;
  g.save();
  // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
  drawImageDimmed(g, img, dim > 0.01 ? 1 - dim * 0.6 : 1,
    cx - P.cx * s,
    base - P.bottom * s,
    img.naturalWidth * s,
    img.naturalHeight * s,
  );
  g.restore();
  return base - (P.bottom - P.rimY) * s;
}

/** Solarfeld aus dem Foto: Füße bei `base`, mittig bei cx, Breite w. */
export function drawSolarPhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  base: number,
  w: number,
  dim = 0,
): void {
  const P = PHOTO.solar;
  const s = w / (P.x1 - P.x0);
  g.save();
  // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
  drawImageDimmed(g, img, dim > 0.01 ? 1 - dim * 0.6 : 1,
    P.x0,
    P.top,
    P.x1 - P.x0,
    P.bottom - P.top,
    cx - w / 2,
    base - (P.bottom - P.top) * s,
    w,
    (P.bottom - P.top) * s,
  );
  g.restore();
}

/**
 * Hochspannungsmast aus dem Foto: Fuß mittig bei (cx, ground), Höhe h bis zur
 * Spitze. Gibt den Aufhängepunkt des Leiters (oberer rechter Isolator) zurück.
 */
export function drawMastPhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  ground: number,
  h: number,
  dim = 0,
): [number, number] {
  const P = PHOTO.mast;
  const s = h / (P.bottom - P.top);
  g.save();
  // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
  drawImageDimmed(g, img, dim > 0.01 ? 1 - dim * 0.5 : 1,
    cx - P.cx * s,
    ground - P.bottom * s,
    img.naturalWidth * s,
    img.naturalHeight * s,
  );
  g.restore();
  return [cx + (P.wireX - P.cx) * s, ground - (P.bottom - P.wireY) * s];
}

/** Batteriecontainer aus dem Foto in das Rechteck (Breite bestimmt die Höhe); gibt die Höhe zurück. */
export function drawBatteryPhoto(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  ground: number,
  w: number,
): number {
  const P = PHOTO.battery;
  const h = (w * (P.bottom - P.top)) / (P.x1 - P.x0);
  g.save();
  g.shadowColor = "rgba(0,0,0,0.3)";
  g.shadowBlur = 14;
  g.shadowOffsetY = 4;
  g.drawImage(
    img,
    P.x0,
    P.top,
    P.x1 - P.x0,
    P.bottom - P.top,
    x,
    ground - h,
    w,
    h,
  );
  g.restore();
  return h;
}
