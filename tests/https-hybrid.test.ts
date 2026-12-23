/**
 * Tests der Simulation „Hybride Verschlüsselung und HTTPS“: Verpacken und
 * Auspacken gegen eine unabhängige BigInt-Potenz, Schlüsselstrom, Zeitmodell,
 * Schlüsselzahl, Zertifikat, Sichtbarkeit, Transport/Ende-zu-Ende, Aufgaben,
 * Beispiele und Texte.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/https-hybrid';
import {
  asymmetricKeys,
  certReasons,
  checkCert,
  cleanText,
  crossover,
  DEFAULT_TEXT,
  durationParts,
  E2E_MODES,
  factorOf,
  FACTORS,
  fromBytes,
  hex,
  hybrid,
  HYBRID_STEPS,
  ITEMS,
  KEY_MAX,
  KEY_MIN,
  keyPair,
  keystream,
  nextByte,
  OBSERVERS,
  PAIR_IDS,
  pairId,
  PLACES,
  PROTOCOLS,
  readableAt,
  sessionKey,
  sizeAt,
  sizeIndex,
  sizeLabel,
  SIZES,
  symmetricKeys,
  times,
  toBytes,
  unwrapKey,
  visibility,
  wrapKey,
  xorBytes,
} from '../src/simulations/informatik/https-hybrid/model';
import { certLines, certMessage, warnLines } from '../src/simulations/informatik/https-hybrid/scene-cert';
import { e2eMessage, e2eRows, stations } from '../src/simulations/informatik/https-hybrid/scene-e2e';
import { flowCards, flowMessage } from '../src/simulations/informatik/https-hybrid/scene-flow';
import { byteRows, hybridMessage, hybridRows } from '../src/simulations/informatik/https-hybrid/scene-hybrid';
import { mythIndex, mythText } from '../src/simulations/informatik/https-hybrid/scene-myths';
import { TASK_EXTRA, TASK_TILE } from '../src/simulations/informatik/https-hybrid/scene-quiz';
import { seeMessage, seenLines, seeRows } from '../src/simulations/informatik/https-hybrid/scene-see';
import { duration, whyMessage } from '../src/simulations/informatik/https-hybrid/scene-why';
import { STRINGS } from '../src/simulations/informatik/https-hybrid/strings';
import { ASYM_SIZES, checkTask, HYBRID_SIZES, makeTask, TASK_COUNT } from '../src/simulations/informatik/https-hybrid/tasks';
import { IMAGES } from '../src/simulations/informatik/https-hybrid/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  th: { series: ['a', 'b', 'c', 'd', 'e', 'f'], text: '#000' } as never,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/** Unabhängige Referenz: einzeln multiplizieren mit BigInt. */
const slow = (base: number, exp: number, m: number): number => {
  let r = 1n;
  for (let i = 0; i < exp; i++) r = (r * BigInt(base)) % BigInt(m);
  return Number(r);
};

describe('Schlüsselpaare', () => {
  it('haben n > 255 und ein gültiges d', () => {
    for (const id of PAIR_IDS) {
      const k = keyPair(id);
      expect(k.n).toBe(k.p * k.q);
      expect(k.n).toBeGreaterThan(KEY_MAX);
      expect((k.e * k.d) % ((k.p - 1) * (k.q - 1))).toBe(1);
    }
    expect(keyPair('a')).toMatchObject({ n: 323, d: 173 });
  });

  it('verpackt und packt jeden Sitzungsschlüssel 2…255 aus (alle Paare, unabhängig nachgerechnet)', () => {
    for (const id of PAIR_IDS) {
      const k = keyPair(id);
      for (let s = KEY_MIN; s <= KEY_MAX; s++) {
        const c = wrapKey(s, k);
        expect(c).toBe(slow(s, k.e, k.n));
        expect(unwrapKey(c, k)).toBe(s);
        expect(slow(c, k.d, k.n)).toBe(s);
      }
    }
    expect(wrapKey(2, keyPair('a'))).toBe(32);
  });

  it('ein falscher privater Schlüssel (d + 1) packt nicht richtig aus', () => {
    for (const id of PAIR_IDS) {
      const k = keyPair(id);
      let same = 0;
      for (let s = KEY_MIN; s <= KEY_MAX; s++) if (unwrapKey(wrapKey(s, k), k, k.d + 1) === s) same++;
      expect(same, id).toBeLessThan(20);
    }
  });

  it('nimmt unbekannte Kennungen als Paar a', () => {
    expect(pairId('x')).toBe('a');
    expect(pairId('c')).toBe('c');
  });
});

