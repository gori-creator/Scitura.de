import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { averageWait, BUILDS, isLinked, isStack, jobsFor, MAX_BUILD, playBuild, printPlan, type BuildId, type BuildState, type Rule } from './queue';
import { PRESETS } from './presets';
import { bothMessage, drawBoth, type BothView } from './scene-both';
import { bracketMessage, BRACKET_ACTS, drawBrackets, type BracketView } from './scene-brackets';
import { buildMessage, drawBuild, FRONT, REAR, rightPlace, type BuildOp, type BuildView } from './scene-build';
import { drawPrinter, printerMessage, type PrinterView } from './scene-printer';
import { drawQuiz } from './scene-quiz';
import { drawUndo, undoMessage, undoSolved, type UndoView } from './scene-undo';
import { drawYard, yardMessage, type YardView } from './scene-yard';
import { checkBrackets, MAX_BOTH, MAX_CARS, MAX_UNDO, minClicks, parseTarget, playBoth, playUndo, playYard, solveYard, stepUndo, targetFor, UNDO_JOBS, type BracketAct, type UndoJob } from './stack';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['grund', 'rangieren', 'klammern', 'undo', 'drucker', 'umsetzung', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer eines Schritts beim Abspielen (Sekunden). */
const STEP_TIME = 1.1;
const TARGET = '2 4 3 1';

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

const BUILD_LABEL: Record<BuildId, { de: string; en: string }> = {
  stapelfeld: L('Stapel im Feld', 'stack in an array'),
  stapelliste: L('Stapel in einer Liste', 'stack in a list'),
  ruecken: L('Schlange im Feld, alle rücken nach', 'queue in an array, all move up'),
  ring: L('Schlange im Feld als Ring', 'queue in an array as a ring'),
  schlangeliste: L('Schlange in einer Liste', 'queue in a list'),
};
const JOB_LABEL: Record<UndoJob, { de: string; en: string }> = {
  frei: L('frei ausprobieren', 'try freely'),
  tauschen: L('zweite Form ersetzen', 'replace the second shape'),
  erste: L('erste Form ersetzen', 'replace the first shape'),
  zurueck: L('zu viel rückgängig', 'undone too much'),
};
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);

/**
 * Stapel und Schlange: Zugriffsregeln, Rangieren, Klammerprüfung, Rückgängig,
 * Druckaufträge, Umsetzung in Feld und Liste.
 */
