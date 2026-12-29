/** Gemeinsame Farben und Grundformen: Knochen, Knorpel, Muskel, Sehne, Haut. */
import { withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export interface BodyColors {
  bone: string;
  boneLight: string;
  boneDark: string;
  cartilage: string;
  muscle: string;
  muscleActive: string;
  tendon: string;
  skin: string;
  fluid: string;
  edge: string;
}

export function bodyColors(v: PanelView): BodyColors {
  const [blue, red, , orange] = v.th.series as unknown as [string, string, string, string];
  const dark = v.th.dark;
  const ivory = mixColor(orange, '#f6efdd', 0.82);
  const bone = dark ? mixColor(ivory, '#000000', 0.14) : ivory;
  return {
    bone,
    boneLight: mixColor(bone, '#ffffff', 0.55),
    boneDark: mixColor(bone, '#7a5a2c', 0.32),
    cartilage: mixColor(blue, '#e8f4ff', 0.62),
    muscle: mixColor(red, dark ? '#54303a' : '#e9a9a4', 0.55),
    muscleActive: mixColor(red, '#c4161c', 0.45),
    tendon: dark ? '#cfd3da' : '#e4ddd0',
    skin: mixColor(orange, '#e8b99a', 0.65),
    fluid: mixColor(orange, '#ffe08a', 0.7),
    edge: withAlpha(mixColor(bone, '#5a3d18', 0.65), 0.9),
  };
}

export type P = readonly [number, number];

/** Geschlossener, weicher Umriss durch Punkte (Catmull-Rom) */
export function blob(g: CanvasRenderingContext2D, pts: readonly P[], tension = 1): void {
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n]!;
  g.beginPath();
  g.moveTo(at(0)[0], at(0)[1]);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    g.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]);
  }
  g.closePath();
}

/** Strichbreite in Bildpunkten, unabhängig von der aktuellen Vergrößerung */
export function hair(g: CanvasRenderingContext2D, width: number): number {
  const t = g.getTransform();
  return (width * 1.2) / (Math.hypot(t.a, t.b) || 1);
}

/** Füllt den aktuellen Pfad wie einen runden Körper: Verlauf quer zur Achse von (x0,y0) nach (x1,y1). */
export function shade(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, light: string, mid: string, dark: string, edge?: string, width = 1.2): void {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, dark);
  gr.addColorStop(0.3, mid);
  gr.addColorStop(0.55, light);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.fill();
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = hair(g, width);
    g.lineJoin = 'round';
    g.stroke();
  }
}

/** Kugel mit Glanzlicht (Gelenkkopf, Handwurzel) */
export function knob(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: BodyColors, fill = c.bone): void {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, c.boneLight);
  gr.addColorStop(0.5, fill);
  gr.addColorStop(1, c.boneDark);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = c.edge;
  g.lineWidth = hair(g, 1);
  g.stroke();
}

/**
 * Röhrenknochen von A nach B: Schaft mit Breite `w`, verdickte Enden `wa`, `wb`.
 */
export function longBone(g: CanvasRenderingContext2D, a: P, b: P, w: number, wa: number, wb: number, c: BodyColors, fill = c.bone, edge = c.edge): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const at = (t: number, off: number): P => [a[0] + ux * len * t - uy * off, a[1] + uy * len * t + ux * off];
  const h = w / 2;
  const pts: P[] = [
    at(0, wa / 2), at(0.09, wa * 0.46), at(0.2, h), at(0.5, h * 0.92), at(0.8, h), at(0.91, wb * 0.46), at(1, wb / 2),
    at(1.03, 0),
    at(1, -wb / 2), at(0.91, -wb * 0.46), at(0.8, -h), at(0.5, -h * 0.92), at(0.2, -h), at(0.09, -wa * 0.46), at(0, -wa / 2),
    at(-0.03, 0),
  ];
  blob(g, pts, 0.8);
  const m = at(0.5, 0);
  const span = Math.max(w, wa, wb) / 2;
  // Licht immer von links oben
  const flip = -uy - ux > 0 ? -1 : 1;
  shade(g, m[0] + uy * span * flip, m[1] - ux * span * flip, m[0] - uy * span * flip, m[1] + ux * span * flip, c.boneLight, fill, c.boneDark, edge);
}
