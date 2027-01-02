import { defineSimulation, Surface, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { boardValue, EMPTY, isOver, leafValues, miniTree, minimax, nimAnswer, nimBest, nimReplay, nimWinning, place, readBoard, readLeaves, toMove, tttAnswer, type Level, type Mark, type NimRules } from './model';
import { PRESETS } from './presets';
import { drawMensch, menschMessage, TOPICS, type MenschState, type Topic } from './scene-mensch';
import { clampStep, drawMini, miniMessage, stepsOf, type MiniState } from './scene-mini';
import { drawNim, nimMessage, type NimState } from './scene-nim';
import { drawQuiz } from './scene-quiz';
import { drawTreeScene, treeMessage, type TreeState } from './scene-tree';
import { drawTtt, tttMessage, valueWord, type TttState } from './scene-ttt';
import { drawWin, losingUpTo, winMessage, type WinState } from './scene-win';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'nim' | 'gewinn' | 'baum' | 'ttt' | 'minimax' | 'mensch' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const hasSteps = is('gewinn', 'minimax');
/** Sekunden je Schritt beim Abspielen. */
const stepSeconds = 1.4;

/** Ganze Zahl aus einem Text- oder Zahlenwert, sonst `fallback`. */
export const clampInt = (s: unknown, lo: number, hi: number, fallback: number): number => {
  const t = String(s);
  return /^\d{1,7}$/.test(t) ? Math.max(lo, Math.min(hi, Number(t))) : fallback;
};
/** Liste der einzeln umgeschalteten Knoten aus dem Link. */
export const readToggled = (s: string): Set<string> => new Set(s.split('.').filter((p) => /^(0|[123]{1,6})$/.test(p)));
/** Baumtiefe im Minimax: bei drei Zügen nur zwei Ebenen, sonst passen die Blätter nicht. */
export const miniShape = (mb: string, md: number): { width: number; depth: number } => {
  const width = mb === '3' ? 3 : 2;
  return { width, depth: width === 3 ? 2 : Math.max(2, Math.min(4, Math.round(md) || 2)) };
};

/**
 * Spielbäume: NIM spielen, Gewinnstellungen, Baum aufklappen, Tic-Tac-Toe,
 * Minimax mit Alpha-Beta, Mensch oder Maschine, Aufgaben.
 */
export default defineSimulation({
  id: 'spielbaum',
  animated: true,
  animatedIf: hasSteps,
  layout: { aspect: 1.4, aspectNarrow: 0.58, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'nim', label: L('NIM spielen', 'Play Nim') },
        { value: 'gewinn', label: L('Gewinnstellungen', 'Winning positions') },
        { value: 'baum', label: L('Spielbaum', 'Game tree') },
        { value: 'ttt', label: L('Tic-Tac-Toe', 'Tic-tac-toe') },
        { value: 'minimax', label: L('Minimax (Vertiefung)', 'Minimax (advanced)') },
        { value: 'mensch', label: L('Mensch oder Maschine', 'Human or machine') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'nim',
    },
    { key: 'n', type: 'number', label: L('Hölzer am Anfang', 'Matches at the start'), min: 1, max: 30, step: 1, default: 15, visibleIf: is('nim') },
    { key: 'gn', type: 'number', label: L('Zahlen bis', 'Numbers up to'), min: 5, max: 30, step: 1, default: 20, visibleIf: is('gewinn') },
    { key: 'm', type: 'number', label: L('Höchstens nehmen', 'Take at most'), min: 2, max: 6, step: 1, default: 3, visibleIf: is('nim', 'gewinn') },
    {
      key: 'rv',
      type: 'choice',
      label: L('Das letzte Holz', 'The last match'),
      options: [
        { value: 'w', label: L('gewinnt', 'wins') },
        { value: 'l', label: L('verliert', 'loses') },
      ],
      default: 'w',
      visibleIf: is('nim', 'gewinn'),
    },
    {
      key: 'st',
      type: 'choice',
      label: L('Rechner', 'Computer'),
      options: [
        { value: 'z', label: L('Zufall', 'random') },
        { value: 'b', label: L('denkt begrenzt voraus', 'limited lookahead') },
        { value: 'p', label: L('perfekt', 'perfect') },
      ],
      default: 'b',
      visibleIf: is('nim'),
    },
    {
      key: 'fs',
      type: 'choice',
      label: L('Wer fängt an?', 'Who starts?'),
      options: [
        { value: 'i', label: L('ich', 'me') },
        { value: 'c', label: L('der Rechner', 'the computer') },
      ],
      default: 'i',
      visibleIf: is('nim'),
    },
    { key: 'hi', type: 'boolean', label: L('Tipp zeigen', 'Show hint'), default: false, visibleIf: is('nim') },
    { key: 'h', type: 'text', label: L('Züge', 'Moves'), default: '', maxLength: 30, control: false },
    { key: 'sd', type: 'text', label: L('Spiel Nr.', 'Game no.'), default: '1', maxLength: 3, control: false },
    { key: 'gs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    { key: 'gx', type: 'text', label: L('Ausgewählte Zahl', 'Selected number'), default: '', maxLength: 2, control: false },
    { key: 'tn', type: 'number', label: L('Hölzer im Baum', 'Matches in the tree'), min: 1, max: 6, step: 1, default: 4, visibleIf: is('baum') },
    { key: 'tm', type: 'number', label: L('Höchstens nehmen', 'Take at most'), min: 2, max: 3, step: 1, default: 2, visibleIf: is('baum') },
    { key: 'tl', type: 'number', label: L('Aufgeklappte Ebenen', 'Open levels'), min: 0, max: 6, step: 1, default: 2, visibleIf: (v) => v.mode === 'baum' && !v.zu },
    { key: 'bw', type: 'number', label: L('Bewertungsstufe', 'Rating stage'), min: 0, max: 7, step: 1, default: 0, visibleIf: is('baum') },
    { key: 'zu', type: 'boolean', label: L('Gleiche Stellungen zusammenfassen', 'Merge equal positions'), default: false, visibleIf: is('baum') },
    { key: 'tx', type: 'text', label: L('Umgeschaltete Knoten', 'Toggled nodes'), default: '', maxLength: 300, control: false },
    { key: 'tb', type: 'text', label: L('Brett', 'Board'), default: EMPTY, maxLength: 9, control: false },
    {
      key: 'ts',
      type: 'choice',
      label: L('Ich spiele', 'I play'),
      options: [
        { value: 'x', label: L('X (fängt an)', 'X (starts)') },
        { value: 'o', label: L('O', 'O') },
      ],
      default: 'x',
      visibleIf: is('ttt'),
    },
    {
      key: 'lv',
      type: 'choice',
      label: L('Rechner', 'Computer'),
      options: [
        { value: 'z', label: L('Zufall', 'random') },
        { value: 'b', label: L('denkt begrenzt voraus', 'limited lookahead') },
        { value: 'p', label: L('perfekt', 'perfect') },
      ],
      default: 'p',
      visibleIf: is('ttt'),
    },
    { key: 'ev', type: 'boolean', label: L('Züge bewerten', 'Rate the moves'), default: true, visibleIf: is('ttt') },
    {
      key: 'mb',
      type: 'choice',
      label: L('Züge je Stellung', 'Moves per position'),
      options: [
        { value: '2', label: L('2', '2') },
        { value: '3', label: L('3', '3') },
      ],
      default: '2',
      visibleIf: is('minimax'),
    },
    { key: 'md', type: 'number', label: L('Tiefe', 'Depth'), min: 2, max: 4, step: 1, default: 3, visibleIf: (v) => v.mode === 'minimax' && v.mb !== '3' },
    { key: 'ms', type: 'number', label: L('Zahlen Nr.', 'Numbers no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('minimax') },
    { key: 'lb', type: 'text', label: L('Eigene Blattwerte (z. B. 3,5,2,9)', 'Own leaf values (e.g. 3,5,2,9)'), default: '', maxLength: 31, visibleIf: is('minimax') },
    { key: 'ab', type: 'boolean', label: L('Alpha-Beta abschneiden', 'Alpha-beta pruning'), default: false, visibleIf: is('minimax') },
    { key: 'mk', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    {
      key: 'th',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'zahlen', label: L('Zählen', 'Counting') },
        { value: 'gross', label: L('Große Spiele', 'Big games') },
        { value: 'turing', label: L('Turing-Test', 'Turing test') },
      ],
      default: 'zahlen',
      visibleIf: is('mensch'),
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Stellungen je Sekunde', 'Positions per second'),
      options: [
        { value: '6', label: L('1 Million', '1 million') },
        { value: '9', label: L('1 Milliarde', '1 billion') },
        { value: '12', label: L('1 Billion', '1 trillion') },
      ],
      default: '9',
      visibleIf: (v) => v.mode === 'mensch' && v.th === 'gross',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 4, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Neues Spiel', 'New game'), visibleIf: is('nim', 'ttt') },
    { id: 'move', label: L('Rechner zieht', 'Computer moves'), primary: true, visibleIf: is('nim', 'ttt') },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('gewinn', 'minimax') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('gewinn', 'minimax') },
    { id: 'gnext', label: L('Nächste Zahl', 'Next number'), primary: true, visibleIf: is('gewinn') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('minimax') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('gewinn', 'minimax') },
    { id: 'numbers', label: L('Neue Zahlen', 'New numbers'), visibleIf: is('minimax') },
    { id: 'open', label: L('Eine Ebene aufklappen', 'Open one level'), visibleIf: is('baum') },
    { id: 'close', label: L('Zuklappen', 'Close'), visibleIf: is('baum') },
    { id: 'rate', label: L('Nächste Stufe bewerten', 'Rate next stage'), primary: true, visibleIf: is('baum') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    v.mode === 'nim'
      ? L('Tippe auf „1 nehmen“, „2 nehmen“ usw. Versuche, gegen den Rechner zu gewinnen.', 'Tap “take 1”, “take 2” and so on. Try to beat the computer.')
      : v.mode === 'gewinn'
        ? L('Ordne die Zahlen von 0 an ein und suche die Regel. Antippen zeigt die Begründung.', 'Sort the numbers starting at 0 and find the rule. Tapping shows the reason.')
        : v.mode === 'baum'
          ? L('Knoten antippen klappt auf und zu. Danach Stufe für Stufe von unten bewerten.', 'Tap nodes to open and close. Then rate stage by stage from the bottom.')
          : v.mode === 'ttt'
            ? L('Freies Feld antippen. Die Bewertungen zeigen, welcher Zug gut ist.', 'Tap a free square. The ratings show which move is good.')
            : v.mode === 'minimax'
              ? L('Sage den Wert der Wurzel voraus, dann Schritt für Schritt prüfen.', 'Predict the value of the root, then check step by step.')
              : v.mode === 'mensch'
                ? L('Wähle ein Thema: Zählen, große Spiele oder Turing-Test.', 'Choose a topic: counting, big games or the Turing test.')
                : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 560);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    // „Weiter“ im verdeckten Zustand: Meldung statt Lösung
    let blocked = false;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    /** War die Lösung verdeckt und wurde aufgedeckt? */
    let revealed = false;
    const rules = (): NimRules => ({ max: clampInt(p.m, 2, 6, 3), misere: p.rv === 'l' });
    const seed = () => clampInt(p.sd, 1, 999, 1);
    const level = (s: unknown): Level => (s === 'z' || s === 'p' ? s : 'b');
    const nimState = (): NimState => ({ game: nimReplay(clampInt(p.n, 1, 30, 15), rules(), String(p.h), p.fs === 'c'), hint: Boolean(p.hi), hidden: veiled() });
    const winState = (): WinState => {
      const n = clampInt(p.gn, 5, 30, 20);
      const pick = /^\d{1,2}$/.test(String(p.gx)) ? Number(p.gx) : null;
      return { n, rules: rules(), shown: clampInt(p.gs, 0, n + 1, 0), pick: pick !== null && pick <= n ? pick : null, hidden: veiled(), blocked };
    };
    const treeState = (): TreeState => ({
      n: clampInt(p.tn, 1, 6, 4),
      rules: { max: clampInt(p.tm, 2, 3, 2), misere: false },
      levels: clampInt(p.tl, 0, 6, 2),
      toggled: readToggled(String(p.tx)),
      stage: clampInt(p.bw, 0, 7, 0),
      merged: Boolean(p.zu),
      hidden: veiled(),
      blocked,
    });
    const human = (): Mark => (p.ts === 'o' ? 'o' : 'x');
    const tttState = (): TttState => ({ board: readBoard(String(p.tb)), human: human(), rate: Boolean(p.ev), hidden: veiled() });
    let miniCache: { key: string; state: Omit<MiniState, 'step' | 'hidden' | 'prune'> } | null = null;
    const miniState = (): MiniState => {
      const { width, depth } = miniShape(String(p.mb), Number(p.md));
      const count = width ** depth;
      const leaves = readLeaves(String(p.lb), count) ?? leafValues(count, clampInt(p.ms, 1, 999, 1));
      const key = `${width}${depth}${leaves.join('')}`;
      if (miniCache?.key !== key) miniCache = { key, state: { width, depth, tree: miniTree(width, depth, leaves) } };
      return { ...miniCache.state, prune: Boolean(p.ab), step: clampInt(p.mk, 0, 99, 0), hidden: veiled(), blocked, badLeaves: String(p.lb).trim() !== '' && !readLeaves(String(p.lb), count) };
    };
    const menschState = (): MenschState => ({ topic: TOPICS.includes(p.th as Topic) ? (p.th as Topic) : 'zahlen', speed: 10 ** clampInt(p.sp, 6, 12, 9), hidden: veiled() });

    function message(): string {
      switch (mode()) {
        case 'nim':
          return nimMessage(tv, nimState()).text;
        case 'gewinn':
          return winMessage(tv, winState()).text;
        case 'baum':
          return treeMessage(tv, treeState()).text;
        case 'ttt':
          return tttMessage(tv, tttState()).text;
        case 'minimax':
          return miniMessage(tv, miniState()).text;
        case 'mensch':
          return menschMessage(tv, menschState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      const m = mode();
      if (m === 'ueben') return null;
      // Auch Zählen und große Spiele zeigen verdeckt „?“ und brauchen „Aufdecken“
      if (m === 'mensch') return veiled() && menschState().topic !== 'turing' ? '?' : null;
      if (veiled()) return '?';
      switch (m) {
        case 'nim': {
          const g = nimState().game;
          // Beim freien Spielen verrät die Zeile den besten Zug nur mit „Tipp zeigen“
          if (g.over || (!p.hi && !revealed)) return null;
          return tr(nimWinning(g.rest, g.rules) ? 'valWin' : 'valLose') + (nimBest(g.rest, g.rules) !== null ? `: ${tr('nimTake', { k: nimBest(g.rest, g.rules)! })}` : '');
        }
        case 'gewinn': {
          const s = winState();
          return s.shown > s.n ? losingUpTo(s.n, s.rules).join(', ') : null;
        }
        case 'baum': {
          const s = treeState();
          return s.stage > s.n || s.merged ? tr(nimWinning(s.n, s.rules) ? 'valWin' : 'valLose') : null;
        }
        case 'ttt': {
          const b = tttState().board;
          return isOver(b) ? null : `${toMove(b).toUpperCase()}: ${valueWord(tv, boardValue(b))}`;
        }
        default: {
          const s = miniState();
          return clampStep(s) === stepsOf(s).length ? String(minimax(s.tree)) : null;
        }
      }
    }
    const LABELS: Record<Mode, string> = { nim: 'canvasNim', gewinn: 'canvasWin', baum: 'canvasTree', ttt: 'canvasTtt', minimax: 'canvasMini', mensch: 'canvasMensch', ueben: 'canvasQuiz' };
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(LABELS[mode()]));
      const g = mode() === 'nim' ? nimState().game.computerTurn : mode() === 'ttt' ? toMove(tttState().board) !== human() && !isOver(tttState().board) : false;
      ctx.setAction('move', { enabled: g });
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Schritte (Gewinnstellungen, Minimax) ---------------- */
    const stepNow = () => (mode() === 'gewinn' ? winState().shown : clampStep(miniState()));
    const stepMax = () => (mode() === 'gewinn' ? winState().n + 1 : stepsOf(miniState()).length);
    function goTo(k: number): void {
      if (veiled() && k > 0) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      const next = String(Math.max(0, Math.min(stepMax(), k)));
      if (mode() === 'gewinn') ctx.set({ gs: next });
      else ctx.set({ mk: next });
      ctx.announce(message());
    }

    /* ---------------- Spielen ---------------- */
    function playNim(take: number): void {
      const s = nimState().game;
      if (s.over || s.computerTurn || take > s.rest) return;
      const mine = nimReplay(s.n, s.rules, s.takes.join('') + take, s.computerStarts);
      ctx.set({ h: nimAnswer(mine, level(p.st), seed()) });
    }
    function playCell(cell: number): void {
      const s = tttState();
      if (isOver(s.board) || toMove(s.board) !== s.human || s.board[cell] !== '.') return;
      ctx.set({ tb: tttAnswer(place(s.board, cell), s.human, level(p.lv), seed()) });
    }
    /** Neues Spiel; fängt der Rechner an, zieht er sofort. */
    function newGame(): void {
      if (mode() === 'nim') {
        const g = nimReplay(clampInt(p.n, 1, 30, 15), rules(), '', p.fs === 'c');
        ctx.set({ h: nimAnswer(g, level(p.st), seed()) });
      } else if (mode() === 'ttt') ctx.set({ tb: tttAnswer(EMPTY, human(), level(p.lv), seed()) });
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind, arg = ''] = id.split('-');
      if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      } else if (kind === 'take') playNim(Number(arg));
      else if (kind === 'num') ctx.set({ gx: String(p.gx) === arg ? '' : arg });
      else if (kind === 'cell') playCell(Number(arg));
      else if (kind === 'th') ctx.set({ th: TOPICS.find((t) => t === arg) ?? 'zahlen' });
      else if (kind === 'node' && !ctx.locked) {
        const set = readToggled(String(p.tx));
        if (!set.delete(arg)) set.add(arg);
        ctx.set({ tx: [...set].join('.').slice(0, 300) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find((h) => px >= h.r.x && px <= h.r.x + h.r.w && py >= h.r.y && py <= h.r.y + h.r.h)?.id ?? null;
    surface.addTarget({
      contains: (px, py) => hitAt(px, py) !== null,
      pointerDown(ptr) {
        const id = hitAt(ptr.px, ptr.py);
        if (id) tap(id);
        return true;
      },
      pointerMove() {},
      pointerUp() {},
      hover(ptr) {
        surface.setCursor(ptr ? 'pointer' : '');
      },
      wheel: () => false,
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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        blocked = false;
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
          if (any('n', 'm', 'rv', 'fs') && !changed.has('h') && mode() === 'nim') newGame();
          if (any('gn', 'm', 'rv') && !changed.has('gs')) ctx.set({ gs: '0', gx: '' });
          if (any('tn', 'tm') && !changed.has('tx')) ctx.set({ tx: '' });
          if (changed.has('tl') && !changed.has('tx')) ctx.set({ tx: '' });
          if (any('mb', 'md', 'ms') && !changed.has('lb')) ctx.set({ lb: '' });
          if (any('mb', 'md', 'ms', 'lb', 'ab') && !changed.has('mk')) ctx.set({ mk: '0' });
          if (changed.has('ts') && !changed.has('tb') && mode() === 'ttt') newGame();
        }
        if (fresh || any('mode')) {
          ctx.clock.pause();
          clockT = null;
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
        blocked = false;
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'gnext' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          goTo(id === 'first' ? 0 : id === 'last' ? stepMax() : id === 'prev' ? (veiled() ? 0 : stepNow() - 1) : stepNow() >= stepMax() && !veiled() ? 0 : stepNow() + 1);
          refresh();
          return;
        } else if (id === 'again') {
          ctx.set({ sd: String((seed() % 999) + 1) });
          newGame();
        } else if (id === 'move') {
          if (mode() === 'nim') ctx.set({ h: nimAnswer(nimState().game, level(p.st), seed()) });
          else ctx.set({ tb: tttAnswer(tttState().board, human(), level(p.lv), seed()) });
        } else if (id === 'numbers') ctx.set({ ms: (clampInt(p.ms, 1, 999, 1) % 999) + 1, lb: '', mk: '0' });
        else if (id === 'open') ctx.set({ tl: Math.min(6, treeState().levels + 1), tx: '', zu: false });
        else if (id === 'close') ctx.set({ tl: Math.max(0, treeState().levels - 1), tx: '' });
        else if (id === 'rate' && veiled()) blocked = true;
        else if (id === 'rate') {
          const s = treeState();
          ctx.set({ bw: s.stage > s.n ? 0 : s.stage + 1 });
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        ctx.announce(message());
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          if (hasSteps(p)) {
            goTo(1);
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (stepNow() >= stepMax()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= stepSeconds) {
          if (stepNow() >= stepMax()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(stepNow() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (hasSteps(p)) goTo(0);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        revealed = !veiled();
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
        if (m === 'nim') drawNim(v, r, nimState());
        else if (m === 'gewinn') drawWin(v, r, winState());
        else if (m === 'baum') drawTreeScene(v, r, treeState());
        else if (m === 'ttt') drawTtt(v, r, tttState());
        else if (m === 'minimax') drawMini(v, r, miniState());
        else if (m === 'mensch') drawMensch(v, r, menschState());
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
