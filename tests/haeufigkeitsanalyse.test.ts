/**
 * Tests der Simulation „Häufigkeitsanalyse“ (src/simulations/informatik/haeufigkeitsanalyse).
 * Die Referenzen sind unabhängig von der Rechenlogik nachgebaut.
 */
import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { ALPHABET, caesar, fill, isAlphabet, lettersOnly, prepareText, substitute } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/haeufigkeitsanalyse';
import {
  assign,
  bestShift,
  caesarRiddle,
  chiSquare,
  clean,
  CODES,
  codeShares,
  COMMON_PAIRS,
  COMMON_WORDS,
  corpus,
  correctCount,
  decode,
  distance,
  EMPTY_MAP,
  eWins,
  excerpt,
  guessFromE,
  hints,
  hitRate,
  homophoneDecode,
  homophoneEncode,
  homophoneTable,
  LENGTHS,
  letterList,
  MAX_TEXT,
  pairList,
  parseMap,
  rankMap,
  ranking,
  reference,
  RIDDLES,
  sample,
  SAMPLES,
  shares,
  solutionMap,
  solved,
  SOURCES,
  SUB_RIDDLES,
  subRiddle,
  symbolShares,
  tip,
  wordList,
  words,
} from '../src/simulations/informatik/haeufigkeitsanalyse/model';
import { PRESETS } from '../src/simulations/informatik/haeufigkeitsanalyse/presets';
import { caesarMessage, shiftedShares } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-caesar';
import { barOrder, countedPart, countMessage } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-count';
import { counterResult } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-counter';
import { limitMessage } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-limits';
import { TASK_TILE } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-quiz';
import { hintLines, subMessage, wrapCells } from '../src/simulations/informatik/haeufigkeitsanalyse/scene-sub';
import { STRINGS } from '../src/simulations/informatik/haeufigkeitsanalyse/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/haeufigkeitsanalyse/tasks';
import { NO_E_TEXT, SAMPLE_TEXTS } from '../src/simulations/informatik/haeufigkeitsanalyse/texts';
import { IMAGES } from '../src/simulations/informatik/haeufigkeitsanalyse/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/** Unabhängige Zählung: Zeichen mit split/filter. */
const count = (t: string, c: string) => t.split(c).length - 1;

describe('Tabellen', () => {
  it('ergeben zusammen 100 %', () => {
    for (const l of LANGS) {
      expect(reference(l)).toHaveLength(26);
      expect(reference(l).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 8);
      expect(reference(l).every((x) => x > 0)).toBe(true);
    }
  });
  it('Richtwerte: E vorn, danach N (Deutsch) bzw. T (Englisch)', () => {
    expect(ranking('de').slice(0, 2)).toEqual(['E', 'N']);
    expect(ranking('en').slice(0, 2)).toEqual(['E', 'T']);
    expect(reference('de')[4]!).toBeCloseTo(17.4, 0);
    expect(reference('en')[4]!).toBeCloseTo(12.7, 0);
    expect(reference('en')[19]!).toBeCloseTo(9.1, 0);
  });
  it('Paar- und Wortlisten sind eindeutig und zehn lang', () => {
    for (const l of LANGS) {
      expect(new Set(COMMON_PAIRS[l]).size).toBe(10);
      expect(new Set(COMMON_WORDS[l]).size).toBe(10);
    }
  });
});

