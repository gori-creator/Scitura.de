import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill, runSource, txt } from '../src/sim-core/info';
import def from '../src/simulations/informatik/struktogramm';
import { insertBlock, JOBS, readTree, removeBlock, runTests, spotAfter, spotInside, spotsOf, treeParts, treeSource, usedBlocks, writeTree, type Job } from '../src/simulations/informatik/struktogramm/build';
import { flowLayout, questionOf, type FlowLayout } from '../src/simulations/informatik/struktogramm/flow';
import { nassiLayout, shownText } from '../src/simulations/informatik/struktogramm/nassi';
import { PRESETS } from '../src/simulations/informatik/struktogramm/presets';
import { algoOf, ALGOS, codeIn, MAX_IN, MIN_IN, runnable, sourceOf } from '../src/simulations/informatik/struktogramm/programs';
import { buildMessage, buildView } from '../src/simulations/informatik/struktogramm/scene-build';
import { ALGO_TILE, countKinds, formsMessage, formsView } from '../src/simulations/informatik/struktogramm/scene-forms';
import { counts, currentStep, outputList, runMessage, runView } from '../src/simulations/informatik/struktogramm/scene-run';
import { STRINGS } from '../src/simulations/informatik/struktogramm/strings';
import { kindOf, labelOf, readParts, walkParts, type Part } from '../src/simulations/informatik/struktogramm/struct';
import { BASIC, checkTask, history, makeTask, TASK_COUNT } from '../src/simulations/informatik/struktogramm/tasks';
import { IMAGES } from '../src/simulations/informatik/struktogramm/tiles';
import { MAX_STEPS, traceOf } from '../src/simulations/informatik/struktogramm/trace';

const LANGS = ['de', 'en'] as const;
type Lang = (typeof LANGS)[number];
const view = (lang: Lang) => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    const out = fill(s, vars);
    if (/[{}]|undefined|NaN|Infinity/.test(out)) throw new Error(`Lücke in ${key}: ${out}`);
    return out;
  },
  fmt: { num: (x: number, d = 0) => formatNumber(x, lang, { decimals: d }) } as never,
});
const INPUTS = Array.from({ length: MAX_IN - MIN_IN + 1 }, (_, i) => MIN_IN + i);
const trace = (key: string, ...values: number[]) => traceOf(sourceOf(algoOf(key), 'de'), values);
/** Näherung für die Breite in einer Festbreitenschrift (0,6 em). */
const measure = (s: string, size: number) => s.length * size * 0.602;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Unabhängig nachgerechnete Ausgaben der acht Algorithmen. */
const EXPECT: Record<string, (a: number, b: number) => string[]> = {
  rechteck: (a, b) => [String(2 * a + 2 * b), String(a * b)],
  fahrkarte: (a) => [a >= 14 ? '3' : '2'],
  heizung: (a) => [a >= 18 ? '1' : a >= 10 ? '3' : '5'],
  countdown: (a) => [...Array.from({ length: a }, (_, i) => String(a - i)), 'Start'],
  summe: (a) => [String((a * (a + 1)) / 2)],
  vielfache: (a, b) => [String(Math.floor(a / b))],
  euclid: (a, b) => [String(gcd(a, b))],
  collatz: (a) => {
    let k = 0;
    for (let n = a; n > 1; k++) n = n % 2 ? 3 * n + 1 : n / 2;
    return [String(k)];
  },
};

