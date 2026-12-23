/** Netz aus Dreiecken: Ecken, Flächen, Kennzahlen und Prüfung auf Löcher. */
import { unit, type Vec } from './solids';

export interface Mesh {
  points: Vec[];
  tris: (readonly [number, number, number])[];
}
export const MESH_KINDS = ['quader', 'zylinder', 'kugel'] as const;
export type MeshKind = (typeof MESH_KINDS)[number];
export const meshKind = (s: string): MeshKind => MESH_KINDS.find((x) => x === s) ?? 'kugel';
export const PARTS = [4, 6, 8, 12, 16, 24, 32, 48] as const;
/** Alle drei Körper sind 40 mm breit und hoch. */
export const SIZE = 40;
export const RADIUS = SIZE / 2;
/** Ringe der Kugel von Pol zu Pol. */
export const rings = (n: number): number => Math.max(2, Math.round(n / 2));

function prism(n: number, radius: number, turn: number): Mesh {
  const points: Vec[] = [];
  for (const z of [0, SIZE])
    for (let i = 0; i < n; i++) {
      const w = turn + (2 * Math.PI * i) / n;
      points.push([radius * Math.cos(w), radius * Math.sin(w), z]);
    }
  const tris: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tris.push([i, j, n + j], [i, n + j, n + i]);
  }
  // Boden und Deckel als Fächer ab der ersten Ecke
  for (let i = 1; i < n - 1; i++) tris.push([0, i + 1, i], [n, n + i, n + i + 1]);
  return { points, tris };
}
function ball(n: number): Mesh {
  const m = rings(n);
  const points: Vec[] = [[0, 0, 0]];
  for (let j = 1; j < m; j++)
    for (let i = 0; i < n; i++) {
      const v = (Math.PI * j) / m;
      const w = (2 * Math.PI * i) / n;
      points.push([RADIUS * Math.sin(v) * Math.cos(w), RADIUS * Math.sin(v) * Math.sin(w), RADIUS - RADIUS * Math.cos(v)]);
    }
  const top = points.push([0, 0, SIZE]) - 1;
  const at = (j: number, i: number) => 1 + (j - 1) * n + (i % n);
  const tris: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    tris.push([0, at(1, i + 1), at(1, i)], [top, at(m - 1, i), at(m - 1, i + 1)]);
    for (let j = 1; j < m - 1; j++) tris.push([at(j, i), at(j, i + 1), at(j + 1, i + 1)], [at(j, i), at(j + 1, i + 1), at(j + 1, i)]);
  }
  return { points, tris };
}
export function makeMesh(kind: MeshKind, n: number): Mesh {
  if (kind === 'quader') return prism(4, RADIUS * Math.SQRT2, Math.PI / 4);
  return kind === 'zylinder' ? prism(n, RADIUS, 0) : ball(n);
}
export const trueVolume = (kind: MeshKind): number => (kind === 'quader' ? SIZE ** 3 : kind === 'zylinder' ? Math.PI * RADIUS ** 2 * SIZE : (4 / 3) * Math.PI * RADIUS ** 3);
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Rauminhalt aus den Pyramiden vom Nullpunkt zu jedem Dreieck. */
export function meshVolume(m: Mesh): number {
  return m.tris.reduce((sum, [a, b, c]) => sum + dot(m.points[a]!, cross(m.points[b]!, m.points[c]!)) / 6, 0);
}
export const triNormal = (m: Mesh, [a, b, c]: Mesh['tris'][number]): Vec => unit(cross(minus(m.points[b]!, m.points[a]!), minus(m.points[c]!, m.points[a]!)));
/** Kanten, die nicht genau zwei Dreiecke verbinden: Dort ist das Netz offen. */
export function openEdges(m: Mesh): [number, number][] {
  const count = new Map<string, number>();
  for (const [a, b, c] of m.tris)
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const key = p! < q! ? `${p},${q}` : `${q},${p}`;
      count.set(key, (count.get(key) ?? 0) + 1);
    }
  return [...count].filter(([, n]) => n !== 2).map(([k]) => k.split(',').map(Number) as [number, number]);
}
/** Übliches binäres Dateiformat für 3D-Drucker: Kopf und 50 Byte je Dreieck. */
export const HEADER = 84;
export const PER_TRIANGLE = 50;
export const fileSize = (triangles: number): number => HEADER + PER_TRIANGLE * triangles;

export interface MeshInfo {
  kind: MeshKind;
  n: number;
  mesh: Mesh;
  corners: number;
  triangles: number;
  edges: number;
  volume: number;
  real: number;
  /** Fehlendes Volumen in Prozent. */
  missing: number;
  bytes: number;
  open: [number, number][];
}
export function meshInfo(kindName: string, parts: number, hole: boolean): MeshInfo {
  const kind = meshKind(kindName);
  const n = (PARTS as readonly number[]).includes(parts) ? parts : 12;
  const full = makeMesh(kind, n);
  // Das fehlende Dreieck liegt vorn oben, wo man es sieht
  const face = full.tris.reduce((best, t, i) => (dot(triNormal(full, t), VIEW) > dot(triNormal(full, full.tris[best]!), VIEW) + 1e-9 ? i : best), 0);
  const mesh = hole ? { points: full.points, tris: full.tris.filter((_, i) => i !== face) } : full;
  const real = trueVolume(kind);
  const volume = meshVolume(full);
  return {
    kind,
    n: kind === 'quader' ? 4 : n,
    mesh,
    corners: full.points.length,
    triangles: mesh.tris.length,
    edges: (3 * full.tris.length) / 2,
    volume,
    real,
    missing: Math.max(0, (1 - volume / real) * 100),
    bytes: fileSize(mesh.tris.length),
    open: openEdges(mesh),
  };
}
const VIEW: Vec = unit([-0.5, -0.8, 0.5]);
