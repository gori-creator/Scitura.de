/**
 * Das Raumbild: Wertefläche mit Höhenfarben auf einem Boden mit Gitter,
 * Achsen an den vorderen Kanten (damit die Fläche keine Zahlen verdeckt),
 * dazu Hilfsflächen (in kleine Stücke zerlegt, damit die Sortierung stimmt).
 */
import { mixColor, withAlpha, type Rect, type Vec3, type View3D } from '../../../sim-core';
import type { View } from './common';
import { R, type Fn2 } from './model';

export interface Scene3D {
  f: Fn2;
  /** Stauchung der z-Achse */
  zs: number;
  lo: number;
  hi: number;
  /** Höhe des Bodens (Weltkoordinaten) */
  floor: number;
}

export function scene3d(f: Fn2, zs: number): Scene3D {
  let lo = 0;
  let hi = 0;
  for (let i = 0; i <= 24; i++)
    for (let j = 0; j <= 24; j++) {
      const z = f(-R + (R * i) / 12, -R + (R * j) / 12);
      lo = Math.min(lo, z);
      hi = Math.max(hi, z);
    }
  return { f, zs, lo, hi, floor: lo * zs - 0.45 };
}

/** Punkt auf der Fläche in Weltkoordinaten. */
export const onSurface = (s: Scene3D, x: number, y: number, z = s.f(x, y)): Vec3 => [x, y, z * s.zs];

export const heightColor = (v: View, s: Pick<Scene3D, 'lo' | 'hi'>, z: number): string => {
  const t = (z - s.lo) / Math.max(1e-9, s.hi - s.lo);
  return t < 0.5 ? mixColor(v.th.series[0]!, v.th.series[2]!, t * 2) : mixColor(v.th.series[2]!, v.th.series[3]!, t * 2 - 1);
};

/** Ansicht auf den Bereich `r` ausrichten und das Zeichnen beginnen. */
export function begin3d(view3: View3D, s: Scene3D): void {
  const h = s.hi * s.zs - s.floor;
  view3.resize();
  view3.setScene({ target: [0, 0, (s.floor + s.hi * s.zs) / 2], radius: Math.max(3.05, h * 0.62 + 1.6) });
  view3.begin();
  view3.grid({ min: [-R, -R], max: [R, R], step: 1, offset: s.floor, fade: false });
}

export function drawSurface(view3: View3D, v: View, s: Scene3D, o: { alpha?: number; n?: number } = {}): void {
  const n = o.n ?? (v.compact ? 20 : 24);
  const line = withAlpha(v.th.text, v.th.dark ? 0.3 : 0.25);
  const at = (i: number) => -R + (2 * R * i) / n;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const pts: Vec3[] = [onSurface(s, at(i), at(j)), onSurface(s, at(i + 1), at(j)), onSurface(s, at(i + 1), at(j + 1)), onSurface(s, at(i), at(j + 1))];
      const z = s.f((at(i) + at(i + 1)) / 2, (at(j) + at(j + 1)) / 2);
      view3.face(pts, { color: heightColor(v, s, z), alpha: o.alpha ?? 0.9, stroke: line, width: 0.6, gloss: 0.15 });
    }
}

/** Ebenes Parallelogramm a + u·(b − a) + w·(d − a) in n × n Stücken. */
export function patch(view3: View3D, a: Vec3, b: Vec3, d: Vec3, color: string, alpha: number, n = 8): void {
  const at = (u: number, w: number): Vec3 => [a[0] + u * (b[0] - a[0]) + w * (d[0] - a[0]), a[1] + u * (b[1] - a[1]) + w * (d[1] - a[1]), a[2] + u * (b[2] - a[2]) + w * (d[2] - a[2])];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) view3.face([at(i / n, j / n), at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n)], { color, alpha, flat: true });
}

/**
 * Achsen x und y an den beiden vorderen Bodenkanten, z an der linken Ecke.
 * Die Zahlen an der z-Achse sind die wahren Funktionswerte.
 */
export function axes3d(view3: View3D, v: View, s: Scene3D): void {
  const az = (view3.azimuth * Math.PI) / 180;
  const front = { x: Math.cos(az) >= 0 ? R : -R, y: Math.sin(az) >= 0 ? R : -R };
  const f = s.floor;
  const style = { color: v.th.axis, width: 1.6, head: 9 };
  view3.arrow([-R, front.y, f], [R + 0.45, front.y, f], style);
  view3.arrow([front.x, -R, f], [front.x, R + 0.45, f], style);
  const out = (value: number) => Math.sign(value) * 0.32;
  const tick = { size: 12, color: v.th.muted, align: 'center', baseline: 'middle' } as const;
  // In kleinen Raumbildern weniger Zahlen, damit nichts übereinander steht
  const small = view3.rect.w < 300;
  for (const t of small ? [-1, 1] : [-1, 0, 1]) {
    view3.label([t, front.y + out(front.y), f], v.fmt.num(t, 0), tick);
    view3.label([front.x + out(front.x), t, f], v.fmt.num(t, 0), tick);
  }
  const name = { size: 15, color: v.th.text, align: 'center', baseline: 'middle', math: true } as const;
  view3.label([R + 0.65, front.y, f], 'x', name);
  view3.label([front.x, R + 0.65, f], 'y', name);
  const corners: Vec3[] = [
    [-R, -R, f],
    [R, -R, f],
    [R, R, f],
    [-R, R, f],
  ];
  const left = corners.reduce((a, b) => (view3.toPx(b)[0] < view3.toPx(a)[0] ? b : a));
  const top = s.hi * s.zs + 0.45;
  view3.arrow(left, [left[0], left[1], top], style);
  view3.label([left[0], left[1], top + 0.22], 'z', name);
  const span = s.hi - s.lo;
  const step = span > 6 ? 4 : span > 2.6 ? 2 : span > 1.3 ? 1 : 0.5;
  const nums: number[] = [];
  for (let k = Math.ceil(s.lo / step - 1e-9); k * step <= s.hi + 1e-9; k++) nums.push(k * step);
  if (small && nums.length > 3) nums.splice(0, nums.length, nums[0]!, nums[nums.length - 1]!);
  for (const z of nums) view3.label([left[0], left[1], z * s.zs], v.fmt.num(z, 1), { ...tick, align: 'right', offset: [-8, 0] });
}

/** Hinweis zur Achsenskalierung (leer bei gleichen Einheiten). */
export const scaleNote = (v: View, zs: number): string =>
  zs === 1
    ? v.say('Alle drei Achsen haben dieselbe Einheit.', 'All three axes use the same unit.')
    : v.say(`z-Achse gestaucht (Faktor ${v.fmt.num(zs, 2)}): Winkel wirken verzerrt.`, `z-axis compressed (factor ${v.fmt.num(zs, 2)}): angles look distorted.`);

export const clip3d = (r: Rect): Rect => ({ x: r.x, y: r.y, w: Math.max(10, r.w), h: Math.max(10, r.h) });
