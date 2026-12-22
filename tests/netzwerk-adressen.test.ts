import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { defaultValues } from '../src/sim-core/params';
import { decodeState, encodeState } from '../src/sim-core/url-state';
import simulation from '../src/simulations/informatik/netzwerk-adressen';
import {
  addrKind,
  arpSteps,
  bitsOf,
  broadcastInt,
  BROADCAST_MAC,
  compressIpv6,
  DEVICES,
  dhcpLeases,
  diagnose,
  framesCode,
  framesOf,
  fullIpv6,
  hostCount,
  intToIp,
  ipToInt,
  longestCommonPrefix,
  maskText,
  MAX_FRAMES,
  natIn,
  natOut,
  natSteps,
  networkInt,
  parseFrames,
  parseIpv6,
  ping,
  PING_CASES,
  pingSetup,
  pingSteps,
  ROUTER_LAN,
  runSwitch,
  sameNet,
  SERVER_IP,
  subnetOf,
  switchForward,
  testResults,
  clampPrefix,
  type Cause,
  type DevId,
  type Frame,
  type HomeConfig,
} from '../src/simulations/informatik/netzwerk-adressen/model';
import { PRESETS } from '../src/simulations/informatik/netzwerk-adressen/presets';
import { STRINGS } from '../src/simulations/informatik/netzwerk-adressen/strings';
import { checkTask, faultyHome, makeTask, TASK_COUNT } from '../src/simulations/informatik/netzwerk-adressen/tasks';

/* Unabhängige Referenz: rechnet nur mit Bit-Zeichenketten. */
const refBits = (ip: string): string =>
  ip
    .split('.')
    .map((x) => Number(x).toString(2).padStart(8, '0'))
    .join('');
const refText = (bits: string): string => [0, 8, 16, 24].map((i) => parseInt(bits.slice(i, i + 8), 2)).join('.');
const refNet = (ip: string, p: number) => refText(refBits(ip).slice(0, p) + '0'.repeat(32 - p));
const refBc = (ip: string, p: number) => refText(refBits(ip).slice(0, p) + '1'.repeat(32 - p));
const refSame = (a: string, b: string, p: number) => refBits(a).slice(0, p) === refBits(b).slice(0, p);

const rand = seededRandom(12345);
const int = (n: number) => Math.floor(rand() * n);
const randomIp = () => [int(256), int(256), int(256), int(256)].join('.');
/** Paare, die sich oft nur in den letzten Bit unterscheiden. */
const randomPair = (): [string, string] => {
  const a = randomIp();
  if (rand() < 0.3) return [a, randomIp()];
  const bits = refBits(a).split('');
  const from = int(32);
  for (let i = from; i < 32; i++) if (rand() < 0.5) bits[i] = bits[i] === '0' ? '1' : '0';
  return [a, refText(bits.join(''))];
};

describe('IPv4 und Subnetz gegen die Bit-Referenz', () => {
  it('rechnet Netzadresse, Broadcast, Anzahl und „gleiches Netz“ für alle Präfixe 8 bis 30', () => {
    for (let p = 8; p <= 30; p++) {
      expect(hostCount(p)).toBe(parseInt('1'.repeat(32 - p), 2) - 1);
      expect(bitsOf(maskText(p))).toBe('1'.repeat(p) + '0'.repeat(32 - p));
      for (let k = 0; k < 300; k++) {
        const [a, b] = randomPair();
        const n = ipToInt(a)!;
        expect(intToIp(networkInt(n, p))).toBe(refNet(a, p));
        expect(intToIp(broadcastInt(n, p))).toBe(refBc(a, p));
        expect(sameNet(a, b, p)).toBe(refSame(a, b, p));
        const s = subnetOf(a, p)!;
        expect(s.network).toBe(refNet(a, p));
        expect(s.first).toBe(intToIp(ipToInt(s.network)! + 1));
        expect(s.last).toBe(intToIp(ipToInt(s.broadcast)! - 1));
      }
    }
  });
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(subnetOf('192.168.1.77', 26)).toMatchObject({ network: '192.168.1.64', broadcast: '192.168.1.127', hosts: 62 });
    expect(subnetOf('10.20.30.40', 20)).toMatchObject({ network: '10.20.16.0', broadcast: '10.20.31.255', hosts: 4094 });
    expect(sameNet('172.16.5.9', '172.16.9.5', 16)).toBe(true);
    expect(sameNet('172.16.5.9', '172.16.9.5', 24)).toBe(false);
    expect(hostCount(30)).toBe(2);
    expect(hostCount(8)).toBe(16_777_214);
  });
  it('findet das längste gemeinsame Präfix', () => {
    for (let k = 0; k < 500; k++) {
      const [a, b] = randomPair();
      let best: number | null = null;
      for (let p = 8; p <= 30; p++) if (refSame(a, b, p)) best = p;
      expect(longestCommonPrefix(a, b)).toBe(best);
    }
  });
  it('fängt ungültige Eingaben ab', () => {
    for (const s of ['', '1.2.3', '256.1.1.1', '01.2.3.4', 'a.b.c.d', '1.2.3.4.5', '-1.2.3.4']) {
      expect(ipToInt(s)).toBeNull();
      expect(subnetOf(s, 24)).toBeNull();
      expect(sameNet(s, '10.0.0.1', 24)).toBe(false);
      expect(bitsOf(s)).toBe('');
    }
    expect(clampPrefix(-3)).toBe(8);
    expect(clampPrefix(99)).toBe(30);
    expect(clampPrefix('abc')).toBe(24);
  });
  it('erkennt private und Beispieladressen', () => {
    expect(addrKind('172.31.255.1')).toBe('private');
    expect(addrKind('172.32.0.1')).toBe('other');
    expect(addrKind('203.0.113.9')).toBe('doc');
  });
});