describe('Zählen', () => {
  it('Lehrbuchwert ANNA BADET', () => {
    const list = letterList('ANNA BADET');
    expect(list.map((x) => `${x.item}${x.n}`)).toEqual(['A3', 'N2', 'B1', 'D1', 'E1', 'T1']);
    expect(pairList('ANNA BADET').map((x) => x.item).sort()).toEqual(['AD', 'AN', 'BA', 'DE', 'ET', 'NA', 'NN']);
    expect(words('ANNA, BADET!')).toEqual(['ANNA', 'BADET']);
  });
  it('stimmt für alle Beispieltexte mit einer unabhängigen Zählung überein', () => {
    for (const l of LANGS)
      for (let n = 1; n <= SAMPLES; n++) {
        const t = sample(l, n);
        for (const c of ALPHABET) expect(letterList(t).find((x) => x.item === c)?.n ?? 0).toBe(count(t, c));
        const total = [...t].filter((c) => ALPHABET.includes(c)).length;
        expect(shares(t).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
        expect(shares(t)[4]).toBeCloseTo((count(t, 'E') * 100) / total, 8);
        const pairs = new Map<string, number>();
        for (const w of t.split(/[^A-Z]+/)) for (let i = 1; i < w.length; i++) pairs.set(w[i - 1]! + w[i]!, (pairs.get(w[i - 1]! + w[i]!) ?? 0) + 1);
        expect(pairList(t).length).toBe(pairs.size);
        for (const x of pairList(t)) expect(x.n).toBe(pairs.get(x.item));
        expect(wordList(t).reduce((s, x) => s + x.n, 0)).toBe(t.split(/[^A-Z]+/).filter(Boolean).length);
      }
  });
  it('Texte: lang genug, Umlaute ersetzt, höchstens 400 Zeichen', () => {
    for (const l of LANGS) {
      expect(SAMPLE_TEXTS[l]).toHaveLength(SAMPLES);
      for (let n = 1; n <= SAMPLES; n++) {
        const t = sample(l, n);
        expect(t).not.toMatch(/[ÄÖÜß]/);
        expect(lettersOnly(t).length).toBeGreaterThanOrEqual(150);
        expect(t.length).toBeLessThanOrEqual(MAX_TEXT);
      }
    }
    expect(clean('a'.repeat(900))).toHaveLength(MAX_TEXT);
    expect(clean('Füße')).toBe('FUESSE');
  });
  it('gezählter Anfang wächst Buchstabe für Buchstabe', () => {
    expect(countedPart('HALLO, DU', 0)).toBe('');
    expect(countedPart('HALLO, DU', 5)).toBe('HALLO');
    expect(countedPart('HALLO, DU', 6)).toBe('HALLO, D');
    expect(countedPart('HALLO, DU', 99)).toBe('HALLO, DU');
  });
  it('Sortierung und Meldungen', () => {
    expect(barOrder('BBBA', true).slice(0, 2)).toEqual([1, 0]);
    expect(barOrder('BBBA', false)[0]).toBe(0);
    const base = { text: sample('de', 1), lang: 'de' as const, cmp: 'de' as const, unit: 'b' as const, sort: false, hidden: false };
    expect(countMessage(de, { ...base, pos: 0 }).text).toBe(STRINGS.de.nStart);
    expect(countMessage(de, { ...base, pos: 10 }).text).toContain('10 von');
    expect(countMessage(de, { ...base, pos: 9999 }).text).toContain('E mit');
    expect(countMessage(de, { ...base, pos: 9999, hidden: true }).text).toBe(STRINGS.de.nHidden);
    expect(countMessage(de, { ...base, pos: 1, text: '123' }).text).toBe(STRINGS.de.nEmpty);
  });
});

describe('Abstand und Caesar', () => {
  it('Chi-Quadrat: von Hand gerechnet', () => {
    expect(chiSquare([8, 10], [4, 5])).toBeCloseTo(9, 10);
    expect(chiSquare([4, 5], [4, 5])).toBe(0);
  });
  it('Vorschlag trifft bei allen langen Beispielen und allen 25 Schlüsseln', () => {
    for (const l of LANGS)
      for (let n = 1; n <= SAMPLES; n++)
        for (let k = 0; k < 26; k++) expect(bestShift(caesar(sample(l, n), k), l)).toBe(k);
  });
  it('Abstand ist beim Klartext kleiner als beim Geheimtext', () => {
    for (const l of LANGS) expect(distance(sample(l, 1), l)).toBeLessThan(distance(caesar(sample(l, 1), 3), l));
    expect(distance('', 'de')).toBe(0);
  });
  it('Rätsel sind fest, reproduzierbar und lösbar', () => {
    for (const l of LANGS)
      for (let n = 1; n <= RIDDLES; n++) {
        const r = caesarRiddle(n, l);
        expect(r.key).toBeGreaterThanOrEqual(1);
        expect(r.key).toBeLessThanOrEqual(25);
        expect(caesar(r.cipher, -r.key)).toBe(r.plain);
        expect(caesarRiddle(n, l)).toEqual(r);
      }
    expect(caesarRiddle(-3, 'de')).toEqual(caesarRiddle(1, 'de'));
    expect(caesarRiddle(9999, 'de')).toEqual(caesarRiddle(RIDDLES, 'de'));
    expect(caesarRiddle(Number.NaN, 'de')).toEqual(caesarRiddle(1, 'de'));
  });
  it('Säulen des Geheimtexts verschieben sich mit dem Schlüssel', () => {
    const cipher = caesar('EEEEA', 3);
    expect(shiftedShares(cipher, 3)[4]).toBeCloseTo(80, 8);
    expect(shiftedShares(cipher, 0)[7]).toBeCloseTo(80, 8);
  });
  it('Annahme „häufigster Buchstabe = E“', () => {
    expect(guessFromE(caesar('EEEABC', 5))).toEqual({ letter: 'J', key: 5 });
    expect(guessFromE('')).toBeNull();
  });
  it('Meldung: gefunden, noch nicht, verdeckt', () => {
    const r = caesarRiddle(1, 'de');
    const st = { cipher: r.cipher, lang: 'de' as const, answer: r.key, hidden: false };
    expect(caesarMessage(de, { ...st, k: r.key }).tone).toBe('ok');
    expect(caesarMessage(de, { ...st, k: (r.key + 1) % 26 }).text).toContain('Noch nicht');
    expect(caesarMessage(de, { ...st, k: 0, hidden: true }).text).toBe(STRINGS.de.cDistHidden);
  });
});

describe('Substitution', () => {
  it('mit richtiger Zuordnung entsteht der Klartext', () => {
    for (const l of LANGS)
      for (let n = 1; n <= SUB_RIDDLES; n++) {
        const r = subRiddle(n, l);
        expect(isAlphabet(r.alphabet)).toBe(true);
        expect(r.cipher).toBe(substitute(r.plain, r.alphabet));
        const truth = solutionMap(r.alphabet);
        expect(decode(r.cipher, truth)).toBe(r.plain);
        expect(solved(r.cipher, truth, r.alphabet)).toBe(true);
        expect([...ALPHABET].filter((c, i) => r.alphabet[i] === c).length).toBeLessThanOrEqual(3);
      }
  });
  it('Tauschen hält die Zuordnung eindeutig', () => {
    let m = assign(EMPTY_MAP, 'A', 'E');
    m = assign(m, 'B', 'N');
    m = assign(m, 'B', 'E');
    expect(m[1]).toBe('E');
    expect(m[0]).toBe('N');
    m = assign(m, 'C', 'E');
    expect(m[2]).toBe('E');
    expect(m[1]).toBe('-');
    expect(assign(m, 'A', '-')[0]).toBe('-');
    expect(assign(m, '?', 'A')).toBe(m);
    let x = EMPTY_MAP;
    for (let i = 0; i < 400; i++) x = assign(x, ALPHABET[(i * 7) % 26]!, i % 11 === 0 ? '-' : ALPHABET[(i * 5 + 3) % 26]!);
    const set = [...x].filter((c) => c !== '-');
    expect(new Set(set).size).toBe(set.length);
  });
  it('unsinnige Zuordnungen aus Links werden bereinigt', () => {
    expect(parseMap('EEE')).toBe(`E${'-'.repeat(25)}`);
    expect(parseMap('<script>')).toHaveLength(26);
    expect(parseMap('z9-a'.repeat(20))).toBe(`Z--A${'-'.repeat(22)}`);
  });
  it('Tipps lösen jedes Rätsel schrittweise', () => {
    for (const n of [1, 7, 42]) {
      const r = subRiddle(n, 'de');
      let m = EMPTY_MAP;
      for (let i = 0; i < 26; i++) {
        const t = tip(r.cipher, m, r.alphabet, 'de');
        if (!t) break;
        expect(t.sure).toBe(true);
        m = assign(m, t.c, t.p);
      }
      expect(solved(r.cipher, m, r.alphabet)).toBe(true);
      expect(correctCount(r.cipher, m, r.alphabet)).toBe(letterList(r.cipher).length);
    }
  });
  it('ohne Lösung nur eine Vermutung', () => {
    expect(tip('XXXY', EMPTY_MAP, null, 'de')).toEqual({ c: 'X', p: 'E', sure: false });
    expect(tip('', EMPTY_MAP, null, 'de')).toBeNull();
  });
  it('erste Vermutung nach Häufigkeit setzt jeden Buchstaben eindeutig', () => {
    const r = subRiddle(1, 'de');
    const m = rankMap(r.cipher, 'de');
    const set = [...m].filter((c) => c !== '-');
    expect(set.length).toBe(letterList(r.cipher).length);
    expect(new Set(set).size).toBe(set.length);
    // Häufigkeit allein genügt nicht
    expect(solved(r.cipher, m, r.alphabet)).toBe(false);
  });
  it('Hinweise kommen aus dem Geheimtext', () => {
    const r = subRiddle(1, 'de');
    for (const h of hints(r.cipher)) expect(r.cipher).toContain(h.cipher);
    expect(hints(r.cipher).some((h) => h.kind === 'pair')).toBe(true);
    const st = { cipher: r.cipher, map: EMPTY_MAP, alphabet: r.alphabet, lang: 'de' as const, sel: '', note: '', hidden: false };
    expect(hintLines(de, st).join(' ')).toMatch(/Häufige Paare|Kurze Wörter/);
    expect(hintLines(de, { ...st, cipher: 'AB' }).length).toBeGreaterThan(0);
    expect(subMessage(de, st).text).toBe(STRINGS.de.sPick);
    expect(subMessage(de, { ...st, map: solutionMap(r.alphabet) }).text).toContain('Geknackt');
    expect(subMessage(de, { ...st, map: solutionMap(r.alphabet), hidden: true }).text).not.toContain('Geknackt');
    expect(subMessage(de, { ...st, sel: letterList(r.cipher)[0]!.item }).text).toContain('Gewählt');
  });
  it('Umbruch verliert keinen Buchstaben', () => {
    for (const cols of [12, 24, 40]) {
      const t = subRiddle(3, 'de').cipher;
      expect(wrapCells(t, cols).map((r) => t.slice(r.from, r.to)).join('').replace(/ /g, '')).toBe(t.replace(/ /g, ''));
    }
  });
});

describe('Grenzen', () => {
  it('der Text ohne E hat wirklich keines', () => {
    expect(prepareText(NO_E_TEXT).text).not.toContain('E');
    expect(lettersOnly(prepareText(NO_E_TEXT).text).length).toBeGreaterThan(300);
  });
  it('Ausschnitte sind reproduzierbar und Teile des Korpus', () => {
    for (const s of SOURCES)
      for (const n of LENGTHS) {
        const e = excerpt(s, n, 3, 5);
        expect(e).toBe(excerpt(s, n, 3, 5));
        expect(corpus(s)).toContain(e);
        expect(e.length).toBe(Math.min(n, corpus(s).length));
      }
  });
  it('Trefferquote wie von Hand nachgezählt', () => {
    const alone = (t: string) => {
      const e = count(t, 'E');
      return e > 0 && [...ALPHABET].every((c) => c === 'E' || count(t, c) < e);
    };
    for (const n of [10, 40, 160]) {
      let ok = 0;
      for (let i = 0; i < 200; i++) if (alone(excerpt('de', n, 2, i))) ok++;
      expect(hitRate('de', n, 2)).toBe(ok / 2);
    }
    expect(eWins('EEA')).toBe(true);
    expect(eWins('EEAA')).toBe(false);
    expect(eWins('')).toBe(false);
  });
  it('lange deutsche Texte treffen viel öfter als kurze, ohne E nie', () => {
    for (let seed = 1; seed <= 10; seed++) {
      expect(hitRate('de', 320, seed)).toBeGreaterThan(hitRate('de', 10, seed) + 30);
      expect(hitRate('ohne', 160, seed)).toBe(0);
    }
  });
  it('Meldung passt zum Ausschnitt', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const st = { source: 'de' as const, n: 20, seed, hidden: false };
      expect(limitMessage(de, st).tone === 'ok').toBe(eWins(excerpt('de', 20, seed)));
    }
  });
});

