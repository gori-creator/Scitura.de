import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { big, type Lang, type View } from './common';
import { CURVES, curveOf, icePairs, SETS, setOf } from './data';
import { bestDegree, bestLine, correlation, degreeErrors, MAX_DEGREE, MAX_STEPS, mse, predict, type Point } from './model';
import { PRESETS } from './presets';
import { curveMessage, drawCurve, type CurveState } from './scene-curve';
import { descentData, descentMessage, drawDescent, type DescentData, type DescentState } from './scene-descent';
import { drawError, errorMessage, type ErrorState } from './scene-error';
import { drawForecast, forecastMessage, outlierPoints, partialCorrelation, type Case, type ForecastState } from './scene-forecast';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRate, rateMessage, rateRuns, VERDICT_KEY, type RateRun, type RateState } from './scene-rate';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import type { Plot } from './plot';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'fehler' | 'abstieg' | 'rate' | 'vorhersage' | 'kurve' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 0.6;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const fallIs =
  (...cases: Case[]) =>
  (v: Values) =>
    v.mode === 'vorhersage' && cases.includes(v.fall as Case);
const usesSet = (v: Values) => is('fehler', 'abstieg', 'rate')(v) || fallIs('bereich', 'ausreisser')(v);

export const intOf = (s: unknown, lo: number, hi: number): number => Math.max(lo, Math.min(hi, /^\d{1,4}$/.test(String(s)) ? Number(s) : lo));

/**
 * Lineare Regression als erstes Lernverfahren: Fehler sehen, Gradientenabstieg,
 * Lernrate, Vorhersage und Grenzen, krumme Daten und Aufgaben. Alle Daten sind erfunden.
 */
