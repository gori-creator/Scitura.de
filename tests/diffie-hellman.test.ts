/**
 * Tests der Simulation „Schlüsseltausch nach Diffie-Hellman“: Potenzieren
 * gegen eine unabhängige Referenz mit BigInt, Ordnung und Erzeuger gegen
 * Brute Force, Tausch, Angriff, Mann in der Mitte, Aufgaben, Beispiele, Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import sim from '../src/simulations/informatik/diffie-hellman';
import {
  addRecipes,
  attack,
  ATTACK_SIZES,
  attackSetup,
  chainOf,
  discreteLog,
  EVE_TRY,
  exchange,
  generators,
  isGenerator,
  KEY_ALICE,
  KEY_BOB,
  middle,
  MIX_A,
  MIX_B,
  mixPaint,
  modPow,
  normalize,
  order,
  paintOf,
  powersOf,
  PRIMES,
  primeFactors,
  PURE_A,
  PURE_B,
  PURE_G,
  recipeEquals,
  secret,
  smallestGenerator,
  squareMultiply,
  sup,
} from '../src/simulations/informatik/diffie-hellman/model';
import { attackLength, attackMessage, barShare, growthRows, triesAt } from '../src/simulations/informatik/diffie-hellman/scene-attack';
import { calcMessage, CALC_STEPS, sidePower, visibleSide } from '../src/simulations/informatik/diffie-hellman/scene-calc';
import { clockLength, clockMessage, generatorText, pointAt } from '../src/simulations/informatik/diffie-hellman/scene-clock';
import { mitmLog, mitmMessage, mitmRows } from '../src/simulations/informatik/diffie-hellman/scene-mitm';
import { paintMessage, PAINT_STEPS } from '../src/simulations/informatik/diffie-hellman/scene-paint';
import { TASK_EXTRA, TASK_TILE } from '../src/simulations/informatik/diffie-hellman/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/diffie-hellman/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/diffie-hellman/tasks';
import { IMAGES } from '../src/simulations/informatik/diffie-hellman/tiles';
import { fill } from '../src/sim-core/info';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/** Unabhängige Referenz: einzeln multiplizieren mit BigInt. */
const slow = (base: number, exp: number, m: number): number => {
  let r = 1n % BigInt(m);
  for (let i = 0; i < exp; i++) r = (r * BigInt(base)) % BigInt(m);
  return Number(r);
};

/** Ordnung durch Aufzählen aller Potenzen mit BigInt. */
const bruteOrder = (g: number, p: number): number => {
  let k = 1;
  while (slow(g, k, p) !== 1) k++;
  return k;
};

describe('Potenzieren modulo p', () => {
  it('stimmt für alle p des Bereichs mit der BigInt-Referenz überein', () => {
    for (const p of PRIMES)
      for (let base = 0; base < p; base += p > 31 ? 5 : 1)
        for (let exp = 0; exp < p; exp += p > 31 ? 7 : 1) expect(modPow(base, exp, p), `${base}^${exp} mod ${p}`).toBe(slow(base, exp, p));
  });
  it('bleibt auch bei großen Zahlen exakt (p bis 1 000 003)', () => {
    for (const p of ATTACK_SIZES.map(Number))
      for (const [b, e] of [
        [2, p - 1],
        [p - 1, p - 2],
        [12345, 987654],
      ]) {
        const big = (x: bigint, y: bigint, m: bigint) => {
          let r = 1n;
          for (let i = y; i > 0n; i >>= 1n) {
            if (i & 1n) r = (r * x) % m;
            x = (x * x) % m;
          }
          return Number(r);
        };
        expect(modPow(b!, e!, p)).toBe(big(BigInt(b!), BigInt(e!), BigInt(p)));
      }
  });
  it('die Schritte des schnellen Potenzierens rechnen richtig und zählen', () => {
    const run = squareMultiply(5, 15, 23);
    expect(run.bits).toBe('1111');
    expect([run.result, run.squarings, run.multiplications]).toEqual([19, 3, 3]);
    expect(squareMultiply(5, 6, 23).bits).toBe('110');
    expect(squareMultiply(5, 6, 23)).toMatchObject({ result: 8, squarings: 2, multiplications: 1 });
    for (let e = 1; e < 90; e++) {
      const r = squareMultiply(7, e, 97);
      expect(r.squarings).toBe(e.toString(2).length - 1);
      expect(r.multiplications).toBe(e.toString(2).replace(/0/g, '').length - 1);
      for (const s of r.steps) expect(s.after).toBe(s.bit ? (s.squared * 7) % 97 : s.squared);
      expect(r.result).toBe(slow(7, e, 97));
    }
    expect(squareMultiply(3, 0, 7).result).toBe(1);
    expect(chainOf(5, 6, 23)).toBe('5² mod 23 = 2, · 5 mod 23 = 10; 10² mod 23 = 8');
    expect(sup(120)).toBe('¹²⁰');
  });
});

