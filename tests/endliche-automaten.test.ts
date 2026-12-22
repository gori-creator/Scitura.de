/**
 * Tests der Simulation „Endliche Automaten“
 * (src/simulations/informatik/endliche-automaten): Alltagsautomaten gegen eine
 * unabhängige Beschreibung, jede Musterlösung gegen ihre Sprache für alle
 * Wörter bis zur Länge 8, Bewertung eigener Automaten, Tabellen, Aufgaben,
 * Beispiele und Texte. Der Kern selbst: tests/automaten-kern.test.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import { accepts, addState, complete, decodeDfa, difference, emptyDfa, encodeDfa, isComplete, minimalStates, missingCount, removeState, run, setTarget, toggleAccept, words, type Dfa } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/endliche-automaten';
import {
  bare,
  cleanWord,
  EVERYDAY,
  everydayById,
  judge,
  languageById,
  LANGUAGES,
  parseCells,
  randomDfa,
  tableExample,
  tableOf,
  wordText,
  wrongCells,
  type EverydayId,
  type LangId,
} from '../src/simulations/informatik/endliche-automaten/model';
import { verdictText } from '../src/simulations/informatik/endliche-automaten/scene-build';
import { everydayText } from '../src/simulations/informatik/endliche-automaten/scene-everyday';
import { tableMessage, type TableState } from '../src/simulations/informatik/endliche-automaten/scene-table';
import { wordMessage } from '../src/simulations/informatik/endliche-automaten/scene-word';
import { STRINGS } from '../src/simulations/informatik/endliche-automaten/strings';
import { checkTask, makeTask, pathText, TASK_COUNT } from '../src/simulations/informatik/endliche-automaten/tasks';
import { IMAGES } from '../src/simulations/informatik/endliche-automaten/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');

describe('Alltagsautomaten', () => {
  /** Unabhängig beschrieben: Zustand nach einer Folge von Ereignissen. */
  const model: Record<EverydayId, (w: string) => number> = {
    kreuz: (w) => (w.endsWith('M') ? 1 : 0),
    licht: (w) => w.length % 3,
    ampel: (w) => {
      let phase = 0;
      for (const c of w) if ((phase === 0) === (c === 'T')) phase = (phase + 1) % 4;
      return phase;
    },
    tuer: (w) => (w.endsWith('132') ? 3 : w.endsWith('13') ? 2 : w.endsWith('1') ? 1 : 0),
    trank: (w) => {
      let cent = 0;
      for (const c of w) cent = c === 'N' ? (cent >= 150 ? 0 : cent) : Math.min(150, cent + (c === 'E' ? 50 : 100));
      return cent / 50;
    },
    lift: (w) => [...w].reduce((f, c) => Math.max(0, Math.min(2, f + (c === 'H' ? 1 : -1))), 0),
  };
  it('jedes Gerät verhält sich für alle Folgen bis zur Länge 7 wie beschrieben', () => {
    for (const e of EVERYDAY) for (const w of words(e.dfa.alphabet, 7)) expect(run(e.dfa, w).path[w.length], `${e.id} ${w}`).toBe(model[e.id](w));
  });
  it('sind vollständig und haben Namen für alle Zustände und Ereignisse', () => {
    for (const e of EVERYDAY) {
      expect(isComplete(e.dfa)).toBe(true);
      expect(e.states).toHaveLength(e.dfa.states.length);
      expect(e.events).toHaveLength(e.dfa.alphabet.length);
      for (const lang of ['de', 'en'] as const) {
        expect(new Set(e.states.map((s) => s[lang])).size).toBe(e.states.length);
        expect(e.limit[lang].length).toBeGreaterThan(15);
      }
    }
    expect(everydayById('gibtesnicht').id).toBe('kreuz');
  });
  it('Meldungen nennen Ereignis und beide Zustände, bei gleichem Zustand „bleibt“', () => {
    const e = everydayById('kreuz');
    expect(everydayText(de, { e, word: '' })).toContain('gesperrt');
    expect(everydayText(de, { e, word: 'M' })).toBe('Münze: von „gesperrt“ nach „frei“.');
    expect(everydayText(de, { e, word: 'MM' })).toContain('bleibt bei „frei“');
    expect(everydayText(view('en'), { e, word: 'MD' })).toBe('push: from “unlocked” to “locked”.');
  });
});

