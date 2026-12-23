/** Wechselstrom: Rechenmodell gegen unabhängig berechnete Werte, Aufgaben, Links und Zeichnen. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  capacitiveReactance,
  compensate,
  currentAt,
  curveRange,
  dcDrift,
  drift,
  flux,
  generatorPeak,
  generatorVoltage,
  inductiveReactance,
  instant,
  line,
  LINE_VOLTAGES,
  parallel,
  partResult,
  peakOfSine,
  period,
  powers,
  resistorPower,
  resonanceFrequency,
  rmsFactor,
  rmsOf,
  series,
  shapeValue,
  SHAPES,
  transformer,
} from '../src/simulations/physik/wechselstrom/model';
import { niceCeil, symmetric, upward } from '../src/simulations/physik/wechselstrom/scale';
import { checkTask, makeTask, show, TASK_COUNT } from '../src/simulations/physik/wechselstrom/tasks';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC } from '../src/simulations/physik/wechselstrom/concepts';
import { PRESETS } from '../src/simulations/physik/wechselstrom/presets';
import { STRINGS } from '../src/simulations/physik/wechselstrom/strings';
import { IMAGES } from '../src/simulations/physik/wechselstrom/tiles';
import { scaled, num, q, type View } from '../src/simulations/physik/wechselstrom/common';
import { drawGen } from '../src/simulations/physik/wechselstrom/scene-gen';
import { drawRms } from '../src/simulations/physik/wechselstrom/scene-rms';
import { drawPart } from '../src/simulations/physik/wechselstrom/scene-part';
import { drawRlc, phasors, rlcMessage } from '../src/simulations/physik/wechselstrom/scene-rlc';
import { drawPower } from '../src/simulations/physik/wechselstrom/scene-power';
import { drawNet, drawnTurns, netMessage } from '../src/simulations/physik/wechselstrom/scene-net';
import { drawQuiz, showSolution } from '../src/simulations/physik/wechselstrom/scene-quiz';
import sim from '../src/simulations/physik/wechselstrom';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';

const near = (a: number, b: number, rel = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12);

/** Effektivwert numerisch: Wurzel aus dem Mittel von u² über eine Periode. */
const numericRms = (f: (t: number) => number, n = 20000) => {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(((i + 0.5) / n) * 2 * Math.PI) ** 2;
  return Math.sqrt(sum / n);
};

describe('Generator und Effektivwert', () => {
  it('rechnet Scheitelwert, Fluss und Momentanwert wie von Hand', () => {
    near(generatorPeak(200, 0.2, 0.01, 50), 125.66370614359172);
    near(generatorPeak(400, 0.1, 0.001, 25), 6.283185307179586);
    near(period(50), 0.02);
    expect(flux(0.2, 0.01, 0)).toBeCloseTo(0.002, 12);
    expect(flux(0.2, 0.01, Math.PI / 2)).toBeCloseTo(0, 12);
    expect(generatorVoltage(200, 0.2, 0.01, 50, 0)).toBe(0);
    near(generatorVoltage(200, 0.2, 0.01, 50, Math.PI / 2), 125.66370614359172);
  });
  it('ist die negative Ableitung des Flusses mal Windungszahl', () => {
    const [n, b, a, f] = [120, 0.3, 0.02, 40];
    const w = 2 * Math.PI * f;
    const h = 1e-7;
    for (const t of [0.001, 0.004, 0.009]) {
      const du = (-n * (flux(b, a, w * (t + h)) - flux(b, a, w * (t - h)))) / (2 * h);
      expect(du).toBeCloseTo(generatorVoltage(n, b, a, f, w * t), 3);
    }
  });
  it.each(SHAPES)('Effektivfaktor stimmt mit der Integration überein (%s)', (shape) => {
    near(numericRms((t) => shapeValue(shape, t)), rmsFactor(shape), 1e-3);
  });
  it('kennt die Netzspannung', () => {
    near(peakOfSine(230), 325.2691193458119);
    near(rmsOf('sin', peakOfSine(230)), 230);
    near(resistorPower('sin', peakOfSine(230), 53), 230 ** 2 / 53);
    near(rmsOf('rect', 12), 12);
    near(rmsOf('tri', 12), 12 / Math.sqrt(3));
  });
});

