import { describe, expect, it } from 'vitest';
import { fill, runSource } from '../src/sim-core/info';
import def from '../src/simulations/informatik/listen';
import { canShift, CAPACITY, parseOwn, playShift, PROGRAMS, runField, shiftsNeeded, shiftSource, solveShift, sourceOf, values, type ShiftOp, type ShiftTask } from '../src/simulations/informatik/listen/field';
import { addressOf, costOf, goalOf, GROWS, JOBS, lastV, LINK_OPS, listOf, MEM_COLS, MEM_ROWS, memoryOf, MOVES, NONE, playLink, SOLUTION, walk, winnerOf, type LinkTask } from '../src/simulations/informatik/listen/linked';
import { compareMessage, decodeGuesses, encodeGuesses } from '../src/simulations/informatik/listen/scene-compare';
import { fieldMessage } from '../src/simulations/informatik/listen/scene-field';
import { linkMessage } from '../src/simulations/informatik/listen/scene-link';
import { found, memoryMessage, targetCell, type MemoryView } from '../src/simulations/informatik/listen/scene-memory';
import { guessOptions, shiftMessage } from '../src/simulations/informatik/listen/scene-shift';
import { STRINGS } from '../src/simulations/informatik/listen/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/listen/tasks';
import { formatNumber } from '../src/sim-core';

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
const clean = (s: string) => {
  expect(s).not.toMatch(/[{}]|undefined|NaN/);
  return s;
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('Feld: Programme', () => {
  const list = [31, 18, 42, 9, 27, 14];
  it('gibt Wert, Summe, Minimum und Fundstelle aus', () => {
    const out = (id: (typeof PROGRAMS)[number], i = 2, w = 9) => runField({ id, list, i, w }).output.join();
    expect(out('lesen')).toBe('42');
    expect(out('schreiben')).toBe('[31, 18, 9, 9, 27, 14]');
    expect(out('summe')).toBe('141');
    expect(out('minimum')).toBe('9');
    expect(out('suche')).toBe('3');
    expect(out('suche', 0, 99)).toBe('-1');
  });
  it('findet bei gleichen Werten den ersten', () => {
    expect(runField({ id: 'suche', list: [5, 7, 7], i: 0, w: 7 }).output).toEqual(['1']);
    expect(runField({ id: 'minimum', list: [4, 4], i: 0, w: 0 }).output).toEqual(['4']);
  });
  it('stimmt für alle Längen mit einer unabhängigen Rechnung überein', () => {
    for (const n of range(3, CAPACITY))
      for (const seed of range(1, 12)) {
        const f = values(n, seed);
        expect(new Set(f).size).toBe(n);
        expect(runField({ id: 'summe', list: f, i: 0, w: 0 }).output).toEqual([String(f.reduce((a, b) => a + b))]);
        const min = runField({ id: 'minimum', list: f, i: 0, w: 0 });
        expect(min.output).toEqual([String(Math.min(...f))]);
        expect(min.steps.at(-1)!.compares).toBe(n - 1);
        const k = seed % n;
        const s = runField({ id: 'suche', list: f, i: 0, w: f[k]! });
        expect(s.output).toEqual([String(k)]);
        expect(s.steps.at(-1)!.compares).toBe(k + 1);
      }
  });
  it('meldet einen Index hinter dem Ende als Fehler, der letzte geht noch', () => {
    for (const id of ['lesen', 'schreiben'] as const) {
      expect(runField({ id, list, i: 5, w: 1 }).error).toBeNull();
      const r = runField({ id, list, i: 6, w: 1 });
      expect(r.error?.code).toBe('indexRange');
      expect(r.steps.at(-1)).toMatchObject({ kind: 'error', line: 3, at: 6 });
    }
  });
  it('zeigt an jedem Schritt das Feld und die Variablen, die der Quelltext erzeugt', () => {
    const sum = runField({ id: 'summe', list: [4, 7, 1], i: 0, w: 0 });
    expect(sum.steps.map((s) => s.kind)).toEqual(['start', 'set', 'loop', 'read', 'loop', 'read', 'loop', 'read', 'done', 'print']);
    expect(sum.steps.filter((s) => s.kind === 'read').map((s) => [s.old, s.value])).toEqual([
      ['0', '4'],
      ['4', '11'],
      ['11', '12'],
    ]);
    const write = runField({ id: 'schreiben', list, i: 1, w: 50 });
    expect(write.steps[1]!.f).toEqual(list);
    expect(write.steps[2]).toMatchObject({ kind: 'write', at: 1, old: '18', value: '50', f: [31, 50, 42, 9, 27, 14] });
  });
  it('hebt nur Zeilen hervor, die es gibt', () => {
    for (const id of PROGRAMS) {
      const input = { id, list, i: 2, w: 9 };
      const n = sourceOf(input).split('\n').length;
      for (const s of runField(input).steps) expect(s.line >= 1 && s.line <= n).toBe(true);
    }
  });
  it('hat zu jedem Schritt einen vollständigen Satz', () => {
    for (const lang of LANGS)
      for (const id of PROGRAMS)
        for (const i of [2, 6])
          for (const w of [9, 99]) {
            const input = { id, list, i, w };
            const run = runField(input);
            run.steps.forEach((_, step) => clean(fieldMessage(view(lang), { input, run, step, hidden: false }).text));
          }
  });
  it('nimmt eigene Zahlen nur in gültiger Form an', () => {
    expect(parseOwn('4, 7,1 5;0')).toEqual([4, 7, 1, 5, 0]);
    for (const bad of ['', '5', '1,-2', '1,100', 'a,b', '1.5,2', '1,2,3,4,5,6,7,8,9,1,2']) expect(parseOwn(bad)).toBeNull();
  });
});

describe('Feld: Einfügen und Löschen', () => {
  const list = [88, 94, 24, 51, 60, 66];
  const t = (op: ShiftOp, p: number): ShiftTask => ({ op, list, p, w: 49 });
  it('braucht n − p bzw. n − 1 − p Verschiebungen', () => {
    expect(shiftsNeeded({ op: 'ein', p: 2, n: 6 })).toBe(4);
    expect(shiftsNeeded({ op: 'aus', p: 2, n: 6 })).toBe(3);
    expect(shiftsNeeded({ op: 'aus', p: 5, n: 6 })).toBe(0);
  });
  it('spielt die richtige Folge bis zum Ziel', () => {
    expect(solveShift(t('ein', 2))).toBe('5432w');
    expect(playShift(t('ein', 2), '5432w')).toMatchObject({ n: 7, moves: 4, done: true, lost: null });
    expect(playShift(t('ein', 2), '5432w').cells.slice(0, 7)).toEqual([88, 94, 49, 24, 51, 60, 66]);
    expect(solveShift(t('aus', 2))).toBe('345');
    expect(playShift(t('aus', 2), '345').cells.slice(0, 5)).toEqual([88, 94, 51, 60, 66]);
  });
  it('verliert Werte bei falscher Reihenfolge und hört dann auf', () => {
    expect(playShift(t('ein', 2), '2')).toMatchObject({ lost: 51, done: false, moves: 1 });
    expect(playShift(t('ein', 2), '25432w')).toEqual(playShift(t('ein', 2), '2'));
    expect(playShift(t('ein', 2), '5w')).toMatchObject({ lost: 24, done: false });
    expect(playShift(t('aus', 2), '4')).toMatchObject({ lost: 51 });
    // Der zu löschende Wert darf überschrieben werden
    expect(playShift(t('aus', 2), '3').lost).toBeNull();
  });
  it('lässt nur sinnvolle Plätze verschieben und überliest anderes', () => {
    expect(range(0, 9).filter((i) => canShift(t('ein', 2), i))).toEqual([2, 3, 4, 5]);
    expect(range(0, 9).filter((i) => canShift(t('aus', 2), i))).toEqual([3, 4, 5]);
    expect(playShift(t('ein', 2), '0x9')).toMatchObject({ moves: 0, lost: null });
    expect(playShift(t('ein', 2), '55').lost).toBeNull();
  });
  it('stimmt für alle Fälle mit dem gezeigten Programm überein', () => {
    for (const op of ['ein', 'aus'] as const)
      for (const n of range(3, CAPACITY - 1))
        for (const p of range(0, n - 1)) {
          const task: ShiftTask = { op, list: values(n, n * 10 + p), p, w: 5 };
          const s = playShift(task, solveShift(task));
          expect(s.moves).toBe(shiftsNeeded({ op, p, n }));
          const run = runSource(shiftSource(task));
          expect(run.error).toBeNull();
          expect(run.output[0]).toBe(`[${s.cells.map((x) => x ?? 0).join(', ')}]`);
          expect(run.output[1]).toBe(String(s.n));
          const want = [...task.list];
          want.splice(p, op === 'ein' ? 0 : 1, ...(op === 'ein' ? [5] : []));
          expect(s.cells.slice(0, s.n)).toEqual(want);
        }
  });
  it('bietet vier verschiedene Zahlen an, die richtige ist dabei', () => {
    for (const op of ['ein', 'aus'] as const)
      for (const n of range(3, 9))
        for (const p of range(0, n - 1)) {
          const o = guessOptions({ op, list: values(n, 1), p, w: 5 });
          expect(o).toHaveLength(4);
          expect(new Set(o).size).toBe(4);
          expect(o).toContain(shiftsNeeded({ op, p, n }));
        }
  });
  it('hat zu jedem Zustand einen vollständigen Satz', () => {
    for (const lang of LANGS)
      for (const op of ['ein', 'aus'] as const)
        for (const p of [0, 2, 4, 5])
          for (const guess of [null, 1, 4])
            for (const moves of ['', '5', '2', '3', '5432w', '345', solveShift(t(op, p))]) {
              const task = t(op, p);
              clean(shiftMessage(view(lang), { task, state: playShift(task, moves), lastMove: moves.at(-1) ?? '', guess, hidden: false }).text);
            }
  });
});

describe('Verkettete Liste', () => {
  const list = [12, 29, 10, 18];
  const t = (op: LinkTask['op'], k = 1): LinkTask => ({ op, list, k, w: 49 });
  it('fügt mit zwei Zeigern ein und löscht mit einem', () => {
    expect(playLink(t('mitte'), 'ba')).toMatchObject({ done: true, changes: 2, lost: [], loop: false });
    expect(listOf(playLink(t('mitte'), 'ba').chain)).toEqual([12, 29, 49, 10, 18]);
    expect(listOf(playLink(t('vorn'), 'ca').chain)).toEqual([49, 12, 29, 10, 18]);
    expect(playLink(t('weg'), 'c')).toMatchObject({ done: true, changes: 1 });
    expect(listOf(playLink(t('weg'), 'c').chain)).toEqual([12, 29, 18]);
    expect(listOf(playLink(t('wegvorn'), 'a').chain)).toEqual([29, 10, 18]);
  });
  it('verliert den Rest, wenn der alte Zeiger zuerst geändert wird', () => {
    const s = playLink(t('mitte'), 'a');
    expect(listOf(s.chain)).toEqual([12, 29, 49]);
    expect(s.lost).toEqual([2, 3]);
    expect(playLink(t('mitte'), 'ab')).toMatchObject({ loop: true, done: false });
    expect(playLink(t('vorn'), 'a').lost).toEqual([0, 1, 2, 3]);
    expect(playLink(t('wegvorn'), 'b')).toMatchObject({ path: [], lost: [1, 2, 3] });
  });
  it('löst jede Aufgabe an jeder Stelle, auch am Ende', () => {
    for (const op of LINK_OPS)
      for (const n of [3, 4, 5])
        for (const k of range(0, lastV(op, n))) {
          const task: LinkTask = { op, list: values(n, n + k), k, w: 7 };
          const s = playLink(task, SOLUTION[op]);
          expect(s.done).toBe(true);
          expect(listOf(s.chain)).toEqual(goalOf(task));
        }
  });
  it('erreicht das Ziel nur mit der richtigen Reihenfolge der nötigen Zeiger', () => {
    const ids = ['a', 'b', 'c'];
    const all = [...ids, ...ids.flatMap((a) => ids.map((b) => a + b))];
    for (const op of LINK_OPS) expect(all.filter((m) => m.length <= SOLUTION[op].length && playLink(t(op), m).done && playLink(t(op), m).moves === m)).toEqual([SOLUTION[op]]);
  });
  it('bleibt bei jeder Zugfolge stabil', () => {
    const ids = ['a', 'b', 'c'];
    for (const op of LINK_OPS)
      for (const a of ids)
        for (const b of ids)
          for (const c of ids)
            for (const k of [0, 3]) {
              const s = playLink(t(op, k), a + b + c + 'abc');
              expect(s.moves.length).toBeLessThanOrEqual(4);
              expect(s.path.length).toBeLessThanOrEqual(5);
              for (const lang of LANGS) clean(linkMessage(view(lang), { task: t(op, k), state: s, hidden: false }).text);
            }
  });
  it('erkennt Ende und Kreis', () => {
    expect(walk({ start: NONE, next: [] })).toEqual({ path: [], loop: false });
    expect(walk({ start: 0, next: [1, 0] })).toEqual({ path: [0, 1], loop: true });
  });
  it('kennt zu jeder Aufgabe drei verschiedene Anweisungen', () => {
    for (const op of LINK_OPS) expect(new Set(MOVES[op].map((m) => m.code)).size).toBe(3);
  });
});

describe('Speicher', () => {
  it('berechnet Adressen mit 4 Byte je Zelle', () => {
    expect(addressOf(0)).toBe(1000);
    expect(addressOf(5)).toBe(1020);
  });
  it('legt das Feld lückenlos und die Knoten verstreut ab', () => {
    for (const n of range(3, 10))
      for (const seed of range(1, 40)) {
        const list = values(n, seed);
        const m = memoryOf(list, seed);
        expect(m.field >= 0 && m.field + n <= MEM_COLS * MEM_ROWS).toBe(true);
        const cells = m.nodes.map((x) => x.cell);
        expect(new Set(cells).size).toBe(n);
        for (const c of cells) expect(c % 2 === 0 && c + 1 < MEM_COLS * MEM_ROWS).toBe(true);
        m.nodes.forEach((x, i) => {
          expect(x.value).toBe(list[i]);
          expect(x.to).toBe(i < n - 1 ? cells[i + 1] : NONE);
          expect(x.to).not.toBe(x.cell + 2);
        });
      }
  });
  it('findet im Feld mit einer Rechnung, in der Liste nach i Zeigern', () => {
    const list = values(7, 3);
    const mem = memoryOf(list, 3);
    const base: MemoryView = { kind: 'feld', list, mem, i: 5, tapped: null, reached: 0, hidden: false };
    expect(addressOf(targetCell(base))).toBe(addressOf(mem.field) + 5 * 4);
    expect(found({ ...base, tapped: mem.field + 5 })).toBe(true);
    expect(found({ ...base, tapped: mem.field + 4 })).toBe(false);
    const liste = { ...base, kind: 'liste' as const };
    expect(found({ ...liste, reached: 5 })).toBe(false);
    expect(found({ ...liste, reached: 6 })).toBe(true);
    for (const lang of LANGS)
      for (const i of [0, 1, 5]) {
        for (const tapped of [null, 0, mem.field, mem.field + i]) clean(memoryMessage(view(lang), { ...base, i, tapped }).text);
        for (const reached of range(0, 7)) for (const tapped of [null, 3]) clean(memoryMessage(view(lang), { ...liste, i, reached, tapped }).text);
      }
  });
});

describe('Vergleich', () => {
  it('nennt die von Hand gerechneten Schritte bei n = 100', () => {
    expect(JOBS.map((j) => costOf(j, 100))).toEqual([
      { field: 1, list: 51 },
      { field: 101, list: 2 },
      { field: 51, list: 2 },
      { field: 51, list: 52 },
      { field: 1, list: 101 },
      { field: 99, list: 1 },
      { field: 100, list: 100 },
    ]);
  });
  it('passt zu den Modellen von Feld und Liste', () => {
    const list = values(8, 2);
    const ein = (p: number) => playShift({ op: 'ein', list, p, w: 5 }, solveShift({ op: 'ein', list, p, w: 5 })).moves + 1;
    expect(costOf('vorn', 8).field).toBe(ein(0));
    expect(costOf('bekannt', 8).field).toBe(ein(4));
    expect(costOf('wegvorn', 8).field).toBe(solveShift({ op: 'aus', list, p: 0, w: 0 }).length);
    expect(costOf('vorn', 8).list).toBe(playLink({ op: 'vorn', list, k: 0, w: 5 }, 'ca').changes);
    expect(costOf('wegvorn', 8).list).toBe(playLink({ op: 'wegvorn', list, k: 0, w: 5 }, 'a').changes);
  });
  it('hat bei jedem n denselben Sieger und die richtige Wachstumsklasse', () => {
    for (const j of JOBS) {
      expect(new Set([10, 100, 1000].map((n) => winnerOf(costOf(j, n)))).size).toBe(1);
      for (const side of ['field', 'list'] as const) {
        const ratio = costOf(j, 2000)[side] / costOf(j, 1000)[side];
        if (GROWS[j][side]) expect(ratio).toBeCloseTo(2, 1);
        else expect(ratio).toBe(1);
      }
    }
  });
  it('merkt sich Vorhersagen im Link und verträgt Unsinn', () => {
    const g = { lesen: 'feld', stelle: 'gleich' } as const;
    expect(encodeGuesses(g)).toBe('f--g');
    expect(decodeGuesses('f--g')).toEqual(g);
    expect(decodeGuesses('xyz')).toEqual({});
    for (const lang of LANGS) for (const job of JOBS) for (const guesses of [{}, { [job]: 'liste' as const }]) clean(compareMessage(view(lang), { job, n: 1000, guesses, hidden: false }).text);
  });
});

describe('Üben', () => {
  const tasks = range(1, TASK_COUNT * 25).map(makeTask);
  it('hat zwölf Arten auf zwei Niveaus und ist reproduzierbar', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    for (const t of tasks) expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
    expect(makeTask(17)).toEqual(makeTask(17));
  });
  it('hat vollständige Texte, verschiedene Antworten und genau eine richtige', () => {
    for (const t of tasks) {
      for (const lang of LANGS) {
        clean(t.question[lang]);
        clean(t.solution[lang]);
        if (t.options) {
          expect(t.options.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        }
      }
      expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % t.options.length) + 1 : t.answer + 1))).toBe('wrong');
    }
    expect(checkTask(tasks[0]!, '')).toBe('invalid');
    expect(checkTask(tasks[3]!, '9')).toBe('invalid');
  });
  it('stimmt mit einer unabhängigen Rechnung überein', () => {
    for (const t of tasks) {
      const right = t.options?.[t.answer]!.de ?? '';
      if (t.kind === 2 || t.kind === 12) {
        const out = runSource(t.code!).output[0]!;
        expect(t.kind === 2 ? String(t.answer) : right).toBe(out);
      } else if (t.kind === 1 && t.list) expect(t.answer).toBe(t.list[Number(/f\[(\d+)\]/.exec(t.question.de)![1])]);
      else if (t.kind === 5) {
        // Den Speicherauszug Zeile für Zeile lesen und den Zeigern folgen
        const rows = new Map(
          t
            .code!.split('\n')
            .slice(1)
            .map((l) => /^(\d+): (\d+) {2}next = (\w+)$/.exec(l)!)
            .map((m) => [m[1]!, [m[2]!, m[3]!]]),
        );
        const order: string[] = [];
        for (let a = /start = (\d+)/.exec(t.code!)![1]!; a !== 'None'; a = rows.get(a)![1]!) order.push(rows.get(a)![0]!);
        if (t.options) expect(right).toBe(order.join(', '));
        else expect(t.answer).toBe(Number(order[2]));
      } else if (t.kind === 6 && t.list) expect(t.list[t.answer - 1]).toBe(Number(/Wert (\d+)/.exec(t.question.de)![1]));
      else if (t.kind === 8) {
        const [base, size, x] = [...t.question.de.matchAll(/\d+/g)].map((m) => Number(m[0]));
        expect(t.options).toBeNull();
        if (t.question.de.includes('beginnt f[')) expect(t.answer).toBe(base! + size! * x!);
        else expect(base! + size! * t.answer).toBe(x);
      }
    }
  });
});

