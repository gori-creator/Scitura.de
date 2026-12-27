/**
 * Modell von „Protokolle und Schichtenmodell“: Verpacken und Auspacken in den vier
 * Schichten, TCP und UDP als Ablauf von Sendungen und der Anteil der Köpfe an der
 * übertragenen Datenmenge.
 *
 * Alle Adressen stammen aus Dokumentationsbereichen (RFC 5737), die MAC-Adressen
 * sind lokal verwaltet (beginnen mit 02) und gehören keinem echten Gerät.
 */
import { seededRandom } from '../../../sim-core';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Schichten                                                           */
/* ------------------------------------------------------------------ */

/** Von oben (0) nach unten (3). */
export const LAYERS: readonly { id: 'app' | 'transport' | 'internet' | 'link'; name: Txt; short: Txt; job: Txt }[] = [
  { id: 'app', name: txt('Anwendung', 'Application'), short: txt('Anwendung', 'Application'), job: txt('Sagt, was die Nachricht bedeutet.', 'Says what the message means.') },
  { id: 'transport', name: txt('Transport', 'Transport'), short: txt('Transport', 'Transport'), job: txt('Findet das richtige Programm und prüft die Reihenfolge.', 'Finds the right program and checks the order.') },
  { id: 'internet', name: txt('Internet', 'Internet'), short: txt('Internet', 'Internet'), job: txt('Findet den Zielrechner über viele Netze.', 'Finds the destination computer across many networks.') },
  { id: 'link', name: txt('Netzzugang', 'Network access'), short: txt('Netzzugang', 'Access'), job: txt('Bringt die Daten zum nächsten Gerät im gleichen Netz.', 'Brings the data to the next device in the same network.') },
];

/* ------------------------------------------------------------------ */
/* Verpacken                                                           */
/* ------------------------------------------------------------------ */

export type AppId = 'web' | 'dns' | 'anruf';
export type Transport = 'tcp' | 'udp';

export interface AppDef {
  id: AppId;
  name: Txt;
  protocol: string;
  transport: Transport;
  port: number;
  /** Beispielnachricht. */
  sample: Txt;
}

export const APPS: readonly AppDef[] = [
  { id: 'web', name: txt('Webseite (HTTP)', 'Web page (HTTP)'), protocol: 'HTTP', transport: 'tcp', port: 80, sample: txt('GET /kurs.html', 'GET /course.html') },
  { id: 'dns', name: txt('Namensfrage (DNS)', 'Name query (DNS)'), protocol: 'DNS', transport: 'udp', port: 53, sample: txt('www.example?', 'www.example?') },
  { id: 'anruf', name: txt('Videoanruf (Sprache)', 'Video call (voice)'), protocol: 'RTP', transport: 'udp', port: 5004, sample: txt('Hallo!', 'Hello!') },
];

export const appById = (id: string): AppDef => APPS.find((a) => a.id === id) ?? APPS[0]!;

export const SRC_PORT = 50000;
export const SRC_IP = '192.0.2.10';
export const DST_IP = '198.51.100.20';
export const TTL_START = 64;
export const MAX_TEXT = 24;

export type DeviceId = 'a' | 'r1' | 'r2' | 'b';

export interface Device {
  id: DeviceId;
  name: Txt;
  /** MAC-Adresse zur linken bzw. rechten Seite. */
  left?: string;
  right?: string;
}

const DEVICES: Record<DeviceId, Device> = {
  a: { id: 'a', name: txt('Sender A', 'Sender A'), right: '02:00:00:00:00:0A' },
  r1: { id: 'r1', name: txt('Router R1', 'Router R1'), left: '02:00:00:00:01:01', right: '02:00:00:00:01:02' },
  r2: { id: 'r2', name: txt('Router R2', 'Router R2'), left: '02:00:00:00:02:01', right: '02:00:00:00:02:02' },
  b: { id: 'b', name: txt('Empfänger B', 'Receiver B'), left: '02:00:00:00:00:0B' },
};

/** Geräte auf dem Weg bei einem oder zwei Routern. */
export function path(routers: number): Device[] {
  return (routers >= 2 ? (['a', 'r1', 'r2', 'b'] as const) : (['a', 'r1', 'b'] as const)).map((id) => DEVICES[id]);
}

