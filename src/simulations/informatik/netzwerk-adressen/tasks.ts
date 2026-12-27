/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fälle wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import {
  broadcastInt,
  DEVICES,
  DEVICE_NAME,
  diagnose,
  hostCount,
  hostMac,
  intToIp,
  ipToInt,
  longestCommonPrefix,
  maskText,
  ping,
  pingSetup,
  testResults,
  networkInt,
  ROUTER_LAN,
  sameNet,
  switchForward,
  txt,
  type Cause,
  type DevId,
  type HostKey,
  type PingCase,
  type HomeConfig,
  type Txt,
} from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface NetTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Angaben als Tabelle zur Aufgabe. */
  table: { head: Txt[]; rows: Txt[][]; widths: number[] } | null;
  image: ImageKey;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte werden vorher entfernt. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((x) => (seen.has(x.de) ? false : (seen.add(x.de), true)));
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const same = (s: string): Txt => txt(s, s);

const FACTS: { q: Txt; right: Txt; wrong: [Txt, Txt]; why: Txt; image: ImageKey }[] = [
  {
    q: txt('Welche Adresse ist fest mit der Netzwerkkarte verbunden und ändert sich beim Wechsel des Netzes normalerweise nicht?', 'Which address belongs to the network card and normally does not change when you change networks?'),
    right: txt('Die MAC-Adresse', 'The MAC address'),
    wrong: [txt('Die IP-Adresse', 'The IP address'), txt('Die Netzadresse', 'The network address')],
    why: txt('Die IP-Adresse hängt vom Netz ab und wird oft von DHCP vergeben. Die MAC-Adresse gehört zur Karte, viele Handys ändern sie aber aus Datenschutzgründen je WLAN.', 'The IP address depends on the network and is often assigned by DHCP. The MAC address belongs to the card, though many phones change it per Wi-Fi for privacy.'),
    image: 'typenschild',
  },
  {
    q: txt('Ein neues Gerät meldet sich im Heimnetz an und hat noch keine IP-Adresse. Wer gibt ihm meist eine?', 'A new device joins the home network and has no IP address yet. Who usually gives it one?'),
    right: txt('Der Router mit DHCP', 'The router with DHCP'),
    wrong: [txt('Die Netzwerkkarte selbst, sie ist fest eingebaut', 'The network card itself, it is built in'), txt('Der Switch mit seiner Tabelle', 'The switch with its table')],
    why: txt('DHCP verteilt Adresse, Maske und Gateway. Fest eingebaut ist nur die MAC-Adresse.', 'DHCP hands out address, mask and gateway. Only the MAC address is built in.'),
    image: 'router',
  },
  {
    q: txt('Wozu dient ARP?', 'What is ARP for?'),
    right: txt('Zu einer IP-Adresse die MAC-Adresse finden', 'Finding the MAC address for an IP address'),
    wrong: [txt('Zu einem Namen die IP-Adresse finden', 'Finding the IP address for a name'), txt('Pakete zwischen Netzen weiterleiten', 'Forwarding packets between networks')],
    why: txt('ARP fragt im eigenen Netz: „Wer hat diese IP-Adresse?“ Namen löst DNS auf, zwischen Netzen arbeitet der Router.', 'ARP asks within its own network: “Who has this IP address?” Names are resolved by DNS, routers work between networks.'),
    image: 'telefonbuch',
  },
  {
    q: txt('Was unterscheidet Switch und Router?', 'What is the difference between a switch and a router?'),
    right: txt('Der Switch verbindet Geräte in einem Netz, der Router verbindet Netze.', 'The switch connects devices in one network, the router connects networks.'),
    wrong: [txt('Der Switch verbindet Netze, der Router nur Geräte.', 'The switch connects networks, the router only devices.'), txt('Beide tun genau dasselbe.', 'Both do exactly the same.')],
    why: txt('Der Switch arbeitet mit MAC-Adressen, der Router mit IP-Adressen.', 'The switch works with MAC addresses, the router with IP addresses.'),
    image: 'switch',
  },
  {
    q: txt('Zwei Wohnungen benutzen beide die Adresse 192.168.1.20. Ist das ein Problem?', 'Two flats both use the address 192.168.1.20. Is that a problem?'),
    right: txt('Nein, private Adressen gelten nur im eigenen Netz.', 'No, private addresses only count within their own network.'),
    wrong: [txt('Ja, jede IP-Adresse ist im Internet einmalig.', 'Yes, every IP address is unique on the internet.'), txt('Ja, dann kann nur eine Wohnung ins Internet.', 'Yes, then only one flat can use the internet.')],
    why: txt('Nach außen erscheint nur die öffentliche Adresse des Routers. Der Router übersetzt (NAT).', 'To the outside only the router’s public address appears. The router translates (NAT).'),
    image: 'hausnummern',
  },
  {
    q: txt('Ein Ping an den Drucker bleibt ohne Antwort. Was folgt daraus sicher?', 'A ping to the printer gets no answer. What surely follows?'),
    right: txt('Nur, dass keine Antwort ankam. Die Ursache muss man eingrenzen.', 'Only that no answer arrived. The cause must be narrowed down.'),
    wrong: [txt('Der Drucker ist ausgeschaltet.', 'The printer is switched off.'), txt('Das Kabel ist gebrochen.', 'The cable is broken.')],
    why: txt('Eine Firewall kann Ping blockieren, auch ein falsches Gateway oder eine falsche Adresse verhindern die Antwort.', 'A firewall can block ping, and a wrong gateway or address also prevents the answer.'),
    image: 'drucker',
  },
];

