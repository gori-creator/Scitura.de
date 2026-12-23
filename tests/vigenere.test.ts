/**
 * Tests der Simulation „Vigenère und Kasiski-Test“ (src/simulations/informatik/vigenere):
 * Rechnung gegen eine unabhängige Referenz, Quadrat, Wiederholungen, Abstände,
 * Teiler, Schlüssellänge und Knacken für alle Beispieltexte, Aufgaben 1 bis 999,
 * Beispiele, kaputte Links, Texte und Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, seededRandom } from '../src/sim-core';
import sim, { whole } from '../src/simulations/informatik/vigenere';
import {
  cleanKey,
  coincidence,
  columnCoincidence,
  columns,
  crack,
  decrypt,
  divisors,
  encrypt,
  gcd,
  gcdAll,
  IC_LANGUAGE,
  IC_RANDOM,
  imagesOf,
  lengthScores,
  MAX_KEY,
  MAX_LENGTH,
  MAX_TEXT,
  message,
  period,
  possibleImages,
  repeats,
  shiftsOf,
  squareAt,
  squareColumn,
  steps,
  suggestLength,
  sumText,
  type Lang,
} from '../src/simulations/informatik/vigenere/model';
import { plainLetters, sampleAt, SAMPLE_COUNT, SAMPLES } from '../src/simulations/informatik/vigenere/samples';
import { analyse, foundKey, isRight, lengthOf, shiftFor, type KasiskiState } from '../src/simulations/informatik/vigenere/scene-kasiski';
import { windowIndexes } from '../src/simulations/informatik/vigenere/scene-square';
import { STRINGS } from '../src/simulations/informatik/vigenere/strings';
import { checkTask, choice, makeTask, positionWithSpaces, SNIPPETS, TASK_COUNT } from '../src/simulations/informatik/vigenere/tasks';
import { IMAGES } from '../src/simulations/informatik/vigenere/tiles';

const LANGS: readonly Lang[] = ['de', 'en'];
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Unabhängige Referenz: Tabelle aus gedrehten Alphabeten, ohne Modulorechnung. */
function referenceEncrypt(text: string, key: string): string {
  const rows = [...A].map((_, i) => A.slice(i) + A.slice(0, i));
  let used = 0;
  let out = '';
  for (const c of text) {
    const col = A.indexOf(c);
    if (col < 0) out += c;
    else out += rows[A.indexOf(key.charAt(used++ % key.length))]!.charAt(col);
  }
  return out;
}

function randomString(rand: () => number, pool: string, length: number): string {
  return Array.from({ length }, () => pool.charAt(Math.floor(rand() * pool.length))).join('');
}

describe('Verschlüsseln und Entschlüsseln', () => {
  it('stimmt für viele Texte und Schlüssel mit der Referenz überein', () => {
    const rand = seededRandom(20);
    for (let i = 0; i < 600; i++) {
      const text = randomString(rand, `${A}${A} .,!?0123`, 1 + Math.floor(rand() * 80));
      const key = randomString(rand, A, 1 + Math.floor(rand() * MAX_KEY));
      const cipher = encrypt(text, key);
      expect(cipher).toBe(referenceEncrypt(text, key));
      expect(decrypt(cipher, key)).toBe(text);
    }
  });

  it('kennt die bekannten Beispiele', () => {
    expect(encrypt('ATTACK AT DAWN', 'LEMON')).toBe('LXFOPV EF RNHR');
    expect(encrypt('GEHEIM', 'AAAA')).toBe('GEHEIM');
    expect(encrypt('BAUM', 'ROT')).toBe('SOND');
  });

  it('verbraucht für Leer- und Satzzeichen keinen Schlüsselbuchstaben', () => {
    const list = steps('AB, C D', 'XYZ');
    expect(list.map((s) => s.key)).toEqual(['X', 'Y', null, null, 'Z', null, 'X']);
    expect(list.map((s) => s.index)).toEqual([0, 1, -1, -1, 2, -1, 3]);
    expect(steps('AB', '').map((s) => s.to)).toEqual(['A', 'B']);
  });

  it('schreibt Umlaute und ß aus und kürzt lange Texte', () => {
    expect(message('Äpfel über Öl, groß', 'de').text).toBe('AEPFEL UEBER OEL, GROSS');
    const long = message('a'.repeat(200), 'de');
    expect(long.text.length).toBe(MAX_TEXT);
    expect(long.cut).toBe(true);
    expect(message('   ', 'en').text.length).toBeGreaterThan(5);
    expect(message('Raum 12', 'de').digits).toBe(true);
  });

  it('säubert jedes Schlüsselwort', () => {
    expect(cleanKey('  zitrone!')).toBe('ZITRONE');
    expect(cleanKey('Öl')).toBe('OEL');
    expect(cleanKey('123 <>')).toBe('ZITRONE');
    expect(cleanKey('', 'ROT')).toBe('ROT');
    expect(cleanKey('A'.repeat(50)).length).toBe(MAX_KEY);
  });

  it('nennt die Rechnung mit Nummern', () => {
    expect(sumText('E', 25, 'ver')).toBe('4 + 25 = 29, 29 − 26 = 3');
    expect(sumText('D', 25, 'ent')).toBe('3 − 25 = −22, −22 + 26 = 4');
    expect(sumText('H', 4, 'ver')).toBe('7 + 4 = 11');
  });
});

