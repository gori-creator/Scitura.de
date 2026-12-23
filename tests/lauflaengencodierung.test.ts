/** Kompression mit Lauflängen: Packen und Entpacken, Bits, Motive, Farbstufen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { COLORS, MOTIF_KEYS, MOTIFS, PAINTING_KEYS, PAINTINGS, readPicture, SHADE_KEYS, SHADES, SIDE, SMALL, writePicture } from '../src/simulations/informatik/lauflaengencodierung/motifs';
import { PRESETS } from '../src/simulations/informatik/lauflaengencodierung/presets';
import { byColumns, decode, depth, encode, encodeRows, LEVELS, longest, packedBits, packText, percent, plainBits, readText, reduce, shown, textRuns, unpackText, worst } from '../src/simulations/informatik/lauflaengencodierung/rle';
import { CHOICES, FULL, LOSS_BITS, lossMessage, lossRow, lossView } from '../src/simulations/informatik/lauflaengencodierung/scene-loss';
import { bestLength, K_MAX, motifMessage, motifPercent, motifRuns, motifView } from '../src/simulations/informatik/lauflaengencodierung/scene-motifs';
import { paintMessage, paintView, startOf } from '../src/simulations/informatik/lauflaengencodierung/scene-paint';
import { MAX_OUT, MAX_TEXT, textMessage, textView } from '../src/simulations/informatik/lauflaengencodierung/scene-text';
import { STRINGS } from '../src/simulations/informatik/lauflaengencodierung/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/lauflaengencodierung/tasks';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const nums = (s: string) => [...s].map(Number);
/** Alle Folgen aus 0 und 1 mit n Stellen. */
const every = (n: number): number[][] => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => (k >> i) & 1));
const paint = (name: keyof typeof PAINTINGS, end: 'neu' | 'weiter' = 'neu', step = 49, hidden = false) => ({ ...paintView(readPicture('', name), end, step), hidden });

describe('lauflaengencodierung: Läufe', () => {
  it('packt verlustfrei: Entpackt kommt immer dieselbe Folge heraus', () => {
    for (const d of every(8))
      for (const max of [2, 3, 8, Infinity]) {
        const runs = encode(d, max);
        expect(decode(runs)).toEqual(d);
        expect(runs.every((r) => r.n >= 1 && r.n <= max)).toBe(true);
        expect(decode(encodeRows(d, 4, max))).toEqual(d);
      }
    expect(encode([])).toEqual([]);
  });
  it('zählt einen Lauf mehr als Farbwechsel', () => {
    for (const d of every(7)) expect(encode(d)).toHaveLength(1 + d.filter((x, i) => i > 0 && x !== d[i - 1]).length);
  });
  it('teilt lange Läufe und beginnt am Zeilenende neu', () => {
    expect(encode(Array<number>(20).fill(1), 8).map((r) => r.n)).toEqual([8, 8, 4]);
    expect(encodeRows([1, 1, 1, 1], 2)).toEqual([
      { n: 2, v: 1 },
      { n: 2, v: 1 },
    ]);
    expect(encode([1, 1, 1, 1])).toHaveLength(1);
  });
  it('liest spaltenweise', () => {
    expect(byColumns([1, 2, 3, 4, 5, 6], 3)).toEqual([1, 4, 2, 5, 3, 6]);
    for (const m of MOTIF_KEYS) expect(byColumns(byColumns(MOTIFS[m], SIDE), SIDE)).toEqual(MOTIFS[m]);
  });
  it('rechnet Bits und Prozent', () => {
    expect([1, 2, 3, 4, 5, 8, 16, 256].map(depth)).toEqual([1, 1, 2, 2, 3, 3, 4, 8]);
    expect([1, 3, 4, 8].map(longest)).toEqual([2, 8, 16, 256]);
    expect(plainBits(49, 2)).toBe(98);
    expect(packedBits(7, 3, 2)).toBe(35);
    expect(percent(50, 200)).toBe(25);
  });
});