/* Referenz für den Switch: Tabelle als Liste der letzten Absender. */
function refSwitch(history: Frame[], f: Frame, ports: number): number[] {
  const seen = [...history, f];
  const at = [...seen].reverse().find((x) => x.src === f.dst)?.inPort;
  const others = Array.from({ length: ports }, (_, i) => i + 1).filter((p) => p !== f.inPort);
  if (f.dst === BROADCAST_MAC || at === undefined) return others;
  return at === f.inPort ? [] : [at];
}

describe('Switch', () => {
  it('lernt und leitet wie die Referenz, über Zufallsfolgen', () => {
    const macs = ['m1', 'm2', 'm3', 'm4', 'm5', BROADCAST_MAC];
    for (let run = 0; run < 400; run++) {
      const ports = 2 + int(5);
      const frames: Frame[] = Array.from({ length: 1 + int(30) }, () => ({ src: macs[int(5)]!, dst: macs[int(6)]!, inPort: 1 + int(ports) }));
      const steps = runSwitch(frames, ports);
      frames.forEach((f, i) => {
        const s = steps[i]!;
        expect(s.out).toEqual(refSwitch(frames.slice(0, i), f, ports));
        expect(s.action).toBe(s.out.length === 0 ? 'drop' : s.out.length === 1 && !(f.dst === BROADCAST_MAC) && s.action === 'unicast' ? 'unicast' : s.action);
        for (const [mac, port] of s.table) expect(port).toBe([...frames.slice(0, i + 1)].reverse().find((x) => x.src === mac)!.inPort);
        expect(s.table.length).toBe(new Set(frames.slice(0, i + 1).map((x) => x.src)).size);
      });
    }
  });
  it('meldet Neu, Umzug und Verwerfen', () => {
    const a = switchForward(new Map(), { src: 'x', dst: 'y', inPort: 1 }, 4);
    expect(a.learned).toBe('new');
    expect(a.action).toBe('flood');
    const b = switchForward(a.table, { src: 'x', dst: 'x', inPort: 2 }, 4);
    expect(b.learned).toBe('moved');
    expect(switchForward(new Map([['y', 1]]), { src: 'x', dst: 'y', inPort: 1 }, 4).action).toBe('drop');
  });
  it('liest Rahmen aus Links robust', () => {
    expect(parseFrames('ACCA')).toEqual([
      ['A', 'C'],
      ['C', 'A'],
    ]);
    expect(parseFrames('AAXZ?!B')).toEqual([]);
    expect(parseFrames('AB'.repeat(20))).toHaveLength(MAX_FRAMES);
    expect(framesCode(parseFrames('abcd'))).toBe('ABCD');
  });
  it('zeigt im Standardbeispiel erst Fluten, dann gezieltes Senden', () => {
    expect(runSwitch(framesOf(parseFrames('ACCABA')), 4).map((s) => s.out)).toEqual([[2, 3, 4], [1], [1]]);
  });
  it('führt ARP in fester Reihenfolge', () => {
    for (const t of ['B', 'C', 'D'] as const) {
      const steps = arpSteps(t);
      expect(steps.map((s) => s.kind)).toEqual(['start', 'ask', 'flood', 'answer', 'learn', 'send']);
      expect(steps[2]!.to).toHaveLength(3);
      expect(steps[3]!.to).toEqual(['A']);
      expect(steps[0]!.cache).toEqual([]);
      expect(steps[5]!.cache[0]![0]).toContain('192.168.1.');
    }
  });
});

