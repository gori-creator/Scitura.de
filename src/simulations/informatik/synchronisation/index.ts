import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import {
  caseOf,
  cleanEvents,
  cleanSchedule,
  completeSchedule,
  deadlockMachine,
  findCycle,
  finished,
  LOCK_MODES,
  lockMachine,
  raceMachine,
  REMEDIES,
  resourceGraph,
  runSchedule,
  simulateBuffer,
  simulatePark,
  simulateTable,
  tableCycle,
  tableStuck,
  type LockMode,
  type Machine,
  type Remedy,
} from './model';
import { PRESETS } from './presets';
import { compareMessage, drawCompare, timeline, type CompareState } from './scene-compare';
import { deadMessage, drawDead, drawTableScene, tableMessage, type DeadState, type TableState } from './scene-dead';
import { drawLock, lockMessage, type LockState } from './scene-lock';
import { drawMyths, MYTHS, mythMessage, type MythState } from './scene-myths';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRace, raceMessage, type RaceState } from './scene-race';
import { bufferMessage, drawBuffer, drawPark, parkMessage, type BufferState, type ParkState } from './scene-sem';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'wettlauf' | 'sperre' | 'semaphor' | 'verklemmung' | 'vergleich' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 0.9;
const COMPARE_TIME = 0.25;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const park = (v: Values) => v.mode === 'semaphor' && v.sa !== 'puffer';
const buffer = (v: Values) => v.mode === 'semaphor' && v.sa === 'puffer';
const graph = (v: Values) => v.mode === 'verklemmung' && v.va !== 'tisch';
const table = (v: Values) => v.mode === 'verklemmung' && v.va === 'tisch';
const steps = (v: Values) => v.mode === 'wettlauf' || v.mode === 'sperre' || graph(v);

/**
 * Nebenläufigkeit und Synchronisation: verlorene Aktualisierung, Sperre und
 * Monitor, Semaphor, Verklemmung, Vergleich, Irrtümer und Aufgaben.
 */