describe('Aufbau der Teile', () => {
  it('ordnet jeder Zeile im Pseudocode genau einen Teil zu, nur else hat keinen', () => {
    for (const a of ALGOS)
      for (const lang of LANGS) {
        const lines = sourceOf(a, lang).split('\n');
        const parts = [...walkParts(readParts(lines.join('\n')))];
        const ids = parts.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
        lines.forEach((line, i) => expect(ids.includes(i + 1), `${a.key}: ${line}`).toBe(line.trim() !== 'else:'));
        // Der Text im Diagramm steht auch so in der Zeile
        for (const p of parts) expect(lines[p.id - 1]!).toContain(labelOf(p));
      }
  });
  it('setzt elif als Verzweigung in den Nein-Zweig', () => {
    const p = readParts(sourceOf(algoOf('heizung'), 'de'))[1] as Extract<Part, { k: 'if' }>;
    expect(p.cond).toBe('grad < 10');
    expect(p.no).toHaveLength(1);
    expect(p.no[0]).toMatchObject({ k: 'if', cond: 'grad < 18', id: 4 });
  });
  it('erkennt alle sechs Arten und zählt sie', () => {
    const kinds = new Set(ALGOS.flatMap((a) => [...walkParts(readParts(sourceOf(a, 'de')))].map(kindOf)));
    expect([...kinds].sort()).toEqual(['act', 'for', 'if', 'input', 'output', 'while']);
    expect(countKinds(readParts(sourceOf(algoOf('collatz'), 'de')))).toEqual({ acts: 6, ifs: 1, loops: 1 });
    expect(countKinds(readParts(sourceOf(algoOf('euclid'), 'de')))).toEqual({ acts: 5, ifs: 0, loops: 1 });
  });
  it('übersetzt die Bezeichner vollständig und lässt das Ergebnis gleich', () => {
    for (const a of ALGOS) {
      expect(sourceOf(a, 'en')).not.toMatch(/Eingabe|alter|preis|grad|tag\b/);
      const run = (lang: Lang) => runSource(runnable(sourceOf(a, lang), a.start)).output;
      expect(run('en')).toEqual(run('de'));
    }
  });
});

describe('Ausführen', () => {
  it('liefert für alle Eingaben 0 bis 30 die nachgerechnete Ausgabe', () => {
    for (const a of ALGOS)
      for (const x of INPUTS)
        for (const y of a.inputs.length > 1 ? INPUTS : [1]) {
          if (a.key === 'vielfache' && !y && x) continue;
          const t = trace(a.key, x, y);
          expect(t.ok, `${a.key} ${x} ${y}`).toBe(true);
          expect(t.output, `${a.key} ${x} ${y}`).toEqual(a.key === 'vielfache' && !y ? ['0'] : EXPECT[a.key]!(x, y));
          expect(t.steps.length).toBeLessThan(1000);
        }
  });
  it('meldet das Teilen durch 0 als Abbruch statt einer Ausgabe', () => {
    const t = trace('vielfache', 5, 0);
    expect(t.ok).toBe(false);
    expect(t.steps.at(-1)!.kind).toBe('limit');
    expect(t.fault).toBe(true);
    const s = { ...runView(algoOf('vielfache'), 'de', [5, 0], 99, 'pap'), hidden: false };
    expect(runMessage(view('de'), s).text).toContain('Durch 0');
  });
  it('prüft jede Schleife einmal öfter, als sie läuft', () => {
    for (const a of ALGOS.filter((q) => /while|for /.test(q.code)))
      for (const x of INPUTS) {
        const t = trace(a.key, x, 7);
        expect(t.checks).toBe(t.rounds + 1);
      }
    expect(trace('rechteck', 3, 4).checks).toBe(0);
  });
  it('stimmt mit den Prüfwerten im Steckbrief überein', () => {
    expect(trace('rechteck', 12, 8).output).toEqual(['40', '96']);
    const e = trace('euclid', 12, 8);
    expect([e.rounds, e.checks, e.output]).toEqual([2, 3, ['4']]);
    expect(history(e, 'a')).toEqual(['12', '8', '4']);
    expect(history(e, 'b')).toEqual(['8', '4', '0']);
    const s = trace('summe', 12);
    expect([s.rounds, s.output]).toEqual([12, ['78']]);
    expect(trace('collatz', 6).output).toEqual(['8']);
  });
  it('behält alle Werte und markiert nur geänderte', () => {
    for (const a of ALGOS) {
      const t = trace(a.key, 9, 4);
      let vars: Record<string, string> = {};
      for (const s of t.steps) {
        for (const n of t.names) if (s.vars[n] !== vars[n]) expect(s.changed).toContain(n);
        for (const n of s.changed) expect(s.vars[n]).toBeDefined();
        if (s.kind === 'cond' || s.kind === 'print') expect(s.changed.every((n) => /for /.test(a.code) && n === 'i')).toBe(true);
        vars = s.vars;
      }
      // Erster Schritt: alle Eingaben auf einmal
      expect(t.steps[0]).toMatchObject({ kind: 'input', line: 1, changed: [...a.inputs] });
      expect(t.steps.filter((s) => s.kind === 'end')).toHaveLength(1);
    }
  });
  it('nimmt an einer Verzweigung nur einen Zweig', () => {
    for (const age of [13, 14]) {
      const lines = trace('fahrkarte', age).steps.map((s) => s.line);
      expect(lines.includes(3)).toBe(age < 14);
      expect(lines.includes(5)).toBe(age >= 14);
    }
  });
  it('hält Endlosschleifen an', () => {
    const t = traceOf('# Eingabe: n\nwhile n > 0:\n    n = n + 1', [1]);
    expect(t.ok).toBe(false);
    expect(t.steps.length).toBeLessThanOrEqual(MAX_STEPS * 2);
  });
  it('zählt bis zum aktuellen Schritt und erklärt jeden Schritt', () => {
    for (const lang of LANGS)
      for (const a of ALGOS) {
        const all = runView(a, lang, a.start, 9999, 'pap');
        expect(counts(all)).toEqual({ rounds: all.trace.rounds, checks: all.trace.checks });
        for (let step = 0; step <= all.trace.steps.length; step++) {
          const s = { ...runView(a, lang, a.start, step, 'pap'), hidden: false };
          expect(runMessage(view(lang), s).text.length).toBeGreaterThan(8);
          const c = currentStep(s);
          if (c?.line) expect([...walkParts(s.parts)].some((p) => p.id === c.line)).toBe(true);
        }
        expect(runMessage(view(lang), { ...all, hidden: false }).text).toContain(outputList(all.trace.output));
        expect(runMessage(view(lang), { ...all, hidden: true }).text).not.toContain(outputList(all.trace.output));
      }
  });
});

