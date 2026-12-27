/**
 * Fachliche Endabnahme Informatik, Teil 3: je ein Test zu den behobenen Befunden
 * (sql-abfragen, von-neumann-rechner, entscheidungsbaum, kuenstliches-neuron,
 * neuronales-netz). Gezeichnet wird auf eine Attrappe, die alle Texte sammelt.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { dataSet } from '../src/simulations/informatik/entscheidungsbaum/datasets';
import { learn, learnPhases } from '../src/simulations/informatik/entscheidungsbaum/model';
import { drawLearn, learnMessage as treeMessage, type LearnState as TreeState } from '../src/simulations/informatik/entscheidungsbaum/scene-learn';
import { STRINGS as TREE } from '../src/simulations/informatik/entscheidungsbaum/strings';
import { makeTask as treeTask, TASK_COUNT as TREE_COUNT } from '../src/simulations/informatik/entscheidungsbaum/tasks';
import { setOf as neuronSet } from '../src/simulations/informatik/kuenstliches-neuron/data';
import { course, NETS, STARTS } from '../src/simulations/informatik/kuenstliches-neuron/model';
import { learnMessage as neuronMessage } from '../src/simulations/informatik/kuenstliches-neuron/scene-learn';
import { drawLine } from '../src/simulations/informatik/kuenstliches-neuron/scene-line';
import { drawNet } from '../src/simulations/informatik/kuenstliches-neuron/scene-net';
import { STRINGS as NEURON } from '../src/simulations/informatik/kuenstliches-neuron/strings';
import { makeTask as neuronTask, TASK_COUNT as NEURON_COUNT } from '../src/simulations/informatik/kuenstliches-neuron/tasks';
import { setOf as netSet } from '../src/simulations/informatik/neuronales-netz/data';
import { hits, startCourse, trainTo } from '../src/simulations/informatik/neuronales-netz/model';
import { trainMessage } from '../src/simulations/informatik/neuronales-netz/scene-train';
import { STRINGS as NET } from '../src/simulations/informatik/neuronales-netz/strings';
import { makeTask as netTask, TASK_COUNT as NET_COUNT } from '../src/simulations/informatik/neuronales-netz/tasks';
import { makeTask as sqlTask } from '../src/simulations/informatik/sql-abfragen/tasks';
import { mustRun, sampleOf } from '../src/simulations/informatik/von-neumann-rechner/model';
import { cycleMessage, drawCycle } from '../src/simulations/informatik/von-neumann-rechner/scene-machine';
import { programMessage } from '../src/simulations/informatik/von-neumann-rechner/scene-program';
import { STRINGS as VNR } from '../src/simulations/informatik/von-neumann-rechner/strings';
import { makeTask as vnrTask, TASK_COUNT as VNR_COUNT } from '../src/simulations/informatik/von-neumann-rechner/tasks';

type Strings = { de: Record<string, string>; en: Record<string, string> };

/** Zeichenfläche als Attrappe: jeder Aufruf geht durch, Texte und Vorlesenamen werden gesammelt. */
function canvas(strings: unknown, lang: 'de' | 'en' = 'de') {
  const texts: string[] = [];
  const labels: string[] = [];
  const any: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any });
  const g = new Proxy({} as Record<string | symbol, unknown>, {
    get: (t, k) => {
      if (k === 'fillText') return (s: string) => texts.push(String(s));
      if (k === 'measureText') return (s: string) => ({ width: String(s).length * 6 });
      return k in t ? t[k] : any;
    },
    set: (t, k, val) => ((t[k] = val), true),
  });
  const table = (strings as Strings)[lang];
  const view = {
    g,
    th: { text: '#111111', muted: '#666666', bg: '#ffffff', surface: '#ffffff', grid: '#dddddd', font: 'sans-serif', dark: false, series: Array.from({ length: 8 }, () => '#336699') },
    lang,
    fmt: new Formatter(lang),
    tr: (key: string, vars: Record<string, string | number> = {}) => (table[key] ?? key).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
    hit: (_id: string, _r: unknown, label?: string) => label && labels.push(label),
    still: true,
    compact: false,
    image: () => null,
  };
  // Jede Simulation hat ihren eigenen View-Typ mit denselben Feldern
  return { view: view as never, texts, labels };
}
const RECT = { x: 0, y: 0, w: 760, h: 490 };
const de = (s: unknown) => (s as Strings).de;
const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');

