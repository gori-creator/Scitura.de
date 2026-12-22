/** Schnellster Weg in einem kleinen Netz (Dijkstra, Laufzeiten in ms, nicht negativ). */

export interface NetEdge {
  a: string;
  b: string;
  /** Laufzeit in einer Richtung in ms. */
  ms: number;
}

export interface NetGraph {
  nodes: readonly string[];
  edges: readonly NetEdge[];
}

export interface Route {
  path: string[];
  ms: number;
}

/** Nachbarn in fester Reihenfolge (wie in `edges`), ohne ausgefallene Geräte. */
export function neighbours(g: NetGraph, id: string, off: ReadonlySet<string> = new Set()): { id: string; ms: number }[] {
  const list: { id: string; ms: number }[] = [];
  for (const e of g.edges) {
    const other = e.a === id ? e.b : e.b === id ? e.a : null;
    if (other !== null && !off.has(other)) list.push({ id: other, ms: e.ms });
  }
  return list;
}

/** Weg mit der kleinsten Summe der Laufzeiten oder `null`, wenn es keinen gibt. */
export function shortestRoute(g: NetGraph, from: string, to: string, off: ReadonlySet<string> = new Set()): Route | null {
  if (off.has(from) || off.has(to) || !g.nodes.includes(from) || !g.nodes.includes(to)) return null;
  const dist = new Map<string, number>([[from, 0]]);
  const prev = new Map<string, string>();
  const done = new Set<string>();
  for (;;) {
    let here: string | null = null;
    for (const [id, d] of dist) if (!done.has(id) && (here === null || d < dist.get(here)!)) here = id;
    if (here === null) return null;
    if (here === to) break;
    done.add(here);
    for (const n of neighbours(g, here, off)) {
      const d = dist.get(here)! + n.ms;
      if (d < (dist.get(n.id) ?? Infinity)) {
        dist.set(n.id, d);
        prev.set(n.id, here);
      }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]!)!);
  return { path, ms: dist.get(to)! };
}