/** Kopfteile; `f` ist die Prüfsumme am Ende des Rahmens. */
export type HeaderId = 'd' | 't' | 'i' | 'l' | 'f';
export const HEADER_IDS: readonly HeaderId[] = ['l', 'i', 't', 'd', 'f'];

/** Schicht, die den Teil hinzufügt (Index in LAYERS). */
export const HEADER_LAYER: Record<HeaderId, number> = { d: 0, t: 1, i: 2, l: 3, f: 3 };

export interface Packet {
  app: AppDef;
  text: string;
  /** Vorhandene Teile. */
  parts: ReadonlySet<HeaderId>;
  srcMac: string;
  dstMac: string;
  ttl: number;
}

export type StepKind = 'write' | 'add' | 'send' | 'check' | 'read' | 'done';

export interface WrapStep {
  /** Index im Weg; bei `send` das Gerät, das losschickt. */
  at: number;
  layer: number;
  kind: StepKind;
  /** Teil, der gerade dazukommt oder abgenommen wird. */
  part: HeaderId | null;
  packet: Packet;
  /** Abschnitt (1 bis Anzahl Router + 1), auf dem der Rahmen unterwegs ist oder war. */
  section: number;
}

/** Nachricht ohne Zeilenumbrüche, begrenzt; leer gilt das Beispiel. */
export function cleanText(raw: string, app: AppDef, lang: 'de' | 'en'): string {
  const s = [...String(raw).replace(/\s+/g, ' ').trim()].slice(0, MAX_TEXT).join('').trim();
  return s || app.sample[lang];
}

/** Alle Schritte: verpacken bei A, je Router aus- und einpacken, auspacken bei B. */
export function buildWrap(app: AppDef, text: string, routers: number): WrapStep[] {
  const way = path(routers);
  const steps: WrapStep[] = [];
  let parts = new Set<HeaderId>(['d']);
  let srcMac = '';
  let dstMac = '';
  let ttl = TTL_START;
  const push = (at: number, layer: number, kind: StepKind, part: HeaderId | null, section: number) =>
    steps.push({ at, layer, kind, part, section, packet: { app, text, parts: new Set(parts), srcMac, dstMac, ttl } });

  push(0, 0, 'write', 'd', 1);
  parts.add('t');
  push(0, 1, 'add', 't', 1);
  parts.add('i');
  push(0, 2, 'add', 'i', 1);
  for (let k = 0; k + 1 < way.length; k++) {
    const section = k + 1;
    srcMac = way[k]!.right!;
    dstMac = way[k + 1]!.left!;
    parts.add('l');
    parts.add('f');
    push(k, 3, 'add', 'l', section);
    push(k, 3, 'send', null, section);
    const last = k + 2 === way.length;
    push(k + 1, 3, 'check', 'f', section);
    parts = new Set(parts);
    parts.delete('l');
    parts.delete('f');
    srcMac = '';
    dstMac = '';
    if (!last) {
      ttl -= 1;
      push(k + 1, 2, 'read', 'i', section);
    }
  }
  const b = way.length - 1;
  const section = b;
  push(b, 2, 'read', 'i', section);
  parts.delete('i');
  push(b, 1, 'read', 't', section);
  parts.delete('t');
  push(b, 0, 'done', 'd', section);
  return steps;
}

export interface SectionAddresses {
  section: number;
  from: Device;
  to: Device;
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  ttl: number;
}

/** Adressen je Abschnitt: die MAC wechselt, die IP bleibt. */
export function sections(routers: number): SectionAddresses[] {
  const way = path(routers);
  return way.slice(0, -1).map((from, k) => ({
    section: k + 1,
    from,
    to: way[k + 1]!,
    srcMac: from.right!,
    dstMac: way[k + 1]!.left!,
    srcIp: SRC_IP,
    dstIp: DST_IP,
    ttl: TTL_START - k,
  }));
}

export interface Field {
  name: Txt;
  value: Txt;
}

const same = (s: string): Txt => txt(s, s);

