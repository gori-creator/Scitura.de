import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { characteristicTime, checkGrowth, DATASETS, exponential, fitError, fromTwoPoints, growthFactor, isExactTo, layers, linearComparison, MAX_FOLDS, solveTarget, thicknessMm, type DataSetId } from './model';
import { drawChart, fitChart, chartY, type ChartState } from './scene-chart';
import { drawFactor, factorSummary, changesOf, type FactorState } from './scene-factor';
import { drawFold, lengthText, passed, landmarkName } from './scene-fold';
import { drawKind, isRevealed, kindName, situationOf, type KindState } from './scene-kind';
import { drawQuiz } from './scene-quiz';
import { drawSolve, solveAnswer, type SolveState } from './scene-solve';
import { drawAtoms, drawCoins, drawData, drawPond, drawTowers, type StageState } from './scene-stage';
import { SITUATIONS } from './situations';
import { SIM_STRINGS } from './strings';
import { checkTask, classicTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from './ui';

const L = (de: string, en: string) => ({ de, en });
type Scenario = 'seerosen' | 'zinsen' | 'zerfall' | 'frei' | 'falten' | 'faktor' | 'art' | 'zeit' | 'daten' | 'ueben';
type Values = Record<string, unknown>;

const DEFAULTS: Partial<Record<Scenario, { a: number; p: number; span: number }>> = {
  seerosen: { a: 1, p: 100, span: 12 },
  zinsen: { a: 1000, p: 5, span: 40 },
  zerfall: { a: 1000, p: -8, span: 40 },
  frei: { a: 2, p: 50, span: 10 },
  zeit: { a: 200, p: 8, span: 20 },
  // Messwerte: absichtlich unpassender Start, die Funktion soll angepasst werden
  daten: { a: 100, p: 10, span: 7 },
};

/** Ansichten mit Graph neben der Szene. */
const GRAPH: readonly Scenario[] = ['seerosen', 'zinsen', 'zerfall', 'frei', 'zeit', 'daten'];
const isGraph = (v: Values) => GRAPH.includes(v.scenario as Scenario);
const is =
  (scenario: Scenario, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.scenario === scenario && extra(v);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const flag = <K extends string>(key: K, label: { de: string; en: string }, def: boolean, visibleIf: (v: Values) => boolean, group?: string) => ({ key, type: 'boolean' as const, label, default: def, visibleIf, group });

/** Quer (Laptop, Tablet): Szene links, Graph rechts; hoch (Handy): untereinander. */
function layout(w: number, h: number, scenario: Scenario): { visual: Rect; chart: Rect } {
  if (w >= 560) {
    const vw = Math.round(w * (scenario === 'zeit' ? 0.46 : 0.45));
    return { visual: { x: 6, y: 6, w: vw - 8, h: h - 12 }, chart: { x: vw + 6, y: 8, w: w - vw - 12, h: h - 16 } };
  }
  const split = scenario === 'zeit' ? 0.62 : scenario === 'daten' ? 0.56 : 0.56;
  const vh = Math.round(h * split);
  return { visual: { x: 4, y: 4, w: w - 8, h: vh - 4 }, chart: { x: 4, y: vh + 4, w: w - 8, h: h - vh - 8 } };
}

/**
 * Exponentielles Wachstum und Zerfall f(t) = a · bᵗ: Seerosen, Zinseszins,
 * Zerfall und eine freie Funktion mit Graph; Papier falten, Prozent und Faktor,
 * linear oder exponentiell, Exponentialgleichung, Messwerte und Üben.
 */
export default defineSimulation({
  id: 'exponentielles-wachstum',
  animated: true,
  animatedIf: (v) => v.scenario !== 'art' && v.scenario !== 'ueben',
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.56 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'scenario',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'seerosen', label: L('Seerosen', 'Water lilies') },
        { value: 'zinsen', label: L('Zinseszins', 'Compound interest') },
        { value: 'zerfall', label: L('Radioaktiver Zerfall', 'Radioactive decay') },
        { value: 'frei', label: L('Frei', 'Free') },
        { value: 'falten', label: L('Papier falten', 'Folding paper') },
        { value: 'faktor', label: L('Prozent und Faktor', 'Percent and factor') },
        { value: 'art', label: L('Linear oder exponentiell?', 'Linear or exponential?') },
        { value: 'zeit', label: L('Wann ist es so weit?', 'When will it happen?') },
        { value: 'daten', label: L('Messwerte anpassen', 'Fitting measurements') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'seerosen',
    },
    {
      key: 'ds',
      type: 'choice',
      label: L('Messreihe', 'Data set'),
      options: [
        { value: 'bakterien', label: L('Bakterienkultur', 'Bacteria culture') },
        { value: 'tee', label: L('Abkühlender Tee', 'Cooling tea') },
        { value: 'medikament', label: L('Medikament im Blut', 'Medicine in the blood') },
      ],
      default: 'bakterien',
      visibleIf: is('daten'),
    },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '0', label: L('Start (3 Arten)', 'Start (3 kinds)') },
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '0',
      visibleIf: is('ueben'),
    },
    num('q', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 1, is('ueben')),
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('z. B. 1157,63', 'e.g. 1157.63'), visibleIf: is('ueben') },
    num('a', L('Anfangswert a', 'Initial value a'), 1, 2000, 1, 1, isGraph),
    num('p', L('Änderung pro Zeitschritt p', 'Change per time step p'), -60, 100, 1, 100, isGraph, '%'),
    num('z', L('Zielwert z', 'Target value z'), 1, 100000, 1, 500, is('zeit')),
    {
      key: 'zm',
      type: 'choice',
      label: L('Lösungsweg', 'Method'),
      options: [
        { value: 'log', label: L('mit Logarithmus', 'with logarithm') },
        { value: 'probe', label: L('durch Probieren', 'by trying') },
      ],
      default: 'log',
      visibleIf: is('zeit'),
    },
    num('span', L('Dargestellter Zeitraum', 'Time span shown'), 5, 60, 1, 12, (v) => isGraph(v) && v.scenario !== 'daten'),
    num('fn', L('Anzahl Faltungen n', 'Number of folds n'), 0, MAX_FOLDS, 1, 7, is('falten')),
    {
      key: 'fm',
      type: 'choice',
      label: L('Änderungen', 'Changes'),
      options: [
        { value: 'zwei', label: L('zwei nacheinander', 'two in a row') },
        { value: 'oft', label: L('immer wieder p₁', 'p₁ again and again') },
      ],
      default: 'zwei',
      visibleIf: is('faktor'),
    },
    num('w0', L('Ausgangswert', 'Starting value'), 10, 1000, 1, 100, is('faktor')),
    num('p1', L('Erste Änderung p₁', 'First change p₁'), -90, 200, 1, 10, is('faktor'), '%'),
    num('p2', L('Zweite Änderung p₂', 'Second change p₂'), -90, 200, 1, -10, is('faktor', (v) => v.fm !== 'oft'), '%'),
    num('fk', L('Anzahl der Schritte', 'Number of steps'), 1, 12, 1, 10, is('faktor', (v) => v.fm === 'oft')),
    num('fs', L('Sichtbare Schritte', 'Steps shown'), 0, 12, 1, 12, is('faktor')),
    num('sn', L('Situation Nr.', 'Situation no.'), 1, SITUATIONS.length, 1, 1, is('art')),
    {
      key: 'sg',
      type: 'choice',
      label: L('Deine Antwort', 'Your answer'),
      options: [
        { value: '0', label: L('noch keine', 'none yet') },
        { value: '1', label: L('linear', 'linear') },
        { value: '2', label: L('exponentiell', 'exponential') },
        { value: '3', label: L('weder noch', 'neither') },
      ],
      default: '0',
      visibleIf: is('art'),
    },
    flag('sw', L('Differenzen und Quotienten zeigen', 'Show differences and quotients'), false, is('art')),
    flag('linear', L('Vergleich: lineares Wachstum', 'Compare: linear growth'), false, (v) => isGraph(v) && v.scenario !== 'zeit' && v.scenario !== 'daten', 'view'),
    flag('steps', L('Verdopplungs- bzw. Halbwertszeit', 'Doubling time or half-life'), true, (v) => isGraph(v) && v.scenario !== 'zeit', 'view'),
    flag('log', L('y-Achse logarithmisch', 'Logarithmic y-axis'), false, isGraph, 'view'),
  ],
  hint: (v) => {
    switch (v.scenario as Scenario) {
      case 'daten':
        return L('Tipp: Stell a und p so ein, dass der Graph durch die Messpunkte geht, oder lass die Funktion aus zwei Punkten berechnen.', 'Tip: Set a and p so that the graph passes through the data points, or have the function calculated from two points.');
      case 'ueben':
        return L('Tipp: Rechne mit Stift und Taschenrechner. Antworte per Antippen oder unter „Deine Antwort“ und tippe auf „Prüfen“.', 'Tip: Work it out with pen and calculator. Tap an answer or type it under “Your answer”, then tap “Check”.');
      case 'falten':
        return L('Tipp: Schätze zuerst: Wie oft müsste man falten, um so hoch wie ein Haus zu kommen? Dann spiele ab.', 'Tip: Guess first: how often would you have to fold to reach the height of a house? Then press play.');
      case 'faktor':
        return L('Tipp: Stell p₁ und p₂ ein und vergleiche mit der Addition der Prozente.', 'Tip: Set p₁ and p₂ and compare with adding the percentages.');
      case 'art':
        return L('Tipp: Vergleiche zuerst Differenzen, dann Quotienten.', 'Tip: Compare differences first, then quotients.');
      case 'zeit':
        return L('Tipp: Zieh die grüne Zielgerade nach oben oder unten und verfolge den Schnittpunkt.', 'Tip: Drag the green target line up or down and follow the intersection.');
      default:
        return L('Tipp: Zieh den Punkt auf dem Graphen oder drück „Abspielen“, um die Zeit t zu wählen.', 'Tip: Drag the point on the graph or press play to choose the time t.');
    }
  },
  actions: [
    { id: 'two', label: L('Aus zwei Punkten berechnen', 'Calculate from two points'), primary: true, visibleIf: is('daten') },
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.scenario === 'falten' || v.scenario === 'faktor' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.scenario === 'falten' || v.scenario === 'faktor' },
    { id: 'reveal', label: L('Auflösung zeigen', 'Show answer'), primary: true, visibleIf: is('art') },
    { id: 'next', label: L('Nächste Situation', 'Next situation'), visibleIf: is('art') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: is('ueben') },
  ],
  images: {
    pond: 'teich.webp',
    lily: 'seerose.webp',
    dish: 'petrischale.webp',
    tea: 'teetasse.webp',
    pills: 'tabletten.webp',
    book: 'buch.webp',
    house: 'haus.webp',
    mountain: 'berg.webp',
    moon: 'mond.webp',
    taxi: 'taxi.webp',
    candle: 'kerze.webp',
    pig: 'sparschwein.webp',
    car: 'auto.webp',
    coins: 'muenzen.webp',
  },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'fit', label: L('Passt die Funktion?', 'Does the function fit?') },
    { key: 'twoPts', label: L('Aus zwei Punkten', 'From two points'), spoiler: true },
    { key: 'term', label: L('Funktionsterm', 'Function'), spoiler: true },
    { key: 'factor', label: L('Wachstumsfaktor', 'Growth factor') },
    { key: 'time', label: L('Verdopplungs- bzw. Halbwertszeit', 'Doubling time or half-life'), spoiler: true },
    { key: 'now', label: L('Momentan', 'Right now'), spoiler: true },
  ],
  presets: [
    { id: 'lilies', label: L('Seerosen verdoppeln sich täglich', 'Water lilies double daily'), values: {} },
    { id: 'interest', label: L('5 % Zinsen', '5 % interest'), values: { scenario: 'zinsen', a: 1000, p: 5, span: 40, linear: true } },
    { id: 'decay', label: L('Iod-131 (Halbwertszeit ≈ 8 Tage)', 'Iodine-131 (half-life ≈ 8 days)'), values: { scenario: 'zerfall', a: 1000, p: -8, span: 40 } },
    { id: 'compare', label: L('Exponentiell gegen linear', 'Exponential versus linear'), values: { scenario: 'frei', a: 2, p: 50, span: 10, linear: true } },
    { id: 'slow', label: L('Langsames Wachstum: 1 %', 'Slow growth: 1 %'), values: { scenario: 'frei', a: 100, p: 1, span: 60, linear: true } },
    { id: 'log', label: L('Logarithmische Achse', 'Logarithmic axis'), values: { scenario: 'zinsen', a: 1000, p: 5, span: 60, log: true } },
    { id: 'fold', label: L('Papier falten: 7-mal', 'Folding paper: 7 times'), values: { scenario: 'falten', fn: 7 } },
    { id: 'moon', label: L('Papier falten bis zum Mond', 'Folding paper up to the Moon'), values: { scenario: 'falten', fn: 42 } },
    { id: 'updown', label: L('+10 % und dann −10 %', '+10 % and then −10 %'), values: { scenario: 'faktor', p1: 10, p2: -10 } },
    { id: 'ten', label: L('10 Jahre lang 10 %', '10 % for 10 years'), values: { scenario: 'faktor', fm: 'oft', p1: 10, fk: 10, fs: 12 } },
    { id: 'kind', label: L('Linear oder exponentiell?', 'Linear or exponential?'), values: { scenario: 'art', sn: 1 } },
    { id: 'target', label: L('Wann sind es 500?', 'When is it 500?'), values: { scenario: 'zeit', a: 200, p: 8, z: 500, span: 20 } },
    { id: 'probe', label: L('Durch Probieren lösen', 'Solve by trying'), values: { scenario: 'zeit', a: 100, p: 20, z: 500, span: 14, zm: 'probe' } },
    { id: 'data', label: L('Messwerte anpassen', 'Fitting measurements'), values: { scenario: 'daten', ds: 'bakterien', a: 100, p: 10 } },
    { id: 'quiz', label: L('Üben: Grundlagen', 'Practice: basics'), values: { scenario: 'ueben', nv: '1', q: 1, ans: '' } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { scenario: 'ueben', nv: '2', q: 1, ans: '' } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(780, 540);
    const p = ctx.params;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const fmt = ctx.fmt;
    const scenario = () => p.scenario as Scenario;
    const graphView = () => GRAPH.includes(scenario());

    let t = 0;
    let held = 0; // Wartezeit bis zum nächsten Sprung
    let flap = 0; // Fortschritt der Faltanimation
    let task: Task = classicTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';

    const dataset = () => DATASETS[(p.ds as DataSetId) in DATASETS ? (p.ds as DataSetId) : 'bakterien'];
    const skey = () => (scenario() === 'daten' ? `d_${p.ds}` : scenario());
    const f = (x: number) => exponential(p.a, p.p, x);
    const zSol = () => solveTarget(p.a, p.p, p.z);
    /** Dargestellter Zeitraum; bei der Zielsuche so weit, dass die Lösung sichtbar ist. */
    const span = () => {
      if (scenario() === 'daten') return dataset().span;
      if (scenario() !== 'zeit') return p.span;
      const s = zSol();
      return s.status === 'ok' ? Math.min(400, Math.max(p.span, Math.ceil(s.t * 1.15))) : p.span;
    };
    const big = (v: number) => fmt.num(v, v >= 1000 ? 0 : v < 10 ? 2 : 1);
    const rel = (v: number) => (isExactTo(v, v >= 1000 ? 0 : v < 10 ? 2 : 1) ? '=' : '≈');
    const unitY = () => ctx.t(`unitY_${skey()}`);
    const unitFor = (value: string) => ctx.t(`${value === '1' ? 'unitT1' : 'unitT'}_${skey()}`);
    /** Zahlenwerte im Bild verdeckt (Aufgabenlink)? */
    const veiled = () =>
      scenario() === 'ueben' ? false : graphView() && scenario() !== 'zeit' ? ctx.isHidden('term') || ctx.isHidden('time') : ctx.isHidden('res');

    const factorState = (): FactorState => ({
      mode: p.fm as 'zwei' | 'oft',
      start: p.w0,
      p1: p.p1,
      p2: p.p2,
      steps: p.fk,
      shown: p.fs,
    });
    const kindState = (): KindState => ({ nr: p.sn, guess: Number(p.sg), show: p.sw });
    const solveState = (): SolveState => ({ a: p.a, p: p.p, z: p.z, method: p.zm as 'log' | 'probe' });

    function chartState(): ChartState {
      const s = scenario();
      const sol = zSol();
      return {
        a: p.a,
        p: p.p,
        t,
        span: span(),
        linear: p.linear && s !== 'zeit' && s !== 'daten',
        steps: p.steps && s !== 'zeit',
        log: p.log,
        unit: unitY(),
        axisT: ctx.t(`axisT_${skey()}`),
        target:
          s === 'seerosen'
            ? { value: 1024, text: say(`Teich voll (${fmt.num(1024, 0)} m²)`, `pond full (${fmt.num(1024, 0)} m²)`) }
            : s === 'zeit'
              ? { value: p.z, text: `z = ${fmt.num(p.z, 0)}` }
              : undefined,
        hit: s === 'zeit' && sol.status === 'ok' ? sol.t : undefined,
        data: s === 'daten' ? dataset().points : undefined,
        dots: s !== 'zeit',
        marks: s !== 'daten',
        veiled: veiled(),
      };
    }

    const plot = new Plot(surface, {
      x: [0, 12],
      y: [0, 100],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (graphView() ? layout(w, h, scenario()).chart : { x: -20, y: -20, w: 1, h: 1 }),
    });
    const syncPlot = () => {
      plot.resize();
      if (graphView()) fitChart(plot, fmt, chartState());
    };

    // Zeitpunkt auf dem Graphen ziehen
    plot.addHandle({
      get: () => [t, chartY(p.log, f(t))],
      set: (x) => {
        ctx.clock.pause();
        t = Math.min(span(), Math.max(0, x));
        updateReadouts();
        ctx.requestRender();
      },
      axis: 'x',
      enabled: graphView,
      color: () => ctx.theme.series[3]!,
    });
    // Zielwert verschieben
    plot.addHandle({
      get: () => [span() * 0.3, chartY(p.log, p.z)],
      set: (_x, y) => {
        ctx.clock.pause();
        const z = p.log ? 10 ** y : y;
        ctx.set({ z: Math.min(100000, Math.max(1, Math.round(z))) });
      },
      axis: 'y',
      enabled: () => scenario() === 'zeit',
      color: () => ctx.theme.series[2]!,
    });

    function updateReadouts(): void {
      for (const k of ['task', 'verdict', 'res', 'fit', 'twoPts', 'term', 'factor', 'time', 'now']) ctx.readout(k, null);
      const s = scenario();
      if (s === 'ueben') {
        ctx.readout('task', task.question[lang]);
        ctx.readout('verdict', feedback());
        return;
      }
      if (s === 'falten') {
        const n = p.fn;
        const mark = passed(n);
        ctx.readout('res', say(`n = ${n}: ${fmt.num(layers(n), 0)} Lagen, Dicke ${lengthText({ fmt }, thicknessMm(n))}${mark ? ` (mindestens so hoch wie: ${landmarkName({ say }, mark)})` : ''}`, `n = ${n}: ${fmt.num(layers(n), 0)} layers, thickness ${lengthText({ fmt }, thicknessMm(n))}${mark ? ` (at least as high as: ${landmarkName({ say }, mark)})` : ''}`));
        return;
      }
      if (s === 'faktor') {
        const fs = factorState();
        const sum = factorSummary({ fmt, say }, fs);
        ctx.readout('res', say(`Gesamtfaktor ${sum.factor}, gesamte Änderung ${sum.total}`, `Overall factor ${sum.factor}, overall change ${sum.total}`));
        return;
      }
      if (s === 'art') {
        const ks = kindState();
        const sit = situationOf(ks.nr);
        ctx.readout('res', isRevealed(ks) ? `${sit.title[lang]}: ${kindName({ say }, sit.kind)}` : say('Noch nicht beantwortet.', 'Not answered yet.'));
        return;
      }
      if (s === 'daten') {
        const pts = dataset().points;
        const e = fitError(pts, p.a, p.p);
        ctx.readout('fit', `${say('Mittlere Abweichung', 'Mean deviation')}: ${fmt.num(e * 100, 1)} % – ${e < 0.03 ? say('passt gut', 'fits well') : e < 0.12 ? say('passt ungefähr', 'fits roughly') : say('passt noch nicht', 'does not fit yet')}`);
        ctx.readout('twoPts', twoText());
      }
      const b = growthFactor(p.p);
      ctx.readout('term', { html: `<var>f</var>(<var>t</var>) = ${fmt.num(p.a, 0)} · ${fmt.num(b, 2)}<sup><var>t</var></sup>` });
      ctx.readout('factor', `b = 1 + p/100 = ${fmt.num(b, 2)} (${fmt.signed(p.p, 0)} % ${say('pro Schritt', 'per step')})`);
      if (s === 'zeit') {
        ctx.readout('res', solveAnswer({ fmt, say }, solveState(), false));
      } else {
        const tc = characteristicTime(p.p);
        if (Number.isNaN(tc)) ctx.readout('time', say('b = 1: keine Änderung', 'b = 1: no change'));
        else {
          // exakt (z. B. 1 bei p = 100 %) ohne Endnullen, sonst auf 2 Stellen gerundet
          const exact = isExactTo(tc, 2);
          const value = exact ? fmt.num(tc, 2) : fmt.fixed(tc, 2);
          const head = p.p > 0 ? say('Verdopplungszeit', 'Doubling time') : say('Halbwertszeit', 'Half-life');
          const symbol = p.p > 0 ? '<var>T</var><sub>d</sub> = log<sub><var>b</var></sub> 2' : `<var>T</var><sub>½</sub> = log<sub><var>b</var></sub> ${say('0,5', '0.5')}`;
          ctx.readout('time', { html: `${head} ${symbol} ${exact ? '=' : '≈'} ${value} ${unitFor(value)}` });
        }
      }
      const tText = fmt.num(t, 1);
      const y = unitY();
      let now = `t = ${tText} ${unitFor(tText)}: f(t) ${rel(f(t))} ${big(f(t))} ${y}`;
      if (p.linear && s !== 'zeit' && s !== 'daten') {
        const g = linearComparison(p.a, p.p, t);
        now += ` · linear: g(t) ${rel(g)} ${big(g)} ${y}`;
      }
      ctx.readout('now', now.trim());
    }

    function twoText(): string {
      const pts = dataset().points;
      const [t1, v1] = pts[0]!;
      const [t2, v2] = pts[pts.length - 1]!;
      const two = fromTwoPoints(t1, v1, t2, v2);
      return `b = (${fmt.num(v2, 1)} : ${fmt.num(v1, 1)})^(1/${fmt.num(t2 - t1, 0)}) ≈ ${fmt.num(two.b, 4)}, a ≈ ${fmt.num(two.a, 1)}, ${say('also', 'so')} p ≈ ${fmt.num(two.p, 1)} %`;
    }

    function feedback(): string {
      if (!verdict) return say('Trag dein Ergebnis ein oder tippe eine Antwort an, dann „Prüfen“.', 'Enter your result or tap an answer, then “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt noch.', 'Your answer is still missing.');
      if (verdict.ok) return say('Richtig!', 'Correct!');
      return say(`Noch nicht. Tipp: ${task.hint.de}`, `Not yet. Hint: ${task.hint.en}`);
    }

    function newTask(): void {
      task = p.nv === '0' ? classicTask(p.q) : makeTask(p.q, p.nv === '1' ? 1 : 2);
      verdict = null;
      tries = 0;
    }

    function check(): void {
      const classic = (task as Task & { classic?: Parameters<typeof checkGrowth>[0] }).classic;
      const already = verdict?.ok === true;
      verdict = classic ? checkGrowth(classic, String(p.ans)) : checkTask(task, String(p.ans));
      if (verdict.got !== null && !already) tries++;
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'sg') {
        ctx.set({ sg: value as typeof p.sg });
        updateReadouts();
        const sit = situationOf(p.sn);
        ctx.announce(isRevealed(kindState()) ? `${say('Richtig', 'Correct')}: ${kindName({ say }, sit.kind)}` : say('Noch nicht richtig.', 'Not yet right.'));
      } else {
        ctx.set({ ans: value });
        verdict = null;
        updateReadouts();
      }
      ctx.requestRender();
    }
    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
      onTap: tap,
    });

    /** Bewegte Größe der Ansichten „Papier falten“ und „Prozent und Faktor“. */
    const moving = () =>
      scenario() === 'falten'
        ? { key: 'fn' as const, value: p.fn, max: MAX_FOLDS }
        : scenario() === 'faktor'
          ? { key: 'fs' as const, value: Math.min(p.fs, changesOf(factorState()).length), max: changesOf(factorState()).length }
          : null;
    function advance(): boolean {
      const m = moving();
      if (!m || m.value >= m.max) return false;
      ctx.set({ [m.key]: m.value + 1 });
      return m.value + 1 < m.max;
    }
    function rewind(): void {
      const m = moving();
      if (m) ctx.set({ [m.key]: 0 });
    }

    ctx.clock.onChange((playing) => {
      if (!playing) {
        flap = 0;
        ctx.requestRender();
        return;
      }
      held = 0;
      const m = moving();
      if (m && m.value >= m.max) rewind();
      if (graphView()) {
        const end = scenario() === 'zeit' && zSol().status === 'ok' ? zSol().t : span();
        if (t >= end - 1e-9) t = 0;
      }
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (changed.has('scenario') && source === 'input') {
          const d = DEFAULTS[scenario()];
          if (d) ctx.set({ a: d.a, p: d.p, span: d.span });
          if (scenario() === 'ueben') ctx.set({ nv: '1', ans: '' });
          if (scenario() === 'art') ctx.set({ sg: '0', sw: false });
          t = 0;
        }
        if (source === 'input' && changed.has('q') && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'input' && changed.has('sn') && !changed.has('sg')) ctx.set({ sg: '0', sw: false });
        if (first || changed.has('q') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        t = Math.min(t, span());
        syncPlot();
        updateReadouts();
      },

      action(id) {
        if (id === 'two') {
          const pts = dataset().points;
          const [t1, v1] = pts[0]!;
          const [t2, v2] = pts[pts.length - 1]!;
          const r = fromTwoPoints(t1, v1, t2, v2);
          ctx.set({ a: Math.round(r.a), p: Math.round(r.p) });
          ctx.announce(twoText());
        } else if (id === 'check') check();
        else if (id === 'newq') ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
        else if (id === 'more') advance();
        else if (id === 'restart') rewind();
        else if (id === 'reveal') ctx.set({ sw: true });
        else if (id === 'next') ctx.set({ sn: p.sn >= SITUATIONS.length ? 1 : p.sn + 1, sg: '0', sw: false });
        if (id === 'reveal') {
          updateReadouts();
          ctx.announce(`${situationOf(p.sn).title[lang]}: ${kindName({ say }, situationOf(p.sn).kind)}`);
        }
      },

      tick(dt) {
        const still = prefersReducedMotion();
        if (!graphView()) {
          const m = moving();
          if (!m) return;
          held += dt;
          flap = still ? 0 : Math.min(1, held / 0.9);
          if (held < 0.9) return;
          held = 0;
          flap = 0;
          if (still) {
            ctx.set({ [m.key]: m.max });
            ctx.clock.pause();
          } else if (!advance()) ctx.clock.pause();
          return;
        }
        const sol = zSol();
        const end = scenario() === 'zeit' && sol.status === 'ok' ? sol.t : span();
        if (still) {
          // reduzierte Bewegung: kein Gleiten, sondern Sprünge um ganze Zeitschritte (etwa 10 Sprünge)
          held += dt;
          if (held < 1) return;
          held = 0;
          const jump = Math.max(1, Math.round(end / 10));
          t = Math.min(end, (Math.floor(t / jump + 1e-9) + 1) * jump);
        } else t = Math.min(end, t + (dt * Math.max(end, 1)) / 10);
        if (t >= end) ctx.clock.pause();
        updateReadouts();
      },

      resetTime() {
        t = 0;
        flap = 0;
        rewind();
        updateReadouts();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        surface.begin();
        hits = [];
        const s = scenario();
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
          dpr: surface.dpr,
        };
        const full: Rect = { x: 6, y: 6, w: surface.width - 12, h: surface.height - 12 };
        if (s === 'falten') drawFold(v, full, { n: p.fn, flap });
        else if (s === 'faktor') drawFactor(v, full, factorState());
        else if (s === 'art') drawKind(v, full, kindState());
        else if (s === 'ueben') drawQuiz(v, full, { q: p.q, task, answer: p.ans, verdict, tries, level: Number(p.nv) as 0 | 1 | 2 });
        else {
          syncPlot();
          const { visual } = layout(surface.width, surface.height, s);
          const st: StageState = { a: p.a, p: p.p, t, span: p.span, linear: p.linear, motion: !prefersReducedMotion() };
          if (s === 'seerosen') drawPond(v, visual, st);
          else if (s === 'zinsen') drawCoins(v, visual, st);
          else if (s === 'zerfall') drawAtoms(v, visual, st);
          else if (s === 'frei') drawTowers(v, visual, st);
          else if (s === 'zeit') drawSolve(v, visual, solveState());
          else drawData(v, visual, { ds: p.ds as DataSetId, a: p.a, p: p.p, measured: say('Messwert', 'measured') });
          drawChart(plot, v, chartState());
        }
        const keys: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