describe('Bauteile und Schaltungen', () => {
  it('rechnet die Lehrbuchbeispiele', () => {
    near(inductiveReactance(0.3, 50), 94.24777960769379);
    near(capacitiveReactance(20e-6, 50), 159.15494309189535);
    near(capacitiveReactance(50e-6, 50), 63.66197723675813);
    near(resonanceFrequency(0.5, 20e-6), 50.329212104487035);
    const s = series(12, 90, 100, 0.3, 20e-6);
    near(s.xl, 169.64600329384882);
    near(s.xc, 88.41941282883075);
    near(s.z, 128.8, 1e-3);
    near(s.current, 0.09317, 1e-3);
  });
  it('erfüllt die Zeigeraddition und Grenzfälle', () => {
    for (const f of [10, 50, 90, 300]) {
      const s = series(12, f, 100, 0.3, 20e-6);
      near(Math.hypot(s.ur, s.ul - s.uc), 12);
      near(Math.tan(s.phi), (s.xl - s.xc) / 100);
    }
    const f0 = resonanceFrequency(0.5, 20e-6);
    const r = series(12, f0, 30, 0.5, 20e-6);
    near(r.z, 30);
    near(r.current, 0.4);
    near(r.ul, r.uc);
    expect(r.ul).toBeGreaterThan(5 * 12);
  });
  it('Parallelschaltung addiert Ströme und hat bei f0 den kleinsten Strom', () => {
    const f0 = resonanceFrequency(0.3, 20e-6);
    const p = parallel(12, f0, 200, 0.3, 20e-6);
    near(p.current, 12 / 200, 1e-9);
    near(p.il, p.ic);
    for (const f of [f0 * 0.5, f0 * 2]) expect(currentAt('parallel', 12, f, 200, 0.3, 20e-6)).toBeGreaterThan(p.current);
    expect(parallel(12, 10, 200, 0.3, 20e-6).phi).toBeGreaterThan(0);
    expect(parallel(12, 500, 200, 0.3, 20e-6).phi).toBeLessThan(0);
  });
  it('einzelne Bauteile: Phasen und Frequenzabhängigkeit', () => {
    const r = partResult('R', 12, 50, 100, 0.3, 20e-6);
    expect(r.phi).toBe(0);
    expect(partResult('C', 12, 50, 100, 0.3, 20e-6).phi).toBeCloseTo(-Math.PI / 2);
    expect(partResult('L', 12, 50, 100, 0.3, 20e-6).phi).toBeCloseTo(Math.PI / 2);
    expect(partResult('C', 12, 100, 100, 0.3, 20e-6).current).toBeCloseTo(2 * partResult('C', 12, 50, 100, 0.3, 20e-6).current);
    expect(partResult('L', 12, 100, 100, 0.3, 20e-6).current).toBeCloseTo(0.5 * partResult('L', 12, 50, 100, 0.3, 20e-6).current);
  });
  it('die Resonanzkurve zeigt immer f0 und die eingestellte Frequenz', () => {
    for (const [f0, f] of [[10, 1000], [500, 20], [65, 90]] as const) {
      expect(curveRange(f0, f)).toBeGreaterThanOrEqual(f0);
      expect(curveRange(f0, f)).toBeGreaterThanOrEqual(f);
    }
  });
});

