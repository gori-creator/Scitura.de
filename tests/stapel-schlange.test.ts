import { describe, expect, it } from 'vitest';
import { fill, runSource } from '../src/sim-core/info';
import { formatNumber } from '../src/sim-core';
import def from '../src/simulations/informatik/stapel-schlange';
import { averageWait, BUILD_CODE, BUILDS, chainOf, codeIn, inUse, isLinked, isStack, jobsFor, longestWait, playBuild, printPlan, putAt, SLOTS, takeAt } from '../src/simulations/informatik/stapel-schlange/queue';
import { bothMessage } from '../src/simulations/informatik/stapel-schlange/scene-both';
import { BRACKET_ACTS, bracketMessage } from '../src/simulations/informatik/stapel-schlange/scene-brackets';
import { buildMessage, REAR, rightPlace } from '../src/simulations/informatik/stapel-schlange/scene-build';
import { printerMessage } from '../src/simulations/informatik/stapel-schlange/scene-printer';
import { undoMessage } from '../src/simulations/informatik/stapel-schlange/scene-undo';
import { yardMessage } from '../src/simulations/informatik/stapel-schlange/scene-yard';
import {
  bracketLine,
  bracketSource,
  CAP,
  checkBrackets,
  MAX_SHAPES,
  minClicks,
  obstacle,
  parseTarget,
  permutations,
  playBoth,
  playUndo,
  playYard,
  solveYard,
  stepUndo,
  targetFor,
  UNDO_JOBS,
  values,
  YARD_COUNT,
  type UndoJob,
} from '../src/simulations/informatik/stapel-schlange/stack';
import { STRINGS } from '../src/simulations/informatik/stapel-schlange/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/stapel-schlange/tasks';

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
/** Keine offenen Platzhalter; Klammern in Anführungszeichen sind Inhalt. */
const clean = (s: string) => {
  expect(s.replace(/[„“][{}][“”]/g, '')).not.toMatch(/\{\w|undefined|NaN/);
  return s;
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** Alle Wörter der Länge n über einem Alphabet. */
const words = (abc: string, n: number): string[] => (n === 0 ? [''] : words(abc, n - 1).flatMap((w) => [...abc].map((c) => w + c)));

describe('Stapel und Schlange', () => {
  it('1, 2, 3 hinein: Stapel dreht um, Schlange behält die Reihenfolge', () => {
    const b = playBoth('hhhsssqqq', 1);
    const [x, y, z] = values(3, 1);
    expect(b.fromStack).toEqual([z, y, x]);
    expect(b.fromQueue).toEqual([x, y, z]);
  });
  it('leere Struktur und voller Behälter ändern nichts', () => {
    expect(playBoth('sq', 1).moves).toBe('');
    const full = playBoth('h'.repeat(CAP + 3), 1);
    expect(full.stack).toHaveLength(CAP);
    expect(full.moves).toBe('h'.repeat(CAP));
  });
  it('kein Wert geht verloren', () => {
    for (const w of words('hsq', 7)) {
      const b = playBoth(w, 3);
      const puts = [...b.moves].filter((m) => m === 'h').length;
      const all = values(puts, 3).sort();
      expect([...b.stack, ...b.fromStack].sort()).toEqual(all);
      expect([...b.fromQueue, ...b.queue].sort()).toEqual(all);
    }
  });
  it('Meldungen sind vollständig', () => {
    for (const lang of LANGS)
      for (const gm of ['', 'h', 'hs', 'hq', 'hhhhhh', 'hhh']) {
        const state = playBoth(gm, 1);
        clean(bothMessage(view(lang), { state, wrong: null, hidden: false }).text);
        if (gm.length > 2) for (const where of ['s', 'q'] as const) expect(bothMessage(view(lang), { state, wrong: { where, i: 1 }, hidden: false }).tone).toBe('no');
      }
    expect(bothMessage(view('de'), { state: playBoth('hhh', 1), wrong: { where: 's', i: 1 }, hidden: false }).text).toContain('liegt noch 1 Wert.');
    expect(bothMessage(view('de'), { state: playBoth('hhh', 1), wrong: { where: 's', i: 0 }, hidden: false }).text).toContain('liegen noch 2 Werte.');
  });
});

describe('Rangieren', () => {
  /** Alle Reihenfolgen, die mit irgendeiner Zugfolge entstehen. */
  const reachable = (n: number): Set<string> => {
    const out = new Set<string>();
    const go = (next: number, stack: number[], done: number[]) => {
      if (done.length === n) out.add(done.join(''));
      if (next <= n) go(next + 1, [...stack, next], done);
      if (stack.length) go(next, stack.slice(0, -1), [...done, stack.at(-1)!]);
    };
    go(1, [], []);
    return out;
  };
  it('Lösbar genau dann, wenn es eine Zugfolge gibt (3 bis 6 Wagen)', () => {
    for (const n of [3, 4, 5, 6]) {
      expect(YARD_COUNT[n]).toEqual({ can: reachable(n).size, all: permutations(n).length });
      const all = reachable(n);
      for (const p of permutations(n)) {
        const way = solveYard(p);
        expect(way !== null, p.join('')).toBe(all.has(p.join('')));
        expect(obstacle(p) === null, p.join('')).toBe(way !== null);
        if (way) expect(playYard(p, way).done).toBe(true);
      }
    }
  });
  it('drei Wagen: nur 3, 1, 2 geht nicht; vier Wagen: 14 von 24', () => {
    expect(permutations(3).filter((p) => !solveYard(p))).toEqual([[3, 1, 2]]);
    expect(permutations(4).filter((p) => solveYard(p))).toHaveLength(14);
  });
  it('der genannte Grund stimmt', () => {
    for (const p of permutations(5)) {
      const o = obstacle(p);
      if (!o) continue;
      expect(o.a < o.b && o.b < o.c).toBe(true);
      expect(p.indexOf(o.c) < p.indexOf(o.a) && p.indexOf(o.a) < p.indexOf(o.b)).toBe(true);
    }
  });
  it('liest eigene Reihenfolgen und lehnt falsche ab', () => {
    expect(parseTarget('3 1 2')).toEqual([3, 1, 2]);
    expect(parseTarget('3,1;2')).toEqual([3, 1, 2]);
    for (const bad of ['', '1 2', '1 1 2', '1 2 4', '7 6 5 4 3 2 1', 'abc', '0 1 2']) expect(parseTarget(bad)).toBeNull();
  });
  it('„Neue Aufgabe“ zeigt jede Reihenfolge außer 1, 2, 3, 4 genau einmal', () => {
    const list = range(0, 22).map(targetFor);
    expect(new Set(list).size).toBe(23);
    expect(list).not.toContain('1 2 3 4');
    expect(list.every((t) => parseTarget(t))).toBe(true);
  });
  it('falscher Wagen und Sackgasse werden gemeldet', () => {
    const s = (target: number[], raw: string, claim = false) => ({ target, bad: false, state: playYard(target, raw), claim, hidden: false });
    for (const lang of LANGS) {
      const v = view(lang);
      expect(yardMessage(v, s([2, 1, 3], 'ea')).tone).toBe('no');
      expect(yardMessage(v, s([1, 2, 3], 'ee')).tone).toBe('no');
      expect(yardMessage(v, s([2, 1, 3], 'eeaaea')).tone).toBe('ok');
      expect(yardMessage(v, s([3, 1, 2], '', true)).tone).toBe('ok');
      expect(yardMessage(v, s([2, 1, 3], '', true)).tone).toBe('no');
      for (const raw of ['', 'e', 'ee', 'eea']) clean(yardMessage(v, s([2, 1, 3], raw)).text);
      clean(yardMessage(v, { ...s([2, 1, 3], ''), bad: true }).text);
    }
  });
});

describe('Klammern prüfen', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(checkBrackets('([)]')).toMatchObject({ ok: false, error: 'mismatch', at: 2 });
    expect(checkBrackets('(()')).toMatchObject({ ok: false, error: 'left', at: 3 });
    expect(checkBrackets('())')).toMatchObject({ ok: false, error: 'empty', at: 2 });
    expect(checkBrackets('')).toMatchObject({ ok: true, error: null });
    expect(checkBrackets('a + b').ok).toBe(true);
  });
  it('stimmt mit dem gezeigten Programm und mit schrittweisem Kürzen überein', () => {
    for (const w of words('()[]', 5)) {
      let s = w;
      for (let k = 0; k < 5; k++) s = s.replace('()', '').replace('[]', '');
      expect(checkBrackets(w).ok, w).toBe(s === '');
    }
    for (const t of ['', '(a + [b · c])', '([)]', '(()', '())', '{[()]}', 'x', '{(a + b]}', ')(']) expect(runSource(bracketSource(t)).output, t).toEqual([checkBrackets(t).ok ? 'True' : 'False']);
  });
  it('die hervorgehobene Zeile gehört zur Entscheidung', () => {
    const lines = bracketSource('(a]').split('\n');
    const at = (t: string, i: number) => {
      const run = checkBrackets(t);
      return lines[bracketLine(run.steps[i]!, i === run.steps.length - 1 ? run.error : null) - 1]!.trim();
    };
    expect(at('(a)', 0)).toBe('s.append(z)');
    expect(at('(a)', 1)).toBe('for z in t:');
    expect(at('(a)', 2)).toBe('p = s.pop() + z');
    expect(at('(a)', 3)).toMatch(/^print/);
    expect(at(')', 0)).toBe('ok = False');
    expect(at('(]', 1)).toBe('ok = False');
    expect(bracketLine(checkBrackets(')').steps[0]!, 'empty')).not.toBe(bracketLine(checkBrackets('(]').steps[1]!, 'mismatch'));
  });
  it('jede falsche Entscheidung bekommt eine Erklärung', () => {
    for (const lang of LANGS)
      for (const t of ['(a + [b])', '([)]', '())', '((x)', 'a']) {
        const run = checkBrackets(t);
        run.steps.forEach((st, step) => {
          expect(bracketMessage(view(lang), { text: t, run, step, wrong: null, hidden: false }).tone).toBe('info');
          for (const wrong of BRACKET_ACTS.filter((a) => a !== st.act)) {
            const m = bracketMessage(view(lang), { text: t, run, step, wrong, hidden: false });
            expect(m.tone).toBe('no');
            clean(m.text);
          }
        });
        clean(bracketMessage(view(lang), { text: t, run, step: run.steps.length, wrong: null, hidden: false }).text);
      }
  });
});

