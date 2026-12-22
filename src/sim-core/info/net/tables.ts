/**
 * Routingtabellen: aus dem ganzen Netz berechnet oder von den Routern selbst
 * durch Austausch mit den Nachbarn aufgebaut (Distanzvektor-Verfahren).
 */
import { neighbours, shortestRoute, type NetGraph } from './route';

export interface TableEntry {
  /** Nächste Station; `null`, wenn das Ziel das Gerät selbst ist. */
  next: string | null;
  cost: number;
}

/** Ziel → Eintrag; unerreichbare Ziele fehlen. */
export type RoutingTable = ReadonlyMap<string, TableEntry>;
/** Router → Tabelle. */
export type RoutingState = ReadonlyMap<string, RoutingTable>;

/** Tabelle eines Geräts nach den schnellsten Wegen. */
export function routingTable(g: NetGraph, id: string, targets: readonly string[] = g.nodes): RoutingTable {
  const t = new Map<string, TableEntry>();
  for (const z of targets) {
    const r = shortestRoute(g, id, z);
    if (r) t.set(z, { next: r.path[1] ?? null, cost: r.ms });
  }
  return t;
}

/** Anfang des Austauschs: Jeder kennt nur sich selbst und seine Nachbarn. */
export function vectorStart(g: NetGraph): RoutingState {
  return new Map(
    g.nodes.map((id) => {
      const t = new Map<string, TableEntry>([[id, { next: null, cost: 0 }]]);
      for (const n of neighbours(g, id)) t.set(n.id, { next: n.id, cost: n.ms });
      return [id, t] as const;
    }),
  );
}

/**
 * Eine Runde: Alle Router bekommen gleichzeitig die Entfernungen ihrer Nachbarn
 * und nehmen je Ziel den kleinsten Wert „Leitung + Entfernung des Nachbarn“. Bei
 * Gleichstand bleibt die bisherige Station. Ab `limit` gilt ein Ziel als
 * unerreichbar.
 */
export function vectorRound(g: NetGraph, s: RoutingState, limit = Infinity): RoutingState {
  return new Map(
    g.nodes.map((id) => {
      const old = s.get(id)!;
      const t = new Map<string, TableEntry>([[id, { next: null, cost: 0 }]]);
      for (const z of g.nodes) {
        if (z === id) continue;
        let best: TableEntry | null = null;
        for (const n of neighbours(g, id)) {
          const far = s.get(n.id)?.get(z);
          if (!far) continue;
          const cost = n.ms + far.cost;
          if (!best || cost < best.cost || (cost === best.cost && old.get(z)?.next === n.id)) best = { next: n.id, cost };
        }
        if (best && best.cost < limit) t.set(z, best);
      }
      return [id, t] as const;
    }),
  );
}

/** Geänderte Einträge zwischen zwei Ständen als „Router>Ziel“. */
export function changedEntries(a: RoutingState, b: RoutingState): string[] {
  const list: string[] = [];
  for (const [id, t] of b)
    for (const z of new Set([...t.keys(), ...(a.get(id)?.keys() ?? [])])) {
      const x = a.get(id)?.get(z);
      const y = t.get(z);
      if (x?.cost !== y?.cost || x?.next !== y?.next) list.push(`${id}>${z}`);
    }
  return list;
}

/** Alle Stände bis zur Ruhe (der letzte unterscheidet sich vom vorletzten), höchstens `max` Runden. */
export function vectorRun(g: NetGraph, start: RoutingState, limit = Infinity, max = 40): RoutingState[] {
  const list = [start];
  for (let i = 0; i < max; i++) {
    const next = vectorRound(g, list[list.length - 1]!, limit);
    if (!changedEntries(list[list.length - 1]!, next).length) break;
    list.push(next);
  }
  return list;
}