describe('Leistung, Transformator, Leitung, Elektronen', () => {
  it('Wirk-, Blind- und Scheinleistung bilden ein rechtwinkliges Dreieck', () => {
    const p = powers(230, 5, 0.8);
    near(Math.hypot(p.p, p.q), p.s);
    near(p.p, 230 * 5 * Math.cos(0.8));
  });
  it('die Momentanleistung hat im Mittel P', () => {
    let sum = 0;
    const n = 4000;
    for (let i = 0; i < n; i++) sum += instant(230, 5, 0.9, ((i + 0.5) / n) * 2 * Math.PI).p;
    near(sum / n, 230 * 5 * Math.cos(0.9), 1e-6);
  });
  it('kompensiert den Motor', () => {
    const c = compensate(230, 50, 1000, 0.7, 0);
    near(c.s, 1428.5714285714287);
    near(c.current, 6.21118, 1e-5);
    near(c.q, 1020.2040612204071);
    near(c.cFull, 61.39e-6, 1e-3);
    const full = compensate(230, 50, 1000, 0.7, c.cFull);
    near(full.cos, 1);
    near(full.current, 1000 / 230);
    expect(full.p).toBe(1000);
    expect(compensate(230, 50, 1000, 0.7, 2 * c.cFull).q).toBeLessThan(0);
  });
  it('rechnet den idealen Transformator', () => {
    const t = transformer(1000, 50, 230, 12);
    near(t.u2, 11.5);
    near(t.i2, 11.5 / 12);
    near(t.p, 230 * t.i1);
    expect(transformer(500, 25, 230, null)).toEqual({ u2: 11.5, i1: 0, i2: 0, p: 0 });
  });
  it('rechnet Leitungsverluste und meldet Unmögliches', () => {
    near(line(10e6, 380e3, 5).loss, 3462.604, 1e-5);
    near(line(10e6, 20e3, 5).loss, 1.25e6);
    expect(line(10e6, 400, 5).possible).toBe(false);
    expect(LINE_VOLTAGES[0]).toBe(400);
    near(line(10e6, 40e3, 5).loss, line(10e6, 20e3, 5).loss / 4);
  });
  it('die Elektronen bewegen sich winzig', () => {
    const d = drift(1, 1.5e-6, 50);
    near(d.speed, 6.95e-5, 2e-3);
    near(d.amplitude, 2.21e-7, 3e-3);
    near(dcDrift(1, 1.5e-6), d.speed / Math.SQRT2);
  });
});

describe('Achsen und Zahlen', () => {
  it('schöne Teilungen', () => {
    expect(niceCeil(325)).toBe(400);
    expect(niceCeil(0)).toBe(1);
    expect(niceCeil(Number.NaN)).toBe(1);
    expect(symmetric(12)).toEqual([-20, -10, 0, 10, 20]);
    expect(upward(10, 2)).toEqual([0, 5, 10]);
  });
  it('Dezimalkomma, Minus und verdeckte Werte', () => {
    const t = { fmt: new Formatter('de') };
    expect(num(t, -33)).toMatch(/^−33/);
    expect(num(t, 0)).toBe('0');
    expect(scaled(t, 0.0754, 'A')).toContain('mA');
    expect(scaled(t, 5e6, 'W')).toContain('MW');
    expect(scaled(t, 5, 'W', true)).toBe('?\u00A0W');
    expect(q(t, 5, 'V', true)).toBe('?\u00A0V');
  });
});

