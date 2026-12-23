/** Huffman-Codierung: Baum bauen, Codes, Decodieren, Codelängen, LZW, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import {
  allowed,
  build,
  clash,
  countSymbols,
  decode,
  encode,
  entropy,
  finish,
  fixedCode,
  fixedLength,
  flip,
  fullTree,
  join,
  leaves,
  MAX_SYMBOLS,
  MAX_TEXT,
  readCodes,
  readings,
  readText,
  shortCode,
  someReadings,
  totalBits,
  totalCount,
  type Code,
  type Count,
} from '../src/simulations/informatik/huffman/huffman';
import { lzwPack, lzwUnpack, numberBits, startWords } from '../src/simulations/informatik/huffman/lzw';
import { PRESETS } from '../src/simulations/informatik/huffman/presets';
import { ALL_STEPS, buildMessage, buildView, tableRows } from '../src/simulations/informatik/huffman/scene-build';
import { codeMessage, codeView, damage, type CodeKind } from '../src/simulations/informatik/huffman/scene-code';
import { compareMessage, compareView, MAX_COUNT, PROFILES } from '../src/simulations/informatik/huffman/scene-compare';
import { lzwMessage, lzwView } from '../src/simulations/informatik/huffman/scene-lzw';
import { STRINGS } from '../src/simulations/informatik/huffman/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/huffman/tasks';
import { codeTree, height, symbolsOf } from '../src/simulations/informatik/huffman/tree';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const WORDS = ['ABRAKADABRA', 'MISSISSIPPI', 'ABCDABCD', 'AAAAAAAAAAABBBBBBCCCDDEF', 'ES_WAR_EINMAL_EIN_BAUM', 'ABCDEFGHIJKL', 'AB', 'A', 'AAA'];
const huff = (counts: readonly Count[]): Code => readCodes(fullTree(counts));
const bitsOf = (word: string): number => totalBits(countSymbols(word), huff(countSymbols(word)));
/** Kleinste Bitzahl über alle Folgen von Verbindungen (Probe ohne Huffman-Regel). */
function best(ns: readonly number[]): number {
  if (ns.length < 2) return 0;
  let least = Infinity;
  for (let i = 0; i < ns.length; i++)
    for (let j = i + 1; j < ns.length; j++) {
      const sum = ns[i]! + ns[j]!;
      least = Math.min(least, sum + best([...ns.filter((_, k) => k !== i && k !== j), sum]));
    }
  return least;
}

describe('huffman: Text und Häufigkeiten', () => {
  it('nimmt nur Buchstaben und Leerzeichen', () => {
    expect(readText('Es war 1mal!')).toBe('ES_WAR_MAL');
    expect(readText('x'.repeat(40))).toHaveLength(MAX_TEXT);
    expect(countSymbols('BANANE')).toEqual([
      { s: 'A', n: 2 },
      { s: 'B', n: 1 },
      { s: 'E', n: 1 },
      { s: 'N', n: 2 },
    ]);
  });
  it('erklärt leere Texte und zu viele Zeichen', () => {
    const say = (raw: string) => buildMessage(de, { ...buildView(raw, ''), selected: null, refused: null, hidden: false });
    expect(say('123')).toEqual({ text: 'Bitte einen Text mit Buchstaben eintragen.', tone: 'no' });
    expect(say('ABCDEFGHIJKLM').text).toContain(`mehr als ${MAX_SYMBOLS} verschiedene`);
    expect(buildView('ABCDEFGHIJKL', '').error).toBeNull();
  });
});