/** Felder eines Teils; `hide` verdeckt die MAC-Adressen (Aufgabenlink). */
export function fields(part: HeaderId, p: Packet, seq = 1, hide = false): Field[] {
  const mac = (m: string) => same(hide ? '?' : m || '—');
  const tcp = p.app.transport === 'tcp';
  const ip = (s: string) => same(hide ? '?' : s);
  switch (part) {
    case 'd':
      return [
        { name: txt('Protokoll', 'Protocol'), value: same(p.app.protocol) },
        { name: txt('Inhalt', 'Content'), value: same(p.text) },
      ];
    case 't':
      return [
        { name: txt('Verfahren', 'Method'), value: same(tcp ? 'TCP' : 'UDP') },
        { name: txt('Quellport', 'Source port'), value: same(String(SRC_PORT)) },
        { name: txt('Zielport', 'Destination port'), value: same(String(p.app.port)) },
        ...(tcp ? [{ name: txt('Sequenznummer', 'Sequence number'), value: same(String(seq)) }] : []),
        { name: txt('Kopfgröße', 'Header size'), value: same(tcp ? '20 B' : '8 B') },
      ];
    case 'i':
      return [
        { name: txt('Quell-IP', 'Source IP'), value: ip(SRC_IP) },
        { name: txt('Ziel-IP', 'Destination IP'), value: ip(DST_IP) },
        { name: txt('TTL (Sprünge übrig)', 'TTL (hops left)'), value: ip(String(p.ttl)) },
        { name: txt('Kopfgröße', 'Header size'), value: same('20 B') },
      ];
    case 'l':
      return [
        { name: txt('Ziel-MAC', 'Destination MAC'), value: mac(p.dstMac) },
        { name: txt('Quell-MAC', 'Source MAC'), value: mac(p.srcMac) },
        { name: txt('Inhaltsart', 'Content type'), value: same('IPv4') },
        { name: txt('Kopfgröße', 'Header size'), value: same('14 B') },
      ];
    default:
      return [
        { name: txt('Prüfsumme', 'Checksum'), value: txt('aus dem ganzen Rahmen berechnet', 'computed from the whole frame') },
        { name: txt('Größe', 'Size'), value: same('4 B') },
      ];
  }
}

/* ------------------------------------------------------------------ */
/* Größen und Overhead                                                 */
/* ------------------------------------------------------------------ */

export const ETH_HEADER = 14;
export const ETH_TRAILER = 4;
export const IP_HEADER = 20;
export const TCP_HEADER = 20;
export const UDP_HEADER = 8;
export const MTU = 1500;
export const ETH_MIN_PAYLOAD = 46;
export const MAX_BYTES = 100000;

export const transportHeader = (t: Transport): number => (t === 'tcp' ? TCP_HEADER : UDP_HEADER);
/** Höchste Nutzlast je Paket. */
export const maxPayload = (t: Transport): number => MTU - IP_HEADER - transportHeader(t);

export interface Frame {
  data: number;
  padding: number;
  /** Gesamtlänge des Rahmens in Byte. */
  total: number;
}

export interface Overhead {
  data: number;
  frames: Frame[] | null;
  count: number;
  /** Köpfe, Prüfsummen und Auffüllbytes. */
  overhead: number;
  total: number;
  /** Anteil des Ballasts an allem, 0 bis 1. */
  share: number;
}

/** Ein Rahmen mit `data` Byte Nutzdaten. */
export function frame(data: number, t: Transport): Frame {
  const inner = IP_HEADER + transportHeader(t) + data;
  const padding = Math.max(0, ETH_MIN_PAYLOAD - inner);
  return { data, padding, total: ETH_HEADER + inner + padding + ETH_TRAILER };
}

/**
 * Übertragung von `bytes` Nutzdaten: aufgeteilt in volle Pakete und einen Rest.
 * UDP selbst teilt nicht; hier teilt die Anwendung (wie beim Video üblich).
 */
export function overhead(bytes: number, t: Transport): Overhead {
  const data = Math.max(1, Math.min(MAX_BYTES, Math.round(bytes) || 1));
  const size = maxPayload(t);
  const count = Math.ceil(data / size);
  const full = frame(size, t);
  const rest = frame(data - (count - 1) * size, t);
  const total = (count - 1) * full.total + rest.total;
  const frames = count <= 6 ? [...Array<Frame>(count - 1).fill(full), rest] : null;
  return { data, frames, count, overhead: total - data, total, share: (total - data) / total };
}

