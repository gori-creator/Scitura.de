/**
 * Zellorganellen als Schnittbilder, gezeichnet um den Nullpunkt `(x, y)`.
 * `r` ist die halbe Länge in px. Modellbilder: Größen nur ungefähr im Verhältnis.
 */
import { withAlpha } from '../draw';
import type { Theme } from '../theme';
import { mixColor } from '../view3d';
import { bioColors } from './colors';

export type OrganelleId = 'nucleus' | 'mitochondrion' | 'chloroplast' | 'er' | 'golgi' | 'vacuole' | 'ribosome';

export interface OrganelleOptions {
  angle?: number;
  alpha?: number;
  /** Umriss hervorheben (ausgewählt) */
  active?: boolean;
}

type Draw = (g: CanvasRenderingContext2D, th: Theme, r: number, line: number) => void;

function body(g: CanvasRenderingContext2D, color: string, r: number, ry: number, line: number): void {
  const grad = g.createRadialGradient(-r * 0.3, -ry * 0.4, r * 0.1, 0, 0, r * 1.1);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.5));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.strokeStyle = mixColor(color, '#000000', 0.38);
  g.lineWidth = line;
  g.beginPath();
  g.ellipse(0, 0, r, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

const nucleus: Draw = (g, th, r, line) => {
  const c = bioColors(th).nucleus;
  body(g, c, r, r * 0.94, line);
  // Kernhülle: zweite Linie mit Poren
  g.strokeStyle = mixColor(c, '#ffffff', 0.55);
  g.lineWidth = line * 0.8;
  g.setLineDash([r * 0.3, r * 0.1]);
  g.beginPath();
  g.ellipse(0, 0, r * 0.88, r * 0.82, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  // Chromatin
  g.strokeStyle = withAlpha(mixColor(c, '#000000', 0.45), 0.55);
  g.lineCap = 'round';
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + 0.4;
    const x = Math.cos(a) * r * 0.52;
    const y = Math.sin(a) * r * 0.48;
    g.moveTo(x - r * 0.13, y);
    g.bezierCurveTo(x - r * 0.04, y - r * 0.2, x + r * 0.04, y + r * 0.2, x + r * 0.13, y);
  }
  g.stroke();
  // Kernkörperchen
  g.fillStyle = mixColor(c, '#000000', 0.42);
  g.beginPath();
  g.arc(r * 0.12, r * 0.05, r * 0.24, 0, Math.PI * 2);
  g.fill();
};

const mitochondrion: Draw = (g, th, r, line) => {
  const c = bioColors(th).mitochondrion;
  body(g, c, r, r * 0.52, line);
  // innere Membran mit Einstülpungen (Cristae)
  g.strokeStyle = mixColor(c, '#ffffff', 0.72);
  g.lineWidth = line * 1.1;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.ellipse(0, 0, r * 0.87, r * 0.4, 0, 0, Math.PI * 2);
  for (let k = -3; k <= 3; k++) {
    const x = k * r * 0.22;
    const edge = r * 0.4 * Math.sqrt(1 - (x / (r * 0.87)) ** 2);
    const side = k % 2 === 0 ? 1 : -1;
    g.moveTo(x, -side * edge);
    g.lineTo(x, side * edge * 0.45);
  }
  g.stroke();
};

const chloroplast: Draw = (g, th, r, line) => {
  const c = bioColors(th).chloroplast;
  body(g, c, r, r * 0.55, line);
  // Thylakoidstapel (Grana), durch Lamellen verbunden
  const dark = mixColor(c, '#000000', 0.45);
  g.strokeStyle = dark;
  g.lineWidth = line * 0.8;
  g.beginPath();
  g.moveTo(-r * 0.62, 0);
  g.lineTo(r * 0.62, 0);
  g.stroke();
  g.fillStyle = dark;
  for (const [x, n] of [[-0.56, 3], [-0.19, 5], [0.19, 5], [0.56, 3]] as const) {
    const h = r * 0.085;
    for (let k = 0; k < n; k++) {
      g.beginPath();
      g.ellipse(x * r, (k - (n - 1) / 2) * h * 1.6, r * 0.13, h * 0.55, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
};

const er: Draw = (g, th, r, line) => {
  const { er: c, ribosome } = bioColors(th);
  g.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const y = (k - 1.5) * r * 0.34;
    const path = (): void => {
      g.beginPath();
      g.moveTo(-r * 0.92, y);
      g.bezierCurveTo(-r * 0.3, y - r * 0.3, r * 0.3, y + r * 0.3, r * 0.92, y);
    };
    path();
    g.strokeStyle = mixColor(c, '#000000', 0.32);
    g.lineWidth = r * 0.17 + line;
    g.stroke();
    path();
    g.strokeStyle = mixColor(c, '#ffffff', 0.45);
    g.lineWidth = r * 0.17 - line * 0.4;
    g.stroke();
    g.fillStyle = ribosome;
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5 + (k % 2) * 0.25) / 6.5;
      const u = 1 - t;
      const x = -r * 0.92 * u ** 3 - r * 0.9 * u * u * t + r * 0.9 * u * t * t + r * 0.92 * t ** 3;
      const dy = -r * 0.9 * u * u * t + r * 0.9 * u * t * t;
      g.beginPath();
      g.arc(x, y + dy - r * 0.12, r * 0.045, 0, Math.PI * 2);
      g.fill();
    }
  }
};

const golgi: Draw = (g, th, r, line) => {
  const c = bioColors(th).golgi;
  g.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const y = (k - 1.5) * r * 0.27;
    const w = r * (0.86 - k * 0.09);
    for (const [col, lw] of [[mixColor(c, '#000000', 0.35), r * 0.17 + line], [mixColor(c, '#ffffff', 0.3), r * 0.17 - line * 0.4]] as const) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(-w, y - r * 0.16);
      g.quadraticCurveTo(0, y + r * 0.26, w, y - r * 0.16);
      g.stroke();
    }
  }
  // abgeschnürte Bläschen (Vesikel)
  g.fillStyle = mixColor(c, '#ffffff', 0.3);
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = line;
  for (const [x, y] of [[0.98, 0.34], [0.8, 0.68], [-0.9, 0.5]] as const) {
    g.beginPath();
    g.arc(x * r, y * r, r * 0.1, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
};

const vacuole: Draw = (g, th, r, line) => {
  const c = bioColors(th).vacuole;
  const light = mixColor(c, th.dark ? '#10161f' : '#ffffff', th.dark ? 0.55 : 0.62);
  body(g, light, r, r * 0.7, line);
};

const ribosome: Draw = (g, th, r, line) => {
  const c = bioColors(th).ribosome;
  g.fillStyle = c;
  g.strokeStyle = mixColor(c, th.dark ? '#000000' : '#ffffff', 0.4);
  g.lineWidth = line * 0.6;
  // große und kleine Untereinheit
  g.beginPath();
  g.ellipse(0, r * 0.22, r, r * 0.68, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(0, -r * 0.55, r * 0.8, r * 0.38, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
};

const DRAW: Record<OrganelleId, Draw> = { nucleus, mitochondrion, chloroplast, er, golgi, vacuole, ribosome };

export const ORGANELLE_IDS = Object.keys(DRAW) as OrganelleId[];

export function drawOrganelle(g: CanvasRenderingContext2D, th: Theme, id: OrganelleId, x: number, y: number, r: number, o: OrganelleOptions = {}): void {
  if (!(r > 0)) return;
  g.save();
  g.translate(x, y);
  if (o.angle) g.rotate(o.angle);
  g.globalAlpha *= o.alpha ?? 1;
  if (o.active) {
    g.save();
    g.fillStyle = withAlpha(th.series[3]!, 0.28);
    g.strokeStyle = th.series[3]!;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, r * 1.18 + 3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  DRAW[id](g, th, r, Math.max(0.8, Math.min(2.4, r * 0.05)));
  g.restore();
}