describe('Vigenère-Quadrat', () => {
  it('stimmt in allen 676 Feldern mit der Rechnung überein, vorwärts und rückwärts', () => {
    for (let row = 0; row < 26; row++) {
      for (let col = 0; col < 26; col++) {
        const c = squareAt(row, col);
        expect(c).toBe(referenceEncrypt(A[col]!, A[row]!));
        expect(squareColumn(row, A.indexOf(c))).toBe(col);
      }
    }
  });

  it('zeigt am Handy ein Fenster von neun Feldern um die Kreuzung', () => {
    for (let c = 0; c < 26; c++) {
      const w = windowIndexes(c, 9);
      expect(w).toHaveLength(9);
      expect(w).toContain(c);
      expect(w.every((i) => i >= 0 && i < 26)).toBe(true);
      expect(new Set(w).size).toBe(9);
    }
  });
});

describe('Häufigkeiten und Periode', () => {
  it('findet die wirksame Länge', () => {
    expect(period('ABABAB')).toBe('AB');
    expect(period('AAAA')).toBe('A');
    expect(period('CODECODE')).toBe('CODE');
    expect(period('ZEBRA')).toBe('ZEBRA');
    expect(period('ABABA')).toBe('ABABA');
    for (const k of ['ROT', 'ABCABC', 'KOKOKO']) expect(encrypt(A.repeat(3), k)).toBe(encrypt(A.repeat(3), period(k)));
  });

  it('gibt demselben Klartextbuchstaben höchstens so viele Geheimbuchstaben wie verschiedene Verschiebungen', () => {
    for (const lang of LANGS) {
      for (const s of SAMPLES[lang]) {
        const plain = plainLetters(s.text);
        const list = imagesOf(plain, s.key, 'E');
        expect(list.reduce((n, x) => n + x.count, 0)).toBe([...plain].filter((c) => c === 'E').length);
        expect(list.length).toBeLessThanOrEqual(possibleImages('E', s.key).length);
        expect(possibleImages('E', s.key).length).toBe(new Set(shiftsOf(s.key)).size);
      }
    }
  });

  it('ein längerer Schlüssel macht die Verteilung flacher', () => {
    for (const lang of LANGS) {
      for (const s of SAMPLES[lang]) {
        const plain = plainLetters(s.text);
        expect(coincidence(plain)).toBeGreaterThan(0.055);
        expect(coincidence(encrypt(plain, s.key))).toBeLessThan(coincidence(plain) - 0.01);
      }
    }
  });

  it('berechnet den Koinzidenzindex wie die Paarzählung', () => {
    const rand = seededRandom(7);
    for (let i = 0; i < 40; i++) {
      const s = randomString(rand, 'ABCDE', 2 + Math.floor(rand() * 60));
      let same = 0;
      let all = 0;
      for (let a = 0; a < s.length; a++) {
        for (let b = a + 1; b < s.length; b++) {
          all++;
          if (s[a] === s[b]) same++;
        }
      }
      expect(coincidence(s)).toBeCloseTo(same / all, 12);
    }
    expect(coincidence('A')).toBe(0);
    expect(IC_RANDOM).toBeCloseTo(0.03846, 4);
    expect(IC_LANGUAGE.de).toBeGreaterThan(IC_LANGUAGE.en);
  });
});

