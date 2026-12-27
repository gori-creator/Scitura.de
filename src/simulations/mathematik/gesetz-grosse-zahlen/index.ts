import {
  defineSimulation,
  Plot,
  prefersReducedMotion,
  seededRandom,
  Surface,
  TapTarget,
  TaskSheet,
  withAlpha,
  type KeyTarget,
  type Rect,
} from '../../../sim-core';
import {
  afterStreak,
  coinSeries,
  cumulativeHeads,
  drawOutcome,
  faceCounts,
  fakePair,
  funnelHalfWidth,
  gaps,
  insideFunnel,
  probabilities,
  runStats,
  secretDie,
  seriesRandom,
  sumWays,
  type ExperimentId,
  type Pair,
  type SecretDie,
  type Strength,
} from './model';
import { drawFair } from './scene-fair';
import { drawFake } from './scene-fake';
import { drawGap } from './scene-gap';
import { drawManyPanel } from './scene-many';
import { drawMemory } from './scene-memory';
import { drawFigure } from './scene-quiz';
import { drawSum } from './scene-sum';
import { drawBars, drawCounter, drawTable, PIECES, ROLL_MS, type Piece } from './scene-table';
import { SIM_STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { glue, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });
const MAX_HISTORY = 200_000;
/** Anzahl der gleichzeitigen Versuchsreihen („ganze Klasse“). */
const RUNS = 20;
const MAX_RUN_HISTORY = 20_000;
/** Blasse Vergleichsreihen in „Absolut oder relativ?“. */
const OTHER_SERIES = 12;
/** Platz für die Achsenbeschriftungen im Diagramm (Pixel). */
const CHART_PADDING = { left: 46, right: 18, top: 16, bottom: 24 };

type Mode = 'one' | 'many' | 'gap' | 'memory' | 'fake' | 'fair' | 'sum' | 'quiz';
type Values = Record<string, unknown>;
const inModes =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const THROWING: Mode[] = ['one', 'many', 'sum'];
/** Ansichten, in denen „Abspielen“ eine Reihe nach und nach aufdeckt. */
const REVEALING: Mode[] = ['gap', 'memory', 'fair'];

function layout(w: number, h: number, many: boolean): { obj: Rect; count: Rect; bars: Rect; chart: Rect } {
  if (w >= 700) {
    const lw = Math.min(370, Math.max(300, w * 0.37));
    const top = many ? h * 0.5 : h * 0.42;
    const count = many ? 0 : 92;
    return {
      obj: { x: 0, y: 0, w: lw, h: top },
      count: { x: 0, y: top, w: lw, h: count },
      bars: { x: 0, y: top + count, w: lw, h: h - top - count },
      chart: { x: lw, y: 0, w: w - lw, h },
    };
  }
  if (many) {
    const top = h * 0.4;
    return { obj: { x: 0, y: 0, w: w * 0.46, h: top }, count: { x: 0, y: 0, w: 0, h: 0 }, bars: { x: w * 0.46, y: 0, w: w * 0.54, h: top }, chart: { x: 0, y: top, w, h: h - top } };
  }
  const table = h * 0.28;
  const count = 76;
  const bars = Math.max(130, h * 0.22);
  return {
    obj: { x: 0, y: 0, w, h: table },
    count: { x: 0, y: table, w, h: count },
    bars: { x: 0, y: table + count, w, h: bars },
    chart: { x: 0, y: table + count + bars, w, h: h - table - count - bars },
  };
}

/**
 * Gesetz der großen Zahlen: Münze, Würfel oder Reißnagel oft werfen, 20 Reihen
 * gleichzeitig, absoluter gegen relativen Abstand, Gedächtnis der Münze, echte
 * gegen ausgedachte Folgen, fairer gegen gezinkten Würfel, Augensumme und Üben.
 */
