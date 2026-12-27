/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Fälle und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import {
  DST_IP,
  ETH_HEADER,
  ETH_TRAILER,
  FIELD_ITEMS,
  IP_HEADER,
  LAYERS,
  maxPayload,
  OSI,
  overhead,
  path,
  PROTOCOL_ITEMS,
  runTcp,
  sections,
  SRC_IP,
  transportHeader,
  txt,
  type Transport,
  type Txt,
} from './model';

export const TASK_COUNT = 12;

export interface LayerTask {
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
}

type Rand = () => number;
type Body = Pick<LayerTask, 'question' | 'options' | 'answer' | 'solution'>;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const int = (min: number, max: number, rand: Rand): number => min + Math.floor(rand() * (max - min + 1));

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

const same = (s: string): Txt => txt(s, s);
const layerOptions = (): Txt[] => LAYERS.map((l) => l.name);
const deNum = (n: number, lang: 'de' | 'en'): string => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
const both = (make: (n: (v: number) => string) => string): Txt => txt(make((v) => deNum(v, 'de')), make((v) => deNum(v, 'en')));

/** 1: Kopffeld → Schicht. */
function fieldTask(rand: Rand): Body {
  const f = pick(FIELD_ITEMS, rand);
  return {
    question: txt(`In welcher Schicht wird „${f.label.de}“ hinzugefügt?`, `Which layer adds “${f.label.en}”?`),
    options: layerOptions(),
    answer: f.layer,
    solution: f.why,
  };
}

/** 2: Protokoll → Schicht. */
function protocolTask(rand: Rand): Body {
  const p = pick(
    PROTOCOL_ITEMS.filter((i) => !i.id.startsWith('q-')),
    rand,
  );
  return {
    question: txt(`Zu welcher Schicht gehört ${p.label.de}?`, `Which layer does ${p.label.en} belong to?`),
    options: layerOptions(),
    answer: p.layer,
    solution: p.why,
  };
}

/** 3: Reihenfolge beim Ein- und Auspacken. */
function orderTask(rand: Rand): Body {
  const T: Txt = txt('den Transportkopf (TCP oder UDP)', 'the transport header (TCP or UDP)');
  const I: Txt = txt('den IP-Kopf', 'the IP header');
  const L: Txt = txt('den Rahmenkopf mit MAC-Adressen', 'the frame header with MAC addresses');
  const N: Txt = txt('gar nichts, die Daten sind fertig', 'nothing at all, the data are ready');
  const cases: { q: Txt; right: Txt; why: Txt }[] = [
    { q: txt('Der Sender hat die Nachricht geschrieben. Was fügt er als Erstes davor?', 'The sender has written the message. What does it add in front first?'), right: T, why: txt('Von oben nach unten: zuerst die Transportschicht.', 'From top to bottom: the transport layer comes first.') },
    { q: txt('Der Sender hat den Transportkopf davorgesetzt. Was kommt als Nächstes?', 'The sender has added the transport header. What comes next?'), right: I, why: txt('Nach dem Transport folgt die Internetschicht.', 'After transport comes the internet layer.') },
    { q: txt('Der Sender hat den IP-Kopf davorgesetzt. Was kommt als Nächstes?', 'The sender has added the IP header. What comes next?'), right: L, why: txt('Zuletzt die Netzzugangsschicht, mit Kopf und Prüfsumme.', 'Last the network access layer, with header and check sum.') },
    { q: txt('Der Empfänger bekommt den Rahmen. Was nimmt er zuerst ab?', 'The receiver gets the frame. What does it remove first?'), right: L, why: txt('Auspacken geht in umgekehrter Reihenfolge: außen zuerst.', 'Unpacking goes in reverse order: outermost first.') },
    { q: txt('Der Empfänger hat den Rahmenkopf abgenommen. Was nimmt er als Nächstes ab?', 'The receiver has removed the frame header. What does it remove next?'), right: I, why: txt('Unter dem Rahmenkopf liegt der IP-Kopf.', 'Below the frame header lies the IP header.') },
    { q: txt('Der Empfänger hat den IP-Kopf abgenommen. Was nimmt er als Nächstes ab?', 'The receiver has removed the IP header. What does it remove next?'), right: T, why: txt('Dann folgt der Transportkopf; danach liegt die Nachricht frei.', 'Then the transport header follows; after that the message is free.') },
  ];
  const c = pick(cases, rand);
  return { question: c.q, ...choice([c.right, ...[T, I, L, N].filter((o) => o !== c.right)], rand), solution: c.why };
}

