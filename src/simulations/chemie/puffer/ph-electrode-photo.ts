/**
 * Foto der pH-Elektrode (`ph-elektrode.webp`, 128 × 640): senkrecht, Kabel oben,
 * Glaskugel unten. Der Gegenstand füllt im Bild x = 41…87 und y = 14…625.
 */
const BODY_X0 = 41;
const BODY_X1 = 87;
const BODY_Y0 = 14;
const BODY_Y1 = 625;

/**
 * Zeichnet die Elektrode mit der Kugel bei `bottom` und dem Kabelende bei `top`
 * (Seitenverhältnis bleibt erhalten, Mitte bei `x`). Gibt den Kabelanschluss zurück.
 */
export function drawPhElectrodePhoto(g: CanvasRenderingContext2D, img: CanvasImageSource, x: number, top: number, bottom: number): { cable: { x: number; y: number } } {
  const s = (bottom - top) / (BODY_Y1 - BODY_Y0);
  const mid = (BODY_X0 + BODY_X1) / 2;
  g.drawImage(img, x - mid * s, top - BODY_Y0 * s, 128 * s, 640 * s);
  return { cable: { x, y: top + 2 * s } };
}
