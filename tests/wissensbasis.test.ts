/**
 * Simulation „Wissensbasis und Schlussfolgern“: Logik-Maschine gegen eine
 * unabhängige Fixpunktrechnung, Suchreihenfolge, Tiefengrenze, Zählungen,
 * Aufgaben, Meldungen, Beispiele und Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import sim, { stepIn } from '../src/simulations/informatik/wissensbasis';
import {
  ANIMALS,
  animalKb,
  animalOf,
  FAMILY_RULES,
  familyKb,
  FEATURES,
  featuresOf,
  formula,
  maskOf,
  orderedRules,
  PARENTS,
  PEOPLE,
  question,
  QUERIES,
  sentence,
  SPECIES,
  THING,
} from '../src/simulations/informatik/wissensbasis/kb';
import { backward, explain, forward, isVar, keyOf, lit, NEQ, rowStates, type Kb, type Literal, type Rule } from '../src/simulations/informatik/wissensbasis/model';
import { PRESETS } from '../src/simulations/informatik/wissensbasis/presets';
import { counts, derivedList, factMessage } from '../src/simulations/informatik/wissensbasis/scene-facts';
import { answerText, queryMessage, queryResult } from '../src/simulations/informatik/wissensbasis/scene-query';
import { forwardMessage, speciesFound, verdictText } from '../src/simulations/informatik/wissensbasis/scene-forward';
import { compare, waysMessage, WAYS } from '../src/simulations/informatik/wissensbasis/scene-ways';
import { flies, frogFacts, limitMessage, limitResult, LIMITS, loopResult, provable, WORLD, type LimitState } from '../src/simulations/informatik/wissensbasis/scene-limits';
import { showSolution } from '../src/simulations/informatik/wissensbasis/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/wissensbasis/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/wissensbasis/tasks';
import { IMAGES } from '../src/simulations/informatik/wissensbasis/tiles';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    return s!.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  },
});

/* ---------------- Unabhängige zweite Umsetzung: alle Grundaussagen ---------------- */

/** Setzt jede Konstante für jede Variable ein, bis nichts Neues entsteht (Schicht für Schicht). */
function reference(kb: Kb): Set<string> {
  const consts = [...new Set(kb.facts.flatMap((f) => f.a))];
  const known = new Set(kb.facts.map(keyOf));
  const negated = new Set(kb.rules.flatMap((r) => r.body.filter((b) => b.not).map((b) => b.p)));
  const ground = (r: Rule): Record<string, string>[] => {
    const vars = [...new Set([r.head, ...r.body].flatMap((l) => l.a.filter(isVar)))];
    let envs: Record<string, string>[] = [{}];
    for (const v of vars) envs = envs.flatMap((e) => consts.map((c) => ({ ...e, [v]: c })));
    return envs;
  };
  const sub = (l: Literal, e: Record<string, string>) => `${l.p}(${l.a.map((a) => e[a] ?? a).join(',')})`;
  const holds = (l: Literal, e: Record<string, string>) => {
    if (l.p === NEQ) return (e[l.a[0]!] ?? l.a[0]) !== (e[l.a[1]!] ?? l.a[1]);
    return l.not ? !known.has(sub(l, e)) : known.has(sub(l, e));
  };
  const fix = (rules: readonly Rule[]) => {
    for (let more = true; more; ) {
      more = false;
      for (const r of rules)
        for (const e of ground(r))
          if (r.body.every((b) => holds(b, e)) && !known.has(sub(r.head, e))) {
            known.add(sub(r.head, e));
            more = true;
          }
    }
  };
  fix(kb.rules.filter((r) => !r.body.some((b) => b.not)));
  fix(kb.rules.filter((r) => r.body.some((b) => b.not)));
  expect([...negated].every((p) => p === 'flugunfaehig')).toBe(true);
  return known;
}

const offMasks = (): string[] => Array.from({ length: 64 }, (_, m) => PARENTS.map((_, i) => (m & (1 << i) ? String(i + 1) : '')).join(''));

/** Alle Ziele eines Prädikats mit Namen und Variablen. */
const familyGoals = (): Literal[] => {
  const out: Literal[] = [];
  for (const p of ['elternteil', 'grosselternteil', 'geschwister', 'vorfahre']) {
    out.push(lit(p, 'X', 'Y'));
    for (const a of PEOPLE) out.push(lit(p, a, 'X'), lit(p, 'X', a), lit(p, a, 'greta'));
  }
  return out;
};
const fits = (goal: Literal, key: string): boolean => {
  const [, p, args] = /^(\w+)\((.*)\)$/.exec(key)!;
  if (p !== goal.p) return false;
  const a = args!.split(',');
  return goal.a.every((t, i) => isVar(t) || t === a[i]);
};

