/** Simulation „Moderne Blockchiffren (vereinfacht)“: Chiffre, Betriebsarten, Meldungen, Aufgaben, Beispiele, Lernmaterial. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import sim, { FALLBACK, intOf, wordOf } from '../src/simulations/informatik/blockchiffre';
import * as m from '../src/simulations/informatik/blockchiffre/model';
import { PRESETS } from '../src/simulations/informatik/blockchiffre/presets';
import { avalancheMessage } from '../src/simulations/informatik/blockchiffre/scene-avalanche';
import { countText, keyMessage, sup, timeText } from '../src/simulations/informatik/blockchiffre/scene-key';
import { mixMessage, spread, type MixState } from '../src/simulations/informatik/blockchiffre/scene-mix';
import { modeMessage, type ModeState } from '../src/simulations/informatik/blockchiffre/scene-mode';
import { DEMO, ecbDemo, kerckhoffs, mythMessage, MYTHS, tamperDemo } from '../src/simulations/informatik/blockchiffre/scene-myths';
import { showSolution } from '../src/simulations/informatik/blockchiffre/scene-quiz';
import { roundMessage, shown, stateRows, stations, stepsOf, type RoundState } from '../src/simulations/informatik/blockchiffre/scene-round';
import { STRINGS } from '../src/simulations/informatik/blockchiffre/strings';
import { answerText, checkTask, FACTS, makeTask, TASK_COUNT } from '../src/simulations/informatik/blockchiffre/tasks';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    return fill(s!, vars);
  },
});

/* ---------------- Unabhängige zweite Umsetzung mit Bitlisten ---------------- */

type Bits = number[];
const toBits = (x: number): Bits => x.toString(2).padStart(16, '0').split('').map(Number);
const toNumber = (b: Bits): number => parseInt(b.join(''), 2);
const TABLE = ['0010', '1001', '1110', '0100', '1111', '0000', '0011', '1010', '0101', '1100', '1000', '0111', '0110', '1011', '1101', '0001'];
function refKey(key: number, i: number): Bits {
  let k = toBits(key);
  for (let s = 0; s < 5 * (i - 1); s++) k = [...k.slice(1), k[0]!];
  return k.map((b, n) => b ^ toBits(i - 1)[n]!);
}
function reference(block: number, key: number, rounds: number, variant: m.Variant): number {
  let state = toBits(block);
  for (let i = 1; i <= rounds; i++) {
    const k = refKey(key, i);
    state = state.map((b, n) => (b + k[n]!) % 2);
    if (variant !== 'nosub') state = [0, 4, 8, 12].flatMap((a) => TABLE[parseInt(state.slice(a, a + 4).join(''), 2)]!.split('').map(Number));
    if (variant !== 'noperm') {
      const rows = [0, 1, 2, 3].map((z) => state.slice(4 * z, 4 * z + 4));
      state = [0, 1, 2, 3].flatMap((col) => rows.map((row) => row[col]!));
    }
  }
  const k = refKey(key, rounds + 1);
  return toNumber(state.map((b, n) => (b + k[n]!) % 2));
}

const randomWords = (seed: number, count: number): number[] => {
  const rand = seededRandom(seed);
  return Array.from({ length: count }, () => Math.floor(rand() * 65536));
};