describe('Ordnung und Erzeuger', () => {
  it('Ordnung von g gegen Brute Force, Erzeuger ebenso, für alle p und g', () => {
    for (const p of PRIMES)
      for (let g = 2; g < p; g++) {
        const o = bruteOrder(g, p);
        expect(order(g, p), `ord ${g} mod ${p}`).toBe(o);
        expect(isGenerator(g, p), `gen ${g} mod ${p}`).toBe(o === p - 1);
        expect(powersOf(g, p)).toHaveLength(o);
        expect(new Set(powersOf(g, p)).size).toBe(o);
      }
  });
  it('bekannte Werte modulo 23', () => {
    expect(order(5, 23)).toBe(22);
    expect(order(2, 23)).toBe(11);
    expect(generators(23)).toEqual([5, 7, 10, 11, 14, 15, 17, 19, 20, 21]);
    expect(primeFactors(22)).toEqual([2, 11]);
    expect(powersOf(3, 7)).toEqual([3, 2, 6, 4, 5, 1]);
    for (const p of ATTACK_SIZES.map(Number)) {
      const g = smallestGenerator(p);
      expect(new Set(powersOf(g, p)).size).toBe(p - 1);
    }
  });
  it('diskreter Logarithmus findet den kleinsten Exponenten', () => {
    for (let y = 1; y < 23; y++) expect(discreteLog(5, y, 23)).toBe(powersOf(5, 23).indexOf(y) + 1);
    expect(discreteLog(2, 5, 23)).toBeNull();
    expect(discreteLog(5, 0, 23)).toBeNull();
  });
});

describe('Schlüsseltausch', () => {
  it('Prüfwerte p = 23, g = 5, a = 6, b = 15', () => {
    expect(exchange({ p: 23, g: 5, a: 6, b: 15 })).toMatchObject({ A: 8, B: 19, KA: 2, KB: 2 });
  });
  it('beide Seiten erhalten für alle p, a, b denselben Schlüssel', () => {
    for (const p of PRIMES) {
      const gs = p <= 23 ? Array.from({ length: p - 2 }, (_, i) => i + 2) : [2, smallestGenerator(p), p - 1];
      const stride = p > 31 ? 7 : 1;
      for (const g of gs)
        for (let a = 1; a <= p - 2; a += stride)
          for (let b = 1; b <= p - 2; b += stride) {
            const e = exchange({ p, g, a, b });
            expect(e.KA, `${p} ${g} ${a} ${b}`).toBe(e.KB);
            expect(e.KA).toBe(slow(g, a * b, p));
          }
    }
  });
  it('A · B ist im Beispiel nicht der Schlüssel', () => {
    const e = exchange({ p: 23, g: 5, a: 6, b: 15 });
    expect((e.A * e.B) % 23).toBe(14);
    expect(e.KA).not.toBe(14);
  });
});

describe('Kaputte Links', () => {
  it('p nur prim, 1 < g < p, Geheimzahlen 1 bis p − 2', () => {
    for (const raw of ['-5', '0', '1', '4', '100', 'abc', '', '23.5', 'NaN', '999999']) {
      const s = normalize({ p: raw, g: raw, a: raw, b: raw });
      expect(PRIMES).toContain(s.p);
      expect(s.g).toBeGreaterThan(1);
      expect(s.g).toBeLessThan(s.p);
      for (const x of [s.a, s.b]) {
        expect(x).toBeGreaterThanOrEqual(1);
        expect(x).toBeLessThanOrEqual(s.p - 2);
        expect(Number.isInteger(x)).toBe(true);
      }
    }
    expect(normalize({ p: '7', g: 96, a: 95, b: -3 })).toEqual({ p: 7, g: 6, a: 5, b: 1 });
    expect(secret('oops', 23)).toBe(1);
    expect(paintOf('lila', 'blau').id).toBe('lila');
    expect(paintOf('rosa', 'blau').id).toBe('blau');
  });
  it('die Startwerte sind gültig', () => {
    const d = defaultValues(sim.params) as Record<string, unknown>;
    const s = normalize({ p: d.p, g: d.g, a: d.a, b: d.b });
    expect(s).toEqual({ p: 23, g: 5, a: 6, b: 15 });
    expect(isGenerator(s.g, s.p)).toBe(true);
    for (const p of PRIMES) expect(primeFactors(p)).toEqual([p]);
  });
});