describe('Gegenmittel', () => {
  it('genau 100 Zahlen, jede genau einmal, E bekommt die meisten', () => {
    for (const l of LANGS) {
      const n = codeShares(l);
      expect(n.reduce((a, b) => a + b, 0)).toBe(CODES);
      expect(Math.min(...n)).toBeGreaterThanOrEqual(1);
      expect(n[4]).toBe(Math.max(...n));
      const all = homophoneTable(l).flat();
      expect(new Set(all).size).toBe(CODES);
    }
  });
  it('Verschlüsseln und Entschlüsseln', () => {
    const table = homophoneTable('de');
    const t = sample('de', 2);
    const codes = homophoneEncode(t, table, true);
    expect(homophoneDecode(codes, table)).toBe(words(t).join(' '));
    const flat = Math.max(...symbolShares(codes));
    expect(flat).toBeLessThan(Math.max(...shares(t)) / 2);
  });
  it('Ergebnisse je Gegenmittel', () => {
    const t = sample('de', 1);
    const at = (mode: 'keins' | 'homo' | 'leer' | 'beides') => counterResult({ text: t, lang: 'de', mode });
    expect(at('keins').shares[0]).toBeCloseTo(Math.max(...shares(t)), 8);
    expect(at('leer').cipher).not.toContain(' ');
    expect(at('leer').shares[0]).toBeCloseTo(at('keins').shares[0]!, 8);
    expect(at('homo').shares[0]!).toBeLessThan(at('keins').shares[0]! / 2);
    expect(at('homo').eCodes.length).toBe(codeShares('de')[4]);
    expect(at('beides').cipher).not.toContain('/');
    expect(at('keins').words3).toBeGreaterThan(0);
    expect(at('leer').words3).toBe(0);
  });
});

