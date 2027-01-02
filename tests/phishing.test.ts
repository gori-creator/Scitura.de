/**
 * Tests der Simulation „Phishing und Schutzziele“: Adresszerlegung gegen die
 * unabhängige URL-Implementierung der Plattform, Nachrichten und Warnzeichen,
 * Schutzziele, Datensicherung (eigene Nachrechnung Tag für Tag), Aufgaben,
 * Beispiele, Domains, Bilder und Texte.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, type ParamDef } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/phishing';
import { ACTIONS, ADDRESSES, INCIDENTS, MALWARE, MESSAGES, PROVIDERS, SENDERS, SIGNS, SITUATIONS, TRICKS } from '../src/simulations/informatik/phishing/data';
import {
  backupRun,
  belongsTo,
  DAYS,
  EVENT_IDS,
  foundCount,
  GOAL_IDS,
  goalsMatch,
  judgementRight,
  mailDomain,
  parseAddress,
  parseGoals,
  parseMarks,
  pieces,
  readFromRight,
  rule321,
  signParts,
  signsOf,
  STRATEGY_IDS,
  txt,
  type EventId,
  type StrategyId,
  type Txt,
} from '../src/simulations/informatik/phishing/model';
import { addressMessage, POST_STEPS, WEB_STEPS } from '../src/simulations/informatik/phishing/scene-address';
import { backupMessage, malwareMessage } from '../src/simulations/informatik/phishing/scene-backup';
import { decideMessage } from '../src/simulations/informatik/phishing/scene-decide';
import { goalMessage } from '../src/simulations/informatik/phishing/scene-goals';
import { messageMessage } from '../src/simulations/informatik/phishing/scene-message';
import { mythExamples, mythMessage, MYTHS, MYTH_CLAIMS } from '../src/simulations/informatik/phishing/scene-myths';
import { solutionShown, TASK_HELP, TASK_TILE } from '../src/simulations/informatik/phishing/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/phishing/strings';
import { checkTask, genUrl, lookalike, makeTask, TASK_COUNT, SIGN_SENTENCES, PLAIN_SENTENCES } from '../src/simulations/informatik/phishing/tasks';
import { IMAGES } from '../src/simulations/informatik/phishing/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({ t: (s: Txt, vars: Record<string, string | number> = {}) => fill(s[lang], vars) });
const de = view('de');

/** Die Domain unabhängig von der Rechenlogik: WHATWG-URL der Plattform. */
function reference(url: string) {
  const u = new URL(url);
  const labels = u.hostname.split('.');
  const ip = /^[0-9.]+$/.test(u.hostname);
  return {
    host: u.hostname,
    port: u.port,
    user: decodeURIComponent(u.username),
    domain: ip ? u.hostname : labels.slice(-2).join('.'),
    subdomain: ip ? '' : labels.slice(0, -2).join('.'),
    path: u.pathname + u.search + u.hash,
  };
}

const EXTRA = [
  'https://a.b.c.d.musterbank.example/x/y?z=1#a',
  'https://user:pw@konto-hilfe.test:8443/a@b',
  'https://musterbank.example@konto-pruefen.test',
  'https://a@b@c.test/',
  'http://192.0.2.7:8080/pfad',
  'https://eins-zwei.drei-vier.example/.example',
  'https://x.example?q=https://y.test/',
  'https://x.example#frag/@z.test',
];

