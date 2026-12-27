import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { StepPlayer, STEP_SPEEDS } from '../../../sim-core/info';
import type { Tone, View } from './common';
import { addState, cleanWord, columns, decodeMachine, emptyMachine, encodeMachine, MAX_LIMIT, MAX_STATES, MAX_WORD, removeState, runMachine, setRule, stateName, toggleEnd, CODE_LENGTH, MOVES, type Config, type Machine, type Move, type Rule, type Run } from './model';
import { BEAVERS, beaverById, EXAMPLES, exampleById, type Beaver, type Example } from './machines';
import { compareSteps, GOALS, goalById, judge, PAIR_IDS, PAIRS, pairById, scoreBeaver, type Verdict } from './judge';
import { PRESETS } from './presets';
import { beaverMessage, drawBeaver, onesOf, ownText } from './scene-beaver';
import { drawCompare, type Side } from './scene-compare';
import { drawEdit, veiled, verdictText } from './scene-edit';
import { drawLearn, onesText, outcome, rulesOf, stepsText } from './scene-learn';
import { drawQuiz } from './scene-quiz';
import { drawRun, inputAlphabet, SAMPLES } from './scene-run';
import { STRINGS } from './strings';
import { checkTask, makeTask, type TmTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'lauf' | 'verstehen' | 'eigen' | 'vergleich' | 'biber' | 'ueben';

/** Ansichten, in denen Schritte abgespielt werden. */
const STEPPING = ['lauf', 'vergleich', 'biber'];
const stepping = (v: Record<string, unknown>) => STEPPING.includes(String(v.mode));
/** Dauer der Kopfbewegung in Millisekunden. */
const SLIDE = 220;

const machineOptions = [...EXAMPLES.map((e) => ({ value: e.id as string, label: e.title })), { value: 'eigen', label: L('eigene Maschine', 'your own machine') }];

/**
 * Turingmaschine: Beispielmaschinen Schritt für Schritt, Ideen der Zustände,
 * eigene Maschinen mit Prüfung, Vergleich, Busy Beaver und Aufgaben.
 */
export default defineSimulation({
  id: 'turingmaschine',
  animated: true,
  animatedIf: stepping,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lauf', label: L('Maschine laufen lassen', 'Run a machine') },
        { value: 'verstehen', label: L('Beispiele verstehen', 'Understand examples') },
        { value: 'eigen', label: L('Eigene Maschine', 'Your own machine') },
        { value: 'vergleich', label: L('Vergleichen', 'Compare') },
        { value: 'biber', label: L('Busy Beaver', 'Busy beaver') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lauf',
    },
    { key: 'm', type: 'choice', label: L('Maschine', 'Machine'), options: machineOptions, default: 'inc', display: 'menu', visibleIf: (v) => v.mode === 'lauf' || v.mode === 'verstehen' },
    { key: 'zl', type: 'choice', label: L('Auftrag', 'Task'), options: GOALS.map((g) => ({ value: g.id as string, label: g.title })), default: 'flip', display: 'menu', help: L('Ein neuer Auftrag beginnt mit einer leeren Tabelle.', 'A new task starts with an empty table.'), visibleIf: (v) => v.mode === 'eigen' },
    { key: 'w', type: 'text', label: L('Wort auf dem Band', 'Word on the tape'), default: '1011', maxLength: MAX_WORD, placeholder: L('leeres Band', 'blank tape'), visibleIf: (v) => v.mode === 'lauf' || v.mode === 'verstehen' || v.mode === 'eigen' },
    { key: 'pr', type: 'choice', label: L('Aufgabe', 'Job'), options: PAIRS.map((p) => ({ value: p.id as string, label: p.title })), default: PAIR_IDS[0]!, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'cn', type: 'number', label: L('Zahl der Einsen', 'Number of ones'), min: 0, max: 10, step: 1, default: 6, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'bm', type: 'choice', label: L('Biber', 'Beaver'), options: [...BEAVERS.map((b) => ({ value: b.id as string, label: b.title })), { value: 'eigen', label: L('eigene Maschine', 'your own machine') }], default: '2', display: 'menu', visibleIf: (v) => v.mode === 'biber' },
    { key: 'lim', type: 'number', label: L('Schrittgrenze', 'Step limit'), min: 10, max: MAX_LIMIT, step: 10, default: 1000, help: L('Nach so vielen Schritten hält die Simulation an.', 'The simulation stops after this many steps.'), visibleIf: (v) => v.mode === 'lauf' || v.mode === 'biber' },
    { key: 'sp', type: 'number', label: L('Tempo', 'Speed'), min: 1, max: STEP_SPEEDS.length, step: 1, default: 3, visibleIf: stepping },
    { key: 'k', type: 'number', label: L('Schritt', 'Step'), min: 0, max: MAX_LIMIT, step: 1, default: 0, visibleIf: () => false },
    { key: 'tm', type: 'text', label: L('Eigene Maschine', 'Own machine'), default: '', maxLength: CODE_LENGTH, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: stepping },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: stepping },
    { id: 'next', label: L('Schritt', 'Step'), primary: true, visibleIf: stepping },
    { id: 'last', label: L('Ende', 'End'), visibleIf: stepping },
    { id: 'edit', label: L('Tabelle bearbeiten', 'Edit the table'), visibleIf: (v) => v.mode === 'lauf' },
    { id: 'run', label: L('Schritt für Schritt ansehen', 'Watch step by step'), primary: true, visibleIf: (v) => v.mode === 'eigen' },
    { id: 'addz', label: L('Zustand hinzufügen', 'Add a state'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'delz', label: L('Zustand entfernen', 'Remove a state'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'undo', label: L('Rückgängig', 'Undo'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'eigen' && v.zl !== 'frei' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lauf'
      ? L('Erst vorhersagen, dann „Schritt“: Welche Regel gilt als Nächstes?', 'Predict first, then “Step”: which rule applies next?')
      : v.mode === 'verstehen'
        ? L('Zustand antippen: Was tut er, und welche Regeln hat er?', 'Tap a state: what does it do, and which rules does it have?')
        : v.mode === 'eigen'
          ? L('Feld antippen, dann Zeichen, Richtung und Folgezustand wählen. Zustandsname antippen: Endzustand.', 'Tap a cell, then choose symbol, direction and next state. Tap a state name: final state.')
          : v.mode === 'vergleich'
            ? L('Beide Maschinen laufen im gleichen Takt. Im Diagramm eine Länge antippen.', 'Both machines run in step. Tap a length in the chart.')
            : v.mode === 'biber'
              ? L('Start auf leerem Band. Wie lange läuft die Maschine, bevor sie hält?', 'Start on a blank tape. How long does the machine run before it halts?')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'state', label: L('Zustand', 'State') },
    { key: 'count', label: L('Schritte', 'Steps') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 500);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang: ctx.lang };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    /* ---------------- Eigene Maschine ---------------- */
    let own: Machine = emptyMachine('01');
    let badCode = false;
    let history: string[] = [];
    let sel: { q: number; col: number } | null = null;
    let note = '';
    let verdict: Verdict = { kind: 'empty' };

    const goal = () => goalById(String(p.zl));
    const blankMachine = () => emptyMachine(goal().symbols, goal().states);
    function loadOwn(): void {
      const code = String(p.tm);
      const d = code ? decodeMachine(code) : null;
      badCode = !!code && !d;
      // Ohne Link-Code: in „Eigene Maschine“ die leere Tabelle zum Auftrag
      own = d ?? blankMachine();
      sel = null;
      verdict = judge(own, goal());
    }
    function store(next: Machine, keep = true): void {
      if (keep) {
        history.push(encodeMachine(own));
        if (history.length > 60) history.shift();
      }
      const before = verdict.kind;
      own = next;
      badCode = false;
      note = '';
      verdict = judge(own, goal());
      ctx.set({ tm: encodeMachine(own) });
      if (verdict.kind === 'ok' && before !== 'ok' && !ctx.isHidden('res')) ctx.announce(verdictText(tv, verdict, goal()).text);
      rebuild();
      refresh();
    }

    /* ---------------- Lauf ---------------- */
    const example = (): Example | null => {
      if (mode() === 'eigen' || mode() === 'biber' || mode() === 'vergleich') return null;
      return p.m === 'eigen' ? null : exampleById(String(p.m));
    };
    const beaver = (): Beaver | null => (p.bm === 'eigen' ? null : beaverById(String(p.bm)));
    const machine = (): Machine => (mode() === 'biber' ? (beaver()?.machine ?? own) : (example()?.machine ?? own));
    const alphabet = (): string[] => {
      if (mode() === 'eigen') return goal().id === 'frei' ? inputAlphabet(own) : [...goal().input];
      const e = example();
      return e ? [...e.input] : inputAlphabet(own);
    };
    const word = () => cleanWord(String(p.w), alphabet());
    const limit = () => (mode() === 'eigen' ? 500 : Number(p.lim));

    let run: Run;
    let player: StepPlayer<Config>;
    let cmp: [StepPlayer<Config>, StepPlayer<Config>];
    let rows: ReturnType<typeof compareSteps> = [];
    let verstehenState = 0;
    /** Bewegung des Kopfs: Startzeit und vorherige Position je Band. */
    let slide = { from: [0, 0] as number[], t0: 0 };

    function rebuild(): void {
      const m = mode();
      if (m === 'vergleich') {
        const pair = pairById(String(p.pr));
        const input = '1'.repeat(Number(p.cn));
        cmp = [new StepPlayer(runMachine(pair.a.machine, input, MAX_LIMIT).steps), new StepPlayer(runMachine(pair.b.machine, input, MAX_LIMIT).steps)];
        rows = compareSteps(pair);
        run = runMachine(pair.a.machine, input, MAX_LIMIT);
      } else run = runMachine(machine(), m === 'biber' ? '' : word(), limit());
      player = new StepPlayer(run.steps);
    }

    /** Schritt, der gerade gezeigt wird. */
    const position = () => (mode() === 'vergleich' ? Math.max(cmp[0].index, cmp[1].index) : player.index);
    const lastStep = () => (mode() === 'vergleich' ? Math.max(cmp[0].length, cmp[1].length) - 1 : player.length - 1);
    const heads = () => (mode() === 'vergleich' ? [cmp[0].step.state.head, cmp[1].step.state.head] : [player.step.state.head]);

    function moveTo(k: number): boolean {
      const from = heads();
      const changed = mode() === 'vergleich' ? [cmp[0].goto(k), cmp[1].goto(k)].some(Boolean) : player.goto(k);
      if (changed) {
        slide = { from, t0: prefersReducedMotion() ? 0 : performance.now() };
      }
      return changed;
    }
    /** Sprung zum gespeicherten Schritt (Link, Beispiel). */
    function jump(): void {
      if (!stepping(p)) return;
      moveTo(Number(p.k));
      slide.t0 = 0;
    }
    /** Von Hand gewählter Schritt: merken (für den Link) und ansagen. */
    function goTo(k: number): void {
      ctx.clock.pause();
      if (moveTo(Math.max(0, Math.min(lastStep(), k)))) {
        ctx.announce(sentence());
        ctx.set({ k: position() });
      }
      refresh();
    }
    const atEnd = () => position() >= lastStep();
    /** Satz zum Schritt; das Ergebnis am Ende bleibt im Aufgabenmodus verdeckt. */
    function sentence(): string {
      if (mode() === 'biber') return beaverMessage(tv, { run, config: player.step.state, k: player.index, hidden: ctx.isHidden('res') }).text;
      if (mode() === 'vergleich') {
        const pair = pairById(String(p.pr));
        return `${tr('cmpRun', { k: position() })}: ${pair.a.name[ctx.lang]} ${stateName(pair.a.machine, cmp[0].step.state.q)}, ${pair.b.name[ctx.lang]} ${stateName(pair.b.machine, cmp[1].step.state.q)}`;
      }
      if (player.atEnd && ctx.isHidden('res')) return tr('hiddenResult');
      return player.step.text[ctx.lang];
    }

    /* ---------------- Üben ---------------- */
    let task: TmTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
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

    /* ---------------- Antippen ---------------- */
    function setWord(w: string): void {
      ctx.clock.pause();
      ctx.set({ w, k: 0 });
      rebuild();
    }
    function editRule(change: (r: Rule) => Rule): void {
      if (!sel) return;
      const old = own.rules[sel.q]![sel.col] ?? { write: columns(own)[sel.col]!, move: 'R' as Move, next: sel.q };
      store(setRule(own, sel.q, sel.col, change(old)));
    }
    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('add')) {
        if (word().length < MAX_WORD) setWord(word() + alphabet()[num]!);
      } else if (id === 'del') setWord(word().slice(0, -1));
      else if (id.startsWith('smp')) setWord(id.slice(3));
      else if (id.startsWith('num')) {
        ctx.clock.pause();
        ctx.set({ cn: num, k: 0 });
        rebuild();
      } else if (id.startsWith('st')) {
        if (mode() === 'eigen') store(toggleEnd(own, num));
        else verstehenState = num;
      } else if (id.startsWith('cell')) {
        const [q, col] = id.slice(4).split('-').map(Number) as [number, number];
        sel = sel?.q === q && sel.col === col ? null : { q, col };
        note = '';
      } else if (/^w\d$/.test(id)) editRule((r) => ({ ...r, write: columns(own)[num]! }));
      else if (id.startsWith('mv') && MOVES.includes(id.slice(2) as Move)) editRule((r) => ({ ...r, move: id.slice(2) as Move }));
      else if (id.startsWith('nx')) editRule((r) => ({ ...r, next: num }));
      else if (id === 'delrule') {
        if (sel) store(setRule(own, sel.q, sel.col, null));
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const m = mode();
      const set = (info: string | null, state: string | null, count: string | null, res: string | null) => {
        ctx.readout('info', info);
        ctx.readout('state', state);
        ctx.readout('count', count);
        ctx.readout('res', res);
      };
      if (m === 'ueben') return set(tr('qScore', { k: score.right, n: score.total, s: score.streak }), null, null, null);
      if (m === 'vergleich') {
        const row = rows[Number(p.cn)]!;
        return set(sentence(), null, ctx.fmt.num(position()), `A ${row.a}, B ${row.b}`);
      }
      const c = player.step.state;
      const q = stateName(machine(), c.q);
      if (m === 'biber') {
        const last = run.result.last;
        const res = run.result.halted ? `${stepsText(tv, run.result.count)}, ${onesText(tv, onesOf(last))}` : tr('resLimit', { k: run.result.count });
        return set(beaver() ? sentence() : `${sentence()} ${ownText(tv, scoreBeaver(own, limit()), ctx.isHidden('res')).join(' ')}`, q, ctx.fmt.num(player.index), res);
      }
      const res = outcome(tv, m === 'eigen' ? { kind: goal().kind } : example(), run.result).text;
      if (m === 'eigen') return set(note || (badCode ? tr('badCode') : veiled(ctx.isHidden('res'), verdict) ? tr('vHidden') : verdictText(tv, verdict, goal()).text), null, ctx.fmt.num(run.result.count), res);
      if (m === 'verstehen') return set(`${stateName(machine(), verstehenState)}: ${(ctx.isHidden('res') ? null : example()?.roles[verstehenState]![ctx.lang]) ?? rulesOf(tv, machine(), verstehenState).join(', ')}`, null, ctx.fmt.num(run.result.count), res);
      set(sentence(), q, ctx.fmt.num(player.index), res);
    }
    function refresh(): void {
      const k = { lauf: 'canvasRun', verstehen: 'canvasLearn', eigen: 'canvasEdit', vergleich: 'canvasCompare', biber: 'canvasBeaver', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    /** Zwischen zwei Schritten gleitet der Kopf; danach steht er. */
    function headAt(i: number, to: number): number {
      const t = slide.t0 ? Math.min(1, (performance.now() - slide.t0) / SLIDE) : 1;
      if (t < 1) ctx.requestRender();
      const from = slide.from[i] ?? to;
      return Math.abs(to - from) > 1 ? to : from + (to - from) * (t * (2 - t));
    }

    loadOwn();
    rebuild();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neue Maschine oder neuer Auftrag: passendes Wort und leere Tabelle
          if (changed.has('zl')) {
            ctx.set({ tm: '', w: goal().id === 'even' || goal().id === 'append' ? '111' : SAMPLES[goal().id === 'anbn' ? 'anbn' : 'flip'][0]!, k: 0 });
          }
          if (changed.has('m') && p.m !== 'eigen') ctx.set({ w: exampleById(String(p.m)).word });
          if (changed.has('m') && p.m === 'eigen') ctx.set({ w: cleanWord(String(p.w), inputAlphabet(own)) });
          if (any('mode', 'm', 'w', 'pr', 'cn', 'bm', 'lim')) ctx.set({ k: 0 });
        }
        if (fresh || any('zl', 'mode')) {
          history = [];
          note = '';
          loadOwn();
        } else if (changed.has('tm') && String(p.tm) !== encodeMachine(own)) loadOwn();
        if (fresh || any('mode', 'm')) verstehenState = 0;
        if (fresh || any('mode', 'm', 'w', 'tm', 'zl', 'pr', 'cn', 'bm', 'lim')) {
          // Die Simulation selbst setzt `tm` nur beim Speichern; dort ist schon neu gerechnet
          if (!(source === 'sim' && !any('mode', 'm', 'pr', 'cn', 'bm', 'lim'))) {
            ctx.clock.pause();
            rebuild();
          }
          jump();
        } else if (changed.has('k') && Number(p.k) !== position()) jump();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        note = '';
        if (id === 'first') return goTo(0);
        if (id === 'prev') return goTo(position() - 1);
        if (id === 'next') return goTo(position() + 1);
        if (id === 'last') return goTo(lastStep());
        if (id === 'edit') {
          // Das Beispiel als Ausgangspunkt für eine eigene Fassung übernehmen
          const e = example();
          const code = encodeMachine(machine());
          ctx.set(e && decodeMachine(code) ? { mode: 'eigen', zl: 'frei', tm: code, w: word(), k: 0 } : { mode: 'eigen', k: 0 });
          history = [];
          loadOwn();
          rebuild();
        } else if (id === 'run') {
          ctx.set({ mode: 'lauf', m: 'eigen', tm: encodeMachine(own), w: word(), k: 0 });
          rebuild();
        } else if (id === 'addz') {
          if (own.rules.length >= MAX_STATES) note = tr('stateMax', { n: MAX_STATES });
          else return store(addState(own));
        } else if (id === 'delz') {
          if (own.rules.length <= 1) note = tr('stateMin');
          else {
            sel = null;
            return store(removeState(own));
          }
        } else if (id === 'undo') {
          const d = decodeMachine(history.pop() ?? '');
          if (d) {
            sel = null;
            return store(d, false);
          }
        } else if (id === 'clear') {
          sel = null;
          return store(blankMachine());
        } else if (id === 'solve') {
          const s = goal().solution;
          if (s) {
            sel = null;
            store(s);
            note = ctx.isHidden('res') ? tr('built') : `${tr('built')} ${verdictText(tv, verdict, goal()).text}`;
            ctx.announce(note);
          }
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!stepping(p)) return ctx.clock.pause();
        const speed = STEP_SPEEDS[Number(p.sp) - 1] ?? 2;
        // Am Ende gedrückt: noch einmal von vorn
        if (atEnd()) moveTo(0);
        const from = heads();
        const step = Math.min(dt, 0.2);
        const taken = mode() === 'vergleich' ? [cmp[0].advance(step, speed), cmp[1].advance(step, speed)].reduce((a, b) => a + b, 0) : player.advance(step, speed);
        if (!taken) return;
        slide = { from, t0: prefersReducedMotion() ? 0 : performance.now() };
        if (atEnd()) {
          ctx.clock.pause();
          ctx.announce(sentence());
          ctx.set({ k: position() });
        }
        refresh();
      },
      resetTime() {
        moveTo(0);
        slide.t0 = 0;
        ctx.set({ k: 0 });
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        const hidden = ctx.isHidden('res');
        if (m === 'lauf' || m === 'biber') {
          const c = player.step.state;
          const at = headAt(0, c.head);
          // Das Band folgt dem Kopf mit; bei kurzen Wörtern bleibt es ruhig stehen
          const centre = Math.max(at - 3, Math.min(at + 3, 2));
          if (m === 'biber') drawBeaver(v, r, { m: machine(), beaver: beaver(), own: beaver() ? null : scoreBeaver(own, limit()), run, config: c, k: player.index, headAt: at, centre: at, hidden });
          else {
            const rep = run.result.repeat;
            let tone: Tone = 'plain';
            if (player.atEnd) tone = !run.result.halted || hidden ? 'plain' : run.result.accepted ? 'ok' : 'no';
            drawRun(v, r, {
              m: machine(),
              example: example(),
              word: word(),
              alphabet: alphabet(),
              config: c,
              k: player.index,
              last: player.length - 1,
              message: sentence(),
              tone,
              note: rep && player.index >= rep.at ? tr('repeatNote', { k: rep.of }) : '',
              headAt: at,
              centre,
              history: run.steps.map((st) => st.state),
              hidden,
            });
          }
        } else if (m === 'verstehen') drawLearn(v, r, { m: machine(), example: example(), word: word(), run, state: Math.min(verstehenState, machine().rules.length - 1), limit: limit(), hidden });
        else if (m === 'eigen') drawEdit(v, r, { m: own, goal: goal(), selected: sel, verdict, word: word(), run, note: note || (badCode ? tr('badCode') : ''), hidden });
        else if (m === 'vergleich') {
          const side = (i: 0 | 1): Side => ({ config: cmp[i].step.state, k: cmp[i].index, last: cmp[i].length - 1, headAt: headAt(i, cmp[i].step.state.head) });
          drawCompare(v, r, { pair: pairById(String(p.pr)), n: Number(p.cn), a: side(0), b: side(1), rows, hidden });
        } else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