describe('huffman: Baum bauen', () => {
  it('sortiert die Warteschlange und stellt neue Bäume hinter gleich große', () => {
    const start = leaves(countSymbols('ABRAKADABRA'));
    expect(start.map((x) => x.s).join('')).toBe('DKBRA');
    const next = join(start, start[0]!.id, start[1]!.id, 5);
    expect(next.map((x) => x.s ?? x.n)).toEqual(['B', 'R', 2, 'A']);
    expect(next.map((x) => x.n)).toEqual([2, 2, 2, 5]);
  });
  it('erlaubt bei Gleichstand jede richtige Wahl, sonst nur die zwei kleinsten', () => {
    const q = leaves(countSymbols('ABRAKADABRA'));
    const id = (s: string) => q.find((x) => x.s === s)!.id;
    expect(allowed(q, id('D'), id('K'))).toBe(true);
    expect(allowed(q, id('K'), id('D'))).toBe(true);
    expect(allowed(q, id('D'), id('B'))).toBe(false);
    expect(allowed(q, id('D'), id('D'))).toBe(false);
    const all = leaves(countSymbols('ABCD'));
    for (const a of all) for (const b of all) expect(allowed(all, a.id, b.id)).toBe(a !== b);
  });
  it('gibt bei jeder erlaubten Wahl gleich viele Bits', () => {
    const counts = countSymbols('ABRAKADABRA');
    const seen = new Set<string>();
    const walk = (steps: string): void => {
      const s = build(counts, steps);
      if (s.queue.length === 1) {
        const code = readCodes(s.queue[0]!);
        seen.add([...code].join());
        expect(totalBits(counts, code)).toBe(23);
        return;
      }
      for (const a of s.queue) for (const b of s.queue) if (a.id < b.id && allowed(s.queue, a.id, b.id)) walk(steps + a.id.toString(36) + b.id.toString(36));
    };
    walk('');
    expect(seen.size).toBeGreaterThan(1);
  });
  it('findet immer die kleinste Bitzahl', () => {
    for (const ns of [
      [5, 2, 2, 1, 1],
      [1, 1, 1, 1, 1],
      [9, 4, 3, 2, 1],
      [3, 3, 2, 2, 2],
      [20, 1, 1, 1],
      [1, 2, 3, 5, 8],
    ]) {
      const counts = ns.map((n, i) => ({ s: 'ABCDE'[i]!, n }));
      expect(totalBits(counts, huff(counts))).toBe(best(ns));
    }
  });
  it('bricht bei ungültigen Schritten im Link ab', () => {
    const counts = countSymbols('ABRAKADABRA');
    expect(build(counts, '04').done).toBe(0);
    expect(build(counts, 'zz').done).toBe(0);
    expect(build(counts, '23').done).toBe(1);
    expect(build(counts, '2314x').steps).toBe('2314');
    expect(finish(counts, '', 1)).toBe('23');
    expect(buildView('ABRAKADABRA', ALL_STEPS).done).toBe(4);
  });
  it('rechnet die Beispiele', () => {
    const v = (w: string) => buildView(w, ALL_STEPS);
    expect([v('ABRAKADABRA').bits, v('ABRAKADABRA').fixed]).toEqual([23, 33]);
    expect([v('MISSISSIPPI').bits, v('MISSISSIPPI').fixed]).toEqual([21, 22]);
    expect([v('ABCDABCD').bits, v('ABCDABCD').fixed]).toEqual([16, 16]);
    expect(v('ABRAKADABRA').mean).toBeCloseTo(2.09, 2);
  });
  it('meldet jeden Schritt', () => {
    const say = (raw: string, steps: string, more = {}) => buildMessage(de, { ...buildView(raw, steps), selected: null, refused: null, hidden: false, ...more });
    expect(say('ABRAKADABRA', '').text).toBe('5 Bäume warten. Tippe die zwei mit den kleinsten Zahlen an.');
    expect(say('ABRAKADABRA', '23').text).toBe('Schritt 1: 1 + 1 = 2. Noch 4 Bäume.');
    expect(say('ABRAKADABRA', '', { selected: 0 }).text).toContain('Baum mit 5 ausgewählt');
    expect(say('ABRAKADABRA', '', { refused: [1, 5] }).tone).toBe('no');
    expect(say('ABRAKADABRA', '*')).toEqual({ text: 'Fertig: 23 statt 33 Bits, also 10 Bits gespart. Im Mittel 2,09 Bits je Zeichen.', tone: 'ok' });
    expect(say('MISSISSIPPI', '*').text).toContain('also 1 Bit gespart');
    expect(say('ABCDABCD', '*').tone).toBe('info');
    expect(say('AAA', '').text).toContain('Nur ein einziges Zeichen');
    expect(say('ABRAKADABRA', '*', { hidden: true }).text).toContain('verdeckt');
  });
  it('stellt häufige Zeichen in der Tabelle nach vorn', () => {
    expect(tableRows(countSymbols('ABRAKADABRA'), null).map((r) => r.s)).toEqual(['A', 'B', 'R', 'D', 'K']);
  });
});

