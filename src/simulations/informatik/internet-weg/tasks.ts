/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Adressen und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell bzw. dem Netz-Baustein.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { hostParts } from '../../../sim-core/info';
import { DEVICES, dnsSteps, edgeMs, HTTP, loadSum, nodeOf, PUBLIC_IP, routeTo, sendTime, SETUP_TRIPS, txt, type NodeId, type SiteId, type Txt } from './model';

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

/** Wer macht was? Richtige Station und Begründung. */
const JOBS: { q: Txt; right: string; why: Txt }[] = [
  {
    q: txt('Welches Gerät nennt zu einem Namen die IP-Adresse?', 'Which device gives the IP address for a name?'),
    right: 'dns',
    why: txt('Der DNS-Server arbeitet wie ein Telefonbuch: Name rein, Nummer raus.', 'The DNS server works like a phone book: name in, number out.'),
  },
  {
    q: txt('Auf welchem Gerät liegt die Webseite, bevor du sie öffnest?', 'On which device is the web page stored before you open it?'),
    right: 'a',
    why: txt('Die Seite liegt auf dem Webserver. Dein Browser holt sie erst, wenn du sie öffnest.', 'The page is on the web server. Your browser only fetches it when you open it.'),
  },
  {
    q: txt('Welches Gerät verbindet die Geräte zu Hause mit dem Provider?', 'Which device connects the devices at home to the provider?'),
    right: 'heim',
    why: txt('Der Heimrouter verbindet das Heimnetz mit dem Provider. Das WLAN reicht nur bis zu ihm.', 'The home router connects the home network to the provider. The Wi-Fi only reaches as far as it.'),
  },
  {
    q: txt('Welche Geräte leiten Daten im Internet von Station zu Station weiter?', 'Which devices pass data on from station to station on the internet?'),
    right: 'r1',
    why: txt('Router lesen die Zieladresse und geben die Daten an die nächste Station weiter.', 'Routers read the destination address and pass the data on to the next station.'),
  },
];
const JOB_NAMES: Record<string, Txt> = { dns: txt('DNS-Server', 'DNS server'), a: txt('Webserver', 'Web server'), heim: txt('Heimrouter', 'Home router'), r1: txt('Router', 'Router') };

const HOSTS = ['www.zoo.example', 'blog.radio.test', 'www.verein.example', 'shop.garten.test', 'karten.kino.example'];
const FILES: [string, string][] = [
  ['/tiere/elefant.html', '?bild=2'],
  ['/musik/liste.html', '?seite=4'],
  ['/termine/mai.html', '?tag=12'],
  ['/pflanzen/tulpe.html', '?farbe=rot'],
];

/** Adressen, die auf einen bekannten Namen anspielen. */
const TRICKS: { host: string; bait: string }[] = [
  { host: 'schule.example.gewinn.test', bait: 'schule.example' },
  { host: 'www.zoo.example.karten.test', bait: 'zoo.example' },
  { host: 'radio.test.login.example', bait: 'radio.test' },
  { host: 'www.bank.example.sicher.test', bait: 'bank.example' },
];

const CODES: { page: keyof typeof HTTP; i: number; right: Txt; code: number }[] = [
  { page: 'start', i: 1, code: 200, right: txt('Alles in Ordnung, der Inhalt folgt.', 'Everything is fine, the content follows.') },
  { page: 'fehlt', i: 1, code: 404, right: txt('Der Server antwortet, aber diese Seite gibt es nicht.', 'The server answers, but this page does not exist.') },
  { page: 'umzug', i: 1, code: 301, right: txt('Die Seite ist dauerhaft umgezogen.', 'The page has moved permanently.') },
  { page: 'wieder', i: 1, code: 304, right: txt('Die gespeicherte Kopie ist noch aktuell.', 'The stored copy is still up to date.') },
];