/** Alle Flächen aus Aufträgen, Algorithmen und Aufgaben. */
const SOURCES = [
  ...ALGOS.flatMap((a) => LANGS.map((l) => sourceOf(a, l))),
  ...Array.from({ length: 60 }, (_, i) => makeTask(i + 1).source?.de).filter((s): s is string => !!s),
  ...JOBS.map((j) => treeSource(j, readTree(j, j.solution), 'de')),
];
describe('Struktogramm', () => {
  it('füllt das Rechteck lückenlos, Blöcke liegen im umgebenden Block', () => {
    for (const source of SOURCES)
      for (const w of [228, 287, 315, 350]) {
        const parts = readParts(source);
        const l = nassiLayout(parts, 10, 20, w, { measure, rowH: 38, max: 14 });
        // Blätter: einfache Zeilen, leere Felder und die Köpfe; zusammen mit den Balken die ganze Fläche
        const bars = l.boxes.filter((b) => b.kind === 'loop').reduce((s, b) => s + 20 * (b.full.h - b.head.h), 0);
        const area = l.boxes.reduce((s, b) => s + b.head.w * b.head.h, 0) + bars;
        expect(area).toBeCloseTo(w * l.h, 3);
        for (const b of l.boxes) {
          expect(b.full.x).toBeGreaterThanOrEqual(10);
          expect(b.full.x + b.full.w).toBeLessThanOrEqual(10 + w + 0.01);
          expect(b.full.y + b.full.h).toBeLessThanOrEqual(20 + l.h + 0.01);
        }
        const ids = l.boxes.filter((b) => b.kind !== 'empty').map((b) => b.id);
        expect([...ids].sort((a, b) => a - b)).toEqual([...walkParts(parts)].map((p) => p.id).sort((a, b) => a - b));
      }
  });
  it('lässt jeden Text in seinen Block passen', () => {
    for (const source of SOURCES)
      for (const w of [228, 287, 315]) {
        const l = nassiLayout(readParts(source), 0, 0, w, { measure, rowH: 38, max: 14 });
        expect(l.size).toBeGreaterThanOrEqual(11);
        for (const b of l.boxes) if (b.text) expect(measure(b.text, l.size), `${b.text} in ${b.head.w}`).toBeLessThanOrEqual(b.head.w - 8);
      }
  });
  it('verdeckt nur die gesuchte Zeile', () => {
    expect(shownText({ id: 3, text: 'x' }, { active: 0, masked: 3 })).toBe('???');
    expect(shownText({ id: 2, text: 'x' }, { active: 0, masked: 3 })).toBe('x');
    expect(shownText({ id: 0, text: 'Start' }, { active: 0, masked: 0 })).toBe('Start');
  });
});

