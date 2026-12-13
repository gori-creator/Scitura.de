/**
 * Foto des Holzspans (`holzspan.webp`, 640 × 128): dünner Span waagerecht, das
 * verkohlte Ende rechts. Im Bild reicht der Span von x = 32 bis x = 608 und liegt
 * bei y = 64 (Mitte). Glut und Flamme zeichnet die Simulation darüber.
 */
const TIP_X = 608;
const TAIL_X = 32;
const MID_Y = 64;

/**
 * Zeichnet den Span mit dem verkohlten Ende an (`tipX`, `tipY`); der Griff liegt in
 * Richtung (`dx`, `dy`) im Abstand `len` (Seitenverhältnis bleibt erhalten).
 */
export function drawSplintPhoto(g: CanvasRenderingContext2D, img: CanvasImageSource, tipX: number, tipY: number, dx: number, dy: number, len: number): void {
  const s = len / (TIP_X - TAIL_X);
  g.save();
  g.translate(tipX, tipY);
  // Im Bild zeigt vom verkohlten Ende zum Griff die Richtung (−1, 0)
  g.rotate(Math.atan2(dy, dx) - Math.PI);
  g.drawImage(img, -TIP_X * s, -MID_Y * s, 640 * s, 128 * s);
  g.restore();
}
