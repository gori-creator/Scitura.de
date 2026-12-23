/** Bild des Modells: ein Strahl je Bildpunkt, Schattierung nach der Flächenneigung, Kanten nachgezogen. */
import type { Rect } from '../../../sim-core';
import type { View } from './common';
import { toScreen, type Camera } from './camera';
import { castRay, normalAt, unit, type Body, type Vec } from './solids';

export type Rgb = readonly [number, number, number];
export interface Pixels {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
/** Licht von links vorn oben, fest zur Kamera. */
const LIGHT: Vec = unit([-0.45, 0.75, -0.55]);
const FAR = 400;
const lum = (c: Camera, n: Vec): number => {
  const x = n[0] * c.right[0] + n[1] * c.right[1] + n[2] * c.right[2];
  const y = n[0] * c.up[0] + n[1] * c.up[1] + n[2] * c.up[2];
  const z = n[0] * c.dir[0] + n[1] * c.dir[1] + n[2] * c.dir[2];
  return 0.42 + 0.58 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
};
/** Zeichnet das Modell in ein Bild mit durchsichtigem Grund. `colors[i]` ist die Farbe von Körper i. */
export function renderModel(list: readonly Body[], cam: Camera, w: number, h: number, scale: number, colors: readonly Rgb[], edge: Rgb): Pixels {
  const out: Pixels = { w, h, data: new Uint8ClampedArray(w * h * 4) };
  const ids = new Int16Array(w * h).fill(-1);
  const { right, up, dir, target } = cam;
  for (let j = 0; j < h; j++) {
    const sy = (h / 2 - j - 0.5) / scale;
    for (let i = 0; i < w; i++) {
      const sx = (i + 0.5 - w / 2) / scale;
      const o: Vec = [target[0] + right[0] * sx + up[0] * sy - dir[0] * FAR, target[1] + right[1] * sx + up[1] * sy - dir[1] * FAR, target[2] + right[2] * sx + up[2] * sy - dir[2] * FAR];
      const hit = castRay(list, o, dir)[0];
      if (!hit) continue;
      const p: Vec = [o[0] + dir[0] * hit.t0, o[1] + dir[1] * hit.t0, o[2] + dir[2] * hit.t0];
      const { n, face } = normalAt(list[hit.ba]!, p);
      // Bei abgezogenen Körpern zeigt die Normale vom Betrachter weg
      const flip = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] > 0;
      const k = lum(cam, flip ? [-n[0], -n[1], -n[2]] : n);
      const c = colors[hit.ba] ?? colors[0]!;
      const at = (j * w + i) * 4;
      // Helle Flächen werden zu Weiß hin gemischt
      for (let q = 0; q < 3; q++) out.data[at + q] = k > 0.8 ? c[q]! + (255 - c[q]!) * (k - 0.8) * 1.4 : c[q]! * (0.35 + (k * 0.65) / 0.8);
      out.data[at + 3] = 255;
      ids[j * w + i] = hit.ba * 8 + face;
    }
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const id = ids[j * w + i]!;
      if (id < 0) continue;
      const a = i + 1 < w ? ids[j * w + i + 1]! : -1;
      const b = j + 1 < h ? ids[(j + 1) * w + i]! : -1;
      const c = i ? ids[j * w + i - 1]! : -1;
      const d = j ? ids[(j - 1) * w + i]! : -1;
      const outline = a < 0 || b < 0 || c < 0 || d < 0;
      if (!outline && a === id && b === id) continue;
      const at = (j * w + i) * 4;
      const m = outline ? 0.7 : 0.45;
      for (let q = 0; q < 3; q++) out.data[at + q] = out.data[at + q]! * (1 - m) + edge[q]! * m;
    }
  return out;
}

