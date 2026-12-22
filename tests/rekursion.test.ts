/** Simulation „Rekursion“: Programme, Stapel, Baum, Tower of Hanoi, Grafik, Schleife, Meldungen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { countCalls, traceCalls } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/rekursion';
import {
  applyMove,
  bestMove,
  drawFigure,
  fibCalls,
  hanoiPlan,
  legal,
  lineCount,
  loopTrace,
  minMoves,
  pairTrace,
  parseMoves,
  PEGS,
  relativeLength,
  solved,
  STACK_LIMIT,
  stackHeights,
  stackTrace,
  startTowers,
  topDisc,
  towersAfter,
  treeTrace,
  type Towers,
} from '../src/simulations/informatik/rekursion/model';
import { PRESETS } from '../src/simulations/informatik/rekursion/presets';
import { cleanWord, FAULTS, FIGURES, PAIRS, PROGRAMS, programOf, TREE_PROGRAMS, type Fault, type Input } from '../src/simulations/informatik/rekursion/programs';
import { compareLength, compareMessage } from '../src/simulations/informatik/rekursion/scene-compare';
import { figureMessage } from '../src/simulations/informatik/rekursion/scene-figure';
import { hanoiMessage, moveAt, phaseOf, sup } from '../src/simulations/informatik/rekursion/scene-hanoi';
import { judgeText, partsOf } from '../src/simulations/informatik/rekursion/scene-quiz';
import { ideaText, stackMessage, stackRows, workOf } from '../src/simulations/informatik/rekursion/scene-stack';
import { repeated, seenNodes, treeMessage } from '../src/simulations/informatik/rekursion/scene-tree';
import { fill } from '../src/sim-core/info';
import { STRINGS } from '../src/simulations/informatik/rekursion/strings';
import { checkTask, DEEP, fixCode, fixSource, GOALS, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS } from '../src/simulations/informatik/rekursion/tasks';

type Lang = 'de' | 'en';
const LANGS: readonly Lang[] = ['de', 'en'];
/** Textzugriff wie in der Simulation; unbekannte Schlüssel und offene Platzhalter fallen auf. */
const view = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text „${key}“ fehlt (${lang})`);
    return fill(s, vars);
  },
});
const clean = (s: string) => {
  expect(s).not.toMatch(/\{\w+\}|undefined|NaN/);
  expect(s.length).toBeGreaterThan(2);
};
const input = (more: Partial<Input> = {}): Input => ({ n: 4, a: 48, b: 18, word: 'REGAL', z: 4729, ...more });
const out = (id: string, more: Partial<Input> = {}, fault: Fault = 'ok') => stackTrace(id, input(more), fault).output;
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const F = [0, 1, 1, 2, 3, 5, 8, 13, 21];

describe('Programme am Aufrufstapel', () => {
  it('rechnen richtig, von Hand nachgerechnet', () => {
    for (let n = 0; n <= 8; n++) {
      expect(out('fakt', { n })).toEqual([String(fact(n))]);
      expect(out('summe', { n })).toEqual([String((n * (n + 1)) / 2)]);
      expect(out('potenz', { n })).toEqual([String(2 ** n)]);
      expect(out('welle', { n })).toEqual([...Array.from({ length: n }, (_, i) => `down ${n - i}`), ...Array.from({ length: n }, (_, i) => `up ${i + 1}`)]);
    }
  });
  it('kommen mit zufälligen Eingaben und Rändern zurecht', () => {
    const rand = seededRandom(18);
    for (let k = 0; k < 60; k++) {
      const [a, b] = [1 + Math.floor(rand() * 200), Math.floor(rand() * 201)];
      expect(out('ggt', { a, b })).toEqual([String(gcd(a, b))]);
      const z = Math.floor(rand() * 100000);
      expect(out('quer', { z })).toEqual([String([...String(z)].reduce((s, d) => s + Number(d), 0))]);
    }
    for (const z of [0, 9, 10, 99999]) expect(stackTrace('quer', input({ z }), 'ok').outcome).toBe('ok');
    for (const w of ['A', 'REGAL', 'Übermaß', 'REITTIER']) expect(out('wort', { word: w })).toEqual([[...w].reverse().join('')]);
  });
  it('bereinigt Wörter', () => {
    expect(cleanWord('  Otto! 12')).toBe('Otto');
    expect(cleanWord('"); x = 1')).toBe('x');
    expect(cleanWord('123')).toBe('REGAL');
    expect(cleanWord('Donaudampfer')).toHaveLength(8);
  });
  it('halten mit eingebautem Fehler nie von selbst an', () => {
    for (const p of PROGRAMS.filter((q) => q.faults))
      for (const f of FAULTS.filter((x) => x.value !== 'ok')) {
        const t = stackTrace(p.id, input({ n: 3 }), f.value);
        expect(t.outcome, `${p.id} ${f.value}`).toBe('limit');
        expect(t.maxStack).toBe(STACK_LIMIT);
      }
    // Ohne Verkleinern reicht bei n = 0 die Abbruchbedingung trotzdem
    expect(stackTrace('summe', input({ n: 0 }), 'gleich').outcome).toBe('ok');
    // Programme ohne Umschalter ignorieren ihn
    expect(stackTrace('ggt', input(), 'ohne').output).toEqual(['6']);
  });
  it('zeigt für jeden wartenden Aufruf die richtige Rechnung', () => {
    const work = (id: string, more: Partial<Input> = {}) => {
      const trace = stackTrace(id, input(more), 'ok');
      return trace.nodes.map((n) => workOf({ program: programOf(id), trace }, n));
    };
    expect(work('fakt')).toEqual(['4 * 6 = 24', '3 * 2 = 6', '2 * 1 = 2', '1']);
    expect(work('quer')).toEqual(['9 + 13 = 22', '2 + 11 = 13', '7 + 4 = 11', '4']);
    expect(work('ggt')).toEqual(['6', '6', '6', '6']);
    expect(work('wort', { word: 'TOR' })).toEqual(["'RO' + 'T' = 'ROT'", "'R' + 'O' = 'RO'", "'' + 'R' = 'R'", "''"]);
  });
  it('beschreibt jeden Schritt und füllt den Stapel nie über den Platz', () => {
    for (const lang of LANGS)
      for (const p of PROGRAMS)
        for (const f of FAULTS)
          for (const hidden of [false, true]) {
            const trace = stackTrace(p.id, input({ n: 5 }), f.value);
            const v = view(lang);
            trace.steps.forEach((_, at) => {
              const s = { program: p, input: input({ n: 5 }), fault: f.value, trace, at, hidden };
              clean(stackMessage(v, s).text);
              const rows = stackRows(v, s, 9);
              expect(rows.length).toBeLessThanOrEqual(9);
              rows.forEach((r) => expect(`${r.label} ${r.note}`).not.toMatch(/undefined|NaN|\{/));
            });
          }
  });
  it('nennt beim Fehler „wird nicht kleiner“ keine kleinere Aufgabe', () => {
    for (const lang of LANGS) {
      const trace = stackTrace('fakt', input(), 'gleich');
      const texts = trace.steps.map((_, at) => stackMessage(view(lang), { program: programOf('fakt'), input: input(), fault: 'gleich', trace, at, hidden: false }).text);
      expect(texts.join(' ')).not.toMatch(/kleineren Aufgabe|smaller task/);
      expect(texts.join(' ')).toMatch(/derselben Aufgabe|same task/);
      expect(ideaText(view(lang), programOf('fakt'), 'gleich')).not.toBe(programOf('fakt').idea[lang]);
      expect(ideaText(view(lang), programOf('fakt'), 'ok')).toBe(programOf('fakt').idea[lang]);
    }
  });
  it('unterscheidet Einzahl und Mehrzahl', () => {
    expect(view('de').tr('hEnd', { n: 1, k: 1 })).toContain('1 Scheibe mit 1 Zug.');
    expect(view('de').tr('hEnd', { n: 3, k: 7 })).toContain('3 Scheiben mit 7 Zügen.');
    expect(view('en').tr('hPart1', { m: 1 })).toContain('1 disc must');
  });
  it('verdeckt Rückgabewerte in Aufgabenlinks', () => {
    const trace = stackTrace('fakt', input(), 'ok');
    const texts = trace.steps.map((_, at) => {
      const s = { program: programOf('fakt'), input: input(), fault: 'ok' as Fault, trace, at, hidden: true };
      return `${stackMessage(view('de'), s).text} ${stackRows(view('de'), s, 9)
        .map((r) => r.note)
        .join(' ')}`;
    });
    expect(texts.join(' ')).not.toMatch(/\b24\b|\b6\b/);
  });
});

describe('Aufrufbaum', () => {
  it('stimmt mit der Formel für die Aufrufe überein', () => {
    for (let n = 0; n <= 7; n++) {
      expect(treeTrace('fib', n, 0, false).nodes).toHaveLength(fibCalls(n));
      expect(treeTrace('fib', n, 0, true).nodes).toHaveLength(fibCalls(n, true));
      for (const memo of [false, true]) expect(treeTrace('fib', n, 0, memo).output).toEqual([String(F[n])]);
    }
    expect([fibCalls(5), fibCalls(7), fibCalls(7, true)]).toEqual([15, 41, 13]);
    expect([fibCalls(10), fibCalls(20), fibCalls(30), fibCalls(40)]).toEqual([177, 21891, 2692537, 331160281]);
  });
  it('zählt Wege wie der Binomialkoeffizient, mit und ohne Merken', () => {
    for (let a = 0; a <= 3; a++)
      for (let b = 0; b <= 3; b++) {
        const want = fact(a + b) / fact(a) / fact(b);
        for (const memo of [false, true]) expect(treeTrace('wege', a, b, memo).output).toEqual([String(want)]);
        expect(treeTrace('wege', a, b, true).nodes.length).toBeLessThanOrEqual(treeTrace('wege', a, b, false).nodes.length);
      }
    expect(treeTrace('wege', 3, 3, false).nodes).toHaveLength(39);
  });
  it('findet doppelte Aufrufe', () => {
    const t = treeTrace('fib', 5, 0, false);
    expect(repeated(t.nodes)).toBe(9);
    expect(countCalls(t.nodes).get('fib(1)')).toBe(5);
    expect(repeated(treeTrace('kette', 7, 0, false).nodes)).toBe(0);
    expect(seenNodes({ trace: t, at: 0 })).toHaveLength(0);
    expect(seenNodes({ trace: t, at: t.steps.length - 1 })).toHaveLength(15);
  });
  it('beschreibt jeden Schritt', () => {
    for (const lang of LANGS)
      for (const program of TREE_PROGRAMS)
        for (const memo of [false, true])
          for (const n of [0, 1, 3]) {
            const trace = treeTrace(program.id, n, 2, memo);
            trace.steps.forEach((_, at) => clean(treeMessage(view(lang), { program, n, m: 2, memo, trace, at, pick: '', hidden: false }).text));
          }
  });
});

describe('Tower of Hanoi', () => {
  it('löst 1 bis 7 Scheiben regelgerecht in 2ⁿ − 1 Zügen', () => {
    for (let n = 1; n <= 7; n++) {
      const { moves } = hanoiPlan(n);
      expect(moves).toHaveLength(minMoves(n));
      let t: Towers = startTowers(n);
      moves.forEach((m, i) => {
        expect(legal(t, m.from, m.to)).toBe(true);
        expect(topDisc(t, m.from)).toBe(m.disc);
        expect(bestMove(t)).toEqual({ disc: m.disc, from: m.from, to: m.to });
        // Die größte Scheibe zieht genau in der Mitte
        expect(phaseOf(n, i + 1) === 2).toBe(m.disc === n);
        t = applyMove(t, m.from, m.to);
      });
      expect(solved(t)).toBe(true);
      expect(bestMove(t)).toBeNull();
      expect(towersAfter(n, minMoves(n))).toEqual(t);
    }
  });
  it('führt mit Tipps aus jeder zufälligen Stellung ans Ziel', () => {
    const rand = seededRandom(5);
    for (let k = 0; k < 40; k++) {
      const n = 1 + Math.floor(rand() * 5);
      let t = startTowers(n);
      for (let i = 0; i < 30; i++) {
        const [a, b] = [Math.floor(rand() * 3), Math.floor(rand() * 3)];
        if (legal(t, a, b)) t = applyMove(t, a, b);
      }
      let count = 0;
      for (let m = bestMove(t); m; m = bestMove(t)) {
        expect(legal(t, m.from, m.to)).toBe(true);
        t = applyMove(t, m.from, m.to);
        expect(++count).toBeLessThanOrEqual(minMoves(n));
      }
      expect(solved(t)).toBe(true);
    }
  });
  it('liest eigene Züge aus dem Link und bricht bei verbotenen ab', () => {
    expect(parseMoves(3, '').moves).toEqual([]);
    expect(parseMoves(3, 'ACAB').towers).toEqual([[3], [2], [1]]);
    expect(parseMoves(3, 'ACAC').moves).toHaveLength(1);
    for (const bad of ['BA', 'XY', 'A', 'AA', '<b>']) expect(parseMoves(3, bad).moves).toEqual([]);
    const best = hanoiPlan(3)
      .moves.map((m) => PEGS[m.from] + PEGS[m.to])
      .join('');
    expect(solved(parseMoves(3, best).towers)).toBe(true);
  });
  it('meldet jeden Zug, Tipps, Fehler und das Ende', () => {
    const plan = hanoiPlan(4);
    for (const lang of LANGS) {
      const v = view(lang);
      const s = { n: 4, self: false, towers: startTowers(4), plan, picked: null, note: null, tip: null, hidden: false };
      for (let at = 0; at <= 15; at++) clean(hanoiMessage(v, { ...s, at }).text);
      const mine = { ...s, self: true, at: 0 };
      for (const more of [{}, { picked: 0 }, { note: 'bad' as const }, { note: 'empty' as const }, { tip: bestMove(startTowers(4)) }]) clean(hanoiMessage(v, { ...mine, ...more }).text);
      const end = { ...mine, towers: towersAfter(4, 15) };
      expect(hanoiMessage(v, { ...end, at: 15 }).text).not.toBe(hanoiMessage(v, { ...end, at: 17 }).text);
      expect(hanoiMessage(v, { ...end, at: 17, hidden: true }).text).not.toContain('15');
    }
  });
  it('ordnet Tippstellen auf der Zugleiste dem Zug zu', () => {
    const r = { x: 10, y: 0, w: 70, h: 10 };
    expect([10, 14, 45, 79, 80, 200].map((x) => moveAt(r, x, 3))).toEqual([1, 1, 4, 7, 7, 7]);
    expect(sup(10)).toBe('¹⁰');
  });
});

describe('Grafik', () => {
  it('zeichnet so viele Strecken wie die Formel, mit der richtigen Länge', () => {
    for (const f of FIGURES)
      for (let t = 0; t <= Math.min(f.maxDepth, 6); t++) {
        const d = drawFigure(f.id, t, 25, 0.7);
        expect(d.segments, `${f.id} ${t}`).toHaveLength(lineCount(f.id, t));
        const len = d.segments.reduce((s, q) => s + Math.hypot(q.x2 - q.x1, q.y2 - q.y1), 0);
        const unit = { baum: 100, koch: 81, flocke: 243, dreieck: 192 }[f.id];
        expect(len / unit).toBeCloseTo(relativeLength(f.id, t, 0.7), 6);
        expect(Object.values(d.box).every(Number.isFinite)).toBe(true);
      }
  });
  it('schließt Schneeflocke und Dreieck und lässt den Baum symmetrisch wachsen', () => {
    for (const id of ['flocke', 'dreieck'] as const) {
      // Geschlossene Linienzüge: An jedem Punkt enden gerade viele Strecken
      const ends = new Map<string, number>();
      const at = (x: number, y: number) => `${Math.round(x * 100)},${Math.round(y * 100)}`.replace(/-0\b/g, '0');
      for (const q of drawFigure(id, 3, 25, 0.7).segments) for (const k of [at(q.x1, q.y1), at(q.x2, q.y2)]) ends.set(k, (ends.get(k) ?? 0) + 1);
      expect([...ends.values()].every((n) => n % 2 === 0)).toBe(true);
    }
    const b = drawFigure('baum', 6, 40, 0.65).box;
    expect(b.x + b.w / 2).toBeCloseTo(0, 6);
    expect(new Set(drawFigure('koch', 2, 0, 0).segments.map((s) => s.part))).toEqual(new Set([1, 2, 3, 4]));
  });
  it('beschreibt jede Figur', () => {
    for (const lang of LANGS)
      for (const figure of FIGURES) for (const depth of [0, 1, figure.maxDepth]) for (const shown of [0, 40, 100]) clean(figureMessage(view(lang), { figure, depth, angle: 25, factor: 0.7, shown, color: 'tiefe', hidden: false }).text);
  });
});

describe('Rekursion und Schleife', () => {
  it('liefern dasselbe Ergebnis; die Schleife braucht n Durchläufe', () => {
    for (const p of PAIRS)
      for (let n = 0; n <= 8; n++) {
        const loop = loopTrace(p.id, n);
        const trace = pairTrace(p.id, n);
        expect(loop.output, `${p.id} ${n}`).toBe(trace.output[0]);
        expect(loop.rows).toHaveLength(n + 1);
        const h = stackHeights(trace);
        expect(Math.max(...h)).toBe(trace.maxStack);
        expect([h[0], h.at(-1)]).toEqual([0, 0]);
      }
  });
  it('zeigt die Variablen nach jedem Durchlauf', () => {
    expect(loopTrace('fakt', 4).rows).toEqual([
      ['–', '1'],
      ['1', '1'],
      ['2', '2'],
      ['3', '6'],
      ['4', '24'],
    ]);
    expect(loopTrace('fib', 3).rows).toEqual([
      ['–', '0', '1'],
      ['0', '1', '1'],
      ['1', '1', '2'],
      ['2', '2', '3'],
    ]);
  });
  it('beschreibt jeden Schritt', () => {
    for (const lang of LANGS)
      for (const pair of PAIRS) {
        const base = { pair, n: 5, trace: pairTrace(pair.id, 5), loop: loopTrace(pair.id, 5), hidden: false };
        for (let at = 0; at <= compareLength(base); at++) clean(compareMessage(view(lang), { ...base, at }).text);
        expect(compareMessage(view(lang), { ...base, at: compareLength(base) }).text).toBe(pair.lesson[lang]);
      }
  });
});

describe('Aufgaben', () => {
  it('sind lösbar, zweisprachig und wiederholbar', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(makeTask(n)).toEqual(makeTask(n));
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const lang of LANGS) {
        clean(t.question[lang]);
        clean(t.solution[lang]);
      }
      if (t.fix) {
        expect(checkTask(t, fixCode(t.fix.model))).toBe('ok');
        expect(checkTask(t, fixCode(t.fix.start))).toBe('wrong');
        expect(checkTask(t, '')).toBe('invalid');
        expect(partsOf({ task: t, answer: '' })).toEqual(t.fix.start);
        continue;
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, ` ${t.answer} `)).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const bad of ['', 'abc', '-1', '1,5', '0x4']) expect(checkTask(t, bad)).toBe('invalid');
    }
    expect(new Set(Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('rechnet mit dem gezeigten Programm', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (!t.code || t.kind === 2 || t.kind === 8) continue;
      const r = traceCalls(t.code);
      expect(r.outcome).toBe('ok');
      if (t.kind === 1 || t.kind === 7) expect(String(t.answer)).toBe(r.output[0]);
      if (t.kind === 3) expect(t.answer).toBe(r.maxStack);
      if (t.kind === 4) expect(t.options![t.answer]!.de).toBe(r.output.join(', '));
      if (t.kind === 10) expect(t.answer).toBe(r.nodes.length);
    }
  });
  it('nimmt Tausenderpunkte an', () => {
    const t = { ...makeTask(1), answer: 1024 };
    for (const s of ['1024', '1.024', '1 024']) expect(checkTask(t, s)).toBe('ok');
  });
  it('prüft reparierte Funktionen durch Ausführen', () => {
    const all = SLOTS[0].flatMap((_, a) => SLOTS[1].flatMap((__, b) => SLOTS[2].flatMap((___, c) => SLOTS[3].map((____, d) => [a, b, c, d] as [number, number, number, number]))));
    for (const g of GOALS) {
      const right = all.filter((p) => !judgeFix(g, p));
      expect(right).toContainEqual(g.model);
      expect(right).not.toContainEqual(g.start);
      // Jede Funktion ohne kleineren Aufruf fällt durch
      expect(right.every((p) => p[3] === 0)).toBe(true);
    }
    expect(judgeFix(GOALS[0]!, [0, 1, 0, 0])).toEqual({ n: 1, got: 2, want: 1 });
    expect(judgeFix(GOALS[0]!, [0, 0, 0, 1])).toEqual({ n: 1, got: null, want: 1 });
    expect(fixSource([0, 0, 0, 0])).toContain('return n + f(n - 1)');
    expect(parseFix('1 2 1 3')).toEqual([0, 1, 0, 2]);
    for (const bad of ['', '1 2 1', '3 1 1 1', '1 1 1 4', '0 1 1 1', 'a b c d']) expect(parseFix(bad)).toBeNull();
    for (const lang of LANGS) for (const answer of ['1 2 1 1', '1 1 1 2']) clean(judgeText(view(lang), { task: makeTask(12), answer }));
  });
  it('stellt Wissensfragen mit verschieden langen Antworten', () => {
    for (const f of [...WORDS, ...DEEP]) expect(new Set(f.items.map((i) => i.en)).size).toBe(3);
    // Die richtige Antwort ist nicht immer die längste
    const longest = [...WORDS, ...DEEP].filter((f) => f.items[0].de.length > Math.max(f.items[1].de.length, f.items[2].de.length)).length;
    expect(longest).toBeLessThanOrEqual(5);
  });
});

describe('Beschreibung der Simulation', () => {
  it('hat gleiche Schlüssel in beiden Sprachen und gültige Voreinstellungen', () => {
    expect(Object.keys(STRINGS.de).sort()).toEqual(Object.keys(STRINGS.en).sort());
    const keys = new Set<string>(sim.params.map((p) => p.key));
    for (const p of PRESETS)
      for (const [k, v] of Object.entries(p.values)) {
        expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
        const def = sim.params.find((x) => x.key === k)!;
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(v);
        if (def.type === 'number') {
          expect(Number(v)).toBeGreaterThanOrEqual(def.min);
          expect(Number(v)).toBeLessThanOrEqual(def.max);
        }
      }
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
  });
});