/* ------------------------------------------------------------------ */
/* TCP und UDP                                                         */
/* ------------------------------------------------------------------ */

export const DELAY = 10;
export const GAP = 2;
export const TIMEOUT = 30;

export type MsgKind = 'syn' | 'synack' | 'ack0' | 'data' | 'ack' | 'udp';

export interface Msg {
  /** Eindeutig je Sendung, z. B. `d2.1` (Daten 2, erster Versuch). */
  key: string;
  kind: MsgKind;
  /** Paketnummer bzw. bei Bestätigungen die erwartete Nummer. */
  n: number;
  attempt: number;
  from: 'client' | 'server';
  sent: number;
  /** Ankunftszeit; auch bei Verlust die geplante. */
  arrival: number;
  lost: boolean;
}

export type TcpEvent =
  | { t: number; type: 'msg'; msg: Msg }
  | { t: number; type: 'timeout'; what: 'syn' | 'data'; n: number };

export interface Delivery {
  n: number;
  t: number;
}

export interface Run {
  events: TcpEvent[];
  /** An die Anwendung übergeben, in dieser Reihenfolge. */
  delivered: Delivery[];
  /** Vom Server angekommen, aber noch nicht weitergegeben (Puffer): Zeitpunkt je Paket. */
  arrivedAt: Map<number, number>;
  complete: boolean;
  /** Zeitpunkt der letzten Übergabe (0, wenn nichts ankam). */
  end: number;
  retransmits: number;
}

/** Schlüssel der Sendung, z. B. für die Verlustliste im Link. */
export function msgKey(kind: MsgKind, n: number, attempt: number): string {
  const p = { syn: 's', synack: 'y', ack0: 'z', data: 'd', ack: 'a', udp: 'u' }[kind];
  return `${p}${n}.${attempt}`;
}

export const MAX_LOSSES = 8;

/** Verlustliste aus dem Link: nur gültige Schlüssel, höchstens MAX_LOSSES. */
export function parseLosses(raw: string): Set<string> {
  const out = new Set<string>();
  for (const k of String(raw).split(',')) {
    if (out.size < MAX_LOSSES && /^[syzda][0-6]\.[1-9]$/.test(k)) out.add(k);
  }
  return out;
}

export const lossText = (set: ReadonlySet<string>): string => [...set].join(',');

/**
 * TCP mit Sendefenster: Verbindungsaufbau, dann `count` Datenpakete. Der Server
 * bestätigt jede Ankunft mit der Nummer, die er als Nächstes erwartet; der Sender
 * wiederholt nach Zeitablauf das älteste unbestätigte Paket.
 */