describe('Rückgängig und Wiederholen', () => {
  it('nimmt den letzten Schritt zurück und wiederholt ihn', () => {
    expect(playUndo('abcuur')).toMatchObject({ done: ['a', 'b'], redo: ['c'] });
    expect(playUndo('ur').moves).toBe('');
  });
  it('eine neue Form leert den Wiederholen-Stapel', () => {
    expect(playUndo('abuuc')).toMatchObject({ done: ['c'], redo: [], dropped: ['b', 'a'] });
    expect(playUndo('abuucr').moves).toBe('abuuc');
  });
  it('höchstens sechs Formen', () => {
    expect(playUndo('a'.repeat(9)).done).toHaveLength(MAX_SHAPES);
    expect(stepUndo(playUndo('aaaaaa'), 'b')).toBeNull();
  });
  it('kleinste Zahl der Klicks', () => {
    const best = (j: UndoJob) => minClicks(UNDO_JOBS[j].start, UNDO_JOBS[j].goal!);
    expect([best('tauschen'), best('erste'), best('zurueck')]).toEqual([4, 6, 2]);
    expect(minClicks('abc', 'abc')).toBe(0);
  });
  it('Meldungen für alle Aufträge', () => {
    for (const lang of LANGS)
      for (const job of ['frei', 'tauschen', 'erste', 'zurueck'] as const)
        for (const um of ['', 'u', 'ur', 'ua', 'uudc', 'uuudbc', 'rr', 'd']) {
          const state = playUndo(UNDO_JOBS[job].start + um);
          clean(undoMessage(view(lang), { job, state, clicks: state.moves.length - UNDO_JOBS[job].start.length, hidden: false }).text);
        }
    const s = playUndo('abcuudc');
    expect(undoMessage(view('de'), { job: 'tauschen', state: s, clicks: 4, hidden: false }).text).toContain('Weniger geht nicht');
  });
});