describe('lauflaengencodierung: Text', () => {
  it('packt mit und ohne die Zahl 1', () => {
    expect(packText('AAAABBBCCD', false)).toBe('4A3B2C1D');
    expect(packText('AAAABBBCCD', true)).toBe('4A3B2CD');
    expect(packText('ABBA', false)).toBe('1A2B1A');
    expect(packText('W'.repeat(12), false)).toBe('12W');
    expect(textRuns('')).toEqual([]);
  });
  it('entpackt genau das, was gepackt wurde', () => {
    for (const word of ['A', 'KAFFEE', 'AAAABBBCCD', 'ABABAB', 'Z'.repeat(24)])
      for (const skip of [false, true]) {
        const u = unpackText(packText(word, skip), MAX_OUT);
        expect(u.ok && u.text).toBe(word);
      }
    const small = unpackText('12w 3s', MAX_OUT);
    expect(small.ok && small.text).toBe('W'.repeat(12) + 'SSS');
  });
  it('erklärt fehlerhafte Eingaben', () => {
    const why = (s: string) => {
      const u = unpackText(s, MAX_OUT);
      return u.ok ? null : u.why;
    };
    expect(why('')).toBe('empty');
    expect(why('12')).toBe('end');
    expect(why('3A4')).toBe('end');
    expect(why('0A')).toBe('zero');
    expect(why('49A')).toBe('long');
    expect(why('48A')).toBeNull();
    for (const w of ['empty', 'end', 'zero', 'long']) for (const l of LANGS) expect(STRINGS[l]).toHaveProperty(`tErr_${w}`);
    expect(textMessage(de, { ...textView('entpacken', '', '3A4', false), hidden: false })).toEqual({ text: 'Nach der letzten Zahl fehlt ein Buchstabe.', tone: 'no' });
    expect(textMessage(de, { ...textView('packen', '123', '', false), hidden: false }).tone).toBe('no');
  });
  it('lässt nur Buchstaben zu und kürzt lange Texte', () => {
    expect(readText('ab 3-c!', MAX_TEXT)).toBe('ABC');
    expect(readText('x'.repeat(40), MAX_TEXT)).toHaveLength(MAX_TEXT);
  });
  it('meldet kürzer, länger und gleich lang', () => {
    const say = (word: string, skip = false) => textMessage(de, { ...textView('packen', word, '', skip), hidden: false });
    expect(say('AAAABBBCCD')).toEqual({ text: 'Kürzer: Aus 10 Zeichen werden 8, also 2 weniger.', tone: 'ok' });
    expect(say('KAFFEE')).toEqual({ text: 'Länger! Aus 6 Zeichen werden 8, also 2 mehr. Es gibt zu wenige gleiche Nachbarn.', tone: 'no' });
    expect(say('AABB').text).toBe('Gleich lang: 4 Zeichen vorher und nachher.');
    // Ohne die Zahl 1 wird ein Text nie länger
    for (const d of every(7)) expect(packText(d.map((x) => 'AB'[x]).join(''), true).length).toBeLessThanOrEqual(7);
    expect(textMessage(de, { ...textView('entpacken', '', '12W3S9W', false), hidden: false }).text).toBe('Entpackt: Aus 7 Zeichen werden wieder 24.');
  });
});

describe('lauflaengencodierung: Bild packen', () => {
  it('hat vollständige Vorlagen und liest eigene Bilder', () => {
    for (const k of PAINTING_KEYS) {
      expect(PAINTINGS[k]).toHaveLength(SMALL * SMALL);
      expect(readPicture('', k).every((x) => x >= 0 && x < COLORS)).toBe(true);
      expect(writePicture(readPicture('', k), k)).toBe('');
    }
    const own = readPicture('', 'leer');
    own[3] = 2;
    expect(readPicture(writePicture(own, 'leer'), 'leer')).toEqual(own);
    expect(readPicture('123', 'herz')).toEqual(nums(PAINTINGS.herz));
  });
  it('rechnet die Beispiele', () => {
    const size = (name: keyof typeof PAINTINGS) => [paint(name).runs.length, paint(name).plain, paint(name).packed];
    expect(size('flagge')).toEqual([7, 98, 35]);
    expect(size('herz')).toEqual([17, 49, 68]);
    expect(size('schach')).toEqual([49, 49, 196]);
    expect(size('leer')).toEqual([7, 49, 28]);
    expect(paint('leer', 'weiter').runs.map((r) => r.n)).toEqual([8, 8, 8, 8, 8, 8, 1]);
    // Weiterzählen braucht nie mehr Läufe, solange kein Lauf länger als 8 ist
    expect(paint('haus', 'weiter').runs.length).toBeLessThan(paint('haus').runs.length);
  });
  it('packt Schritt für Schritt und meldet das Ergebnis', () => {
    expect(paintMessage(de, paint('flagge', 'neu', 0)).tone).toBe('info');
    expect(paintMessage(de, paint('haus', 'neu', 5)).text).toBe('Lauf 5: 3-mal gelb hintereinander.');
    expect(startOf(paint('haus').runs, 4)).toBe(9);
    expect(paintMessage(de, paint('flagge'))).toEqual({ text: '7 Läufe: Aus 98 Bits werden 35 Bits. Übrig bleiben 36 %.', tone: 'ok' });
    expect(paintMessage(de, paint('herz'))).toEqual({ text: 'Größer als vorher! 17 Läufe brauchen 68 Bits statt 49 Bits, das sind 139 %.', tone: 'no' });
    expect(paintMessage(de, { ...paint('flagge'), plain: 35 }).tone).toBe('info');
    expect(paint('flagge', 'neu', 99).step).toBe(7);
    expect(paintMessage(de, paint('herz', 'neu', 49, true)).text).toContain('verdeckt');
  });
});