describe('Adressen zerlegen', () => {
  it('stimmt mit der URL-Implementierung der Plattform überein', () => {
    const urls = [...ADDRESSES.map((a) => a.url), ...EXTRA];
    const rngUrls: string[] = [];
    let k = 0;
    const rng = () => ((k = (k * 37 + 11) % 101), k / 101);
    for (const domain of Object.values(PROVIDERS).map((p) => p.domain))
      for (const trick of ['echt', 'unterdomain', 'pfad', 'strich', 'aehnlich', 'at', 'tief', 'port'] as const) rngUrls.push(genUrl(rng, domain, trick));
    for (const url of [...urls, ...rngUrls]) {
      const a = parseAddress(url);
      const r = reference(url);
      expect(a.host, url).toBe(r.host);
      expect(a.domain, url).toBe(r.domain);
      expect(a.subdomain, url).toBe(r.subdomain);
      expect(a.port, url).toBe(r.port);
      expect(a.userInfo.split(':')[0], url).toBe(r.user.split(':')[0]);
      // Die URL-Klasse ergänzt einen Schrägstrich, wenn der Pfad leer ist
      expect(`${a.path.startsWith('/') ? '' : '/'}${a.path}`, url).toBe(r.path);
    }
  });
  it('setzt die Adresse aus den Stücken wieder zusammen', () => {
    for (const url of [...ADDRESSES.map((a) => a.url), ...EXTRA]) expect(pieces(url).map((p) => p.text).join('')).toBe(url);
  });
  it('erkennt Unterdomain, Pfad, @ und Ziffern-Tricks', () => {
    expect(parseAddress('https://musterbank.example.konto-pruefen.test/login')).toMatchObject({ domain: 'konto-pruefen.test', subdomain: 'musterbank.example', path: '/login' });
    expect(parseAddress('https://musterbank.example@konto-hilfe.test/')).toMatchObject({ host: 'konto-hilfe.test', userInfo: 'musterbank.example' });
    expect(parseAddress('https://sicher-einloggen.test/musterbank.example').domain).toBe('sicher-einloggen.test');
    expect(readFromRight('https://a.b.example/x')).toEqual(['example', 'b', 'a']);
    expect(belongsTo('https://musterbank-sicherheit.example/pin', 'musterbank.example')).toBe(false);
    expect(mailDomain('a.b@mail.stadtbuecherei.example')).toBe('stadtbuecherei.example');
  });
  it('jedes Beispiel ist genau dann echt, wenn der Trick „echt“ ist', () => {
    for (const c of ADDRESSES) expect(belongsTo(c.url, PROVIDERS[c.provider].domain), c.url).toBe(c.trick === 'echt');
    expect(new Set(ADDRESSES.map((a) => a.trick))).toEqual(new Set(Object.keys(TRICKS)));
  });
  it('ähnliche Zeichen ergeben eine andere Domain', () => {
    for (const p of Object.values(PROVIDERS)) expect(lookalike(p.domain)).not.toBe(p.domain);
  });
  it('Absender: nur die passende Domain gehört zum Anbieter', () => {
    expect(SENDERS.map((s) => mailDomain(s.address) === PROVIDERS[s.provider].domain)).toEqual([false, true, false, false, false, true]);
  });
});

describe('Nachrichten', () => {
  it('jede hat genau die angegebenen Warnzeichen und ein eindeutiges Urteil', () => {
    const expected: Record<string, string[]> = {
      bank: ['absender', 'drohung', 'druck', 'link'],
      paket: ['absender', 'geld', 'druck', 'link'],
      nummer: ['absender', 'geld', 'druck', 'geheim'],
      qr: ['gewinn', 'code', 'link'],
      codebitte: ['code', 'druck'],
      anhang: ['absender', 'drohung', 'anhang'],
      gewinn: ['absender', 'gewinn', 'code', 'link'],
      buch: [],
      sport: [],
      codesms: [],
      meldung: [],
    };
    expect(MESSAGES.map((m) => m.id).sort()).toEqual(Object.keys(expected).sort());
    for (const m of MESSAGES) {
      expect([...signsOf(m)].sort(), m.id).toEqual([...expected[m.id]!].sort());
      expect(m.fraud, m.id).toBe(signParts(m).length > 0);
      expect(m.parts.length).toBeLessThanOrEqual(9);
      for (const s of signsOf(m)) expect(SIGNS[s]).toBeDefined();
    }
  });
  it('Links und Absender passen zum Urteil', () => {
    for (const m of MESSAGES)
      for (const p of m.parts) {
        if (p.role === 'link') expect(parseAddress(p.target!).domain === m.official, `${m.id} ${p.target}`).toBe(!p.sign);
        if (p.role === 'absender' && p.target) expect(mailDomain(p.target) === m.official, m.id).toBe(!p.sign);
      }
  });
  it('widerlegt „Fehler verraten Betrug“ in beide Richtungen', () => {
    expect(MESSAGES.some((m) => m.fraud && !m.typos)).toBe(true);
    expect(MESSAGES.some((m) => !m.fraud && m.typos)).toBe(true);
  });
  it('alle Kanäle kommen vor, echte Nachrichten auch', () => {
    expect(new Set(MESSAGES.map((m) => m.channel))).toEqual(new Set(['mail', 'sms', 'messenger', 'aushang']));
    expect(MESSAGES.filter((m) => !m.fraud).length).toBeGreaterThanOrEqual(3);
  });
  it('zählt Treffer und Fehlgriffe und liest Markierungen aus dem Link', () => {
    const m = MESSAGES[0]!;
    expect(foundCount(m, [1, 3, 5])).toEqual({ hits: 2, total: 4, wrong: 1 });
    expect(parseMarks('5311x0-9', 5)).toEqual([1, 3, 5]);
    expect(judgementRight(m, 'b')).toBe(true);
    expect(judgementRight(m, 'e')).toBe(false);
    expect(judgementRight(m, '')).toBeNull();
  });
});

