/** Prüfziffern: EAN-13, ISBN-10, Fehlererkennung, Strichcode, QR-Code, Aufgaben. */
import qrcode from 'qrcode-generator';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { barcode, decode, FIRST, patternAt, pieces, readPattern, setAt, SETS } from '../src/simulations/informatik/pruefziffern/barcode';
import { BODY, change, check8, checkDigit, complete, digitText, isValid, MODULUS, numberText, readBody, singleErrors, sumOf, swap, swapErrors, valuesAt, weight, type Kind } from '../src/simulations/informatik/pruefziffern/check';
import { PRESETS } from '../src/simulations/informatik/pruefziffern/presets';
import { areaOf, buildQr, cleanText, codewords, correction, damage, DATA_WORDS, LEVELS, MAX_TEXT, patchCells, PATCHES, readPatches, REPAIR, SIZE, WORDS_TOTAL, writePatches } from '../src/simulations/informatik/pruefziffern/qr';
import { barsMessage, barsView, toggleBit, widths } from '../src/simulations/informatik/pruefziffern/scene-bars';
import { digitMessage, digitView, fullNumber, modLine, sumLine, target } from '../src/simulations/informatik/pruefziffern/scene-digit';
import { changeLine, errorMessage, errorView, hiddenError, readTyped, swappedAt, tapDigit, writeTyped } from '../src/simulations/informatik/pruefziffern/scene-error';
import { nextPatch, qrMessage, qrView } from '../src/simulations/informatik/pruefziffern/scene-qr';
import { STRINGS } from '../src/simulations/informatik/pruefziffern/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/pruefziffern/tasks';

const LANGS = ['de', 'en'] as const;
const KINDS: readonly Kind[] = ['ean', 'isbn'];
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const nums = (s: string) => [...s].map(Number);
const EXAMPLE = nums('401234567890');
/** Viele verschiedene Nummern, immer dieselben. */
const many = (kind: Kind): number[][] => Array.from({ length: 60 }, (_, k) => Array.from({ length: BODY[kind] }, (_, i) => (k * 7 + i * i * 3 + ((k * i) % 11)) % 10));

describe('pruefziffern: Prüfziffer', () => {
  it('rechnet bekannte Nummern richtig', () => {
    expect(sumOf('ean', EXAMPLE)).toBe(89);
    expect(checkDigit('ean', EXAMPLE)).toBe(1);
    expect(checkDigit('ean', nums('978316148410'))).toBe(0);
    expect(digitText(checkDigit('isbn', nums('316148410')))).toBe('X');
    expect(check8(nums('9638507'))).toBe(4);
  });
  it('ergänzt immer zu einem Vielfachen', () => {
    for (const kind of KINDS)
      for (const body of many(kind)) {
        const all = complete(kind, body);
        expect(isValid(kind, all)).toBe(true);
        // Genau eine Prüfziffer passt
        const fits = Array.from({ length: valuesAt(kind, body.length) }, (_, d) => [...body, d]).filter((x) => isValid(kind, x));
        expect(fits).toHaveLength(1);
      }
  });
  it('liest Eingaben mit Strichen, Leerzeichen und zu wenigen Ziffern', () => {
    expect(readBody('ean', '4 012345 67890')).toEqual(EXAMPLE);
    expect(readBody('isbn', '3-16-148410-X')).toEqual(nums('316148410'));
    expect(readBody('ean', '')).toEqual(Array(12).fill(0));
    expect(readBody('isbn', '12')).toEqual(nums('120000000'));
  });
  it('gibt zu jeder Wahl die passende Rückmeldung', () => {
    const say = (kind: Kind, body: number[], guess: number, hidden = false) => digitMessage(de, { ...digitView(kind, body, guess), hidden });
    expect(say('ean', EXAMPLE, -1).text).toContain('Die Summe ist 89');
    expect(say('ean', EXAMPLE, 3)).toEqual({ text: '89 + 3 = 92. Das ist kein Vielfaches von 10. Versuch es noch einmal.', tone: 'no' });
    expect(say('ean', EXAMPLE, 1).text).toBe('Richtig: 89 + 1 = 90, ein Vielfaches von 10.');
    expect(say('ean', nums('978316148410'), 0).text).toContain('schon ein Vielfaches');
    expect(say('isbn', nums('316148410'), 10).text).toContain('schreibt man X');
    // Verdeckt darf weder Farbe noch Text verraten, ob die Wahl stimmt
    for (const g of [1, 3]) expect(say('ean', EXAMPLE, g, true).tone).toBe('info');
    expect(say('ean', EXAMPLE, 1, true).text.replace('1', '3')).toBe(say('ean', EXAMPLE, 3, true).text);
  });
  it('schreibt Rechnung und vollständige Nummer', () => {
    const s = digitView('ean', EXAMPLE, 1);
    expect(sumLine(s)).toBe('89 + 1 = 90 = 9 · 10');
    expect(target(s)).toBe(90);
    expect(modLine(s)).toBe('89 mod 10 = 9, 10 − 9 = 1');
    expect(modLine(digitView('ean', nums('978316148410'), 0))).toBe('100 mod 10 = 0');
    expect(modLine(digitView('isbn', nums('316148410'), 10))).toBe('177 mod 11 = 1, 11 − 1 = 10');
    expect(fullNumber(s)).toBe('4012345678901');
    expect(fullNumber(digitView('isbn', nums('316148410'), -1))).toBe('316148410X');
  });
});