const FACTS: { right: Txt; wrong: [Txt, Txt]; why: Txt }[] = [
  {
    right: txt('Fällt ein Router aus, können Daten oft einen anderen Weg nehmen.', 'If a router fails, data can often take a different route.'),
    wrong: [txt('Alle Daten laufen über einen Zentralrechner.', 'All data passes through one central computer.'), txt('Daten gehen immer direkt vom Server zu dir.', 'Data always goes straight from the server to you.')],
    why: txt('Das Internet hat keine Zentrale. Viele Netze sind an vielen Stellen verbunden.', 'The internet has no centre. Many networks are connected in many places.'),
  },
  {
    right: txt('Das WWW ist nur einer von vielen Diensten im Internet.', 'The WWW is only one of many services on the internet.'),
    wrong: [txt('Internet und WWW sind dasselbe.', 'The internet and the WWW are the same thing.'), txt('Das WLAN zu Hause ist das Internet.', 'The Wi-Fi at home is the internet.')],
    why: txt(
      'Das Internet ist das Netz aus Geräten und Leitungen. Webseiten, E-Mail und Videoanrufe sind Dienste, die es benutzen.',
      'The internet is the network of devices and lines. Web pages, e-mail and video calls are services that use it.',
    ),
  },
  {
    right: txt('Ein Webserver ist ein Rechner, der auf Anfragen antwortet.', 'A web server is a computer that answers requests.'),
    wrong: [txt('Ein Webserver schickt Seiten, ohne gefragt zu werden.', 'A web server sends pages without being asked.'), txt('Ein Webserver ist ein Programm auf deinem Handy.', 'A web server is a program on your phone.')],
    why: txt('Erst fragt der Browser (Client), dann antwortet der Server.', 'First the browser (client) asks, then the server answers.'),
  },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Angaben von vorn). */