describe('Sprachen', () => {
  it('jede Musterlösung stimmt für alle Wörter bis zur Länge 8', () => {
    for (const l of LANGUAGES) for (const w of words(l.dfa.alphabet, 8)) expect(accepts(l.dfa, w), `${l.id}: ${w}`).toBe(l.has(w));
  });
  it('keine Musterlösung hat einen Zustand zu viel; jeder Zustand hat eine Bedeutung', () => {
    for (const l of LANGUAGES) {
      expect(minimalStates(l.dfa), l.id).toBe(l.dfa.states.length);
      expect(l.memory).toHaveLength(l.dfa.states.length);
      expect(encodeDfa(l.dfa).length).toBeLessThanOrEqual(60);
      expect(decodeDfa(encodeDfa(l.dfa), l.dfa.alphabet.join(''))).toEqual(l.dfa);
    }
    expect(new Set(LANGUAGES.map((l) => l.id)).size).toBe(12);
  });
  it('kleinste Zahl von Zuständen eines vollständigen Automaten: Werte aus dem Steckbrief', () => {
    const want: Partial<Record<LangId, number>> = { enda: 2, ab: 3, endab: 3, anfab: 4, max2: 4, geru: 4, bin3: 3, drei: 3, mita: 2, gerade: 2, wechsel: 4, komma: 5 };
    for (const [id, n] of Object.entries(want)) expect(minimalStates(languageById(id)!.dfa, true), id).toBe(n);
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const path = (id: LangId, w: string) => run(languageById(id)!.dfa, w).path.join('');
    expect(path('ab', 'baab')).toBe('00112');
    expect(path('bin3', '1100')).toBe('01000');
    expect(path('bin3', '101')).toBe('0122');
    expect(run(languageById('anfab')!.dfa, 'bab').stuck).toBe(0);
    expect(run(everydayById('tuer').dfa, '12132').path.join('')).toBe('010123');
  });
  it('Binärzahlen durch 3: gegen echte Division für 0 bis 255', () => {
    const d = languageById('bin3')!.dfa;
    for (let n = 0; n < 256; n++) expect(accepts(d, n.toString(2)), String(n)).toBe(n % 3 === 0);
  });
  it('Wörter werden auf das Alphabet und die Länge gekürzt', () => {
    expect(cleanWord('a1b2 A', ['a', 'b'])).toBe('ab');
    expect(cleanWord('a'.repeat(40), ['a'])).toHaveLength(12);
    expect(wordText('')).toBe('ε');
  });
  it('Meldungen beim Lesen: Start, Schritt, Ende und fehlender Pfeil', () => {
    const d = languageById('anfab')!.dfa;
    const at = (word: string, pos: number) => wordMessage(de, { d, word, pos });
    expect(at('ab', 0).text).toContain('Start in q0');
    expect(at('ab', 1).text).toBe('Zeichen 1 von 2 ist a: von q0 nach q1.');
    expect(at('ab', 2)).toMatchObject({ tone: 'ok' });
    expect(at('a', 1)).toMatchObject({ tone: 'no' });
    expect(at('ba', 2)).toMatchObject({ tone: 'no', text: 'Nicht akzeptiert: Beim Zeichen Nr. 1 (b) fehlte der Pfeil.' });
    expect(wordMessage(de, { d: emptyDfa('ab'), word: 'a', pos: 0 }).text).toContain('Noch kein Automat');
    for (const l of LANGUAGES)
      for (const w of words(l.dfa.alphabet, 4))
        for (let pos = 0; pos <= w.length; pos++) {
          const m = wordMessage(view('en'), { d: l.dfa, word: w, pos });
          expect(m.text).not.toMatch(/undefined|null|NaN|\{/);
          if (pos === w.length && pos > 0) expect(m.tone).toBe(l.has(w) ? 'ok' : 'no');
        }
  });
});

describe('Eigene Automaten bewerten', () => {
  const goal = languageById('endab')!;
  it('leer, ohne Start, ohne Endzustand, frei', () => {
    expect(judge(emptyDfa('ab'), goal).kind).toBe('empty');
    expect(judge({ ...goal.dfa, start: null }, goal).kind).toBe('nostart');
    expect(judge(toggleAccept(goal.dfa, 2), goal).kind).toBe('noaccept');
    expect(judge(languageById('anfab')!.dfa, null)).toEqual({ kind: 'free', states: 3, missing: 2 });
  });
  it('jede Musterlösung und ihre vollständige Fassung sind richtig und so klein wie möglich', () => {
    for (const l of LANGUAGES)
      for (const d of [l.dfa, complete(l.dfa)!]) {
        const v = judge(d, l);
        expect(v, l.id).toEqual({ kind: 'ok', states: d.states.length, min: d.states.length });
      }
  });
  it('jeder einzelne verbogene Pfeil wird erkannt; das Gegenbeispiel ist das kürzeste', () => {
    for (const l of LANGUAGES)
      l.dfa.states.forEach((_, q) =>
        l.dfa.alphabet.forEach((_, s) => {
          for (let t = 0; t < l.dfa.states.length; t++) {
            if (l.dfa.delta[q]![s] === t) continue;
            const v = judge(setTarget(l.dfa, q, s, t), l);
            const bad = setTarget(l.dfa, q, s, t);
            const first = words(l.dfa.alphabet, 6).find((w) => accepts(bad, w) !== l.has(w));
            // Kein überflüssiger Zustand, also ändert jeder Eingriff die Sprache
            expect(v, `${l.id} q${q} ${s} → q${t}`).toEqual({ kind: 'wrong', word: first, should: l.has(first!) });
          }
        }),
      );
  });
  it('zu viele Zustände: richtig, aber mit Hinweis', () => {
    const extra = addState(goal.dfa)!;
    expect(judge(extra, goal)).toEqual({ kind: 'ok', states: 4, min: 3 });
    expect(verdictText(de, judge(extra, goal)).text).toContain('3 reichen');
    expect(judge(removeState(extra, 3), goal)).toMatchObject({ kind: 'ok', states: 3 });
  });
  it('Text je Urteil in beiden Sprachen vollständig', () => {
    const cases: Dfa[] = [emptyDfa('ab'), { ...goal.dfa, start: null }, toggleAccept(goal.dfa, 2), goal.dfa, addState(goal.dfa)!, setTarget(goal.dfa, 2, 0, 0), toggleAccept(goal.dfa, 0)];
    for (const lang of ['de', 'en'] as const) for (const d of cases) for (const g of [goal, null]) expect(verdictText(view(lang), judge(d, g)).text).not.toMatch(/\{|undefined|null/);
    // Das leere Wort als Gegenbeispiel wird ausgeschrieben
    expect(verdictText(de, judge(toggleAccept(goal.dfa, 0), goal)).text).toContain('leeres Wort (ε)');
  });
});

describe('Tabelle und Diagramm', () => {
  it('99 Beispiele: alle Zustände erreichbar und nötig, höchstens eine Lücke, wiederholbar', () => {
    const sizes = new Set<number>();
    for (let nr = 1; nr <= 99; nr++) {
      const d = tableExample(nr);
      sizes.add(d.states.length);
      expect(minimalStates(d)).toBe(d.states.length);
      expect(missingCount(d)).toBe(nr % 2 === 0 ? 1 : 0);
      expect(tableExample(nr)).toEqual(d);
      expect(wrongCells(tableOf(d), tableOf(d))).toEqual([]);
    }
    expect([...sizes].sort()).toEqual([2, 3, 4]);
  });
  it('Tabelle lesen: falsche Zeichen gelten als leer', () => {
    const d = tableExample(2);
    expect(parseCells('', d)).toBe('......');
    expect(parseCells('0x9-12345', d)).toBe('0..-12');
    expect(tableOf(bare(d))).toBe('------');
    expect(wrongCells('01.-12', '010-10')).toEqual([2, 5]);
  });
  it('Meldungen: offen, fertig, falsch, richtig', () => {
    const want = tableExample(3);
    const target = tableOf(want);
    const state = (cells: string, checked: boolean, dir: 'tab' | 'graph' = 'tab') => ({ nr: 3, dir, want, target, cells, selected: null, checked, editor: null }) as unknown as TableState;
    expect(tableMessage(de, state('........', false)).text).toBe('Noch 8 Zellen offen.');
    expect(tableMessage(de, state(target.slice(0, 7) + '.', false)).text).toBe('Noch eine Zelle offen.');
    expect(tableMessage(de, state(target, false)).text).toContain('Prüfen');
    expect(tableMessage(de, state(target, true))).toMatchObject({ tone: 'ok' });
    const off = (target[0] === '0' ? '1' : '0') + target.slice(1);
    expect(tableMessage(de, state(off, true))).toEqual({ tone: 'no', text: 'Ein Eintrag von 8 stimmt noch nicht.' });
    expect(tableMessage(de, state('--------', true, 'graph')).tone).toBe('no');
  });
  it('zufällige Automaten: kein Zustand ist überflüssig', () => {
    let seed = 1;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 30; i++) for (const n of [2, 3, 4]) expect(minimalStates(randomDfa(n, rand))).toBe(n);
  });
});

describe('Aufgaben', () => {
  const ROUNDS = 12;
  it('12 Arten auf zwei Niveaus, wiederholbar, Antworten eindeutig und prüfbar', () => {
    for (let n = 1; n <= TASK_COUNT * ROUNDS; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(makeTask(n)).toEqual(t);
      for (const s of [t.question, t.solution]) for (const lang of ['de', 'en'] as const) expect(s[lang]).not.toMatch(/undefined|NaN|qnull|\{/);
      if (t.options) {
        expect(t.options.length, `Aufgabe ${n}`).toBeGreaterThanOrEqual(2);
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const bad of ['', 'abc', '0x1', '-1']) expect(checkTask(t, bad)).toBe('invalid');
    }
  });
  it('Lösungen unabhängig nachgerechnet; genau eine Antwort ist richtig', () => {
    for (let r = 0; r < ROUNDS; r++) {
      const at = (kind: number) => makeTask(r * TASK_COUNT + kind);
      const right = (kind: number) => at(kind).options![at(kind).answer]!.de;
      const only = (kind: number, good: (s: string) => boolean) => {
        const list = at(kind).options!.map((o) => good(o.de));
        expect(list.filter(Boolean), `Aufgabe ${r * TASK_COUNT + kind}`).toHaveLength(1);
        expect(list[at(kind).answer]).toBe(true);
      };
      // 1: Ereignisse nacheinander anwenden
      const e = at(1).everyday!;
      const said = /geschieht: (.+)\. In welchem/.exec(at(1).question.de)![1]!.split(', ');
      const q = said.reduce((z, name) => e.dfa.delta[z]![e.events.findIndex((x) => x.de === name)]!, 0);
      expect(right(1)).toBe(e.states[q]!.de);
      // 2: Zustand am Ende
      const w2 = /Wort (\w+)\./.exec(at(2).question.de)![1]!;
      expect(right(2)).toBe(`q${run(at(2).show!, w2).path[4]}`);
      // 3: Tabelleneintrag
      const [, z, c] = /Zeile q(\d) und Spalte (\w)/.exec(at(3).question.de)!;
      expect(right(3)).toBe(`q${at(3).show!.delta[Number(z)]!['ab'.indexOf(c!)]}`);
      // 4: akzeptiert oder nicht
      const yes = !at(4).question.de.includes('nicht');
      only(4, (w) => accepts(at(4).show!, w) === yes);
      // 5: Zustände mal Zeichen
      const [, n5, k5] = /hat (\d+) Zustände und (\d+)/.exec(at(5).question.de)!;
      expect(at(5).answer).toBe(Number(n5) * Number(k5));
      // 6: nur eine der Regeln passt zum Diagramm
      only(6, (rule) => difference(LANGUAGES.find((l) => l.rule.de === rule)!.dfa, at(6).show!) === null);
      // 7 und 8: durch Aufzählen
      const d7 = at(7).show!;
      expect(at(7).answer).toBe(words(d7.alphabet, 6).find((w) => accepts(d7, w))!.length);
      expect(at(7).answer).toBeGreaterThanOrEqual(2);
      const d8 = at(8).show!;
      expect(at(8).answer).toBe(words(d8.alphabet, 3).filter((w) => w.length === 3 && accepts(d8, w)).length);
      // 9: Anfänge, die man unterscheiden muss (Myhill-Nerode)
      const l9 = LANGUAGES.find((l) => at(9).question.de.endsWith(l.rule.de))!;
      const short = words(l9.dfa.alphabet, 4);
      expect(at(9).answer).toBe(new Set(short.map((u) => short.map((v) => Number(l9.has(u + v))).join(''))).size);
      expect(l9.memory).toHaveLength(at(9).answer);
      // 10: nur ein Wort zeigt den Fehler
      const l10 = LANGUAGES.find((l) => at(10).question.de.includes(l.rule.de))!;
      only(10, (w) => accepts(at(10).show!, w) !== l10.has(w));
      // 11: alle anderen Eigenschaften haben einen Automaten
      only(11, (s) => !LANGUAGES.some((l) => l.title.de === s));
      // 12: nur ein Wort trifft auf einen fehlenden Pfeil
      only(12, (w) => run(at(12).show!, w).stuck >= 0);
    }
  });
  it('Weg als Text', () => {
    expect(pathText(languageById('ab')!.dfa, 'ab')).toBe('q0 –a→ q1 –b→ q2');
    expect(pathText(languageById('anfab')!.dfa, 'b')).toBe('q0 –b→ ✗');
  });
});

describe('Beispiele, Texte, Bilder', () => {
  const values = (id: string) => sim.presets!.find((q) => q.id === id)!.values as Record<string, string | number | boolean>;
  it('alle Beispiele sind gültige, sichtbare Werte', () => {
    for (const preset of sim.presets!) {
      const all = { ...defaultValues(sim.params), ...preset.values };
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((q) => q.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeTruthy();
        expect(sanitize(def, value), `${preset.id}: ${key}`).toBe(value);
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        // Beim Rätsel ist die Wahl des Automaten absichtlich verborgen
        expect(preset.id === 'riddle' && key === 'wa' ? !visible!(all) : visible ? visible(all) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
      const v = all as Record<string, string>;
      if (v.mode === 'alltag') expect(cleanWord(v.ev!, everydayById(v.ea!).dfa.alphabet, 30)).toBe(v.ev);
      if (v.mode === 'wort') expect(cleanWord(v.w!, languageById(v.wa!)!.dfa.alphabet)).toBe(v.w);
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    expect(new Set(sim.presets!.map((q) => q.id)).size).toBe(sim.presets!.length);
  });
  it('Beispiele zeigen, was ihr Name verspricht', () => {
    const own = (id: string) => judge(decodeDfa(String(values(id).cb), 'ab')!, languageById(String(values(id).zl)));
    expect(own('find-bug')).toEqual({ kind: 'wrong', word: 'abab', should: true });
    expect(own('too-many')).toEqual({ kind: 'ok', states: 3, min: 2 });
    const word = (id: string) => run(languageById(String(values(id).wa))!.dfa, String(values(id).w));
    expect(word('contains-ab').accepted).toBe(true);
    expect(word('binary3').accepted).toBe(true);
    expect(word('decimal').accepted).toBe(true);
    expect(word('error-state').stuck).toBe(0);
    expect(word('riddle').accepted).toBe(true);
    const d = tableExample(Number(values('draw-graph').tn));
    expect(d.states).toHaveLength(3);
  });
  it('Wertebereiche: Automat und Verlauf passen in den Link', () => {
    const max = (key: string) => (sim.params.find((q) => q.key === key) as { maxLength: number }).maxLength;
    let d = emptyDfa('abc');
    for (let i = 0; i < 8; i++) d = addState(d)!;
    expect(encodeDfa(d).length).toBeLessThanOrEqual(max('cb'));
    expect(4 * 2).toBeLessThanOrEqual(max('tc'));
    for (const q of sim.params) expect(q.key.startsWith('_')).toBe(false);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const [k, text] of Object.entries(STRINGS.de)) expect(marks(STRINGS.en[k as keyof typeof STRINGS.en]), k).toEqual(marks(text));
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(doc).toContain(`| \`${key}\` | \`src/assets/sims/endliche-automaten/${file}\``);
      expect(wish).toContain(`\`${file}\``);
    }
    expect(existsSync('src/simulations/informatik/endliche-automaten/thumb.svg')).toBe(true);
  });
});
