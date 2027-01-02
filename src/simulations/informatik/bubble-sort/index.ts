import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, ownChanged, INPUT_KINDS, makeInput, runSort, type InputKind, type SortRun } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { BUGS, bugPair, makeCards, MAX_OWN, nextMove, parseOwn, passTable, play, stairs, type Bug, type Move } from './model';
import { PRESETS } from './presets';
import { bugMessage, drawBugs, type BugState } from './scene-bugs';
import { costMessage, drawCost, MAX_COST, type CostState } from './scene-cost';
import { drawPasses, passesMessage, type PassesState } from './scene-passes';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSelf, selfMessage, type SelfState } from './scene-self';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'lauf' | 'aufwand' | 'fehler' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen und Dauer des Gleitens. */
const STEP_TIME = 0.9;
const GLIDE = 0.4;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const steps = is('schritt');
/** Ansichten mit frei wählbarer Liste. */
const lists = is('schritt', 'lauf');

const KIND_LABEL: Record<InputKind, { de: string; en: string }> = {
  random: L('zufällig', 'random'),
  sorted: L('schon sortiert', 'already sorted'),
  reversed: L('umgekehrt sortiert', 'sorted in reverse'),
  nearly: L('fast sortiert', 'almost sorted'),
  duplicates: L('viele gleiche Werte', 'many equal values'),
};
const BUG_LABEL: Record<Bug, { de: string; en: string }> = {
  tausch: L('1: Tauschen', '1: swapping'),
  grenze: L('2: Schleife bis n − i', '2: loop up to n − i'),
  kurz: L('3: Schleife bis n − 2 − i', '3: loop up to n − 2 − i'),
  zeichen: L('4: Vergleich mit <', '4: comparison with <'),
  gleich: L('5: Vergleich mit >=', '5: comparison with >='),
  merker: L('6: der Merker', '6: the flag'),
};
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Bubble Sort: selbst tauschen, Schritt für Schritt mit Programm, Weg der Werte
 * durch die Durchläufe, Aufwand mit und ohne Abbruch, typische Fehler, Aufgaben.
 */