describe('Angriff durch Ausprobieren', () => {
  const own = { p: 23, g: 5, a: 6, b: 15 };
  it('der gefundene Exponent liefert denselben Schlüssel, für alle p, g, a', () => {
    for (const p of PRIMES) {
      const gs = p <= 23 ? Array.from({ length: p - 2 }, (_, i) => i + 2) : [2, smallestGenerator(p)];
      for (const g of gs)
        for (let a = 1; a <= p - 2; a += p > 31 ? 9 : 1) {
          const s = { p, g, a, b: 3 };
          const r = attack('eigen', s);
          expect(slow(g, r.x, p)).toBe(r.A);
          expect(r.x).toBeLessThanOrEqual(a);
          expect(r.K).toBe(exchange(s).KA);
        }
    }
  });
  it('die Zahl der Versuche wächst mit p', () => {
    const rows = growthRows(own);
    expect(rows.map((r) => r.size)).toEqual(['eigen', ...ATTACK_SIZES]);
    for (let i = 2; i < rows.length; i++) expect(rows[i]!.x).toBeGreaterThan(rows[i - 1]!.x);
    for (const size of ATTACK_SIZES) {
      const s = attackSetup(size, own);
      expect(s.a).toBeGreaterThan(1);
      expect(s.a).toBeLessThanOrEqual(s.p - 2);
      expect(attack(size, own).x).toBe(s.a);
    }
    expect(barShare(1)).toBeLessThan(barShare(1000));
    expect(barShare(1e9)).toBe(1);
  });
  it('Schritte enden beim Treffer', () => {
    const big = attack('10007', own);
    expect(attackLength(big)).toBe(12);
    expect(triesAt(big, 12)).toBe(big.x);
    for (let k = 2; k <= 12; k++) expect(triesAt(big, k)).toBeGreaterThan(triesAt(big, k - 1));
    const small = attack('eigen', own);
    expect([small.x, attackLength(small), triesAt(small, 1), triesAt(small, 6)]).toEqual([6, 6, 1, 6]);
    expect(attackMessage(de, { size: 'eigen', own, step: 6, hidden: false }).text).toContain('x = 6');
    expect(attackMessage(de, { size: 'eigen', own, step: 6, hidden: true }).text).not.toMatch(/6|K =/);
  });
});

describe('Mann in der Mitte', () => {
  const m = middle({ p: 23, g: 5, a: 6, b: 15 }, 13, 3);
  it('zwei getrennte Schlüssel, Mallory kennt beide', () => {
    expect(m).toMatchObject({ toAlice: 21, toBob: 10, alice: 18, bob: 5, malloryAlice: 18, malloryBob: 5 });
    expect(m.alice).not.toBe(m.bob);
  });
  it('Alice teilt ihren Schlüssel immer mit Mallory, Bob den seinen auch', () => {
    for (const p of [7, 11, 23])
      for (let c = 1; c <= p - 2; c++)
        for (let d = 1; d <= p - 2; d++) {
          const x = middle({ p, g: smallestGenerator(p), a: 3, b: 5 }, c, d);
          expect(x.alice).toBe(x.malloryAlice);
          expect(x.bob).toBe(x.malloryBob);
        }
  });
  it('ohne Prüfung merkt niemand etwas, mit Prüfung bricht man ab', () => {
    const state = { m, step: 6, hidden: false };
    expect(mitmMessage(de, { ...state, check: false }).tone).toBe('no');
    expect(mitmMessage(de, { ...state, check: false }).text).toContain('18 Uhr');
    expect(mitmMessage(de, { ...state, check: true })).toMatchObject({ tone: 'ok' });
    expect(mitmMessage(de, { ...state, check: true }).text).toContain('Alice hat 8 gesendet, Bob hat 10 erhalten');
    // Zufall bei sehr kleinen Zahlen wird ehrlich benannt
    const same = middle({ p: 23, g: 5, a: 6, b: 15 }, 15, 6);
    expect(mitmMessage(de, { m: same, step: 6, check: true, hidden: false }).text).toContain('Zufällig');
  });
  it('die Liste und die Karten wachsen mit den Schritten und verstecken Werte im Aufgabenmodus', () => {
    for (let step = 1; step <= 6; step++)
      for (const check of [true, false]) {
        const s = { m, step, check, hidden: false };
        expect(mitmLog(de, s).length).toBe(step >= 6 ? 6 : Math.min(step, 4));
        for (const who of ['alice', 'mallory', 'bob'] as const) expect(mitmRows(de, s, who)).toHaveLength(5);
      }
    const hidden = { m, step: 6, check: false, hidden: true };
    const all = [...mitmLog(de, hidden), ...(['alice', 'mallory', 'bob'] as const).flatMap((w) => mitmRows(de, hidden, w).map((r) => r.s))].join(' ');
    expect(all).not.toMatch(/\b(21|10|18|8|19)\b(?! Uhr)/);
    expect(mitmMessage(de, hidden).text).toBe(STRINGS.de.mitmHidden);
  });
});

