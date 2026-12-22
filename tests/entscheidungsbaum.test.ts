/** Simulation „Entscheidungsbaum lernen“: Datensätze, Baum als Kurztext, Testen, Tiefe, Meldungen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { isPureNode, mistakes, questionsFor, treeLeaves, treePredict, treeQuestionCount, treeNodes, type DecisionNode } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/entscheidungsbaum';
import { DATASETS, dataSet, type DataSet } from '../src/simulations/informatik/entscheidungsbaum/datasets';
import {
  bestDepth,
  cleanPath,
  countText,
  decodeTree,
  decodeWishes,
  DEEPEST,
  depthTable,
  encodeTree,
  encodeWishes,
  learn,
  learnPhases,
  limitsFor,
  MAX_DEPTH,
  nearestLimit,
  nextMixed,
  offers,
  placeTree,
  questionText,
  regions,
  report,
  shortQuestion,
  testRun,
} from '../src/simulations/informatik/entscheidungsbaum/model';
import { PRESETS } from '../src/simulations/informatik/entscheidungsbaum/presets';
import { handMessage } from '../src/simulations/informatik/entscheidungsbaum/scene-build';
import { dataMessage } from '../src/simulations/informatik/entscheidungsbaum/scene-data';
import { depthMessage } from '../src/simulations/informatik/entscheidungsbaum/scene-depth';
import { learnMessage, ratingText } from '../src/simulations/informatik/entscheidungsbaum/scene-learn';
import { judgeText } from '../src/simulations/informatik/entscheidungsbaum/scene-quiz';
import { testMessage } from '../src/simulations/informatik/entscheidungsbaum/scene-test';
import { STRINGS } from '../src/simulations/informatik/entscheidungsbaum/strings';
import { buildGoals, checkTask, judgeBuild, makeTask, TASK_COUNT, taskFacts } from '../src/simulations/informatik/entscheidungsbaum/tasks';
import { IMAGES } from '../src/simulations/informatik/entscheidungsbaum/tiles';

type Lang = 'de' | 'en';
const LANGS: readonly Lang[] = ['de', 'en'];
const KINDS = ['gini', 'entropy', 'errors'] as const;
/** Textzugriff wie in der Simulation; unbekannte Schlüssel und offene Platzhalter fallen auf. */
const view = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text „${key}“ fehlt (${lang})`);
    return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
  },
});
const clean = (s: string) => {
  expect(s).not.toMatch(/\{\w+\}|undefined|NaN/);
  expect(s.length).toBeGreaterThan(2);
};
const score = (ds: DataSet, tree: DecisionNode, part: 'train' | 'test') => ds[part].length - mistakes(ds[part], (x) => treePredict(tree, x));
/** Kleinste Zahl an Fragen für einen fehlerfreien Baum (alle durchprobieren). */
function fewest(ds: DataSet, rows = ds.train, limit = 4): number {
  if (new Set(rows.map((r) => r.label)).size <= 1) return 0;
  if (limit === 0) return Infinity;
  let best = Infinity;
  for (const q of questionsFor(rows, ds.features)) {
    const yes = rows.filter((r) => (q.limit === null ? r.x[q.feature]! > 0 : r.x[q.feature]! <= q.limit));
    const no = rows.filter((r) => !yes.includes(r));
    best = Math.min(best, 1 + fewest(ds, yes, Math.min(limit, best) - 1) + fewest(ds, no, Math.min(limit, best) - 1));
  }
  return best;
}

describe('Datensätze', () => {
  it('sind vollständig, eindeutig und ohne Widerspruch in den Trainingsdaten', () => {
    for (const ds of DATASETS) {
      const all = [...ds.train, ...ds.test];
      expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
      for (const r of all) {
        expect(r.x).toHaveLength(ds.features.length);
        expect(ds.classes[r.label]).toBeDefined();
        expect(IMAGES[r.image]).toMatch(/\.webp$/);
        ds.features.forEach((f, i) => f.kind === 'yesno' && expect([0, 1]).toContain(r.x[i]));
      }
      for (const a of ds.train) for (const b of ds.train) if (a.x.join() === b.x.join()) expect(a.label, `${a.id} und ${b.id}`).toBe(b.label);
      expect(new Set(ds.train.map((r) => r.label)).size).toBe(ds.classes.length);
    }
  });
  it('die Tiere haben ihre echten Eigenschaften', () => {
    const { features, train, test } = dataSet('tiere');
    const of = (id: string) => Object.fromEntries(features.map((f, i) => [f.id, [...train, ...test].find((r) => r.id === id)!.x[i]]));
    expect(of('schnabeltier')).toMatchObject({ federn: 0, eier: 1, wasser: 1, beine: 1 });
    expect(of('guppy')).toMatchObject({ eier: 0, wasser: 1 });
    expect(of('strauss')).toMatchObject({ federn: 1, fliegt: 0 });
    expect(of('fledermaus')).toMatchObject({ federn: 0, eier: 0, fliegt: 1 });
    // Alle Vögel haben Federn, sonst niemand
    for (const r of [...train, ...test]) expect(r.x[0]).toBe(r.label === 1 ? 1 : 0);
  });
});

describe('Lernen', () => {
  it('liefert die Bäume und Trefferzahlen aus dem Steckbrief', () => {
    const want = { tiere: ['a-b', 12, 4], wetter: ['a25-b', 10, 4], post: ['a-b-d', 12, 4], obst: ['a149b140a141--b156--a151b149', 37, 38] } as const;
    for (const ds of DATASETS) {
      const { tree } = learn(ds);
      expect([encodeTree(tree), score(ds, tree, 'train'), score(ds, tree, 'test')]).toEqual(want[ds.id]);
    }
  });
  it('Tiere: „Federn?“ und „Legt es Eier?“ sind gleich gut, die Reihenfolge entscheidet', () => {
    const [a, b] = learn(dataSet('tiere')).steps[0]!.ranked;
    expect(a!.question.feature).toBe(0);
    expect(b!.question.feature).toBe(1);
    expect(a!.gain).toBeCloseTo(b!.gain, 12);
    expect(a!.after).toBeCloseTo(1 / 3, 12);
  });
  it('mit weniger Fragen als gelernt geht es bei den kleinen Datensätzen nicht', () => {
    for (const id of ['tiere', 'wetter', 'post']) expect(fewest(dataSet(id)), id).toBe(treeQuestionCount(learn(dataSet(id)).tree));
  });
  it('nur Fehler zählen bleibt bei den E-Mails zu früh stehen', () => {
    const ds = dataSet('post');
    const { tree, steps } = learn(ds, { mix: 'errors' });
    expect(treeQuestionCount(tree)).toBe(1);
    expect(score(ds, tree, 'train')).toBe(10);
    expect(steps.some((s) => s.reason === 'useless')).toBe(true);
  });
  it('eine weggelassene Klasse wird nie vorhergesagt', () => {
    const ds = dataSet('tiere');
    for (const w of [0, 1, 2])
      for (const mix of KINDS) {
        const { tree } = learn(ds, { without: w, mix });
        for (const n of treeNodes(tree)) expect(n.counts[w]).toBe(0);
        expect(report(tree, ds.test, 3).matrix.every((r) => r[w] === 0)).toBe(true);
      }
  });
  it('zeigt jeden Schritt erst als Bewertung, dann als Wahl', () => {
    const { steps, tree } = learn(dataSet('tiere'));
    const phases = learnPhases(steps, tree);
    expect(phases.map((p) => p.kind)).toEqual(['rate', 'choose', 'stop', 'rate', 'choose', 'stop', 'stop', 'done']);
    expect(phases.at(-1)!.tree).toBe(tree);
  });
});

describe('Baum als Kurztext', () => {
  it('Hin- und Rückweg ergeben denselben Baum', () => {
    for (const ds of DATASETS)
      for (const mix of KINDS)
        for (let d = 0; d <= MAX_DEPTH; d++) {
          const { tree } = learn(ds, { mix, maxDepth: d });
          const code = encodeTree(tree);
          expect(code).not.toMatch(/-$/);
          expect(code.length).toBeLessThanOrEqual(120);
          expect(encodeTree(decodeTree(code, ds))).toBe(code);
        }
  });
  it('unsinnige Links ergeben einen gültigen Baum', () => {
    const ds = dataSet('tiere');
    for (const code of ['', '----', 'zz', 'a9', 'aaaaaaaa', 'h', 'c-a-b-d-e', 'abcdeabcdeabcde', 'a'.repeat(120), '-a-b', '<b>']) {
      const tree = decodeTree(code, ds);
      expect(Math.max(...treeNodes(tree).map((n) => n.path.length))).toBeLessThanOrEqual(MAX_DEPTH);
      for (const n of treeNodes(tree)) expect(n.rows.length).toBeGreaterThan(0);
    }
    expect(encodeTree(decodeTree('a', dataSet('wetter')))).toBe('');
    expect(encodeTree(decodeTree('a99', dataSet('wetter')))).toBe('');
    // Eine Frage, die nichts teilt, wird übergangen; der Rest bleibt an seiner Stelle
    expect(encodeTree(decodeTree('aa--b', ds))).toBe('a-b');
  });
  it('räumt den gewählten Ast auf', () => {
    const tree = decodeTree('a-b', dataSet('tiere'));
    expect(cleanPath(tree, 'njn')).toBe('nj');
    expect(cleanPath(tree, 'jj')).toBe('j');
    expect(cleanPath(tree, 'xyz')).toBe('');
  });
});

describe('Selbst bauen', () => {
  it('bietet je Merkmal eine Frage und nennt nutzlose', () => {
    const ds = dataSet('tiere');
    const list = offers(ds, ds.train, new Map());
    expect(list.map((o) => o.useful)).toEqual([true, true, true, true, true]);
    const birds = ds.train.filter((r) => r.label === 1);
    expect(offers(ds, birds, new Map()).map((o) => o.useful)).toEqual([false, false, true, true, false]);
  });
  it('findet Grenzen und merkt sich Wünsche', () => {
    const ds = dataSet('wetter');
    const limits = limitsFor(ds.train, 0);
    expect(limits).toContain(12.5);
    expect(limits).toHaveLength(9);
    expect(nearestLimit(limits, 12)).toBe(12.5);
    expect(nearestLimit([], 3)).toBeNull();
    const m = decodeWishes('a25', ds);
    expect(m.get(0)).toBe(12.5);
    expect(encodeWishes(m)).toBe('a25');
    expect(decodeWishes('b3zz', ds).size).toBe(0);
    expect(offers(ds, ds.train, m)[0]!.question.limit).toBe(12.5);
  });
  it('führt mit „nächster gemischter Ast“ bis zum fertigen Baum', () => {
    for (const ds of DATASETS.slice(0, 3)) {
      let code = '';
      for (let i = 0; i < 12; i++) {
        const tree = decodeTree(code, ds);
        const path = nextMixed(tree, ds);
        if (path === null) break;
        const node = treeNodes(tree).find((n) => n.path === path)!;
        expect(isPureNode(node)).toBe(false);
        // Einfach der gelernten Lösung folgen
        code = encodeTree(learn(ds, { maxDepth: Math.min(MAX_DEPTH, path.length + 1) }).tree);
      }
      expect(nextMixed(decodeTree(code, ds), ds)).toBeNull();
    }
  });
});

describe('Testen und Tiefe', () => {
  it('der Testlauf hat für jedes Beispiel genau ein Ergebnis und stimmt mit der Auswertung überein', () => {
    for (const ds of DATASETS) {
      const { tree } = learn(ds);
      const results = testRun(tree, ds.test).filter((s) => s.result !== null);
      expect(results.map((s) => s.example)).toEqual(ds.test.map((_, i) => i));
      const r = report(tree, ds.test, ds.classes.length);
      expect(results.filter((s) => s.result === ds.test[s.example]!.label)).toHaveLength(r.right);
      expect(r.matrix.flat().reduce((a, b) => a + b, 0)).toBe(r.total);
    }
  });
  it('Schnabeltier und Guppy werden falsch zugeordnet', () => {
    const ds = dataSet('tiere');
    const { tree } = learn(ds);
    expect(ds.test.filter((r) => treePredict(tree, r.x) !== r.label).map((r) => r.id)).toEqual(['schnabeltier', 'guppy']);
  });
  it('Überanpassung: Trainingsfehler fallen auf 0, Testfehler steigen wieder', () => {
    const rows = depthTable(dataSet('obst'));
    expect(rows).toHaveLength(DEEPEST + 1);
    expect(rows.map((r) => r.train)).toEqual([20, 6, 3, 3, 0, 0, 0]);
    expect(rows.map((r) => r.test)).toEqual([20, 8, 2, 2, 6, 6, 6]);
    expect(bestDepth(rows)).toBe(2);
  });
  it('die Flächen decken das Diagramm ab und sagen dasselbe voraus wie der Baum', () => {
    const box = { x0: 54, x1: 92, y0: 50, y1: 110 };
    for (const { tree } of depthTable(dataSet('obst'))) {
      const list = regions(tree, box);
      expect(list).toHaveLength(treeLeaves(tree).length);
      expect(list.reduce((s, r) => s + (r.x1 - r.x0) * (r.y1 - r.y0), 0)).toBeCloseTo(38 * 60, 6);
      for (let x = 54.3; x < 92; x += 1.7)
        for (let y = 50.3; y < 110; y += 2.3) {
          const inside = list.filter((r) => x > r.x0 && x <= r.x1 && y > r.y0 && y <= r.y1);
          expect(inside).toHaveLength(1);
          expect(inside[0]!.label).toBe(treePredict(tree, [x, y]));
        }
    }
  });
  it('der gezeichnete Baum hat Platz: kein Knoten liegt auf einem anderen', () => {
    for (const { tree } of depthTable(dataSet('obst'))) {
      const placed = placeTree(tree);
      expect(placed).toHaveLength(treeNodes(tree).length);
      for (const p of placed) {
        expect(p.at - p.room / 2).toBeGreaterThanOrEqual(-1e-9);
        for (const q of placed) if (p !== q && p.level === q.level) expect(Math.abs(p.at - q.at)).toBeGreaterThanOrEqual((p.room + q.room) / 2 - 1e-9);
      }
    }
  });
});

describe('Meldungen', () => {
  it('haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const vars = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
    for (const [k, s] of Object.entries(STRINGS.de)) expect(vars((STRINGS.en as Record<string, string>)[k]!), k).toEqual(vars(s));
  });
  it('lösen in jeder Ansicht und bei jedem Schritt alle Platzhalter auf', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const ds of DATASETS)
        for (const hidden of [false, true]) {
          for (const test of [false, true]) {
            const rows = test ? ds.test : ds.train;
            rows.forEach((_, at) => clean(dataMessage(v, ds, { rows, test, at, hidden }).text));
          }
          for (const mix of KINDS)
            for (const maxDepth of [1, 3]) {
              const { tree, steps } = learn(ds, { mix, maxDepth });
              const phases = learnPhases(steps, tree);
              phases.forEach((p, at) => {
                clean(learnMessage(v, ds, { phases, at, mix, feature: null, without: null, hidden }).text);
                for (const c of p.step.ranked) clean(ratingText(v, c, mix));
              });
              const stops = testRun(tree, ds.test);
              for (let at = 0; at <= stops.length; at++) clean(testMessage(v, ds, { tree, rows: ds.test, stops, at, test: true, own: false, without: null, hidden }).text);
              for (const n of treeNodes(tree)) clean(handMessage(v, ds, { tree, path: n.path, wishes: new Map(), preview: true }).text);
            }
        }
      const rows = depthTable(dataSet('obst'));
      for (let depth = 0; depth <= DEEPEST; depth++) clean(depthMessage(v, { rows, depth, show: 'beide', hidden: false }).text);
    }
  });
  it('schreiben Fragen und Anzahlen richtig', () => {
    const [de, en] = [view('de'), view('en')];
    const w = dataSet('wetter');
    expect(questionText(w, { feature: 0, limit: 12.5 }, 'de', de.fmt).replace(/\s/g, ' ')).toBe('Temperatur ≤ 12,5 °C?');
    expect(shortQuestion(w, { feature: 0, limit: 12.5 }, 'en', en.fmt)).toBe('temp. ≤ 12.5?');
    expect(questionText(dataSet('tiere'), { feature: 1, limit: null }, 'de', de.fmt)).toBe('Legt es Eier?');
    expect(countText(dataSet('tiere'), [4, 0, 1], 'de')).toBe('4 Säugetiere, 1 Fisch');
    expect(countText(dataSet('post'), [1, 1], 'de')).toBe('1 Spam-Mail, 1 erwünschte Mail');
  });
  it('verraten in verdeckten Aufgaben nichts', () => {
    const ds = dataSet('tiere');
    const { tree, steps } = learn(ds);
    const phases = learnPhases(steps, tree);
    const v = view('de');
    expect(learnMessage(v, ds, { phases, at: 1, mix: 'gini', feature: null, without: null, hidden: true }).text).not.toContain('Federn');
    expect(dataMessage(v, ds, { rows: ds.test, test: true, at: 2, hidden: true }).text).not.toContain('Säugetier');
    const stops = testRun(tree, ds.test);
    expect(testMessage(v, ds, { tree, rows: ds.test, stops, at: 7, test: true, own: false, without: null, hidden: true }).text).not.toMatch(/Fisch|Säugetier/);
    expect(testMessage(v, ds, { tree, rows: ds.test, stops, at: stops.length, test: true, own: false, without: null, hidden: true }).text).not.toContain('67');
    expect(depthMessage(v, { rows: depthTable(dataSet('obst')), depth: 4, show: 'beide', hidden: true }).text).not.toMatch(/\d/);
  });
});

describe('Aufgaben', () => {
  const many = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('wechseln durch zwölf Arten auf zwei Niveaus und sind reproduzierbar', () => {
    expect(new Set(many.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of many) expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
    expect(makeTask(37)).toEqual(makeTask(37));
  });
  it('haben eine richtige und erreichbare Lösung', () => {
    for (const t of many) {
      for (const l of LANGS) {
        clean(t.question[l]);
        clean(t.solution[l]);
      }
      if (t.build) {
        expect(checkTask(t, t.build.model), `Aufgabe ${t.n}`).toBe('ok');
        expect(checkTask(t, '')).toBe('invalid');
        continue;
      }
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      expect(checkTask(t, right.replace('.', ','))).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        t.options.forEach((_, i) => i !== t.answer && expect(checkTask(t, String(i + 1))).toBe('wrong'));
        expect(checkTask(t, '9')).toBe('invalid');
      } else expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    }
  });
  it('Prozentaufgaben gehen glatt auf, Dezimalzahlen dürfen gerundet sein', () => {
    for (const t of many.filter((x) => x.kind === 3)) {
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(checkTask(t, `${t.answer} %`)).toBe('ok');
    }
    for (const t of many.filter((x) => x.tolerance > 0)) {
      expect(checkTask(t, t.answer.toFixed(2).replace('.', ','))).toBe('ok');
      expect(t.answer).toBeLessThanOrEqual(0.5);
    }
  });
  it('die Tiefenaufgabe hat genau ein bestes Ergebnis', () => {
    for (const t of many.filter((x) => x.errors)) {
      const { test, train } = t.errors!;
      expect(test.filter((e) => e === Math.min(...test))).toHaveLength(1);
      expect(test.indexOf(Math.min(...test)) + 1).toBe(t.answer);
      train.forEach((e, i) => i && expect(e).toBeLessThanOrEqual(train[i - 1]!));
    }
  });
  it('Bauaufgaben sind mit der erlaubten Zahl lösbar, aber nicht mit weniger', () => {
    for (const g of [...buildGoals.EASY, ...buildGoals.HARD]) expect(fewest(g.ds), g.model).toBe(g.maxQuestions);
  });
  it('beurteilen eigene Bäume nach ihrer Wirkung', () => {
    const t = makeTask(6);
    // Andere Reihenfolge, gleiche Wirkung
    expect(checkTask(t, 'cd')).toBe('ok');
    expect(judgeBuild(t.build!, 'b')).toMatchObject({ why: 'mixed', count: 2 });
    expect(judgeBuild(t.build!, 'bd--c')).toMatchObject({ why: 'long', used: 3 });
    for (const l of LANGS) for (const code of ['b', 'd', 'bd--c']) clean(judgeText(view(l), judgeBuild(t.build!, code)!));
  });
  it('zeigen bei Merkfragen immer die erste Antwort als richtige', () => {
    for (const t of many.filter((x) => x.kind === 5 || x.kind === 11)) {
      const f = [...taskFacts.WORDS, ...taskFacts.DEEP].find((x) => x.q === t.question)!;
      expect(t.options![t.answer]).toBe(f.items[0]);
    }
  });
});

describe('Beispiele der Simulation', () => {
  it('benutzen nur bekannte Regler und gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    const params = new Map<string, (typeof sim.params)[number]>(sim.params.map((p) => [p.key, p]));
    for (const p of PRESETS)
      for (const [k, x] of Object.entries(p.values)) {
        const d = params.get(k);
        expect(d, `${p.id}: ${k}`).toBeDefined();
        if (d?.type === 'choice') expect(d.options.map((o) => o.value)).toContain(x);
        if (d?.type === 'text') expect(String(x).length).toBeLessThanOrEqual(d.maxLength ?? 999);
      }
  });
  it('zeigen, was ihre Beschriftung verspricht', () => {
    const at = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string>;
    const ds = dataSet('tiere');
    const stop = testRun(learn(ds).tree, ds.test)[Number(at('test-platypus').st)]!;
    expect(ds.test[stop.example]!.id).toBe('schnabeltier');
    expect(stop.result).toBe(2);
    expect(treeLeaves(decodeTree(at('build-ready').bt!, ds)).every(isPureNode)).toBe(true);
  });
});