const HOME_CAUSES: { cause: Cause; text: Txt }[] = [
  { cause: 'duplicate', text: txt('Zwei Geräte haben dieselbe Adresse.', 'Two devices have the same address.') },
  { cause: 'wrongNet', text: txt('Eine Adresse liegt im falschen Netz.', 'One address is in the wrong network.') },
  { cause: 'wrongGateway', text: txt('Ein Standardgateway ist falsch.', 'One default gateway is wrong.') },
  { cause: 'netAddress', text: txt('Ein Gerät hat die Broadcast-Adresse.', 'One device has the broadcast address.') },
];

/** Vier Geräte mit genau einem Fehler der gewünschten Art. */
export function faultyHome(cause: Cause, victim: DevId, rand: () => number): HomeConfig {
  const hosts = shuffle([20, 30, 40, 50, 60, 70], rand);
  const cfg = {} as HomeConfig;
  DEVICES.forEach((id, i) => {
    cfg[id] = { link: id === 'phone' ? 'wlan' : 'cable', source: 'manual', ip: `192.168.1.${hosts[i]}`, prefix: 24, gateway: ROUTER_LAN };
  });
  const v = cfg[victim];
  if (cause === 'duplicate') {
    const other = DEVICES.find((id) => id !== victim)!;
    v.ip = cfg[other].ip;
  } else if (cause === 'wrongNet') v.ip = `192.168.${rand() < 0.5 ? 0 : 2}.${v.ip.split('.')[3]}`;
  else if (cause === 'wrongGateway') v.gateway = `192.168.1.${rand() < 0.5 ? 254 : 2}`;
  else if (cause === 'netAddress') v.ip = '192.168.1.255';
  return cfg;
}

const PORT_LABEL = (ports: number[]): Txt =>
  ports.length === 0
    ? txt('gar nicht weitergeleitet', 'not passed on at all')
    : ports.length === 1
      ? txt(`nur an Anschluss ${ports[0]}`, `only to port ${ports[0]}`)
      : txt(`an die Anschlüsse ${ports.join(', ')}`, `to ports ${ports.join(', ')}`);

/** Große Zahlen in Gruppen wie in den Ansichten. */
const big = (x: number, l: 'de' | 'en'): string => formatNumber(x, l);

const NETS_ADV = ['10', '172.16', '192.168'];

