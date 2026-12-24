/**
 * Netze: ein Netz ist ein Baum aus regelmäßigen p-Ecken in der Ebene. Jede
 * Fläche (außer der ersten) hängt an einer Kante ihrer Elternfläche und wird
 * beim Falten um diese Kante hochgeklappt. Ob ein Netz passt, entscheidet die
 * Rechnung: Nach dem Falten darf keine Fläche doppelt liegen.
 */
import { seededRandom } from '../../../sim-core';
import { centroid, dihedral, platonic, SCHLAEFLI, type PlatonicId, type Poly, type V3, edges } from './model';

export type P2 = readonly [number, number];

export interface NetNode {
  /** Index der Elternfläche (−1 bei der ersten Fläche). */
  parent: number;
  /** Kante der Elternfläche (0 … p−1), an der diese Fläche hängt. */
  edge: number;
}
export interface Net {
  p: number;
  nodes: NetNode[];
}

/** Regelmäßiges p-Eck mit Seitenlänge 1, Ecken gegen den Uhrzeigersinn, Kante 0 unten. */
function rootPolygon(p: number): P2[] {
  const r = 1 / (2 * Math.sin(Math.PI / p));
  return Array.from({ length: p }, (_, i) => {
    const a = -Math.PI / 2 - Math.PI / p + (2 * Math.PI * i) / p;
    return [r * Math.cos(a), r * Math.sin(a)] as P2;
  });
}

/** Das an der Strecke b → a gespiegelte Nachbar-Vieleck (beginnt mit b, a). */
function neighbour(poly: readonly P2[], edge: number): P2[] {
  const p = poly.length;
  const a = poly[edge]!;
  const b = poly[(edge + 1) % p]!;
  const out: P2[] = [b, a];
  const turn = (2 * Math.PI) / p;
  let dir = Math.atan2(a[1] - b[1], a[0] - b[0]);
  for (let i = 2; i < p; i++) {
    dir += turn;
    const last = out[out.length - 1]!;
    out.push([last[0] + Math.cos(dir), last[1] + Math.sin(dir)]);
  }
  return out;
}

/** Alle Flächen des Netzes in der Ebene (Seitenlänge 1). */
export function layout(net: Net): P2[][] {
  const out: P2[][] = [];
  net.nodes.forEach((n, i) => {
    out[i] = n.parent < 0 ? rootPolygon(net.p) : neighbour(out[n.parent]!, n.edge);
  });
  return out;
}

export const mid2 = (poly: readonly P2[]): P2 => {
  let x = 0;
  let y = 0;
  for (const q of poly) {
    x += q[0];
    y += q[1];
  }
  return [x / poly.length, y / poly.length];
};

/** Überschneiden sich zwei konvexe Vielecke (mehr als nur am Rand)? Trennachsen-Test. */
export function overlaps(a: readonly P2[], b: readonly P2[]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const nx = q[1] - p[1];
      const ny = p[0] - q[0];
      const range = (s: readonly P2[]): [number, number] => {
        let lo = Infinity;
        let hi = -Infinity;
        for (const v of s) {
          const d = v[0] * nx + v[1] * ny;
          lo = Math.min(lo, d);
          hi = Math.max(hi, d);
        }
        return [lo, hi];
      };
      const [a0, a1] = range(a);
      const [b0, b1] = range(b);
      if (a1 <= b0 + 1e-6 || b1 <= a0 + 1e-6) return false;
    }
  }
  return true;
}
/** Liegt das Netz flach in der Ebene, ohne dass sich Flächen überdecken? */
export function isFlat(net: Net): boolean {
  const polys = layout(net);
  for (let i = 0; i < polys.length; i++) for (let j = i + 1; j < polys.length; j++) if (overlaps(polys[i]!, polys[j]!)) return false;
  return true;
}

/** Drehung um die Achse durch a mit Richtung d (Einheitsvektor). */
function rotate(x: V3, a: V3, d: V3, angle: number): V3 {
  const v: V3 = [x[0] - a[0], x[1] - a[1], x[2] - a[2]];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) * (1 - c);
  return [
    a[0] + v[0] * c + (d[1] * v[2] - d[2] * v[1]) * s + d[0] * k,
    a[1] + v[1] * c + (d[2] * v[0] - d[0] * v[2]) * s + d[1] * k,
    a[2] + v[2] * c + (d[0] * v[1] - d[1] * v[0]) * s + d[2] * k,
  ];
}

