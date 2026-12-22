/** Fehler erkennen und korrigieren: Paritätsbit, Kreuzparität, Hamming-Code, Kanal, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { chances, LENGTH, METHODS, outcome, receive, send, transmit } from '../src/simulations/informatik/paritaet-hamming/channel';
import { allWords, CHECKS, covers, dataOf, decode, distance, encode, failed, isCheck, syndrome } from '../src/simulations/informatik/paritaet-hamming/hamming';
import { choose, flip, judgeCross, oddLines, ones, parityBit, parityOk, readBits, readSpots, toggle, withCross, withParity, writeSpots, type Parity } from '../src/simulations/informatik/paritaet-hamming/parity';
import { PRESETS } from '../src/simulations/informatik/paritaet-hamming/presets';
import { bitMessage, bitView, letter, steps } from '../src/simulations/informatik/paritaet-hamming/scene-bit';
import { BLOCKS, channelMessage, channelView, exampleOf } from '../src/simulations/informatik/paritaet-hamming/scene-channel';
import { gridMessage, gridView, pictureOf, repair, SIZES, suspects, writePicture } from '../src/simulations/informatik/paritaet-hamming/scene-grid';
import { hammingMessage, hammingView, inCircle, nameOf, regionAt, sumLine } from '../src/simulations/informatik/paritaet-hamming/scene-hamming';
import { STRINGS } from '../src/simulations/informatik/paritaet-hamming/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/paritaet-hamming/tasks';

const LANGS = ['de', 'en'] as const;
const KINDS: readonly Parity[] = ['gerade', 'ungerade'];
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const bits = (s: string) => [...s].map(Number);
/** Alle Wörter mit n Bits. */
const every = (n: number): number[][] => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => (k >> (n - 1 - i)) & 1));
/** Alle Auswahlen von k Stellen aus n. */
function subsets(n: number, k: number, from = 0): number[][] {
  if (!k) return [[]];
  return Array.from({ length: n - from }, (_, i) => from + i).flatMap((i) => subsets(n, k - 1, i + 1).map((r) => [i, ...r]));
}

describe('paritaet-hamming: Paritätsbit', () => {
  it('ergänzt immer zur vereinbarten Zahl', () => {
    expect(parityBit(bits('1000111'), 'gerade')).toBe(0);
    expect(parityBit(bits('1000111'), 'ungerade')).toBe(1);
    for (const kind of KINDS)
      for (const d of every(7)) {
        const w = withParity(d, kind);
        expect(ones(w) % 2).toBe(kind === 'gerade' ? 0 : 1);
        expect(parityOk(w, kind)).toBe(true);
      }
  });
  it('bemerkt genau die ungeraden Fehlerzahlen, egal an welchen Stellen', () => {
    const w = withParity(bits('1000111'), 'gerade');
    for (let k = 1; k <= 8; k++) {
      const all = subsets(8, k);
      expect(all).toHaveLength(choose(8, k));
      for (const at of all) expect(parityOk(flip(w, at), 'gerade')).toBe(k % 2 === 0);
    }
  });
  it('liest und schreibt Bits und Stellen im Link', () => {
    expect(readBits('10 x1', 5)).toEqual([1, 0, 1, 0, 0]);
    expect(readBits('', 3)).toEqual([0, 0, 0]);
    expect(readSpots('caz!c', 8)).toEqual([0, 2]);
    const all = Array.from({ length: 49 }, (_, i) => i);
    expect(readSpots(writeSpots(all), 49)).toEqual(all);
    expect(toggle(toggle([1, 5], 3), 1)).toEqual([3, 5]);
  });
  it('erklärt jede Lage passend', () => {
    const say = (spots: number[], kind: Parity = 'gerade', hidden = false) => bitMessage(de, { ...bitView(bits('1000111'), kind, spots), hidden });
    expect(say([]).text).toBe('Alles kam richtig an: 4 Einsen, wie vereinbart gerade. Kippe unten ein Bit.');
    expect(say([2])).toEqual({ text: 'Bemerkt: 5 Einsen, das ist nicht gerade. Welches Bit gekippt ist, weiß der Empfänger nicht.', tone: 'ok' });
    expect(say([2, 5], 'ungerade')).toEqual({ text: 'Nicht bemerkt! 2 Bits sind gekippt, aber die Zahl der Einsen ist wieder ungerade.', tone: 'no' });
    for (const s of [[], [2], [2, 5]]) expect(say(s, 'gerade', true).tone).toBe('info');
    expect(bitMessage(de, { ...bitView(bits('0000000'), 'gerade', [3]), hidden: false }).text).toContain('1 Eins,');
  });
  it('zeigt Zeichen und Wechsel', () => {
    expect(letter(bits('1000111'))).toBe('G');
    expect(letter(bits('10001110'))).toBe('G');
    expect(letter(bits('0000111'))).toBe('–');
    expect(letter(bits('1111111'))).toBe('–');
    expect(steps('gerade', 2)).toEqual(['gerade', 'ungerade', 'gerade']);
    expect(steps('ungerade', 1)).toEqual(['ungerade', 'gerade']);
  });
});

