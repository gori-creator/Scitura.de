/**
 * Modell von „Wie eine Webseite zu dir kommt“: das Übungsnetz, die Schritte der
 * ganzen Reise, die Namensauflösung, Anfragen und Antworten (HTTP), die Ladezeit
 * und die Adressumsetzung im Heimrouter. Alle Namen und Adressen sind Beispiele
 * (`.example`, `.test`, Dokumentationsbereiche nach RFC 5737).
 */
import { shortestRoute, type DeviceKind, type NetGraph, type Route } from '../../../sim-core/info';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Das Übungsnetz                                                      */
/* ------------------------------------------------------------------ */

export type NodeId = 'pc' | 'heim' | 'prov' | 'dns' | 'r1' | 'r2' | 'r3' | 'r4' | 'r5' | 'a' | 'b';

export interface NetNode {
  id: NodeId;
  kind: DeviceKind;
  name: Txt;
  /** Lage: `u` vom eigenen Rechner (0) zum Server (1), `v` quer dazu (0 … 1). */
  u: number;
  v: number;
  /** Buchstabe im geteilten Link, wenn das Gerät ausfallen darf. */
  code?: string;
  /** Was macht das Gerät? */
  job: Txt;
}

export const NODES: readonly NetNode[] = [
  { id: 'pc', kind: 'laptop', name: txt('Dein Rechner', 'Your computer'), u: 0, v: 0.5, job: txt('Hier läuft der Browser. Er fragt nach Seiten und zeigt sie an.', 'The browser runs here. It asks for pages and shows them.') },
  {
    id: 'heim',
    kind: 'home',
    name: txt('Heimrouter', 'Home router'),
    u: 0.17,
    v: 0.5,
    code: 'h',
    job: txt('Verbindet alle Geräte zu Hause mit dem Provider. Das WLAN reicht nur bis hierher.', 'Connects all devices at home to the provider. The Wi-Fi only reaches this far.'),
  },
  {
    id: 'prov',
    kind: 'provider',
    name: txt('Provider', 'Provider'),
    u: 0.34,
    v: 0.5,
    code: 'p',
    job: txt('Die Firma, die deinen Anschluss mit dem Internet verbindet.', 'The company that connects your line to the internet.'),
  },
  {
    id: 'dns',
    kind: 'dns',
    name: txt('DNS-Server', 'DNS server'),
    u: 0.34,
    v: 0,
    code: 'd',
    job: txt('Nennt zu einem Namen wie www.schule.example die IP-Adresse.', 'Gives the IP address for a name such as www.school.example.'),
  },
  {
    id: 'r1',
    kind: 'router',
    name: txt('R1', 'R1'),
    u: 0.5,
    v: 0.14,
    code: '1',
    job: txt('Ein Router: Er liest die Zieladresse und gibt die Daten an die nächste Station weiter.', 'A router: it reads the destination address and passes the data on to the next station.'),
  },
  { id: 'r2', kind: 'router', name: txt('R2', 'R2'), u: 0.5, v: 0.86, code: '2', job: txt('Ein Router auf dem zweiten Weg. Über ihn geht es auch, wenn R1 ausfällt.', 'A router on the second route. It also works when R1 fails.') },
  { id: 'r3', kind: 'router', name: txt('R3', 'R3'), u: 0.665, v: 0.5, code: '3', job: txt('Ein Router mit vier Leitungen, ein Knotenpunkt in diesem Netz.', 'A router with four lines, a hub in this network.') },
  {
    id: 'r4',
    kind: 'router',
    name: txt('R4', 'R4'),
    u: 0.83,
    v: 0.14,
    code: '4',
    job: txt('Der Router vor Server A. Fällt er aus, ist Server A nicht erreichbar.', 'The router in front of server A. If it fails, server A cannot be reached.'),
  },
  {
    id: 'r5',
    kind: 'router',
    name: txt('R5', 'R5'),
    u: 0.83,
    v: 0.86,
    code: '5',
    job: txt('Der Router vor Server B. Fällt er aus, ist Server B nicht erreichbar.', 'The router in front of server B. If it fails, server B cannot be reached.'),
  },
  {
    id: 'a',
    kind: 'server',
    name: txt('Server A', 'Server A'),
    u: 1,
    v: 0.14,
    code: 'a',
    job: txt('Ein Webserver: ein Rechner, auf dem die Seite www.schule.example liegt.', 'A web server: a computer that stores the page www.school.example.'),
  },
  { id: 'b', kind: 'server', name: txt('Server B', 'Server B'), u: 1, v: 0.86, code: 'b', job: txt('Ein zweiter Webserver mit der Seite www.zoo.example.', 'A second web server with the page www.zoo.example.') },
];