/** Faltet das Netz zu `t` (0 flach, 1 ganz); `angle` ist der Flächenwinkel des Körpers in Grad. */
export function fold(net: Net, t: number, angle: number): V3[][] {
  const flat = layout(net);
  const theta = ((180 - angle) * Math.PI) / 180 * t;
  return flat.map((poly, i) =>
    poly.map((q) => {
      let x: V3 = [q[0], q[1], 0];
      for (let n = i; net.nodes[n]!.parent >= 0; n = net.nodes[n]!.parent) {
        const a = flat[n]![0]!;
        const b = flat[n]![1]!;
        x = rotate(x, [a[0], a[1], 0], [b[0] - a[0], b[1] - a[1], 0], theta);
      }
      return x;
    }),
  );
}

export interface FoldCheck {
  /** Passt alles (jede Fläche des Körpers genau einmal)? */
  ok: boolean;
  /** Indizes der Netzflächen, die auf einer schon belegten Fläche landen. */
  doubled: number[];
  /** Anzahl der Flächen des Körpers, die offen bleiben. */
  missing: number;
}

export function check(net: Net, angle: number): FoldCheck {
  const seen: V3[] = [];
  const doubled: number[] = [];
  fold(net, 1, angle).forEach((poly, i) => {
    const c = centroid(poly);
    if (seen.some((s) => Math.hypot(s[0] - c[0], s[1] - c[1], s[2] - c[2]) < 1e-5)) doubled.push(i);
    else seen.push(c);
  });
  return { ok: doubled.length === 0 && seen.length === net.nodes.length, doubled, missing: net.nodes.length - seen.length };
}

/** Name der Netzform, unabhängig von Drehen und Spiegeln. */
export function netKey(net: Net): string {
  const polys = layout(net);
  const mids = polys.map(mid2);
  let best = '';
  polys.forEach((poly, i) => {
    for (let k = 0; k < net.p; k++) {
      for (const mirror of [1, -1]) {
        const a = poly[k]!;
        const b = poly[(k + 1) % net.p]!;
        const c = mids[i]!;
        // Beim Spiegeln läuft die Kante andersherum
        const angle = mirror > 0 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : Math.atan2(a[1] - b[1], a[0] - b[0]);
        const cos = Math.cos(-angle);
        const sin = Math.sin(-angle);
        const key = mids
          .map((m) => {
            const x = m[0] - c[0];
            const y = m[1] - c[1];
            const rx = x * cos - y * sin;
            const ry = (x * sin + y * cos) * mirror;
            return `${Math.round(rx * 1000) || 0},${Math.round(ry * 1000) || 0}`;
          })
          .sort()
          .join(' ');
        if (!best || key < best) best = key;
      }
    }
  });
  return best;
}

/* ---------------- Netze aus dem Körper ---------------- */

interface Neighbour {
  face: number;
  /** Kantenindex in der Fläche */
  edge: number;
  /** Kantenindex derselben Kante in der Nachbarfläche */
  back: number;
}
export function adjacency(p: Poly): Neighbour[][] {
  const where = (f: number, a: number, b: number): number => {
    const face = p.faces[f]!;
    for (let i = 0; i < face.length; i++) {
      const x = face[i]!;
      const y = face[(i + 1) % face.length]!;
      if ((x === a && y === b) || (x === b && y === a)) return i;
    }
    return -1;
  };
  const out: Neighbour[][] = p.faces.map(() => []);
  for (const e of edges(p)) {
    const [f, g] = e.faces as [number, number];
    out[f]!.push({ face: g, edge: where(f, e.a, e.b), back: where(g, e.a, e.b) });
    out[g]!.push({ face: f, edge: where(g, e.a, e.b), back: where(f, e.a, e.b) });
  }
  return out;
}

/** Baum über den Flächen des Körpers (Liste [Fläche, Elternfläche]) als Netz. */
export function netFromTree(p: Poly, order: readonly [number, number][]): Net {
  const sides = p.faces[0]!.length;
  const adj = adjacency(p);
  const index = new Map<number, number>();
  /** Kante der Körperfläche, die im Netz die Kante 0 ist. */
  const offset: number[] = [];
  const nodes: NetNode[] = [];
  for (const [face, parent] of order) {
    if (parent < 0) {
      index.set(face, 0);
      offset.push(0);
      nodes.push({ parent: -1, edge: 0 });
      continue;
    }
    const pi = index.get(parent)!;
    const link = adj[parent]!.find((n) => n.face === face)!;
    index.set(face, nodes.length);
    offset.push(link.back);
    nodes.push({ parent: pi, edge: (link.edge - offset[pi]! + sides) % sides });
  }
  return { p: sides, nodes };
}