export function runTcp(count: number, windowSize: number, lost: (m: Pick<Msg, 'key' | 'kind' | 'n' | 'attempt'>) => boolean): Run {
  const events: TcpEvent[] = [];
  const delivered: Delivery[] = [];
  const arrivedAt = new Map<number, number>();
  const attempts = new Map<string, number>();
  let retransmits = 0;

  type Job = { t: number; order: number; run: () => void };
  const queue: Job[] = [];
  let order = 0;
  const at = (t: number, run: () => void) => queue.push({ t, order: order++, run });

  /** Frühester Zeitpunkt, zu dem eine Seite wieder senden kann. */
  const free = { client: 0, server: 0 };
  function send(kind: MsgKind, n: number, from: 'client' | 'server', now: number, receive: (t: number) => void): number {
    const id = `${kind}${n}`;
    const attempt = (attempts.get(id) ?? 0) + 1;
    attempts.set(id, attempt);
    const sent = Math.max(now, free[from]);
    free[from] = sent + GAP;
    const key = msgKey(kind, n, attempt);
    const gone = lost({ key, kind, n, attempt });
    const msg: Msg = { key, kind, n, attempt, from, sent, arrival: sent + DELAY, lost: gone };
    events.push({ t: sent, type: 'msg', msg });
    if (!gone) at(msg.arrival, () => receive(msg.arrival));
    return sent;
  }

  /* Sender */
  let connected = false;
  let base = 1;
  let next = 1;
  let timer = 0;
  function startTimer(now: number): void {
    const id = ++timer;
    at(now + TIMEOUT, () => {
      if (id !== timer || base > count) return;
      const t = now + TIMEOUT;
      events.push({ t, type: 'timeout', what: 'data', n: base });
      retransmits++;
      const s = sendData(base, t);
      startTimer(s);
    });
  }
  const sendData = (n: number, now: number): number => send('data', n, 'client', now, (t) => receiveData(n, t));
  function fill(now: number): void {
    while (next <= count && next < base + windowSize) {
      const idle = base === next;
      const s = sendData(next, now);
      if (idle) startTimer(s);
      next++;
    }
  }

  /* Empfänger */
  let expected = 1;
  function receiveData(n: number, t: number): void {
    if (!arrivedAt.has(n)) arrivedAt.set(n, t);
    while (arrivedAt.has(expected)) {
      delivered.push({ n: expected, t });
      expected++;
    }
    const ack = expected;
    send('ack', ack, 'server', t, (tt) => {
      if (ack > base) {
        base = ack;
        timer++;
        if (base < next) startTimer(tt);
        fill(tt);
      }
    });
  }

  /* Verbindungsaufbau */
  function sendSyn(now: number): void {
    const s = send('syn', 0, 'client', now, (t) => {
      send('synack', 0, 'server', t, (tt) => {
        if (connected) return;
        connected = true;
        synTimer++;
        send('ack0', 0, 'client', tt, () => undefined);
        fill(tt);
      });
    });
    const id = ++synTimer;
    at(s + TIMEOUT, () => {
      if (id !== synTimer || connected) return;
      events.push({ t: s + TIMEOUT, type: 'timeout', what: 'syn', n: 0 });
      retransmits++;
      sendSyn(s + TIMEOUT);
    });
  }
  let synTimer = 0;
  sendSyn(0);

  for (let guard = 0; queue.length && guard < 2000; guard++) {
    let k = 0;
    for (let i = 1; i < queue.length; i++) {
      const a = queue[i]!;
      const b = queue[k]!;
      if (a.t < b.t || (a.t === b.t && a.order < b.order)) k = i;
    }
    queue.splice(k, 1)[0]!.run();
  }
  events.sort((a, b) => a.t - b.t);
  return { events, delivered, arrivedAt, complete: delivered.length === count, end: delivered.length ? delivered[delivered.length - 1]!.t : 0, retransmits };
}

/** UDP: jedes Paket genau einmal, keine Bestätigung. */
export function runUdp(count: number, lost: (m: Pick<Msg, 'key' | 'kind' | 'n' | 'attempt'>) => boolean): Run {
  const events: TcpEvent[] = [];
  const delivered: Delivery[] = [];
  const arrivedAt = new Map<number, number>();
  for (let n = 1; n <= count; n++) {
    const sent = (n - 1) * GAP;
    const key = msgKey('udp', n, 1);
    const gone = lost({ key, kind: 'udp', n, attempt: 1 });
    events.push({ t: sent, type: 'msg', msg: { key, kind: 'udp', n, attempt: 1, from: 'client', sent, arrival: sent + DELAY, lost: gone } });
    if (!gone) {
      arrivedAt.set(n, sent + DELAY);
      delivered.push({ n, t: sent + DELAY });
    }
  }
  return { events, delivered, arrivedAt, complete: delivered.length === count, end: delivered.length ? delivered[delivered.length - 1]!.t : 0, retransmits: 0 };
}

/* ------------------------------------------------------------------ */
/* Vergleich mit gleicher Verlustfolge                                 */
/* ------------------------------------------------------------------ */

export type UseId = 'datei' | 'anruf' | 'spiel' | 'dns';

export interface UseDef {
  id: UseId;
  name: Txt;
  /** Anzahl der Datenpakete. */
  count: number;
  /** Höchste Verspätung nach dem Absenden, danach ist das Paket wertlos (null: egal). */
  deadline: number | null;
  best: Transport;
  why: Txt;
}