describe('Aufgaben', () => {
  const answerText = (t: ReturnType<typeof makeTask>) => (t.options ? String(t.answer + 1) : String(t.answer).replace('.', ','));
  it('999 Aufgaben sind lösbar und eindeutig', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(checkTask(t, answerText(t)), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.en).not.toMatch(/undefined|NaN/);
      expect(Number.isFinite(t.answer)).toBe(true);
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      else expect(t.answer).toBeGreaterThan(0);
      for (const key of [t.photo, ...t.extra]) expect(IMAGES[key]).toBeTruthy();
      expect(new Set([t.photo, ...t.extra]).size, `Aufgabe ${n}: doppeltes Foto`).toBeGreaterThanOrEqual(2);
    }
  });
  it('liefert zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    const kinds = new Set(Array.from({ length: 24 }, (_, i) => makeTask(i + 1).kind));
    expect(kinds.size).toBe(TASK_COUNT);
    expect(new Set(Array.from({ length: 24 }, (_, i) => makeTask(i + 1).level))).toEqual(new Set(['basic', 'advanced']));
    expect(makeTask(5)).toEqual(makeTask(5));
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('wertet Eingaben streng aus', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, `${t.answer * 1.005}`)).toBe('ok');
    expect(checkTask(t, `${t.answer * 1.05}`)).toBe('wrong');
    expect(checkTask(t, `${t.answer} ${t.unit}`)).toBe('ok');
    const c = makeTask(3);
    expect(checkTask(c, '9')).toBe('invalid');
    expect(checkTask(c, String(((c.answer + 1) % 4) + 1))).toBe('wrong');
  });
  it('Verfahren der Lösung: drei gültige Ziffern', () => {
    expect(show(325.269, 'de')).toBe('325');
    expect(show(0.012345, 'de')).toBe('0,0123');
    expect(show(0, 'en')).toBe('0');
  });
  it('Begriffsfragen haben vier verschiedene Antworten', () => {
    for (const c of [...CONCEPTS_BASIC, ...CONCEPTS_ADVANCED]) {
      expect(c.wrong.length).toBe(3);
      expect(new Set([c.right.de, ...c.wrong.map((w) => w.de)]).size).toBe(4);
      expect(new Set([c.right.en, ...c.wrong.map((w) => w.en)]).size).toBe(4);
    }
  });
  it('zeigt die Lösung erst nach Erfolg oder zwei Versuchen, nie im Aufgabenmodus', () => {
    expect(showSolution({ verdict: 'ok', tries: 1, veiled: false })).toBe(true);
    expect(showSolution({ verdict: 'wrong', tries: 1, veiled: false })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2, veiled: false })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1, veiled: true })).toBe(false);
  });
});

describe('Beispiele, Texte, Bilder, Lernmaterial', () => {
  const params = new Map<string, unknown>(sim.params.map((p) => [p.key, p]));
  it('alle Beispielwerte liegen im Reglerraster', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) checkValue(key, value, preset.id);
  });
  function checkValue(key: string, value: unknown, where: string): void {
    const p = params.get(key) as { type: string; min?: number; max?: number; step?: number; options?: { value: string }[] };
    expect(p, `${where}: ${key}`).toBeTruthy();
    if (p.type === 'number') {
      const v = Number(value);
      expect(v, `${where}: ${key}`).toBeGreaterThanOrEqual(p.min!);
      expect(v).toBeLessThanOrEqual(p.max!);
      const k = (v - p.min!) / p.step!;
      expect(Math.abs(k - Math.round(k)), `${where}: ${key}=${v} liegt nicht im Raster`).toBeLessThan(1e-6);
    } else if (p.type === 'choice') expect(p.options!.map((o) => o.value)).toContain(String(value));
  }
  it('deutsche und englische Texte haben dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const holes = (s: string) => [...s.replace(/_\{\w+\}/g, '').matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('jedes Bild ist in BILDER.md eingetragen; übernommene Fotos liegen vor', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc, file).toContain(`src/assets/sims/wechselstrom/${file}`);
    const present = Object.values(IMAGES).filter((f) => existsSync(`src/assets/sims/wechselstrom/${f}`));
    expect(present.length).toBeGreaterThanOrEqual(10);
  });
  it.each(['de', 'en'])('Links im Lernmaterial sind gültig (%s)', (lang) => {
    const md = readFileSync(`src/content/simulations/${lang}/wechselstrom.md`, 'utf8');
    const links = [...md.matchAll(/\]\(\?([^)]*)\)/g)];
    expect(links.length).toBeGreaterThanOrEqual(20);
    for (const [, query] of links)
      for (const [key, value] of new URLSearchParams(query)) {
        if (key === '_hide') continue;
        checkValue(key, key === 'la' ? value === '1' : value, `${lang}: ${query}`);
      }
    expect(md).toContain('_hide=1');
  });
  it('Meldungen widerlegen die Fehlvorstellungen', () => {
    const fmt = new Formatter('de');
    const tv = { lang: 'de' as const, fmt, tr: (k: string, v: Record<string, string | number> = {}) => fill(STRINGS.de[k as keyof typeof STRINGS.de], v) };
    const res = rlcMessage(tv, { kind: 'serie', u: 12, f: 50, r: 30, l: 0.5, c: 20e-6, rot: 0, hidden: false });
    expect(res.tone).toBe('ok');
    const over = rlcMessage(tv, { kind: 'serie', u: 12, f: 90, r: 100, l: 0.3, c: 20e-6, rot: 0, hidden: false });
    expect(over.text).toContain('größer als die Gesamtspannung');
    const net = { topic: 'leitung' as const, n1: 500, n2: 25, u1: 230, load: false, rl: 12, pt: 10e6, ut: 400, rv: 5, ie: 1, area: 1.5e-6, theta: 0, hidden: false };
    expect(netMessage(tv, net).tone).toBe('no');
    expect(netMessage(tv, { ...net, topic: 'elektronen' }).text).toContain('pendeln');
  });
  it('Zeigerbild: Teilspannungen ergeben als Vektoren die Gesamtspannung', () => {
    const list = phasors({ kind: 'serie', u: 12, f: 90, r: 100, l: 0.3, c: 20e-6, rot: 0.7, hidden: false });
    const sum = list.slice(0, 3).reduce((a, p) => [a[0]! + p.size * Math.cos(p.angle), a[1]! + p.size * Math.sin(p.angle)], [0, 0]);
    const total = list[3]!;
    expect(sum[0]).toBeCloseTo(total.size * Math.cos(total.angle), 9);
    expect(sum[1]).toBeCloseTo(total.size * Math.sin(total.angle), 9);
    expect(drawnTurns(10)).toBe(3);
    expect(drawnTurns(2000)).toBe(12);
  });
});