describe('Schutzziele', () => {
  it('jeder Vorfall hat mindestens ein Ziel und eine Begründung zu allen vier', () => {
    for (const inc of INCIDENTS) {
      expect(inc.yes.length).toBeGreaterThan(0);
      expect(parseGoals(inc.yes.join(''))).toEqual(inc.yes);
      for (const g of GOAL_IDS) {
        for (const l of LANGS) expect(inc.why[g][l].length, `${inc.id} ${g}`).toBeGreaterThan(8);
        // Begründung und Zuordnung widersprechen sich nicht
        expect(inc.why[g].de.startsWith('Ja:'), `${inc.id} ${g}`).toBe(inc.yes.includes(g));
      }
    }
    expect(new Set(INCIDENTS.flatMap((i) => i.yes))).toEqual(new Set(GOAL_IDS));
    expect(INCIDENTS.some((i) => i.yes.length >= 3)).toBe(true);
  });
  it('prüft die Auswahl', () => {
    const r = INCIDENTS.find((i) => i.id === 'erpresser')!;
    expect(goalsMatch(parseGoals('fiv'), r)).toBe(true);
    expect(goalsMatch(parseGoals('f'), r)).toBe(false);
    expect(goalsMatch(parseGoals('vifa'), r)).toBe(false);
    expect(parseGoals('xx')).toEqual([]);
  });
});

/** Datensicherung Tag für Tag nachgespielt, unabhängig von backupRun. */
function simulate(strategy: StrategyId, event: EventId, day: number): number[] {
  const laptop: number[] = [];
  let disk: number[] = [];
  let online: number[] = [];
  for (let d = 1; d < day; d++) {
    laptop.push(d);
    if (strategy === 'dauer') disk = [...laptop];
    if ((strategy === 'woche' || strategy === 'drei') && d % 7 === 0) disk = [...laptop];
    if (strategy === 'drei') online = [...laptop];
  }
  let a: number[] = laptop;
  const plugged = strategy === 'dauer';
  if (event === 'platte') a = [];
  if (event === 'erpresser' || event === 'diebstahl') {
    a = [];
    if (plugged) disk = [];
  }
  if (event === 'brand') {
    a = [];
    disk = [];
  }
  return [...new Set([...a, ...disk, ...online])].sort((x, y) => x - y);
}

describe('Datensicherung', () => {
  it('stimmt für jede Strategie, jeden Vorfall und jeden Tag', () => {
    for (const s of STRATEGY_IDS)
      for (const e of EVENT_IDS)
        for (let d = 2; d <= DAYS; d++) {
          const run = backupRun(s, e, d);
          expect([...run.kept].sort((x, y) => x - y), `${s} ${e} ${d}`).toEqual(simulate(s, e, d));
          expect(run.kept.length + run.lost.length).toBe(d - 1);
        }
  });
  it('Prüfwerte: die angeschlossene Platte wird mitverschlüsselt', () => {
    expect(backupRun('dauer', 'erpresser', 10).kept).toHaveLength(0);
    expect(backupRun('woche', 'erpresser', 10).kept).toHaveLength(7);
    expect(backupRun('drei', 'erpresser', 10).kept).toHaveLength(9);
    expect(backupRun('dauer', 'platte', 10).kept).toHaveLength(9);
    expect(backupRun('woche', 'platte', 10).kept).toHaveLength(7);
    expect(backupRun('dauer', 'brand', 10).kept).toHaveLength(0);
  });
  it('3-2-1 wird nur von der letzten Strategie erfüllt', () => {
    expect(STRATEGY_IDS.map((s) => rule321(s).ok)).toEqual([false, false, false, true]);
    expect(rule321('drei')).toEqual({ copies: 3, devices: 3, away: 1, ok: true });
  });
  it('fängt unsinnige Tage ab', () => {
    expect(backupRun('drei', 'brand', -5).day).toBe(2);
    expect(backupRun('drei', 'brand', 999).day).toBe(DAYS);
    expect(backupRun('drei', 'brand', Number.NaN).day).toBe(10);
  });
});

