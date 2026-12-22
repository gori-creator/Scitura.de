/**
 * Modell zu „Datenpakete und Routing“: Netz mit sechs Routern, Zerlegen in
 * Pakete, zeitlicher Ablauf, Routingtabellen lesen und ausfüllen, Austausch
 * zwischen Nachbarn, Tabellen mit Präfixen. Ohne Zeichnen und ohne Zufall.
 */
import { longestMatch, routingTable, shortestRoute, vectorRun, vectorStart, type NetGraph, type Route, type RoutingState, type RoutingTable } from '../../../sim-core/info';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Netz                                                                */
/* ------------------------------------------------------------------ */

export const ROUTERS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'] as const;
export type RouterId = (typeof ROUTERS)[number];
export type HostId = 'a' | 'b' | 'c';
export type NodeId = RouterId | HostId;

export interface NodeInfo {
  id: NodeId;
  host: boolean;
  /** Lage 0 … 1 im Plan: breit und am Handy. */
  wide: { x: number; y: number };
  narrow: { x: number; y: number };
}

export const NODES: readonly NodeInfo[] = [
  { id: 'a', host: true, wide: { x: 0, y: 0.5 }, narrow: { x: 0, y: 0 } },
  { id: 'r1', host: false, wide: { x: 0.19, y: 0.5 }, narrow: { x: 0, y: 0.56 } },
  { id: 'r2', host: false, wide: { x: 0.4, y: 0 }, narrow: { x: 0.32, y: 0 } },
  { id: 'r3', host: false, wide: { x: 0.4, y: 1 }, narrow: { x: 0.32, y: 1 } },
  { id: 'r4', host: false, wide: { x: 0.59, y: 0.5 }, narrow: { x: 0.53, y: 0.5 } },
  { id: 'r5', host: false, wide: { x: 0.79, y: 0 }, narrow: { x: 0.75, y: 0 } },
  { id: 'r6', host: false, wide: { x: 0.79, y: 1 }, narrow: { x: 0.75, y: 1 } },
  { id: 'c', host: true, wide: { x: 1, y: 0.13 }, narrow: { x: 1, y: 0.28 } },
  { id: 'b', host: true, wide: { x: 1, y: 0.87 }, narrow: { x: 1, y: 0.72 } },
];

export const HOST_AT: Record<HostId, RouterId> = { a: 'r1', b: 'r6', c: 'r5' };

/** Leitungen zwischen Routern; `code` steht im Link für „gekappt“. */
export const LINES = [
  { a: 'r1', b: 'r2', ms: 1, code: '1' },
  { a: 'r1', b: 'r3', ms: 6, code: '2' },
  { a: 'r2', b: 'r4', ms: 3, code: '3' },
  { a: 'r3', b: 'r4', ms: 3, code: '4' },
  { a: 'r2', b: 'r5', ms: 8, code: '5' },
  { a: 'r4', b: 'r5', ms: 1, code: '6' },
  { a: 'r4', b: 'r6', ms: 4, code: '7' },
  { a: 'r3', b: 'r6', ms: 4, code: '8' },
  { a: 'r5', b: 'r6', ms: 2, code: '9' },
] as const satisfies readonly { a: RouterId; b: RouterId; ms: number; code: string }[];
export type LineCode = (typeof LINES)[number]['code'];
/** Leitung zwischen Rechner und Router. */
export const HOST_MS = 1;

export const nameOf = (id: NodeId, lang: 'de' | 'en'): string => (id.length === 1 ? `${lang === 'de' ? 'Rechner' : 'computer'} ${id.toUpperCase()}` : id.toUpperCase());

export function parseCut(s: string): Set<LineCode> {
  return new Set(LINES.filter((l) => s.includes(l.code)).map((l) => l.code));
}
export const cutCode = (cut: ReadonlySet<string>): string =>
  LINES.filter((l) => cut.has(l.code))
    .map((l) => l.code)
    .join('');