describe('Sitzungsschlüssel und Schlüsselstrom', () => {
  it('ist reproduzierbar, liegt in 2…255 und wechselt mit der Sitzung', () => {
    const all = new Set<number>();
    for (let s = 1; s <= 999; s++) {
      const k = sessionKey(s);
      expect(k).toBeGreaterThanOrEqual(KEY_MIN);
      expect(k).toBeLessThanOrEqual(KEY_MAX);
      expect(sessionKey(s)).toBe(k);
      // Verpackt darf der Schlüssel nie aussehen wie unverpackt (z. B. 152 bei n = 323, e = 5)
      for (const id of PAIR_IDS) expect(wrapKey(k, keyPair(id)), `${id} ${k}`).not.toBe(k);
      all.add(k);
    }
    expect(all.size).toBeGreaterThan(180);
    expect(wrapKey(152, keyPair('a'))).toBe(152);
  });

  it('der Generator hat die volle Periode 256', () => {
    const seen = new Set<number>();
    let s = 0;
    for (let i = 0; i < 256; i++) {
      s = nextByte(s);
      seen.add(s);
    }
    expect(seen.size).toBe(256);
    expect(keystream(2, 3)).toEqual([nextByte(2), nextByte(nextByte(2)), nextByte(nextByte(nextByte(2)))]);
  });

  it('XOR zweimal ergibt die Nachricht, jeder andere Schlüssel ändert jedes Byte', () => {
    const data = toBytes('Treffpunkt: Aula');
    for (let k = 0; k < 256; k += 7) {
      const c = xorBytes(data, k);
      expect(xorBytes(c, k)).toEqual(data);
      for (let w = 1; w < 256; w += 11) xorBytes(c, (k + w) % 256).forEach((b, i) => expect(b).not.toBe(data[i]));
    }
  });
});

describe('Hybrides Verfahren', () => {
  it('Bob liest immer die Nachricht, Eve mit geratenem Schlüssel nie (alle Paare, viele Sitzungen)', () => {
    for (const id of PAIR_IDS)
      for (let sd = 1; sd <= 300; sd += 3) {
        const h = hybrid(id, sd, 'Hallo Bob');
        expect(h.kBob).toBe(h.k);
        expect(fromBytes(h.plainBob)).toBe('Hallo Bob');
        expect(fromBytes(h.plainEve)).not.toBe('Hallo Bob');
        expect(h.cipher.map((c, i) => c ^ h.stream[i]!)).toEqual(h.plain);
      }
  });

  it('bereinigt Eingaben: Umlaute, fremde Zeichen, Länge, leer', () => {
    expect(cleanText('Grüße ß')).toBe('Gruesse ss');
    expect(cleanText('a😀b\nc')).toBe('abc');
    expect(cleanText('x'.repeat(100))).toHaveLength(16);
    expect(cleanText('')).toBe(DEFAULT_TEXT);
    expect(cleanText('   ')).toBe(DEFAULT_TEXT);
    expect(cleanText(undefined)).toBe(DEFAULT_TEXT);
    expect(hex(0)).toBe('00');
    expect(hex(255)).toBe('FF');
  });

  it('zeigt je Schritt nur, was schon passiert ist; verdeckt nichts verraten', () => {
    const h = hybrid('a', 1, 'Hallo Bob');
    const s = { h, step: 1, hidden: false, session: 1 };
    expect(hybridRows(de, s, 'bob')).toHaveLength(2);
    expect(hybridRows(de, { ...s, step: 7 }, 'bob').map((r) => r.s).join()).toContain('Hallo Bob');
    expect(hybridRows(de, { ...s, step: 5 }, 'way')[0]!.s).toContain(String(h.wrapped));
    for (let step = 1; step <= HYBRID_STEPS; step++) {
      const st = { ...s, step };
      const hidden = { ...st, hidden: true };
      const txt = [...(['alice', 'way', 'bob'] as const).flatMap((w) => hybridRows(de, hidden, w).map((r) => r.s)), JSON.stringify(byteRows(de as never, hidden, 0, 9, 16)), hybridMessage(de, hidden).text].join(' ');
      if (step >= 3) expect(txt).not.toContain(`c = ${h.wrapped}`);
      expect(txt).not.toContain(`d = ${h.pair.d}`);
      expect(txt).not.toContain(hex(h.cipher[0]!) + hex(h.cipher[1]!));
      expect(byteRows(de as never, hidden, 0, 9, 16)[3]!.slice(1, 10).every((c) => c.s === '?' || c.s === '–')).toBe(true);
    }
    expect(byteRows(de as never, { ...s, step: 7 }, 0, 9, 16)).toHaveLength(6);
    expect(byteRows(de as never, { ...s, step: 6 }, 0, 9, 16)).toHaveLength(4);
    expect(byteRows(de as never, s, 8, 9, 8)[0]).toHaveLength(9);
  });
});