export function makeTask(n: number): NetTask {
  const rand = seededRandom(n * 7919 + 4127);
  rand();
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const base = { n, kind, level: kind <= 6 ? ('basic' as const) : ('advanced' as const), options: null, answer: 0, table: null };
  /** Zufällige private Adresse mit nicht zu kleinen Zahlen. */
  const address = (): string => {
    const head = pick(NETS_ADV);
    return head === '10' ? `10.${int(0, 250)}.${int(0, 250)}.${int(1, 250)}` : `${head}.${int(0, 250)}.${int(1, 250)}`;
  };
  /** Wie `address`, aber weder Netz- noch Broadcast-Adresse bei /p. */
  const device = (p: number): string => {
    const x = ipToInt(address())!;
    return intToIp(x === networkInt(x, p) ? x + 1 : x === broadcastInt(x, p) ? x - 1 : x);
  };
  switch (kind) {
    case 1: {
      const right = pick([`10.${int(1, 200)}.${int(0, 200)}.${int(1, 200)}`, `172.${int(16, 31)}.${int(0, 200)}.${int(1, 200)}`, `192.168.${int(0, 200)}.${int(1, 200)}`]);
      const wrong = shuffle([`192.0.2.${int(1, 200)}`, `198.51.100.${int(1, 200)}`, `203.0.113.${int(1, 200)}`], rand);
      return {
        ...base,
        ...choice([right, wrong[0]!, wrong[1]!].map(same), rand),
        question: txt('Welche Adresse stammt aus einem privaten Netz?', 'Which address is from a private network?'),
        solution: txt(
          `${right} liegt in einem privaten Bereich: 10.x.x.x, 172.16.x.x bis 172.31.x.x oder 192.168.x.x. Die anderen beiden sind für Beispiele reserviert.`,
          `${right} is in a private range: 10.x.x.x, 172.16.x.x to 172.31.x.x or 192.168.x.x. The other two are reserved for examples.`,
        ),
        image: 'klingelschild',
      };
    }
    case 2: {
      const p = pick([24, 25, 26, 27, 28, 29, 30]);
      return {
        ...base,
        answer: hostCount(p),
        question: txt(`Ein Netz hat die Maske /${p}. Wie viele Geräteadressen gibt es darin (ohne Netzadresse und Broadcast)?`, `A network has the mask /${p}. How many device addresses does it have (without network address and broadcast)?`),
        solution: txt(
          `Der Hostteil hat 32 − ${p} = ${32 - p} Bit, also ${big(2 ** (32 - p), 'de')} Adressen. Netzadresse und Broadcast zählen nicht: ${hostCount(p)}.`,
          `The host part has 32 − ${p} = ${32 - p} bits, so ${2 ** (32 - p)} addresses. Network address and broadcast do not count: ${hostCount(p)}.`,
        ),
        image: 'hausnummern',
      };
    }
    case 3: {
      const third = int(0, 250);
      const last = int(2, 253);
      const ip = `192.168.${third}.${last}`;
      const net = `192.168.${third}.0`;
      return {
        ...base,
        ...choice([net, `192.168.${third}.255`, `192.168.0.0`, `192.168.${third}.1`].map(same), rand),
        question: txt(`Die Adresse ${ip} hat die Maske 255.255.255.0 (/24). Wie lautet die Netzadresse?`, `The address ${ip} has the mask 255.255.255.0 (/24). What is the network address?`),
        solution: txt(`Bei /24 sind die ersten drei Zahlen der Netzteil. Im Hostteil werden alle Bit 0: ${net}.`, `With /24 the first three numbers are the network part. In the host part all bits become 0: ${net}.`),
        image: 'telefon',
      };
    }
    case 4: {
      const f = FACTS[Math.floor((n - 1) / TASK_COUNT) % FACTS.length]!;
      return { ...base, ...choice([f.right, ...f.wrong], rand), question: f.q, solution: f.why, image: f.image };
    }
    case 5: {
      const hosts = ['A', 'B', 'C', 'D'];
      const src = int(0, 3);
      const dst = (src + int(1, 3)) % 4;
      const known = shuffle([0, 1, 2, 3], rand).slice(0, int(1, 3));
      // In der Hälfte der Aufgaben ist das Ziel bekannt, sonst sicher unbekannt
      const knows = rand() < 0.5;
      const table = new Set(known.filter((i) => i !== dst));
      if (knows) table.add(dst);
      else if (!table.size) table.add(src);
      const map = new Map([...table].sort().map((i) => [hosts[i]!, i + 1] as [string, number]));
      const run = switchForward(map, { src: hosts[src]!, dst: hosts[dst]!, inPort: src + 1 }, 4);
      const others = [1, 2, 3, 4].filter((p) => p !== src + 1);
      const options = [run.out, others, [1, 2, 3, 4], [], [dst + 1]].map(PORT_LABEL);
      return {
        ...base,
        ...choice(options, rand),
        table: {
          head: [txt('Gerät', 'Device'), txt('MAC-Adresse', 'MAC address'), txt('Anschluss', 'Port')],
          rows: [...map].map(([h, p]) => [same(h), same(hostMac(h as HostKey)), same(String(p))]),
          widths: [0.6, 1.5, 0.8],
        },
        question: txt(
          `Ein Switch hat die Anschlüsse 1 bis 4 (Geräte A bis D in dieser Reihenfolge). Er kennt nur die Einträge der Tabelle. ${hosts[src]} sendet an ${hosts[dst]}. Wohin leitet der Switch den Rahmen?`,
          `A switch has ports 1 to 4 (devices A to D in this order). It knows only the entries in the table. ${hosts[src]} sends to ${hosts[dst]}. Where does the switch forward the frame?`,
        ),
        solution:
          run.action === 'unicast'
            ? txt(`${hosts[dst]} steht in der Tabelle: Der Rahmen geht nur an Anschluss ${dst + 1}.`, `${hosts[dst]} is in the table: the frame goes only to port ${dst + 1}.`)
            : txt(`${hosts[dst]} ist unbekannt: Der Switch schickt an alle Anschlüsse außer dem Eingang (${others.join(', ')}).`, `${hosts[dst]} is unknown: the switch sends to all ports except the incoming one (${others.join(', ')}).`),
        image: 'briefkaesten',
      };
    }
    case 6: {
      const c = pick(HOME_CAUSES);
      const victim = pick(DEVICES);
      const cfg = faultyHome(c.cause, victim, rand);
      const bad = diagnose(cfg, true).find((d) => d.cause === c.cause)!;
      return {
        ...base,
        ...choice([c.text, ...HOME_CAUSES.filter((x) => x !== c).map((x) => x.text)], rand),
        table: {
          head: [txt('Gerät', 'Device'), txt('IP /24', 'IP /24'), txt('Gateway', 'Gateway')],
          rows: DEVICES.map((id) => [DEVICE_NAME[id], same(cfg[id].ip), same(cfg[id].gateway)]),
          widths: [0.8, 1.1, 1],
        },
        question: txt('Der Router hat die Adresse 192.168.1.1/24. Was ist im Heimnetz falsch eingestellt?', 'The router has the address 192.168.1.1/24. What is set wrongly in the home network?'),
        solution: txt(
          `${DEVICE_NAME[bad.id].de}: ${c.text.de.replace(/\.$/, '')} (Adresse ${bad.ip}, Gateway ${bad.gateway}).`,
          `${DEVICE_NAME[bad.id].en}: ${c.text.en.replace(/\.$/, '')} (address ${bad.ip}, gateway ${bad.gateway}).`,
        ),
        image: DEVICE_IMAGE[victim],
      };
    }
    case 7:
    case 8: {
      const p = pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29]);
      const ip = device(p);
      const num = ipToInt(ip)!;
      const net = intToIp(networkInt(num, p));
      const bc = intToIp(broadcastInt(num, p));
      const want = kind === 7 ? net : bc;
      const near = (q: number) => intToIp((kind === 7 ? networkInt : broadcastInt)(num, q));
      const wrong = [near(p + 1), near(p - 1), kind === 7 ? bc : net, near(24), near(16), ip].filter((x) => x !== want);
      const block = 2 ** (32 - p);
      return {
        ...base,
        ...choice([want, ...wrong.filter((x, i) => wrong.indexOf(x) === i).slice(0, 3)].map(same), rand),
        question:
          kind === 7
            ? txt(`${ip}/${p}: Wie lautet die Netzadresse?`, `${ip}/${p}: what is the network address?`)
            : txt(`${ip}/${p}: Wie lautet die Broadcast-Adresse?`, `${ip}/${p}: what is the broadcast address?`),
        solution:
          kind === 7
            ? txt(`Maske /${p} = ${maskText(p)}. Adresse UND Maske ergibt ${net} (Blöcke von ${big(block, 'de')} Adressen).`, `Mask /${p} = ${maskText(p)}. Address AND mask gives ${net} (blocks of ${big(block, 'en')} addresses).`)
            : txt(`Netzadresse ${net}. Alle Hostbit auf 1 gesetzt ergibt ${bc} (Block mit ${big(block, 'de')} Adressen).`, `Network address ${net}. Setting all host bits to 1 gives ${bc} (block of ${big(block, 'en')} addresses).`),
        image: 'umschlag',
      };
    }
    case 9: {
      const p = pick([16, 17, 18, 19, 20, 21, 22, 23]);
      return {
        ...base,
        answer: hostCount(p),
        question: txt(`Wie viele Geräteadressen hat ein Netz mit /${p} (Maske ${maskText(p)})?`, `How many device addresses does a network with /${p} (mask ${maskText(p)}) have?`),
        solution: txt(`2^${32 - p} − 2 = ${big(2 ** (32 - p), 'de')} − 2 = ${big(hostCount(p), 'de')}.`, `2^${32 - p} − 2 = ${big(2 ** (32 - p), 'en')} − 2 = ${big(hostCount(p), 'en')}.`),
        image: 'server',
      };
    }
    case 10: {
      const p = pick([17, 18, 20, 22, 25, 26, 27]);
      const a = device(p);
      const an = ipToInt(a)!;
      const inside = rand() < 0.5;
      // Gleiches Netz: B im Block von A; sonst im Nachbarblock
      const size = 2 ** (32 - p);
      let bn = networkInt(an, p) + 1 + int(0, size - 3);
      if (bn === an) bn = networkInt(an, p) + 1 + ((bn - networkInt(an, p)) % (size - 2));
      // Nachbarblock: das Bit direkt über dem Hostteil umdrehen (bleibt im privaten Bereich)
      if (!inside) bn = (bn ^ size) >>> 0;
      const b = intToIp(bn >>> 0);
      const na = intToIp(networkInt(an, p));
      const nb = intToIp(networkInt(ipToInt(b)!, p));
      const direct = sameNet(a, b, p);
      const yes = txt('A schickt direkt an B (gleiches Netz).', 'A sends straight to B (same network).');
      const no = txt('A schickt an sein Gateway (verschiedene Netze).', 'A sends to its gateway (different networks).');
      return {
        ...base,
        ...choice(direct ? [yes, no] : [no, yes], rand),
        question: txt(`A hat ${a}, B hat ${b}, beide mit /${p}. Was tut A?`, `A has ${a}, B has ${b}, both with /${p}. What does A do?`),
        solution: txt(`Netzadressen: A ${na}, B ${nb}. ${direct ? 'Sie sind gleich.' : 'Sie sind verschieden.'}`, `Network addresses: A ${na}, B ${nb}. ${direct ? 'They are equal.' : 'They are different.'}`),
        image: 'telefon',
      };
    }
    case 11: {
      const p = int(18, 28);
      const a = device(p);
      const an = ipToInt(a)!;
      // B stimmt in genau p Bit überein
      const flip = (1 << (31 - p)) >>> 0;
      // nicht ganz am Rand: sonst wäre B eine Netz- oder Broadcast-Adresse
      const low = Math.max(1, Math.min(2 ** (31 - p) - 2, Math.floor(rand() * 2 ** (31 - p))));
      let bn = ((((an ^ flip) & ~(flip - 1)) >>> 0) + low) >>> 0;
      // keine Endung .0 oder .255
      if ((bn & 255) === 0 || (bn & 255) === 255) bn = (bn ^ 1) >>> 0;
      const b = intToIp(bn);
      const best = longestCommonPrefix(a, b)!;
      return {
        ...base,
        answer: best,
        question: txt(`A = ${a}, B = ${b}. Welches ist das größte Präfix /n, bei dem beide noch im selben Netz liegen? Gib n ein.`, `A = ${a}, B = ${b}. What is the largest prefix /n with which both are still in the same network? Enter n.`),
        solution: txt(
          `Die ersten ${best} Bit stimmen überein, das ${best + 1}. Bit ist verschieden. Bei /${best} gleiches Netz (${intToIp(networkInt(an, best))}), bei /${best + 1} nicht mehr.`,
          `The first ${best} bits are equal, bit ${best + 1} differs. With /${best} they share a network (${intToIp(networkInt(an, best))}), with /${best + 1} no longer.`,
        ),
        image: 'hausnummern',
      };
    }
    default: {
      // Ping-Fälle: die Testergebnisse kommen aus dem Modell
      const c = PING_QUIZ[Math.floor(rand() * PING_QUIZ.length)]!;
      const rows = pingTable(c.kind);
      return {
        ...base,
        ...choice([c.text, ...PING_QUIZ.filter((x) => x !== c).map((x) => x.text)], rand),
        table: { head: [txt('Test', 'Test'), txt('Ergebnis', 'Result')], rows, widths: [1.5, 1] },
        question: txt('Der PC führt diese Tests aus. Was ist die wahrscheinlichste Ursache?', 'The PC runs these tests. What is the most likely cause?'),
        solution: c.why,
        image: 'laptop',
      };
    }
  }
}