describe('lauflaengencodierung: Bilder vergleichen', () => {
  it('hat acht Motive in zwei Farben', () => {
    expect(MOTIF_KEYS).toHaveLength(8);
    for (const m of MOTIF_KEYS) {
      expect(MOTIFS[m]).toHaveLength(SIDE * SIDE);
      expect(MOTIFS[m].every((x) => x === 0 || x === 1)).toBe(true);
    }
  });
  it('zeigt: Bei gleich viel Schwarz entscheidet die Leserichtung', () => {
    const black = (m: 'quer' | 'laengs' | 'schach') => MOTIFS[m].filter(Boolean).length;
    expect([black('quer'), black('laengs'), black('schach')]).toEqual([128, 128, 128]);
    expect(motifRuns('laengs', 'zeilen', 4)).toHaveLength(128);
    expect(motifPercent('laengs', 'zeilen', 4)).toBe(250);
    expect(motifPercent('laengs', 'spalten', 4)).toBe(31.25);
    for (let k = 1; k <= K_MAX; k++) expect(motifPercent('quer', 'zeilen', k)).toBe(motifPercent('laengs', 'spalten', k));
  });
  it('findet die beste Zahl an Bits für die Länge', () => {
    for (const m of MOTIF_KEYS)
      for (const dir of ['zeilen', 'spalten'] as const) {
        const best = motifPercent(m, dir, bestLength(m, dir));
        for (let k = 1; k <= K_MAX; k++) expect(motifPercent(m, dir, k)).toBeGreaterThanOrEqual(best);
      }
    expect(bestLength('leer', 'zeilen')).toBe(8);
    expect(bestLength('haus', 'zeilen')).toBe(3);
    // Das Zufallsmuster wächst immer
    for (let k = 1; k <= K_MAX; k++) expect(motifPercent('rausch', 'zeilen', k)).toBeGreaterThan(100);
  });
  it('meldet kleiner, größer und gleich', () => {
    const say = (m: 'quer' | 'laengs' | 'leer', k: number) => motifMessage(de, { ...motifView(m, 'zeilen', k), hidden: false });
    expect(say('quer', 4)).toEqual({ text: '16 Läufe zu je 5 Bits sind 80 Bits statt 256. Übrig bleiben 31 %.', tone: 'ok' });
    expect(say('laengs', 4)).toEqual({ text: 'Größer als vorher! 128 Läufe zu je 5 Bits sind 640 Bits statt 256, also 250 %.', tone: 'no' });
    expect(say('leer', 1)).toEqual({ text: '128 Läufe zu je 2 Bits sind 256 Bits: genauso viel wie ungepackt.', tone: 'info' });
  });
});

