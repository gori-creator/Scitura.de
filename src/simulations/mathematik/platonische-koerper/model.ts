/**
 * Geometrie ohne Zeichnen: die fünf platonischen Körper aus exakten
 * Koordinaten, Gegenbeispiele, Vergleichskörper, Zählen, Maße und Dualität.
 * Alle Körper haben die Kantenlänge 1 (Prisma, Pyramide, Rahmen: siehe dort).
 */

export type V3 = readonly [number, number, number];

export interface Poly {
  vertices: V3[];
  /** Ecken jeder Fläche, von außen gesehen gegen den Uhrzeigersinn. */
  faces: number[][];
}

export const PLATONIC_IDS = ['tetra', 'hexa', 'okta', 'dodeka', 'ikosa'] as const;
export type PlatonicId = (typeof PLATONIC_IDS)[number];
/** Die Gegenbeispiele zur Definition. */
export const COUNTER_IDS = ['doppel', 'delle'] as const;
export type CounterId = (typeof COUNTER_IDS)[number];
/** Abgestumpfte (archimedische) Körper. */
export const ARCH_IDS = ['fussball', 'stumpftetra', 'stumpfokta', 'kubokta'] as const;
export type ArchId = (typeof ARCH_IDS)[number];
export type SolidId = PlatonicId | CounterId | ArchId | 'prisma' | 'pyramide' | 'rahmen';

export const PHI = (1 + Math.sqrt(5)) / 2;
export const DEG = 180 / Math.PI;

/* ---------------- Vektoren ---------------- */

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => scale(a, 1 / (len(a) || 1));
export function centroid(pts: readonly V3[]): V3 {
  let s: V3 = [0, 0, 0];
  for (const p of pts) s = add(s, p);
  return scale(s, 1 / pts.length);
}

export const facePoints = (p: Poly, f: number): V3[] => p.faces[f]!.map((i) => p.vertices[i]!);
/** Äußere Einheitsnormale einer Fläche (Newell-Verfahren). */
export function faceNormal(p: Poly, f: number): V3 {
  const pts = facePoints(p, f);
  let n: V3 = [0, 0, 0];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length]!;
    n = add(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]);
  });
  return unit(n);
}

/* ---------------- Konvexe Hülle ---------------- */

/** Alle Flächen eines konvexen Körpers aus seinen Ecken (Ecken um die Flächenmitte geordnet, Normale nach außen). */
export function hull(vertices: V3[]): Poly {
  const n = vertices.length;
  const inside = centroid(vertices);
  const seen = new Set<string>();
  const faces: number[][] = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const a = vertices[i]!;
        let nrm = cross(sub(vertices[j]!, a), sub(vertices[k]!, a));
        if (len(nrm) < 1e-9) continue;
        nrm = unit(nrm);
        let pos = 0;
        let neg = 0;
        const on: number[] = [];
        for (let m = 0; m < n; m++) {
          const d = dot(sub(vertices[m]!, a), nrm);
          if (Math.abs(d) < 1e-7) on.push(m);
          else if (d > 0) pos++;
          else neg++;
          if (pos && neg) break;
        }
        if (pos && neg) continue;
        const key = on.join(',');
        if (seen.has(key)) continue;
        seen.add(key);
        const c = centroid(on.map((m) => vertices[m]!));
        const out = dot(nrm, sub(c, inside)) < 0 ? scale(nrm, -1) : nrm;
        const u = unit(sub(vertices[on[0]!]!, c));
        const w = cross(out, u);
        const ang = (m: number) => Math.atan2(dot(sub(vertices[m]!, c), w), dot(sub(vertices[m]!, c), u));
        faces.push([...on].sort((x, y) => ang(x) - ang(y)));
      }
  return { vertices, faces };
}

/* ---------------- Kanten und Zählen ---------------- */

export interface Edge {
  a: number;
  b: number;
  /** Angrenzende Flächen */
  faces: number[];
}

export function edges(p: Poly): Edge[] {
  const map = new Map<string, Edge>();
  p.faces.forEach((face, f) => {
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length]!;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = map.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
      e.faces.push(f);
      map.set(key, e);
    });
  });
  return [...map.values()];
}

export interface Counts {
  e: number;
  k: number;
  f: number;
}
export const counts = (p: Poly): Counts => ({ e: p.vertices.length, k: edges(p).length, f: p.faces.length });
export const euler = (p: Poly): number => {
  const c = counts(p);
  return c.e - c.k + c.f;
};
/** Anzahl der Flächen an jeder Ecke. */
export function degrees(p: Poly): number[] {
  const d = p.vertices.map(() => 0);
  for (const f of p.faces) for (const i of f) d[i]!++;
  return d;
}

