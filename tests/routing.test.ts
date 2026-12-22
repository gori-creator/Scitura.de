import { describe, expect, it } from 'vitest';
import { inPrefix, longestMatch, routingTable, shortestRoute, vectorRound } from '../src/sim-core/info';
import {
  arrived,
  BUILD,
  BUILD_CUT,
  changedRouters,
  cutCode,
  cycleOwn,
  FAST,
  fullNet,
  HOST_AT,
  hostTable,
  INFINITE,
  LINES,
  linked,
  MAX_PACKETS,
  ownCode,
  packetRun,
  parseCut,
  parseOwn,
  pathCode,
  pathMs,
  PREFIX_TABLE,
  readPath,
  routeBetween,
  ROUTERS,
  routerNet,
  SAMPLE_TEXT,
  scoreOwn,
  splitMessage,
  traceOwn,
  wayOf,
  type NodeId,
  type RouterId,
} from '../src/simulations/informatik/routing/model';
import { PRESETS } from '../src/simulations/informatik/routing/presets';
import { buildSteps } from '../src/simulations/informatik/routing/scene-build';
import { STRINGS } from '../src/simulations/informatik/routing/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/routing/tasks';
import { bruteRoute } from './netz-wege';

const CODES = LINES.map((l) => l.code as string);
const cuts1 = CODES.map((c) => new Set([c]));

describe('Netz und Wege', () => {
  it('findet in allen 512 Ausfällen den schnellsten Weg (Vergleich mit Durchprobieren)', () => {
    for (let m = 0; m < 512; m++) {
      const cut = new Set(CODES.filter((_, i) => (m >> i) & 1));
      for (const z of ['b', 'c'] as const) {
        const r = routeBetween('a', z, cut);
        expect(r?.ms ?? null).toBe(bruteRoute(fullNet(cut), 'a', z, new Set()));
        if (r) expect(pathMs(r.path as NodeId[])).toBe(r.ms);
      }
    }
  });
  it('hat bei höchstens einer gekappten Leitung genau einen schnellsten Weg zwischen allen Geräten', () => {
    const count = (cut: ReadonlySet<string>, from: string, to: string): number => {
      const g = fullNet(cut);
      const best = shortestRoute(g, from, to)!.ms;
      let n = 0;
      const go = (path: string[], ms: number) => {
        const here = path[path.length - 1]!;
        if (ms > best) return;
        if (here === to) {
          n++;
          return;
        }
        for (const e of g.edges) {
          const next = e.a === here ? e.b : e.b === here ? e.a : null;
          if (next && !path.includes(next)) go([...path, next], ms + e.ms);
        }
      };
      go([from], 0);
      return n;
    };
    const ids = fullNet().nodes;
    for (const cut of [new Set<string>(), ...cuts1]) for (const a of ids) for (const b of ids) if (a < b) expect(count(cut, a, b)).toBe(1);
  });
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(routeBetween('a', 'b')).toEqual({ path: [...FAST], ms: 9 });
    expect(routeBetween('a', 'b', new Set(['6']))).toEqual({ path: ['a', 'r1', 'r2', 'r4', 'r6', 'b'], ms: 10 });
    expect(pathMs(['a', 'r1', 'r3', 'r6', 'b'])).toBe(12);
    expect(routeBetween('a', 'b', parseCut('3458'))).toBeNull();
  });
  it('erkennt, welche Router umlernen müssen', () => {
    expect(changedRouters(new Set())).toEqual([]);
    expect(changedRouters(new Set(['5']))).toEqual([]);
    expect(changedRouters(new Set(['7']))).toEqual([]);
    expect(changedRouters(new Set(['6']))).toEqual(['r2', 'r3', 'r4', 'r5', 'r6']);
  });
  it('liest und schreibt gekappte Leitungen im Link', () => {
    expect(cutCode(parseCut('9x1 6'))).toBe('169');
    expect(cutCode(parseCut(''))).toBe('');
  });
});

