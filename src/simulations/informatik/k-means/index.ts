import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { CASES, caseOf, SETS, setOf } from './data';
import { HEIGHT, storage, WIDTH, type PictureId } from './image';
import { bestSeries, distinctPoints, formatCenters, MAX_K, mismatches, parseCenters, run, startAnywhere, startFromPoints, type Result, type Step } from './model';
import type { MapGeometry } from './parts';
import { PRESETS } from './presets';
import { chooseMessage, drawChoose, type ChooseState } from './scene-choose';
import { colorData, colorMessage, drawColors, storageLines, type ColorState } from './scene-colors';
import { drawLimits, limitMessage, limitResult, type LimitState } from './scene-limits';
import { drawMyths, MYTHS, mythMessage, type MythState } from './scene-myths';
import { bestRun, drawStart, SHOWN_STARTS, startMessage, type StartState } from './scene-start';
import { drawStep, stepMessage, type StepState } from './scene-step';
import { drawQuiz, showSolution } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'schritt' | 'start' | 'wahl' | 'grenzen' | 'farben' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.1;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

export const intOf = (s: unknown, lo: number, hi: number): number => Math.max(lo, Math.min(hi, /^\d{1,4}$/.test(String(s)) ? Number(s) : lo));

/** Startzentren aus den Einstellungen: eigene (aus dem Link), Datenpunkte oder beliebige Orte. */
export function startCentres(dsId: string, k: number, art: string, seed: number, own: string): number[][] {
  const set = setOf(dsId);
  const fallback = art === 'orte' ? startAnywhere(set.domain, k, seed) : startFromPoints(set.points, k, seed);
  const mine = parseCenters(own, set.domain, k);
  return [...mine, ...fallback.slice(mine.length)];
}

/**
 * k-Means: Schritt für Schritt, Einfluss der Startwerte, Wahl von k, Grenzen,
 * Farben eines Bildes verringern, Irrtümer und Aufgaben. Alle Daten sind erfunden.
 */
