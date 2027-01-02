import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, ownChanged, INPUT_KINDS, makeInput, pairs, runSort, type InputKind, type SortRun } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { BUGS, bugPair, disorderInv, field, makeCards, MAX_OWN, parseOwn, play, rightGap, withDisorder, type Bug } from './model';
import { PRESETS } from './presets';
import { almostMessage, drawAlmost, type AlmostState } from './scene-almost';
import { bugMessage, drawBugs, type BugState } from './scene-bugs';
import { costMessage, drawCost, MAX_COST, type CostState } from './scene-cost';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { drawSelf, selfMessage, type SelfState } from './scene-self';
import { drawSteps, stepsMessage, type StepsState } from './scene-steps';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type SortTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'selbst' | 'schritt' | 'fast' | 'aufwand' | 'fehler' | 'ueben';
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

const KIND_LABEL: Record<InputKind, { de: string; en: string }> = {
  random: L('zufällig', 'random'),
  sorted: L('schon sortiert', 'already sorted'),
  reversed: L('umgekehrt sortiert', 'sorted in reverse'),
  nearly: L('fast sortiert', 'almost sorted'),
  duplicates: L('viele gleiche Werte', 'many equal values'),
};
const BUG_LABEL: Record<Bug, { de: string; en: string }> = {
  grenze: L('1: j >= 0 fehlt', '1: j >= 0 is missing'),
  null: L('2: j > 0 statt j >= 0', '2: j > 0 instead of j >= 0'),
  merker: L('3: f[i] statt x abgelegt', '3: f[i] stored instead of x'),
  endlos: L('4: j = j − 1 fehlt', '4: j = j − 1 is missing'),
  gleich: L('5: Vergleich mit >=', '5: comparison with >='),
  zeichen: L('6: Vergleich mit <', '6: comparison with <'),
};
const kinds = INPUT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/**
 * Insertion Sort: Karten selbst einsortieren, Schritt für Schritt mit Programm,
 * fast sortierte Daten, Aufwand, typische Fehler, Aufgaben.
 */