describe('Bausteine', () => {
  it('hat eine umkehrbare, nicht affine Ersetzungstabelle mit den genannten Eigenschaften', () => {
    expect([...m.SBOX].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
    for (let x = 0; x < 16; x++) {
      expect(m.SBOX_INV[m.SBOX[x]!]).toBe(x);
      expect(m.SBOX[x], 'kein Fixpunkt').not.toBe(x);
      for (const bit of [1, 2, 4, 8]) expect(m.popcount(m.SBOX[x]! ^ m.SBOX[x ^ bit]!)).toBeGreaterThanOrEqual(2);
    }
    const affine = Array.from({ length: 16 }, (_, a) => a).every((a) => Array.from({ length: 16 }, (_, b) => b).every((b) => m.SBOX[a ^ b] === (m.SBOX[a]! ^ m.SBOX[b]! ^ m.SBOX[0]!)));
    expect(affine).toBe(false);
    // Differenzen: Keine Ausgangsdifferenz kommt bei mehr als 4 der 16 Eingaben vor
    for (let a = 1; a < 16; a++) {
      const count = new Array(16).fill(0);
      for (let x = 0; x < 16; x++) count[m.SBOX[x]! ^ m.SBOX[x ^ a]!]++;
      expect(Math.max(...count)).toBeLessThanOrEqual(4);
    }
  });

  it('vertauscht Zeilen und Spalten und hebt sich selbst auf', () => {
    expect(new Set(Array.from({ length: 16 }, (_, i) => m.targetOf(i))).size).toBe(16);
    for (let x = 0; x < 65536; x += 7) expect(m.permute(m.permute(x))).toBe(x);
    expect(m.permute(0xf000)).toBe(0x8888);
    for (let g = 0; g < 4; g++) expect(new Set([0, 1, 2, 3].map((i) => Math.floor(m.targetOf(4 * g + i) / 4))).size).toBe(4);
  });

  it('bildet die Rundenschlüssel', () => {
    expect(m.rotl16(0x8001, 1)).toBe(0x0003);
    expect(m.roundKey(0xcdd6, 1)).toBe(0xcdd6);
    for (const key of randomWords(3, 50)) for (let i = 1; i <= 7; i++) expect(m.roundKey(key, i)).toBe(toNumber(refKey(key, i)));
    expect(new Set(Array.from({ length: 7 }, (_, i) => m.roundKey(DEMO.key, i + 1))).size).toBe(7);
  });
});

describe('Verschlüsseln und Entschlüsseln', () => {
  it('stimmt mit der unabhängigen Umsetzung überein', () => {
    const blocks = randomWords(1, 300);
    const keys = randomWords(2, 300);
    for (const variant of m.VARIANTS)
      for (let r = 1; r <= m.MAX_ROUNDS; r++)
        blocks.forEach((x, i) => expect(m.encrypt(x, keys[i]!, r, variant), `${variant} r=${r}`).toBe(reference(x, keys[i]!, r, variant)));
  });

  it.each([
    [1, 0x0000],
    [2, 0xffff],
    [3, 0x1234],
    [4, 0xcdd6],
    [5, 0xbeef],
    [6, 0x0001],
  ])('ist bei %i Runden für alle 65 536 Blöcke eine Permutation und rückrechenbar', (rounds, key) => {
    const seen = new Uint8Array(65536);
    let wrong = 0;
    for (let x = 0; x < 65536; x++) {
      const y = m.encrypt(x, key, rounds);
      seen[y] = 1;
      if (m.decrypt(y, key, rounds) !== x) wrong++;
    }
    expect(wrong).toBe(0);
    expect(seen.reduce((a, b) => a + b, 0)).toBe(65536);
  });

  it('zeigt Schritte, die lückenlos zum Ergebnis führen', () => {
    for (const x of randomWords(5, 40)) {
      for (const variant of m.VARIANTS) {
        const steps = m.encryptSteps(x, DEMO.key, 4, variant);
        expect(steps.at(-1)!.after).toBe(m.encrypt(x, DEMO.key, 4, variant));
        steps.slice(1).forEach((s, i) => expect(s.before).toBe(steps[i]!.after));
        expect(steps).toHaveLength(variant === 'full' ? 14 : 10);
      }
      const back = m.decryptSteps(m.encrypt(x, DEMO.key, 4), DEMO.key, 4);
      expect(back.at(-1)!.after).toBe(x);
      // Rückwärts entstehen dieselben Zwischenstände
      const there = m.encryptSteps(x, DEMO.key, 4).map((s) => s.after);
      expect(back.map((s) => s.after)).toEqual([...there].reverse());
    }
  });

  it('rechnet die Prüfwerte aus Steckbrief und Lernmaterial', () => {
    const [start, key, sub, perm] = m.encryptSteps(0x4869, 0xcdd6, 4);
    expect([start!.after, key!.after, sub!.after, perm!.after].map(m.hex4)).toEqual(['4869', '85BF', '5071', '0A2B']);
    expect(m.hex4(m.encrypt(0x4869, 0xcdd6, 4))).toBe('30B9');
    expect(m.chars(0x4869)).toBe('Hi');
    expect(m.bits16(0x4869)).toBe('0100 1000 0110 1001');
  });
});

describe('Darstellung und Eingaben', () => {
  it('liest Hex-Ziffern und zwei Zeichen, sonst nichts', () => {
    expect(m.parseWord('4869')).toBe(0x4869);
    expect(m.parseWord('48 69')).toBe(0x4869);
    expect(m.parseWord('cdd6')).toBe(0xcdd6);
    expect(m.parseWord('Hi')).toBe(0x4869);
    expect(m.parseWord('A ')).toBe(0x4120);
    for (const bad of ['', 'x', 'abc', '12345', 'zzzz', 'ä€', '-1234']) expect(m.parseWord(bad), bad).toBeNull();
    expect(wordOf('unsinn', 'k')).toBe(FALLBACK.k);
    expect(intOf('99', 0, 13)).toBe(13);
    expect(intOf('-4', 0, 13)).toBe(0);
    expect(m.chars(0x0041)).toBeNull();
    expect(shown('de', 0x4869)).toContain('„Hi“');
    expect(shown('en', 0x4869)).toContain('“Hi”');
    expect(shown('en', 0x0001)).toBe('0001');
  });
});

describe('Lawineneffekt', () => {
  it('beginnt mit genau einem Unterschied im Klartext bzw. keinem in der Eingabe beim Schlüssel', () => {
    for (let bit = 1; bit <= 16; bit++) {
      const t = m.avalanche(0x4869, DEMO.key, 4, bit, 'text');
      expect(t.counts).toHaveLength(6);
      expect(t.diff[0]).toBe(1 << (16 - bit));
      expect(t.diff.at(-1)).toBe(m.encrypt(0x4869, DEMO.key, 4) ^ m.encrypt(0x4869 ^ (1 << (16 - bit)), DEMO.key, 4));
      // Nach einer Runde bleibt die Änderung in höchstens vier Bits
      expect(t.counts[1]).toBeLessThanOrEqual(4);
      expect(m.avalanche(0x4869, DEMO.key, 4, bit, 'key').counts[0]).toBe(0);
    }
  });

  it('erreicht ab 4 Runden im Mittel ungefähr die Hälfte, vorher nicht', () => {
    for (const where of ['text', 'key'] as const) {
      expect(m.meanChange(1, where)).toBeLessThan(4);
      for (let r = 4; r <= m.MAX_ROUNDS; r++) expect(Math.abs(m.meanChange(r, where) - 8), `${where} ${r}`).toBeLessThan(0.3);
    }
    // Die im Lernmaterial genannte Tabelle
    expect([1, 2, 3, 4, 5, 6].map((r) => m.meanChange(r, 'text').toFixed(1))).toEqual(['2.6', '6.6', '7.8', '7.9', '8.0', '8.0']);
  });

  it('bleibt ohne Ersetzen bei genau einem Bit und ohne Vertauschen in einer Gruppe', () => {
    for (let r = 1; r <= m.MAX_ROUNDS; r++) {
      expect(m.meanChange(r, 'text', 'nosub')).toBe(1);
      expect(m.meanChange(r, 'text', 'noperm')).toBeLessThan(2.7);
    }
  });
});

describe('Verwirrung und Streuung', () => {
  it('ist ohne Ersetzen linear, mit allen Schritten nicht', () => {
    const words = randomWords(8, 800);
    let full = 0;
    for (let i = 0; i + 3 < words.length; i += 4) {
      const [a, b, c, key] = words.slice(i, i + 4) as [number, number, number, number];
      for (let r = 1; r <= m.MAX_ROUNDS; r++) expect(m.linearity(a, b, c, key, r, 'nosub').holds).toBe(true);
      if (m.linearity(a, b, c, key, 4, 'full').holds) full++;
    }
    expect(full).toBeLessThan(3);
  });

  it('lässt ohne Vertauschen jede Gruppe nur sich selbst beeinflussen', () => {
    for (const x of randomWords(9, 60))
      for (let bit = 0; bit < 16; bit++) {
        const diff = m.encrypt(x, DEMO.key, 4, 'noperm') ^ m.encrypt(x ^ (1 << bit), DEMO.key, 4, 'noperm');
        expect(diff & ~(15 << (bit - (bit % 4)))).toBe(0);
        expect(diff).not.toBe(0);
      }
  });
});

describe('Betriebsarten', () => {
  const plain = [7, 7, 7, 1234, 7, 1234];

  it('gibt bei ECB gleiche Blöcke gleich aus, bei CBC und Zählerbetrieb verschieden', () => {
    const ecb = m.encryptBlocks(plain, DEMO.key, 4, 'ecb');
    expect(ecb[0]).toBe(ecb[1]);
    expect(ecb[3]).toBe(ecb[5]);
    for (const mode of ['cbc', 'ctr'] as const) expect(new Set(m.encryptBlocks(plain, DEMO.key, 4, mode, 0x5c1b)).size).toBe(plain.length);
  });

  it('entschlüsselt in allen Betriebsarten zurück, auch bei leerer Liste', () => {
    for (const mode of ['ecb', 'cbc', 'ctr'] as const) {
      for (let r = 1; r <= 6; r++) {
        const words = randomWords(r, 100);
        expect(m.decryptBlocks(m.encryptBlocks(words, DEMO.key, r, mode, 0xfffe), DEMO.key, r, mode, 0xfffe)).toEqual(words);
      }
      expect(m.encryptBlocks([], 1, 4, mode)).toEqual([]);
    }
    expect(m.encryptBlocks(plain, DEMO.key, 4, 'cbc', 1)).not.toEqual(m.encryptBlocks(plain, DEMO.key, 4, 'cbc', 2));
  });

  it('hat Pixelbilder aus 96 Blöcken mit vielen Wiederholungen', () => {
    for (const id of m.PICTURES) {
      const blocks = m.pictureBlocks(id);
      expect(blocks).toHaveLength(96);
      expect(new Set(blocks).size).toBeLessThan(30);
      expect(blocks[0]! >>> 15).toBe(m.pixel(id, 0, 0));
    }
  });

  it('zeigt bei ECB das Muster und bei CBC nicht', () => {
    const ecb = ecbDemo();
    expect(ecb.distinctCipher).toBe(ecb.distinctPlain);
    ecb.plain.forEach((p, i) => ecb.plain.forEach((q, k) => expect(ecb.cipher[i] === ecb.cipher[k]).toBe(p === q)));
    // Die helle und die dunkle Fläche bleiben gut unterscheidbar
    expect(Math.abs(m.popcount(m.encrypt(0, DEMO.key, 4)) - m.popcount(m.encrypt(0xffff, DEMO.key, 4)))).toBeGreaterThanOrEqual(8);
    expect(m.modeResult('schloss', DEMO.key, 4, 'cbc', 0x5c1b).distinctCipher).toBeGreaterThan(90);
  });

  it('beschädigt beim Verändern je nach Betriebsart unterschiedlich viel', () => {
    for (let b = 1; b <= 96; b += 5) {
      const ecb = m.modeResult('haus', DEMO.key, 4, 'ecb', 0, b);
      expect(ecb.damaged).toEqual([b - 1]);
      const ctr = m.modeResult('haus', DEMO.key, 4, 'ctr', 9, b);
      expect([ctr.damaged, ctr.wrongBits]).toEqual([[b - 1], 1]);
      const cbc = m.modeResult('haus', DEMO.key, 4, 'cbc', 9, b);
      expect(cbc.damaged).toEqual(b < 96 ? [b - 1, b] : [b - 1]);
      if (b < 96) expect(m.popcount(cbc.decrypted[b]! ^ cbc.plain[b]!)).toBe(1);
    }
    expect(tamperDemo().wrongBits).toBe(1);
    expect(m.modeResult('haus', DEMO.key, 4, 'cbc', 9, 0).damaged).toEqual([]);
  });
});

describe('Schlüssellänge', () => {
  it('zählt mit BigInt genau', () => {
    expect(m.keyCount(16)).toBe(65536n);
    expect(m.keyCount(56)).toBe(72057594037927936n);
    expect(m.keyCount(128)).toBe(340282366920938463463374607431768211456n);
    expect(m.keyCount(256).toString()).toHaveLength(78);
    expect(m.group3(1234567n, '.')).toBe('1.234.567');
    expect(countText(tv(), 32)).toBe('4.294.967.296');
    expect(countText(tv(), 56)).toBe('≈ 7,2 · 10¹⁶');
    expect(countText(tv('en'), 128)).toBe('≈ 3.4 · 10³⁸');
    expect(sup(21)).toBe('²¹');
  });

  it('nennt die Dauer in passenden Einheiten mit Einzahl und Mehrzahl', () => {
    expect(timeText(tv(), 16, 9)).toBe('unter 1 Millisekunde');
    expect(timeText(tv(), 32, 9)).toBe('etwa 2,1 Sekunden');
    expect(timeText(tv(), 56, 9)).toBe('etwa 417 Tage');
    expect(timeText(tv(), 128, 9)).toBe('etwa 5,4 · 10²¹ Jahre');
    expect(timeText(tv('en'), 56, 9)).toBe('about 417 days');
    expect(m.duration(1).unit).toBe('s');
    expect(m.duration(1e20).unit).toBe('yexp');
    expect(tv().tr('uS', { v: '1' })).toBe('etwa 1 Sekunde');
    // Ein Bit mehr verdoppelt die Zeit
    for (let n = 10; n < 100; n += 7) expect(m.meanSeconds(n + 1, 9) / m.meanSeconds(n, 9)).toBeCloseTo(2, 12);
  });
});

/* ---------------- Meldungen ---------------- */

const round = (patch: Partial<RoundState> = {}): RoundState => ({ block: 0x4869, key: DEMO.key, rounds: 4, decrypt: false, at: 0, hidden: false, notice: '', ...patch });
const mix = (patch: Partial<MixState> = {}): MixState => ({ variant: 'full', a: 0x4869, b: 0x1234, c: 0xf0a5, key: DEMO.key, rounds: 4, bit: 6, hidden: false, notice: '', ...patch });
const modes = (patch: Partial<ModeState> = {}): ModeState => ({ picture: 'schloss', mode: 'ecb', key: DEMO.key, rounds: 4, iv: 1, tamper: 0, hidden: false, notice: '', ...patch });

describe('Meldungen', () => {
  it('haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const marks = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((x) => x[1]))].sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [key, de] of Object.entries(STRINGS.de)) expect(marks((STRINGS.en as Record<string, string>)[key]!), key).toEqual(marks(de));
  });

  it('füllen alle Platzhalter in jedem Schritt und jeder Ansicht', () => {
    for (const lang of ['de', 'en'] as const) {
      const v = tv(lang);
      const out: string[] = [];
      for (const decrypt of [false, true]) for (let at = 0; at < stepsOf(round({ decrypt })).length; at++) out.push(roundMessage(v, round({ decrypt, at })).text);
      for (const variant of m.VARIANTS) out.push(mixMessage(v, mix({ variant })).text);
      for (const mode of ['ecb', 'cbc', 'ctr'] as const) for (const tamper of [0, 5]) out.push(modeMessage(v, modes({ mode, tamper })).text);
      for (let which = 1; which <= MYTHS; which++) out.push(mythMessage(v, { which, hidden: false }).text);
      for (const bits of m.KEY_LENGTHS) out.push(keyMessage(v, { bits, speed: 9, hidden: false }).text);
      out.push(avalancheMessage(v, { block: 1, key: 2, rounds: 1, bit: 3, where: 'text', hidden: false }).text);
      for (const s of out) expect(s).not.toMatch(/[{}]|undefined|NaN/);
    }
    expect(avalancheMessage(tv(), { block: 1, key: 2, rounds: 1, bit: 3, where: 'text', hidden: false }).text).toContain('1 Runde:');
    expect(modeMessage(tv(), modes({ mode: 'ctr', tamper: 5 })).text).toContain('1 Bit in 1 Block.');
  });

  it('verraten bei verdecktem Ergebnis nichts', () => {
    const v = tv();
    const result = m.hex4(m.encrypt(0x4869, DEMO.key, 4));
    const last = stepsOf(round()).length - 1;
    expect(roundMessage(v, round({ at: last, hidden: true })).text).not.toContain(result);
    expect(roundMessage(v, round({ at: last })).text).toContain(result);
    expect(avalancheMessage(v, { block: 1, key: 2, rounds: 4, bit: 3, where: 'text', hidden: true }).text).toBe(v.tr('aHidden'));
    expect(mixMessage(v, mix({ hidden: true })).text).toBe(v.tr('guess'));
    expect(modeMessage(v, modes({ hidden: true })).text).toBe(v.tr('bHidden'));
    expect(keyMessage(v, { bits: 56, speed: 9, hidden: true }).text).not.toContain('Tage');
    expect(mythMessage(v, { which: 2, hidden: true }).text).not.toContain('Falsch');
  });

  it('stellt Sprungmarken und Zwischenstände passend zur Richtung auf', () => {
    for (const decrypt of [false, true]) {
      for (let rounds = 1; rounds <= 6; rounds++) {
        const s = round({ decrypt, rounds });
        const marks = stations(s);
        expect(marks).toHaveLength(rounds + 2);
        expect(marks.map((x) => x.round)).toEqual(decrypt ? [0, rounds + 1, ...Array.from({ length: rounds }, (_, i) => rounds - i)] : Array.from({ length: rounds + 2 }, (_, i) => i));
        const cells = stateRows(s).flatMap((row) => row.cells).filter((c): c is number => c !== null);
        expect(cells).toEqual(Array.from({ length: 3 * rounds + 1 }, (_, i) => i + 1));
      }
    }
  });

  it('gibt die Gegenbeispiele der Irrtümer wirklich her', () => {
    const k = kerckhoffs();
    expect(k.right).toBe(DEMO.block);
    expect(k.wrong).not.toBe(DEMO.block);
    expect(m.linearity(DEMO.a, DEMO.b, DEMO.c, DEMO.key, DEMO.rounds, 'nosub').holds).toBe(true);
    expect(m.keyCount(32) / m.keyCount(16)).toBe(65536n);
    expect(spread(mix({ variant: 'nosub' })).groups).toBe(1);
    expect(spread(mix({ variant: 'noperm' })).groups).toBe(1);
  });
});