describe('Aufgaben', () => {
  it('1 bis 999: Lösung wird angenommen, Antworten eindeutig, Text passt', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(t, right.replace('.', ',')), `Aufgabe ${n} Komma`).toBe('ok');
      if (t.options) {
        for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `Aufgabe ${n} ${l}`).toBe(t.options.length);
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
      } else expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      for (const l of LANGS) {
        expect(t.question[l].length).toBeGreaterThan(10);
        expect(t.solution[l].length).toBeGreaterThan(5);
        expect(t.question[l] + t.solution[l]).not.toMatch(/undefined|NaN|\{/);
      }
    }
  });
  it('Zählaufgaben und Paare stimmen mit der unabhängigen Zählung', () => {
    for (let n = 1; n <= 999; n += 12) {
      const t = makeTask(n);
      for (const l of LANGS) {
        const c = /(?:Buchstabe|letter) ([A-Z]) /.exec(t.question[l])![1]!;
        expect(count(t.show![l], c), `Aufgabe ${n} ${l}`).toBe(t.answer);
      }
    }
    for (let n = 2; n <= 999; n += 12) {
      const t = makeTask(n);
      for (const l of LANGS) {
        const c = t.options![t.answer]![l];
        for (const other of ALPHABET) if (other !== c) expect(count(t.show![l], other), `Aufgabe ${n} ${l} ${other}`).toBeLessThan(count(t.show![l], c));
      }
    }
    for (let n = 7; n <= 999; n += 12) {
      const t = makeTask(n);
      for (const l of LANGS) {
        const [a, b] = pairList(t.show![l]);
        expect(a!.n, `Aufgabe ${n} ${l}`).toBeGreaterThan(b!.n);
        expect(t.options![t.answer]![l]).toBe(a!.item);
      }
    }
  });
  it('Rechenaufgaben von Hand', () => {
    for (let n = 3; n <= 999; n += 12) {
      const t = makeTask(n);
      const m = /(\d+) Buchstaben, [A-Z] kommt (\d+)-mal/.exec(t.question.de)!;
      expect(t.answer).toBeCloseTo((Number(m[2]) * 100) / Number(m[1]), 1);
    }
    for (let n = 9; n <= 999; n += 12) {
      const t = makeTask(n);
      const [e1, e2, c1, c2] = [...t.question.de.matchAll(/(\d+)-mal/g)].map((x) => Number(x[1])) as [number, number, number, number];
      expect(t.answer).toBeCloseTo((c1 - e1) ** 2 / e1 + (c2 - e2) ** 2 / e2, 2);
    }
    for (let n = 5; n <= 999; n += 12) {
      const t = makeTask(n);
      const c = /ist ([A-Z]) mit/.exec(t.question.de)![1]!;
      expect(caesar('E', t.answer)).toBe(c);
    }
  });
  it('Wortaufgaben: genau eine Antwort passt zum bekannten Buchstaben', () => {
    for (let n = 8; n <= 999; n += 12) {
      const t = makeTask(n);
      for (const l of LANGS) {
        const m = /(?:oft|contains) ([A-Z]{3}).*?: ([A-Z]) (?:bedeutet|means) ([A-Z])|(?:oft|contains) ([A-Z]{3}).*?that ([A-Z]) means ([A-Z])|steht oft ([A-Z]{3})\. Du weißt schon: ([A-Z]) bedeutet ([A-Z])/.exec(t.question[l])!;
        const [c, x, p] = m.filter(Boolean).slice(1) as [string, string, string];
        const at = c.indexOf(x);
        expect(t.options!.filter((o) => o[l][at] === p), `Aufgabe ${n} ${l}`).toHaveLength(1);
        expect(t.options![t.answer]![l][at]).toBe(p);
      }
    }
  });
  it('ungültige Eingaben', () => {
    const t = makeTask(1);
    for (const s of ['', 'abc', '-1', '1e3', '12345678']) expect(checkTask(t, s)).toBe('invalid');
    const q = makeTask(2);
    expect(checkTask(q, '0')).toBe('invalid');
    expect(checkTask(q, '9')).toBe('invalid');
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});

