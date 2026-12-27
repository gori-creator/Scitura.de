import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { BlockEditor, decodeSource, encodeSource, printProgram, StepPlayer, type PaletteItem, type Step } from '../../../sim-core/info';
import { inside, type View } from './common';
import { firstFailing, readProgram, runProgram, runTests, testVerdict, trimSource, type PState, type RunOutcome, type TestRun } from './model';
import { CATEGORIES, categoryOf, fieldOptions, hintOf, paletteFor } from './palette';
import { EXAMPLES, exampleById, EXERCISES, exerciseById, type Example, type Exercise } from './programs';
import { GUTTER, TOP_PAD, drawWrite, type EditorAreaState, type Status } from './scene-write';
import { drawQuiz } from './scene-quiz';
import { drawTest } from './scene-test';
import { drawTrace } from './scene-trace';
import { STRINGS } from './strings';
import { checkTask, makeTask, type CodeTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'schreiben' | 'ablauf' | 'testen' | 'ueben';

/** Schritte je Sekunde für die fünf Tempo-Stufen. */
const SPEEDS = [1, 2, 4, 8, 20] as const;

const enc = encodeSource;
const editable = (v: Record<string, unknown>) => v.mode === 'schreiben' || v.mode === 'testen';
const withExample = (v: Record<string, unknown>) => v.mode === 'schreiben' || v.mode === 'ablauf';

/** Werte eines Beispiels für Voreinstellungen. */
const exampleValues = (id: string, mode: Mode) => ({ mode, ex: id, prg: '', cl: exampleById(id).call });

/**
 * Programmieren Schritt für Schritt: kleine Python-nahe Lehrsprache mit
 * Variablen, Verzweigungen, Schleifen, Listen, Zeichenketten und Funktionen.
 * Programme schreiben (Text oder Blöcke), Schritt für Schritt mit
 * Tracetabelle und Aufrufstapel verfolgen, mit Testfällen prüfen und üben.
 */
export default defineSimulation({
  id: 'pseudocode-werkstatt',
  animated: true,
  animatedIf: (v) => v.mode === 'ablauf',
  layout: { aspect: 1.7, aspectNarrow: 0.62, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'schreiben', label: L('Programm schreiben', 'Write a program') },
        { value: 'ablauf', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'testen', label: L('Testen', 'Testing') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schreiben',
    },
    {
      key: 'ex',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: EXAMPLES.map((e) => ({ value: e.id, label: e.title })),
      default: 'summe',
      display: 'menu',
      help: L('Ein Beispiel laden ersetzt das Programm.', 'Loading an example replaces the program.'),
      visibleIf: withExample,
    },
    {
      key: 'ue',
      type: 'choice',
      label: L('Übung', 'Exercise'),
      options: EXERCISES.map((e) => ({
        value: e.id,
        label: L(`${e.title.de} (${e.level === 'basic' ? 'Grundniveau' : 'erhöht'})`, `${e.title.en} (${e.level === 'basic' ? 'basic' : 'advanced'})`),
      })),
      default: 'sum_to',
      display: 'menu',
      visibleIf: (v) => v.mode === 'testen',
    },
    {
      key: 'ed',
      type: 'choice',
      label: L('Programm als', 'Program as'),
      options: [
        { value: 'text', label: L('Text', 'Text') },
        { value: 'blocks', label: L('Blöcke', 'Blocks') },
      ],
      default: 'text',
      help: L('Beides ist dasselbe Programm: Eine Änderung in den Blöcken ändert den Text und umgekehrt.', 'Both are the same program: a change in the blocks changes the text and vice versa.'),
      visibleIf: editable,
    },
    {
      key: 'cl',
      type: 'text',
      label: L('Aufruf nach dem Programm', 'Call after the program'),
      default: '',
      maxLength: 120,
      placeholder: L('z. B. max_value([3, 7, 2])', 'e.g. max_value([3, 7, 2])'),
      help: L(
        'Wird nach dem Programm ausgewertet; der Wert erscheint unter der Ausgabe. Leer lassen, wenn das Programm selbst ausgibt.',
        'Evaluated after the program; the value appears below the output. Leave empty if the program prints by itself.',
      ),
      visibleIf: withExample,
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Tempo', 'Speed'),
      options: [
        { value: '0', label: L('sehr langsam', 'very slow') },
        { value: '1', label: L('langsam', 'slow') },
        { value: '2', label: L('mittel', 'medium') },
        { value: '3', label: L('schnell', 'fast') },
        { value: '4', label: L('sehr schnell', 'very fast') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'ablauf',
    },
    { key: 'prg', type: 'text', label: L('Programm', 'Program'), default: '', maxLength: 4000, control: false },
    { key: 'tp', type: 'text', label: L('Programm der Übung', 'Exercise program'), default: '', maxLength: 4000, control: false },
    {
      key: 'qn',
      type: 'number',
      label: L('Aufgabe Nr.', 'Task no.'),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ueben',
    },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Nummer oder Zahl', 'number'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  actions: [
    { id: 'first', label: L('⏮ Anfang', '⏮ Start'), visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'prev', label: L('◀ Zurück', '◀ Back'), visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'next', label: L('Vor ▶', 'Next ▶'), primary: true, visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'last', label: L('Ende ⏭', 'End ⏭'), visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'toTrace', label: L('Schritt für Schritt ansehen', 'View step by step'), primary: true, visibleIf: (v) => v.mode === 'schreiben' },
    { id: 'reload', label: L('Beispiel neu laden', 'Reload example'), visibleIf: withExample },
    { id: 'tview', label: L('Fall im Ablauf ansehen', 'View case step by step'), primary: true, visibleIf: (v) => v.mode === 'testen' },
    { id: 'tstart', label: L('Startprogramm', 'Starter program'), visibleIf: (v) => v.mode === 'testen' },
    { id: 'tsol', label: L('Musterlösung', 'Sample solution'), visibleIf: (v) => v.mode === 'testen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'schreiben'
      ? L(
          'Programm ändern: Die Ausgabe erscheint sofort. Fehler nennen Zeile und Grund. „Schritt für Schritt ansehen“ zeigt den Ablauf mit Tracetabelle.',
          'Change the program: the output appears at once. Errors name the line and the reason. “View step by step” shows the run with a trace table.',
        )
      : v.mode === 'ablauf'
        ? L(
            'Die markierte Zeile läuft gerade. Die Tracetabelle bekommt bei jeder Zuweisung, Bedingung und Ausgabe eine Zeile; der Aufrufstapel zeigt jede Funktionsebene.',
            'The highlighted line is running. The trace table gets a row for every assignment, condition and output; the call stack shows every function level.',
          )
        : v.mode === 'testen'
          ? L(
              'Funktion so ändern, dass alle Testfälle bestehen. Einen Fall antippen und „Fall im Ablauf ansehen“ zeigt, wo es schiefgeht.',
              'Change the function so that all test cases pass. Tap a case and “View case step by step” shows where it goes wrong.',
            )
          : L('Programm lesen, Ergebnis vorhersagen: Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the program and predict the result: tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'steps', label: L('Schritte', 'Steps') },
    { key: 'conds', label: L('Geprüfte Bedingungen', 'Conditions checked'), spoiler: true },
    { key: 'calls', label: L('Funktionsaufrufe', 'Function calls'), spoiler: true },
  ],
  presets: [
    { id: 'summe', label: L('Summe 1 + … + 5 mit while', 'Sum 1 + … + 5 with while'), values: exampleValues('summe', 'schreiben') },
    { id: 'trace', label: L('Tracetabelle: Summe Schritt für Schritt', 'Trace table: sum step by step'), values: exampleValues('summe', 'ablauf') },
    { id: 'tausch', label: L('Zuweisung ist keine Gleichung (Tausch)', 'Assignment is not an equation (swap)'), values: exampleValues('variablen', 'ablauf') },
    { id: 'range', label: L('range(1, 6): die 6 gehört nicht dazu', 'range(1, 6): 6 is not included'), values: exampleValues('quadrate', 'ablauf') },
    { id: 'noten', label: L('if, elif, else: nur ein Zweig läuft', 'if, elif, else: only one branch runs'), values: exampleValues('noten', 'ablauf') },
    { id: 'vokale', label: L('Zeichenkette: Vokale zählen', 'String: counting vowels'), values: exampleValues('vokale', 'ablauf') },
    { id: 'funktion', label: L('Funktionen: Aufrufstapel mit 3 Ebenen', 'Functions: call stack with 3 levels'), values: exampleValues('funktion', 'ablauf') },
    { id: 'rekursion', label: L('Rekursion: factorial(4) mit 5 Ebenen', 'Recursion: factorial(4) with 5 levels'), values: exampleValues('rekursion', 'ablauf') },
    { id: 'ggt', label: L('Euclidean algorithm: gcd(48, 18) = 6', 'Euclidean algorithm: gcd(48, 18) = 6'), values: exampleValues('ggt', 'ablauf') },
    { id: 'primzahlen', label: L('Primzahlen bis 30 (verschachtelte Schleifen)', 'Primes up to 30 (nested loops)'), values: exampleValues('primzahlen', 'schreiben') },
    { id: 'fehler', label: L('Fehler lesen: Index außerhalb', 'Reading errors: index out of range'), values: exampleValues('fehler', 'schreiben') },
    { id: 'endlos', label: L('Endlosschleife: angehalten nach 10000 Schritten', 'Infinite loop: stopped after 10000 steps'), values: exampleValues('endlos', 'schreiben') },
    { id: 'aufruf', label: L('Aufruf nach dem Programm: max_value', 'Call after the program: max_value'), values: exampleValues('aufruf', 'ablauf') },
    { id: 'test-max', label: L('Testen: best = 0 scheitert an negativen Zahlen', 'Testing: best = 0 fails for negative numbers'), values: { mode: 'testen', ue: 'max_value', tp: '', ed: 'text' } },
    { id: 'test-print', label: L('Testen: print ist nicht return', 'Testing: print is not return'), values: { mode: 'testen', ue: 'double', tp: '', ed: 'text' } },
    { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 450);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const speed = () => SPEEDS[Math.max(0, Math.min(4, Number(p.sp) || 0))]!;
    const compact = () => surface.width < 560;

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let example: Example = exampleById(String(p.ex));
    let exercise: Exercise = exerciseById(String(p.ue));
    let run: RunOutcome | null = null;
    let tests: TestRun | null = null;
    let selectedCase = 0;
    let testTries = 0;
    const idleStep: Step<PState> = {
      state: { vars: [], stack: [{ name: null, args: '', callLine: 0 }], output: [], kind: 'start', rows: 0, row: -1 },
      line: 0,
      text: L('', ''),
      counters: {},
    };
    const player = new StepPlayer<PState>([idleStep]);
    let hasSteps = false;

    // Üben
    let task: CodeTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Programm der Ansichten „schreiben“ und „ablauf“. */
    const source = () => (p.prg ? decodeSource(String(p.prg)) : example.code);
    /** Programm der Übung. */
    const testSource = () => (p.tp ? decodeSource(String(p.tp)) : exercise.starter);
    const editSource = () => (mode() === 'testen' ? testSource() : source());
    const setEditSource = (s: string) => (mode() === 'testen' ? ctx.set({ tp: enc(s) }) : ctx.set({ prg: enc(s) }));

    /* ---------------- Block-Editor ---------------- */
    const palette: PaletteItem[] = [];
    const editor: BlockEditor = new BlockEditor({
      lang: ctx.lang,
      palette,
      categories: CATEGORIES,
      categoryOf,
      fieldOptions: (role) => fieldOptions(editor.program, role),
      hintOf,
      onChange: (body) => setEditSource(printProgram(body)),
      requestRender: () => ctx.requestRender(),
      stage: ctx.stage,
      emptyText: L('Tippe links einen Block an oder ziehe ihn hierher.', 'Tap a block on the left or drag it here.'),
      zoom: () => surface.zoom,
    });
    let editSyntax = false;
    const blocksActive = () => editable(p) && p.ed === 'blocks' && !editSyntax;
    const edPtr = editor.pointer();
    const guarded: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => blocksActive() && edPtr.contains(x, y),
      pointerDown: (e) => blocksActive() && edPtr.pointerDown(e),
      pointerMove: (e) => edPtr.pointerMove(e),
      pointerUp: (e) => edPtr.pointerUp(e),
      hover: (e) => edPtr.hover(blocksActive() ? e : null),
      wheel: (x, y, d) => blocksActive() && edPtr.wheel(x, y, d),
    };
    surface.addTarget(guarded);

    /* ---------------- Textfeld ---------------- */
    let area: HTMLTextAreaElement | null = null;
    const fontSize = () => (compact() ? 14 : 15);
    function textArea(): HTMLTextAreaElement {
      if (area) return area;
      const a = document.createElement('textarea');
      a.spellcheck = false;
      a.setAttribute('autocapitalize', 'off');
      a.setAttribute('autocomplete', 'off');
      a.setAttribute('autocorrect', 'off');
      a.setAttribute('aria-label', ctx.t('textAria'));
      a.wrap = 'off';
      Object.assign(a.style, {
        position: 'absolute',
        zIndex: '2',
        resize: 'none',
        border: 'none',
        outline: 'none',
        background: 'transparent',
        boxSizing: 'border-box',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        lineHeight: '1.45',
        touchAction: 'auto',
        whiteSpace: 'pre',
      });
      a.addEventListener('input', () => setEditSource(a.value));
      a.addEventListener('scroll', () => ctx.requestRender());
      a.addEventListener('focus', () => ctx.requestRender());
      a.addEventListener('blur', () => ctx.requestRender());
      a.addEventListener('keydown', (ev) => {
        ev.stopPropagation();
        if (ev.key === 'Escape') {
          a.blur();
          return;
        }
        if (ev.key === 'Tab' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          ev.preventDefault();
          a.setRangeText('    ', a.selectionStart, a.selectionEnd, 'end');
          a.dispatchEvent(new Event('input'));
          return;
        }
        if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
          // Einrückung übernehmen, nach „:“ eine Stufe mehr
          const pos = a.selectionStart;
          const before = a.value.slice(0, pos);
          const line = before.slice(before.lastIndexOf('\n') + 1);
          let ind = /^ */.exec(line)![0];
          if (/:\s*$/.test(line)) ind += '    ';
          ev.preventDefault();
          a.setRangeText(`\n${ind}`, pos, a.selectionEnd, 'end');
          a.dispatchEvent(new Event('input'));
        }
      });
      a.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      ctx.stage.append(a);
      area = a;
      return a;
    }
    function placeTextArea(r: Rect | null): void {
      const show = r !== null && editable(p) && p.ed !== 'blocks';
      if (!show) {
        if (area) area.style.display = 'none';
        return;
      }
      const a = textArea();
      const z = surface.zoom;
      Object.assign(a.style, {
        display: 'block',
        left: `${r.x * z}px`,
        top: `${r.y * z}px`,
        width: `${r.w * z}px`,
        height: `${r.h * z}px`,
        padding: `${TOP_PAD * z}px ${10 * z}px ${8 * z}px ${GUTTER * z}px`,
        fontSize: `${fontSize() * z}px`,
        color: ctx.theme.text,
        caretColor: ctx.theme.series[0],
      });
      const want = editSource();
      if (document.activeElement !== a && a.value !== want) a.value = want;
    }
    function frame(errorLine: number): EditorAreaState['frame'] {
      const z = surface.zoom;
      const value = area && area.style.display !== 'none' ? area.value : editSource();
      return {
        count: value.split('\n').length,
        error: errorLine,
        scroll: area ? area.scrollTop / z : 0,
        size: fontSize(),
        focused: !!area && document.activeElement === area,
      };
    }

    /* ---------------- Ausführen ---------------- */
    function rebuild(): void {
      example = exampleById(String(p.ex));
      exercise = exerciseById(String(p.ue));
      const m = mode();
      if (m === 'testen') {
        tests = runTests(testSource(), exercise);
        selectedCase = Math.max(0, firstFailing(tests));
        run = null;
      } else if (m === 'schreiben' || m === 'ablauf') {
        run = runProgram(source(), String(p.cl));
        tests = null;
      } else {
        run = null;
        tests = null;
      }
      // Blöcke: Programm der aktuellen Ansicht
      const parsed = readProgram(trimSource(editSource()));
      editSyntax = !parsed.program;
      if (parsed.program && editable(p)) editor.setBody(parsed.program.body);
      palette.splice(0, palette.length, ...paletteFor(parsed.program?.body ?? []));
      player.load(run && run.steps.length ? run.steps : [idleStep]);
      hasSteps = !!run && run.steps.length > 0;
    }

    function countItems(): { label: string; value: string }[] {
      const r = run;
      const lines = trimSource(source())
        .split('\n')
        .filter((l) => l.trim() && !l.trim().startsWith('#')).length;
      return [
        { label: tr('cLines'), value: String(lines) },
        { label: tr('cSteps'), value: String(r?.counts.steps ?? 0) },
        { label: tr('cAssign'), value: String(r?.counts.assignments ?? 0) },
        { label: tr('cConds'), value: String(r?.counts.conditions ?? 0) },
      ];
    }

    function writeStatus(): Status {
      const r = run;
      if (!r) return { text: '', kind: 'info' };
      if (!trimSource(source())) return { text: tr('statusEmpty'), kind: 'info' };
      if (r.errorText) return { text: r.errorText[ctx.lang], kind: 'error' };
      const done = tr(r.counts.steps === 1 ? 'statusDone1' : 'statusDone', { n: r.counts.steps });
      return { text: r.result !== null ? `${done} ${String(p.cl).trim()} → ${r.result}` : done, kind: 'ok' };
    }

    function traceStatus(): Status {
      const r = run;
      if (!r) return { text: '', kind: 'info' };
      if (r.syntax) return { text: r.errorText![ctx.lang], kind: 'error' };
      if (!hasSteps) return { text: tr('statusReady'), kind: 'info' };
      const st = player.step;
      if (player.index === 0) return { text: `${st.text[ctx.lang]} ${tr('statusReady')}`, kind: 'info' };
      const cut = r.truncated && player.atEnd ? ` ${tr('truncated', { n: player.length - 1 })}` : '';
      if (st.state.kind === 'error') return { text: st.text[ctx.lang] + cut, kind: 'error' };
      if (player.atEnd) return { text: st.text[ctx.lang] + cut, kind: 'ok' };
      return { text: st.text[ctx.lang], kind: 'step' };
    }

    function testStatus(): Status {
      const t = tests;
      if (!t) return { text: '', kind: 'info' };
      const verdict = testVerdict(t, exercise.fn)[ctx.lang];
      if (t.syntax) return { text: verdict, kind: 'error' };
      return { text: verdict, kind: !t.missing && t.passed === t.results.length ? 'ok' : 'fail' };
    }

    function stepBy(d: 1 | -1): void {
      ctx.clock.pause();
      const moved = d > 0 ? player.next() : player.prev();
      if (moved) ctx.announce(player.atEnd ? tr('announceRun', { v: traceStatus().text }) : player.describe(ctx.lang));
    }

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      qVerdict = res;
      if (res === 'invalid') return;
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

    /* ---------------- Tippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('case')) {
        selectedCase = Number(id.slice(4));
        const r = tests?.results[selectedCase];
        if (r) ctx.announce(`${r.test.call}: ${r.status === 'pass' ? tr('casePass') : r.status === 'fail' ? tr('caseFail') : tr('caseError')}`);
        refresh();
        return;
      }
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
    }

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const m = mode();
      if (m === 'schreiben' || m === 'ablauf') {
        const r = run;
        const c = hasSteps ? player.step.counters : {};
        ctx.readout('info', m === 'ablauf' && hasSteps ? tr('rdStep', { k: player.index, n: player.length - 1 }) : tr('rdExample', { t: p.prg ? '–' : example.title[ctx.lang] }));
        ctx.readout('steps', String(r?.counts.steps ?? 0));
        ctx.readout('conds', String(m === 'ablauf' ? (c.conditions ?? 0) : (r?.counts.conditions ?? 0)));
        ctx.readout('calls', String(m === 'ablauf' ? (c.calls ?? 0) : (r?.counts.calls ?? 0)));
      } else if (m === 'testen') {
        const t = tests;
        ctx.readout('info', tr('rdTests', { k: t?.passed ?? 0, n: exercise.tests.length }));
        ctx.readout('steps', String(t ? t.results.reduce((a, b) => a + b.steps, 0) : 0));
        ctx.readout('conds', null);
        ctx.readout('calls', null);
      } else {
        ctx.readout('info', tr('rdScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('steps', null);
        ctx.readout('conds', null);
        ctx.readout('calls', null);
      }
    }
    function canvasLabel(): void {
      const k = { schreiben: 'canvasWrite', ablauf: 'canvasTrace', testen: 'canvasTest', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    }
    function refresh(): void {
      updateReadouts();
      ctx.requestRender();
    }
    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        still: false,
        compact: compact(),
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i]!.r, px, py)) return hits[i]!.id;
        return null;
      },
      onTap: tap,
    });

    rebuild();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Neues Beispiel bzw. neue Übung: Programm und Aufruf zurücksetzen (nur bei Eingabe; sonst gilt der Link)
        if (source === 'input' && changed.has('ex')) ctx.set({ prg: '', cl: exampleById(String(p.ex)).call });
        if (source === 'input' && changed.has('ue')) {
          ctx.set({ tp: '' });
          testTries = 0;
        }
        if (fresh || any('ex', 'ue', 'prg', 'tp', 'cl', 'mode')) {
          const before = tests;
          rebuild();
          // Fehlversuch zählen, sobald eine Änderung nicht alle Fälle besteht (Hinweis erscheint)
          if (source === 'input' && changed.has('tp') && tests && before && tests.passed < tests.results.length) testTries++;
        }
        if (any('mode', 'ed')) {
          ctx.clock.pause();
          editor.closeOverlays();
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'first') {
          ctx.clock.pause();
          player.first();
        } else if (id === 'last') {
          ctx.clock.pause();
          if (player.last()) ctx.announce(tr('announceRun', { v: traceStatus().text }));
        } else if (id === 'next') stepBy(1);
        else if (id === 'prev') stepBy(-1);
        else if (id === 'toTrace') {
          ctx.set({ mode: 'ablauf' });
          return;
        } else if (id === 'reload') {
          ctx.set({ prg: '', cl: example.call });
          return;
        } else if (id === 'tstart') {
          ctx.set({ tp: '' });
          return;
        } else if (id === 'tsol') {
          ctx.set({ tp: enc(exercise.solution) });
          return;
        } else if (id === 'tview') {
          const t = tests;
          const k = t ? (t.results[selectedCase] ? selectedCase : Math.max(0, firstFailing(t))) : 0;
          const call = exercise.tests[k]?.call ?? '';
          ctx.set({ mode: 'ablauf', prg: enc(trimSource(testSource())), cl: call });
          return;
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'ablauf' || !hasSteps) {
          ctx.clock.pause();
          return;
        }
        if (player.atEnd) player.first();
        player.advance(Math.min(dt, 0.1), speed());
        if (player.atEnd) {
          ctx.clock.pause();
          ctx.announce(tr('announceRun', { v: traceStatus().text }));
        }
        updateReadouts();
      },
      resetTime() {
        player.first();
        refresh();
      },
      render() {
        surface.begin();
        const v = viewFor();
        hits = [];
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        let editorKeys: KeyTarget[] = [];
        let textRect: Rect | null = null;
        const m = mode();
        const textMode = p.ed !== 'blocks';
        if (m === 'schreiben') {
          const res = run!;
          const errLine = res.error && res.error.line !== res.callLine ? res.error.line : res.syntax && res.syntax.line !== res.callLine ? res.syntax.line : 0;
          editor.activeLine = 0;
          editor.errorLine = errLine;
          const area: EditorAreaState = { textMode, editor, syntaxText: !textMode && editSyntax && res.errorText ? res.errorText[ctx.lang] : null, frame: frame(errLine) };
          const rect = drawWrite(v, r, {
            title: p.prg ? `${example.title[ctx.lang]} ${ctx.lang === 'de' ? '(geändert)' : '(changed)'}` : example.title[ctx.lang],
            idea: example.idea[ctx.lang],
            image: example.image,
            area,
            output: res.output,
            call: String(p.cl).trim(),
            result: res.result,
            status: writeStatus(),
            counts: countItems(),
          });
          if (textMode) textRect = rect;
          else if (!editSyntax) editorKeys = editor.keyTargets();
        } else if (m === 'ablauf') {
          const res = run!;
          const st = player.step;
          const isErr = st.state.kind === 'error' || !!res.syntax;
          drawTrace(v, r, {
            lines: res.lines,
            active: isErr || !hasSteps ? 0 : st.line,
            error: res.syntax ? res.syntax.line : isErr ? st.line : 0,
            callLine: res.callLine,
            call: String(p.cl).trim(),
            result: player.atEnd ? res.result : null,
            vars: st.state.vars,
            stack: st.state.stack,
            output: st.state.output,
            trace: res.trace,
            rows: st.state.rows,
            row: st.state.row,
            status: traceStatus(),
            k: hasSteps ? player.index : 0,
            n: hasSteps ? player.length - 1 : 0,
          });
        } else if (m === 'testen') {
          const t = tests!;
          const errLine = t.syntax ? t.syntax.line : 0;
          editor.activeLine = 0;
          editor.errorLine = errLine;
          const area: EditorAreaState = { textMode, editor, syntaxText: !textMode && t.syntaxText ? t.syntaxText[ctx.lang] : null, frame: frame(errLine) };
          const rect = drawTest(v, r, {
            exercise,
            area,
            results: t.results,
            selected: selectedCase,
            status: testStatus(),
            showHint: testTries > 0 && t.passed < t.results.length,
          });
          if (textMode) textRect = rect;
          else if (!editSyntax) editorKeys = editor.keyTargets();
        } else {
          drawQuiz(v, r, { task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        }
        placeTextArea(textRect);
        const targets = hits.filter((h) => h.label);
        const own: KeyTarget[] = targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const all = [...own, ...editorKeys];
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? Math.round(k.rect.x) + ',' + Math.round(k.rect.y) : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        editor.destroy();
        area?.remove();
        surface.destroy();
      },
    };
  },
});
