/**
 * Tests der Simulation „RSA am kleinen Beispiel“: Schlüssel, Euklid, Ver- und
 * Entschlüsseln, schnelles Potenzieren, Signatur, Angriff, Aufgaben, Beispiele,
 * Texte, Bilder. Vergleichswerte kommen aus eigenen, einfachen Verfahren
 * (Ausprobieren und `bigint`), nicht aus der Rechenlogik selbst.
 * Der Rechenkern: tests/krypto-modular.test.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/rsa';
import {
  allowedE,
  attackData,
  BLOCK_BYTES,
  checkKey,
  clampInt,
  cleanText,
  cryptRun,
  encryptText,
  equalE,
  equalPrimes,
  euclidTable,
  factorize,
  fastPower,
  FILE_BYTES,
  PRIMES,
  rsaBlocks,
  signRun,
  superscript,
  TARGET_IDS,
  TARGETS,
  TEXT_MAX,
  trialDivision,
  type KeyProblem,
  type SignAttack,
} from '../src/simulations/informatik/rsa/model';
import { attackLength, attackMessage } from '../src/simulations/informatik/rsa/scene-attack';
import { CRYPT_STEPS, cryptMessage, textMessage } from '../src/simulations/informatik/rsa/scene-crypt';
import { keysLength, keysMessage, problemText, rowsShown } from '../src/simulations/informatik/rsa/scene-keys';
import { mythLines, MYTHS } from '../src/simulations/informatik/rsa/scene-myths';
import { powerLength, powerMessage, valueAfter } from '../src/simulations/informatik/rsa/scene-power';
import { solutionShown, TASK_TILE } from '../src/simulations/informatik/rsa/scene-quiz';
import { SIGN_STEPS, signMessage } from '../src/simulations/informatik/rsa/scene-sign';
import { STRINGS } from '../src/simulations/informatik/rsa/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/rsa/tasks';
import { IMAGES } from '../src/simulations/informatik/rsa/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');
const en = view('en');

/* Vergleichsverfahren */
const prime = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
const bpow = (b: number, e: number, n: number): number => {
  let base = BigInt(b) % BigInt(n);
  let exp = BigInt(e);
  let out = 1n % BigInt(n);
  while (exp > 0n) {
    if (exp & 1n) out = (out * base) % BigInt(n);
    base = (base * base) % BigInt(n);
    exp >>= 1n;
  }
  return Number(out);
};
const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b));

const PAIRS = PRIMES.flatMap((p) => PRIMES.filter((q) => q > p).map((q) => [p, q] as const));
const key = (p: number, q: number, e: number) => checkKey(p, q, e).key!;
const K = key(11, 13, 7);