/* ---------------- Aufgaben ---------------- */

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('hat 12 Arten auf zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
    expect(makeTask(5)).toEqual(makeTask(5));
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
  });

  it('nimmt die eigene Lösung an, hat keine doppelten Antworten und passende Lösungstexte', () => {
    for (const t of all) {
      expect(checkTask(t, answerText(t)), `Aufgabe ${t.n}`).toBe('ok');
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).not.toMatch(/undefined|NaN|\[object/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN|\[object/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
      } else {
        expect(t.solution.de, `Aufgabe ${t.n}`).toContain(answerText(t));
      }
    }
  });

  it('rechnet die Zahlen aus den gezeigten Werten nach (unabhängig)', () => {
    for (const t of all) {
      const q = t.question.de;
      const bits = q.match(/\b[01]{4}\b/g) ?? [];
      if (t.kind === 1) expect(t.answer).toBe(parseInt(bits[0]!, 2) ^ parseInt(bits[1]!, 2));
      if (t.kind === 2) expect(t.answer).toBe(parseInt(TABLE[parseInt(bits[0]!, 2)]!, 2));
      if (t.kind === 3) {
        const [, row, col] = q.match(/Zeile (\d), Spalte (\d)/)!;
        expect(t.options![t.answer]!.de).toBe(`Zeile ${col}, Spalte ${row}`);
      }
      if (t.kind === 4 && t.figure?.kind === 'table') {
        const [a, b] = t.figure.rows.map((r) => r[1]!.replace(/ /g, ''));
        expect(t.answer).toBe([...a!].filter((c, i) => c !== b![i]).length);
      }
      if (t.kind === 5) expect(t.answer).toBe(2 ** Number(q.match(/mit (\d+) Bit/)![1]));
      if (t.kind === 7) expect(t.answer).toBe(parseInt(TABLE[parseInt(bits[0]!, 2) ^ parseInt(bits[1]!, 2)]!, 2));
      if (t.kind === 8) {
        const [, k, y] = q.match(/Ziffer ([0-9A-F]) und Ersetzen kam ([0-9A-F])/)!;
        expect(parseInt(TABLE[t.answer ^ parseInt(k!, 16)]!, 2)).toBe(parseInt(y!, 16));
      }
      if (t.kind === 9) {
        const [, i, key] = q.match(/K(\d) entsteht, indem K = ([0-9A-F]{4})/)!;
        expect(t.answer).toBe(toNumber(refKey(parseInt(key!, 16), Number(i))));
      }
      if (t.kind === 10 && t.figure?.kind === 'table') expect(t.answer).toBe(parseInt(t.figure.rows[0]![1]!, 16) ^ parseInt(t.figure.rows[1]![1]!, 16));
      if (t.kind === 11) {
        const [, a, b] = q.match(/von (\d+) auf (\d+) Bit/)!;
        expect(t.answer).toBe(2 ** (Number(b) - Number(a)));
      }
    }
  });

  it('erfüllt bei der Linearitätsaufgabe die Bedingung ohne Ersetzen', () => {
    for (const t of all.filter((x) => x.kind === 12)) {
      if (t.figure?.kind !== 'table') throw new Error('Tabelle erwartet');
      const [a, b, c] = t.figure.rows.slice(0, 3).map((r) => parseInt(r[1]!, 16));
      expect(t.answer).toBe(a! ^ b! ^ c!);
      expect(t.figure.rows[3]![1]).toBe('?');
    }
  });

  it('liest Hex-Zahlen, die mit 0B beginnen, nicht als Binärvorsatz', () => {
    const task = { ...makeTask(10), answer: 0x0b12 };
    expect(checkTask(task, '0B12')).toBe('ok');
    expect(checkTask(task, '0x0B12')).toBe('ok');
  });

  it('unterscheidet falsch von unlesbar', () => {
    const hex = makeTask(9);
    expect(hex.format).toBe('hex4');
    expect(checkTask(hex, `0x${answerText(hex).toLowerCase()}`)).toBe('ok');
    for (const bad of ['', 'abc', '12345', 'ZZZZ', '-1']) expect(checkTask(hex, bad), bad).toBe('invalid');
    expect(checkTask(makeTask(1), '2')).toBe('invalid');
    expect(checkTask(makeTask(3), '9')).toBe('invalid');
    const int = makeTask(12 * 9 + 5);
    expect(checkTask(int, '1.000.000')).toBe('wrong');
    expect(checkTask(int, '3,5')).toBe('invalid');
  });

  it('zeigt die Lösung erst nach Erfolg oder zwei Versuchen und hat verschiedene Begriffsfragen', () => {
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: null, tries: 0 })).toBe(false);
    expect(new Set(FACTS.map((f) => f.q.de)).size).toBe(FACTS.length);
  });
});

