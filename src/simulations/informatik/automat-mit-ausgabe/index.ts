import { defineSimulation, ease, Surface, TapTarget, Tween, type KeyTarget, type Rect } from '../../../sim-core';
import { decodeDfa, DfaEditor, emptyDfa } from '../../../sim-core/info';
import type { View } from './common';
import {
  cleanWord,
  decodeMealy,
  DRINK_KEYS,
  drinkLabels,
  drinks,
  emptyMealy,
  encodeMealy,
  inputWord,
  judge,
  ledger,
  LIGHT,
  machineById,
  MACHINES,
  money,
  outputWord,
  runMealy,
  setOutput,
  shortHistory,
  withArrows,
  CODE_LENGTH,
  zName,
  type Labels,
  type Lang,
  type Mealy,
} from './model';
import { PRESETS } from './presets';
import { drawBuild, verdictText } from './scene-build';
import { drawDrink, drinkText } from './scene-drink';
import { drawLight, lightText } from './scene-light';
import { drawQuiz } from './scene-quiz';
import { drawTableView, readText } from './scene-table';
import { STRINGS } from './strings';
import { checkTask, makeTask, type MealyTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'getraenk' | 'ampel' | 'tafel' | 'bauen' | 'ueben';

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.1;
/** So viele Ereignisse merkt sich der Verlauf (steht im Link). */
const MAX_EVENTS = 30;
const MAX_WORD = 12;

/**
 * Automaten mit Ausgabe (Mealy): Getränkeautomat, Fußgängerampel (auch als
 * Moore-Automat), Automatentafel und Diagramm, eigene Automaten, Aufgaben.
 */
export default defineSimulation({
  id: 'automat-mit-ausgabe',
  animated: true,
  animatedIf: (v) => v.mode === 'ampel' || v.mode === 'tafel' || v.mode === 'bauen',
  layout: { aspect: 1.45, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'getraenk', label: L('Getränkeautomat', 'Drinks machine') },
        { value: 'ampel', label: L('Ampel', 'Traffic lights') },
        { value: 'tafel', label: L('Tafel und Diagramm', 'Table and diagram') },
        { value: 'bauen', label: L('Entwerfen', 'Design') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'getraenk',
    },
    {
      key: 'pr',
      type: 'choice',
      label: L('Preis', 'Price'),
      options: [
        { value: '100', label: L('1 €', '€1') },
        { value: '150', label: L('1,50 €', '€1.50') },
        { value: '200', label: L('2 €', '€2') },
      ],
      default: '150',
      visibleIf: (v) => v.mode === 'getraenk',
    },
    { key: 'mr', type: 'boolean', label: L('als Moore-Automat zeichnen', 'draw as a Moore machine'), default: false, visibleIf: (v) => v.mode === 'ampel' },
    {
      key: 'bm',
      type: 'choice',
      label: L('Automat', 'Machine'),
      options: MACHINES.map((m) => ({ value: m.id as string, label: m.title })),
      default: 'paritaet',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tafel',
    },
    {
      key: 'zl',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: [...MACHINES.map((m) => ({ value: m.id as string, label: m.title })), { value: 'frei', label: L('frei bauen', 'build freely') }],
      default: 'paritaet',
      display: 'menu',
      help: L('Eine neue Aufgabe beginnt mit einer leeren Fläche.', 'A new task starts with an empty board.'),
      visibleIf: (v) => v.mode === 'bauen',
    },
    {
      key: 'al',
      type: 'choice',
      label: L('Zeichen', 'Symbols'),
      options: [
        { value: '01', label: L('0, 1', '0, 1') },
        { value: 'ab', label: L('a, b', 'a, b') },
      ],
      default: '01',
      visibleIf: (v) => v.mode === 'bauen' && v.zl === 'frei',
    },
    {
      key: 'w',
      type: 'text',
      label: L('Eingabewort', 'Input word'),
      default: '1101',
      maxLength: MAX_WORD,
      placeholder: L('leeres Wort', 'empty word'),
      help: L('Beim Serienaddierer stehen 0, 1, 2, 3 für die Bitpaare 00, 01, 10, 11.', 'For the serial adder, 0, 1, 2, 3 stand for the bit pairs 00, 01, 10, 11.'),
      visibleIf: (v) => v.mode === 'tafel' || v.mode === 'bauen',
    },
    { key: 'ev', type: 'text', label: L('Münzen', 'Coins'), default: '', maxLength: MAX_EVENTS, control: false },
    { key: 'ae', type: 'text', label: L('Ampeleingaben', 'Light inputs'), default: '', maxLength: MAX_EVENTS, control: false },
    { key: 'cb', type: 'text', label: L('Eigener Automat', 'Own machine'), default: '', maxLength: CODE_LENGTH, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'eback', label: L('Eingabe zurück', 'Undo input'), visibleIf: (v) => v.mode === 'getraenk' || v.mode === 'ampel' },
    { id: 'ereset', label: L('Zum Startzustand', 'Back to the start'), visibleIf: (v) => v.mode === 'getraenk' || v.mode === 'ampel' },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode === 'tafel' },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'tafel' },
    { id: 'next', label: L('Zeichen lesen', 'Read a symbol'), primary: true, visibleIf: (v) => v.mode === 'tafel' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => v.mode === 'tafel' },
    { id: 'test', label: L('Wort testen', 'Test the word'), primary: true, visibleIf: (v) => v.mode === 'bauen' },
    { id: 'undo', label: L('Rückgängig', 'Undo'), visibleIf: (v) => v.mode === 'bauen' },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'bauen' },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'bauen' && v.zl !== 'frei' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'getraenk'
      ? L('Münzen antippen: Der Automat wechselt den Zustand und gibt am Übergang etwas aus.', 'Tap coins: the machine changes state and outputs something on the transition.')
      : v.mode === 'ampel'
        ? L('Taster und Takt sind die Eingaben. „Abspielen“ drückt den Taster und lässt die Zeit laufen.', 'Button and tick are the inputs. “Play” presses the button and lets time run.')
        : v.mode === 'tafel'
          ? L('Zelle in der Tafel oder Pfeil antippen: Beides hebt sich hervor. Dann das Wort lesen.', 'Tap a table cell or an arrow: both light up. Then read the word.')
          : v.mode === 'bauen'
            ? L('Zustand, Zeichen und Ziel antippen, dann die Ausgabe des Pfeils wählen.', 'Tap state, symbol and target, then choose the output of the arrow.')
            : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'state', label: L('Zustand', 'State'), spoiler: true },
    { key: 'out', label: L('Ausgabewort', 'Output word'), spoiler: true },
    { key: 'money', label: L('Kassenbuch', 'Account'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 525);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let note = '';
    let clockT = 0;
    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const drinkVeiled = () => ctx.isHidden('money');
    const veiled = () => ctx.isHidden('out');
    /** Gesperrtes „Zeichen lesen“ angetippt: Meldung statt wortlos nichts. */
    let blocked = false;
    const coinTween = new Tween(450, ease.inOutCubic).finish();

    // Tafel
    let pos = 0;
    let selected: { state: number; sym: number } | null = null;

    // Entwerfen
    let own: Mealy = emptyMealy('01');
    let history: string[] = [];
    let test: { word: string; pos: number } | null = null;
    let dropped: number | null = null;

    // Üben
    let task: MealyTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Getränk und Ampel ---------------- */
    const machine = () => drinks(Number(p.pr));
    const coins = () => cleanWord(String(p.ev), [...DRINK_KEYS], MAX_EVENTS);
    const lights = () => cleanWord(String(p.ae), LIGHT.d.alphabet, MAX_EVENTS);
    function insert(i: number): void {
      const a = machine();
      let w = coins();
      if (w.length >= MAX_EVENTS) {
        w = shortHistory(a, w);
        note = tr('gRestart');
      }
      w += DRINK_KEYS[i]!;
      ctx.set({ ev: w });
      coinTween.play();
      ctx.announce(drinkText(tv, a, w, drinkVeiled()));
    }
    function lightInput(c: string): void {
      let w = lights();
      // Verlauf voll: mit dem kürzesten Weg zum selben Zustand neu beginnen
      if (w.length >= MAX_EVENTS) {
        const q = runMealy(LIGHT, w).path[w.length]!;
        w = q ? `T${'Z'.repeat(q - 1)}` : '';
      }
      w += c;
      ctx.set({ ae: w });
      ctx.announce(lightText(tv, { word: w, moore: p.mr }));
    }

    /* ---------------- Tafel ---------------- */
    const example = () => machineById(String(p.bm));
    const word = () => cleanWord(String(p.w), example().m.d.alphabet, MAX_WORD);
    const tableState = () => ({ machine: example(), word: word(), pos: Math.min(pos, word().length), selected, hidden: veiled(), blocked });
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(word().length, k));
      selected = null;
      // Verdeckt nicht weiterlesen: Jeder Schritt zeigt mehr von der Lösung
      blocked = veiled() && next > pos;
      if (next === pos) return;
      if (!blocked) pos = next;
      ctx.announce(readText(tv, tableState()));
    }

    /* ---------------- Eigener Automat ---------------- */
    const goal = () => MACHINES.find((m) => m.id === p.zl) ?? null;
    const alphabet = () => goal()?.m.d.alphabet.join('') ?? String(p.al);
    const inputNames = () => goal()?.inputs ?? [...alphabet()];
    const outputNames = () => goal()?.outputs ?? [...String(p.al)];
    const labels = (): Labels => ({ inputs: inputNames(), outputs: outputNames(), states: [] });
    const buildWord = () => cleanWord(String(p.w), [...alphabet()], MAX_WORD);
    const verdict = () => judge(own, goal());
    function loadOwn(): void {
      const read = decodeMealy(String(p.cb), alphabet(), outputNames().length);
      own = read ?? emptyMealy(alphabet());
      test = null;
      editor.reset();
    }
    function store(m: Mealy, keep = true): void {
      if (keep) {
        history.push(encodeMealy(own));
        if (history.length > 60) history.shift();
      }
      const before = verdict().kind;
      own = m;
      note = '';
      test = null;
      ctx.clock.pause();
      ctx.set({ cb: encodeMealy(m) });
      const now = verdict();
      if (now.kind === 'ok' && before !== 'ok') ctx.announce(verdictText(tv, now, labels(), own.d.alphabet).text);
      refresh();
    }
    const editor: DfaEditor = new DfaEditor({
      lang,
      onChange: (d) => {
        const base = dropped === null ? own : { d: own.d, lambda: own.lambda.filter((_, i) => i !== dropped) };
        dropped = null;
        store(withArrows(base, d));
      },
      requestRender: () => ctx.requestRender(),
      announce: (t) => ctx.announce(t),
      stateName: (i) => zName(i),
      symbolName: (c) => inputNames()[[...alphabet()].indexOf(c)] ?? c,
      outputs: {
        labels: () => outputNames(),
        get: (from, sym) => own.lambda[from]?.[sym] ?? null,
        set: (from, sym, out) => store(setOutput(own, from, sym, out)),
        removeState: (i) => (dropped = i),
      },
    });
    function startTest(w: string): void {
      editor.reset();
      note = '';
      test = { word: w, pos: 0 };
      clockT = 0;
      ctx.clock.play();
    }
    /** Länge, bis zu der ein Test läuft (ein fehlender Pfeil beendet ihn). */
    const testEnd = (w: string) => {
      const r = runMealy(own, w);
      return r.stuck < 0 ? w.length : r.stuck + 1;
    };

    /* ---------------- Zeiger ---------------- */
    const editing = () => mode() === 'bauen' && !test;
    surface.addTarget(editor.pointer(editing, (c) => surface.setCursor(c)));

    function rewind(): void {
      pos = 0;
      clockT = 0;
      selected = null;
      ctx.clock.pause();
    }
    function tap(id: string): void {
      blocked = false;
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('coin')) insert(num);
      else if (id.startsWith('light')) lightInput('TZ'[num]!);
      else if (id.startsWith('add')) {
        const c = example().m.d.alphabet[num]!;
        if (word().length < MAX_WORD) ctx.set({ w: word() + c });
        rewind();
      } else if (id === 'del') {
        ctx.set({ w: word().slice(0, -1) });
        rewind();
      } else if (id.startsWith('pos')) {
        ctx.clock.pause();
        goTo(num);
      } else if (id.startsWith('cell') || id.startsWith('edge')) {
        const [state, sym] = id.slice(4).split('-').map(Number) as [number, number];
        selected = selected?.state === state && selected.sym === sym ? null : { state, sym };
        ctx.clock.pause();
      } else if (id.startsWith('node')) {
        // Zustand antippen: nacheinander seine Pfeile
        const k = selected?.state === num ? (selected.sym + 1) % example().m.d.alphabet.length : 0;
        selected = { state: num, sym: k };
      } else if (id === 'counter') {
        const v = verdict();
        if (v.kind === 'wrong') startTest(v.diff.word);
      } else if (id === 'endtest') {
        test = null;
        ctx.clock.pause();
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

    /* ---------------- Üben ---------------- */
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

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const m = mode();
      let info = '';
      let state: string | null = null;
      let out: string | null = null;
      let cash: string | null = null;
      if (m === 'getraenk') {
        const a = machine();
        const w = coins();
        const l = ledger(a, w);
        const names = drinkLabels(a, lang, ctx.fmt).outputs;
        info = note || drinkText(tv, a, w, drinkVeiled());
        state = `z${l.state}: ${money(l.credit, ctx.fmt)}`;
        out = outputWord(runMealy(a.m, w).outs, names, ' · ');
        cash = tr('gLedger', { in: money(l.paid, ctx.fmt), n: l.drinks, p: money(a.price, ctx.fmt), r: money(l.change, ctx.fmt), s: money(l.credit, ctx.fmt) });
      } else if (m === 'ampel') {
        const w = lights();
        const run = runMealy(LIGHT, w);
        info = lightText(tv, { word: w, moore: p.mr });
        state = zName(run.path[run.path.length - 1]!);
      } else if (m === 'tafel') {
        const x = example();
        const w = word();
        const run = runMealy(x.m, w);
        info = `${x.title[lang]}: ${readText(tv, tableState())}`;
        state = zName(run.path[pos]!);
        out = pos ? outputWord(run.outs.slice(0, pos), x.outputs) : '…';
      } else if (m === 'bauen') {
        const w = buildWord();
        info = note || verdictText(tv, verdict(), labels(), own.d.alphabet).text;
        out = own.d.states.length ? `${inputWord(w, [...alphabet()], inputNames())} → ${outputWord(runMealy(own, w).outs, outputNames())}` : null;
      } else info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info);
      ctx.readout('state', state);
      ctx.readout('out', out);
      ctx.readout('money', cash);
    }
    function refresh(): void {
      const k = { getraenk: 'canvasDrink', ampel: 'canvasLight', tafel: 'canvasTable', bauen: 'canvasBuild', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    loadOwn();

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neue Aufgabe, neuer Preis: leer beginnen (geteilte Links behalten ihren Stand)
          if (any('zl', 'al')) ctx.set({ cb: '' });
          if (changed.has('pr')) ctx.set({ ev: '' });
          if (any('bm', 'zl', 'al')) {
            const abc = mode() === 'tafel' ? example().m.d.alphabet : [...alphabet()];
            if (cleanWord(String(p.w), abc, MAX_WORD) !== String(p.w) || !String(p.w)) ctx.set({ w: [0, 1, 1, 0].map((i) => abc[i % abc.length]!).join('') });
          }
        }
        if (fresh || any('mode', 'zl', 'al')) {
          history = [];
          loadOwn();
          ctx.clock.pause();
        } else if (changed.has('cb') && String(p.cb) !== encodeMealy(own)) loadOwn();
        if (fresh || any('mode', 'bm', 'w', 'cb', 'ae', 'ev', 'pr')) {
          if (any('mode', 'bm', 'w') || fresh) {
            pos = 0;
            selected = null;
          }
          clockT = 0;
          if (changed.has('w')) test = null;
        }
        if (fresh || any('mode', 'pr')) note = '';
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
        blocked = false;
        const drink = mode() === 'getraenk';
        if (id === 'eback') ctx.set(drink ? { ev: coins().slice(0, -1) } : { ae: lights().slice(0, -1) });
        else if (id === 'ereset') ctx.set(drink ? { ev: '' } : { ae: '' });
        else if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          goTo(id === 'first' ? 0 : id === 'last' ? word().length : pos + (id === 'next' ? 1 : -1));
        } else if (id === 'test') {
          if (own.d.start === null) note = tr('bNoStart');
          else if (!buildWord()) note = tr('bNoWord');
          else startTest(buildWord());
        } else if (id === 'undo') {
          const last = history.pop();
          if (last === undefined) note = tr('undoNone');
          else {
            editor.reset();
            store(decodeMealy(last, alphabet(), outputNames().length) ?? { d: decodeDfa('', alphabet()) ?? emptyDfa(alphabet()), lambda: [] }, false);
          }
        } else if (id === 'clear') {
          editor.reset();
          store(emptyMealy(alphabet()));
        } else if (id === 'solve') {
          const g = goal();
          if (g) {
            editor.reset();
            store(g.m);
            ctx.announce(tr('bSolved'));
          }
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'bauen' && !test) {
          if (own.d.start !== null && buildWord()) {
            startTest(buildWord());
            refresh();
          } else ctx.clock.pause();
          return;
        }
        if (m === 'tafel' && !word()) {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde das Ausgabewort zeigen
        if (m === 'tafel' && veiled()) {
          ctx.clock.pause();
          goTo(pos + 1);
          refresh();
          return;
        }
        // Am Ende gedrückt: noch einmal von vorn
        if (m === 'tafel' && pos >= word().length && clockT === 0) pos = 0;
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME) return;
        clockT -= STEP_TIME;
        if (m === 'ampel') {
          // Im Grundzustand drückt zuerst jemand den Taster, sonst vergeht ein Takt
          const w = lights();
          lightInput(runMealy(LIGHT, w).path[w.length] ? 'Z' : 'T');
          refresh();
          return;
        }
        if (m === 'tafel') {
          goTo(pos + 1);
          if (pos >= word().length) {
            clockT = 0;
            ctx.clock.pause();
          }
        } else if (test) {
          const end = testEnd(test.word);
          if (test.pos < end) test.pos++;
          ctx.announce(tr('bRunning', { k: test.pos, n: test.word.length, z: zName(runMealy(own, test.word.slice(0, test.pos)).path.slice(-1)[0] ?? null) }));
          if (test.pos >= end) {
            clockT = 0;
            ctx.clock.pause();
          }
        }
        refresh();
      },
      resetTime() {
        pos = 0;
        clockT = 0;
        test = null;
        blocked = false;
        refresh();
      },
      // Jedes Ergebnis lässt sich einzeln aufdecken
      spoilerChange() {
        blocked = false;
        if (veiled()) pos = 0;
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
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        let keys: KeyTarget[] = [];
        if (m === 'getraenk') {
          drawDrink(v, r, { a: machine(), word: coins(), t: coinTween.value, hidden: drinkVeiled() });
          if (coinTween.running) ctx.requestRender();
        } else if (m === 'ampel') drawLight(v, r, { word: lights(), moore: p.mr });
        else if (m === 'tafel') drawTableView(v, r, tableState());
        else if (m === 'bauen') {
          editor.setDfa(own.d);
          drawBuild(v, r, { editor, m: own, labels: labels(), goal: goal(), verdict: verdict(), test, note });
          if (!test) keys = editor.keyTargets();
        } else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = [...keys, ...hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }))];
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