export default defineSimulation({
  id: 'bubble-sort',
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
        { value: 'selbst', label: L('Selbst tauschen', 'Swap yourself') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'lauf', label: L('Durchläufe', 'Passes') },
        { value: 'aufwand', label: L('Aufwand und Abbruch', 'Cost and early exit') },
        { value: 'fehler', label: L('Fehler finden', 'Find the fault') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'selbst',
    },
    { key: 'hn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 3, max: 8, step: 1, default: 5, visibleIf: is('selbst') },
    { key: 'hs', type: 'number', label: L('Liste Nr.', 'List no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('selbst') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 28, control: false },
    { key: 'inp', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'random', visibleIf: lists },
    { key: 'n', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 7, visibleIf: (v) => lists(v) && v.inp !== 'eigene' },
    { key: 'sd', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => lists(v) && ['random', 'nearly', 'duplicates'].includes(String(v.inp)) },
    { key: 'ew', type: 'text', label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'), default: '17 5 23 8 8 2', maxLength: 40, visibleIf: (v) => lists(v) && v.inp === 'eigene' },
    { key: 'ak', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'nearly', visibleIf: is('aufwand') },
    { key: 'an', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_COST, step: 1, default: 10, visibleIf: is('aufwand') },
    { key: 'as', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('aufwand')(v) && ['random', 'nearly', 'duplicates'].includes(String(v.ak)) },
    { key: 'ab', type: 'boolean', label: L('Vorzeitiger Abbruch', 'Early exit'), default: false, visibleIf: is('schritt', 'lauf', 'aufwand') },
    {
      key: 'vs',
      type: 'choice',
      label: L('Darstellung', 'Display'),
      options: [
        { value: 'bars', label: L('Balken', 'Bars') },
        { value: 'cards', label: L('Karten', 'Cards') },
      ],
      default: 'bars',
      visibleIf: steps,
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '3', maxLength: 4, control: false },
    { key: 'fo', type: 'text', label: L('Verfolgter Wert (Platz am Anfang)', 'Followed value (position at the start)'), default: '', maxLength: 2, control: false },
    { key: 'fb', type: 'choice', label: L('Fehler', 'Fault'), options: BUGS.map((b) => ({ value: b, label: BUG_LABEL[b] })), default: 'tausch', visibleIf: is('fehler') },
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
    { id: 'fresh', label: L('Neue Liste', 'New list'), primary: true, visibleIf: is('selbst') },
    { id: 'bagain', label: L('Neu vorhersagen', 'Predict again'), visibleIf: is('fehler') },
    { id: 'bnext', label: L('Nächster Fehler', 'Next fault'), primary: true, visibleIf: is('fehler') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('selbst')(v)
      ? L('Vergleiche die beiden markierten Nachbarn und tippe „Tauschen“ oder „Stehen lassen“.', 'Compare the two marked neighbours and tap “Swap” or “Leave them”.')
      : steps(v)
        ? L('Sag vor jedem Schritt voraus: Wird getauscht? Dann „Weiter“.', 'Before each step predict: will there be a swap? Then “Next”.')
        : is('lauf')(v)
          ? L('Tippe oben einen Wert an und verfolge seinen Weg. Vergleiche den größten und den kleinsten.', 'Tap a value at the top and follow its path. Compare the largest and the smallest.')
          : is('aufwand')(v)
            ? L('Schalte den vorzeitigen Abbruch ein. Bei welcher Eingabe spart er am meisten, bei welcher nichts?', 'Turn on early exit. For which input does it save most, for which nothing?')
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
    /** Gleiten nach einem Schritt vorwärts: Beginn (ms), `null` = in Ruhe. */
    let glide: number | null = null;
    // Selbst tauschen
    let bad: Move | null = null;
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
    /** Fortschritt des Gleitens; solange er unter 1 liegt, wird weitergezeichnet. */
    const glideT = (): number => {
      if (glide === null || prefersReducedMotion()) return 1;
      const t = (performance.now() - glide) / 1000 / GLIDE;
      if (t >= 1) glide = null;
      else ctx.requestRender();
      return Math.min(1, t);
    };

    // Nur neu berechnen, wenn sich die Eingabe ändert
    let runKey = '';
    let run: SortRun | null = null;
    const stepsState = (): StepsState => {
      const list = input();
      const key = `${p.ab}${list.join()}`;
      if (key !== runKey || !run) [runKey, run] = [key, runSort(p.ab ? 'bubblestop' : 'bubble', list)];
      return { run, at: intOf(p.st, run.steps.length - 1), t: 1, style: p.vs as 'bars' | 'cards', hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const passState = (): PassesState => {
      const list = input();
      // Ohne Wahl: der größte Wert
      const follow = p.fo === '' ? list.indexOf(Math.max(...list)) : intOf(p.fo, list.length - 1);
      return { table: passTable(list), follow: Math.max(0, follow), stop: !!p.ab, hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const costState = (): CostState => {
      const n = Number(p.an);
      return { kind: p.ak as InputKind, seed: Number(p.as), n, stop: !!p.ab, stairs: stairs(makeInput(p.ak as InputKind, n, Number(p.as)), !!p.ab), hidden: veiled() };
    };
    const selfState = (): SelfState => {
      const cards = makeCards(Number(p.hn), Number(p.hs));
      const raw = String(p.hz);
      const now = play(cards, raw);
      return { n: cards.length, play: now, prev: now.used ? play(cards, raw.slice(0, now.used - 1)) : null, t: 1, errors, bad };
    };
    const bugState = (): BugState => ({ bug: p.fb as Bug, guess: intOf(p.fv, 3) });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'selbst') return selfMessage(tv, selfState()).text;
      if (m === 'schritt') return stepsMessage(tv, stepsState()).text;
      if (m === 'lauf') return passesMessage(tv, passState()).text;
      if (m === 'aufwand') return costMessage(tv, costState()).text;
      if (m === 'fehler') return bugMessage(tv, bugState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function goTo(k: number): void {
      const { at, run: r } = stepsState();
      const next = Math.max(0, Math.min(r.steps.length - 1, k));
      glide = next === at + 1 ? performance.now() : null;
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'move') {
        const s = selfState();
        const right = nextMove(s.play);
        if (right === a) {
          bad = null;
          glide = right === 'T' ? performance.now() : null;
          ctx.set({ hz: String(p.hz).slice(0, s.play.used) + a });
        } else if (right) {
          bad = a as Move;
          errors++;
        }
      } else if (kind === 'f') ctx.set({ fo: a });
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
        const { run: r } = stepsState();
        return { key: tr('kSteps'), res: r.input.length ? tr('rSteps', { f: r.result.join(', '), k: r.counters.comparisons ?? 0, s: r.counters.swaps ?? 0 }) : null };
      }
      if (m === 'lauf') {
        const { table, stop } = passState();
        const all = Math.max(0, table.rows.length - 1);
        return { key: tr('kPasses'), res: tr('rPasses', { p: stop ? Math.min(all, table.needed) : all, s: table.rows.reduce((x, r) => x + r.swaps, 0) }) };
      }
      if (m === 'aufwand') {
        const s = costState().stairs;
        return { key: tr('kCost'), res: tr('rCost', { k: s.cmp, s: s.swaps, g: s.saved }) };
      }
      if (m === 'fehler') return { key: tr('kBugs'), res: bugState().guess ? `[${bugPair(p.fb as Bug).bad.out.join(', ')}]` : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { selbst: 'canvasSelf', schritt: 'canvasSteps', lauf: 'canvasPasses', aufwand: 'canvasCost', fehler: 'canvasBugs', ueben: 'canvasQuiz' };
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
      glide = null;
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Eingaben: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (any('inp', 'n', 'sd', 'ew')) ctx.set({ ...(changed.has('st') ? {} : { st: '0' }), ...(changed.has('fo') ? {} : { fo: '' }) });
          else if (changed.has('ab') && mode() === 'schritt' && !changed.has('st')) ctx.set({ st: '0' });
          if (any('hn', 'hs') && !changed.has('hz')) ctx.set({ hz: '' });
          if (changed.has('fb') && !changed.has('fv')) ctx.set({ fv: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'inp', 'n', 'sd', 'ew', 'ab')) halt();
        if (fresh || any('mode', 'hn', 'hs')) [bad, errors] = [null, 0];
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
          [bad, glide] = [null, null];
          ctx.set({ hz: String(p.hz).slice(0, Math.max(0, selfState().play.used - 1)) });
          ctx.announce(message());
        } else if (id === 'restart' || id === 'fresh') {
          [bad, errors, glide] = [null, 0, null];
          ctx.set({ hz: '', ...(id === 'fresh' ? { hs: (Number(p.hs) % 99) + 1 } : {}) });
          ctx.announce(message());
        } else if (id === 'bagain' || id === 'bnext') {
          ctx.set({ fv: '', ...(id === 'bnext' ? { fb: BUGS[(BUGS.indexOf(p.fb as Bug) + 1) % BUGS.length]! } : {}) });
          ctx.announce(message());
        } else {
          halt();
          const { at, run: r } = stepsState();
          goTo(id === 'first' ? 0 : id === 'last' ? r.steps.length - 1 : id === 'prev' ? at - 1 : at + 1);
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
          if (s.at >= s.run.steps.length - 1) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const k = Math.floor(clockT / STEP_TIME);
        if (!k) return;
        clockT -= k * STEP_TIME;
        const { at, run: r } = stepsState();
        if (at >= r.steps.length - 1) halt();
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
        if (m === 'selbst') drawSelf(v, r, { ...selfState(), t: glideT() });
        else if (m === 'schritt') drawSteps(v, r, { ...stepsState(), t: glideT() });
        else if (m === 'lauf') drawPasses(v, r, passState());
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
