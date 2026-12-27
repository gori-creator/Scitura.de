/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fälle wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell bzw. dem Netz-Baustein.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { longestMatch } from '../../../sim-core/info';
import { HEADER_BYTES, HOST_AT, hostTable, LINES, linked, pathMs, routeBetween, ROUTERS, traceOwn, txt, type HostId, type NodeId, type RouterId, type Txt } from './model';

export const TASK_COUNT = 12;

export interface RouteTask {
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
  /** Netzplan zur Aufgabe mit gekappten Leitungen. */
  map: string | null;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

const same = (s: string): Txt => txt(s, s);
const U = (s: string) => s.toUpperCase();
const way = (p: readonly string[]) => p.map(U).join(' → ');

const WORDS: [string[], string[]][] = [
  [
    ['Wir ', 'tref', 'fen ', 'uns'],
    ['We w', 'ill ', 'meet', ' now'],
  ],
  [
    ['Das ', 'Spie', 'l is', 't um 3'],
    ['The ', 'game', ' is ', 'at 3'],
  ],
  [
    ['Bitt', 'e Ku', 'chen', ' holen'],
    ['Plea', 'se g', 'et c', 'ake'],
  ],
  [
    ['Heut', 'e is', 't sc', 'hulfrei'],
    ['No s', 'choo', 'l to', 'day'],
  ],
];
const ORDERS = [
  [3, 1, 4, 2],
  [2, 4, 1, 3],
  [4, 1, 3, 2],
  [2, 1, 4, 3],
];

const PACKET_FACTS: { q: Txt; right: Txt; wrong: [Txt, Txt]; why: Txt }[] = [
  {
    q: txt('Ein Paket von sechs geht verloren. Was passiert?', 'One packet out of six gets lost. What happens?'),
    right: txt('Nur dieses eine Paket wird noch einmal geschickt.', 'Only this one packet is sent again.'),
    wrong: [txt('Die ganze Nachricht ist verloren.', 'The whole message is lost.'), txt('B rät den fehlenden Teil.', 'B guesses the missing part.')],
    why: txt('An den Nummern erkennt der Empfänger, welches Paket fehlt. Die anderen fünf behält er.', 'The numbers show the receiver which packet is missing. It keeps the other five.'),
  },
  {
    q: txt('Warum hat jedes Paket eine Nummer?', 'Why does each packet have a number?'),
    right: txt('Damit der Empfänger die Teile richtig ordnen kann.', 'So that the receiver can put the parts in order.'),
    wrong: [txt('Damit niemand mitlesen kann.', 'So that nobody can read it.'), txt('Damit Router die kleinste Nummer vorlassen.', 'So that routers let the lowest number go first.')],
    why: txt('Pakete können sich überholen. Die Nummer sagt, an welche Stelle der Inhalt gehört.', 'Packets can overtake each other. The number says where the content belongs.'),
  },
  {
    q: txt('Was steht im Kopf eines Pakets?', 'What is in the header of a packet?'),
    right: txt('Absender, Ziel und Nummer', 'Sender, destination and number'),
    wrong: [txt('Der ganze Weg mit allen Routern', 'The whole route with all routers'), txt('Die ganze Nachricht in Kurzform', 'The whole message in short form')],
    why: txt('Der Kopf ist wie die Aufschrift auf einem Paket. Den Weg finden die Router selbst.', 'The header is like the label on a parcel. The routers find the route themselves.'),
  },
];

const ROUTER_FACTS: typeof PACKET_FACTS = [
  {
    q: txt('Was weiß ein Router über den Weg eines Pakets?', 'What does a router know about the route of a packet?'),
    right: txt('Nur die nächste Station für jedes Ziel', 'Only the next station for each destination'),
    wrong: [txt('Jede Station bis zum Ziel', 'Every station up to the destination'), txt('Nichts, er schickt es irgendwohin', 'Nothing, it sends it anywhere')],
    why: txt('Eine Zeile der Tabelle heißt „Ziel → nächste Station“. Den Rest erledigt der nächste Router.', 'A row of the table says “destination → next station”. The next router does the rest.'),
  },
  {
    q: txt('Eine Leitung fällt aus. Wer sorgt für den Umweg?', 'A line fails. Who arranges the detour?'),
    right: txt('Die Router ändern ihre Tabellen.', 'The routers change their tables.'),
    wrong: [txt('Der Absender schreibt den neuen Weg ins Paket.', 'The sender writes the new route into the packet.'), txt('Eine Zentrale lenkt alle Pakete um.', 'A central office redirects all packets.')],
    why: txt('Router tauschen sich mit ihren Nachbarn aus und tragen neue Stationen ein.', 'Routers exchange information with their neighbours and enter new stations.'),
  },
  {
    q: txt('Im Netz stehen Laufzeiten. Welcher Weg ist der beste?', 'The network shows travel times. Which route is the best?'),
    right: txt('Der mit der kleinsten Summe der Laufzeiten', 'The one with the smallest total travel time'),
    wrong: [txt('Immer der mit den wenigsten Routern', 'Always the one with the fewest routers'), txt('Immer der mit den kürzesten Strichen im Plan', 'Always the one with the shortest lines on the map')],
    why: txt('Mehr Stationen können trotzdem schneller sein, wenn die Leitungen schnell sind.', 'More stations can still be faster if the lines are fast.'),
  },
];

/** Leitungen, deren Ausfall den Weg von A nach B ändert. */
const ON_ROUTE = LINES.filter((l) => routeBetween('a', 'b')!.path.join() !== routeBetween('a', 'b', new Set([l.code]))!.path.join());

/** Alle Wege ohne Wiederholung von A zum Ziel, der schnellste zuerst. */
function allWays(target: HostId, cut: ReadonlySet<string>): { path: NodeId[]; ms: number }[] {
  const list: { path: NodeId[]; ms: number }[] = [];
  const goal = HOST_AT[target];
  const go = (path: NodeId[]) => {
    const here = path[path.length - 1] as RouterId;
    if (here === goal) {
      list.push({ path: [...path, target], ms: pathMs([...path, target]) });
      return;
    }
    for (const n of linked(here)) if (!path.includes(n) && !LINES.some((l) => cut.has(l.code) && ((l.a === here && l.b === n) || (l.b === here && l.a === n)))) go([...path, n]);
  };
  go(['a', 'r1']);
  return list.sort((a, b) => a.ms - b.ms || a.path.length - b.path.length);
}

const NETS = [
  {
    rows: [
      ['10.0.0.0/8', 'R2'],
      ['10.4.0.0/16', 'R3'],
      ['0.0.0.0/0', 'R1'],
    ],
    ips: ['10.4.9.1', '10.5.0.7', '192.168.1.5'],
  },
  {
    rows: [
      ['192.168.0.0/16', 'R2'],
      ['192.168.7.0/24', 'R3'],
      ['0.0.0.0/0', 'R1'],
    ],
    ips: ['192.168.7.20', '192.168.8.20', '10.7.0.1'],
  },
  {
    rows: [
      ['172.16.0.0/16', 'R2'],
      ['172.16.5.0/24', 'R3'],
      ['0.0.0.0/0', 'R1'],
    ],
    ips: ['172.16.5.99', '172.16.50.9', '10.16.5.1'],
  },
] as const;

/** Eigene Tabellen für die Schleifen-Aufgabe: Ziel B, je Router die nächste Station. */
const LOOPS: Record<RouterId, RouterId | null>[] = [
  { r1: 'r2', r2: 'r4', r3: 'r1', r4: 'r3', r5: 'r6', r6: null },
  { r1: 'r3', r2: 'r5', r3: 'r4', r4: 'r3', r5: 'r6', r6: null },
  { r1: 'r2', r2: 'r5', r3: 'r6', r4: 'r2', r5: 'r4', r6: null },
  { r1: 'r3', r2: 'r1', r3: 'r4', r4: 'r5', r5: 'r6', r6: null },
  { r1: 'r2', r2: 'r5', r3: 'r1', r4: 'r3', r5: 'r6', r6: null },
];

export function makeTask(n: number): RouteTask {
  const rand = seededRandom(n * 7919 + 31);
  rand();
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const base = { n, kind, level: kind <= 6 ? ('basic' as const) : ('advanced' as const), options: null, answer: 0, map: null };
  switch (kind) {
    case 1: {
      const size = pick([4, 5, 6, 8]);
      const full = int(3, 6);
      const rest = int(1, size - 1);
      const len = full * size + rest;
      return {
        ...base,
        answer: full + 1,
        question: txt(`Eine Nachricht hat ${len} Zeichen. In jedes Paket passen ${size} Zeichen. Wie viele Pakete braucht man?`, `A message has ${len} characters. Each packet holds ${size} characters. How many packets are needed?`),
        solution: txt(
          `${full} volle Pakete enthalten ${full} · ${size} = ${full * size} Zeichen. ${rest === 1 ? 'Ein Zeichen bleibt' : `${rest} Zeichen bleiben`} übrig und ${rest === 1 ? 'braucht' : 'brauchen'} ein weiteres Paket: ${full + 1}.`,
          `${full} full packets hold ${full} · ${size} = ${full * size} characters. ${rest === 1 ? 'One character is' : `${rest} characters are`} left over and ${rest === 1 ? 'needs' : 'need'} one more packet: ${full + 1}.`,
        ),
      };
    }
    case 2: {
      const w = pick(WORDS);
      const order = pick(ORDERS);
      const show = (k: 0 | 1) => order.map((i) => `${i}: „${w[k][i - 1]!.replace(/ /g, '␣')}“`).join('   ');
      const mix = (o: number[]): Txt => txt(o.map((i) => w[0][i - 1]).join(''), o.map((i) => w[1][i - 1]).join(''));
      return {
        ...base,
        ...choice([mix([1, 2, 3, 4]), mix(order), mix([...order].reverse())], rand),
        question: txt(
          `Bei B kommen vier Pakete in dieser Reihenfolge an (␣ = Leerzeichen):\n${show(0)}\nWie heißt die Nachricht?`,
          `Four packets arrive at B in this order (␣ = space):\n${show(1)
            .replace(/„/g, '“')
            .replace(/“(?= {3}|$)/g, '”')}\nWhat is the message?`,
        ),
        solution: txt('Die Reihenfolge der Ankunft zählt nicht. B ordnet nach den Nummern 1, 2, 3, 4.', 'The order of arrival does not count. B sorts by the numbers 1, 2, 3, 4.'),
      };
    }
    case 3:
    case 6: {
      const f = pick(kind === 3 ? PACKET_FACTS : ROUTER_FACTS);
      return { ...base, ...choice([f.right, ...f.wrong], rand), question: f.q, solution: f.why };
    }
    case 4: {
      const r = pick(['r2', 'r3', 'r4'] as const);
      const t = hostTable(r);
      const h = pick(['a', 'b', 'c'] as const);
      const right = t.get(h)!.next!;
      const rows = (['a', 'b', 'c'] as const).map((x) => `${U(x)}\u00a0→\u00a0${U(t.get(x)!.next!)}`).join('     ');
      const wrong = shuffle(
        ROUTERS.filter((x) => x !== right && x !== r),
        rand,
      ).sort((a, b) => Number(linked(r).includes(b)) - Number(linked(r).includes(a)));
      return {
        ...base,
        ...choice(
          [right, wrong[0]!, wrong[1]!].map((x) => same(U(x))),
          rand,
        ),
        question: txt(
          `Tabelle von ${U(r)}, Ziel → nächste Station:\n${rows}\nEin Paket für Rechner ${U(h)} ist bei ${U(r)}. Wohin geht es als Nächstes?`,
          `Table of ${U(r)}, destination → next station:\n${rows}\nA packet for computer ${U(h)} is at ${U(r)}. Where does it go next?`,
        ),
        solution: txt(`In der Zeile für ${U(h)} steht ${U(right)}. Mehr muss ${U(r)} nicht wissen.`, `The row for ${U(h)} says ${U(right)}. That is all ${U(r)} needs to know.`),
      };
    }
    case 5: {
      const l = pick(ON_ROUTE);
      const cut = new Set<string>([l.code]);
      const ways = allWays('b', cut);
      return {
        ...base,
        map: l.code,
        ...choice(
          [ways[0]!, ways[1]!, ways[2]!].map((x) => same(way(x.path))),
          rand,
        ),
        question: txt(`Die Leitung ${U(l.a)}–${U(l.b)} ist gekappt. Welcher Weg von A nach B ist jetzt der schnellste?`, `The line ${U(l.a)}–${U(l.b)} is cut. Which route from A to B is the fastest now?`),
        solution: txt(
          `${way(ways[0]!.path)} dauert ${ways[0]!.ms} ms. Die anderen brauchen ${ways[1]!.ms} ms und ${ways[2]!.ms} ms.`,
          `${way(ways[0]!.path)} takes ${ways[0]!.ms} ms. The others need ${ways[1]!.ms} ms and ${ways[2]!.ms} ms.`,
        ),
      };
    }
    case 7: {
      const target = pick(['b', 'c'] as const);
      const l = pick(LINES);
      const best = routeBetween('a', target, new Set([l.code]))!;
      const sum = best.path
        .slice(1)
        .map((id, i) => pathMs([best.path[i] as NodeId, id as NodeId]))
        .join(' + ');
      return {
        ...base,
        map: l.code,
        answer: best.ms,
        question: txt(
          `Die Leitung ${U(l.a)}–${U(l.b)} ist gekappt. Die Leitungen zu den Rechnern brauchen je 1 ms. Wie viele Millisekunden dauert der schnellste Weg von A nach ${U(target)}?`,
          `The line ${U(l.a)}–${U(l.b)} is cut. The lines to the computers take 1 ms each. How many milliseconds does the fastest route from A to ${U(target)} take?`,
        ),
        solution: txt(`${way(best.path)}: ${sum} = ${best.ms} ms.`, `${way(best.path)}: ${sum} = ${best.ms} ms.`),
      };
    }
    case 8: {
      const slow = int(12, 18);
      const fast = int(5, 8);
      const gap = pick([2, 3]);
      const mid = slow - 2 * gap + pick([-1, 1]);
      const ends = [slow, gap + fast, 2 * gap + mid];
      const order = [1, 2, 3].sort((a, b) => ends[a - 1]! - ends[b - 1]!);
      const key = order.join(', ');
      const others = ['1, 2, 3', '3, 2, 1', '2, 1, 3', '2, 3, 1'].filter((x) => x !== key);
      return {
        ...base,
        ...choice([same(key), same(others[0]!), same(others[others.length - 1]!)], rand),
        question: txt(
          `A schickt alle ${gap} ms ein Paket los, Paket 1 bei 0 ms. Unterwegs brauchen Paket 1: ${slow} ms, Paket 2: ${fast} ms, Paket 3: ${mid} ms. In welcher Reihenfolge kommen sie an?`,
          `A sends off a packet every ${gap} ms, packet 1 at 0 ms. On the way packet 1 takes ${slow} ms, packet 2 ${fast} ms, packet 3 ${mid} ms. In which order do they arrive?`,
        ),
        solution: txt(
          `Ankunft: Paket 1 nach 0 + ${slow} = ${ends[0]} ms, Paket 2 nach ${gap} + ${fast} = ${ends[1]} ms, Paket 3 nach ${2 * gap} + ${mid} = ${ends[2]} ms. Reihenfolge: ${key}.`,
          `Arrival: packet 1 after 0 + ${slow} = ${ends[0]} ms, packet 2 after ${gap} + ${fast} = ${ends[1]} ms, packet 3 after ${2 * gap} + ${mid} = ${ends[2]} ms. Order: ${key}.`,
        ),
      };
    }
    case 9: {
      const own = pick(LOOPS);
      const t = traceOwn(own, 'b');
      const rows = ROUTERS.map((r) => `${U(r)}\u00a0→\u00a0${r === 'r6' ? 'B' : U(own[r]!)}`).join('   ');
      const loop = t.end === 'schleife';
      const ring = loop ? t.path.slice(t.path.indexOf(t.path[t.path.length - 1]!)) : ['r4', 'r3', 'r4'];
      const inLoop = (p: readonly string[]) => txt(`Es kreist: ${way(p)} …`, `It goes round: ${way(p)} …`);
      const arrives = txt('Es kommt bei B an.', 'It arrives at B.');
      const items = loop ? [inLoop(ring), arrives, txt('Es kehrt zu Rechner A zurück und bleibt dort.', 'It returns to computer A and stays there.')] : [arrives, inLoop(ring), txt('Es bleibt bei R1 liegen.', 'It gets stuck at R1.')];
      return {
        ...base,
        ...choice(items, rand),
        question: txt(`So geben die Router Pakete für B weiter:\n${rows}\nEin Paket für B startet bei R1. Was passiert?`, `This is how the routers pass on packets for B:\n${rows}\nA packet for B starts at R1. What happens?`),
        solution: loop
          ? txt(
              `Weg: ${way(t.path)}. ${U(t.path[t.path.length - 1]!)} war schon dran, also beginnt alles von vorn. Das ist eine Routingschleife.`,
              `Route: ${way(t.path)}. ${U(t.path[t.path.length - 1]!)} had its turn before, so it all starts again. This is a routing loop.`,
            )
          : txt(`Weg: ${way(t.path)}. Kein Router kommt zweimal vor.`, `Route: ${way(t.path)}. No router appears twice.`),
      };
    }
    case 10: {
      const cost = [int(1, 4), int(1, 4), int(2, 6)];
      const far = [int(5, 9), int(3, 9), int(1, 6)];
      const names = ['R2', 'R3', 'R4'];
      const sums = cost.map((c, i) => c + far[i]!);
      const best = Math.min(...sums);
      const calc = names.map((x, i) => `${x}: ${cost[i]} + ${far[i]} = ${sums[i]}`).join(', ');
      const list = (k: 0 | 1) => names.map((x, i) => (k ? `${x}: line ${cost[i]} ms, reports ${far[i]} ms` : `${x}: Leitung ${cost[i]} ms, meldet ${far[i]} ms`)).join('\n');
      return {
        ...base,
        answer: best,
        question: txt(
          `R1 hat drei Nachbarn. Jeder meldet seine Entfernung zum Ziel Z:\n${list(0)}\nWelche Entfernung zu Z trägt R1 ein (in ms)?`,
          `R1 has three neighbours. Each reports its distance to the destination Z:\n${list(1)}\nWhich distance to Z does R1 enter (in ms)?`,
        ),
        solution: txt(`Leitung + Meldung: ${calc}. Das Kleinste ist ${best} ms.`, `Line + report: ${calc}. The smallest is ${best} ms.`),
      };
    }
    case 11: {
      const net = pick(NETS);
      const ip = pick(net.ips);
      const i = longestMatch(
        ip,
        net.rows.map((x) => x[0]),
      );
      const [p, next] = net.rows[i]!;
      const rows = net.rows.map((x) => `${x[0]} → ${x[1]}`).join('\n');
      return {
        ...base,
        ...choice([next, ...net.rows.map((x) => x[1]).filter((x) => x !== next)].map(same), rand),
        question: txt(`In einer Routingtabelle steht:\n${rows}\nWohin geht ein Paket an ${ip}?`, `A routing table says:\n${rows}\nWhere does a packet to ${ip} go?`),
        solution:
          p === '0.0.0.0/0'
            ? txt('Keines der beiden anderen Netze passt. Dann gilt der Standardweg 0.0.0.0/0.', 'Neither of the other two networks fits. Then the default route 0.0.0.0/0 counts.')
            : txt(`${p} ist die passende Zeile mit dem längsten Präfix. Die genaueste Zeile gewinnt.`, `${p} is the fitting row with the longest prefix. The most precise row wins.`),
      };
    }
    default: {
      const size = pick([50, 100, 200]);
      const count = int(4, 9);
      const len = size * count;
      const sum = len + count * HEADER_BYTES;
      return {
        ...base,
        answer: sum,
        question: txt(
          `Eine Datei mit ${len} Byte wird in Pakete mit je ${size} Byte Inhalt zerlegt. Jedes Paket bekommt einen Kopf mit ${HEADER_BYTES} Byte. Wie viele Byte werden insgesamt verschickt?`,
          `A file of ${len} bytes is split into packets with ${size} bytes of content each. Every packet gets a header of ${HEADER_BYTES} bytes. How many bytes are sent in total?`,
        ),
        solution: txt(
          `${len} : ${size} = ${count} Pakete. ${len} + ${count} · ${HEADER_BYTES} = ${sum} Byte. Kleinere Pakete bedeuten mehr Köpfe.`,
          `${len} ÷ ${size} = ${count} packets. ${len} + ${count} · ${HEADER_BYTES} = ${sum} bytes. Smaller packets mean more headers.`,
        ),
      };
    }
  }
}

export function checkTask(task: RouteTask, input: string): 'ok' | 'wrong' | 'invalid' {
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