describe('Zeitmodell', () => {
  it('stimmt mit Handrechnungen überein', () => {
    // 100 kB bei Faktor 1000: symmetrisch 1 ms, asymmetrisch 1 s, hybrid 2 ms
    const t = times(100_000, 1000);
    expect(t.sym).toBeCloseTo(0.001, 12);
    expect(t.asym).toBeCloseTo(1, 12);
    expect(t.hybrid).toBeCloseTo(0.002, 12);
    // 1 GB, Faktor 10 000: 100 000 s; 100 B, Faktor 100: 0,1 ms
    expect(times(1e9, 10000).asym).toBeCloseTo(100_000, 6);
    expect(times(100, 100).asym).toBeCloseTo(0.0001, 12);
    expect(times(200e6, 1000).hybrid).toBeCloseTo(2.001, 9);
  });

  it('die Kurven schneiden sich beim Gleichstand', () => {
    for (const f of FACTORS) {
      const c = crossover(f);
      const t = times(c, f);
      expect(t.asym).toBeCloseTo(t.hybrid, 12);
      expect(times(c * 0.9, f).asym).toBeLessThan(times(c * 0.9, f).hybrid);
      expect(times(c * 1.1, f).asym).toBeGreaterThan(times(c * 1.1, f).hybrid);
    }
    expect(crossover(1000)).toBeCloseTo(100.1001, 3);
    expect(crossover(100)).toBeCloseTo(1010.1, 1);
  });

  it('rechnet Größen, Faktoren und Zeiten um', () => {
    expect([sizeIndex(0), sizeIndex(99), sizeIndex('x'), sizeIndex(3)]).toEqual([4, 8, 4, 3]);
    expect(sizeAt(8)).toBe(1e9);
    expect(SIZES.map(sizeLabel)).toEqual(['100 B', '1 kB', '10 kB', '100 kB', '1 MB', '10 MB', '100 MB', '1 GB']);
    expect(factorOf('10000')).toBe(10000);
    expect(factorOf('5')).toBe(1000);
    expect(duration(de, 0.002)).toBe('2 ms');
    expect(durationParts(200_000).unit).toBe('d');
    expect(durationParts(100_000).unit).toBe('h');
    expect(durationParts(1_000).unit).toBe('min');
    expect(durationParts(5e-6).unit).toBe('µs');
  });

  it('Meldungen: schneller oder nicht, verdeckt ohne Zahl', () => {
    const base = { part: 'zeit' as const, bytes: 1e6, factor: 1000 as const, persons: 10, hidden: false };
    expect(whyMessage(de, base).text).toContain('schneller');
    expect(whyMessage(de, { ...base, bytes: 100 }).text).toContain('nicht langsamer');
    expect(whyMessage(de, { ...base, hidden: true }).text).not.toMatch(/\d/);
  });

  it('Zahl der Schlüssel', () => {
    for (let n = 2; n <= 30; n++) {
      let pairs = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs++;
      expect(symmetricKeys(n)).toBe(pairs);
      expect(asymmetricKeys(n)).toBe(2 * n);
    }
    expect([symmetricKeys(10), asymmetricKeys(10)]).toEqual([45, 20]);
  });
});

describe('Zertifikat', () => {
  it('warnt genau dann, wenn ein Prüfpunkt nicht stimmt (alle 16 Kombinationen)', () => {
    for (let m = 0; m < 16; m++) {
      const input = { name: !!(m & 1), valid: !!(m & 2), issuer: !!(m & 4) };
      const fraud = !!(m & 8);
      const res = checkCert(input, fraud);
      expect(res.ok).toBe(input.name && input.valid && input.issuer);
      expect(res.reasons).toEqual(certReasons(input));
      expect(res.reasons.length).toBe(Number(!input.name) + Number(!input.valid) + Number(!input.issuer));
      expect(res.certName === res.asked).toBe(input.name);
      expect(res.asked.endsWith('.example')).toBe(true);
      const s = { input, fraud, hidden: false };
      expect(warnLines(de, s).length).toBe(res.reasons.length);
      expect(certLines(de, s)).toHaveLength(4);
      expect(certMessage(de, s).startsWith(res.ok ? 'Schloss' : 'Warnung')).toBe(true);
      expect(certMessage(de, { ...s, hidden: true })).toBe((STRINGS.de as Record<string, string>).cHidden);
    }
  });

  it('die Betrugsseite kann ein gültiges Zertifikat haben', () => {
    const s = { input: { name: true, valid: true, issuer: true }, fraud: true, hidden: false };
    expect(checkCert(s.input, true).ok).toBe(true);
    expect(certMessage(de, s)).toContain('Betrug');
  });
});