describe('Familie: Vorwärts- und Rückwärtsverkettung', () => {
  it('Vorwärtsverkettung stimmt mit der Fixpunktrechnung überein (alle 64 Faktenkombinationen)', () => {
    for (const off of offMasks()) {
      const kb = familyKb(off);
      expect([...forward(kb).known.keys()].sort(), off).toEqual([...reference(kb)].sort());
    }
  });

  it('Rückwärtsverkettung liefert dieselben Lösungen (alle Ziele, alle Kombinationen)', () => {
    const goals = familyGoals();
    for (const off of offMasks()) {
      const kb = familyKb(off);
      const all = [...reference(kb)];
      for (const goal of goals) {
        const res = backward(kb, goal);
        expect(res.aborted).toBe(false);
        expect(res.solutions.map(keyOf).sort(), `${off} ${keyOf(goal)}`).toEqual(all.filter((k) => fits(goal, k)).sort());
      }
    }
  });

  it('Ein entfernter Fakt macht nie neue Aussagen ableitbar', () => {
    for (const off of offMasks()) {
      const before = new Set(forward(familyKb(off)).known.keys());
      for (const n of '123456') for (const k of forward(familyKb(off + n)).known.keys()) expect(before.has(k), `${off}+${n} ${k}`).toBe(true);
    }
  });

  it('mit vollständiger Familie: 4 Großelternteile, 4 Geschwister, 11 Vorfahren', () => {
    expect(counts(derivedList(''))).toEqual([4, 4, 11]);
    expect(derivedList('123456')).toEqual([]);
    expect(keyOf(derivedList('')[4]!.lit)).toBe('geschwister(ben,clara)');
    expect(keyOf(derivedList('')[10]!.lit)).toBe('vorfahre(anna,david)');
  });

  it('Lösungen kommen in der Reihenfolge der Tiefensuche', () => {
    const goal = lit('vorfahre', 'anna', 'X');
    const order = (o: 'gut' | 'rek' | 'links') => backward(familyKb('', orderedRules(o)), goal).solutions.map((s) => s.a[1]);
    expect(order('gut')).toEqual(['ben', 'clara', 'david', 'emma', 'greta', 'felix']);
    expect(order('rek')).toEqual(['greta', 'david', 'emma', 'felix', 'ben', 'clara']);
    expect([...order('links')].sort()).toEqual([...order('gut')].sort());
    expect(backward(familyKb(), lit('elternteil', 'ben', 'X')).solutions.map((s) => s.a[1])).toEqual(['david', 'emma']);
  });

  it('die Tiefengrenze wird immer eingehalten', () => {
    for (const order of ['gut', 'rek', 'links'] as const)
      for (const depth of [1, 2, 3, 4, 5, 8, 12]) {
        for (const goal of [lit('vorfahre', 'anna', 'X'), lit('vorfahre', 'X', 'greta')]) {
          const res = backward(familyKb('', orderedRules(order)), goal, { maxDepth: depth });
          expect(res.depth).toBeLessThanOrEqual(depth);
          const rules = res.rows.filter((r) => r.kind === 'rule');
          for (const row of rules) {
            let n = 0;
            for (let p = row.id; p >= 0; p = res.rows[p]!.parent) if (res.rows[p]!.kind === 'rule') n++;
            expect(n).toBeLessThanOrEqual(depth);
          }
        }
      }
    expect(loopResult('links', 5).cuts).toBeGreaterThan(0);
    expect(loopResult('gut', 5).cuts).toBe(0);
    expect(loopResult('rek', 5).cuts).toBe(0);
  });

  it('Linksrekursion ohne wirksame Grenze bricht bei der Schrittzahl ab statt zu hängen', () => {
    const res = backward(familyKb('', orderedRules('links')), lit('vorfahre', 'anna', 'X'), { maxDepth: 100000, maxSteps: 500 });
    expect(res.aborted).toBe(true);
    expect(res.steps.length).toBeLessThanOrEqual(500);
  });

  it('geprüfte Regeln, von Hand gerechnet: vorfahre(anna, greta)', () => {
    // anna: Regel 3, 4; ben: 3, 4; david: 3, 4; emma: 3 (Erfolg) = 7
    expect(backward(familyKb(), lit('vorfahre', 'anna', 'greta'), { first: true }).checked).toBe(7);
    // vorwärts: 3 Runden zu je 4 Regeln
    expect(forward(familyKb(), [lit('vorfahre', 'anna', 'greta')]).checked).toBe(12);
    // Fakt ohne Regelanwendung
    expect(backward(familyKb(), lit('elternteil', 'anna', 'ben')).checked).toBe(0);
  });
});