describe('pruefziffern: Tippfehler', () => {
  it('bemerkt jede einzelne falsche Ziffer', () => {
    for (const kind of KINDS)
      for (const body of many(kind)) {
        const t = singleErrors(kind, complete(kind, body));
        expect(t.found).toBe(t.all);
        expect(t.all).toBe(kind === 'ean' ? 117 : 91);
      }
  });
  it('übersieht beim Strichcode genau die Nachbarn mit Unterschied 5', () => {
    for (const body of many('ean')) {
      const all = complete('ean', body);
      let missed = 0;
      for (let i = 0; i < 12; i++) {
        const diff = Math.abs(all[i]! - all[i + 1]!);
        if (diff === 5) missed++;
        if (diff) expect(isValid('ean', swap('ean', all, i)!)).toBe(diff === 5);
      }
      const t = swapErrors('ean', all);
      expect(t.all - t.found).toBe(missed);
    }
  });
  it('bemerkt bei der ISBN-10 jeden Tausch von Nachbarn', () => {
    for (const body of many('isbn')) {
      const t = swapErrors('isbn', complete('isbn', body));
      expect(t.found).toBe(t.all);
    }
  });
  it('lässt das X nur an letzter Stelle zu', () => {
    const all = complete('isbn', nums('316148410'));
    expect(swap('isbn', all, 8)).toBeNull();
    expect(tapDigit({ kind: 'isbn', typed: all, how: 'tauschen' }, 9)).toBeNull();
    expect(change('isbn', all, 9)[9]).toBe(0);
    expect(change('isbn', nums('3161484109'), 9)[9]).toBe(10);
    expect(change('isbn', nums('9161484100'), 0)[0]).toBe(0);
  });
  it('findet zu jeder Nummer einen Fehler, den niemand bemerkt', () => {
    for (const kind of KINDS)
      for (const body of [...many(kind), Array(BODY[kind]).fill(0) as number[]]) {
        const right = complete(kind, body);
        const typed = hiddenError(kind, right);
        expect(numberText(typed)).not.toBe(numberText(right));
        expect(isValid(kind, typed)).toBe(true);
        expect(typed.slice(0, -1).every((d) => d < 10)).toBe(true);
        expect(errorView(kind, right, numberText(typed), 'aendern').wrong).toHaveLength(2);
      }
  });
  it('liest und schreibt getippte Nummern', () => {
    const right = complete('isbn', nums('316148410'));
    expect(writeTyped(right, right)).toBe('');
    expect(readTyped('', right, 'isbn')).toEqual(right);
    expect(readTyped('X161484100', right, 'isbn')).toEqual(right);
    expect(readTyped('361148410X', right, 'isbn')).toEqual([...nums('361148410'), 10]);
    expect(readTyped('40123456789', complete('ean', EXAMPLE), 'ean')).toEqual(complete('ean', EXAMPLE));
  });
  it('zeigt, woher die Änderung der Summe kommt', () => {
    const right = complete('ean', nums('400161234567'));
    const line = (typed: number[]) => changeLine(errorView('ean', right, numberText(typed), 'aendern'));
    expect(line(swap('ean', right, 3)!)).toBe('(6 − 1) · 3 + (1 − 6) · 1 = 10');
    expect(line(change('ean', right, 0))).toBe('(5 − 4) · 1 = 1');
    expect(line(change('ean', complete('ean', nums('900000000000')), 0))).not.toContain('-');
    expect(line(right)).toBe('');
  });
  it('meldet den Fehler, ohne die Stelle zu verraten, und erklärt den unbemerkten Tausch', () => {
    const right = complete('ean', nums('400161234567'));
    const view = (raw: string) => ({ ...errorView('ean', right, raw, 'tauschen'), hidden: false });
    expect(errorMessage(de, view('')).tone).toBe('info');
    const missed = view(numberText(swap('ean', right, 3)!));
    expect(swappedAt(missed)).toBe(3);
    expect(errorMessage(de, missed)).toEqual({ text: `Nicht bemerkt! 1 und 6 unterscheiden sich um 5. Die Summe ${missed.sum} ist wieder ein Vielfaches von 10.`, tone: 'no' });
    const found = view(numberText(change('ean', right, 2)));
    expect(errorMessage(de, found).tone).toBe('ok');
    expect(errorMessage(de, found).text).toContain('verrät die Prüfziffer nicht');
    expect(errorMessage(de, { ...found, hidden: true }).tone).toBe('info');
  });
});

