import { defineSimulation, Plot, prefersReducedMotion, seededRandom, Surface, TapTarget, View3D, type KeyTarget, type Rect } from '../../../sim-core';
import { ballEstimate, estimateIsExact, estimatePi, middle95, PARABOLA_AREA, pondEstimate, quarterHits } from './model';
import { ballData, ballLayout, drawBall } from './scene-ball';
import { drawChart, estimateOf, type ChartState } from './scene-chart';
import { FieldRenderer, isHit, type FieldState, type Ring } from './scene-field';
import { drawGrid, gridData } from './scene-grid';
import { drawPond, pondData } from './scene-pond';
import { drawQuiz } from './scene-quiz';
import { drawSpread, RUNS, SIZES, spreadData } from './scene-spread';
import { SIM_STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { calcCard, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });
/** So viele Punkte werden gespeichert und gezeichnet; darüber wird nur gezählt. */
const MAX_POINTS = 120_000;
const MAX_HISTORY = 500_000;
/** Höhe der Rechnungskarte unter dem Diagramm. */
const CARD_H = 108;
const GRID_MIN = 5;
const GRID_PLAY_MAX = 40;

type Mode = 'circle' | 'needle' | 'area' | 'pond' | 'spread' | 'grid' | 'ball' | 'quiz';
type Values = Record<string, unknown>;
const isField = (v: Values) => v.mode === 'circle' || v.mode === 'needle' || v.mode === 'area';
const is = (mode: Mode) => (v: Values) => v.mode === mode;
const isNew = (v: Values) => v.mode === 'pond' || v.mode === 'spread' || v.mode === 'grid' || v.mode === 'ball';

function layout(w: number, h: number): { field: Rect; chart: Rect; card: Rect } {
  // Nebeneinander, sobald die Bühne breit genug oder deutlich breiter als hoch ist (iPad, Laptop)
  if (w >= 700 || w > h * 1.25) {
    const side = Math.max(1, Math.min(h - 62, w * 0.46));
    const chart = { x: side + 56, y: 12, w: Math.max(1, w - side - 68), h: Math.max(1, h - 24 - CARD_H - 8) };
    return {
      field: { x: 24, y: (h - side) / 2, w: side, h: side },
      chart,
      card: { x: chart.x, y: chart.y + chart.h + 8, w: chart.w, h: CARD_H },
    };
  }
  const side = Math.max(1, Math.min(w - 48, h * 0.43));
  const chart = { x: 8, y: side + 62, w: Math.max(1, w - 16), h: Math.max(1, h - side - 70 - CARD_H - 8) };
  return {
    field: { x: (w - side) / 2, y: 30, w: side, h: side },
    chart,
    card: { x: 8, y: chart.y + chart.h + 8, w: chart.w, h: CARD_H },
  };
}

/**
 * Monte-Carlo-Methode: Zufallspunkte im Quadrat, der Anteil im (Viertel-)Kreis
 * nähert sich π/4. Dazu Buffonsche Nadeln, die Fläche unter einer Parabel, ein
 * Teich zum Ausmessen, der Vergleich der Streuung, Gitter gegen Zufall, die
 * Kugel im Würfel und Übungsaufgaben.
 */
