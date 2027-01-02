import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, ownChanged, INPUT_KINDS, makeInput, runSort, type InputKind, type SortRun } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { BUGS, bugPair, field, makeCards, MAX_OWN, nextMove, parseOwn, play, stabTable, twinLetter, type Bug, type Move } from './model';
import { PRESETS } from './presets';
import { bugMessage, drawBugs, type BugState } from './scene-bugs';
import { costMessage, drawCost, MAX_COST, type CostState } from './scene-cost';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSelf, selfMessage, type SelfState } from './scene-self';
import { drawStable, stableMessage, type StableState } from './scene-stable';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'wenig' | 'stabil' | 'fehler' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen und Dauer des Gleitens. */
const STEP_TIME = 0.9;
const GLIDE = 0.4;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const steps = is('schritt');
const seeded = ['random', 'nearly', 'duplicates'];
/** Größte Liste in der Ansicht „Stabilität“. */
const MAX_STABLE = 7;
const STABLE_LISTS: Record<string, readonly number[]> = { klein: [2, 2, 1], fuenf: [5, 8, 5, 2, 9], glueck: [1, 3, 2, 3] };

const KIND_LABEL: Record<InputKind, { de: string; en: string }> = {
  random: L('zufällig', 'random'),
  sorted: L('schon sortiert', 'already sorted'),
  reversed: L('umgekehrt sortiert', 'sorted in reverse'),
  nearly: L('fast sortiert', 'almost sorted'),
  duplicates: L('viele gleiche Werte', 'many equal values'),
};
const BUG_LABEL: Record<Bug, { de: string; en: string }> = {
  null: L('1: Start mit m = 0', '1: start with m = 0'),
  start: L('2: innere Schleife ab i', '2: inner loop from i'),
  kurz: L('3: innere Schleife bis n − 2', '3: inner loop up to n − 2'),
  zeichen: L('4: Vergleich mit >', '4: comparison with >'),
  gleich: L('5: Vergleich mit <=', '5: comparison with <='),
  ebene: L('6: Tausch in der inneren Schleife', '6: swap inside the inner loop'),
};
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Selection Sort: Minimum selbst suchen, Schritt für Schritt mit Programm,
 * Vergleiche gegen Vertauschungen, Stabilität, typische Fehler, Aufgaben.
 */