export default defineSimulation({
  id: 'lineare-regression',
  animated: true,
  animatedIf: is('abstieg', 'rate'),
  layout: { aspect: 1.45, aspectNarrow: 0.62, aspectPhone: 0.61 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'fehler', label: L('Fehler sehen', 'Seeing the error') },
        { value: 'abstieg', label: L('Gradientenabstieg', 'Gradient descent') },
        { value: 'rate', label: L('Lernrate', 'Learning rate') },
        { value: 'vorhersage', label: L('Vorhersage und Grenzen', 'Prediction and limits') },
        { value: 'kurve', label: L('Krumme Daten', 'Curved data') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'fehler',
    },
    {
      key: 'fall',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'bereich', label: L('Datenbereich', 'Data range') },
        { value: 'ausreisser', label: L('Ausreißer', 'Outlier') },
        { value: 'ursache', label: L('Ursache', 'Cause') },
      ],
      default: 'bereich',
      visibleIf: is('vorhersage'),
    },
    { key: 'ds', type: 'choice', label: L('Daten', 'Data'), options: SETS.map((s) => ({ value: s.id, label: s.label })), default: 'eis', visibleIf: usesSet },
    { key: 'm', type: 'number', label: L('Steigung m', 'Slope m'), min: -12, max: 12, step: 0.1, default: 3, visibleIf: is('fehler') },
    { key: 'b', type: 'number', label: L('Achsenabschnitt b', 'Intercept b'), min: -150, max: 150, step: 1, default: 20, visibleIf: is('fehler') },
    { key: 'sq', type: 'boolean', label: L('Fehlerquadrate zeigen', 'Show squared errors'), default: true, visibleIf: is('fehler') },
    { key: 'best', type: 'boolean', label: L('Beste Gerade einblenden', 'Show the best line'), default: false, visibleIf: is('fehler') },
    { key: 'zen', type: 'boolean', label: L('x um den Mittelwert verschieben (zentrieren)', 'Shift x by the mean (centring)'), default: true, visibleIf: is('abstieg', 'rate') },
    { key: 'w0', type: 'number', label: L('Start: Steigung w', 'Start: slope w'), min: -200, max: 200, step: 1, default: 0, visibleIf: is('abstieg', 'rate') },
    { key: 'c0', type: 'number', label: L('Start: Höhe c', 'Start: height c'), min: -200, max: 200, step: 1, default: 0, visibleIf: is('abstieg', 'rate') },
    { key: 'lr', type: 'number', label: L('Lernrate η', 'Learning rate η'), min: 0.01, max: 1.5, step: 0.01, default: 0.3, visibleIf: is('abstieg') },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 3, control: false },
    { key: 'r1', type: 'number', label: L('Lernrate links (oben)', 'Learning rate left (top)'), min: 0.01, max: 1.5, step: 0.01, default: 0.05, visibleIf: is('rate') },
    { key: 'r2', type: 'number', label: L('Lernrate Mitte', 'Learning rate middle'), min: 0.01, max: 1.5, step: 0.01, default: 0.6, visibleIf: is('rate') },
    { key: 'r3', type: 'number', label: L('Lernrate rechts (unten)', 'Learning rate right (bottom)'), min: 0.01, max: 1.5, step: 0.01, default: 1.05, visibleIf: is('rate') },
    { key: 'xv', type: 'number', label: L('Vorhersage an der Stelle x', 'Prediction at x'), min: -20, max: 100, step: 0.5, default: 35, visibleIf: fallIs('bereich') },
    { key: 'mit', type: 'boolean', label: L('Ausreißer dazunehmen', 'Include the outlier'), default: true, visibleIf: fallIs('ausreisser') },
    { key: 'ox', type: 'number', label: L('Ausreißer: x', 'Outlier: x'), min: -20, max: 60, step: 0.5, default: 28, visibleIf: fallIs('ausreisser') },
    { key: 'oy', type: 'number', label: L('Ausreißer: y', 'Outlier: y'), min: -50, max: 250, step: 1, default: 40, visibleIf: fallIs('ausreisser') },
    { key: 'gem', type: 'boolean', label: L('Gemeinsame Ursache zeigen', 'Show the common cause'), default: false, visibleIf: fallIs('ursache') },
    { key: 'kd', type: 'choice', label: L('Krumme Daten', 'Curved data'), options: CURVES.map((s) => ({ value: s.id, label: s.label })), default: 'giessen', visibleIf: is('kurve') },
    { key: 'hg', type: 'number', label: L('Grad der biegsamen Kurve', 'Degree of the flexible curve'), min: 3, max: MAX_DEGREE, step: 1, default: 8, visibleIf: is('kurve') },
    { key: 'test', type: 'boolean', label: L('Testpunkte zeigen', 'Show test points'), default: true, visibleIf: is('kurve') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('abstieg', 'rate') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('abstieg') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('abstieg') },
    { id: 'ten', label: L('10 Schritte weiter', '10 steps on'), visibleIf: is('abstieg') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('abstieg', 'rate') },
    { id: 'own', label: L('Beste Gerade einblenden', 'Show the best line'), visibleIf: is('fehler') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('fehler')(v)
      ? L('Stelle Steigung und Achsenabschnitt so ein, dass die Quadrate zusammen möglichst klein sind.', 'Set slope and intercept so that the squares together are as small as possible.')
      : is('abstieg')(v)
        ? L('Sage vor jedem Schritt voraus, wohin der Punkt geht. Tippe auf die Karte, um den Start zu setzen.', 'Before each step predict where the point goes. Tap on the map to set the start.')
        : is('rate')(v)
          ? L('Gleiche Daten, gleicher Start, drei Schrittweiten. Spiele ab und vergleiche.', 'Same data, same start, three step sizes. Play and compare.')
          : fallIs('ausreisser')(v)
            ? L('Tippe ins Diagramm, um den Ausreißer zu verschieben.', 'Tap in the chart to move the outlier.')
            : is('vorhersage')(v)
              ? L('Wie weit darf man der Geraden trauen?', 'How far can you trust the line?')
              : is('kurve')(v)
                ? L('Welche Kurve sagt neue Punkte am besten voraus? Tippe in die Tabelle, um den Grad zu wählen.', 'Which curve predicts new points best? Tap in the table to choose the degree.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    /** Gesperrter Knopf im verdeckten Zustand: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;
    let pointer = { x: 0, y: 0 };
    let tapPlot: Plot | null = null;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let cacheKey = '';
    let cached: DescentData | null = null;
    let runsKey = '';
    let runs: RateRun[] = [];

    const veiled = () => ctx.isHidden('res');
    const set = () => setOf(String(p.ds));
    const start = () => ({ w: Number(p.w0), c: Number(p.c0) });

    const descentState = (): DescentState => ({ set: set(), centred: Boolean(p.zen), start: start(), rate: Number(p.lr), at: intOf(p.st, 0, MAX_STEPS), hidden: veiled() });
    const data = (): DescentData => {
      const key = [p.ds, p.zen, p.w0, p.c0, p.lr].join('§');
      if (key !== cacheKey || !cached) {
        cacheKey = key;
        cached = descentData(set(), Boolean(p.zen), start(), Number(p.lr));
      }
      return cached;
    };
    const rateState = (): RateState => ({
      set: set(),
      centred: Boolean(p.zen),
      start: start(),
      rates: [Number(p.r1), Number(p.r2), Number(p.r3)],
      at: p.st === '0' && clockT === null ? MAX_STEPS : intOf(p.st, 0, MAX_STEPS),
      hidden: veiled(),
    });
    const rateData = (): RateRun[] => {
      const key = [p.ds, p.zen, p.w0, p.c0, p.r1, p.r2, p.r3].join('§');
      if (key !== runsKey) {
        runsKey = key;
        runs = rateRuns(rateState());
      }
      return runs;
    };
    const errorState = (): ErrorState => ({ set: set(), line: { m: Number(p.m), b: Number(p.b) }, squares: Boolean(p.sq), showBest: Boolean(p.best), hidden: veiled() });
    const outlier = (): Point => [Number(p.ox), Number(p.oy)];
    const forecastState = (): ForecastState => ({ fall: p.fall as Case, set: set(), xv: Number(p.xv), outlier: outlier(), withOutlier: Boolean(p.mit), cause: Boolean(p.gem) && !veiled(), hidden: veiled() });
    const curveState = (): CurveState => ({ set: curveOf(String(p.kd)), high: Number(p.hg), showTest: Boolean(p.test), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'fehler') return errorMessage(tv, errorState()).text;
      if (m === 'abstieg') return descentMessage(tv, descentState(), data()).text;
      if (m === 'rate') return rateMessage(tv, rateState(), rateData()).text;
      if (m === 'vorhersage') return forecastMessage(tv, forecastState()).text;
      if (m === 'kurve') return curveMessage(tv, curveState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'fehler') {
        const b = bestLine(set().points);
        return tr('mseBest', { l: `m = ${f.num(b.m, 2)}, b = ${f.num(b.b, 2)}`, e: big(tv, mse(set().points, b)) });
      }
      if (m === 'abstieg') {
        const d = data();
        const k = Math.min(intOf(p.st, 0, MAX_STEPS), d.trace.length - 1);
        return tr('nowValues', { w: big(tv, d.trace[k]!.w), c: big(tv, d.trace[k]!.c), e: big(tv, d.trace[k]!.loss) });
      }
      if (m === 'vorhersage' && p.fall === 'bereich') return tr('forecastValue', { y: f.num(predict(bestLine(set().points), Number(p.xv)), 0), u: set().yUnit[lang] });
      if (m === 'rate') return rateData().map((x) => `η = ${f.num(x.rate, 2)} (${tr(VERDICT_KEY[x.verdict])})`).join(' · ');
      if (m === 'vorhersage' && p.fall === 'ausreisser') {
        const s = forecastState();
        const a = f.num(bestLine(s.set.points).m, 2);
        return s.withOutlier ? tr('rOut', { a, b: f.num(bestLine(outlierPoints(s)).m, 2) }) : tr('rOutOff', { a });
      }
      if (m === 'vorhersage') return tr('rCause', { r: f.num(correlation(icePairs), 2), p: f.num(partialCorrelation(), 2) });
      if (m === 'kurve') {
        const s = curveState();
        const list = degreeErrors(s.set.train, s.set.test);
        const g = bestDegree(list);
        return s.showTest ? tr('rCurve', { g, e: big(tv, list[g - 1]!.test) }) : tr('rCurveTrain', { d: s.high, e: big(tv, list[s.high - 1]!.train, 2) });
      }
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', blocked && veiled() ? tr('locked') : message());
      ctx.readout('res', result());
      ctx.setAction('own', { label: ctx.t(p.best ? 'bestOff' : 'bestOn') });
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }
    const lastStep = () => (mode() === 'abstieg' ? data().trace.length - 1 : MAX_STEPS);
    /** Verdeckt wäre das die Lösung: ansagen statt wortlos nichts zu tun. */
    function lock(): void {
      blocked = true;
      ctx.announce(tr('locked'));
    }
    function goTo(n: number): void {
      if (veiled() && (mode() === 'rate' || n > intOf(p.st, 0, MAX_STEPS))) {
        lock();
        return;
      }
      const next = String(Math.max(0, Math.min(lastStep(), n)));
      if (String(p.st) !== next) ctx.set({ st: next });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tapChart(): void {
      if (!tapPlot || ctx.locked) return;
      const x = tapPlot.invX(pointer.x);
      const y = tapPlot.invY(pointer.y);
      halt();
      if (mode() === 'abstieg') {
        const clamp = (q: number) => Math.round(Math.max(-200, Math.min(200, q)));
        ctx.set({ w0: clamp(x), c0: clamp(y), st: '0' });
      } else ctx.set({ ox: Math.round(Math.max(-20, Math.min(60, x)) * 2) / 2, oy: Math.round(Math.max(-50, Math.min(250, y))), mit: true });
      ctx.announce(message());
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      blocked = false;
      if (kind === 'chart') tapChart();
      else if (kind === 'hg') ctx.set({ hg: Number(a) });
      else if (kind === 'opt' && verdict !== 'ok') ctx.set({ qa: a }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        blocked = false;
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('ds')) {
            const s = set().start;
            ctx.set({ m: s.m, b: s.b, xv: s.xv, ox: s.ox, oy: s.oy });
          }
          if (any('ds', 'zen', 'w0', 'c0', 'lr', 'mode') && !changed.has('st')) ctx.set({ st: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'ds', 'zen', 'w0', 'c0', 'lr', 'r1', 'r2', 'r3')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'own') {
          if (!veiled() || p.best) {
            ctx.set({ best: !p.best });
            return;
          }
          lock();
        } else {
          halt();
          const at = intOf(p.st, 0, MAX_STEPS);
          if (id === 'first') {
            if (mode() === 'rate' && !veiled()) clockT = 0;
            goTo(0);
          } else if (id === 'last') goTo(mode() === 'rate' ? 0 : lastStep());
          else goTo(at + (id === 'prev' ? -1 : id === 'ten' ? 10 : 1));
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!is('abstieg', 'rate')(p) || veiled()) {
          ctx.clock.pause();
          if (is('abstieg', 'rate')(p)) {
            lock();
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          // In der Lernratenansicht steht „0“ im Ruhezustand für das Ende
          if (mode() === 'rate' || intOf(p.st, 0, MAX_STEPS) >= lastStep()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME * (prefersReducedMotion() ? 2 : 1)) return;
        clockT = 0;
        if (intOf(p.st, 0, MAX_STEPS) >= lastStep()) {
          halt();
          if (mode() === 'rate') goTo(0);
        } else goTo(intOf(p.st, 0, MAX_STEPS) + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        blocked = false;
        if (!veiled() || mode() !== 'rate') goTo(0);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        tapPlot = null;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'fehler') drawError(v, r, errorState());
        else if (m === 'abstieg') {
          tapPlot = drawDescent(v, r, descentState(), data()).map;
          v.hit('chart-map', tapPlot.area);
        } else if (m === 'rate') drawRate(v, r, rateState(), rateData());
        else if (m === 'vorhersage') {
          const res = drawForecast(v, r, forecastState());
          if (p.fall === 'ausreisser' && res.plot) {
            tapPlot = res.plot;
            v.hit('chart-out', res.plot.area);
          }
        } else if (m === 'kurve') drawCurve(v, r, curveState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Start und Ausreißer haben Regler; hier nur die Schaltflächen im Bild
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