export function makeTask(n: number): NetTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 83 + kind * 89 + 7);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const pick = <T>(list: readonly T[]): T => list[round % list.length]!;
  const any = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;

  switch (kind) {
    case 1: {
      const j = pick(JOBS);
      const others = Object.keys(JOB_NAMES).filter((k) => k !== j.right);
      return {
        ...base,
        ...choice(
          [j.right, ...others].map((k) => JOB_NAMES[k]!),
          rand,
        ),
        question: j.q,
        solution: j.why,
      };
    }
    case 2: {
      const host = pick(HOSTS);
      const [path, query] = any(FILES);
      const url = `https://${host}${path}${query}`;
      const parts: [Txt, string][] = [
        [txt('der Name des Servers (Host)', 'the name of the server (host)'), host],
        [txt('der Pfad zur Datei', 'the path to the file'), path],
        [txt('die Anfrage (Query)', 'the query'), query],
        [txt('das Protokoll', 'the protocol'), 'https'],
      ];
      const [name, value] = parts[round % parts.length]!;
      return {
        ...base,
        ...choice([value, ...parts.map((p) => p[1]).filter((x) => x !== value)].map(same), rand),
        question: txt(`Welcher Teil der Adresse ist ${name.de}?\n${url}`, `Which part of the address is ${name.en}?\n${url}`),
        solution: txt(
          `Es ist „${value}“. Reihenfolge: Protokoll, dann nach :// der Host, ab dem ersten / der Pfad, ab ? die Anfrage.`,
          `It is “${value}”. Order: protocol, then after :// the host, from the first / the path, from ? the query.`,
        ),
      };
    }
    case 3: {
      const c = pick(CODES);
      return {
        ...base,
        ...choice([c.right, ...CODES.filter((x) => x !== c).map((x) => x.right)], rand),
        question: txt(`Der Browser bekommt die Antwort „${HTTP[c.page][c.i]!.label.de}“. Was heißt das?`, `The browser gets the response “${HTTP[c.page][c.i]!.label.en}”. What does it mean?`),
        solution: txt(
          `Status ${c.code}: ${c.right.de} Codes mit 2 am Anfang melden Erfolg, mit 3 „nimm etwas anderes“, mit 4 einen Fehler in der Anfrage.`,
          `Status ${c.code}: ${c.right.en} Codes starting with 2 report success, with 3 “use something else”, with 4 an error in the request.`,
        ),
      };
    }
    case 4: {
      const f = pick(FACTS);
      return { ...base, ...choice([f.right, ...f.wrong], rand), question: txt('Welche Aussage stimmt?', 'Which statement is correct?'), solution: f.why };
    }
    case 5: {
      const t = pick(TRICKS);
      const h = hostParts(t.host)!;
      const labels = t.host.split('.');
      const wrong = [t.bait, labels.slice(1, 3).join('.'), labels.slice(0, 2).join('.')].filter((x, i, l) => x !== h.domain && l.indexOf(x) === i).slice(0, 2);
      return {
        ...base,
        ...choice([h.domain, ...wrong].map(same), rand),
        question: txt(`Zu welchem Bereich (Domain) gehört diese Adresse wirklich?\nhttps://${t.host}/start`, `Which domain does this address really belong to?\nhttps://${t.host}/start`),
        solution: txt(
          `Den Namen von rechts lesen: „.${h.tld}“ ist die Endung, mit dem Teil davor ergibt sich ${h.domain}. Alles links davon darf der Inhaber frei wählen.`,
          `Read the name from the right: “.${h.tld}” is the ending, with the part before it you get ${h.domain}. The owner may freely choose everything to the left of it.`,
        ),
      };
    }
    case 6: {
      const right = txt('Browser fragt DNS-Server, dann Webserver, dann zeigt er die Seite.', 'Browser asks the DNS server, then the web server, then shows the page.');
      const back = txt('Webserver schickt die Seite, dann fragt der Browser den DNS-Server.', 'Web server sends the page, then the browser asks the DNS server.');
      const direct = txt('Browser zeigt die Seite, dann fragt er den Webserver.', 'Browser shows the page, then asks the web server.');
      // Jede zweite Runde: Die IP-Adresse ist schon bekannt, DNS entfällt
      if (round % 2) {
        const stored = txt('Browser fragt direkt den Webserver, dann zeigt er die Seite.', 'Browser asks the web server directly, then shows the page.');
        const serve = txt('Der DNS-Server schickt die Seite an den Browser.', 'The DNS server sends the page to the browser.');
        const host = pick(HOSTS);
        return {
          ...base,
          ...choice([stored, right, direct, serve], rand),
          question: txt(
            `Du öffnest auf ${host} eine Seite, die du noch nie angesehen hast. Die IP-Adresse von ${host} hat der Browser noch gespeichert. Was passiert der Reihe nach?`,
            `You open a page on ${host} that you have never viewed before. The browser still has the IP address of ${host} stored. What happens in order?`,
          ),
          solution: txt(
            'Die IP-Adresse ist schon bekannt, also muss der Browser den DNS-Server nicht fragen. Die neue Seite selbst holt er vom Webserver.',
            'The IP address is already known, so the browser does not have to ask the DNS server. It still has to fetch the new page from the web server.',
          ),
        };
      }
      return {
        ...base,
        ...choice([right, back, direct], rand),
        question: txt(`Du öffnest ${pick(HOSTS)} zum ersten Mal. Was passiert der Reihe nach?`, `You open ${pick(HOSTS)} for the first time. What happens in order?`),
        solution: txt('Ohne IP-Adresse kann der Browser nichts verschicken. Darum kommt DNS zuerst, danach Anfrage und Antwort.', 'Without an IP address the browser cannot send anything. So DNS comes first, then request and response.'),
      };
    }
    case 7: {
      const rate = any([10, 20, 40, 50]);
      const kB = rate * any([25, 50, 75, 100, 200]);
      const t = sendTime(kB, rate);
      return {
        ...base,
        answer: t,
        question: txt(
          `Ein Bild mit ${kB} kB kommt mit ${rate} Mbit/s. Wie viele Millisekunden dauert die Übertragung? (1 kB = 1000 Byte, ohne Wartezeit)`,
          `An image of ${kB} kB arrives at ${rate} Mbit/s. How many milliseconds does the transfer take? (1 kB = 1000 bytes, without waiting time)`,
        ),
        solution: txt(
          `${kB} kB · 8 = ${kB * 8} kbit. ${rate} Mbit/s sind ${rate} kbit pro Millisekunde. ${kB * 8} : ${rate} = ${t} ms.`,
          `${kB} kB · 8 = ${kB * 8} kbit. ${rate} Mbit/s are ${rate} kbit per millisecond. ${kB * 8} ÷ ${rate} = ${t} ms.`,
        ),
      };
    }
    case 8: {
      const cases: { off: NodeId[]; to: 'a' | 'b' }[] = [
        { off: ['r1'], to: 'a' },
        { off: ['r3'], to: 'a' },
        { off: ['r2'], to: 'b' },
        { off: ['r1', 'r3'], to: 'a' },
        { off: ['r2', 'r3'], to: 'b' },
      ];
      const c = pick(cases);
      const r = routeTo(c.to, new Set(c.off))!;
      const names = c.off.map((x) => nodeOf(x).name.de).join(' und ');
      const namesEn = c.off.map((x) => nodeOf(x).name.en).join(' and ');
      const goal = nodeOf(c.to).name;
      const legs = r.path.slice(1).map((id, i) => edgeMs(r.path[i]!, id));
      return {
        ...base,
        answer: r.ms,
        question: txt(
          `Ansicht „Netz und Umwege“: ${names} ${c.off.length > 1 ? 'fallen' : 'fällt'} aus. Wie viele Millisekunden braucht der schnellste Weg von deinem Rechner zu ${goal.de}?`,
          `View “Network and detours”: ${namesEn} ${c.off.length > 1 ? 'fail' : 'fails'}. How many milliseconds does the fastest route from your computer to ${goal.en} take?`,
        ),
        solution: txt(`${r.path.map((id) => nodeOf(id).name.de).join(' → ')}: ${legs.join(' + ')} = ${r.ms} ms.`, `${r.path.map((id) => nodeOf(id).name.en).join(' → ')}: ${legs.join(' + ')} = ${r.ms} ms.`),
      };
    }
    case 9: {
      const variants: { site: SiteId; cache: 'leer' | 'helfer'; q: Txt; why: Txt }[] = [
        {
          site: 'zoo',
          cache: 'leer',
          q: txt(
            'Nichts ist gespeichert. Der DNS-Helfer muss Root-Server, Endungs-Server und Namensserver des Bereichs fragen.',
            'Nothing is stored. The DNS helper has to ask the root server, the ending server and the name server of the domain.',
          ),
          why: txt('Browser und Helfer: 2. Helfer mit drei Servern: 3 · 2 = 6. Zusammen 8.', 'Browser and helper: 2. Helper with three servers: 3 · 2 = 6. Together 8.'),
        },
        {
          site: 'zoo',
          cache: 'helfer',
          q: txt('Der DNS-Helfer hat die Antwort noch gespeichert, der Browser nicht.', 'The DNS helper still has the answer stored, the browser does not.'),
          why: txt('Nur eine Frage vom Browser und eine Antwort vom Helfer: 2.', 'Only one question from the browser and one answer from the helper: 2.'),
        },
        {
          site: 'tipp',
          cache: 'leer',
          q: txt('Der Name ist falsch getippt. Der Endungs-Server meldet: Gibt es nicht. Nichts ist gespeichert.', 'The name is mistyped. The ending server reports: does not exist. Nothing is stored.'),
          why: txt(
            'Browser und Helfer: 2. Root-Server: 2. Endungs-Server: 2. Der dritte Server wird nicht mehr gefragt. Zusammen 6.',
            'Browser and helper: 2. Root server: 2. Ending server: 2. The third server is not asked any more. Together 6.',
          ),
        },
      ];
      const c = pick(variants);
      return {
        ...base,
        answer: dnsSteps(c.site, c.cache).length,
        question: txt(`${c.q.de} Wie viele Nachrichten (Fragen und Antworten zusammen) werden verschickt?`, `${c.q.en} How many messages (questions and answers together) are sent?`),
        solution: c.why,
      };
    }
    case 10: {
      const ping = any([20, 40, 50, 100]);
      const images = any([1, 2, 3, 4]);
      const files = images + 2;
      const wait = loadSum(ping, 50, images).wait;
      return {
        ...base,
        answer: wait,
        question: txt(
          `Eine Seite besteht aus HTML, CSS und ${images === 1 ? 'einem Bild' : `${images} Bildern`}. Ein Umlauf dauert ${ping} ms. Verbindung: ${SETUP_TRIPS} Umläufe, dann je Datei ein Umlauf nacheinander. Wie viele Millisekunden sind reine Wartezeit?`,
          `A page consists of HTML, CSS and ${images === 1 ? 'one image' : `${images} images`}. One round trip takes ${ping} ms. Connection: ${SETUP_TRIPS} round trips, then one round trip per file, one after the other. How many milliseconds are pure waiting time?`,
        ),
        solution: txt(
          `${SETUP_TRIPS} + ${files} = ${SETUP_TRIPS + files} Umläufe. ${SETUP_TRIPS + files} · ${ping} ms = ${wait} ms. Eine höhere Datenrate ändert daran nichts.`,
          `${SETUP_TRIPS} + ${files} = ${SETUP_TRIPS + files} round trips. ${SETUP_TRIPS + files} · ${ping} ms = ${wait} ms. A higher data rate does not change this.`,
        ),
      };
    }
    case 11: {
      const d = pick(DEVICES);
      const [web, home] = [txt(`${PUBLIC_IP}, die Adresse des Heimrouters`, `${PUBLIC_IP}, the address of the home router`), txt(`${d.ip}, die Adresse des Geräts`, `${d.ip}, the address of the device`)];
      return {
        ...base,
        ...choice([web, home, txt('Den Namen der Person, die das Gerät benutzt', 'The name of the person using the device')], rand),
        question: txt(
          `${d.name.de} (${d.ip}) ruft zu Hause eine Webseite auf. Der Heimrouter hat nach außen ${PUBLIC_IP}. Was sieht der Webserver als Absender?`,
          `At home the ${d.name.en.toLowerCase()} (${d.ip}) opens a web page. The home router has ${PUBLIC_IP} on the outside. What does the web server see as the sender?`,
        ),
        solution: txt(
          'Private Adressen gelten nur im Heimnetz. Der Router setzt seine öffentliche Adresse ein. Alle Geräte zu Hause sehen von außen gleich aus.',
          'Private addresses are only valid in the home network. The router inserts its public address. From outside all devices at home look the same.',
        ),
      };
    }
    default: {
      const i = round % DEVICES.length;
      const d = DEVICES[i]!;
      const list = DEVICES.map((x) => `${x.outPort} → ${x.ip}:${x.port}`).join('\n');
      return {
        ...base,
        ...choice(
          [d, ...DEVICES.filter((x) => x !== d)].map((x) => txt(`${x.name.de} (${x.ip})`, `${x.name.en} (${x.ip})`)),
          rand,
        ),
        question: txt(
          `In der Merkliste des Heimrouters steht:\n${list}\nEine Antwort kommt an ${PUBLIC_IP}:${d.outPort}. Wer bekommt sie?`,
          `The table of the home router says:\n${list}\nA response arrives at ${PUBLIC_IP}:${d.outPort}. Who gets it?`,
        ),
        solution: txt(
          `Der Router sucht den Port ${d.outPort} in der Liste. Dort steht ${d.ip}, also ${d.name.de}. Ohne Merkliste wüsste er nicht, wohin.`,
          `The router looks up port ${d.outPort} in the table. It says ${d.ip}, so the ${d.name.en.toLowerCase()}. Without the table it would not know where to send it.`,
        ),
      };
    }
  }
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