describe('huffman: Codes und Decodieren', () => {
  it('ist präfixfrei und verlustfrei', () => {
    for (const w of WORDS) {
      const counts = countSymbols(w);
      for (const code of [huff(counts), fixedCode(counts)]) {
        expect(clash(code)).toBeNull();
        const bits = encode(w, code);
        expect(decode(bits, code)).toMatchObject({ text: w, rest: '' });
        expect(readings(bits, code)).toBe(1);
      }
      expect(bitsOf(w)).toBeLessThanOrEqual(w.length * fixedLength(counts.length));
    }
  });
  it('kennt die feste Länge', () => {
    expect([1, 2, 3, 4, 5, 8, 9, 26, 32, 33].map(fixedLength)).toEqual([1, 1, 2, 2, 3, 3, 4, 5, 5, 6]);
  });
  it('zeigt: Zu kurze Codes sind mehrdeutig', () => {
    const code = shortCode(countSymbols('ABRAKADABRA'));
    expect(Object.fromEntries(code)).toEqual({ A: '0', B: '1', R: '00', D: '01', K: '10' });
    const bits = encode('ABRAKADABRA', code);
    expect(bits).toHaveLength(15);
    expect(clash(code)).not.toBeNull();
    const all = someReadings(bits, code, 5000);
    expect(all).toHaveLength(readings(bits, code));
    expect(all).toContain('ABRAKADABRA');
    expect(new Set(all).size).toBe(all.length);
    for (const t of all.slice(0, 50)) expect(encode(t, code)).toBe(bits);
    expect(clash(shortCode(countSymbols('ABAB')))).toBeNull();
  });
  it('zeichnet jeden Code als Baum', () => {
    for (const w of WORDS) {
      const code = huff(countSymbols(w));
      const tree = codeTree(code);
      expect(symbolsOf(tree).sort()).toEqual([...code.keys()].sort());
      expect(height(tree)).toBe(Math.max(...[...code.values()].map((c) => c.length)));
    }
  });
  it('kippt genau ein Bit und zählt die falschen Stellen', () => {
    expect(flip('0110', 1)).toBe('1110');
    expect(flip('0110', 4)).toBe('0111');
    expect(flip('0110', 0)).toBe('0110');
    expect(flip('0110', 5)).toBe('0110');
    const view = (at: number, kind: CodeKind = 'huffman', read = 999) => codeView('ABRAKADABRA', kind, at, read);
    expect(damage(view(0))).toBe(0);
    expect(damage(view(5))).toBe(2);
    // Feste Länge: Ein gekipptes Bit trifft höchstens ein Zeichen oder ergibt gar keines
    for (let i = 1; i <= 33; i++) {
      const s = view(i, 'fest');
      if (s.out.text.length === 11) expect(damage(s)).toBe(1);
    }
    expect(view(3, 'kurz').flipAt).toBe(0);
    expect(view(99).flipAt).toBe(0);
  });
  it('meldet Weg, Blatt, Ende und Fehler', () => {
    const say = (raw: string, kind: CodeKind, at: number, read: number) => codeMessage(de, { ...codeView(raw, kind, at, read), hidden: false });
    expect(say('ABRAKADABRA', 'huffman', 0, 0).text).toBe('11 Zeichen, 23 Bits, keine Lücken. Lies am Baum entlang.');
    expect(say('ABRAKADABRA', 'huffman', 0, 1).text).toContain('das Zeichen ist A');
    expect(say('ABRAKADABRA', 'huffman', 0, 3).text).toBe('Bit 3 gelesen. Weg bisher: 11. Noch kein Blatt erreicht.');
    expect(say('ABRAKADABRA', 'huffman', 0, 999)).toMatchObject({ tone: 'ok' });
    expect(say('A', 'huffman', 0, 999).text).toBe('Das eine Zeichen ist wieder da. Es war 1 Bit.');
    expect(say('ABRAKADABRA', 'huffman', 5, 999)).toEqual({ text: 'Bit 5 ist gekippt: 2 Stellen im Text sind falsch.', tone: 'no' });
    expect(say('ABRAKADABRA', 'kurz', 0, 0).text).toContain('987 Texte passen');
    expect(say('ABAB', 'kurz', 0, 0).tone).toBe('info');
  });
});