const good = (): HomeConfig =>
  Object.fromEntries(DEVICES.map((id, i) => [id, { link: id === 'phone' ? 'wlan' : 'cable', source: 'manual', ip: `192.168.1.${20 + i * 10}`, prefix: 24, gateway: ROUTER_LAN }])) as HomeConfig;

describe('Heimnetz', () => {
  it('meldet bei richtiger Einstellung nichts, mit DHCP ebenso', () => {
    expect(diagnose(good(), true).map((d) => d.cause)).toEqual(['ok', 'ok', 'ok', 'ok']);
    const auto = good();
    for (const id of DEVICES) auto[id].source = 'auto';
    const list = diagnose(auto, true);
    expect(list.every((d) => d.cause === 'ok' && d.internet && d.local)).toBe(true);
    expect(new Set(list.map((d) => d.ip)).size).toBe(4);
  });
  const cases: [Cause, (c: HomeConfig, id: DevId) => void][] = [
    ['notConnected', (c, id) => (c[id].link = 'none')],
    ['invalid', (c, id) => (c[id].ip = '192.168.1.300')],
    ['netAddress', (c, id) => (c[id].ip = '192.168.1.0')],
    ['netAddress', (c, id) => (c[id].ip = '192.168.1.255')],
    ['wrongNet', (c, id) => (c[id].ip = '192.168.2.20')],
    ['wrongNet', (c, id) => (c[id].ip = '10.0.0.20')],
    ['wrongMask', (c, id) => (c[id].prefix = 28)],
    ['wrongGateway', (c, id) => (c[id].gateway = '192.168.1.254')],
    ['wrongGateway', (c, id) => (c[id].gateway = '')],
    ['duplicate', (c, id) => (c[id].ip = ROUTER_LAN)],
  ];
  it('liefert für jeden Fehlerfall bei jedem Gerät genau die richtige Ursache', () => {
    for (const [cause, break_] of cases)
      for (const id of DEVICES) {
        const c = good();
        break_(c, id);
        const list = diagnose(c, true);
        expect(list.find((d) => d.id === id)!.cause, `${cause} ${id}`).toBe(cause);
        expect(list.filter((d) => d.id !== id).map((d) => d.cause)).toEqual(['ok', 'ok', 'ok']);
      }
  });
  it('meldet bei doppelten Adressen beide Beteiligten', () => {
    const c = good();
    c.tv.ip = c.laptop.ip;
    const list = diagnose(c, true);
    expect(list.map((d) => d.cause)).toEqual(['duplicate', 'ok', 'ok', 'duplicate']);
    expect(list[0]!.clash).toEqual(['tv']);
  });
  it('kennt Handy ohne Kabelbuchse und DHCP aus', () => {
    const c = good();
    c.phone.link = 'cable';
    expect(diagnose(c, true)[1]!.cause).toBe('noPort');
    const auto = good();
    for (const id of DEVICES) auto[id].source = 'auto';
    expect(dhcpLeases(auto, false)).toEqual({});
    expect(diagnose(auto, false).map((d) => d.cause)).toEqual(['noAddress', 'noAddress', 'noAddress', 'noAddress']);
  });
  it('gibt per DHCP keine bereits von Hand vergebene Adresse heraus', () => {
    const c = good();
    c.laptop.ip = '192.168.1.100';
    c.phone.source = 'auto';
    expect(dhcpLeases(c, true).phone).toBe('192.168.1.101');
    expect(diagnose(c, true)[1]!.cause).toBe('ok');
  });
  it('sagt, was noch erreichbar ist', () => {
    const c = good();
    c.laptop.gateway = '192.168.1.2';
    expect(diagnose(c, true)[0]).toMatchObject({ local: true, internet: false });
    c.laptop = { ...c.laptop, gateway: ROUTER_LAN, ip: '192.168.1.200', prefix: 25 };
    expect(diagnose(c, true)[0]).toMatchObject({ cause: 'wrongMask', internet: false });
  });
});