/** 4: Welche Angabe findet was? */
function addressTask(rand: Rand): Body {
  const PORT = txt('die Portnummer', 'the port number');
  const IP = txt('die IP-Adresse', 'the IP address');
  const MAC = txt('die MAC-Adresse', 'the MAC address');
  const NAME = txt('der Domainname', 'the domain name');
  const cases = [
    { q: txt('Auf einem Rechner laufen Browser und Mailprogramm. Woran erkennt der Rechner, welches Programm eine Nachricht bekommt?', 'A browser and a mail program run on a computer. How does it know which program gets a message?'), right: PORT, why: txt('Der Zielport im Transportkopf nennt das Programm.', 'The destination port in the transport header names the program.') },
    { q: txt('Was bleibt auf dem ganzen Weg gleich und führt ein Paket zum Zielrechner in einem anderen Netz?', 'What stays the same all the way and leads a packet to the destination computer in another network?'), right: IP, why: txt('Router leiten nach der Ziel-IP-Adresse weiter.', 'Routers forward by the destination IP address.') },
    { q: txt('Womit sagt ein Gerät, welches Gerät im selben Netz den Rahmen als Nächstes bekommen soll?', 'What does a device use to say which device in the same network gets the frame next?'), right: MAC, why: txt('MAC-Adressen gelten nur bis zum nächsten Gerät.', 'MAC addresses are only valid up to the next device.') },
    { q: txt('Was tippt eine Person ein und ein DNS-Server übersetzt in eine Adresse?', 'What does a person type and a DNS server translates into an address?'), right: NAME, why: txt('DNS liefert zum Namen die IP-Adresse.', 'DNS returns the IP address for the name.') },
  ];
  const c = pick(cases, rand);
  return { question: c.q, ...choice([c.right, ...[PORT, IP, MAC, NAME].filter((o) => o !== c.right)], rand), solution: c.why };
}

/** 5: Verbindungsaufbau und Verlust. */
function handshakeTask(rand: Rand): Body {
  const SYN = same('SYN');
  const SA = same('SYN-ACK');
  const ACK = same('ACK');
  const RE = txt('dasselbe Paket noch einmal', 'the same packet once more');
  const cases = [
    { q: txt('Welche Nachricht schickt der Client zuerst, um eine TCP-Verbindung aufzubauen?', 'Which message does the client send first to set up a TCP connection?'), right: SYN, why: txt('Zuerst SYN, dann SYN-ACK vom Server, dann ACK vom Client.', 'First SYN, then SYN-ACK from the server, then ACK from the client.') },
    { q: txt('Der Server hat ein SYN bekommen. Was antwortet er?', 'The server has received a SYN. What does it answer?'), right: SA, why: txt('Der Server bestätigt das SYN und schickt sein eigenes SYN: SYN-ACK.', 'The server acknowledges the SYN and sends its own SYN: SYN-ACK.') },
    { q: txt('Der Client hat SYN-ACK bekommen. Was schickt er jetzt?', 'The client has received SYN-ACK. What does it send now?'), right: ACK, why: txt('Mit dem dritten Schritt, ACK, steht die Verbindung.', 'With the third step, ACK, the connection is established.') },
    { q: txt('Ein Datenpaket geht verloren. Die Bestätigung bleibt aus. Was macht der Sender nach Ablauf der Wartezeit?', 'A data packet is lost. The acknowledgement does not come. What does the sender do after the timeout?'), right: RE, why: txt('TCP wiederholt das älteste unbestätigte Paket.', 'TCP repeats the oldest unacknowledged packet.') },
  ];
  const c = pick(cases, rand);
  return { question: c.q, ...choice([c.right, ...[SYN, SA, ACK, RE].filter((o) => o !== c.right)], rand), solution: c.why };
}

