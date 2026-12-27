import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { ALG_NAMES, DEFAULT_ROWS, MAX_PROCS, MIN_PROCS, NAMES } from './data';
import { ALGS, metrics, multiCore, simulate, type Alg, type Proc } from './model';
import { PRESETS } from './presets';
import { bestAlgs, compareMessage, compareRows, drawCompare, type CompareState } from './scene-compare';
import { drawFair, fairMessage, FAIR_TOPICS, hungerRun, illusionRun, SLOW, type FairState, type FairTopic } from './scene-fair';
import { drawMyths, MYTHS, mythMessage, type MythState } from './scene-myths';
import { drawNumbers, numberMessage, METRIC_KEYS, runFor, type MetricKey, type NumberState } from './scene-numbers';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRun, queueText, runMessage, type RunState } from './scene-run';
import { drawSlice, Q_MAX, sliceMessage, type SliceState } from './scene-slice';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'ablauf' | 'vergleich' | 'zahlen' | 'scheibe' | 'fair' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Zeiteinheit beim Abspielen. */
const STEP_TIME = 0.9;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

export const intOf = (s: unknown, lo: number, hi: number): number => Math.max(lo, Math.min(hi, /^\d{1,4}$/.test(String(s)) ? Number(s) : lo));

/** Ansichten, die die eingestellten Prozesse benutzen. */
const usesProcs = (v: Values) => is('ablauf', 'vergleich', 'zahlen', 'scheibe')(v) || (v.mode === 'fair' && v.fa !== 'hunger');
const usesPrio = (v: Values) => v.mode === 'vergleich' || (is('ablauf', 'zahlen')(v) && v.alg === 'prio');
const count = (v: Values) => Math.max(MIN_PROCS, Math.min(MAX_PROCS, Number(v.n) || MIN_PROCS));
const chosen = (v: Values) => Math.max(1, Math.min(count(v), Number(v.sel) || 1));

/** Prozesse aus den Reglern; mit `io` macht der erste längere Prozess nach 2 Einheiten Ein-/Ausgabe. */
export function procsFrom(v: Values, io = false): Proc[] {
  const list: Proc[] = Array.from({ length: count(v) }, (_, i) => ({
    name: NAMES[i]!,
    arrival: Number(v[`a${i + 1}`]),
    burst: Number(v[`b${i + 1}`]),
    prio: Number(v[`p${i + 1}`]),
  }));
  if (io) {
    const p = list.find((x) => x.burst >= 3);
    if (p) p.io = { after: 2, length: 4 };
  }
  return list;
}

type N = 1 | 2 | 3 | 4 | 5 | 6;
const rowParams = NAMES.flatMap((name, i) => {
  const [a, b, p] = DEFAULT_ROWS[i]!;
  const shown = (v: Values) => usesProcs(v) && chosen(v) === i + 1;
  return [
    { key: `a${i + 1}` as `a${N}`, type: 'number' as const, label: L(`Ankunft von ${name}`, `Arrival of ${name}`), min: 0, max: 15, step: 1, default: a, visibleIf: shown },
    { key: `b${i + 1}` as `b${N}`, type: 'number' as const, label: L(`Rechenzeit von ${name}`, `CPU time of ${name}`), min: 1, max: 12, step: 1, default: b, visibleIf: shown },
    { key: `p${i + 1}` as `p${N}`, type: 'number' as const, label: L(`Priorität von ${name} (1 = höchste)`, `Priority of ${name} (1 = highest)`), min: 1, max: 5, step: 1, default: p, visibleIf: (v: Values) => shown(v) && usesPrio(v) },
  ];
});

/**
 * Prozesse und Scheduling: Zeitstrahl mit Zuständen, Vergleich von fünf
 * Strategien, Kennzahlen, Zeitscheibe, Verhungern, Irrtümer und Aufgaben.
 * Alle Prozesse sind erfunden.
 */
