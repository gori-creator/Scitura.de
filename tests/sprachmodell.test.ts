/**
 * Tests der Simulation „Sprachmodell: das nächste Wort“: Zählungen gegen eine
 * unabhängige zweite Umsetzung, Wahrscheinlichkeiten, Temperatur, Erzeugung,
 * Kreislauf, falsche Sätze gegen Nachzählen, Aufgaben 1 bis 999 (beide
 * Sprachen), Beispiele, Links, Texte und Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/sprachmodell';
import { CORPUS_IDS, HABITAT, STARTS, TEXTS, type Lang, type TextId } from '../src/simulations/informatik/sprachmodell/corpora';
import {
  adjust,
  biasShare,
  contexts,
  copyShare,
  countsAfter,
  END,
  falseShare,
  findHits,
  generate,
  isCopy,
  isTrue,
  lookup,
  MAX_WORDS,
  modelOf,
  percentText,
  pickIndex,
  possibleSentences,
  probs,
  readCorpus,
  readInt,
  readNum,
  readStrategy,
  sentence,
  sentenceProb,
  START,
  startWords,
  temperature,
  tokens,
  topK,
  total,
} from '../src/simulations/informatik/sprachmodell/model';
import { PRESETS } from '../src/simulations/informatik/sprachmodell/presets';
import { autoContext, contextIndexAt, countData, countMessage, countRows } from '../src/simulations/informatik/sprachmodell/scene-count';
import { genData, genMessage, genRows, genSteps } from '../src/simulations/informatik/sprachmodell/scene-generate';
import { animalData, biasCount, habitatRows, limitMessage } from '../src/simulations/informatik/sprachmodell/scene-limits';
import { ladder, memData, memMessage, memRows } from '../src/simulations/informatik/sprachmodell/scene-memory';
import { TASK_EXTRA, TASK_TILE } from '../src/simulations/informatik/sprachmodell/scene-quiz';
import { richContext, stratData, stratMessage, stratRows } from '../src/simulations/informatik/sprachmodell/scene-strategy';
import { STRINGS } from '../src/simulations/informatik/sprachmodell/strings';
import { checkTask, greedyChains, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/informatik/sprachmodell/tasks';
import { IMAGES } from '../src/simulations/informatik/sprachmodell/tiles';

const LANGS: readonly Lang[] = ['de', 'en'];
const ALL_TEXTS = Object.keys(TEXTS.de) as TextId[];
const view = (lang: Lang) => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key] ?? `fehlt:${key}`, vars),
  fmt: { num: (n: number) => String(n) } as never,
});
const clean = (s: string) => expect(s, s).not.toMatch(/undefined|NaN|fehlt:|\{\w+[}|]/);
const applied = (values: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(sim.params.map((d) => [d.key, sanitize(d, values[d.key] ?? d.default)]));

/** Zweite, unabhängige Zählung: alle Fenster über den Satz mit Zeichen. */
function reference(sentences: readonly string[], order: number): Map<string, Map<string, number>> {
  const out = new Map<string, Map<string, number>>();
  for (const s of sentences) {
    const padded = `${'^ '.repeat(order)}${s} $`.trim().split(' ');
    for (let i = order; i < padded.length; i++) {
      // ab dem ersten echten Wort: die Startzeichen sind nur Kontext
      const key = padded.slice(i - order, i).join(' ');
      const inner = out.get(key) ?? new Map<string, number>();
      inner.set(padded[i]!, (inner.get(padded[i]!) ?? 0) + 1);
      out.set(key, inner);
    }
  }
  return out;
}