describe('huffman: Vergleich', () => {
  it('liegt zwischen unterer Grenze und fester Länge', () => {
    for (const values of [...Object.values(PROFILES), [1, 1, 1, 0, 0, 0], [40, 40, 1, 1, 1, 1], [7, 0, 0, 3, 0, 5]]) {
      const s = compareView(values);
      expect(s.mean).toBeGreaterThanOrEqual(s.bound - 1e-9);
      expect(s.mean).toBeLessThan(s.bound + 1);
      expect(s.mean).toBeLessThanOrEqual(s.fixed);
      expect(values.every((n) => n <= MAX_COUNT)).toBe(true);
    }
  });
  it('trifft bei Halbierungen genau die Grenze', () => {
    const s = compareView(PROFILES.halb);
    expect(s.mean).toBeCloseTo(s.bound, 10);
    expect(s.mean).toBe(62 / 32);
    const five = [8, 4, 2, 1, 1].map((n, i) => ({ s: 'ABCDE'[i]!, n }));
    expect([...huff(five).values()].map((c) => c.length)).toEqual([1, 2, 3, 4, 4]);
    expect(totalBits(five, huff(five)) / totalCount(five)).toBe(1.875);
    expect(entropy(five)).toBeCloseTo(1.875, 10);
  });
  it('meldet sparen, nichts, ein Zeichen und keines', () => {
    const say = (v: readonly number[]) => compareMessage(de, { ...compareView(v), hidden: false });
    expect(say(PROFILES.schief)).toEqual({ text: 'Huffman braucht im Mittel 1,38 statt 3 Bits je Zeichen, das sind 54 % weniger.', tone: 'ok' });
    expect(say(PROFILES.gleich).tone).toBe('info');
    expect(say([0, 5, 0, 0, 0, 0]).text).toContain('nur ein Zeichen');
    expect(say([0, 0, 0, 0, 0, 0]).tone).toBe('no');
  });
});

describe('huffman: LZW', () => {
  it('packt von Hand nachgerechnet', () => {
    const steps = lzwPack('ABABABAB');
    expect(steps.map((s) => s.out)).toEqual([1, 2, 3, 5, 2]);
    expect(steps.map((s) => s.add)).toEqual(['AB', 'BA', 'ABA', 'ABAB', null]);
    expect(numberBits(steps)).toBe(3);
  });
  it('entpackt ohne mitgeschicktes Wörterbuch', () => {
    for (const w of [...WORDS, 'BLABLABLABLABLA', 'AAAAAAAAAAAAAAAAAAAAAAAA', 'ABABABAB'])
      expect(
        lzwUnpack(
          lzwPack(w).map((s) => s.out),
          startWords(w),
        ),
      ).toBe(w);
  });
  it('meldet kleiner und größer', () => {
    const say = (raw: string, done: number) => lzwMessage(de, { ...lzwView(raw, done), hidden: false });
    expect(say('BLABLABLABLABLA', 0).text).toContain('nur 3 Zeichen');
    expect(say('ABABABAB', 3).text).toBe('Längstes bekanntes Stück: AB, also Nummer 3. Neu im Wörterbuch: 5 = ABA.');
    expect(say('BLABLABLABLABLA', 99)).toEqual({ text: 'Fertig: 8 Nummern zu je 3 Bits sind 24 Bits statt 30.', tone: 'ok' });
    expect(say('ZWEIFACH', 99).tone).toBe('no');
    expect(say('A', 99).tone).toBe('info');
  });
});

