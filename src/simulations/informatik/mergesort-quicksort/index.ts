import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  INPUT_KINDS,
  makeInput,
  makeMergeTask,
  makeSplitTask,
  MAX_OWN,
  mergeTrace,
  nextSide,
  parseOwn,
  PIVOT_RULES,
  playMerge,
  playSplit,
  quickTrace,
  RACE_SIZES,
  SHAPE_SIZES,
  splitSide,
  valuesOf,
  type InputKind,
  type PivotRule,
  type Side,
  type SortTrace,
} from './model';
import { PRESETS } from './presets';
import { compareMessage, drawCompare, type CompareState } from './scene-compare';
import { drawHand, handMessage, type HandNote, type HandState } from './scene-hand';
import { drawPivot, pivotMessage, pivotState, type PivotState } from './scene-pivot';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'merge' | 'quick' | 'pivot' | 'vergleich' | 'hand' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen und Dauer des Rennens. */
const STEP_TIME = 0.9;
const RACE_TIME = 12;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const steps = is('merge', 'quick');
const plays = is('merge', 'quick', 'vergleich');

const KIND_LABEL: Record<InputKind, { de: string; en: string }> = {
  zufall: L('zufällig', 'random'),
  sortiert: L('schon sortiert', 'already sorted'),
  umgekehrt: L('umgekehrt sortiert', 'sorted in reverse'),
  fast: L('fast sortiert', 'almost sorted'),
  gleich: L('viele gleiche Werte', 'many equal values'),
};
const RULE_LABEL: Record<PivotRule, { de: string; en: string }> = {
  letztes: L('letztes Element', 'last element'),
  erstes: L('erstes Element', 'first element'),
  mitte: L('mittleres Element', 'middle element'),
  zufall: L('zufälliges Element', 'random element'),
  median: L('Median aus drei', 'median of three'),
};
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Merge Sort und Quicksort: Schritt für Schritt mit Baum der Teile und Programm,
 * Pivot-Wahl und schlechtester Fall, Rennen gegen einfache Verfahren, selbst
 * mischen und zerlegen, Aufgaben.
 */
