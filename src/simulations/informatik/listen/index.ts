import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { fill } from '../../../sim-core/info';
import { CAPACITY, MIN_N, parseOwn, playShift, PROGRAMS, runField, shiftsNeeded, values, type FieldRun, type ProgramId, type ProgramInput, type ShiftOp, type ShiftTask } from './field';
import { addressOf, addsNode, codeIn, costOf, JOBS, lastV, LINK_OPS, MAX_MOVES, memoryOf, MOVES, playLink, SOLUTION, type JobId, type LinkOp, type LinkTask, type Winner } from './linked';
import { PRESETS } from './presets';
import { compareMessage, decodeGuesses, drawCompare, encodeGuesses, type CompareState } from './scene-compare';
import { drawField, fieldMessage, type FieldState } from './scene-field';
import { drawLink, linkMessage, type LinkView } from './scene-link';
import { drawMemory, found, memoryMessage, targetCell, type MemKind, type MemoryView } from './scene-memory';
import { drawQuiz } from './scene-quiz';
import { drawShift, shiftMessage, type ShiftView } from './scene-shift';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });
const same = (s: string) => L(s, s);

const MODES = ['feld', 'schieben', 'zeiger', 'speicher', 'vergleich', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer eines Schritts beim Abspielen (Sekunden). */
const STEP_TIME = 1.1;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

const PROGRAM_LABEL: Record<ProgramId, { de: string; en: string }> = {
  lesen: L('Wert lesen', 'read a value'),
  schreiben: L('Wert schreiben', 'write a value'),
  summe: L('Summe', 'sum'),
  minimum: same('Minimum'),
  suche: same('Linear Search'),
};
const OP_LABEL: Record<LinkOp, { de: string; en: string }> = {
  mitte: L('hinter v einfügen', 'insert behind v'),
  vorn: L('vorn einfügen', 'insert at the front'),
  weg: L('Knoten hinter v löschen', 'delete the node behind v'),
  wegvorn: L('ersten Knoten löschen', 'delete the first node'),
};

/** Ein Wert, der noch nicht in der Liste steht. */
function newValue(list: readonly number[], seed: number): number {
  return values(CAPACITY + 1, seed + 500).find((x) => !list.includes(x))!;
}
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);

/**
 * Feld und verkettete Liste: Programme auf dem Feld, Verschieben beim Einfügen,
 * Zeiger umhängen, Lage im Speicher, Aufwand im Vergleich.
 */
