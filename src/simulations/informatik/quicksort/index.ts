import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, ownChanged, bestQuick, INPUT_KINDS, makeInput, pairs, PIVOT_RULES, quickTrace, valuesOf, type DivideTrace, type InputKind, type PivotRule } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { BUGS, bugPair, callTree, levelsOf, makeCards, MAX_OWN, parseOwn, play, rightSide, SHAPE_SIZES, shapeInput, type Bug, type Side, type Task } from './model';
import { PRESETS } from './presets';
import { bugMessage, drawBugs, type BugState } from './scene-bugs';
import { drawPivot, pivotMessage, pivotState, type PivotState } from './scene-pivot';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSelf, selfMessage, type SelfState } from './scene-self';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { drawTree, treeMessage, type TreeState } from './scene-tree';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'baum' | 'pivot' | 'fehler' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.1;
/** Meiste Werte im Baum der Aufrufe. */
const MAX_TREE = 10;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const steps = is('schritt');
const seeded = ['random', 'nearly', 'duplicates'];

const KIND_LABEL: Record<InputKind, { de: string; en: string }> = {
  random: L('zufällig', 'random'),
  sorted: L('schon sortiert', 'already sorted'),
  reversed: L('umgekehrt sortiert', 'sorted in reverse'),
  nearly: L('fast sortiert', 'almost sorted'),
  duplicates: L('viele gleiche Werte', 'many equal values'),
};
const BUG_LABEL: Record<Bug, { de: string; en: string }> = {
  haelfte: L('1: zweiter Aufruf fehlt', '1: second call is missing'),
  endlos: L('2: p statt p - 1', '2: p instead of p - 1'),
  pivot: L('3: letzter Tausch fehlt', '3: last swap is missing'),
  grenze: L('4: k = k + 1 fehlt', '4: k = k + 1 is missing'),
  anfang: L('5: f[lo] statt f[hi]', '5: f[lo] instead of f[hi]'),
  zeichen: L('6: > statt <', '6: > instead of <'),
};
const RULE_LABEL: Record<PivotRule, { de: string; en: string }> = {
  letztes: L('letztes Element', 'last element'),
  erstes: L('erstes Element', 'first element'),
  mitte: L('mittleres Element', 'middle element'),
  zufall: L('zufälliges Element', 'random element'),
  median: L('Median aus drei', 'median of three'),
};
const rules = PIVOT_RULES.map((r) => ({ value: r, label: RULE_LABEL[r] }));
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Quicksort: selbst aufteilen, Schritt für Schritt mit Baum und Programm,
 * Baum der Aufrufe, Pivot-Wahl, typische Fehler, Aufgaben.
 */