export default defineSimulation({
  id: 'mergesort-quicksort',
  animated: true,
  animatedIf: plays,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'merge', label: L('Merge Sort', 'Merge Sort') },
        { value: 'quick', label: L('Quicksort', 'Quicksort') },
        { value: 'pivot', label: L('Pivot und schlechtester Fall', 'Pivot and worst case') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'hand', label: L('Selbst machen', 'Do it yourself') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'merge',
    },
    { key: 'ei', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'zufall', visibleIf: steps },
    { key: 'en', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 8, visibleIf: (v) => steps(v) && v.ei !== 'eigene' },
    { key: 'se', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => steps(v) && ['zufall', 'fast', 'gleich'].includes(String(v.ei)) },
    {
      key: 'ew',
      type: 'text',
      label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'),
      default: '38 27 43 3 9 82 10',
      maxLength: 40,
      visibleIf: (v) => steps(v) && v.ei === 'eigene',
    },
    {
      key: 'pv',
      type: 'choice',
      label: L('Pivot', 'Pivot'),
      options: PIVOT_RULES.map((r) => ({ value: r, label: RULE_LABEL[r] })),
      default: 'letztes',
      visibleIf: is('quick', 'pivot', 'vergleich'),
    },
    { key: 'ms', type: 'text', label: L('Schritt', 'Step'), default: '34', maxLength: 4, control: false },
    { key: 'qs', type: 'text', label: L('Schritt', 'Step'), default: '14', maxLength: 4, control: false },
    { key: 'pi', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'sortiert', visibleIf: is('pivot') },
    { key: 'pn', type: 'choice', label: L('Zahl der Werte', 'Number of values'), options: SHAPE_SIZES.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '31', visibleIf: is('pivot') },
    { key: 'vi', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'zufall', visibleIf: is('vergleich') },
    { key: 'vn', type: 'choice', label: L('Zahl der Werte', 'Number of values'), options: RACE_SIZES.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '1024', visibleIf: is('vergleich') },
    { key: 'vt', type: 'text', label: L('Fortschritt in Promille', 'Progress per mille'), default: '1000', maxLength: 4, control: false },
    {
      key: 'hw',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: [
        { value: 'mischen', label: L('mischen (Merge Sort)', 'merge (Merge Sort)') },
        { value: 'zerlegen', label: L('zerlegen (Quicksort)', 'partition (Quicksort)') },
      ],
      default: 'mischen',
      visibleIf: is('hand'),
    },
    { key: 'hn', type: 'number', label: L('Zahl der Karten', 'Number of cards'), min: 4, max: 10, step: 1, default: 8, visibleIf: is('hand') },
    { key: 'hs', type: 'number', label: L('Karten Nr.', 'Cards no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('hand') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 10, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Reparieren einer Funktion füllt sich das Feld von selbst.', 'When you repair a function, this field fills itself.'),
      visibleIf: is('ueben'),
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: plays },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: steps },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: steps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: plays },
    { id: 'undo', label: L('Karte zurück', 'Undo card'), visibleIf: is('hand') },
    { id: 'restart', label: L('Noch einmal', 'Again'), visibleIf: is('hand') },
    { id: 'fresh', label: L('Neue Karten', 'New cards'), primary: true, visibleIf: is('hand') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('merge')(v)
      ? L('Sag vor jedem Schritt beim Mischen voraus: Kommt der nächste Wert von links oder von rechts?', 'Before each merging step predict: does the next value come from the left or the right?')
      : is('quick')(v)
        ? L('Zähle die Werte, die kleiner als der Pivot sind. Auf welchem Index landet er?', 'Count the values smaller than the pivot. At which index will it land?')
        : is('pivot')(v)
          ? L('Schätze zuerst: Welche Pivot-Regel ist bei dieser Eingabe schlecht? Dann antippen.', 'Estimate first: which pivot rule is bad for this input? Then tap it.')
          : is('vergleich')(v)
            ? L('Tippe zuerst: Wer gewinnt? Geh auf „Anfang“ und spiele das Rennen ab. Dann wechsle die Eingabe.', 'Guess first: who wins? Go to “Start” and play the race. Then change the input.')
            : is('hand')(v)
              ? L('Tippe den Stapel an, von dem oder auf den die nächste Karte wandert.', 'Tap the pile from which or to which the next card moves.')
              : L('Aufgabe lesen, Antwort antippen, eintragen oder Programm reparieren, dann „Prüfen“.', 'Read the task, tap or enter an answer or repair the program, then “Check”.'),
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit seit dem letzten Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    // Selbst machen
    let note: HandNote = null;
    let errors = 0;
    // Üben
    let task: SortTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const intOf = (s: unknown, hi: number) => Math.max(0, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : 0));

    // Nur neu berechnen, wenn sich die Eingabe ändert
    let traceKey = '';
    let trace: SortTrace | null = null;
    const stepsState = (): StepsState => {
      const algo = p.mode === 'quick' ? 'quick' : 'merge';
      const rule = p.pv as PivotRule;
      const own = p.ei === 'eigene';
      const input = own ? parseOwn(String(p.ew)) : makeInput(p.ei as InputKind, Number(p.en), Number(p.se));
      const key = `${algo}${algo === 'quick' ? rule : ''}${input.join()}`;
      if (key !== traceKey || !trace) [traceKey, trace] = [key, algo === 'merge' ? mergeTrace(input) : quickTrace(input, rule, Number(p.se))];
      return { algo, rule, trace, at: intOf(algo === 'merge' ? p.ms : p.qs, trace.steps.length - 1), hidden: veiled() };
    };
    let shapeKey = '';
    let shape: PivotState | null = null;
    const pivState = (): PivotState => {
      const key = `${p.pi},${p.pn},${p.pv}`;
      if (key !== shapeKey || !shape) {
        const n = Number(p.pn);
        [shapeKey, shape] = [key, pivotState(p.pi as InputKind, p.pv as PivotRule, n, makeInput(p.pi as InputKind, n), false)];
      }
      return { ...shape, hidden: veiled() };
    };
    const raceState = (): CompareState => ({ kind: p.vi as InputKind, rule: p.pv as PivotRule, n: Number(p.vn), t: intOf(p.vt, 1000), hidden: veiled() });
    const handState = (): HandState => {
      const n = Number(p.hn);
      const raw = String(p.hz);
      if (p.hw === 'zerlegen') {
        const t = makeSplitTask(n, Number(p.hs));
        return { what: 'zerlegen', task: t, n, moves: raw.slice(0, playSplit(t, raw).at), errors, note };
      }
      const t = makeMergeTask(n, Number(p.hs));
      return { what: 'mischen', task: t, n, moves: raw.slice(0, playMerge(t, raw).out.length), errors, note };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (steps(p)) return stepsMessage(tv, stepsState()).text;
      if (m === 'pivot') return pivotMessage(tv, pivState()).text;
      if (m === 'vergleich') return compareMessage(tv, raceState()).text;
      if (m === 'hand') return handMessage(tv, handState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    /** Schrittzähler der Ansicht: Schlüssel, Stand und letzter Schritt. */
    function counter(): { key: string; at: number; max: number } {
      if (mode() === 'vergleich') return { key: 'vt', at: raceState().t, max: 1000 };
      const s = stepsState();
      return { key: s.algo === 'merge' ? 'ms' : 'qs', at: s.at, max: s.trace.steps.length - 1 };
    }
    function goTo(k: number, quiet = false): void {
      const { key, max } = counter();
      const next = String(Math.max(0, Math.min(max, k)));
      if (String((p as Values)[key]) !== next) ctx.set({ [key]: next });
      if (!quiet) ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function playSide(side: Side): void {
      const s = handState();
      const right = s.what === 'mischen' ? nextSide(s.task, playMerge(s.task, s.moves).i, playMerge(s.task, s.moves).k) : splitSide(s.task, s.moves.length);
      if (right === null) return;
      if (right === side) {
        note = null;
        ctx.set({ hz: s.moves + side });
      } else {
        note = { bad: side };
        errors++;
      }
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'rule') ctx.set({ pv: a as PivotRule });
      else if (kind === 'side') playSide(a as Side);
      else if (kind === 'slot') {
        const parts = partsOf({ task, answer: String(p.qa) });
        const i = Number(a) as 0;
        parts[i] = (parts[i] + 1) % SLOTS[i]!.length;
        // Weiterbauen nimmt eine alte Rückmeldung weg
        if (qVerdict !== 'ok') qVerdict = null;
        ctx.set({ qa: fixCode(parts) });
        ctx.announce(tr('fChange', { n: tr(`fSlot${i}`), a: SLOTS[i]![parts[i]]! }));
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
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
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${res === 'wrong' ? judgeText(tv, { task, answer: String(p.qa) }) : ''}`.trim());
    }

    /* ---------------- Anzeige ---------------- */
    /** Idee und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      const f = ctx.fmt;
      if (steps(p)) {
        const { algo, trace: t } = stepsState();
        const list = valuesOf(t.steps[t.steps.length - 1]!.f).join(', ');
        return { key: tr(algo === 'merge' ? 'kMerge' : 'kQuick'), res: t.input.length ? tr('rSteps', { f: list, k: t.cmp, d: t.depth }) : null };
      }
      if (m === 'pivot') {
        const s = pivState();
        return { key: tr('kPivotRule'), res: tr('rPivot', { k: f.num(s.shape.cmp), d: s.shape.depth }) };
      }
      if (m === 'vergleich') return { key: tr('kCompare'), res: compareMessage(tv, { ...raceState(), t: 1000, hidden: false }).text };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { merge: 'canvasMerge', quick: 'canvasQuick', pivot: 'canvasPivot', vergleich: 'canvasCompare', hand: 'canvasHand', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Eingaben: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (any('ei', 'en', 'se', 'ew')) {
            if (!changed.has('ms')) ctx.set({ ms: '0' });
            if (!changed.has('qs')) ctx.set({ qs: '0' });
          } else if (changed.has('pv') && mode() === 'quick' && !changed.has('qs')) ctx.set({ qs: '0' });
          if (any('hw', 'hn', 'hs') && !changed.has('hz')) ctx.set({ hz: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'ei', 'en', 'se', 'ew', 'pv', 'vi', 'vn')) halt();
        if (fresh || any('mode', 'hw', 'hn', 'hs')) [note, errors] = [null, 0];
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
        } else if (id === 'undo') {
          note = null;
          ctx.set({ hz: handState().moves.slice(0, -1) });
          ctx.announce(message());
        } else if (id === 'restart' || id === 'fresh') {
          [note, errors] = [null, 0];
          ctx.set({ hz: '', ...(id === 'fresh' ? { hs: (Number(p.hs) % 99) + 1 } : {}) });
          ctx.announce(message());
        } else {
          halt();
          const { at, max } = counter();
          goTo(id === 'first' ? 0 : id === 'last' ? max : id === 'prev' ? at - 1 : at + 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!plays(p) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          const c = counter();
          if (c.at >= c.max) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const { at, max } = counter();
        const race = mode() === 'vergleich';
        const unit = race ? RACE_TIME / 1000 : STEP_TIME;
        const k = Math.floor(clockT / unit);
        if (!k) return;
        clockT -= k * unit;
        if (at >= max) halt();
        else goTo(at + k, race);
        refresh();
      },
      resetTime() {
        clockT = null;
        if (plays(p)) goTo(0);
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
        if (steps(p)) drawSteps(v, r, stepsState());
        else if (m === 'pivot') drawPivot(v, r, pivState());
        else if (m === 'vergleich') drawCompare(v, r, raceState());
        else if (m === 'hand') drawHand(v, r, handState());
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