export default defineSimulation({
  id: 'listen',
  animated: true,
  animatedIf: is('feld', 'schieben'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'feld', label: L('Feld durchlaufen', 'Walk through an array') },
        { value: 'schieben', label: L('Einfügen im Feld', 'Insert into an array') },
        { value: 'zeiger', label: L('Zeiger umhängen', 'Rehook pointers') },
        { value: 'speicher', label: L('Im Speicher', 'In memory') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'feld',
    },
    // Feld durchlaufen
    { key: 'fp', type: 'choice', label: L('Programm', 'Program'), options: PROGRAMS.map((p) => ({ value: p, label: PROGRAM_LABEL[p] })), default: 'summe', visibleIf: is('feld') },
    { key: 'fn', type: 'number', label: L('Zahl der Werte n', 'Number of values n'), min: MIN_N, max: CAPACITY, step: 1, default: 6, visibleIf: (v) => is('feld')(v) && !parseOwn(String(v.fe)) },
    { key: 'fe', type: 'text', label: L('Eigene Zahlen (2 bis 10)', 'Your own numbers (2 to 10)'), default: '', maxLength: 40, placeholder: L('z. B. 4, 7, 1', 'e.g. 4, 7, 1'), visibleIf: is('feld') },
    { key: 'fi', type: 'number', label: L('Index i', 'Index i'), min: 0, max: CAPACITY, step: 1, default: 2, visibleIf: (v) => is('feld')(v) && (v.fp === 'lesen' || v.fp === 'schreiben') },
    { key: 'fw', type: 'number', label: L('Wert', 'Value'), min: 0, max: 99, step: 1, default: 50, visibleIf: (v) => is('feld')(v) && (v.fp === 'suche' || v.fp === 'schreiben') },
    { key: 'fz', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '1', maxLength: 2, control: false },
    { key: 'fs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 3, control: false },
    // Einfügen im Feld
    {
      key: 'so',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: [
        { value: 'ein', label: L('einfügen', 'insert') },
        { value: 'aus', label: L('löschen', 'delete') },
      ],
      default: 'ein',
      visibleIf: is('schieben'),
    },
    { key: 'sn', type: 'number', label: L('Zahl der Werte n', 'Number of values n'), min: MIN_N, max: CAPACITY - 1, step: 1, default: 6, visibleIf: is('schieben') },
    { key: 'sp', type: 'number', label: L('Stelle p', 'Place p'), min: 0, max: CAPACITY - 1, step: 1, default: 2, visibleIf: is('schieben') },
    { key: 'sz', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '1', maxLength: 2, control: false },
    { key: 'sg', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 2, control: false },
    { key: 'sm', type: 'text', label: L('Züge', 'Moves'), default: '', maxLength: 16, control: false },
    // Zeiger umhängen
    { key: 'zo', type: 'choice', label: L('Aufgabe', 'Task'), options: LINK_OPS.map((o) => ({ value: o, label: OP_LABEL[o] })), default: 'mitte', visibleIf: is('zeiger') },
    { key: 'zn', type: 'number', label: L('Zahl der Knoten', 'Number of nodes'), min: 3, max: 5, step: 1, default: 4, visibleIf: is('zeiger') },
    { key: 'zk', type: 'number', label: L('v zeigt auf Index', 'v points to index'), min: 0, max: 4, step: 1, default: 1, visibleIf: (v) => is('zeiger')(v) && (v.zo === 'mitte' || v.zo === 'weg') },
    { key: 'zs', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '1', maxLength: 2, control: false },
    { key: 'zm', type: 'text', label: L('Anweisungen', 'Statements'), default: '', maxLength: MAX_MOVES, control: false },
    // Im Speicher
    {
      key: 'mv',
      type: 'choice',
      label: L('Datenstruktur', 'Data structure'),
      options: [
        { value: 'feld', label: L('Feld', 'array') },
        { value: 'liste', label: L('verkettete Liste', 'linked list') },
      ],
      default: 'feld',
      visibleIf: is('speicher'),
    },
    { key: 'mn', type: 'number', label: L('Zahl der Werte n', 'Number of values n'), min: MIN_N, max: CAPACITY, step: 1, default: 7, visibleIf: is('speicher') },
    { key: 'mi', type: 'number', label: L('Gesuchter Index i', 'Index i to find'), min: 0, max: CAPACITY - 1, step: 1, default: 4, visibleIf: is('speicher') },
    { key: 'ms', type: 'text', label: L('Speicherbild Nr.', 'Memory picture no.'), default: '1', maxLength: 2, control: false },
    { key: 'mt', type: 'text', label: L('Angetippte Zelle', 'Tapped cell'), default: '', maxLength: 2, control: false },
    { key: 'mk', type: 'text', label: L('Erreichte Knoten', 'Nodes reached'), default: '0', maxLength: 2, control: false },
    // Vergleich
    {
      key: 'vn',
      type: 'choice',
      label: L('Zahl der Werte n', 'Number of values n'),
      options: [
        { value: '10', label: same('10') },
        { value: '100', label: same('100') },
        { value: '1000', label: same('1000') },
      ],
      default: '100',
      visibleIf: is('vergleich'),
    },
    { key: 'vj', type: 'text', label: L('Arbeit', 'Job'), default: 'lesen', maxLength: 8, control: false },
    { key: 'vg', type: 'text', label: L('Vorhersagen', 'Predictions'), default: '', maxLength: JOBS.length, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: is('feld', 'schieben', 'zeiger', 'speicher') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('feld') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: is('schieben', 'zeiger', 'speicher', 'vergleich') },
    { id: 'fresh', label: L('Neue Zahlen', 'New numbers'), visibleIf: is('feld', 'schieben', 'zeiger', 'speicher') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      feld: L('Lies das Programm und sag die Ausgabe voraus. Dann geh Schritt für Schritt durch.', 'Read the program and predict the output. Then go through it step by step.'),
      schieben: L('Zuerst voraussagen, dann die Werte antippen, die verschoben werden. „Abspielen“ zeigt die Lösung.', 'Predict first, then tap the values to be shifted. “Play” shows the solution.'),
      zeiger: L('Tippe die Anweisungen in der richtigen Reihenfolge an. Probier auch die falsche aus.', 'Tap the statements in the right order. Try the wrong one, too.'),
      speicher: L('Tippe die Zelle an, in der der gesuchte Wert liegt.', 'Tap the cell that holds the value you are looking for.'),
      vergleich: L('Wähle eine Zeile und sag voraus, wer weniger Schritte braucht.', 'Choose a row and predict which one needs fewer steps.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.feld;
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
    let runKey = '';
    let run: FieldRun = { steps: [], output: [], error: null };
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const fieldState = (): FieldState => {
      const own = parseOwn(String(p.fe));
      const list = own ?? values(Number(p.fn), whole(p.fz, 1));
      const input: ProgramInput = { id: p.fp as ProgramId, list, i: Number(p.fi), w: Number(p.fw) };
      const key = JSON.stringify(input);
      if (key !== runKey) {
        runKey = key;
        run = runField(input);
      }
      return { input, run, step: Math.min(whole(p.fs, 0), run.steps.length - 1), hidden: veiled(), badOwn: !own && String(p.fe).trim() !== '' };
    };
    const shiftTask = (): ShiftTask => {
      const seed = whole(p.sz, 1);
      const list = values(Number(p.sn), seed);
      const op = p.so as ShiftOp;
      return { op, list, p: Math.min(Number(p.sp), list.length - 1), w: newValue(list, seed) };
    };
    const shiftState = (): ShiftView => {
      const t = shiftTask();
      const moves = veiled() ? '' : String(p.sm);
      return { task: t, state: playShift(t, moves), lastMove: moves.at(-1) ?? '', guess: p.sg === '' ? null : whole(p.sg, 0), hidden: veiled() };
    };
    const linkState = (): LinkView => {
      const seed = whole(p.zs, 1);
      const list = values(Number(p.zn), seed + 40);
      const op = p.zo as LinkOp;
      const t: LinkTask = { op, list, k: Math.min(Number(p.zk), lastV(op, list.length)), w: addsNode(op) ? newValue(list, seed) : 0 };
      return { task: t, state: playLink(t, veiled() ? '' : String(p.zm)), hidden: veiled() };
    };
    const memoryState = (): MemoryView => {
      const seed = whole(p.ms, 1);
      const list = values(Number(p.mn), seed + 80);
      const kind = p.mv as MemKind;
      return { kind, list, mem: memoryOf(list, seed), i: Math.min(Number(p.mi), list.length - 1), tapped: veiled() || p.mt === '' ? null : whole(p.mt, 0), reached: veiled() ? 0 : Math.min(whole(p.mk, 0), list.length), hidden: veiled() };
    };
    const compareState = (): CompareState => ({ job: (JOBS as readonly string[]).includes(String(p.vj)) ? (p.vj as JobId) : 'lesen', n: Number(p.vn), guesses: decodeGuesses(String(p.vg)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'feld':
          return fieldMessage(tv, fieldState()).text;
        case 'schieben':
          return shiftMessage(tv, shiftState()).text;
        case 'zeiger':
          return linkMessage(tv, linkState()).text;
        case 'speicher':
          return memoryMessage(tv, memoryState()).text;
        case 'vergleich':
          return compareMessage(tv, compareState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tapMemory(cell: number): void {
      const s = memoryState();
      if (s.kind === 'feld') {
        ctx.set({ mt: String(cell) });
        return;
      }
      if (found(s)) return;
      if (s.mem.nodes[s.reached]?.cell === cell) ctx.set({ mk: String(s.reached + 1), mt: '' });
      else ctx.set({ mt: String(cell) });
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'f') {
        const s = fieldState();
        halt();
        ctx.set(s.input.id === 'suche' ? { fw: s.input.list[Number(a)]!, fs: '0' } : { fi: Number(a), fs: '0' });
      } else if (kind === 'g') ctx.set({ sg: a });
      else if (kind === 's') {
        halt();
        ctx.set({ sm: String(p.sm) + a });
      } else if (kind === 'l') ctx.set({ zm: linkState().state.moves + a });
      else if (kind === 'm') tapMemory(Number(a));
      else if (kind === 'j') ctx.set({ vj: a });
      else if (kind === 'w') {
        const s = compareState();
        ctx.set({ vg: encodeGuesses({ ...s.guesses, [s.job]: a as Winner }) });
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
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const veil = ctx.isHidden('res');
      switch (mode()) {
        case 'feld': {
          const s = fieldState();
          // Die Ausgabe erst zeigen, wenn das Programm durchgelaufen ist
          if (!veil && s.step < s.run.steps.length - 1) return null;
          return s.run.error ? tr('rFeldErr', { n: s.run.error.line }) : tr('rFeld', { a: s.run.output.join(' ') });
        }
        case 'schieben': {
          const s = shiftState();
          return veil || s.state.done ? tr('rSchieben', { k: shiftsNeeded({ ...s.task, n: s.task.list.length }) }) : null;
        }
        case 'zeiger': {
          const s = linkState();
          const { op } = s.task;
          return veil || s.state.done ? [...SOLUTION[op]].map((m) => codeIn(MOVES[op].find((x) => x.id === m)!.code, lang)).join(tr('rZeigerThen')) : null;
        }
        case 'speicher': {
          const s = memoryState();
          return veil || found(s) ? tr('rSpeicher', { a: addressOf(targetCell(s)), x: s.list[s.i]! }) : null;
        }
        case 'vergleich': {
          const s = compareState();
          const c = costOf(s.job, s.n);
          return veil || s.guesses[s.job] ? tr('rVergleich', { a: ctx.fmt.num(c.field), b: ctx.fmt.num(c.list) }) : null;
        }
        default:
          return null;
      }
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
    /** Ein Schritt weiter; `false`, wenn nichts mehr kommt. */
    function forward(): boolean {
      if (veiled()) return false;
      if (mode() === 'feld') {
        const s = fieldState();
        if (s.step >= s.run.steps.length - 1) return false;
        ctx.set({ fs: String(s.step + 1) });
        return true;
      }
      const s = shiftState();
      if (s.state.done || s.state.lost !== null) return false;
      ctx.set({ sm: String(p.sm) + (s.state.next === null ? 'w' : String(s.state.next)) });
      return true;
    }
    /** Eigene Zahlen und zufällige Reihen: nächste Nummer. */
    const nextSeed = (raw: unknown) => String((whole(raw, 1) % 99) + 1);

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('fp', 'fn', 'fe', 'fi', 'fw', 'fz') && !changed.has('fs')) ctx.set({ fs: '0' });
          // Beim Wechsel zur Suche kommt der gesuchte Wert im Feld vor
          if (changed.has('fp') && p.fp === 'suche' && !changed.has('fw')) {
            const { list } = fieldState().input;
            if (!list.includes(Number(p.fw))) ctx.set({ fw: list[Math.floor(list.length / 2)]! });
          }
          if (changed.has('sn') && Number(p.sp) > Number(p.sn) - 1) ctx.set({ sp: Number(p.sn) - 1 });
          if (changed.has('sp') && Number(p.sp) > Number(p.sn) - 1) ctx.set({ sp: Number(p.sn) - 1 });
          if (any('so', 'sn', 'sp', 'sz') && !changed.has('sm')) ctx.set({ sm: '', sg: '' });
          const top = lastV(p.zo as LinkOp, Number(p.zn));
          if (any('zo', 'zn', 'zk') && Number(p.zk) > top) ctx.set({ zk: top });
          if (any('zo', 'zn', 'zk', 'zs') && !changed.has('zm')) ctx.set({ zm: '' });
          if (any('mn', 'mi') && Number(p.mi) > Number(p.mn) - 1) ctx.set({ mi: Number(p.mn) - 1 });
          if (any('mv', 'mn', 'mi', 'ms') && !any('mt', 'mk')) ctx.set({ mt: '', mk: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'fp', 'fn', 'fe', 'fi', 'fw', 'fz', 'so', 'sn', 'sp', 'sz')) halt();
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
          if (id === 'next') forward();
          else if (id === 'back') {
            if (m === 'feld') ctx.set({ fs: String(Math.max(0, fieldState().step - 1)) });
            else if (m === 'schieben') ctx.set({ sm: String(p.sm).slice(0, -1) });
            else if (m === 'zeiger') ctx.set({ zm: linkState().state.moves.slice(0, -1) });
            else if (p.mt !== '') ctx.set({ mt: '' });
            else ctx.set({ mk: String(Math.max(0, whole(p.mk, 0) - 1)) });
          } else if (id === 'again') {
            if (m === 'schieben') ctx.set({ sm: '', sg: '' });
            else if (m === 'zeiger') ctx.set({ zm: '' });
            else if (m === 'speicher') ctx.set({ mt: '', mk: '0' });
            else ctx.set({ vg: '' });
          } else if (id === 'fresh') {
            if (m === 'feld') {
              const fz = nextSeed(p.fz);
              const list = values(Number(p.fn), Number(fz));
              ctx.set({ fz, fe: '', fs: '0', ...(p.fp === 'suche' ? { fw: list[Math.floor(list.length / 2)]! } : {}) });
            } else if (m === 'schieben') ctx.set({ sz: nextSeed(p.sz), sm: '', sg: '' });
            else if (m === 'zeiger') ctx.set({ zs: nextSeed(p.zs), zm: '' });
            else ctx.set({ ms: nextSeed(p.ms), mt: '', mk: '0' });
          }
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'feld' && mode() !== 'schieben') {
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
        if (mode() === 'feld') ctx.set({ fs: '0' });
        else if (mode() === 'schieben') ctx.set({ sm: '' });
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
        if (m === 'feld') drawField(v, r, fieldState());
        else if (m === 'schieben') drawShift(v, r, shiftState());
        else if (m === 'zeiger') drawLink(v, r, linkState());
        else if (m === 'speicher') drawMemory(v, r, memoryState());
        else if (m === 'vergleich') drawCompare(v, r, compareState());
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