describe('paritaet-hamming: Kreuzparität', () => {
  it('hat in jeder Größe nur gerade Zeilen und Spalten', () => {
    for (const n of SIZES) {
      const s = gridView(n, '', []);
      expect(s.sent).toHaveLength((n + 1) ** 2);
      expect(s).toMatchObject({ rows: [], cols: [], verdict: { kind: 'ok' } });
      expect(s.sent.filter((_, i) => i % s.w < n && i < n * s.w)).toEqual(s.data);
    }
  });
  it('findet jedes einzelne gekippte Bit, auch die Prüfbits', () => {
    for (const n of SIZES)
      for (let i = 0; i < (n + 1) ** 2; i++) {
        const s = gridView(n, '', [i]);
        expect(s.verdict).toEqual({ kind: 'spot', at: i });
        expect(repair(s)).toEqual([]);
      }
  });
  it('bemerkt zwei Fehler immer, kann sie aber nie reparieren', () => {
    const w = 5;
    const sent = withCross(pictureOf('', 4), 4);
    for (const at of subsets(w * w, 2)) {
      expect(judgeCross(flip(sent, at), w).kind).toBe('lost');
      // Die wahren Stellen sind unter den verdächtigen
      const s = gridView(4, '', at);
      for (const i of at) expect(suspects(s)).toContain(i);
    }
    expect(suspects(gridView(4, '', [0, 6]))).toEqual([0, 1, 5, 6]);
    expect(suspects(gridView(4, '', [0]))).toEqual([]);
  });
  it('bemerkt auch drei Fehler immer und läuft im Winkel in die Falle', () => {
    const w = 4;
    const sent = withCross(pictureOf('', 3), 3);
    for (const at of subsets(w * w, 3)) expect(judgeCross(flip(sent, at), w).kind).not.toBe('ok');
    const s = gridView(5, '', [7, 9, 19]);
    expect(s.verdict).toEqual({ kind: 'spot', at: 21 });
    expect(gridMessage(de, { ...s, hidden: false }).text).toBe('Falsche Spur! 3 Bits sind gekippt. Alles deutet auf Zeile 4, Spalte 4, doch das Reparieren dort macht es schlimmer.');
    // Nach der Reparatur sind es vier Fehler, die niemand mehr bemerkt
    const after = gridView(5, '', repair(s)!);
    expect(after.spots).toEqual([7, 9, 19, 21]);
    expect(gridMessage(de, { ...after, hidden: false })).toMatchObject({ tone: 'no', text: expect.stringContaining('Nicht bemerkt!') as string });
  });
  it('übersieht vier Fehler genau dann, wenn sie ein Rechteck bilden', () => {
    const w = 4;
    const sent = withCross(pictureOf('', 3), 3);
    const missed = subsets(w * w, 4).filter((at) => judgeCross(flip(sent, at), w).kind === 'ok');
    expect(missed).toHaveLength(choose(4, 2) ** 2);
    for (const at of missed) {
      expect(new Set(at.map((i) => i % w)).size).toBe(2);
      expect(new Set(at.map((i) => Math.floor(i / w))).size).toBe(2);
    }
    expect(oddLines(flip(sent, missed[0]!), w)).toEqual({ rows: [], cols: [] });
  });
  it('merkt sich eigene Bilder und verrät verdeckt nichts', () => {
    const own = flip(pictureOf('', 4), [0]);
    expect(pictureOf(writePicture(own, 4), 4)).toEqual(own);
    expect(writePicture(pictureOf('', 4), 4)).toBe('');
    // Ein Bild anderer Größe wird nicht verzerrt übernommen
    expect(pictureOf('111', 4)).toEqual(pictureOf('', 4));
    expect(gridMessage(de, { ...gridView(4, '', [3]), hidden: true }).tone).toBe('info');
    expect(gridMessage(de, { ...gridView(4, '', []), hidden: false }).tone).toBe('info');
  });
});