export default defineSimulation({
  id: 'quicksort',
  animated: true,
  animatedIf: steps,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'selbst', label: L('Selbst aufteilen', 'Split yourself') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'baum', label: L('Baum der Aufrufe', 'Tree of calls') },
        { value: 'pivot', label: L('Pivot-Wahl', 'Choice of pivot') },
        { value: 'fehler', label: L('Fehler finden', 'Find the fault') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'selbst',
    },
    {
      key: 'hw',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: [
        { value: 'teil', label: L('einmal aufteilen', 'split once') },
        { value: 'ganz', label: L('ganze Liste', 'whole list') },
      ],
      default: 'teil',
      visibleIf: is('selbst'),
    },
    { key: 'hn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 4, max: 8, step: 1, default: 7, visibleIf: is('selbst') },
    { key: 'hs', type: 'number', label: L('Liste Nr.', 'List no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('selbst') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 28, control: false },
    { key: 'inp', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'random', visibleIf: steps },
    { key: 'n', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 8, visibleIf: (v) => steps(v) && v.inp !== 'eigene' },
    { key: 'sd', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 2, visibleIf: (v) => steps(v) && seeded.includes(String(v.inp)) },
    { key: 'ew', type: 'text', label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'), default: '17 5 23 8 8 2', maxLength: 40, visibleIf: (v) => steps(v) && v.inp === 'eigene' },
    { key: 'rl', type: 'choice', label: L('Pivot-Regel', 'Pivot rule'), options: rules, default: 'letztes', visibleIf: steps },
    { key: 'ti', type: 'choice', label: L('Eingabe', 'Input'), options: kinds.filter((k) => k.value === 'random' || k.value === 'sorted'), default: 'random', visibleIf: is('baum') },
    { key: 'tn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_TREE, step: 1, default: 8, visibleIf: is('baum') },
    { key: 'ts', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('baum')(v) && v.ti === 'random' },
    { key: 'tp', type: 'choice', label: L('Pivot-Regel', 'Pivot rule'), options: rules, default: 'letztes', visibleIf: is('baum') },
    {
      key: 'tv',
      type: 'choice',
      label: L('Werte zeigen', 'Show values'),
      options: [
        { value: 'vor', label: L('beim Aufruf', 'at the call') },
        { value: 'teil', label: L('nach dem Aufteilen', 'after splitting') },
      ],
      default: 'vor',
      visibleIf: is('baum'),
    },
    { key: 'tk', type: 'number', label: L('Aufruf Nr.', 'Call no.'), min: 1, max: MAX_TREE, step: 1, default: 1, visibleIf: is('baum') },
    { key: 'pi', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'random', visibleIf: is('pivot') },
    { key: 'pn', type: 'choice', label: L('Zahl der Werte', 'Number of values'), options: SHAPE_SIZES.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '31', visibleIf: is('pivot') },
    { key: 'ps', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('pivot')(v) && seeded.includes(String(v.pi)) },
    { key: 'pr', type: 'choice', label: L('Pivot-Regel', 'Pivot rule'), options: rules, default: 'letztes', visibleIf: is('pivot') },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '3', maxLength: 4, control: false },
    { key: 'fb', type: 'choice', label: L('Fehler', 'Fault'), options: BUGS.map((b) => ({ value: b, label: BUG_LABEL[b] })), default: 'haelfte', visibleIf: is('fehler') },
    { key: 'fv', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 1, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Reparieren eines Programms füllt sich das Feld von selbst.', 'When you repair a program, this field fills itself.'),
      visibleIf: is('ueben'),
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: steps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: steps },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: steps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: steps },
    { id: 'undo', label: L('Zug zurück', 'Undo move'), visibleIf: is('selbst') },
    { id: 'restart', label: L('Noch einmal', 'Again'), visibleIf: is('selbst') },
    { id: 'fresh', label: L('Neue Karten', 'New cards'), primary: true, visibleIf: is('selbst') },
    { id: 'cprev', label: L('Voriger Aufruf', 'Previous call'), visibleIf: is('baum') },
    { id: 'cnext', label: L('Nächster Aufruf', 'Next call'), primary: true, visibleIf: is('baum') },
    { id: 'bagain', label: L('Neu vorhersagen', 'Predict again'), visibleIf: is('fehler') },
    { id: 'bnext', label: L('Nächster Fehler', 'Next fault'), primary: true, visibleIf: is('fehler') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('selbst')(v)
      ? L('Vergleiche die Karte mit dem Pivot und tippe den passenden Bereich an.', 'Compare the card with the pivot and tap the matching area.')
      : steps(v)
        ? L('Sag vor jedem Schritt voraus: Kommt der nächste Wert nach vorn? Dann „Weiter“.', 'Before each step predict: does the next value go to the front? Then “Next”.')
        : is('baum')(v)
          ? L('Tippe einen Aufruf an. Wechsle dann auf „schon sortiert“: Was wird aus dem Baum?', 'Tap a call. Then switch to “already sorted”: what happens to the tree?')
          : is('pivot')(v)
            ? L('Wähle erst eine Eingabe, dann eine Pivot-Regel. Welche passt schlecht zusammen?', 'First choose an input, then a pivot rule. Which ones go badly together?')
            : is('fehler')(v)
              ? L('Lies das Programm, sag das Ergebnis voraus und tippe es an.', 'Read the program, predict the result and tap it.')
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit seit dem letzten Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    // Selbst aufteilen
    let bad: Side | null = null;
    let errors = 0;
    // Üben
    let task: SortTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const intOf = (s: unknown, hi: number) => Math.max(0, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : 0));
    const input = (): number[] => (p.inp === 'eigene' ? parseOwn(String(p.ew)) : makeInput(p.inp as InputKind, Number(p.n), Number(p.sd)));
    // Nur neu berechnen, wenn sich die Eingabe ändert
    let runKey = '';
    let trace: DivideTrace | null = null;
    const stepsState = (): StepsState => {
      const list = input();
      const rule = p.rl as PivotRule;
      const key = `${rule}:${list.join()}`;
      if (key !== runKey || !trace) [runKey, trace] = [key, quickTrace(list, rule)];
      return { rule, trace, at: intOf(p.st, trace.steps.length - 1), hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const treeState = (): TreeState => {
      const calls = callTree(makeInput(p.ti as InputKind, Number(p.tn), Number(p.ts)), p.tp as PivotRule);
      return { calls, at: Math.min(calls.length, Number(p.tk)), when: p.tv as 'vor' | 'teil', hidden: veiled() };
    };
    let shapeKey = '';
    let shape: PivotState | null = null;
    const shapeState = (): PivotState => {
      const key = [p.pi, p.pn, p.ps, p.pr, veiled()].join();
      const n = Number(p.pn);
      if (key !== shapeKey || !shape) [shapeKey, shape] = [key, pivotState(p.pi as InputKind, p.pr as PivotRule, n, shapeInput(p.pi as InputKind, n, Number(p.ps)), veiled())];
      return shape;
    };
    const selfState = (): SelfState => {
      const cards = makeCards(Number(p.hn), Number(p.hs), p.hw as Task);
      return { input: cards, task: p.hw as Task, play: play(cards, p.hw as Task, String(p.hz)), errors, bad };
    };
    const bugState = (): BugState => ({ bug: p.fb as Bug, guess: intOf(p.fv, 3) });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'selbst') return selfMessage(tv, selfState()).text;
      if (m === 'schritt') return stepsMessage(tv, stepsState()).text;
      if (m === 'baum') return treeMessage(tv, treeState()).text;
      if (m === 'pivot') return pivotMessage(tv, shapeState()).text;
      if (m === 'fehler') return bugMessage(tv, bugState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(stepsState().trace.steps.length - 1, k));
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'rule') ctx.set({ pr: a as PivotRule });
      else if (kind === 'side') {
        const s = selfState();
        const right = rightSide(s.input, s.play);
        if (right === a) {
          bad = null;
          ctx.set({ hz: String(p.hz).slice(0, s.play.used) + a });
        } else if (right !== null) {
          bad = a as Side;
          errors++;
        }
      } else if (kind === 'call') ctx.set({ tk: Number(a) });
      else if (kind === 'g') ctx.set({ fv: a });
      else if (kind === 'slot') {
        const parts = partsOf({ task, answer: String(p.qa) });
        const i = Number(a) as 0;
        parts[i] = (parts[i] + 1) % SLOTS[i]!.length;
        // Weiterbauen nimmt eine alte Rückmeldung weg
        if (qVerdict !== 'ok') qVerdict = null;
        ctx.set({ qa: fixCode(parts) });
        ctx.announce(tr('fChange', { n: tr(`fSlot${i}`), a: SLOTS[i]![parts[i]]! }));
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
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${res === 'wrong' ? judgeText(tv, { task, answer: String(p.qa) }) : ''}`.trim());
    }

    /* ---------------- Anzeige ---------------- */
    /** Idee und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      if (m === 'selbst') return { key: tr('kSelf'), res: null };
      if (m === 'schritt') {
        const { trace: t } = stepsState();
        return { key: tr('kSteps'), res: t.input.length ? tr('rSteps', { f: valuesOf(t.steps[t.steps.length - 1]!.f).join(', '), k: t.cmp, d: t.depth }) : null };
      }
      if (m === 'baum') {
        const { calls } = treeState();
        return { key: tr('kTree'), res: tr('rTree', { k: calls.length, e: levelsOf(calls).length, m: calls.reduce((a, c) => a + c.cmp, 0) }) };
      }
      if (m === 'pivot') {
        const { n, shape: f } = shapeState();
        return { key: tr('kRule'), res: tr('rPivot', { k: ctx.fmt.num(f.cmp), d: f.depth, b: ctx.fmt.num(bestQuick(n)), w: ctx.fmt.num(pairs(n)) }) };
      }
      if (m === 'fehler') return { key: tr('kBugs'), res: bugState().guess && bugPair(p.fb as Bug).bad.end === 'ok' ? `[${bugPair(p.fb as Bug).bad.out.join(', ')}]` : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { selbst: 'canvasSelf', schritt: 'canvasSteps', baum: 'canvasTree', pivot: 'canvasPivot', fehler: 'canvasBugs', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() ? null : d.key);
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
          if (any('inp', 'n', 'sd', 'ew', 'rl')) ctx.set(changed.has('st') ? {} : { st: '0' });
          if (any('hw', 'hn', 'hs') && !changed.has('hz')) ctx.set({ hz: '' });
          if (changed.has('fb') && !changed.has('fv')) ctx.set({ fv: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'inp', 'n', 'sd', 'ew', 'rl')) halt();
        if (fresh || any('mode', 'hw', 'hn', 'hs')) [bad, errors] = [null, 0];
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
          bad = null;
          ctx.set({ hz: String(p.hz).slice(0, Math.max(0, selfState().play.used - 1)) });
          ctx.announce(message());
        } else if (id === 'restart' || id === 'fresh') {
          [bad, errors] = [null, 0];
          ctx.set({ hz: '', ...(id === 'fresh' ? { hs: (Number(p.hs) % 99) + 1 } : {}) });
          ctx.announce(message());
        } else if (id === 'cprev' || id === 'cnext') {
          const { at, calls } = treeState();
          ctx.set({ tk: ((at - 1 + (id === 'cnext' ? 1 : calls.length - 1)) % calls.length) + 1 });
          ctx.announce(message());
        } else if (id === 'bagain' || id === 'bnext') {
          ctx.set({ fv: '', ...(id === 'bnext' ? { fb: BUGS[(BUGS.indexOf(p.fb as Bug) + 1) % BUGS.length]! } : {}) });
          ctx.announce(message());
        } else {
          halt();
          const { at, trace: t } = stepsState();
          goTo(id === 'first' ? 0 : id === 'last' ? t.steps.length - 1 : id === 'prev' ? at - 1 : at + 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!steps(p) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          const s = stepsState();
          if (s.at >= s.trace.steps.length - 1) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const k = Math.floor(clockT / STEP_TIME);
        if (!k) return;
        clockT -= k * STEP_TIME;
        const { at, trace: t } = stepsState();
        if (at >= t.steps.length - 1) halt();
        else goTo(at + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        if (steps(p)) goTo(0);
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
        if (m === 'selbst') drawSelf(v, r, selfState());
        else if (m === 'schritt') drawSteps(v, r, stepsState());
        else if (m === 'baum') drawTree(v, r, treeState());
        else if (m === 'pivot') drawPivot(v, r, shapeState());
        else if (m === 'fehler') drawBugs(v, r, bugState());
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
