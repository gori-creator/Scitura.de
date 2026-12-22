/** Netz-Baustein: Routingtabellen, Austausch mit den Nachbarn und Präfixe in Zufallsnetzen. */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { changedEntries, commonBits, inPrefix, ipv4Bits, longestMatch, neighbours, parsePrefix, routingTable, shortestRoute, vectorRound, vectorRun, vectorStart, type NetGraph } from '../src/sim-core/info';
import { bruteRoute } from './netz-wege';

/** Zufallsnetz mit 3 bis 7 Geräten; nicht immer zusammenhängend. */
function randomNet(seed: number): NetGraph {
  const rand = seededRandom(seed * 101 + 7);
  const nodes = Array.from({ length: 3 + Math.floor(rand() * 5) }, (_, i) => `n${i}`);
  const edges = nodes.flatMap((a, i) => nodes.slice(i + 1).flatMap((b) => (rand() < 0.45 ? [{ a, b, ms: 1 + Math.floor(rand() * 9) }] : [])));
  return { nodes, edges };
}
const NETS = Array.from({ length: 120 }, (_, i) => randomNet(i + 1));

describe('Routingtabellen', () => {
  it('nennen einen Nachbarn und die kleinste Summe (Vergleich mit Durchprobieren)', () => {
    for (const g of NETS)
      for (const a of g.nodes) {
        const t = routingTable(g, a);
        for (const z of g.nodes) {
          expect(t.get(z)?.cost ?? null).toBe(bruteRoute(g, a, z, new Set()));
          const e = t.get(z);
          if (!e || z === a) continue;
          const n = neighbours(g, a).find((x) => x.id === e.next)!;
          expect(n.ms + routingTable(g, n.id).get(z)!.cost).toBe(e.cost);
        }
        expect(t.get(a)).toEqual({ next: null, cost: 0 });
      }
  });
  it('enthalten nur die gewünschten Ziele', () => {
    const g = NETS[0]!;
    expect([...routingTable(g, g.nodes[0]!, [g.nodes[0]!]).keys()]).toEqual([g.nodes[0]]);
  });
});

describe('Austausch mit den Nachbarn', () => {
  it('kommt in jedem Netz zur Ruhe und findet dieselben Entfernungen', () => {
    for (const g of NETS) {
      const run = vectorRun(g, vectorStart(g));
      const last = run.at(-1)!;
      // Höchstens so viele Runden, wie ein Weg Leitungen haben kann
      expect(run.length).toBeLessThanOrEqual(g.nodes.length);
      for (const a of g.nodes) for (const z of g.nodes) expect(last.get(a)!.get(z)?.cost).toBe(shortestRoute(g, a, z)?.ms);
      expect(changedEntries(last, vectorRound(g, last))).toEqual([]);
    }
  });
  it('lässt den alten Stand unverändert und meldet geänderte und gelöschte Einträge', () => {
    const g: NetGraph = { nodes: ['a', 'b'], edges: [{ a: 'a', b: 'b', ms: 4 }] };
    const start = vectorStart(g);
    const gone = vectorRound({ nodes: g.nodes, edges: [] }, start);
    expect(changedEntries(start, gone).sort()).toEqual(['a>b', 'b>a']);
    expect(start.get('a')!.get('b')).toEqual({ next: 'b', cost: 4 });
    expect(gone.get('a')!.has('b')).toBe(false);
  });
  it('streicht Ziele ab der Grenze', () => {
    const g: NetGraph = { nodes: ['a', 'b'], edges: [{ a: 'a', b: 'b', ms: 4 }] };
    expect(vectorRound(g, vectorStart(g), 4).get('a')!.has('b')).toBe(false);
    expect(vectorRound(g, vectorStart(g), 5).get('a')!.get('b')!.cost).toBe(4);
  });
});

describe('Präfixe', () => {
  it('zerlegt gültige und lehnt ungültige Schreibweisen ab', () => {
    expect(ipv4Bits('192.168.5.7')).toBe('11000000101010000000010100000111');
    expect(parsePrefix('10.0.0.0/8')).toEqual({ bits: `00001010${'0'.repeat(24)}`, length: 8 });
    for (const s of ['10.0.0.0', '10.0.0.0/', '10.0.0.0/33', '10.0.0/8', '10.0.0.0/8/9', '10.0.0.0/-1', '']) expect(parsePrefix(s)).toBeNull();
    expect(ipv4Bits('10.0.0.256')).toBeNull();
  });
  it('zählt gemeinsame Bits und wählt das längste passende Präfix, unabhängig von der Reihenfolge', () => {
    expect(commonBits(ipv4Bits('192.168.4.0')!, ipv4Bits('192.168.5.7')!)).toBe(23);
    expect(commonBits(ipv4Bits('1.2.3.4')!, ipv4Bits('1.2.3.4')!)).toBe(32);
    const nets = ['0.0.0.0/0', '192.168.4.0/22', '192.168.0.0/16', '192.168.4.0/24'];
    for (const list of [nets, [...nets].reverse()]) expect(list[longestMatch('192.168.5.7', list)]).toBe('192.168.4.0/22');
    expect(inPrefix('192.168.5.7', '192.168.4.0/24')).toBe(false);
    expect(longestMatch('10.0.0.1', nets.slice(1))).toBe(-1);
  });
});
