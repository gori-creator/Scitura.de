/**
 * Foto des leeren Kolbenprober-Zylinders (`kolbenprober.webp`, 1024 × 256, Düse links,
 * offenes Ende rechts). Der Glaskörper liegt im Bild zwischen x = 112 und 822 und
 * zwischen y = 62 und 192; Füllung, Kolben und Skala zeichnet die Simulation darüber.
 */
const BODY_X0 = 112;
const BODY_X1 = 822;
const BODY_Y0 = 62;
const BODY_Y1 = 192;
const IMG_W = 1024;
const IMG_H = 256;

/**
 * Zeichnet das Foto so, dass der Glaskörper bei `x` beginnt, `len` lang ist und
 * mittig auf `cy` liegt (Seitenverhältnis bleibt erhalten). `dir = -1` spiegelt das
 * Bild (Düse rechts, Glaskörper reicht von `x` nach links).
 * Gibt die Höhe des Glaskörpers zurück.
 */
export function drawSyringePhoto(g: CanvasRenderingContext2D, img: CanvasImageSource, x: number, cy: number, len: number, dir: 1 | -1 = 1): number {
  const s = len / (BODY_X1 - BODY_X0);
  const bodyMid = (BODY_Y0 + BODY_Y1) / 2;
  g.save();
  if (dir === 1) g.drawImage(img, x - BODY_X0 * s, cy - bodyMid * s, IMG_W * s, IMG_H * s);
  else {
    g.translate(x, 0);
    g.scale(-1, 1);
    g.drawImage(img, -BODY_X0 * s, cy - bodyMid * s, IMG_W * s, IMG_H * s);
  }
  g.restore();
  return (BODY_Y1 - BODY_Y0) * s;
}