export const USES: readonly UseDef[] = [
  {
    id: 'datei',
    name: txt('Datei herunterladen', 'Download a file'),
    count: 10,
    deadline: null,
    best: 'tcp',
    why: txt('Eine Datei nützt nur vollständig. Ein paar Millisekunden mehr stören nicht.', 'A file is only useful when complete. A few extra milliseconds do not matter.'),
  },
  {
    id: 'anruf',
    name: txt('Videoanruf', 'Video call'),
    count: 10,
    deadline: 25,
    best: 'udp',
    why: txt('Ein Stück Ton, das zu spät kommt, ist wertlos. Lieber eine kleine Lücke als alles stocken lassen.', 'A piece of sound that arrives too late is useless. Better a small gap than everything stalling.'),
  },
  {
    id: 'spiel',
    name: txt('Schnelles Onlinespiel', 'Fast online game'),
    count: 10,
    deadline: 25,
    best: 'udp',
    why: txt('Die nächste Meldung zur Spielfigur ersetzt die alte. Eine alte Position noch einmal zu schicken, hilft nicht.', 'The next message about the game figure replaces the old one. Resending an old position does not help.'),
  },
  {
    id: 'dns',
    name: txt('Namensfrage (DNS)', 'Name query (DNS)'),
    count: 1,
    deadline: null,
    best: 'udp',
    why: txt('Frage und Antwort passen in je ein Paket. Ein Verbindungsaufbau wäre länger als die Frage; kommt nichts, fragt man noch einmal.', 'Question and answer fit into one packet each. Setting up a connection would take longer than the question; if nothing comes back, ask again.'),
  },
];

export const useById = (id: string): UseDef => USES.find((u) => u.id === id) ?? USES[0]!;

/** Verlustfolge aus einem Startwert: je Paket und Versuch ein fester Wurf. */
export function lossFrom(seed: number, percent: number): (m: Pick<Msg, 'kind' | 'n' | 'attempt'>) => boolean {
  const p = Math.max(0, Math.min(50, percent)) / 100;
  return ({ kind, n, attempt }) => {
    if (kind !== 'data' && kind !== 'udp') return false;
    const r = seededRandom(seed * 1009 + n * 37 + attempt * 7919);
    r();
    return r() < p;
  };
}

export interface Comparison {
  tcp: Run;
  udp: Run;
  /** Datenpakete, die in diesem Durchlauf beim ersten Versuch verloren gehen. */
  lost: number[];
  /** Zu spät angekommene Pakete (nur mit Frist). */
  lateTcp: number[];
  lateUdp: number[];
}

/** Nachzügler: Übergabe später als `deadline` nach dem geplanten Absenden. */
function late(run: Run, deadline: number | null, start: number): number[] {
  if (deadline === null) return [];
  return run.delivered.filter((d) => d.t - (start + (d.n - 1) * GAP) > deadline).map((d) => d.n);
}

export function compare(use: UseDef, seed: number, percent: number): Comparison {
  const rule = lossFrom(seed, percent);
  const tcp = runTcp(use.count, use.count, rule);
  const udp = runUdp(use.count, rule);
  const lost: number[] = [];
  for (let n = 1; n <= use.count; n++) if (rule({ kind: 'data', n, attempt: 1 })) lost.push(n);
  // TCP kann erst nach dem Verbindungsaufbau beginnen
  const start = 2 * DELAY;
  return { tcp, udp, lost, lateTcp: late(tcp, use.deadline, start), lateUdp: late(udp, use.deadline, 0) };
}

/* ------------------------------------------------------------------ */
/* Zuordnen                                                            */
/* ------------------------------------------------------------------ */

export interface SortItem {
  id: string;
  label: Txt;
  /** Richtige Schicht (Index in LAYERS). */
  layer: number;
  why: Txt;
}

const item = (id: string, de: string, en: string, layer: number, why: Txt): SortItem => ({ id, label: txt(de, en), layer, why });