describe('Drucker', () => {
  it('einzelne Rechnung von Hand', () => {
    const jobs = [
      { name: 'A', at: 0, pages: 4 },
      { name: 'B', at: 1, pages: 2 },
      { name: 'C', at: 3, pages: 1 },
    ];
    const order = (rule: 'schlange' | 'stapel') => printPlan(jobs, rule).map((p) => `${jobs[p.job]!.name}${p.start}-${p.end}w${p.wait}`);
    expect(order('schlange')).toEqual(['A0-4w0', 'B4-6w3', 'C6-7w3']);
    expect(order('stapel')).toEqual(['A0-4w0', 'C4-5w1', 'B5-7w4']);
    expect(averageWait(printPlan(jobs, 'schlange'))).toBe(2);
    expect(longestWait(printPlan(jobs, 'stapel')).wait).toBe(4);
  });
  it('alle Auftragsreihen: lückenlos, keine Überholung bei der Schlange', () => {
    let later = 0;
    for (const seed of range(1, 99)) {
      const jobs = jobsFor(seed);
      expect(jobs.every((j, i) => !i || j.at > jobs[i - 1]!.at)).toBe(true);
      const [q, s] = [printPlan(jobs, 'schlange'), printPlan(jobs, 'stapel')];
      expect(q.map((p) => p.job)).toEqual([0, 1, 2, 3, 4]);
      for (const plan of [q, s]) {
        expect(new Set(plan.map((p) => p.job)).size).toBe(5);
        plan.forEach((p, i) => {
          expect(p.wait).toBeGreaterThanOrEqual(0);
          if (i) expect(p.start).toBeGreaterThanOrEqual(plan[i - 1]!.end);
        });
      }
      const b = (plan: typeof q) => plan.find((p) => p.job === 1)!.wait;
      expect(b(s)).toBeGreaterThanOrEqual(b(q));
      if (b(s) > b(q)) later++;
    }
    // Beim Stapel wartet B fast immer länger
    expect(later).toBeGreaterThan(90);
  });
  it('Meldungen', () => {
    for (const lang of LANGS) for (const rule of ['schlange', 'stapel'] as const) for (const step of range(0, 5)) for (const wrong of [null, 4]) clean(printerMessage(view(lang), { jobs: jobsFor(1), rule, step, wrong, hidden: false }).text);
  });
});

