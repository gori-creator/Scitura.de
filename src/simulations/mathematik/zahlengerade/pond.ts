/**
 * Teich unter der Zahlengeraden: Himmel, Ufer, Wasser mit Seerosen und Schilf.
 * Die Zahlen stehen auf einem hellen Streifen darüber, damit sie gut lesbar bleiben.
 */
import { withAlpha, type Rect } from '../../../sim-core';

interface PondTheme {
  dark: boolean;
  bg: string;
  series: readonly string[];
}

/** Seerosenblätter: Lage (Anteil der Breite und Wassertiefe) und Größe in Pixeln. */
const PADS: readonly [number, number, number][] = [
  [0.14, 0.42, 66],
  [0.27, 0.74, 48],
  [0.52, 0.56, 40],
  [0.71, 0.3, 54],
  [0.83, 0.72, 74],
];

export function drawPond(g: CanvasRenderingContext2D, theme: PondTheme, water: Rect, lineY: number, lily: HTMLImageElement | null): void {
  const [blue, red, green] = [theme.series[0]!, theme.series[1]!, theme.series[2]!];
  const { x, y, w, h } = water;
  g.save();

  // Himmel: nach unten etwas kräftiger
  const sky = g.createLinearGradient(0, 0, 0, lineY);
  sky.addColorStop(0, withAlpha(blue, theme.dark ? 0.04 : 0.02));
  sky.addColorStop(1, withAlpha(blue, theme.dark ? 0.16 : 0.12));
  g.fillStyle = sky;
  g.fillRect(x, 0, w, y);

  // Wasser
  const deep = g.createLinearGradient(0, y, 0, y + h);
  deep.addColorStop(0, withAlpha(blue, theme.dark ? 0.3 : 0.24));
  deep.addColorStop(1, withAlpha(blue, theme.dark ? 0.55 : 0.5));
  g.fillStyle = deep;
  g.fillRect(x, y, w, h);

  // Uferkante mit leichten Wellen
  g.fillStyle = withAlpha(green, theme.dark ? 0.55 : 0.5);
  g.beginPath();
  g.moveTo(x, y - 3);
  for (let i = 0; i <= w; i += 8) g.lineTo(x + i, y + 4 + Math.sin(i / 37) * 2.5 + Math.sin(i / 13) * 1.2);
  g.lineTo(x + w, y - 3);
  g.closePath();
  g.fill();

  // Wellenstriche
  g.strokeStyle = withAlpha(theme.bg, theme.dark ? 0.35 : 0.7);
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const rx = x + ((i * 0.618 + 0.07) % 1) * w;
    const ry = y + 16 + ((i * 0.371) % 1) * Math.max(0, h - 26);
    g.beginPath();
    g.moveTo(rx - 11, ry);
    g.quadraticCurveTo(rx, ry - 3, rx + 11, ry);
    g.stroke();
  }

  // Seerosen: Foto von oben, flach auf das Wasser gelegt; ohne Foto gezeichnet
  const scale = Math.min(1, Math.max(0.6, w / 700));
  for (const [fx, fy, size] of PADS) {
    const s = size * scale;
    const px = x + fx * w;
    const py = y + 12 + fy * Math.max(0, h - 24);
    g.save();
    g.translate(px, py);
    g.scale(1, 0.4);
    if (lily) g.drawImage(lily, -s / 2, -s / 2, s, s);
    else {
      g.fillStyle = withAlpha(green, 0.85);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, s / 2, 0.35, Math.PI * 2 - 0.05);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  // Schilf an beiden Ufern
  const reed = Math.min(h * 0.85, 90);
  for (const [base, side] of [
    [x + 6, 1],
    [x + w - 6, -1],
  ] as const) {
    for (let i = 0; i < 6; i++) {
      const bx = base + side * i * 6 * scale;
      const tall = reed * (0.55 + ((i * 0.618) % 1) * 0.45);
      const lean = side * (i % 3) * 3;
      g.strokeStyle = withAlpha(green, 0.95);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(bx, y + h);
      g.quadraticCurveTo(bx, y + h - tall * 0.6, bx + lean, y + h - tall);
      g.stroke();
      if (i % 2 === 0) {
        g.strokeStyle = withAlpha(red, 0.9);
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(bx + lean * 0.9, y + h - tall + 3);
        g.lineTo(bx + lean * 0.75, y + h - tall + 15);
        g.stroke();
      }
    }
  }
  g.restore();
}