describe('paritaet-hamming: Hamming-Code', () => {
  it('schützt das Beispiel aus dem Steckbrief richtig', () => {
    expect(encode(bits('1011')).join('')).toBe('0110011');
    const got = flip(encode(bits('1011')), [4]);
    expect(failed(got)).toEqual([1, 4]);
    expect(syndrome(got)).toBe(5);
    expect(covers(1)).toEqual([1, 3, 5, 7]);
    expect(covers(2)).toEqual([2, 3, 6, 7]);
    expect(covers(4)).toEqual([4, 5, 6, 7]);
  });
  it('repariert in allen 16 Wörtern jeden einzelnen Fehler', () => {
    for (const w of allWords()) {
      expect(syndrome(w)).toBe(0);
      for (let i = 0; i < 7; i++) expect(decode(flip(w, [i]))).toMatchObject({ fix: i + 1, word: w });
    }
  });
  it('wird von zwei Fehlern immer getäuscht, mit achtem Bit nie', () => {
    for (const d of every(4)) {
      for (const at of subsets(7, 2)) expect(dataOf(decode(flip(encode(d), at)).word)).not.toEqual(d);
      for (const at of subsets(8, 2)) expect(decode(flip(encode(d, true), at)).double).toBe(true);
      for (let i = 0; i < 8; i++) expect(decode(flip(encode(d, true), [i]))).toMatchObject({ fix: i + 1, data: d, double: false });
    }
  });
  it('hat mindestens drei Unterschiede zwischen zwei Wörtern', () => {
    const list = allWords();
    const all = list.flatMap((a, i) => list.slice(i + 1).map((b) => distance(a, b)));
    expect(Math.min(...all)).toBe(3);
    expect(all).toHaveLength(120);
  });
  it('legt jede Stelle in genau die richtigen Kreise', () => {
    for (let pos = 1; pos <= 7; pos++) {
      const { x, y } = regionAt(pos);
      for (const c of CHECKS) expect(inCircle(c, x, y), `${pos} in ${c}`).toBe((pos & c) !== 0);
    }
  });
  it('erklärt alle Fälle', () => {
    const say = (spots: number[], extra = false, hidden = false) => hammingMessage(de, { ...hammingView(bits('1011'), extra, spots), hidden });
    expect(say([]).tone).toBe('info');
    expect(say([4]).text).toBe('Gefunden: Die ungeraden Gruppen ergeben 1 + 4 = 5. Stelle 5 ist falsch und wird zurückgekippt.');
    expect(say([3]).text).toContain('ergeben 4. Stelle 4');
    expect(say([0, 1])).toEqual({ text: 'Getäuscht! 2 Bits sind gekippt, aber die Rechnung zeigt auf Stelle 3. Das Zurückkippen dort hilft nicht.', tone: 'no' });
    expect(say([0, 1, 2]).text).toContain('Nicht bemerkt!');
    expect(say([0, 1], true).text).toContain('Es müssen zwei sein');
    expect(say([0, 1, 2, 7], true).tone).toBe('no');
    expect(say([0, 1, 3, 4], true).tone).toBe('no');
    expect(say([7], true).text).toContain('Das achte Bit selbst');
    expect(say([0], false, true).tone).toBe('info');
    // Gute Nachricht nur, wenn die Daten stimmen oder neu angefordert wird
    for (const extra of [false, true])
      for (let k = 1; k <= 4; k++)
        for (const at of subsets(extra ? 8 : 7, k)) {
          const s = hammingView(bits('1011'), extra, at);
          if (hammingMessage(de, { ...s, hidden: false }).tone === 'ok') expect(s.right || s.out.double).toBe(true);
        }
  });
  it('benennt Stellen und Summe', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(nameOf)).toEqual(['p1', 'p2', 'd1', 'p4', 'd2', 'd3', 'd4', 'p8']);
    expect(isCheck(6)).toBe(false);
    expect(sumLine([1, 2, 4])).toBe('1 + 2 + 4 = 7');
    expect(sumLine([2])).toBe('2');
    expect(sumLine([])).toBe('0');
  });
});