/** Verschiedene Eckenzahlen der Flächen mit ihrer Häufigkeit, z. B. {5: 12, 6: 20}. */
export function faceKinds(p: Poly): Map<number, number> {
  const m = new Map<number, number>();
  for (const f of p.faces) m.set(f.length, (m.get(f.length) ?? 0) + 1);
  return m;
}

/** Konvex: Keine Ecke liegt außerhalb der Ebene irgendeiner Fläche. */
export function isConvex(p: Poly): boolean {
  return p.faces.every((f, i) => {
    const n = faceNormal(p, i);
    const a = p.vertices[f[0]!]!;
    return p.vertices.every((v) => dot(sub(v, a), n) < 1e-7);
  });
}

/* ---------------- Körper ---------------- */

/** Skaliert so, dass die kürzeste Kante 1 ist. */
function unitEdge(p: Poly): Poly {
  const lengths = edges(p).map((e) => len(sub(p.vertices[e.a]!, p.vertices[e.b]!)));
  const k = 1 / Math.min(...lengths);
  return { vertices: p.vertices.map((v) => scale(v, k)), faces: p.faces };
}

function signs(a: number, b: number, c: number): V3[] {
  const out: V3[] = [];
  for (const x of a ? [-a, a] : [0]) for (const y of b ? [-b, b] : [0]) for (const z of c ? [-c, c] : [0]) out.push([x, y, z]);
  return out;
}

function platonicVertices(id: PlatonicId): V3[] {
  switch (id) {
    case 'tetra':
      return [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ];
    case 'hexa':
      return signs(1, 1, 1);
    case 'okta':
      return [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ];
    case 'ikosa':
      return [...signs(0, 1, PHI), ...signs(1, PHI, 0), ...signs(PHI, 0, 1)];
    case 'dodeka': {
      const i = 1 / PHI;
      return [...signs(1, 1, 1), ...signs(0, i, PHI), ...signs(i, PHI, 0), ...signs(PHI, 0, i)];
    }
  }
}

const cache = new Map<string, Poly>();
function cached(key: string, make: () => Poly): Poly {
  let p = cache.get(key);
  if (!p) cache.set(key, (p = make()));
  return p;
}

export const platonic = (id: PlatonicId): Poly => cached(id, () => unitEdge(hull(platonicVertices(id))));

/** Regelmäßiges n-Eck in der xy-Ebene mit Seitenlänge 1. */
function ring(n: number, z: number): V3[] {
  const r = 1 / (2 * Math.sin(Math.PI / n));
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n + Math.PI / n;
    return [r * Math.cos(a), r * Math.sin(a), z] as V3;
  });
}

/** Prisma mit n-eckiger Grundfläche, quadratischen Seitenflächen (Kante 1). */
export const prism = (n: number): Poly => cached(`prisma${n}`, () => hull([...ring(n, -0.5), ...ring(n, 0.5)]));
/** Pyramide mit n-eckiger Grundfläche (Seitenkante 1 bis 5 Ecken, sonst flacher gezeichnet). */
export const pyramid = (n: number): Poly =>
  cached(`pyramide${n}`, () => {
    const r = 1 / (2 * Math.sin(Math.PI / n));
    const h = r < 0.99 ? Math.sqrt(1 - r * r) : 1;
    return hull([...ring(n, -h / 3), [0, 0, (2 * h) / 3]]);
  });

/** Zwei Tetraeder an einer Fläche zusammengesetzt: sechs gleichseitige Dreiecke. */
export function bipyramid(): Poly {
  return cached('doppel', () => {
    const h = Math.sqrt(2 / 3);
    return hull([...ring(3, 0), [0, 0, h], [0, 0, -h]]);
  });
}

/** Ikosaeder, dessen oberste Ecke nach innen gestülpt ist. */
export function dented(): Poly {
  return cached('delle', () => {
    const p = platonic('ikosa');
    // Eine Ecke nach oben drehen
    const top = p.vertices.reduce((best, v, i) => (v[2] > p.vertices[best]![2] ? i : best), 0);
    const apex = unit(p.vertices[top]!);
    const neighbours = edges(p)
      .filter((e) => e.a === top || e.b === top)
      .map((e) => (e.a === top ? e.b : e.a));
    const plane = dot(centroid(neighbours.map((i) => p.vertices[i]!)), apex);
    const tip = p.vertices[top]!;
    const moved = sub(tip, scale(apex, 2 * (dot(tip, apex) - plane)));
    const vertices = p.vertices.map((v, i) => (i === top ? moved : v));
    return rotateToUp({ vertices, faces: p.faces }, apex);
  });
}

/** Eingedrückte Ecke: die Ecke, die der Mitte am nächsten liegt. */
export function pitOf(p: Poly): number {
  const far = p.vertices.map(len);
  return far.indexOf(Math.min(...far));
}

