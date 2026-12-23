/**
 * Tests der Simulation „Hashwerte und digitale Signatur“: Hashfunktion gegen
 * eine zweite Umsetzung und Referenzwerte, Kollisionen, Integrität, Signatur,
 * Zertifikate, Passwörter, Aufgaben, Beispiele und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/hashwert-signatur';
import {
  ACCOUNTS,
  attack,
  bitText,
  CERT_FAULTS,
  certBody,
  changeOneChar,
  checkChain,
  collisionText,
  expectedTries,
  fnv1a,
  hashTrace,
  hex,
  inverse,
  KEYS,
  login,
  MESSAGES,
  openSignature,
  powMod,
  reverse,
  sample,
  search,
  SEARCH_BITS,
  SIG_CASES,
  sign,
  signRun,
  stir,
  stored,
  targetText,
  TODAY,
  toyHash,
  transfer,
  TRUSTED,
  utf8,
  visit,
  WORDLIST,
  flipCount,
  flipped,
  type CertFault,
  type Channel,
  type Fault,
  type SigCase,
} from '../src/simulations/informatik/hashwert-signatur/model';
import { certMessage } from '../src/simulations/informatik/hashwert-signatur/scene-cert';
import { collisionMessage, searchLength, usableBits } from '../src/simulations/informatik/hashwert-signatur/scene-collision';
import { hashMessage } from '../src/simulations/informatik/hashwert-signatur/scene-hash';
import { INTEGRITY_STEPS, integrityMessage, integrityScene } from '../src/simulations/informatik/hashwert-signatur/scene-integrity';
import { passMessage } from '../src/simulations/informatik/hashwert-signatur/scene-pass';
import { SIGN_STEPS, signMessage } from '../src/simulations/informatik/hashwert-signatur/scene-sign';
import { STRINGS } from '../src/simulations/informatik/hashwert-signatur/strings';
import { checkTask, makeTask, miniHash, TASK_COUNT } from '../src/simulations/informatik/hashwert-signatur/tasks';
import { IMAGES } from '../src/simulations/informatik/hashwert-signatur/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/** Zweite Umsetzung mit BigInt, unabhängig vom Modell. */
function reference(text: string, bits: number): number {
  const M = 1n << 32n;
  let h = 2166136261n;
  for (const b of Buffer.from(text, 'utf8')) h = ((h ^ BigInt(b)) * 16777619n) % M;
  h = ((h ^ (h >> 16n)) * 0x85ebca6bn) % M;
  h = ((h ^ (h >> 13n)) * 0xc2b2ae35n) % M;
  h ^= h >> 16n;
  return Number(h >> BigInt(32 - bits));
}