/** 6: TCP oder UDP? */
function choiceTask(rand: Rand): Body {
  const TCP = txt('TCP, weil alles vollständig und in Reihenfolge ankommen muss', 'TCP, because everything must arrive complete and in order');
  const UDP = txt('UDP, weil zu spät angekommene Daten nichts mehr nützen', 'UDP, because data that arrive too late are useless');
  const UDPQ = txt('UDP, weil eine kurze Frage keinen Verbindungsaufbau lohnt', 'UDP, because a short question is not worth setting up a connection');
  const cases = [
    { q: txt('Du lädst ein Programm herunter.', 'You download a program.'), right: TCP, why: txt('Fehlt ein Byte, ist das Programm unbrauchbar.', 'If one byte is missing, the program is unusable.') },
    { q: txt('Du verschickst eine E-Mail mit Anhang.', 'You send an email with an attachment.'), right: TCP, why: txt('Die Mail muss vollständig sein.', 'The mail must be complete.') },
    { q: txt('Du überweist Geld in einem Onlinedienst.', 'You transfer money in an online service.'), right: TCP, why: txt('Hier darf nichts fehlen oder vertauscht sein.', 'Nothing may be missing or swapped here.') },
    { q: txt('Du telefonierst mit Bild über das Netz.', 'You make a video call over the network.'), right: UDP, why: txt('Eine kurze Lücke ist besser als eine lange Pause.', 'A short gap is better than a long pause.') },
    { q: txt('Ein Actionspiel im Netz schickt ständig die Positionen der Figuren.', 'An online action game keeps sending the positions of the characters.'), right: UDP, why: txt('Eine alte Position ist wertlos, die nächste Meldung ersetzt sie.', 'An old position is worthless; the next message replaces it.') },
    { q: txt('Dein Rechner fragt nach der IP-Adresse zu www.example.', 'Your computer asks for the IP address of www.example.'), right: UDPQ, why: txt('DNS nutzt meist UDP; bleibt die Antwort aus, fragt man erneut.', 'DNS mostly uses UDP; if no answer comes, ask again.') },
  ];
  const c = pick(cases, rand);
  return { question: c.q, ...choice([c.right, ...[TCP, UDP, UDPQ].filter((o) => o !== c.right)], rand), solution: c.why };
}

/** 7: Adressen auf einem Abschnitt. */
function sectionTask(rand: Rand): Body {
  const routers = 2;
  const list = sections(routers);
  const k = int(1, list.length, rand);
  const sec = list[k - 1]!;
  const way = path(routers);
  const what = pick(['dmac', 'smac', 'dip'] as const, rand);
  const where = txt(`Weg: A → R1 → R2 → B. Auf Abschnitt ${k} (${way[k - 1]!.name.de} → ${way[k]!.name.de}):`, `Route: A → R1 → R2 → B. On section ${k} (${way[k - 1]!.name.en} → ${way[k]!.name.en}):`);
  if (what === 'dip') {
    const options = [DST_IP, SRC_IP, '192.0.2.1', '203.0.113.5'].map(same);
    return {
      question: txt(`${where.de} Welche Ziel-IP-Adresse steht im IP-Kopf?`, `${where.en} Which destination IP address is in the IP header?`),
      ...choice(options, rand),
      solution: txt(`Die Ziel-IP ${DST_IP} (B) bleibt auf allen Abschnitten gleich.`, `The destination IP ${DST_IP} (B) stays the same on all sections.`),
    };
  }
  const right = what === 'dmac' ? sec.dstMac : sec.srcMac;
  const all = [...new Set(sections(routers).flatMap((s) => [s.srcMac, s.dstMac]))];
  const options = [right, ...shuffle(all.filter((m) => m !== right), rand).slice(0, 3)].map(same);
  return {
    question: txt(`${where.de} Welche ${what === 'dmac' ? 'Ziel' : 'Quell'}-MAC-Adresse steht im Rahmen?`, `${where.en} Which ${what === 'dmac' ? 'destination' : 'source'} MAC address is in the frame?`),
    ...choice(options, rand),
    solution: txt(
      `Auf jedem Abschnitt gehört die MAC-Adresse zu den beiden Geräten an diesem Kabel: hier ${right} (${(what === 'dmac' ? sec.to : sec.from).name.de}).`,
      `On each section the MAC addresses belong to the two devices on that cable: here ${right} (${(what === 'dmac' ? sec.to : sec.from).name.en}).`,
    ),
  };
}

