import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, StepPlayer, STEP_SPEEDS } from '../../../sim-core/info';
import type { View } from './common';
import { CASES, CHECKERS, checkerById, clampSize, clampStart, COLLATZ_CAP, collatz, decodeSort, decodeTable, emptySort, encodeSort, encodeTable, KINDS, MAX_SIZE, MAX_START, MIN_SIZE, proofSteps, seededTable, testAll, toggle, type CheckerId, type Guess, type Kind } from './model';
import { PRESETS } from './presets';
import { clampLimit, MAX_LIMIT, MIN_LIMIT, programById, PROGRAMS, trace, type Trace } from './programs';
import { drawCheck, summary, type CheckView } from './scene-check';
import { big, drawCollatz } from './scene-collatz';
import { drawHalt, haltMessage, PREDICTIONS, predictionMark, type HaltView, type Prediction } from './scene-halt';
import { drawDiagonal, drawProof, HIDDEN_END, rowText } from './scene-proof';
import { drawQuiz } from './scene-quiz';
import { drawSort, sortMessage } from './scene-sort';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'halt' | 'collatz' | 'widerspruch' | 'pruefer' | 'klassen' | 'ueben';
type Values = Record<string, unknown>;

const stepping = (v: Values) => v.mode === 'halt' || v.mode === 'collatz' || (v.mode === 'widerspruch' && v.tl === 'beweis');

const usesK = (v: Values) => checkerById(String(v.pc)).usesK;

/**
 * Grenzen der Berechenbarkeit: Programme laufen lassen, Collatz, der
 * Widerspruch zum Halteproblem, einfache Prüfer, Einordnen und Aufgaben.
 */
