import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { accepts, complete, decodeDfa, DfaEditor, emptyDfa, encodeDfa, isComplete, run, stateName, wordTo, type Dfa } from '../../../sim-core/info';
import type { View } from './common';
import { bare, cleanWord, EVERYDAY, everydayById, judge, languageById, LANGUAGES, parseCells, tableExample, tableOf, wordText } from './model';
import { PRESETS } from './presets';
import { drawBuild, verdictText } from './scene-build';
import { drawEveryday, everydayText } from './scene-everyday';
import { drawQuiz } from './scene-quiz';
import { drawTableView, tableMessage } from './scene-table';
import { drawWord, wordMessage } from './scene-word';
import { STRINGS } from './strings';
import { checkTask, makeTask, type DfaTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'alltag' | 'wort' | 'tabelle' | 'bauen' | 'ueben';

/** Sekunden je Zeichen beim Abspielen. */
const STEP_TIME = 0.95;
/** So viele Ereignisse merkt sich der Verlauf (steht im Link). */
const MAX_EVENTS = 30;
const MAX_WORD = 12;

/**
 * Endliche Automaten: Alltagsautomaten, Wörter prüfen, Tabelle und Diagramm,
 * eigene Automaten entwerfen und für alle Wörter prüfen, Aufgaben.
 */
export default defineSimulation({
  id: 'endliche-automaten',
  animated: true,
  animatedIf: (v) => v.mode === 'wort' || v.mode === 'bauen',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'alltag', label: L('Alltagsautomat', 'Everyday automaton') },
        { value: 'wort', label: L('Wort prüfen', 'Check a word') },
        { value: 'tabelle', label: L('Tabelle und Diagramm', 'Table and diagram') },
        { value: 'bauen', label: L('Entwerfen und prüfen', 'Design and check') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'alltag',
    },
    {
      key: 'ea',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: EVERYDAY.map((e) => ({ value: e.id, label: e.title })),
      default: 'kreuz',
      display: 'menu',
      visibleIf: (v) => v.mode === 'alltag',
    },
    {
      key: 'wa',
      type: 'choice',
      label: L('Automat', 'Automaton'),
      options: [...LANGUAGES.map((l) => ({ value: l.id as string, label: l.title })), { value: 'eigen', label: L('eigener Automat', 'your own automaton') }],
      default: 'ab',
      display: 'menu',
      // Beim Rätsel würde das Menü die Lösung verraten
      visibleIf: (v) => v.mode === 'wort' && !(v.rv && v.wa !== 'eigen'),
    },
    {
      key: 'zl',
      type: 'choice',
      label: L('Auftrag: Akzeptiere …', 'Task: accept …'),
      options: [...LANGUAGES.map((l) => ({ value: l.id as string, label: l.title })), { value: 'frei', label: L('frei bauen', 'build freely') }],
      default: 'enda',
      display: 'menu',
      help: L('Ein neuer Auftrag beginnt mit einer leeren Fläche.', 'A new task starts with an empty board.'),
      visibleIf: (v) => v.mode === 'bauen',
    },
    {
      key: 'al',
      type: 'choice',
      label: L('Alphabet', 'Alphabet'),
      options: [
        { value: 'ab', label: L('a, b', 'a, b') },
        { value: '01', label: L('0, 1', '0, 1') },
        { value: 'abc', label: L('a, b, c', 'a, b, c') },
      ],
      default: 'ab',
      visibleIf: (v) => v.mode === 'bauen' && v.zl === 'frei',
    },
    {
      key: 'ri',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'tab', label: L('Diagramm → Tabelle', 'Diagram → table') },
        { value: 'graph', label: L('Tabelle → Diagramm', 'Table → diagram') },
      ],
      default: 'tab',
      visibleIf: (v) => v.mode === 'tabelle',
    },
    { key: 'tn', type: 'number', label: L('Beispiel Nr.', 'Example no.'), min: 1, max: 99, step: 1, default: 2, visibleIf: (v) => v.mode === 'tabelle' },
    { key: 'w', type: 'text', label: L('Wort', 'Word'), default: 'baab', maxLength: MAX_WORD, placeholder: L('leeres Wort', 'empty word'), visibleIf: (v) => v.mode === 'wort' || v.mode === 'bauen' },
    { key: 'rv', type: 'boolean', label: L('Regel verdecken (Rätsel)', 'Hide the rule (riddle)'), default: false, visibleIf: (v) => v.mode === 'wort' && v.wa !== 'eigen' },
    { key: 'ev', type: 'text', label: L('Ereignisse', 'Events'), default: '', maxLength: MAX_EVENTS, control: false },
    { key: 'cb', type: 'text', label: L('Eigener Automat', 'Own automaton'), default: '', maxLength: 60, control: false },
    { key: 'tc', type: 'text', label: L('Tabelle', 'Table'), default: '', maxLength: 24, control: false },
    { key: 'gc', type: 'text', label: L('Pfeile', 'Arrows'), default: '', maxLength: 24, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'eback', label: L('Ereignis zurück', 'Undo event'), visibleIf: (v) => v.mode === 'alltag' },
    { id: 'ereset', label: L('Zum Startzustand', 'Back to the start'), visibleIf: (v) => v.mode === 'alltag' },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode === 'wort' },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'wort' },
    { id: 'next', label: L('Zeichen lesen', 'Read a symbol'), primary: true, visibleIf: (v) => v.mode === 'wort' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => v.mode === 'wort' },
    { id: 'riddle', label: L('Nächstes Rätsel', 'Next riddle'), visibleIf: (v) => v.mode === 'wort' && v.rv === true && v.wa !== 'eigen' },
    { id: 'tcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'tabelle' },
    { id: 'tnext', label: L('Nächstes Beispiel', 'Next example'), visibleIf: (v) => v.mode === 'tabelle' },
    { id: 'tsolve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'tabelle' },
    { id: 'test', label: L('Wort testen', 'Test the word'), primary: true, visibleIf: (v) => v.mode === 'bauen' },
    { id: 'undo', label: L('Rückgängig', 'Undo'), visibleIf: (v) => v.mode === 'bauen' },
    { id: 'trap', label: L('Fehlerzustand ergänzen', 'Add the error state'), visibleIf: (v) => v.mode === 'bauen' },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'bauen' },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'bauen' && v.zl !== 'frei' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'alltag'
      ? L('Ereignis antippen: Das Gerät und der Punkt im Diagramm wechseln gemeinsam den Zustand.', 'Tap an event: the device and the dot in the diagram change state together.')
      : v.mode === 'wort'
        ? L('Wort eingeben oder antippen, erst schätzen, dann Zeichen für Zeichen lesen.', 'Enter or tap a word, guess first, then read symbol by symbol.')
        : v.mode === 'tabelle'
          ? L('Jede Zelle ist ein Pfeil: Zeile = von, Spalte = Zeichen, Eintrag = nach.', 'Each cell is an arrow: row = from, column = symbol, entry = to.')
          : v.mode === 'bauen'
            ? L('Zustand antippen, Zeichen antippen, Ziel antippen: So entsteht ein Pfeil.', 'Tap a state, tap a symbol, tap the target: that makes an arrow.')
            : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'state', label: L('Zustand', 'State') },
    { key: 'res', label: L('Ergebnis', 'Result') },
    { key: 'size', label: L('Zustände', 'States') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang: ctx.lang };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let own: Dfa = emptyDfa('ab');
    let history: string[] = [];
    let note = '';
    /** Zahl der gelesenen Zeichen in „Wort prüfen“. */
    let pos = 0;
    let clockT = 0;
    let test: { word: string; pos: number } | null = null;

    // Tabelle und Diagramm
    let example = tableExample(1);
    let target = tableOf(example);
    let sel: { state: number; sym: number } | null = null;
    let checked = false;

    // Üben
    let task: DfaTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Eigener Automat ---------------- */
    const goal = () => languageById(String(p.zl));
    const alphabet = () => goal()?.dfa.alphabet.join('') ?? String(p.al);
    const verdict = () => judge(own, goal());
    function loadOwn(): void {
      own = decodeDfa(String(p.cb), alphabet()) ?? emptyDfa(alphabet());
      test = null;
      editor.reset();
    }
    function store(d: Dfa, keep = true): void {
      if (keep) {
        history.push(encodeDfa(own));
        if (history.length > 60) history.shift();
      }
      const before = verdict().kind;
      own = d;
      note = '';
      test = null;
      ctx.clock.pause();
      ctx.set({ cb: d.states.length ? encodeDfa(d) : '' });
      const now = verdict();
      if (now.kind === 'ok' && before !== 'ok') ctx.announce(verdictText(tv, now).text);
      refresh();
    }
    const editor = new DfaEditor({ lang: ctx.lang, onChange: (d) => (mode() === 'tabelle' ? drawn(d) : store(d)), requestRender: () => ctx.requestRender(), announce: (t) => ctx.announce(t) });

    /* ---------------- Tabelle und Diagramm ---------------- */
    const dir = () => p.ri as 'tab' | 'graph';
    const cells = () => parseCells(String(dir() === 'tab' ? p.tc : p.gc), example);
    /** Pfeile der Person zu den vorgegebenen Zuständen. */
    function sketch(): Dfa {
      const c = parseCells(String(p.gc), example);
      const k = example.alphabet.length;
      return { ...bare(example), delta: example.states.map((_, i) => example.alphabet.map((_, a) => (/\d/.test(c[i * k + a]!) ? Number(c[i * k + a]) : null))) };
    }
    function drawn(d: Dfa): void {
      checked = false;
      ctx.set({ gc: tableOf(d) });
      refresh();
    }
    /** Im Diagramm heißt „kein Pfeil“ dasselbe wie „–“. */
    const entered = () => (dir() === 'tab' ? cells() : tableOf(sketch()));
    const tableState = () => ({ nr: Number(p.tn), dir: dir(), want: example, target, cells: entered(), selected: sel, checked, editor });
    function put(c: string): void {
      if (!sel) return;
      const k = example.alphabet.length;
      const at = sel.state * k + sel.sym;
      const next = [...cells()];
      next[at] = c;
      checked = false;
      ctx.set({ tc: next.join('') });
      // Weiter zur nächsten offenen Zelle
      const open = next.findIndex((x, i) => x === '.' && i > at);
      const any = open >= 0 ? open : next.indexOf('.');
      sel = any >= 0 ? { state: Math.floor(any / k), sym: any % k } : null;
    }

    /* ---------------- Wort prüfen ---------------- */
    const automaton = (): Dfa => languageById(String(p.wa))?.dfa ?? own;
    const word = () => cleanWord(String(p.w), automaton().alphabet, MAX_WORD);
    const buildWord = () => cleanWord(String(p.w), own.alphabet, MAX_WORD);
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(word().length, k));
      if (next === pos) return;
      pos = next;
      ctx.announce(wordMessage(tv, { d: automaton(), word: word(), pos }).text);
    }
    function startTest(w: string): void {
      editor.reset();
      note = '';
      test = { word: w, pos: 0 };
      clockT = 0;
      ctx.clock.play();
    }

    /* ---------------- Alltag ---------------- */
    const device = () => everydayById(String(p.ea));
    const events = () => cleanWord(String(p.ev), device().dfa.alphabet, MAX_EVENTS);
    function trigger(i: number): void {
      const e = device();
      let w = events();
      // Verlauf voll: mit dem kürzesten Weg zum aktuellen Zustand neu beginnen
      if (w.length >= MAX_EVENTS) w = wordTo(e.dfa, run(e.dfa, w).path[w.length]!) ?? '';
      w += e.dfa.alphabet[i]!;
      ctx.set({ ev: w });
      ctx.announce(everydayText(tv, { e, word: w }));
    }

    /* ---------------- Zeiger ---------------- */
    const editing = () => (mode() === 'bauen' && !test) || (mode() === 'tabelle' && dir() === 'graph');
    surface.addTarget(editor.pointer(editing, (c) => surface.setCursor(c)));

    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('ev')) trigger(num);
      else if (id.startsWith('add')) {
        const a = automaton().alphabet;
        if (word().length < MAX_WORD) ctx.set({ w: word() + a[num]! });
        rewind();
      } else if (id === 'del') {
        ctx.set({ w: word().slice(0, -1) });
        rewind();
      } else if (id.startsWith('smp')) {
        ctx.set({ w: id.slice(3) });
        rewind();
        ctx.clock.play();
      } else if (id.startsWith('pos')) {
        ctx.clock.pause();
        goTo(num);
      } else if (id.startsWith('cell')) {
        const [i, a] = id.slice(4).split('-').map(Number) as [number, number];
        if (mode() === 'bauen' || dir() === 'graph') editor.openArrow(i, a);
        else sel = sel?.state === i && sel.sym === a ? null : { state: i, sym: a };
      } else if (id.startsWith('to')) put(id.slice(2));
      else if (id === 'counter') {
        const v = verdict();
        if (v.kind === 'wrong') startTest(v.word);
      } else if (id === 'endtest') {
        test = null;
        ctx.clock.pause();
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      refresh();
    }
    function rewind(): void {
      pos = 0;
      clockT = 0;
      ctx.clock.pause();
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
    const resultText = (d: Dfa, w: string) => `${wordText(w)}: ${ctx.lang === 'de' ? (accepts(d, w) ? 'akzeptiert' : 'nicht akzeptiert') : accepts(d, w) ? 'accepted' : 'not accepted'}`;
    function updateReadouts(): void {
      const m = mode();
      if (m === 'alltag') {
        const e = device();
        const w = events();
        const q = run(e.dfa, w).path[w.length]!;
        ctx.readout('info', w ? everydayText(tv, { e, word: w }) : tr('eLimit', { t: e.limit[ctx.lang] }));
        ctx.readout('state', `${stateName(q)}: ${e.states[q!]![ctx.lang]}`);
        ctx.readout('res', null);
        ctx.readout('size', String(e.states.length));
      } else if (m === 'wort') {
        const d = automaton();
        const w = word();
        ctx.readout('info', wordMessage(tv, { d, word: w, pos }).text);
        ctx.readout('state', d.start === null ? '–' : (run(d, w).path[pos] ?? null) === null ? '✗' : stateName(run(d, w).path[pos]!));
        ctx.readout('res', pos >= w.length && d.start !== null ? resultText(d, w) : '…');
        ctx.readout('size', String(d.states.length));
      } else if (m === 'tabelle') {
        ctx.readout('info', tableMessage(tv, tableState()).text);
        ctx.readout('state', null);
        ctx.readout('res', null);
        ctx.readout('size', String(example.states.length));
      } else if (m === 'bauen') {
        ctx.readout('info', note || (test ? wordMessage(tv, { d: own, word: test.word, pos: test.pos }).text : verdictText(tv, verdict()).text));
        ctx.readout('state', null);
        ctx.readout('res', own.start === null ? '–' : resultText(own, buildWord()));
        ctx.readout('size', String(own.states.length));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('state', null);
        ctx.readout('res', null);
        ctx.readout('size', null);
      }
    }
    function refresh(): void {
      const k = { alltag: 'canvasEveryday', wort: 'canvasWord', tabelle: 'canvasTable', bauen: 'canvasBuild', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    loadOwn();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neuer Auftrag, neues Gerät, neues Beispiel: leer beginnen (geteilte Links behalten ihren Stand)
          if (any('zl', 'al')) ctx.set({ cb: '' });
          if (changed.has('ea')) ctx.set({ ev: '' });
          if (changed.has('tn')) ctx.set({ tc: '', gc: '' });
          if (changed.has('wa')) {
            const d = automaton();
            if (word() !== String(p.w)) ctx.set({ w: d.alphabet.join('') + d.alphabet[0]! });
          }
          if (changed.has('zl') && buildWord() === '' && String(p.w) !== '') ctx.set({ w: alphabet().slice(0, 2) });
        }
        if (fresh || any('mode', 'zl', 'al')) {
          history = [];
          note = '';
          loadOwn();
          ctx.clock.pause();
        } else if (changed.has('cb') && String(p.cb) !== (own.states.length ? encodeDfa(own) : '')) loadOwn();
        if (fresh || any('mode', 'wa', 'w', 'cb')) {
          pos = 0;
          clockT = 0;
          if (changed.has('w') && test) test = null;
        }
        if (fresh || any('mode', 'tn', 'ri')) {
          example = tableExample(Number(p.tn));
          target = tableOf(example);
          sel = null;
          checked = false;
          editor.reset();
        }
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
        if (id === 'eback') ctx.set({ ev: events().slice(0, -1) });
        else if (id === 'ereset') ctx.set({ ev: '' });
        else if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          goTo(id === 'first' ? 0 : id === 'last' ? word().length : pos + (id === 'next' ? 1 : -1));
        } else if (id === 'riddle') {
          // In einer Reihenfolge, die nicht der des Menüs entspricht
          const i = LANGUAGES.findIndex((l) => l.id === p.wa);
          const l = LANGUAGES[(i + 5) % LANGUAGES.length]!;
          const [a, b] = [l.dfa.alphabet[0]!, l.dfa.alphabet[1]!];
          ctx.set({ wa: l.id, w: a + b + a });
          rewind();
        } else if (id === 'tcheck') {
          checked = true;
          sel = null;
          editor.reset();
          ctx.announce(tableMessage(tv, tableState()).text);
        } else if (id === 'tnext') {
          ctx.set({ tn: Number(p.tn) >= 99 ? 1 : Number(p.tn) + 1, tc: '', gc: '' });
          return;
        } else if (id === 'tsolve') {
          ctx.set(dir() === 'tab' ? { tc: target } : { gc: target });
          sel = null;
          checked = true;
          editor.reset();
        } else if (id === 'test') {
          if (own.start !== null) startTest(buildWord());
          else note = tr('bEmpty');
        } else if (id === 'undo') {
          const last = history.pop();
          const d = last === undefined ? null : decodeDfa(last, alphabet());
          if (d) {
            editor.reset();
            store(d, false);
          } else note = tr('undoNone');
        } else if (id === 'trap') {
          const d = own.states.length && !isComplete(own) ? complete(own) : own;
          if (!d) note = tr('bTrapFull');
          else if (d === own) note = tr(own.states.length ? 'bTrapNone' : 'bEmpty');
          else {
            editor.reset();
            store(d);
            note = tr('bTrapped');
          }
          ctx.announce(note);
        } else if (id === 'clear') {
          editor.reset();
          store(emptyDfa(alphabet()));
        } else if (id === 'solve') {
          const l = goal();
          if (l) {
            editor.reset();
            store(l.dfa);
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
        const len = m === 'wort' ? word().length : m === 'bauen' ? (test?.word.length ?? -1) : -1;
        if (m === 'bauen' && !test && own.start !== null) {
          startTest(buildWord());
          refresh();
          return;
        }
        if (len < 0 || (m === 'wort' && automaton().start === null)) {
          ctx.clock.pause();
          return;
        }
        // Am Ende gedrückt: noch einmal von vorn
        if (m === 'wort' && pos >= len && clockT === 0 && len > 0) pos = 0;
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME) return;
        clockT -= STEP_TIME;
        if (m === 'wort') goTo(pos + 1);
        else if (test && test.pos < len) {
          test.pos++;
          ctx.announce(wordMessage(tv, { d: own, word: test.word, pos: test.pos }).text);
        }
        if ((m === 'wort' ? pos : (test?.pos ?? len)) >= len) {
          clockT = 0;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        pos = 0;
        clockT = 0;
        test = null;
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
          still: false,
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        let keys: KeyTarget[] = [];
        editor.arrowsOnly = m === 'tabelle';
        if (m === 'alltag') drawEveryday(v, r, { e: device(), word: events() });
        else if (m === 'wort') drawWord(v, r, { d: automaton(), lang: languageById(String(p.wa)), word: word(), pos, hidden: p.rv && p.wa !== 'eigen', noMarks: ctx.isHidden('res') || automaton().start === null });
        else if (m === 'tabelle') {
          editor.mark = {};
          editor.setDfa(sketch());
          drawTableView(v, r, tableState());
          if (dir() === 'graph') keys = editor.keyTargets();
        } else if (m === 'bauen') {
          editor.setDfa(own);
          drawBuild(v, r, { editor, d: own, goal: goal(), verdict: verdict(), test, note });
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