describe('Zählungen', () => {
  it('stimmen mit der zweiten Umsetzung überein: alle Texte, Sprachen und Kontextlängen', () => {
    for (const lang of LANGS)
      for (const id of ALL_TEXTS)
        for (const n of [1, 2, 3]) {
          const m = modelOf(lang, id, n);
          const ref = reference(TEXTS[lang][id], n);
          const table = m.tables[n]!;
          expect(new Set(table.keys()), `${lang} ${id} ${n}`).toEqual(new Set(ref.keys()));
          for (const [key, cands] of table) {
            expect(Object.fromEntries(cands.map((c) => [c.word, c.count]))).toEqual(Object.fromEntries(ref.get(key)!));
            for (let i = 1; i < cands.length; i++) expect(cands[i - 1]!.count).toBeGreaterThanOrEqual(cands[i]!.count);
          }
        }
  });
  it('Prüfwerte Wetterbericht: nach „Am“ 3 Morgen, 2 Mittag, 2 Abend, 1 Nachmittag', () => {
    const cands = modelOf('de', 'wetter', 1).tables[1]!.get('Am')!;
    expect(cands.map((c) => `${c.word} ${c.count}`)).toEqual(['Morgen 3', 'Mittag 2', 'Abend 2', 'Nachmittag 1']);
    expect(modelOf('de', 'wetter', 1).tables[1]!.get(START)!.reduce((a, c) => a + c.count, 0)).toBe(TEXTS.de.wetter.length);
  });
  it('Wahrscheinlichkeiten summieren sich zu 1', () => {
    for (const lang of LANGS)
      for (const id of ALL_TEXTS)
        for (const n of [1, 2, 3])
          for (const table of modelOf(lang, id, n).tables)
            for (const cands of table.values()) {
              expect(probs(cands).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
              for (const [s, temp, k] of [['max', 1, 1], ['temp', 0.2, 1], ['temp', 3, 1], ['top', 1, 2]] as const) expect(adjust(cands, { strategy: s, temp, k }).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
            }
  });
  it('Fundstellen ergeben dieselben Anzahlen wie die Tabelle und zählen der Reihe nach', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS)
        for (const n of [1, 2, 3]) {
          const m = modelOf(lang, id, n);
          for (const info of contexts(m)) {
            const hits = findHits(m, info.context);
            expect(hits).toHaveLength(info.total);
            const counts = countsAfter(m, info.context, hits, hits.length);
            expect(counts).toEqual(m.tables[n]!.get(info.context.join(' '))!.map((c) => c.count));
            expect(countsAfter(m, info.context, hits, 0).every((c) => c === 0)).toBe(true);
          }
        }
  });
});