describe('Lern-Hashfunktion', () => {
  it('stimmt mit veröffentlichten Prüfwerten überein', () => {
    expect(fnv1a(utf8(''))).toBe(0x811c9dc5);
    expect(fnv1a(utf8('a'))).toBe(0xe40c292c);
    expect(fnv1a(utf8('foobar'))).toBe(0xbf9cf968);
    // MurmurHash3 x86 32 der leeren Eingabe mit Startwert s ist fmix32(s)
    expect(stir(1)).toBe(0x514e28b7);
    expect(stir(0xffffffff)).toBe(0x81f16f39);
    expect(stir(0)).toBe(0);
  });
  it('stimmt mit der zweiten Umsetzung überein, auch bei Umlauten und Emojis', () => {
    const rand = seededRandom(7);
    const alphabet = 'abcXYZ äöüß 0123 !?€🙂';
    for (let k = 0; k < 400; k++) {
      const chars = [...alphabet];
      const s = Array.from({ length: Math.floor(rand() * 40) }, () => chars[Math.floor(rand() * chars.length)]).join('');
      for (const bits of [8, 16, 24, 32]) expect(toyHash(s, bits), s).toBe(reference(s, bits));
    }
  });
  it('ist immer gleich lang und reproduzierbar', () => {
    for (const s of ['', 'a', 'x'.repeat(5000)])
      for (const bits of [8, 12, 16, 32]) {
        expect(toyHash(s, bits)).toBeLessThan(2 ** bits);
        expect(toyHash(s, bits)).toBe(toyHash(s, bits));
        expect(hex(toyHash(s, bits), bits)).toHaveLength(bits / 4);
        expect(bitText(toyHash(s, bits), bits).replace(/ /g, '')).toHaveLength(bits);
      }
  });
  it('kippt bei einem gekippten Eingabebit im Mittel etwa die Hälfte der Bit', () => {
    const rand = seededRandom(11);
    for (const bits of [8, 16, 32]) {
      let sum = 0;
      const n = 3000;
      for (let k = 0; k < n; k++) {
        const s = `Text ${Math.floor(rand() * 1e9)}`;
        const bytes = [...s];
        const i = Math.floor(rand() * bytes.length);
        bytes[i] = String.fromCharCode(bytes[i]!.charCodeAt(0) ^ (1 << Math.floor(rand() * 6)));
        sum += flipCount(toyHash(s, bits), toyHash(bytes.join(''), bits), bits);
      }
      expect(sum / n / bits).toBeGreaterThan(0.47);
      expect(sum / n / bits).toBeLessThan(0.53);
    }
  });
  it('zählt gekippte Stellen richtig', () => {
    expect(flipped(0b1100, 0b1010, 4)).toEqual([1, 2]);
    expect(flipCount(0, 0xff, 8)).toBe(8);
    expect(flipCount(5, 5, 16)).toBe(0);
  });
  it('der Rechenweg endet im selben Wert', () => {
    for (const s of ['', 'Kuchen', 'Grüße 🙂']) {
      const t = hashTrace(s);
      expect(t.steps).toHaveLength(utf8(s).length);
      expect(t.after >>> 16).toBe(toyHash(s, 16));
    }
  });
  it('„Ein Zeichen ändern“ ändert genau eine Stelle', () => {
    for (const s of ['Hallo Bob!', 'a', 'z9 ?', 'Ä'])
      for (let pos = 0; pos < 6; pos++) {
        const t = changeOneChar(s, pos);
        expect([...t]).toHaveLength([...s].length);
        expect([...t].filter((c, i) => c !== [...s][i])).toHaveLength(1);
      }
    expect(changeOneChar('', 0)).toBe('a');
  });
});

describe('Kollisionen', () => {
  it('findet echte Kollisionen, bei jeder Breite und jedem Startwert', () => {
    for (const bits of SEARCH_BITS)
      for (const seed of [1, 2, 3, 999]) {
        const r = search('paar', bits, seed);
        expect(r.a).not.toBe(r.b);
        expect(reference(r.a, bits)).toBe(reference(r.b, bits));
        expect(r.b).toBe(sample(seed, r.tries));
        // erste Kollision: vorher waren alle Werte verschieden
        const seen = new Set(Array.from({ length: r.tries - 1 }, (_, i) => toyHash(sample(seed, i + 1), bits)));
        expect(seen.size).toBe(r.tries - 1);
      }
  });
  it('findet einen zweiten Text zum Brief', () => {
    for (const bits of [8, 12, 16]) {
      const r = search('ziel', bits, 5);
      expect(r.a).toBe(targetText(5));
      expect(r.b).not.toBe(r.a);
      expect(toyHash(r.b, bits)).toBe(toyHash(r.a, bits));
      for (let i = 1; i < r.tries; i++) expect(toyHash(sample(5, i), bits)).not.toBe(r.hash);
    }
  });
  it('braucht mit mehr Bit im Mittel mehr Versuche, nahe der Abschätzung', () => {
    let last = 0;
    for (const bits of [8, 12, 16]) {
      const n = 60;
      const mean = Array.from({ length: n }, (_, i) => search('paar', bits, i + 1).tries).reduce((a, b) => a + b, 0) / n;
      expect(mean).toBeGreaterThan(last);
      expect(mean / expectedTries('paar', bits)).toBeGreaterThan(0.7);
      expect(mean / expectedTries('paar', bits)).toBeLessThan(1.3);
      last = mean;
    }
  });
  it('begrenzt die Suche zu einem festen Text auf 20 Bit', () => {
    expect(usableBits('ziel', 24)).toBe(20);
    expect(usableBits('paar', 24)).toBe(24);
    expect(searchLength({ kind: 'paar', bits: 8, seed: 1 })).toBe(45);
  });
  it('Zurückrechnen findet nur einen anderen passenden Text', () => {
    const r = reverse('Kuchen', 16);
    expect(r.found).not.toBe('Kuchen');
    expect(toyHash(r.found, 16)).toBe(r.hash);
  });
});