export default defineSimulation({
  id: 'selection-sort',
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
        { value: 'selbst', label: L('Minimum selbst suchen', 'Find the minimum yourself') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'wenig', label: L('Vergleiche und Tausche', 'Comparisons and swaps') },
        { value: 'stabil', label: L('Stabilität', 'Stability') },
        { value: 'fehler', label: L('Fehler finden', 'Find the fault') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'selbst',
    },
    { key: 'hn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 3, max: 8, step: 1, default: 5, visibleIf: is('selbst') },
    { key: 'hs', type: 'number', label: L('Liste Nr.', 'List no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('selbst') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 36, control: false },
    { key: 'hc', type: 'boolean', label: L('Karten verdeckt', 'Cards covered'), default: true, visibleIf: is('selbst') },
    { key: 'inp', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'random', visibleIf: steps },
    { key: 'n', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 7, visibleIf: (v) => steps(v) && v.inp !== 'eigene' },
    { key: 'sd', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 2, visibleIf: (v) => steps(v) && seeded.includes(String(v.inp)) },
    { key: 'ew', type: 'text', label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'), default: '17 5 23 8 8 2', maxLength: 40, visibleIf: (v) => steps(v) && v.inp === 'eigene' },
    { key: 'ak', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'random', visibleIf: is('wenig') },
    { key: 'an', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_COST, step: 1, default: 10, visibleIf: is('wenig') },
    { key: 'as', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('wenig')(v) && seeded.includes(String(v.ak)) },
    {
      key: 'sb',
      type: 'choice',
      label: L('Liste', 'List'),
      options: [
        { value: 'klein', label: L('2, 2, 1', '2, 2, 1') },
        { value: 'fuenf', label: L('5, 8, 5, 2, 9', '5, 8, 5, 2, 9') },
        { value: 'glueck', label: L('1, 3, 2, 3', '1, 3, 2, 3') },
        { value: 'eigene', label: L('eigene Zahlen', 'own numbers') },
      ],
      default: 'fuenf',
      visibleIf: is('stabil'),
    },
    { key: 'sw', type: 'text', label: L('Eigene Zahlen (bis 7, von 0 bis 99)', 'Own numbers (up to 7, from 0 to 99)'), default: '4 4 7 1 7', maxLength: 24, visibleIf: (v) => is('stabil')(v) && v.sb === 'eigene' },
    { key: 'sh', type: 'boolean', label: L('Einschieben statt tauschen', 'Insert instead of swap'), default: false, visibleIf: is('stabil') },
    { key: 'sv', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 1, control: false },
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
    { key: 'fb', type: 'choice', label: L('Fehler', 'Fault'), options: BUGS.map((b) => ({ value: b, label: BUG_LABEL[b] })), default: 'null', visibleIf: is('fehler') },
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
    { id: 'bagain', label: L('Neu vorhersagen', 'Predict again'), visibleIf: is('fehler', 'stabil') },
    { id: 'bnext', label: L('Nächster Fehler', 'Next fault'), primary: true, visibleIf: is('fehler') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('selbst')(v)
      ? L('Vergleiche den Wert auf Platz j mit dem gemerkten Minimum: „Neues Minimum“ oder „Minimum bleibt“?', 'Compare the value at position j with the remembered minimum: “New minimum” or “Minimum stays”?')
      : steps(v)
        ? L('Sag vor jedem Schritt voraus: Ändert sich m? Wird getauscht? Dann „Weiter“.', 'Before each step predict: does m change? Is there a swap? Then “Next”.')
        : is('wenig')(v)
          ? L('Wechsle die Eingabe. Welche Zahl ändert sich, welche nie?', 'Change the input. Which number changes, which never does?')
          : is('stabil')(v)
            ? L('Sag voraus, ob gleiche Werte ihre Reihenfolge behalten. Schalte danach auf Einschieben um.', 'Predict whether equal values keep their order. Then switch to inserting.')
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
      const key = list.join();
      if (key !== runKey || !run) [runKey, run] = [key, runSort('selection', list)];
      return { run, at: intOf(p.st, run.steps.length - 1), t: 1, style: p.vs as 'bars' | 'cards', hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const costState = (): CostState => {
      const n = Number(p.an);
      return { kind: p.ak as InputKind, seed: Number(p.as), n, field: field(makeInput(p.ak as InputKind, n, Number(p.as))), hidden: veiled() };
    };
    const stableState = (): StableState => {
      const list = STABLE_LISTS[String(p.sb)] ?? parseOwn(String(p.sw), MAX_STABLE);
      const dropped = p.sb === 'eigene' && ownChanged(String(p.sw), list);
      return { table: stabTable(list, !!p.sh), shift: !!p.sh, guess: p.sv === 'j' || p.sv === 'n' ? p.sv : '', hidden: veiled(), dropped };
    };
    const selfState = (): SelfState => {
      const cards = makeCards(Number(p.hn), Number(p.hs));
      return { n: cards.length, play: play(cards, String(p.hz)), covered: !!p.hc, errors, bad };
    };
    const bugState = (): BugState => ({ bug: p.fb as Bug, guess: intOf(p.fv, 3) });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'selbst') return selfMessage(tv, selfState()).text;
      if (m === 'schritt') return stepsMessage(tv, stepsState()).text;
      if (m === 'wenig') return costMessage(tv, costState()).text;
      if (m === 'stabil') return stableMessage(tv, stableState()).text;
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
          ctx.set({ hz: String(p.hz).slice(0, s.play.used) + a });
        } else if (right) {
          bad = a as Move;
          errors++;
        }
      } else if (kind === 'v') ctx.set({ sv: a });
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
      if (m === 'wenig') {
        const f = costState().field;
        return { key: tr('kCost'), res: tr('rCost', { k: f.cmp, s: f.swaps, b: f.bubble }) };
      }
      if (m === 'stabil') {
        const { table, guess } = stableState();
        const end = table.rows[table.rows.length - 1]!;
        const name = (x: number, k: number) => `${x}${end.f.indexOf(x) !== end.f.lastIndexOf(x) ? twinLetter(table.rows[0]!.f, end.ids[k]!) : ''}`;
        return { key: tr('kStable'), res: guess || !table.twins || veiled() ? tr('rStable', { f: end.f.map(name).join(', ') }) : null };
      }
      if (m === 'fehler') return { key: tr('kBugs'), res: bugState().guess ? `[${bugPair(p.fb as Bug).bad.out.join(', ')}]` : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { selbst: 'canvasSelf', schritt: 'canvasSteps', wenig: 'canvasCost', stabil: 'canvasStable', fehler: 'canvasBugs', ueben: 'canvasQuiz' };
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
          if (any('inp', 'n', 'sd', 'ew')) ctx.set(changed.has('st') ? {} : { st: '0' });
          if (any('sb', 'sw', 'sh') && !changed.has('sv')) ctx.set({ sv: '' });
          if (any('hn', 'hs') && !changed.has('hz')) ctx.set({ hz: '' });
          if (changed.has('fb') && !changed.has('fv')) ctx.set({ fv: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'inp', 'n', 'sd', 'ew')) halt();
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
          ctx.set({ fv: '', sv: '', ...(id === 'bnext' ? { fb: BUGS[(BUGS.indexOf(p.fb as Bug) + 1) % BUGS.length]! } : {}) });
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
        if (m === 'selbst') drawSelf(v, r, selfState());
        else if (m === 'schritt') drawSteps(v, r, { ...stepsState(), t: glideT() });
        else if (m === 'wenig') drawCost(v, r, costState());
        else if (m === 'stabil') drawStable(v, r, stableState());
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