/** 8: OSI auf TCP/IP abbilden. */
function osiTask(rand: Rand): Body {
  const o = pick(OSI, rand);
  return {
    question: txt(`Zu welcher Schicht des TCP/IP-Modells gehört die OSI-Schicht ${o.no} „${o.name.de}“?`, `Which TCP/IP layer does OSI layer ${o.no} “${o.name.en}” belong to?`),
    options: layerOptions(),
    answer: o.layer,
    solution: txt(
      `OSI ${o.no} gehört zu „${LAYERS[o.layer]!.name.de}“. TCP/IP fasst die OSI-Schichten 5 bis 7 zur Anwendung und 1 bis 2 zum Netzzugang zusammen.`,
      `OSI ${o.no} belongs to “${LAYERS[o.layer]!.name.en}”. TCP/IP merges OSI layers 5 to 7 into application and 1 and 2 into network access.`,
    ),
  };
}

const proto = (rand: Rand): Transport => (rand() < 0.5 ? 'tcp' : 'udp');

/** 9: Länge eines Rahmens in Byte. */
function sizeTask(rand: Rand): Body {
  const t = proto(rand);
  const d = int(2, 140, rand) * 10;
  const h = transportHeader(t);
  const total = d + h + IP_HEADER + ETH_HEADER + ETH_TRAILER;
  const P = t.toUpperCase();
  return {
    question: txt(
      `Ein Rahmen trägt ${d} B Nutzdaten über ${P}. Kopfgrößen: Ethernet 14 B und Prüfsumme 4 B, IPv4 20 B, ${P} ${h} B. Wie viele Byte hat der ganze Rahmen?`,
      `A frame carries ${d} B of payload over ${P}. Header sizes: Ethernet 14 B and check sum 4 B, IPv4 20 B, ${P} ${h} B. How many bytes does the whole frame have?`,
    ),
    options: null,
    answer: total,
    solution: both((f) => `${f(d)} + ${h} + 20 + 14 + 4 = ${f(total)} B`),
  };
}

/** 10: Anteil der Köpfe in Prozent. */
function shareTask(rand: Rand): Body {
  const t = proto(rand);
  const h = transportHeader(t) + IP_HEADER + ETH_HEADER + ETH_TRAILER;
  let d = 20;
  // Nur Zahlen, bei denen das Runden eindeutig ist
  for (let i = 0; i < 50; i++) {
    d = int(2, 120, rand) * 5 + 10;
    const frac = (100 * h) / (d + h);
    if (Math.abs(frac - Math.floor(frac) - 0.5) > 0.1) break;
  }
  const share = Math.round((100 * h) / (d + h));
  const P = t.toUpperCase();
  return {
    question: txt(
      `Ein Rahmen trägt ${d} B Nutzdaten über ${P}. Alles andere (Ethernet 14 + 4, IPv4 20, ${P} ${transportHeader(t)}) sind ${h} B. Wie viel Prozent des Rahmens sind Köpfe? Runde auf ganze Prozent.`,
      `A frame carries ${d} B of payload over ${P}. Everything else (Ethernet 14 + 4, IPv4 20, ${P} ${transportHeader(t)}) is ${h} B. What percentage of the frame are headers? Round to whole percent.`,
    ),
    options: null,
    answer: share,
    solution: txt(`${h} : (${d} + ${h}) = ${h} : ${d + h} ≈ ${share} %`, `${h} : (${d} + ${h}) = ${h} : ${d + h} ≈ ${share} %`),
  };
}

/** 11: Anzahl der Rahmen für eine Datei. */
function framesTask(rand: Rand): Body {
  const t = proto(rand);
  const size = maxPayload(t);
  const bytes = int(3, 60, rand) * 1000;
  const o = overhead(bytes, t);
  const P = t.toUpperCase();
  return {
    question: txt(
      `${deNum(bytes, 'de')} B werden über ${P} geschickt. In einen Rahmen passen höchstens ${deNum(size, 'de')} B Nutzdaten. Wie viele Rahmen werden mindestens gebraucht?`,
      `${deNum(bytes, 'en')} B are sent over ${P}. One frame holds at most ${deNum(size, 'en')} B of payload. How many frames are needed at least?`,
    ),
    options: null,
    answer: o.count,
    solution: txt(
      `${deNum(bytes, 'de')} : ${deNum(size, 'de')} ≈ ${(bytes / size).toLocaleString('de-DE', { maximumFractionDigits: 2 })}, aufgerundet ${o.count} Rahmen. Der letzte ist nur teilweise gefüllt.`,
      `${deNum(bytes, 'en')} : ${deNum(size, 'en')} ≈ ${(bytes / size).toLocaleString('en-US', { maximumFractionDigits: 2 })}, rounded up ${o.count} frames. The last one is only partly filled.`,
    ),
  };
}