/* ---------------- Tiere ---------------- */

const randomFeatures = (seed: number) => {
  const rand = seededRandom(seed);
  return FEATURES.filter(() => rand() < 0.45);
};

describe('Tierregeln', () => {
  it('Vorwärtsverkettung = Fixpunktrechnung (400 Merkmalsmengen, mit und ohne Zusatzregeln)', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const features = seed <= ANIMALS.length ? [...ANIMALS[seed - 1]!.features] : randomFeatures(seed);
      for (const o of [{}, { exception: false }, { wrong: true }]) {
        const kb = animalKb(features, o);
        expect([...forward(kb).known.keys()].sort(), `${seed}`).toEqual([...reference(kb)].sort());
      }
    }
  });

  it('Rückwärtsverkettung beweist genau die vorwärts abgeleiteten Aussagen', () => {
    const preds = [...SPECIES, 'vogel', 'saeugetier', 'amphibie', 'wirbeltier', 'flugunfaehig', 'fliegt'];
    for (let seed = 1; seed <= 200; seed++) {
      const kb = animalKb(randomFeatures(seed * 13), { wrong: seed % 3 === 0 });
      const all = reference(kb);
      for (const p of preds) expect(backward(kb, lit(p, THING)).solutions.length > 0, `${seed} ${p}`).toBe(all.has(`${p}(${THING})`));
    }
  });

  it('ohne die Ausnahme macht ein entferntes Merkmal nie neue Aussagen ableitbar', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const features = randomFeatures(seed * 31);
      const full = new Set(forward(animalKb(features, { exception: false })).known.keys());
      for (const f of features) for (const k of forward(animalKb(features.filter((x) => x !== f), { exception: false })).known.keys()) expect(full.has(k)).toBe(true);
    }
  });

  it('jedes Beispieltier wird als genau seine Art erkannt', () => {
    for (const a of ANIMALS) {
      const found = speciesFound(forward(animalKb(a.features)));
      expect(found, a.id).toEqual(a.id === 'fledermaus' ? [] : [a.id]);
    }
  });

  it('Pinguin: Runden und geprüfte Regeln von Hand', () => {
    const kb = animalKb(animalOf('pinguin').features);
    const res = forward(kb);
    expect(res.rounds[0]!.added).toEqual(['vogel(tier)']);
    expect(res.rounds[1]!.added).toEqual(['pinguin(tier)', 'wirbeltier(tier)']);
    expect(res.rounds[2]!.added).toEqual(['flugunfaehig(tier)']);
    expect(res.checked).toBe(49);
    expect(forward(kb, [lit('pinguin', THING)]).checked).toBe(24);
    expect(backward(kb, lit('pinguin', THING), { first: true }).checked).toBe(2);
    expect(res.known.has('fliegt(tier)')).toBe(false);
    expect(forward(animalKb(animalOf('papagei').features)).known.has('fliegt(tier)')).toBe(true);
  });

  it('die Begründungskette nennt Voraussetzungen vor Folgerungen', () => {
    const res = forward(animalKb(animalOf('frosch').features));
    const chain = explain(res.known, 'frosch(tier)').map((d) => keyOf(d.lit));
    expect(chain.at(-1)).toBe('frosch(tier)');
    expect(chain.indexOf('amphibie(tier)')).toBeGreaterThan(chain.indexOf('kaulquappe(tier)'));
  });

  it('Merkmale aus dem Link werden geprüft', () => {
    expect(featuresOf('hund', '')).toEqual([...animalOf('hund').features]);
    expect(featuresOf('hund', '2'.repeat(12))).toEqual([...animalOf('hund').features]);
    expect(featuresOf('quatsch', '')).toEqual([...ANIMALS[0]!.features]);
    expect(featuresOf('hund', maskOf(['federn']))).toEqual(['federn']);
    expect(maskOf([])).toBe('0'.repeat(12));
  });
});