describe('Farbmischbild', () => {
  it('Rezepte: am Ende gleich, Eves Versuch nicht', () => {
    expect(recipeEquals(KEY_ALICE, KEY_BOB)).toBe(true);
    expect(recipeEquals(KEY_ALICE, EVE_TRY)).toBe(false);
    expect(addRecipes(MIX_A, PURE_B)).toEqual({ g: 1, a: 1, b: 1 });
    expect(addRecipes(MIX_B, PURE_A)).toEqual(KEY_ALICE);
    expect([MIX_A, MIX_B, EVE_TRY]).toEqual([addRecipes(PURE_G, PURE_A), addRecipes(PURE_G, PURE_B), { g: 2, a: 1, b: 1 }]);
  });
  it('Mischen ist von der Reihenfolge unabhängig und dunkler als die hellste Farbe', () => {
    const colors: [number, number, number][] = [
      [184, 96, 40],
      [204, 63, 118],
      [44, 95, 214],
    ];
    const m1 = mixPaint(colors, [1, 1, 1]);
    expect(mixPaint([colors[2]!, colors[0]!, colors[1]!], [1, 1, 1])).toEqual(m1);
    expect(mixPaint(colors, [1, 0, 0])).toEqual(colors[0]);
    expect(mixPaint(colors, [2, 1, 1])).not.toEqual(m1);
    m1.forEach((c, i) => expect(c).toBeLessThanOrEqual(Math.max(...colors.map((x) => x[i]!))));
  });
  it('Meldungen aller Schritte', () => {
    for (let step = 1; step <= PAINT_STEPS; step++) {
      const s = { step, common: 'orange' as const, alice: 'pink' as const, bob: 'blau' as const, hidden: false };
      for (const l of LANGS) expect(paintMessage(view(l), s).text).not.toMatch(/[{}]|undefined/);
      expect(paintMessage(de, { ...s, hidden: true }).text).toBe(step >= 5 ? STRINGS.de.guess : paintMessage(de, s).text);
    }
  });
});

describe('Meldungen der Rechnung und der Uhr', () => {
  it('Rechnung: kein K vor Schritt 5 in der Nebenrechnung, K am Ende', () => {
    const s = { p: 23, g: 5, a: 6, b: 15, step: CALC_STEPS, side: 'A' as const, hidden: false };
    expect(calcMessage(de, s).text).toContain('K = 2');
    expect(calcMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.calcHidden);
    for (let step = 1; step <= CALC_STEPS; step++) for (const l of LANGS) expect(calcMessage(view(l), { ...s, step }).text).not.toMatch(/[{}]|undefined/);
    expect([visibleSide(3, 'KA'), visibleSide(4, 'KB'), visibleSide(5, 'KB')]).toEqual(['A', 'B', 'KB']);
    expect(sidePower(exchange(s), 'KA')).toEqual({ base: 19, exp: 6 });
    expect(sidePower(exchange(s), 'KB')).toEqual({ base: 8, exp: 15 });
  });
  it('Uhr: Erzeuger und Nicht-Erzeuger', () => {
    const s = { p: 23, g: 5, step: 22, pick: 0, hidden: false };
    expect(clockMessage(de, s)).toMatchObject({ tone: 'ok' });
    expect(clockMessage(de, { ...s, g: 2, step: 11 })).toMatchObject({ tone: 'no' });
    expect(clockMessage(de, { ...s, g: 2, step: 11 }).text).toContain('nur 11 von 22');
    expect(clockMessage(de, { ...s, pick: 8 }).text).toContain('x = 6');
    expect(clockMessage(de, { ...s, g: 2, step: 11, pick: 5 }).text).toContain('nie erreicht');
    expect(clockMessage(de, { ...s, hidden: true }).text).toBe(STRINGS.de.clockHidden);
    expect(clockLength(23, 2)).toBe(11);
    expect(generatorText(de, 97)).toContain('32 insgesamt');
    const top = pointAt(100, 100, 50, 23, 0);
    expect(top.x).toBeCloseTo(100);
    expect(top.y).toBeCloseTo(50);
  });
});

