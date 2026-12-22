/** Simulation „Künstliches Neuron und Perzeptron“: Beispiele, Lernablauf, Netz, Meldungen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { neuronMistakes, neuronOutput, separableByLine, weightedSum } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/kuenstliches-neuron';
import { casesOf, SCENES, sceneOf, SETS, setOf } from '../src/simulations/informatik/kuenstliches-neuron/data';
import { compareText, course, jump, lineText, MAX_EPOCHS, mistakesUntil, neuronAt, neuronOf, NETS, parseSetting, RATES, runNet, settingText, STARTS, sumText, wrongCases } from '../src/simulations/informatik/kuenstliches-neuron/model';
import { boxOf, pointName } from '../src/simulations/informatik/kuenstliches-neuron/parts';
import { PRESETS } from '../src/simulations/informatik/kuenstliches-neuron/presets';
import { curveMessage, KINDS, slope } from '../src/simulations/informatik/kuenstliches-neuron/scene-curve';
import { learnMessage } from '../src/simulations/informatik/kuenstliches-neuron/scene-learn';
import { lineMessage } from '../src/simulations/informatik/kuenstliches-neuron/scene-line';
import { netMessage, netRows } from '../src/simulations/informatik/kuenstliches-neuron/scene-net';
import { neuronMessage } from '../src/simulations/informatik/kuenstliches-neuron/scene-neuron';
import { judgeText, settingOf } from '../src/simulations/informatik/kuenstliches-neuron/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/kuenstliches-neuron/strings';
import { checkTask, judgeTune, makeTask, num, TASK_COUNT, taskFacts, tuneGoals } from '../src/simulations/informatik/kuenstliches-neuron/tasks';

type Lang = 'de' | 'en';
const LANGS: readonly Lang[] = ['de', 'en'];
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

describe('Beispiele', () => {
  it('jeder Alltagsfall hat eine passende Einstellung im Bereich der Regler', () => {
    for (const s of SCENES) {
      const n = neuronOf(...s.model);
      expect(casesOf(s)).toHaveLength(8);
      expect(neuronMistakes(n, casesOf(s)), s.id).toBe(0);
      for (const v of s.model) {
        expect(Math.abs(v)).toBeLessThanOrEqual(3);
        expect(Number.isInteger(v * 2)).toBe(true);
      }
      // Beide Ausgaben kommen vor
      expect(new Set(casesOf(s).map((c) => c.t)).size).toBe(2);
    }
  });
  it('die bremsende Eingabe braucht wirklich ein negatives Gewicht', () => {
    const steps = Array.from({ length: 13 }, (_, i) => i / 2 - 3);
    for (const id of ['licht', 'schirm']) {
      const rows = casesOf(sceneOf(id));
      let found = 0;
      for (const a of steps)
        for (const b of steps)
          for (const c of steps)
            for (const s of steps) {
              if (neuronMistakes(neuronOf(a, b, c, s), rows)) continue;
              found++;
              expect(c).toBeLessThan(0);
            }
      expect(found).toBeGreaterThan(5);
    }
  });
  it('Punkte liegen im Diagramm, sind verschieden und nur bei XOR und Ausreißern untrennbar', () => {
    for (const set of SETS) {
      const box = boxOf(set);
      for (const r of set.rows) {
        expect(r.x[0]! > box.x0 && r.x[0]! < box.x1 && r.x[1]! > box.y0 && r.x[1]! < box.y1).toBe(true);
      }
      expect(new Set(set.rows.map((r) => r.x.join('|'))).size).toBe(set.rows.length);
      expect(separableByLine(set.rows), set.id).toBe(set.id !== 'xor' && set.id !== 'ausreisser');
    }
    expect(setOf('gibtsnicht')).toBe(SETS[0]);
  });
  it('jede trennbare Menge ist mit den Reglern lösbar, XOR höchstens zu drei Vierteln', () => {
    const steps = Array.from({ length: 41 }, (_, i) => (i - 20) / 10);
    const best = (id: string) => {
      const { rows } = setOf(id);
      let least = rows.length;
      for (const a of steps) for (const b of steps) for (const s of steps) if (least) least = Math.min(least, neuronMistakes({ w: [a, b], s }, rows));
      return least;
    };
    for (const id of ['und', 'oder', 'nund', 'tomaten', 'pflanze']) expect(best(id), id).toBe(0);
    expect(best('xor')).toBe(1);
    expect(best('ausreisser')).toBeGreaterThan(0);
  });
});

describe('Lernablauf', () => {
  const and = course(setOf('und'), STARTS.null!, 0.5);
  it('zeigt jeden Fehler in zwei Bildern und endet mit dem Ergebnis', () => {
    const errors = and.run.mistakes.reduce((a, b) => a + b, 0);
    expect(and.phases).toHaveLength(and.run.steps.length + errors + 1);
    expect(and.phases.at(-1)!.kind).toBe('done');
    and.phases.forEach((p, i) => {
      if (p.kind !== 'fix') return;
      expect(and.phases[i - 1]).toEqual({ kind: 'look', step: p.step });
      expect(neuronAt(p)).toEqual(p.step.after);
    });
    expect(neuronAt(and.phases[0]!)).toEqual(STARTS.null);
  });
  it('zählt Fehler je Runde bis zum gezeigten Bild', () => {
    expect(mistakesUntil(and.phases, 0)).toEqual([1]);
    expect(mistakesUntil(and.phases, and.phases.length - 1)).toEqual(and.run.mistakes);
  });
  it('springt zum nächsten Fehler und zur nächsten Runde', () => {
    const k = jump(and.phases, 0, 'error');
    expect(and.phases[k]).toMatchObject({ kind: 'look', step: { index: 3, epoch: 1 } });
    const e = jump(and.phases, 0, 'epoch');
    expect(and.phases[e]).toMatchObject({ kind: 'look', step: { index: 0, epoch: 2 } });
    const end = and.phases.length - 1;
    expect(jump(and.phases, end, 'epoch')).toBe(end);
    // Springen kommt immer ans Ende
    for (const to of ['error', 'epoch'] as const) {
      let at = 0;
      for (let i = 0; i < 100 && at < end; i++) at = jump(and.phases, at, to);
      expect(at).toBe(end);
    }
  });
  it('erkennt bei XOR den Kreis und sonst keinen', () => {
    for (const set of SETS)
      for (const start of Object.values(STARTS))
        for (const rate of RATES) {
          const c = course(set, start, Number(rate));
          expect(c.run.done, `${set.id} ${rate}`).toBe(separableByLine(set.rows));
          if (c.run.done) expect(c.loop).toBeNull();
          else expect(c.run.mistakes).toHaveLength(MAX_EPOCHS);
          if (set.id === 'xor') {
            const [a, b] = c.loop!;
            const at = (n: number) => c.run.steps.find((s) => s.epoch === n && s.index === 0)!.before;
            expect(at(a)).toEqual(at(b));
          }
        }
    expect(course(setOf('xor'), STARTS.null!, 0.5).loop).toEqual([3, 4]);
  });
});

describe('Drei Neuronen', () => {
  it('liefern XOR und „beide gleich“', () => {
    for (const net of Object.values(NETS)) for (const r of netRows(net)) expect(runNet(net, r.x).out, `${net.id} ${r.id}`).toBe(r.t);
    expect(netRows(NETS.xor!).map((r) => r.t)).toEqual([0, 1, 1, 0]);
    expect(netRows(NETS.gleich!).map((r) => r.t)).toEqual([1, 0, 0, 1]);
  });
  it('ihr Bereich mit Ausgabe 1 ist bei XOR ein Streifen', () => {
    const line = Array.from({ length: 21 }, (_, i) => runNet(NETS.xor!, [i / 20, i / 20]).out).join('');
    expect(line).toMatch(/^0+1+0+$/);
  });
});

describe('Kurztexte', () => {
  it('liest und schreibt eigene Einstellungen', () => {
    expect(parseSetting('1 1 1,5', 2)).toEqual({ w: [1, 1], s: 1.5 });
    expect(parseSetting(' −1  0.5 ; 2 ', 2)).toEqual({ w: [-1, 0.5], s: 2 });
    for (const bad of ['', '1 1', '1 1 1 1', '1 a 2', '99 1 1', '1.234 1 1']) expect(parseSetting(bad, 2), bad).toBeNull();
    const n = neuronOf(1, -2, 0.5, 1.5);
    expect(parseSetting(settingText(n), 3)).toEqual(n);
  });
  it('schreibt Rechnungen deutsch und englisch', () => {
    const [de, en] = LANGS.map((l) => new Formatter(l)) as [Formatter, Formatter];
    const n = neuronOf(1.5, -1, 0.5);
    expect(sumText(n, [1, 1], de)).toBe('1,5 · 1 + (−1) · 1 = 0,5');
    expect(sumText(n, [1, 0], en)).toBe('1.5 · 1 + (−1) · 0 = 1.5');
    expect(compareText(0.5, 0.5, de)).toBe('0,5 ≥ 0,5');
    expect(compareText(0.4, 0.5, de)).toBe('0,4 < 0,5');
    expect(lineText(n, de)).toBe('1,5 · x₁ + (−1) · x₂ = 0,5');
  });
  it('DE und EN haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
});

describe('Aktivierung', () => {
  it('die angezeigte Steigung stimmt mit dem Kurvenverlauf überein', () => {
    const f = (k: (typeof KINDS)[number], z: number) => curveValue(k, z);
    for (const kind of KINDS)
      for (let z = -4; z <= 4; z += 0.5) {
        const k = slope(kind, z);
        if (k === null) {
          expect(z).toBe(0);
          continue;
        }
        const h = 1e-5;
        expect(k).toBeCloseTo((f(kind, z + h) - f(kind, z - h)) / (2 * h), 5);
      }
  });
});
const curveValue = (k: (typeof KINDS)[number], z: number) => (k === 'step' ? (z >= 0 ? 1 : 0) : k === 'relu' ? Math.max(0, z) : 1 / (1 + Math.exp(-z)));

describe('Meldungen', () => {
  it('sind in jeder Lage vollständig', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const hidden of [false, true]) {
        for (const scene of SCENES) for (const c of casesOf(scene)) for (const n of [neuronOf(...scene.model), neuronOf(1, 1, 1, 1)]) clean(neuronMessage(v, { scene, n, x: c.x, hidden }).text);
        for (const set of SETS) {
          for (const n of [neuronOf(1, 1, 1.5), neuronOf(0, 0, 0), neuronOf(0, 0, 1), neuronOf(-1, 2, 0.3)]) clean(lineMessage(v, { set, n, at: 0, hidden }).text);
          set.rows.forEach((_, i) => clean(pointName(v, set, i)));
          const c = course(set, STARTS.schief!, 0.5);
          c.phases.forEach((_, at) => clean(learnMessage(v, { set, course: c, at, rate: 0.5, hidden }).text));
        }
        for (const net of Object.values(NETS)) for (const r of netRows(net)) clean(netMessage(v, { net, x: r.x, hidden }).text);
        for (const kind of KINDS) for (const z of [-4, 0, 2.5]) clean(curveMessage(v, { kind, z, hidden }).text);
      }
    }
  });
  it('sagen das Richtige', () => {
    const v = view('de');
    const licht = sceneOf('licht');
    expect(neuronMessage(v, { scene: licht, n: neuronOf(1, 1, 0, 2), x: [1, 1, 1], hidden: false })).toMatchObject({ tone: 'no' });
    expect(neuronMessage(v, { scene: licht, n: neuronOf(...licht.model), x: [0, 0, 0], hidden: false })).toMatchObject({ tone: 'ok' });
    expect(lineMessage(v, { set: setOf('und'), n: neuronOf(1, 1, 1.5), at: 0, hidden: false }).tone).toBe('ok');
    expect(lineMessage(v, { set: setOf('xor'), n: neuronOf(1, 1, 0.5), at: 0, hidden: false }).text).toContain('1 von 4 Punkten liegt');
  });
  it('verraten in verdeckten Aufgaben nichts', () => {
    const v = view('de');
    const scene = sceneOf('licht');
    const texts = casesOf(scene).map((c) => neuronMessage(v, { scene, n: neuronOf(...scene.model), x: c.x, hidden: true }).text);
    expect(new Set(texts).size).toBe(1);
    const set = setOf('und');
    const c = course(set, STARTS.null!, 0.5);
    for (let at = 0; at < c.phases.length; at++) expect(learnMessage(v, { set, course: c, at, rate: 0.5, hidden: true }).text).not.toMatch(/richtig|zu groß|zu klein|Fertig|gewünscht/);
  });
});

describe('Voreinstellungen und Bühne', () => {
  it('es gibt mindestens acht mit gültigen Werten', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    const params = new Map(sim.params.map((p) => [p.key as string, p] as const));
    for (const { values } of PRESETS)
      for (const [k, v] of Object.entries(values)) {
        const p = params.get(k);
        expect(p, k).toBeDefined();
        if (p?.type === 'choice') expect(p.options.map((o) => o.value)).toContain(v);
      }
  });
  it('fertige Voreinstellungen halten, was ihr Name sagt', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, number | string>;
    const wrong = (id: string) => {
      const p = get(id);
      return neuronMistakes(neuronOf(Number(p.w1), Number(p.w2), Number(p.w3), Number(p.ws)), casesOf(sceneOf(String(p.sz))));
    };
    expect(wrong('light-done')).toBe(0);
    expect(wrong('vote')).toBe(0);
    expect(wrong('light')).toBeGreaterThan(0);
    expect(wrong('umbrella')).toBeGreaterThan(0);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('zwölf Arten auf zwei Niveaus, in beiden Sprachen vollständig', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const l of LANGS) {
        clean(t.question[l]);
        clean(t.solution[l]);
        t.options?.forEach((o) => expect(o[l].length).toBeGreaterThan(0));
        if (l === 'de') expect(t.question.de + t.solution.de).not.toMatch(/\d\.\d/);
        else expect(t.question.en + t.solution.en).not.toMatch(/\d,\d/);
        expect(t.question[l] + t.solution[l]).not.toMatch(/(^|[^\w])-\d/);
      }
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
    }
    expect(makeTask(37)).toEqual(makeTask(37));
  });
  it('die Musterantwort ist richtig, eine andere falsch, Unsinn ungültig', () => {
    for (const t of all) {
      const good = t.tune ? t.tune.model : t.options ? String(t.answer + 1) : num(t.answer).de;
      expect(checkTask(t, good), `${t.n}`).toBe('ok');
      if (t.options) {
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else if (!t.tune) {
        expect(checkTask(t, num(t.answer + 1).en)).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });
  it('gezeichnete Neuronen passen zur Lösung', () => {
    for (const t of all) {
      if (t.kind === 1) expect(weightedSum(t.sketch!.n, t.sketch!.x)).toBe(t.answer);
      if (t.kind === 2) expect(neuronOutput(t.sketch!.n, t.sketch!.x)).toBe(t.answer);
      if (t.kind === 10) t.planes!.forEach((set, i) => expect(separableByLine(set.rows)).toBe(i !== t.answer));
    }
  });
  it('beim Ja-Nein-Raten kommen beide Antworten vor', () => {
    expect(new Set(all.filter((t) => t.kind === 2).map((t) => t.answer)).size).toBe(2);
    expect(new Set(all.filter((t) => t.kind === 4).map((t) => t.answer)).size).toBe(3);
  });
  it('Einstellaufgaben nehmen jede passende Einstellung an und nennen sonst einen falschen Fall', () => {
    const and = tuneGoals.EASY[0]!;
    expect(judgeTune(and, '2 2 3')).toBeNull();
    expect(judgeTune(and, '0,5 0,5 1')).toBeNull();
    expect(judgeTune(and, '1 1 1')).toMatchObject({ row: { id: '01' }, count: 2 });
    for (const g of [...tuneGoals.EASY, ...tuneGoals.HARD]) {
      expect(wrongCases(parseSetting(g.model, g.inputs.length)!, g.rows)).toEqual([]);
      // Der Anfangszustand (alles 0) ist keine Lösung
      expect(judgeTune(g, new Array(g.inputs.length + 1).fill('0').join(' '))).not.toBeNull();
    }
    for (const lang of LANGS) {
      const task = makeTask(6);
      clean(judgeText(view(lang), { task, answer: '1 1 0.5' }));
      expect(judgeText(view(lang), { task, answer: task.tune!.model })).toBe('');
      expect(settingOf(task, '')).toEqual({ w: [0, 0], s: 0 });
    }
  });
  it('jede Wissensfrage hat drei verschiedene Antworten', () => {
    for (const f of [...taskFacts.WORDS, ...taskFacts.DEEP]) for (const l of LANGS) expect(new Set(f.items.map((i) => i[l])).size).toBe(3);
  });
});