describe('pruefziffern: Strichcode', () => {
  it('hat die genormten Muster', () => {
    expect(SETS.A[0]).toBe('0001101');
    expect(SETS.B[0]).toBe('0100111');
    expect(SETS.C[0]).toBe('1110010');
    expect(SETS.A[9]).toBe('0001011');
    expect(FIRST[4]).toBe('ABAABB');
    const all = (['A', 'B', 'C'] as const).flatMap((s) => [...SETS[s]]);
    expect(new Set(all).size).toBe(30);
    for (const s of ['A', 'B', 'C'] as const)
      for (const bits of SETS[s]) {
        const dark = [...bits].filter((b) => b === '1').length;
        expect(dark % 2).toBe(s === 'A' ? 1 : 0);
        expect(bits.startsWith('0')).toBe(s !== 'C');
        expect(widths(bits).split('-')).toHaveLength(4);
      }
  });
  it('baut 95 Streifen und liest sie wieder', () => {
    for (const body of many('ean')) {
      const all = complete('ean', body);
      const code = barcode(all);
      expect(code).toHaveLength(95);
      expect(decode(code)).toEqual(all);
    }
    expect(pieces(EXAMPLE.concat(1)).map((p) => p.start)).toEqual([0, 3, 10, 17, 24, 31, 38, 45, 50, 57, 64, 71, 78, 85, 92]);
    expect(decode('1'.repeat(95))).toBeNull();
    expect(decode('101')).toBeNull();
  });
  it('gibt der ersten Ziffer keine eigenen Streifen', () => {
    const all = complete('ean', EXAMPLE);
    expect(setAt(all, 0)).toBeNull();
    expect(patternAt(all, 0)).toBe('');
    expect(barsMessage(de, { ...barsView(EXAMPLE, 0, ''), hidden: false }).text).toBe('Die 4 hat keine eigenen Striche. Das Lesegerät erkennt sie an der Reihenfolge ABAABB.');
  });
  it('bemerkt jeden einzelnen falschen Streifen oder liest eine andere Ziffer', () => {
    let silent = 0;
    for (const s of ['A', 'B', 'C'] as const)
      SETS[s].forEach((bits, d) => {
        for (let k = 0; k < 7; k++) {
          const other = readPattern(toggleBit(bits, k));
          if (other) silent++;
          expect(other?.digit === d && other.set === s).toBe(false);
          // Bleibt der Satz gleich, ist es nie nur ein Streifen Unterschied
          if (other) expect(other.set).not.toBe(s);
        }
      });
    expect(silent).toBeGreaterThan(0);
  });
  it('nimmt nur gültige Muster und Stellen aus dem Link', () => {
    const s = barsView(EXAMPLE, 1, '');
    expect(barsView(EXAMPLE, 1, '01x').bits).toBe(s.original);
    expect(barsView(EXAMPLE, 77, '').index).toBe(1);
    expect(barsMessage(de, { ...s, bits: '1111111', hidden: false }).text).toContain('zu keiner Ziffer');
    expect(barsMessage(de, { ...s, bits: SETS.A[7]!, hidden: false }).text).toContain('liest das Lesegerät 7 aus Satz A statt 0');
  });
});