describe('gesperrtes „Weiter“', () => {
  it('meldet in beiden Sprachen, dass es nach „Aufdecken“ weitergeht', () => {
    for (const s of [VNR, TREE, NEURON] as unknown as Strings[]) {
      expect(s.de.locked).toContain('Aufdecken');
      expect(s.en.locked).toContain('Reveal');
    }
  });
  it('alle drei Ansichten sperren nur verdeckt und nur vorwärts', () => {
    for (const id of ['von-neumann-rechner', 'entscheidungsbaum', 'kuenstliches-neuron']) {
      const code = read(`simulations/informatik/${id}/index.ts`);
      expect(code, id).toMatch(/if \(veiled\(\) && [^\n]*next > step\(\)\) \{\s*blocked = true;\s*ctx\.announce\(message\(\)\);/);
    }
  });
});

describe('sql-abfragen', () => {
  it('Englisch teilt mit ÷', () => {
    for (let n = 1; n <= 120; n++) expect(sqlTask(n).solution.en).not.toMatch(/\) : \d/);
  });
});

describe('von-neumann-rechner', () => {
  const run = mustRun(sampleOf('p1').source.de);
  it('verdeckt bleibt auch nach „Nächster Befehl“ der Stand vor dem ersten Befehl', () => {
    const drawn = (step: number) => {
      const { view, texts } = canvas(VNR);
      drawCycle(view, RECT, { step, t: 1, form: 'befehl', hidden: true }, run);
      return texts;
    };
    const second = run.micro.findIndex((m) => m.cycle === 1) + 1;
    expect(drawn(second)).toEqual(drawn(1));
  });
  it('Meldung beim gesperrten Schritt', () => {
    const { view } = canvas(VNR);
    expect(cycleMessage(view, run, { step: 1, t: 1, form: 'befehl', hidden: true, blocked: true }).text).toBe(de(VNR).locked);
    expect(programMessage(view, { source: '', run, done: 0, edit: false, line: 0, hidden: true, blocked: true }).text).toBe(de(VNR).locked);
  });
  it('die Schrittgrenze behauptet keine Endlosschleife', () => {
    for (const key of ['aEndless', 'f_endless']) {
      expect(de(VNR)[key]).toContain('Vielleicht');
      expect((VNR as unknown as Strings).en[key]).toContain('may never end');
    }
  });
  it('„once“ statt „1 times“; Art 9 hat drei Fälle', () => {
    for (let n = 1; n <= 120; n++) expect(vnrTask(n).solution.en).not.toMatch(/\b1 times\b/);
    const nine = [0, 1, 2].map((r) => vnrTask(r * VNR_COUNT + 9));
    expect(new Set(nine.map((t) => t.question.de)).size).toBe(3);
    for (const t of nine) for (const c of t.program!.tests) expect([...mustRun(t.program!.model.de, c.input).end.output]).toEqual(c.output);
  });
});

describe('entscheidungsbaum', () => {
  const post = dataSet('post');
  const { tree, steps } = learn(post, { mix: 'errors', maxDepth: 4 });
  const state: TreeState = { phases: learnPhases(steps, tree), at: 3, mix: 'errors', feature: null, without: null, hidden: true };
  it('verrät bei Aufgabe 11 nicht, dass der Ast Blatt wird', () => {
    const { view, texts } = canvas(TREE);
    expect(treeMessage(view, post, state).text).toBe(de(TREE).guess);
    drawLearn(view, RECT, post, state);
    expect(texts.join(' ')).not.toContain('Keine Frage');
    expect(treeMessage(view, post, { ...state, hidden: false }).text).toContain('Keine Frage');
    expect(treeMessage(view, post, { ...state, blocked: true }).text).toBe(de(TREE).locked);
  });
  it('verdeckte Blätter auch mitten im Testlauf', () => {
    expect(read('simulations/informatik/entscheidungsbaum/scene-test.ts')).toContain('hidden: s.hidden, plain: true');
  });
  it('Art 10: Testfehler nie unter Trainingsfehler, Minimum eindeutig', () => {
    for (let r = 0; r < 80; r++) {
      const t = treeTask(r * TREE_COUNT + 10);
      const { train, test } = t.errors!;
      test.forEach((e, i) => expect(e).toBeGreaterThanOrEqual(train[i]!));
      expect(test.filter((e) => e === Math.min(...test))).toHaveLength(1);
      expect(test.indexOf(Math.min(...test)) + 1).toBe(t.answer);
    }
  });
  it('Art 8: „≈“ nur bei gerundetem Ergebnis', () => {
    for (let r = 0; r < 60; r++) {
      const t = treeTask(r * TREE_COUNT + 8);
      expect(t.solution.de.includes('≈')).toBe(Math.abs(t.answer * 1000 - Math.round(t.answer * 1000)) > 1e-6);
    }
  });
  it('Zählangabe ohne „2 Ast“', () => {
    expect(de(TREE).hPure).toContain(': {n}');
  });
});

