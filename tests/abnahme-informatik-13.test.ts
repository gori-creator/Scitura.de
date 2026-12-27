/**
 * Fachliche Endabnahme Informatik, Teil 13: Tests zu den behobenen Befunden
 * (one-time-pad, diffie-hellman, rsa, hashwert-signatur, passwoerter, phishing).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { quoted } from '../src/simulations/informatik/one-time-pad/common';
import { STRINGS as OTP } from '../src/simulations/informatik/one-time-pad/strings';
import * as otp from '../src/simulations/informatik/one-time-pad/tasks';
import { mitmMessage, mitmRows } from '../src/simulations/informatik/diffie-hellman/scene-mitm';
import { middle } from '../src/simulations/informatik/diffie-hellman/model';
import { paintMessage } from '../src/simulations/informatik/diffie-hellman/scene-paint';
import { STRINGS as DH } from '../src/simulations/informatik/diffie-hellman/strings';
import * as dh from '../src/simulations/informatik/diffie-hellman/tasks';
import { attackData, checkKey, cryptRun, fastPower } from '../src/simulations/informatik/rsa/model';
import { keysMessage } from '../src/simulations/informatik/rsa/scene-keys';
import { STRINGS as RSA } from '../src/simulations/informatik/rsa/strings';
import * as rsa from '../src/simulations/informatik/rsa/tasks';
import { expectedTries, signRun } from '../src/simulations/informatik/hashwert-signatur/model';
import { certName } from '../src/simulations/informatik/hashwert-signatur/scene-cert';
import { hashMessage, oneCharApart } from '../src/simulations/informatik/hashwert-signatur/scene-hash';
import { signMessage } from '../src/simulations/informatik/hashwert-signatur/scene-sign';
import { STRINGS as HASH } from '../src/simulations/informatik/hashwert-signatur/strings';
import * as hash from '../src/simulations/informatik/hashwert-signatur/tasks';
import { phraseCount } from '../src/simulations/informatik/passwoerter/model';
import { accountMessage } from '../src/simulations/informatik/passwoerter/scene-accounts';
import { STRINGS as PW } from '../src/simulations/informatik/passwoerter/strings';
import * as pw from '../src/simulations/informatik/passwoerter/tasks';
import { backupRun } from '../src/simulations/informatik/phishing/model';
import { MESSAGES as MAILS } from '../src/simulations/informatik/phishing/data';
import * as phishing from '../src/simulations/informatik/phishing/tasks';

const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);
const md = (lang: 'de' | 'en', id: string) => read(`content/simulations/${lang}/${id}.md`);
type Lang = 'de' | 'en';
const view = (S: Record<Lang, Record<string, string>>, lang: Lang = 'de') => ({ tr: (k: string, vars = {}) => fill(S[lang][k]!, vars), lang, fmt: new Formatter(lang) });

interface AnyTask {
  kind: number;
  question: { de: string; en: string };
  options?: { de: string; en: string }[] | null;
  answer: number;
  solution: { de: string; en: string };
}
const SIMS: [string, (n: number) => AnyTask, (t: never, s: string) => string][] = [
  ['one-time-pad', otp.makeTask, otp.checkTask],
  ['diffie-hellman', dh.makeTask, dh.checkTask],
  ['rsa', rsa.makeTask, rsa.checkTask],
  ['hashwert-signatur', hash.makeTask, hash.checkTask],
  ['passwoerter', pw.makeTask, pw.checkTask],
  ['phishing', phishing.makeTask, phishing.checkTask],
];
const list = (make: (n: number) => AnyTask) => Array.from({ length: 300 }, (_, i) => make(i + 1));

describe.each(SIMS)('Aufgaben 1 bis 300: %s', (_id, make, check) => {
  const all = list(make);
  it('genau eine Antwort gilt, keine Auswahl doppelt', () => {
    all.forEach((t, i) => {
      const say = `Aufgabe ${i + 1}`;
      if (!t.options) {
        expect(Number.isInteger(t.answer), say).toBe(true);
        expect(check(t as never, ` ${t.answer} `), say).toBe('ok');
        expect(check(t as never, String(t.answer + 1)), say).toBe('wrong');
        return;
      }
      for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `${say} ${l}`).toBe(t.options.length);
      expect(t.options.filter((_, k) => check(t as never, String(k + 1)) === 'ok').length, say).toBe(1);
      expect(check(t as never, String(t.answer + 1)), say).toBe('ok');
    });
  });
  it('große Zahlen gehen auch mit Tausenderzeichen', () => {
    for (const t of all.filter((x) => !x.options && x.answer >= 1000)) {
      const s = String(t.answer).replace(/\B(?=(\d{3})+$)/g, '#');
      for (const sep of ['.', ',', ' ']) expect(check(t as never, s.replace(/#/g, sep)), s + sep).toBe('ok');
    }
  });
  it('Englisch ohne deutsche Reste, keine offenen Platzhalter', () => {
    for (const t of all) {
      const en = [t.question, t.solution, ...(t.options ?? [])].map((x) => x.en).join(' ');
      expect(en).not.toMatch(/[„ßäöü]| (und|oder|nicht|Festplatte|Schritt|Aufgabe|Tag) /);
      expect(en).not.toMatch(/\{\w+[|}]/);
    }
  });
  it('genug Abwechslung', () => {
    expect(new Set(all.map((t) => JSON.stringify([t.question.de, t.options?.map((o) => o.de).sort()]))).size).toBeGreaterThan(60);
  });
});

describe('one-time-pad', () => {
  it('verdeckt sagt die Meldung, wie es weitergeht', () => {
    expect(OTP.de.locked).toContain('Aufdecken');
    expect(OTP.en.locked).toContain('Reveal');
    expect(sim('one-time-pad', 'index.ts')).toContain("ctx.announce(tr('locked'))");
  });
  it('Überlauf und Anführungszeichen', () => {
    expect(fill(OTP.de.xSumOver, { a: 200, b: 100, s: 300, x: 200 ^ 100 })).toBe('200 + 100 = 300: passt nicht in 8 Bit. XOR: 172');
    expect(quoted('en', 'A')).toBe('“A”');
    expect(quoted('de', 'A')).toBe('„A“');
  });
});

describe('diffie-hellman', () => {
  const s = { m: middle({ p: 23, g: 5, a: 6, b: 15 }, 3, 4), check: false, hidden: true };
  it('Mann in der Mitte: verdeckt steht kein berechneter Wert da', () => {
    for (let step = 1; step <= 6; step++) for (const lang of ['de', 'en'] as const) {
      const v = view(DH, lang);
      expect(mitmMessage(v, { ...s, step }).text, `Schritt ${step}`).not.toMatch(/= \d/);
      for (const who of ['alice', 'bob'] as const) expect(mitmRows(v, { ...s, step }, who).slice(1).map((r) => r.s).join(' ')).not.toMatch(/\d/);
    }
  });
  it('drei gleiche Farben: Eve hat die Endfarbe', () => {
    const p = { step: 6, common: 'gelb', alice: 'gelb', bob: 'gelb', hidden: false } as unknown as Parameters<typeof paintMessage>[1];
    expect(paintMessage(view(DH), p).text).toBe(DH.de.paint6same);
  });
});

describe('rsa', () => {
  const key = checkKey(11, 13, 7);
  it('verdeckt: n fehlt in Schritt 2, p und q sind Lösung', () => {
    expect(keysMessage(view(RSA), { check: key, step: 2, hidden: true }).text).not.toContain('143');
    expect(keysMessage(view(RSA), { check: key, step: 2, hidden: false }).text).toContain('143');
    expect(sim('rsa', 'index.ts').match(/key: '[pq]'.*spoiler: true/g)).toHaveLength(2);
  });
  it('Zahlen des Lernmaterials', () => {
    expect(key.key!.d).toBe(103);
    expect(cryptRun(key.key!, 9)).toMatchObject({ c: 48, back: 9 });
    expect(fastPower(48, 103, 143).result).toBe(9);
    expect(fastPower(42, 103, 143).result).toBe(3);
    expect(fastPower(48, 103, 143).ops.length).toBe(10);
    expect(checkKey(61, 53, 17).key!.d).toBe(2753);
    expect((['eigen', 'c', 'm', 'g'] as const).map((t) => attackData(t, key.key!).tries)).toEqual([6, 51, 505, 5004]);
    for (const l of ['de', 'en'] as const) expect(md(l, 'rsa')).toContain('m=48&ex=d&st=1');
  });
});

describe('hashwert-signatur', () => {
  it('„nur in einem Zeichen“ steht nur, wenn es stimmt', () => {
    const base = { bits: 16, part: 'vergleich', tried: false, hidden: false } as const;
    expect(oneCharApart('Haus', 'Maus')).toBe(true);
    expect(oneCharApart('Haus', 'Hausboot')).toBe(false);
    expect(hashMessage(view(HASH), { ...base, a: 'Haus', b: 'Maus' }).text).toMatch(/einem Zeichen/);
    expect(hashMessage(view(HASH), { ...base, a: 'Haus', b: 'Fahrrad' }).text).not.toMatch(/einem Zeichen/);
  });
  it('Signatur verdeckt: Schritte 2 und 3 nennen den Weg nicht', () => {
    const s = { kind: 'keiner', nr: 1, hidden: true } as const;
    const run = signRun('keiner', 1, 'de');
    const vars = { h: run.hash, s: run.signature };
    expect(signMessage(view(HASH), { ...s, step: 2 }).text).toBe(fill(HASH.de.sStep2Hidden, vars));
    expect(signMessage(view(HASH), { ...s, step: 3 }).text).toBe(fill(HASH.de.sStep3Hidden, vars));
    expect(HASH.de.sStep3Hidden).not.toBe(HASH.de.sStep3);
  });
  it('Stellen im Zertifikat heißen im Englischen englisch', () => {
    expect(certName('Wurzelstelle A', 'en')).toBe('Root authority A');
    expect(certName('Zwischenstelle B', 'en')).toBe('Intermediate authority B');
    expect(certName('Wurzelstelle A', 'de')).toBe('Wurzelstelle A');
  });
  it('erwartete Versuche bis zur Kollision wie im Lernmaterial', () => {
    expect([8, 16, 24].map((k) => Math.round(expectedTries('paar', k)))).toEqual([20, 321, 5134]);
  });
});

describe('passwoerter', () => {
  it('ein Komma macht aus 2,6 nicht 26', () => {
    const t = { n: 1, kind: 1, level: 'basic', question: { de: '', en: '' }, options: null, answer: 26, solution: { de: '', en: '' } } as const;
    expect(pw.checkTask(t, '2,6')).toBe('invalid');
    expect(pw.checkTask({ ...t, answer: 17576 }, '17.576')).toBe('ok');
  });
  it('Zahl der Passwortsätze und verdeckte Konten', () => {
    expect(phraseCount(7776, 5)).toBe(7776n ** 5n);
    const s = { strategy: 'gleich', leaked: 'spiele', second: false, step: 3, hidden: true } as const;
    expect(accountMessage(view(PW) as never, s).text).toBe(fill(PW.de.accHidden));
    expect(sim('passwoerter', 'scene-phrase.ts')).toContain("s.hidden ? '?' : powerText");
  });
});

describe('phishing', () => {
  it('Sicherung aus dem Lernmaterial: 7 von 11 Dateien bleiben', () => {
    const run = backupRun('woche', 'erpresser', 12);
    expect([run.kept.length, run.before.length]).toEqual([7, 11]);
    expect(sim('phishing', 'scene-backup.ts')).toContain("s.hidden && c.id !== 'laptop' ? '?'");
  });
  it('der Schreibfehler steht in beiden Sprachen in Nachricht und Begründung', () => {
    const all = JSON.stringify(MAILS);
    for (const w of ['Gebür.', '„Gebür“', 'handeling fee', '“handeling”']) expect(all).toContain(w);
    expect(md('en', 'phishing')).toContain('“handeling”');
  });
  it('nach dem Aufdecken steht das Ergebnis da', () => {
    const src = sim('phishing', 'index.ts');
    expect(src).toContain("ctx.set({ au: true })");
    expect(src).toContain("ctx.set({ pr: '1' })");
    expect(src).toContain('t(GOALS[g].name)');
  });
});