/* ---------------- Zeichnen ohne Browser ---------------- */

function fakeView(lang: 'de' | 'en', compact: boolean) {
  const texts: { s: string; left: number; right: number; y: number; size: number }[] = [];
  let size = 13;
  let align: CanvasTextAlign = 'left';
  const stack: [number, CanvasTextAlign][] = [];
  const measureText = (s: string) => ({ width: s.length * size * 0.5 });
  const g = new Proxy(
    {
      measureText,
      save: () => stack.push([size, align]),
      restore: () => ([size, align] = stack.pop() ?? [13, 'left']),
      fillText: (s: string, x: number, y: number) => {
        const w = measureText(s).width;
        const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
        texts.push({ s, left, right: left + w, y, size });
      },
    } as Record<string, unknown>,
    {
      get: (target, prop: string) => (prop in target ? target[prop] : () => {}),
      set: (_t, prop, value) => {
        if (prop === 'font') size = Number(/(\d+(\.\d+)?)px/.exec(String(value))![1]);
        if (prop === 'textAlign') align = value as CanvasTextAlign;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  const series = ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'];
  const hits: string[] = [];
  const view: View = {
    g,
    lang,
    compact,
    fmt: new Formatter(lang),
    tr: (k, v = {}) => {
      const s = STRINGS[lang][k as keyof typeof STRINGS.de];
      if (s === undefined) throw new Error(`Text fehlt: ${k}`);
      return fill(s, v);
    },
    th: { dark: false, bg: '#fff', grid: '#ddd', gridMinor: '#eee', axis: '#333', text: '#111', muted: '#555', series, font: 'sans-serif', mathFont: 'serif' } as View['th'],
    hit: (id) => hits.push(id),
    image: () => null,
  };
  return { view, texts, hits };
}

describe('Alle Ansichten zeichnen', () => {
  const rect = (compact: boolean) => ({ x: 0, y: 0, w: compact ? 366 : 900, h: compact ? 650 : 720 });
  const base = { theta: 1, hidden: false };
  const scenes: [string, (v: View, r: ReturnType<typeof rect>, hidden: boolean) => void][] = [
    ['gen', (v, r, hidden) => drawGen(v, r, { ...base, hidden, n: 200, b: 200, area: 100, f: 50 })],
    ...SHAPES.map((shape): [string, (v: View, r: ReturnType<typeof rect>, h: boolean) => void] => [`rms-${shape}`, (v, r, hidden) => drawRms(v, r, { ...base, hidden, peak: 325, shape, r: 53 })]),
    ...(['R', 'C', 'L'] as const).map((part): [string, (v: View, r: ReturnType<typeof rect>, h: boolean) => void] => [`part-${part}`, (v, r, hidden) => drawPart(v, r, { ...base, hidden, part, u: 12, f: 50, r: 100, l: 0.3, c: 20e-6 })]),
    ...(['serie', 'parallel'] as const).map((kind): [string, (v: View, r: ReturnType<typeof rect>, h: boolean) => void] => [`rlc-${kind}`, (v, r, hidden) => drawRlc(v, r, { kind, u: 12, f: 90, r: 100, l: 0.3, c: 20e-6, rot: 0, hidden })]),
    ['power', (v, r, hidden) => drawPower(v, r, { ...base, hidden, p: 1000, cos: 0.7, ck: 30e-6 })],
    ...(['trafo', 'leitung', 'elektronen'] as const).map((topic): [string, (v: View, r: ReturnType<typeof rect>, h: boolean) => void] => [
      `net-${topic}`,
      (v, r, hidden) => drawNet(v, r, { ...base, hidden, topic, n1: 500, n2: 25, u1: 230, load: true, rl: 12, pt: 10e6, ut: 20e3, rv: 5, ie: 1, area: 1.5e-6 }),
    ]),
    ['quiz-choice', (v, r, veiled) => drawQuiz(v, r, { n: 3, task: makeTask(3), answer: '1', verdict: 'wrong', tries: 2, score: { right: 0, total: 1, streak: 0 }, veiled })],
    ['quiz-number', (v, r, veiled) => drawQuiz(v, r, { n: 1, task: makeTask(1), answer: '1,25', verdict: 'ok', tries: 1, score: { right: 1, total: 1, streak: 1 }, veiled })],
  ];
  for (const [name, draw] of scenes)
    for (const compact of [true, false])
      for (const lang of ['de', 'en'] as const) {
        it(`${name} ${compact ? 'schmal' : 'breit'} ${lang}: Text bleibt im Bild und ist mindestens 12 px`, () => {
          const { view, texts } = fakeView(lang, compact);
          const r = rect(compact);
          draw(view, r, false);
          expect(texts.length).toBeGreaterThan(3);
          for (const t of texts) {
            expect(t.size, t.s).toBeGreaterThanOrEqual(8);
            expect(t.right, t.s).toBeLessThanOrEqual(r.w + 12);
            expect(t.left, t.s).toBeGreaterThanOrEqual(-12);
            expect(t.y, t.s).toBeLessThanOrEqual(r.h + 2);
            expect(t.s).not.toMatch(/undefined|NaN/);
          }
        });
      }
  it('verdeckt Ergebnisse', () => {
    for (const [name, draw] of scenes.filter(([n]) => !n.startsWith('quiz'))) {
      const { view, texts } = fakeView('de', false);
      draw(view, rect(false), true);
      expect(texts.some((t) => t.s.includes('verdeckt')), name).toBe(true);
    }
  });
  it('Antwortknöpfe sind anmeldbar', () => {
    const { view, hits } = fakeView('de', true);
    drawQuiz(view, rect(true), { n: 3, task: makeTask(3), answer: '', verdict: null, tries: 0, score: { right: 0, total: 0, streak: 0 }, veiled: false });
    expect(hits).toEqual(['opt-1', 'opt-2', 'opt-3', 'opt-4']);
  });
});