describe('Programmablaufplan', () => {
  const layout = (source: string, w: number, h: number) => flowLayout(readParts(source), 5, 7, w, h, { measure, max: 14, start: 'Start', end: 'Ende' });
  const inside = (l: FlowLayout, w: number) => {
    for (const n of l.nodes) {
      expect(n.x - n.w / 2, n.text).toBeGreaterThanOrEqual(4);
      expect(n.x + n.w / 2, n.text).toBeLessThanOrEqual(6 + w);
    }
    for (const e of l.edges)
      for (const [x, y] of e.points) {
        expect(x).toBeGreaterThanOrEqual(4);
        expect(x).toBeLessThanOrEqual(6 + w);
        expect(y).toBeLessThanOrEqual(8 + l.h);
      }
  };
  it('passt am Rechner und auf dem Handy in den Platz', () => {
    for (const a of ALGOS)
      for (const lang of LANGS)
        for (const [w, h] of [
          [268, 386],
          [350, 402],
          [315, 268],
        ] as const) {
          const l = layout(sourceOf(a, lang), w, h);
          inside(l, w);
          expect(l.h, `${a.key} ${w}`).toBeLessThanOrEqual(h);
        }
  });
  it('überlappt keine Sinnbilder', () => {
    for (const source of SOURCES) {
      const { nodes } = layout(source, 315, 300);
      nodes.forEach((a, i) =>
        nodes.slice(i + 1).forEach((b) => {
          const apart = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 0.01 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 0.01;
          expect(apart, `${a.text} / ${b.text}`).toBe(true);
        }),
      );
    }
  });
  it('gibt jeder Raute genau ein Ja und ein Nein, Verbindungen laufen nur waagrecht und senkrecht', () => {
    for (const source of SOURCES) {
      const l = layout(source, 315, 300);
      for (const n of l.nodes.filter((q) => q.shape === 'if' || q.shape === 'loop'))
        expect(
          l.edges
            .filter((e) => e.from === n.id)
            .map((e) => e.label)
            .sort(),
          source,
        ).toEqual(['no', 'yes']);
      for (const e of l.edges)
        e.points.slice(1).forEach(([x, y], i) => {
          const [px, py] = e.points[i]!;
          expect(Math.abs(x - px) < 0.01 || Math.abs(y - py) < 0.01).toBe(true);
        });
      expect(l.nodes.filter((n) => n.shape === 'start' || n.shape === 'end')).toHaveLength(2);
    }
  });
  it('stellt die Zählschleife als Frage dar', () => {
    const [, , loop] = readParts(sourceOf(algoOf('summe'), 'de'));
    expect(questionOf(loop!)).toBe('i in range(1, n + 1)?');
    expect(questionOf(readParts(sourceOf(algoOf('euclid'), 'de'))[1]!)).toBe('b != 0');
  });
});