describe('Auswahlstrategien', () => {
  const ps = [0.5, 0.3, 0.2];
  it('Temperatur 1 lässt die Verteilung gleich, kleine Temperatur nähert sich dem Häufigsten, große gleicht an', () => {
    temperature(ps, 1).forEach((p, i) => expect(p).toBeCloseTo(ps[i]!, 12));
    expect(temperature(ps, 0.05)[0]).toBeGreaterThan(0.999);
    expect(temperature(ps, 0.1)[0]).toBeGreaterThan(temperature(ps, 0.5)[0]!);
    const flat = temperature(ps, 50);
    for (const p of flat) expect(p).toBeCloseTo(1 / 3, 1);
  });
  it('Prüfwerte von Hand: 3 und 1 bei T = 0,5 sind 90 %, bei T = 2 etwa 63,4 %; 9 und 1 bei T = 2 sind 75 %', () => {
    expect(temperature([0.75, 0.25], 0.5)[0]).toBeCloseTo(0.9, 10);
    expect(temperature([0.75, 0.25], 2)[0]).toBeCloseTo(Math.sqrt(3) / (Math.sqrt(3) + 1), 10);
    expect(temperature([0.9, 0.1], 2)[0]).toBeCloseTo(0.75, 10);
  });
  it('beste k: nur die ersten bleiben, neu auf 1 gerechnet', () => {
    topK(ps, 2).forEach((p, i) => expect(p).toBeCloseTo([0.625, 0.375, 0][i]!, 12));
    expect(topK(ps, 1)).toEqual([1, 0, 0]);
    expect(topK(ps, 9).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
  it('Zufallszahl wählt nach den Teilsummen; nie ein Wort mit 0 %', () => {
    expect(pickIndex(ps, 0)).toBe(0);
    expect(pickIndex(ps, 0.4999)).toBe(0);
    expect(pickIndex(ps, 0.5)).toBe(1);
    expect(pickIndex(ps, 0.999999)).toBe(2);
    expect(pickIndex([1, 0, 0], 0.999999)).toBe(0);
  });
});

describe('Erzeugen', () => {
  it('ist reproduzierbar, endet immer und benutzt nur vorkommende Wortfolgen', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS)
        for (const n of [1, 2, 3])
          for (const strategy of ['max', 'zufall', 'temp', 'top'] as const)
            for (let seed = 1; seed <= 15; seed++) {
              const m = modelOf(lang, id, n);
              const c = { strategy, temp: 0.7, k: 2 };
              const run = generate(m, c, seed);
              expect(generate(m, c, seed)).toEqual(run);
              expect(run.words.length).toBeLessThanOrEqual(MAX_WORDS);
              if (!run.done) expect(run.words.length).toBe(MAX_WORDS);
              // Jedes Fenster (Kontext + Wort) steht wirklich im Text
              const ref = reference(TEXTS[lang][id], n);
              const seq = [...Array<string>(n).fill(START), ...run.words, ...(run.done ? [END] : [])];
              for (let i = n; i < seq.length; i++) expect(ref.get(seq.slice(i - n, i).join(' '))?.has(seq[i]!), `${lang} ${id} ${n} ${seq.join(' ')}`).toBe(true);
              if (run.done) expect(sentenceProb(m, run.words)).toBeGreaterThan(0);
            }
  });
  it('verschiedene Startwerte liefern verschiedene Sätze (gleiche Frage, andere Antwort)', () => {
    for (const lang of LANGS) {
      const m = modelOf(lang, 'wetter', 1);
      const set = new Set(Array.from({ length: 10 }, (_, i) => sentence(generate(m, { strategy: 'zufall', temp: 1, k: 1 }, i + 1).words)));
      expect(set.size).toBeGreaterThan(3);
    }
  });
  it('Kreislauf-Beispiel ist wirklich zyklisch: derselbe Kontext kehrt wieder, der Satz endet nie', () => {
    for (const lang of LANGS)
      for (const n of [1, 2]) {
        const run = generate(modelOf(lang, 'nachbarn', n), { strategy: 'max', temp: 1, k: 1 }, 1);
        expect(run.done, `${lang} ${n}`).toBe(false);
        const contextsSeen = run.steps.map((s) => s.context.join(' '));
        const first = contextsSeen.findIndex((c, i) => contextsSeen.indexOf(c) < i);
        expect(first).toBeGreaterThan(-1);
        const from = contextsSeen.indexOf(contextsSeen[first]!);
        const period = first - from;
        for (let i = from; i + period < run.steps.length; i++) expect(run.steps[i + period]!.word).toBe(run.steps[i]!.word);
      }
  });
  it('wahrscheinlichste Fortsetzung hängt nicht vom Startwert ab', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS) {
        const m = modelOf(lang, id, 1);
        const c = { strategy: 'max', temp: 1, k: 1 } as const;
        expect(generate(m, c, 7).words).toEqual(generate(m, c, 999).words);
      }
  });
});