describe('Einbindung', () => {
  it('hat 6 Ansichten, mindestens 6 Beispiele und Texte in beiden Sprachen', () => {
    const mode = def.params.find((p) => p.key === 'mode')!;
    expect('options' in mode && mode.options.length).toBe(6);
    expect(def.presets!.length).toBeGreaterThanOrEqual(6);
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const key of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect((STRINGS.en[key].match(/\{\w+\}/g) ?? []).sort()).toEqual((STRINGS.de[key].match(/\{\w+\}/g) ?? []).sort());
  });
});

describe('Lernmaterial und eigene Zahlen', () => {
  it('Aufgabe zur Adresse: Anfang 1148, f[6] bei 1172', () => {
    const m = memoryOf(values(8, 81), 1);
    expect([addressOf(m.field), addressOf(m.field + 6)]).toEqual([1148, 1172]);
  });
  it('meldet unbrauchbare eigene Zahlen', () => {
    for (const raw of ['7', '3.5 4', '-1 2', '100 2', '1 2 3 4 5 6 7 8 9 10 11']) expect(parseOwn(raw)).toBeNull();
    const input = { id: 'summe' as const, list: [4, 7], i: 0, w: 0 };
    for (const lang of LANGS) {
      const m = fieldMessage(view(lang), { input, run: runField(input), step: 0, hidden: false, badOwn: true });
      expect(m.tone).toBe('no');
      expect(clean(m.text)).toMatch(/99/);
    }
  });
});