describe('Bauen', () => {
  const each = (f: (job: Job, i: number) => void) => JOBS.forEach(f);
  it('hat für jeden Auftrag eine Musterlösung, die alle Testfälle besteht', () => {
    each((job) => {
      expect(writeTree(job, readTree(job, job.solution))).toBe(job.solution);
      const res = runTests(job, job.solution);
      expect(res.every((t) => t.ok && t.want.length > 0)).toBe(true);
      for (const lang of LANGS) {
        const out = job.tests.map((input) => runSource(runnable(treeSource(job, readTree(job, job.solution), lang), input)).output);
        expect(out).toEqual(res.map((t) => t.want));
      }
      expect(job.solution.length).toBeLessThanOrEqual(24);
      expect(new Set(job.blocks.map((b) => b.text)).size).toBe(job.blocks.length);
    });
  });
  it('erwartet die unabhängig bestimmten Werte', () => {
    const want: ((...x: number[]) => number[])[] = [
      (a, b) => [2 * (a! + b!)],
      (a) => [a! < 14 ? 2 : 3],
      (a, b) => [b!, a!],
      (n) => [(n! * (n! + 1)) / 2],
      (n) => [Math.ceil(Math.log2(n!))],
      (...x) => [Math.max(...x)],
      (n, k) => [Math.floor(n! / k!)],
      (a, b) => [gcd(a!, b!)],
    ];
    each((job, i) => job.tests.forEach((input, k) => expect(runTests(job, job.solution)[k]!.want).toEqual(want[i]!(...input).map(String))));
  });
  it('bietet die Bausteine nie schon in der richtigen Reihenfolge an', () => {
    each((job) => expect(usedBlocks(readTree(job, job.solution))).not.toEqual(job.blocks.map((_, i) => i)));
  });
  it('lässt sich Baustein für Baustein bis zur Lösung zusammensetzen', () => {
    each((job) => {
      let s = { raw: '', at: 0 };
      const place = (nodes: ReturnType<typeof readTree>): void => {
        for (const n of nodes) {
          s = insertBlock(job, s.raw, s.at, n.b);
          const spots = () => spotsOf(job, readTree(job, s.raw));
          if (n.yes.length) place(n.yes);
          if (n.no.length) {
            s.at = spotInside(spots(), n.b, 1);
            place(n.no);
          }
          s.at = spotAfter(spots(), n.b);
        }
      };
      place(readTree(job, job.solution));
      expect(s.raw.replace(/\(\)/g, '')).toBe(job.solution.replace(/\(\)/g, ''));
      // Und wieder abbauen: „Baustein entfernen“ räumt alles weg
      for (let k = 0; k < 20 && s.raw; k++) {
        const last = spotsOf(job, readTree(job, s.raw)).length - 1;
        s = removeBlock(job, s.raw, last);
      }
      expect(s).toEqual({ raw: '', at: 0 });
    });
  });
  it('entfernt am Anfang eines Körpers den Block, zu dem er gehört', () => {
    const job = JOBS[3]!;
    const inside = spotInside(spotsOf(job, readTree(job, 'dc(a)b')), 2, 0);
    expect(removeBlock(job, 'dc(a)b', inside)).toEqual({ raw: 'db', at: 1 });
    expect(removeBlock(job, 'dc(a)b', 0)).toEqual({ raw: 'dc(a)b', at: 0 });
  });
  it('liest auch beschädigte Links ohne Fehler', () => {
    const job = JOBS[3]!;
    for (const [raw, want] of [
      ['', ''],
      ['dd', 'd'],
      ['zzd', 'd'],
      ['d)c(a', 'dc(a)'],
      ['c((a))b', 'c()a'],
      ['c', 'c()'],
      ['c(c(a))', 'c()a'],
    ] as const) {
      const got = writeTree(job, readTree(job, raw));
      expect(writeTree(job, readTree(job, got))).toBe(got);
      if (want && !raw.includes('((') && !raw.includes('c(c')) expect(got).toBe(want);
      expect(() => runTests(job, raw)).not.toThrow();
    }
    each((j) => expect(buildView(1, j, 'a(b(c', 99, true).at).toBeGreaterThanOrEqual(0));
  });
  it('nennt die typischen Fehler beim Namen', () => {
    const say = (no: number, raw: string, lang: Lang = 'de') => buildMessage(view(lang), buildView(no, JOBS[no - 1]!, raw, 0, true));
    expect(say(4, 'dc(ab)').text).toContain('1, 3, 6, 10');
    expect(say(3, 'adceb').tone).toBe('no');
    expect(runTests(JOBS[2]!, 'adceb')[0]!.got).toEqual(['8', '8']);
    expect(runTests(JOBS[0]!, 'bca')[0]!.fault).toBe('name');
    expect(runTests(JOBS[7]!, 'b(ed)c')[0]!.fault).toBe('endless');
    expect(runTests(JOBS[4]!, 'bed(f)c').every((t) => t.fault === null)).toBe(true);
    expect(runTests(JOBS[4]!, 'bed(a)c')[0]!.fault).toBe('endless');
    expect(runTests(JOBS[5]!, 'ge(b)a(f)c').map((t) => t.ok)).toEqual([false, true, true, false]);
    for (const lang of LANGS) for (const raw of ['dc(ab)', 'c(a)b', 'dc(a)', 'dc(a)b', '']) expect(say(4, raw, lang).text.length).toBeGreaterThan(10);
  });
  it('sagt nur dann „nicht jeder wird gebraucht“, wenn es stimmt', () => {
    each((job, i) => {
      const extra = usedBlocks(readTree(job, job.solution)).length < job.blocks.length;
      const s = buildMessage(view('de'), buildView(i + 1, job, 'a', 1, false)).text;
      expect(s.includes('nicht jeder')).toBe(extra);
    });
  });
  it('zeigt im Struktogramm jeden eingesetzten Baustein', () => {
    each((job) => {
      const tree = readTree(job, job.solution);
      const ids = [...walkParts(treeParts(job, tree, 'de'))].map((p) => p.id - 1);
      expect(ids.sort()).toEqual(usedBlocks(tree).sort());
    });
  });
});