describe('huffman: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const line = (t: (typeof tasks)[number], i = 0) => {
    const f = t.figure![i]!;
    return typeof f === 'string' ? f : f.de;
  };
  const chosen = (t: (typeof tasks)[number]) => t.options![t.answer]!.de;
  const counts = (t: (typeof tasks)[number]): Count[] =>
    line(t)
      .split(/ {3}/)
      .map((x) => ({ s: x[0]!, n: Number(x.slice(2)) }));
  const code = (t: (typeof tasks)[number]): Code =>
    new Map(
      line(t)
        .split(/ {2}/)
        .map((x) => x.split('=') as [string, string]),
    );
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
    }
  });
  it('rechnet Zählen, ersten Schritt und feste Länge nach', () => {
    for (const t of of(1)) expect(t.answer).toBe([...line(t)].filter((c) => c === t.question.de.match(/kommt (\w) /)![1]).length);
    for (const t of of(2)) {
      const [a, b] = counts(t)
        .map((c) => c.n)
        .sort((x, y) => x - y);
      expect(t.answer).toBe(a! + b!);
    }
    for (const t of of(6)) expect(t.answer).toBe(Math.ceil(Math.log2(Number(t.question.de.match(/\d+/)![0]))));
  });
  it('rechnet Codieren und Decodieren nach', () => {
    for (const t of of(4)) {
      expect(clash(code(t))).toBeNull();
      expect(chosen(t)).toBe(encode(t.question.de.match(/Wort (\w+)/)![1]!, code(t)));
    }
    for (const t of of(5)) {
      const bits = t.question.de.match(/[01]+/)![0];
      for (const [i, o] of t.options!.entries()) expect(encode(o.de, code(t)) === bits).toBe(i === t.answer);
    }
  });
  it('rechnet Bitzahlen und Ersparnis nach', () => {
    for (const t of of(7)) expect(t.answer).toBe(best(counts(t).map((c) => c.n)));
    for (const t of of(8)) {
      const rows = t.figure!.map((_, i) => line(t, i).match(/(\d+)-mal, Code (\d+)/)!);
      expect(rows.reduce((s, r) => s + Number(r[1]), 0)).toBe(100);
      expect(t.answer).toBe(rows.reduce((s, r) => s + Number(r[1]) * r[2]!.length, 0));
      expect(t.answer).toBe(best(rows.map((r) => Number(r[1]))));
    }
    for (const t of of(10)) {
      const c = counts(t);
      expect(t.answer).toBe(totalCount(c) * 2 - best(c.map((x) => x.n)));
      expect(t.answer).toBeGreaterThan(0);
    }
  });
  it('hat genau einen präfixfreien Code und richtige LZW-Zahlen', () => {
    for (const t of of(9)) for (const [i, o] of t.options!.entries()) expect(clash(new Map(o.de.split(', ').map((c, k) => [String(k), c]))) === null, o.de).toBe(i === t.answer);
    for (const t of of(11)) expect(t.answer).toBe(lzwPack(line(t)).length);
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number>;
    expect(buildView(String(get('done').tx), String(get('done').bm)).bits).toBe(23);
    expect(buildView(String(get('even').tx), '*').bits).toBe(buildView(String(get('even').tx), '*').fixed);
    for (const id of ['half', 'skew', 'same']) expect([1, 2, 3, 4, 5, 6].map((i) => get(id)[`v${i}`])).toEqual([...PROFILES[get(id).vp as keyof typeof PROFILES]]);
    const s = lzwView(String(get('lzwBad').lx), 999);
    expect(s.steps.length * s.each).toBeGreaterThan(s.plain);
  });
});