describe('Ansichten', () => {
  it('Vergleich beider Wege', () => {
    expect(compare('pin', 'x')).toMatchObject({ checkedForward: 24, checkedBackward: 2 });
    expect(compare('welches', 'hund')).toMatchObject({ checkedForward: 24, checkedBackward: 10 });
    expect(compare('vor', 'x')).toMatchObject({ checkedForward: 12, checkedBackward: 7 });
    expect(compare('gross', 'x')).toMatchObject({ checkedForward: 4, checkedBackward: 1 });
    expect(compare('frosch', 'x').answer).toBeNull();
    for (const way of WAYS)
      for (const a of ANIMALS) {
        const c = compare(way, a.id);
        expect(c.answer !== null).toBe(c.forward.found);
      }
  });

  it('geschlossene Welt, Ausnahme, falsche Regel', () => {
    expect(WORLD.map((c) => provable(c, false))).toEqual([false, false, false]);
    expect(provable(WORLD[0]!, true)).toBe(true);
    expect(provable(WORLD[2]!, true)).toBe(true);
    expect([flies('pinguin', true), flies('pinguin', false), flies('papagei', true), flies('papagei', false)]).toEqual([false, true, true, true]);
    expect(frogFacts(false)).not.toContain('fliegt');
    expect(frogFacts(true)).toEqual(expect.arrayContaining(['vogel', 'fliegt', 'frosch']));
  });

  it('Zeilenzustände: am Ende ist jede Zeile entschieden', () => {
    for (let q = 1; q <= QUERIES.length; q++) {
      const res = queryResult('', q);
      const { visible, states } = rowStates(res, res.steps.length - 1);
      expect(visible).toBe(res.rows.length);
      for (const row of res.rows) expect(states.get(row.id), `${q}:${row.id}`).not.toBe('open');
      expect(rowStates(res, 0).visible).toBe(1);
    }
  });

  it('Meldungen und Ergebnisse in beiden Sprachen ohne offene Platzhalter', () => {
    const texts: string[] = [];
    for (const lang of ['de', 'en'] as const) {
      const v = tv(lang);
      for (const off of ['', '1', '123456']) texts.push(factMessage(v, { off, sel: 1, showRules: false, blind: false, hidden: false }));
      for (let q = 1; q <= QUERIES.length; q++) {
        const res = queryResult('', q);
        for (let at = 0; at < res.steps.length; at++) texts.push(queryMessage(v, { off: '', q, at, blind: false, hidden: false }));
        texts.push(answerText(v, q, res), answerText(v, q, res, 0), question(QUERIES[q - 1]!, lang), formula(QUERIES[q - 1]!, { lang }));
      }
      for (const a of ANIMALS)
        for (let round = 0; round <= 5; round++) {
          texts.push(forwardMessage(v, { tier: a.id, features: a.features, round, why: '', blind: round % 2 === 0, hidden: false }));
          texts.push(verdictText(v, forward(animalKb(a.features))));
        }
      for (const way of WAYS) texts.push(waysMessage(v, { way, tier: 'hund', hidden: false }));
      for (const gr of LIMITS)
        for (const added of [false, true])
          for (const gx of [1, 2, 3]) {
            const s: LimitState = { gr, gx, added, exception: added, order: 'links', depth: 5, at: 3, hidden: false };
            texts.push(limitMessage(v, s), limitResult(v, s) ?? '-');
            expect(limitMessage(v, { ...s, hidden: true })).not.toContain('{');
          }
    }
    for (const t of texts) {
      expect(t).not.toMatch(/[{}]|undefined|NaN/);
      expect(t.length).toBeGreaterThan(0);
    }
  });

  it('jeder Textschlüssel hat Deutsch und Englisch', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const lang of ['de', 'en'] as const) for (const [k, s] of Object.entries(STRINGS[lang])) expect(s.length, k).toBeGreaterThan(0);
  });

  it('Sätze und Formeln', () => {
    expect(sentence(lit('geschwister', 'david', 'emma'), 'de')).toBe('David und Emma sind Geschwister');
    expect(formula(lit('vorfahre', 'X', 'greta'), { lang: 'en' })).toBe('ancestor(X, greta)');
    expect(formula(lit('elternteil', 'anna', 'ben'), { lang: 'de', blind: true })).not.toContain('anna(');
    expect(FAMILY_RULES.map((r) => r.id)).toEqual([1, 2, 3, 4]);
  });
});

/* ---------------- Aufgaben ---------------- */

