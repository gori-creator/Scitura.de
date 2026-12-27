import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { StepPlayer, STEP_SPEEDS } from '../../../sim-core/info';
import type { Tone, View } from './common';
import { nextRule, resultText, stepText } from './describe';
import { abcCounterexample, DEA_MAX, DEA_MIN, judge, limitDea, pigeonhole, type Strategy, type Verdict } from './judge';
import { ATTEMPTS, attemptById, EXAMPLE_IDS, EXAMPLES, exampleById, GOALS, goalById, type Example, type ExampleId } from './machines';
import { actionOf, cleanWord, CODE_LENGTH, conflict, decodeRules, encodeRules, MAX_RULES, MAX_WORD, ownPda, run as runPda, stateName, type Config, type OwnRules, type Pda, type Run, sym } from './model';
import { PRESETS } from './presets';
import { draftRule, drawBuild, OPS, ringSpots, verdictText, type Draft, type Op } from './scene-build';
import { drawDef, tupleLines } from './scene-def';
import { drawAbc, drawDea, powers } from './scene-limit';
import { drawQuiz } from './scene-quiz';
import { drawRun } from './scene-run';
import { drawSelf } from './scene-self';
import type { StackAnim } from './stack';
import { STRINGS } from './strings';
import { checkTask, makeTask, TASK_MAX, type PdaTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'lauf' | 'selbst' | 'grenze' | 'eigen' | 'aufbau' | 'ueben';

/** Ansichten, in denen Schritte abgespielt werden. */
const stepping = (v: Record<string, unknown>) => v.mode === 'lauf' || (v.mode === 'grenze' && v.gz === 'keller');
const exampleMode = (v: Record<string, unknown>) => v.mode === 'lauf' || v.mode === 'selbst' || v.mode === 'aufbau';
/** Dauer der Bewegung im Keller in Millisekunden. */
const SLIDE = 320;

/**
 * Kellerautomat: Beispiele Schritt für Schritt, selbst bedienen, Grenzen,
 * eigene Regeln, Aufbau und Aufgaben.
 */
export default defineSimulation({
  id: 'kellerautomat',
  animated: true,
  animatedIf: stepping,
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lauf', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'selbst', label: L('Selbst bedienen', 'Operate it yourself') },
        { value: 'grenze', label: L('Grenzen', 'Limits') },
        { value: 'eigen', label: L('Eigene Regeln', 'Your own rules') },
        { value: 'aufbau', label: L('Aufbau', 'Structure') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lauf',
    },
    {
      key: 'm',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [...EXAMPLES.map((e) => ({ value: e.id as string, label: e.title })), { value: 'eigen', label: L('eigene Regeln', 'your own rules') }],
      default: 'klammer',
      display: 'menu',
      visibleIf: exampleMode,
    },
    {
      key: 'gz',
      type: 'choice',
      label: L('Welche Grenze?', 'Which limit?'),
      options: [
        { value: 'dea', label: L('endlicher Automat', 'finite automaton') },
        { value: 'keller', label: L('Kellerautomat', 'pushdown automaton') },
      ],
      default: 'dea',
      visibleIf: (v) => v.mode === 'grenze',
    },
    { key: 'zk', type: 'number', label: L('Zustände k', 'States k'), min: DEA_MIN, max: DEA_MAX, step: 1, default: 4, visibleIf: (v) => v.mode === 'grenze' && v.gz === 'dea' },
    {
      key: 'ds',
      type: 'choice',
      label: L('Versuch', 'Attempt'),
      options: [
        { value: 'genau', label: L('mitzählen', 'count along') },
        { value: 'kreis', label: L('im Kreis zählen', 'count in a circle') },
      ],
      default: 'genau',
      visibleIf: (v) => v.mode === 'grenze' && v.gz === 'dea',
    },
    { key: 'tv', type: 'choice', label: L('Versuch', 'Attempt'), options: ATTEMPTS.map((a) => ({ value: a.id as string, label: a.title })), default: 'ceg', visibleIf: (v) => v.mode === 'grenze' && v.gz === 'keller' },
    { key: 'zl', type: 'choice', label: L('Auftrag', 'Task'), options: GOALS.map((g) => ({ value: g.id as string, label: g.title })), default: 'anbn', display: 'menu', help: L('Ein neuer Auftrag beginnt ohne Regeln.', 'A new task starts without rules.'), visibleIf: (v) => v.mode === 'eigen' },
    { key: 'w', type: 'text', label: L('Eingabewort', 'Input word'), default: '(())()', maxLength: MAX_WORD, placeholder: L('leeres Wort', 'empty word'), visibleIf: (v) => v.mode === 'lauf' || v.mode === 'selbst' || (v.mode === 'grenze' && v.gz === 'keller') },
    { key: 'rg', type: 'boolean', label: L('Regeln zeigen', 'Show rules'), default: false, visibleIf: (v) => v.mode === 'selbst' },
    { key: 'sp', type: 'number', label: L('Tempo', 'Speed'), min: 1, max: STEP_SPEEDS.length, step: 1, default: 2, visibleIf: stepping },
    { key: 'k', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 99, step: 1, default: 0, visibleIf: () => false },
    { key: 'cb', type: 'text', label: L('Eigene Regeln', 'Own rules'), default: '', maxLength: CODE_LENGTH, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: TASK_MAX, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: stepping },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: stepping },
    { id: 'next', label: L('Schritt', 'Step'), primary: true, visibleIf: stepping },
    { id: 'last', label: L('Ende', 'End'), visibleIf: stepping },
    { id: 'again', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode === 'selbst' },
    { id: 'undo', label: L('Rückgängig', 'Undo'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'eigen' },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'eigen' && v.zl !== 'frei' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lauf'
      ? L('Erst vorhersagen, dann „Schritt“: Was kommt auf den Keller, was geht herunter?', 'Predict first, then “Step”: what goes onto the stack, what comes off?')
      : v.mode === 'selbst'
        ? L('Für jedes Zeichen entscheiden: ablegen, wegnehmen, nichts oder Fehler.', 'Decide for every symbol: put down, take away, nothing or error.')
        : v.mode === 'grenze'
          ? v.gz === 'dea'
            ? L('k einstellen: Welche zwei Wörter landen im selben Zustand?', 'Set k: which two words end in the same state?')
            : L('Versuche laufen lassen und das kürzeste Gegenbeispiel ansehen.', 'Run the attempts and look at the shortest counterexample.')
          : v.mode === 'eigen'
            ? L('Regel zusammenklicken und eintragen, Endzustände antippen.', 'Click a rule together and add it, tap the final states.')
            : v.mode === 'aufbau'
              ? L('Sieben Angaben beschreiben den Automaten vollständig.', 'Seven items describe the machine completely.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'state', label: L('Zustand', 'State') },
    { key: 'stack', label: L('Keller', 'Stack') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    /* ---------------- Eigene Regeln ---------------- */
    let own: OwnRules = { finals: [], rules: [] };
    let badCode = false;
    let history: string[] = [];
    let draft: Draft = { q: 0, a: 'a', X: '#', p: 0, op: 'pushA' };
    let note = '';
    let pane: 'build' | 'check' = 'build';
    let verdict: Verdict = { kind: 'empty' };
    const goal = () => goalById(String(p.zl));

    function loadOwn(): void {
      const code = String(p.cb);
      const d = code ? decodeRules(code) : null;
      badCode = !!code && !d;
      own = d ?? { finals: [], rules: [] };
      verdict = judge(own, goal());
      if (!goal().inputs.includes(draft.a) && draft.a !== '') draft = { ...draft, a: goal().inputs[0]! };
    }
    function store(next: OwnRules, keep = true): void {
      if (keep) {
        history.push(encodeRules(own));
        if (history.length > 60) history.shift();
      }
      const before = verdict.kind;
      own = next;
      badCode = false;
      verdict = judge(own, goal());
      ctx.set({ cb: encodeRules(own) });
      if (verdict.kind === 'ok' && before !== 'ok' && !ctx.isHidden('res')) ctx.announce(verdictText({ tr }, verdict, goal()).text);
      rebuild();
      refresh();
    }
    function addRule(): void {
      const rule = draftRule(draft);
      const same = own.rules.findIndex((r) => r.q === rule.q && r.X === rule.X && r.a === rule.a);
      const rules = own.rules.filter((_, i) => i !== same);
      if (conflict([...rules, rule])) {
        note = tr('cEps');
        ctx.announce(note);
        return;
      }
      if (rules.length >= MAX_RULES) {
        note = tr('cFull', { n: MAX_RULES });
        return;
      }
      rules.splice(same < 0 ? rules.length : same, 0, rule);
      const next = { finals: own.finals, rules };
      if (encodeRules(next).length > CODE_LENGTH) {
        note = tr('cFull', { n: own.rules.length });
        return;
      }
      note = same < 0 ? '' : tr('cReplaced');
      store(next);
    }

    /* ---------------- Automat der Ansicht ---------------- */
    const example = (): Example | null => (mode() !== 'grenze' && p.m !== 'eigen' ? exampleById(String(p.m)) : null);
    /** Beispiel für Ansichten, die ein fertiges brauchen. */
    const fixed = (): Example => exampleById(String(p.m));
    const machine = (): Pda => {
      if (mode() === 'grenze') return attemptById(String(p.tv)).machine;
      if (mode() === 'selbst') return fixed().machine;
      return example()?.machine ?? ownPda(own, goal().inputs);
    };
    const alphabet = (): readonly string[] => machine().inputs;
    const word = () => cleanWord(String(p.w), alphabet());

    let run: Run;
    let player: StepPlayer<Config>;
    let anim = { from: '#', t0: 0 };

    function rebuild(): void {
      run = runPda(machine(), word());
      player = new StepPlayer(run.steps.map((state) => ({ state, line: 0, text: { de: '', en: '' }, counters: {} })));
    }

    const last = () => player.length - 1;
    const config = () => player.step.state;

    function moveTo(k: number): boolean {
      const from = config().stack;
      const changed = player.goto(k);
      if (changed) anim = { from, t0: prefersReducedMotion() ? 0 : performance.now() };
      return changed;
    }
    /** Sprung zum gespeicherten Schritt (Link, Beispiel). */
    function jump(): void {
      if (!stepping(p)) return;
      moveTo(Number(p.k));
      anim.t0 = 0;
    }
    /** Von Hand gewählter Schritt: merken (für den Link) und ansagen. */
    function goTo(k: number): void {
      ctx.clock.pause();
      if (moveTo(Math.max(0, Math.min(last(), k)))) {
        ctx.set({ k: player.index });
        ctx.announce(sentence());
      }
      refresh();
    }
    /** Satz zum Schritt; das Ergebnis am Ende bleibt im Aufgabenmodus verdeckt. */
    function sentence(): string {
      const m = machine();
      const c = config();
      const next = nextRule(m, word(), c);
      if (player.atEnd) return ctx.isHidden('res') ? tr('hiddenResult') : resultText(tr, m, word(), run, ctx.lang).text;
      const done = c.used ? stepText(tr, c, ctx.lang) : tr('sStart', { q: stateName(c.q) });
      return next ? `${done} ${tr('sNext', { r: `(${stateName(next.q)}, ${sym(next.a, ctx.lang)}, ${next.X})` })}` : done;
    }
    const tone = (): Tone => (!player.atEnd || ctx.isHidden('res') ? 'plain' : run.status === 'accept' ? 'ok' : 'no');

    /* ---------------- Selbst bedienen ---------------- */
    let self = { right: 0, total: 0, done: false, message: '', tone: 'plain' as Tone };
    /** Lage nach `k` gelesenen Zeichen samt folgender ε-Übergänge. */
    function selfConfig(): Config {
      const limit = Math.min(Number(p.k), word().length);
      let i = 0;
      while (i + 1 < run.steps.length && run.steps[i + 1]!.pos <= limit) i++;
      return run.steps[i]!;
    }
    const selfPhase = (): 'ask' | 'end' | 'done' => (self.done ? 'done' : selfConfig().pos >= word().length ? 'end' : 'ask');
    function selfReset(): void {
      self = { right: self.right, total: self.total, done: false, message: '', tone: 'plain' };
      anim = { from: '#', t0: 0 };
    }
    function decide(id: string): void {
      const phase = selfPhase();
      const m = machine();
      const c = selfConfig();
      const hidden = ctx.isHidden('res');
      if (phase === 'end' && (id === 'aYes' || id === 'aNo')) {
        const ok = (id === 'aYes') === (run.status === 'accept');
        self.total++;
        if (ok) {
          self.right++;
          self.done = true;
        }
        self.tone = ok ? 'ok' : 'no';
        self.message = ok ? tr('selfVerdictRight', { v: tr(run.status === 'accept' ? 'accepted' : 'rejected') }) : tr('selfVerdictWrong');
      } else if (phase === 'ask') {
        const rule = nextRule(m, word(), c);
        const want = !rule ? 'aError' : actionOf(rule) === 'pop' ? 'aPop' : actionOf(rule) === 'keep' ? 'aKeep' : 'aPush';
        const a = word()[c.pos]!;
        const x = c.stack[0] ?? '–';
        self.total++;
        if (id === want) {
          self.right++;
          self.tone = 'ok';
          if (!rule) {
            self.done = true;
            self.message = hidden ? tr('selfDone') : tr('selfRightError');
          } else {
            const from = c.stack;
            ctx.set({ k: c.pos + 1 });
            anim = { from, t0: prefersReducedMotion() ? 0 : performance.now() };
            self.message = tr(want === 'aPush' ? 'selfRightPush' : want === 'aPop' ? 'selfRightPop' : 'selfRightKeep', { x: want === 'aPush' ? rule.push.slice(0, -1) : x });
          }
        } else {
          self.tone = 'no';
          self.message = tr(want === 'aPush' ? 'selfWrongPush' : want === 'aPop' ? 'selfWrongPop' : want === 'aKeep' ? 'selfWrongKeep' : 'selfWrongError', { a, x });
        }
      } else return;
      ctx.announce(self.message);
    }

    /* ---------------- Üben ---------------- */
    let task: PdaTask = makeTask(1);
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
      selfReset();
      rebuild();
    }
    function setValues(values: Record<string, string | number>): void {
      ctx.clock.pause();
      ctx.set({ ...values, k: 0 });
      rebuild();
    }
    function tap(id: string): void {
      const rest = id.slice(2);
      if (/^add\d$/.test(id)) {
        if (word().length < MAX_WORD) setWord(word() + alphabet()[Number(id.slice(3))]!);
      } else if (id === 'del') setWord(word().slice(0, -1));
      else if (id.startsWith('smp')) setWord(id.slice(3));
      else if (/^a(Push|Pop|Keep|Error|Yes|No)$/.test(id)) decide(id);
      else if (id.startsWith('zk')) ctx.set({ zk: Number(rest) });
      else if (id === 'dsgenau' || id === 'dskreis') ctx.set({ ds: rest as Strategy });
      else if (id.startsWith('tv')) setValues({ tv: rest });
      else if (id === 'usecounter') {
        const c = abcCounterexample(attemptById(String(p.tv)).machine);
        if (c) setWord(c.word);
      } else if (id === 'panebuild' || id === 'panecheck') pane = id === 'panebuild' ? 'build' : 'check';
      else if (id.startsWith('bq')) draft = { ...draft, q: Number(rest) };
      else if (id.startsWith('br')) draft = { ...draft, a: rest === '_' ? '' : rest };
      else if (id.startsWith('bx')) draft = { ...draft, X: rest };
      else if (id.startsWith('bp')) draft = { ...draft, p: Number(rest) };
      else if (id.startsWith('bo') && OPS.includes(rest as Op)) draft = { ...draft, op: rest as Op };
      else if (id === 'badd') {
        note = '';
        addRule();
      } else if (id.startsWith('bdel')) {
        note = '';
        store({ finals: own.finals, rules: own.rules.filter((_, i) => i !== Number(id.slice(4))) });
      } else if (id.startsWith('bf')) {
        const q = Number(rest);
        note = '';
        store({ rules: own.rules, finals: own.finals.includes(q) ? own.finals.filter((f) => f !== q) : [...own.finals, q] });
      } else if (id === 'bwatch') {
        // Verdeckt nicht das Gegenbeispiel einsetzen, es ist die Lösung
        const [a = '', b = ''] = goal().inputs;
        const w = ctx.isHidden('res') ? a + b : verdict.kind === 'wrong' || verdict.kind === 'limit' ? verdict.word : (goal().inputs[0] ?? '').repeat(2) + (goal().inputs[1] ?? '').repeat(2);
        setValues({ mode: 'lauf', m: 'eigen', w });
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
      const set = (info: string | null, state: string | null, stack: string | null, res: string | null) => {
        ctx.readout('info', info);
        ctx.readout('state', state);
        ctx.readout('stack', stack);
        ctx.readout('res', res);
      };
      if (m === 'ueben') return set(tr('qScore', { k: score.right, n: score.total, s: score.streak }), null, null, null);
      if (m === 'aufbau') return set(tupleLines(fixed(), ctx.lang).map(([s, v]) => (v ? `${s} = ${v}` : '')).filter(Boolean).join('; '), null, null, null);
      if (m === 'eigen') return set(note || (badCode ? tr('badCode') : ''), null, null, verdictText({ tr }, verdict, goal()).text);
      const result = () => (run.status === 'limit' ? tr('stopped', { n: run.steps.length - 1 }) : tr(run.status === 'accept' ? 'accepted' : 'rejected'));
      if (m === 'selbst') {
        const c = selfConfig();
        return set(self.message || tr('selfScore', { k: self.right, n: self.total }), stateName(c.q), c.stack, self.done ? result() : null);
      }
      if (m === 'grenze' && p.gz === 'dea') {
        const lim = limitDea(Number(p.zk), p.ds as Strategy);
        const pg = pigeonhole(lim.d);
        return set(ctx.isHidden('res') ? null : tr('deaPair', { u: powers('a'.repeat(pg.i)), w: powers('a'.repeat(pg.j)), z: lim.names[pg.after[pg.i]!]! }), null, null, powers(pg.word));
      }
      const c = config();
      set(sentence(), stateName(c.q), c.stack, result());
    }
    function refresh(): void {
      const k = { lauf: 'canvasRun', selbst: 'canvasSelf', grenze: 'canvasLimit', eigen: 'canvasBuild', aufbau: 'canvasDef', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    /** Fortschritt der Bewegung im Keller. */
    function stackAnim(): StackAnim | null {
      const t = anim.t0 ? Math.min(1, (performance.now() - anim.t0) / SLIDE) : 1;
      if (t >= 1) return null;
      ctx.requestRender();
      return { from: anim.from, t: t * (2 - t) };
    }

    /** Passendes Startwort, wenn man Ansicht oder Beispiel wechselt. */
    function defaultWord(): string {
      if (mode() === 'grenze') return 'aabbcc';
      return p.m === 'eigen' ? cleanWord(String(p.w), goal().inputs) : exampleById(String(p.m)).word;
    }

    loadOwn();
    rebuild();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('zl')) ctx.set({ cb: '' });
          if (any('m', 'gz') || (changed.has('mode') && (mode() === 'grenze' || cleanWord(String(p.w), alphabet()) !== String(p.w)))) ctx.set({ w: defaultWord() });
          if (any('mode', 'm', 'w', 'gz', 'tv', 'rg') && !changed.has('rg')) ctx.set({ k: 0 });
          if (mode() === 'selbst' && p.m === 'eigen') ctx.set({ m: EXAMPLE_IDS[0] as ExampleId, w: EXAMPLES[0]!.word, k: 0 });
        }
        if (fresh || any('zl', 'mode')) {
          history = [];
          note = '';
          loadOwn();
        } else if (changed.has('cb') && String(p.cb) !== encodeRules(own)) loadOwn();
        if (fresh || any('mode', 'm', 'w', 'cb', 'zl', 'gz', 'tv')) {
          ctx.clock.pause();
          rebuild();
          if (fresh || any('mode', 'm', 'w')) selfReset();
          if (fresh) self = { right: 0, total: 0, done: false, message: '', tone: 'plain' };
          jump();
        } else if (changed.has('k') && stepping(p) && Number(p.k) !== player.index) jump();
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
        if (id === 'prev') return goTo(player.index - 1);
        if (id === 'next') return goTo(player.index + 1);
        if (id === 'last') return goTo(last());
        if (id === 'again') {
          ctx.set({ k: 0 });
          selfReset();
        } else if (id === 'undo') {
          const d = decodeRules(history.pop() ?? '');
          if (d) return store(d, false);
        } else if (id === 'clear') return store({ finals: [], rules: [] });
        else if (id === 'solve') {
          const s = goal().solution;
          if (s) return store(s);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= TASK_MAX ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!stepping(p)) return ctx.clock.pause();
        const speed = STEP_SPEEDS[Number(p.sp) - 1] ?? 1;
        // Am Ende gedrückt: noch einmal von vorn
        if (player.atEnd) moveTo(0);
        const from = config().stack;
        if (!player.advance(Math.min(dt, 0.2), speed)) return;
        anim = { from, t0: prefersReducedMotion() ? 0 : performance.now() };
        if (player.atEnd) {
          ctx.clock.pause();
          ctx.set({ k: player.index });
          ctx.announce(sentence());
        }
        refresh();
      },
      resetTime() {
        moveTo(0);
        anim.t0 = 0;
        ctx.set({ k: 0 });
        selfReset();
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
        if (m === 'lauf') {
          const e = example();
          drawRun(v, r, {
            m: machine(),
            at: e?.at ?? ringSpots(machine().states),
            example: e,
            word: word(),
            config: config(),
            k: player.index,
            last: last(),
            message: badCode && !e ? tr('badCode') : sentence(),
            tone: tone(),
            anim: stackAnim(),
            hidden,
          });
        } else if (m === 'selbst') {
          drawSelf(v, r, { m: machine(), example: fixed(), word: word(), config: selfConfig(), phase: selfPhase(), message: self.message, tone: self.tone, right: self.right, total: self.total, anim: stackAnim(), showRules: p.rg });
        } else if (m === 'grenze' && p.gz === 'dea') {
          const lim = limitDea(Number(p.zk), p.ds as Strategy);
          drawDea(v, r, { k: Number(p.zk), strategy: p.ds as Strategy, lim, pigeon: pigeonhole(lim.d), hidden });
        } else if (m === 'grenze') {
          const attempt = attemptById(String(p.tv));
          drawAbc(v, r, { attempt, word: word(), config: config(), k: player.index, message: sentence(), tone: tone(), counter: abcCounterexample(attempt.machine), anim: stackAnim(), hidden });
        } else if (m === 'eigen') drawBuild(v, r, { own, goal: goal(), draft, verdict, note: note || (badCode ? tr('badCode') : ''), hidden, pane });
        else if (m === 'aufbau') drawDef(v, r, { example: fixed() });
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