export default defineSimulation({
  id: 'synchronisation',
  animated: true,
  animatedIf: (v) => steps(v) || v.mode === 'vergleich',
  layout: { aspect: 1.5, aspectNarrow: 0.62, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'wettlauf', label: L('Wettlauf', 'Race') },
        { value: 'sperre', label: L('Sperre und Monitor', 'Lock and monitor') },
        { value: 'semaphor', label: L('Semaphor', 'Semaphore') },
        { value: 'verklemmung', label: L('Verklemmung', 'Deadlock') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'wettlauf',
    },
    {
      key: 'fa',
      type: 'choice',
      label: L('Buchungen', 'Bookings'),
      options: [
        { value: 'zehn', label: L('A +10, B +10', 'A +10, B +10') },
        { value: 'ein', label: L('A +50, B +30', 'A +50, B +30') },
        { value: 'aus', label: L('A +50, B −30', 'A +50, B −30') },
      ],
      default: 'zehn',
      visibleIf: is('wettlauf', 'sperre'),
    },
    { key: 'sq', type: 'text', label: L('Ablauf (a und b)', 'Order (a and b)'), default: '', maxLength: 6, placeholder: L('z. B. abaabb', 'e.g. abaabb'), visibleIf: is('wettlauf') },
    {
      key: 'lk',
      type: 'choice',
      label: L('Sperre', 'Lock'),
      options: [
        { value: 'ganz', label: L('um Lesen und Schreiben', 'around reading and writing') },
        { value: 'keine', label: L('keine', 'none') },
        { value: 'schreiben', label: L('nur beim Schreiben', 'only while writing') },
        { value: 'eigene', label: L('jeder eine eigene', 'one of its own each') },
      ],
      default: 'ganz',
      visibleIf: is('sperre'),
    },
    { key: 'sp', type: 'text', label: L('Ablauf (a und b)', 'Order (a and b)'), default: '', maxLength: 24, placeholder: L('z. B. aaabbb', 'e.g. aaabbb'), visibleIf: is('sperre') },
    {
      key: 'sa',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'parkhaus', label: L('Parkhaus', 'Car park') },
        { value: 'puffer', label: L('Erzeuger und Verbraucher', 'Producer and consumer') },
      ],
      default: 'parkhaus',
      visibleIf: is('semaphor'),
    },
    { key: 'pl', type: 'number', label: L('Plätze', 'Places'), min: 1, max: 5, step: 1, default: 3, visibleIf: is('semaphor') },
    { key: 'os', type: 'boolean', label: L('Mit Semaphor', 'With semaphore'), default: true, visibleIf: is('semaphor') },
    {
      key: 'ev',
      type: 'text',
      label: L('Ereignisse', 'Events'),
      default: '',
      maxLength: 30,
      placeholder: L('k = kommt, f = fährt; p = ablegen, c = holen', 'k = arrives, f = leaves; p = put, c = take'),
      help: L('Parkhaus: k und f. Puffer: p und c.', 'Car park: k and f. Buffer: p and c.'),
      visibleIf: is('semaphor'),
    },
    {
      key: 'va',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'graph', label: L('Betriebsmittelgraph', 'Resource graph') },
        { value: 'tisch', label: L('Speisende Philosophen', 'Dining philosophers') },
      ],
      default: 'graph',
      visibleIf: is('verklemmung'),
    },
    {
      key: 'hl',
      type: 'choice',
      label: L('Abhilfe', 'Remedy'),
      options: [
        { value: 'keine', label: L('keine', 'none') },
        { value: 'ordnung', label: L('gleiche Reihenfolge', 'same order') },
        { value: 'alles', label: L('beide auf einmal', 'both at once') },
      ],
      default: 'keine',
      visibleIf: graph,
    },
    { key: 'ds', type: 'text', label: L('Ablauf (a und b)', 'Order (a and b)'), default: '', maxLength: 16, placeholder: L('z. B. ab', 'e.g. ab'), visibleIf: graph },
    { key: 'pn', type: 'number', label: L('Philosophen', 'Philosophers'), min: 3, max: 6, step: 1, default: 5, visibleIf: table },
    { key: 'ph', type: 'text', label: L('Angetippte Plätze', 'Tapped seats'), default: '', maxLength: 40, placeholder: L('z. B. 12345', 'e.g. 12345'), visibleIf: table },
    { key: 'fo', type: 'boolean', label: L('Gabeln nach Nummer nehmen', 'Take forks by number'), default: false, visibleIf: table },
    { key: 'th', type: 'number', label: L('Zahl der Threads', 'Number of threads'), min: 1, max: 8, step: 1, default: 4, visibleIf: is('vergleich') },
    { key: 'co', type: 'number', label: L('Rechenkerne', 'Cores'), min: 1, max: 4, step: 1, default: 4, visibleIf: is('vergleich') },
    { key: 'sh', type: 'number', label: L('Kritischer Abschnitt (%)', 'Critical section (%)'), min: 0, max: 100, step: 25, default: 25, visibleIf: is('vergleich') },
    { key: 'ns', type: 'boolean', label: L('Sperre weglassen', 'Leave out the lock'), default: false, visibleIf: is('vergleich') },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'stepA', label: L('Schritt A', 'Step A'), primary: true, visibleIf: steps },
    { id: 'stepB', label: L('Schritt B', 'Step B'), primary: true, visibleIf: steps },
    { id: 'come', label: L('Auto kommt', 'Car arrives'), primary: true, visibleIf: park },
    { id: 'go', label: L('Auto fährt weg', 'Car leaves'), primary: true, visibleIf: park },
    { id: 'put', label: L('Erzeuger legt ab', 'Producer puts'), primary: true, visibleIf: buffer },
    { id: 'take', label: L('Verbraucher holt', 'Consumer takes'), primary: true, visibleIf: buffer },
    { id: 'all', label: L('Jeder nimmt eine Gabel', 'Everyone takes one fork'), visibleIf: table },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => steps(v) || v.mode === 'semaphor' || table(v) },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => steps(v) || v.mode === 'semaphor' || table(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('wettlauf')(v)
      ? L('Wähle selbst, wer den nächsten Schritt macht. Findest du eine Reihenfolge, die schiefgeht?', 'Choose who takes the next step. Can you find an order that goes wrong?')
      : is('sperre')(v)
        ? L('Probiere B, während A im kritischen Abschnitt ist. Dann ändere die Sperre.', 'Try B while A is in the critical section. Then change the lock.')
        : is('semaphor')(v)
          ? L('Sag vor jedem Knopf voraus, wie der Zähler steht.', 'Before each button predict the value of the counter.')
          : is('verklemmung')(v)
            ? L('Suche eine Reihenfolge, nach der niemand mehr weiterkann.', 'Look for an order after which nobody can continue.')
            : is('vergleich')(v)
              ? L('Ändere Threads, Kerne und den gesperrten Anteil. Tippe auf eine Säule.', 'Change threads, cores and the locked share. Tap a column.')
              : is('irrtum')(v)
                ? L('Stimmt die Behauptung? Überlege, dann vergleiche.', 'Is the claim true? Think, then compare.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_wettlauf'));
    surface.autoZoom(760, 510);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clock: number | null = null;
    /** Abspielstand der Zeitleiste; −1 zeigt alles. */
    let cursor = -1;
    /** Abspielen im verdeckten Zustand versucht: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const values = (): Values => p as unknown as Values;
    const caseNow = () => caseOf(String(p.fa));
    const lockMode = (): LockMode => (LOCK_MODES.includes(p.lk as LockMode) ? (p.lk as LockMode) : 'ganz');
    const remedy = (): Remedy => (REMEDIES.includes(p.hl as Remedy) ? (p.hl as Remedy) : 'keine');
    const places = () => Math.max(1, Math.min(5, Math.round(Number(p.pl)) || 3));
    const seats = () => Math.max(3, Math.min(6, Math.round(Number(p.pn)) || 5));

    /** Maschine, Ablauftext und Schlüssel der Ansichten mit Einzelschritten. */
    function stepper(): { machine: Machine; key: 'sq' | 'sp' | 'ds'; schedule: string; max: number } | null {
      const m = mode();
      if (m === 'wettlauf') return { machine: raceMachine(caseNow()), key: 'sq', schedule: cleanSchedule(String(p.sq), 6), max: 6 };
      if (m === 'sperre') return { machine: lockMachine(caseNow(), lockMode()), key: 'sp', schedule: cleanSchedule(String(p.sp), 24), max: 24 };
      if (graph(values())) return { machine: deadlockMachine(remedy()), key: 'ds', schedule: cleanSchedule(String(p.ds), 16), max: 16 };
      return null;
    }
    const raceState = (): RaceState => ({ c: caseNow(), schedule: cleanSchedule(String(p.sq), 6), hidden: veiled() });
    const lockState = (): LockState => ({ c: caseNow(), mode: lockMode(), schedule: cleanSchedule(String(p.sp), 24), hidden: veiled() });
    const parkState = (): ParkState => ({ places: places(), events: cleanEvents(String(p.ev), 'kf'), sem: Boolean(p.os), hidden: veiled() });
    const bufferState = (): BufferState => ({ size: places(), events: cleanEvents(String(p.ev), 'pc'), sem: Boolean(p.os), hidden: veiled() });
    const deadState = (): DeadState => ({ remedy: remedy(), schedule: cleanSchedule(String(p.ds), 16), hidden: veiled() });
    const tableState = (): TableState => ({ n: seats(), events: cleanEvents(String(p.ph), '123456', 40), ordered: Boolean(p.fo), hidden: veiled() });
    const compareState = (): CompareState => ({
      threads: Math.max(1, Math.min(8, Math.round(Number(p.th)) || 4)),
      cores: Math.max(1, Math.min(4, Math.round(Number(p.co)) || 4)),
      locked: Math.max(0, Math.min(100, Number(p.sh) || 0)),
      unsafe: Boolean(p.ns),
      cursor,
      hidden: veiled(),
    });
    const mythState = (): MythState => ({ which: Math.max(1, Math.min(MYTHS, Math.round(Number(p.ir)) || 1)), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'wettlauf') return raceMessage(tv, raceState()).text;
      if (m === 'sperre') return lockMessage(tv, lockState()).text;
      if (m === 'semaphor') return p.sa === 'puffer' ? bufferMessage(tv, bufferState()).text : parkMessage(tv, parkState()).text;
      if (m === 'verklemmung') return p.va === 'tisch' ? tableMessage(tv, tableState()).text : deadMessage(tv, deadState()).text;
      if (m === 'vergleich') return compareMessage(tv, compareState()).text;
      if (m === 'irrtum') return mythMessage(tv, mythState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      if (m === 'wettlauf' || m === 'sperre' || graph(values())) {
        const s = stepper()!;
        const state = runSchedule(s.machine, s.schedule).state;
        if (m === 'verklemmung') return tr(findCycle(resourceGraph(s.machine, state)) ? 'rDead' : 'rNoDead');
        return `${tr('account')} = ${ctx.fmt.num(state.shared)}`;
      }
      if (m === 'semaphor' && p.sa === 'puffer') {
        const s = bufferState();
        const b = simulateBuffer(s.size, s.events, s.sem);
        return s.sem ? tr('rBuffer', { f: b.free, u: b.used }) : tr('rBufferNo', { n: b.items.length, e: b.errors });
      }
      if (m === 'semaphor') {
        const s = parkState();
        const park = simulatePark(s.places, s.events, s.sem);
        return s.sem ? tr('rPark', { v: park.value, q: park.queue.length }) : tr('rParkNo', { n: park.inside.length, c: park.clash });
      }
      if (m === 'verklemmung') {
        const s = tableState();
        const t = simulateTable(s.n, s.events, s.ordered);
        return tableStuck(t, s.ordered) || tableCycle(t, s.ordered) ? tr('rDead') : tr('rEat', { n: t.stage.filter((x) => x === 2).length });
      }
      if (m === 'vergleich') return tr('timeEnd', { t: timeline(compareState()).total });
      if (m === 'irrtum') return tr('mWrong');
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', blocked && veiled() ? tr('locked') : message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clock = null;
      cursor = -1;
    }
    function say(): void {
      refresh();
      ctx.announce(message());
    }

    /** Ein Schritt eines Threads in der laufenden Ansicht; `false`, wenn nichts mehr geht. */
    function doStep(t: 0 | 1): boolean {
      const s = stepper();
      if (!s || ctx.locked || s.schedule.length >= s.max) return false;
      const state = runSchedule(s.machine, s.schedule).state;
      if (finished(s.machine, state, t)) return false;
      ctx.set({ [s.key]: s.schedule + (t ? 'b' : 'a') });
      say();
      return true;
    }
    function addEvent(key: 'ev' | 'ph', ch: string, allowed: string, max: number): void {
      if (ctx.locked) return;
      const now = cleanEvents(String(p[key]), allowed, max);
      if (now.length >= max) return;
      ctx.set({ [key]: now + ch });
      say();
    }
    function textKey(): 'sq' | 'sp' | 'ds' | 'ev' | 'ph' | null {
      const s = stepper();
      if (s) return s.key;
      if (mode() === 'semaphor') return 'ev';
      return table(values()) ? 'ph' : null;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      blocked = false;
      if (kind === 'run') doStep(a === 'b' ? 1 : 0);
      else if (kind === 'sq') {
        halt();
        ctx.set({ sq: cleanSchedule(a, 6) });
        say();
      } else if (kind === 'seat') addEvent('ph', a, '123456', 40);
      else if (kind === 'put') addEvent('ev', 'p', 'pc', 30);
      else if (kind === 'take') addEvent('ev', 'c', 'pc', 30);
      else if (kind === 'th') {
        halt();
        ctx.set({ th: Number(a) });
        say();
      } else if (kind === 'ir') {
        ctx.set({ ir: Number(a) });
        say();
      } else if (kind === 'opt') {
        ctx.set({ qa: a });
        refresh();
      }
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
          // Neue Einstellungen beginnen neu, außer wenn der Ablauf selbst mitkommt
          if (any('fa', 'lk') && !changed.has('sq') && !changed.has('sp')) ctx.set({ sq: '', sp: '' });
          if (changed.has('hl') && !changed.has('ds')) ctx.set({ ds: '' });
          if (any('sa', 'pl', 'os') && !changed.has('ev')) ctx.set({ ev: '' });
          if (any('pn', 'fo') && !changed.has('ph')) ctx.set({ ph: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'fa', 'lk', 'hl', 'va', 'sa', 'th', 'co', 'sh', 'ns')) halt();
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
        } else if (id === 'stepA' || id === 'stepB') {
          halt();
          doStep(id === 'stepB' ? 1 : 0);
        } else if (id === 'come') addEvent('ev', 'k', 'kf', 30);
        else if (id === 'go') addEvent('ev', 'f', 'kf', 30);
        else if (id === 'put') addEvent('ev', 'p', 'pc', 30);
        else if (id === 'take') addEvent('ev', 'c', 'pc', 30);
        else if (id === 'all') {
          if (!ctx.locked) ctx.set({ ph: Array.from({ length: seats() }, (_, i) => i + 1).join('') });
          say();
        } else if (id === 'back' || id === 'clear') {
          halt();
          const key = textKey();
          if (key && !ctx.locked) ctx.set({ [key]: id === 'clear' ? '' : String(p[key]).slice(0, -1) });
          say();
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        const s = stepper();
        if (veiled() || (!s && mode() !== 'vergleich')) {
          ctx.clock.pause();
          if (s || mode() === 'vergleich') {
            blocked = true;
            ctx.announce(tr('locked'));
            refresh();
          }
          return;
        }
        const first = clock === null;
        if (first) {
          clock = 0;
          if (!s) cursor = 0;
          // Ein fertiger Ablauf beginnt von vorn
          else if (completeSchedule(s.machine, s.schedule) === s.schedule) ctx.set({ [s.key]: '' });
        }
        clock = clock! + Math.min(dt, 0.2);
        const wait = (s ? STEP_TIME : COMPARE_TIME) * (prefersReducedMotion() ? 1.5 : 1);
        if (clock < wait) {
          if (first) refresh();
          return;
        }
        clock = 0;
        if (s) {
          const now = cleanSchedule(String(p[s.key]), s.max);
          const full = completeSchedule(s.machine, now);
          if (full.length === now.length) ctx.clock.pause();
          else ctx.set({ [s.key]: full.slice(0, now.length + 1) });
        } else {
          cursor++;
          if (cursor >= timeline(compareState()).total) {
            cursor = -1;
            clock = null;
            ctx.clock.pause();
          }
        }
        refresh();
      },
      resetTime() {
        halt();
        blocked = false;
        const s = stepper();
        if (s && !ctx.locked) ctx.set({ [s.key]: '' });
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
        if (m === 'wettlauf') drawRace(v, r, raceState());
        else if (m === 'sperre') drawLock(v, r, lockState());
        else if (m === 'semaphor') (p.sa === 'puffer' ? () => drawBuffer(v, r, bufferState()) : () => drawPark(v, r, parkState()))();
        else if (m === 'verklemmung') (p.va === 'tisch' ? () => drawTableScene(v, r, tableState()) : () => drawDead(v, r, deadState()))();
        else if (m === 'vergleich') drawCompare(v, r, compareState());
        else if (m === 'irrtum') drawMyths(v, r, mythState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, hidden: false });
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