describe('Aufgaben 1 bis 999', () => {
  it('Lösung wird angenommen, Antworten sind verschieden, Text passt', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const lang of ['de', 'en'] as const) {
        const all = [t.question[lang], t.solution[lang], ...t.given.map((g) => g[lang]), ...(t.options ?? []).map((o) => o[lang])];
        for (const s of all) expect(s, `${n}`).not.toMatch(/[{}]|undefined|NaN/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size, `${n} ${t.options.map((o) => o.de).join('|')}`).toBe(t.options.length);
      }
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(t.solution.de.startsWith(`${t.answer}`) || t.solution.de.startsWith(`Es sind ${t.answer}`), `${n} ${t.solution.de}`).toBe(true);
      }
      expect(makeTask(n)).toEqual(t);
    }
  }, 60000);

  it('Lösungen stimmen mit einer unabhängigen Rechnung aus den gezeigten Zeilen überein', () => {
    const factsOf = (lines: string[]) => lines.filter((l) => /^\w+\(\w+, \w+\)\.$/.test(l)).map((l) => /^(\w+)\((\w+), (\w+)\)/.exec(l)!).map((m) => lit(m[1]!, m[2]!, m[3]!));
    for (let n = 2; n <= 999; n += TASK_COUNT) {
      const t = makeTask(n);
      const kb: Kb = { facts: factsOf(t.given.map((g) => g.de)), rules: FAMILY_RULES };
      const goal = /(\w+)\((\w+), (\w+)\)/.exec(t.question.de)!;
      expect(t.answer === 0, `${n}`).toBe(reference(kb).has(`${goal[1]}(${goal[2]},${goal[3]})`));
    }
    for (let n = 3; n <= 999; n += TASK_COUNT) {
      const t = makeTask(n);
      const kb: Kb = { facts: factsOf(t.given.map((g) => g.de)), rules: FAMILY_RULES };
      const goal = /\?-\s(\w+)\((\w+), X\)/.exec(t.question.de)!;
      expect(t.answer, `${n}`).toBe([...reference(kb)].filter((k) => k.startsWith(`${goal[1]}(${goal[2]},`)).length);
    }
  });

  it('Zahlenantworten und Unsinn', () => {
    const t = makeTask(3);
    for (const bad of ['', 'x', '-1', '1,5', '1000']) expect(checkTask(t, bad)).toBe('invalid');
    expect(checkTask(makeTask(1), '9')).toBe('invalid');
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: null, tries: 0 })).toBe(false);
  });

  it('beide Antworten kommen bei „beweisbar?“ vor', () => {
    const seen = new Set(Array.from({ length: 40 }, (_, i) => makeTask(2 + i * TASK_COUNT).answer));
    expect([...seen].sort()).toEqual([0, 1]);
  });
});

describe('Einstellungen, Beispiele, Bilder', () => {
  const param = (key: string) => sim.params.find((d) => d.key === key)!;

  it('jedes Beispiel kommt mit allen Werten an', () => {
    for (const preset of PRESETS)
      for (const [k, x] of Object.entries(preset.values)) {
        expect(param(k), `${preset.id}.${k}`).toBeDefined();
        expect(valuesEqual(sanitize(param(k), x) as never, x as never), `${preset.id}.${k}`).toBe(true);
      }
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
  });

  it('unsinnige Links werden abgefangen', () => {
    const bad: [string, unknown, unknown][] = [
      ['mode', 'x', 'fakten'],
      ['sel', -4, 1],
      ['q', '99', '5'],
      ['tg', 500, 12],
      ['gx', 0, 1],
      ['qn', 1e9, 999],
      ['ro', 'quer', 'links'],
      ['add', 'ja', false],
    ];
    for (const [k, x, want] of bad) expect(sanitize(param(k), x), k).toBe(want);
    expect(stepIn('zz', 7)).toBe(7);
    expect(stepIn('-3', 7)).toBe(7);
    expect(stepIn('99999', 7)).toBe(7);
    expect(stepIn('3', 7)).toBe(3);
    for (const off of ['abc', '999999', '111111']) expect(() => familyKb(off)).not.toThrow();
  });

  it('jedes Bild liegt vor oder steht in der Wunschliste, und jedes steht in docs/BILDER.md', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(doc).toContain(`src/assets/sims/wissensbasis/${file}`);
      if (!existsSync(`src/assets/sims/wissensbasis/${file}`)) expect(wish).toContain(file);
    }
    const thumb = readFileSync('src/simulations/informatik/wissensbasis/thumb.svg', 'utf8');
    expect(thumb).not.toContain('<text');
  });
});

describe('Wissensbasis: Bilder der Übungsaufgaben', () => {
  it('verraten bei „Welches Tier?“ die Antwort nicht', () => {
    for (let n = 5; n <= 999; n += TASK_COUNT) expect(makeTask(n).photo, String(n)).toBe('lupe');
  });
});