export default defineSimulation({
  id: 'scheduling',
  animated: true,
  animatedIf: (v: Values) => v.mode === 'ablauf' || (v.mode === 'fair' && v.fa === 'illusion'),
  layout: { aspect: 1.2, aspectNarrow: 0.6, aspectPhone: 0.47 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ablauf', label: L('Zeitstrahl', 'Timeline') },
        { value: 'vergleich', label: L('Strategien', 'Strategies') },
        { value: 'zahlen', label: L('Kennzahlen', 'Key figures') },
        { value: 'scheibe', label: L('Zeitscheibe', 'Time slice') },
        { value: 'fair', label: L('Gerechtigkeit', 'Fairness') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ablauf',
    },
    {
      key: 'alg',
      type: 'choice',
      label: L('Strategie', 'Strategy'),
      options: ALGS.map((a) => ({ value: a, label: L(ALG_NAMES[a]!, ALG_NAMES[a]!) })),
      default: 'fcfs',
      help: L(
        'First Come First Served: wer zuerst kommt. Shortest Job First: der kürzeste zuerst. Shortest Remaining Time First: die kleinste Restzeit, mit Unterbrechen. Round Robin: reihum je eine Zeitscheibe. Priority Scheduling: nach Priorität.',
        'First Come First Served: in order of arrival. Shortest Job First: shortest first. Shortest Remaining Time First: smallest remaining time, with interruption. Round Robin: a time slice each in turn. Priority Scheduling: by priority.',
      ),
      visibleIf: is('ablauf', 'zahlen'),
    },
    { key: 'q', type: 'number', label: L('Zeitscheibe (Round Robin)', 'Time slice (Round Robin)'), min: 1, max: Q_MAX, step: 1, default: 2, visibleIf: (v) => is('vergleich', 'scheibe')(v) || (is('ablauf', 'zahlen')(v) && v.alg === 'rr') },
    { key: 'cs', type: 'number', label: L('Umschaltkosten', 'Switching cost'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => is('scheibe')(v) || (is('ablauf')(v) && v.alg === 'rr') },
    { key: 'io', type: 'boolean', label: L('Ein-/Ausgabe (ein Prozess wartet)', 'Input/output (one process waits)'), default: false, visibleIf: is('ablauf') },
    { key: 'n', type: 'number', label: L('Zahl der Prozesse', 'Number of processes'), min: MIN_PROCS, max: MAX_PROCS, step: 1, default: 4, visibleIf: usesProcs },
    { key: 'sel', type: 'number', label: L('Prozess einstellen (1 = A)', 'Set process (1 = A)'), min: 1, max: MAX_PROCS, step: 1, default: 1, visibleIf: usesProcs },
    ...rowParams,
    { key: 'st', type: 'text', label: L('Zeit', 'Time'), default: '0', maxLength: 3, control: false },
    {
      key: 'mt',
      type: 'choice',
      label: L('Balken zeigen', 'Bars show'),
      options: [
        { value: 'w', label: L('Wartezeit', 'waiting time') },
        { value: 't', label: L('Durchlaufzeit', 'turnaround time') },
        { value: 'r', label: L('Antwortzeit', 'response time') },
      ],
      default: 'w',
      visibleIf: is('zahlen'),
    },
    {
      key: 'fa',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'hunger', label: L('Verhungern und Altern', 'Starvation and ageing') },
        { value: 'illusion', label: L('Scheinbar gleichzeitig', 'Seemingly at once') },
        { value: 'kerne', label: L('Mehrere Kerne', 'Several cores') },
      ],
      default: 'hunger',
      visibleIf: is('fair'),
    },
    {
      key: 'hs',
      type: 'choice',
      label: L('Wer wird bevorzugt?', 'Who is preferred?'),
      options: [
        { value: 'prio', label: L('hohe Priorität', 'high priority') },
        { value: 'sjf', label: L('kurze Rechenzeit', 'short CPU time') },
      ],
      default: 'prio',
      visibleIf: (v) => v.mode === 'fair' && v.fa === 'hunger',
    },
    { key: 'hn', type: 'number', label: L('Zahl der bevorzugten Prozesse', 'Number of preferred processes'), min: 1, max: 8, step: 1, default: 4, visibleIf: (v) => v.mode === 'fair' && v.fa === 'hunger' },
    {
      key: 'al',
      type: 'number',
      label: L('Altern: Stufe höher je … Einheiten (0 = aus)', 'Ageing: one level up per … units (0 = off)'),
      min: 0,
      max: 6,
      step: 1,
      default: 0,
      visibleIf: (v) => v.mode === 'fair' && v.fa === 'hunger' && v.hs === 'prio',
    },
    { key: 'km', type: 'number', label: L('Zahl der Kerne', 'Number of cores'), min: 1, max: 4, step: 1, default: 2, visibleIf: (v) => v.mode === 'fair' && v.fa === 'kerne' },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('ablauf') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('ablauf') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('ablauf') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('ablauf') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('ablauf')(v)
      ? L('Sag vor jedem Schritt voraus, wer als Nächstes rechnet.', 'Before each step predict who runs next.')
      : is('vergleich')(v)
        ? L('Welche Strategie hat die kleinste mittlere Wartezeit? Schätze zuerst.', 'Which strategy has the smallest mean waiting time? Guess first.')
        : is('zahlen')(v)
          ? L('Tippe eine Zeile an und rechne die drei Zeiten nach.', 'Tap a row and check the three times.')
          : is('scheibe')(v)
            ? L('Ändere Zeitscheibe und Umschaltkosten. Wo liegt ein guter Wert?', 'Change time slice and switching cost. Where is a good value?')
            : is('fair')(v)
              ? L('Wer kommt zu kurz und warum?', 'Who misses out, and why?')
              : is('irrtum')(v)
                ? L('Stimmt die Behauptung? Überlege, dann vergleiche die Zeitstrahlen.', 'Is the claim true? Think, then compare the timelines.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params as unknown as Values;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    /** „Weiter“ im verdeckten Zustand versucht: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const q = () => Number(p.q);
    const alg = () => p.alg as Alg;
    const sel = () => chosen(p) - 1;
    const ablaufRun = () => simulate(procsFrom(p, Boolean(p.io)), { alg: alg(), q: q(), cost: Number(p.cs) });
    /** Ende der Zeitachse in den Ansichten mit Abspielen. */
    const endTime = () => (mode() === 'fair' ? illusionRun(procsFrom(p)).end : ablaufRun().end);
    const timeAt = () => intOf(p.st, 0, endTime());

    const runState = (): RunState => ({ run: ablaufRun(), t: timeAt(), hidden: veiled() });
    const compareState = (): CompareState => ({ procs: procsFrom(p), q: q(), alg: alg(), hidden: veiled() });
    const numberState = (): NumberState => ({ procs: procsFrom(p), alg: alg(), q: q(), sel: sel(), metric: METRIC_KEYS.includes(p.mt as MetricKey) ? (p.mt as MetricKey) : 'w', hidden: veiled() });
    const sliceState = (): SliceState => ({ procs: procsFrom(p), q: q(), cost: Number(p.cs), hidden: veiled() });
    const fairState = (): FairState => ({
      topic: FAIR_TOPICS.includes(p.fa as FairTopic) ? (p.fa as FairTopic) : 'hunger',
      procs: procsFrom(p),
      hs: p.hs === 'sjf' ? 'sjf' : 'prio',
      hn: Number(p.hn),
      aging: Number(p.al),
      cores: Number(p.km),
      t: intOf(p.st, 0, 999),
      hidden: veiled(),
    });
    const mythState = (): MythState => ({ which: Number(p.ir), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'ablauf') {
        const s = runState();
        return s.hidden ? runMessage(tv, s) : `${runMessage(tv, s)} ${queueText(tv, s)}`;
      }
      if (m === 'vergleich') return compareMessage(tv, compareState());
      if (m === 'zahlen') return numberMessage(tv, numberState());
      if (m === 'scheibe') return sliceMessage(tv, sliceState());
      if (m === 'fair') return fairMessage(tv, fairState());
      if (m === 'irrtum') return mythMessage(tv, mythState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      const summary = (x: ReturnType<typeof metrics>) => tr('rWait', { w: ctx.fmt.num(x.meanWaiting, 2), t: ctx.fmt.num(x.meanTurnaround, 2), r: ctx.fmt.num(x.meanResponse, 2) });
      if (m === 'ablauf') return summary(metrics(ablaufRun()));
      if (m === 'zahlen') return summary(metrics(runFor(numberState())));
      if (m === 'scheibe') return summary(metrics(simulate(procsFrom(p), { alg: 'rr', q: q(), cost: Number(p.cs) })));
      if (m === 'vergleich') {
        const rows = compareRows(procsFrom(p), q());
        const best = bestAlgs(rows, (x) => x.meanWaiting);
        return tr('rBest', { a: best.map((a) => ALG_NAMES[a]).join(', '), w: ctx.fmt.num(rows.find((x) => x.alg === best[0])!.m.meanWaiting, 2) });
      }
      if (m === 'fair') {
        const s = fairState();
        if (s.topic === 'hunger') return tr('rHunger', { w: metrics(hungerRun(s)).waiting[SLOW]! });
        if (s.topic === 'illusion') return tr('rIllusion', { e: endTime() });
        const many = multiCore(s.procs, s.cores);
        return tr('rCores', { e: many.end, w: ctx.fmt.num(many.meanWaiting, 2) });
      }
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
      clockT = null;
    }
    function goTo(n: number): void {
      if (veiled() && n > timeAt()) {
        blocked = true;
        ctx.announce(tr('locked'));
        return;
      }
      const next = String(Math.max(0, Math.min(endTime(), n)));
      if (String(p.st) !== next) ctx.set({ st: next });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      blocked = false;
      if (kind === 'sel') ctx.set({ sel: Number(a) });
      else if (kind === 'alg') ctx.set({ alg: a as Alg });
      else if (ctx.locked && kind !== 'opt') return;
      else if (kind === 'q') ctx.set({ q: Number(a) });
      else if (kind === 'fa') ctx.set({ fa: a as FairTopic });
      else if (kind === 'km') ctx.set({ km: Number(a) });
      else if (kind === 'hn') ctx.set({ hn: Number(a) });
      else if (kind === 'ir') ctx.set({ ir: Number(a) });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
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
        if (source === 'input') {
          // Andere Prozesse oder Strategie: der Ablauf beginnt von vorn
          if (!changed.has('st') && [...changed].some((k) => /^(alg|q|cs|io|n|[abp]\d)$/.test(k))) ctx.set({ st: '0' });
          if (changed.has('mode') && !changed.has('st')) ctx.set({ st: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || [...changed].some((k) => k !== 'st' && k !== 'sel')) halt();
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
        } else {
          halt();
          const at = timeAt();
          goTo(id === 'first' ? 0 : id === 'prev' ? at - 1 : id === 'next' ? at + 1 : endTime());
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        const moving = mode() === 'ablauf' || (mode() === 'fair' && p.fa === 'illusion');
        if (!moving || veiled()) {
          ctx.clock.pause();
          if (moving) {
            blocked = true;
            ctx.announce(tr('locked'));
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (timeAt() >= endTime()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME * (prefersReducedMotion() ? 1.5 : 1)) return;
        clockT = 0;
        if (timeAt() >= endTime()) halt();
        else goTo(timeAt() + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        blocked = false;
        if (mode() === 'ablauf' || mode() === 'fair') goTo(0);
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
        if (m === 'ablauf') drawRun(v, r, runState(), sel());
        else if (m === 'vergleich') drawCompare(v, r, compareState());
        else if (m === 'zahlen') drawNumbers(v, r, numberState());
        else if (m === 'scheibe') drawSlice(v, r, sliceState());
        else if (m === 'fair') drawFair(v, r, fairState());
        else if (m === 'irrtum') drawMyths(v, r, mythState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