/* ---------------- Simulation und Lernmaterial ---------------- */

describe('Simulation', () => {
  it('hat Beispiele, deren Werte alle unverändert ankommen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((p) => p.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def, value), value), `${preset.id}: ${key}`).toBe(true);
      }
  });

  it('fängt kaputte Werte aus Links ab', () => {
    const get = (key: string) => sim.params.find((p) => p.key === key)!;
    expect(sanitize(get('r'), 99 as never)).toBe(6);
    expect(sanitize(get('r'), -5 as never)).toBe(1);
    expect(sanitize(get('bk'), 500 as never)).toBe(96);
    expect(sanitize(get('bm'), 'x' as never)).toBe('ecb');
    expect(sanitize(get('n'), '17' as never)).toBe('16');
  });

  it('kennzeichnet sich als Lernmodell', () => {
    expect(STRINGS.de.model).toContain('nicht sicher');
    for (const lang of ['de', 'en']) {
      const doc = readFileSync(`src/content/simulations/${lang}/blockchiffre.md`, 'utf8');
      expect(doc).toContain(lang === 'de' ? 'Lernmodell, nicht sicher' : 'Learning model, not secure');
    }
  });

  it('nennt im Lernmaterial die Werte der Simulation', () => {
    const doc = readFileSync('src/content/simulations/de/blockchiffre.md', 'utf8');
    const row = m.SBOX.map((x) => x.toString(16).toUpperCase()).join(' | ');
    expect(doc).toContain(`| S(x) | ${row} |`);
    for (const value of ['85BF', '5071', '0A2B', '417 Tage', '9E4F']) expect(doc).toContain(value);
    expect(m.hex4(m.substitute(0x1234))).toBe('9E4F');
    expect(doc).toContain('| 2,6 | 6,6 | 7,8 | 7,9 | 8,0 | 8,0 |');
  });
});