/** 12: Verlust bei TCP nachvollziehen. */
function lossTask(rand: Rand): Body {
  if (rand() < 0.5) {
    const k = int(1, 3, rand);
    const m = int(k + 1, 4, rand);
    const run = runTcp(4, 4, (x) => x.kind === 'data' && x.n === k && x.attempt === 1);
    // Bestätigung, die der Server beim Eintreffen von Paket m schickt
    const at = run.arrivedAt.get(m)!;
    const ack = run.events.find((e) => e.type === 'msg' && e.msg.kind === 'ack' && e.msg.sent >= at);
    const answer = ack && ack.type === 'msg' ? ack.msg.n : k;
    return {
      question: txt(
        `TCP sendet die Pakete 1 bis 4 sofort hintereinander. Nur Paket ${k} geht beim ersten Mal verloren. Welche Nummer trägt die Bestätigung (ACK), die der Server nach Ankunft von Paket ${m} schickt?`,
        `TCP sends packets 1 to 4 right one after another. Only packet ${k} is lost the first time. Which number is in the acknowledgement (ACK) the server sends after packet ${m} arrives?`,
      ),
      options: null,
      answer,
      solution: txt(
        `ACK ${answer}: Die Bestätigung nennt die Nummer, die als Nächstes erwartet wird. Solange Paket ${k} fehlt, bleibt es ${k}.`,
        `ACK ${answer}: the acknowledgement names the number expected next. As long as packet ${k} is missing, it stays ${k}.`,
      ),
    };
  }
  const n = int(3, 8, rand);
  const j = int(1, 2, rand);
  const lostFirst = shuffle(Array.from({ length: n }, (_, i) => i + 1), rand).slice(0, j).sort((a, b) => a - b);
  const run = runTcp(n, n, (x) => x.kind === 'data' && x.attempt === 1 && lostFirst.includes(x.n));
  const sent = run.events.filter((e) => e.type === 'msg' && e.msg.kind === 'data').length;
  return {
    question: txt(
      `TCP überträgt ${n} Datenpakete. Beim ersten Versuch ${j === 1 ? `geht Paket ${lostFirst[0]} verloren` : `gehen die Pakete ${lostFirst.join(' und ')} verloren`}, sonst nichts. Wie viele Datensendungen sind insgesamt nötig?`,
      `TCP transfers ${n} data packets. On the first try ${j === 1 ? `packet ${lostFirst[0]} is lost` : `packets ${lostFirst.join(' and ')} are lost`}, nothing else. How many data transmissions are needed in total?`,
    ),
    options: null,
    answer: sent,
    solution: txt(`${n} Pakete + ${j} Wiederholung${j === 1 ? '' : 'en'} = ${sent} Sendungen. TCP verhindert den Verlust nicht, es gleicht ihn aus.`, `${n} packets + ${j} retransmission${j === 1 ? '' : 's'} = ${sent} transmissions. TCP does not prevent loss, it makes up for it.`),
  };
}

const KINDS = [fieldTask, protocolTask, orderTask, addressTask, handshakeTask, choiceTask, sectionTask, osiTask, sizeTask, shareTask, framesTask, lossTask];

/** Aufgabe zur Nummer 1 … 999. */
export function makeTask(n: number): LayerTask {
  const number = Math.max(1, Math.min(999, Math.round(n) || 1));
  const kind = ((number - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(number * 613 + 29);
  rand();
  return { n: number, kind, level: kind <= 6 ? 'basic' : 'advanced', ...KINDS[kind - 1]!(rand) };
}

export function checkTask(task: LayerTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const s = joinThousands(answer, task.answer).trim().replace(/\s*(%|B|Byte|bytes)$/i, '');
  if (!/^\d{1,3}(\.\d{3})?$|^\d{1,5}$/.test(s)) return 'invalid';
  const v = Number(s.replace('.', ''));
  if (task.options) return v >= 1 && v <= task.options.length ? (v - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  return v === task.answer ? 'ok' : 'wrong';
}