describe('Simulation', () => {
  it('Beispiele laden vollständig', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeTruthy();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
      }
    }
  });
  it('unsinnige Werte aus Links werden begrenzt', () => {
    const at = (key: string, raw: unknown) => sanitize(sim.params.find((q) => q.key === key)!, raw as never);
    expect(at('k', -5)).toBe(0);
    expect(at('n', 99999)).toBe(640);
    expect(at('sn', -1)).toBe(1);
    expect(at('rn', 1000)).toBe(RIDDLES);
    expect(at('qn', 5000)).toBe(999);
    expect(at('mode', 'x')).toBe('zaehlen');
    expect(at('gs', 'fr')).toBe('de');
    expect(Object.keys(defaultValues(sim.params))).toContain('m');
  });
  it('Texte: gleiche Schlüssel und Platzhalter in beiden Sprachen', () => {
    const holders = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort().join();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [k, v] of Object.entries(STRINGS.de)) expect(holders((STRINGS.en as Record<string, string>)[k]!), k).toBe(holders(v));
  });
  it('Einzahl und Mehrzahl', () => {
    expect(de.tr('nLetters', { n: 1 })).toBe('Gezählt: 1 Buchstabe');
    expect(de.tr('gSample', { n: 20 })).toBe('Ein Ausschnitt mit 20 Buchstaben');
  });
  it('Bilder: vorhandene Dateien und Einträge in der Bilderliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/haeufigkeitsanalyse/${file}`);
    for (const key of Object.values(TASK_TILE)) expect(key in IMAGES).toBe(true);
    expect(existsSync('src/assets/sims/haeufigkeitsanalyse/lupe.webp')).toBe(true);
  });
});
