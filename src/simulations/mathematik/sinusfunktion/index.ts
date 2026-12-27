import { defineSimulation, ease, formatPiFraction, Plot, prefersReducedMotion, roundRect, seededRandom, Surface, TaskSheet, term, Tween, withAlpha, type Rect } from '../../../sim-core';
import { holdFormulas } from './notation';
import { drawCards, isWide, keep, splitLayout, type Card, type Row } from './cards';
import { drawMinis, drawWheel, wheelFits, type Mini } from './scene';
import {
  clockText, dayFit, dayLength, DEFAULT_VIEW, evaluate, firstPeakOffset, fitView, maxDifference, period, PI_TWELFTH, range, readCurve, solveSine, stageParams, targetCurve,
  tideParams, tideWindows, wheelParams, YEAR, type Entry, type SineParams, type TargetCurve,
} from './model';
import { dateText, drawDayView, fitTerm } from './scene-day';
import { drawSketch } from './scene-quiz';
import { angle, drawSolveView } from './scene-solve';
import { drawReadView, readTerm } from './scene-read';
import { drawTideView, tideTerm } from './scene-tide';
import { drawWheelView, wheelTerm } from './scene-wheel';
import { SIM_STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { times, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });

const piDisplay = (twelfths: number) => formatPiFraction(twelfths * PI_TWELFTH) ?? '';

type Values = Record<string, unknown>;
/** Die drei Ansichten mit dem großen Koordinatensystem. */
const isClassic = (v: Values) => v.mode === 'free' || v.mode === 'build' || v.mode === 'match';
const is = (mode: string) => (v: Values) => v.mode === mode;
/** Werte sichtbar? Im Aufgabenmodus (`info=0`) sind die Regler ausgeblendet, sonst wäre die Lösung ablesbar. */
const shown = (v: Values) => isClassic(v) && v.info !== false;
const SOLVE_RANGE: Record<string, [number, number]> = { '0': [0, 2 * Math.PI], sym: [-2 * Math.PI, 2 * Math.PI], '4': [0, 4 * Math.PI] };
/** Abspielgeschwindigkeit: Tage bzw. Stunden je Sekunde; das Rad dreht sich in 12 s einmal. */
const DAYS_PER_SECOND = 30;
const HOURS_PER_SECOND = 1.5;
const TURN_SECONDS = 12;

/**
 * Allgemeine Sinusfunktion f(x) = a · sin(b(x − c)) + d (oder mit Kosinus).
 *
 * Ziehbare Punkte: Verschiebung (c, d), Amplitude (Hochpunkt) und Periodenende.
 * Bei π-Achse wird c in Vielfachen von π/12 eingestellt, sonst dezimal.
 * Mit `info=0` (Aufgabenmodus) sind Regler, Hilfslinien und Ergebnisse verdeckt.
 */