describe('lauflaengencodierung: Farben verringern', () => {
  it('fasst benachbarte Stufen zusammen', () => {
    for (const n of CHOICES) {
      const groups = Array.from({ length: LEVELS }, (_, x) => reduce(x, n));
      expect(new Set(groups).size).toBe(n);
      expect([...groups].sort((a, b) => a - b)).toEqual(groups);
      const all = Array.from({ length: LEVELS }, (_, x) => x);
      expect(worst(all, n)).toBe((LEVELS / n - 1) / 2);
    }
    expect(shown(reduce(7, 16), 16)).toBe(7);
  });
  it('rechnet alle Zeilen der Tabelle nach', () => {
    expect(FULL).toBe(1024);
    for (const s of SHADE_KEYS) {
      expect(SHADES[s].every((x) => Number.isInteger(x) && x >= 0 && x < LEVELS)).toBe(true);
      const rows = CHOICES.map((n) => lossRow(s, n));
      for (const r of rows) {
        expect(r.c).toBe(Math.log2(r.n));
        expect(r.bits).toBe(r.runs * (LOSS_BITS + r.c));
        expect(r.percent).toBeCloseTo((100 * r.bits) / 1024, 10);
      }
      // Weniger Stufen geben nie mehr Läufe, aber immer größere Fehler
      for (let i = 1; i < rows.length; i++) {
        expect(rows[i]!.runs).toBeLessThanOrEqual(rows[i - 1]!.runs);
        expect(rows[i]!.worst).toBeGreaterThan(rows[i - 1]!.worst);
      }
    }
  });
  it('warnt beim Foto mit 16 Stufen und nennt sonst den Verlust', () => {
    const say = (shade: 'foto' | 'abend', n: 16 | 4) => lossMessage(de, { ...lossView(shade, n), hidden: false });
    expect(say('foto', 16)).toEqual({ text: 'Verlustfrei gepackt wird es größer: 122 %. Fast jedes Pixel ist anders als sein Nachbar.', tone: 'no' });
    expect(say('abend', 16).tone).toBe('ok');
    expect(say('foto', 4)).toEqual({ text: 'Mit 4 Stufen bleiben 41 %. Dafür weicht die Farbe um bis zu 1,5 Stufen ab, für immer.', tone: 'info' });
  });
});

describe('lauflaengencodierung: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const chosen = (t: (typeof tasks)[number]) => t.options![t.answer]!.de;
  const figure = (t: (typeof tasks)[number]) => t.figure!.map((f) => (typeof f === 'string' ? f : f.de));
  const first = (s: string, n = 0) => Number(s.match(/\d+/g)![n]);
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n} ${t.kind}`).toBe(4);
    }
  });
  it('rechnet Packen, Zählen und Entpacken nach', () => {
    for (const t of of(1)) expect(chosen(t)).toBe(packText(figure(t)[0]!, false));
    for (const t of of(2)) expect(t.answer).toBe(textRuns(figure(t)[0]!).length);
    for (const t of of(4)) {
      const u = unpackText(figure(t)[0]!, 99);
      expect(u.ok && u.text.length).toBe(t.answer);
    }
    for (const t of of(5)) expect(t.answer).toBe((100 * first(t.question.de, 1)) / first(t.question.de));
  });
  it('bietet genau eine beste Zeile mit gleich viel Schwarz an', () => {
    for (const t of of(6)) {
      const rows = t.options!.map((o) => o.de);
      for (const r of rows) expect([...r].filter((c) => c === 'S')).toHaveLength(6);
      const counts = rows.map((r) => textRuns(r).length);
      expect(counts.indexOf(Math.min(...counts))).toBe(t.answer);
      expect(new Set(counts).size).toBe(4);
    }
  });
  it('rechnet die schwereren Aufgaben nach', () => {
    for (const t of of(7)) expect(t.answer).toBe(first(t.question.de, 1) * (first(t.question.de, 2) + first(t.question.de, 3)));
    for (const t of of(8)) {
      const [, , max, pixels] = t.question.de.match(/\d+/g)!.map(Number);
      expect(max).toBe(2 ** first(t.question.de));
      expect(t.answer).toBe(encode(Array<number>(pixels!).fill(1), max).length);
    }
    for (const t of of(9)) {
      const [a, b, , cost] = t.question.de.match(/\d+/g)!.map(Number);
      expect(t.answer * cost!).toBeLessThan(a! * b!);
      expect((t.answer + 1) * cost!).toBeGreaterThanOrEqual(a! * b!);
    }
    for (const t of of(10)) expect(t.answer).toBe(first(t.question.de) * Math.log2(first(t.question.de, 2)));
    for (const t of of(11)) {
      const rows = figure(t).map((r) => r.replace(/ /g, ''));
      const columns = Array.from({ length: 6 }, (_, c) => rows.map((r) => r[c]).join('')).join('');
      expect(t.answer).toBe(textRuns(columns).length);
    }
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number | boolean>;
    expect(paint(get('flag').pm as 'flagge').runs).toHaveLength(7);
    expect(paint(get('heart').pm as 'herz').packed).toBeGreaterThan(49);
    expect(packText(String(get('word').tx), false).length).toBeGreaterThan(String(get('word').tx).length);
    const u = unpackText(String(get('unpack').tp), MAX_OUT);
    expect(u.ok && u.text).toBe('W'.repeat(12) + 'SSS' + 'W'.repeat(9));
    expect(get('house').mk).toBe(bestLength('haus', 'zeilen'));
    expect(lossRow('foto', 16).percent).toBeGreaterThan(100);
  });
});