describe('kuenstliches-neuron', () => {
  it('Meldung beim gesperrten Schritt', () => {
    const set = neuronSet('und');
    const { view } = canvas(NEURON);
    const s = { set, course: course(set, STARTS.null!, 0.5), at: 8, rate: 0.5, hidden: true, blocked: true };
    expect(neuronMessage(view, s).text).toBe(de(NEURON).locked);
  });
  it('Trenngerade: verdeckt keine eingekreisten Punkte und keine Gerade', () => {
    expect(read('simulations/informatik/kuenstliches-neuron/scene-line.ts').match(/bare: s\.hidden/g)).toHaveLength(2);
    const { view } = canvas(NEURON);
    expect(() => drawLine(view, RECT, { set: neuronSet('tomaten'), n: { w: [1, 2], s: 1.4 }, at: 0, hidden: true })).not.toThrow();
  });
  it('Netz: verdeckt kein Soll in den Vorlesenamen', () => {
    for (const hidden of [true, false]) {
      const { view, labels } = canvas(NEURON);
      drawNet(view, RECT, { net: NETS.gleich!, x: [1, 0], hidden });
      expect(labels.some((l) => l.includes('Soll'))).toBe(!hidden);
    }
  });
  it('Art 7: Gewichte wachsen und sinken', () => {
    const change = Array.from({ length: 60 }, (_, r) => {
      const t = neuronTask(r * NEURON_COUNT + 7);
      return t.question.de.includes('Die Ausgabe ist 1') ? 'sinkt' : 'wächst';
    });
    expect(new Set(change).size).toBe(2);
  });
});

describe('neuronales-netz', () => {
  const config = { set: netSet('kekse'), n1: 4, n2: 0, kind: 'tanh', rate: 30, seed: 1 } as const;
  it('Lernrate 30: Der Fehler bleibt hängen, wie im Lernmaterial beschrieben', () => {
    const c = startCourse(config);
    const at100 = hits(trainTo(c, 100), config.set.train);
    expect(at100).toBeLessThan(30);
    expect(hits(trainTo(c, 300), config.set.train)).toBe(at100);
    for (const l of ['de', 'en']) expect(read(`content/simulations/${l}/neuronales-netz.md`)).not.toMatch(/springt \||jumps \||does not settle|nicht zur Ruhe/);
  });
  it('sehr kleine Lernrate wird als Grund genannt, auch ohne versteckte Schicht', () => {
    const { view } = canvas(NET);
    const c = startCourse({ set: netSet('tomaten'), n1: 0, n2: 0, kind: 'tanh', rate: 0.01, seed: 2 });
    expect(trainMessage(view, { course: c, epoch: 100, hidden: false }).text).toContain(de(NET).tSlow!);
    expect(de(NET).tFew).toContain('bis hierher');
  });
  it('Aufgabe zum frühen Aufhören passt zum Lernmaterial', () => {
    for (let r = 0; r < 60; r++) {
      const rows = netTask(r * NET_COUNT + 10).table!.rows.map((row) => row.map((x) => Number(String(x).replace('n:', ''))));
      for (const [, train, test] of rows) expect(test).toBeGreaterThan(train!);
    }
    const rows = netTask(10).table!.rows.map((row) => Number(String(row[2]).replace('n:', '')));
    expect(Math.min(...rows)).toBe(0.22);
  });
  it('Englisch teilt mit ÷', () => {
    for (let n = 1; n <= 120; n++) expect(netTask(n).solution.en).not.toMatch(/\) : 2/);
  });
});
