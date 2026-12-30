/** Kleine Zeichenhilfen für die Tierzeichnungen. */

export type G = CanvasRenderingContext2D;
export type Paint = string | CanvasGradient;

export function fill(g: G, d: string, style: Paint): void {
  g.fillStyle = style;
  g.fill(new Path2D(d));
}

export function line(g: G, d: string, color: Paint, width: number): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(new Path2D(d));
}

export function ell(g: G, x: number, y: number, rx: number, ry: number, style: Paint, rot = 0): void {
  g.fillStyle = style;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fill();
}

/** Verlauf mit gleichmäßig verteilten Farben */
export function lin(g: G, x0: number, y0: number, x1: number, y1: number, colors: readonly string[]): CanvasGradient {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => gr.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c));
  return gr;
}

/** Zeichnet innerhalb eines Umrisses (Flecken, Bauchfärbung, Schatten) */
export function inside(g: G, d: string, draw: () => void): void {
  g.save();
  g.clip(new Path2D(d));
  draw();
  g.restore();
}

/** Auge mit Glanzpunkt, ruhig und ohne Ausdruck */
export function eye(g: G, x: number, y: number, r: number, ring?: string): void {
  if (ring) ell(g, x, y, r * 1.45, r * 1.45, ring);
  ell(g, x, y, r, r, '#17100a');
  ell(g, x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.28, '#ffffff');
}

/** feste Pseudozufallszahl 0 … 1 */
export const rnd = (i: number, k = 1): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** weicher Lichtfleck ohne harten Rand */
export function soft(g: G, x: number, y: number, rx: number, ry: number, rgb: string, alpha: number): void {
  g.save();
  g.translate(x, y);
  g.scale(rx, ry);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  gr.addColorStop(0, `rgba(${rgb},${alpha})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