export default defineSimulation({
  id: 'k-means',
  animated: true,
  animatedIf: is('schritt'),
  layout: { aspect: 1.5, aspectNarrow: 0.62, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'start', label: L('Startwerte', 'Start values') },
        { value: 'wahl', label: L('Wahl von k', 'Choosing k') },
        { value: 'grenzen', label: L('Grenzen', 'Limits') },
        { value: 'farben', label: L('Bildfarben', 'Picture colours') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schritt',
    },
    { key: 'ds', type: 'choice', label: L('Daten', 'Data'), options: SETS.map((s) => ({ value: s.id, label: s.label })), default: 'obst', visibleIf: is('schritt', 'start', 'wahl') },
    { key: 'k', type: 'number', label: L('Zahl der Gruppen k', 'Number of groups k'), min: 1, max: MAX_K, step: 1, default: 3, visibleIf: is('schritt', 'start') },
    {
      key: 'art',
      type: 'choice',
      label: L('Startzentren', 'Start centres'),
      options: [
        { value: 'punkte', label: L('auf Datenpunkten', 'on data points') },
        { value: 'orte', label: L('an beliebigen Orten', 'anywhere') },
      ],
      default: 'punkte',
      visibleIf: is('schritt', 'start'),
    },
    { key: 'sn', type: 'number', label: L('Startnummer', 'Start number'), min: 1, max: 99, step: 1, default: 1, help: L('Jede Nummer setzt die Zentren anders. Gleiche Nummer, gleiches Ergebnis.', 'Each number places the centres differently. Same number, same result.'), visibleIf: is('schritt') },
    {
      key: 'cs',
      type: 'text',
      label: L('Eigene Zentren', 'Own centres'),
      default: '',
      maxLength: 80,
      placeholder: L('2,5|3 7|8', '2.5|3 7|8'),
      help: L('x|y je Zentrum, durch Leerzeichen getrennt. Oder auf die Karte tippen.', 'x|y for each centre, separated by spaces. Or tap on the map.'),
      visibleIf: is('schritt'),
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 3, control: false },
    { key: 'sel', type: 'number', label: L('Gewählte Gruppe', 'Selected group'), min: 1, max: MAX_K, step: 1, default: 1, visibleIf: is('schritt') },
    { key: 'hs', type: 'number', label: L('Gewählter Start', 'Selected start'), min: 1, max: SHOWN_STARTS, step: 1, default: 1, visibleIf: is('start') },
    { key: 'wk', type: 'number', label: L('k im Vergleich', 'k in the comparison'), min: 1, max: 30, step: 1, default: 3, visibleIf: is('wahl') },
    { key: 'g', type: 'choice', label: L('Fall', 'Case'), options: CASES.map((c) => ({ value: c.id, label: c.label })), default: 'ringe', visibleIf: is('grenzen') },
    { key: 'nm', type: 'boolean', label: L('Achsen auf 0 bis 1 umrechnen', 'Rescale the axes to 0 to 1'), default: false, visibleIf: (v) => is('grenzen')(v) && v.g === 'einheiten' },
    {
      key: 'bild',
      type: 'choice',
      label: L('Pixelbild', 'Pixel picture'),
      options: [
        { value: 'haus', label: L('Haus und Baum', 'House and tree') },
        { value: 'obst', label: L('Obstschale', 'Fruit bowl') },
      ],
      default: 'haus',
      visibleIf: is('farben'),
    },
    { key: 'fk', type: 'number', label: L('Zahl der Farben k', 'Number of colours k'), min: 2, max: 16, step: 1, default: 4, visibleIf: is('farben') },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('schritt') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('schritt') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('schritt') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('schritt') },
    { id: 'again', label: L('Neue Startzentren', 'New start centres'), visibleIf: is('schritt') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('schritt')(v)
      ? L('Sag vor jedem Schritt voraus, was sich ändert. Tippe auf die Karte, um ein Zentrum selbst zu setzen.', 'Before each step predict what will change. Tap on the map to place a centre yourself.')
      : is('start')(v)
        ? L('Sechs Starts, dieselben Daten. Tippe eine Karte an.', 'Six starts, the same data. Tap a map.')
        : is('wahl')(v)
          ? L('Suche den Knick der Kurve. Tippe eine Spalte an.', 'Look for the bend of the curve. Tap a column.')
          : is('grenzen')(v)
            ? L('Sag voraus, wie k-Means teilt. Dann vergleiche.', 'Predict how k-means will split. Then compare.')
            : is('farben')(v)
              ? L('Wie viele Farben braucht das Bild, damit man es noch erkennt?', 'How many colours does the picture need to stay recognisable?')
              : is('irrtum')(v)
                ? L('Stimmt die Behauptung? Überlege, dann vergleiche die Karten.', 'Is the claim true? Think, then compare the maps.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 510);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    let pointer = { x: 0, y: 0 };
    let stepGeo: MapGeometry | null = null;
    let stepKey = '';
    let steps: Step[] = [];
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Verdeckt wurde versucht weiterzugehen: Hinweis statt stummer Sperre. */
    let blocked = false;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const allSteps = (): Step[] => {
      const key = [p.ds, p.k, p.art, p.sn, p.cs].join('§');
      if (key !== stepKey) {
        stepKey = key;
        steps = run(setOf(String(p.ds)).points, startCentres(String(p.ds), Number(p.k), String(p.art), Number(p.sn), String(p.cs)));
      }
      return steps;
    };
    const stepAt = () => intOf(p.st, 0, allSteps().length - 1);
    const stepState = (): StepState => ({ set: setOf(String(p.ds)), steps: allSteps(), at: stepAt(), sel: Math.min(Number(p.sel), Number(p.k)) - 1, hidden: veiled(), blocked });

    const startCache = new Map<string, StartState['runs']>();
    const startState = (): StartState => {
      const set = setOf(String(p.ds));
      const k = Number(p.k);
      const key = `${set.id}-${k}-${p.art}`;
      let runs = startCache.get(key);
      if (!runs) {
        runs = Array.from({ length: SHOWN_STARTS }, (_, i) => {
          const init = startCentres(set.id, k, String(p.art), i + 1, '');
          const list = run(set.points, init);
          const end = list[list.length - 1]!;
          return { init, centers: end.centers, labels: end.labels!, sse: end.sse!, rounds: end.round, seed: i + 1 };
        });
        startCache.set(key, runs);
      }
      return { set, k, runs, sel: Number(p.hs) - 1, hidden: veiled() };
    };
    const seriesCache = new Map<string, Result[]>();
    const chooseState = (): ChooseState => {
      const set = setOf(String(p.ds));
      let series = seriesCache.get(set.id);
      if (!series) seriesCache.set(set.id, (series = bestSeries(set.points, distinctPoints(set.points).length)));
      return { set, series, k: Math.min(Number(p.wk), series.length), hidden: veiled() };
    };
    const limitState = (): LimitState => ({ item: caseOf(String(p.g)), normed: Boolean(p.nm), hidden: veiled() });
    const colorState = (): ColorState => ({ id: String(p.bild) as PictureId, k: Number(p.fk), hidden: veiled() });
    const mythState = (): MythState => ({ which: Number(p.ir), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'schritt') return stepMessage(tv, stepState()).text;
      if (m === 'start') return startMessage(tv, startState()).text;
      if (m === 'wahl') return chooseMessage(tv, chooseState()).text;
      if (m === 'grenzen') return limitMessage(tv, limitState()).text;
      if (m === 'farben') return colorMessage(tv, colorState()).text;
      if (m === 'irrtum') return mythMessage(tv, mythState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'ueben') return null;
      // Immer anzeigen, sonst fehlt der Knopf „Aufdecken“
      if (veiled()) return '?';
      if (m === 'schritt') {
        const s = stepState();
        const e = s.steps[s.at]!.sse;
        return e === null ? null : `${tr('sseHead')}: ${f.num(e, 2)}`;
      }
      if (m === 'start') {
        const s = startState();
        const best = bestRun(s.runs);
        return tr('rBest', { n: best + 1, e: f.num(s.runs[best]!.sse, 2) });
      }
      if (m === 'wahl') {
        const s = chooseState();
        return tr('rWahl', { k: s.k, e: f.num(s.series[s.k - 1]!.sse, 2) });
      }
      if (m === 'grenzen') {
        const s = limitState();
        return s.item.truth ? tr('rWrong', { n: mismatches(limitResult(s.item, s.normed).labels, s.item.truth) }) : null;
      }
      if (m === 'farben') return `${storageLines(tv, Number(p.fk), false)[3]} ${tr('rBefore', { a: f.num(storage(WIDTH * HEIGHT, Number(p.fk)).before), o: f.num(colorData(colorState().id, Number(p.fk)).original) })}`;
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }
    function goTo(n: number): void {
      if (veiled() && n > stepAt()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      const next = String(Math.max(0, Math.min(allSteps().length - 1, n)));
      if (String(p.st) !== next) ctx.set({ st: next });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    /** Tipp auf die Karte: Das gewählte Zentrum wandert dorthin, dann ist das nächste dran. */
    function placeCentre(): void {
      if (!stepGeo || ctx.locked) return;
      const set = setOf(String(p.ds));
      const { plot } = stepGeo;
      const clamp = (x: number) => Math.round(Math.max(0, Math.min(set.domain, x)) * 10) / 10;
      const pos = [clamp(((pointer.x - plot.x) / plot.w) * set.domain), clamp(((plot.y + plot.h - pointer.y) / plot.h) * set.domain)];
      const k = Number(p.k);
      const sel = Math.min(Number(p.sel), k);
      const now = allSteps()[0]!.centers.map((c) => [...c]);
      now[sel - 1] = pos;
      halt();
      ctx.set({ cs: formatCenters(now), st: '0', sel: (sel % k) + 1 });
      ctx.announce(tr('placed', { g: sel, x: ctx.fmt.num(pos[0]!, 1), y: ctx.fmt.num(pos[1]!, 1) }));
    }
    function tap(id: string): void {
      blocked = false;
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'map') placeCentre();
      else if (kind === 'sel') ctx.set({ sel: Number(a) });
      else if (kind === 'step') goTo(Number(a) + 1);
      else if (kind === 'hs') ctx.set({ hs: Number(a) });
      else if (kind === 'wk') ctx.set({ wk: Number(a) });
      else if (kind === 'g') ctx.set({ g: caseOf(a).id });
      else if (kind === 'ir') ctx.set({ ir: Number(a) });
      else if (kind === 'opt' && verdict !== 'ok') ctx.set({ qa: a }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      if (mode() !== 'ueben' && kind !== 'map') ctx.announce(message());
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
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('ds') && !changed.has('cs')) ctx.set({ cs: '' });
          if (changed.has('art') && !changed.has('cs')) ctx.set({ cs: '' });
          if (changed.has('sn') && !changed.has('cs')) ctx.set({ cs: '' });
          if (any('ds', 'k', 'art', 'sn', 'cs') && !changed.has('st')) ctx.set({ st: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'ds', 'k', 'art', 'sn', 'cs')) {
          halt();
          blocked = false;
        }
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
        } else if (id === 'again') {
          halt();
          ctx.set({ sn: (Number(p.sn) % 99) + 1, cs: '', st: '0' });
          return;
        } else {
          halt();
          const at = stepAt();
          goTo(id === 'first' ? 0 : id === 'prev' ? at - 1 : id === 'next' ? at + 1 : allSteps().length - 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (mode() !== 'schritt' || veiled()) {
          ctx.clock.pause();
          if (mode() === 'schritt') {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (stepAt() >= allSteps().length - 1) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME * (prefersReducedMotion() ? 1.5 : 1)) return;
        clockT = 0;
        if (stepAt() >= allSteps().length - 1) halt();
        else goTo(stepAt() + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        blocked = false;
        if (mode() === 'schritt') goTo(0);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        stepGeo = null;
        if (m === 'schritt') stepGeo = drawStep(v, r, stepState());
        else if (m === 'start') drawStart(v, r, startState());
        else if (m === 'wahl') drawChoose(v, r, chooseState());
        else if (m === 'grenzen') drawLimits(v, r, limitState());
        else if (m === 'farben') drawColors(v, r, colorState());
        else if (m === 'irrtum') drawMyths(v, r, mythState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Die Karte ist über das Textfeld „Eigene Zentren“ auch ohne Maus zu bedienen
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