/** Netz nur mit Routern, ohne die gekappten Leitungen. */
export function routerNet(cut: ReadonlySet<string> = new Set()): NetGraph {
  return { nodes: ROUTERS, edges: LINES.filter((l) => !cut.has(l.code)) };
}
/** Netz mit den Rechnern. */
export function fullNet(cut: ReadonlySet<string> = new Set()): NetGraph {
  return { nodes: NODES.map((n) => n.id), edges: [...routerNet(cut).edges, ...(Object.keys(HOST_AT) as HostId[]).map((h) => ({ a: h, b: HOST_AT[h], ms: HOST_MS }))] };
}
export const routeBetween = (from: NodeId, to: NodeId, cut: ReadonlySet<string> = new Set()): Route | null => shortestRoute(fullNet(cut), from, to);

export function lineMs(a: string, b: string): number {
  if (a.length === 1 || b.length === 1) return HOST_MS;
  return LINES.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))!.ms;
}
export const pathMs = (path: readonly string[]): number => path.slice(1).reduce((s, id, i) => s + lineMs(path[i]!, id), 0);

/** Tabelle eines Routers: Ziel sind die drei Rechner. */
export const hostTable = (r: RouterId, cut: ReadonlySet<string> = new Set()): RoutingTable => routingTable(fullNet(cut), r, ['a', 'b', 'c']);

/** Router, deren Tabelle sich durch die gekappten Leitungen ändert (nächste Station oder erreichbar). */
export function changedRouters(cut: ReadonlySet<string>): RouterId[] {
  return ROUTERS.filter((r) => {
    const before = hostTable(r);
    const now = hostTable(r, cut);
    return (['a', 'b', 'c'] as const).some((h) => before.get(h)?.next !== now.get(h)?.next);
  });
}

/* ------------------------------------------------------------------ */
/* Nachricht in Paketen                                                */
/* ------------------------------------------------------------------ */

export const HEADER_BYTES = 20;
export const SEND_GAP = 2;
export const MAX_PACKETS = 9;
export const SAMPLE_TEXT = txt('Treffen um 15 Uhr', 'Meet me at 3 p.m.');

export function splitMessage(s: string, size: number): string[] {
  const chars = [...s];
  const list: string[] = [];
  for (let i = 0; i < chars.length; i += size) list.push(chars.slice(i, i + size).join(''));
  return list.slice(0, MAX_PACKETS);
}

export type WayId = 'ein' | 'viele';
/** Wege von A nach B: der schnellste und zwei andere. */
export const FAST: readonly NodeId[] = ['a', 'r1', 'r2', 'r4', 'r5', 'r6', 'b'];
const WAYS: readonly (readonly NodeId[])[] = [['a', 'r1', 'r2', 'r5', 'r6', 'b'], FAST, ['a', 'r1', 'r3', 'r6', 'b']];
/** Weg des Pakets Nr. i (ab 1). */
export const wayOf = (i: number, way: WayId): readonly NodeId[] => (way === 'ein' ? FAST : WAYS[(i - 1) % WAYS.length]!);

export type PacketEventKind = 'ab' | 'an' | 'weg' | 'frage' | 'fragean' | 'neu' | 'fertig';
export interface PacketEvent {
  t: number;
  kind: PacketEventKind;
  /** Paketnummer ab 1. */
  nr: number;
}

export interface Trip {
  nr: number;
  path: readonly NodeId[];
  start: number;
  /** Zeit der Ankunft; bei Verlust Zeit bis zur Station `lostAt`. */
  end: number;
  lost: boolean;
  /** Nachfrage von B an A. */
  ask?: boolean;
}