export const nodeOf = (id: string): NetNode => NODES.find((n) => n.id === id)!;

/** Leitungen mit Laufzeit je Richtung in ms. */
export const NET: NetGraph = {
  nodes: NODES.map((n) => n.id),
  edges: [
    { a: 'pc', b: 'heim', ms: 2 },
    { a: 'heim', b: 'prov', ms: 5 },
    { a: 'prov', b: 'dns', ms: 1 },
    { a: 'prov', b: 'r1', ms: 4 },
    { a: 'prov', b: 'r2', ms: 6 },
    { a: 'r1', b: 'r3', ms: 5 },
    { a: 'r2', b: 'r3', ms: 4 },
    { a: 'r1', b: 'r4', ms: 12 },
    { a: 'r2', b: 'r5', ms: 8 },
    { a: 'r3', b: 'r4', ms: 5 },
    { a: 'r3', b: 'r5', ms: 6 },
    { a: 'r4', b: 'r5', ms: 7 },
    { a: 'r4', b: 'a', ms: 2 },
    { a: 'r5', b: 'b', ms: 2 },
  ],
};

/** Ausgefallene Geräte aus dem Link („13h“); Unbekanntes und Doppeltes entfällt. */
export function parseOff(s: string): Set<NodeId> {
  return new Set(NODES.filter((n) => n.code && s.includes(n.code)).map((n) => n.id));
}

export const offCode = (off: ReadonlySet<string>): string =>
  NODES.filter((n) => n.code && off.has(n.id))
    .map((n) => n.code)
    .join('');

export const routeTo = (target: 'a' | 'b' | 'dns', off: ReadonlySet<string> = new Set()): Route | null => shortestRoute(NET, 'pc', target, off);

/** Laufzeit einer Leitung in ms. */
export const edgeMs = (a: string, b: string): number => NET.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))!.ms;

/** Weg als Text: „Dein Rechner → Heimrouter → …“. */
export const routeText = (r: Route, lang: 'de' | 'en'): string => r.path.map((id) => nodeOf(id).name[lang]).join(' → ');

/* ------------------------------------------------------------------ */
/* Beispiel-Seiten                                                     */
/* ------------------------------------------------------------------ */

export interface Site {
  host: Txt;
  /** Eingetragener Bereich, für den ein eigener Namensserver zuständig ist. */
  domain: Txt;
  tld: string;
  ip: string;
}

export const SITES = {
  schule: { host: txt('www.schule.example', 'www.school.example'), domain: txt('schule.example', 'school.example'), tld: 'example', ip: '203.0.113.10' },
  zoo: { host: txt('www.zoo.example', 'www.zoo.example'), domain: txt('zoo.example', 'zoo.example'), tld: 'example', ip: '198.51.100.20' },
  radio: { host: txt('live.radio.test', 'live.radio.test'), domain: txt('radio.test', 'radio.test'), tld: 'test', ip: '192.0.2.30' },
  tipp: { host: txt('www.schuhle.example', 'www.schol.example'), domain: txt('schuhle.example', 'schol.example'), tld: 'example', ip: '' },
} as const satisfies Record<string, Site>;

export type SiteId = keyof typeof SITES;
export const siteOf = (id: string): Site => (SITES as Record<string, Site>)[id] ?? SITES.schule;