describe('Integrität', () => {
  const faults: Fault[] = ['keiner', 'zufall', 'faelscher'];
  const channels: Channel[] = ['mit', 'getrennt'];
  it('entdeckt jede Änderung, außer wenn der Fälscher auch den Hashwert tauscht', () => {
    for (const lang of LANGS)
      for (const f of faults)
        for (const c of channels) {
          const t = transfer(f, c, lang);
          expect(t.unchanged).toBe(f === 'keiner');
          const fooled = f === 'faelscher' && c === 'mit';
          expect(t.equal, `${f} ${c}`).toBe(f === 'keiner' || fooled);
          expect(t.computed).toBe(reference(t.got, 16));
        }
  });
  it('sagt am Ende, was passiert ist, und verrät mit _hide nichts', () => {
    const at = (fault: Fault, channel: Channel, hidden = false) => integrityMessage(de, { fault, channel, step: INTEGRITY_STEPS, hidden });
    expect(at('faelscher', 'mit').tone).toBe('no');
    expect(at('faelscher', 'mit').text).toContain('gefälscht');
    expect(at('faelscher', 'getrennt').tone).toBe('ok');
    expect(at('faelscher', 'mit', true).text).toBe(STRINGS.de.guess);
    const fake = { th: { series: ['a', 'b', 'c', 'd'] }, ...de } as never;
    expect(integrityScene(fake, { fault: 'faelscher', channel: 'mit', step: INTEGRITY_STEPS, hidden: true }).compare.tone).toBe('open');
  });
});

describe('RSA und Signatur', () => {
  it('die Schlüsselpaare passen zueinander und sind größer als jeder Hashwert', () => {
    const rand = seededRandom(3);
    for (const k of Object.values(KEYS)) {
      expect(k.n).toBeGreaterThan(65535);
      expect((k.e * k.d) % ((k.p - 1) * (k.q - 1))).toBe(1);
      for (let i = 0; i < 40; i++) {
        const h = Math.floor(rand() * 65536);
        expect(openSignature(sign(h, k), k)).toBe(h);
      }
    }
    expect(inverse(17, 3120)).toBe(2753);
    expect(powMod(4, 13, 497)).toBe(445);
    expect(() => inverse(4, 8)).toThrow();
  });
  it('erkennt jede Änderung; nur die Kollision bleibt gültig und wird so benannt', () => {
    for (const lang of LANGS)
      for (let nr = 1; nr <= MESSAGES.length; nr++)
        for (const kind of SIG_CASES) {
          const r = signRun(kind, nr, lang);
          const good: SigCase[] = ['keiner', 'kollision'];
          expect(r.valid, `${kind} ${nr} ${lang}`).toBe(good.includes(kind));
          expect(r.unchanged).toBe(kind !== 'text' && kind !== 'kollision');
          if (kind === 'kollision') {
            expect(r.got).not.toBe(r.message);
            expect(toyHash(r.got, 16)).toBe(toyHash(r.message, 16));
          }
        }
  });
  it('der Kollisionstext ist wirklich eine Kollision', () => {
    for (const m of MESSAGES)
      for (const lang of LANGS) expect(reference(collisionText(m[lang], lang), 16)).toBe(reference(m[lang], 16));
  });
  it('jeder Fall nennt am Ende seine eigene Ursache', () => {
    const texts = SIG_CASES.map((kind) => signMessage(de, { kind, nr: 1, step: SIGN_STEPS, hidden: false }).text);
    expect(new Set(texts).size).toBe(SIG_CASES.length);
    expect(signMessage(de, { kind: 'keiner', nr: 1, step: SIGN_STEPS, hidden: false }).tone).toBe('ok');
    expect(signMessage(de, { kind: 'kollision', nr: 1, step: SIGN_STEPS, hidden: false }).tone).toBe('no');
    expect(signMessage(de, { kind: 'text', nr: 1, step: SIGN_STEPS, hidden: true }).text).toBe(STRINGS.de.guess);
    for (const kind of SIG_CASES)
      for (let step = 1; step <= SIGN_STEPS; step++) expect(signMessage(de, { kind, nr: 2, step, hidden: false }).text).not.toContain('{');
  });
});