/** Alle Fahrten und Ereignisse. `lost` = Nummer des verlorenen Pakets, 0 = keins. */
export function packetRun(count: number, way: WayId, lost: number): { trips: Trip[]; events: PacketEvent[] } {
  const trips: Trip[] = [];
  const events: PacketEvent[] = [];
  for (let nr = 1; nr <= count; nr++) {
    const full = wayOf(nr, way);
    const gone = nr === lost;
    // Das Paket geht an der dritten Station verloren
    const path = gone ? full.slice(0, 3) : full;
    const start = (nr - 1) * SEND_GAP;
    const end = start + pathMs(path);
    trips.push({ nr, path, start, end, lost: gone });
    events.push({ t: start, kind: 'ab', nr }, { t: end, kind: gone ? 'weg' : 'an', nr });
  }
  const order: PacketEventKind[] = ['ab', 'weg', 'an', 'frage', 'fragean', 'neu', 'fertig'];
  events.sort((a, b) => a.t - b.t || order.indexOf(a.kind) - order.indexOf(b.kind) || a.nr - b.nr);
  let last = count ? Math.max(...trips.map((x) => x.end)) : 0;
  if (lost >= 1 && lost <= count) {
    const back = [...FAST].reverse();
    const ms = pathMs(FAST);
    trips.push({ nr: lost, path: back, start: last, end: last + ms, lost: false, ask: true });
    events.push({ t: last, kind: 'frage', nr: lost }, { t: last + ms, kind: 'fragean', nr: lost });
    trips.push({ nr: lost, path: FAST, start: last + ms, end: last + 2 * ms, lost: false });
    events.push({ t: last + 2 * ms, kind: 'neu', nr: lost });
    last += 2 * ms;
  }
  events.push({ t: last, kind: 'fertig', nr: 0 });
  return { trips, events };
}

/** Nummern in der Reihenfolge der Ankunft bis einschließlich Ereignis `step` (ab 1). */
export const arrived = (events: readonly PacketEvent[], step = events.length): number[] =>
  events
    .slice(0, step)
    .filter((e) => e.kind === 'an' || e.kind === 'neu')
    .map((e) => e.nr);

/* ------------------------------------------------------------------ */
/* Tabellen lesen und ausfüllen                                        */
/* ------------------------------------------------------------------ */

/** Bisheriger Weg aus dem Link („124“); beginnt immer bei R1 und folgt nur gültigen Einträgen. */
export function readPath(code: string, target: 'b' | 'c', cut: ReadonlySet<string> = new Set()): NodeId[] {
  const path: NodeId[] = ['a', 'r1'];
  for (const ch of code) {
    const here = path[path.length - 1]!;
    if (here === target) break;
    const next = hostTable(here as RouterId, cut).get(target)?.next as NodeId | undefined;
    if (!next) break;
    if (next === (ch === '0' ? target : `r${ch}`)) path.push(next);
    else break;
  }
  return path;
}
export const pathCode = (path: readonly NodeId[]): string =>
  path
    .slice(2)
    .map((id) => (id.length === 1 ? '0' : id[1]!))
    .join('');

/** Eigene Tabellen für das Ziel: je Router die nächste Station („241560“, 0 = leer). */
export function parseOwn(s: string): Record<RouterId, RouterId | null> {
  const own = {} as Record<RouterId, RouterId | null>;
  ROUTERS.forEach((r, i) => {
    const next = `r${s[i] ?? '0'}`;
    own[r] = LINES.some((l) => (l.a === r && l.b === next) || (l.b === r && l.a === next)) ? (next as RouterId) : null;
  });
  return own;
}
export const ownCode = (own: Record<RouterId, RouterId | null>): string => {
  const s = ROUTERS.map((r) => own[r]?.[1] ?? '0').join('');
  return s === '000000' ? '' : s;
};
export const linked = (r: RouterId): RouterId[] => LINES.flatMap((l) => (l.a === r ? [l.b as RouterId] : l.b === r ? [l.a as RouterId] : [])).sort();
/** Nächster Wert beim Antippen: Nachbarn der Reihe nach, danach wieder leer. */
export function cycleOwn(own: Record<RouterId, RouterId | null>, r: RouterId): Record<RouterId, RouterId | null> {
  const list: (RouterId | null)[] = [null, ...linked(r)];
  return { ...own, [r]: list[(list.indexOf(own[r]) + 1) % list.length]! };
}