/** Alle Netze eines Körpers mit wenigen Flächen (Tetraeder, Würfel, Oktaeder): jede Form einmal. */
export function allNets(id: PlatonicId): Net[] {
  const p = platonic(id);
  const adj = adjacency(p);
  const links: [number, number][] = [];
  adj.forEach((list, f) => list.forEach((n) => f < n.face && links.push([f, n.face])));
  const need = p.faces.length - 1;
  const found = new Map<string, Net>();
  const chosen: [number, number][] = [];
  const root = p.faces.map((_, i) => i);
  const find = (r: number[], x: number): number => (r[x] === x ? x : find(r, r[x]!));
  const build = () => {
    const order: [number, number][] = [[0, -1]];
    const queue = [0];
    const seen = new Set([0]);
    while (queue.length) {
      const f = queue.shift()!;
      for (const [a, b] of chosen) {
        const g = a === f ? b : b === f ? a : -1;
        if (g >= 0 && !seen.has(g)) {
          seen.add(g);
          order.push([g, f]);
          queue.push(g);
        }
      }
    }
    const net = netFromTree(p, order);
    if (!isFlat(net)) return;
    const key = netKey(net);
    if (!found.has(key)) found.set(key, net);
  };
  const walk = (from: number, parent: number[]) => {
    if (chosen.length === need) {
      build();
      return;
    }
    for (let i = from; i <= links.length - (need - chosen.length); i++) {
      const [a, b] = links[i]!;
      const ra = find(parent, a);
      const rb = find(parent, b);
      if (ra === rb) continue;
      const next = [...parent];
      next[ra] = rb;
      chosen.push([a, b]);
      walk(i + 1, next);
      chosen.pop();
    }
  };
  walk(0, root);
  return [...found.values()];
}

/** Netz aus einer Breitensuche ab Fläche 0 („Blume“), falls es flach bleibt. */
function randomTree(p: Poly, rand: () => number): [number, number][] {
  const adj = adjacency(p);
  const order: [number, number][] = [[0, -1]];
  const seen = new Set([0]);
  while (order.length < p.faces.length) {
    const open: [number, number][] = [];
    for (const f of seen) for (const n of adj[f]!) if (!seen.has(n.face)) open.push([n.face, f]);
    const pick = open[Math.floor(rand() * open.length)]!;
    seen.add(pick[0]);
    order.push(pick);
  }
  return order;
}

/** Dodekaeder: zwei „Blumen“ aus je sechs Fünfecken, an einer Kante verbunden. */
export function flowerNet(): Net {
  const p = platonic('dodeka');
  const adj = adjacency(p);
  const first: [number, number][] = [[0, -1], ...adj[0]!.map((n) => [n.face, 0] as [number, number])];
  const used = new Set(first.map((x) => x[0]));
  // Die Mitte der zweiten Blume liegt gegenüber: die Fläche ohne Nachbarn in der ersten
  const centre = p.faces.findIndex((_, i) => !used.has(i) && adj[i]!.every((n) => !used.has(n.face)));
  const petals = adj[centre]!.map((n) => n.face);
  for (const [outer] of first.slice(1)) {
    for (const link of adj[outer]!) {
      if (used.has(link.face)) continue;
      const net = netFromTree(p, [...first, [link.face, outer], [centre, link.face], ...petals.filter((f) => f !== link.face).map((f) => [f, centre] as [number, number])]);
      if (isFlat(net)) return net;
    }
  }
  throw new Error('Kein Blumennetz');
}

/** Ikosaeder: Streifen aus zehn Dreiecken mit je fünf Zacken oben und unten. */
export function stripNet(): Net {
  const p = platonic('ikosa');
  const adj = adjacency(p);
  const top = p.faces[0]![0]!;
  const tip = p.vertices[top]!;
  const bottom = p.vertices.findIndex((v) => Math.hypot(v[0] + tip[0], v[1] + tip[1], v[2] + tip[2]) < 1e-6);
  const band = p.faces.map((_, i) => i).filter((i) => !p.faces[i]!.includes(top) && !p.faces[i]!.includes(bottom));
  const path = [band[0]!];
  while (path.length < band.length) {
    const next = adj[path[path.length - 1]!]!.find((n) => band.includes(n.face) && !path.includes(n.face))!;
    path.push(next.face);
  }
  const order: [number, number][] = [];
  path.forEach((f, i) => {
    order.push([f, i ? path[i - 1]! : -1]);
    for (const n of adj[f]!) if (!band.includes(n.face)) order.push([n.face, f]);
  });
  return netFromTree(p, order);
}

