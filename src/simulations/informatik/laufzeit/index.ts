import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { big } from './chart';
import type { Lang, View } from './common';
import { BOUNDS, CLASSES, isGrowth, racerValue, smallestN0, TERM, type Bound, type Growth, type Span } from './growth';
import { MEASURES, measure, type MeasureId } from './measure';
import { CASE_ALGOS, casesOf, DOUBLINGS, isSearch, makePuzzle, MAX_BOXES, MAX_COUNT_N, MAX_SET, MIN_BOXES, PROGRAM, PROGRAMS, tries, type CaseAlgo, type Doubling, type ProgramId } from './model';
import { PRESETS } from './presets';
import { boundMessage, drawBound, type BoundState } from './scene-bound';
import { caseMessage, caseState, drawCases, type CaseState } from './scene-cases';
import { countMessage, drawCount, type CountState } from './scene-count';
import { drawGrowth, growthMessage, type GrowthState } from './scene-growth';
import { drawMeasure, measureMessage, type MeasureState } from './scene-measure';
import { drawQuiz } from './scene-quiz';
import { drawSearch, searchMessage, solved, type SearchState } from './scene-search';
import { drawSecond, durationText, reach, secondMessage, wait, type SecondState, type SecondView } from './scene-second';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });
const same = (s: string) => L(s, s);