describe('Gedächtnis', () => {
  it('unbekannter Kontext fällt auf kürzeren zurück', () => {
    const m = modelOf('de', 'wetter', 3);
    expect(lookup(m, ['Am', 'Morgen', 'ist']).order).toBe(3);
    expect(lookup(m, ['Bald', 'ist']).order).toBe(1);
    expect(lookup(m, ['Zebra', 'Rakete']).order).toBe(0);
    expect(lookup(m, ['Zebra', 'Rakete']).missed).toHaveLength(3);
    expect(lookup(m, []).context).toEqual([START, START, START]);
    expect(lookup(m, []).order).toBe(3);
  });
  it('die Vorschläge: die ersten drei sind bekannt, der vierte fällt zurück (alle Texte, beide Sprachen)', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS) {
        const m = modelOf(lang, id, 2);
        for (let i = 1; i <= 3; i++) expect(lookup(m, startWords(lang, id, i, '')).missed, `${lang} ${id} ${i}`).toHaveLength(0);
        expect(lookup(m, startWords(lang, id, 4, '')).missed.length, `${lang} ${id}`).toBeGreaterThan(0);
        expect(STARTS[id][lang]).toHaveLength(4);
      }
  });
  it('abgeschrieben: exakter Anteil passt zum Nachzählen; mit 3 Wörtern mehr als mit 1', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS) {
        const share = [1, 2, 3].map((n) => copyShare(modelOf(lang, id, n)));
        expect(share[2]!).toBeGreaterThan(share[0]!);
        for (const n of [1, 2, 3]) {
          const m = modelOf(lang, id, n);
          let hits = 0;
          const runs = 800;
          for (let seed = 1; seed <= runs; seed++) {
            const run = generate(m, { strategy: 'zufall', temp: 1, k: 1 }, seed);
            if (run.done && isCopy(m, run.words)) hits++;
          }
          expect(Math.abs(hits / runs - share[n - 1]!), `${lang} ${id} ${n}`).toBeLessThan(0.07);
        }
      }
  });
  it('Vorschlag 1 mit Startwert 29: 1 Wort neu, 3 Wörter abgeschrieben (Beispiele)', () => {
    for (const lang of LANGS) {
      const d = memData(lang, { corpus: 'wetter', order: 3, seed: 29, start: startWords(lang, 'wetter', 1, ''), hidden: false });
      expect(d.rows[0]!.copy).toBe(false);
      expect(d.rows[2]!.copy).toBe(true);
    }
  });
  it('freier Anfang: Satzzeichen werden entfernt, höchstens 6 Wörter', () => {
    expect(startWords('de', 'wetter', 1, 'Am Morgen, ist!')).toEqual(['Am', 'Morgen', 'ist']);
    expect(startWords('de', 'wetter', 1, 'a b c d e f g h')).toHaveLength(6);
    expect(startWords('de', 'wetter', 99, '   ')).toEqual(['Bald', 'ist']);
    expect(startWords('de', 'wetter', -5, '')).toEqual(['Am', 'Morgen']);
  });
});

describe('Grenzen', () => {
  /** Unabhängige Wahrheitsprüfung: Lebensraum aus der Tabelle, Satz aus den Wörtern. */
  const falseByCounting = (lang: Lang, id: 'tiere' | 'tiereMehr', n: number): number => {
    const m = modelOf(lang, id, n);
    let sum = 0;
    let all = 0;
    for (const x of possibleSentences(m)) {
      all += x.p;
      const text = x.words.join(' ');
      const animal = Object.keys(HABITAT[lang]).find((a) => text.split(' ').includes(a))!;
      if (!text.endsWith(` ${HABITAT[lang][animal]}`)) sum += x.p;
    }
    expect(all).toBeCloseTo(1, 9);
    return sum;
  };
  it('alle Sätze des Tiertextes sind wahr', () => {
    for (const lang of LANGS)
      for (const line of TEXTS[lang].tiereMehr) expect(isTrue(lang, tokens(line)), line).toBe(true);
  });
  it('Anteil falscher Sätze gegen Nachzählen (1, 2, 3 Wörter; mit und ohne mehr Sätze)', () => {
    for (const lang of LANGS)
      for (const id of ['tiere', 'tiereMehr'] as const)
        for (const n of [1, 2, 3]) expect(falseShare(lang, modelOf(lang, id, n))).toBeCloseTo(falseByCounting(lang, id, n), 10);
  });
  it('1 Wort Gedächtnis: die meisten Sätze falsch; 3 Wörter: keiner; mehr Text ändert kaum etwas', () => {
    for (const lang of LANGS) {
      const one = falseShare(lang, modelOf(lang, 'tiere', 1));
      expect(one).toBeGreaterThan(0.6);
      expect(falseShare(lang, modelOf(lang, 'tiere', 3))).toBe(0);
      expect(falseShare(lang, modelOf(lang, 'tiereMehr', 1))).toBeGreaterThan(one - 0.05);
    }
    expect(Math.round(falseShare('de', modelOf('de', 'tiere', 1)) * 100)).toBe(74);
  });
  it('gezählte falsche Sätze passen zum exakten Anteil', () => {
    for (const lang of LANGS) {
      const d = animalData(lang, { fall: 'tiere', order: 1, seed: 1, more: false, hidden: false });
      expect(d.samples).toHaveLength(6);
      expect(Math.abs(d.counted / 100 - d.share)).toBeLessThan(0.15);
      expect(d.samples.some((s) => s.truth === true)).toBe(true);
      expect(d.samples.some((s) => s.truth === false)).toBe(true);
    }
  });
  it('einseitiger Text gibt einseitige Sätze (7 von 8 gegen 1 von 8)', () => {
    for (const lang of LANGS) {
      expect(biasCount(lang, 'einseitig')).toEqual({ a: 7, b: 8 });
      expect(biasCount(lang, 'gemischt')).toEqual({ a: 1, b: 8 });
      for (const n of [1, 2]) {
        expect(biasShare(lang, modelOf(lang, 'einseitig', n))).toBeCloseTo(7 / 8, 10);
        expect(biasShare(lang, modelOf(lang, 'gemischt', n))).toBeCloseTo(1 / 8, 10);
      }
    }
  });
  it('Lebensraumtabelle enthält alle Tiere des Textes genau einmal', () => {
    for (const lang of LANGS)
      for (const more of [false, true]) {
        const animals = habitatRows(lang, more).flatMap((r) => r.animals);
        expect(new Set(animals).size).toBe(animals.length);
        expect(animals.length).toBe(more ? 12 : 8);
      }
  });
});

