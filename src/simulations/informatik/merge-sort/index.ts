import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, ownChanged, INPUT_KINDS, makeInput, mergeTrace, pairs, valuesOf, type DivideTrace, type InputKind } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { BUGS, bugPair, callTree, field, levelsOf, makeCards, MAX_OWN, parseOwn, play, rightSide, type Bug, type Side, type Task } from './model';
import { PRESETS } from './presets';
import { bugMessage, drawBugs, type BugState } from './scene-bugs';
import { costMessage, drawCost, MAX_COST, type CostState } from './scene-cost';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSelf, selfMessage, type SelfState } from './scene-self';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { drawTree, treeMessage, type TreeState } from './scene-tree';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'baum' | 'aufwand' | 'fehler' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.1;
/** Meiste Werte im Baum der Aufrufe. */
const MAX_TREE = 16;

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
  mischen: L('1: merge fehlt', '1: merge is missing'),
  haelfte: L('2: zweiter Aufruf fehlt', '2: second call is missing'),
  endlos: L('3: mid statt mid + 1', '3: mid instead of mid + 1'),
  rest: L('4: Schleife für den linken Rest fehlt', '4: loop for the left rest is missing'),
  ablage: L('5: f[t] statt f[lo + t]', '5: f[t] instead of f[lo + t]'),
  gleich: L('6: Vergleich mit <', '6: comparison with <'),
};
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Merge Sort: selbst mischen, Schritt für Schritt mit Baum und Programm,
 * Baum der Aufrufe, Aufwand je Ebene, typische Fehler, Aufgaben.
 */
export default defineSimulation({
  id: 'merge-sort',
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
        { value: 'selbst', label: L('Selbst mischen', 'Merge yourself') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'baum', label: L('Baum der Aufrufe', 'Tree of calls') },
        { value: 'aufwand', label: L('Aufwand', 'Cost') },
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
        { value: 'stapel', label: L('zwei sortierte Stapel', 'two sorted piles') },
        { value: 'ganz', label: L('ganze Liste', 'whole list') },
      ],
      default: 'stapel',
      visibleIf: is('selbst'),
    },
    { key: 'hn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 4, max: 8, step: 1, default: 6, visibleIf: is('selbst') },
    { key: 'hs', type: 'number', label: L('Liste Nr.', 'List no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('selbst') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 20, control: false },
    { key: 'inp', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'random', visibleIf: steps },
    { key: 'n', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 8, visibleIf: (v) => steps(v) && v.inp !== 'eigene' },
    { key: 'sd', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 2, visibleIf: (v) => steps(v) && seeded.includes(String(v.inp)) },
    { key: 'ew', type: 'text', label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'), default: '17 5 23 8 8 2', maxLength: 40, visibleIf: (v) => steps(v) && v.inp === 'eigene' },
    { key: 'tn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_TREE, step: 1, default: 8, visibleIf: is('baum') },
    { key: 'ts', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('baum') },
    {
      key: 'tv',
      type: 'choice',
      label: L('Werte zeigen', 'Show values'),
      options: [
        { value: 'vor', label: L('beim Aufruf', 'at the call') },
        { value: 'nach', label: L('nach der Rückkehr', 'after returning') },
      ],
      default: 'vor',
      visibleIf: is('baum'),
    },
    { key: 'tk', type: 'number', label: L('Aufruf Nr.', 'Call no.'), min: 1, max: 2 * MAX_TREE - 1, step: 1, default: 5, visibleIf: is('baum') },
    { key: 'ak', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'random', visibleIf: is('aufwand') },
    { key: 'an', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_COST, step: 1, default: 16, visibleIf: is('aufwand') },
    { key: 'as', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('aufwand')(v) && seeded.includes(String(v.ak)) },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '3', maxLength: 4, control: false },
    { key: 'fb', type: 'choice', label: L('Fehler', 'Fault'), options: BUGS.map((b) => ({ value: b, label: BUG_LABEL[b] })), default: 'mischen', visibleIf: is('fehler') },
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
      ? L('Tippe den Stapel an, dessen vordere Karte als nächste drankommt.', 'Tap the pile whose front card comes next.')
      : steps(v)
        ? L('Sag vor jedem Schritt voraus: Welcher Wert kommt als nächster in die neue Liste? Dann „Weiter“.', 'Before each step predict: which value goes into the new list next? Then “Next”.')
        : is('baum')(v)
          ? L('Tippe einen Aufruf an. Welcher Aufruf kommt danach?', 'Tap a call. Which call comes after it?')
          : is('aufwand')(v)
            ? L('Verdopple die Zahl der Werte. Wie viele Ebenen kommen dazu?', 'Double the number of values. How many levels are added?')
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
    // Selbst mischen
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
      const key = list.join();
      if (key !== runKey || !trace) [runKey, trace] = [key, mergeTrace(list)];
      return { trace, at: intOf(p.st, trace.steps.length - 1), hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const treeState = (): TreeState => {
      const calls = callTree(makeInput('random', Number(p.tn), Number(p.ts)));
      return { calls, at: Math.min(calls.length, Number(p.tk)), when: p.tv as 'vor' | 'nach', hidden: veiled() };
    };
    const costState = (): CostState => {
      const n = Number(p.an);
      return { n, field: field(makeInput(p.ak as InputKind, n, Number(p.as))), sorted: p.ak === 'sorted', hidden: veiled() };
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
      if (m === 'aufwand') return costMessage(tv, costState()).text;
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
      if (kind === 'side') {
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
        return { key: tr('kTree'), res: tr('rTree', { k: calls.length, e: levelsOf(calls).length, m: calls.filter((c) => c.kids.length).length }) };
      }
      if (m === 'aufwand') {
        const { n, field: f } = costState();
        return { key: tr('kCost'), res: tr('rCost', { k: f.cmp, a: pairs(n) }) };
      }
      if (m === 'fehler') return { key: tr('kBugs'), res: bugState().guess && bugPair(p.fb as Bug).bad.end === 'ok' ? `[${bugPair(p.fb as Bug).bad.out.join(', ')}]` : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { selbst: 'canvasSelf', schritt: 'canvasSteps', baum: 'canvasTree', aufwand: 'canvasCost', fehler: 'canvasBugs', ueben: 'canvasQuiz' };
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
          if (any('inp', 'n', 'sd', 'ew')) ctx.set(changed.has('st') ? {} : { st: '0' });
          if (any('hw', 'hn', 'hs') && !changed.has('hz')) ctx.set({ hz: '' });
          if (changed.has('fb') && !changed.has('fv')) ctx.set({ fv: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'inp', 'n', 'sd', 'ew')) halt();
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
        else if (m === 'aufwand') drawCost(v, r, costState());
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