describe('Primzahlen und Schlüssel', () => {
  it('PRIMES sind genau die Primzahlen bis 97', () => {
    expect(PRIMES).toEqual(Array.from({ length: 96 }, (_, i) => i + 2).filter(prime));
    expect(PRIMES).toHaveLength(25);
  });
  it('e · d ≡ 1 (mod φ) für alle erlaubten p, q und e', () => {
    let count = 0;
    let wrong = 0;
    for (const [p, q] of PAIRS) {
      const phi = (p - 1) * (q - 1);
      for (const e of allowedE(phi)) {
        const { d, gcd } = euclidTable(e, phi);
        count++;
        if (gcd !== 1 || d === null || d <= 0 || d >= phi || (e * d) % phi !== 1) wrong++;
      }
    }
    expect(wrong).toBe(0);
    expect(count).toBeGreaterThan(100_000);
  });
  it('erlaubte e sind genau die teilerfremden Zahlen zwischen 1 und φ', () => {
    for (const phi of [4, 24, 120, 3120, 8448]) {
      expect(allowedE(phi)).toEqual(Array.from({ length: phi - 2 }, (_, i) => i + 2).filter((e) => ggt(e, phi) === 1));
      expect(allowedE(phi, 3).length).toBeLessThanOrEqual(3);
    }
  });
  it('Beispielwerte: n, φ, d von Hand nachgerechnet', () => {
    expect(K).toEqual({ p: 11, q: 13, n: 143, phi: 120, e: 7, d: 103 });
    expect(7 * 103).toBe(6 * 120 + 1);
    expect(key(61, 53, 17)).toMatchObject({ n: 3233, phi: 3120, d: 2753 });
  });
  it('ungültige Eingaben nennen die richtige Ursache', () => {
    const cases: [number, number, number, KeyProblem, number][] = [
      [15, 13, 7, 'p-not-prime', 3],
      [11, 14, 7, 'q-not-prime', 2],
      [1, 13, 7, 'p-not-prime', 0],
      [11, 11, 7, 'equal', 0],
      [2, 3, 7, 'too-small', 0],
      [11, 13, 1, 'e-range', 0],
      [11, 13, 120, 'e-range', 0],
      [11, 13, 5, 'e-not-coprime', 5],
      [11, 13, 6, 'e-not-coprime', 6],
    ];
    for (const [p, q, e, problem, detail] of cases) {
      const c = checkKey(p, q, e);
      expect(c, `${p} ${q} ${e}`).toMatchObject({ problem, detail, key: null });
      for (const v of [de, en]) {
        const text = problemText(v, c);
        expect(text).not.toMatch(/undefined|NaN|[{}]/);
        expect(keysMessage(v, { check: c, step: 99, hidden: false })).toEqual({ text, tone: 'bad' });
      }
    }
    expect(problemText(de, checkKey(11, 13, 5))).toContain('ggT = 5');
    expect(problemText(de, checkKey(15, 13, 7))).toContain('durch 3 teilbar');
  });
  it('clampInt fängt kaputte Links ab', () => {
    expect([clampInt('7', 2, 97, 11), clampInt(500, 2, 97, 11), clampInt(-4, 2, 97, 11)]).toEqual([7, 97, 2]);
    for (const junk of ['', 'abc', '1e9', '2.5', null, undefined, {}, Number.NaN, Infinity]) expect(clampInt(junk, 2, 97, 11), String(junk)).toBe(11);
  });
});

describe('Erweiterter euklidischer Algorithmus', () => {
  it('jede Zeile erfüllt r ≡ t · e (mod φ), der Rest sinkt, d wie durch Ausprobieren', () => {
    for (let phi = 4; phi <= 400; phi += 2)
      for (let e = 2; e < phi; e += 1) {
        const run = euclidTable(e, phi);
        let bad = 0;
        for (const row of run.rows) if ((((row.t * e - row.r) % phi) + phi) % phi !== 0) bad++;
        for (let i = 2; i < run.rows.length; i++) if (run.rows[i]!.r >= run.rows[i - 1]!.r) bad++;
        for (let i = 2; i < run.rows.length; i++) if (run.rows[i]!.r !== run.rows[i - 2]!.r - run.rows[i - 1]!.q! * run.rows[i - 1]!.r) bad++;
        let inverse: number | null = null;
        for (let d = 1; d < phi; d++)
          if ((e * d) % phi === 1) {
            inverse = d;
            break;
          }
        if (bad || run.d !== inverse || run.gcd !== ggt(phi, e)) expect({ e, phi, bad, d: run.d, g: run.gcd }).toEqual({ e, phi, bad: 0, d: inverse, g: ggt(phi, e) });
      }
  });
  it('die Tabelle zu e = 17, φ = 3120 Zeile für Zeile', () => {
    const run = euclidTable(17, 3120);
    expect(run.rows.map((r) => [r.r, r.q, r.t])).toEqual([
      [3120, null, 0],
      [17, 183, 1],
      [9, 1, -183],
      [8, 1, 184],
      [1, 8, -367],
      [0, null, 3120],
    ]);
    expect([run.d, run.added]).toEqual([2753, true]);
  });
  it('Schritte: erst p, q, n, φ, e, dann eine Tabellenzeile je Schritt', () => {
    const c = checkKey(61, 53, 17);
    expect(rowsShown(c, 1)).toBe(0);
    expect(rowsShown(c, keysLength(c))).toBe(euclidTable(17, 3120).rows.length);
    for (let step = 1; step <= keysLength(c); step++) {
      expect(rowsShown(c, step)).toBeLessThanOrEqual(euclidTable(17, 3120).rows.length);
      expect(rowsShown(c, step)).toBeGreaterThanOrEqual(rowsShown(c, step - 1));
      for (const v of [de, en]) expect(keysMessage(v, { check: c, step, hidden: false }).text).not.toMatch(/undefined|NaN|[{}]|-\d/);
    }
  });
});