describe('Zertifikate', () => {
  const expected: Record<CertFault, string | null> = { ok: null, phishing: null, abgelaufen: 'datum', name: 'name', wurzel: 'wurzel', fehlt: 'aussteller', geaendert: 'signatur' };
  it('jeder Fehler liefert genau die richtige Ursache', () => {
    for (const f of CERT_FAULTS) {
      const r = checkChain(visit(f));
      expect(r.cause, f).toBe(expected[f]);
      expect(r.failed, f).toEqual(expected[f] ? [expected[f]] : []);
    }
  });
  it('die Zertifikate sind vom Aussteller unterschrieben', () => {
    const v = visit('ok');
    for (let i = 0; i < 3; i++) {
      const c = v.chain[i]!;
      const issuer = v.chain[i + 1] ?? c;
      expect(c.issuer).toBe(issuer.subject);
      expect(openSignature(c.signature, issuer.key)).toBe(toyHash(certBody(c), 16));
    }
    expect(TRUSTED[0]!.n).toBe(v.chain[2]!.key.n);
    expect(v.chain[0]!.from <= TODAY && TODAY <= v.chain[0]!.to).toBe(true);
  });
  it('die ähnlich geschriebene Adresse besteht alle Prüfungen und wird trotzdem gewarnt', () => {
    const m = certMessage(de, { fault: 'phishing', step: 4, hidden: false });
    expect(m.tone).toBe('no');
    expect(m.text).toContain('schu1e');
    expect(certMessage(de, { fault: 'ok', step: 4, hidden: false }).tone).toBe('ok');
    expect(certMessage(de, { fault: 'name', step: 4, hidden: true }).text).toBe(STRINGS.de.guess);
  });
  it('vertraut nicht allein dem Namen einer Wurzel', () => {
    const v = visit('ok');
    const fake = { ...v, chain: [v.chain[0]!, v.chain[1]!, { ...v.chain[2]!, key: { n: KEYS.evil.n, e: KEYS.evil.e } }] };
    expect(checkChain(fake).failed).toContain('wurzel');
  });
});