describe('Ablauf der Verbindung', () => {
  it('hat sechs Schritte, Diffie-Hellman und ältere Art unterscheiden sich', () => {
    for (const ke of ['dh', 'rsa'] as const) {
      const cards = flowCards(de, { step: 1, ke });
      expect(cards).toHaveLength(6);
      for (let step = 1; step <= 6; step++) expect(flowMessage(de, { step, ke })).toContain(cards[step - 1]!.head);
    }
    expect(flowCards(de, { step: 1, ke: 'dh' })[3]!.body).toContain('Diffie-Hellman');
    expect(flowCards(de, { step: 1, ke: 'rsa' })[3]!.body).toContain('Ältere');
  });
});

describe('Wer sieht was?', () => {
  it('die Tabelle ist vollständig und folgt den Regeln', () => {
    for (const pr of PROTOCOLS)
      for (const ob of OBSERVERS)
        for (const item of ITEMS) {
          const x = visibility(pr, ob, item);
          expect(['yes', 'no', 'mostly']).toContain(x);
          if (pr === 'http' || ob === 'server') expect(x).toBe('yes');
          else if (item === 'path' || item === 'content') expect(x).toBe('no');
          else expect(x).not.toBe('no');
        }
    expect(visibility('https', 'wlan', 'host')).toBe('mostly');
    expect(visibility('https', 'isp', 'address')).toBe('yes');
  });

  it('Tabelle und Beispielzeile passen zusammen', () => {
    for (const pr of PROTOCOLS)
      for (const ob of OBSERVERS) {
        const s = { pr, ob, hidden: false };
        expect(seeRows(de, s)).toHaveLength(6);
        expect(seeRows(de, s).every((r) => r.length === 4)).toBe(true);
        const lines = seenLines(de, s);
        ITEMS.forEach((it, i) => expect(lines[i]![1] === (STRINGS.de as Record<string, string>).hiddenPart).toBe(visibility(pr, ob, it) === 'no'));
        const hidden = { ...s, hidden: true };
        expect(seeRows(de, hidden).every((r) => r.slice(1).every((c) => c === '?'))).toBe(true);
        expect(seenLines(de, hidden).every((l) => l[1] === '?')).toBe(true);
        expect(seeMessage(de, hidden).text).toContain('verdeckt');
      }
  });
});

describe('Transport oder Ende-zu-Ende', () => {
  it('der Server liest bei Transport, bei Ende-zu-Ende nur die Geräte', () => {
    const open = (m: (typeof E2E_MODES)[number]) => PLACES.filter((p) => readableAt(m, p));
    expect(open('none')).toEqual([...PLACES]);
    expect(open('transport')).toEqual(['alice', 'server', 'bob']);
    expect(open('e2e')).toEqual(['alice', 'bob']);
  });

  it('Stationen erscheinen Schritt für Schritt; verdeckt ohne Antwort', () => {
    for (const mode of E2E_MODES)
      for (let step = 1; step <= 5; step++) {
        const s = { mode, step, hidden: false };
        const list = stations(de, s);
        expect(list.filter((x) => x.readable !== null)).toHaveLength(step);
        expect(e2eMessage(de, s).length).toBeGreaterThan(10);
        const hidden = stations(de, { ...s, hidden: true });
        expect(hidden.every((x) => x.readable === null)).toBe(true);
        expect(e2eRows(de, { ...s, hidden: true }).every((r) => r.slice(1).every((c) => c === '?'))).toBe(true);
      }
  });
});

describe('Irrtümer', () => {
  it('sechs Behauptungen mit Widerlegung, falsche Nummern werden begrenzt', () => {
    for (const lang of LANGS)
      for (let i = 1; i <= 6; i++) {
        const t = mythText(view(lang), i);
        expect(t.claim.length).toBeGreaterThan(20);
        expect(t.why.length).toBeGreaterThan(40);
      }
    expect([mythIndex(0), mythIndex(99), mythIndex('a')]).toEqual([1, 6, 1]);
  });
});