describe('Ver- und Entschlüsseln', () => {
  it('decrypt(encrypt(m)) = m für alle m < n, auch wenn m durch p oder q teilbar ist', () => {
    let tested = 0;
    let shared = 0;
    let wrong = 0;
    for (const [p, q] of PAIRS) {
      const n = p * q;
      if (n > 250 && !(p === 61 && q === 53) && !(p === 89 && q === 97)) continue;
      const list = allowedE(n - p - q + 1, 3);
      for (const e of list) {
        const k = key(p, q, e);
        for (let m = 0; m < n; m++) {
          const c = cryptRun(k, m);
          tested++;
          if (m > 0 && ggt(m, n) > 1) shared++;
          if (c.back !== m || c.c !== bpow(m, e, n) || !c.fits) wrong++;
        }
      }
    }
    expect(wrong).toBe(0);
    expect(tested).toBeGreaterThan(20_000);
    expect(shared).toBeGreaterThan(1000);
  });
  it('m ≥ n kommt nicht zurück, nur der Rest', () => {
    const run = cryptRun(K, 200);
    expect(run.fits).toBe(false);
    expect(run.back).toBe(200 - 143);
    expect(cryptMessage(de, { key: K, m: 200, step: CRYPT_STEPS, hidden: false })).toMatchObject({ tone: 'bad' });
  });
  it('der öffentliche Schlüssel entschlüsselt nicht', () => {
    const run = cryptRun(K, 9);
    expect(run.wrong).toBe(bpow(run.c, K.e, K.n));
    expect(run.wrong).not.toBe(9);
  });
  it('Text: nur A bis Z, Umlaute ersetzt, begrenzt; gleiche Buchstaben ergeben gleiche Zahlen', () => {
    expect(cleanText('Grüße, 12 x!')).toBe('GRUESSEX');
    expect(cleanText('a'.repeat(50))).toHaveLength(TEXT_MAX);
    const letters = encryptText(K, 'anna');
    expect(letters.map((l) => l.code)).toEqual([1, 14, 14, 1]);
    expect(letters.map((l) => l.count)).toEqual([2, 2, 2, 2]);
    expect(letters[1]!.cipher).toBe(letters[2]!.cipher);
    for (const l of letters) expect(l.cipher).toBe(bpow(l.code, 7, 143));
    expect(encryptText(K, '123')).toEqual([]);
    for (const v of [de, en])
      for (const text of ['ANNA', '', 'ABC'])
        for (const hidden of [true, false]) expect(textMessage(v, { key: K, text, hidden }).text).not.toMatch(/undefined|NaN|[{}]/);
  });
});