describe('Kasiski-Test', () => {
  it('meldet nur echte Wiederholungen mit richtigen Stellen und Abständen', () => {
    for (const lang of LANGS) {
      for (const s of SAMPLES[lang]) {
        const cipher = encrypt(plainLetters(s.text), s.key);
        const list = repeats(cipher);
        expect(list.length).toBeGreaterThan(1);
        for (const r of list) {
          expect(r.seq.length).toBeGreaterThanOrEqual(3);
          expect(cipher.slice(r.a, r.a + r.seq.length)).toBe(r.seq);
          expect(cipher.slice(r.b, r.b + r.seq.length)).toBe(r.seq);
          expect(r.dist).toBe(r.b - r.a);
        }
      }
    }
  });

  it('übersieht keine Folge aus drei Buchstaben (Referenz: alle Paare)', () => {
    const rand = seededRandom(11);
    for (let i = 0; i < 80; i++) {
      const s = randomString(rand, 'ABCD', 10 + Math.floor(rand() * 40));
      const list = repeats(s);
      for (let a = 0; a + 3 <= s.length; a++) {
        const b = s.indexOf(s.slice(a, a + 3), a + 1);
        if (b < 0) continue;
        const covered = list.some((r) => r.dist === b - a && r.a <= a && a + 3 <= r.a + r.seq.length);
        expect(covered, `${s} ${a} ${b}`).toBe(true);
      }
    }
  });

  it('rechnet Teiler und ggT wie die Referenz', () => {
    const naive = (x: number, y: number) => {
      for (let d = Math.max(x, y); d > 0; d--) if (x % d === 0 && y % d === 0) return d;
      return 0;
    };
    for (let x = 1; x <= 60; x++) {
      expect(divisors(x)).toEqual(Array.from({ length: MAX_LENGTH - 1 }, (_, i) => i + 2).filter((k) => Number.isInteger(x / k)));
      for (let y = 1; y <= 60; y++) expect(gcd(x, y)).toBe(naive(x, y));
    }
    expect(gcdAll([33, 27, 9])).toBe(3);
    expect(gcdAll([])).toBe(0);
  });

  it('findet für alle Beispieltexte die richtige Länge und den Schlüssel', () => {
    for (const lang of LANGS) {
      for (const s of SAMPLES[lang]) {
        const cipher = encrypt(plainLetters(s.text), s.key);
        const L = suggestLength(repeats(cipher));
        expect(L, `${lang} ${s.key}`).toBe(s.key.length);
        expect(crack(cipher, L!, lang), `${lang} ${s.key}`).toBe(s.key);
        expect(decrypt(cipher, crack(cipher, L!, lang))).toBe(plainLetters(s.text));
      }
    }
  });

  it('knackt auch mit einem Vielfachen der Länge', () => {
    const s = SAMPLES.de[0]!;
    const cipher = encrypt(plainLetters(s.text), s.key);
    const k = crack(cipher, s.key.length * 2, 'de');
    expect(decrypt(cipher, k).slice(0, 40)).toBe(plainLetters(s.text).slice(0, 40));
  });

  it('wertet die Längen nach Anteil und Zufall', () => {
    const list = repeats(encrypt(plainLetters(SAMPLES.de[1]!.text), 'BLUME'));
    for (const x of lengthScores(list)) {
      expect(x.count).toBe(list.filter((r) => r.dist % x.k === 0).length);
      expect(x.excess).toBeCloseTo(x.share - 1 / x.k, 12);
    }
    expect(suggestLength([])).toBeNull();
    expect(suggestLength(list.slice(0, 1))).toBeNull();
  });

  it('teilt in Spalten und kann sie wieder zusammensetzen', () => {
    const cipher = encrypt(plainLetters(SAMPLES.de[2]!.text), 'GARTEN');
    const cols = columns(cipher, 6);
    let back = '';
    for (let i = 0; i < cipher.length; i++) back += cols[i % 6]![Math.floor(i / 6)];
    expect(back).toBe(cipher);
    expect(columns('ABC', 0)).toEqual(['ABC']);
    expect(columnCoincidence(cipher, 6)).toBeGreaterThan(columnCoincidence(cipher, 5) + 0.01);
  });

  it('verrät verdeckt weder Verschiebung noch Schlüssel', () => {
    const s = SAMPLES.de[0]!;
    const a = analyse({ cipher: encrypt(plainLetters(s.text), s.key), truth: s.key, lang: 'de' });
    const state: KasiskiState = { a, step: 5, length: 0, sel: 0, col: 1, shift: -1, hidden: false };
    expect(lengthOf(state)).toBe(s.key.length);
    expect(foundKey(state)).toBe(s.key);
    expect(isRight(state)).toBe(true);
    const veiled = { ...state, hidden: true };
    for (let i = 0; i < s.key.length; i++) expect(shiftFor(veiled, i)).toBe(0);
    expect(shiftFor({ ...veiled, shift: 7 }, 0)).toBe(7);
    expect(isRight({ ...state, length: 5 })).toBe(false);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('hat zwölf Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.slice(0, 12).map((t) => t.kind)).size).toBe(12);
    for (const t of all) expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
  });

  it('nimmt für jede Nummer die Lösung an und lehnt andere ab', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      const other = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 1);
      expect(checkTask(t, other)).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
    }
  });

  it('bietet in jeder Sprache vier verschiedene Antworten', () => {
    for (const t of all) {
      if (!t.options) continue;
      expect(t.options.length, `Aufgabe ${t.n}`).toBe(4);
      for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n} ${lang}`).toBe(4);
    }
  });

  it('hat Texte in beiden Sprachen ohne Platzhalter und mit richtiger Einzahl', () => {
    for (const t of all) {
      for (const lang of LANGS) {
        for (const s of [t.question[lang], t.solution[lang]]) {
          expect(s.length).toBeGreaterThan(5);
          expect(s).not.toMatch(/undefined|NaN|[{}]/);
          expect(s).not.toMatch(/(^| )1 (Buchstaben|letters)\b/);
        }
      }
      expect(t.image in IMAGES).toBe(true);
    }
  });

  it('passt mit Frage und Lösung zur Rechnung (Stichproben je Art)', () => {
    for (const t of all) {
      const q = t.question.de;
      const answer = t.options ? t.options[t.answer]!.de : String(t.answer);
      if (t.kind === 1) {
        const m = /Klartextbuchstabe (\w), Schlüsselbuchstabe (\w)/.exec(q)!;
        expect(answer).toBe(referenceEncrypt(m[1]!, m[2]!));
      } else if (t.kind === 2) {
        const m = /Verschlüssele (\w+) mit dem Schlüsselwort (\w+)\./.exec(q)!;
        expect(answer).toBe(referenceEncrypt(m[1]!, m[2]!));
      } else if (t.kind === 3) {
        const m = /Entschlüssele (\w+)\. Das Schlüsselwort ist (\w+)\./.exec(q)!;
        expect(referenceEncrypt(answer, m[2]!)).toBe(m[1]);
      } else if (t.kind === 4) {
        const m = /Klartextbuchstaben (\w) wird (\w)\./.exec(q)!;
        expect(referenceEncrypt(m[1]!, answer)).toBe(m[2]);
      } else if (t.kind === 5) {
        const m = /Schlüsselwort (\w+), Text „([^“]+)“.* dem (\d+)\. Buchstaben/.exec(q)!;
        expect(answer).toBe(m[1]![(Number(m[3]) - 1) % m[1]!.length]);
      } else if (t.kind === 6) {
        const k = /Schlüsselwort (\w+) wirklich/.exec(q)![1]!;
        expect(t.answer).toBe(period(k).length);
      } else if (t.kind === 7) {
        const m = /Im Geheimtext ([A-Z ]+) steht (\w+) zweimal/.exec(q)!;
        const s = m[1]!.replace(/ /g, '');
        expect(t.answer).toBe(s.lastIndexOf(m[2]!) - s.indexOf(m[2]!));
      } else if (t.kind === 8) {
        const d = /Abständen ([\d, ]+)\./.exec(q)![1]!.split(', ').map(Number);
        let best = 0;
        for (let k = 1; k <= Math.min(...d); k++) if (d.every((x) => x % k === 0)) best = k;
        expect(t.answer).toBe(best);
      } else if (t.kind === 9) {
        const m = /hat (\d+) Buchstaben.* der (\d+)\. Buchstabe/.exec(q)!;
        const L = Number(m[1]);
        const marks = Array.from({ length: Number(m[2]) }, (_, i) => (i % L) + 1);
        expect(t.answer).toBe(marks[marks.length - 1]);
      } else if (t.kind === 10) {
        const top = /Spalte ist (\w) mit/.exec(q)![1]!;
        expect(referenceEncrypt('E', answer)).toBe(top);
      } else if (t.kind === 11) {
        const k = /Schlüsselwort (\w+) werden/.exec(q)![1]!;
        expect(t.answer).toBe(new Set([...k].map((c) => referenceEncrypt('E', c))).size);
      } else {
        const L = Number(/mit (\d+) Buchstaben/.exec(q)![1]);
        expect(Number(answer.replace(/\D/g, ''))).toBe(26 ** L);
      }
    }
  });

  it('nutzt Geheimtexte, in denen die Folge genau zweimal steht', () => {
    for (const s of SNIPPETS) expect(s.text.split(s.seq).length - 1).toBe(2);
  });

  it('fängt unsinnige Nummern ab und mischt ohne Doppelte', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(17)).toEqual(makeTask(17));
    const c = choice([{ de: 'a', en: 'x' }, { de: 'a', en: 'y' }, { de: 'b', en: 'x' }, { de: 'c', en: 'z' }], seededRandom(1));
    expect(c.options.map((o) => o.de).sort()).toEqual(['a', 'c']);
    expect(c.options[c.answer]).toEqual({ de: 'a', en: 'x' });
    expect(positionWithSpaces('AB CD', 3)).toBe(3);
  });
});

describe('Beispiele, Links, Texte, Bilder', () => {
  it('lädt jedes Beispiel mit allen Werten', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    for (const p of sim.presets!) {
      for (const [key, value] of Object.entries(p.values)) {
        const def = sim.params.find((d) => d.key === key)!;
        expect(def, `${p.id}: ${key}`).toBeDefined();
        expect(sanitize(def, value), `${p.id}: ${key}`).toBe(value);
      }
    }
    expect(new Set(sim.presets!.map((p) => p.id)).size).toBe(sim.presets!.length);
  });

  it('übersteht kaputte Links', () => {
    const base = defaultValues(sim.params);
    const clean = (key: string, value: unknown) => sanitize(sim.params.find((d) => d.key === key)!, value);
    expect(clean('mode', 'xyz')).toBe(base.mode);
    expect(clean('ks', 99)).toBe(5);
    expect(clean('kn', -3)).toBe(0);
    expect(clean('sp', 1e9)).toBe(MAX_LENGTH);
    expect(clean('qn', -1)).toBe(1);
    expect(clean('tx', Number.NaN)).toBe(base.tx);
    expect(whole('abc', -1, 25, -1)).toBe(-1);
    expect(whole('99', -1, 25, -1)).toBeLessThanOrEqual(25);
    expect(whole('7', -1, 25, -1)).toBe(7);
    expect(sampleAt(99, 'de')).toBe(SAMPLES.de[SAMPLE_COUNT - 1]);
    expect(sampleAt(Number.NaN, 'en')).toBe(SAMPLES.en[0]);
  });

  it('benutzt keine reservierten Parameternamen', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });

  it('hat in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const vars = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const [key, de] of Object.entries(STRINGS.de)) expect(vars((STRINGS.en as Record<string, string>)[key]!), key).toEqual(vars(de as string));
  });

  it('trägt jedes Bild in docs/BILDER.md ein', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/vigenere/${file}`);
    expect(existsSync('src/simulations/informatik/vigenere/thumb.svg')).toBe(true);
  });

  it('hat Lernmaterial in beiden Sprachen', () => {
    for (const lang of LANGS) {
      const md = readFileSync(`src/content/simulations/${lang}/vigenere.md`, 'utf8');
      expect(md).toContain('LEMON');
      expect(md).toMatch(/1863/);
      expect(md).toMatch(/1553/);
    }
  });
});