/** Dreht den Körper so, dass die Richtung `d` nach oben (+z) zeigt. */
function rotateToUp(p: Poly, d: V3): Poly {
  const z = unit(d);
  const x = unit(cross(Math.abs(z[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], z));
  const y = cross(z, x);
  return { vertices: p.vertices.map((v) => [dot(v, x), dot(v, y), dot(v, z)] as V3), faces: p.faces };
}

/** Punkte, die alle Kanten im Verhältnis t (vom Ende aus) teilen. */
function cutPoints(p: Poly, t: number): V3[] {
  const out: V3[] = [];
  for (const e of edges(p)) {
    const a = p.vertices[e.a]!;
    const b = p.vertices[e.b]!;
    for (const s of t === 0.5 ? [0.5] : [t, 1 - t]) out.push(add(a, scale(sub(b, a), s)));
  }
  return out;
}

/** Abgestumpfte Körper: Ecken abschneiden (bei 1/3 der Kanten bzw. in den Kantenmitten). */
export function archimedean(id: ArchId): Poly {
  return cached(id, () => {
    const base: PlatonicId = id === 'fussball' ? 'ikosa' : id === 'stumpftetra' ? 'tetra' : id === 'stumpfokta' ? 'okta' : 'hexa';
    const points = cutPoints(platonic(base), id === 'kubokta' ? 0.5 : 1 / 3);
    return unitEdge(hull(points));
  });
}

/**
 * Quadratischer Rahmen mit Loch (3 × 3 × 1, Loch 1 × 1). Deck- und
 * Bodenring sind in je vier Trapeze zerlegt, damit keine Fläche ein Loch hat.
 */
export function frame(): Poly {
  return cached('rahmen', () => {
    const square = (r: number, z: number): V3[] => [
      [-r, -r, z],
      [r, -r, z],
      [r, r, z],
      [-r, r, z],
    ];
    // 0–3 außen oben, 4–7 innen oben, 8–11 außen unten, 12–15 innen unten
    const vertices = [...square(1.5, 0.5), ...square(0.5, 0.5), ...square(1.5, -0.5), ...square(0.5, -0.5)];
    const faces: number[][] = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      faces.push([i, j, 4 + j, 4 + i]); // oben
      faces.push([8 + j, 8 + i, 12 + i, 12 + j]); // unten
      faces.push([8 + i, 8 + j, j, i]); // außen
      faces.push([4 + i, 4 + j, 12 + j, 12 + i]); // innen (zum Loch)
    }
    return { vertices, faces };
  });
}

export function solid(id: SolidId, n = 5): Poly {
  if (id === 'prisma') return prism(n);
  if (id === 'pyramide') return pyramid(n);
  if (id === 'rahmen') return frame();
  if (id === 'doppel') return bipyramid();
  if (id === 'delle') return dented();
  if ((ARCH_IDS as readonly string[]).includes(id)) return archimedean(id as ArchId);
  return platonic(id as PlatonicId);
}

/* ---------------- Maße ---------------- */

export function polygonArea3(pts: readonly V3[]): number {
  let s: V3 = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) s = add(s, cross(pts[i]!, pts[(i + 1) % pts.length]!));
  return len(s) / 2;
}
export const surfaceArea = (p: Poly): number => p.faces.reduce((s, _, f) => s + polygonArea3(facePoints(p, f)), 0);
/** Rauminhalt (Summe der Spatprodukte über die Flächendreiecke, Körper muss geschlossen sein). */
export function volume(p: Poly): number {
  let v = 0;
  for (let f = 0; f < p.faces.length; f++) {
    const pts = facePoints(p, f);
    for (let i = 1; i + 1 < pts.length; i++) v += dot(pts[0]!, cross(pts[i]!, pts[i + 1]!));
  }
  return v / 6;
}

/** Innenwinkel zwischen zwei Flächen, die an einer Kante zusammenstoßen (Grad, konvex). */
export function dihedral(p: Poly): number {
  const e = edges(p)[0]!;
  const n1 = faceNormal(p, e.faces[0]!);
  const n2 = faceNormal(p, e.faces[1]!);
  return 180 - Math.acos(Math.max(-1, Math.min(1, dot(n1, n2)))) * DEG;
}

export interface Measures {
  /** Kantenlänge */
  a: number;
  volume: number;
  surface: number;
  /** Umkugel-, Inkugel- und Kantenkugelradius */
  ru: number;
  ri: number;
  rk: number;
  /** Flächenwinkel in Grad */
  angle: number;
}