describe('Nachricht in Paketen', () => {
  it('zerlegt verlustfrei', () => {
    for (const s of ['Hallo', 'Grüße aus Köln', '👍 ok', SAMPLE_TEXT.de]) for (let k = 3; k <= 9; k++) expect(splitMessage(s, k).join('')).toBe(s);
    expect(splitMessage('x'.repeat(27), 3)).toHaveLength(MAX_PACKETS);
    expect(splitMessage(SAMPLE_TEXT.de, 3)).toHaveLength(6);
    expect(splitMessage(SAMPLE_TEXT.en, 3)).toHaveLength(6);
  });
  it('benutzt nur vorhandene Leitungen', () => {
    for (const w of ['ein', 'viele'] as const) for (let i = 1; i <= 9; i++) expect(pathMs(wayOf(i, w))).toBeGreaterThan(0);
  });
  it('überholt nur bei verschiedenen Wegen', () => {
    expect(arrived(packetRun(6, 'ein', 0).events)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(arrived(packetRun(6, 'viele', 0).events)).toEqual([2, 1, 3, 5, 4, 6]);
  });
  it('bringt jedes Paket genau einmal an, auch nach einem Verlust', () => {
    for (const w of ['ein', 'viele'] as const)
      for (let n = 1; n <= 9; n++)
        for (let lost = 0; lost <= 9; lost++) {
          const { events, trips } = packetRun(n, w, lost);
          expect([...arrived(events)].sort()).toEqual(Array.from({ length: n }, (_, i) => i + 1));
          for (let i = 1; i < events.length; i++) expect(events[i]!.t).toBeGreaterThanOrEqual(events[i - 1]!.t);
          expect(events[events.length - 1]!.kind).toBe('fertig');
          for (const t of trips) expect(t.end - t.start).toBe(pathMs(t.path));
          // Das neu geschickte Paket kommt als letztes an
          if (lost && lost <= n) expect(arrived(events).at(-1)).toBe(lost);
        }
  });
});

describe('Routingtabellen', () => {
  it('führen von jedem Router auf dem schnellsten Weg zum Ziel', () => {
    for (const cut of [new Set<string>(), ...cuts1])
      for (const r of ROUTERS)
        for (const h of ['a', 'b', 'c'] as const) {
          const path: string[] = [r];
          while (path[path.length - 1] !== h) path.push(hostTable(path[path.length - 1] as RouterId, cut).get(h)!.next!);
          expect(pathMs(path)).toBe(hostTable(r, cut).get(h)!.cost);
        }
  });
  it('beim Lesen zählen nur richtige Stationen', () => {
    expect(readPath('24560', 'b')).toEqual([...FAST]);
    expect(readPath('3', 'b')).toEqual(['a', 'r1']);
    expect(readPath('2x4', 'b')).toEqual(['a', 'r1', 'r2']);
    expect(pathCode(FAST)).toBe('24560');
    expect(readPath('2', 'b', parseCut('12'))).toEqual(['a', 'r1']);
  });
  it('eigene Tabellen: nur Nachbarn sind erlaubt, Antippen geht reihum', () => {
    expect(ownCode(parseOwn('246560'))).toBe('246560');
    expect(ownCode(parseOwn('666666'))).toBe('006660');
    expect(ownCode(parseOwn(''))).toBe('');
    for (const r of ROUTERS) {
      let own = parseOwn('');
      const seen: (string | null)[] = [];
      for (let i = 0; i <= linked(r).length; i++) {
        own = cycleOwn(own, r);
        seen.push(own[r]);
      }
      expect(seen).toEqual([...linked(r), null]);
    }
  });
  it('erkennt Ankunft, Schleife, leere Einträge und gekappte Leitungen', () => {
    expect(traceOwn(parseOwn('246560'), 'b').end).toBe('an');
    expect(scoreOwn(parseOwn('246560'), 'b')).toEqual({ reach: 6, best: 6 });
    expect(traceOwn(parseOwn('241360'), 'b')).toEqual({ path: ['r1', 'r2', 'r4', 'r3', 'r1'], end: 'schleife' });
    expect(traceOwn(parseOwn('2'), 'b')).toEqual({ path: ['r1', 'r2'], end: 'leer' });
    expect(traceOwn(parseOwn('246560'), 'b', 'r1', parseCut('6')).end).toBe('gekappt');
    expect(scoreOwn(parseOwn(''), 'c')).toEqual({ reach: 1, best: 1 });
  });
  it('die richtige Lösung gibt es für beide Ziele und jede einzelne gekappte Leitung', () => {
    for (const z of ['b', 'c'] as const)
      for (const cut of [new Set<string>(), ...cuts1]) {
        const code = ROUTERS.map((r) => (r === HOST_AT[z] ? '0' : hostTable(r, cut).get(z)!.next![1])).join('');
        expect(scoreOwn(parseOwn(code), z, cut)).toEqual({ reach: 6, best: 6 });
      }
  });
});

describe('Tabellen aufbauen', () => {
  it('endet bei den schnellsten Wegen', () => {
    for (const [k, cut] of [
      ['start', new Set<string>()],
      ['ausfall', BUILD_CUT],
    ] as const) {
      const last = BUILD[k][BUILD[k].length - 1]!;
      const g = routerNet(cut);
      for (const r of ROUTERS) for (const z of ROUTERS) expect(last.get(r)!.get(z)!.cost).toBe(routingTable(g, r).get(z)!.cost);
      expect(vectorRound(g, last)).toEqual(last);
    }
  });
  it('lernt nur von Nachbarn: nach Runde n höchstens n + 1 Leitungen weit', () => {
    const g = routerNet();
    const hops = new Map<string, number>();
    for (const a of ROUTERS) for (const b of ROUTERS) hops.set(a + b, shortestRoute({ nodes: g.nodes, edges: g.edges.map((e) => ({ ...e, ms: 1 })) }, a, b)!.ms);
    BUILD.start.forEach((st, n) => {
      for (const a of ROUTERS) for (const b of ROUTERS) expect(st.get(a)!.has(b)).toBe(hops.get(a + b)! <= n + 1);
    });
  });
  it('zählt bis unendlich und streicht dann das Ziel', () => {
    const list = BUILD.zaehlen;
    expect(list.slice(0, 5).map((s) => [s.get('r2')!.get('r1')?.cost, s.get('r3')!.get('r1')?.cost])).toEqual([
      [1, 2],
      [3, 2],
      [3, 4],
      [5, 4],
      [5, 6],
    ]);
    for (const s of list) for (const t of s.values()) for (const e of t.values()) expect(e.cost).toBeLessThan(INFINITE);
    expect(list.at(-1)!.get('r2')!.has('r1')).toBe(false);
    expect(list.at(-1)!.get('r3')!.has('r1')).toBe(false);
  });
});

describe('Präfixe', () => {
  const num = (ip: string) => ip.split('.').reduce((s, x) => s * 256 + Number(x), 0);
  const plain = (ip: string, net: string) => {
    const [a, l] = net.split('/');
    const size = 2 ** (32 - Number(l));
    return Math.floor(num(ip) / size) === Math.floor(num(a!) / size);
  };
  it('stimmen mit der Rechnung in ganzen Zahlen überein', () => {
    for (const ip of ['10.20.30.40', '10.20.7.9', '10.21.0.1', '192.168.3.255', '192.168.4.0', '192.168.7.255', '192.168.8.0', '172.16.0.1', '0.0.0.0', '255.255.255.255']) {
      for (const r of PREFIX_TABLE) expect(inPrefix(ip, r.net)).toBe(plain(ip, r.net));
      const fits = PREFIX_TABLE.filter((r) => plain(ip, r.net)).sort((a, b) => Number(b.net.split('/')[1]) - Number(a.net.split('/')[1]));
      expect(
        PREFIX_TABLE[
          longestMatch(
            ip,
            PREFIX_TABLE.map((r) => r.net),
          )
        ],
      ).toBe(fits[0]);
    }
  });
  it('weisen Unsinn ab', () => {
    expect(longestMatch('300.1.1.1', ['0.0.0.0/0'])).toBe(-1);
    expect(inPrefix('10.0.0.1', '10.0.0.0/33')).toBe(false);
    expect(inPrefix('10.0.0.1', '10.0.0.0')).toBe(false);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 360 }, (_, i) => makeTask(i + 1));
  it('sind reproduzierbar, eindeutig und auf zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const l of ['de', 'en'] as const) {
        expect(`${t.question[l]}${t.solution[l]}`).not.toMatch(/undefined|NaN|null/);
        if (t.options) {
          expect(t.options).toHaveLength(3);
          expect(new Set(t.options.map((o) => o[l])).size).toBe(3);
        }
      }
      const right = t.options ? t.answer + 1 : t.answer;
      expect(checkTask(t, String(right))).toBe('ok');
      expect(checkTask(t, String(t.options ? (right % 3) + 1 : right + 1))).toBe('wrong');
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  it('Zahlenaufgaben stimmen mit einer eigenen Rechnung aus dem Text überein', () => {
    const nums = (s: string) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));
    for (const t of all) {
      const n = nums(t.question.de);
      if (t.kind === 1) expect(t.answer).toBe(Math.ceil(n[0]! / n[1]!));
      if (t.kind === 12) expect(t.answer).toBe(n[0]! + (n[0]! / n[1]!) * n[2]!);
      if (t.kind === 10) {
        const lines = t.question.de.split('\n').slice(1, 4).map(nums);
        expect(t.answer).toBe(Math.min(...lines.map((x) => x[1]! + x[2]!)));
      }
      if (t.kind === 7) expect(t.answer).toBe(bruteRoute(fullNet(new Set([t.map!])), 'a', t.question.de.includes('nach B') ? 'b' : 'c', new Set()));
      if (t.kind === 8) {
        const [gap, , , , p1, , p2, , p3] = n;
        const ends = [p1!, gap! + p2!, 2 * gap! + p3!];
        expect(new Set(ends).size).toBe(3);
        expect(t.options![t.answer]!.de).toBe([1, 2, 3].sort((a, b) => ends[a - 1]! - ends[b - 1]!).join(', '));
      }
    }
  });
  it('kommen bei der Schleifen-Aufgabe mit und ohne Schleife vor', () => {
    const nine = all.filter((t) => t.kind === 9).map((t) => t.options![t.answer]!.de);
    expect(nine.some((s) => s.startsWith('Es kreist'))).toBe(true);
    expect(nine.some((s) => s.startsWith('Es kommt'))).toBe(true);
  });
});

describe('Texte und Voreinstellungen', () => {
  it('haben dieselben Schlüssel und Platzhalter in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) {
      const ph = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
      expect(ph(STRINGS.en[k]), k).toEqual(ph(STRINGS.de[k]));
    }
  });
  it('sind mindestens acht und enthalten gültige Schritte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const k of ['start', 'ausfall', 'zaehlen'] as const) expect(buildSteps(k)).toBeGreaterThan(3);
  });
});