describe('Ping', () => {
  it('liefert je Fall das erwartete Ergebnis', () => {
    const want = { ok: null, far: null, off: 'noArp', firewall: 'silent', net: 'noGateway', gateway: 'noGateway' } as const;
    for (const c of PING_CASES) {
      const s = pingSetup(c);
      const r = ping(s, s.target);
      expect(r.fail, c).toBe(want[c]);
      expect(r.ok).toBe(want[c] === null);
      // Erfolg heißt: Hin- und Rückweg zwischen Sender und Ziel
      if (r.ok) {
        expect(r.back[0]).toBe(r.go[r.go.length - 1]);
        expect(r.back[r.back.length - 1]).toBe('pc');
      } else expect(r.back).toEqual([]);
      const steps = pingSteps(c);
      expect(steps[steps.length - 1]!.dir).toBe('done');
    }
  });
  it('grenzt den Fehler mit den drei Testpings ein', () => {
    const t = (c: (typeof PING_CASES)[number]) => testResults(c).map((x) => x.ok);
    expect(t('ok')).toEqual([true, true, true]);
    expect(t('off')).toEqual([true, true, true]);
    expect(t('firewall')).toEqual([true, true, true]);
    expect(t('net')).toEqual([true, false, false]);
    expect(t('gateway')).toEqual([true, true, false]);
  });
  it('braucht für den Rückweg passende Einstellungen am Ziel', () => {
    const s = pingSetup('ok');
    s.printer.prefix = 30;
    s.printer.ip = '192.168.1.30';
    expect(ping(s, s.printer.ip).fail).toBe('noReturn');
    expect(ping(pingSetup('far'), SERVER_IP).go).toEqual(['pc', 'switch', 'router', 'net', 'server']);
  });
});