/** Protokolle und Fragen (Ansicht „Aufgaben der Schichten“). */
export const PROTOCOL_ITEMS: readonly SortItem[] = [
  item('http', 'HTTP', 'HTTP', 0, txt('HTTP beschreibt Anfragen und Antworten von Webseiten.', 'HTTP describes requests and responses for web pages.')),
  item('dns', 'DNS', 'DNS', 0, txt('DNS übersetzt Namen in IP-Adressen. Es ist ein Dienst der Anwendungsschicht.', 'DNS turns names into IP addresses. It is a service of the application layer.')),
  item('smtp', 'SMTP (E-Mail)', 'SMTP (email)', 0, txt('SMTP regelt das Verschicken von E-Mails.', 'SMTP governs the sending of email.')),
  item('tcp', 'TCP', 'TCP', 1, txt('TCP sorgt für vollständige Übertragung in richtiger Reihenfolge.', 'TCP provides complete delivery in the correct order.')),
  item('udp', 'UDP', 'UDP', 1, txt('UDP schickt Daten ohne Verbindung und ohne Bestätigung.', 'UDP sends data without a connection and without acknowledgement.')),
  item('ip', 'IP', 'IP', 2, txt('IP adressiert Rechner über Netzgrenzen hinweg.', 'IP addresses computers across network borders.')),
  item('eth', 'Ethernet (Kabel)', 'Ethernet (cable)', 3, txt('Ethernet überträgt Rahmen im kabelgebundenen Netz.', 'Ethernet carries frames in a wired network.')),
  item('wlan', 'WLAN (Funk)', 'Wi-Fi (radio)', 3, txt('WLAN überträgt Rahmen per Funk im gleichen Netz.', 'Wi-Fi carries frames by radio in the same network.')),
  item('q-app', '„Was bedeutet die Nachricht?“', '“What does the message mean?”', 0, txt('Die Bedeutung legt das Protokoll der Anwendung fest.', 'The application protocol defines the meaning.')),
  item('q-port', '„Welches Programm bekommt es?“', '“Which program gets it?”', 1, txt('Die Portnummer im Transportkopf nennt das Programm.', 'The port number in the transport header names the program.')),
  item('q-lost', '„Ist unterwegs etwas verloren?“', '“Did anything get lost on the way?”', 1, txt('TCP erkennt Lücken an den Sequenznummern.', 'TCP detects gaps by the sequence numbers.')),
  item('q-host', '„Zu welchem Rechner weltweit?“', '“Which computer worldwide?”', 2, txt('Die IP-Adresse bestimmt den Zielrechner.', 'The IP address determines the destination computer.')),
  item('q-next', '„Welches Gerät als Nächstes?“', '“Which device is next?”', 3, txt('Die MAC-Adresse gilt nur im eigenen Netz bis zum nächsten Gerät.', 'The MAC address is only valid within its own network, up to the next device.')),
  item('q-sig', '„Kabel oder Funk?“', '“Cable or radio?”', 3, txt('Die Netzzugangsschicht kümmert sich um das Übertragungsmedium.', 'The network access layer deals with the transmission medium.')),
];

