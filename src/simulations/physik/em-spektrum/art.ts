/** Erde, Mond, Mars, Sonne, Weltraum und Zimmer für die Ansicht „Laufzeit“ (Fotos mit gezeichnetem Ersatz). */
import { roundRect, seededRandom, withAlpha } from '../../../sim-core';

/** Die Teile des Farbschemas, die hier gebraucht werden. */
export interface ArtTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
  series: string[];
}

const TAU = Math.PI * 2;

/** Erde mit Ozean, Landflächen und Atmosphäre (Foto, sonst gezeichnet). */
export function drawEarth(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, img: HTMLImageElement | null = null): void {
  g.save();
  if (img) {
    const halo = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.3);
    halo.addColorStop(0, 'rgba(120,180,255,0.4)');
    halo.addColorStop(1, 'rgba(120,180,255,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, r * 1.3, 0, TAU);
    g.fill();
    g.drawImage(img, cx - r, cy - r, 2 * r, 2 * r);
    g.restore();
    return;
  }
  const halo = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.35);
  halo.addColorStop(0, 'rgba(120,180,255,0.45)');
  halo.addColorStop(1, 'rgba(120,180,255,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(cx, cy, r * 1.35, 0, TAU);
  g.fill();
  const sea = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  sea.addColorStop(0, '#5aa2ff');
  sea.addColorStop(0.7, '#1f5fc4');
  sea.addColorStop(1, '#0d2f72');
  g.fillStyle = sea;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.clip();
  g.fillStyle = 'rgba(70,150,80,0.9)';
  for (const [u, v, a, b, rot] of [
    [-0.35, -0.25, 0.42, 0.26, 0.5],
    [0.25, 0.15, 0.3, 0.45, -0.3],
    [-0.15, 0.45, 0.25, 0.14, 0.1],
    [0.45, -0.45, 0.2, 0.12, 0.8],
  ] as const) {
    g.beginPath();
    g.ellipse(cx + u * r, cy + v * r, a * r, b * r, rot, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath();
  g.ellipse(cx - r * 0.1, cy - r * 0.6, r * 0.5, r * 0.08, 0.2, 0, TAU);
  g.fill();
  const shade = g.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.4, cx, cy, r * 1.05);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = shade;
  g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.restore();
}

/** Lage der Scheibe in den Fotos (Mitte und Radius in Bildpunkten des Originals). */
const DISC = { mond: [256, 254.5, 153], sonne: [200.5, 200.5, 200.5] } as const;

/** Mond (grau, Krater), Mars (rot) oder Sonne (leuchtend); Mond und Sonne auch als Foto. */
export function drawBody(g: CanvasRenderingContext2D, kind: 'mond' | 'mars' | 'sonne', cx: number, cy: number, r: number, img: HTMLImageElement | null = null): void {
  g.save();
  if (img && kind !== 'mars') {
    if (kind === 'sonne') {
      const glow = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.2);
      glow.addColorStop(0, 'rgba(255,200,80,0.55)');
      glow.addColorStop(1, 'rgba(255,160,40,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(cx, cy, r * 2.2, 0, TAU);
      g.fill();
    }
    const [ix, iy, ir] = DISC[kind];
    const k = r / ir;
    g.drawImage(img, cx - ix * k, cy - iy * k, img.naturalWidth * k, img.naturalHeight * k);
    g.restore();
    return;
  }
  if (kind === 'sonne') {
    const glow = g.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.2);
    glow.addColorStop(0, 'rgba(255,200,80,0.6)');
    glow.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, r * 2.2, 0, TAU);
    g.fill();
    const sun = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    sun.addColorStop(0, '#fff7d6');
    sun.addColorStop(0.5, '#ffd23f');
    sun.addColorStop(1, '#f08a12');
    g.fillStyle = sun;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    g.restore();
    return;
  }
  const col = kind === 'mond' ? ['#f1f1ee', '#b9b8b2', '#6f6e69'] : ['#f2a074', '#c8562c', '#6e2512'];
  const body = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  body.addColorStop(0, col[0]!);
  body.addColorStop(0.6, col[1]!);
  body.addColorStop(1, col[2]!);
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.clip();
  const rnd = seededRandom(kind === 'mond' ? 7 : 11);
  g.fillStyle = kind === 'mond' ? 'rgba(90,90,85,0.35)' : 'rgba(90,30,15,0.35)';
  for (let k = 0; k < 7; k++) {
    const a = rnd() * TAU;
    const d = rnd() * r * 0.7;
    g.beginPath();
    g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.08 + rnd() * 0.16), 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Sternenhimmel in einem abgerundeten Feld (Foto wie `object-fit: cover`, sonst gezeichnet). */
export function drawSpace(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, img: HTMLImageElement | null = null): void {
  g.save();
  roundRect(g, x, y, w, h, 14);
  if (img) {
    g.fillStyle = '#0a1024';
    g.fill();
    g.clip();
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    g.drawImage(img, x + (w - img.naturalWidth * k) / 2, y + (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    g.restore();
    return;
  }
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1024');
  sky.addColorStop(1, '#1a2448');
  g.fillStyle = sky;
  g.fill();
  g.clip();
  const rnd = seededRandom(5);
  for (let k = 0; k < 120; k++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`;
    g.beginPath();
    g.arc(x + rnd() * w, y + rnd() * h, rnd() * 1.3 + 0.3, 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Zimmer (Wand und Boden) für das WLAN-Beispiel. */
export function drawRoom(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, w: number, h: number, floorY: number): void {
  g.save();
  roundRect(g, x, y, w, h, 14);
  g.clip();
  const wall = g.createLinearGradient(0, y, 0, floorY);
  wall.addColorStop(0, t.dark ? '#2a3140' : '#f3efe6');
  wall.addColorStop(1, t.dark ? '#323a4b' : '#e7e1d3');
  g.fillStyle = wall;
  g.fillRect(x, y, w, floorY - y);
  const floor = g.createLinearGradient(0, floorY, 0, y + h);
  floor.addColorStop(0, t.dark ? '#5a4632' : '#c79a6b');
  floor.addColorStop(1, t.dark ? '#3f3124' : '#a87a4c');
  g.fillStyle = floor;
  g.fillRect(x, floorY, w, y + h - floorY);
  g.strokeStyle = 'rgba(0,0,0,0.12)';
  g.lineWidth = 1;
  for (let k = 1; k < 12; k++) {
    g.beginPath();
    g.moveTo(x + (w * k) / 12, floorY);
    g.lineTo(x + (w * k) / 12 + (k - 6) * 6, y + h);
    g.stroke();
  }
  g.restore();
}