describe('Umsetzung', () => {
  it('jede Umsetzung verhält sich wie Stapel bzw. Schlange', () => {
    for (const id of BUILDS)
      for (const w of words('ht', 9)) {
        const s = playBuild(id, w, 2);
        const model: number[] = [];
        let k = 0;
        for (const m of s.moves) {
          if (m === 'h') model.push(values(30, 2)[k++]!);
          else if (isStack(id)) model.pop();
          else model.shift();
        }
        expect(s.content).toEqual(model);
        if (isLinked(id)) expect(chainOf(s)).toEqual(id === 'stapelliste' ? [...model].reverse() : model);
        else expect(range(0, s.n - 1).map((i) => s.cells[(s.a + i) % SLOTS])).toEqual(model);
      }
  });
  it('das gezeigte Programm macht dasselbe mit dem Feld', () => {
    for (const id of ['stapelfeld', 'ruecken', 'ring'] as const)
      for (const w of ['hhh', 'hhtht', 'hhhhhhttthh', 'hththt']) {
        const s = playBuild(id, w, 4);
        const supply = values(30, 4);
        let k = 0;
        const code = ['f = [0, 0, 0, 0, 0, 0]', 'a = 0', 'n = 0', ...[...s.moves].flatMap((m) => (m === 'h' ? [`x = ${supply[k++]}`, ...BUILD_CODE[id].put] : BUILD_CODE[id].take)), 'print(a, n, f)'].join('\n');
        expect(runSource(code).output, `${id} ${w}`).toEqual([`${s.a} ${s.n} [${s.cells.map((x) => x ?? 0).join(', ')}]`]);
      }
  });
  it('Ring: a = 4, n = 3 führt zu Index 1; keine Verschiebungen', () => {
    const s = playBuild('ring', 'hhhhtttthhh', 1);
    expect([s.a, s.n, putAt(s), takeAt(s)]).toEqual([4, 3, 1, 4]);
    expect(range(0, 5).filter((i) => inUse(s, i))).toEqual([0, 4, 5]);
    expect(s.allShifts).toBe(0);
  });
  it('Nachrücken kostet n − 1 Verschiebungen', () => {
    expect(playBuild('ruecken', 'hhhhht', 1).shifts).toBe(4);
    expect(playBuild('ruecken', 'hhhhhtt', 1).allShifts).toBe(7);
  });
  it('richtige Stelle und Meldungen', () => {
    expect(rightPlace(playBuild('stapelliste', 'hh', 1), 'put')).toBe(-1);
    expect(rightPlace(playBuild('schlangeliste', 'hh', 1), 'put')).toBe(REAR);
    for (const lang of LANGS)
      for (const id of BUILDS)
        for (const op of ['put', 'take'] as const)
          for (const w of ['', 'hhh', 'hhht', 'hhhhhh', 'hhhhhttth']) for (const wrong of [null, 0, 2, 5, ...(isLinked(id) ? [-1, REAR] : [])]) clean(buildMessage(view(lang), { state: playBuild(id, w, 1), op, wrong, hidden: false }).text);
    expect(codeIn('ende.next = neu', 'en')).toBe('end.next = new');
  });
});