describe('Schnelles Potenzieren', () => {
  it('Ergebnis wie mit bigint, Zwischenwerte exakt, Zahl der Schritte aus der Binärzahl', () => {
    let wrong = 0;
    for (const n of [2, 33, 143, 3233, 8633])
      for (let base = 0; base < 60; base += 7)
        for (let exp = 1; exp <= 300; exp++) {
          const run = fastPower(base, exp, n);
          const ones = [...exp.toString(2)].filter((b) => b === '1').length;
          if (run.result !== bpow(base, exp, n)) wrong++;
          if (run.ops.length !== exp.toString(2).length - 1 + ones - 1) wrong++;
          if (run.ops.some((o) => !Number.isSafeInteger(o.product) || o.after !== o.product % n)) wrong++;
        }
    expect(wrong).toBe(0);
  });
  it('große Exponenten und Zahlen an der Grenze', () => {
    for (const exp of [103, 2753, 9999]) expect(fastPower(65, exp, 3233).result).toBe(bpow(65, exp, 3233));
    expect(fastPower(8632, 9999, 8633).result).toBe(bpow(8632, 9999, 8633));
    const run = fastPower(9, 103, 143);
    expect([run.bits, run.squares, run.multiplications, run.ops.length, run.naive]).toEqual(['1100111', 6, 4, 10, 102]);
  });
  it('Länge und Zwischenwerte der Ansicht', () => {
    const s = { base: 9, exp: 103, n: 143, secret: true, hidden: false };
    expect(powerLength(s)).toBe(7);
    const run = fastPower(9, 103, 143);
    expect(valueAfter(run, 1)).toBe(9);
    expect(valueAfter(run, 7)).toBe(run.result);
    for (const v of [de, en]) for (let step = 1; step <= 7; step++) expect(powerMessage(v, { ...s, step }).text).not.toMatch(/undefined|NaN|[{}]/);
  });
});

describe('Signieren', () => {
  const KEYS = [K, key(5, 7, 5), key(3, 11, 3), key(13, 17, 5)];
  it('echte Unterschrift passt, jede geänderte Nachricht oder Unterschrift fällt auf', () => {
    let wrong = 0;
    for (const k of KEYS)
      for (let m = 0; m < k.n; m++) {
        const run = signRun(k, m, 'keiner');
        if (!run.valid || run.s !== bpow(m, k.d, k.n)) wrong++;
        for (let other = 0; other < k.n; other++) {
          if (other !== m && bpow(run.s, k.e, k.n) === other) wrong++;
          if (other !== run.s && bpow(other, k.e, k.n) === m) wrong++;
        }
      }
    expect(wrong).toBe(0);
  });
  it('die drei Eingriffe von Eve', () => {
    for (const a of ['text', 'sig'] as const) for (let m = 0; m < K.n; m++) expect(signRun(K, m, a).valid, `${a} ${m}`).toBe(false);
    // Mit e „unterschreiben“ gelingt nur zufällig: genau dann, wenn m^(e·e) wieder m ist
    let lucky = 0;
    for (let m = 0; m < K.n; m++) {
      const run = signRun(K, m, 'e');
      expect(run.valid).toBe(bpow(bpow(run.gotM, K.e, K.n), K.e, K.n) === run.gotM);
      if (run.valid) lucky++;
    }
    expect(lucky).toBeLessThan(K.n / 2);
    expect(signRun(K, 2, 'e').valid).toBe(false);
  });
  it('Meldungen in allen Schritten', () => {
    for (const v of [de, en])
      for (const attack of ['keiner', 'text', 'sig', 'e'] as SignAttack[])
        for (let step = 1; step <= SIGN_STEPS; step++)
          for (const hidden of [true, false]) expect(signMessage(v, { key: K, m: 42, attack, step, hidden }).text).not.toMatch(/undefined|NaN|[{}]/);
  });
});

