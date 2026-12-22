/**
 * Rechenlogik zu „Adressen im Netz“: IPv4 und Subnetz, Heimnetz mit DHCP und
 * Fehlersuche, Switch mit Lerntabelle, ARP, Ping, NAT und IPv6-Schreibweise.
 * Ohne Zeichnen; die Ansichten lesen nur, was hier berechnet wird.
 * Alle Adressen stammen aus privaten Netzen und Dokumentationsbereichen.
 */
import { formatIpv4, parseIpv4 } from '../../../sim-core/info';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* IPv4 und Subnetz                                                    */
/* ------------------------------------------------------------------ */

export const PREFIX_MIN = 8;
export const PREFIX_MAX = 30;

/** Adresse als Zahl 0 … 2³² − 1; `null` bei ungültigem Text. */
export function ipToInt(s: string): number | null {
  const a = parseIpv4(s);
  return a ? ((a[0] << 24) | (a[1] << 16) | (a[2] << 8) | a[3]) >>> 0 : null;
}

export function intToIp(n: number): string {
  return formatIpv4([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
}

/** Präfix auf den erlaubten Bereich bringen (kaputte Links). */
export function clampPrefix(p: unknown, fallback = 24): number {
  const n = Math.round(Number(p));
  return Number.isFinite(n) ? Math.max(PREFIX_MIN, Math.min(PREFIX_MAX, n)) : fallback;
}

/** Maske mit `p` führenden Einsen. */
export const maskInt = (p: number): number => (p <= 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
export const maskText = (p: number): string => intToIp(maskInt(p));
export const networkInt = (ip: number, p: number): number => (ip & maskInt(p)) >>> 0;
export const broadcastInt = (ip: number, p: number): number => (networkInt(ip, p) | (~maskInt(p) >>> 0)) >>> 0;
/** Zahl der Geräteadressen (ohne Netzadresse und Broadcast). */
export const hostCount = (p: number): number => 2 ** (32 - p) - 2;

export interface Subnet {
  network: string;
  broadcast: string;
  first: string;
  last: string;
  hosts: number;
}

export function subnetOf(ip: string, p: number): Subnet | null {
  const n = ipToInt(ip);
  if (n === null) return null;
  const net = networkInt(n, p);
  const bc = broadcastInt(n, p);
  return { network: intToIp(net), broadcast: intToIp(bc), first: intToIp(net + 1), last: intToIp(bc - 1), hosts: hostCount(p) };
}

export function sameNet(a: string, b: string, p: number): boolean {
  const x = ipToInt(a);
  const y = ipToInt(b);
  return x !== null && y !== null && networkInt(x, p) === networkInt(y, p);
}

/** Die 32 Bit einer Adresse als Zeichenkette. */
export function bitsOf(ip: string): string {
  const n = ipToInt(ip);
  return n === null ? '' : n.toString(2).padStart(32, '0');
}

/** Längste Maske (größtes Präfix), bei der a und b noch im selben Netz liegen (höchstens 30, mindestens 8); `null`, wenn auch /8 nicht reicht. */
export function longestCommonPrefix(a: string, b: string): number | null {
  for (let p = PREFIX_MAX; p >= PREFIX_MIN; p--) if (sameNet(a, b, p)) return p;
  return null;
}

/** Art der Adresse (nur die hier erklärten Bereiche). */
export type AddrKind = 'private' | 'doc' | 'other';
export function addrKind(ip: string): AddrKind {
  const inR = (net: string, p: number) => sameNet(ip, net, p);
  if (inR('10.0.0.0', 8) || inR('172.16.0.0', 12) || inR('192.168.0.0', 16)) return 'private';
  if (inR('192.0.2.0', 24) || inR('198.51.100.0', 24) || inR('203.0.113.0', 24)) return 'doc';
  return 'other';
}

/* ------------------------------------------------------------------ */
/* Heimnetz                                                            */
/* ------------------------------------------------------------------ */

export const ROUTER_LAN = '192.168.1.1';
export const ROUTER_PREFIX = 24;
export const DHCP_FIRST = 100;

export type DevId = 'laptop' | 'phone' | 'printer' | 'tv';
export const DEVICES: readonly DevId[] = ['laptop', 'phone', 'printer', 'tv'];
export const DEVICE_NAME: Record<DevId, Txt> = {
  laptop: txt('Laptop', 'Laptop'),
  phone: txt('Handy', 'Phone'),
  printer: txt('Drucker', 'Printer'),
  tv: txt('Fernseher', 'TV'),
};
/** MAC-Adressen: lokal vergeben (erstes Byte 02). */
export const DEVICE_MAC: Record<DevId, string> = {
  laptop: '02:00:00:00:00:0A',
  phone: '02:00:00:00:00:0B',
  printer: '02:00:00:00:00:0C',
  tv: '02:00:00:00:00:0D',
};
/** Das Handy hat keine Netzwerkbuchse. */
export const HAS_LAN_PORT: Record<DevId, boolean> = { laptop: true, phone: false, printer: true, tv: true };

export type Link = 'none' | 'cable' | 'wlan';
export type AddrSource = 'auto' | 'manual';

export interface DeviceConfig {
  link: Link;
  source: AddrSource;
  ip: string;
  prefix: number;
  gateway: string;
}

export type HomeConfig = Record<DevId, DeviceConfig>;

export type Cause = 'ok' | 'notConnected' | 'noPort' | 'noAddress' | 'invalid' | 'netAddress' | 'duplicate' | 'wrongNet' | 'wrongMask' | 'wrongGateway';

export interface DeviceState {
  id: DevId;
  link: Link;
  source: AddrSource;
  /** Tatsächlich benutzte Adresse; leer, wenn keine vorhanden. */
  ip: string;
  prefix: number;
  gateway: string;
  cause: Cause;
  /** Andere Geräte, die dieselbe Adresse benutzen (auch 'router'). */
  clash: (DevId | 'router')[];
  /** Andere Geräte im Heimnetz erreichbar. */
  local: boolean;
  /** Ziele außerhalb erreichbar. */
  internet: boolean;
}

/** Verbindung, die wirklich besteht (das Handy kann kein Kabel). */
export function effectiveLink(id: DevId, link: Link): Link {
  return link === 'cable' && !HAS_LAN_PORT[id] ? 'none' : link;
}

/**
 * DHCP: Der Router vergibt Adressen ab .100 in der Reihenfolge der Geräteliste
 * an alle verbundenen Geräte mit automatischer Adresse und überspringt von Hand
 * vergebene Adressen. Ohne DHCP-Server bekommt niemand eine Adresse.
 */
export function dhcpLeases(cfg: HomeConfig, dhcpOn: boolean): Partial<Record<DevId, string>> {
  const out: Partial<Record<DevId, string>> = {};
  if (!dhcpOn) return out;
  const used = new Set<string>(DEVICES.filter((id) => cfg[id].source === 'manual').map((id) => cfg[id].ip.trim()));
  let next = DHCP_FIRST;
  for (const id of DEVICES) {
    if (cfg[id].source !== 'auto' || effectiveLink(id, cfg[id].link) === 'none') continue;
    while (used.has(`192.168.1.${next}`)) next++;
    out[id] = `192.168.1.${next++}`;
  }
  return out;
}

/** Diagnose: je Gerät genau eine Ursache, in fester Reihenfolge geprüft. */
export function diagnose(cfg: HomeConfig, dhcpOn: boolean): DeviceState[] {
  const leases = dhcpLeases(cfg, dhcpOn);
  const base = DEVICES.map((id) => {
    const c = cfg[id];
    const link = effectiveLink(id, c.link);
    const auto = c.source === 'auto';
    const ip = auto ? (leases[id] ?? '') : c.ip.trim();
    return { id, c, link, ip, prefix: auto ? ROUTER_PREFIX : c.prefix, gateway: auto ? (leases[id] ? ROUTER_LAN : '') : c.gateway.trim() };
  });
  return base.map((d) => {
    const clash: (DevId | 'router')[] = [];
    if (d.ip && d.link !== 'none') {
      const me = ipToInt(d.ip);
      if (me !== null) {
        if (me === ipToInt(ROUTER_LAN)) clash.push('router');
        for (const o of base) if (o.id !== d.id && o.link !== 'none' && ipToInt(o.ip) === me) clash.push(o.id);
      }
    }
    let cause: Cause = 'ok';
    const n = ipToInt(d.ip);
    if (d.c.link === 'cable' && !HAS_LAN_PORT[d.id]) cause = 'noPort';
    else if (d.link === 'none') cause = 'notConnected';
    else if (!d.ip) cause = 'noAddress';
    else if (n === null) cause = 'invalid';
    else if (n === networkInt(n, d.prefix) || n === broadcastInt(n, d.prefix)) cause = 'netAddress';
    else if (clash.length) cause = 'duplicate';
    else if (!sameNet(d.ip, ROUTER_LAN, ROUTER_PREFIX)) cause = 'wrongNet';
    else if (d.prefix !== ROUTER_PREFIX) cause = 'wrongMask';
    else if (d.gateway !== ROUTER_LAN) cause = 'wrongGateway';
    const local = cause === 'ok' || cause === 'wrongGateway' || (cause === 'wrongMask' && sameNet(d.ip, ROUTER_LAN, d.prefix));
    const internet = cause === 'ok' || (cause === 'wrongMask' && d.gateway === ROUTER_LAN && sameNet(d.ip, ROUTER_LAN, d.prefix));
    return { id: d.id, link: d.link, source: d.c.source, ip: d.ip, prefix: d.prefix, gateway: d.gateway, cause, clash, local, internet };
  });
}

/* ------------------------------------------------------------------ */
/* Switch                                                              */
/* ------------------------------------------------------------------ */

export const BROADCAST_MAC = 'FF:FF:FF:FF:FF:FF';

export interface Frame {
  src: string;
  dst: string;
  inPort: number;
}

export type Action = 'flood' | 'unicast' | 'drop';

export interface SwitchStep {
  frame: Frame;
  /** Tabelle nach dem Lernen. */
  table: [string, number][];
  /** War die Absenderadresse neu (oder an einem anderen Anschluss)? */
  learned: 'new' | 'moved' | null;
  action: Action;
  out: number[];
}

/** Ein Rahmen durch den Switch mit `ports` Anschlüssen (1 … ports). */
export function switchForward(table: ReadonlyMap<string, number>, frame: Frame, ports: number): { table: Map<string, number>; learned: SwitchStep['learned']; action: Action; out: number[] } {
  const next = new Map(table);
  const before = next.get(frame.src);
  const learned = before === undefined ? 'new' : before === frame.inPort ? null : 'moved';
  next.set(frame.src, frame.inPort);
  const all = Array.from({ length: ports }, (_, i) => i + 1).filter((p) => p !== frame.inPort);
  const known = frame.dst === BROADCAST_MAC ? undefined : next.get(frame.dst);
  if (known === undefined) return { table: next, learned, action: 'flood', out: all };
  if (known === frame.inPort) return { table: next, learned, action: 'drop', out: [] };
  return { table: next, learned, action: 'unicast', out: [known] };
}

export function runSwitch(frames: readonly Frame[], ports: number): SwitchStep[] {
  let table = new Map<string, number>();
  return frames.map((frame) => {
    const r = switchForward(table, frame, ports);
    table = r.table;
    return { frame, table: [...r.table], learned: r.learned, action: r.action, out: r.out };
  });
}

export const HOSTS = ['A', 'B', 'C', 'D'] as const;
export type HostKey = (typeof HOSTS)[number];
export const hostMac = (h: HostKey): string => DEVICE_MAC[DEVICES[HOSTS.indexOf(h)]!];
export const hostIp = (h: HostKey): string => `192.168.1.${(HOSTS.indexOf(h) + 1) * 10}`;
export const hostOfMac = (mac: string): HostKey | null => HOSTS.find((h) => hostMac(h) === mac) ?? null;

export const MAX_FRAMES = 8;
export const DEFAULT_FRAMES = 'ACCABA';

/** Rahmen aus dem Link lesen: Paare von Buchstaben („ACCA“ = A→C, C→A). Ungültiges wird übersprungen. */
export function parseFrames(s: string): [HostKey, HostKey][] {
  const out: [HostKey, HostKey][] = [];
  const clean = s.toUpperCase().replace(/[^ABCD]/g, '');
  for (let i = 0; i + 1 < clean.length && out.length < MAX_FRAMES; i += 2) {
    const [a, b] = [clean[i] as HostKey, clean[i + 1] as HostKey];
    if (a !== b) out.push([a, b]);
  }
  return out;
}

export const framesCode = (list: readonly [HostKey, HostKey][]): string => list.map(([a, b]) => a + b).join('');

export function framesOf(list: readonly [HostKey, HostKey][]): Frame[] {
  return list.map(([a, b]) => ({ src: hostMac(a), dst: hostMac(b), inPort: HOSTS.indexOf(a) + 1 }));
}

/* ------------------------------------------------------------------ */
/* ARP                                                                 */
/* ------------------------------------------------------------------ */

export type ArpKind = 'start' | 'ask' | 'flood' | 'answer' | 'learn' | 'send';

export interface ArpStep {
  kind: ArpKind;
  from: HostKey;
  to: HostKey[];
  /** ARP-Tabelle von A (IP → MAC). */
  cache: [string, string][];
}

/** A will an `target` senden und kennt dessen MAC-Adresse noch nicht. */
export function arpSteps(target: HostKey): ArpStep[] {
  const t: HostKey = target === 'A' ? 'C' : target;
  const others = HOSTS.filter((h) => h !== 'A');
  const learned: [string, string][] = [[hostIp(t), hostMac(t)]];
  return [
    { kind: 'start', from: 'A', to: [], cache: [] },
    { kind: 'ask', from: 'A', to: others, cache: [] },
    { kind: 'flood', from: 'A', to: others, cache: [] },
    { kind: 'answer', from: t, to: ['A'], cache: [] },
    { kind: 'learn', from: t, to: ['A'], cache: learned },
    { kind: 'send', from: 'A', to: [t], cache: learned },
  ];
}

/* ------------------------------------------------------------------ */
/* Ping                                                                */
/* ------------------------------------------------------------------ */

export const PING_CASES = ['ok', 'far', 'off', 'firewall', 'net', 'gateway'] as const;
export type PingCase = (typeof PING_CASES)[number];

export const PC_IP = '192.168.1.20';
export const PRINTER_IP = '192.168.1.30';
export const WAN_IP = '203.0.113.5';
export const SERVER_IP = '198.51.100.7';

export type Station = 'pc' | 'switch' | 'router' | 'net' | 'server' | 'printer';

export interface PingHost {
  ip: string;
  prefix: number;
  gateway: string;
  on: boolean;
  /** Antwortet nicht auf Ping (Firewall). */
  silent: boolean;
}

export interface PingSetup {
  pc: PingHost;
  printer: PingHost;
  server: PingHost;
  /** Ziel des Pings. */
  target: string;
}

const host = (ip: string, prefix: number, gateway: string): PingHost => ({ ip, prefix, gateway, on: true, silent: false });

export function pingSetup(c: PingCase): PingSetup {
  const s: PingSetup = {
    pc: host(PC_IP, 24, ROUTER_LAN),
    printer: host(PRINTER_IP, 24, ROUTER_LAN),
    server: host(SERVER_IP, 24, '198.51.100.1'),
    target: PRINTER_IP,
  };
  if (c === 'far') s.target = SERVER_IP;
  if (c === 'off') s.printer.on = false;
  if (c === 'firewall') s.printer.silent = true;
  if (c === 'net') s.pc.ip = '192.168.2.20';
  if (c === 'gateway') {
    s.pc.gateway = '192.168.1.254';
    s.target = SERVER_IP;
  }
  return s;
}

export type PingFail = 'noGateway' | 'noArp' | 'silent' | 'noReturn' | null;

export interface PingResult {
  /** Stationen des Hinwegs, endet beim letzten erreichten Gerät. */
  go: Station[];
  /** Stationen des Rückwegs; leer, wenn keine Antwort zurückkommt. */
  back: Station[];
  ok: boolean;
  fail: PingFail;
}

const fail = (go: Station[], reason: Exclude<PingFail, null>): PingResult => ({ go, back: [], ok: false, fail: reason });

/** Ping vom PC an `target`: Hinweg und Rückweg (Antwort braucht die Einstellungen beider Seiten). */
export function ping(s: PingSetup, target: string): PingResult {
  const { pc, printer, server } = s;
  if (target === pc.ip) return { go: ['pc'], back: ['pc'], ok: true, fail: null };
  const local = sameNet(pc.ip, target, pc.prefix);
  if (!local) {
    // Weg über das Gateway: Es muss im eigenen Netz liegen und der Router sein.
    if (!sameNet(pc.ip, pc.gateway, pc.prefix) || pc.gateway !== ROUTER_LAN) return fail(['pc'], 'noGateway');
  }
  const lan = sameNet(target, ROUTER_LAN, ROUTER_PREFIX);
  if (local) {
    if (target === ROUTER_LAN) return { go: ['pc', 'switch', 'router'], back: ['router', 'switch', 'pc'], ok: true, fail: null };
    if (target !== printer.ip || !printer.on) return fail(['pc', 'switch'], 'noArp');
    const go: Station[] = ['pc', 'switch', 'printer'];
    if (printer.silent) return fail(go, 'silent');
    if (!sameNet(printer.ip, pc.ip, printer.prefix)) return fail(go, 'noReturn');
    return { go, back: ['printer', 'switch', 'pc'], ok: true, fail: null };
  }
  if (target === ROUTER_LAN) return { go: ['pc', 'switch', 'router'], back: ['router', 'switch', 'pc'], ok: true, fail: null };
  if (lan) {
    // Der Router schickt ins eigene Netz zurück (z. B. weil die PC-Maske zu lang ist).
    const go: Station[] = ['pc', 'switch', 'router', 'switch', 'printer'];
    if (target !== printer.ip || !printer.on) return fail(['pc', 'switch', 'router', 'switch'], 'noArp');
    if (printer.silent) return fail(go, 'silent');
    return { go, back: ['printer', 'switch', 'router', 'switch', 'pc'], ok: true, fail: null };
  }
  const go: Station[] = ['pc', 'switch', 'router', 'net', 'server'];
  if (target !== server.ip || !server.on) return fail(['pc', 'switch', 'router', 'net'], 'noArp');
  if (server.silent) return fail(go, 'silent');
  if (!sameNet(pc.ip, ROUTER_LAN, ROUTER_PREFIX)) return fail(go, 'noReturn');
  return { go, back: ['server', 'net', 'router', 'switch', 'pc'], ok: true, fail: null };
}

/** Die drei Testpings, mit denen man den Fehler eingrenzt. */
export const TESTS = ['self', 'gateway', 'outside'] as const;
export type TestId = (typeof TESTS)[number];

export function testTarget(s: PingSetup, t: TestId): string {
  return t === 'self' ? s.pc.ip : t === 'gateway' ? ROUTER_LAN : SERVER_IP;
}

export function testResults(c: PingCase): { id: TestId; ip: string; ok: boolean }[] {
  const s = pingSetup(c);
  return TESTS.map((id) => {
    const ip = testTarget(s, id);
    return { id, ip, ok: ping(s, ip).ok };
  });
}

export interface PingStep {
  dir: 'go' | 'back' | 'done';
  /** Aktuelle Station. */
  at: Station;
  /** Vorherige Station (für die Bewegung). */
  from: Station | null;
}

export function pingSteps(c: PingCase): PingStep[] {
  const s = pingSetup(c);
  const r = ping(s, s.target);
  const steps: PingStep[] = r.go.map((at, i) => ({ dir: 'go', at, from: i ? r.go[i - 1]! : null }));
  r.back.slice(1).forEach((at, i) => steps.push({ dir: 'back', at, from: r.back[i]! }));
  steps.push({ dir: 'done', at: r.ok ? 'pc' : r.go[r.go.length - 1]!, from: null });
  return steps;
}

/* ------------------------------------------------------------------ */
/* NAT                                                                 */
/* ------------------------------------------------------------------ */

export interface NatEntry {
  inside: string;
  insidePort: number;
  publicPort: number;
}

export const NAT_CLIENTS = [
  { id: 'laptop' as const, ip: '192.168.1.20', port: 50001 },
  { id: 'phone' as const, ip: '192.168.1.21', port: 50002 },
];
export const NAT_SERVER_PORT = 443;

/** Ausgehende Verbindungen: Der Router vergibt je (Adresse, Port) einen eigenen öffentlichen Port. */
export function natOut(table: readonly NatEntry[], inside: string, insidePort: number): { table: NatEntry[]; entry: NatEntry } {
  const found = table.find((e) => e.inside === inside && e.insidePort === insidePort);
  if (found) return { table: [...table], entry: found };
  let publicPort = 40001;
  while (table.some((e) => e.publicPort === publicPort)) publicPort++;
  const entry = { inside, insidePort, publicPort };
  return { table: [...table, entry], entry };
}

/** Eingehende Antwort: Ziel im Heimnetz oder `null`, wenn es keinen Eintrag gibt. */
export function natIn(table: readonly NatEntry[], publicPort: number): NatEntry | null {
  return table.find((e) => e.publicPort === publicPort) ?? null;
}

export interface NatStep {
  kind: 'start' | 'send' | 'rewrite' | 'server' | 'reply' | 'back' | 'blocked';
  /** Welches Gerät (0 Laptop, 1 Handy). */
  client: 0 | 1;
  table: NatEntry[];
}

/** Ablauf: beide Geräte fragen den Server, dann eine Anfrage von außen ohne Eintrag. */
export function natSteps(): NatStep[] {
  const steps: NatStep[] = [{ kind: 'start', client: 0, table: [] }];
  let table: NatEntry[] = [];
  for (const client of [0, 1] as const) {
    const c = NAT_CLIENTS[client]!;
    steps.push({ kind: 'send', client, table });
    table = natOut(table, c.ip, c.port).table;
    steps.push({ kind: 'rewrite', client, table });
    steps.push({ kind: 'server', client, table });
    steps.push({ kind: 'reply', client, table });
    steps.push({ kind: 'back', client, table });
  }
  steps.push({ kind: 'blocked', client: 0, table });
  return steps;
}

/** Zwei Wohnungen mit denselben privaten Adressen. */
export const HOMES = [
  { name: txt('Wohnung 1', 'Flat 1'), pub: '203.0.113.5' },
  { name: txt('Wohnung 2', 'Flat 2'), pub: '203.0.113.77' },
];

/* ------------------------------------------------------------------ */
/* IPv6-Schreibweise                                                   */
/* ------------------------------------------------------------------ */

/** Acht Gruppen als Zahlen; akzeptiert „::“ einmal. `null` bei ungültigem Text. */
export function parseIpv6(s: string): number[] | null {
  const parts = s.trim().split('::');
  if (parts.length > 2) return null;
  const read = (x: string): number[] | null => {
    if (x === '') return [];
    const g = x.split(':');
    return g.every((v) => /^[0-9a-fA-F]{1,4}$/.test(v)) ? g.map((v) => parseInt(v, 16)) : null;
  };
  const left = read(parts[0]!);
  const right = parts.length === 2 ? read(parts[1]!) : [];
  if (!left || !right) return null;
  if (parts.length === 1) return left.length === 8 ? left : null;
  const fillCount = 8 - left.length - right.length;
  return fillCount >= 1 ? [...left, ...Array<number>(fillCount).fill(0), ...right] : null;
}

export const fullIpv6 = (g: readonly number[]): string => g.map((v) => v.toString(16).padStart(4, '0')).join(':');

export const noLeadingZeros = (g: readonly number[]): string => g.map((v) => v.toString(16)).join(':');

/** Kurzform nach RFC 5952: längste Folge von mindestens zwei Nullgruppen (die erste) wird „::“. */
export function compressIpv6(g: readonly number[]): string {
  let best = -1;
  let len = 1;
  for (let i = 0; i < 8; ) {
    if (g[i] !== 0) {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && g[j] === 0) j++;
    if (j - i > len) {
      best = i;
      len = j - i;
    }
    i = j;
  }
  const h = (x: readonly number[]) => x.map((v) => v.toString(16)).join(':');
  return best < 0 ? h(g) : `${h(g.slice(0, best))}::${h(g.slice(best + len))}`;
}

export const IPV6_SAMPLE = '2001:0db8:0000:0000:0000:ff00:0042:8329';
/** 2^32 als IPv4-Adressraum. */
export const IPV4_SPACE = 2 ** 32;