describe('Aufgabenlinks verraten nichts', () => {
  const own = { p: 23, g: 5, a: 6, b: 15 };
  it('die Zahl der Schritte hängt verdeckt nicht von der Lösung ab', () => {
    for (const a of [1, 2, 6, 17]) expect(attackLength(attack('eigen', { ...own, a }), true)).toBe(12);
    for (const g of [2, 5, 22]) expect(clockLength(23, g, true)).toBe(22);
    expect(clockLength(7, 2, true)).toBe(6);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, Lösung wird angenommen, keine doppelten Antworten', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.filter((t) => t.level === 'basic')).toHaveLength(501);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      for (const l of LANGS) {
        expect(`${t.question[l]} ${t.solution[l]}`, `Nr. ${t.n}`).not.toMatch(/undefined|NaN|[{}]/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
      }
      if (t.options) expect(t.options.length).toBe(4);
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      expect(checkTask(t, t.options ? String(((t.answer + 1) % 4) + 1) : String(t.answer + 1))).toBe('wrong');
    }
  });
  it('Zahlenaufgaben unabhängig nachgerechnet, Lösungstext nennt die Antwort', () => {
    for (const t of all) {
      const q = t.question.de;
      const num = (re: RegExp) => Number(re.exec(q)![1]);
      let expected: number | null = null;
      if (t.kind === 2) expected = slow(num(/g = (\d+)/), num(/a = (\d+)/), num(/p = (\d+)/));
      if (t.kind === 4) expected = slow(num(/B = (\d+)/), num(/a = (\d+)/), num(/p = (\d+)/));
      if (t.kind === 7) expected = bruteOrder(num(/g = (\d+)/), num(/p = (\d+)/));
      if (t.kind === 9) {
        const [p, g, A] = [num(/p = (\d+)/), num(/g = (\d+)/), num(/A = (\d+)/)];
        expected = 1;
        while (slow(g, expected, p) !== A) expected++;
      }
      if (t.kind === 10) expected = slow(num(/M = (\d+)/), num(/a = (\d+)/), num(/p = (\d+)/));
      if (t.kind === 11) {
        const e = num(/Exponenten (\d+)/);
        const b = e.toString(2);
        expected = b.length - 1 + (b.replace(/0/g, '').length - 1);
      }
      if (t.kind === 8) {
        const p = num(/p = (\d+)/);
        const good = t.options!.map((o) => bruteOrder(Number(o.de), p) === p - 1);
        expect(good.filter(Boolean)).toHaveLength(1);
        expect(good.indexOf(true)).toBe(t.answer);
        expect(t.solution.de.startsWith(t.options![t.answer]!.de)).toBe(true);
        continue;
      }
      if (expected === null) continue;
      expect(t.answer, `Nr. ${t.n}: ${q}`).toBe(expected);
      expect(t.solution.de, `Nr. ${t.n}`).toContain(String(expected));
    }
  });
  it('ungültige Eingaben zählen nicht; Nummer außerhalb wird abgefangen', () => {
    const pick = makeTask(1);
    const number = makeTask(2);
    for (const x of ['', 'a', '-1', '0', '9', '1,5', '1e3']) expect(checkTask(pick, x), x).toBe('invalid');
    for (const x of ['', 'x', '-3', '2.5']) expect(checkTask(number, x), x).toBe('invalid');
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-7).n).toBe(1);
  });
  it('jede Art hat eine Kachel', () => {
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(IMAGES[TASK_TILE[k]!]).toBeDefined();
      for (const x of TASK_EXTRA[k]!) expect(IMAGES[x]).toBeDefined();
    }
  });
});

describe('Beispiele, Texte, Bilder', () => {
  it('alle Beispiele sind gültige, sichtbare Werte und kommen an', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
      if ('p' in preset.values && 'a' in preset.values) {
        const s = normalize({ p: all.p, g: all.g, a: all.a, b: all.b });
        expect([String(s.p), s.g, s.a, s.b]).toEqual([all.p, all.g, all.a, all.b]);
      }
    }
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const holes = (s: string) => [...new Set((s.match(/\{\w+/g) ?? []))].sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('jedes Bild steht in docs/BILDER.md, liegt vor oder ist in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const f of Object.values(IMAGES)) {
      expect(docs).toContain(`src/assets/sims/diffie-hellman/${f}`);
      if (!existsSync(`src/assets/sims/diffie-hellman/${f}`)) expect(wish).toContain(f);
    }
    expect(existsSync('src/simulations/informatik/diffie-hellman/thumb.svg')).toBe(true);
  });
});