describe('Angriff', () => {
  it('Probedivision und Zerlegung für alle Produkte', () => {
    for (const [p, q] of PAIRS) {
      const n = p * q;
      expect(factorize(n)).toMatchObject({ p, q });
      const trials = trialDivision(n);
      expect(trials).toHaveLength(factorize(n).tries);
      expect(trials[trials.length - 1]).toEqual({ d: p, rest: 0 });
      expect(trials.slice(0, -1).every((t) => t.rest !== 0)).toBe(true);
    }
    expect(trialDivision(97)).toEqual([]);
  });
  it('die festen Ziele: echte Primzahlen, d aus der Zerlegung öffnet die Nachricht', () => {
    for (const id of TARGET_IDS) {
      const a = attackData(id, K);
      expect(a.p * a.q).toBe(a.n);
      expect(prime(a.p) && prime(a.q)).toBe(true);
      expect((BigInt(a.e) * BigInt(a.d)) % BigInt(a.phi)).toBe(1n);
      expect(bpow(bpow(42, a.e, a.n), a.d, a.n)).toBe(42);
      if (id !== 'eigen') expect([a.p, a.q]).toEqual([TARGETS[id].p, TARGETS[id].q]);
    }
    expect([attackData('c', K).tries, attackData('m', K).tries, attackData('g', K).tries]).toEqual([51, 505, 5004]);
    expect(String(2n ** 2048n)).toHaveLength(617);
  });
  it('Schritte und Meldungen', () => {
    for (const target of TARGET_IDS) {
      const n = attackLength({ key: K, target });
      expect(n).toBeGreaterThan(1);
      for (const v of [de, en])
        for (const step of [1, 2, n])
          for (const hidden of [true, false]) expect(attackMessage(v, { key: K, target, step, hidden }).text).not.toMatch(/undefined|NaN|[{}]/);
    }
  });
});

