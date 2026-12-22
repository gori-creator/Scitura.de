import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill, runSource } from '../src/sim-core/info';
import def from '../src/simulations/informatik/binaerbaum';
import { codeIn, COUNTERS, INSERT, PRINT_LINE, SEARCH, WALK } from '../src/simulations/informatik/binaerbaum/programs';
import { compareMessage, decodeGuesses, encodeGuesses } from '../src/simulations/informatik/binaerbaum/scene-compare';
import { deleteMessage } from '../src/simulations/informatik/binaerbaum/scene-delete';
import { heightMessage } from '../src/simulations/informatik/binaerbaum/scene-height';
import { insertMessage, insertState, nextPlace, slotName } from '../src/simulations/informatik/binaerbaum/scene-insert';
import { DECISIONS, searchMessage, searchState } from '../src/simulations/informatik/binaerbaum/scene-search';
import { walkMessage } from '../src/simulations/informatik/binaerbaum/scene-walk';
import { STRINGS } from '../src/simulations/informatik/binaerbaum/strings';
import { BASIC, checkTask, countLeaves, makeTask, TASK_COUNT } from '../src/simulations/informatik/binaerbaum/tasks';
import {
  ALL_ORDERS,
  at,
  bestHeight,
  build,
  CALC,
  caseOf,
  CASES,
  cheapest,
  childrenFit,
  cost,
  DEFAULT_VALUES,
  evaluate,
  find,
  freeSlots,
  height,
  labels,
  linearSteps,
  ORDERS,
  ORDERS_WITH_HEIGHT,
  parseOrder,
  parseValues,
  playDeletions,
  randomValues,
  reachable,
  remaining,
  remove,
  search,
  size,
  SIZES,
  STRUCTURES,
  substitutes,
  targetIn,
  traverse,
  violation,
  withValue,
  WORK,
  writeDeletions,
  type Tree,
} from '../src/simulations/informatik/binaerbaum/tree';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') =>
  ({
    lang,
    tr: (key: string, vars: Record<string, string | number> = {}) => {
      const s = (STRINGS[lang] as Record<string, string>)[key];
      if (s === undefined) throw new Error(`Text fehlt: ${key}`);
      return fill(s, vars);
    },
    fmt: { num: (x: number, d = 0) => formatNumber(x, lang, { maximumFractionDigits: d } as never) },
  }) as never;