describe('paritaet-hamming: Kanal', () => {
  it('bringt ungestörte Daten mit jedem Verfahren richtig an', () => {
    for (const m of METHODS)
      for (const d of every(4)) {
        expect(send(d, m)).toHaveLength(LENGTH[m]);
        expect(receive(send(d, m), m)).toEqual(d);
        if (m === 'dreifach' || m === 'hamming') for (let i = 0; i < LENGTH[m]; i++) expect(outcome(d, flip(send(d, m), [i]), m)).toBe('right');
      }
  });
  it('rechnet die Wahrscheinlichkeiten genau: Vergleich mit allen Störmustern', () => {
    const d = bits('1011');
    for (const m of METHODS)
      for (const percent of [0, 5, 30]) {
        const p = percent / 100;
        const sum = { right: 0, asked: 0, wrong: 0 };
        for (const noise of every(LENGTH[m])) {
          const at = noise.flatMap((x, i) => (x ? [i] : []));
          sum[outcome(d, flip(send(d, m), at), m)] += p ** at.length * (1 - p) ** (LENGTH[m] - at.length);
        }
        const c = chances(m, percent);
        for (const k of ['right', 'asked', 'wrong'] as const) expect(c[k], `${m} ${percent} ${k}`).toBeCloseTo(sum[k], 10);
      }
    expect(METHODS.map((m) => Math.round(1000 * chances(m, 5).right))).toEqual([815, 774, 971, 956]);
  });
  it('schickt mit derselben Nummer immer dasselbe', () => {
    expect(transmit('hamming', 5, 1, 20)).toEqual(transmit('hamming', 5, 1, 20));
    expect(transmit('hamming', 5, 2, 20)).not.toEqual(transmit('hamming', 5, 1, 20));
    // Alle Verfahren schicken dieselben Daten
    expect(transmit('ohne', 5, 1, 20).map((b) => b.data)).toEqual(transmit('dreifach', 5, 1, 20).map((b) => b.data));
  });
  it('zählt richtig und trifft im Mittel die Wahrscheinlichkeit', () => {
    for (const m of METHODS) {
      const s = channelView(m, 10, 3);
      expect(s.count.right + s.count.asked + s.count.wrong).toBe(BLOCKS);
      let right = 0;
      for (let seed = 1; seed <= 40; seed++) right += channelView(m, 10, seed).count.right;
      expect(Math.abs(right / 4000 - chances(m, 10).right)).toBeLessThan(0.04);
    }
  });
  it('meldet ohne Störung nur Gutes und zeigt sonst einen passenden Block', () => {
    expect(channelMessage(de, { ...channelView('ohne', 0, 1), hidden: false })).toEqual({ text: 'Alle 100 Blöcke kamen richtig an.', tone: 'ok' });
    expect(exampleOf(channelView('ohne', 0, 1))).toBeNull();
    for (const m of METHODS) {
      const e = exampleOf(channelView(m, 25, 1))!;
      expect(e.sent).not.toBe(e.got);
      expect(e.read === e.data).toBe(e.result === 'right');
    }
    const one = channelMessage(de, { ...channelView('ohne', 5, 1), count: { right: 99, asked: 0, wrong: 1 }, hidden: false });
    expect(one.text).toBe('99 Blöcke sind richtig, 1 ist falsch, ohne dass es jemand merkt.');
  });
});

