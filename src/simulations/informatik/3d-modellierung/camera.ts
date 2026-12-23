/** Parallelprojektion: Blickrichtung aus Drehwinkel und Höhe, Umrechnung in Bildpunkte. */
import type { Rect } from '../../../sim-core';
import type { Box, Vec } from './solids';

export interface Camera {
  /** Richtung nach rechts und nach oben im Bild, Blickrichtung in die Szene. */
  right: Vec;
  up: Vec;
  dir: Vec;
  /** Bildpunkte je Millimeter. */
  scale: number;
  /** Punkt des Modells, der in der Bildmitte liegt. */
  target: Vec;
}
const RAD = Math.PI / 180;
/** `turn` und `tilt` in Grad: 0/0 blickt von vorn, `tilt` 90 von oben. */
export function camera(turn: number, tilt: number, target: Vec, scale: number): Camera {
  const [ca, sa] = [Math.cos(turn * RAD), Math.sin(turn * RAD)];
  const [ce, se] = [Math.cos(tilt * RAD), Math.sin(tilt * RAD)];
  return { right: [ca, sa, 0], up: [-sa * se, ca * se, ce], dir: [-sa * ce, ca * ce, -se], scale, target };
}
export function toScreen(c: Camera, r: Rect, p: Vec): [number, number] {
  const d = [p[0] - c.target[0], p[1] - c.target[1], p[2] - c.target[2]] as const;
  const x = d[0] * c.right[0] + d[1] * c.right[1] + d[2] * c.right[2];
  const y = d[0] * c.up[0] + d[1] * c.up[1] + d[2] * c.up[2];
  return [r.x + r.w / 2 + x * c.scale, r.y + r.h / 2 - y * c.scale];
}
/** Kamera, in der der Kasten in jeder Drehung ganz ins Bild passt. */
export function fitCamera(turn: number, tilt: number, b: Box, r: Rect): Camera {
  const size = Math.hypot(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
  const target: Vec = [(b.lo[0] + b.hi[0]) / 2, (b.lo[1] + b.hi[1]) / 2, (b.lo[2] + b.hi[2]) / 2];
  return camera(turn, tilt, target, Math.max(0.1, (Math.min(r.w, r.h * 1.15) * 0.92) / size));
}
/** Ziehen dreht das Modell: neue Winkel nach einer Bewegung um (dx, dy) Bildpunkte. */
export const dragged = (turn: number, tilt: number, dx: number, dy: number): { turn: number; tilt: number } => ({
  turn: (((Math.round(turn - dx * 0.6) % 360) + 360) % 360) as number,
  tilt: Math.min(90, Math.max(5, Math.round(tilt + dy * 0.5))),
});