describe('Aufgaben', () => {
  it('Nummern 1–999: Lösung wird angenommen, keine doppelten Antworten, zwei Niveaus', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      const answer = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, answer), `Aufgabe ${n}`).toBe('ok');
      expect(makeTask(n)).toEqual(t);
      if (t.options) {
        for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(answer.length).toBeLessThanOrEqual(6);
        for (const lang of LANGS) expect(t.solution[lang], `Aufgabe ${n}`).toContain(answer);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const lang of LANGS) {
        expect(t.question[lang].length).toBeGreaterThan(10);
        expect(t.solution[lang].length).toBeGreaterThan(10);
      }
    }
  });

  it('Rechenaufgaben stimmen mit der unabhängigen Rechnung', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      const q = t.question.de;
      const num = (re: RegExp) => Number(re.exec(q)![1]);
      if (t.kind === 7) expect(t.answer).toBe(slow(num(/K = (\d+)/), num(/e = (\d+)/), num(/n = (\d+)/)));
      if (t.kind === 8) expect(t.answer).toBe(num(/Code (\d+)/) ^ num(/Schlüsselstroms ist (\d+)/));
      if (t.kind === 9) expect(t.answer).toBe(1 + num(/für (\d+) MB/) * 10);
      if (t.kind === 10) expect(t.answer).toBe(Math.round(Number(/für ([\d,]+) MB/.exec(q)![1]!.replace(',', '.')) * 10));
      if (t.kind === 11) {
        const n2 = num(/n = (\d+)/);
        expect(slow(num(/c = (\d+)/), num(/d = (\d+)/), n2)).toBe(t.answer);
      }
    }
    expect(HYBRID_SIZES.every((s) => Number.isInteger(s / 1e5))).toBe(true);
    expect(ASYM_SIZES.every((s) => Number.isInteger(s / 1e5))).toBe(true);
  });

  it('fängt kaputte Nummern und Eingaben ab', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
    const t = makeTask(1);
    for (const s of ['', 'x', '-1', '1,5', '9999999', '0', '9']) expect(checkTask(t, s)).toBe('invalid');
  });

  it('jede Art hat Bilder', () => {
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(IMAGES[TASK_TILE[k]!]).toBeTruthy();
      for (const key of TASK_EXTRA[k]!) expect(IMAGES[key]).toBeTruthy();
    }
  });
});

describe('Parameter, Beispiele, Texte, Bilder', () => {
  it('alle Beispielwerte kommen an, sind gültig und in ihrer Ansicht sichtbar', () => {
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...(preset.values as Record<string, unknown>) };
      for (const [key, value] of Object.entries(preset.values as Record<string, unknown>)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        if (key !== 'st' && key !== 'sz' && key !== 'fk' && key !== 'np') expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
  });

  it('kaputte Linkwerte werden abgefangen', () => {
    const get = (key: string, value: unknown) => sanitize(sim.params.find((q) => q.key === key)!, value);
    expect(get('sz', -5)).toBe(1);
    expect(get('sz', 'abc')).toBe(4);
    expect(get('np', 9999)).toBe(30);
    expect(get('ir', 0)).toBe(1);
    expect(get('sd', -1)).toBe(1);
    expect(get('qn', 1e12)).toBe(999);
    expect(get('mode', 'x')).toBe('prinzip');
    expect(get('kp', 'z')).toBe('a');
    expect(get('fk', '7')).toBe('1000');
    expect(get('nm', 'ja')).toBe(true);
    expect(String(get('msg', 'x'.repeat(500))).length).toBeLessThanOrEqual(16);
  });

  it('beide Sprachen haben dieselben Schlüssel und Platzhalter', () => {
    const d = STRINGS.de as Record<string, string>;
    const e = STRINGS.en as Record<string, string>;
    expect(Object.keys(e).sort()).toEqual(Object.keys(d).sort());
    const holes = (s: string) => [...s.matchAll(/\{(\w+)[}|]/g)].map((m) => m[1]).sort();
    for (const k of Object.keys(d)) expect(holes(e[k]!), k).toEqual(holes(d[k]!));
  });

  it('jedes Bild liegt vor oder steht mit vollem Pfad in docs/BILDER.md', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      const path = `src/assets/sims/https-hybrid/${file}`;
      expect(doc, file).toContain(path);
    }
  });
});
