/**
 * Foto des Wasserbads (`wasserbad.webp`, 896 × 704): leere Glasschale auf einer
 * Heizplatte. Damit es zur Breite der Gläser passt, wird es in drei Streifen
 * geteilt: Die Seitenteile (Schalenrand, Heizplattenränder) bleiben unverzerrt,
 * der gleichförmige Mittelteil wird nur waagerecht gedehnt.
 * Das Wasser zeichnet die Simulation hinter das Foto in die Schale.
 */
const IMG_W = 896;
const IMG_H = 704;
/** Mittelteil des Fotos (Bildpixel in x), der gedehnt werden darf */
const MID_FROM = 260;
const MID_TO = 640;
/** Innenraum der Schale: Wand links/rechts, Wasserlinie oben, Innenboden unten */
const IN_L = 188;
const IN_R = 714;
const IN_TOP = 120;
const IN_BOTTOM = 366;

export interface BathGeometry {
  /** Abbildung Bildpixel → Bildschirm */
  X: (ix: number) => number;
  Y: (iy: number) => number;
  /** Maßstab (Bildschirm je Bildpixel) */
  k: number;
}

/**
 * Zeichnet das Wasserbad so, dass es das Rechteck (`x`, `y`, `w`, `h`) ausfüllt
 * (Unterkante bei `y + h`); der Mittelteil wird waagerecht gedehnt, das Seitenverhältnis
 * der Randteile bleibt. `water` (Farbe) füllt die Schale bis zur Wasserlinie.
 * `h` ist die Höhe des ganzen Fotos; mit `srcH` < 704 wird nur der obere Teil gezeigt (ohne den Fuß der Heizplatte).
 * Gibt die Abbildung zurück, oder `null`, wenn das Rechteck zu schmal ist.
 */
export function drawBathPhoto(g: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, w: number, h: number, water: string, srcH = IMG_H): BathGeometry | null {
  const k = h / IMG_H;
  const caps = (IMG_W - (MID_TO - MID_FROM)) * k;
  if (w < caps * 1.05) return null;
  const midW = w - caps;
  const X = (ix: number) => (ix <= MID_FROM ? x + ix * k : ix >= MID_TO ? x + w - (IMG_W - ix) * k : x + MID_FROM * k + ((ix - MID_FROM) / (MID_TO - MID_FROM)) * midW);
  const Y = (iy: number) => y + iy * k;
  // Wasser hinter der Glasschale
  g.save();
  g.fillStyle = water;
  const wl = X(IN_L);
  const wr = X(IN_R);
  const wt = Y(IN_TOP);
  const wb = Y(IN_BOTTOM);
  g.beginPath();
  g.moveTo(wl, wt);
  g.lineTo(wr, wt);
  g.lineTo(wr, wb - 18 * k);
  g.quadraticCurveTo(wr, wb, wr - 40 * k, wb);
  g.lineTo(wl + 40 * k, wb);
  g.quadraticCurveTo(wl, wb, wl, wb - 18 * k);
  g.closePath();
  g.fill();
  g.restore();
  // drei Streifen
  const dh = srcH * k;
  g.drawImage(img, 0, 0, MID_FROM, srcH, x, y, MID_FROM * k, dh);
  g.drawImage(img, MID_FROM, 0, MID_TO - MID_FROM, srcH, x + MID_FROM * k, y, midW + 0.5, dh);
  g.drawImage(img, MID_TO, 0, IMG_W - MID_TO, srcH, x + w - (IMG_W - MID_TO) * k, y, (IMG_W - MID_TO) * k, dh);
  return { X, Y, k };
}