/** Kopffelder (Teil „Zuordnen“ beim Verpacken). */
export const FIELD_ITEMS: readonly SortItem[] = [
  item('f-port', 'Zielport 443', 'Destination port 443', 1, txt('Ports gehören in den TCP- oder UDP-Kopf.', 'Ports belong in the TCP or UDP header.')),
  item('f-sport', 'Quellport 50000', 'Source port 50000', 1, txt('Ports gehören in den TCP- oder UDP-Kopf.', 'Ports belong in the TCP or UDP header.')),
  item('f-seq', 'Sequenznummer', 'Sequence number', 1, txt('TCP nummeriert, damit Reihenfolge und Lücken erkennbar sind.', 'TCP numbers the data so that order and gaps can be seen.')),
  item('f-sip', 'Quell-IP 192.0.2.10', 'Source IP 192.0.2.10', 2, txt('IP-Adressen stehen im IP-Kopf.', 'IP addresses are in the IP header.')),
  item('f-dip', 'Ziel-IP 198.51.100.20', 'Destination IP 198.51.100.20', 2, txt('IP-Adressen stehen im IP-Kopf.', 'IP addresses are in the IP header.')),
  item('f-ttl', 'TTL (Sprünge übrig)', 'TTL (hops left)', 2, txt('TTL steht im IP-Kopf; jeder Router zählt um 1 herunter.', 'TTL is in the IP header; each router counts it down by 1.')),
  item('f-smac', 'Quell-MAC', 'Source MAC', 3, txt('MAC-Adressen stehen im Rahmenkopf der Netzzugangsschicht.', 'MAC addresses are in the frame header of the network access layer.')),
  item('f-dmac', 'Ziel-MAC', 'Destination MAC', 3, txt('MAC-Adressen stehen im Rahmenkopf der Netzzugangsschicht.', 'MAC addresses are in the frame header of the network access layer.')),
  item('f-fcs', 'Prüfsumme des Rahmens', 'Frame checksum', 3, txt('Die Prüfsumme hängt am Ende des Rahmens.', 'The checksum is appended at the end of the frame.')),
  item('f-get', 'GET /index.html', 'GET /index.html', 0, txt('Das ist eine HTTP-Anfrage, also Inhalt der Anwendung.', 'This is an HTTP request, so it is application content.')),
  item('f-host', 'Host: www.example', 'Host: www.example', 0, txt('Die Zeile gehört zur HTTP-Anfrage.', 'This line belongs to the HTTP request.')),
  item('f-mail', 'Betreff einer E-Mail', 'Subject of an email', 0, txt('Der Betreff ist Teil der Nachricht der Anwendung.', 'The subject is part of the application message.')),
];

export interface OsiLayer {
  no: number;
  name: Txt;
  layer: number;
  example: Txt;
}

export const OSI: readonly OsiLayer[] = [
  { no: 7, name: txt('Anwendung', 'Application'), layer: 0, example: txt('HTTP, DNS, SMTP', 'HTTP, DNS, SMTP') },
  { no: 6, name: txt('Darstellung', 'Presentation'), layer: 0, example: txt('Zeichensatz, Kompression', 'character set, compression') },
  { no: 5, name: txt('Sitzung', 'Session'), layer: 0, example: txt('Sitzung offen halten', 'keep a session open') },
  { no: 4, name: txt('Transport', 'Transport'), layer: 1, example: txt('TCP, UDP', 'TCP, UDP') },
  { no: 3, name: txt('Vermittlung', 'Network'), layer: 2, example: txt('IP, Routing', 'IP, routing') },
  { no: 2, name: txt('Sicherung', 'Data link'), layer: 3, example: txt('MAC, Rahmen', 'MAC, frames') },
  { no: 1, name: txt('Bitübertragung', 'Physical'), layer: 3, example: txt('Kabel, Funk', 'cable, radio') },
];

export const OSI_ITEMS: readonly SortItem[] = OSI.map((o) => ({
  id: `osi${o.no}`,
  label: txt(`${o.no} ${o.name.de}`, `${o.no} ${o.name.en}`),
  layer: o.layer,
  why: txt(`Beispiele: ${o.example.de}.`, `Examples: ${o.example.en}.`),
}));

export type SortSet = 'prot' | 'osi' | 'feld';

export const SORT_SIZE = 8;

/** Karten einer Runde: bei Protokollen und Feldern eine Auswahl nach Startwert. */
export function sortRound(set: SortSet, round: number): SortItem[] {
  if (set === 'osi') return [...OSI_ITEMS];
  const pool = set === 'prot' ? PROTOCOL_ITEMS : FIELD_ITEMS;
  const rand = seededRandom(round * 977 + (set === 'prot' ? 5 : 11));
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a.slice(0, SORT_SIZE);
}

/** Zuordnung aus dem Link: je Karte 0 (offen) oder Schicht 1 bis 4. */
export function parsePlacement(raw: string, size: number): number[] {
  const s = String(raw);
  return Array.from({ length: size }, (_, i) => {
    const d = Number(s[i] ?? '0');
    return d >= 1 && d <= 4 ? d : 0;
  });
}

export const placementText = (p: readonly number[]): string => p.join('');

export function scoreSort(items: readonly SortItem[], placement: readonly number[]): { right: number; placed: number } {
  let right = 0;
  let placed = 0;
  items.forEach((it, i) => {
    if (placement[i]) placed++;
    if (placement[i] === it.layer + 1) right++;
  });
  return { right, placed };
}