const clean = (m: { text: string; tone: string }) => {
  expect(m.text).not.toMatch(/\{\w|undefined|NaN|null/);
  return m;
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const permute = (xs: number[]): number[][] => (xs.length ? xs.flatMap((x, i) => permute([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
const values = parseValues(DEFAULT_VALUES)!;
const tree = build(values);
const line = (t: Tree, o: 'pre' | 'in' | 'post') => labels(t, o).join(' ');
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/**
 * Übersetzt die Knoten-Schreibweise in drei Listen, damit der Interpreter die
 * gezeigten Programme wirklich ausführt. `None` als Kind wird zu -1.
 */
function runnable(code: string, t: Tree, call: string): string {
  const ids = new Map(traverse(t, 'pre').map((p, i) => [p, i]));
  const list = traverse(t, 'pre');
  const w = list.map((p) => at(t, p)!.value);
  const kid = (side: string) => list.map((p) => ids.get(p + side) ?? -1);
  const body = code
    .replace(/== None/g, '== -1')
    .replace(/!= None/g, '!= -1')
    .replace(/Knoten\(x\)/g, 'neu(x)')
    .replace(/k\.wert/g, 'W[k]')
    .replace(/k\.links/g, 'L[k]')
    .replace(/k\.rechts/g, 'R[k]');
  return [`W = [${w.join(', ')}]`, `L = [${kid('l').join(', ')}]`, `R = [${kid('r').join(', ')}]`, 'def neu(x):', '    W.append(x)', '    L.append(-1)', '    R.append(-1)', '    return len(W) - 1', body, call].join('\n');
}

describe('Suchbaum: Aufbau und Suche', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(height(tree)).toBe(4);
    expect(size(tree)).toBe(8);
    const see = (x: number) => search(tree, x).visited.map((p) => at(tree, p)!.value);
    expect(see(35)).toEqual([50, 30, 40, 35]);
    expect(see(65)).toEqual([50, 70, 60]);
    expect(line(tree, 'pre')).toBe('50 30 20 40 35 70 60 80');
    expect(line(tree, 'in')).toBe('20 30 35 40 50 60 70 80');
    expect(line(tree, 'post')).toBe('20 35 40 30 60 80 70 50');
  });
  it('Randfälle: leer, ein Knoten, doppelte Werte', () => {
    expect([height(null), size(null), search(null, 5).found]).toEqual([0, 0, false]);
    expect(freeSlots(null)).toEqual(['']);
    expect(height(build([7]))).toBe(1);
    expect(size(build([5, 5, 5]))).toBe(1);
  });
  it('alle Reihenfolgen von sechs Werten: Suchbaum, Inorder sortiert, Suche findet genau die vorhandenen', () => {
    for (const p of permute([1, 3, 5, 7, 9, 11])) {
      const t = build(p);
      expect(violation(t)).toBeNull();
      expect(labels(t, 'in').map(Number)).toEqual([1, 3, 5, 7, 9, 11]);
      expect(freeSlots(t)).toHaveLength(7);
      for (const x of range(0, 12)) {
        const run = search(t, x);
        expect(run.found).toBe(p.includes(x));
        expect(run.visited.length).toBeLessThanOrEqual(height(t));
        if (!run.found) expect(at(t, run.end)).toBeNull();
      }
    }
  });
  it('neue Werte werden immer Blätter, vorhandene Knoten bleiben', () => {
    for (const seed of range(1, 40)) {
      const list = randomValues(seed);
      list.forEach((x, k) => {
        const s = insertState(list, k);
        const place = nextPlace(s)!;
        const after = build(list.slice(0, k + 1));
        expect(at(after, place)).toMatchObject({ value: x, left: null, right: null });
        for (const p of traverse(s.tree, 'pre')) expect(at(after, p)!.value).toBe(at(s.tree, p)!.value);
      });
    }
  });
  it('zählt übrige Knoten und Linear Search', () => {
    const run = search(tree, 35);
    expect(range(0, 3).map((i) => remaining(tree, run, i))).toEqual([8, 4, 2, 1]);
    expect(linearSteps(values, 35)).toBe(8);
    expect(linearSteps(values, 50)).toBe(1);
    expect(linearSteps(values, 99)).toBe(8);
  });
  it('eigene Werte: gelesen oder abgelehnt', () => {
    expect(parseValues('5, 3;8')).toEqual([5, 3, 8]);
    for (const bad of ['', '1 2', '1 1 2', '-1 2 3', '1.5 2 3', '100 1 2', 'a b c', range(1, 11).join(' ')]) expect(parseValues(bad), bad).toBeNull();
  });
  it('„Neue Zahlen“: brauchbare Bäume und Suchziele', () => {
    for (const seed of range(1, 99)) {
      const list = randomValues(seed);
      expect(parseValues(list.join(' '))).toEqual(list);
      expect(height(build(list))).toBeGreaterThanOrEqual(4);
      expect(search(build(list), targetIn(list, seed)).visited.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('Löschen', () => {
  it('jeder Wert, jeder Ersatz: danach fehlt nur dieser Wert und der Baum bleibt ein Suchbaum', () => {
    for (const seed of range(1, 60)) {
      const list = randomValues(seed);
      const t = build(list);
      for (const x of list) {
        const node = at(t, find(t, x)!)!;
        const subs = substitutes(node);
        expect(subs).toHaveLength(caseOf(node) === 'two' ? 2 : 0);
        for (const s of subs.length ? subs : [undefined]) {
          const rest = remove(t, x, s);
          expect(violation(rest)).toBeNull();
          expect(labels(rest, 'in').map(Number)).toEqual(sorted(list.filter((y) => y !== x)));
          if (s !== undefined) expect(at(rest, find(t, x)!)!.value).toBe(s);
        }
        // Aus den beiden Teilbäumen passen nur diese beiden Werte an die Stelle
        for (const y of list) if (y !== x && subs.length && find(t, y)!.startsWith(find(t, x)!)) expect(violation(withValue(removeQuiet(t, y), find(t, x)!, y)) === null).toBe(subs.includes(y));
      }
    }
  });
  /** Entfernt y, ohne die Stelle von x zu ändern, falls y unter x liegt. */
  const removeQuiet = (t: Tree, y: number): Tree => {
    const p = find(t, y)!;
    const node = at(t, p)!;
    return caseOf(node) === 'two' ? remove(t, y, substitutes(node)[1]) : remove(t, y);
  };
  it('liest und schreibt die Folge im Link', () => {
    const raw = '50:60 20 30';
    const run = playDeletions(tree, raw);
    expect(writeDeletions(run.list)).toBe(raw);
    expect(line(run.tree, 'in')).toBe('35 40 60 70 80');
    // Ungültiges beendet die Folge
    expect(playDeletions(tree, '50 20').list).toEqual([]);
    expect(playDeletions(tree, '50:35').list).toEqual([]);
    expect(playDeletions(tree, '20 99 30').list).toHaveLength(1);
    expect(playDeletions(tree, '').list).toEqual([]);
    expect(playDeletions(build([1, 2, 3]), '1 2 3').tree).toBeNull();
  });
  it('Wurzel 50: Ersatz 40 oder 60', () => expect(substitutes(tree!)).toEqual([40, 60]));
});

describe('Durchlaufen und Programme', () => {
  it('Rechenbaum: Wert und Schreibweisen', () => {
    expect(evaluate(CALC)).toBe(49);
    expect(line(CALC, 'pre')).toBe('· + 3 4 − 9 2');
    expect(line(CALC, 'in')).toBe('3 + 4 · 9 − 2');
    expect(line(CALC, 'post')).toBe('3 4 + 9 2 − ·');
    expect(3 + 4 * 9 - 2).toBe(37);
  });
  it('gezeigte Programme liefern dasselbe wie das Modell', () => {
    for (const seed of [1, 2, 3, 4]) {
      const list = randomValues(seed);
      const t = build(list);
      ORDERS.forEach((o) => expect(runSource(runnable(WALK[o], t, `${o === 'in' ? 'inorder' : o === 'pre' ? 'preorder' : 'postorder'}(0)`)).output).toEqual(labels(t, o)));
      const targets = [...list, 10, 99];
      const out = runSource(runnable(SEARCH, t, targets.map((x) => `print(suche(0, ${x}))`).join('\n'))).output;
      expect(out).toEqual(targets.map((x) => (list.includes(x) ? 'True' : 'False')));
      const count = { anzahl: size(t), hoehe: height(t), blaetter: countLeaves(t) };
      for (const id of ['anzahl', 'hoehe', 'blaetter'] as const) expect(runSource(runnable(COUNTERS[id], t, 'print(f(0))')).output).toEqual([String(count[id])]);
      // Alle Werte mit dem Einfügeprogramm eintragen, auch einen doppelt
      const calls = [...list, list[2]!].map((x) => `w = einfuegen(w, ${x})`).join('\n');
      const all = runnable(`${INSERT}\n${WALK.pre}`, null, `w = -1\n${calls}\npreorder(w)`);
      expect(runSource(all).output).toEqual(labels(t, 'pre'));
    }
  });
  it('markierte Zeile ist die Ausgabe; englische Namen', () => {
    for (const o of ORDERS) expect(WALK[o].split('\n')[PRINT_LINE[o] - 1]!.trim()).toBe('print(k.wert)');
    for (const code of [SEARCH, INSERT, ...Object.values(WALK), ...Object.values(COUNTERS)]) expect(codeIn(code, 'en')).not.toMatch(/wert|links|rechts|suche|einfuegen|Knoten/);
    expect(SEARCH.split('\n')[3]!.trim()).toBe('return True');
    expect(SEARCH.split('\n')[8]!.trim()).toBe('return False');
  });
  it('Preorder als Einfügefolge ergibt denselben Baum', () => {
    for (const seed of range(1, 30)) {
      const t = build(randomValues(seed));
      expect(build(labels(t, 'pre').map(Number))).toEqual(t);
    }
  });
});

describe('Höhe', () => {
  it('Anteile der 5040 Reihenfolgen sind abgezählt', () => {
    const count: Record<number, number> = {};
    for (const p of permute(range(1, 7))) {
      const h = height(build(p));
      count[h] = (count[h] ?? 0) + 1;
    }
    expect(count).toEqual(ORDERS_WITH_HEIGHT);
    expect(Object.values(count).reduce((a, b) => a + b)).toBe(ALL_ORDERS);
  });
  it('Ziel noch erreichbar?', () => {
    expect(reachable([], 'flach')).toBe(true);
    expect(reachable([4, 2, 6], 'flach')).toBe(true);
    expect(reachable([3], 'flach')).toBe(false);
    expect(reachable([4, 1], 'flach')).toBe(false);
    expect(reachable([1, 7, 2], 'kette')).toBe(true);
    expect(reachable([4], 'kette')).toBe(false);
    expect(reachable([3, 1, 2], 'frei')).toBe(true);
  });
  it('kleinste Höhe', () => {
    expect([0, 1, 2, 3, 4, 7, 8, 1023, 1024].map(bestHeight)).toEqual([0, 1, 2, 2, 3, 3, 4, 10, 11]);
    expect(parseOrder('4498x26')).toEqual([4, 2, 6]);
  });
});

describe('Vergleich', () => {
  it('Suche: Schritte an echten Bäumen nachgezählt', () => {
    const mid = (a: number, b: number): number[] => (a > b ? [] : [(a + b) >> 1, ...mid(a, ((a + b) >> 1) - 1), ...mid(((a + b) >> 1) + 1, b)]);
    const worst = (t: Tree, n: number) => Math.max(...range(1, n).map((x) => search(t, x).visited.length));
    for (const n of [7, 127]) {
      expect(worst(build(mid(1, n)), n)).toBe(cost('suchen', 'flach', n));
      expect(worst(build(range(1, n)), n)).toBe(cost('suchen', 'kette', n));
    }
    expect(cost('suchen', 'flach', 1023)).toBe(10);
    expect(cost('suchen', 'flach', 1048575)).toBe(20);
    expect(cost('suchen', 'liste', 1023)).toBe(1023);
  });
  it('Sieger je Arbeit und Wert der gemischten Arbeit', () => {
    for (const n of SIZES) {
      expect(cheapest('suchen', n)).toEqual(['feld', 'flach']);
      expect(cheapest('einfuegen', n)).toEqual(['liste']);
      expect(cheapest('kleinster', n)).toEqual(['feld']);
    }
    for (const n of [127, 1023, 1048575]) expect(cheapest('wechsel', n)).toEqual(['flach']);
    expect(STRUCTURES.map((s) => cost('wechsel', s, 1023))).toEqual([10 + 1023 + 11, 1 + 1024, 11 + 11, 1024 + 1024]);
  });
  it('Vorhersagen im Link', () => {
    const g = { suchen: 'flach', kleinster: 'feld' } as const;
    expect(encodeGuesses(g)).toBe('b-f');
    expect(decodeGuesses('b-f')).toEqual(g);
    expect(decodeGuesses('xyz')).toEqual({});
  });
});

describe('Meldungen', () => {
  it('Suchen: jede falsche Entscheidung wird erklärt', () => {
    for (const lang of LANGS)
      for (const x of [35, 65, 50, 0, 99]) {
        const { run } = searchState(values, x, 0);
        for (const step of range(0, run.steps.length)) {
          const s = { values, x, bad: false, hidden: false, ...searchState(values, x, step) };
          clean(searchMessage(view(lang), { ...s, wrong: null }));
          for (const wrong of DECISIONS.filter((d) => step < run.steps.length && d !== run.steps[step]!.act)) expect(clean(searchMessage(view(lang), { ...s, wrong })).tone).toBe('no');
        }
      }
    const end = { values, x: 35, bad: false, hidden: false, wrong: null, ...searchState(values, 35, 4) };
    expect(searchMessage(view('de'), end).text).toBe('35 gefunden: 4 Knoten angesehen. Linear Search in der Liste braucht 8 Vergleiche.');
  });
  it('Einfügen: Hinweis nennt den Knoten, an dem der falsche Weg abzweigt', () => {
    const s = { ...insertState(values, 7), bad: false, hidden: false };
    expect(nextPlace(s)).toBe('lrl');
    expect(slotName(view('de'), s.tree, 'lrl')).toBe('links unter 40');
    expect(insertMessage(view('de'), { ...s, wrong: 'rll' }).text).toContain('35 ist kleiner als 50');
    expect(insertMessage(view('de'), { ...s, wrong: 'lrr' }).text).toContain('35 ist kleiner als 40');
    for (const lang of LANGS)
      for (const k of range(0, 8)) {
        const st = { ...insertState(values, k), bad: false, hidden: false };
        clean(insertMessage(view(lang), { ...st, wrong: null }));
        if (k < 8) for (const p of freeSlots(st.tree)) if (p !== nextPlace(st)) expect(clean(insertMessage(view(lang), { ...st, wrong: p })).tone).toBe('no');
      }
  });
  it('Löschen: Fälle und falsche Ersatzwerte', () => {
    for (const lang of LANGS)
      for (const pick of values) {
        const node = at(tree, find(tree, pick)!)!;
        const base = { tree, list: [], pick, bad: false, hidden: false };
        clean(deleteMessage(view(lang), { ...base, sure: false, wrong: null }));
        for (const c of CASES.filter((x) => x !== caseOf(node))) expect(clean(deleteMessage(view(lang), { ...base, sure: false, wrong: c })).tone).toBe('no');
        if (caseOf(node) === 'two') for (const y of values.filter((v) => !substitutes(node).includes(v))) expect(clean(deleteMessage(view(lang), { ...base, sure: true, wrong: String(y) })).tone).toBe('no');
      }
    const root = { tree, list: [], pick: 50, sure: true, bad: false, hidden: false };
    expect(deleteMessage(view('de'), { ...root, wrong: '30' }).text).toContain('Links steht noch 40');
    expect(deleteMessage(view('de'), { ...root, wrong: '70' }).text).toContain('Rechts steht noch 60');
    for (const lang of LANGS) {
      clean(deleteMessage(view(lang), { ...root, pick: null, wrong: null, list: [{ x: 50, sub: 60 }] }));
      clean(deleteMessage(view(lang), { ...root, pick: null, wrong: null, tree: null }));
    }
  });
  it('Durchlaufen: jeder falsche Knoten wird erklärt', () => {
    for (const lang of LANGS)
      for (const kind of ['suchbaum', 'rechnung'] as const)
        for (const order of ORDERS) {
          const t = kind === 'rechnung' ? CALC : tree;
          const path = traverse(t, order);
          for (const step of range(0, path.length)) {
            const s = { tree: t, kind, order, path, step, bad: false, hidden: false };
            clean(walkMessage(view(lang), { ...s, wrong: null }));
            if (step < path.length) for (const wrong of path) if (wrong !== path[step]) expect(clean(walkMessage(view(lang), { ...s, wrong })).tone).toBe('no');
          }
        }
    const s = { tree, kind: 'suchbaum', order: 'in', path: traverse(tree, 'in'), step: 0, bad: false, hidden: false } as const;
    expect(walkMessage(view('de'), { ...s, wrong: '' }).text).toContain('linke Teilbaum von 50');
    expect(walkMessage(view('de'), { ...s, wrong: 'rl' }).text).toContain('60 steht rechts von 50');
  });
  it('Höhe und Vergleich', () => {
    for (const lang of LANGS) {
      for (const goal of ['frei', 'flach', 'kette'] as const) for (const o of ['', '4', '1', '3', '4261357', '1234567', '3124567']) clean(heightMessage(view(lang), { order: parseOrder(o), goal, hidden: false }));
      for (const work of WORK)
        for (const n of SIZES) {
          clean(compareMessage(view(lang), { work, n, guesses: {}, hidden: false }));
          for (const s of STRUCTURES) expect(clean(compareMessage(view(lang), { work, n, guesses: { [work]: s }, hidden: false })).tone).toBe(cheapest(work, n).includes(s) ? 'ok' : 'no');
        }
    }
  });
});

describe('Üben', () => {
  it('Aufgaben 1 bis 300 sind lösbar und eindeutig', () => {
    for (const n of range(1, 300)) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const lang of LANGS) {
        for (const s of [t.question[lang], t.solution[lang], t.code?.[lang] ?? '']) expect(s).not.toMatch(/undefined|NaN|null/);
        if (t.options) {
          const names = t.options.map((o) => o[lang]);
          expect(new Set(names).size, `${n}`).toBe(names.length);
          expect(names.length, `${n}`).toBeGreaterThanOrEqual(3);
        }
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer)), `${n}`).toBe('ok');
    }
  });
  const each = (kind: number, f: (t: ReturnType<typeof makeTask>) => void) => range(0, 40).forEach((r) => f(makeTask(kind + r * TASK_COUNT)));
  it('„Ist das ein Suchbaum?“: Fehler ist nur im Teilbaum zu sehen', () => {
    let bad = 0;
    each(6, (t) => {
      const v = violation(t.tree);
      const right = t.options![t.answer]!.de;
      if (v === null) expect(right).toMatch(/^Ja/);
      else {
        bad++;
        expect(right).toBe(`Nein, ${at(t.tree, v)!.value} steht im falschen Teilbaum.`);
        // Eltern und Kinder passen: Die übliche Abkürzung reicht nicht
        expect(childrenFit(t.tree)).toBe(true);
      }
    });
    expect(bad).toBeGreaterThan(20);
  });
  it('Reihenfolge beim Einfügen: genau eine Antwort ergibt den Baum', () => {
    each(10, (t) => {
      const same = t.options!.map((o) => line(build(o.de.split(', ').map(Number)), 'pre') === line(t.tree, 'pre'));
      expect(same.filter(Boolean)).toHaveLength(1);
      expect(same[t.answer]).toBe(true);
    });
  });
  it('Ersatz der Wurzel: genau eine Antwort ist möglich', () => {
    each(8, (t) => expect(t.options!.map((o) => substitutes(t.tree!).includes(Number(o.de))).filter(Boolean)).toHaveLength(1));
  });
  it('Programm-Aufgaben laufen im Interpreter', () => {
    each(12, (t) => expect(runSource(runnable(t.code!.de, t.tree, 'print(f(0))')).output).toEqual([String(t.answer)]));
  });
  it('unbrauchbare Eingaben', () => {
    expect(['', 'x', '0', '9'].map((s) => checkTask(makeTask(1), s))).toEqual(Array(4).fill('invalid'));
  });
});

describe('Beschreibung der Simulation', () => {
  it('Texte und Voreinstellungen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    const keys: string[] = def.params.map((p) => p.key);
    for (const p of def.presets ?? [])
      expect(
        Object.keys(p.values).every((k) => keys.includes(k)),
        p.id,
      ).toBe(true);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
  });
});