/** Farbe des Themas als Zahlen; die Zeichenfläche wandelt jede Schreibweise in #rrggbb um. */
export function rgb(g: CanvasRenderingContext2D, color: string): Rgb {
  g.save();
  g.fillStyle = color;
  const s = String(g.fillStyle);
  g.restore();
  const m = /^#(..)(..)(..)/.exec(s);
  if (m) return [parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16)];
  const n = s.match(/[\d.]+/g)?.map(Number) ?? [128, 128, 128];
  return [n[0]!, n[1]!, n[2]!];
}
/** Deckende Mischfarbe: `share` Anteil Farbe auf dem Hintergrund (Streifen überlappen ohne Muster). */
export function mixed(v: View, color: string, share: number): string {
  const [a, b] = [rgb(v.g, color), rgb(v.g, v.th.bg)];
  return `rgb(${a.map((x, i) => Math.round(x * share + b[i]! * (1 - share))).join(' ')})`;
}
/** Ebene für das gerechnete Bild; rechnet nur neu, wenn sich etwas geändert hat. */
export interface Layer {
  draw(v: View, r: Rect, list: readonly Body[], cam: Camera, colors: readonly Rgb[]): void;
}
/** Höchstzahl gerechneter Bildpunkte, damit das Drehen flüssig bleibt. */
const MAX_PIXELS = 170000;
export function createLayer(): Layer {
  const canvas = document.createElement('canvas');
  const lg = canvas.getContext('2d');
  let key = '';
  return {
    draw(v, r, list, cam, colors) {
      if (!lg || r.w < 4 || r.h < 4 || !list.length) return;
      const q = Math.min(1.5, Math.sqrt(MAX_PIXELS / (r.w * r.h)));
      const [w, h] = [Math.max(1, Math.round(r.w * q)), Math.max(1, Math.round(r.h * q))];
      const edge = rgb(v.g, v.th.dark ? '#000000' : v.th.text);
      const now = JSON.stringify([list, cam, w, h, colors, edge]);
      if (now !== key) {
        key = now;
        canvas.width = w;
        canvas.height = h;
        const px = renderModel(list, cam, w, h, cam.scale * q, colors, edge);
        const img = lg.createImageData(w, h);
        img.data.set(px.data);
        lg.putImageData(img, 0, 0);
      }
      v.g.drawImage(canvas, r.x, r.y, r.w, r.h);
    },
  };
}
/** Umriss eines Grundkörpers als Linienzüge (für die gestrichelte Hilfsansicht). */
export function outline(q: Body): Vec[][] {
  const [x0, x1, y0, y1, z0, z1] = [q.x - q.a / 2, q.x + q.a / 2, q.y - q.b / 2, q.y + q.b / 2, q.z, q.z + q.c];
  if (q.k === 'q') {
    const loop = (z: number): Vec[] => [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
      [x0, y0, z],
    ];
    return [
      loop(z0),
      loop(z1),
      ...loop(z0)
        .slice(0, 4)
        .map((p): Vec[] => [p, [p[0], p[1], z1]]),
    ];
  }
  const N = 40;
  const ring = (f: (c: number, s: number) => Vec): Vec[] => Array.from({ length: N + 1 }, (_, i) => f(Math.cos((2 * Math.PI * i) / N), Math.sin((2 * Math.PI * i) / N)));
  const [a, b, c, m] = [q.a / 2, q.b / 2, q.c / 2, q.z + q.c / 2];
  if (q.k === 'z')
    return [
      ring((u, w) => [q.x + a * u, q.y + b * w, z0]),
      ring((u, w) => [q.x + a * u, q.y + b * w, z1]),
      ...[0, 1, 2, 3].map((i): Vec[] => {
        const [u, w] = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ][i]!;
        return [
          [q.x + a * u!, q.y + b * w!, z0],
          [q.x + a * u!, q.y + b * w!, z1],
        ];
      }),
    ];
  return [ring((u, w) => [q.x + a * u, q.y + b * w, m]), ring((u, w) => [q.x + a * u, q.y, m + c * w]), ring((u, w) => [q.x, q.y + b * u, m + c * w])];
}
export function drawLines(v: View, r: Rect, cam: Camera, lines: readonly (readonly Vec[])[], color: string, width: number, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  for (const line of lines) {
    g.beginPath();
    line.forEach((p, i) => {
      const [x, y] = toScreen(cam, r, p);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.stroke();
  }
  g.restore();
}
/** Druckbett mit Linien alle 10 mm und den drei Achsen. */
export function bed(half: number): Vec[][] {
  const out: Vec[][] = [];
  for (let i = -half; i <= half; i += 10)
    out.push(
      [
        [i, -half, 0],
        [i, half, 0],
      ],
      [
        [-half, i, 0],
        [half, i, 0],
      ],
    );
  return out;
}