describe('Irrtümer', () => {
  it('p = q: die übliche Formel liefert ein falsches φ und viele Zahlen kommen falsch zurück', () => {
    const r = equalPrimes(11, equalE(11));
    expect([r.n, r.phiWrong, r.phiTrue]).toEqual([121, 100, 110]);
    let failures = 0;
    for (let m = 0; m < 121; m++) if (bpow(bpow(m, equalE(11), 121), r.d, 121) !== m) failures++;
    expect(r.failures).toBe(failures);
    expect(failures).toBeGreaterThan(50);
    expect(r.got).not.toBe(r.example);
  });
  it('lange Nachrichten brauchen viele Blöcke', () => {
    expect(rsaBlocks(FILE_BYTES)).toBe(Math.ceil(FILE_BYTES / BLOCK_BYTES));
    expect(rsaBlocks(BLOCK_BYTES + 1)).toBe(2);
  });
  it('mindestens drei Behauptungen mit nachgerechnetem Gegenbeispiel, in beiden Sprachen', () => {
    expect(MYTHS).toBeGreaterThanOrEqual(3);
    for (const v of [de, en])
      for (let which = 1; which <= MYTHS; which++) {
        const lines = mythLines(v, { key: K, m: 4, which, hidden: false });
        expect(lines.length).toBeGreaterThanOrEqual(3);
        expect(lines.join(' ')).not.toMatch(/undefined|NaN|[{}]/);
      }
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
  const sup = (s: string) => Number([...s].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));

  it('12 Arten auf zwei Niveaus, 1 bis 999 reproduzierbar, eindeutig und lösbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(TASK_TILE[t.kind]).toBeDefined();
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`, `Nr. ${t.n}`).not.toMatch(/undefined|NaN|[{}]/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
      }
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      } else for (const l of LANGS) expect(t.solution[l], `Nr. ${t.n}`).toMatch(new RegExp(`(?<![0-9])${t.answer}(?![0-9])`));
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      if (!t.options) expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    }
  });
  it('Zahlenaufgaben unabhängig aus dem Aufgabentext nachgerechnet', () => {
    for (const t of all) {
      const q = nums(t.question.de);
      if (t.kind === 1) expect(t.answer).toBe(q[0]! * q[1]!);
      if (t.kind === 2) expect(t.answer).toBe((q[0]! - 1) * (q[1]! - 1));
      if (t.kind === 4) expect(t.answer).toBe(bpow(q[2]!, q[1]!, q[0]!));
      if (t.kind === 7) expect((q[1]! * t.answer) % q[0]!).toBe(1);
      if (t.kind === 8) expect(t.answer).toBe(bpow(q[2]!, q[1]!, q[0]!));
      if (t.kind === 9) {
        const x = sup(t.question.de.match(/a([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)![1]!);
        const bits = x.toString(2);
        expect(t.answer).toBe(bits.length - 1 + [...bits].filter((b) => b === '1').length - 1);
      }
      if (t.kind === 10) {
        const n = q[0]!;
        let d = 2;
        while (n % d) d++;
        expect(t.answer).toBe(d);
      }
    }
  });
  it('Auswahlaufgaben: genau eine Antwort ist richtig', () => {
    for (const t of all) {
      const q = nums(t.question.de);
      const opts = t.options?.map((o) => o.de) ?? [];
      const right = (test: (o: string) => boolean) => opts.map((o, i) => (test(o) ? i : -1)).filter((i) => i >= 0);
      if (t.kind === 3) {
        const phi = q[q.length - 1]!;
        expect(right((o) => ggt(nums(o)[0]!, phi) === 1), `Nr. ${t.n}`).toEqual([t.answer]);
      }
      if (t.kind === 6)
        expect(
          right((o) => {
            const [a, b] = nums(o);
            return prime(a!) && prime(b!) && a !== b;
          }),
          `Nr. ${t.n}`,
        ).toEqual([t.answer]);
      if (t.kind === 11) {
        const [n, e] = [q[0]!, q[1]!];
        expect(
          right((o) => {
            const [m, s] = nums(o);
            return bpow(s!, e, n) === m;
          }),
          `Nr. ${t.n}`,
        ).toEqual([t.answer]);
      }
    }
  });
  it('ungültige Eingaben zählen nicht, die Lösung erscheint erst nach zwei Fehlern', () => {
    const pick = all.find((t) => t.options)!;
    const number = all.find((t) => !t.options)!;
    for (const x of ['', 'a', '-1', '0', '9', '1,5', '99999999']) expect(checkTask(pick, x), x).toBe('invalid');
    expect(checkTask(number, 'x')).toBe('invalid');
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(solutionShown({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(solutionShown({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(solutionShown({ verdict: 'ok', tries: 1 })).toBe(true);
    expect(solutionShown({ verdict: null, tries: 0 })).toBe(false);
  });
});

describe('Beispiele, Texte, Bilder', () => {
  it('alle Beispiele sind gültige Werte und kommen vollständig an', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [k, value] of Object.entries(preset.values)) {
        const def = sim.params.find((p) => p.key === k)!;
        expect(def, `${preset.id}: ${k}`).toBeDefined();
        expect(sanitize(def, value), `${preset.id}: ${k}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${k} sichtbar`).toBe(true);
      }
    }
    expect(new Set(sim.presets!.map((p) => p.id)).size).toBe(sim.presets!.length);
  });
  it('kaputte Links: Werte werden begrenzt oder ersetzt', () => {
    const def = (k: string) => sim.params.find((p) => p.key === k)!;
    expect(sanitize(def('p'), '-5')).toBe(2);
    expect(sanitize(def('p'), '1000000')).toBe(97);
    expect(sanitize(def('p'), 'abc')).toBe(11);
    expect(sanitize(def('mode'), 'hack')).toBe('schluessel');
    expect(sanitize(def('m'), '1e300')).toBe(9999);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...new Set(s.match(/\{\w+[^{}]*\}/g) ?? [])].map((h) => h.split(/[,|:]/)[0]!.replace('}', '')).sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('Hochzahlen als Zeichen', () => {
    expect(superscript(103)).toBe('¹⁰³');
    for (const t of Object.values(STRINGS.de)) expect(t).not.toContain('^');
  });
  it('jedes Bild steht in docs/BILDER.md, neue auch in der Wunschliste; Vorschaubild vorhanden', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const f of Object.values(IMAGES)) {
      expect(docs).toContain(`src/assets/sims/rsa/${f}`);
      if (!existsSync(`src/assets/sims/rsa/${f}`)) expect(wish).toContain(f);
    }
    const thumb = readFileSync('src/simulations/informatik/rsa/thumb.svg', 'utf8');
    expect(thumb).not.toContain('<text');
    expect(thumb).not.toMatch(/#[0-9a-f]{3,6}/i);
  });
});