export default defineSimulation({
  id: 'stapel-schlange',
  animated: true,
  animatedIf: is('rangieren', 'klammern', 'drucker'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'grund', label: L('Stapel und Schlange', 'Stack and queue') },
        { value: 'rangieren', label: L('Rangieren', 'Shunting') },
        { value: 'klammern', label: L('Klammern prüfen', 'Checking brackets') },
        { value: 'undo', label: L('Rückgängig', 'Undo') },
        { value: 'drucker', label: L('Drucker', 'Printer') },
        { value: 'umsetzung', label: L('Umsetzung', 'Implementation') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'grund',
    },
    // Stapel und Schlange
    { key: 'gm', type: 'text', label: L('Züge', 'Moves'), default: 'hhh', maxLength: MAX_BOTH, control: false },
    { key: 'gz', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '1', maxLength: 2, control: false },
    // Rangieren
    { key: 'rt', type: 'text', label: L('Ziel: eigene Reihenfolge', 'Goal: your own order'), default: TARGET, maxLength: 2 * MAX_CARS, placeholder: L('z. B. 3 1 2', 'e.g. 3 1 2'), visibleIf: is('rangieren') },
    { key: 'rm', type: 'text', label: L('Züge', 'Moves'), default: '', maxLength: 2 * MAX_CARS + 1, control: false },
    { key: 'rz', type: 'text', label: L('Aufgabe Nr.', 'Task no.'), default: '0', maxLength: 2, control: false },
    // Klammern
    { key: 'kt', type: 'text', label: L('Text mit Klammern', 'Text with brackets'), default: '(a + [b · c])', maxLength: 20, placeholder: L('z. B. ([a])', 'e.g. ([a])'), visibleIf: is('klammern') },
    { key: 'ks', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Rückgängig
    { key: 'uo', type: 'choice', control: 'select', label: L('Auftrag', 'Job'), options: (['frei', 'tauschen', 'erste', 'zurueck'] as const).map((o) => ({ value: o, label: JOB_LABEL[o] })), default: 'frei', visibleIf: is('undo') },
    { key: 'um', type: 'text', label: L('Klicks', 'Clicks'), default: '', maxLength: MAX_UNDO, control: false },
    // Drucker
    {
      key: 'dr',
      type: 'choice',
      label: L('Regel', 'Rule'),
      options: [
        { value: 'schlange', label: L('Schlange', 'queue') },
        { value: 'stapel', label: L('Stapel', 'stack') },
      ],
      default: 'schlange',
      visibleIf: is('drucker'),
    },
    { key: 'dz', type: 'text', label: L('Aufträge Nr.', 'Jobs no.'), default: '1', maxLength: 2, control: false },
    { key: 'ds', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 1, control: false },
    // Umsetzung
    { key: 'ib', type: 'choice', control: 'select', label: L('Umsetzung', 'Implementation'), options: BUILDS.map((b) => ({ value: b, label: BUILD_LABEL[b] })), default: 'stapelfeld', visibleIf: is('umsetzung') },
    { key: 'io', type: 'text', label: L('Operation', 'Operation'), default: 'put', maxLength: 4, control: false },
    { key: 'im', type: 'text', label: L('Züge', 'Moves'), default: 'hhh', maxLength: MAX_BUILD, control: false },
    { key: 'iz', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '1', maxLength: 2, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => !is('ueben', 'undo')(v) },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'fresh', label: L('Neue Zahlen', 'New numbers'), visibleIf: is('grund', 'umsetzung') },
    { id: 'newyard', label: L('Neue Aufgabe', 'New task'), visibleIf: is('rangieren') },
    { id: 'newjobs', label: L('Neue Aufträge', 'New jobs'), visibleIf: is('drucker') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      grund: L('Sag voraus, welcher Wert zuerst herauskommt, und tippe ihn in Stapel und Schlange an.', 'Predict which value comes out first and tap it in the stack and in the queue.'),
      rangieren: L('Tippe Wagen an oder nimm die Knöpfe. Manche Reihenfolgen gehen nicht.', 'Tap wagons or use the buttons. Some orders are impossible.'),
      klammern: L('Entscheide bei jedem Zeichen selbst. „Abspielen“ zeigt den Ablauf.', 'Decide for each character yourself. “Play” shows the process.'),
      undo: L('Setze Formen und beobachte beide Stapel.', 'Place shapes and watch both stacks.'),
      drucker: L('Tippe den Auftrag an, der als Nächstes gedruckt wird.', 'Tap the job that is printed next.'),
      umsetzung: L('Wähle oben die Operation und tippe dann den richtigen Platz an.', 'Choose the operation at the top, then tap the right place.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.grund;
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
    let time = 0;
    /** Letzter falscher Versuch; gilt bis zur nächsten Änderung und steht nicht im Link. */
    let miss: { mode: Mode; id: string } | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const missed = (m: Mode) => (miss?.mode === m ? miss.id : null);

    const bothState = (): BothView => {
      const id = missed('grund');
      return { state: playBoth(String(p.gm), whole(p.gz, 1)), wrong: id ? { where: id[0] as 's' | 'q', i: Number(id.slice(2)) } : null, hidden: veiled() };
    };
    const yardState = (): YardView => {
      const own = parseTarget(String(p.rt));
      const target = own ?? parseTarget(TARGET)!;
      const raw = veiled() ? '' : String(p.rm);
      return { target, bad: !own, state: playYard(target, raw), claim: raw.endsWith('x'), hidden: veiled() };
    };
    const bracketState = (): BracketView => {
      const text = String(p.kt).slice(0, 20);
      const run = checkBrackets(text);
      return { text, run, step: veiled() ? 0 : Math.min(whole(p.ks, 0), run.steps.length), wrong: missed('klammern') as BracketAct | null, hidden: veiled() };
    };
    const undoState = (): UndoView => {
      const job = p.uo as UndoJob;
      const { start } = UNDO_JOBS[job];
      const state = playUndo(start + (veiled() ? '' : String(p.um)));
      return { job, state, clicks: state.moves.length - start.length, hidden: veiled() };
    };
    const printerState = (): PrinterView => {
      const id = missed('drucker');
      const jobs = jobsFor(whole(p.dz, 1));
      return { jobs, rule: p.dr as Rule, step: veiled() ? 0 : Math.min(whole(p.ds, 0), jobs.length), wrong: id === null ? null : Number(id), hidden: veiled() };
    };
    const buildOp = (): BuildOp => (p.io === 'take' ? 'take' : 'put');
    const buildState = (): BuildView => {
      const id = missed('umsetzung');
      return { state: playBuild(p.ib as BuildId, String(p.im), whole(p.iz, 1)), op: buildOp(), wrong: id === null ? null : Number(id), hidden: veiled() };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'grund':
          return bothMessage(tv, bothState()).text;
        case 'rangieren':
          return yardMessage(tv, yardState()).text;
        case 'klammern':
          return bracketMessage(tv, bracketState()).text;
        case 'undo':
          return undoMessage(tv, undoState()).text;
        case 'drucker':
          return printerMessage(tv, printerState()).text;
        case 'umsetzung':
          return buildMessage(tv, buildState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tapBoth(id: string): void {
      const b = bothState().state;
      if (id === 'h') ctx.set({ gm: b.moves + 'h' });
      else {
        const i = Number(id.slice(2));
        const right = id[0] === 's' ? b.stack.length - 1 : 0;
        if (i === right) ctx.set({ gm: b.moves + id[0]! });
        else miss = { mode: 'grund', id };
      }
    }
    function tapBrackets(act: string): void {
      const s = bracketState();
      const st = s.run.steps[s.step];
      if (!st) return;
      if (st.act === act) ctx.set({ ks: String(s.step + 1) });
      else miss = { mode: 'klammern', id: act };
    }
    function tapPrinter(i: number): void {
      const s = printerState();
      const slot = printPlan(s.jobs, s.rule)[s.step];
      if (!slot) return;
      if (slot.job === i) ctx.set({ ds: String(s.step + 1) });
      else miss = { mode: 'drucker', id: String(i) };
    }
    function tapBuild(a: string): void {
      const s = buildState();
      const place = a === 'v' ? FRONT : a === 'e' ? REAR : Number(a);
      // Leere Liste: vorn und hinten ist dieselbe Stelle
      const free = isLinked(s.state.id) && s.op === 'put' && s.state.n === 0;
      if (free || place === rightPlace(s.state, s.op)) ctx.set({ im: s.state.moves + (s.op === 'put' ? 'h' : 't') });
      else miss = { mode: 'umsetzung', id: String(place) };
    }
    function tap(id: string): void {
      const m = mode();
      const rest = id.slice(2);
      miss = null;
      halt();
      if (m === 'grund') tapBoth(id);
      else if (m === 'rangieren') ctx.set({ rm: yardState().state.moves + id });
      else if (m === 'klammern') tapBrackets(rest);
      else if (m === 'undo') {
        const s = undoState();
        if (stepUndo(s.state, rest)) ctx.set({ um: s.state.moves.slice(UNDO_JOBS[s.job].start.length) + rest });
      } else if (m === 'drucker') tapPrinter(Number(rest));
      else if (m === 'umsetzung') {
        if (id.startsWith('o-')) ctx.set({ io: rest });
        else tapBuild(rest);
      } else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (m !== 'ueben') ctx.announce(message());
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
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const veil = veiled();
      switch (mode()) {
        case 'grund': {
          const { state: b } = bothState();
          return b.stack.length || b.queue.length ? tr('rGrund', { a: [...b.stack].reverse().join(', ') || '–', b: b.queue.join(', ') || '–' }) : null;
        }
        case 'rangieren': {
          const s = yardState();
          const way = solveYard(s.target);
          if (!veil && !s.state.done && !(s.claim && way === null)) return null;
          return way === null ? tr('rYardNo') : tr('rYardYes', { m: [...way].map((m) => tr(m === 'e' ? 'rPush' : 'rPop')).join(', ') });
        }
        case 'klammern': {
          const s = bracketState();
          if (!veil && s.step < s.run.steps.length) return null;
          const { run } = s;
          return run.ok ? tr('rOk') : run.error === 'left' ? tr('rLeft', { k: run.steps.at(-1)!.before.length }) : tr('rBad', { i: run.at + 1 });
        }
        case 'undo': {
          const s = undoState();
          const { start, goal } = UNDO_JOBS[s.job];
          return goal !== null && (veil || undoSolved(s)) ? tr('rUndo', { k: minClicks(start, goal) }) : null;
        }
        case 'drucker': {
          const s = printerState();
          const plan = printPlan(s.jobs, s.rule);
          if (!veil && s.step < plan.length) return null;
          return tr('rDrucker', { a: plan.map((x) => s.jobs[x.job]!.name).join(', '), m: ctx.fmt.num(averageWait(plan), 1) });
        }
        case 'umsetzung':
          return veil ? nextPlace(buildState()) : null;
        default:
          return null;
      }
    }
    /** Antwort zu „Wo?“ nur bei verdeckten Aufgaben. */
    function nextPlace(s: { state: BuildState; op: BuildOp }): string | null {
      if (s.op === 'take' && !s.state.n) return null;
      const place = rightPlace(s.state, s.op);
      return isLinked(s.state.id) ? tr('rBuildList', { a: tr(place === REAR ? 'rRear' : 'rFront') }) : tr('rBuildCell', { i: place });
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
      time = 0;
    }
    function back(m: Mode): void {
      const minus = (raw: unknown) => String(Math.max(0, whole(raw, 0) - 1));
      if (m === 'grund') ctx.set({ gm: bothState().state.moves.slice(0, -1) });
      else if (m === 'rangieren') ctx.set({ rm: yardState().claim ? yardState().state.moves : yardState().state.moves.slice(0, -1) });
      else if (m === 'klammern') ctx.set({ ks: minus(bracketState().step) });
      else if (m === 'drucker') ctx.set({ ds: minus(printerState().step) });
      else ctx.set({ im: buildState().state.moves.slice(0, -1) });
    }
    function again(m: Mode): void {
      if (m === 'grund') ctx.set({ gm: 'hhh' });
      else if (m === 'rangieren') ctx.set({ rm: '' });
      else if (m === 'klammern') ctx.set({ ks: '0' });
      else if (m === 'undo') ctx.set({ um: '' });
      else if (m === 'drucker') ctx.set({ ds: '0' });
      else if (m === 'umsetzung') ctx.set({ im: 'hhh', io: 'put' });
    }
    /** Ein Schritt weiter beim Abspielen; `false`, wenn nichts mehr kommt. */
    function forward(): boolean {
      if (veiled()) return false;
      miss = null;
      const m = mode();
      if (m === 'rangieren') {
        const s = yardState();
        const way = solveYard(s.target);
        if (s.state.done || s.claim || s.bad) return false;
        // Kein Weg: Das sagt die Meldung; vom falschen Weg geht es von vorn los
        if (way === null) ctx.set({ rm: 'x' });
        else ctx.set({ rm: way.startsWith(s.state.moves) ? way.slice(0, s.state.moves.length + 1) : '' });
        return way !== null;
      }
      if (m === 'klammern') {
        const s = bracketState();
        if (s.step >= s.run.steps.length) return false;
        ctx.set({ ks: String(s.step + 1) });
        return true;
      }
      const s = printerState();
      if (s.step >= s.jobs.length) return false;
      ctx.set({ ds: String(s.step + 1) });
      return true;
    }
    const nextSeed = (raw: unknown) => String((whole(raw, 1) % 99) + 1);

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        miss = null;
        if (source === 'input') {
          if (changed.has('rt') && !changed.has('rm')) ctx.set({ rm: '' });
          if (changed.has('kt') && !changed.has('ks')) ctx.set({ ks: '0' });
          if (changed.has('uo') && !changed.has('um')) ctx.set({ um: '' });
          if (any('dr', 'dz') && !changed.has('ds')) ctx.set({ ds: '0' });
          if (changed.has('ib') && !changed.has('im')) ctx.set({ im: 'hhh', io: 'put' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'rt', 'kt', 'dr', 'dz')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          // Nach einem falschen Versuch nimmt „Zurück“ nur die Meldung weg
          const cleared = miss !== null;
          miss = null;
          if (id === 'back' && !cleared) back(m);
          else if (id === 'again') again(m);
          else if (id === 'fresh') ctx.set(m === 'grund' ? { gz: nextSeed(p.gz), gm: 'hhh' } : { iz: nextSeed(p.iz), im: 'hhh' });
          else if (id === 'newyard') {
            const rz = (whole(p.rz, 0) + 1) % 23;
            ctx.set({ rz: String(rz), rt: targetFor(rz), rm: '' });
          } else if (id === 'newjobs') ctx.set({ dz: nextSeed(p.dz), ds: '0' });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!['rangieren', 'klammern', 'drucker'].includes(mode())) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < STEP_TIME) return;
        time -= STEP_TIME;
        if (!forward()) halt();
        ctx.announce(message());
        refresh();
      },
      resetTime() {
        time = 0;
        miss = null;
        again(mode());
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
        if (m === 'grund') drawBoth(v, r, bothState());
        else if (m === 'rangieren') drawYard(v, r, yardState());
        else if (m === 'klammern') drawBrackets(v, r, bracketState());
        else if (m === 'undo') drawUndo(v, r, undoState());
        else if (m === 'drucker') drawPrinter(v, r, printerState());
        else if (m === 'umsetzung') drawBuild(v, r, buildState());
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