describe('Ansichten', () => {
  it('Kontextnummern: automatisch brauchbar, Antippen liefert den Kontext vor dem Wort', () => {
    for (const lang of LANGS)
      for (const id of CORPUS_IDS)
        for (const n of [1, 2, 3]) {
          const m = modelOf(lang, id, n);
          expect(autoContext(m)).toBeGreaterThanOrEqual(1);
          expect(richContext(m)).toBeGreaterThanOrEqual(1);
          m.sentences.forEach((words, s) => {
            for (let at = 1; at <= words.length; at++) {
              const index = contextIndexAt(m, s, at);
              expect(index).toBeGreaterThan(0);
              const context = contexts(m)[index - 1]!.context;
              expect(context[context.length - 1]).toBe(words[at - 1]);
            }
          });
        }
  });
  it('Zeilen, Meldungen und Tabellen sind vollständig, auch verdeckt und mit unsinnigen Nummern', () => {
    for (const lang of LANGS)
      for (const corpus of CORPUS_IDS)
        for (const order of [1, 2, 3]) {
          const v = view(lang);
          for (const w of [0, 1, 7, 200])
            for (const step of [0, 1, 99]) {
              const count = { corpus, order, w, step, hidden: false };
              clean(countMessage(v, count).text);
              const rows = countRows(v, countData(lang, count), false);
              for (const r of rows) clean(`${r.word} ${r.count} ${r.share}`);
              expect(countRows(v, countData(lang, count), true).every((r) => r.count === '?' && r.p === 0)).toBe(true);
            }
          for (const step of [0, 1, 3, 99]) {
            const gen = { corpus, order, seed: 4, step, hidden: false };
            clean(genMessage(v, gen).text);
            const d = genData(lang, gen);
            expect(d.words.length).toBeLessThanOrEqual(Math.max(step, 0));
            for (const r of genRows(v, d, false)) clean(`${r.count} ${r.share}`);
          }
          expect(genSteps(lang, { corpus, order, seed: 4 })).toBeGreaterThan(1);
          for (const strategy of ['max', 'zufall', 'temp', 'top'] as const)
            for (const temp of [0.1, 1, 3]) {
              const s = { corpus, order, w: 0, strategy, temp, k: 2, seed: 1, hidden: false };
              clean(stratMessage(v, s).text);
              const d = stratData(lang, s);
              expect(d.samples.reduce((a, x) => a + x.seeds.length, 0)).toBe(5);
              for (const r of stratRows(v, d, false)) clean(`${r.share}`);
            }
          for (const bs of [1, 4]) {
            const s = { corpus, order, seed: 2, start: startWords(lang, corpus, bs, ''), hidden: false };
            clean(memMessage(v, s).text);
            for (const row of ladder(v, s, false)) clean(row.note);
            for (const r of memRows(v, memData(lang, s).look, false)) clean(r.share);
            expect(memRows(v, memData(lang, s).look, true).every((r) => r.count === '?')).toBe(true);
          }
        }
    for (const lang of LANGS)
      for (const fall of ['tiere', 'sport', 'gross'] as const)
        for (const order of [1, 2, 3]) clean(limitMessage(view(lang), { fall, order, seed: 1, more: false, hidden: false }).text);
  });
  it('die Meldung bei „immer das Wahrscheinlichste“ nennt den Kreislauf nur dort, wo er ist', () => {
    const base = { order: 1, w: 0, strategy: 'max', temp: 1, k: 2, seed: 1, hidden: false } as const;
    for (const lang of LANGS) {
      expect(stratMessage(view(lang), { ...base, corpus: 'nachbarn' }).text).toBe((STRINGS[lang] as Record<string, string>).stratCycle);
      expect(stratMessage(view(lang), { ...base, corpus: 'wetter' }).text).toBe((STRINGS[lang] as Record<string, string>).stratMax);
    }
  });
});