describe('Üben', () => {
  const tasks = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('hat zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      expect(makeTask(t.n)).toEqual(t);
    }
  });
  it('rechnet Zahlenaufgaben über den Interpreter nach', () => {
    for (const t of tasks) {
      if (t.options || !t.source) continue;
      const values = [...t.question.de.matchAll(/(?:a|b|n|alter) = (\d+)/g)].map((m) => Number(m[1]));
      const run = traceOf(t.source.de, values);
      expect(run.ok).toBe(true);
      const runs = /nach (\d+) Durchläufen/.exec(t.question.de);
      const want = runs ? history(run, 'n')[Number(runs[1])] : /Wie oft läuft/.test(t.question.de) ? run.rounds : /Wie oft wird die Bedingung/.test(t.question.de) ? run.checks : run.output.at(-1);
      expect(t.answer, t.question.de).toBe(Number(want));
      expect(t.solution.de).toContain(String(t.answer));
      expect(checkTask(t, String(t.answer))).toBe('ok');
      expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      // Die englische Fassung hat dieselbe Lösung
      expect(traceOf(t.source.en, values).output).toEqual(run.output);
    }
  });
  it('hat bei Auswahlaufgaben genau eine richtige, verschiedene Antworten', () => {
    for (const t of tasks) {
      if (!t.options) continue;
      for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size).toBe(4);
      expect(checkTask(t, String(t.answer + 1))).toBe('ok');
      expect(checkTask(t, '5')).toBe('invalid');
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  it('gibt bei „Für welche Eingabe“ nur mit der richtigen Zahl 2 aus', () => {
    for (const t of tasks.filter((q) => q.kind === 9)) t.options!.forEach((o, i) => expect(traceOf(t.source!.de, [Number(o.de)]).output[0] === '2').toBe(i === t.answer));
  });
  it('passt bei der Lücke zum Programm', () => {
    for (const t of tasks.filter((q) => q.masked)) {
      const line = t.source!.de.split('\n')[t.masked - 1]!.trim();
      expect(line).toBe(t.options![t.answer]!.de);
    }
  });
  it('beschreibt den Zweck richtig', () => {
    const value: [RegExp, (a: number, b: number) => number][] = [
      [/größere/, Math.max],
      [/kleinere/, Math.min],
      [/Abstand/, (a, b) => Math.abs(a - b)],
      [/Produkt/, (a, b) => a * b],
      [/Rest/, (a, b) => a % b],
      [/wie oft/, (a, b) => Math.floor(a / b)],
      [/Summe/, (a, b) => a + b],
    ];
    const f = (s: string) => value.find(([re]) => re.test(s))![1];
    for (const t of tasks.filter((q) => q.kind === 11))
      t.options!.forEach((o, i) => {
        const all = INPUTS.slice(1, 13).every((a) => INPUTS.slice(1, 9).every((b) => traceOf(t.source!.de, [a, b]).output[0] === String(f(o.de)(a, b))));
        expect(all, `${t.source!.de} ${o.de}`).toBe(i === t.answer);
      });
  });
  it('zeigt beim Fehlersuchen Programme, die den Fehler wirklich haben', () => {
    const out = (n: number, x: number) => traceOf(makeTask(n).source!.de, [x]);
    expect(out(10, 4).output).toEqual(['1', '3', '6', '10']);
    expect(out(22, 3).ok).toBe(false);
    expect(out(34, 4).output).toEqual(['6']);
    for (const x of [1, 3, 6]) expect(out(46, x).output).toEqual(['2']);
  });
});