export interface Trace {
  path: NodeId[];
  end: 'an' | 'schleife' | 'leer' | 'gekappt';
}
/** Folgt den eigenen Tabellen bis zum Ziel, bis zu einem leeren Eintrag oder in eine Schleife. */
export function traceOwn(own: Record<RouterId, RouterId | null>, target: 'b' | 'c', from: RouterId = 'r1', cut: ReadonlySet<string> = new Set()): Trace {
  const goal = HOST_AT[target];
  const path: NodeId[] = [from];
  for (;;) {
    const here = path[path.length - 1] as RouterId;
    if (here === goal) return { path: [...path, target], end: 'an' };
    const next = own[here];
    if (!next) return { path, end: 'leer' };
    if (cut.has(LINES.find((l) => (l.a === here && l.b === next) || (l.b === here && l.a === next))!.code)) return { path, end: 'gekappt' };
    if (path.includes(next)) return { path: [...path, next], end: 'schleife' };
    path.push(next);
  }
}
/** Von wie vielen der sechs Router kommt ein Paket an, bei wie vielen auf dem schnellsten Weg? */
export function scoreOwn(own: Record<RouterId, RouterId | null>, target: 'b' | 'c', cut: ReadonlySet<string> = new Set()): { reach: number; best: number } {
  const all = ROUTERS.map((r) => ({ r, t: traceOwn(own, target, r, cut) })).filter((x) => x.t.end === 'an');
  return { reach: all.length, best: all.filter((x) => pathMs(x.t.path) === routeBetween(x.r, target, cut)?.ms).length };
}

/* ------------------------------------------------------------------ */
/* Tabellen aufbauen                                                   */
/* ------------------------------------------------------------------ */

export type BuildCase = 'start' | 'ausfall' | 'zaehlen';
/** Ab diesem Wert gilt ein Ziel beim „Zählen bis unendlich“ als unerreichbar. */
export const INFINITE = 16;
export const CHAIN: NetGraph = {
  nodes: ['r1', 'r2', 'r3'],
  edges: [
    { a: 'r1', b: 'r2', ms: 1 },
    { a: 'r2', b: 'r3', ms: 1 },
  ],
};
const CHAIN_CUT: NetGraph = { nodes: CHAIN.nodes, edges: CHAIN.edges.slice(1) };
/** Gekappte Leitung im Fall „ausfall“: R4–R5. */
export const BUILD_CUT = new Set<string>(['6']);

export const BUILD: Record<BuildCase, readonly RoutingState[]> = (() => {
  const start = vectorRun(routerNet(), vectorStart(routerNet()));
  const chain = vectorRun(CHAIN, vectorStart(CHAIN));
  return {
    start,
    ausfall: vectorRun(routerNet(BUILD_CUT), start[start.length - 1]!, 64),
    zaehlen: vectorRun(CHAIN_CUT, chain[chain.length - 1]!, INFINITE),
  };
})();

/* ------------------------------------------------------------------ */
/* Adresse und Tabelle                                                 */
/* ------------------------------------------------------------------ */

export const PREFIX_TABLE = [
  { net: '10.0.0.0/8', next: 'R2' },
  { net: '10.20.0.0/16', next: 'R3' },
  { net: '10.20.30.0/24', next: 'R4' },
  { net: '192.168.4.0/22', next: 'R5' },
  { net: '0.0.0.0/0', next: 'R1' },
] as const;
export const SAMPLE_IP = '10.20.7.9';
export const matchRow = (ip: string): number =>
  longestMatch(
    ip,
    PREFIX_TABLE.map((r) => r.net),
  );