export default defineSimulation({
  id: 'sinusfunktion',
  dragHint: true,
  animated: true,
  animatedIf: (v) => v.mode === 'wheel' || v.mode === 'day' || v.mode === 'tide',
  // Am Handy hochkant: Graph oben, Karten darunter
  layout: { aspect: 1.6, aspectNarrow: 0.56 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'free', label: L('Frei einstellen', 'Free adjustment') },
        { value: 'build', label: L('Schritt für Schritt aufbauen', 'Build up step by step') },
        { value: 'match', label: L('Spiel: Kurve treffen', 'Game: match the curve') },
        { value: 'wheel', label: L('Riesenrad', 'Ferris wheel') },
        { value: 'day', label: L('Tageslänge', 'Day length') },
        { value: 'tide', label: L('Ebbe und Flut', 'High and low tide') },
        { value: 'read', label: L('Term aus dem Graphen', 'Term from the graph') },
        { value: 'solve', label: L('Gleichung lösen', 'Solve an equation') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'free',
    },
    { key: 'step', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 4, step: 1, default: 4, visibleIf: (v) => v.mode === 'build' },
    { key: 'q', type: 'number', label: L('Kurve Nr.', 'Curve no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'match' },
    {
      key: 'base',
      type: 'choice',
      label: L('Grundfunktion', 'Base function'),
      options: [
        { value: 'sin', label: L('Sinus', 'Sine') },
        { value: 'cos', label: L('Kosinus', 'Cosine') },
      ],
      default: 'sin',
      visibleIf: isClassic,
    },
    {
      key: 'a',
      type: 'number',
      label: L('Faktor a (Amplitude |a|)', 'Factor a (amplitude |a|)'),
      help: L('a < 0 spiegelt den Graphen an der Mittellinie.', 'a < 0 reflects the graph in the midline.'),
      visibleIf: shown,
      min: -4,
      max: 4,
      step: 0.1,
      default: 1,
    },
    {
      key: 'b',
      type: 'number',
      label: L('Faktor b (Periode p = 2π/b)', 'Factor b (period p = 2π/b)'),
      min: 0.1,
      max: 4,
      step: 0.01,
      default: 1,
      visibleIf: shown,
    },
    {
      key: 'cPi',
      type: 'number',
      label: L('Verschiebung in x-Richtung c', 'Horizontal shift c'),
      min: -24,
      max: 24,
      step: 1,
      default: 0,
      display: (v) => piDisplay(v),
      visibleIf: (v) => v.piAxis === true && shown(v),
    },
    {
      key: 'c',
      type: 'number',
      label: L('Verschiebung in x-Richtung c', 'Horizontal shift c'),
      min: -8,
      max: 8,
      step: 0.05,
      default: 0,
      visibleIf: (v) => v.piAxis !== true && shown(v),
    },
    { key: 'd', type: 'number', label: L('Verschiebung in y-Richtung d', 'Vertical shift d'), min: -4, max: 4, step: 0.1, default: 0, visibleIf: shown },
    {
      key: 'notation',
      type: 'choice',
      group: 'view',
      visibleIf: isClassic,
      label: L('Schreibweise', 'Notation'),
      options: [
        { value: 'minus', label: L('a · sin(b(x − c)) + d', 'a · sin(b(x − c)) + d') },
        { value: 'plus', label: L('a · sin(b(x + c)) + d', 'a · sin(b(x + c)) + d') },
      ],
      default: 'minus',
      help: L(
        'Bei „x + c“ (so in manchen Lehrplänen und Lehrwerken) verschiebt ein positives c nach links.',
        'With “x + c”, a positive c shifts the graph to the left.',
      ),
    },
    { key: 'piAxis', type: 'boolean', group: 'view', visibleIf: isClassic, label: L('x-Achse in Vielfachen von π', 'x-axis in multiples of π'), default: true },
    { key: 'compare', type: 'boolean', group: 'view', visibleIf: isClassic, label: L('Grundfunktion zum Vergleich', 'Base function for comparison'), default: true },
    { key: 'period', type: 'boolean', group: 'view', visibleIf: isClassic, label: L('Periode markieren', 'Mark the period'), default: true },
    { key: 'midline', type: 'boolean', group: 'view', visibleIf: isClassic, label: L('Mittellinie und Amplitude', 'Midline and amplitude'), default: true },
    { key: 'grid', type: 'boolean', group: 'view', visibleIf: isClassic, label: L('Gitternetz', 'Grid'), default: true },
    {
      key: 'info',
      type: 'boolean',
      group: 'view',
      label: L('Werte und Hilfslinien zeigen', 'Show values and guides'),
      visibleIf: (v) => v.mode !== 'quiz',
      help: L(
        'Aus: Aufgabenmodus – Regler, Hilfslinien und Ergebnisse sind verdeckt, die Parameter werden am Graphen abgelesen.',
        'Off: exercise mode – sliders, guides and results are hidden; read the parameters off the graph.',
      ),
      default: true,
    },
    { key: 'wr', type: 'number', label: L('Radius in m', 'Radius in m'), min: 5, max: 60, step: 1, default: 20, visibleIf: is('wheel') },
    { key: 'wh', type: 'number', label: L('Nabenhöhe in m', 'Hub height in m'), min: 5, max: 70, step: 1, default: 22, visibleIf: is('wheel') },
    { key: 'wp', type: 'number', label: L('Dauer einer Umdrehung in s', 'Time for one turn in s'), min: 30, max: 1800, step: 10, default: 120, visibleIf: is('wheel') },
    {
      key: 'wst',
      type: 'choice',
      label: L('Einstiegsstelle', 'Starting point'),
      options: [
        { value: 'b', label: L('unten', 'bottom') },
        { value: 'r', label: L('rechts (aufwärts)', 'right (going up)') },
        { value: 't', label: L('oben', 'top') },
        { value: 'l', label: L('links (abwärts)', 'left (going down)') },
      ],
      default: 'b',
      visibleIf: is('wheel'),
    },
    { key: 'wt', type: 'number', label: L('Zeit t in s', 'Time t in s'), min: 0, max: 3600, step: 1, default: 50, visibleIf: is('wheel') },
    {
      key: 'lat',
      type: 'choice',
      label: L('Geografische Breite', 'Latitude'),
      options: [
        { value: '0', label: L('0° (Äquator)', '0° (equator)') },
        { value: '35', label: L('35° (wie Kreta)', '35° (like Crete)') },
        { value: '48', label: L('48° (wie München)', '48° (like Munich)') },
        { value: '54', label: L('54° (wie Kiel)', '54° (like Kiel)') },
        { value: '65', label: L('65° (wie Nordisland)', '65° (like northern Iceland)') },
      ],
      default: '48',
      visibleIf: is('day'),
    },
    { key: 'dy', type: 'number', label: L('Tag im Jahr', 'Day of the year'), min: 1, max: 365, step: 1, default: 172, visibleIf: is('day') },
    { key: 'sf', type: 'boolean', label: L('Sinuskurve dazu', 'Add the sine curve'), default: true, visibleIf: is('day') },
    { key: 'tm', type: 'number', label: L('Mittlere Wassertiefe in m', 'Mean water depth in m'), min: 3.5, max: 7, step: 0.5, default: 4.5, visibleIf: is('tide') },
    { key: 'ta', type: 'number', label: L('Schwankung (Amplitude) in m', 'Variation (amplitude) in m'), min: 0.5, max: 3, step: 0.1, default: 2, visibleIf: is('tide') },
    { key: 'tk', type: 'number', label: L('Nötige Tiefe in m', 'Depth needed in m'), min: 1, max: 9, step: 0.1, default: 5, visibleIf: is('tide') },
    { key: 'tc', type: 'number', label: L('Ein Hochwasser um (Uhr)', 'A high water at (hour)'), min: 0, max: 12, step: 0.5, default: 4, visibleIf: is('tide') },
    { key: 'tt', type: 'number', label: L('Uhrzeit', 'Time of day'), min: 0, max: 24, step: 0.1, default: 9, display: (v) => clockText(v), visibleIf: is('tide') },
    { key: 'rk', type: 'number', label: L('Kurve Nr.', 'Curve no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('read') },
    { key: 'rs', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 5, step: 1, default: 0, visibleIf: is('read') },
    { key: 'sk', type: 'number', label: L('Zahl k in sin x = k', 'Number k in sin x = k'), min: -1.2, max: 1.2, step: 0.05, default: 0.5, visibleIf: is('solve') },
    {
      key: 'iv',
      type: 'choice',
      label: L('Intervall', 'Interval'),
      options: [
        { value: '0', label: L('[0; 2π]', '[0, 2π]') },
        { value: 'sym', label: L('[−2π; 2π]', '[−2π, 2π]') },
        { value: '4', label: L('[0; 4π]', '[0, 4π]') },
      ],
      default: '0',
      visibleIf: is('solve'),
    },
    { key: 'ss', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 3, visibleIf: is('solve') },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '1',
      visibleIf: is('quiz'),
    },
    { key: 'an', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. 2π/3 oder 2,09', 'e.g. 2π/3 or 2.09'), visibleIf: is('quiz') },
  ],
  hint: (v) => {
    if (v.mode === 'build') return L('Tipp: „Nächster Schritt“ zeigt nacheinander, was a, b, c und d mit dem Graphen machen.', 'Tip: “Next step” shows one after the other what a, b, c and d do to the graph.');
    if (v.mode === 'match') return L('Tipp: Lies Mittellinie, Amplitude, Periode und Verschiebung an der orangen Kurve ab und stell die Regler ein – oder zieh die Punkte.', 'Tip: Read the midline, amplitude, period and shift off the orange curve and set the sliders – or drag the points.');
    switch (v.mode) {
      case 'wheel':
        return L('Tipp: Drück „Abspielen“ und beobachte, wie die Kurve zur Gondel entsteht.', 'Tip: Press play and watch the curve grow with the cabin.');
      case 'day':
        return L('Tipp: Drück „Abspielen“. Bei welcher Breite passt die Sinuskurve am schlechtesten?', 'Tip: Press play. At which latitude does the sine curve fit worst?');
      case 'tide':
        return L('Tipp: Drück „Abspielen“ oder ändere die nötige Tiefe.', 'Tip: Press play or change the depth needed.');
      case 'read':
        return L('Tipp: Erst selbst rechnen, dann mit „Weiter“ vergleichen.', 'Tip: Work it out first, then compare using “Next”.');
      case 'solve':
        return L('Tipp: Schieb k auf 1, auf 0 und auf 1,2. Wie ändert sich die Anzahl der Lösungen?', 'Tip: Move k to 1, 0 and 1.2. How does the number of solutions change?');
      case 'quiz':
        return L('Tipp: Antworte per Antippen oder unter „Deine Antwort“ (π ist erlaubt) und tippe auf „Prüfen“.', 'Tip: Tap an answer or type it under “Your answer” (π is allowed), then tap “Check”.');
      default:
        return L('Tipp: Zieh den Hochpunkt, den Beginn oder das Ende der Periode.', 'Tip: Drag the maximum, the start or the end of the period.');
    }
  },
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'read' || v.mode === 'solve' },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'build' || v.mode === 'read' || v.mode === 'solve' },
    { id: 'newr', label: L('Neue Kurve', 'New curve'), visibleIf: is('read') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: is('quiz') },
    { id: 'newc', label: L('Neue Kurve', 'New curve'), primary: true, visibleIf: (v) => v.mode === 'match' },
    { id: 'reveal', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'match' },
  ],
  resultsParam: 'info',
  readouts: [
    { key: 'f', label: L('Funktionsgleichung', 'Equation'), spoiler: true },
    { key: 'amplitude', label: L('Amplitude', 'Amplitude'), spoiler: true },
    { key: 'period', label: L('Periode', 'Period'), spoiler: true },
    { key: 'shift', label: L('Verschiebung', 'Shift'), spoiler: true },
    { key: 'range', label: L('Wertemenge', 'Range'), spoiler: true },
    { key: 'stage', label: L('Schritt', 'Step') },
    { key: 'game', label: L('Spiel', 'Game') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'base', label: L('Sinusfunktion', 'Sine function'), values: {} },
    { id: 'amp', label: L('Amplitude 2', 'Amplitude 2'), values: { a: 2 } },
    { id: 'fast', label: L('Halbe Periode', 'Half the period'), values: { b: 2 } },
    { id: 'shift', label: L('Verschoben', 'Shifted'), values: { cPi: 6, d: 1 } },
    { id: 'cos', label: L('Kosinus = verschobener Sinus', 'Cosine = shifted sine'), values: { cPi: -6 } },
    { id: 'model', label: L('Modell: Tageslänge', 'Model: day length'), values: { piAxis: false, a: 3.8, b: 0.52, c: 2.7, d: 0.2, compare: false } },
    { id: 'build', label: L('Schritt für Schritt: 2 · sin(2(x − π/4)) + 1', 'Step by step: 2 · sin(2(x − π/4)) + 1'), values: { mode: 'build', step: 0, a: 2, b: 2, cPi: 3, d: 1 } },
    { id: 'match', label: L('Spiel: Kurve treffen', 'Game: match the curve'), values: { mode: 'match', q: 1 } },
    { id: 'wheel', label: L('Riesenrad', 'Ferris wheel'), values: { mode: 'wheel' } },
    { id: 'bigwheel', label: L('Großes Riesenrad (Start oben)', 'Big Ferris wheel (start at the top)'), values: { mode: 'wheel', wr: 60, wh: 68, wp: 600, wst: 't', wt: 180 } },
    { id: 'day48', label: L('Tageslänge bei 48°', 'Day length at 48°'), values: { mode: 'day' } },
    { id: 'day65', label: L('Tageslänge bei 65°', 'Day length at 65°'), values: { mode: 'day', lat: '65' } },
    { id: 'day0', label: L('Tageslänge am Äquator', 'Day length at the equator'), values: { mode: 'day', lat: '0' } },
    { id: 'tide', label: L('Ebbe und Flut im Hafen', 'Tides in the harbour'), values: { mode: 'tide' } },
    { id: 'tidelow', label: L('Niedrigwasser: Boot sitzt auf', 'Low water: boat aground'), values: { mode: 'tide', tt: 10.2 } },
    { id: 'read', label: L('Term aus dem Graphen', 'Term from the graph'), values: { mode: 'read' } },
    { id: 'solve', label: L('sin x = 0,5 lösen', 'Solve sin x = 0.5'), values: { mode: 'solve' } },
    { id: 'solve4', label: L('sin x = −0,8 in [−2π; 2π]', 'sin x = −0.8 on [−2π, 2π]'), values: { mode: 'solve', sk: -0.8, iv: 'sym' } },
    { id: 'solvenone', label: L('Keine Lösung: sin x = 1,2', 'No solution: sin x = 1.2'), values: { mode: 'solve', sk: 1.2 } },
    { id: 'quiz', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', an: 1 } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    /** Graph links, Karten rechts; am Handy Graph oben, Karten darunter. */
    const regions = () => splitLayout(surface.width, surface.height, 0.48);
    const plot = new Plot(surface, {
      x: DEFAULT_VIEW.x,
      y: DEFAULT_VIEW.y,
      xAxis: { pi: true },
      region: () => (isClassic(ctx.params) ? regions().plot : { x: -40, y: -40, w: 1, h: 1 }),
    });
    const p = ctx.params;
    const fmt = ctx.fmt;
    const editable = () => !ctx.locked && p.info && p.mode !== 'build';
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const stageTween = new Tween(1100, ease.inOutCubic);
    const pop = new Tween(600, ease.outBack);
    let target: TargetCurve = targetCurve(1, seededRandom(1));
    let solved = false;
    let revealed = false;
    const targetParams = (): SineParams => ({ base: 'sin', a: target.a, b: target.b, c: target.cPi * PI_TWELFTH, d: target.d });
    const colorF = () => ctx.theme.series[0]!;
    const colorShift = () => ctx.theme.series[1]!;
    const colorAmp = () => ctx.theme.series[2]!;
    const colorPeriod = () => ctx.theme.series[4]!;

    /** Tatsächliche Verschiebung nach rechts; bei der Schreibweise „x + c“ ist sie −c. */
    const sign = () => (p.notation === 'plus' ? -1 : 1);
    const shift = () => sign() * (p.piAxis ? p.cPi * PI_TWELFTH : p.c);
    const params = (): SineParams => ({ base: p.base, a: p.a, b: p.b, c: shift(), d: p.d });
    const setShift = (x: number) =>
      p.piAxis ? ctx.set({ cPi: Math.round((sign() * x) / PI_TWELFTH) }) : ctx.set({ c: sign() * x });

    /** Verschiebung als Text: bei π-Achse als Bruchteil von π. */
    const shiftText = (value: number) => (p.piAxis ? (formatPiFraction(Math.abs(value)) ?? fmt.num(Math.abs(value))) : fmt.num(Math.abs(value)));

    // Verschiebung (c | d)
    plot.addHandle({ get: () => [shift(), p.d], set: (x, y) => { setShift(x); ctx.set({ d: y }); }, enabled: editable, color: colorShift });
    // Amplitude: Hochpunkt (bzw. Tiefpunkt bei a < 0)
    plot.addHandle({
      get: () => [shift() + firstPeakOffset(p.base, p.b), p.d + p.a],
      set: (_x, y) => ctx.set({ a: y - p.d }),
      axis: 'y',
      enabled: editable,
      color: colorAmp,
    });
    // Ende der ersten Periode
    plot.addHandle({
      get: () => [shift() + period(p.b), p.d],
      set: (x) => {
        const length = x - shift();
        if (length > 0.2) ctx.set({ b: (2 * Math.PI) / length });
      },
      axis: 'x',
      enabled: editable,
      color: colorPeriod,
    });

    function formulaFor(sp: SineParams, piShift = p.piAxis): string {
      const c = Math.round(sp.c * 1e9) / 1e9;
      const cText = (value: number) => (piShift ? (formatPiFraction(Math.abs(value)) ?? fmt.num(Math.abs(value))) : fmt.num(Math.abs(value)));
      const inner = c === 0 ? term.x : term.shifted(c, fmt, term.x, cText(c));
      const b = Math.round(sp.b * 100) / 100;
      const arg = b === 1 ? inner : `${fmt.num(b)}${c === 0 ? inner : `(${inner})`}`;
      const body = `${sp.base}(${arg})`;
      return term.fnDef('f', term.sum([{ coef: Math.round(sp.a * 100) / 100, body, dot: true }, { coef: Math.round(sp.d * 100) / 100, body: '' }], fmt));
    }
    const formula = () => formulaFor(params());

    function stageText(k: number): string {
      const sp = params();
      if (k <= 0) return ctx.t('st0');
      if (k === 1) return tr('st1', { a: fmt.num(sp.a) }) + (sp.a < 0 ? ctx.t('st1neg') : '') + (sp.a === 1 ? ctx.t('stNone') : '');
      if (k === 2) {
        const per = period(sp.b);
        const perText = p.piAxis ? (formatPiFraction(per) ?? fmt.num(per)) : fmt.num(per);
        return tr('st2', { b: fmt.num(sp.b), p: perText }) + (sp.b === 1 ? ctx.t('stNone') : '');
      }
      if (k === 3) return sp.c === 0 ? `${tr('st3', { c: '0', dir: '' }).trim()}${ctx.t('stNone')}` : tr('st3', { c: shiftText(sp.c), dir: ctx.t(sp.c > 0 ? 'right' : 'left') });
      return sp.d === 0 ? `${tr('st4', { d: '0', dir: '' }).trim()}${ctx.t('stNone')}` : tr('st4', { d: fmt.num(Math.abs(sp.d)), dir: ctx.t(sp.d > 0 ? 'up' : 'down') });
    }

    function matchError(): number {
      return maxDifference(params(), targetParams());
    }

    /* ---------- Karten ---------- */

    /** Gleichung als Klartext. */
    const plain = (html: string) => html.replace(/<[^>]+>/g, '');
    /** Sind Werte im Bild verdeckt (Aufgabenmodus bzw. Schalter aus)? */
    const secret = (key: string) => !p.info || ctx.isHidden(key);

    interface Key {
      text: string;
      color: string;
      dash?: boolean;
      wide?: boolean;
    }
    /** Legende: Linienmuster und Name, untereinander. */
    function legend(keys: Key[]): Card['figure'] {
      return {
        height: () => keys.length * 19,
        paint: (r) => {
          const g = surface.g;
          keys.forEach((key, i) => {
            const y = r.y + 10 + i * 19;
            g.save();
            g.strokeStyle = key.color;
            g.lineWidth = key.wide ? 7 : 3;
            g.globalAlpha = key.wide ? 0.5 : 1;
            g.lineCap = 'round';
            if (key.dash) g.setLineDash([5, 4]);
            g.beginPath();
            g.moveTo(r.x + 3, y);
            g.lineTo(r.x + 23, y);
            g.stroke();
            g.restore();
            g.font = `500 12.5px ${ctx.theme.font}`;
            g.textAlign = 'left';
            g.textBaseline = 'middle';
            g.fillStyle = ctx.theme.text;
            g.fillText(key.text, r.x + 31, y);
          });
        },
      };
    }
    const baseKey = (): Key => ({ text: `y = ${p.base} x`, color: ctx.theme.muted, dash: true });

    function periodText(b: number): string {
      const per = period(b);
      const perPi = p.piAxis ? formatPiFraction(per) : null;
      const bRound = Math.round(b * 100) / 100;
      return `p = 2π ${ctx.lang === 'de' ? ':' : '÷'} ${fmt.num(bRound)} ${perPi ? `= ${perPi} ≈` : '≈'} ${fmt.num(per)}`;
    }

    /** Die vier Parameter als kleine Bilder; `step` hebt beim schrittweisen Aufbau einen hervor. */
    function minis(step: number | null): Mini[] {
      const sp = params();
      const base: SineParams = { base: sp.base, a: 1, b: 1, c: 0, d: 0 };
      const on = (i: number, changed: boolean) => (step === null ? changed && p.info && !ctx.hidden : step === i);
      const actA = on(1, sp.a !== 1);
      const actB = on(2, Math.abs(sp.b - 1) > 1e-9);
      const actC = on(3, Math.abs(sp.c) > 1e-9);
      const actD = on(4, sp.d !== 0);
      // Ohne Änderung (oder verdeckt): anschauliche Beispielwerte, ohne Aussage über die Richtung
      const a = actA && sp.a !== 1 ? sp.a : 2;
      const b = actB && Math.abs(sp.b - 1) > 1e-9 ? sp.b : 2;
      const c = actC && Math.abs(sp.c) > 1e-9 ? sp.c : Math.PI / 3;
      const d = actD && sp.d !== 0 ? sp.d : 1;
      const names = ['a', 'b', 'c', 'd'];
      return [
        { name: names[0]!, color: colorAmp(), active: actA, caption: ctx.t(actA && sp.a !== 1 ? (sp.a < 0 ? 'capMirror' : sp.a > 1 ? 'capStretch' : 'capSquash') : 'capA'), sp: { ...base, a } },
        { name: names[1]!, color: colorPeriod(), active: actB, caption: ctx.t(actB && Math.abs(sp.b - 1) > 1e-9 ? (sp.b > 1 ? 'capShort' : 'capLong') : 'capB'), sp: { ...base, b } },
        { name: names[2]!, color: colorShift(), active: actC, caption: ctx.t(actC && Math.abs(sp.c) > 1e-9 ? (sp.c > 0 ? 'capRight' : 'capLeft') : 'capC'), sp: { ...base, c } },
        { name: names[3]!, color: ctx.theme.series[3]!, active: actD, caption: ctx.t(actD && sp.d !== 0 ? (sp.d > 0 ? 'capUp' : 'capDown') : 'capD'), sp: { ...base, d } },
      ];
    }
    const minisCard = (step: number | null): Card => ({
      title: ctx.t('cardEffects'),
      color: colorShift(),
      figure: { height: () => (regions().wide ? 150 : 126), paint: (r) => drawMinis(surface.g, ctx.theme, r, minis(step)) },
      optional: true,
    });

    /** Läuft das Riesenrad mit? Nur mit sichtbaren Werten und passenden Parametern, neben dem Graphen. */
    const wheelShown = () => p.mode === 'free' && !ctx.hidden && p.info && regions().wide && wheelFits(params());
    /** Ablesestelle, die in etwa 8 s eine Periode durchläuft. */
    const wheelX = () => {
      const sp = params();
      const phase = prefersReducedMotion() ? 0.16 : (performance.now() / 8000) % 1;
      return sp.c + phase * period(sp.b);
    };

    function freeCards(x: number): Card[] {
      const sp = params();
      const keys: Key[] = [{ text: p.info ? plain(formula()) : 'f(x)', color: colorF() }];
      if (p.compare) keys.push(baseKey());
      const rows: Row[] = [];
      if (!p.info || ctx.hidden) rows.push({ text: ctx.t('readOff'), muted: true });
      else {
        const c = sp.c;
        const dir = (v: number, plus: string, minus: string, t: string) => (v === 0 ? ctx.t('none') : `${ctx.t('by')} ${t} ${ctx.t(v > 0 ? plus : minus)}`);
        const [lo, hi] = range(p);
        rows.push({ label: ctx.t('lblAmp'), text: secret('amplitude') ? '?' : keep(`|a| = ${fmt.num(Math.abs(p.a))}`), color: colorAmp() });
        if (p.a < 0 && !secret('amplitude')) rows.push({ text: ctx.t('reflected'), muted: true });
        rows.push({ label: ctx.t('lblPeriod'), text: secret('period') ? '?' : keep(periodText(p.b)), color: colorPeriod() });
        rows.push({ label: ctx.t('lblShiftX'), text: secret('shift') ? '?' : keep(dir(c, 'right', 'left', shiftText(c))), color: colorShift() });
        rows.push({ label: ctx.t('lblShiftY'), text: secret('shift') ? '?' : keep(dir(p.d, 'up', 'down', fmt.num(Math.abs(p.d)))) });
        rows.push({ label: ctx.t('lblRange'), text: secret('range') ? '?' : keep(`W = [${fmt.num(lo)}${ctx.t('rangeSep')} ${fmt.num(hi)}]`) });
      }
      const cards: Card[] = [
        { title: ctx.t('cardTerm'), color: colorF(), figure: legend(keys) },
        { title: ctx.t('cardValues'), color: colorAmp(), rows },
      ];
      if (wheelShown()) {
        const h = evaluate(sp, x);
        cards.push({
          title: ctx.t('cardWheel'),
          color: colorShift(),
          rows: [{ text: tr('wheelText', { d: keep(fmt.num(sp.d)), a: keep(fmt.num(Math.abs(sp.a))) }), muted: true }],
          figure: { height: () => 150, paint: (r) => drawWheel(surface.g, ctx.theme, r, sp, x, colorShift(), fmt.fixed(h, 1)) },
          optional: true,
        });
      } else cards.push(minisCard(null));
      return cards;
    }

    function buildCards(): Card[] {
      const k = p.step;
      const sp = params();
      const keys: Key[] = [{ text: plain(formulaFor(stageParams(sp, k))), color: colorF() }];
      if (k > 0) keys.push({ text: ctx.t('prevStep'), color: ctx.theme.muted, dash: true });
      return [{ title: ctx.t('cardStep'), color: colorF(), rows: [{ text: stageText(k), bold: true }], figure: legend(keys) }, minisCard(k)];
    }

    function matchCards(): Card[] {
      const e = matchError();
      const good = ctx.theme.series[2]!;
      const goal = ctx.theme.series[3]!;
      const bar = (r: Rect) => {
        const g = surface.g;
        g.fillStyle = withAlpha(ctx.theme.text, 0.1);
        roundRect(g, r.x, r.y + 2, r.w, 12, 6);
        g.fill();
        // logarithmisch, damit auch kleine Abweichungen noch sichtbar schrumpfen
        const share = solved ? 1 : Math.min(1, Math.log1p(e) / Math.log1p(8));
        g.fillStyle = solved ? good : goal;
        roundRect(g, r.x, r.y + 2, Math.max(12, r.w * share), 12, 6);
        g.fill();
      };
      const cards: Card[] = [
        {
          title: tr('cardTask', { q: p.q }),
          color: goal,
          rows: [{ text: ctx.t('taskText') }],
          figure: legend([
            { text: ctx.t('yourCurve'), color: colorF() },
            { text: ctx.t('targetCurve'), color: goal, wide: true },
          ]),
        },
        {
          title: ctx.t('cardDiff'),
          color: solved ? good : colorF(),
          rows: solved ? [{ text: ctx.t('matchOk'), color: good, big: true }] : [{ text: fmt.num(e, 2), big: true }, { text: ctx.t('diffNote'), muted: true }],
          figure: { height: () => 16, paint: bar },
        },
      ];
      if (solved || revealed) cards.push({ title: ctx.t('cardSolution'), color: goal, rows: [{ text: keep(plain(formulaFor(targetParams(), true))), bold: true }] });
      return cards;
    }

    function drawSide(x: number): void {
      const { col, wide } = regions();
      const cards = p.mode === 'build' ? buildCards() : p.mode === 'match' ? matchCards() : freeCards(x);
      drawCards(surface.g, ctx.theme, col, cards, wide && col.w >= 280 ? 14 : 13);
    }

    /** Kurve mit weichem Schein darunter. */
    function glowCurve(f: (x: number) => number, color: string, width: number): void {
      plot.fn(f, { color, width: width + 7, alpha: ctx.theme.dark ? 0.16 : 0.12 });
      plot.fn(f, { color, width });
    }

    /* ---------- Neue Ansichten ---------- */

    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    /** Ist die Lösung verdeckt (Aufgabenmodus oder Werte ausgeschaltet)? */
    const hiddenNow = () => ctx.hidden || !p.info;
    /** Uhrstand, ab dem die Zeit seit dem letzten Einstellen zählt. */
    let base = 0;
    const elapsed = () => ctx.clock.time - base;
    const wheelSp = () => wheelParams(p.wr, p.wh, p.wp, p.wst as Entry);
    const wheelTime = () => {
      const t = p.wt + (elapsed() * p.wp) / TURN_SECONDS;
      return t <= 2 * p.wp + 1e-9 ? t : t % (2 * p.wp);
    };
    const dayNow = () => ((Math.floor(p.dy - 1 + elapsed() * DAYS_PER_SECOND) % YEAR) + YEAR) % YEAR + 1;
    const tideSp = () => tideParams(p.tm, p.ta, p.tc);
    const tideTime = () => {
      const t = p.tt + elapsed() * HOURS_PER_SECOND;
      return t <= 24 ? t : t % 24;
    };

    // ── Üben ──
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    const sheet = new TaskSheet(ctx, surface, (i) => {
      ctx.set({ ans: String(i + 1) });
      verdict = null;
      updateReadouts();
      ctx.requestRender();
    });
    function newTask(): void {
      task = makeTask(p.an, p.nv === '2' ? 2 : 1);
      verdict = null;
      tries = 0;
    }
    function feedback(): string {
      if (!verdict) return say('Antworte und tippe auf „Prüfen“.', 'Answer and tap “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt oder ist keine Zahl.', 'Your answer is missing or not a number.');
      return verdict.ok ? say('Richtig!', 'Correct!') : say(`Noch nicht. Tipp: ${task.hint.de}`, `Not yet. Hint: ${task.hint.en}`);
    }
    function check(): void {
      const solved = verdict?.ok === true;
      verdict = checkTask(task, String(p.ans));
      if (verdict.got !== null && !solved) {
        // Punkte zählt nur der erste Versuch je Aufgabe
        if (tries === 0 && score.all < 10) {
          score.all++;
          if (verdict.ok) score.right++;
        }
        tries++;
      }
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const mode = p.mode;
      for (const key of ['res', 'task', 'verdict']) ctx.readout(key, null);
      if (isClassic(p)) return;
      for (const key of ['f', 'amplitude', 'period', 'shift', 'range', 'stage', 'game']) ctx.readout(key, null);
      if (mode === 'wheel') {
        const sp = wheelSp();
        ctx.readout('f', times(wheelTerm(ctx, sp, p.wp), lang));
        ctx.readout('res', `t = ${fmt.num(wheelTime(), 0)} s: h ≈ ${fmt.fixed(evaluate(sp, wheelTime()), 1)} m`);
      } else if (mode === 'day') {
        const lat = Number(p.lat);
        ctx.readout('f', times(fitTerm(ctx, lat), lang));
        const fit = dayFit(lat);
        ctx.readout('res', `${dateText(lang, dayNow())}: ≈ ${fmt.fixed(dayLength(lat, dayNow()), 1)} h (${say('Sinuskurve', 'sine curve')}: ≈ ${fmt.fixed(evaluate(fit, dayNow()), 1)} h)`);
      } else if (mode === 'tide') {
        ctx.readout('f', times(tideTerm(ctx, tideSp()), lang));
        const win = tideWindows(p.tm, p.ta, p.tc, p.tk);
        const list = !win.length ? say('nie', 'never') : win.map(([a, b]) => `${clockText(a)}–${clockText(b)}`).join(', ');
        ctx.readout('res', `${say('tief genug', 'deep enough')}: ${list}`);
      } else if (mode === 'read') {
        const c = readCurve(p.rk, seededRandom(p.rk * 911 + 17));
        ctx.readout('f', times(readTerm(ctx, c), lang));
      } else if (mode === 'solve') {
        const [lo, hi] = SOLVE_RANGE[p.iv]!;
        const list = solveSine(p.sk, lo, hi).map((x) => angle(ctx, x, p.sk));
        ctx.readout('res', list.length ? `x: ${list.map((a) => (a.eq === '≈' ? `≈ ${a.text}` : a.text)).join(say('; ', ', '))}` : say('keine Lösung', 'no solution'));
      } else if (mode === 'quiz') {
        ctx.readout('task', task.question[lang]);
        ctx.readout('verdict', feedback());
      }
    }

    function drawNewView(): void {
      const W = surface.width;
      const H = surface.height;
      if (p.mode === 'quiz') {
        const v = view(true);
        sheet.draw(W, H, {
          n: p.an,
          advanced: p.nv === '2',
          question: holdFormulas(task.question[lang]),
          choices: task.choices?.map((c) => c[lang]) ?? null,
          unit: task.unit[lang],
          answer: String(p.ans),
          badInput: verdict?.got === null && String(p.ans).trim() !== '',
          verdict: verdict && verdict.got !== null ? verdict.ok : null,
          tries,
          solution: holdFormulas(task.solution[lang]),
          score,
          figure: (r) => drawSketch(v, r, task.sketch),
        });
        return;
      }
      sheet.leave();
      const v = view(!isWide(W, H));
      const secret = hiddenNow();
      if (p.mode === 'wheel') drawWheelView(v, W, H, { sp: wheelSp(), turn: p.wp, entry: p.wst as Entry, t: wheelTime(), secret });
      else if (p.mode === 'day') drawDayView(v, W, H, { lat: Number(p.lat), day: dayNow(), fit: p.sf, secret });
      else if (p.mode === 'tide') drawTideView(v, W, H, { sp: tideSp(), high: p.tc, need: p.tk, t: tideTime(), secret });
      else if (p.mode === 'read') drawReadView(v, W, H, { curve: readCurve(p.rk, seededRandom(p.rk * 911 + 17)), q: p.rk, step: p.rs, secret });
      else {
        const [lo, hi] = SOLVE_RANGE[p.iv]!;
        drawSolveView(v, W, H, { k: p.sk, lo, hi, step: p.ss, secret });
      }
    }
    const view = (compact: boolean): View => ({ g: surface.g, th: ctx.theme, lang, fmt, say, compact });

    /** Pfeiltasten und Plus/Minus für das große Koordinatensystem (wie beim Plot selbst). */
    const plotKeys = {
      hint: say('Pfeiltasten verschieben das Koordinatensystem, Plus und Minus zoomen.', 'Arrow keys move the coordinate system, plus and minus zoom.'),
      move: (dx: number, dy: number) => {
        const b = plot.bounds;
        const mx = dx * (b.xMax - b.xMin) * 0.1;
        const my = -dy * (b.yMax - b.yMin) * 0.1;
        plot.setRange([b.xMin + mx, b.xMax + mx], [b.yMin + my, b.yMax + my]);
        ctx.requestRender();
      },
      zoom: (factor: number) => plot.zoomBy(factor),
    };

    return {
      resetTime() {
        base = 0;
        updateReadouts();
      },

      hiddenChange() {
        ctx.requestRender();
      },

      tick() {
        updateReadouts();
      },

      update(changed, source) {
        if (['mode', 'wt', 'wp', 'dy', 'tt'].some((key) => changed.has(key))) base = ctx.clock.time;
        if (changed.has('mode')) {
          if (source !== 'init') ctx.clock.pause();
          plot.resize();
          if (!isClassic(p)) ctx.setViewKeys(null);
          else if (source !== 'init') ctx.setViewKeys(plotKeys);
        }
        // Radius nie größer als die Nabenhöhe
        if (source === 'input' && p.wr > p.wh) ctx.set(changed.has('wh') ? { wr: p.wh } : { wh: p.wr });
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        if (changed.has('q') || source === 'init' || source === 'replace') {
          target = targetCurve(p.q, seededRandom(p.q * 6151 + 3));
          solved = false;
          revealed = false;
        }
        if (changed.has('step') && source === 'input') stageTween.play();
        // Links, Beispiele und Zurücksetzen: Ausschnitt so wählen, dass die erste Periode sichtbar ist
        if (source === 'init' || source === 'replace') {
          const view = fitView(params(), p.period && p.info);
          plot.setRange(view.x, view.y);
        }
        if (changed.has('piAxis')) {
          plot.setAxes({ x: { pi: p.piAxis } });
          // Verschiebung beim Umschalten übernehmen – nur bei Bedienung von Hand
          // (Links und Beispiele bringen alle Werte mit).
          if (source === 'input') {
            if (p.piAxis) ctx.set({ cPi: Math.round(p.c / PI_TWELFTH) });
            else ctx.set({ c: p.cPi * PI_TWELFTH });
          }
        }
        // Schreibweise gewechselt: c umdrehen, damit der Graph bleibt
        if (changed.has('notation') && source === 'input') ctx.set(p.piAxis ? { cPi: -p.cPi } : { c: -p.c });
        const c = shift();
        ctx.readout('f', { html: formula() });
        ctx.readout('amplitude', `|a| = ${fmt.num(Math.abs(p.a))}${p.a < 0 ? ` – ${ctx.t('reflected')}` : ''}`);
        const per = period(p.b);
        // 2π/b ist nie eine endliche Dezimalzahl: exakt nur als Bruchteil von π
        const perPi = p.piAxis ? formatPiFraction(per) : null;
        ctx.readout('period', `p = 2π / b ${perPi ? `= ${perPi} ≈` : '≈'} ${fmt.num(per)}`);
        const xPart = c === 0 ? `${ctx.t('xShift')}: ${ctx.t('none')}` : `${ctx.t('by')} ${shiftText(c)} ${ctx.t(c > 0 ? 'right' : 'left')}`;
        const yPart = p.d === 0 ? `${ctx.t('yShift')}: ${ctx.t('none')}` : `${ctx.t('by')} ${fmt.num(Math.abs(p.d))} ${ctx.t(p.d > 0 ? 'up' : 'down')}`;
        ctx.readout('shift', `${xPart}; ${yPart}`);
        const [lo, hi] = range(p);
        ctx.readout('range', `W = [${fmt.num(lo)}${ctx.t('rangeSep')} ${fmt.num(hi)}]`);
        ctx.readout('stage', p.mode === 'build' ? stageText(p.step) : null);
        if (p.mode === 'build') ctx.readout('f', { html: formulaFor(stageParams(params(), p.step)) });
        if (p.mode === 'match') {
          const e = matchError();
          if (e < 0.06 && !solved) {
            solved = true;
            pop.play();
            ctx.announce(ctx.t('matchOk'));
          } else if (e >= 0.06) solved = false;
          ctx.readout('game', solved ? ctx.t('matchOk') : tr('matchClose', { e: fmt.num(e, 2) }));
        } else ctx.readout('game', null);
        updateReadouts();
      },

      action(id) {
        if (id === 'check') return check();
        if (ctx.locked) return;
        if (id === 'newq') ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, ans: '' });
        else if (id === 'newr') ctx.set({ rk: p.rk >= 999 ? 1 : p.rk + 1, rs: 0 });
        else if (p.mode === 'read') ctx.set({ rs: id === 'back' ? (p.rs <= 0 ? 5 : p.rs - 1) : p.rs >= 5 ? 0 : p.rs + 1 });
        else if (p.mode === 'solve') ctx.set({ ss: id === 'back' ? (p.ss <= 0 ? 3 : p.ss - 1) : p.ss >= 3 ? 0 : p.ss + 1 });
        else if (id === 'next') {
          ctx.set({ step: p.step >= 4 ? 0 : p.step + 1 });
          stageTween.play();
        } else if (id === 'newc') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, a: 1, b: 1, cPi: 0, c: 0, d: 0, base: 'sin' });
        } else if (id === 'reveal') {
          revealed = true;
        }
        if (id === 'newq') newTask();
        updateReadouts();
        ctx.requestRender();
      },

      render() {
        if (!isClassic(p)) {
          surface.begin();
          drawNewView();
          return;
        }
        sheet.leave();
        const sp = params();
        const c = sp.c;
        const per = period(sp.b);
        surface.begin();
        const x = wheelX();

        plot.begin();
        if (p.grid) plot.grid();

        if (p.mode === 'build') {
          plot.axes();
          const k = p.step;
          // vorheriger Schritt gestrichelt, damit man die Veränderung sieht
          if (k > 0) plot.fn((x) => evaluate(stageParams(sp, k - 1), x), { color: ctx.theme.muted, width: 2, dash: [6, 5], alpha: 0.9 });
          const t = stageTween.running ? stageTween.value : 1;
          glowCurve((x) => evaluate(stageParams(sp, k, t), x), colorF(), 3.5);
          plot.end();
          drawSide(x);
          if (stageTween.running) ctx.requestRender();
          return;
        }

        // eine Periode als Welle hervorheben (Fläche zwischen Graph und Mittellinie)
        if (p.period && p.info) {
          plot.fillBetween((x) => evaluate(sp, x), () => sp.d, c, c + per, { fill: colorPeriod(), alpha: ctx.theme.dark ? 0.16 : 0.1 });
        }
        plot.axes();

        if (p.compare) {
          const base = p.base === 'sin' ? Math.sin : Math.cos;
          plot.fn(base, { color: ctx.theme.muted, width: 1.5, dash: [6, 5] });
        }

        if (p.mode === 'match') {
          plot.fn((x) => evaluate(targetParams(), x), { color: ctx.theme.series[3]!, width: 9, alpha: 0.45 });
        }

        if (p.midline && p.info) {
          plot.hline(sp.d, { color: colorShift(), width: 1.2, dash: [4, 5], alpha: 0.8 });
          const peakX = c + firstPeakOffset(sp.base, sp.b);
          plot.segment([peakX, sp.d], [peakX, sp.d + sp.a], { color: colorAmp(), width: 2.5 });
          // Beschriftung nie auf der Kurve: zwischen Strecke und Kurve, wenn dort Platz ist,
          // sonst über dem Hochpunkt bzw. am Fuß der Strecke auf der freien Seite der Mittellinie
          const label = `|a| = ${fmt.num(Math.abs(sp.a), 1)}`;
          const g = surface.g;
          g.font = `600 13px ${ctx.theme.font}`;
          const tw = g.measureText(label).width;
          const up = sp.a >= 0;
          const style = { color: colorAmp(), align: 'left' as const, weight: '600' as const, size: 13 };
          const tipY = plot.py(sp.d + sp.a);
          if ((per / 6) * plot.scale.x - 14 >= tw + 8 && Math.abs(sp.a) * plot.scale.y > 26) {
            plot.text(peakX, sp.d + sp.a / 2, label, { ...style, baseline: 'middle', offset: [8, 0] });
          } else if (up && tipY - plot.rect.y > 30) {
            plot.text(peakX, sp.d + sp.a, label, { ...style, baseline: 'bottom', offset: [10, -8] });
          } else {
            plot.text(peakX, sp.d, label, { ...style, baseline: up ? 'top' : 'bottom', offset: [6, up ? 6 : -6] });
          }
        }

        if (p.period && p.info) {
          const y = sp.d - Math.abs(sp.a) - 0.45;
          const color = colorPeriod();
          plot.segment([c, y], [c + per, y], { color, width: 2 });
          plot.segment([c, y - 0.15], [c, y + 0.15], { color, width: 2 });
          plot.segment([c + per, y - 0.15], [c + per, y + 0.15], { color, width: 2 });
          plot.vline(c + per, { color, width: 1, dash: [3, 5], alpha: 0.6 });
          const perPi = p.piAxis ? formatPiFraction(per) : null;
          const label = perPi ? `p = ${perPi}` : `p ≈ ${fmt.num(per)}`;
          plot.text(c + per / 2, y, label, { color, align: 'center', baseline: 'top', offset: [0, 6], weight: '600', size: 13 });
        }

        glowCurve((x) => evaluate(sp, x), colorF(), 3);

        if (p.info) {
          plot.point(c, sp.d, { color: colorShift(), radius: 5 });
          plot.point(c + firstPeakOffset(sp.base, sp.b), sp.d + sp.a, { color: colorAmp(), radius: 5 });
          plot.point(c + per, sp.d, { color: colorPeriod(), radius: 5, hollow: true });
        }
        // mitlaufende Ablesestelle zum Riesenrad
        const wheel = wheelShown();
        if (wheel) {
          const h = evaluate(sp, x);
          plot.segment([x, 0], [x, h], { color: colorShift(), width: 1.5, dash: [3, 3] });
          plot.point(x, h, { color: colorShift(), radius: 6 });
        }
        plot.end();
        drawSide(x);
        if (pop.running || (wheel && !prefersReducedMotion())) ctx.requestRender();
      },

      resetView: () => plot.resetView(),
      destroy: () => surface.destroy(),
    };
  },
});