/* ------------------------------------------------------------------ */
/* Die ganze Reise                                                     */
/* ------------------------------------------------------------------ */

/** Zustand des Browserfensters: leer, wartet, nur Text, fertig. */
export type Screen = 'leer' | 'warten' | 'text' | 'fertig';

export interface TripStep {
  /** Unterwegs zwischen Rechner und `with`; ohne `with` passiert es an `at`. */
  with?: 'dns' | 'a';
  dir?: 'hin' | 'her';
  at: NodeId;
  screen: Screen;
  /** Kurzer Inhalt der Nachricht. */
  label: Txt;
  text: Txt;
}

const S = SITES.schule;
export const TRIP: readonly TripStep[] = [
  {
    at: 'pc',
    screen: 'leer',
    label: txt('Adresse eingetippt', 'Address typed'),
    text: txt(`Du tippst ${S.host.de} ein. Die Seite ist noch nicht auf deinem Rechner. Der Browser muss sie erst holen.`, `You type ${S.host.en}. The page is not on your computer yet. The browser has to fetch it first.`),
  },
  {
    with: 'dns',
    dir: 'hin',
    at: 'dns',
    screen: 'warten',
    label: txt('Welche IP-Adresse?', 'Which IP address?'),
    text: txt(
      'Router kennen keine Namen, nur Nummern. Darum fragt der Browser zuerst einen DNS-Server: Welche IP-Adresse gehört zu diesem Namen?',
      'Routers do not know names, only numbers. So the browser first asks a DNS server: which IP address belongs to this name?',
    ),
  },
  {
    with: 'dns',
    dir: 'her',
    at: 'pc',
    screen: 'warten',
    label: txt(S.ip, S.ip),
    text: txt(`Der DNS-Server antwortet mit ${S.ip}. Er arbeitet wie ein Telefonbuch: Name rein, Nummer raus.`, `The DNS server answers with ${S.ip}. It works like a phone book: name in, number out.`),
  },
  {
    with: 'a',
    dir: 'hin',
    at: 'a',
    screen: 'warten',
    label: txt('Verbindung?', 'Connection?'),
    text: txt(
      'Dein Rechner klopft beim Webserver an und baut eine Verbindung auf. Bei https vereinbaren beide dabei auch die Verschlüsselung.',
      'Your computer knocks at the web server and sets up a connection. With https both also agree on the encryption.',
    ),
  },
  {
    with: 'a',
    dir: 'hin',
    at: 'a',
    screen: 'warten',
    label: txt('Anfrage: Startseite', 'Request: start page'),
    text: txt(
      'Jetzt kommt die Anfrage: „Bitte schick mir die Startseite.“ Sie läuft über Heimrouter, Provider und mehrere Router.',
      'Now comes the request: “Please send me the start page.” It passes the home router, the provider and several routers.',
    ),
  },
  {
    at: 'a',
    screen: 'warten',
    label: txt('Datei suchen', 'Find the file'),
    text: txt('Der Webserver ist ein Rechner, der auf Anfragen wartet. Er sucht die Datei zur Startseite.', 'The web server is a computer that waits for requests. It looks for the file of the start page.'),
  },
  {
    with: 'a',
    dir: 'her',
    at: 'pc',
    screen: 'text',
    label: txt('Antwort: HTML', 'Response: HTML'),
    text: txt(
      'Die Antwort kommt zurück: eine HTML-Datei mit Text und Aufbau der Seite. Der Browser zeigt sie schon an, aber noch ohne Farben und Bilder.',
      'The response comes back: an HTML file with the text and structure of the page. The browser already shows it, but without colours and images.',
    ),
  },
  {
    with: 'a',
    dir: 'hin',
    at: 'a',
    screen: 'text',
    label: txt('Anfrage: Gestaltung, Bild', 'Request: style, image'),
    text: txt(
      'In der HTML-Datei steht, dass noch eine Gestaltungsdatei (CSS) und ein Bild dazugehören. Der Browser fragt auch danach.',
      'The HTML file says that a style file (CSS) and an image belong to the page. The browser asks for them too.',
    ),
  },
  {
    with: 'a',
    dir: 'her',
    at: 'pc',
    screen: 'text',
    label: txt('Antwort: CSS und Bild', 'Response: CSS and image'),
    text: txt('Der Server schickt beide Dateien. Große Dateien werden in viele kleine Pakete aufgeteilt.', 'The server sends both files. Large files are split into many small packets.'),
  },
  {
    at: 'pc',
    screen: 'fertig',
    label: txt('Seite fertig', 'Page complete'),
    text: txt('Der Browser setzt alles zusammen. Die Seite ist da, meist in weniger als einer Sekunde.', 'The browser puts everything together. The page is there, usually in less than a second.'),
  },
];