describe('pruefziffern: QR-Code', () => {
  /** Vergleich mit der Bibliothek; sie wählt die Maske selbst, wir nehmen immer Maske 0. */
  it('stimmt Feld für Feld mit qrcode-generator überein, wenn dort Maske 0 gewählt wird', () => {
    for (const level of LEVELS) {
      let same = 0;
      for (let k = 0; k < 80; k++) {
        const word = `Ab${k * 37}`;
        const q = qrcode(1, level);
        q.addData(word, 'Byte');
        q.make();
        const mine = buildQr(word, level).dark;
        if (mine.every((d, i) => d === q.isDark(Math.floor(i / SIZE), i % SIZE))) same++;
      }
      expect(same, level).toBeGreaterThan(0);
    }
  });
  it('rechnet die Korrektur wie im bekannten Beispiel', () => {
    // Version 1-M, „HELLO WORLD“
    expect(correction([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17], 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });
  it('füllt immer genau 26 Codewörter zu 8 Feldern', () => {
    for (const level of LEVELS)
      for (const t of ['', 'a', 'Schule', 'ABCDEFG']) {
        expect(codewords(t, level)).toHaveLength(WORDS_TOTAL);
        const code = buildQr(t, level);
        for (let w = 0; w < WORDS_TOTAL; w++) expect(code.word.filter((x) => x === w)).toHaveLength(8);
        expect(code.word.filter((x) => x >= WORDS_TOTAL)).toHaveLength(0);
        expect(code.word.filter((_, i) => areaOf(code, i) === 'data')).toHaveLength(8 * DATA_WORDS[level]);
      }
  });
  it('korrigiert höchstens halb so viele Codewörter, wie zusätzlich da sind', () => {
    for (const level of LEVELS) expect(REPAIR[level] * 2).toBeLessThanOrEqual(WORDS_TOTAL - DATA_WORDS[level]);
    expect(LEVELS.map((l) => REPAIR[l])).toEqual([2, 4, 6, 8]);
  });
  it('zählt nur Felder, die vorher hell waren', () => {
    const code = buildQr('Schule', 'M');
    for (let n = 0; n < PATCHES * PATCHES; n++) {
      const d = damage(code, [n]);
      const light = patchCells(n).filter((i) => !code.dark[i]);
      expect(d.words).toEqual([...new Set(light.map((i) => code.word[i]!).filter((w) => w >= 0))].sort((a, b) => a - b));
      expect(d.readable).toBe(!d.finder && d.words.length <= 4);
    }
    expect(damage(code, [])).toMatchObject({ words: [], finder: false, readable: true });
    expect(damage(code, [0]).finder).toBe(true);
  });
  it('schreibt Flecken kurz in den Link', () => {
    expect(readPatches(writePatches([0, 24, 48]))).toEqual([0, 24, 48]);
    expect(readPatches('AA!z')).toEqual([0]);
    let list: number[] = [];
    for (let n = nextPatch(list); n !== null; n = nextPatch(list)) list = [...list, n];
    expect(new Set(list).size).toBe(list.length);
    expect(list).toHaveLength(49 - 27);
    expect(damage(buildQr('Schule', 'H'), list).finder).toBe(false);
  });
  it('behält nur Zeichen, die der kleine Code kennt', () => {
    expect(cleanText('Grüße!')).toBe('Gre!');
    expect(cleanText('ABCDEFGHI')).toHaveLength(MAX_TEXT);
  });
  it('meldet lesbar und nicht lesbar passend zur Stufe', () => {
    const say = (level: 'L' | 'H', patches: string) => qrMessage(de, { ...qrView('Schule', level, patches, false), hidden: false });
    expect(say('H', '').tone).toBe('info');
    expect(say('L', 'Yep').tone).toBe('no');
    expect(say('L', 'A').text).toContain('Suchmuster');
    expect(say('H', 'Zb').text).toMatch(/^Lesbar: \d Codewörter sind falsch, bis zu 8/);
    // Mehr Korrektur verträgt mehr Flecken
    const limit = (level: 'L' | 'H') => {
      let list: number[] = [];
      while (damage(buildQr('Schule', level), list).readable) list = [...list, nextPatch(list)!];
      return list.length;
    };
    expect(limit('H')).toBeGreaterThan(limit('L'));
  });
});

describe('pruefziffern: Üben', () => {
  const tasks = Array.from({ length: 120 }, (_, i) => makeTask(i + 1));
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
    }
  });
  it('bietet bei der Suche nach der gültigen Nummer nur eine gültige an', () => {
    for (const t of tasks.filter((x) => x.kind === 4)) {
      const ok = t.options!.map((o) => isValid('ean', nums(o.de.replace(/ /g, ''))));
      expect(ok.filter(Boolean)).toHaveLength(1);
      expect(ok[t.answer]).toBe(true);
    }
  });
  it('bietet beim Tauschen nur ein Paar mit Unterschied 5 an', () => {
    for (const t of tasks.filter((x) => x.kind === 9)) {
      const diffs = t.options!.map((o) => Math.abs(Number(o.de[0]) - Number(o.de.at(-1))));
      expect(diffs.map((d) => d === 5)).toEqual(t.options!.map((_, i) => i === t.answer));
    }
  });
  it('fragt nach einer verwischten Ziffer, die eindeutig ist', () => {
    for (const t of tasks.filter((x) => x.kind === 8)) {
      const raw = String(t.figure![0]).replace(/ /g, '');
      const fits = Array.from({ length: 10 }, (_, d) => d).filter((d) => isValid('ean', nums(raw.replace('?', String(d)))));
      expect(fits).toEqual([t.answer]);
    }
  });
  it('rechnet die Lösungen der übrigen Zahlenaufgaben nach', () => {
    for (const t of tasks) {
      if (t.kind === 1) expect(check8(nums(String(t.figure![0]).replace(/[ ?]/g, '')))).toBe(t.answer);
      if (t.kind === 2) expect((Number(/Produkte (\d+)/.exec(t.question.de)![1]) + t.answer) % 10).toBe(0);
      if (t.kind === 7) expect(t.options![t.answer]!.de).toBe(digitText(checkDigit('isbn', nums(String(t.figure![0]).replace(/[ ?]/g, '')))));
      if (t.kind === 10) expect(t.question.de).toContain(FIRST[t.answer]);
      if (t.kind === 11) expect(t.answer).toBeGreaterThan(0);
    }
    expect(tasks.some((t) => t.kind === 7 && t.options![t.answer]!.de === 'X')).toBe(true);
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string>;
    const five = get('five');
    expect(errorView('ean', complete('ean', nums(five.nr!)), five.fd!, 'tauschen')).toMatchObject({ valid: true, wrong: [3, 4] });
    const pair = get('pair');
    expect(errorView('ean', complete('ean', nums(pair.nr!)), pair.fd!, 'aendern')).toMatchObject({ valid: true, wrong: [0, 3] });
    const slip = get('slip');
    expect(errorView('ean', complete('ean', nums(slip.nr!)), slip.fd!, 'aendern')).toMatchObject({ valid: false, wrong: [4] });
    expect(checkDigit('isbn', nums(get('old').ni!))).toBe(MODULUS.isbn - 1);
    expect(weight('isbn', 0)).toBe(10);
    const stain = get('stain');
    expect(qrView(stain.qt!, 'M', stain.qp!, false).damage).toMatchObject({ readable: true });
    expect(qrView(stain.qt!, 'M', stain.qp!, false).damage.words.length).toBeGreaterThan(0);
    const more = get('more');
    expect(qrView(more.qt!, 'H', more.qp!, false).damage.readable).toBe(true);
    const much = get('much');
    expect(qrView(much.qt!, 'L', much.qp!, false).damage.readable).toBe(false);
  });
});
