/**
 * Tests der Simulation „Wie eine Webseite zu dir kommt“: Wege und Ausfälle,
 * Reise, Namensauflösung, Anfrage und Antwort, Ladezeit, Absender und Ports,
 * Aufgaben, Beispiele, Texte. Der Baustein selbst: tests/netz-kern.test.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { hostParts, isPrivateIpv4, parseIpv4, splitUrl, type UrlParts } from '../src/sim-core/info';
import sim, { SAMPLE_URL } from '../src/simulations/informatik/internet-weg';
import {
  deviceForPort,
  DEVICES,
  dnsSteps,
  HTTP,
  loadParts,
  loadSum,
  NAT_STEPS,
  NET,
  NODES,
  nodeOf,
  offCode,
  packetAt,
  parseOff,
  PUBLIC_IP,
  routeTo,
  SERVICES,
  SITES,
  SIZE,
  TRIP,
  type NodeId,
  type PageCase,
  type ServiceId,
  type SiteId,
} from '../src/simulations/informatik/internet-weg/model';
import { addrLayout, addrMessage } from '../src/simulations/informatik/internet-weg/scene-addr';
import { dnsLayout, dnsMessage, DNS_PLACES } from '../src/simulations/informatik/internet-weg/scene-dns';
import { httpMessage, loadMessage, timeText } from '../src/simulations/informatik/internet-weg/scene-http';
import { mapLayout } from '../src/simulations/informatik/internet-weg/scene-map';
import { dnsLost, netMessage } from '../src/simulations/informatik/internet-weg/scene-net';
import { charLines, PARTS, partMessage, partText, urlMessage } from '../src/simulations/informatik/internet-weg/scene-url';
import { along } from '../src/simulations/informatik/internet-weg/scene-parts';
import { STRINGS } from '../src/simulations/informatik/internet-weg/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/internet-weg/tasks';
import { IMAGES } from '../src/simulations/informatik/internet-weg/tiles';
import { bruteRoute } from './netz-wege';

const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');
const LANGS = ['de', 'en'] as const;
const CASES = Object.keys(HTTP) as PageCase[];
const path = (target: 'a' | 'b', off: NodeId[] = []) => routeTo(target, new Set(off))?.path.join(' ') ?? null;

describe('Netz und Umwege', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(routeTo('a')).toEqual({ path: ['pc', 'heim', 'prov', 'r1', 'r3', 'r4', 'a'], ms: 23 });
    expect(routeTo('b')!.ms).toBe(23);
    expect(path('a', ['r3'])).toBe('pc heim prov r1 r4 a');
    expect(path('a', ['r1'])).toBe('pc heim prov r2 r3 r4 a');
    expect(path('a', ['r1', 'r3'])).toBe('pc heim prov r2 r5 r4 a');
    expect(routeTo('a', new Set(['r3']))!.ms).toBe(25);
  });
  it('jede Kombination von Ausfällen gegen das Durchprobieren aller Wege', () => {
    const ids = NODES.filter((n) => n.code).map((n) => n.id);
    for (let bits = 0; bits < 2 ** ids.length; bits++) {
      const off = new Set(ids.filter((_, i) => bits & (1 << i)));
      for (const t of ['a', 'b', 'dns'] as const) expect(routeTo(t, off)?.ms ?? null).toBe(bruteRoute(NET, 'pc', t, off));
    }
  });
  it('kein Gleichstand: Der schnellste Weg ist immer eindeutig', () => {
    // Jede Leitung des Wegs einzeln verteuern; bei Gleichstand bliebe die Zeit gleich
    for (const off of [[], ['r1'], ['r2'], ['r3'], ['r1', 'r3'], ['r2', 'r3']] as NodeId[][])
      for (const t of ['a', 'b'] as const) {
        const r = routeTo(t, new Set(off))!;
        for (let i = 1; i < r.path.length; i++) {
          const edges = NET.edges.map((e) => ([e.a, e.b].includes(r.path[i]!) && [e.a, e.b].includes(r.path[i - 1]!) ? { ...e, ms: e.ms + 0.5 } : e));
          expect(bruteRoute({ ...NET, edges }, 'pc', t, new Set(off)), `${t} ohne ${off.join()}`).toBeGreaterThan(r.ms);
        }
      }
  });
  it('kein Zentralrechner: Jeder der Router R1, R2, R3 ist ersetzbar, Heimrouter und Provider nicht', () => {
    for (const id of ['r1', 'r2', 'r3'] as const) for (const t of ['a', 'b'] as const) expect(path(t, [id]), id).not.toBeNull();
    for (const id of ['heim', 'prov', 'r4'] as const) expect(path('a', [id]), id).toBeNull();
    expect(path('b', ['r5'])).toBeNull();
  });
  it('Link-Kodierung der Ausfälle', () => {
    expect(offCode(parseOff('31'))).toBe('13');
    expect(parseOff('1xx1')).toEqual(new Set(['r1']));
    for (const n of NODES.filter((q) => q.code)) expect([...parseOff(n.code!)]).toEqual([n.id]);
  });
  it('Meldungen', () => {
    const s = (off: NodeId[], hidden = false) => ({ target: 'a' as const, off: new Set(off), picked: null, hidden });
    expect(netMessage(de, s([])).text).toContain('23 ms');
    expect(netMessage(de, s(['r2'])).text).toContain('nicht auf dem Weg');
    expect(netMessage(de, s(['r1', 'r3'])).text).toMatch(/30 ms.*7 ms mehr/);
    expect(netMessage(de, s(['heim'])).tone).toBe('no');
    expect(netMessage(de, s(['r1'], true)).text).toBe(STRINGS.de.guess);
    expect(dnsLost(s(['dns']))).toBe(true);
    expect(dnsLost(s(['heim']))).toBe(false);
  });
});

describe('Anordnung', () => {
  it('Geräte liegen im Bild und überlappen sich nicht, breit und am Handy', () => {
    for (const [r, compact] of [
      [{ x: 4, y: 32, w: 752, h: 236 }, false],
      [{ x: 4, y: 32, w: 345, h: 300 }, true],
      [{ x: 4, y: 32, w: 345, h: 306 }, true],
    ] as const) {
      const L = mapLayout(r, compact);
      const min = Math.max(46, L.size);
      const list = NODES.map((n) => L.pos[n.id]);
      list.forEach((p, i) => {
        expect(p.x - min / 2).toBeGreaterThanOrEqual(r.x - 1);
        expect(p.x + min / 2).toBeLessThanOrEqual(r.x + r.w + 1);
        expect(p.y + L.size / 2 + 14).toBeLessThanOrEqual(r.y + r.h + 1);
        for (const q of list.slice(i + 1)) expect(Math.abs(p.x - q.x) >= min || Math.abs(p.y - q.y) >= min).toBe(true);
      });
    }
  });
  it('DNS-Stationen und Heimgeräte liegen im Bild', () => {
    for (const [w, compact] of [
      [752, false],
      [345, true],
    ] as const) {
      const d = dnsLayout({ x: 4, y: 36, w, h: 280 }, compact);
      for (const id of DNS_PLACES) {
        expect(d.pos[id].x - d.size / 2).toBeGreaterThanOrEqual(4);
        expect(d.pos[id].x + d.size / 2).toBeLessThanOrEqual(4 + w);
      }
      const a = addrLayout({ x: 4, y: 34, w, h: 270 }, compact);
      for (const p of [...a.dev, a.home, a.web]) expect(p.x > 4 && p.x < 4 + w && p.y > 34).toBe(true);
    }
  });
  it('Punkt auf einem Streckenzug', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 30 },
    ];
    expect(along(pts, 0)).toEqual({ x: 0, y: 0 });
    expect(along(pts, 0.5)).toEqual({ x: 10, y: 10 });
    expect(along(pts, 1)).toEqual({ x: 10, y: 30 });
  });
});

describe('Die ganze Reise', () => {
  it('zehn Schritte; der Browser zeigt erst nach der Antwort etwas', () => {
    expect(TRIP).toHaveLength(10);
    const first = TRIP.findIndex((s) => s.screen === 'text');
    expect(TRIP.slice(0, first).every((s) => s.screen === 'leer' || s.screen === 'warten')).toBe(true);
    expect(TRIP[first]!.with).toBe('a');
    expect(TRIP[first]!.dir).toBe('her');
    expect(TRIP.at(-1)!.screen).toBe('fertig');
  });
  it('DNS kommt zuerst, und vor jeder Antwort steht eine Anfrage an dasselbe Gerät', () => {
    const talk = TRIP.filter((s) => s.with);
    expect(talk[0]).toMatchObject({ with: 'dns', dir: 'hin' });
    talk.forEach((s, i) => {
      if (s.dir === 'her') expect(talk[i - 1]).toMatchObject({ with: s.with, dir: 'hin' });
    });
    expect(talk.filter((s) => s.dir === 'her').map((s) => s.with)).toEqual(['dns', 'a', 'a']);
  });
});

describe('Adresse zerlegen', () => {
  it('Beispieladresse hat alle Teile außer dem Port und gehört zu schule.example', () => {
    for (const lang of LANGS) {
      const u = splitUrl(SAMPLE_URL[lang]) as UrlParts;
      expect(PARTS.filter((id) => !partText(u, id))).toEqual(['port']);
      expect(hostParts(u.host)!.domain).toBe(SITES.schule.domain[lang]);
    }
  });
  it('zu jedem Teil gibt es eine Erklärung, auch wenn er fehlt', () => {
    for (const lang of LANGS)
      for (const s of ['https://zoo.example', 'http://192.168.0.1:80/a?b#c'])
        for (const id of PARTS) {
          const m = partMessage(view(lang), splitUrl(s) as UrlParts, id);
          expect(m.length, `${s} ${id}`).toBeGreaterThan(20);
          expect(m).not.toMatch(/\{|undefined/);
        }
  });
  it('Zeilen der farbigen Adresse verlieren kein Zeichen; Fehler werden benannt', () => {
    const u = splitUrl(SAMPLE_URL.de) as UrlParts;
    const lines = charLines(u, 17);
    expect(
      lines
        .flat()
        .map((c) => c.ch)
        .join(''),
    ).toBe(SAMPLE_URL.de);
    expect(lines.every((l) => l.length <= 17)).toBe(true);
    expect(urlMessage(de, { url: 'zoo.example', part: null, hidden: false })).toEqual({ text: STRINGS.de.uErr_noScheme, tone: 'no' });
    expect(urlMessage(de, { url: 'https://www.schule.example.gewinn.test', part: null, hidden: false }).text).toContain('gehört zu gewinn.test');
    expect(urlMessage(de, { url: 'https://www.schule.example.gewinn.test', part: null, hidden: true }).text).not.toContain('gewinn');
  });
});

describe('Namen auflösen', () => {
  it('Anzahl der Nachrichten je Zwischenspeicher', () => {
    for (const id of ['schule', 'zoo', 'radio'] as SiteId[]) expect([dnsSteps(id, 'leer').length, dnsSteps(id, 'helfer').length, dnsSteps(id, 'browser').length]).toEqual([8, 2, 0]);
    expect(dnsSteps('tipp', 'leer')).toHaveLength(6);
  });
  it('Fragen und Antworten passen zusammen; der Browser spricht nur mit dem Helfer', () => {
    for (const id of Object.keys(SITES) as SiteId[])
      for (const cache of ['leer', 'helfer', 'browser'] as const) {
        const open: string[] = [];
        for (const s of dnsSteps(id, cache)) {
          expect(s.from === 'helfer' || s.to === 'helfer').toBe(true);
          if (s.ask) open.push(`${s.to}>${s.from}`);
          else expect(open.pop()).toBe(`${s.from}>${s.to}`);
        }
        expect(open).toEqual([]);
      }
  });
  it('die letzte Antwort nennt die IP-Adresse oder „gibt es nicht“', () => {
    for (const lang of LANGS) {
      expect(dnsSteps('zoo', 'leer').at(-1)!.label[lang]).toContain(SITES.zoo.ip);
      expect(dnsSteps('tipp', 'leer').at(-1)!.fail).toBe(true);
    }
    expect(dnsMessage(de, { site: 'zoo', cache: 'browser', step: 0, move: null, hidden: false }).text).toContain(SITES.zoo.ip);
    expect(dnsMessage(de, { site: 'zoo', cache: 'browser', step: 0, move: null, hidden: true }).text).not.toContain(SITES.zoo.ip);
  });
});

describe('Anfrage und Antwort', () => {
  it('abwechselnd Anfrage und Antwort; jede Antwort hat einen Status', () => {
    for (const c of CASES)
      HTTP[c].forEach((m, i) => {
        expect(m.dir).toBe(i % 2 ? 'her' : 'hin');
        expect(m.status !== undefined).toBe(m.dir === 'her');
        for (const lang of LANGS) {
          expect(m.raw[lang][0]).toContain(m.dir === 'hin' ? m.label[lang] : `HTTP/1.1 ${m.label[lang]}`);
          if (m.dir === 'hin') expect(m.raw[lang][1]).toBe(`Host: ${SITES.schule.host[lang]}`);
        }
      });
    expect(CASES.map((c) => HTTP[c][1]!.status)).toEqual([200, 404, 301, 304]);
  });
  it('Umzug: Die zweite Anfrage geht an die Adresse aus „Location“', () => {
    for (const lang of LANGS) {
      const target = HTTP.umzug[1]!.raw[lang].find((l) => l.startsWith('Location: '))!.slice(10);
      expect(HTTP.umzug[2]!.label[lang]).toBe(`GET ${target}`);
    }
  });
  it('Größenangaben passen zur Ladezeit (kB = 1000 Byte)', () => {
    const sizes = HTTP.start.flatMap((m) => m.raw.de.filter((l) => l.startsWith('Content-Length')).map((l) => Number(l.split(': ')[1])));
    expect(sizes).toEqual([SIZE.html * 1000, SIZE.css * 1000, SIZE.bild * 1000]);
  });
  it('verdeckte Antworten verraten den Status nicht', () => {
    for (const c of CASES) expect(httpMessage(de, { page: c, step: 2, move: null, hidden: true }).text).toBe(STRINGS.de.guess);
  });
});

describe('Ladezeit', () => {
  it('Prüfwert und Formel unabhängig nachgerechnet', () => {
    expect(loadSum(40, 50, 2).total).toBeCloseTo(340.8, 9);
    for (const ping of [10, 40, 300])
      for (const rate of [1, 50, 200])
        for (let n = 0; n <= 8; n++) {
          const bits = (20_000 + 10_000 + n * 300_000) * 8;
          expect(loadSum(ping, rate, n).total).toBeCloseTo((4 + n) * ping + (bits / (rate * 1e6)) * 1000, 6);
        }
  });
  it('Balken schließen lückenlos aneinander an', () => {
    let t = 0;
    for (const p of loadParts(70, 20, 5)) {
      expect(p.start).toBeCloseTo(t, 9);
      t += p.wait + p.send;
    }
    expect(t).toBeCloseTo(loadSum(70, 20, 5).total, 9);
  });
  it('Meldung nennt die Bremse', () => {
    const msg = (ping: number, rate: number, images: number, hidden = false) => loadMessage(de, { ping, rate, images, hidden });
    expect(msg(200, 100, 4)).toContain('Eine schnellere Leitung bringt hier wenig');
    expect(msg(20, 5, 4)).toContain('Hier bremst die Datenrate');
    expect(msg(20, 5, 4, true)).toBe(STRINGS.de.guess);
    expect(timeText(de, 12340)).toBe('12,3 s');
    expect(timeText(de, 340.8)).toBe('341 ms');
  });
});

describe('Absender und Ports', () => {
  it('Adressen nur aus privaten Bereichen und Dokumentationsbereichen', () => {
    const doc = (s: string) => ['192.0.2.', '198.51.100.', '203.0.113.'].some((x) => s.startsWith(x)) && parseIpv4(s) !== null;
    expect(DEVICES.every((d) => isPrivateIpv4(d.ip))).toBe(true);
    for (const ip of [PUBLIC_IP, ...Object.values(SERVICES).map((s) => s.ip), ...Object.values(SITES).flatMap((s) => (s.ip ? [s.ip] : []))]) expect(doc(ip), ip).toBe(true);
  });
  it('draußen gibt es keine private Adresse, und die Antwort findet zurück', () => {
    for (let d = 0; d < DEVICES.length; d++)
      for (const s of Object.keys(SERVICES) as ServiceId[]) {
        const ip = (x: string) => x.split(':')[0]!;
        for (const k of [3, 4]) {
          const p = packetAt(k, d, s);
          expect(isPrivateIpv4(ip(p.from)) || isPrivateIpv4(ip(p.to))).toBe(false);
        }
        const [go, out, back, home] = [1, 3, 4, 5].map((k) => packetAt(k, d, s));
        expect(back).toEqual({ from: out!.to, to: out!.from });
        expect(home).toEqual({ from: go!.to, to: go!.from });
        expect(deviceForPort(Number(back!.to.split(':')[1]))).toBe(d);
      }
    expect(new Set(DEVICES.map((d) => d.outPort)).size).toBe(DEVICES.length);
    // Zwei Geräte benutzen denselben eigenen Port: Darum braucht der Router eigene Nummern
    expect(new Set(DEVICES.map((d) => d.port)).size).toBeLessThan(DEVICES.length);
  });
  it('Meldungen füllen alle Platzhalter', () => {
    for (const lang of LANGS) for (let step = 1; step <= NAT_STEPS; step++) expect(addrMessage(view(lang), { device: 1, service: 'web', step, move: null, hidden: false }).text).not.toMatch(/[{}]/);
    expect(addrMessage(de, { device: 0, service: 'web', step: 3, move: null, hidden: true }).text).toBe(STRINGS.de.guess);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: TASK_COUNT * 10 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, mit eindeutiger Antwort', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.slice(0, TASK_COUNT).filter((t) => t.level === 'basic')).toHaveLength(6);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      if (t.options) for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size, `${t.n} ${lang}`).toBe(t.options.length);
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      expect(Number.isInteger(t.answer)).toBe(true);
      for (const lang of LANGS) expect(`${t.question[lang]}${t.solution[lang]}`).not.toMatch(/undefined|NaN|\{/);
    }
  });
  it('Host und Bereich mit der Zerlegung des Browsers geprüft', () => {
    for (const t of all.filter((q) => q.kind === 2 || q.kind === 5)) {
      const u = new URL(t.question.de.split('\n')[1]!);
      const got = t.options![t.answer]!.de;
      if (t.kind === 5) expect(got).toBe(u.hostname.split('.').slice(-2).join('.'));
      else expect(got).toBe(t.question.de.includes('Host') ? u.hostname : t.question.de.includes('Pfad') ? u.pathname : t.question.de.includes('Query') ? u.search : 'https');
    }
  });
  it('Zahlenaufgaben aus dem Text nachgerechnet', () => {
    for (const t of all) {
      const n = (t.question.de.match(/\d+/g) ?? []).map(Number);
      if (t.kind === 7) expect(t.answer).toBeCloseTo((n[0]! * 8000) / (n[1]! * 1000), 9);
      if (t.kind === 8) {
        const off = new Set([...t.question.de.matchAll(/R(\d)/g)].map((m) => `r${m[1]}`));
        expect(t.answer).toBe(bruteRoute(NET, 'pc', t.question.de.includes('Server A') ? 'a' : 'b', off));
        expect(t.question.de).toContain(nodeOf('a').name.de.slice(0, 6));
      }
      if (t.kind === 9) expect(t.answer).toBe(t.question.de.includes('falsch') ? 6 : t.question.de.startsWith('Nichts') ? 8 : 2);
      if (t.kind === 10) {
        const images = t.question.de.includes('einem Bild') ? 1 : n[0]!;
        const ping = Number(/dauert (\d+)/.exec(t.question.de)![1]);
        expect(t.answer).toBe((2 + 2 + images) * ping);
      }
    }
  });
  it('Merkliste: Das genannte Gerät steht hinter dem gefragten Port', () => {
    for (const t of all.filter((q) => q.kind === 12)) {
      const port = /:(\d+)\. Wer/.exec(t.question.de)![1]!;
      const ip = new RegExp(`${port} → ([\\d.]+):`).exec(t.question.de)![1]!;
      expect(t.options![t.answer]!.de).toContain(`(${ip})`);
    }
  });
  it('ungültige Eingaben zählen nicht', () => {
    for (const s of ['', ' ', 'a', '1,5', '-1', '0']) expect(checkTask(makeTask(1), s), s).toBe('invalid');
    expect(checkTask(makeTask(1), '9')).toBe('invalid');
    expect(checkTask(makeTask(7), String(makeTask(7).answer + 1))).toBe('wrong');
  });
});

describe('Beispiele, Texte, Bilder', () => {
  it('alle Beispiele sind gültige Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const f of Object.values(IMAGES)) {
      expect(docs).toContain(`src/assets/sims/internet-weg/${f}`);
      expect(wish).toContain(f);
    }
    expect(existsSync('src/simulations/informatik/internet-weg/thumb.svg')).toBe(true);
  });
});