describe('NAT und IPv6', () => {
  it('vergibt je Verbindung einen eigenen öffentlichen Port', () => {
    let t = natOut([], '192.168.1.20', 50001).table;
    t = natOut(t, '192.168.1.21', 50001).table;
    t = natOut(t, '192.168.1.20', 50001).table;
    expect(t).toHaveLength(2);
    expect(new Set(t.map((e) => e.publicPort)).size).toBe(2);
    expect(natIn(t, 40002)!.inside).toBe('192.168.1.21');
    expect(natIn(t, 44000)).toBeNull();
    const steps = natSteps();
    expect(steps[0]!.table).toEqual([]);
    expect(steps[steps.length - 1]!.kind).toBe('blocked');
    expect(steps[steps.length - 1]!.table).toHaveLength(2);
  });
  it('kürzt IPv6 nach den Regeln', () => {
    const short = (s: string) => compressIpv6(parseIpv6(s)!);
    expect(short('2001:0db8:0000:0000:0000:ff00:0042:8329')).toBe('2001:db8::ff00:42:8329');
    expect(short('2001:db8:0:0:1:0:0:1')).toBe('2001:db8::1:0:0:1');
    expect(short('2001:db8:0:1:1:1:1:1')).toBe('2001:db8:0:1:1:1:1:1');
    expect(short('::')).toBe('::');
    expect(short('2001:db8::')).toBe('2001:db8::');
    expect(short('0:0:0:0:0:0:0:1')).toBe('::1');
    for (let k = 0; k < 300; k++) {
      const g = Array.from({ length: 8 }, () => (rand() < 0.55 ? 0 : int(65536)));
      expect(parseIpv6(compressIpv6(g))).toEqual(g);
      expect(parseIpv6(fullIpv6(g))).toEqual(g);
    }
    for (const bad of ['', '1:2:3', '::1::2', '2001:db8:0:0:0:0:0:0:1', 'g::1', '12345::', '1:2:3:4:5:6:7::8']) expect(parseIpv6(bad)).toBeNull();
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('hat 12 Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(all.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    expect(all.filter((t) => t.level === 'advanced').length).toBeGreaterThan(400);
  });
  it('nimmt für jede Nummer die Lösung an und lehnt anderes ab', () => {
    for (const t of all) {
      if (t.options) {
        expect(checkTask(t, String(t.answer + 1)), `${t.n}`).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(checkTask(t, String(t.answer)), `${t.n}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
    }
  });
  it('hat keine doppelten Antworten und passende Lösungstexte', () => {
    for (const t of all) {
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
      }
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l].length).toBeGreaterThan(10);
        expect(t.solution[l].length).toBeGreaterThan(10);
        expect(t.solution[l]).not.toMatch(/undefined|NaN|\.\s\(|\.\./);
      }
    }
  });
  it('rechnet die Subnetzaufgaben nach', () => {
    for (const t of all) {
      const q = t.question.de;
      const m = /^(\d+\.\d+\.\d+\.\d+)\/(\d+): Wie lautet die (Netz|Broadcast)/.exec(q);
      if (m) {
        const want = m[3] === 'Netz' ? refNet(m[1]!, Number(m[2])) : refBc(m[1]!, Number(m[2]));
        expect(t.options![t.answer]!.de, q).toBe(want);
        expect(t.solution.de).toContain(want);
      }
      const same = /^A hat (\S+), B hat (\S+), beide mit \/(\d+)\./.exec(q);
      if (same) {
        expect(t.options![t.answer]!.de.includes('direkt an B'), q).toBe(refSame(same[1]!, same[2]!, Number(same[3])));
        for (const ip of [same[1]!, same[2]!]) expect(addrKind(ip)).toBe('private');
      }
      const longest = /^A = (\S+), B = (\S+)\. Welches/.exec(q);
      if (longest) {
        expect(refSame(longest[1]!, longest[2]!, t.answer)).toBe(true);
        expect(refSame(longest[1]!, longest[2]!, t.answer + 1)).toBe(false);
        for (const ip of [longest[1]!, longest[2]!]) expect(addrKind(ip)).toBe('private');
      }
      const count = /hat (?:die Maske )?\/?(\d+)?.*Geräteadressen|mit \/(\d+) \(Maske/.exec(q);
      if (count && !t.options) {
        const p = Number(/\/(\d+)/.exec(q)![1]);
        expect(t.answer).toBe(2 ** (32 - p) - 2);
      }
    }
  });
  it('lässt in der Heimnetz-Aufgabe genau die genannte Ursache auftreten', () => {
    const r = seededRandom(7);
    for (const cause of ['duplicate', 'wrongNet', 'wrongGateway', 'netAddress'] as const)
      for (const id of DEVICES)
        for (let k = 0; k < 20; k++) {
          const list = diagnose(faultyHome(cause, id, r), true);
          expect(list.find((d) => d.id === id)!.cause).toBe(cause);
          const others = list.filter((d) => d.id !== id && d.cause !== 'ok');
          expect(others.every((d) => cause === 'duplicate' && d.cause === 'duplicate' && d.clash.includes(id))).toBe(true);
        }
  });
});

describe('Texte und Beispiele', () => {
  it('hat in beiden Sprachen dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const s of Object.values(STRINGS.de)) expect(s).not.toMatch(/undefined/);
  });
  it('setzt die Beispiele, die zu ihrem Namen passen', () => {
    const by = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, unknown>;
    const cfg = (v: Record<string, unknown>): HomeConfig =>
      Object.fromEntries(DEVICES.map((id, i) => [id, { link: v[`v${i + 1}`], source: v[`q${i + 1}`], ip: v[`a${i + 1}`], prefix: v[`n${i + 1}`], gateway: v[`g${i + 1}`] }])) as HomeConfig;
    const causes = (id: string) => diagnose(cfg(by(id)), Boolean(by(id).dc)).map((d) => d.cause);
    expect(causes('home-ok')).toEqual(['ok', 'ok', 'ok', 'ok']);
    expect(causes('home-double')).toEqual(['duplicate', 'ok', 'duplicate', 'ok']);
    expect(causes('home-net')).toEqual(['ok', 'ok', 'ok', 'wrongNet']);
    expect(causes('home-gw')).toEqual(['wrongGateway', 'ok', 'ok', 'ok']);
    expect(causes('home-nodhcp')).toEqual(['noAddress', 'noAddress', 'noAddress', 'noAddress']);
    expect(causes('home-off')).toEqual(['notConnected', 'notConnected', 'notConnected', 'notConnected']);
    const sub = (id: string) => sameNet(String(by(id).ip), String(by(id).ib), Number(by(id).pf));
    expect([sub('sub-24'), sub('sub-26'), sub('sub-16')]).toEqual([true, false, true]);
    expect(sub('sub-20')).toBe(false);
  });
});

describe('Beispiele und geteilte Links', () => {
  const defs = simulation.params;
  it('jeder Beispielwert kommt über den Link wieder an', () => {
    for (const preset of PRESETS) {
      const values = { ...defaultValues(defs), ...(preset.values as Record<string, unknown>) } as ReturnType<typeof defaultValues>;
      const back = decodeState(defs, encodeState(defs, values)).values;
      // Werte anderer Ansichten dürfen auf den Standard zurückfallen, die gesetzten nicht
      for (const key of Object.keys(preset.values as object)) expect(back[key], `${preset.id}: ${key}`).toEqual(values[key]);
    }
  });
  it('Einstellungen nicht gewählter Geräte bleiben im Link', () => {
    const values = { ...defaultValues(defs), ge: '1', v3: 'none', q4: 'manual', a4: '192.168.2.40', n4: 16, g4: '' };
    const back = decodeState(defs, encodeState(defs, values)).values;
    for (const key of ['v3', 'q4', 'a4', 'n4', 'g4']) expect(back[key], key).toEqual(values[key as keyof typeof values]);
  });
});
