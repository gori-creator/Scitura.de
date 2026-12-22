/**
 * Tests des Netz-Bausteins (src/sim-core/info/net): schnellster Weg, Webadressen,
 * IPv4-Adressen, Gerätesymbole.
 */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { formatIpv4, hostParts, isPrivateIpv4, neighbours, parseIpv4, shortestRoute, splitUrl, type UrlParts } from '../src/sim-core/info';
import { bruteRoute } from './netz-wege';

describe('Schnellster Weg', () => {
  it('stimmt in 200 zufälligen Netzen mit dem Durchprobieren aller Wege überein', () => {
    const rand = seededRandom(4711);
    for (let k = 0; k < 200; k++) {
      const n = 3 + Math.floor(rand() * 5);
      const nodes = Array.from({ length: n }, (_, i) => `k${i}`);
      const edges = nodes.flatMap((a, i) => nodes.slice(i + 1).flatMap((b) => (rand() < 0.5 ? [{ a, b, ms: 1 + Math.floor(rand() * 20) }] : [])));
      const g = { nodes, edges };
      const off = new Set(nodes.slice(1, -1).filter(() => rand() < 0.2));
      const r = shortestRoute(g, 'k0', nodes[n - 1]!, off);
      expect(r?.ms ?? null).toBe(bruteRoute(g, 'k0', nodes[n - 1]!, off));
      if (!r) continue;
      // Der gemeldete Weg besteht aus echten Leitungen, und ihre Summe stimmt
      let sum = 0;
      for (let i = 1; i < r.path.length; i++) sum += neighbours(g, r.path[i - 1]!, off).find((q) => q.id === r.path[i])!.ms;
      expect(sum).toBe(r.ms);
      expect(r.path.some((id) => off.has(id))).toBe(false);
    }
  });
  it('Randfälle: gleicher Start und Ziel, unbekannte und ausgefallene Geräte', () => {
    const g = { nodes: ['a', 'b', 'c'], edges: [{ a: 'a', b: 'b', ms: 3 }] };
    expect(shortestRoute(g, 'a', 'a')).toEqual({ path: ['a'], ms: 0 });
    expect(shortestRoute(g, 'a', 'c')).toBeNull();
    expect(shortestRoute(g, 'a', 'x')).toBeNull();
    expect(shortestRoute(g, 'a', 'b', new Set(['b']))).toBeNull();
    expect(shortestRoute(g, 'a', 'b', new Set(['a']))).toBeNull();
  });
});

describe('Webadressen', () => {
  const GOOD = [
    'https://www.schule.example',
    'https://www.schule.example/',
    'http://zoo.example/tiere/elefant.html',
    'https://www.schule.example:8443/klassen/7b.html?tag=montag#mittag',
    'https://a.b.c.radio.test/?a=1&b=2',
    'https://zoo.example?seite=3',
    'https://zoo.example#unten',
    'http://192.168.0.1:8080/start',
    'https://zoo.example/a?b=c/d?e#f?g#h',
    'HTTPS://WWW.Zoo.Example/Pfad',
  ];
  it('stimmt mit der Zerlegung des Browsers überein', () => {
    for (const s of GOOD) {
      const u = splitUrl(s) as UrlParts;
      const w = new URL(s);
      expect(u, s).not.toHaveProperty('error');
      expect(`${u.scheme}:`, s).toBe(w.protocol);
      expect(u.host, s).toBe(w.hostname);
      expect(u.path || '/', s).toBe(w.pathname);
      expect(u.query, s).toBe(w.search);
      expect(u.hash, s).toBe(w.hash);
      expect(u.port, s).toBe(w.port ? Number(w.port) : w.protocol === 'http:' ? 80 : 443);
    }
  });
  it('die Abschnitte ergeben zusammen genau die Eingabe', () => {
    for (const s of GOOD) expect((splitUrl(`  ${s} `) as UrlParts).segments.map((x) => x.text).join('')).toBe(s);
  });
  it('nennt den Grund, wenn etwas nicht stimmt', () => {
    const cases: [string, string][] = [
      ['', 'empty'],
      ['   ', 'empty'],
      ['https://meine schule.example', 'space'],
      ['www.schule.example', 'noScheme'],
      ['https:/zoo.example', 'noScheme'],
      ['ftp://zoo.example', 'badScheme'],
      ['https://', 'noHost'],
      ['https:///start', 'noHost'],
      ['https://zoo..example', 'badHost'],
      ['https://-zoo.example', 'badHost'],
      ['https://zoo_1.example', 'badHost'],
      ['https://300.1.1.1', 'badHost'],
      ['https://schule.example@gewinn.test', 'user'],
      ['https://zoo.example:', 'badPort'],
      ['https://zoo.example:0', 'badPort'],
      ['https://zoo.example:70000', 'badPort'],
      ['https://zoo.example:abc', 'badPort'],
    ];
    for (const [s, error] of cases) expect(splitUrl(s), s).toEqual({ error });
  });
  it('Name von rechts gelesen', () => {
    expect(hostParts('www.schule.example.gewinn.test')).toEqual({ tld: 'test', domain: 'gewinn.test', sub: 'www.schule.example' });
    expect(hostParts('zoo.example')).toEqual({ tld: 'example', domain: 'zoo.example', sub: '' });
    expect(hostParts('localhost')).toBeNull();
    expect(hostParts('192.168.0.1')).toBeNull();
  });
});

describe('IPv4-Adressen', () => {
  it('nur vier Zahlen von 0 bis 255 ohne führende Nullen', () => {
    for (const s of ['0.0.0.0', '192.168.0.11', '255.255.255.255']) expect(formatIpv4(parseIpv4(s)!)).toBe(s);
    for (const s of ['', '1.2.3', '1.2.3.4.5', '256.1.1.1', '1.2.3.-4', '01.2.3.4', 'a.b.c.d', '1.2.3.', '1.2.3.4x']) expect(parseIpv4(s), s).toBeNull();
  });
  it('private Bereiche mit ihren Grenzen', () => {
    for (const s of ['10.0.0.0', '10.255.255.255', '172.16.0.0', '172.31.255.255', '192.168.0.0', '192.168.255.255']) expect(isPrivateIpv4(s), s).toBe(true);
    for (const s of ['9.255.255.255', '11.0.0.0', '172.15.255.255', '172.32.0.0', '192.167.255.255', '192.169.0.0', '203.0.113.10', 'x']) expect(isPrivateIpv4(s), s).toBe(false);
  });
});