/** Zufälliger Baum in der Ebene (nicht unbedingt ein Netz des Körpers). */
function randomPlane(sides: number, count: number, rand: () => number): Net | null {
  const nodes: NetNode[] = [{ parent: -1, edge: 0 }];
  const polys: P2[][] = [rootPolygon(sides)];
  let tries = 0;
  while (nodes.length < count) {
    if (tries++ > 300) return null;
    const parent = Math.floor(rand() * nodes.length);
    const edge = Math.floor(rand() * sides);
    if (parent > 0 && edge === 0) continue;
    const poly = neighbour(polys[parent]!, edge);
    if (polys.some((q) => overlaps(q, poly))) continue;
    nodes.push({ parent, edge });
    polys.push(poly);
  }
  return { p: sides, nodes };
}

/** Gestreckte Kette aus Quadraten bzw. Fächer aus Dreiecken um eine Ecke. */
function chain(p: number, edgesList: readonly number[]): Net {
  return { p, nodes: [{ parent: -1, edge: 0 }, ...edgesList.map((edge, i) => ({ parent: i, edge }))] };
}

/** Würfel: sechs Quadrate in einer Reihe; 2 × 3 Block. */
export const ROW_NET: Net = chain(4, [1, 2, 2, 2, 2]);
export const BLOCK_NET: Net = { p: 4, nodes: [{ parent: -1, edge: 0 }, { parent: 0, edge: 1 }, { parent: 1, edge: 2 }, { parent: 0, edge: 2 }, { parent: 3, edge: 1 }, { parent: 4, edge: 2 }] };

export interface Catalog {
  nets: Net[];
  /** Gemischt: richtige und falsche Netze, `valid[i]` sagt, welche passen. */
  valid: boolean[];
  /** Anzahl aller Netze des Körpers (Literaturwert bei Dodekaeder und Ikosaeder). */
  total: number;
}

export const NET_TOTAL: Record<PlatonicId, number> = { tetra: 2, hexa: 11, okta: 11, dodeka: 43380, ikosa: 43380 };

const catalogs = new Map<PlatonicId, Catalog>();

function falseNets(id: PlatonicId, angle: number, count: number): Net[] {
  const sides = SCHLAEFLI[id][0];
  const faces = platonic(id).faces.length;
  const rand = seededRandom(faces * 31 + sides);
  const out: Net[] = [];
  const keys = new Set<string>();
  const push = (net: Net) => {
    const key = netKey(net);
    if (keys.has(key) || !isFlat(net) || check(net, angle).ok) return;
    keys.add(key);
    out.push(net);
  };
  if (id === 'hexa') {
    push(ROW_NET);
    push(BLOCK_NET);
  }
  for (let i = 0; out.length < count && i < 4000; i++) {
    const net = randomPlane(sides, faces, rand);
    if (net) push(net);
  }
  return out.slice(0, count);
}

/** Netze zum Ausprobieren: je Körper richtige und falsche gemischt. */
export function catalog(id: PlatonicId): Catalog {
  let c = catalogs.get(id);
  if (c) return c;
  const angle = dihedral(platonic(id));
  let good: Net[];
  if (id === 'tetra' || id === 'hexa' || id === 'okta') good = allNets(id);
  else {
    const p = platonic(id);
    const rand = seededRandom(p.faces.length);
    const keys = new Set<string>();
    good = [id === 'dodeka' ? flowerNet() : stripNet()];
    keys.add(netKey(good[0]!));
    for (let i = 0; good.length < 3 && i < 20000; i++) {
      const net = netFromTree(p, randomTree(p, rand));
      if (!isFlat(net)) continue;
      const key = netKey(net);
      if (!keys.has(key)) {
        keys.add(key);
        good.push(net);
      }
    }
  }
  const bad = falseNets(id, angle, id === 'tetra' ? 1 : 3);
  const all = [...good.map((n) => ({ n, v: true })), ...bad.map((n) => ({ n, v: false }))];
  // Reproduzierbar mischen; die erste Stelle bleibt ein richtiges Netz
  const rand = seededRandom(platonic(id).faces.length * 977);
  for (let i = all.length - 1; i > 1; i--) {
    const j = 1 + Math.floor(rand() * i);
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  c = { nets: all.map((x) => x.n), valid: all.map((x) => x.v), total: NET_TOTAL[id] };
  catalogs.set(id, c);
  return c;
}
