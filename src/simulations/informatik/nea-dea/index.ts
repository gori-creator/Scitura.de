import { defineSimulation, seededRandom, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { View } from './common';
import {
  bit,
  cleanWord,
  CODE_LENGTH,
  compareSets,
  decodeNfa,
  encodeNfa,
  example,
  EXAMPLE_IDS,
  MAX_NFA,
  randomPath,
  readGuess,
  resize,
  runNfa,
  setText,
  subsets,
  subsetSteps,
  toggleAccept,
  toggleTarget,
  writeGuess,
  type Lang,
  type Mask,
  type Nfa,
} from './model';
import { PRESETS } from './presets';
import { compareText, drawCompare, stateCount } from './scene-compare';
import { describeNfa, drawOwn, ownText } from './scene-own';
import { drawQuiz } from './scene-quiz';
import { drawRun, guessText, MAX_WORD, runText } from './scene-run';
import { askText, drawSubset, feedbackText, stepText, type SubsetViewState } from './scene-subset';
import { STRINGS } from './strings';
import { checkTask, makeTask, type NeaTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'lauf' | 'menge' | 'vergleich' | 'eigen' | 'ueben';

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.2;
/** Startautomat der Ansicht „Eigener NEA“ (endet auf ab). */
export const START_CODE = '34310040000';

const title = (id: string) => (id === 'hinten' ? L('n-tes Zeichen von hinten', 'n-th symbol from the end') : example(id).title);
const stepping = (v: Record<string, unknown>) => v.mode === 'lauf' || v.mode === 'vergleich' || v.mode === 'eigen';

/**
 * Nichtdeterministische Automaten: NEA durchlaufen mit Baum aller Wege,
 * Powerset Construction, Vergleich mit dem DEA, eigener NEA, Aufgaben.
 */
export default defineSimulation({
  id: 'nea-dea',
  animated: true,
  animatedIf: (v) => (v.mode === 'lauf' && !v.gs) || (v.mode === 'menge' && !v.sm) || v.mode === 'vergleich' || v.mode === 'eigen',
  layout: { aspect: 1.45, aspectNarrow: 0.62, aspectPhone: 0.47 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lauf', label: L('NEA durchlaufen', 'Run the NFA') },
        { value: 'menge', label: L('Teilmengenkonstruktion', 'Powerset construction') },
        { value: 'vergleich', label: L('NEA und DEA', 'NFA and DFA') },
        { value: 'eigen', label: L('Eigener NEA', 'Your own NFA') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lauf',
    },
    {
      key: 'bm',
      type: 'choice',
      label: L('Automat', 'Automaton'),
      options: EXAMPLE_IDS.map((id) => ({ value: id as string, label: title(id) })),
      default: 'ab',
      display: 'menu',
      visibleIf: (v) => v.mode === 'lauf' || v.mode === 'menge' || v.mode === 'vergleich',
    },
    { key: 'n', type: 'number', label: L('Stelle n von hinten', 'Position n from the end'), min: 1, max: 4, step: 1, default: 3, visibleIf: (v) => v.bm === 'hinten' && (v.mode === 'lauf' || v.mode === 'menge' || v.mode === 'vergleich') },
    {
      key: 'w',
      type: 'text',
      label: L('Eingabewort aus a und b', 'Input word of a and b'),
      default: 'aab',
      maxLength: MAX_WORD,
      placeholder: L('leeres Wort', 'empty word'),
      visibleIf: (v) => stepping(v),
    },
    { key: 'gs', type: 'boolean', label: L('selbst einen Weg raten', 'guess a path yourself'), default: false, visibleIf: (v) => v.mode === 'lauf' },
    { key: 'sm', type: 'boolean', label: L('Zielmengen selbst bestimmen', 'find the target sets yourself'), default: false, visibleIf: (v) => v.mode === 'menge' },
    { key: 'k', type: 'text', label: L('Stelle', 'Position'), default: '0', maxLength: 3, control: false },
    { key: 'gp', type: 'text', label: L('Geratener Weg', 'Guessed path'), default: '', maxLength: MAX_WORD + 1, control: false },
    { key: 'cb', type: 'text', label: L('Eigener NEA', 'Own NFA'), default: START_CODE, maxLength: CODE_LENGTH, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode !== 'ueben' && !(v.mode === 'lauf' && v.gs) },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: (v) => v.mode !== 'ueben' && !(v.mode === 'lauf' && v.gs) },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => v.mode !== 'ueben' && !(v.mode === 'lauf' && v.gs) },
    { id: 'restore', label: L('Startautomat', 'Start automaton'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lauf'
      ? v.gs
        ? L('Wähle bei jeder Gabelung selbst den nächsten Zustand. Eine Sackgasse heißt noch nicht „nicht akzeptiert“.', 'Choose the next state yourself at every fork. A dead end does not yet mean “not accepted”.')
        : L('„Weiter“ liest ein Zeichen: Alle erreichbaren Zustände leuchten gleichzeitig.', '“Next” reads one symbol: all reachable states light up at once.')
      : v.mode === 'menge'
        ? v.sm
          ? L('Zustände der Zielmenge antippen, dann „Prüfen“.', 'Tap the states of the target set, then “Check”.')
          : L('Jeder Schritt füllt eine Zelle: Menge und Zeichen ergeben die nächste Menge.', 'Every step fills one cell: a set and a symbol give the next set.')
        : v.mode === 'vergleich'
          ? L('Dasselbe Wort läuft in beiden Automaten. Zähle die Zustände.', 'The same word runs through both automata. Count the states.')
          : v.mode === 'eigen'
            ? L('Zelle der Tabelle antippen und Ziele wählen. Der DEA entsteht sofort.', 'Tap a table cell and choose targets. The DFA appears at once.')
            : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'size', label: L('Zustände', 'States'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 525);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang };
    const hidden = () => ctx.isHidden('result') || ctx.isHidden('size');

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    /** Teilmengen verdeckt: gesperrtes „Weiter“ angetippt, Meldung statt wortlos nichts. */
    let blocked = false;
    const rolls = { all: 0, good: 0 };
    // Selbermachen
    let pick: Mask = 0;
    let feedback: SubsetViewState['feedback'] = null;
    // Eigener NEA
    let own: Nfa = decodeNfa(START_CODE)!;
    let cell: { q: number; sym: number } | null = null;
    let note = '';
    // Üben
    let task: NeaTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const ex = () => example(String(p.bm), Number(p.n));
    const word = () => cleanWord(String(p.w), MAX_WORD);
    const guess = () => readGuess(ex().nfa, word(), String(p.gp));
    /** Letzter Schritt der Ansicht. */
    const end = () => (mode() === 'menge' ? subsetSteps(ex().nfa).length - 1 : word().length);
    const at = () => Math.max(0, Math.min(end(), Math.floor(Number(p.k)) || 0));

    function loadOwn(): void {
      const read = decodeNfa(String(p.cb));
      note = read ? '' : tr('oInvalid');
      own = read ?? decodeNfa(START_CODE)!;
      if (cell && cell.q >= own.states.length) cell = null;
    }
    function store(n: Nfa): void {
      own = n;
      note = '';
      if (cell && cell.q >= n.states.length) cell = null;
      ctx.set({ cb: encodeNfa(n) });
      ctx.announce(describeNfa(n));
    }

    /** Aktuellen Schritt ansagen. */
    function say(): void {
      const m = mode();
      if (m === 'lauf') ctx.announce(p.gs ? guessText(tv, { ex: ex(), word: word(), hidden: hidden() }, guess()).text : runText(tv, { ex: ex(), word: word(), pos: at(), hidden: hidden() }).text);
      else if (m === 'menge') ctx.announce(hidden() ? tr(blocked ? 'locked' : 'sHidden') : stepText(tv, ex(), subsetSteps(ex().nfa)[at()]!).text);
      else if (m === 'vergleich') ctx.announce(compareText(tv, { ex: ex(), word: word(), pos: at(), hidden: hidden() }).text);
      else ctx.announce(ownText(tv, { n: own, word: word(), pos: at(), note: '', hidden: hidden() }).text);
    }
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(end(), k));
      feedback = null;
      pick = 0;
      // Verdeckt nicht weiter: Jeder Schritt füllt eine Zelle der Lösung
      blocked = mode() === 'menge' && hidden() && next > at();
      if (blocked) {
        say();
        return;
      }
      if (next === at()) return;
      ctx.set({ k: String(next) });
      say();
    }

    /* ---------------- Raten und Selbermachen ---------------- */
    function guessStep(q: number): void {
      const g = guess();
      if (!g.options.includes(q)) return;
      ctx.set({ gp: writeGuess([...g.path, q]) });
      say();
    }
    function roll(): void {
      const rand = seededRandom(31 * (rolls.all + 1) + word().length * 7 + String(p.bm).length);
      const path = randomPath(ex().nfa, word(), rand);
      rolls.all++;
      if (path.length === word().length + 1 && ex().nfa.states[path[path.length - 1]!]!.accept) rolls.good++;
      ctx.set({ gp: writeGuess(path) });
      say();
    }
    const asking = () => mode() === 'menge' && p.sm && !hidden() && subsetSteps(ex().nfa)[at() + 1]?.kind === 'cell';
    function answer(mask: Mask): void {
      const next = subsetSteps(ex().nfa)[at() + 1];
      if (!next || next.kind !== 'cell') return;
      const res = compareSets(mask, next.target);
      feedback = res;
      if (res.ok) {
        const k = at() + 1;
        pick = 0;
        ctx.set({ k: String(k) });
        ctx.announce(`${tr('sRight')} ${asking() ? askText(tv, ex(), subsetSteps(ex().nfa)[k + 1]!) : stepText(tv, ex(), subsetSteps(ex().nfa)[subsetSteps(ex().nfa).length - 1]!).text}`);
      } else ctx.announce(feedbackText(tv, res));
    }

    /* ---------------- Zeiger ---------------- */
    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      blocked = false;
      if (id === 'adda' || id === 'addb') {
        if (word().length < MAX_WORD) ctx.set({ w: word() + id.slice(3), k: String(word().length + 1), gp: '' });
      } else if (id === 'del') ctx.set({ w: word().slice(0, -1), k: String(Math.max(0, word().length - 1)), gp: '' });
      else if (id.startsWith('pos')) {
        ctx.clock.pause();
        if (!(mode() === 'lauf' && p.gs)) goTo(num);
      } else if (id.startsWith('go')) guessStep(num);
      else if (id === 'again') ctx.set({ gp: '' });
      else if (id === 'roll') roll();
      else if (id.startsWith('node')) {
        if (mode() === 'lauf') guessStep(num);
        else if (asking()) {
          pick ^= bit(num);
          feedback = null;
          ctx.announce(setText(pick));
        }
      } else if (id.startsWith('tog')) {
        pick ^= bit(num);
        feedback = null;
        ctx.announce(setText(pick));
      } else if (id === 'answer') answer(pick);
      else if (id === 'none') answer(0);
      else if (id.startsWith('end')) store(toggleAccept(own, num));
      else if (id.startsWith('cell')) {
        const [q, sym] = id.slice(4).split('-').map(Number) as [number, number];
        cell = cell?.q === q && cell.sym === sym ? null : { q, sym };
        note = '';
      } else if (id.startsWith('to')) {
        if (cell) store(toggleTarget(own, cell.q, cell.sym, num));
      } else if (id === 'close') cell = null;
      else if (id === 'plus') store(resize(own, Math.min(MAX_NFA, own.states.length + 1)));
      else if (id === 'minus') store(resize(own, own.states.length - 1));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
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
    function updateReadouts(): void {
      const m = mode();
      let info = '';
      let result: string | null = null;
      let sizes: string | null = null;
      if (m === 'ueben') info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      else {
        const nfa = m === 'eigen' ? own : ex().nfa;
        const data = subsets(nfa);
        sizes = `${tr('nea')}: ${stateCount(tv, nfa.states.length)}, ${tr('dea')}: ${stateCount(tv, data.sets.length)}`;
        if (m === 'menge') {
          const step = subsetSteps(nfa)[at()]!;
          info = `${ex().title[lang]}${hidden() ? '' : `: ${tr('sProgress', { k: at() + 1, n: subsetSteps(nfa).length })}`}`;
          result = stepText(tv, ex(), step).text;
        } else {
          const w = word();
          info = `${m === 'eigen' ? tr('oTitle') : ex().title[lang]}: ${w || 'ε'}`;
          result = `${w || 'ε'}: ${tr(runNfa(nfa, w).accepted ? 'yes' : 'no')}`;
        }
      }
      ctx.readout('info', info);
      ctx.readout('result', result);
      ctx.readout('size', sizes);
    }
    function refresh(): void {
      const k = { lauf: 'canvasRun', menge: 'canvasSubset', vergleich: 'canvasCompare', eigen: 'canvasOwn', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    loadOwn();

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neuer Automat: passendes Wort, Schritte von vorn (geteilte Links behalten ihren Stand)
          if (any('bm', 'n')) ctx.set({ w: ex().word, k: '0', gp: '' });
          else if (changed.has('w') && Number(p.k) > word().length) ctx.set({ k: String(word().length) });
          if (changed.has('w') && String(p.w) !== word()) ctx.set({ w: word() });
          if (changed.has('w')) ctx.set({ gp: '' });
          if (changed.has('mode')) ctx.set({ k: '0', gp: '' });
        }
        if (fresh || any('mode', 'bm', 'n', 'w', 'sm', 'gs')) {
          ctx.clock.pause();
          clockT = 0;
          if (fresh || any('mode', 'bm', 'n', 'sm')) {
            pick = 0;
            feedback = null;
            cell = null;
          }
          if (fresh || any('mode', 'bm', 'n', 'w', 'gs')) rolls.all = rolls.good = 0;
        }
        if (fresh || changed.has('mode')) loadOwn();
        else if (changed.has('cb') && String(p.cb) !== encodeNfa(own)) loadOwn();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        ctx.clock.pause();
        const guessing = mode() === 'lauf' && p.gs;
        if (id === 'first') goTo(0);
        else if (id === 'prev') {
          if (guessing) {
            const path = guess().path;
            ctx.set({ gp: writeGuess(path.slice(0, -1)) });
          } else goTo(at() - 1);
        } else if (id === 'next') goTo(at() + 1);
        else if (id === 'last') goTo(end());
        else if (id === 'restore') {
          cell = null;
          store(decodeNfa(START_CODE)!);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'ueben' || (m === 'lauf' && p.gs) || (m === 'menge' && p.sm) || !end()) {
          ctx.clock.pause();
          return;
        }
        if (m === 'menge' && hidden()) {
          ctx.clock.pause();
          goTo(at() + 1);
          refresh();
          return;
        }
        // Am Ende gedrückt: noch einmal von vorn
        if (at() >= end() && clockT === 0) ctx.set({ k: '0' });
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME) return;
        clockT -= STEP_TIME;
        goTo(at() + 1);
        if (at() >= end()) {
          clockT = 0;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        clockT = 0;
        blocked = false;
        ctx.set({ k: '0', gp: '' });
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
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'lauf') drawRun(v, r, { ex: ex(), word: word(), pos: at(), guess: p.gs ? guess() : null, rolls, hidden: hidden() });
        else if (m === 'menge') drawSubset(v, r, { ex: ex(), at: at(), self: p.sm, pick, feedback, hidden: hidden(), blocked });
        else if (m === 'vergleich') drawCompare(v, r, { ex: ex(), word: word(), pos: at(), n: Number(p.n), hidden: hidden() });
        else if (m === 'eigen') drawOwn(v, r, { n: own, cell, word: word(), pos: at(), note, hidden: hidden() });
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