describe('Texte und Bilder', () => {
  it('hat dieselben Schlüssel in beiden Sprachen, ohne Lücken in den Meldungen', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const lang of LANGS)
      for (const a of ALGOS) {
        const parts = readParts(sourceOf(a, lang));
        for (const id of [0, ...[...walkParts(parts)].map((p) => p.id)]) expect(formsMessage(view(lang), { ...formsView(a, lang, id, 'pap'), hidden: false }).text.length).toBeGreaterThan(15);
        expect(formsView(a, lang, 99, 'pap').pick).toBe(0);
      }
  });
  it('hat zu jedem Algorithmus ein Bild und zu jedem Bild eine Datei', () => {
    for (const a of ALGOS) expect(IMAGES[ALGO_TILE[a.key]!]).toBeTruthy();
    expect(Object.keys(ALGO_TILE).sort()).toEqual(ALGOS.map((a) => a.key).sort());
    expect(Object.values(IMAGES).every((f) => /^[a-z-]+\.webp$/.test(f))).toBe(true);
  });
  it('ändert nur ganze Wörter beim Übersetzen', () => {
    expect(codeIn('if alter < 3', 'en')).toBe('if age < 3');
    expect(codeIn('alternative = 3', 'en')).toBe('alternative = 3');
    expect(txt('a', 'b').en).toBe('b');
  });
  it('hat Voreinstellungen für jede Ansicht mit gültigen Werten', () => {
    expect(new Set(PRESETS.map((p) => p.values.mode))).toEqual(new Set(['formen', 'ablauf', 'bauen', 'ueben']));
    const keys = new Set(def.params.map((p) => p.key as string));
    for (const p of PRESETS) for (const k of Object.keys(p.values)) expect(keys.has(k), k).toBe(true);
    for (const p of PRESETS) {
      const v = p.values as Record<string, unknown>;
      if (v.bt === '1') expect(runTests(JOBS[Number(v.bn) - 1]!, String(v.bb)).some((t) => !t.ok)).toBe(true);
    }
  });
});

describe('Prüfpunkte: Schreibweise der Antwort', () => {
  const task = { ...makeTask(1), options: null, answer: 10000 };
  it('liest keine Kommazahl als ganze Zahl', () => {
    for (const bad of ['1.5', '1,5', '1 5', '10.00', '10,00']) {
      expect(checkTask({ ...task, answer: 15 }, bad, 'de'), bad).toBe('invalid');
      expect(checkTask({ ...task, answer: 15 }, bad, 'en'), bad).toBe('invalid');
    }
  });
  it('nimmt Tausendertrennung je Sprache an', () => {
    for (const ok of ['10000', '10 000', '10\u202f000']) expect(checkTask(task, ok, 'de')).toBe('ok');
    expect(checkTask(task, '10.000', 'de')).toBe('ok');
    expect(checkTask(task, '10,000', 'en')).toBe('ok');
    expect(checkTask(task, '10,000', 'de')).toBe('invalid');
    expect(checkTask(task, '10.000', 'en')).toBe('invalid');
  });
});