export default defineSimulation({
  id: 'halteproblem',
  animated: true,
  animatedIf: stepping,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'halt', label: L('Hält es an?', 'Does it halt?') },
        { value: 'collatz', label: L('Collatz-Folge', 'Collatz sequence') },
        { value: 'widerspruch', label: L('Der Widerspruch', 'The contradiction') },
        { value: 'pruefer', label: L('Prüfer austricksen', 'Fool the checker') },
        { value: 'klassen', label: L('Einordnen', 'Classify') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'halt',
    },
    { key: 'pg', type: 'choice', label: L('Programm', 'Program'), options: PROGRAMS.map((p) => ({ value: p.id as string, label: p.title })), default: 'countdown', display: 'menu', visibleIf: (v) => v.mode === 'halt' },
    { key: 'gs', type: 'choice', label: L('Vorhersage', 'Prediction'), options: [{ value: 'offen', label: L('offen', 'open') }, { value: 'halt', label: L('hält', 'halts') }, { value: 'ewig', label: L('läuft ewig', 'runs forever') }, { value: 'unbekannt', label: L('unbekannt', 'unknown') }], default: 'offen', visibleIf: () => false },
    { key: 'lim', type: 'number', label: L('Schrittgrenze', 'Step limit'), min: MIN_LIMIT, max: MAX_LIMIT, step: 10, default: 200, help: L('Nach so vielen Schritten endet die Simulation, nicht das Programm.', 'After this many steps the simulation ends, not the program.'), visibleIf: (v) => v.mode === 'halt' },
    { key: 'wy', type: 'boolean', label: L('Begründung', 'Reason'), default: false, visibleIf: () => false },
    { key: 'cn', type: 'number', label: L('Startzahl', 'Start number'), min: 1, max: MAX_START, step: 1, default: 27, help: L('Ganze Zahl bis 1 000 000 000.', 'Whole number up to 1,000,000,000.'), visibleIf: (v) => v.mode === 'collatz' },
    { key: 'ck', type: 'number', label: L('Gezeigte Schritte', 'Steps shown'), min: 0, max: COLLATZ_CAP + 1, step: 1, default: COLLATZ_CAP + 1, visibleIf: () => false },
    { key: 'lg', type: 'boolean', label: L('Logarithmische Achse', 'Logarithmic axis'), default: false, visibleIf: (v) => v.mode === 'collatz' },
    { key: 'tl', type: 'choice', label: L('Teil', 'Part'), options: [{ value: 'beweis', label: L('Beweis mit strange', 'Proof with strange') }, { value: 'tabelle', label: L('Diagonaltabelle', 'Diagonal table') }], default: 'beweis', visibleIf: (v) => v.mode === 'widerspruch' },
    { key: 'an', type: 'choice', label: L('halts(strange, strange)', 'halts(strange, strange)'), options: [{ value: 'offen', label: L('offen', 'open') }, { value: 'ja', label: L('True', 'True') }, { value: 'nein', label: L('False', 'False') }], default: 'offen', visibleIf: (v) => v.mode === 'widerspruch' && v.tl === 'beweis' },
    { key: 'sz', type: 'number', label: L('Programme in der Tabelle', 'Programs in the table'), min: MIN_SIZE, max: MAX_SIZE, step: 1, default: 4, visibleIf: (v) => v.mode === 'widerspruch' && v.tl === 'tabelle' },
    { key: 'dg', type: 'text', label: L('Tabelle', 'Table'), default: '', maxLength: MAX_SIZE * MAX_SIZE, control: false },
    { key: 'zr', type: 'number', label: L('Verglichene Zeile', 'Compared row'), min: 0, max: MAX_SIZE, step: 1, default: 0, visibleIf: () => false },
    { key: 'pc', type: 'choice', label: L('Prüfer', 'Checker'), options: CHECKERS.map((c) => ({ value: c.id as string, label: c.name })), default: 'loop', display: 'menu', visibleIf: (v) => v.mode === 'pruefer' },
    { key: 'kb', type: 'number', label: L('Geduld k (Schritte)', 'Patience k (steps)'), min: 10, max: 10000, step: 10, default: 100, visibleIf: (v) => v.mode === 'pruefer' && usesK(v) },
    { key: 'gt', type: 'text', label: L('Getestete Programme', 'Tested programs'), default: '', maxLength: PROGRAMS.length, control: false },
    { key: 'cp', type: 'number', label: L('Gezeigtes Programm', 'Shown program'), min: -1, max: PROGRAMS.length - 1, step: 1, default: -1, visibleIf: () => false },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'Assignment'), default: '', maxLength: CASES.length, control: false },
    { key: 'kt', type: 'number', label: L('Gewähltes Problem', 'Selected problem'), min: 0, max: CASES.length - 1, step: 1, default: 0, visibleIf: () => false },
    { key: 'chk', type: 'boolean', label: L('Geprüft', 'Checked'), default: false, visibleIf: () => false },
    { key: 'sp', type: 'number', label: L('Tempo', 'Speed'), min: 1, max: STEP_SPEEDS.length, step: 1, default: 3, visibleIf: stepping },
    { key: 'k', type: 'number', label: L('Schritt', 'Step'), min: 0, max: MAX_LIMIT, step: 1, default: 0, visibleIf: () => false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 9, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: stepping },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: stepping },
    { id: 'next', label: L('Schritt', 'Step'), primary: true, visibleIf: stepping },
    { id: 'last', label: L('Ende', 'End'), visibleIf: stepping },
    { id: 'why', label: L('Begründung', 'Reason'), visibleIf: (v) => v.mode === 'halt' },
    { id: 'mix', label: L('Zufällig füllen', 'Fill at random'), visibleIf: (v) => v.mode === 'widerspruch' && v.tl === 'tabelle' },
    { id: 'all', label: L('Alle testen', 'Test all'), primary: true, visibleIf: (v) => v.mode === 'pruefer' },
    { id: 'reset', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'pruefer' || v.mode === 'klassen' },
    { id: 'judge', label: L('Zuordnung prüfen', 'Check assignment'), primary: true, visibleIf: (v) => v.mode === 'klassen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'halt'
      ? L('Erst vorhersagen, dann laufen lassen: hält es, läuft es ewig, oder weiß es niemand?', 'Predict first, then run: does it halt, run forever, or does nobody know?')
      : v.mode === 'collatz'
        ? L('Startzahl antippen oder eintippen. Schätze vorher, wie viele Schritte es bis 1 sind.', 'Tap or type a start number. Guess first how many steps lead to 1.')
        : v.mode === 'widerspruch'
          ? v.tl === 'tabelle'
            ? L('Felder umschalten: Kann die Zeile von strange je in der Tabelle stehen?', 'Switch cells: can the row of strange ever be in the table?')
            : L('Gehe die Schritte durch und lege selbst fest, was halts antwortet.', 'Walk through the steps and decide what halts answers.')
          : v.mode === 'pruefer'
            ? L('Prüfer wählen, Programm antippen: Wann liegt er falsch?', 'Choose a checker, tap a program: when is it wrong?')
            : v.mode === 'klassen'
              ? L('Problem antippen, dann eine Klasse. Am Ende „Zuordnung prüfen“.', 'Tap a problem, then a class. Finally “Check assignment”.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang };

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let traced: Trace;
    let player: StepPlayer<null>;
    let seq = collatz(27);

    let task: Task = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let mixes = 1;
    /** Verdeckt weitergehen wollen: Die Ansicht sagt, warum nichts passiert. */
    let blocked = false;

    /* ---------------- Stand der Ansichten ---------------- */
    const guess = () => p.an as Guess;
    const proofHidden = () => ctx.isHidden('res');
    const size = () => clampSize(Number(p.sz));
    const table = () => decodeTable(String(p.dg), size());
    const sorted = () => decodeSort(String(p.zu) || emptySort());
    const tested = () => PROGRAMS.map((_, i) => String(p.gt)[i] === '1');

    const haltView = (): HaltView => ({ def: programById(String(p.pg)), trace: traced, k: player.index, limit: clampLimit(Number(p.lim)), guess: p.gs as Prediction, why: Boolean(p.wy), hidden: ctx.isHidden('res'), blocked });
    const checkView = (): CheckView => ({ checker: p.pc as CheckerId, k: Number(p.kb), tested: tested(), current: Number(p.cp), hidden: ctx.isHidden('res') });

    /** Letzter Schritt der laufenden Ansicht. */
    const lastStep = () => player.length - 1;

    /** Neue Schrittliste aufbauen und an die gespeicherte Stelle springen. */
    function rebuild(): void {
      const m = mode();
      let n = 1;
      if (m === 'halt') {
        traced = trace(programById(String(p.pg)), clampLimit(Number(p.lim)));
        n = traced.steps.length;
      } else if (m === 'collatz') {
        seq = collatz(clampStart(Number(p.cn)));
        n = seq.seq.length;
      } else if (m === 'widerspruch') n = proofSteps(guess()).length;
      player = new StepPlayer(Array.from({ length: n }, () => ({ state: null, line: 0, text: { de: '', en: '' }, counters: {} })));
      jump();
    }
    function jump(): void {
      if (!player) return;
      const m = mode();
      let k = m === 'collatz' ? Number(p.ck) : Number(p.k);
      if (ctx.isHidden('res')) k = m === 'widerspruch' ? Math.min(k, HIDDEN_END) : 0;
      player.goto(k);
    }
    const savedStep = () => (mode() === 'collatz' ? { ck: player.atEnd ? COLLATZ_CAP + 1 : player.index } : { k: player.index });

    function sentence(): string {
      const m = mode();
      if (m === 'halt') return haltMessage(tv, haltView()).text;
      if (blocked && ctx.isHidden('res')) return tr('locked');
      if (m === 'collatz') {
        if (ctx.isHidden('res')) return tr('hidCollatz');
        return player.atEnd ? tr('cDone', { s: big(seq.start), n: seq.steps }) : `${tr('chartSteps', { k: player.index, n: seq.steps })}: ${big(seq.seq[player.index]!)}`;
      }
      return proofSteps(guess())[Math.min(player.index, proofSteps(guess()).length - 1)]!.text[ctx.lang];
    }

    function goTo(k: number): void {
      ctx.clock.pause();
      // Verdeckt: Programme und Folgen laufen erst nach dem Aufdecken
      let max = lastStep();
      if (ctx.isHidden('res')) max = mode() === 'widerspruch' ? Math.min(max, HIDDEN_END) : 0;
      blocked = ctx.isHidden('res') && k > max;
      if (player.goto(Math.max(0, Math.min(max, k)))) {
        ctx.set(savedStep());
        ctx.announce(sentence());
      } else if (ctx.isHidden('res') || (mode() === 'widerspruch' && guess() === 'offen' && k > max)) ctx.announce(sentence());
      refresh();
    }

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(ctx.isHidden('res') ? 'hidQuiz' : res === 'ok' ? 'qOk' : 'qNo'));
    }

    function testProgram(i: number): void {
      const bits = tested().map((b, j) => (b || j === i ? '1' : '0'));
      ctx.set({ gt: bits.join(''), cp: i });
      ctx.announce(summary(tv, checkView(), testAll(p.pc as CheckerId, Number(p.kb))).text);
    }

    function tap(id: string): void {
      blocked = false;
      const rest = (prefix: string) => id.slice(prefix.length);
      if (id.startsWith('gs') && (PREDICTIONS as readonly string[]).includes(rest('gs'))) {
        ctx.set({ gs: rest('gs') as Prediction });
        ctx.announce(sentence());
      } else if (id.startsWith('cn')) {
        ctx.clock.pause();
        ctx.set({ cn: Number(rest('cn')), ck: COLLATZ_CAP + 1 });
        rebuild();
        ctx.announce(sentence());
      } else if (id.startsWith('an')) {
        ctx.clock.pause();
        ctx.set({ an: rest('an') as Guess, k: Math.max(2, player.index) });
        rebuild();
        ctx.announce(tr(rest('an') === 'ja' ? 'saysTrue' : 'saysFalse'));
      } else if (id.startsWith('bit')) {
        const [i, j] = rest('bit').split('-').map(Number) as [number, number];
        ctx.set({ dg: encodeTable(toggle(table(), i, j)) });
      } else if (id.startsWith('row')) {
        ctx.set({ zr: Number(rest('row')) });
        ctx.announce(rowText(tv, { table: table(), row: Number(p.zr), hidden: ctx.isHidden('res') }));
      } else if (id.startsWith('size')) ctx.set({ sz: Number(rest('size')), dg: '', zr: 0 });
      else if (id.startsWith('pc')) ctx.set({ pc: rest('pc') });
      else if (id.startsWith('run')) testProgram(Number(rest('run')));
      else if (id.startsWith('case')) {
        ctx.set({ kt: Number(rest('case')) });
        ctx.announce(CASES[Number(p.kt)]!.text[ctx.lang]);
      } else if (id.startsWith('bin') && (KINDS as readonly string[]).includes(rest('bin'))) {
        const list = sorted();
        const at = Number(p.kt);
        list[at] = rest('bin') as Kind;
        // Weiter zum nächsten offenen Problem
        const next = list.findIndex((k, i) => !k && i > at);
        const open = next >= 0 ? next : list.indexOf(null);
        ctx.set({ zu: encodeSort(list), chk: false });
        ctx.announce(sortMessage(tv, { list, current: at, checked: false, hidden: ctx.isHidden('res') }).text);
        if (open >= 0) ctx.set({ kt: open });
      } else if (id.startsWith('opt')) ctx.set({ qa: rest('opt') });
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
      const hidden = ctx.isHidden('res');
      const set = (info: string | null, count: string | null, res: string | null) => {
        ctx.readout('info', info);
        ctx.readout('count', count);
        // Ansichten ohne eigenes Ergebnis: Verdeckt braucht es trotzdem eine Zeile zum Aufdecken
        ctx.readout('res', res ?? (hidden ? '…' : null));
      };
      if (m === 'halt') {
        const s = haltView();
        const mark = predictionMark(s);
        const res = s.why || mark ? tr(`pred_${s.def.truth === 'halts' ? 'halt' : s.def.truth === 'forever' ? 'ewig' : 'unbekannt'}`) : haltMessage(tv, s).text;
        return set(tr('infoHalt', { p: s.def.title[ctx.lang], k: s.k, n: s.limit }), ctx.fmt.num(s.k), res);
      }
      if (m === 'collatz') return set(sentence(), ctx.fmt.num(player.index), tr('cDone', { s: big(seq.start), n: seq.steps }) + ' ' + tr('peakLine', { p: big(seq.peak) }));
      if (m === 'widerspruch' && p.tl === 'tabelle') return set(rowText(tv, { table: table(), row: Number(p.zr), hidden: ctx.isHidden('res') }), null, null);
      if (m === 'widerspruch') return set(sentence(), ctx.fmt.num(player.index + 1), null);
      if (m === 'pruefer') return set(summary(tv, checkView(), testAll(p.pc as CheckerId, Number(p.kb))).text, null, null);
      if (m === 'klassen') return set(sortMessage(tv, { list: sorted(), current: Number(p.kt), checked: Boolean(p.chk), hidden: ctx.isHidden('res') }).text, null, null);
      set(hidden ? tr('qTitle', { n: Number(p.qn) }) : tr('qScore', { k: score.right, n: score.total, s: score.streak }), null, null);
    }
    function refresh(): void {
      const key = { halt: 'canvasHalt', collatz: 'canvasCollatz', widerspruch: p.tl === 'tabelle' ? 'canvasDiag' : 'canvasProof', pruefer: 'canvasCheck', klassen: 'canvasSort', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
      updateReadouts();
      ctx.requestRender();
    }

    rebuild();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source !== 'sim') blocked = false;
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('pg')) ctx.set({ k: 0, gs: 'offen', wy: false });
          if (any('cn')) ctx.set({ ck: COLLATZ_CAP + 1 });
          if (any('mode', 'tl')) ctx.set({ k: 0, ck: COLLATZ_CAP + 1 });
          if (any('sz')) ctx.set({ dg: '', zr: 0 });
        }
        if (fresh || any('mode', 'tl', 'pg', 'lim', 'cn', 'an')) {
          ctx.clock.pause();
          rebuild();
        } else if (any('k', 'ck')) jump();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first') return goTo(0);
        if (id === 'prev') return goTo(player.index - 1);
        if (id === 'next') return goTo(player.index + 1);
        if (id === 'last') return goTo(lastStep());
        if (id === 'why') {
          if (ctx.isHidden('res')) ctx.announce(tr('hidHalt'));
          else {
            ctx.set({ wy: !p.wy });
            if (p.wy) ctx.announce(programById(String(p.pg)).proof[ctx.lang]);
          }
        } else if (id === 'mix') {
          mixes++;
          ctx.set({ dg: encodeTable(seededTable(size(), mixes)) });
        } else if (id === 'all') {
          ctx.set({ gt: '1'.repeat(PROGRAMS.length) });
          ctx.announce(summary(tv, checkView(), testAll(p.pc as CheckerId, Number(p.kb))).text);
        } else if (id === 'reset') {
          if (mode() === 'pruefer') ctx.set({ gt: '', cp: -1 });
          else ctx.set({ zu: '', kt: 0, chk: false });
        } else if (id === 'judge') {
          ctx.set({ chk: true });
          ctx.announce(sortMessage(tv, { list: sorted(), current: Number(p.kt), checked: true, hidden: ctx.isHidden('res') }).text);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!stepping(p)) return ctx.clock.pause();
        if (ctx.isHidden('res')) {
          ctx.clock.pause();
          blocked = true;
          ctx.announce(sentence());
          return refresh();
        }
        const speed = STEP_SPEEDS[Number(p.sp) - 1] ?? 2;
        // Am Ende gedrückt: noch einmal von vorn
        if (player.atEnd) player.goto(0);
        // Lange Läufe zügig: höchstens etwa 30 Sekunden bei mittlerem Tempo
        const boost = Math.max(1, player.length / 60);
        if (!player.advance(Math.min(dt, 0.2), speed * (prefersReducedMotion() ? 1 : boost))) return;
        if (player.atEnd) {
          ctx.clock.pause();
          ctx.set(savedStep());
          ctx.announce(sentence());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        player.goto(0);
        ctx.set(savedStep());
        refresh();
      },
      hiddenChange() {
        blocked = false;
        rebuild();
        refresh();
      },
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
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        const hidden = ctx.isHidden('res');
        if (m === 'halt') drawHalt(v, r, haltView());
        else if (m === 'collatz') drawCollatz(v, r, { c: seq, k: player.index, log: Boolean(p.lg), hidden, blocked });
        else if (m === 'widerspruch' && p.tl === 'tabelle') drawDiagonal(v, r, { table: table(), row: Math.min(Number(p.zr), size()), hidden });
        else if (m === 'widerspruch') drawProof(v, r, { guess: guess(), k: player.index, hidden: proofHidden(), blocked });
        else if (m === 'pruefer') drawCheck(v, r, checkView(), testAll(p.pc as CheckerId, Number(p.kb)));
        else if (m === 'klassen') drawSort(v, r, { list: sorted(), current: Number(p.kt), checked: Boolean(p.chk), hidden });
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, hidden });
        const all: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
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
