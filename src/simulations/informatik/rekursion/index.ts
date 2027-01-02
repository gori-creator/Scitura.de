import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, type CallTrace } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { bestMove, END, hanoiPlan, legal, lineCount, loopTrace, minMoves, pairTrace, parseMoves, PEGS, solved, stackTrace, startTowers, topDisc, towersAfter, treeTrace, type Move } from './model';
import { PRESETS } from './presets';
import { cleanWord, FAULTS, FIGURES, figureOf, PAIRS, pairOf, PROGRAMS, programOf, TREE_PROGRAMS, treeProgramOf, type Fault, type Input } from './programs';
import { compareLength, compareMessage, drawCompare, type CompareState } from './scene-compare';
import { drawFigureScene, figureMessage, type FigureState } from './scene-figure';
import { drawHanoi, hanoiMessage, moveAt, type HanoiState } from './scene-hanoi';
import { drawQuiz, judgeText, partsOf } from './scene-quiz';
import { ideaText, drawStack, stackMessage, type StackState } from './scene-stack';
import { drawTree, treeMessage, type TreeState } from './scene-tree';
import { STRINGS } from './strings';
import { checkTask, fixCode, makeTask, SLOTS, type RecTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'stapel' | 'baum' | 'hanoi' | 'grafik' | 'vergleich' | 'ueben';
type Values = Record<string, unknown>;

/** Selbst spielen: höchstens so viele Scheiben und Züge (der Link bleibt kurz). */
const SELF_DISCS = 5;
const SELF_MOVES = 100;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME: Record<Mode, number> = { stapel: 1.1, baum: 0.6, hanoi: 0.8, grafik: 0.06, vergleich: 0.6, ueben: 1 };

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const self = (v: Values) => v.mode === 'hanoi' && v.hm === 'selbst';
const steps = (v: Values) => is('stapel', 'baum', 'vergleich')(v) || (v.mode === 'hanoi' && !self(v));
const plays = (v: Values) => steps(v) || v.mode === 'grafik';
const needs = (what: 'n' | 'ab' | 'word' | 'z') => (v: Values) => v.mode === 'stapel' && programOf(String(v.pr)).needs.includes(what);

/**
 * Rekursion: Aufrufstapel, Aufrufbaum, Tower of Hanoi, rekursive Grafik,
 * Vergleich mit der Schleife, Aufgaben.
 */
export default defineSimulation({
  id: 'rekursion',
  animated: true,
  animatedIf: plays,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'stapel', label: L('Aufrufstapel', 'Call stack') },
        { value: 'baum', label: L('Aufrufbaum', 'Call tree') },
        { value: 'hanoi', label: L('Tower of Hanoi', 'Tower of Hanoi') },
        { value: 'grafik', label: L('Grafik', 'Drawing') },
        { value: 'vergleich', label: L('Rekursion und Schleife', 'Recursion and loop') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'stapel',
    },
    { key: 'pr', type: 'choice', label: L('Programm', 'Program'), options: PROGRAMS.map((p) => ({ value: p.id, label: p.label })), default: 'fakt', visibleIf: is('stapel') },
    { key: 'pn', type: 'number', label: L('Eingabe n', 'Input n'), min: 0, max: 8, step: 1, default: 4, visibleIf: needs('n') },
    { key: 'pa', type: 'number', label: L('Zahl a', 'Number a'), min: 1, max: 200, step: 1, default: 48, visibleIf: needs('ab') },
    { key: 'pb', type: 'number', label: L('Zahl b', 'Number b'), min: 0, max: 200, step: 1, default: 18, visibleIf: needs('ab') },
    { key: 'pz', type: 'number', label: L('Zahl n', 'Number n'), min: 0, max: 99999, step: 1, default: 4729, visibleIf: needs('z') },
    { key: 'pt', type: 'text', label: L('Wort (bis 8 Buchstaben)', 'Word (up to 8 letters)'), default: 'REGAL', maxLength: 8, visibleIf: needs('word') },
    {
      key: 'ab',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: FAULTS.map((f) => ({ value: f.value, label: f.label })),
      default: 'ok',
      help: L('Baue einen Fehler ein und beobachte den Stapel.', 'Build in a fault and watch the stack.'),
      visibleIf: (v) => v.mode === 'stapel' && programOf(String(v.pr)).faults,
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '8', maxLength: 4, control: false },
    { key: 'bp', type: 'choice', label: L('Programm', 'Program'), options: TREE_PROGRAMS.map((p) => ({ value: p.id, label: p.label })), default: 'fib', visibleIf: is('baum') },
    { key: 'bn', type: 'number', label: L('Eingabe n', 'Input n'), min: 0, max: 7, step: 1, default: 5, visibleIf: (v) => v.mode === 'baum' && v.bp !== 'wege' },
    { key: 'ba', type: 'number', label: L('Felder nach rechts (a)', 'Squares right (a)'), min: 0, max: 3, step: 1, default: 3, visibleIf: (v) => v.mode === 'baum' && v.bp === 'wege' },
    { key: 'bb', type: 'number', label: L('Felder nach oben (b)', 'Squares up (b)'), min: 0, max: 3, step: 1, default: 2, visibleIf: (v) => v.mode === 'baum' && v.bp === 'wege' },
    {
      key: 'mm',
      type: 'boolean',
      label: L('Ergebnisse merken (Memoization)', 'Remember results (memoization)'),
      default: false,
      visibleIf: (v) => v.mode === 'baum' && v.bp !== 'kette',
    },
    { key: 'bs', type: 'text', label: L('Schritt', 'Step'), default: String(END), maxLength: 4, control: false },
    {
      key: 'hm',
      type: 'choice',
      label: L('Wer zieht?', 'Who moves?'),
      options: [
        { value: 'zeigen', label: L('Programm', 'program') },
        { value: 'selbst', label: L('ich selbst', 'myself') },
      ],
      default: 'zeigen',
      visibleIf: is('hanoi'),
    },
    { key: 'hn', type: 'number', label: L('Scheiben', 'Discs'), min: 1, max: 7, step: 1, default: 3, help: L('Beim Selbstspielen sind es höchstens 5.', 'When you play yourself there are at most 5.'), visibleIf: is('hanoi') },
    { key: 'hs', type: 'text', label: L('Zug', 'Move'), default: '4', maxLength: 3, control: false },
    { key: 'hz', type: 'text', label: L('Eigene Züge', 'Own moves'), default: '', maxLength: 2 * SELF_MOVES, control: false },
    { key: 'gf', type: 'choice', label: L('Figur', 'Figure'), options: FIGURES.map((f) => ({ value: f.id, label: f.label })), default: 'baum', visibleIf: is('grafik') },
    {
      key: 'gt',
      type: 'number',
      label: L('Tiefe t', 'Depth t'),
      min: 0,
      max: 9,
      step: 1,
      default: 7,
      help: L('Koch-Kurve und Schneeflocke bis 5, Dreieck bis 6.', 'Koch curve and snowflake up to 5, triangle up to 6.'),
      visibleIf: is('grafik'),
    },
    { key: 'gw', type: 'number', label: L('Winkel w', 'Angle w'), min: 10, max: 90, step: 5, default: 25, unit: '°', visibleIf: (v) => v.mode === 'grafik' && v.gf === 'baum' },
    { key: 'gq', type: 'number', label: L('Faktor q', 'Factor q'), min: 0.5, max: 0.75, step: 0.05, default: 0.7, visibleIf: (v) => v.mode === 'grafik' && v.gf === 'baum' },
    {
      key: 'gc',
      type: 'choice',
      label: L('Farben', 'Colours'),
      options: [
        { value: 'tiefe', label: L('nach Tiefe', 'by depth') },
        { value: 'teil', label: L('nach Teilaufruf', 'by sub-call') },
      ],
      default: 'tiefe',
      visibleIf: is('grafik'),
    },
    { key: 'gs', type: 'text', label: L('Gezeichnet in Prozent', 'Percent drawn'), default: '100', maxLength: 3, control: false },
    { key: 'ip', type: 'choice', label: L('Aufgabe', 'Problem'), options: PAIRS.map((p) => ({ value: p.id, label: p.label })), default: 'fakt', visibleIf: is('vergleich') },
    { key: 'in', type: 'number', label: L('Eingabe n', 'Input n'), min: 0, max: 8, step: 1, default: 5, visibleIf: is('vergleich') },
    { key: 'is', type: 'text', label: L('Schritt', 'Step'), default: String(END), maxLength: 4, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Reparieren einer Funktion füllt sich das Feld von selbst.', 'When you repair a function, this field fills itself.'),
      visibleIf: is('ueben'),
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: plays },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: steps },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: steps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: plays },
    { id: 'less', label: L('Tiefe −1', 'Depth −1'), visibleIf: is('grafik') },
    { id: 'more', label: L('Tiefe +1', 'Depth +1'), primary: true, visibleIf: is('grafik') },
    { id: 'tip', label: L('Tipp', 'Tip'), primary: true, visibleIf: self },
    { id: 'undo', label: L('Zug zurück', 'Undo move'), visibleIf: self },
    { id: 'restart', label: L('Neu anfangen', 'Start again'), visibleIf: self },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('stapel')(v)
      ? L('Sag vor jedem Schritt voraus: Kommt ein Kasten dazu oder verschwindet einer?', 'Before each step predict: will a box be added or removed?')
      : is('baum')(v)
        ? L('Tippe einen Aufruf an. Wie oft kommt er im Baum vor? Dann schalte „merken“ ein.', 'Tap a call. How often does it occur in the tree? Then switch on “remember”.')
        : self(v)
          ? L('Schaffst du es ohne Tipp mit der kleinsten Zahl von Zügen?', 'Can you do it without a tip in the smallest number of moves?')
          : is('hanoi')(v)
            ? L('Sag den nächsten Zug voraus. Vergleiche die Balken links und rechts der größten Scheibe.', 'Predict the next move. Compare the bars to the left and right of the largest disc.')
            : is('grafik')(v)
              ? L('Schätze zuerst: Wie viele Strecken sind es bei der nächsten Tiefe?', 'Estimate first: how many lines are there at the next depth?')
              : is('vergleich')(v)
                ? L('Spiele beide Programme ab. Wie viele Aufrufe sind jeweils offen?', 'Play both programs. How many calls are open in each?')
                : L('Aufgabe lesen, Antwort antippen, eintragen oder Funktion reparieren, dann „Prüfen“.', 'Read the task, tap or enter an answer or repair the function, then “Check”.'),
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
    /** Zeit seit dem letzten Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    /** Aufrufbaum: angetippter Aufruf. */
    let pick = '';
    // Selbst spielen
    let picked: number | null = null;
    let note: HanoiState['note'] = null;
    let tip: Move | null = null;

    // Üben
    let task: RecTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** „Weiter“ im verdeckten Zustand angetippt: Meldung statt wortlos nichts. */
    let blocked = false;
    const intOf = (s: unknown, hi: number) => Math.max(0, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : 0));

    // Ablauf nur neu berechnen, wenn sich das Programm ändert
    let memoKey = '';
    let memoTrace: CallTrace | null = null;
    function cached(key: string, make: () => CallTrace): CallTrace {
      if (memoKey !== key || !memoTrace) [memoKey, memoTrace] = [key, make()];
      return memoTrace;
    }
    const stackState = (): StackState => {
      const program = programOf(String(p.pr));
      const input: Input = { n: Number(p.pn), a: Number(p.pa), b: Number(p.pb), word: cleanWord(String(p.pt)), z: Number(p.pz) };
      const fault = p.ab as Fault;
      const trace = cached(`s${program.id}${JSON.stringify(input)}${fault}`, () => stackTrace(program.id, input, fault));
      return { program, input, fault, trace, at: intOf(p.st, trace.steps.length - 1), hidden: veiled(), blocked };
    };
    const treeState = (): TreeState => {
      const program = treeProgramOf(String(p.bp));
      const ways = program.id === 'wege';
      const [n, m] = ways ? [Number(p.ba), Number(p.bb)] : [Number(p.bn), 0];
      const memo = program.id !== 'kette' && Boolean(p.mm);
      const trace = cached(`b${program.id}${n},${m}${memo}`, () => treeTrace(program.id, n, m, memo));
      return { program, n, m, memo, trace, at: intOf(p.bs, trace.steps.length - 1), pick, hidden: veiled(), blocked };
    };
    const hanoiState = (): HanoiState => {
      const mine = self(p);
      const n = mine ? Math.min(SELF_DISCS, Number(p.hn)) : Number(p.hn);
      const plan = hanoiPlan(n);
      if (mine) {
        const { towers, moves } = parseMoves(n, String(p.hz));
        return { n, self: true, towers, at: moves.length, plan, picked, note, tip, hidden: veiled(), blocked };
      }
      const at = intOf(p.hs, minMoves(n));
      // Verdeckt bleibt der Anfang stehen, sonst wäre die Lösung zu sehen
      return { n, self: false, towers: veiled() ? startTowers(n) : towersAfter(n, at), at, plan, picked: null, note: null, tip: null, hidden: veiled(), blocked };
    };
    const figureState = (): FigureState => {
      const figure = figureOf(String(p.gf));
      return { figure, depth: Math.min(figure.maxDepth, Number(p.gt)), angle: Number(p.gw), factor: Number(p.gq), shown: intOf(p.gs, 100), color: p.gc as 'tiefe', hidden: veiled(), blocked };
    };
    const compareState = (): CompareState => {
      const pair = pairOf(String(p.ip));
      const n = Number(p.in);
      const base = { pair, n, trace: cached(`i${pair.id}${n}`, () => pairTrace(pair.id, n)), loop: loopTrace(pair.id, n) };
      return { ...base, at: intOf(p.is, compareLength(base)), hidden: veiled(), blocked };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'stapel') return stackMessage(tv, stackState()).text;
      if (m === 'baum') return treeMessage(tv, treeState()).text;
      if (m === 'hanoi') return hanoiMessage(tv, hanoiState()).text;
      if (m === 'grafik') return figureMessage(tv, figureState()).text;
      if (m === 'vergleich') return compareMessage(tv, compareState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    /** Schrittzähler der Ansicht: Schlüssel, Stand und letzter Schritt. */
    function counter(): { key: string; at: number; max: number } {
      const m = mode();
      if (m === 'stapel') {
        const s = stackState();
        return { key: 'st', at: s.at, max: s.trace.steps.length - 1 };
      }
      if (m === 'baum') {
        const s = treeState();
        return { key: 'bs', at: s.at, max: s.trace.steps.length - 1 };
      }
      if (m === 'hanoi') return { key: 'hs', at: hanoiState().at, max: minMoves(Number(p.hn)) };
      if (m === 'grafik') return { key: 'gs', at: figureState().shown, max: 100 };
      const s = compareState();
      return { key: 'is', at: s.at, max: compareLength(s) };
    }
    function goTo(k: number, quiet = false): void {
      const { key, max, at } = counter();
      // Verdeckt nicht weiter: Jeder Schritt zeigt mehr von der Lösung
      if (veiled() && k > at) {
        blocked = true;
        if (!quiet) ctx.announce(message());
        return;
      }
      const next = String(Math.max(0, Math.min(max, k)));
      if (String((p as Values)[key]) !== next) ctx.set({ [key]: next });
      if (!quiet) ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tapPeg(peg: number): void {
      const { n, towers, at } = hanoiState();
      note = null;
      tip = null;
      if (picked === null) {
        if (topDisc(towers, peg) === undefined) note = 'empty';
        else picked = peg;
      } else if (picked === peg) picked = null;
      else {
        if (at >= SELF_MOVES) {
          note = 'limit';
          picked = null;
        } else if (legal(towers, picked, peg)) {
          const code = String(p.hz).slice(0, 2 * at) + PEGS[picked as 0] + PEGS[peg as 0];
          picked = null;
          ctx.set({ hz: code });
        } else {
          note = 'bad';
          picked = null;
        }
      }
      ctx.announce(hanoiMessage(tv, { ...hanoiState(), n }).text);
    }
    function tap(id: string, px?: number): void {
      const [kind = '', a = ''] = id.split('-');
      blocked = false;
      if (kind === 'node') {
        const label = treeState().trace.nodes[Number(a)]!.label;
        pick = pick === label ? '' : label;
      } else if (kind === 'peg') {
        tapPeg(Number(a));
        refresh();
        return;
      } else if (kind === 'ruler') {
        const r = hits.find((h) => h.id === 'ruler')!.r;
        halt();
        goTo(moveAt(r, px ?? r.x, Number(p.hn)), true);
      } else if (kind === 'slot') {
        const parts = partsOf({ task, answer: String(p.qa) });
        const i = Number(a) as 0;
        parts[i] = (parts[i] + 1) % SLOTS[i]!.length;
        // Weiterbauen nimmt eine alte Rückmeldung weg
        if (qVerdict !== 'ok') qVerdict = null;
        ctx.set({ qa: fixCode(parts) });
        ctx.announce(tr('fChange', { n: tr(`fSlot${i}`), a: SLOTS[i]![parts[i]]! }));
      } else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    let lastX = 0;
    new TapTarget(surface, {
      hit: (px, py) => {
        lastX = px;
        // Dicht liegende Aufrufe: der nächste zählt
        let best: string | null = null;
        let dist = Infinity;
        for (const { id, r } of hits) {
          if (px < r.x || px > r.x + r.w || py < r.y || py > r.y + r.h) continue;
          const d = Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
          if (d < dist) [best, dist] = [id, d];
        }
        return best;
      },
      onTap: (id) => tap(id, lastX),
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
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${res === 'wrong' ? judgeText(tv, { task, answer: String(p.qa) }) : ''}`.trim());
    }

    /* ---------------- Anzeige ---------------- */
    /** Idee und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'stapel') {
        const { program, trace, fault } = stackState();
        const o = trace.output.join(', ');
        return { key: ideaText({ tr, lang }, program, fault), res: trace.outcome === 'ok' ? tr('rStack', { o, k: trace.nodes.length, m: trace.maxStack }) : tr('rLimit') };
      }
      if (m === 'baum') {
        const { program, trace } = treeState();
        return { key: program.idea[lang], res: tr('rTree', { o: trace.output[0] ?? '', k: trace.nodes.length }) };
      }
      if (m === 'hanoi') {
        const { n } = hanoiState();
        return { key: null, res: tr('rHanoi', { n, k: minMoves(n) }) };
      }
      if (m === 'grafik') {
        const s = figureState();
        return { key: s.figure.idea[lang], res: tr(s.figure.id === 'baum' ? 'rTreeFigure' : 'rFigure', { n: f.num(lineCount(s.figure.id, s.depth)) }) };
      }
      if (m === 'vergleich') {
        const s = compareState();
        return { key: s.pair.lesson[lang], res: tr('rCompare', { o: f.num(Number(s.loop.output)) }) };
      }
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { stapel: 'canvasStack', baum: 'canvasTree', hanoi: 'canvasHanoi', grafik: 'canvasFigure', vergleich: 'canvasCompare', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }
    function forget(): void {
      picked = null;
      note = null;
      tip = null;
    }

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Eingaben: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (any('pr', 'pn', 'pa', 'pb', 'pz', 'pt', 'ab') && !changed.has('st')) ctx.set({ st: '0' });
          if (any('bp', 'bn', 'ba', 'bb', 'mm') && !changed.has('bs')) ctx.set({ bs: String(END) });
          if (changed.has('hn')) {
            if (!changed.has('hs')) ctx.set({ hs: '0' });
            if (!changed.has('hz')) ctx.set({ hz: '' });
          }
          if (any('gf', 'gt', 'gw', 'gq') && !changed.has('gs')) ctx.set({ gs: '100' });
          if (any('ip', 'in') && !changed.has('is')) ctx.set({ is: String(END) });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'pr', 'pn', 'pa', 'pb', 'pz', 'pt', 'ab', 'bp', 'bn', 'ba', 'bb', 'mm', 'hm', 'hn', 'gf', 'gt', 'gw', 'gq', 'ip', 'in')) halt();
        if (fresh || any('mode', 'bp', 'bn', 'ba', 'bb', 'mm')) pick = '';
        if (fresh || any('mode', 'hm', 'hn')) forget();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'less' || id === 'more') {
          halt();
          const s = figureState();
          ctx.set({ gt: Math.max(0, Math.min(s.figure.maxDepth, s.depth + (id === 'more' ? 1 : -1))), gs: '100' });
          ctx.announce(message());
        } else if (id === 'tip' || id === 'undo' || id === 'restart') {
          forget();
          const s = hanoiState();
          if (id === 'tip') tip = solved(s.towers) ? null : bestMove(s.towers);
          else ctx.set({ hz: id === 'undo' ? String(p.hz).slice(0, Math.max(0, 2 * (s.at - 1))) : '' });
          ctx.announce(message());
        } else {
          halt();
          const { at, max } = counter();
          goTo(id === 'first' ? 0 : id === 'last' ? max : id === 'prev' ? at - 1 : at + 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!plays(p) || veiled()) {
          ctx.clock.pause();
          if (plays(p)) {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        const m = mode();
        if (clockT === null) {
          clockT = 0;
          const c = counter();
          if (c.at >= c.max) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const { at, max } = counter();
        // Viele Züge: schneller, damit es höchstens etwa 40 Sekunden dauert
        const unit = m === 'hanoi' ? Math.min(STEP_TIME.hanoi, 40 / max) : STEP_TIME[m];
        const k = Math.floor(clockT / unit);
        if (!k) return;
        clockT -= k * unit;
        if (at >= max) halt();
        else goTo(at + k, m === 'grafik' || unit < 0.5);
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (plays(p)) goTo(0);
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'stapel') drawStack(v, r, stackState());
        else if (m === 'baum') drawTree(v, r, treeState());
        else if (m === 'hanoi') drawHanoi(v, r, hanoiState());
        else if (m === 'grafik') drawFigureScene(v, r, figureState());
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