const MODES = ['zaehlen', 'messen', 'wachstum', 'sekunde', 'faelle', 'schranke', 'pnp', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer des Punktbilds beim Abspielen und je Auswahl beim Durchprobieren (Sekunden). */
const DOTS_TIME = 5;
const TRY_TIME = 0.35;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const classes = CLASSES.map((c) => ({ value: c, label: same(TERM[c]) }));
const numbers = (list: readonly number[]) => list.map((n) => ({ value: String(n), label: L(n.toLocaleString('de-DE').replaceAll('.', '\u202f'), n.toLocaleString('en-US').replaceAll(',', '\u202f')) }));

const PROGRAM_LABEL: Record<ProgramId, { de: string; en: string }> = {
  formel: L('Formel', 'formula'),
  schleife: L('eine Schleife', 'one loop'),
  zwei: L('zwei Schleifen hintereinander', 'two loops in a row'),
  doppelt: L('Schleife in der Schleife', 'loop inside a loop'),
  paare: L('jeder mit jedem (Paare)', 'everyone with everyone (pairs)'),
  halb: L('halbieren', 'halving'),
  nhalb: L('n-mal halbieren', 'halving n times'),
  auswahl: L('alle Auswahlen', 'all selections'),
};
const MEASURE_LABEL: Record<MeasureId, { de: string; en: string }> = { schleife: PROGRAM_LABEL.schleife, nhalb: PROGRAM_LABEL.nhalb, paare: PROGRAM_LABEL.paare };
const ALGO_LABEL: Record<CaseAlgo, { de: string; en: string }> = { linear: same('Linear Search'), binaer: same('Binary Search'), insertion: same('Insertion Sort'), quick: same('Quicksort') };

/**
 * Laufzeit und O-Notation: Schritte zählen, Zeit messen, Wachstum vergleichen,
 * „Was geht in einer Sekunde?“, drei Fälle, obere Schranke, Finden und prüfen.
 */
export default defineSimulation({
  id: 'laufzeit',
  animated: true,
  animatedIf: is('zaehlen', 'pnp'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zaehlen', label: L('Schritte zählen', 'Count steps') },
        { value: 'messen', label: L('Zeit messen', 'Measure time') },
        { value: 'wachstum', label: L('Wachstum vergleichen', 'Compare growth') },
        { value: 'sekunde', label: L('In einer Sekunde', 'In one second') },
        { value: 'faelle', label: L('Drei Fälle', 'Three cases') },
        { value: 'schranke', label: L('O-Notation', 'Big-O notation') },
        { value: 'pnp', label: L('Finden und prüfen', 'Find and check') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zaehlen',
    },
    // Schritte zählen
    { key: 'zp', type: 'choice', label: L('Programm', 'Program'), options: PROGRAMS.map((p) => ({ value: p, label: PROGRAM_LABEL[p] })), default: 'doppelt', visibleIf: is('zaehlen') },
    { key: 'zn', type: 'number', label: L('n', 'n'), min: 1, max: MAX_COUNT_N, step: 1, default: 8, visibleIf: (v) => is('zaehlen')(v) && v.zp !== 'auswahl' },
    { key: 'zk', type: 'number', label: L('n (Zahl der Dinge)', 'n (number of items)'), min: 1, max: MAX_SET, step: 1, default: 6, visibleIf: (v) => is('zaehlen')(v) && v.zp === 'auswahl' },
    { key: 'zg', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 8, control: false },
    // Zeit messen
    { key: 'mp', type: 'choice', label: L('Programm', 'Program'), options: MEASURES.map((p) => ({ value: p, label: MEASURE_LABEL[p] })), default: 'paare', visibleIf: is('messen') },
    // Wachstum
    { key: 'wa', type: 'choice', label: L('Verfahren A', 'Algorithm A'), options: classes, default: 'n', visibleIf: is('wachstum') },
    { key: 'wf', type: 'number', label: L('Faktor vor A', 'Factor of A'), min: 1, max: 200, step: 1, default: 1, visibleIf: is('wachstum') },
    { key: 'wb', type: 'choice', label: L('Verfahren B', 'Algorithm B'), options: classes, default: 'n2', visibleIf: is('wachstum') },
    { key: 'wg', type: 'number', label: L('Faktor vor B', 'Factor of B'), min: 1, max: 200, step: 1, default: 1, visibleIf: is('wachstum') },
    { key: 'ws', type: 'choice', label: L('Diagramm bis n =', 'Chart up to n ='), options: numbers([10, 20, 50, 200, 1000]), default: '20', visibleIf: is('wachstum') },
    { key: 'wn', type: 'number', label: L('Werte ablesen bei n', 'Read values at n'), min: 1, max: 1000, step: 1, default: 10, visibleIf: is('wachstum') },
    { key: 'wl', type: 'boolean', label: L('Achse in Zehnerpotenzen', 'Axis in powers of ten'), default: false, visibleIf: is('wachstum') },
    // In einer Sekunde
    {
      key: 'sv',
      type: 'choice',
      label: L('Frage', 'Question'),
      options: [
        { value: 'groesse', label: L('Wie groß darf n sein?', 'How large can n be?') },
        { value: 'dauer', label: L('Wie lange dauert es?', 'How long does it take?') },
      ],
      default: 'groesse',
      visibleIf: is('sekunde'),
    },
    {
      key: 'st',
      type: 'choice',
      label: L('Zeit', 'Time'),
      options: [
        { value: 's', label: L('1 Sekunde', '1 second') },
        { value: 'min', label: L('1 Minute', '1 minute') },
        { value: 'h', label: L('1 Stunde', '1 hour') },
        { value: 'tag', label: L('1 Tag', '1 day') },
        { value: 'jahr', label: L('1 Jahr', '1 year') },
      ],
      default: 's',
      visibleIf: (v) => is('sekunde')(v) && v.sv === 'groesse',
    },
    { key: 'sn', type: 'choice', label: same('n'), options: numbers([10, 20, 30, 50, 100, 1000, 1000000]), default: '50', visibleIf: (v) => is('sekunde')(v) && v.sv === 'dauer' },
    {
      key: 'sp',
      type: 'choice',
      label: L('Schritte je Sekunde (Annahme)', 'Steps per second (assumption)'),
      options: [
        { value: '6', label: L('1 Million', '1 million') },
        { value: '9', label: L('1 Milliarde', '1 billion') },
        { value: '12', label: L('1 Billion', '1 trillion') },
      ],
      default: '9',
      visibleIf: is('sekunde'),
    },
    {
      key: 'sf',
      type: 'choice',
      label: L('Zweiter Rechner', 'Second computer'),
      options: [
        { value: '1', label: L('keiner', 'none') },
        { value: '2', label: L('2-mal so schnell', '2 times as fast') },
        { value: '10', label: L('10-mal so schnell', '10 times as fast') },
        { value: '1000', label: L('1000-mal so schnell', '1000 times as fast') },
      ],
      default: '1',
      visibleIf: is('sekunde'),
    },
    // Drei Fälle
    { key: 'fa', type: 'choice', label: L('Verfahren', 'Algorithm'), options: CASE_ALGOS.map((a) => ({ value: a, label: ALGO_LABEL[a] })), default: 'linear', visibleIf: is('faelle') },
    { key: 'fn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: 16, step: 1, default: 8, visibleIf: (v) => is('faelle')(v) && isSearch(v.fa as CaseAlgo) },
    { key: 'fs', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: 7, step: 1, default: 5, visibleIf: (v) => is('faelle')(v) && !isSearch(v.fa as CaseAlgo) },
    { key: 'fk', type: 'text', label: L('Gewählter Balken', 'Chosen bar'), default: '0', maxLength: 2, control: false },
    // O-Notation
    { key: 'oa', type: 'number', label: L('Faktor vor n²', 'Factor of n²'), min: 0, max: 5, step: 1, default: 3, visibleIf: is('schranke') },
    { key: 'ob', type: 'number', label: L('Faktor vor n', 'Factor of n'), min: 0, max: 20, step: 1, default: 5, visibleIf: is('schranke') },
    { key: 'oc', type: 'number', label: L('Feste Zahl', 'Constant'), min: 0, max: 100, step: 1, default: 10, visibleIf: is('schranke') },
    { key: 'og', type: 'choice', label: L('Schranke g(n)', 'Bound g(n)'), options: BOUNDS.map((b) => ({ value: b, label: same(TERM[b]) })), default: 'n2', visibleIf: is('schranke') },
    { key: 'of', type: 'number', label: L('Faktor C', 'Factor C'), min: 1, max: 30, step: 1, default: 4, visibleIf: is('schranke') },
    { key: 'om', type: 'number', label: L('Startwert n₀', 'Start value n₀'), min: 1, max: 60, step: 1, default: 3, visibleIf: is('schranke') },
    // Finden und prüfen
    { key: 'pn', type: 'number', label: L('Zahl der Kisten', 'Number of boxes'), min: MIN_BOXES, max: MAX_BOXES, step: 1, default: 6, visibleIf: is('pnp') },
    { key: 'ps', type: 'number', label: L('Kisten Nr.', 'Boxes no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('pnp') },
    { key: 'pl', type: 'boolean', label: L('Es gibt eine Lösung', 'There is a solution'), default: true, visibleIf: is('pnp') },
    { key: 'pz', type: 'text', label: L('Auswahl', 'Selection'), default: '0', maxLength: 3, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Neu vorhersagen', 'Predict again'), visibleIf: is('zaehlen') },
    { id: 'pnext', label: L('Nächstes Programm', 'Next program'), primary: true, visibleIf: is('zaehlen') },
    { id: 'measure', label: L('Messen', 'Measure'), primary: true, visibleIf: is('messen') },
    { id: 'clear', label: L('Messungen löschen', 'Delete measurements'), visibleIf: is('messen') },
    { id: 'empty', label: L('Alle wegnehmen', 'Take all out'), visibleIf: is('pnp') },
    { id: 'try', label: L('Nächste Auswahl', 'Next selection'), primary: true, visibleIf: is('pnp') },
    { id: 'boxes', label: L('Neue Kisten', 'New boxes'), visibleIf: is('pnp') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      zaehlen: L('Lies das Programm und tippe deine Vorhersage an. „Abspielen“ zeigt jede Ausführung.', 'Read the program and tap your prediction. “Play” shows every execution.'),
      messen: L('Tippe mehrmals auf „Messen“ und vergleiche.', 'Tap “Measure” several times and compare.'),
      wachstum: L('Tippe zwei Kurven an und ändere die Faktoren. Wo schneiden sie sich?', 'Tap two curves and change the factors. Where do they cross?'),
      sekunde: L('Schätze zuerst: Was bringt ein 1000-mal so schneller Rechner bei 2ⁿ?', 'Estimate first: what does a computer 1000 times as fast gain for 2ⁿ?'),
      faelle: L('Tippe einen Balken an und sieh dir eine passende Eingabe an.', 'Tap a bar and look at a matching input.'),
      schranke: L('Ändere C und n₀, bis die Schranke ab n₀ immer oben liegt.', 'Change C and n₀ until the bound is always on top from n₀ on.'),
      pnp: L('Suche zuerst selbst. „Abspielen“ probiert danach alle Auswahlen durch.', 'Search yourself first. “Play” then tries all selections.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.zaehlen;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Schon gezeigte Ausführungen beim Abspielen (Bruchteil), `null` = nicht abgespielt. */
    let played: number | null = null;
    let tryT = 0;
    // Messwerte bleiben im Speicher der Seite, nie im Link
    let runs: number[][] = [];
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const countState = (): CountState => {
      const id = p.zp as ProgramId;
      const n = id === 'auswahl' ? Number(p.zk) : Number(p.zn);
      const guess = (DOUBLINGS as readonly string[]).includes(String(p.zg)) ? (p.zg as Doubling) : null;
      const count = PROGRAM[id].count(n);
      return { id, n, guess, shown: played === null ? null : Math.min(count, Math.floor(played * count) + (count ? 1 : 0)), hidden: veiled() };
    };
    const measureState = (): MeasureState => ({ id: p.mp as MeasureId, runs });
    const growthState = (): GrowthState => ({
      a: { c: p.wa as Growth, k: Number(p.wf) },
      b: { c: p.wb as Growth, k: Number(p.wg) },
      span: Number(p.ws),
      n: Number(p.wn),
      log: !!p.wl,
      hidden: veiled(),
    });
    const secondState = (): SecondState => ({ view: p.sv as SecondView, speed: Number(p.sp), factor: Number(p.sf), span: p.st as Span, n: Number(p.sn), hidden: veiled() });
    const algo = () => p.fa as CaseAlgo;
    const cases = (): CaseState => caseState(algo(), Number(isSearch(algo()) ? p.fn : p.fs), /^\d+$/.test(String(p.fk)) ? Number(p.fk) : 0, veiled());
    const boundState = (): BoundState => ({ p: { a: Number(p.oa), b: Number(p.ob), c: Number(p.oc) }, g: p.og as Bound, c: Number(p.of), m: Number(p.om), hidden: veiled() });
    const searchState = (): SearchState => {
      const puzzle = makePuzzle(Number(p.pn), Number(p.ps), !!p.pl);
      const raw = /^\d+$/.test(String(p.pz)) ? Number(p.pz) : 0;
      return { puzzle, mask: raw < 2 ** puzzle.weights.length ? raw : 0, hidden: veiled() };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'zaehlen':
          return countMessage(tv, countState()).text;
        case 'messen':
          return measureMessage(tv, measureState()).text;
        case 'wachstum':
          return growthMessage(tv, growthState()).text;
        case 'sekunde':
          return secondMessage(tv, secondState()).text;
        case 'faelle':
          return caseMessage(tv, cases()).text;
        case 'schranke':
          return boundMessage(tv, boundState()).text;
        case 'pnp':
          return searchMessage(tv, searchState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'd') {
        halt();
        ctx.set({ zg: a });
      } else if (kind === 'curve' && isGrowth(a)) {
        // Die angetippte Kurve wird A, die bisherige A wird B
        if (a !== p.wa && a !== p.wb) ctx.set({ wa: a, wf: 1, wb: p.wa, wg: p.wf });
      } else if (kind === 'bar') ctx.set({ fk: a });
      else if (kind === 'go') {
        const last = casesOf(algo(), cases().n).bars.length - 1;
        ctx.set({ fk: String(a === 'best' ? 0 : a === 'worst' ? last : Math.floor(last / 2)) });
      } else if (kind === 'bound') ctx.set({ og: a as Bound });
      else if (kind === 'box') {
        halt();
        ctx.set({ pz: String(searchState().mask ^ (1 << Number(a))) });
      } else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      // Bei überlappenden Tippflächen zählt die nächste Mitte
      hit: (px, py) => {
        const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
        const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
        return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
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

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht. */
    function result(): string | null {
      const num = (x: number, d = 0) => big(tv, x, d);
      switch (mode()) {
        case 'zaehlen': {
          const s = countState();
          const q = PROGRAM[s.id];
          // Die Formel erst nach der Vorhersage, außer bei bewusst verdeckten Aufgaben
          return s.shown !== null || (!s.guess && !ctx.isHidden('res')) ? null : tr('rZaehlen', { k: num(q.count(s.n)), f: q.formula });
        }
        case 'wachstum': {
          const s = growthState();
          const n = Math.min(s.n, s.span);
          return tr('rWachstum', { n: num(n), a: num(racerValue(s.a, n), 1), b: num(racerValue(s.b, n), 1) });
        }
        case 'sekunde': {
          const s = secondState();
          const show = (c: Growth) => (s.view === 'dauer' ? durationText(tv, wait(s, c)[0]) : `n = ${num(reach(s, c)[0])}`);
          return tr('rSekunde', { a: show('n2'), b: show('2n') });
        }
        case 'faelle': {
          const c = casesOf(algo(), cases().n);
          return tr('rFaelle', { a: c.best, b: ctx.fmt.num(c.mean, 1), c: c.worst });
        }
        case 'schranke': {
          const s = boundState();
          const n0 = smallestN0(s.p, s.g, s.c);
          return tr('rSchranke', { c: s.c, n: n0 === null ? tr('rNoN0') : num(n0) });
        }
        case 'pnp': {
          const t = tries(searchState().puzzle);
          return tr(t.found === null ? 'rPnpNone' : 'rPnp', { k: t.count });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      played = null;
      tryT = 0;
    }
    /** Nächste Auswahl; `false`, wenn alle durch sind oder die Auswahl passt. */
    function nextTry(): boolean {
      const s = searchState();
      if (solved(s) || s.mask >= 2 ** s.puzzle.weights.length - 1) return false;
      ctx.set({ pz: String(s.mask + 1) });
      return true;
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('zp') && !changed.has('zg')) ctx.set({ zg: '' });
          if (any('fa', 'fn', 'fs') && !changed.has('fk')) ctx.set({ fk: '0' });
          if (any('pn', 'ps', 'pl') && !changed.has('pz')) ctx.set({ pz: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
          // Das betrachtete n bleibt im Diagramm
          if (changed.has('ws') && Number(p.wn) > Number(p.ws)) ctx.set({ wn: Number(p.ws) });
        }
        if (fresh || any('mode', 'zp', 'zn', 'zk', 'pn', 'ps', 'pl')) halt();
        if (fresh || changed.has('mp')) runs = [];
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'measure') {
          if (runs.length >= 3) runs = runs.slice(1);
          runs = [...runs, measure(p.mp as MeasureId, () => performance.now())];
          ctx.announce(message());
        } else if (id === 'clear') runs = [];
        else if (id === 'again' || id === 'pnext') {
          halt();
          ctx.set({ zg: '', ...(id === 'pnext' ? { zp: PROGRAMS[(PROGRAMS.indexOf(p.zp as ProgramId) + 1) % PROGRAMS.length]! } : {}) });
          ctx.announce(message());
        } else if (id === 'empty' || id === 'boxes') {
          halt();
          ctx.set({ pz: '0', ...(id === 'boxes' ? { ps: (Number(p.ps) % 99) + 1 } : {}) });
          ctx.announce(message());
        } else if (id === 'try') {
          halt();
          nextTry();
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        const step = Math.min(dt, 0.2);
        if (m === 'zaehlen' && !veiled()) {
          played = (played ?? 0) + step / DOTS_TIME;
          if (played >= 1) halt();
        } else if (m === 'pnp') {
          tryT += step;
          if (tryT < TRY_TIME) return;
          tryT -= TRY_TIME;
          if (!nextTry()) {
            halt();
            ctx.announce(message());
          }
        } else ctx.clock.pause();
        refresh();
      },
      resetTime() {
        played = null;
        tryT = 0;
        if (mode() === 'pnp') ctx.set({ pz: '0' });
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'zaehlen') drawCount(v, r, countState());
        else if (m === 'messen') drawMeasure(v, r, measureState());
        else if (m === 'wachstum') drawGrowth(v, r, growthState());
        else if (m === 'sekunde') drawSecond(v, r, secondState());
        else if (m === 'faelle') drawCases(v, r, cases());
        else if (m === 'schranke') drawBound(v, r, boundState());
        else if (m === 'pnp') drawSearch(v, r, searchState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