/* ------------------------------------------------------------------ */
/* Namen auflösen (DNS)                                                */
/* ------------------------------------------------------------------ */

export type DnsPlace = 'browser' | 'helfer' | 'wurzel' | 'endung' | 'zone';
export type DnsCache = 'leer' | 'helfer' | 'browser';

export interface DnsStep {
  from: DnsPlace;
  to: DnsPlace;
  /** Frage oder Antwort. */
  ask: boolean;
  /** Name nicht gefunden. */
  fail?: boolean;
  label: Txt;
  text: Txt;
}

/** Nachrichten der Reihe nach. Leer, wenn der Browser die Antwort schon kennt. */
export function dnsSteps(id: SiteId, cache: DnsCache): DnsStep[] {
  const s = siteOf(id);
  const { host, domain, tld, ip } = s;
  // Einen falschen Namen hat niemand gespeichert
  const known = ip !== '';
  if (cache === 'browser' && known) return [];
  const same = (x: string) => txt(x, x);
  const first: DnsStep = {
    from: 'browser',
    to: 'helfer',
    ask: true,
    label: txt(`${host.de}?`, `${host.en}?`),
    text: txt(`Der Browser fragt den DNS-Helfer beim Provider: Welche IP-Adresse hat ${host.de}?`, `The browser asks the DNS helper at the provider: what is the IP address of ${host.en}?`),
  };
  if (cache === 'helfer' && known)
    return [
      first,
      {
        from: 'helfer',
        to: 'browser',
        ask: false,
        label: same(ip),
        text: txt(`Der Helfer hat die Antwort noch gespeichert: ${ip}. Die anderen Server werden gar nicht gefragt.`, `The helper still has the answer stored: ${ip}. The other servers are not asked at all.`),
      },
    ];
  const steps: DnsStep[] = [
    first,
    {
      from: 'helfer',
      to: 'wurzel',
      ask: true,
      label: txt(`${host.de}?`, `${host.en}?`),
      text: txt('Der Helfer weiß es nicht. Er fragt zuerst ganz oben, bei einem Root-Server.', 'The helper does not know. It first asks at the very top, a root server.'),
    },
    {
      from: 'wurzel',
      to: 'helfer',
      ask: false,
      label: txt(`Frag „.${tld}“`, `Ask “.${tld}”`),
      text: txt(`Der Root-Server kennt nur die Endungen. Er antwortet: Frag den Server für „.${tld}“.`, `The root server only knows the endings. It answers: ask the server for “.${tld}”.`),
    },
    {
      from: 'helfer',
      to: 'endung',
      ask: true,
      label: txt(`${host.de}?`, `${host.en}?`),
      text: txt(`Also fragt der Helfer den Server für die Endung „.${tld}“.`, `So the helper asks the server for the ending “.${tld}”.`),
    },
  ];
  if (!known)
    return [
      ...steps,
      {
        from: 'endung',
        to: 'helfer',
        ask: false,
        fail: true,
        label: txt('Gibt es nicht', 'Does not exist'),
        text: txt(`Der Server für „.${tld}“ antwortet: ${domain.de} ist nicht eingetragen. Vielleicht ein Tippfehler?`, `The server for “.${tld}” answers: ${domain.en} is not registered. Maybe a typo?`),
      },
      {
        from: 'helfer',
        to: 'browser',
        ask: false,
        fail: true,
        label: txt('Gibt es nicht', 'Does not exist'),
        text: txt(
          'Der Helfer gibt das weiter. Der Browser meldet: Server nicht gefunden. Einen Webserver hat er gar nicht erst gefragt.',
          'The helper passes this on. The browser reports: server not found. It never even asked a web server.',
        ),
      },
    ];
  return [
    ...steps,
    {
      from: 'endung',
      to: 'helfer',
      ask: false,
      label: txt(`Frag „${domain.de}“`, `Ask “${domain.en}”`),
      text: txt(`Der Server für „.${tld}“ antwortet: Zuständig ist der Namensserver von ${domain.de}.`, `The server for “.${tld}” answers: the name server of ${domain.en} is responsible.`),
    },
    {
      from: 'helfer',
      to: 'zone',
      ask: true,
      label: txt(`${host.de}?`, `${host.en}?`),
      text: txt(`Der Helfer fragt den Namensserver von ${domain.de}.`, `The helper asks the name server of ${domain.en}.`),
    },
    {
      from: 'zone',
      to: 'helfer',
      ask: false,
      label: same(ip),
      text: txt(`Der Namensserver von ${domain.de} kennt die Adresse: ${ip}.`, `The name server of ${domain.en} knows the address: ${ip}.`),
    },
    {
      from: 'helfer',
      to: 'browser',
      ask: false,
      label: same(ip),
      text: txt(
        `Der Browser bekommt ${ip}. Helfer und Browser merken sich die Antwort eine Zeit lang. Beim nächsten Mal geht es schneller.`,
        `The browser gets ${ip}. Helper and browser remember the answer for a while. Next time it is faster.`,
      ),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Anfrage und Antwort (HTTP)                                          */
/* ------------------------------------------------------------------ */

export type PageCase = 'start' | 'fehlt' | 'umzug' | 'wieder';

export interface HttpMessage {
  dir: 'hin' | 'her';
  /** Status der Antwort. */
  status?: number;
  label: Txt;
  /** Zeilen der Nachricht, vereinfacht. */
  raw: { de: string[]; en: string[] };
  text: Txt;
}

const ask = (path: Txt, note: Txt, extra: string[] = []): HttpMessage => ({
  dir: 'hin',
  label: txt(`GET ${path.de}`, `GET ${path.en}`),
  raw: { de: [`GET ${path.de} HTTP/1.1`, `Host: ${S.host.de}`, ...extra], en: [`GET ${path.en} HTTP/1.1`, `Host: ${S.host.en}`, ...extra] },
  text: note,
});
const answer = (status: number, reason: string, lines: { de: string[]; en: string[] }, note: Txt): HttpMessage => ({
  dir: 'her',
  status,
  label: txt(`${status} ${reason}`, `${status} ${reason}`),
  raw: { de: [`HTTP/1.1 ${status} ${reason}`, ...lines.de], en: [`HTTP/1.1 ${status} ${reason}`, ...lines.en] },
  text: note,
});
const both = (...l: string[]) => ({ de: l, en: l });
const root = txt('/', '/');

export const HTTP: Record<PageCase, readonly HttpMessage[]> = {
  start: [
    ask(
      root,
      txt(
        'GET heißt „gib mir“. Der Schrägstrich allein steht für die Startseite. „Host“ nennt den Namen, denn ein Server kann viele Seiten anbieten.',
        'GET means “give me”. The slash alone stands for the start page. “Host” gives the name, because one server can offer many pages.',
      ),
    ),
    answer(
      200,
      'OK',
      both('Content-Type: text/html', 'Content-Length: 20000', '', '<html> … </html>'),
      txt('200 heißt: alles in Ordnung. Nach der Leerzeile folgt der Inhalt, hier HTML mit 20\u00a0000 Byte.', '200 means: everything is fine. After the empty line comes the content, here HTML with 20,000 bytes.'),
    ),
    ask(txt('/stil.css', '/style.css'), txt('Im HTML steht ein Verweis auf eine Gestaltungsdatei. Der Browser schickt dafür eine eigene Anfrage.', 'The HTML refers to a style file. The browser sends a separate request for it.')),
    answer(200, 'OK', both('Content-Type: text/css', 'Content-Length: 10000', '', 'h1 { color: … }'), txt('Die Gestaltung ist da: Farben, Schriften und Abstände.', 'The style is here: colours, fonts and spacing.')),
    ask(txt('/schulhof.webp', '/playground.webp'), txt('Auch jedes Bild ist eine eigene Datei und braucht eine eigene Anfrage.', 'Every image is a file of its own too and needs its own request.')),
    answer(
      200,
      'OK',
      both('Content-Type: image/webp', 'Content-Length: 300000', '', '(…)'),
      txt(
        'Das Bild ist mit 300\u00a0000 Byte viel größer als der Text. Drei Anfragen, drei Antworten: Die Seite ist fertig.',
        'At 300,000 bytes the image is much larger than the text. Three requests, three responses: the page is complete.',
      ),
    ),
  ],
  fehlt: [
    ask(txt('/ausflug.html', '/trip.html'), txt('Der Browser fragt nach einer Seite, die gelöscht wurde.', 'The browser asks for a page that has been deleted.')),
    answer(
      404,
      'Not Found',
      { de: ['Content-Type: text/html', '', '<h1>Seite nicht gefunden</h1>'], en: ['Content-Type: text/html', '', '<h1>Page not found</h1>'] },
      txt('404 heißt: Diese Seite gibt es hier nicht. Der Server ist also erreichbar und antwortet. Nur die Datei fehlt.', '404 means: this page does not exist here. So the server can be reached and answers. Only the file is missing.'),
    ),
  ],
  umzug: [
    ask(txt('/alt.html', '/old.html'), txt('Der Browser fragt nach einer alten Adresse, zum Beispiel aus einem Lesezeichen.', 'The browser asks for an old address, for example from a bookmark.')),
    answer(
      301,
      'Moved Permanently',
      { de: ['Location: /neu.html'], en: ['Location: /new.html'] },
      txt('301 heißt: dauerhaft umgezogen. „Location“ nennt die neue Adresse, wie ein Nachsendeantrag.', '301 means: moved permanently. “Location” gives the new address, like mail forwarding.'),
    ),
    ask(txt('/neu.html', '/new.html'), txt('Der Browser fragt von selbst noch einmal, jetzt mit der neuen Adresse.', 'The browser asks again on its own, now with the new address.')),
    answer(
      200,
      'OK',
      { de: ['Content-Type: text/html', '', '<html> … </html>'], en: ['Content-Type: text/html', '', '<html> … </html>'] },
      txt('Die Seite kommt. Von der Umleitung merkst du nur, dass sich die Adresszeile ändert.', 'The page arrives. All you notice of the redirect is that the address bar changes.'),
    ),
  ],
  wieder: [
    ask(
      root,
      txt(
        'Der Browser hat die Seite noch vom letzten Besuch. Er schickt ihr Kennzeichen mit und fragt: Hat sich etwas geändert?',
        'The browser still has the page from the last visit. It sends its tag along and asks: has anything changed?',
      ),
      ['If-None-Match: "a7"'],
    ),
    answer(
      304,
      'Not Modified',
      both('ETag: "a7"'),
      txt(
        '304 heißt: nicht geändert. Der Server schickt keinen Inhalt, der Browser nimmt die gespeicherte Kopie. Das spart Daten.',
        '304 means: not modified. The server sends no content, the browser uses its stored copy. That saves data.',
      ),
    ),
  ],
};

/* ------------------------------------------------------------------ */
/* Ladezeit                                                            */
/* ------------------------------------------------------------------ */

/** Dateigrößen in kB (1 kB = 1000 B). */
export const SIZE = { html: 20, css: 10, bild: 300 } as const;
/** Umläufe für den Verbindungsaufbau (Verbindung und Verschlüsselung). */
export const SETUP_TRIPS = 2;

export interface LoadPart {
  kind: 'aufbau' | 'html' | 'css' | 'bild';
  /** Nummer des Bildes. */
  nr: number;
  /** Beginn und Dauern in ms. */
  start: number;
  wait: number;
  send: number;
}

/** Übertragungsdauer in ms: Datenmenge in kB, Datenrate in Mbit/s. */
export const sendTime = (kB: number, rate: number): number => (kB * 8) / rate;

/** Ladevorgang ohne gleichzeitige Übertragungen: eine Datei nach der anderen. */
export function loadParts(ping: number, rate: number, images: number): LoadPart[] {
  const files: { kind: 'html' | 'css' | 'bild'; nr: number }[] = [{ kind: 'html', nr: 0 }, { kind: 'css', nr: 0 }, ...Array.from({ length: images }, (_, i) => ({ kind: 'bild' as const, nr: i + 1 }))];
  const parts: LoadPart[] = [{ kind: 'aufbau', nr: 0, start: 0, wait: SETUP_TRIPS * ping, send: 0 }];
  let t = SETUP_TRIPS * ping;
  for (const f of files) {
    const send = sendTime(SIZE[f.kind], rate);
    parts.push({ ...f, start: t, wait: ping, send });
    t += ping + send;
  }
  return parts;
}

export interface LoadSum {
  wait: number;
  send: number;
  total: number;
}

export function loadSum(ping: number, rate: number, images: number): LoadSum {
  const p = loadParts(ping, rate, images);
  const wait = p.reduce((s, x) => s + x.wait, 0);
  const send = p.reduce((s, x) => s + x.send, 0);
  return { wait, send, total: wait + send };
}

/* ------------------------------------------------------------------ */
/* Absender und Ports (Adressumsetzung im Heimrouter)                  */
/* ------------------------------------------------------------------ */

export interface HomeDevice {
  kind: DeviceKind;
  name: Txt;
  ip: string;
  /** Vom Gerät gewählter Absender-Port. */
  port: number;
  /** Port, den der Router nach außen benutzt. */
  outPort: number;
}

export const DEVICES: readonly HomeDevice[] = [
  { kind: 'laptop', name: txt('Laptop', 'Laptop'), ip: '192.168.0.11', port: 50001, outPort: 40001 },
  { kind: 'phone', name: txt('Handy', 'Phone'), ip: '192.168.0.12', port: 50001, outPort: 40002 },
  { kind: 'tablet', name: txt('Tablet', 'Tablet'), ip: '192.168.0.13', port: 50007, outPort: 40003 },
];

/** Öffentliche Adresse des Heimrouters. */
export const PUBLIC_IP = '198.51.100.7';

export const SERVICES = {
  web: { port: 443, ip: '203.0.113.10', name: txt('Webseite (https)', 'Web page (https)') },
  mail: { port: 993, ip: '203.0.113.25', name: txt('E-Mail abrufen', 'Fetch e-mail') },
  dns: { port: 53, ip: '203.0.113.53', name: txt('Name nachschlagen (DNS)', 'Look up a name (DNS)') },
} as const;
export type ServiceId = keyof typeof SERVICES;

export const NAT_STEPS = 5;

/** Adresszeile eines Pakets im Schritt 1 … 5. */
export function packetAt(step: number, device: number, service: ServiceId): { from: string; to: string } {
  const d = DEVICES[device]!;
  const inside = `${d.ip}:${d.port}`;
  const outside = `${PUBLIC_IP}:${d.outPort}`;
  const server = `${SERVICES[service].ip}:${SERVICES[service].port}`;
  if (step <= 2) return { from: inside, to: server };
  if (step === 3) return { from: outside, to: server };
  if (step === 4) return { from: server, to: outside };
  return { from: server, to: inside };
}

/** Welches Gerät bekommt eine Antwort an diesen Port des Routers? */
export const deviceForPort = (outPort: number): number => DEVICES.findIndex((d) => d.outPort === outPort);