describe('Passwörter', () => {
  it('speichert je nach Art Klartext, Hashwert oder Salt und Hashwert', () => {
    const [mia, , lea] = ACCOUNTS;
    expect(stored(mia!, 'klar').value).toBe('sonne123');
    expect(stored(mia!, 'hash').value).toBe(stored(lea!, 'hash').value);
    expect(stored(mia!, 'salt').value).not.toBe(stored(lea!, 'salt').value);
  });
  it('die Anmeldung klappt nur mit dem richtigen Passwort', () => {
    for (const mode of ['klar', 'hash', 'salt'] as const)
      for (const a of ACCOUNTS) {
        expect(login(a, a.password, mode)).toBe(true);
        expect(login(a, `${a.password}x`, mode)).toBe(false);
      }
  });
  it('der Angreifer braucht mit Salt je Konto eigene Hashwerte', () => {
    expect(attack('hash').hashes).toBe(WORDLIST.length);
    expect(attack('salt').hashes).toBe(WORDLIST.length * ACCOUNTS.length);
    for (const mode of ['hash', 'salt'] as const) expect(attack(mode).found).toEqual(['sonne123', 'qwertz', 'sonne123', null]);
    expect(attack('klar').found).toEqual(ACCOUNTS.map((a) => a.password));
    expect(passMessage(de, { store: 'hash', typed: 'x', who: 0, hidden: true }).text).toBe(STRINGS.de.guess);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('hat 12 Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    expect(all.slice(0, 12).map((t) => t.kind)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
    expect(all.filter((t) => t.level === 'basic')).toHaveLength(all.filter((t) => t.kind <= 6).length);
  });
  it('Aufgabe 1 bis 999: die Lösung wird angenommen, Antworten sind eindeutig', () => {
    for (const t of all) {
      const right = String(t.options ? t.answer + 1 : t.answer);
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      if (t.options) {
        for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        for (let i = 0; i < t.options.length; i++) if (i !== t.answer) expect(checkTask(t, String(i + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const lang of LANGS) {
        expect(t.question[lang]).not.toMatch(/undefined|NaN/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN/);
      }
    }
  });
  it('Lösungstext passt zur Aufgabe', () => {
    for (const t of all) {
      const q = t.question.de;
      if (t.kind === 2) {
        const [a, b] = [...q.matchAll(/([01]{4} [01]{4})/g)].map((m) => parseInt(m[1]!.replace(' ', ''), 2));
        expect(t.answer).toBe(flipCount(a!, b!, 8));
        expect(t.solution.de).toContain(`${t.answer} Bit`);
      }
      if (t.kind === 7) expect(t.solution.de).toContain(String(t.answer));
      if (t.kind === 8 && !t.options) expect(t.answer).toBe(miniHash(/hat (\w+)\?/.exec(q)![1]!));
      if (t.kind === 8 && t.options) {
        const word = /wie (\w+)\?/.exec(q)![1]!;
        const same = t.options.filter((o) => miniHash(o.de) === miniHash(word));
        expect(same).toHaveLength(1);
        expect(same[0]).toBe(t.options[t.answer]);
      }
      if (t.kind === 11) {
        const s = Number(/Signatur ist (\d+)/.exec(q)![1]);
        expect(t.answer).toBe(s ** 3 % 33);
      }
      if (t.kind === 12) {
        const [u, w] = [/(\d+) Konten/.exec(q)![1], /Wortliste mit (\d+)/.exec(q)![1]].map(Number);
        expect(t.answer).toBe(q.includes('ohne Salt') ? w : u! * w!);
      }
      if (t.kind === 4) {
        const [a, b] = [...q.matchAll(/\b([0-9A-F]{4})\b/g)].map((m) => m[1]);
        expect(t.options![t.answer]!.de).toContain(a === b ? 'unverändert' : 'verändert oder beschädigt');
      }
    }
  });
  it('weist ungültige Eingaben ab', () => {
    const t = makeTask(3);
    for (const bad of ['', 'abc', '-1', '1.5', '99999999']) expect(checkTask(t, bad)).toBe('invalid');
    expect(makeTask(Number.NaN).kind).toBe(1);
    expect(makeTask(-5).n).toBe(1);
  });
});

describe('Simulation: Beispiele, Links, Texte', () => {
  const param = (key: string) => sim.params.find((p) => p.key === key)!;
  it('lädt jedes Beispiel unverändert', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    expect(new Set(sim.presets!.map((p) => p.id)).size).toBe(sim.presets!.length);
    for (const preset of sim.presets!) {
      for (const [key, value] of Object.entries(preset.values)) {
        expect(param(key), `${preset.id}: ${key}`).toBeDefined();
        expect(sanitize(param(key), value), `${preset.id}: ${key}`).toBe(value);
      }
    }
  });
  it('fängt unsinnige Werte aus Links ab', () => {
    const clean = (key: string, value: unknown) => sanitize(param(key), value);
    expect(clean('mode', 'x')).toBe(defaultValues(sim.params).mode);
    expect(clean('kb', '7')).toBe('16');
    expect(clean('hb', '64')).toBe('16');
    expect(clean('se', -4)).toBe(1);
    expect(clean('nm', 99)).toBe(MESSAGES.length);
    expect(clean('qn', 1e9)).toBe(999);
    expect(clean('qn', 'abc')).toBe(1);
  });
  it('hat in beiden Sprachen dieselben Texte', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('lässt in Meldungen keine Platzhalter stehen', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const part of ['vergleich', 'weg', 'rueck'] as const) for (const tried of [false, true]) expect(hashMessage(v, { a: 'x', b: 'y', bits: 16, part, tried, hidden: false }).text).not.toContain('{');
      for (const k of [1, 20, 45]) expect(collisionMessage(v, { kind: 'paar', bits: 8, seed: 1, k, hidden: false }).text).not.toContain('{');
      for (const fault of CERT_FAULTS) for (let step = 1; step <= 4; step++) expect(certMessage(v, { fault, step, hidden: false }).text).not.toContain('{');
      for (const store of ['klar', 'hash', 'salt'] as const) expect(passMessage(v, { store, typed: 'x', who: 1, hidden: false }).text).not.toContain('{');
    }
  });
  it('nennt jedes Bild in docs/BILDER.md; vorhandene Dateien gibt es', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/hashwert-signatur/${file}`);
    expect(existsSync('src/assets/sims/hashwert-signatur/torte.webp')).toBe(true);
  });
  it('hat ein Vorschaubild ohne Text und nur mit currentColor', () => {
    const svg = readFileSync('src/simulations/informatik/hashwert-signatur/thumb.svg', 'utf8');
    expect(svg).not.toContain('<text');
    expect(svg).not.toMatch(/#[0-9a-f]{3}/i);
  });
});