/** Maße eines platonischen Körpers mit Kantenlänge a (aus den Koordinaten). */
export function measures(id: PlatonicId, a = 1): Measures {
  const p = platonic(id);
  const c = centroid(p.vertices);
  const e = edges(p)[0]!;
  const mid = scale(add(p.vertices[e.a]!, p.vertices[e.b]!), 0.5);
  return {
    a,
    volume: volume(p) * a ** 3,
    surface: surfaceArea(p) * a ** 2,
    ru: len(sub(p.vertices[0]!, c)) * a,
    ri: dot(sub(p.vertices[p.faces[0]![0]!]!, c), faceNormal(p, 0)) * a,
    rk: len(sub(mid, c)) * a,
    angle: dihedral(p),
  };
}

/** Kantenlänge, bei der der Körper das Volumen v hat. */
export const edgeForVolume = (id: PlatonicId, v: number): number => Math.cbrt(v / volume(platonic(id)));

/** Oberfläche einer Kugel mit dem Volumen v (kleinste Oberfläche überhaupt). */
export const sphereSurface = (v: number): number => Math.cbrt(36 * Math.PI * v * v);

/* ---------------- Ecken um eine Ecke legen ---------------- */

/** Innenwinkel des regelmäßigen p-Ecks in Grad. */
export const interiorAngle = (p: number): number => ((p - 2) * 180) / p;
export type VertexKind = 'flat-short' | 'corner' | 'flat' | 'overlap';
/** Was aus q regelmäßigen p-Ecken an einer Ecke wird. */
export function vertexKind(p: number, q: number): VertexKind {
  const sum = q * interiorAngle(p);
  if (q < 3) return 'flat-short';
  if (Math.abs(sum - 360) < 1e-9) return 'flat';
  return sum < 360 ? 'corner' : 'overlap';
}

/** Zu welchem platonischen Körper gehören q p-Ecke an jeder Ecke? */
export function solidFor(p: number, q: number): PlatonicId | null {
  if (p === 3) return q === 3 ? 'tetra' : q === 4 ? 'okta' : q === 5 ? 'ikosa' : null;
  if (p === 4) return q === 3 ? 'hexa' : null;
  if (p === 5) return q === 3 ? 'dodeka' : null;
  return null;
}
/** [p, q] eines platonischen Körpers: p-Ecke, q an jeder Ecke. */
export const SCHLAEFLI: Record<PlatonicId, readonly [number, number]> = { tetra: [3, 3], hexa: [4, 3], okta: [3, 4], dodeka: [5, 3], ikosa: [3, 5] };

/** Zahlen e, k, f aus p und q über den Eulerschen Polyedersatz. */
export function fromSchlaefli(p: number, q: number): Counts {
  const k = (2 * p * q) / (2 * p + 2 * q - p * q);
  return { e: (2 * k) / q, k, f: (2 * k) / p };
}

/**
 * Ecke beim Hochklappen: Öffnungswinkel θ (Winkel zwischen Achse und Kanten)
 * einer Ecke aus q gleichschenkligen Sektoren mit Winkel alpha. Bei θ = 90°
 * liegt alles flach (dann ist die Lücke offen). sin θ = sin(alpha/2)/sin(π/q).
 */
export function closedTilt(p: number, q: number): number {
  const alpha = (interiorAngle(p) * Math.PI) / 180;
  const s = Math.sin(alpha / 2) / Math.sin(Math.PI / q);
  return s >= 1 ? Math.PI / 2 : Math.asin(s);
}

/* ---------------- Dualer Körper ---------------- */

export const DUAL_OF: Record<PlatonicId, PlatonicId> = { tetra: 'tetra', hexa: 'okta', okta: 'hexa', dodeka: 'ikosa', ikosa: 'dodeka' };

/** Flächenmittelpunkte als Ecken: der duale Körper (ineinander gestellt). */
export function dualInside(id: PlatonicId): Poly {
  return cached(`dual-${id}`, () => {
    const p = platonic(id);
    return hull(p.faces.map((_, f) => centroid(facePoints(p, f))));
  });
}

/** Streckfaktor, bei dem die Kanten beider Körper sich in ihren Mitten kreuzen. */
export function crossingFactor(id: PlatonicId): number {
  const mid = (p: Poly) => {
    const e = edges(p)[0]!;
    return len(scale(add(p.vertices[e.a]!, p.vertices[e.b]!), 0.5));
  };
  return mid(platonic(id)) / mid(dualInside(id));
}

/** Dualer Körper mit Streckfaktor zwischen 1 (auf den Flächen) und dem Kreuzen der Kanten (t = 0 … 1). */
export function dualScaled(id: PlatonicId, t: number): Poly {
  const d = dualInside(id);
  const s = 1 + (crossingFactor(id) - 1) * Math.max(0, Math.min(1, t));
  return { vertices: d.vertices.map((v) => scale(v, s)), faces: d.faces };
}
