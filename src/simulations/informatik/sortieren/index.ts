import { defineSimulation, prefersReducedMotion, Surface, TapTarget, Tween, type Rect } from '../../../sim-core';
import { StepPlayer, STEP_SPEEDS, type ArrayStyle } from '../../../sim-core/info';
import { hasDuplicates, type View } from './common';
import { drawCost, type CostState, type Curve } from './scene-cost';
import { drawQuiz } from './scene-quiz';
import { drawRace, makeRacer, raceLength, seekRace, type RaceState, type Racer } from './scene-race';
import { drawSelf, selfMessage, selfState, type SelfState } from './scene-self';
import { drawSteps, type StepsState } from './scene-steps';
import { STRINGS } from './strings';
import { checkTask, makeTask, type SortTask } from './tasks';
import { IMAGES } from './tiles';
import {
  ALGO_NAME,
  costCurve,
  COST_KINDS,
  counterNames,
  isAlgo,
  isInputKind,
  isSorted,
  makeInput,
  minSwaps,
  runSort,
  type Algo,
  type CostKind,
  type InputKind,
  type Metric,
  type SortRun,
  type SortState,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'rennen' | 'aufwand' | 'ueben';

/** Takte je Sekunde im Wettlauf = Tempo-Stufe mal dieser Faktor (ein Takt ist feiner als ein Schritt). */
const RACE_RATE = 3;
/** Dauer des gleitenden Tauschens in Millisekunden. */
const SLIDE_MS = 320;

const INPUT_OPTIONS = [
  { value: 'random', label: L('Zufällig', 'Random') },
  { value: 'sorted', label: L('Schon sortiert', 'Already sorted') },
  { value: 'reversed', label: L('Umgekehrt sortiert', 'Sorted in reverse') },
  { value: 'nearly', label: L('Fast sortiert', 'Almost sorted') },
  { value: 'duplicates', label: L('Viele gleiche Werte', 'Many equal values') },
] as const;

/**
 * Sortierverfahren im Vergleich: selbst sortieren, Bubble Sort, Sortieren durch
 * Auswahl und durch Einfügen Schritt für Schritt mit Code-Zeile, Wettlauf mit
 * gemeinsamem Takt, Aufwand über n und Übungsaufgaben.
 */
export default defineSimulation({
  id: 'sortieren',
  images: { ...IMAGES },
  animated: true,
  animatedIf: (v) => v.mode === 'schritt' || v.mode === 'rennen',
  layout: { aspect: 1.7, aspectNarrow: 0.62, aspectPhone: 0.52 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'selbst', label: L('Selbst sortieren', 'Sort it yourself') },
        { value: 'schritt', label: L('Verfahren Schritt für Schritt', 'Step by step') },
        { value: 'rennen', label: L('Wettlauf', 'Race') },
        { value: 'aufwand', label: L('Aufwand messen', 'Measure the cost') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schritt',
    },
    {
      key: 'alg',
      type: 'choice',
      label: L('Verfahren', 'Algorithm'),
      options: [
        { value: 'bubble', label: L('Bubble Sort (ohne Abbruch)', 'Bubble Sort (no early exit)') },
        { value: 'bubblestop', label: L('Bubble Sort (mit Abbruch)', 'Bubble Sort (with early exit)') },
        { value: 'selection', label: L('Selection Sort', 'Selection Sort') },
        { value: 'insertion', label: L('Insertion Sort', 'Insertion Sort') },
      ],
      default: 'bubble',
      display: 'menu',
      visibleIf: (v) => v.mode === 'schritt' || v.mode === 'aufwand',
    },
    {
      key: 'inp',
      type: 'choice',
      label: L('Eingabe', 'Input'),
      options: INPUT_OPTIONS,
      default: 'random',
      display: 'menu',
      visibleIf: (v) => v.mode === 'selbst' || v.mode === 'schritt' || v.mode === 'rennen',
    },
    {
      key: 'n',
      type: 'number',
      label: L('Zahl der Elemente n', 'Number of elements n'),
      min: 2,
      max: 32,
      step: 1,
      default: 8,
      visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen' || v.mode === 'aufwand',
    },
    {
      key: 'ns',
      type: 'number',
      label: L('Zahl der Elemente', 'Number of elements'),
      min: 3,
      max: 7,
      step: 1,
      default: 6,
      visibleIf: (v) => v.mode === 'selbst',
    },
    {
      key: 'sd',
      type: 'number',
      label: L('Zufallsreihe Nr.', 'Random array no.'),
      min: 1,
      max: 99,
      step: 1,
      default: 1,
      help: L('Gleiche Nummer, gleiche Reihung: so lassen sich Verfahren auf derselben Eingabe vergleichen.', 'Same number, same array: this lets you compare methods on the same input.'),
      visibleIf: (v) => (v.mode === 'selbst' || v.mode === 'schritt' || v.mode === 'rennen') && (v.inp === 'random' || v.inp === 'nearly' || v.inp === 'duplicates'),
    },
    {
      key: 'sty',
      type: 'choice',
      label: L('Darstellung', 'Style'),
      options: [
        { value: 'bars', label: L('Balken', 'Bars') },
        { value: 'cards', label: L('Karten', 'Cards') },
      ],
      default: 'bars',
      help: L('Karten gibt es bis 16 Elemente, darüber werden es Balken.', 'Cards are used up to 16 elements, above that you get bars.'),
      visibleIf: (v) => v.mode === 'selbst' || v.mode === 'schritt' || v.mode === 'rennen',
    },
    {
      key: 'tg',
      type: 'boolean',
      label: L('Herkunft als Buchstabe zeigen', 'Show origin as a letter'),
      default: true,
      help: L('Bei gleichen Werten: so sieht man, ob ihre Reihenfolge erhalten bleibt (stabil).', 'With equal values: shows whether their order is kept (stable).'),
      visibleIf: (v) => v.inp === 'duplicates' && (v.mode === 'selbst' || v.mode === 'schritt' || v.mode === 'rennen'),
    },
    {
      key: 'stop',
      type: 'boolean',
      label: L('Bubble Sort mit vorzeitigem Abbruch', 'Bubble Sort with early exit'),
      default: false,
      visibleIf: (v) => v.mode === 'rennen',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Tempo', 'Speed'),
      options: [
        { value: '0', label: L('sehr langsam', 'very slow') },
        { value: '1', label: L('langsam', 'slow') },
        { value: '2', label: L('mittel', 'medium') },
        { value: '3', label: L('schnell', 'fast') },
        { value: '4', label: L('sehr schnell', 'very fast') },
      ],
      default: '2',
      visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen',
    },
    {
      key: 'mt',
      type: 'choice',
      label: L('Gezählt wird', 'What is counted'),
      options: [
        { value: 'comparisons', label: L('Vergleiche', 'Comparisons') },
        { value: 'moves', label: L('Vertauschungen bzw. Verschiebungen', 'Swaps or shifts') },
      ],
      default: 'comparisons',
      visibleIf: (v) => v.mode === 'aufwand',
    },
    {
      key: 'ca',
      type: 'choice',
      label: L('Eingabe für die Vorhersage', 'Input for the prediction'),
      options: [
        { value: 'sorted', label: L('günstig: schon sortiert', 'best case: sorted') },
        { value: 'random', label: L('zufällig (Mittel)', 'random (mean)') },
        { value: 'reversed', label: L('ungünstig: umgekehrt', 'worst case: reversed') },
      ],
      default: 'reversed',
      visibleIf: (v) => v.mode === 'aufwand',
    },
    {
      key: 'vp',
      type: 'boolean',
      label: L('Erst schätzen, dann aufdecken', 'Guess first, then reveal'),
      default: false,
      visibleIf: (v) => v.mode === 'aufwand',
    },
    {
      key: 'pg',
      type: 'text',
      label: L('Dein Tipp (Zahl)', 'Your guess (number)'),
      default: '',
      maxLength: 8,
      placeholder: L('eine Zahl', 'a number'),
      visibleIf: (v) => v.mode === 'aufwand' && v.vp === true,
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('⏮ Anfang', '⏮ Start'), visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen' },
    { id: 'prev', label: L('◀ Zurück', '◀ Back'), visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen' },
    { id: 'next', label: L('Vor ▶', 'Next ▶'), primary: true, visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen' },
    { id: 'last', label: L('Ende ⏭', 'End ⏭'), visibleIf: (v) => v.mode === 'schritt' || v.mode === 'rennen' },
    { id: 'swap', label: L('Tauschen', 'Swap'), primary: true, visibleIf: (v) => v.mode === 'selbst' },
    { id: 'reset', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode === 'selbst' },
    { id: 'shuffle', label: L('Neu mischen', 'Shuffle'), visibleIf: (v) => v.mode === 'selbst' },
    { id: 'guess', label: L('Prüfen und aufdecken', 'Check and reveal'), primary: true, visibleIf: (v) => v.mode === 'aufwand' && v.vp === true },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'selbst'
      ? L(
          'Tippe zwei Elemente an: Das ist ein Vergleich. Dann „Tauschen“. Wie wenige Vergleiche und Vertauschungen schaffst du?',
          'Tap two elements: that is one comparison. Then press "Swap". How few comparisons and swaps can you manage?',
        )
      : v.mode === 'schritt'
        ? L(
            'Die markierte Zeile im Code ist die, die gerade ausgeführt wird. Mit „Vor“ und „Zurück“ gehst du Schritt für Schritt, „Abspielen“ läuft von allein.',
            'The highlighted line in the code is the one being executed. "Next" and "Back" move step by step, "Play" runs on its own.',
          )
        : v.mode === 'rennen'
          ? L(
              'Alle drei bekommen dieselbe Eingabe. Ein Takt ist ein Vergleich oder eine Bewegung; wer zuerst fertig ist, hat die wenigsten Takte gebraucht.',
              'All three get the same input. One tick is a comparison or a move; whoever finishes first needed the fewest ticks.',
            )
          : v.mode === 'aufwand'
            ? L(
                'Gezählt werden Schritte, keine Zeit. Wähle n und beobachte, wie die Zahl der Vergleiche wächst – bei Verdopplung von n nicht auf das Doppelte.',
                'Steps are counted, not time. Choose n and watch how the number of comparisons grows – not doubling when n doubles.',
              )
            : L('Antwort antippen oder Nummer bzw. Zahl eingeben, dann „Prüfen“.', 'Tap an answer or enter its number or the figure, then "Check".'),
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'cmp', label: L('Vergleiche', 'Comparisons') },
    { key: 'mov', label: L('Vertauschungen bzw. Verschiebungen', 'Swaps or shifts') },
    { key: 'key', label: L('Aufwand bei diesem n', 'Cost at this n'), spoiler: true },
  ],
  presets: [
    { id: 'rev5', label: L('Bubble Sort: 5 Elemente umgekehrt (10 Vergleiche, 10 Vertauschungen)', 'Bubble Sort: 5 elements reversed (10 comparisons, 10 swaps)'), values: { mode: 'schritt', alg: 'bubble', inp: 'reversed', n: 5 } },
    { id: 'ins12', label: L('Insertion Sort: 12 zufällige Elemente', 'Insertion Sort: 12 random elements'), values: { mode: 'schritt', alg: 'insertion', inp: 'random', n: 12, sd: 3 } },
    { id: 'sorted-b0', label: L('Bubble Sort ohne Abbruch auf sortierter Reihung', 'Bubble Sort without early exit on a sorted array'), values: { mode: 'schritt', alg: 'bubble', inp: 'sorted', n: 8 } },
    { id: 'sorted-b1', label: L('Bubble Sort mit Abbruch auf sortierter Reihung', 'Bubble Sort with early exit on a sorted array'), values: { mode: 'schritt', alg: 'bubblestop', inp: 'sorted', n: 8 } },
    { id: 'sorted-sel', label: L('Selection Sort auf sortierter Reihung', 'Selection Sort on a sorted array'), values: { mode: 'schritt', alg: 'selection', inp: 'sorted', n: 8 } },
    { id: 'dups', label: L('Gleiche Werte: Selection Sort ist nicht stabil', 'Equal values: Selection Sort is not stable'), values: { mode: 'schritt', alg: 'selection', inp: 'duplicates', n: 7, sd: 7, tg: true } },
    { id: 'race-rnd', label: L('Wettlauf: 16 zufällige Elemente', 'Race: 16 random elements'), values: { mode: 'rennen', inp: 'random', n: 16, sd: 1, stop: false, sp: '3' } },
    { id: 'race-rev', label: L('Wettlauf: 16 Elemente umgekehrt', 'Race: 16 elements in reverse'), values: { mode: 'rennen', inp: 'reversed', n: 16, stop: true, sp: '3' } },
    { id: 'race-sorted', label: L('Wettlauf: schon sortiert', 'Race: already sorted'), values: { mode: 'rennen', inp: 'sorted', n: 16, stop: true, sp: '3' } },
    { id: 'cost-sel', label: L('Aufwand: Selection Sort (drei Kurven fallen zusammen)', 'Cost: Selection Sort (the three curves coincide)'), values: { mode: 'aufwand', alg: 'selection', mt: 'comparisons', n: 16, vp: false } },
    { id: 'cost-ins', label: L('Aufwand: Insertion Sort, erst schätzen', 'Cost: Insertion Sort, guess first'), values: { mode: 'aufwand', alg: 'insertion', mt: 'comparisons', n: 16, ca: 'reversed', vp: true, pg: '' } },
    { id: 'self', label: L('Selbst sortieren (6 Elemente)', 'Sort it yourself (6 elements)'), values: { mode: 'selbst', inp: 'random', ns: 6, sd: 4 } },
    { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 430);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    /* ---------------- Zustand ---------------- */
    const tween = new Tween(SLIDE_MS);
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    const algo = (): Algo => (isAlgo(p.alg) ? p.alg : 'bubble');
    const kind = (): InputKind => (isInputKind(p.inp) ? p.inp : 'random');
    const style = (n: number): ArrayStyle => (p.sty === 'cards' && n <= 16 ? 'cards' : 'bars');
    const speed = () => STEP_SPEEDS[Math.max(0, Math.min(4, Number(p.sp) || 0))]!;
    const tags = () => p.tg && kind() === 'duplicates';
    const inputLabel = (n: number) => tr({ random: 'inRandom', sorted: 'inSorted', reversed: 'inReversed', nearly: 'inNearly', duplicates: 'inDup' }[kind()], { n });

    // Schritt für Schritt
    let run: SortRun = runSort('bubble', []);
    const player = new StepPlayer<SortState>(run.steps);
    let prevState: SortState | null = null;

    // Wettlauf
    let racers: Racer[] = [];
    let raceT = 0;

    // Selbst sortieren
    let self: SelfState = newSelf();

    // Aufwand
    const curveCache = new Map<string, Curve>();
    let revealed = false;
    let verdict: CostState['verdict'] = null;

    // Üben
    let task: SortTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Aufbauen ---------------- */
    function rebuildSteps(): void {
      run = runSort(algo(), makeInput(kind(), p.n, p.sd));
      player.load(run.steps);
      prevState = null;
      tween.finish();
      ctx.clock.pause();
    }

    function rebuildRace(): void {
      const input = makeInput(kind(), p.n, p.sd);
      const first: Algo = p.stop ? 'bubblestop' : 'bubble';
      racers = ([first, 'selection', 'insertion'] as const).map((a) => makeRacer(a, runSort(a, input)));
      raceT = 0;
      seekRace(racers, 0);
      ctx.clock.pause();
    }

    function newSelf(): SelfState {
      const values = makeInput(kind(), p.ns, p.sd);
      const ref = (a: Algo) => runSort(a, values, { lite: true }).counters;
      return {
        values,
        ids: values.map((_, i) => i),
        sel: [],
        compares: 0,
        swaps: 0,
        last: isSorted(values) ? 'already' : 'start',
        pair: null,
        prev: null,
        anim: 1,
        style: style(values.length),
        tags: tags(),
        ref: { bubble: ref('bubble'), selection: ref('selection'), insertion: ref('insertion'), minSwaps: minSwaps(values), distinct: !hasDuplicates(values) },
      };
    }

    function curve(a: Algo, k: CostKind, m: Metric): Curve {
      const key = `${a}|${k}|${m}`;
      let c = curveCache.get(key);
      if (!c) curveCache.set(key, (c = costCurve(a, k, m)));
      return c;
    }

    const metric = (): Metric => (p.mt === 'moves' ? 'moves' : 'comparisons');
    const costKind = (): CostKind => (COST_KINDS as readonly string[]).includes(p.ca) ? (p.ca as CostKind) : 'reversed';
    const exactCost = (): number => curve(algo(), costKind(), metric()).find((q) => q.n === p.n)?.v ?? 0;

    /* ---------------- Aktionen ---------------- */
    function noteStep(before: SortState, moved: number): void {
      prevState = before;
      if (moved === 1 && !still()) tween.play(Math.min(SLIDE_MS, 700 / speed()));
      else tween.finish();
      if (speed() <= 2 || !ctx.clock.playing) ctx.announce(player.describe(ctx.lang));
    }

    function stepBy(delta: number): void {
      if (mode() === 'rennen') {
        const total = raceLength(racers);
        raceT = delta > 0 ? Math.min(total, Math.floor(raceT + 1e-9) + 1) : Math.max(0, Math.ceil(raceT - 1e-9) - 1);
        seekRace(racers, raceT);
        if (raceT >= total) ctx.announce(tr('raceDone'));
        return;
      }
      const before = player.step.state;
      const moved = delta > 0 ? player.next() : player.prev();
      if (moved) noteStep(before, 1);
    }

    function selfTap(i: number): void {
      const s = self;
      if (s.last === 'solved' || s.last === 'already') return;
      if (s.last === 'swap' || s.sel.length === 2) s.sel = [];
      if (s.sel.includes(i)) s.sel = s.sel.filter((x) => x !== i);
      else s.sel = [...s.sel, i].sort((a, b) => a - b);
      s.anim = 1;
      if (s.sel.length === 2) {
        s.compares++;
        s.pair = [s.values[s.sel[0]!]!, s.values[s.sel[1]!]!];
        s.last = 'compare';
      } else s.last = s.sel.length === 1 ? 'pick' : 'start';
      ctx.announce(selfMessage(viewFor(), s));
    }

    function selfSwap(): void {
      const s = self;
      if (s.sel.length !== 2 || s.last !== 'compare') return;
      const [a, b] = s.sel as [number, number];
      s.prev = { ...selfState(s), values: [...s.values], ids: [...s.ids] };
      const values = [...s.values];
      const ids = [...s.ids];
      [values[a], values[b]] = [values[b]!, values[a]!];
      [ids[a], ids[b]] = [ids[b]!, ids[a]!];
      s.pair = [s.values[a]!, s.values[b]!];
      s.values = values;
      s.ids = ids;
      s.swaps++;
      s.last = isSorted(values) ? 'solved' : 'swap';
      if (!still()) tween.play(SLIDE_MS);
      else tween.finish();
      ctx.announce(selfMessage(viewFor(), s));
    }

    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id === 'swap') selfSwap();
      else if (id.startsWith('e')) selfTap(Number(id.slice(1)));
      refresh();
    }

    function runGuess(): void {
      const g = Number(p.pg.trim().replace(',', '.').replace('−', '-'));
      revealed = true;
      if (p.pg.trim() === '' || !Number.isFinite(g)) {
        verdict = 'invalid';
        revealed = false;
        return;
      }
      const exact = exactCost();
      const tolerance = costKind() === 'random' ? Math.max(1, exact * 0.1) : 0;
      verdict = Math.abs(g - exact) <= tolerance + 1e-9 ? 'ok' : g < exact ? 'low' : 'high';
      ctx.announce(tr(verdict === 'ok' ? 'costOk' : verdict === 'low' ? 'costLow' : 'costHigh', { v: fmtNum(exact) }));
    }

    function runCheck(): void {
      const res = checkTask(task, p.qa);
      qVerdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    const fmtNum = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : ctx.fmt.num(x, 1));

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const m = mode();
      let key: string | null = null;
      if (m === 'schritt') {
        const c = player.step.counters;
        ctx.readout('info', tr('rdStep', { k: player.index + 1, n: player.length }));
        ctx.readout('cmp', String(c.comparisons ?? 0));
        ctx.readout('mov', String(c[counterNames(algo())[1]] ?? 0));
      } else if (m === 'rennen') {
        ctx.readout('info', tr('rdRace', { t: Math.floor(raceT + 1e-9), n: raceLength(racers) }));
        ctx.readout('cmp', racers.map((r) => `${r.player.step.counters.comparisons ?? 0}`).join(' / '));
        ctx.readout('mov', racers.map((r) => `${(r.player.step.counters.swaps ?? 0) + (r.player.step.counters.shifts ?? 0)}`).join(' / '));
      } else if (m === 'selbst') {
        ctx.readout('info', tr('rdSelf', { c: self.compares, s: self.swaps }));
        ctx.readout('cmp', String(self.compares));
        ctx.readout('mov', String(self.swaps));
        ctx.setAction('swap', { enabled: self.sel.length === 2 && self.last === 'compare' });
      } else if (m === 'aufwand') {
        ctx.readout('info', tr('rdCost', { n: p.n, alg: ALGO_NAME[algo()][ctx.lang] }));
        ctx.readout('cmp', null);
        ctx.readout('mov', null);
        if (!(p.vp && !revealed)) key = tr('rdKey', { kind: tr({ sorted: 'kindSorted', random: 'kindRandom', reversed: 'kindReversed' }[costKind()]), v: fmtNum(exactCost()) });
      } else {
        ctx.readout('info', tr('rdScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('cmp', null);
        ctx.readout('mov', null);
      }
      ctx.readout('key', key);
    }

    function canvasLabel(): void {
      const k = { selbst: 'canvasSelf', schritt: 'canvasSteps', rennen: 'canvasRace', aufwand: 'canvasCost', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    }

    function refresh(): void {
      updateReadouts();
      ctx.requestRender();
    }

    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        still: still(),
        compact: surface.width < 560,
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (px >= h.r.x && px <= h.r.x + h.r.w && py >= h.r.y && py <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: tap,
    });

    // Anfangszustand
    rebuildSteps();
    rebuildRace();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (fresh || any('alg', 'inp', 'n', 'sd')) rebuildSteps();
        if (fresh || any('stop', 'inp', 'n', 'sd')) rebuildRace();
        if (fresh || any('inp', 'ns', 'sd', 'sty', 'tg')) self = newSelf();
        if (any('mode')) ctx.clock.pause();
        if (fresh || any('alg', 'ca', 'n', 'mt', 'vp')) {
          revealed = false;
          verdict = null;
        }
        if (changed.has('pg') && verdict !== 'ok') {
          verdict = null;
          if (p.vp) revealed = false;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'first') {
          if (mode() === 'rennen') {
            raceT = 0;
            seekRace(racers, 0);
          } else {
            const before = player.step.state;
            if (player.first()) noteStep(before, 2);
          }
        } else if (id === 'last') {
          if (mode() === 'rennen') {
            raceT = raceLength(racers);
            seekRace(racers, raceT);
            ctx.announce(tr('raceDone'));
          } else {
            const before = player.step.state;
            if (player.last()) noteStep(before, 2);
          }
        } else if (id === 'next') stepBy(1);
        else if (id === 'prev') stepBy(-1);
        else if (id === 'swap') selfSwap();
        else if (id === 'reset') self = newSelf();
        else if (id === 'shuffle') {
          ctx.set({ sd: (p.sd % 99) + 1 });
          return;
        } else if (id === 'guess') runGuess();
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const h = Math.min(dt, 0.1);
        if (mode() === 'schritt') {
          if (player.atEnd) player.first();
          const before = player.step.state;
          const taken = player.advance(h, speed());
          if (taken > 0) noteStep(before, taken);
          if (player.atEnd) {
            ctx.clock.pause();
            ctx.announce(player.describe(ctx.lang));
          }
        } else if (mode() === 'rennen') {
          const total = raceLength(racers);
          if (raceT >= total) raceT = 0;
          raceT = Math.min(total, raceT + h * speed() * RACE_RATE);
          seekRace(racers, raceT);
          if (raceT >= total) {
            ctx.clock.pause();
            ctx.announce(tr('raceDone'));
          }
        } else ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        raceT = 0;
        seekRace(racers, 0);
        player.first();
        prevState = null;
        tween.finish();
        refresh();
      },
      hiddenChange() {
        updateReadouts();
      },
      render() {
        surface.begin();
        const v = viewFor();
        hits = [];
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const slide = tween.value;
        switch (mode()) {
          case 'selbst': {
            self.anim = slide;
            self.style = style(self.values.length);
            self.tags = tags();
            drawSelf(v, r, self);
            break;
          }
          case 'schritt': {
            const s: StepsState = { algo: algo(), run, player, prev: prevState, anim: slide, style: style(run.input.length), tags: tags(), inputLabel: inputLabel(run.input.length) };
            drawSteps(v, r, s);
            break;
          }
          case 'rennen': {
            const s: RaceState = { racers, t: raceT, style: style(p.n), tags: tags(), inputLabel: inputLabel(p.n) };
            drawRace(v, r, s);
            break;
          }
          case 'aufwand': {
            const a = algo();
            const m = metric();
            const s: CostState = {
              algo: a,
              metric: m,
              n: p.n,
              kind: costKind(),
              curves: { sorted: curve(a, 'sorted', m), random: curve(a, 'random', m), reversed: curve(a, 'reversed', m) },
              predict: p.vp,
              revealed,
              guess: p.pg,
              verdict,
              hidden: ctx.isHidden('key'),
            };
            drawCost(v, r, s);
            break;
          }
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict: qVerdict, tries: qTries, score });
            break;
        }
        if (tween.running) ctx.requestRender();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