export default defineSimulation({
  id: 'insertion-sort',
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
        { value: 'selbst', label: L('Karten selbst einsortieren', 'Sort in the cards yourself') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'fast', label: L('Fast sortierte Daten', 'Almost sorted data') },
        { value: 'aufwand', label: L('Aufwand', 'Cost') },
        { value: 'fehler', label: L('Fehler finden', 'Find the fault') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'selbst',
    },
    { key: 'hn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 3, max: 7, step: 1, default: 5, visibleIf: is('selbst') },
    { key: 'hs', type: 'number', label: L('Liste Nr.', 'List no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('selbst') },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 8, control: false },
    { key: 'inp', type: 'choice', label: L('Eingabe', 'Input'), options: [...kinds, { value: 'eigene', label: L('eigene Zahlen', 'own numbers') }], default: 'random', visibleIf: steps },
    { key: 'n', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_OWN, step: 1, default: 7, visibleIf: (v) => steps(v) && v.inp !== 'eigene' },
    { key: 'sd', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 2, visibleIf: (v) => steps(v) && seeded.includes(String(v.inp)) },
    { key: 'ew', type: 'text', label: L('Eigene Zahlen (bis 12, von 0 bis 99)', 'Own numbers (up to 12, from 0 to 99)'), default: '17 5 23 8 8 2', maxLength: 40, visibleIf: (v) => steps(v) && v.inp === 'eigene' },
    { key: 'fd', type: 'number', label: L('Unordnung', 'Disorder'), unit: '%', min: 0, max: 100, step: 5, default: 10, visibleIf: is('fast') },
    { key: 'fn', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 3, max: 14, step: 1, default: 12, visibleIf: is('fast') },
    { key: 'fs', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('fast') },
    { key: 'ak', type: 'choice', label: L('Eingabe', 'Input'), options: kinds, default: 'random', visibleIf: is('aufwand') },
    { key: 'an', type: 'number', label: L('Zahl der Werte', 'Number of values'), min: 2, max: MAX_COST, step: 1, default: 10, visibleIf: is('aufwand') },
    { key: 'as', type: 'number', label: L('Mischung Nr.', 'Shuffle no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => is('aufwand')(v) && seeded.includes(String(v.ak)) },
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
    { key: 'fb', type: 'choice', label: L('Fehler', 'Fault'), options: BUGS.map((b) => ({ value: b, label: BUG_LABEL[b] })), default: 'grenze', visibleIf: is('fehler') },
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
      ? L('Tippe die Lücke an, in die die neue Karte gehört.', 'Tap the gap where the new card belongs.')
      : steps(v)
        ? L('Sag vor jedem Schritt voraus: Rückt noch ein Wert weiter oder wird x abgelegt? Dann „Weiter“.', 'Before each step predict: does another value move along or is x put down? Then “Next”.')
        : is('fast')(v)
          ? L('Ändere die Unordnung. Wie viele Vergleiche erwartest du?', 'Change the disorder. How many comparisons do you expect?')
          : is('aufwand')(v)
            ? L('Wechsle die Eingabe. Wann wird viel gespart, wann gar nichts?', 'Change the input. When is a lot saved, when nothing at all?')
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
    // Selbst einsortieren
    let bad: number | null = null;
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
      if (key !== runKey || !run) [runKey, run] = [key, runSort('insertion', list)];
      return { run, at: intOf(p.st, run.steps.length - 1), t: 1, style: p.vs as 'bars' | 'cards', hidden: veiled(), dropped: p.inp === 'eigene' && ownChanged(String(p.ew), input()) };
    };
    const costState = (): CostState => {
      const n = Number(p.an);
      return { n, field: field(makeInput(p.ak as InputKind, n, Number(p.as))), hidden: veiled() };
    };
    const almostState = (): AlmostState => {
      const n = Number(p.fn);
      const list = withDisorder(n, disorderInv(n, Number(p.fd)), Number(p.fs));
      return { input: list, seed: Number(p.fs), field: field(list), hidden: veiled() };
    };
    const selfState = (): SelfState => {
      const cards = makeCards(Number(p.hn), Number(p.hs));
      return { input: cards, play: play(cards, String(p.hz)), errors, bad };
    };
    const bugState = (): BugState => ({ bug: p.fb as Bug, guess: intOf(p.fv, 3) });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'selbst') return selfMessage(tv, selfState()).text;
      if (m === 'schritt') return stepsMessage(tv, stepsState()).text;
      if (m === 'fast') return almostMessage(tv, almostState()).text;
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
      if (kind === 'gap') {
        const s = selfState();
        const right = rightGap(s.input, s.play);
        if (right === Number(a)) {
          bad = null;
          ctx.set({ hz: String(p.hz).slice(0, s.play.used) + a });
        } else if (right !== null) {
          bad = Number(a);
          errors++;
        }
      } else if (kind === 'g') ctx.set({ fv: a });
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
        return { key: tr('kSteps'), res: r.input.length ? tr('rSteps', { f: r.result.join(', '), k: r.counters.comparisons ?? 0, s: r.counters.shifts ?? 0 }) : null };
      }
      if (m === 'fast') {
        const { field: f, input: list } = almostState();
        return { key: tr('kAlmost'), res: tr('rAlmost', { s: f.shifts, k: f.cmp, a: pairs(list.length) }) };
      }
      if (m === 'aufwand') {
        const f = costState().field;
        return { key: tr('kCost'), res: tr('rCost', { k: f.cmp, s: f.shifts }) };
      }
      if (m === 'fehler') return { key: tr('kBugs'), res: bugState().guess && bugPair(p.fb as Bug).bad.end === 'ok' ? `[${bugPair(p.fb as Bug).bad.out.join(', ')}]` : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { selbst: 'canvasSelf', schritt: 'canvasSteps', fast: 'canvasAlmost', aufwand: 'canvasCost', fehler: 'canvasBugs', ueben: 'canvasQuiz' };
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
        if (m === 'selbst') drawSelf(v, r, selfState());
        else if (m === 'schritt') drawSteps(v, r, { ...stepsState(), t: glideT() });
        else if (m === 'fast') drawAlmost(v, r, almostState());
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