describe('Aufgaben', () => {
  it('Nummern 1 bis 999 in beiden Sprachen: Lösung wird angenommen, Antworten eindeutig, Lösungsweg da', () => {
    for (const lang of LANGS)
      for (let n = 1; n <= MAX_TASK; n++) {
        const t = makeTask(n, lang);
        expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
        expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
        clean(t.question);
        clean(t.solution);
        t.lines.forEach(clean);
        if (t.options) {
          t.options.forEach(clean);
          expect(new Set(t.options).size, `${lang} ${n} ${t.options.join(' | ')}`).toBe(t.options.length);
          expect(t.options.length).toBeGreaterThanOrEqual(2);
          expect(t.answer).toBeGreaterThanOrEqual(0);
          expect(t.answer).toBeLessThan(t.options.length);
          expect(checkTask(t, String(t.answer + 1))).toBe('ok');
          expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        } else {
          expect(Number.isFinite(t.answer)).toBe(true);
          expect(checkTask(t, String(t.answer))).toBe('ok');
          expect(checkTask(t, `${t.answer} %`)).toBe('ok');
          expect(checkTask(t, String(t.answer + 3))).toBe('wrong');
        }
        expect(makeTask(n, lang)).toEqual(t);
      }
  });
  it('Zählaufgaben stimmen mit einer zweiten Zählung im gezeigten Text überein', () => {
    for (const lang of LANGS)
      for (let n = 1; n <= MAX_TASK; n += 1) {
        const t = makeTask(n, lang);
        const quoted = [...t.question.matchAll(/[„“]([^„“”]+)[“”]/g)].map((m) => m[1]!);
        const all = t.lines.map((l) => ` ${l} `);
        const after = (ctx: string): string[] => all.flatMap((l) => [...l.matchAll(new RegExp(`(?<= ${ctx} )\\S*`, 'g'))].map((m) => m[0] || END));
        // Englisch nennt erst das Folgewort, dann den Kontext
        const [ctx, word] = lang === 'de' || quoted.length < 2 ? [quoted[0]!, quoted[1]] : [quoted[1]!, quoted[0]];
        if (t.kind === 1) expect(after(ctx).filter((w) => w === word), `${lang} ${n}`).toHaveLength(t.answer);
        if (t.kind === 3) {
          const next = after(ctx);
          const target = word ?? END;
          expect(Math.abs((100 * next.filter((w) => w === target).length) / next.length - t.answer), `${lang} ${n} ${t.question}`).toBeLessThanOrEqual(0.5);
        }
        if (t.kind === 2) {
          const next = after(quoted[0]!);
          const count = (w: string) => next.filter((x) => x === w).length;
          const best = t.options![t.answer]!;
          const key = best === 'Satzende' || best === 'end of sentence' ? END : best;
          for (const other of new Set(next)) if (other !== key) expect(count(key)).toBeGreaterThan(count(other));
        }
      }
  });
  it('„Welcher Satz kann entstehen?“: nur die richtige Antwort hat eine Wahrscheinlichkeit über 0', () => {
    for (const lang of LANGS)
      for (let n = 6; n <= MAX_TASK; n += TASK_COUNT) {
        const t = makeTask(n, lang);
        const ref = reference(t.lines, 1);
        const possible = t.options!.map((o) => {
          const seq = [START, ...o.split(' '), END];
          return seq.slice(1).every((w, i) => ref.get(seq[i]!)?.has(w));
        });
        expect(possible.filter(Boolean), `${lang} ${n}`).toHaveLength(1);
        expect(possible[t.answer]).toBe(true);
      }
  });
  it('Rückfall-Aufgaben und Zufallszahl-Aufgaben haben eindeutige Antworten', () => {
    for (const lang of LANGS)
      for (let n = 9; n <= MAX_TASK; n += TASK_COUNT) expect(makeTask(n, lang).options).toHaveLength(4);
    for (const lang of LANGS) expect(greedyChains(lang).length).toBeGreaterThan(3);
  });
  it('kaputte Aufgabennummern und Eingaben werden abgefangen', () => {
    for (const nr of [-5, 0, 1e9, Number.NaN]) expect(makeTask(nr, 'de').n).toBeGreaterThanOrEqual(1);
    const t = makeTask(1, 'de');
    for (const bad of ['', 'abc', '-3', '1e3', '999999999']) expect(checkTask(t, bad)).toBe('invalid');
    const c = makeTask(2, 'de');
    expect(checkTask(c, '9')).toBe('invalid');
    expect(checkTask(c, '1,5')).toBe('invalid');
  });
});

