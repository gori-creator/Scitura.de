/** Simulation „Neuronales Netz trainieren“: Daten, Training, Versuche, Überanpassung, Meldungen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { networkPredict, networkSize, separableByLine } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/neuronales-netz';
import { FLIPPED, NOISY, scale, SETS, setOf } from '../src/simulations/informatik/neuronales-netz/data';
import {
  bestEpoch,
  courseStore,
  descend,
  pickNeuron,
  hits,
  MAX_EPOCH,
  NETS_OVER,
  nextStop,
  outputAt,
  showcase,
  sizesOf,
  sliceError,
  SLICE_RANGE,
  sliceSlope,
  startCourse,
  STOPS,
  TRIAL_EPOCHS,
  TRIALS,
  trainTo,
  trialConfigs,
  valleys,
  type Config,
  type Vary,
} from '../src/simulations/informatik/neuronales-netz/model';
import { PRESETS } from '../src/simulations/informatik/neuronales-netz/presets';
import { forwardMessage, neuronWork } from '../src/simulations/informatik/neuronales-netz/scene-forward';
import { overMessage } from '../src/simulations/informatik/neuronales-netz/scene-over';
import { buildOf, judgeText } from '../src/simulations/informatik/neuronales-netz/scene-quiz';
import { axisEnd, trainMessage } from '../src/simulations/informatik/neuronales-netz/scene-train';
import { errorText, trialMessage, trialName } from '../src/simulations/informatik/neuronales-netz/scene-trial';
import { placeOf, weightMessage } from '../src/simulations/informatik/neuronales-netz/scene-weight';
import { STRINGS } from '../src/simulations/informatik/neuronales-netz/strings';
import { checkTask, judgeBuild, makeTask, num, parseBuild, rateCurves, TASK_COUNT, taskFacts } from '../src/simulations/informatik/neuronales-netz/tasks';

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
const base = (id: string, more: Partial<Config> = {}): Config => ({ set: setOf(id), n1: 4, n2: 0, kind: 'tanh', rate: 1, seed: 1, ...more });
const after = (c: Config, epoch: number) => {
  const course = startCourse(c);
  return { course, net: trainTo(course, epoch) };
};

describe('Fehler im Versuch', () => {
  it('nennt sehr kleine Fehler nicht null', () => {
    expect(errorText(view('de'), 0.0002)).toBe('unter 0,001');
    expect(errorText(view('en'), 0.0002)).toBe('below 0.001');
    expect(errorText(view('de'), 0.247)).toBe('0,247');
  });
});

describe('Gewähltes Neuron aus dem Link', () => {
  it('bleibt auch bei kaputten Angaben im Netz', () => {
    const net = { w: [[[1], [1], [1]], [[1]]] };
    expect(pickNeuron('0.2', net)).toEqual([0, 2]);
    for (const [sel, want] of [['-1', [0, 0]], ['-1.', [0, 0]], ['0.-3', [0, 0]], ['9.9', [1, 0]], ['0.9', [0, 2]], ['x.y', [0, 0]], ['', [0, 0]]] as const) expect(pickNeuron(sel, net)).toEqual(want);
  });
});

describe('Daten', () => {
  it('je 40 Trainings- und Testpunkte, zur Hälfte aus beiden Gruppen, ohne Überschneidung', () => {
    for (const s of SETS) {
      expect(s.train).toHaveLength(40);
      expect(s.test).toHaveLength(40);
      for (const rows of [s.train, s.test]) expect(rows.filter((r) => r.t === 1)).toHaveLength(20);
      const seen = new Set(s.train.map((r) => r.x.join()));
      expect(
        s.test.some((r) => seen.has(r.x.join())),
        s.id,
      ).toBe(false);
      for (const r of [...s.train, ...s.test])
        for (const q of r.x) {
          expect(q).toBeGreaterThanOrEqual(0);
          expect(q).toBeLessThanOrEqual(1);
        }
    }
  });
  it('nur Tomaten lassen sich mit einer Geraden trennen', () => {
    for (const s of SETS) expect(separableByLine(s.train), s.id).toBe(s.id === 'tomaten');
  });
  it('in der fehlerhaften Menge sind genau vier Trainingspunkte vertauscht', () => {
    expect(NOISY.train).toHaveLength(30);
    const good = (x: readonly number[]) => (Math.hypot(x[0]! - 0.5, x[1]! - 0.5) < 0.3 ? 1 : 0);
    expect(NOISY.train.flatMap((r, i) => (r.t === good(r.x) ? [] : [i]))).toEqual([...FLIPPED]);
    expect(NOISY.test.every((r) => r.t === good(r.x))).toBe(true);
  });
});

describe('Training', () => {
  it('ist wiederholbar und unabhängig davon, in welchen Sprüngen man rechnet', () => {
    const a = after(base('kekse'), 60);
    const b = startCourse(base('kekse'));
    for (const e of [1, 7, 30, 60]) trainTo(b, e);
    expect(b.nets[60]).toEqual(a.net);
    expect(b.train).toEqual(a.course.train);
    expect(trainTo(b, 7)).toBe(b.nets[7]);
  });
  it('lernt alle vier Beispiele', () => {
    for (const s of SETS) expect(hits(after(base(s.id), 300).net, s.train), s.id).toBeGreaterThanOrEqual(39);
  });
  it('ohne versteckte Schicht ist die Grenze eine Gerade und reicht nur für Tomaten', () => {
    for (const s of SETS) {
      const { net } = after(base(s.id, { n1: 0 }), 300);
      if (s.id === 'tomaten') expect(hits(net, s.train)).toBe(40);
      else expect(hits(net, s.train), s.id).toBeLessThan(38);
      // Die Vorhersagen selbst sind durch eine Gerade trennbar
      expect(separableByLine(s.train.map((r) => ({ ...r, t: outputAt(net, r.x) >= 0.5 ? 1 : 0 })))).toBe(true);
    }
  });
  it('Lernrate: winzig lernt langsam, 30 bleibt bei großem Fehler', () => {
    const err = (rate: number) => after(base('kekse', { rate }), 200).course.train[200]!;
    expect(err(1)).toBeLessThan(0.02);
    expect(err(0.01)).toBeGreaterThan(0.1);
    expect(err(30)).toBeGreaterThan(0.1);
  });
  it('der Speicher gibt denselben Verlauf zurück', () => {
    const of = courseStore(2);
    const first = of(base('kekse'));
    expect(of(base('kekse'))).toBe(first);
    of(base('ufer'));
    of(base('socken'));
    expect(of(base('kekse'))).not.toBe(first);
  });
  it('Halte vor und zurück', () => {
    expect(STOPS.at(-1)).toBe(MAX_EPOCH);
    expect(nextStop(0, 1)).toBe(10);
    expect(nextStop(35, 1)).toBe(100);
    expect(nextStop(35, -1)).toBe(30);
    expect(nextStop(MAX_EPOCH, 1)).toBe(MAX_EPOCH);
    expect(nextStop(0, -1)).toBe(0);
    expect(axisEnd(0)).toBe(30);
    expect(axisEnd(301)).toBe(1000);
  });
  it('eine zweite Schicht gibt es nur mit der ersten', () => {
    expect(sizesOf(0, 5)).toEqual([2, 1]);
    expect(sizesOf(3, 0)).toEqual([2, 3, 1]);
    expect(sizesOf(3, 2)).toEqual([2, 3, 2, 1]);
  });
});

describe('Ein Gewicht', () => {
  const s = showcase();
  it('die Kurve hat zwei Täler, das rechte ist tiefer', () => {
    const v = valleys(s);
    expect(v).toHaveLength(2);
    expect(sliceError(s, v[1]!)).toBeLessThan(sliceError(s, v[0]!) - 0.1);
    for (const w of v) expect(Math.abs(sliceSlope(s, w))).toBeLessThan(0.01);
  });
  it('die Steigung passt zur Kurve', () => {
    for (let w = -5.5; w <= 5.5; w += 0.5) expect(sliceSlope(s, w)).toBeCloseTo((sliceError(s, w + 1e-4) - sliceError(s, w - 1e-4)) / 2e-4, 5);
  });
  it('der Ausgang hängt von Start und Lernrate ab', () => {
    const at = (start: number, rate: number, n = 30) => placeOf({ slice: s, path: descend(s, start, rate, n), rate, hidden: false });
    expect(at(1, 10)).toBe('low');
    expect(at(-1, 10)).toBe('high');
    expect(at(1, 100, 10)).toBe('jump');
    expect(at(1, 1, 3)).toBe('way');
  });
  it('der Weg bleibt im gezeigten Bereich', () => {
    for (let start = -5; start <= 5; start += 0.5) for (const rate of [1, 10, 50, 100]) for (const w of descend(s, start, rate, 30)) expect(Math.abs(w)).toBeLessThanOrEqual(SLICE_RANGE);
  });
});

describe('Versuche und Überanpassung', () => {
  it('in jedem Versuch ist genau eine Einstellung verschieden', () => {
    for (const vary of Object.keys(TRIALS) as Vary[]) {
      const list = trialConfigs(setOf('kekse'), vary);
      expect(new Set(list.map((c) => c[vary])).size).toBe(TRIALS[vary].length);
      for (const c of list) expect({ ...c, [vary]: null }).toEqual({ ...list[0]!, [vary]: null });
    }
  });
  it('mehr Neuronen helfen bei Keksen im Training: 0 und 1 reichen nicht', () => {
    const k = trialConfigs(setOf('kekse'), 'n1').map((c) => hits(after(c, TRIAL_EPOCHS).net, c.set.train));
    expect(k[0]).toBeLessThan(32);
    expect(k[1]).toBeLessThan(32);
    expect(k[3]).toBeGreaterThanOrEqual(38);
  });
  it('das große Netz überanpasst, das kleine nicht', () => {
    const small = startCourse(NETS_OVER.klein!);
    const big = startCourse(NETS_OVER.gross!);
    const best = bestEpoch(big, MAX_EPOCH);
    expect(best).toBeGreaterThan(10);
    expect(best).toBeLessThan(200);
    expect(hits(trainTo(big, MAX_EPOCH), NOISY.train)).toBe(30);
    expect(big.train[MAX_EPOCH]!).toBeLessThan(0.01);
    expect(big.test[MAX_EPOCH]!).toBeGreaterThan(2 * big.test[best]!);
    const end = trainTo(small, MAX_EPOCH);
    expect(hits(end, NOISY.test)).toBe(40);
    // Das kleine Netz lässt genau die falsch beschrifteten Punkte „falsch“
    expect(NOISY.train.flatMap((r, i) => ((networkPredict(end, scale(r.x)) >= 0.5 ? 1 : 0) === r.t ? [] : [i]))).toEqual([...FLIPPED]);
  });
});

describe('Meldungen', () => {
  it('beide Sprachen haben dieselben Texte', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
  it('sind in allen Zuständen vollständig', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const set of SETS)
        for (const n1 of [0, 2, 4])
          for (const rate of [0.01, 1, 30]) {
            const course = startCourse(base(set.id, { n1, rate }));
            for (const epoch of [0, 10, 100]) clean(trainMessage(v, { course, epoch, hidden: false }).text);
          }
      for (const rate of [1, 100]) for (const n of [0, 3, 10, 30]) clean(weightMessage(v, { slice: showcase(), path: descend(showcase(), 1, rate, n), rate, hidden: false }).text);
      const big = startCourse(NETS_OVER.gross!);
      const small = startCourse(NETS_OVER.klein!);
      for (const epoch of [0, 30, 300]) clean(overMessage(v, { small, big, epoch, hidden: false }).text);
      for (const vary of Object.keys(TRIALS) as Vary[]) TRIALS[vary].forEach((_, i) => clean(trialName(v, vary, i)));
      const c = startCourse(trialConfigs(setOf('kekse'), 'kind')[0]!);
      clean(trialMessage(v, { set: setOf('kekse'), vary: 'kind', courses: [null, c], selected: 0, hidden: false }).text);
      clean(trialMessage(v, { set: setOf('kekse'), vary: 'kind', courses: [null, c], selected: 1, hidden: false }).text);
    }
  }, 20_000);
  it('verdeckte Aufgaben verraten nichts', () => {
    const v = view('de');
    const { course, net } = after(base('kekse'), 100);
    const texts = [
      trainMessage(v, { course, epoch: 100, hidden: true }).text,
      forwardMessage(v, { set: setOf('kekse'), net, x: [0.5, 0.5], selected: [0, 0], trained: true, hidden: true }).text,
      weightMessage(v, { slice: showcase(), path: [1, 2], rate: 10, hidden: true }).text,
      overMessage(v, { small: course, big: course, epoch: 100, hidden: true }).text,
    ];
    expect(new Set(texts).size).toBe(1);
  });
  it('die gezeigte Rechnung ergibt die Ausgabe des Netzes', () => {
    const v = view('de');
    const { net } = after(base('ufer', { n1: 3, n2: 2 }), 50);
    const s = { set: setOf('ufer'), net, x: [0.2, 0.6] as const, trained: true, hidden: false };
    const out = neuronWork(v, { ...s, selected: [2, 0] });
    expect(out.out).toBeCloseTo(networkPredict(net, scale(s.x)), 12);
    expect(out.kind).toBe('sigmoid');
    const first = neuronWork(v, { ...s, selected: [0, 1] });
    expect(first.products).toHaveLength(2);
    expect(first.sum).toBeCloseTo(
      net.w[0]![1]!.reduce((q, w, i) => q + w * first.inputs[i]!, first.bias),
      12,
    );
    expect(first.products.join()).not.toMatch(/-\d|\d\.\d/);
  });
});

describe('Voreinstellungen', () => {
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
        if (l === 'de') expect(t.question.de + t.solution.de).not.toMatch(/\d\.\d/);
        else expect(t.question.en + t.solution.en).not.toMatch(/\d,\d/);
      }
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
    }
    expect(makeTask(37)).toEqual(makeTask(37));
  });
  it('die Musterantwort ist richtig, eine andere falsch, Unsinn ungültig', () => {
    for (const t of all) {
      const good = t.build ? t.build.model.join(' ') : t.options ? String(t.answer + 1) : num(t.answer).de;
      expect(checkTask(t, good), `${t.n}`).toBe('ok');
      if (t.options) {
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else if (!t.build) expect(checkTask(t, num(t.answer + 1).en)).toBe('wrong');
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });
  it('Zeichnung und Tabelle passen zur Lösung', () => {
    for (const t of all) {
      if (t.neuron) expect(t.neuron.w.reduce((s, w, i) => s + w * t.neuron!.x[i]!, t.neuron.b)).toBeCloseTo(t.answer, 9);
      if (t.kind === 2) expect(networkSize(t.sizes!) - t.sizes![1]! - 1).toBe(t.answer);
      if (t.kind === 8) expect(networkSize(t.sizes!)).toBe(t.answer);
      if (t.kind === 10) {
        const test = t.table!.rows.map((r) => Number(r[2]!.slice(2)));
        const low = test.indexOf(Math.min(...test));
        expect(test.filter((e) => e === test[low])).toHaveLength(1);
        expect(t.table!.rows[low]![0]).toBe(String(t.answer));
        const train = t.table!.rows.map((r) => Number(r[1]!.slice(2)));
        train.slice(1).forEach((e, i) => expect(e).toBeLessThan(train[i]!));
      }
    }
  });
  it('die Kurven zu den drei Lernraten sind deutlich verschieden', () => {
    const [small, good, large] = rateCurves().map((c) => c.at(-1)!) as [number, number, number];
    expect(good).toBeLessThan(0.05);
    expect(small).toBeGreaterThan(0.12);
    expect(large).toBeGreaterThan(0.12);
    const zigzag = (c: number[]) => c.slice(1).filter((e, i) => e > c[i]! + 0.01).length;
    expect(zigzag(rateCurves()[2]!)).toBeGreaterThan(3);
    expect(zigzag(rateCurves()[0]!)).toBe(0);
  });
  it('Bau-Aufgaben nehmen jedes passende Netz an und sagen sonst, was fehlt', () => {
    const one = makeTask(6).build!;
    const two = makeTask(12).build!;
    expect(judgeBuild(one, one.model)).toBeNull();
    expect(judgeBuild(one, [one.model[0] + 1, 0])).toBe('size');
    expect(judgeBuild(one, [2, 2])).toBe('layers');
    expect(judgeBuild(two, two.model)).toBeNull();
    expect(judgeBuild(two, [6, 0])).toBe('layers');
    expect(judgeBuild(two, [5, 5])).toBe('neurons');
    expect(judgeBuild(two, [two.model[1], two.model[0]])).toBe('size');
    expect(parseBuild('9 1')).toBeNull();
    expect(buildOf('')).toEqual([1, 0]);
    for (const lang of LANGS)
      for (const [n, answer] of [
        [6, '8 0'],
        [6, '2 2'],
        [12, '3 0'],
        [12, '8 8'],
        [12, '2 4'],
      ] as const)
        clean(judgeText(view(lang), { task: makeTask(n), answer }));
  });
  it('jede Wissensfrage hat drei verschiedene Antworten', () => {
    for (const f of [...taskFacts.WORDS, ...taskFacts.DEEP]) for (const l of LANGS) expect(new Set(f.items.map((i) => i[l])).size).toBe(3);
  });
});
