import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { equationText, type Axes, type View } from './common';
import {
  crossSeries,
  crossTime,
  expCurve,
  expWindow,
  finalValue,
  initialRate,
  instantRate,
  LAW_IDS,
  lawCurve,
  lawK,
  lawStart,
  lawWindow,
  LAWS,
  meanRate,
  niceCeil,
  ordersFromRuns,
  initialRuns,
  PLOTS,
  sampleAt,
  variant,
  type ExpId,
  type ExpSample,
  type ExpSetup,
  type Factor,
  type Grain,
  type LawId,
  type LawSample,
  type Localized,
  type PlotKind,
} from './model';
import { Reactor, scenarioOptions, SCENARIOS, type Scenario } from './particles';
import { drawExperiment } from './scene-experiment';
import { drawLaw } from './scene-law';
import { drawParticles } from './scene-particles';
import { drawQuiz } from './scene-quiz';
import { drawRate, rateText } from './scene-rate';
import { STRINGS } from './strings';
import { checkTask, makeTask, type RgTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'versuch' | 'rate' | 'teilchen' | 'gesetz' | 'ueben';

/** Dauer eines Versuchsablaufs im Zeitraffer (s) */
const RUN_TIME = 8;
/** Länge der Zeitachse im Teilchenkasten (s) */
const PART_T = 20;
const PART_DT = 1 / 60;

/**
 * Reaktionsgeschwindigkeit auf drei Ebenen: Schulversuche mit Kolbenprober,
 * Waage und Kreuz (Stoff), Teilchen-Zoom und Teilchenkasten mit Stößen
 * (Teilchen), Messkurven, Sekante/Tangente und Geschwindigkeitsgesetz
 * (Symbol); dazu 14 Aufgaben.
 */
export default defineSimulation({
  id: 'reaktionsgeschwindigkeit',
  images: {
    balance: 'digitalwaage.webp',
    stopwatch: 'stoppuhr.webp',
    syringe: 'kolbenprober.webp',
    bench: 'labortisch.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen',
  layout: { aspect: 1.65, aspectNarrow: 0.42 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch: Geschwindigkeit messen', 'Experiment: measuring the rate') },
        { value: 'rate', label: L('Mittlere und momentane Geschwindigkeit', 'Mean and instantaneous rate') },
        { value: 'teilchen', label: L('Teilchen: Warum wirken die Faktoren?', 'Particles: why do the factors work?') },
        { value: 'gesetz', label: L('Geschwindigkeitsgesetz und Ordnung', 'Rate law and order') },
        { value: 'ueben', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks') },
      ],
      default: 'versuch',
      display: 'menu',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      display: 'buttons',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'mg', label: L('Magnesium + Salzsäure (Gasvolumen)', 'Magnesium + hydrochloric acid (gas volume)') },
        { value: 'marmor', label: L('Marmor + Salzsäure (Waage)', 'Marble + hydrochloric acid (balance)') },
        { value: 'thio', label: L('Thiosulfat + Salzsäure (Kreuz)', 'Thiosulfate + hydrochloric acid (cross)') },
      ],
      default: 'mg',
      display: 'menu',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'c', type: 'number', label: L('c(Salzsäure)', 'c(hydrochloric acid)'), min: 0.25, max: 2, step: 0.25, default: 1, unit: 'mol/L', visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio' },
    { key: 'ct', type: 'number', label: L('c(Thiosulfat)', 'c(thiosulfate)'), min: 0.03, max: 0.15, step: 0.03, default: 0.15, unit: 'mol/L', visibleIf: (v) => v.mode === 'versuch' && v.rx === 'thio' && v.ser === 'T' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 10, max: 60, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'versuch' && !(v.rx === 'thio' && v.ser === 'T') },
    {
      key: 'zer',
      type: 'choice',
      label: L('Zerteilungsgrad', 'Particle size'),
      options: [
        { value: 'grob', label: L('grob (Band, Stücke)', 'coarse (ribbon, chips)') },
        { value: 'mittel', label: L('mittel (Späne, Körner)', 'medium (turnings, granules)') },
        { value: 'fein', label: L('fein (Pulver)', 'fine (powder)') },
      ],
      default: 'grob',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio',
    },
    { key: 'm', type: 'number', label: L('Masse Magnesium', 'Mass of magnesium'), min: 0.02, max: 0.08, step: 0.01, default: 0.05, unit: 'g', visibleIf: (v) => v.mode === 'versuch' && v.rx === 'mg' },
    {
      key: 'vary',
      type: 'choice',
      label: L('Vergleichsversuch B: geändert wird …', 'Comparison B: what changes …'),
      options: [
        { value: 'none', label: L('kein Vergleich', 'no comparison') },
        { value: 'c', label: L('die Konzentration', 'the concentration') },
        { value: 'T', label: L('die Temperatur', 'the temperature') },
        { value: 'grain', label: L('der Zerteilungsgrad', 'the particle size') },
      ],
      default: 'none',
      display: 'menu',
      visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio',
    },
    { key: 'c2', type: 'number', label: L('B: c(Salzsäure)', 'B: c(hydrochloric acid)'), min: 0.25, max: 2, step: 0.25, default: 2, unit: 'mol/L', visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio' && v.vary === 'c' },
    { key: 'T2', type: 'number', label: L('B: Temperatur', 'B: temperature'), min: 10, max: 60, step: 5, default: 30, unit: '°C', visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio' && v.vary === 'T' },
    {
      key: 'zer2',
      type: 'choice',
      label: L('B: Zerteilungsgrad', 'B: particle size'),
      options: [
        { value: 'grob', label: L('grob', 'coarse') },
        { value: 'mittel', label: L('mittel', 'medium') },
        { value: 'fein', label: L('fein', 'fine') },
      ],
      default: 'fein',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch' && v.rx !== 'thio' && v.vary === 'grain',
    },
    {
      key: 'ser',
      type: 'choice',
      label: L('Messreihe', 'Series'),
      options: [
        { value: 'c', label: L('Konzentration ändern', 'vary concentration') },
        { value: 'T', label: L('Temperatur ändern', 'vary temperature') },
      ],
      default: 'c',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'versuch' && v.rx === 'thio',
    },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: 3600, step: 1, default: 3600, unit: 's', visibleIf: (v) => v.mode === 'versuch' },
    {
      key: 'rr',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'n2o5', label: L('2 N₂O₅ → 4 NO₂ + O₂', '2 N₂O₅ → 4 NO₂ + O₂') },
        { value: 'ester', label: L('Esterverseifung', 'Ester saponification') },
        { value: 'no2', label: L('2 NO₂ → 2 NO + O₂', '2 NO₂ → 2 NO + O₂') },
      ],
      default: 'n2o5',
      display: 'menu',
      visibleIf: (v) => v.mode === 'rate',
    },
    {
      key: 'how',
      type: 'choice',
      label: L('Geschwindigkeit', 'Rate'),
      options: [
        { value: 'mittel', label: L('mittlere (Sekante)', 'mean (secant)') },
        { value: 'moment', label: L('momentane (Tangente)', 'instantaneous (tangent)') },
      ],
      default: 'mittel',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'rate',
    },
    { key: 't1', type: 'number', label: L('Zeitpunkt t₁', 'Time t₁'), min: 0, max: 100, step: 0.5, default: 0, unit: 'min', visibleIf: (v) => v.mode === 'rate' },
    { key: 't2', type: 'number', label: L('Zeitpunkt t₂', 'Time t₂'), min: 0, max: 100, step: 0.5, default: 10, unit: 'min', visibleIf: (v) => v.mode === 'rate' && v.how === 'mittel' },
    { key: 'bez', type: 'number', label: L('Bezugsstoff', 'Reference species'), min: 0, max: 3, step: 1, default: 0, visibleIf: () => false },
    {
      key: 'sc',
      type: 'choice',
      label: L('Rechts geändert', 'Changed on the right'),
      options: [
        { value: 'konz', label: L('doppelte Konzentration von A', 'twice the concentration of A') },
        { value: 'temp', label: L('höhere Temperatur', 'higher temperature') },
        { value: 'zerteil', label: L('Feststoff fein zerteilt', 'solid finely divided') },
      ],
      default: 'temp',
      display: 'menu',
      visibleIf: (v) => v.mode === 'teilchen',
    },
    {
      key: 'gr',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'ester', label: L('Esterverseifung', 'Ester saponification') },
        { value: 'n2o5', label: L('Zerfall von N₂O₅', 'Decomposition of N₂O₅') },
        { value: 'no2', label: L('Zerfall von NO₂', 'Decomposition of NO₂') },
        { value: 'tbucl', label: L('Hydrolyse von tert-Butylchlorid', 'Hydrolysis of tert-butyl chloride') },
        { value: 'nh3', label: L('NH₃ an heißem Wolfram', 'NH₃ on hot tungsten') },
      ],
      default: 'ester',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gesetz',
    },
    { key: 'gs', type: 'number', label: L('Startkonzentration (Vielfaches)', 'Starting concentration (multiple)'), min: 0.5, max: 2, step: 0.5, default: 1, unit: '×', visibleIf: (v) => v.mode === 'gesetz' },
    { key: 'dT', type: 'number', label: L('Temperaturänderung ΔT', 'Temperature change ΔT'), min: -20, max: 30, step: 5, default: 0, unit: 'K', visibleIf: (v) => v.mode === 'gesetz' },
    {
      key: 'plot',
      type: 'choice',
      label: L('Auftragung', 'Plot'),
      options: [
        { value: 'c', label: L('c gegen t', 'c against t') },
        { value: 'ln', label: L('ln c gegen t', 'ln c against t') },
        { value: 'inv', label: L('1/c gegen t', '1/c against t') },
      ],
      default: 'c',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'gesetz',
    },
    { key: 'show', type: 'boolean', label: L('Ordnungen aufdecken', 'Reveal the orders'), default: false, visibleIf: (v) => v.mode === 'gesetz' },
    { key: 'hl', type: 'boolean', label: L('Halbwertszeiten markieren', 'Mark half-lives'), default: true, visibleIf: (v) => v.mode === 'gesetz' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Starte den Versuch und beobachte die Messkurve. Schalte einen Vergleichsversuch zu: Was ändert sich, was bleibt gleich?', 'Start the experiment and watch the curve. Add a comparison experiment: what changes, what stays the same?')
      : v.mode === 'rate'
        ? L('Ziehe t₁ und t₂ im Diagramm. Wie ändert sich die Steigung im Lauf der Reaktion?', 'Drag t₁ and t₂ in the graph. How does the slope change as the reaction goes on?')
        : v.mode === 'teilchen'
          ? L('Starte beide Kästen. Zähle Stöße und wirksame Stöße: Welcher Kasten bildet schneller Produkt?', 'Start both boxes. Count collisions and effective collisions: which box forms product faster?')
          : v.mode === 'gesetz'
            ? L('Vergleiche die Versuche paarweise: Wie ändert sich v₀, wenn sich eine Konzentration verdoppelt?', 'Compare the runs in pairs: how does v₀ change when one concentration doubles?')
            : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'run', label: L('Versuch starten', 'Start experiment'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'zero', label: L('Zurück auf t = 0', 'Back to t = 0'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'prun', label: L('Start / Pause', 'Start / pause'), primary: true, visibleIf: (v) => v.mode === 'teilchen' },
    { id: 'pnew', label: L('Neu füllen', 'Refill'), visibleIf: (v) => v.mode === 'teilchen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'mg', label: L('Magnesium in Salzsäure: Gasvolumen über der Zeit', 'Magnesium in hydrochloric acid: gas volume over time'), values: { mode: 'versuch', rx: 'mg', c: 1, T: 20, zer: 'grob', m: 0.05, vary: 'none', vt: 3600 } },
    { id: 'endvolumen', label: L('Doppelte Konzentration: gleiches Endvolumen', 'Double concentration: same final volume'), values: { mode: 'versuch', rx: 'mg', c: 1, T: 20, zer: 'grob', m: 0.05, vary: 'c', c2: 2, vt: 3600 } },
    { id: 'pulver', label: L('Marmor: Stücke gegen Pulver', 'Marble: chips against powder'), values: { mode: 'versuch', rx: 'marmor', c: 1, T: 20, zer: 'grob', vary: 'grain', zer2: 'fein', vt: 3600 } },
    { id: 'rgt', label: L('Marmor: 20 °C gegen 30 °C (RGT-Regel)', 'Marble: 20 °C against 30 °C (10-degree rule)'), values: { mode: 'versuch', rx: 'marmor', c: 1, T: 20, zer: 'grob', vary: 'T', T2: 30, vt: 3600 } },
    { id: 'kreuz-c', label: L('Kreuz-Versuch: Messreihe zur Konzentration', 'Cross experiment: series for concentration'), values: { mode: 'versuch', rx: 'thio', ser: 'c', T: 20, vt: 3600 } },
    { id: 'kreuz-t', label: L('Kreuz-Versuch: Messreihe zur Temperatur', 'Cross experiment: series for temperature'), values: { mode: 'versuch', rx: 'thio', ser: 'T', ct: 0.15, vt: 3600 } },
    { id: 'mittel', label: L('Mittlere Geschwindigkeit in den ersten 10 Minuten', 'Mean rate in the first 10 minutes'), values: { mode: 'rate', rr: 'n2o5', how: 'mittel', t1: 0, t2: 10, bez: 0 } },
    { id: 'moment', label: L('Momentane Geschwindigkeit später in der Reaktion', 'Instantaneous rate later in the reaction'), values: { mode: 'rate', rr: 'n2o5', how: 'moment', t1: 30, bez: 0 } },
    { id: 'bezug', label: L('Geschwindigkeit bezogen auf NO₂ und O₂', 'Rate with respect to NO₂ and O₂'), values: { mode: 'rate', rr: 'n2o5', how: 'mittel', t1: 0, t2: 10, bez: 1, lvl: 'vertieft' } },
    { id: 'p-konz', label: L('Teilchen: doppelte Konzentration', 'Particles: double concentration'), values: { mode: 'teilchen', sc: 'konz' } },
    { id: 'p-temp', label: L('Teilchen: höhere Temperatur', 'Particles: higher temperature'), values: { mode: 'teilchen', sc: 'temp' } },
    { id: 'p-zer', label: L('Teilchen: zerteilter Feststoff', 'Particles: finely divided solid'), values: { mode: 'teilchen', sc: 'zerteil' } },
    { id: 'anfang', label: L('Anfangsgeschwindigkeitsmethode: Esterverseifung', 'Method of initial rates: ester saponification'), values: { mode: 'gesetz', gr: 'ester', gs: 1, dT: 0, plot: 'inv', show: false, lvl: 'vertieft' } },
    { id: 'tbucl', label: L('Ordnung 0 bezüglich OH⁻: tert-Butylchlorid', 'Zero order in OH⁻: tert-butyl chloride'), values: { mode: 'gesetz', gr: 'tbucl', gs: 1, dT: 0, plot: 'ln', show: true, lvl: 'vertieft' } },
    { id: 'ln', label: L('ln c gegen t: 1. Ordnung (N₂O₅)', 'ln c against t: first order (N₂O₅)'), values: { mode: 'gesetz', gr: 'n2o5', gs: 1, dT: 0, plot: 'ln', show: false, hl: true } },
    { id: 'inv', label: L('1/c gegen t: 2. Ordnung (NO₂)', '1/c against t: second order (NO₂)'), values: { mode: 'gesetz', gr: 'no2', gs: 1, dT: 0, plot: 'inv', show: false } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasV'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    // Ziehen von t₁/t₂ im Diagramm der Ansicht „Geschwindigkeit“
    let rateAxes: Axes | null = null;
    let drag: 't1' | 't2' | null = null;
    const inPlot = (px: number, py: number) => {
      const a = rateAxes;
      if (!a || p.mode !== 'rate') return false;
      const x = px / scale;
      const y = py / scale;
      return x >= a.left - 12 && x <= a.right + 12 && y >= a.top - 12 && y <= a.bottom + 12;
    };
    const dragTo = (px: number) => {
      if (!rateAxes || !drag) return;
      const t = Math.max(0, Math.min(rateWindow(), rateAxes.invX(px / scale)));
      ctx.set({ [drag]: Math.round(t * 2) / 2 });
    };
    surface.addTarget({
      contains: (px, py) => inPlot(px, py),
      pointerDown: (e) => {
        if (!inPlot(e.px, e.py) || !rateAxes) return false;
        const x = e.px / scale;
        if (p.how === 'mittel') {
          const d1 = Math.abs(x - rateAxes.X(Math.min(p.t1, rateWindow())));
          const d2 = Math.abs(x - rateAxes.X(Math.min(p.t2, rateWindow())));
          drag = d1 <= d2 ? 't1' : 't2';
        } else drag = 't1';
        dragTo(e.px);
        return true;
      },
      pointerMove: (e) => dragTo(e.px),
      pointerUp: () => {
        drag = null;
        ctx.requestRender();
      },
      hover: (e) => surface.setCursor(e && inPlot(e.px, e.py) ? 'ew-resize' : ''),
      wheel: () => false,
    });

    // Versuch
    let running = false;
    let runT = 0;
    let curveA: ExpSample[] = [];
    let curveB: ExpSample[] | null = null;
    let window = 60;
    // Geschwindigkeit
    let rateCurve: LawSample[] = [];
    // Teilchen
    let left: Reactor;
    let right: Reactor;
    let partRunning = false;
    let partAcc = 0;
    let seed = 7;
    // Gesetz
    let lawCurveNow: LawSample[] = [];
    // Üben
    let task: RgTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    // Aufgabenmodus: berechnete Zahlen erst nach dem Aufdecken
    const numbers = () => !simple() && p.nums && !ctx.hidden;
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const expId = (): ExpId => (['mg', 'marmor', 'thio'].includes(p.rx) ? (p.rx as ExpId) : 'mg');
    const setupA = (): ExpSetup => ({ exp: expId(), c: expId() === 'thio' ? p.ct : p.c, T: p.T, grain: p.zer as Grain, m: p.m });
    const setupB = (): ExpSetup | null => (expId() === 'thio' ? null : variant(setupA(), p.vary as Factor, { c: p.c2, T: p.T2, grain: p.zer2 as Grain }));
    const series = () => crossSeries(p.ser === 'T' ? 'T' : 'c', p.ct, p.T);
    const rebuildExp = () => {
      const a = setupA();
      const b = setupB();
      if (a.exp === 'thio') {
        window = niceCeil(Math.max(...series().map((s) => s.t)) * 1.15);
        curveA = [];
        curveB = null;
        return;
      }
      window = Math.max(expWindow(a), b ? expWindow(b) : 0);
      curveA = expCurve(a, window);
      curveB = b ? expCurve(b, window) : null;
    };
    const shownT = () => (running ? runT : Math.min(p.vt, window));

    const law = () => LAWS[(LAW_IDS as readonly string[]).includes(p.gr) ? (p.gr as LawId) : 'ester'];
    const rateRx = () => LAWS[['n2o5', 'ester', 'no2'].includes(p.rr) ? (p.rr as LawId) : 'n2o5'];
    const rateWindow = () => lawWindow(rateRx(), rateRx().c0);
    const rebuildRate = () => {
      const rx = rateRx();
      rateCurve = lawCurve(rx, lawStart(rx), rateWindow());
    };
    const ref = () => Math.max(0, Math.min(rateRx().species.length - 1, Math.round(p.bez)));
    const lawState = () => {
      const rx = law();
      const k = lawK(rx, p.dT);
      const c0 = rx.c0 * p.gs;
      return { rx, k, c0, window: lawWindow(rx, c0, k) };
    };
    const rebuildLaw = () => {
      const s = lawState();
      lawCurveNow = lawCurve(s.rx, lawStart(s.rx, s.c0), s.window, 300, s.k);
    };
    const scenario = (): Scenario => (SCENARIOS.includes(p.sc as Scenario) ? (p.sc as Scenario) : 'temp');
    const rebuildParticles = () => {
      const [a, b] = scenarioOptions(scenario(), seed);
      left = new Reactor(a);
      right = new Reactor(b);
      partAcc = 0;
      partRunning = false;
    };
    rebuildParticles();

    function tap(id: string): void {
      if (id.startsWith('ref-')) {
        ctx.set({ bez: Number(id.slice(4)) });
        return;
      } else if (id.startsWith('plot-')) {
        const k = id.slice(5);
        if ((PLOTS as readonly string[]).includes(k)) ctx.set({ plot: k as PlotKind });
        return;
      } else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      updateReadouts();
      ctx.requestRender();
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const l = ctx.lang;
      let key = '–';
      const mode = p.mode as Mode;
      if (mode === 'versuch') {
        const a = setupA();
        const t = shownT();
        if (a.exp === 'thio') {
          const s = series();
          const first = s[s.length - 1]!;
          ctx.readout('info', tr('rdCross', { t: fmt.num(t, 0), n: s.filter((x) => t >= x.t).length, m: s.length }));
          key = tr('rdCrossKey', { c: fmt.num(first.c, 2), T: fmt.num(first.T, 0), s: fmt.num(crossTime(first.c, first.T), 1) });
        } else {
          const x = sampleAt(curveA, t, (q) => q.x);
          const unit = a.exp === 'mg' ? 'mL' : 'g';
          ctx.readout('info', tr('rdExp', { x: fmt.num(x, a.exp === 'mg' ? 1 : 3), u: unit, t: fmt.num(t, 0), f: ctx.hidden ? '?' : fmt.num(finalValue(a), a.exp === 'mg' ? 1 : 3) }));
          key = tr('rdInit', { v: fmt.num(initialRate(a), a.exp === 'mg' ? 2 : 4), u: a.exp === 'mg' ? 'mL/s' : 'g/s' });
        }
      } else if (mode === 'rate') {
        const rx = rateRx();
        const i = ref();
        const w = rateWindow();
        const t1 = Math.min(p.t1, w);
        const t2 = Math.min(p.t2, w);
        const r = p.how === 'mittel' ? meanRate(rateCurve, i, t1, t2) : instantRate(rx, rateCurve, i, t1);
        const f = equationText(rx.species[i]!.f);
        const shown = ctx.hidden ? '?' : rateText(fmt, Math.abs(r));
        ctx.readout('info', p.how === 'mittel' ? tr('rdMean', { f, v: shown, a: fmt.num(t1, 1), b: fmt.num(t2, 1) }) : tr('rdInst', { f, v: shown, a: fmt.num(t1, 1) }));
        key = tr('rdReaction', { v: rateText(fmt, r / rx.species[i]!.nu) });
      } else if (mode === 'teilchen') {
        ctx.readout('info', tr('rdPart', { a: left.effective, b: right.effective, t: fmt.num(left.time, 1) }));
        key = tr('rdPartKey', { a: left.collisions, b: right.collisions });
      } else if (mode === 'gesetz') {
        const s = lawState();
        ctx.readout('info', `${s.rx.name[l]} · k = ${ctx.hidden ? '?' : fmt.num(s.k, 4)}`);
        const orders = ordersFromRuns(initialRuns(s.rx, s.c0, s.k)).map((o) => fmt.num(Math.round(o), 0));
        key = tr('rdOrders', { o: orders.join(' / ') });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { versuch: 'canvasV', rate: 'canvasR', teilchen: 'canvasP', gesetz: 'canvasG', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasV';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      hiddenChange: () => updateReadouts(),
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || ['rx', 'c', 'ct', 'T', 'zer', 'm', 'vary', 'c2', 'T2', 'zer2', 'ser'].some((k) => changed.has(k))) {
          rebuildExp();
          if (!fresh) running = false;
        }
        if (changed.has('vt') && !fresh) running = false;
        if (fresh || changed.has('rr')) {
          rebuildRate();
          if (changed.has('rr') && source === 'input' && p.bez !== 0) {
            ctx.set({ bez: 0 });
            return;
          }
        }
        if (fresh || ['gr', 'gs', 'dT'].some((k) => changed.has(k))) rebuildLaw();
        if (changed.has('sc') && !fresh) rebuildParticles();
        if (fresh) rebuildParticles();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'run') {
          running = !still();
          runT = 0;
          if (still()) {
            if (p.vt !== window) {
              ctx.set({ vt: Math.round(window) });
              return;
            }
          }
          play();
        } else if (id === 'zero') {
          running = false;
          if (p.vt !== 0) {
            ctx.set({ vt: 0 });
            return;
          }
        } else if (id === 'prun') {
          partRunning = !partRunning;
          if (left.time >= PART_T) {
            seed += 2;
            rebuildParticles();
            partRunning = true;
          }
          if (partRunning) play();
        } else if (id === 'pnew') {
          seed += 2;
          rebuildParticles();
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        let busy = false;
        if (p.mode === 'versuch') {
          if (running) {
            runT = Math.min(window, runT + (h * window) / RUN_TIME);
            if (runT >= window) {
              running = false;
              if (p.vt !== Math.round(window)) ctx.set({ vt: Math.round(window) });
            }
          }
          busy = running;
        } else if (p.mode === 'teilchen') {
          if (partRunning) {
            partAcc += h;
            while (partAcc >= PART_DT) {
              left.step(PART_DT);
              right.step(PART_DT);
              partAcc -= PART_DT;
            }
            if (left.time >= PART_T) partRunning = false;
          }
          busy = partRunning;
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          dpr: surface.dpr * k,
        };
        rateAxes = null;
        switch (p.mode as Mode) {
          case 'versuch':
            drawExperiment(v, r, { a: setupA(), b: setupB(), curveA, curveB, window, t: shownT(), running, factor: p.vary as Factor, series: p.ser === 'T' ? 'T' : 'c', seriesPts: series(), numbers: numbers(), simple: simple(), hide: ctx.hidden });
            break;
          case 'rate': {
            const w = rateWindow();
            rateAxes = drawRate(v, r, { rx: rateRx(), curve: rateCurve, window: w, t1: Math.min(p.t1, w), t2: Math.min(p.t2, w), how: p.how === 'moment' ? 'moment' : 'mittel', ref: ref(), numbers: numbers(), simple: simple(), drag });
            break;
          }
          case 'teilchen':
            drawParticles(v, r, { sc: scenario(), left, right, tMax: PART_T, numbers: numbers(), simple: simple() });
            break;
          case 'gesetz': {
            const s = lawState();
            drawLaw(v, r, { rx: s.rx, c0: s.c0, k: s.k, dT: p.dT, curve: lawCurveNow, window: s.window, plot: (PLOTS as readonly string[]).includes(p.plot) ? (p.plot as PlotKind) : 'c', show: p.show, halfLife: p.hl && !ctx.hidden, numbers: numbers(), simple: simple() });
            break;
          }
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
            break;
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});