export default defineSimulation({
  id: 'gesetz-grosse-zahlen',
  animated: true,
  animatedIf: (v) => [...THROWING, ...REVEALING].includes(v.mode as Mode),
  layout: { aspect: 1.6, aspectNarrow: 0.62, aspectPhone: 0.5 },
  groups: [
    { id: 'view', label: L('Anzeige', 'Display') },
    { id: 'anim', label: L('Automatisch werfen', 'Automatic throwing') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'one', label: L('Eine Versuchsreihe', 'One run') },
        { value: 'many', label: L('20 Versuchsreihen (ganze Klasse)', '20 runs (whole class)') },
        { value: 'gap', label: L('Absolut oder relativ?', 'Count or relative gap?') },
        { value: 'memory', label: L('Hat die Münze ein Gedächtnis?', 'Does the coin have a memory?') },
        { value: 'fake', label: L('Echt oder ausgedacht?', 'Real or made up?') },
        { value: 'fair', label: L('Fair oder gezinkt?', 'Fair or loaded?') },
        { value: 'sum', label: L('Augensumme', 'Sum of two dice') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'one',
      display: 'menu',
    },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '0', label: L('Anzahl und Schätzen', 'Counts and estimates') },
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '0',
      visibleIf: inModes('quiz'),
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('z. B. 100 oder 0,63', 'e.g. 100 or 0.63'), visibleIf: inModes('quiz') },
    {
      key: 'exp',
      type: 'choice',
      label: L('Zufallsexperiment', 'Random experiment'),
      options: [
        { value: 'coin', label: L('Münze', 'Coin') },
        { value: 'die', label: L('Würfel', 'Die') },
        { value: 'tack', label: L('Reißnagel', 'Drawing pin') },
      ],
      default: 'die',
      visibleIf: inModes('one', 'many'),
    },
    { key: 'face', type: 'number', label: L('Beobachtete Augenzahl', 'Observed number'), min: 1, max: 6, step: 1, default: 6, visibleIf: (v) => v.exp === 'die' && inModes('one', 'many')(v) },
    {
      key: 'pTack',
      type: 'number',
      label: L('Wahrscheinlichkeit für „Spitze oben“', 'Probability of “point up”'),
      help: L(
        'In Wirklichkeit unbekannt – sie hängt von der Form des Reißnagels ab. Hier zum Ausprobieren einstellbar.',
        'Unknown in reality – it depends on the shape of the pin. Adjustable here for exploring.',
      ),
      min: 0.05,
      max: 0.95,
      step: 0.05,
      default: 0.65,
      // Nur sichtbar, wenn p eingezeichnet wird – sonst verriete der Regler den Wert, der geschätzt werden soll
      visibleIf: (v) => v.exp === 'tack' && v.showP === true && inModes('one', 'many')(v),
    },
    { key: 'showP', type: 'boolean', group: 'view', label: L('Wahrscheinlichkeit p einzeichnen', 'Show probability p'), default: true, visibleIf: inModes('one', 'many') },
    { key: 'funnel', type: 'boolean', group: 'view', label: L('Trichter (95 % der Versuchsreihen)', 'Funnel (95 % of runs)'), default: true, visibleIf: (v) => v.showP === true && inModes('one', 'many')(v) },
    { key: 'logScale', type: 'boolean', group: 'view', label: L('Anzahl n logarithmisch', 'Logarithmic n axis'), default: true, visibleIf: inModes('one', 'many', 'quiz') },
    { key: 'speed', type: 'number', group: 'anim', label: L('Würfe pro Sekunde', 'Throws per second'), min: 1, max: 500, step: 1, default: 25, visibleIf: (v) => THROWING.includes(v.mode as Mode) },
    { key: 'g', type: 'number', label: L('Reihe Nr.', 'Series no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('gap', 'memory', 'fake', 'fair') },
    {
      key: 'gn',
      type: 'choice',
      label: L('Länge der Reihe', 'Length of the series'),
      options: [
        { value: '100', label: L('100', '100') },
        { value: '1000', label: L('1000', '1000') },
        { value: '10000', label: L('10.000', '10,000') },
        { value: '100000', label: L('100.000', '100,000') },
      ],
      default: '1000',
      visibleIf: inModes('gap'),
    },
    { key: 'st', type: 'number', label: L('Länge der Kopf-Serie', 'Length of the run of heads'), min: 2, max: 5, step: 1, default: 3, visibleIf: inModes('memory') },
    {
      key: 'mn',
      type: 'choice',
      label: L('Anzahl der Würfe', 'Number of tosses'),
      options: [
        { value: '200', label: L('200', '200') },
        { value: '2000', label: L('2000', '2000') },
        { value: '20000', label: L('20.000', '20,000') },
      ],
      default: '2000',
      visibleIf: inModes('memory'),
    },
    {
      key: 'mt',
      type: 'choice',
      label: L('Dein Tipp', 'Your guess'),
      options: [
        { value: 'x', label: L('noch keiner', 'none yet') },
        { value: 'k', label: L('eher Kopf', 'more heads') },
        { value: 'z', label: L('eher Zahl', 'more tails') },
        { value: 'g', label: L('gleich oft', 'equally') },
      ],
      default: 'x',
      display: 'menu',
      visibleIf: inModes('memory'),
    },
    {
      key: 'fg',
      type: 'choice',
      label: L('Echt geworfen ist …', 'Really tossed is …'),
      options: [
        { value: 'x', label: L('noch offen', 'open') },
        { value: 'a', label: L('Folge A', 'sequence A') },
        { value: 'b', label: L('Folge B', 'sequence B') },
      ],
      default: 'x',
      visibleIf: inModes('fake'),
    },
    {
      key: 'w',
      type: 'choice',
      label: L('Anzahl der Würfe', 'Number of throws'),
      options: [
        { value: '30', label: L('30', '30') },
        { value: '300', label: L('300', '300') },
        { value: '3000', label: L('3000', '3000') },
      ],
      default: '30',
      visibleIf: inModes('fair'),
    },
    {
      key: 'gz',
      type: 'choice',
      label: L('Falls gezinkt: wie stark?', 'If loaded: how much?'),
      options: [
        { value: 'l', label: L('leicht', 'slightly') },
        { value: 'm', label: L('mittel', 'medium') },
        { value: 's', label: L('stark', 'strongly') },
      ],
      default: 'm',
      visibleIf: inModes('fair'),
    },
    {
      key: 'uf',
      type: 'choice',
      label: L('Dein Urteil', 'Your verdict'),
      options: [
        { value: 'x', label: L('noch offen', 'open') },
        { value: 'f', label: L('fair', 'fair') },
        { value: 'z', label: L('gezinkt', 'loaded') },
      ],
      default: 'x',
      visibleIf: inModes('fair'),
    },
    { key: 'sm', type: 'number', label: L('Ausgewählte Augensumme', 'Selected sum'), min: 2, max: 12, step: 1, default: 7, visibleIf: inModes('sum') },
  ],
  actions: [
    { id: 'one', label: L('1-mal werfen', 'Throw once'), primary: true, visibleIf: inModes(...THROWING) },
    { id: 'ten', label: L('10-mal', '10 times'), visibleIf: inModes(...THROWING) },
    { id: 'hundred', label: L('100-mal', '100 times'), visibleIf: inModes(...THROWING) },
    { id: 'thousand', label: L('1000-mal', '1000 times'), visibleIf: inModes(...THROWING) },
    { id: 'reset', label: L('Neu beginnen', 'Start over'), visibleIf: inModes(...THROWING) },
    { id: 'newg', label: L('Neue Reihe', 'New series'), primary: true, visibleIf: inModes('gap', 'memory') },
    { id: 'newpair', label: L('Neues Paar', 'New pair'), primary: true, visibleIf: inModes('fake') },
    { id: 'newdie', label: L('Neuer Würfel', 'New die'), primary: true, visibleIf: inModes('fair') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inModes('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inModes('quiz') },
  ],
  images: {
    die: 'wuerfel.webp',
    dieTop: 'wuerfel-oben.webp',
    table: 'tischplatte.webp',
    coinHead: 'muenze-kopf.webp',
    coinTail: 'muenze-zahl.webp',
    tackUp: 'reissnagel-spitze-oben.webp',
    tackSide: 'reissnagel-seitenlage.webp',
  },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'spread', label: L('Relative Häufigkeiten der 20 Reihen', 'Relative frequencies of the 20 runs') },
    { key: 'n', label: L('Anzahl der Würfe', 'Number of throws') },
    { key: 'k', label: L('Absolute Häufigkeit', 'Absolute frequency') },
    { key: 'h', label: L('Relative Häufigkeit', 'Relative frequency') },
    { key: 'p', label: L('Wahrscheinlichkeit', 'Probability'), spoiler: true },
    { key: 'diff', label: L('Abweichung |h − p|', 'Deviation |h − p|') },
    { key: 'absDiff', label: L('Abweichung |k − n · p|', 'Deviation |k − n · p|') },
    { key: 'result', label: L('Auswertung', 'Result'), spoiler: true },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'memory':
        return L('Tipp: Tippe zuerst, dann wird ausgezählt.', 'Tip: Guess first, then the tosses are counted.');
      case 'fake':
        return L('Tipp: Achte auf lange Serien gleicher Ergebnisse.', 'Tip: Watch for long runs of equal results.');
      case 'fair':
        return L('Tipp: Vergleiche die Säulen mit der grauen Schwankung.', 'Tip: Compare the bars with the grey variation.');
      case 'sum':
        return L('Tipp: Tippe eine Summe an und zähle die Felder.', 'Tip: Tap a sum and count the cells.');
      case 'gap':
        return L('Tipp: „Abspielen“ deckt die Reihe nach und nach auf.', 'Tip: “Play” uncovers the series bit by bit.');
      default:
        return null;
    }
  },
  presets: [
    { id: 'die', label: L('Würfel: Sechs', 'Die: six'), values: {} },
    { id: 'coin', label: L('Münze: Zahl', 'Coin: tails'), values: { exp: 'coin' } },
    { id: 'tack', label: L('Reißnagel (p unbekannt)', 'Drawing pin (p unknown)'), values: { exp: 'tack', showP: false } },
    { id: 'linear', label: L('Lineare Achse', 'Linear axis'), values: { logScale: false } },
    { id: 'many', label: L('20 Versuchsreihen', '20 runs'), values: { mode: 'many', exp: 'coin' } },
    { id: 'gap', label: L('Absolut oder relativ?', 'Count or relative gap?'), values: { mode: 'gap' } },
    { id: 'gaplong', label: L('100.000 Münzwürfe', '100,000 coin tosses'), values: { mode: 'gap', gn: '100000', g: 4 } },
    { id: 'memory', label: L('Gedächtnis: nach 3-mal Kopf', 'Memory: after 3 heads'), values: { mode: 'memory' } },
    { id: 'memory5', label: L('Gedächtnis: nach 5-mal Kopf', 'Memory: after 5 heads'), values: { mode: 'memory', st: 5, mn: '20000' } },
    { id: 'fake', label: L('Echt oder ausgedacht?', 'Real or made up?'), values: { mode: 'fake' } },
    { id: 'fair', label: L('Fair oder gezinkt?', 'Fair or loaded?'), values: { mode: 'fair' } },
    { id: 'fairweak', label: L('Leicht gezinkt? 3000 Würfe', 'Slightly loaded? 3000 throws'), values: { mode: 'fair', g: 2, gz: 'l', w: '3000' } },
    { id: 'sum', label: L('Augensumme', 'Sum of two dice'), values: { mode: 'sum' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'quiz', q: 1, ans: '' } },
    { id: 'quiz1', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1, ans: '' } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { mode: 'quiz', nv: '2', q: 1, ans: '' } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(780, 540);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const mode = () => p.mode as Mode;
    const random = seededRandom((Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0);
    const showP = () => p.showP && !ctx.isHidden('p');

    const plot = new Plot(surface, {
      x: [-0.15, 2.15],
      y: [-0.06, 1.06],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => {
        if (p.mode !== 'one' && p.mode !== 'many') return { x: -10, y: -10, w: 1, h: 1 };
        const r = layout(w, h, p.mode === 'many').chart;
        return { x: r.x + 8, y: r.y + 8, w: Math.max(1, r.w - 16), h: Math.max(1, r.h - 16) };
      },
      xAxis: { label: 'n' },
      yAxis: { label: 'h' },
    });

    /* ---------- eine bzw. 20 Versuchsreihen ---------- */
    let n = 0;
    let k = 0;
    let counts: number[] = [];
    let history: number[] = [];
    let pieces: Piece[] = [];
    let carry = 0;
    let xMax = 2;
    let runK: number[] = [];
    let runHist: number[][] = [];
    /* ---------- Augensumme ---------- */
    let sumCounts: number[] = [];
    let sumN = 0;
    let sumLast: [number, number] | null = null;
    /* ---------- feste Reihen (Nr. g) ---------- */
    let gapMain: Int32Array = new Int32Array(0);
    let gapOthers: Int32Array[] = [];
    let memory: Uint8Array = new Uint8Array(0);
    let pair: Pair = fakePair(1);
    let die: SecretDie = secretDie(1, 'm');
    let shown = 0;
    let ended = false;
    /* ---------- Üben ---------- */
    let task: Task = makeTask(1, 0);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    let counted = false;
    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';

    const sheet = new TaskSheet(ctx, surface, (i) => {
      ctx.set({ ans: String(i + 1) });
      if (verdict && !verdict.ok) verdict = null;
      updateReadouts();
      ctx.requestRender();
    });

    const experiment = () => p.exp as ExperimentId;
    const probs = () => probabilities(experiment(), p.pTack);
    const eventIndex = () => (experiment() === 'coin' ? 1 : experiment() === 'die' ? p.face - 1 : 0);
    const eventProb = () => probs()[eventIndex()]!;
    const outcomeLabels = (): string[] =>
      experiment() === 'coin' ? [ctx.t('head'), ctx.t('tail')] : experiment() === 'die' ? ['1', '2', '3', '4', '5', '6'] : [ctx.t('up'), ctx.t('side')];
    const eventName = () => (experiment() === 'die' ? `${ctx.t('sixPrefix')} ${p.face}` : outcomeLabels()[eventIndex()]!);
    const toX = (count: number) => (p.logScale ? Math.log10(count) : count);
    const total = (): number => (mode() === 'gap' ? Number(p.gn) : mode() === 'memory' ? Number(p.mn) : mode() === 'fair' ? Number(p.w) : 0);

    function reset(): void {
      n = 0;
      k = 0;
      counts = probs().map(() => 0);
      history = [];
      pieces = [];
      carry = 0;
      runK = Array.from({ length: RUNS }, () => 0);
      runHist = Array.from({ length: RUNS }, () => []);
      fitRange(true);
    }

    function resetSum(count: number): void {
      sumCounts = Array.from({ length: 11 }, () => 0);
      sumN = 0;
      sumLast = null;
      if (count) throwSum(count, seriesRandom(1, 9));
    }

    function throwSum(count: number, rnd: () => number): void {
      for (let i = 0; i < count; i++) {
        const a = 1 + Math.floor(rnd() * 6);
        const b = 1 + Math.floor(rnd() * 6);
        sumCounts[a + b - 2]!++;
        sumN++;
        sumLast = [a, b];
      }
    }

    function makeSeries(): void {
      if (mode() === 'gap') {
        const len = Number(p.gn);
        gapMain = cumulativeHeads(coinSeries(len, seriesRandom(p.g, 1)));
        gapOthers = Array.from({ length: OTHER_SERIES }, (_, i) => cumulativeHeads(coinSeries(len, seriesRandom(p.g * 31 + i, 2))));
      } else if (mode() === 'memory') memory = coinSeries(Number(p.mn), seriesRandom(p.g, 4));
      else if (mode() === 'fake') pair = fakePair(p.g);
      else if (mode() === 'fair') die = secretDie(p.g, p.gz as Strength);
      shown = total();
      ended = false;
      carry = 0;
    }

    function fitRange(force = false): void {
      if (mode() !== 'one' && mode() !== 'many') return;
      const target = p.logScale ? Math.max(2, Math.ceil(Math.log10(Math.max(n, 1)) + 0.01)) : Math.max(20, niceCeil(n * 1.1));
      if (!force && target <= xMax) return;
      xMax = target;
      plot.setRangePadded([0, xMax], [0, 1], CHART_PADDING);
      plot.setAxes({
        x: p.logScale ? { label: 'n', minStep: 1, format: (v) => fmt.num(10 ** v, 0) } : { label: 'n' },
      });
    }

    function niceCeil(value: number): number {
      const base = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
      for (const m of [1, 2, 5, 10]) if (m * base >= value) return m * base;
      return 10 * base;
    }

    /** Die letzten Würfe auf den Tisch legen (höchstens `PIECES`). */
    function addPiece(outcome: number, delay: number): void {
      pieces.push({ outcome, nr: n, born: performance.now() + delay });
      if (pieces.length > PIECES) pieces.shift();
    }

    function throwMany(count: number, animate: boolean): void {
      if (mode() === 'sum') {
        throwSum(count, random);
        return;
      }
      if (mode() === 'many') {
        const pv = eventProb();
        for (let i = 0; i < count; i++) {
          n++;
          for (let r = 0; r < RUNS; r++) {
            if (random() < pv) runK[r]!++;
            if (runHist[r]!.length < MAX_RUN_HISTORY) runHist[r]!.push(runK[r]! / n);
          }
        }
        fitRange();
        return;
      }
      const pr = probs();
      const ev = eventIndex();
      for (let i = 0; i < count; i++) {
        const outcome = drawOutcome(pr, random);
        counts[outcome] = (counts[outcome] ?? 0) + 1;
        n++;
        if (outcome === ev) k++;
        if (history.length < MAX_HISTORY) history.push(k / n);
        const fromEnd = count - 1 - i;
        if (fromEnd < PIECES) addPiece(outcome, animate ? Math.max(0, Math.min(count, PIECES) - 1 - fromEnd) * 60 : -ROLL_MS);
      }
      fitRange();
    }

    /** „=“, wenn der Wert mit `places` Nachkommastellen genau dargestellt wird (z. B. 17/100 = 0,17), sonst „≈“. */
    function eq(value: number, places: number): string {
      const scaled = value * 10 ** places;
      return Math.abs(scaled - Math.round(scaled)) < 1e-6 ? '=' : '≈';
    }

    function feedback(): string {
      if (!verdict) return ctx.t('emptyMsg');
      if (verdict.got === null) return ctx.t('wait');
      if (verdict.ok) return `${say('Richtig!', 'Correct!')} ${task.solution[lang]}`;
      return tries >= 2 ? `${say('Noch nicht.', 'Not yet.')} ${task.solution[lang]}` : say('Noch nicht. Schau dir die Angaben noch einmal an.', 'Not yet. Look at the figures again.');
    }

    function memoryText(): string {
      if (p.mt === 'x') return say('Erst tippen, dann wird ausgezählt.', 'Guess first, then count.');
      const s = afterStreak(memory, p.st, shown);
      const m = s.positions.length;
      const share = m ? ` (${fmt.num((s.heads / m) * 100, 1)} %)` : '';
      return say(`Nach ${p.st}-mal Kopf: ${fmt.num(m, 0)} Stellen, Kopf ${fmt.num(s.heads, 0)}${share}, Zahl ${fmt.num(s.tails, 0)}`, `After ${p.st} heads: ${fmt.num(m, 0)} places, heads ${fmt.num(s.heads, 0)}${share}, tails ${fmt.num(s.tails, 0)}`);
    }

    function fakeText(): string {
      if (p.fg === 'x') return say('Noch offen: Welche Folge ist echt?', 'Open: which sequence is real?');
      const a = runStats(pair.a);
      const b = runStats(pair.b);
      const real = pair.real.toUpperCase();
      return say(`Echt ist Folge ${real}. Längste Serie A ${a.longest}, B ${b.longest}; Wechsel A ${a.changes}, B ${b.changes}.`, `Sequence ${real} is real. Longest run A ${a.longest}, B ${b.longest}; changes A ${a.changes}, B ${b.changes}.`);
    }

    function fairText(): string {
      const c = faceCounts(die.throws, shown);
      const list = c.map((x, i) => `${i + 1}: ${x}`).join(', ');
      if (p.uf === 'x') return list;
      return `${die.loaded ? say('Gezinkt.', 'Loaded.') : say('Fair.', 'Fair.')} ${list}`;
    }

    function updateReadouts(): void {
      for (const key of ['task', 'verdict', 'spread', 'n', 'k', 'h', 'p', 'diff', 'absDiff', 'result']) ctx.readout(key, null);
      const m = mode();
      if (m === 'quiz') {
        ctx.readout('task', glue(task.question[lang]));
        ctx.readout('verdict', glue(feedback()));
        return;
      }
      if (m === 'gap') {
        const done = Math.min(shown, gapMain.length);
        ctx.readout('n', `n = ${fmt.num(done, 0)}`);
        if (done) {
          const g = gaps(gapMain[done - 1]!, done);
          ctx.readout('k', say(`${fmt.num(gapMain[done - 1]!, 0)}-mal „Kopf“, Abstand zu n : 2 = ${fmt.num(g.abs, 1)}`, `${fmt.num(gapMain[done - 1]!, 0)} heads, gap to n ÷ 2 = ${fmt.num(g.abs, 1)}`));
          ctx.readout('h', `h ${eq(gapMain[done - 1]! / done, 4)} ${fmt.num(gapMain[done - 1]! / done, 4)}`);
        }
        return;
      }
      if (m === 'memory') return ctx.readout('result', memoryText());
      if (m === 'fake') return ctx.readout('result', fakeText());
      if (m === 'fair') {
        ctx.readout('n', `n = ${fmt.num(shown, 0)}`);
        return ctx.readout('result', fairText());
      }
      if (m === 'sum') {
        const ways = sumWays(p.sm);
        ctx.readout('n', `n = ${fmt.num(sumN, 0)}`);
        ctx.readout('k', say(`${fmt.num(sumCounts[p.sm - 2]!, 0)}-mal die Summe ${p.sm}`, `${fmt.num(sumCounts[p.sm - 2]!, 0)} times the sum ${p.sm}`));
        ctx.readout('p', `P(${say('Summe', 'sum')} ${p.sm}) = ${ways}/36 ≈ ${fmt.num(ways / 36, 4)}`);
        return;
      }
      if (m === 'many') {
        ctx.readout('n', `n = ${fmt.num(n, 0)}`);
        const pv0 = eventProb();
        ctx.readout('p', p.showP ? `p = ${fmt.num(pv0, 3)}` : ctx.t('unknown'));
        if (n) {
          const hs = runK.map((kk) => kk / n);
          const lo = Math.min(...hs);
          const hi = Math.max(...hs);
          ctx.readout('spread', `${tr('spreadText', { lo: fmt.num(lo, 3), hi: fmt.num(hi, 3), d: fmt.num(hi - lo, 3) })}${showP() ? ` · ${tr('inFunnel', { k: insideFunnel(hs, pv0, n) })}` : ''}`);
        }
        return;
      }
      const pv = eventProb();
      const h = n ? k / n : NaN;
      ctx.readout('n', `n = ${fmt.num(n, 0)}`);
      ctx.readout('k', ctx.t('times').replace('{k}', fmt.num(k, 0)).replace('{event}', eventName()));
      ctx.readout('h', n ? `h = ${fmt.num(k, 0)} / ${fmt.num(n, 0)} ${eq(h, 4)} ${fmt.num(h, 4)} ${eq(h * 100, 2)} ${fmt.num(h * 100, 2)} %` : '–');
      const pText = experiment() === 'die' ? `1/6 ≈ ${fmt.num(pv, 4)}` : fmt.num(pv, 2);
      ctx.readout('p', p.showP ? `p = ${pText}` : ctx.t('unknown'));
      const dh = Math.abs(h - pv);
      ctx.readout('diff', n && showP() ? `${eq(dh, 4)} ${fmt.num(dh, 4)}` : null);
      // Absolute Abweichung: wächst typischerweise mit n (etwa wie √n), obwohl |h − p| kleiner wird
      const dk = Math.abs(k - n * pv);
      ctx.readout('absDiff', n && showP() ? `|${fmt.num(k, 0)} − ${fmt.num(n * pv, 2)}| ${eq(dk, 2)} ${fmt.num(dk, 2)}` : null);
    }

    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        say,
        hit: (id, r, label) => hits.push({ id, r, label }),
        image: (key) => ctx.images.get(key) ?? null,
        dpr: surface.dpr,
      };
    }

    /* ---------- Antippen in den Bildern ---------- */
    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'tip') ctx.set({ mt: value as 'k' });
      else if (key === 'real') ctx.set({ fg: value as 'a' });
      else if (key === 'die') ctx.set({ uf: value as 'f' });
      else if (key === 'sum') ctx.set({ sm: Number(value) });
      updateReadouts();
      if (key === 'tip' && !ctx.hidden) ctx.announce(memoryText());
      if (key === 'real' && !ctx.hidden) ctx.announce(fakeText());
      if (key === 'die' && !ctx.hidden) ctx.announce(fairText());
      ctx.requestRender();
    }

    new TapTarget(surface, {
      hit: (px, py) => (mode() === 'quiz' ? null : (hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null)),
      onTap: tap,
    });

    function check(): void {
      verdict = checkTask(task, String(p.ans));
      if (verdict.got !== null) {
        if (!counted) {
          counted = true;
          score.all++;
          if (verdict.ok) score.right++;
        }
        tries++;
      }
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    function drawChart(): void {
      const theme = ctx.theme;
      const pv = eventProb();
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      const xFrom = toX(1);
      const xTo = toX(Math.max(n, 1));
      const nAt = (x: number) => (p.logScale ? 10 ** x : x);
      if (p.funnel && showP()) {
        const end = Math.max(xTo, toX(10));
        plot.fillBetween(
          (x) => Math.min(1, pv + funnelHalfWidth(pv, Math.max(1, nAt(x)))),
          (x) => Math.max(0, pv - funnelHalfWidth(pv, Math.max(1, nAt(x)))),
          xFrom,
          end,
          { fill: theme.series[2]!, alpha: 0.12 },
        );
      }
      // Bei logarithmischer Achse liegt n = 1 im Ursprung (log 1 = 0) – dort eigens „1“ beschriften
      if (p.logScale) plot.text(0, 0, '1', { color: theme.muted, size: 12, align: 'left', baseline: 'top', offset: [4, 5] });
      if (showP()) {
        plot.hline(pv, { color: theme.series[2], width: 2, dash: [7, 6] });
        plot.text(plot.bounds.xMax, pv, `p = ${fmt.num(pv, 3)}`, { color: theme.series[2], align: 'right', offset: [-8, -8], weight: '600', size: 13 });
      }
      if (mode() === 'many' && n > 0) {
        const steps = Math.max(2, Math.ceil(plot.px(xTo) - plot.px(xFrom)) / 2);
        runHist.forEach((hist, r) => {
          const pts: [number, number][] = [];
          let prev = 0;
          for (let i = 0; i <= steps; i++) {
            const x = xFrom + ((xTo - xFrom) * i) / steps;
            const idx = Math.min(hist.length, Math.max(1, Math.round(nAt(x))));
            if (idx === prev) continue;
            prev = idx;
            pts.push([toX(idx), hist[idx - 1]!]);
          }
          if (n > hist.length) pts.push([toX(n), runK[r]! / n]);
          plot.polyline(pts, { color: withAlpha(theme.series[0]!, 0.45), width: 1.4 });
        });
      } else if (n > 0) {
        const pts: [number, number][] = [];
        const pxFrom = plot.px(xFrom);
        const pxTo = plot.px(xTo);
        const steps = Math.max(2, Math.ceil(pxTo - pxFrom));
        let prev = 0;
        for (let i = 0; i <= steps; i++) {
          const x = xFrom + ((xTo - xFrom) * i) / steps;
          const idx = Math.min(history.length, Math.max(1, Math.round(nAt(x))));
          if (idx === prev) continue;
          prev = idx;
          pts.push([toX(idx), history[idx - 1] ?? k / n]);
        }
        if (n > history.length) pts.push([toX(n), k / n]);
        plot.polyline(pts, { color: theme.series[0], width: 2.5 });
        plot.point(toX(n), k / n, { color: theme.series[0], radius: 6 });
      } else {
        // Blasser Beispielverlauf (feste Zufallsfolge) bis zum Rand: So sieht das Diagramm nach vielen Würfen aus
        const rnd = seededRandom(11);
        const nMax = Math.max(10, Math.round(nAt(plot.bounds.xMax)));
        const ghost: [number, number][] = [];
        let hits = 0;
        for (let i = 1; i <= nMax; i++) {
          if (rnd() < pv) hits++;
          if (i < 30 || i % Math.max(1, Math.round(nMax / 400)) === 0) ghost.push([toX(i), hits / i]);
        }
        plot.polyline(ghost, { color: withAlpha(theme.muted, 0.55), width: 1.6, dash: [4, 4] });
        plot.textPx(plot.rect.x + plot.rect.w - 10, plot.rect.y + 14, ctx.t('ghost'), { color: theme.muted, size: 11, align: 'right' });
      }
      plot.end();
    }


    function drawOne(w: number, h: number): void {
      const v = view();
      const r = layout(w, h, mode() === 'many');
      if (mode() === 'many') {
        drawManyPanel(v, r.obj, r.bars, {
          n,
          values: n ? runK.map((kk) => kk / n) : [],
          p: eventProb(),
          event: eventName(),
          showP: showP(),
          funnel: p.funnel,
        });
      } else {
        const moving = drawTable(v, r.obj, { exp: experiment(), pieces, event: eventIndex(), total: n, now: performance.now(), still: prefersReducedMotion(), names: outcomeLabels() });
        drawCounter(v, r.count, k, n, eventName());
        drawBars(v, r.bars, { n, counts, probs: probs(), labels: outcomeLabels(), event: eventIndex(), showP: showP() });
        if (moving) ctx.requestRender();
      }
      drawChart();
    }

    function drawQuiz(w: number, h: number): void {
      const v = view();
      const solved = verdict?.got !== null && !!verdict && (verdict.ok || tries >= 2);
      sheet.draw(w, h, {
        n: p.q,
        advanced: p.nv === '2',
        question: glue(task.question[lang]),
        choices: task.options?.map((o) => o[lang]) ?? null,
        unit: task.unit[lang],
        answer: String(p.ans),
        badInput: verdict?.got === null,
        verdict: verdict && verdict.got !== null ? verdict.ok : null,
        tries,
        solution: glue(task.solution[lang]),
        score,
        figure: (r) => drawFigure(v, r, task.figure, solved),
      });
    }

    reset();
    resetSum(360);
    makeSeries();

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (first || changed.has('q') || changed.has('nv')) {
          if (source === 'input' && !changed.has('ans')) ctx.set({ ans: '' });
          task = makeTask(p.q, Number(p.nv) as 0 | 1 | 2);
          verdict = null;
          tries = 0;
          counted = false;
        }
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        if (changed.has('mode') && source !== 'init') {
          reset();
          if (mode() === 'sum') resetSum(360);
          if (source === 'input') ctx.set({ mt: 'x', fg: 'x', uf: 'x', ans: '' });
          ctx.clock.pause();
        }
        if (first || changed.has('mode') || changed.has('g') || changed.has('gn') || changed.has('mn') || changed.has('w') || changed.has('gz')) {
          // Neue Reihe: Tipp und Urteil gelten nicht mehr
          if (source === 'input' && (changed.has('g') || changed.has('gz'))) ctx.set({ mt: 'x', fg: 'x', uf: 'x' });
          makeSeries();
        }
        if (changed.has('logScale')) fitRange(true);
        if (counts.length !== probs().length) reset();
        plot.resize();
        updateReadouts();
      },

      action(id) {
        if (id === 'check') return check();
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
          return;
        }
        if (id === 'newg' || id === 'newpair' || id === 'newdie') {
          ctx.clock.pause();
          ctx.set({ g: p.g >= 999 ? 1 : p.g + 1, mt: 'x', fg: 'x', uf: 'x' });
          makeSeries();
          updateReadouts();
          ctx.requestRender();
          return;
        }
        if (id === 'reset') {
          ctx.clock.pause();
          if (mode() === 'sum') resetSum(0);
          else reset();
        } else {
          const count = id === 'one' ? 1 : id === 'ten' ? 10 : id === 'hundred' ? 100 : 1000;
          throwMany(count, !prefersReducedMotion());
          if (mode() === 'one' && count === 1) ctx.announce(`${outcomeLabels()[pieces[pieces.length - 1]!.outcome]!}. h = ${fmt.num(k, 0)} : ${fmt.num(n, 0)}`);
        }
        updateReadouts();
        ctx.requestRender();
      },

      tick(dt) {
        const m = mode();
        if (REVEALING.includes(m)) {
          const all = total();
          if (shown >= all) {
            // am Ende angehalten; erneutes Abspielen beginnt von vorn
            if (ended) {
              ended = false;
              ctx.clock.pause();
              return;
            }
            shown = 0;
            carry = 0;
          }
          // die ganze Reihe in etwa 9 s, auch wenn sie nur 30 Würfe hat
          carry += (all * dt) / 9;
          const step = Math.floor(carry);
          carry -= step;
          if (step < 1) return;
          shown = Math.min(all, shown + step);
          ended = shown >= all;
          updateReadouts();
          return;
        }
        if (!THROWING.includes(m)) return;
        carry += dt * (m === 'many' ? Math.min(p.speed, 100) : p.speed);
        const count = Math.min(5000, Math.floor(carry));
        carry -= count;
        if (count > 0) {
          throwMany(count, p.speed <= 8 && !prefersReducedMotion());
          updateReadouts();
        }
      },

      resetTime() {
        ended = false;
        if (REVEALING.includes(mode())) shown = total();
        else if (mode() === 'sum') resetSum(0);
        else reset();
        carry = 0;
        updateReadouts();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        surface.begin();
        hits = [];
        const w = surface.width;
        const h = surface.height;
        const m = mode();
        if (m === 'quiz') {
          keySig = '';
          drawQuiz(w, h);
          return;
        }
        sheet.leave();
        const v = view();
        const veiled = ctx.isHidden('result');
        if (m === 'gap') drawGap(v, w, h, { main: gapMain, others: gapOthers, total: gapMain.length, shown, nr: p.g });
        else if (m === 'memory') drawMemory(v, w, h, { series: memory, shown, len: p.st, tip: p.mt === 'x' ? '' : (p.mt as 'k'), veiled, nr: p.g });
        else if (m === 'fake') drawFake(v, w, h, { pair, guess: p.fg === 'x' ? '' : (p.fg as 'a'), veiled, nr: p.g });
        else if (m === 'fair') drawFair(v, w, h, { die, total: Number(p.w), shown, guess: p.uf === 'x' ? '' : (p.uf as 'f'), strength: p.gz as Strength, veiled, nr: p.g });
        else if (m === 'sum') drawSum(v, w, h, { counts: sumCounts, n: sumN, s: p.sm, last: sumLast, veiled: ctx.isHidden('p') });
        else drawOne(w, h);
        const keys: KeyTarget[] = hits.map((t) => ({ id: t.id, label: t.label, rect: t.r, activate: () => tap(t.id) }));
        const sig = `${m}|${keys.map((t) => `${t.id}:${t.label}:${Math.round(t.rect!.x)},${Math.round(t.rect!.y)}`).join('|')}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