describe('Links, Beispiele, Texte und Bilder', () => {
  it('unsinnige Werte aus Links fallen auf sinnvolle zurück', () => {
    expect(readCorpus('xx')).toBe('wetter');
    expect(readStrategy(7)).toBe('zufall');
    expect(readInt('abc', 1, 5, 2)).toBe(2);
    expect(readInt(-9, 1, 5, 2)).toBe(1);
    expect(readInt(1e12, 1, 5, 2)).toBe(5);
    expect(readNum('x', 0.1, 3, 1)).toBe(1);
    const v = applied({ mode: 'quatsch', n: '9', w: -4, st: 500, sd: 0, tp: -1, k: 99, tx: 'z' });
    expect(v.mode).toBe('zaehlen');
    expect(v.n).toBe('1');
    expect(v.tx).toBe('wetter');
  });
  it('jedes Beispiel kommt vollständig an', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      const values = applied(preset.values as Record<string, unknown>);
      for (const [key, value] of Object.entries(preset.values)) expect(values[key], `${preset.id} ${key}`).toBe(value);
    }
  });
  it('Lernmaterial-Links setzen nur bekannte Werte', () => {
    for (const lang of LANGS) {
      const md = readFileSync(`src/content/simulations/${lang}/sprachmodell.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => new URLSearchParams(m[1]!));
      expect(links.length).toBeGreaterThan(8);
      for (const link of links) {
        for (const [key, value] of link) {
          if (key.startsWith('_')) continue;
          const def = sim.params.find((d) => d.key === key)!;
          expect(def, `${lang} ${key}`).toBeDefined();
          const out = sanitize(def, def.type === 'number' ? Number(value) : def.type === 'boolean' ? value === '1' : value);
          expect(String(def.type === 'boolean' ? (out ? 1 : 0) : out)).toBe(value);
        }
      }
    }
  });
  it('Texte: beide Sprachen haben dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    for (const key of Object.keys(de)) {
      const names = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]!))].sort();
      expect(names(en[key]!), key).toEqual(names(de[key]!));
    }
  });
  it('Werte der Startansicht sind gültig und Prozente deutsch mit Komma', () => {
    const v = defaultValues(sim.params);
    expect(v.mode).toBe('zaehlen');
    expect(percentText(0.375, 'de')).toBe('38 %');
    expect(percentText(0.3333, 'de', 1)).toBe('33,3 %');
    expect(percentText(0.3333, 'en', 1)).toBe('33.3 %');
    expect(percentText(0.005, 'de')).toBe('0,5 %');
    expect(total([{ word: 'a', count: 2 }])).toBe(2);
  });
  it('Bilder: jedes ist eingetragen; vorhandene sind nicht zu groß; Kacheln je Aufgabe', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      const path = `src/assets/sims/sprachmodell/${file}`;
      expect(doc, `${key} ${path}`).toContain(path);
      if (existsSync(path)) expect(readFileSync(path).length).toBeLessThanOrEqual(300 * 1024);
    }
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(IMAGES[TASK_TILE[k]!]).toBeDefined();
      for (const e of TASK_EXTRA[k]!) expect(IMAGES[e]).toBeDefined();
    }
  });
});