describe('Was tun?', () => {
  it('jede Lage beginnt sinnvoll und endet mit Melden', () => {
    expect(SITUATIONS).toHaveLength(6);
    expect(SITUATIONS[0]!.steps[0]).toBe('stop');
    for (const s of SITUATIONS) {
      expect(s.steps).toContain('melden');
      for (const k of s.steps) expect(ACTIONS[k]).toBeDefined();
      if (s.id !== 'nur-gesehen') expect(s.steps).toContain('erwachsene');
    }
    expect(SITUATIONS.find((s) => s.id === 'passwort')!.steps[0]).toBe('passwort');
    expect(SITUATIONS.find((s) => s.id === 'geld')!.steps[0]).toBe('sperren');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('12 Arten auf zwei Niveaus, reproduzierbar, eindeutig, lösbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(TASK_HELP).toHaveLength(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    all.forEach((t, i) => {
      expect(makeTask(i + 1)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(TASK_TILE[t.kind]).toBeDefined();
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`, `Nr. ${i + 1}`).not.toMatch(/undefined|NaN|[{}]/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${i + 1}`).toBe(t.options.length);
      }
      if (t.options) {
        expect(t.options, `Nr. ${i + 1}`).toHaveLength(4);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(4);
      } else expect(t.solution.de, `Nr. ${i + 1}`).toContain(String(t.answer));
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % 4) + 1 : t.answer + 1))).toBe('wrong');
    });
  });
  it('Sicherungs-Aufgaben nennen die Sonntage, sonst sind sie nicht lösbar', () => {
    for (const t of all.filter((x) => x.kind === 10 || x.kind === 11)) {
      expect(t.question.de, `Nr. ${t.kind}`).toMatch(/Sonntage?\b/);
      expect(t.question.en, `Nr. ${t.kind}`).toMatch(/Sundays?\b/);
    }
  });
  it('Domain-Aufgaben: genau die nach der Plattform gelesene Domain ist richtig', () => {
    for (const t of all.filter((x) => x.kind === 1 || x.kind === 7)) {
      const url = t.question.de.match(/https?:\/\/\S+/)![0];
      const domain = reference(url).domain;
      expect(t.options!.map((o) => o.de).filter((o) => o === domain)).toEqual([domain]);
      expect(t.options![t.answer]!.de).toBe(domain);
    }
  });
  it('„Welche Adresse gehört dazu?“: nur eine Adresse hat die genannte Domain', () => {
    for (const t of all.filter((x) => x.kind === 2)) {
      const want = t.question.de.match(/„([^“]+)“/)![1]!;
      const right = t.options!.map((o, i) => (reference(o.de).domain === want ? i : -1)).filter((i) => i >= 0);
      expect(right).toEqual([t.answer]);
    }
  });
  it('Warnzeichen zählen: unabhängig aus dem Aufgabentext', () => {
    const signs = new Set(SIGN_SENTENCES.map((s) => s.text.de));
    expect(PLAIN_SENTENCES.every((p) => !signs.has(p.de))).toBe(true);
    for (const t of all.filter((x) => x.kind === 8)) {
      const lines = t.question.de.split('\n').slice(1).map((l) => l.replace(/^\(\d\) /, ''));
      expect(lines).toHaveLength(5);
      expect(lines.filter((l) => signs.has(l))).toHaveLength(t.answer);
    }
  });
  it('Zuordnungsaufgaben: die Lösung stimmt mit den Vorfällen überein', () => {
    for (const t of all.filter((x) => x.kind === 9)) {
      const inc = INCIDENTS.find((i) => t.question.de.endsWith(i.story.de))!;
      const right = t.options![t.answer]!.de.split(', ');
      expect(right).toHaveLength(inc.yes.length);
    }
  });
  it('Backup-Aufgaben: genau eine Antwort rettet alle Dateien', () => {
    for (const t of all.filter((x) => x.kind === 11)) {
      const day = Number(t.question.de.match(/Tag (\d+)/)![1]);
      const safe = t.options!.map((o, i) => {
        const found = STRATEGY_IDS.flatMap((s) => EVENT_IDS.map((e) => ({ s, e }))).filter(({ s, e }) => o.de === `${NAMES.s[s]} — Vorfall: ${NAMES.e[e]}`);
        expect(found).toHaveLength(1);
        return simulate(found[0]!.s, found[0]!.e, day).length === day - 1 ? i : -1;
      });
      expect(safe.filter((i) => i >= 0)).toEqual([t.answer]);
    }
    for (const t of all.filter((x) => x.kind === 10)) {
      const day = Number(t.question.de.match(/Tag (\d+):/)![1]);
      const s = STRATEGY_IDS.find((k) => t.question.de.includes(`Sicherung: ${NAMES.s[k]}.`))!;
      const e = EVENT_IDS.find((k) => t.question.de.includes(`: ${NAMES.e[k]}. Wie viele`))!;
      expect(t.answer).toBe(simulate(s, e, day).length);
    }
  });
  it('lehnt falsche Eingaben ab', () => {
    const t = makeTask(1);
    for (const bad of ['', '0', '5', 'a', '-1', '1.5', '9999']) expect(checkTask(t, bad)).toBe('invalid');
    expect(makeTask(-3)).toEqual(makeTask(1));
    expect(makeTask(5000)).toEqual(makeTask(999));
    expect(solutionShown({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(solutionShown({ verdict: 'wrong', tries: 2 })).toBe(true);
  });
});

const NAMES = {
  s: { keine: 'keine Sicherung', dauer: 'Festplatte dauerhaft angeschlossen, tägliche Sicherung', woche: 'Festplatte, nur sonntags angeschlossen', drei: '3-2-1: Festplatte sonntags und Online-Sicherung täglich' } as Record<StrategyId, string>,
  e: { platte: 'Festplatte des Laptops defekt', erpresser: 'Erpressungsprogramm', diebstahl: 'Diebstahl von Laptop und angeschlossenen Geräten', brand: 'Brand zu Hause' } as Record<EventId, string>,
};

describe('Meldungen und Irrtümer', () => {
  it('benutzen Einzahl und Mehrzahl richtig', () => {
    const one = backupMessage(de, { strategy: 'keine', event: 'platte', day: 2, step: 1, hidden: false });
    expect(one).toContain('1 Datei vorhanden');
    expect(messageMessage(de, { index: 1, marks: [1], last: 1, judgement: '', reveal: false, hidden: false })).not.toContain('1 Stellen');
  });
  it('verraten im Aufgabenmodus nichts', () => {
    for (let i = 1; i <= ADDRESSES.length; i++) {
      const m = addressMessage(de, { ak: 'web', index: i, step: WEB_STEPS, hidden: true });
      expect(m).toContain('verdeckt');
    }
    expect(addressMessage(de, { ak: 'post', index: 1, step: POST_STEPS, hidden: true })).toContain('verdeckt');
    for (let i = 1; i <= MESSAGES.length; i++) {
      const s = { index: i, marks: [1], last: 1, judgement: 'b' as const, reveal: true, hidden: true };
      expect(messageMessage(de, s)).not.toContain(MESSAGES[i - 1]!.verdict.de);
      expect(messageMessage(de, s)).toContain('markiert');
    }
    expect(goalMessage(de, { index: 5, chosen: [], checked: true, hidden: true })).not.toContain('Ja:');
    expect(backupMessage(de, { strategy: 'drei', event: 'brand', day: 10, step: 3, hidden: true })).toContain('verdeckt');
  });
  it('nennen im offenen Zustand das Ergebnis', () => {
    expect(addressMessage(de, { ak: 'web', index: 2, step: 5, hidden: false })).toContain('konto-pruefen.test');
    expect(backupMessage(de, { strategy: 'dauer', event: 'erpresser', day: 10, step: 3, hidden: false })).toBe('Noch da: 0 von 9 Dateien, verloren: 9.');
    expect(decideMessage(de, { index: 3, step: 1 })).toContain('Passwort');
    expect(malwareMessage(de, 3)).toContain('Trojaner');
    expect(MALWARE).toHaveLength(4);
    expect(goalMessage(de, { index: 2, chosen: ['i'], checked: true, hidden: false })).toContain('Richtig');
  });
  it('sechs Irrtümer mit Gegenbeispielen in beiden Sprachen', () => {
    expect(MYTHS).toBe(6);
    expect(MYTH_CLAIMS).toHaveLength(MYTHS);
    for (const l of LANGS)
      for (let w = 1; w <= MYTHS; w++) {
        const ex = mythExamples(view(l), w);
        expect(ex).toHaveLength(2);
        expect(`${mythMessage(view(l), w)} ${ex.map((e) => e.title + e.body).join(' ')}`).not.toMatch(/undefined|NaN|[{}]/);
      }
    expect(mythExamples(de, 2).map((e) => e.ok)).toEqual([true, false]);
    expect(mythExamples(de, 5).map((e) => e.ok)).toEqual([false, true]);
  });
});

/** Werte wie beim Öffnen eines Links einlesen. */
const read = (raw: Record<string, unknown>) => Object.fromEntries((sim.params as readonly ParamDef[]).map((p) => [p.key, p.key in raw ? sanitize(p, raw[p.key]) : defaultValues([p])[p.key]]));

describe('Nur erfundene Domains, Beispiele, Bilder, Texte', () => {
  const dir = 'src/simulations/informatik/phishing';
  const files = [...readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => `${dir}/${f}`), 'src/content/simulations/de/phishing.md', 'src/content/simulations/en/phishing.md'];

  it('jede Domain im Code und Lernmaterial endet auf .example oder .test', () => {
    let count = 0;
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      // Alles, was wie eine Webadresse oder Mailadresse aussieht
      const hosts = [...text.matchAll(/https?:\/\/(?:[^\s/'"`?#)]*@)?([a-z0-9.-]+)/gi)].map((m) => m[1]!);
      const mails = [...text.matchAll(/[a-z0-9._-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)].map((m) => m[1]!);
      for (const h of [...hosts, ...mails].map((x) => x.replace(/\.$/, ''))) {
        if (h === 'www.w3.org' || /^192\.0\.2\.\d+$/.test(h)) continue;
        count++;
        expect(h, `${f}: ${h}`).toMatch(/(\.|^)(example|test)$/);
      }
      for (const m of text.matchAll(/[a-z0-9-]+\.(com|org|net|io|info|eu)\b/gi)) expect.fail(`${f}: ${m[0]}`);
    }
    expect(count).toBeGreaterThan(20);
  });
  it('keine klickbaren Links und keine Eingaben für persönliche Daten', () => {
    for (const f of files.filter((x) => x.endsWith('.md'))) expect(readFileSync(f, 'utf8')).not.toMatch(/\]\(https?:/);
    expect((sim.params as readonly ParamDef[]).filter((p) => p.type === 'text' && p.control !== false).map((p) => p.key)).toEqual(['qa']);
  });
  it('Beispiele setzen genau ihre Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const values = read(preset.values);
      for (const [k, v] of Object.entries(preset.values)) expect(values[k], `${preset.id}.${k}`).toEqual(v);
    }
  });
  it('fängt kaputte Links ab', () => {
    const raw = { ad: -3, sn: 99, ms: 1e9, sz: 0, in: 'x', d: -1, sk: 77, ir: 0, qn: 100000, bk: 'x', ev: 'y', mode: 'zzz', tp: 'a' };
    const values = read(raw);
    for (const p of sim.params as readonly ParamDef[]) if (p.type === 'number') expect(values[p.key] as number).toBeGreaterThanOrEqual(p.min);
    expect(values.mode).toBe('adressen');
    expect(values.bk).toBe('dauer');
  });
  it('Bilder stehen mit vollem Pfad in BILDER.md, fehlende in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wishes = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(docs, file).toContain(`src/assets/sims/phishing/${file}`);
      if (!existsSync(`src/assets/sims/phishing/${file}`)) expect(wishes, file).toContain(`\`${file}\``);
    }
  });
  it('Canvas-Beschriftungen in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
  it('Texte sind zweisprachig', () => {
    const t = txt('a', 'b');
    expect([t.de, t.en]).toEqual(['a', 'b']);
    for (const m of MESSAGES) for (const p of m.parts) for (const l of LANGS) expect(p.text[l] && p.why[l]).toBeTruthy();
  });
});