export default defineSimulation({
  id: 'monte-carlo-pi',
  animated: true,
  animatedIf: (v) => v.mode !== 'quiz',
  layout: { aspect: 1.6, aspectNarrow: 0.52, aspectPhone: 0.52 },
  groups: [
    { id: 'view', label: L('Anzeige', 'Display') },
    { id: 'anim', label: L('Automatisch', 'Automatic') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'circle', label: L('Punkte im Kreis', 'Points in a circle') },
        { value: 'needle', label: L('Nadeln werfen (Buffon)', 'Dropping needles (Buffon)') },
        { value: 'area', label: L('Fläche unter einer Parabel', 'Area under a parabola') },
        { value: 'pond', label: L('Teich ausmessen', 'Measuring a pond') },
        { value: 'spread', label: L('Wie genau?', 'How accurate?') },
        { value: 'grid', label: L('Raster oder Zufall?', 'Grid or chance?') },
        { value: 'ball', label: L('Kugel im Würfel', 'Ball in a cube') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'circle',
    },
    {
      key: 'shape',
      type: 'choice',
      label: L('Figur', 'Shape'),
      options: [
        { value: 'quarter', label: L('Viertelkreis im Einheitsquadrat', 'Quarter circle in the unit square') },
        { value: 'full', label: L('Kreis im Quadrat', 'Circle in a square') },
      ],
      default: 'quarter',
      visibleIf: is('circle'),
    },
    { key: 'len', type: 'number', label: L('Nadellänge l (in Linienabständen)', 'Needle length l (in line spacings)'), min: 0.2, max: 1, step: 0.1, default: 1, visibleIf: is('needle') },
    {
      key: 'bg',
      type: 'choice',
      label: L('Unterlage', 'Surface'),
      options: [
        { value: 'wood', label: L('Dielenboden mit Streichhölzern', 'Floorboards with matches') },
        { value: 'paper', label: L('Liniertes Papier mit Nadeln', 'Lined paper with needles') },
      ],
      default: 'wood',
      visibleIf: is('needle'),
    },
    {
      key: 'pd',
      type: 'choice',
      label: L('Teich', 'Pond'),
      options: [
        { value: '1', label: L('Nierenteich', 'Kidney pond') },
        { value: '2', label: L('Langer Teich', 'Long pond') },
        { value: '3', label: L('Buchtenteich', 'Bay pond') },
      ],
      default: '1',
      visibleIf: is('pond'),
    },
    { key: 'pn', type: 'number', label: L('Anzahl Punkte', 'Number of points'), min: 10, max: 3000, step: 10, default: 300, visibleIf: is('pond') },
    { key: 'tr', type: 'boolean', label: L('Wahre Fläche zeigen', 'Show true area'), default: false, visibleIf: is('pond') },
    {
      key: 'sn',
      type: 'choice',
      label: L('Punkte je Schätzung n', 'Points per estimate n'),
      options: [
        { value: '10', label: L('10', '10') },
        { value: '100', label: L('100', '100') },
        { value: '1000', label: L('1000', '1000') },
        { value: '10000', label: L('10 000', '10,000') },
      ],
      default: '100',
      visibleIf: is('spread'),
    },
    { key: 'gm', type: 'number', label: L('Punkte je Seite (n = Seite²)', 'Points per side (n = side²)'), min: GRID_MIN, max: 60, step: 1, default: 20, visibleIf: is('grid') },
    { key: 'bn', type: 'number', label: L('Anzahl Punkte', 'Number of points'), min: 10, max: 3000, step: 10, default: 600, visibleIf: is('ball') },
    { key: 's', type: 'number', label: L('Durchgang Nr.', 'Run no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: isNew },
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
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('z. B. 3,12', 'e.g. 3.12'), visibleIf: is('quiz') },
    { key: 'funnel', type: 'boolean', group: 'view', label: L('Trichter (95 % der Schätzwerte)', 'Funnel (95 % of estimates)'), default: true, visibleIf: isField },
    { key: 'logScale', type: 'boolean', group: 'view', label: L('Anzahl n logarithmisch', 'Logarithmic n axis'), default: true, visibleIf: isField },
    { key: 'speed', type: 'number', group: 'anim', label: L('Punkte pro Sekunde', 'Points per second'), min: 1, max: 2000, step: 1, default: 40, visibleIf: isField },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'pond':
        return L('Tipp: Erst schätzen, dann die wahre Fläche aufdecken. Mit mehr Punkten wird es meist besser.', 'Tip: Estimate first, then reveal the true area. More points usually help.');
      case 'spread':
        return L('Tipp: Vergleiche die vier Zeilen. Wie viel schmaler wird es, wenn n 100-mal so groß ist?', 'Tip: Compare the four rows. How much narrower does it get when n is 100 times as large?');
      case 'grid':
        return L('Tipp: Vergrößere die Anzahl. Welcher Schätzwert bleibt falsch?', 'Tip: Increase the number. Which estimate stays wrong?');
      case 'ball':
        return L('Tipp: Zieh die Ansicht mit dem Finger oder der Maus, um den Würfel zu drehen.', 'Tip: Drag the view to rotate the cube.');
      case 'quiz':
        return L('Tipp: Rechne mit Stift und Taschenrechner. Antworte per Antippen oder unter „Deine Antwort“ und tippe auf „Prüfen“.', 'Tip: Work it out with pen and calculator. Tap an answer or type it under “Your answer”, then tap “Check”.');
      default:
        return L('Tipp: Drück „Abspielen“ oder die Knöpfe und beobachte, wie der Schätzwert schwankt.', 'Tip: Press play or the buttons and watch the estimate fluctuate.');
    }
  },
  actions: [
    { id: 'one', label: L('1 Punkt', '1 point'), primary: true, visibleIf: isField },
    { id: 'ten', label: L('10 Punkte', '10 points'), visibleIf: isField },
    { id: 'hundred', label: L('100 Punkte', '100 points'), visibleIf: isField },
    { id: 'thousand', label: L('1000 Punkte', '1000 points'), visibleIf: isField },
    { id: 'reset', label: L('Neu beginnen', 'Start over'), visibleIf: isField },
    { id: 'again', label: L('Neu würfeln', 'New random points'), primary: true, visibleIf: isNew },
    { id: 'truth', label: L('Wahre Fläche zeigen', 'Show true area'), visibleIf: is('pond') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: is('quiz') },
  ],
  images: {
    paper: 'papier.webp',
  },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'n', label: L('Anzahl der Versuche n', 'Number of trials n') },
    { key: 'k', label: L('Davon im Kreis k', 'Inside the circle k') },
    { key: 'kn', label: L('Davon kreuzen k', 'Crossing a line k') },
    { key: 'ka', label: L('Davon unter der Parabel k', 'Below the parabola k') },
    { key: 'kw', label: L('Davon im Wasser k', 'In the water k') },
    { key: 'kb', label: L('Davon in der Kugel k', 'Inside the ball k') },
    { key: 'estimate', label: L('Schätzwert', 'Estimate') },
    { key: 'res', label: L('Schätzwert', 'Estimate'), spoiler: true },
    { key: 'truth', label: L('Wahre Teichfläche', 'True pond area'), spoiler: true },
    { key: 'error', label: L('Abweichung von π', 'Deviation from π'), spoiler: true },
    { key: 'errA', label: L('Abweichung von 1/3', 'Deviation from 1/3'), spoiler: true },
  ],
  presets: [
    { id: 'quarter', label: L('Viertelkreis', 'Quarter circle'), values: {} },
    { id: 'full', label: L('Ganzer Kreis', 'Full circle'), values: { shape: 'full' } },
    { id: 'fast', label: L('Schnell (1000/s)', 'Fast (1000/s)'), values: { speed: 1000 } },
    { id: 'linear', label: L('Lineare Achse', 'Linear axis'), values: { logScale: false } },
    { id: 'needle', label: L('Buffonsche Nadel', 'Buffon’s needle'), values: { mode: 'needle' } },
    { id: 'lined', label: L('Nadeln auf liniertem Papier', 'Needles on lined paper'), values: { mode: 'needle', bg: 'paper', len: 0.8 } },
    { id: 'area', label: L('Fläche unter y = x²', 'Area under y = x²'), values: { mode: 'area' } },
    { id: 'pond', label: L('Teich ausmessen', 'Measuring a pond'), values: { mode: 'pond' } },
    { id: 'bay', label: L('Buchtenteich mit 2000 Punkten', 'Bay pond with 2000 points'), values: { mode: 'pond', pd: '3', pn: 2000 } },
    { id: 'spread', label: L('200 Schätzungen mit n = 10', '200 estimates with n = 10'), values: { mode: 'spread', sn: '10' } },
    { id: 'spreadbig', label: L('200 Schätzungen mit n = 10 000', '200 estimates with n = 10,000'), values: { mode: 'spread', sn: '10000' } },
    { id: 'grid', label: L('Raster oder Zufall?', 'Grid or chance?'), values: { mode: 'grid' } },
    { id: 'ball', label: L('Kugel im Würfel', 'Ball in a cube'), values: { mode: 'ball' } },
    { id: 'quiz', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1 } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { mode: 'quiz', nv: '2', q: 1 } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const field = new FieldRenderer();

    // ── Zustand der Versuche Kreis, Buffon, Parabel ──
    let xs = new Float32Array(1024);
    let ys = new Float32Array(1024);
    let as = new Float32Array(1024);
    let stored = 0;
    let n = 0;
    let k = 0;
    let history: number[] = [];
    let xMax = 2;
    let carry = 0;
    let queue = 0;
    let queueRate = 0;
    let queueLast = 0;
    const rings: Ring[] = [];
    let runNo = 0;
    let rnd = seededRandom(1);

    // ── Zustand der übrigen Ansichten ──
    /** Fortschritt beim Abspielen (Punkte bzw. Schätzungen); null: alles sichtbar. */
    let shown: number | null = null;
    let held = 0;
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';

    let cache: { key: string; value: unknown } | null = null;
    function cached<X>(key: string, make: () => X): X {
      if (cache?.key !== key) cache = { key, value: make() };
      return cache.value as X;
    }
    const pond = () => cached(`p${p.pd}-${p.pn}-${p.s}`, () => pondData(Number(p.pd), p.pn, p.s));
    const spread = () => cached(`s${p.s}`, () => spreadData(p.s));
    const grid = () => cached(`g${p.gm}-${p.s}`, () => gridData(p.gm, p.s));
    const ball = () => cached(`b${p.bn}-${p.s}`, () => ballData(p.bn, p.s));
    const total = () => (mode() === 'pond' ? p.pn : mode() === 'spread' ? RUNS : p.bn);

    const plot = new Plot(surface, {
      x: [-0.15, 2.15],
      y: [2.3, 4.0],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (isField(p) ? layout(w, h).chart : { x: -20, y: -20, w: 1, h: 1 }),
      xAxis: { label: 'n' },
      yAxis: { label: '' },
    });
    const view = new View3D(surface, {
      region: (w, h) => (mode() === 'ball' ? ballLayout(w, h).scene : { x: -20, y: -20, w: 1, h: 1 }),
      azimuth: 28,
      elevation: 20,
      zoom: false,
      controls: false,
    });
    const viewKeys = {
      hint: say('Pfeiltasten drehen den Würfel.', 'Arrow keys rotate the cube.'),
      move: (dx: number, dy: number) => view.animateTo({ azimuth: view.azimuth - dx * 15, elevation: view.elevation - dy * 10 }, prefersReducedMotion() ? 0 : 180),
      zoom: () => {},
    };

    function reset(): void {
      xs = new Float32Array(1024);
      ys = new Float32Array(1024);
      as = new Float32Array(1024);
      stored = 0;
      n = 0;
      k = 0;
      history = [];
      carry = 0;
      queue = 0;
      rings.length = 0;
      field.clear();
      // Jeder Durchgang bekommt einen eigenen Startwert (beim Klassenvergleich erwünscht)
      rnd = seededRandom((Date.now() + ++runNo * 7919) % 2_147_483_647);
      fitRange(true);
    }

    function niceCeil(value: number): number {
      const base = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
      for (const m of [1, 2, 5, 10]) if (m * base >= value) return m * base;
      return 10 * base;
    }

    function fitRange(force = false): void {
      const target = p.logScale ? Math.max(2, Math.ceil(Math.log10(Math.max(n, 1)) + 0.01)) : Math.max(20, niceCeil(n * 1.1));
      if (!force && target <= xMax) return;
      xMax = target;
      plot.setRangePadded([0, xMax], p.mode === 'area' ? [0.18, 0.49] : [2.4, 3.9], { left: 46, right: 18, top: 10, bottom: 26 });
      plot.setAxes({ x: p.logScale ? { label: 'n', minStep: 1, format: (v) => fmt.num(10 ** v, 0) } : { label: 'n' } });
    }

    const fieldState = (): FieldState => ({ mode: p.mode as FieldState['mode'], shape: p.shape, len: p.len, floor: p.bg, xs, ys, as, stored, n, k, rings });
    const chartState = (): ChartState => ({ mode: p.mode as ChartState['mode'], len: p.len, funnel: p.funnel, logScale: p.logScale, n, k, history });

    function addPoints(count: number, animate: boolean): void {
      const now = performance.now();
      const s = { mode: p.mode as FieldState['mode'], shape: p.shape, len: p.len };
      for (let i = 0; i < count; i++) {
        const x = rnd();
        const y = rnd();
        const a = rnd() * Math.PI;
        const inside = isHit(s, x, y, a);
        n++;
        if (inside) k++;
        if (stored < MAX_POINTS) {
          if (stored >= xs.length) {
            const nx = new Float32Array(xs.length * 2);
            const ny = new Float32Array(ys.length * 2);
            const na = new Float32Array(as.length * 2);
            nx.set(xs);
            ny.set(ys);
            na.set(as);
            xs = nx;
            ys = ny;
            as = na;
          }
          xs[stored] = x;
          ys[stored] = y;
          as[stored] = a;
          stored++;
          // fallende Stücke sind die letzten gespeicherten (noch nicht auf der Ebene)
          if (animate) {
            rings.push({ x, y, a, inside, t: now + i * 20 });
            if (rings.length > 60) rings.shift();
          } else rings.length = 0;
        }
        if (history.length < MAX_HISTORY) history.push(estimateOf(s, k, n));
      }
      fitRange();
      updateReadouts();
    }

    function enqueue(count: number, ms: number): void {
      queue += count;
      queueRate = queue / ms;
      queueLast = performance.now();
    }

    const pct = (hit: number, all: number) => ((hit * 1000) % all === 0 ? fmt.num((hit / all) * 100, 1) : `≈ ${fmt.fixed((hit / all) * 100, 1)}`);
    const times = lang === 'en' ? '×' : '·';
    const by = lang === 'en' ? '÷' : ':';

    function updateReadouts(): void {
      for (const key of ['task', 'verdict', 'n', 'k', 'kn', 'ka', 'kw', 'kb', 'estimate', 'res', 'truth', 'error', 'errA']) ctx.readout(key, null);
      const m = mode();
      if (m === 'quiz') {
        ctx.readout('task', task.question[lang]);
        ctx.readout('verdict', feedback());
        return;
      }
      if (m === 'pond') {
        const d = pond();
        const inside = d.inside.filter(Boolean).length;
        ctx.readout('n', fmt.num(p.pn, 0));
        ctx.readout('kw', `${fmt.num(inside, 0)} (${pct(inside, p.pn)} %)`);
        ctx.readout('res', say(`Teich ≈ ${fmt.num(pondEstimate(inside, p.pn), 0)} m²`, `Pond ≈ ${fmt.num(pondEstimate(inside, p.pn), 0)} m²`));
        if (p.tr) ctx.readout('truth', `${fmt.num(d.area, 0)} m²`);
        return;
      }
      if (m === 'spread') {
        const values = spread()[SIZES.indexOf(Number(p.sn) as (typeof SIZES)[number])]!;
        const [a, b] = middle95(values);
        ctx.readout('n', fmt.num(Number(p.sn), 0));
        ctx.readout('res', say(`95 % von ${RUNS} Schätzungen liegen zwischen ${fmt.fixed(a, 2)} und ${fmt.fixed(b, 2)}`, `95 % of ${RUNS} estimates lie between ${fmt.fixed(a, 2)} and ${fmt.fixed(b, 2)}`));
        return;
      }
      if (m === 'grid') {
        const [g1, g2, g3] = grid().map((pts) => fmt.fixed(estimatePi(quarterHits(pts), pts.length), 3));
        ctx.readout('n', fmt.num(p.gm * p.gm, 0));
        ctx.readout('res', say(`Gitter ${g1}; Zufall ${g2}; schiefer Zufall ${g3}`, `Grid ${g1}; chance ${g2}; biased chance ${g3}`));
        return;
      }
      if (m === 'ball') {
        const inside = ball().inside.filter(Boolean).length;
        ctx.readout('n', fmt.num(p.bn, 0));
        ctx.readout('kb', `${fmt.num(inside, 0)} (${pct(inside, p.bn)} %)`);
        ctx.readout('res', `π ≈ 6 ${times} ${fmt.num(inside, 0)} ${by} ${fmt.num(p.bn, 0)} ≈ ${fmt.fixed(ballEstimate(inside, p.bn), 3)}`);
        return;
      }
      const s = { mode: m as FieldState['mode'], len: p.len };
      ctx.readout('n', fmt.num(n, 0));
      if (m !== 'circle') {
        const share = n ? `${fmt.num(k, 0)} (≈ ${fmt.fixed((k / n) * 100, 1)} %)` : '0';
        ctx.readout(m === 'needle' ? 'kn' : 'ka', share);
        const est = estimateOf(s, k, n);
        if (m === 'needle') {
          ctx.readout(
            'estimate',
            !n ? ctx.t('start') : k === 0 ? ctx.t('noHit') : { html: `π ≈ 2 ${times} ${fmt.num(p.len, 1)} ${times} <span class="frac"><span>${fmt.num(n, 0)}</span><span>${fmt.num(k, 0)}</span></span> ≈ <strong>${fmt.fixed(est, 4)}</strong>` },
          );
          ctx.readout('error', n && k ? `≈ ${fmt.fixed(Math.abs(est - Math.PI), 4)} (π = ${fmt.num(Math.PI, 5)}…)` : '–');
        } else {
          ctx.readout('estimate', n ? { html: `<var>A</var> ≈ <span class="frac"><span>${fmt.num(k, 0)}</span><span>${fmt.num(n, 0)}</span></span> ≈ <strong>${fmt.fixed(est, 4)}</strong>` } : ctx.t('start'));
          ctx.readout('errA', n ? `≈ ${fmt.fixed(Math.abs(est - PARABOLA_AREA), 4)} (1/3 = ${fmt.num(1 / 3, 5)}…)` : '–');
        }
        return;
      }
      ctx.readout('k', n ? `${fmt.num(k, 0)} (${pct(k, n)} %)` : '0');
      ctx.readout(
        'estimate',
        n
          ? {
              html: `π ≈ 4 ${times} <span class="frac"><span>${fmt.num(k, 0)}</span><span>${fmt.num(n, 0)}</span></span> ${
                estimateIsExact(k, n, 4) ? `= <strong>${fmt.num(estimatePi(k, n), 4)}</strong>` : `≈ <strong>${fmt.fixed(estimatePi(k, n), 4)}</strong>`
              }`,
            }
          : ctx.t('start'),
      );
      // π ist irrational: die Abweichung ist immer gerundet
      ctx.readout('error', n ? `≈ ${fmt.fixed(Math.abs(estimatePi(k, n) - Math.PI), 4)} (π = ${fmt.num(Math.PI, 5)}…)` : '–');
    }

    function feedback(): string {
      if (!verdict) return say('Trag dein Ergebnis ein oder tippe eine Antwort an, dann „Prüfen“.', 'Enter your result or tap an answer, then “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt noch.', 'Your answer is still missing.');
      if (verdict.ok) return say('Richtig!', 'Correct!');
      return say(`Noch nicht. Tipp: ${task.hint.de}`, `Not yet. Hint: ${task.hint.en}`);
    }

    function newTask(): void {
      task = makeTask(p.q, p.nv === '2' ? 2 : 1);
      verdict = null;
      tries = 0;
    }

    function check(): void {
      const already = verdict?.ok === true;
      verdict = checkTask(task, String(p.ans));
      if (verdict.got !== null && !already) tries++;
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    function tap(id: string): void {
      ctx.set({ ans: id.split(':')[1]! });
      verdict = null;
      updateReadouts();
      ctx.requestRender();
    }
    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
      onTap: tap,
    });

    function fieldLabels(): void {
      const pre = p.mode === 'needle' ? (p.bg === 'paper' ? 'p' : 'n') : 'b';
      for (const [id, c] of [
        ['one', 1],
        ['ten', 10],
        ['hundred', 100],
        ['thousand', 1000],
      ] as const)
        ctx.setAction(id, { label: ctx.t(`${pre}${c}`) });
    }

    ctx.clock.onChange((playing) => {
      if (!playing) return;
      held = 0;
      if (mode() === 'grid') {
        if (p.gm >= GRID_PLAY_MAX) ctx.set({ gm: GRID_MIN });
      } else if (!isField(p) && (shown === null || shown >= total())) shown = 0;
    });

    reset();

    return {
      update(changed, source) {
        if (source !== 'init' && ['shape', 'mode', 'len', 'bg'].some((key) => changed.has(key))) reset();
        if (changed.has('logScale') || changed.has('mode')) fitRange(true);
        if (changed.has('mode') || changed.has('bg') || source === 'init') {
          fieldLabels();
          ctx.setViewKeys(mode() === 'ball' ? viewKeys : null);
        }
        if (changed.has('tr') || source === 'init') ctx.setAction('truth', { label: p.tr ? say('Wahre Fläche verbergen', 'Hide true area') : say('Wahre Fläche zeigen', 'Show true area') });
        if (['mode', 'pd', 'pn', 's', 'sn', 'bn'].some((key) => changed.has(key))) shown = null;
        if (source === 'input' && changed.has('q') && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'input' && changed.has('nv') && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('q') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        updateReadouts();
      },

      action(id) {
        if (id === 'reset') {
          ctx.clock.pause();
          reset();
          updateReadouts();
        } else if (id === 'again') {
          ctx.clock.pause();
          ctx.set({ s: p.s >= 999 ? 1 : p.s + 1 });
          shown = null;
          updateReadouts();
        } else if (id === 'truth') {
          ctx.set({ tr: !p.tr });
          ctx.setAction('truth', { label: p.tr ? say('Wahre Fläche verbergen', 'Hide true area') : say('Wahre Fläche zeigen', 'Show true area') });
          updateReadouts();
        } else if (id === 'check') check();
        else if (id === 'newq') ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
        else {
          const count = id === 'one' ? 1 : id === 'ten' ? 10 : id === 'hundred' ? 100 : 1000;
          // Reduzierte Bewegung: Punkte sofort, ohne Fallen und ohne Nacheinander
          if (prefersReducedMotion()) addPoints(count, false);
          else if (id === 'one') addPoints(1, true);
          else if (id === 'ten') enqueue(10, 600);
          else if (id === 'hundred') enqueue(100, 900);
          else enqueue(1000, 1200);
        }
        if (id === 'newq') {
          newTask();
          updateReadouts();
        }
        ctx.requestRender();
      },

      tick(dt) {
        const still = prefersReducedMotion();
        if (isField(p)) {
          carry += dt * p.speed;
          const m = Math.min(20_000, Math.floor(carry));
          carry -= m;
          if (m > 0) addPoints(m, p.speed <= 120 && !still);
          return;
        }
        held += dt;
        if (mode() === 'grid') {
          if (held < (still ? 1 : 0.35)) return;
          held = 0;
          const next = Math.min(GRID_PLAY_MAX, p.gm + (still ? 7 : 1));
          ctx.set({ gm: next });
          updateReadouts();
          if (next >= GRID_PLAY_MAX) ctx.clock.pause();
          return;
        }
        if (still) {
          if (held < 1) return;
          held = 0;
          shown = Math.min(total(), (shown ?? 0) + Math.ceil(total() / 5));
        } else shown = Math.min(total(), (shown ?? 0) + Math.max(1, Math.round((total() / 5) * dt)));
        if (shown >= total()) {
          shown = null;
          ctx.clock.pause();
        }
      },

      resetTime() {
        if (isField(p)) reset();
        else {
          shown = null;
          if (mode() === 'grid') ctx.set({ gm: GRID_PLAY_MAX / 2 });
        }
        updateReadouts();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        const now = performance.now();
        if (queue > 0 && isField(p)) {
          const m = Math.min(queue, Math.max(1, Math.round((now - queueLast) * queueRate)));
          queueLast = now;
          queue -= m;
          addPoints(m, m <= 12);
        }
        surface.begin();
        hits = [];
        const m = mode();
        const w = surface.width;
        const h = surface.height;
        const v: View = { g: surface.g, th: ctx.theme, lang, fmt, say, hit: (id, r, label) => hits.push({ id, r, label }), compact: w < 560 };
        const full: Rect = { x: 6, y: 6, w: Math.max(1, w - 12), h: Math.max(1, h - 12) };
        plot.resize();
        view.resize();
        const count = shown ?? total();
        if (w < 40 || h < 40) return;
        if (m === 'quiz') drawQuiz(v, full, { q: p.q, task, answer: p.ans, verdict, tries, level: p.nv === '2' ? 2 : 1 });
        else if (m === 'pond') drawPond(v, full, { shape: Number(p.pd), points: p.pn, seed: p.s, shown: count, truth: p.tr, veiled: ctx.isHidden('res') }, pond());
        else if (m === 'spread') drawSpread(v, full, { n: Number(p.sn), shown: count, veiled: ctx.isHidden('res') }, spread());
        else if (m === 'grid') drawGrid(v, full, grid(), ctx.isHidden('res'));
        else if (m === 'ball') drawBall(v, view, ball(), { shown: count, panel: ballLayout(w, h).panel, veiled: ctx.isHidden('res') });
        else {
          const l = layout(w, h);
          field.draw(v, fieldState(), l.field, { dpr: surface.dpr, photo: ctx.images.get('paper') ?? null, now, t: (key) => ctx.t(key) });
          drawChart(plot, v, chartState(), (key) => ctx.t(key));
          const est = estimateOf(chartState(), k, n);
          const kk = n ? fmt.num(k, 0) : '?';
          const nn = n ? fmt.num(n, 0) : '?';
          const exact = m === 'circle' && n > 0 && estimateIsExact(k, n, 4);
          const head = m === 'area' ? 'A' : 'π';
          const value = n && Number.isFinite(est) ? (exact ? fmt.num(est, 4) : fmt.fixed(est, 4)) : '?';
          calcCard(v, l.card, {
            title: ctx.t(m === 'needle' ? 'calcNeedle' : m === 'area' ? 'calcArea' : 'calcCircle'),
            calc: m === 'needle' ? `2 ${times} ${fmt.num(p.len, 1)} ${times} ${nn} ${by} ${kk}` : m === 'area' ? `${kk} ${by} ${nn}` : `4 ${times} ${kk} ${by} ${nn}`,
            result: `${head} ${exact ? '=' : '≈'} ${value}`,
          });
          if (queue > 0 || rings.length) ctx.requestRender();
        }
        const keys: KeyTarget[] = hits.map((hit) => ({ id: hit.id, label: hit.label, rect: hit.r, activate: () => tap(hit.id) }));
        const sig = keys.map((key) => `${key.id}:${key.label}:${Math.round(key.rect!.x)},${Math.round(key.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