describe('Üben', () => {
  it('Aufgaben 1 bis 240 sind lösbar und eindeutig', () => {
    for (const n of range(1, 240)) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const lang of LANGS) {
        for (const s of [t.question[lang], t.solution[lang], t.code?.[lang] ?? '']) expect(s).not.toMatch(/undefined|NaN|null/);
        if (t.options) {
          const labels = t.options.map((o) => o[lang]);
          expect(new Set(labels).size, `${n}`).toBe(labels.length);
          expect(labels.length, `${n}`).toBeGreaterThanOrEqual(3);
        }
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer)), `${n}`).toBe('ok');
      if (!t.options) expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
    }
  });
  it('bei Klammeraufgaben ist genau eine Antwort richtig', () => {
    for (const n of range(0, 23)) {
      const t = makeTask(4 + n * TASK_COUNT);
      expect(t.options!.filter((o) => checkBrackets(o.de).ok).map((o) => t.options!.indexOf(o))).toEqual([t.answer]);
    }
  });
  it('beim Rangieren ist genau eine Antwort richtig', () => {
    for (const n of range(0, 23)) {
      const t = makeTask(7 + n * TASK_COUNT);
      const can = t.options!.map((o) => solveYard(parseTarget(o.de)!) !== null);
      expect(can.filter((x) => x === can[t.answer])).toHaveLength(1);
    }
  });
  it('Rückgängig-Aufgaben passen zum Modell', () => {
    for (const n of range(0, 5)) {
      const t = makeTask(6 + n * TASK_COUNT);
      const raw = t
        .code!.de.split('\n')
        .map((l) => (l === 'Rückgängig' ? 'u' : l === 'Wiederholen' ? 'r' : l.at(-1)!.toLowerCase()))
        .join('');
      expect(t.options![t.answer]!.de).toBe(playUndo(raw).done.join('').toUpperCase());
    }
  });
  it('unbrauchbare Eingaben', () => {
    const t = makeTask(2);
    expect(['', 'x', '0', '9'].map((s) => checkTask(t, s))).toEqual(Array(4).fill('invalid'));
  });
});

describe('Beschreibung der Simulation', () => {
  it('Texte sind in beiden Sprachen vollständig', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
  it('Voreinstellungen benutzen gültige Werte', () => {
    const keys: string[] = def.params.map((p) => p.key);
    for (const p of def.presets ?? [])
      expect(
        Object.keys(p.values).every((k) => keys.includes(k)),
        p.id,
      ).toBe(true);
    expect(def.presets!.length).toBeGreaterThanOrEqual(6);
  });
});

describe('Prüfpunkte: Einzahl und Nachrücken', () => {
  const msg = (lang: 'de' | 'en', moves: string) => buildMessage(view(lang), { state: playBuild('ruecken', moves, 1), op: 'take', wrong: null, hidden: false }).text;
  it('nennt ein nachgerücktes Element in der Einzahl und bei keinem gar keines', () => {
    expect(msg('de', 'hht')).toContain('musste 1 Wert einzeln');
    expect(msg('de', 'hhht')).toContain('mussten 2 Werte einzeln');
    expect(msg('de', 'ht')).not.toContain('Dafür');
    expect(msg('en', 'ht')).not.toContain('For this');
  });
  it('schreibt in der Ring-Aufgabe nie „1 Plätze“', () => {
    for (let n = 0; n < 40; n++) {
      const t = makeTask(8 + n * TASK_COUNT);
      expect(t.solution.de).not.toMatch(/(?<!\d)1 Plätze/);
      expect(t.solution.en).not.toMatch(/(?<!\d)1 places/);
    }
  });
});