const DEVICE_IMAGE: Record<DevId, ImageKey> = { laptop: 'laptop', phone: 'handy', printer: 'drucker', tv: 'fernseher' };

const PING_QUIZ: { kind: PingCase; text: Txt; why: Txt }[] = [
  {
    kind: 'gateway',
    text: txt('Das Standardgateway ist falsch eingetragen.', 'The default gateway is wrong.'),
    why: txt('Der Router antwortet auf Ping, außen geht nichts: Die Pakete werden an ein falsches Gateway geschickt.', 'The router answers ping but outside nothing works: packets are sent to a wrong gateway.'),
  },
  {
    kind: 'net',
    text: txt('Der PC hat eine Adresse aus dem falschen Netz.', 'The PC has an address from the wrong network.'),
    why: txt('Nur der Ping an sich selbst klappt, der Router ist nicht erreichbar: Adresse oder Maske passen nicht zum Netz.', 'Only the ping to itself works, the router is unreachable: address or mask do not fit the network.'),
  },
  {
    kind: 'off',
    text: txt('Der Drucker ist aus oder nicht verbunden.', 'The printer is off or not connected.'),
    why: txt('Alles andere klappt, aber auf ARP antwortet der Drucker nicht: Er ist nicht am Netz.', 'Everything else works but the printer does not answer ARP: it is not on the network.'),
  },
  {
    kind: 'firewall',
    text: txt('Der Drucker läuft, blockiert aber Ping.', 'The printer is running but blocks ping.'),
    why: txt('Die ARP-Antwort zeigt: Der Drucker ist am Netz. Er beantwortet nur den Ping nicht.', 'The ARP answer shows that the printer is on the network. It just does not answer the ping.'),
  },
];

/** Zeilen der Ping-Aufgabe: drei Testpings, dazu der Drucker. */
export function pingTable(c: PingCase): Txt[][] {
  const s = pingSetup(c);
  const names = { self: txt('Ping an sich selbst', 'Ping to itself'), gateway: txt('Ping an den Router', 'Ping to the router'), outside: txt('Ping nach außen', 'Ping outside') };
  const mark = (ok: boolean) => (ok ? txt('✓ Antwort', '✓ answer') : txt('✗ keine', '✗ none'));
  const rows: Txt[][] = testResults(c).map((q) => [names[q.id], mark(q.ok)]);
  if (c === 'off' || c === 'firewall') {
    const r = ping(s, s.printer.ip);
    rows.push([txt('Ping an den Drucker', 'Ping to the printer'), mark(r.ok)]);
    rows.push([txt('ARP-Antwort vom Drucker', 'ARP answer from printer'), r.fail === 'noArp' ? txt('✗ keine', '✗ none') : txt('✓ ja', '✓ yes')]);
  }
  return rows;
}

export function checkTask(task: NetTask, input: string): 'ok' | 'wrong' | 'invalid' {
  input = joinThousands(input, task.answer);
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