describe('paritaet-hamming: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const chosen = (t: (typeof tasks)[number]) => t.options![t.answer]!.de;
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n} ${t.kind}`).toBe(4);
    }
  });
  it('bietet beim Paritätsbit nur eine passende Antwort an', () => {
    for (const t of of(1)) {
      const kind: Parity = t.question.de.includes('ungerade') ? 'ungerade' : 'gerade';
      const fits = t.options!.map((o) => o.de).filter((o) => o.startsWith(String(t.figure![0])) && parityOk(bits(o), kind));
      expect(fits).toEqual([chosen(t)]);
    }
    for (const t of of(2)) expect(t.options!.filter((o) => ones(bits(o.de)) % 2).map((o) => o.de)).toEqual([chosen(t)]);
    for (const t of of(6)) expect(t.options!.filter((o) => parseInt(o.de) % 2 === 0).map((o) => o.de)).toEqual([chosen(t)]);
  });
  it('zeigt bei der Kreuzparität genau eine falsche Stelle', () => {
    for (const t of of(4)) {
      const all = t.figure!.flatMap((l) => bits(String(l).replace(/ /g, '')));
      const v = judgeCross(all, 4);
      expect(v.kind).toBe('spot');
      if (v.kind === 'spot') expect(chosen(t)).toBe(`Zeile ${Math.floor(v.at / 4) + 1}, Spalte ${(v.at % 4) + 1}`);
    }
  });
  it('rechnet die Hamming-Aufgaben nach', () => {
    const list = [1, 2, 4] as const;
    for (const t of of(7)) expect(list.filter((c) => new RegExp(`rüfgruppen?[^.]*\\b${c}\\b`).test(t.question.de)).reduce((s: number, c) => s + c, 0)).toBe(t.answer);
    for (const t of of(8)) expect(chosen(t)).toBe(encode(bits(/Daten (\d{4})/.exec(t.question.de)![1]!)).join(''));
    for (const t of of(9)) {
      const got = bits((t.figure![1] as { de: string }).de.replace(/\D/g, ''));
      expect(got).toHaveLength(7);
      expect(chosen(t)).toBe(decode(got).data.join(''));
    }
    for (const t of of(10)) expect(t.answer).toBe(distance(bits(String(t.figure![0])), bits(String(t.figure![1]))));
    for (const t of of(11)) expect(t.answer).toBe(2 ** Number(/^\d/.exec(t.question.de)![0]) - 1);
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number | boolean>;
    const grid = (id: string) => {
      const p = get(id);
      const n = Number(p.fn);
      return gridView(n, String(p.fd), readSpots(String(p.fe), (n + 1) ** 2));
    };
    expect(letter(bits(String(get('letter').pd)))).toBe('G');
    expect(grid('heart').verdict).toEqual({ kind: 'spot', at: grid('heart').spots[0] });
    expect(grid('angle').spots).toHaveLength(3);
    expect(grid('angle').verdict.kind).toBe('spot');
    expect(grid('corners').verdict.kind).toBe('ok');
    const code = (id: string) => hammingView(bits(String(get(id).hd)), Boolean(get(id).hx), readSpots(String(get(id).he), 8));
    expect(code('five').out.fix).toBe(5);
    expect(code('fooled').right).toBe(false);
    expect(code('eighth').out.double).toBe(true);
    const line = (id: string) => channelView(get(id).km as 'ohne', Number(get(id).kp), Number(get(id).ks)).count;
    expect(line('saved').right).toBeGreaterThan(line('bare').right);
    expect(line('storm').wrong).toBeGreaterThan(20);
  });
});
