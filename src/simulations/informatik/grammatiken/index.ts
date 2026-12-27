import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { REGULARS, automatonOf, regularById } from './automata';
import { LANGUAGES, languageById } from './chomsky';
import type { View } from './common';
import { DIAGRAMS, diagramById } from './diagrams';
import { GRAMMARS, grammarById } from './grammars';
import {
  clampInt,
  derive,
  encodeSteps,
  grammarOf,
  isContextFree,
  isWord,
  joinSymbols,
  makeDeriver,
  parseGrammar,
  parseTrees,
  shortestSteps,
  tokenize,
  treeOf,
  wordsUpTo,
  MAX_CODE,
  MAX_STEPS,
  MAX_TARGET,
  type Grammar,
  type Step,
  type Txt,
} from './model';
import { PRESETS } from './presets';
import { counterExample, compile, onePath, parseRegex, runNfa, sampleWords, MAX_PATTERN, MAX_REGEX_WORD, type Ast, type Counter, type Nfa } from './regex';
import { drawChomsky, testText, type ChomskyState } from './scene-chomsky';
import { drawDerive, message, targetPos, type DeriveState } from './scene-derive';
import { drawDiagramView, verdictText, type ReadState } from './scene-diagram';
import { compareText, drawRegexView, goalById, GOALS, type RegexState } from './scene-regex';
import { drawRegular } from './scene-regular';
import { drawQuiz } from './scene-quiz';
import { drawAmbiguity, drawGrowing, type AmbiguityState } from './scene-tree';
import { STRINGS } from './strings';
import { checkTask, makeTask, type GrTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ableiten' | 'baum' | 'diagramm' | 'regulaer' | 'regex' | 'chomsky' | 'ueben';

/** Sekunden je gelesenem Zeichen beim Abspielen. */
const STEP_TIME = 0.8;
const READING = ['diagramm', 'regulaer', 'regex'];
const reading = (v: Record<string, unknown>) => READING.includes(String(v.mode));
const deriving = (v: Record<string, unknown>) => v.mode === 'ableiten' || (v.mode === 'baum' && v.tv === 'wachsen');
const EXPRESSIONS = ['a+a*a', 'a*a+a', 'a+a+a', 'a+a*a+a'];

/**
 * Formale Sprachen und Grammatiken: Ableiten, Ableitungsbaum, Syntaxdiagramm,
 * reguläre Grammatik und Automat, reguläre Ausdrücke, Chomsky-Hierarchie,
 * Aufgaben.
 */
export default defineSimulation({
  id: 'grammatiken',
  animated: true,
  animatedIf: reading,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ableiten', label: L('Ableiten', 'Derive') },
        { value: 'baum', label: L('Ableitungsbaum', 'Derivation tree') },
        { value: 'diagramm', label: L('Syntaxdiagramm', 'Syntax diagram') },
        { value: 'regulaer', label: L('Grammatik und Automat', 'Grammar and automaton') },
        { value: 'regex', label: L('Reguläre Ausdrücke', 'Regular expressions') },
        { value: 'chomsky', label: L('Chomsky-Hierarchie', 'Chomsky hierarchy') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ableiten',
    },
    {
      key: 'gr',
      type: 'choice',
      label: L('Grammatik', 'Grammar'),
      options: [...GRAMMARS.map((g) => ({ value: g.id as string, label: g.title })), { value: 'eigen', label: L('eigene Grammatik', 'your own grammar') }],
      default: 'anbn',
      display: 'menu',
      visibleIf: deriving,
    },
    {
      key: 'eg',
      type: 'text',
      label: L('Eigene Regeln', 'Your rules'),
      default: 'S>aSb|ε',
      maxLength: MAX_CODE,
      placeholder: L('S>aSb|ε;A>a', 'S>aSb|ε;A>a'),
      help: L('Großbuchstaben sind Nichtterminale, S ist der Start, „;“ trennt Regeln, „|“ Alternativen, ε ist das leere Wort.', 'Capital letters are nonterminals, S is the start, “;” separates rules, “|” alternatives, ε is the empty word.'),
      visibleIf: (v) => deriving(v) && v.gr === 'eigen',
    },
    { key: 'z', type: 'text', label: L('Zielwort', 'Target word'), default: '', maxLength: 40, placeholder: L('Vorgabe', 'preset'), visibleIf: deriving },
    { key: 'd', type: 'text', label: L('Ableitung', 'Derivation'), default: '', maxLength: MAX_STEPS * 2, control: false },
    {
      key: 'tv',
      type: 'choice',
      label: L('Baum-Teil', 'Tree part'),
      options: [
        { value: 'wachsen', label: L('Baum wächst mit', 'Tree grows with you') },
        { value: 'zwei', label: L('Mehrdeutigkeit', 'Ambiguity') },
      ],
      default: 'wachsen',
      visibleIf: (v) => v.mode === 'baum',
    },
    { key: 'ex', type: 'choice', label: L('Ausdruck', 'Expression'), options: EXPRESSIONS.map((e) => ({ value: e, label: L(e, e) })), default: 'a+a*a', visibleIf: (v) => v.mode === 'baum' && v.tv === 'zwei' },
    { key: 'va', type: 'number', label: L('Wert von a', 'Value of a'), min: 1, max: 9, step: 1, default: 2, visibleIf: (v) => v.mode === 'baum' && v.tv === 'zwei' },
    { key: 'ti', type: 'number', label: L('Baum Nr.', 'Tree no.'), min: 0, max: 40, step: 1, default: 0, visibleIf: () => false },
    { key: 'dg', type: 'choice', label: L('Diagramm', 'Diagram'), options: DIAGRAMS.map((d) => ({ value: d.id as string, label: d.title })), default: 'name', display: 'menu', visibleIf: (v) => v.mode === 'diagramm' },
    { key: 'rg', type: 'choice', label: L('Sprache', 'Language'), options: REGULARS.map((r) => ({ value: r.id as string, label: r.title })), default: 'endet-ab', display: 'menu', visibleIf: (v) => v.mode === 'regulaer' },
    { key: 'sr', type: 'number', label: L('Regel Nr.', 'Rule no.'), min: -1, max: 13, step: 1, default: -1, visibleIf: () => false },
    { key: 'rx', type: 'text', label: L('Regulärer Ausdruck', 'Regular expression'), default: '(a|b)*abb', maxLength: MAX_PATTERN, visibleIf: (v) => v.mode === 'regex' },
    { key: 'zl', type: 'choice', label: L('Vergleichen mit', 'Compare with'), options: GOALS.map((g) => ({ value: g.id, label: g.title })), default: 'none', display: 'menu', visibleIf: (v) => v.mode === 'regex' },
    { key: 'cl', type: 'choice', label: L('Sprache', 'Language'), options: LANGUAGES.map((l) => ({ value: l.id as string, label: l.title })), default: 'astarbstar', display: 'menu', visibleIf: (v) => v.mode === 'chomsky' },
    { key: 'gv', type: 'number', label: L('Grammatik Nr.', 'Grammar no.'), min: 1, max: 2, step: 1, default: 1, visibleIf: () => false },
    { key: 'w', type: 'text', label: L('Wort', 'Word'), default: 'aabb', maxLength: MAX_REGEX_WORD, placeholder: L('leeres Wort', 'empty word'), visibleIf: (v) => reading(v) || v.mode === 'chomsky' },
    { key: 'k', type: 'number', label: L('Gelesen', 'Read'), min: 0, max: MAX_REGEX_WORD, step: 1, default: 0, visibleIf: () => false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('Nummer, Zahl oder Wort', 'number or word'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'back', label: L('Schritt zurück', 'Undo step'), visibleIf: deriving },
    { id: 'restart', label: L('Neu beginnen', 'Start again'), visibleIf: deriving },
    { id: 'hint', label: L('Hinweis', 'Hint'), visibleIf: deriving },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: deriving },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: reading },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: reading },
    { id: 'next', label: L('Zeichen lesen', 'Read a character'), primary: true, visibleIf: reading },
    { id: 'last', label: L('Ende', 'End'), visibleIf: reading },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ableiten'
      ? L('Zeichen in der Satzform antippen, dann eine Regel. Ziel: das Zielwort.', 'Tap a symbol of the sentential form, then a rule. Goal: the target word.')
      : v.mode === 'baum'
        ? L('Jeder Schritt lässt den Baum wachsen. Die Blätter ergeben das Wort.', 'Every step lets the tree grow. The leaves spell the word.')
        : v.mode === 'diagramm'
          ? L('Folge dem Diagramm von links nach rechts und lies das Wort Zeichen für Zeichen.', 'Follow the diagram from left to right and read the word character by character.')
          : v.mode === 'regulaer'
            ? L('Regel oder Pfeil antippen: Das Gegenstück wird hervorgehoben.', 'Tap a rule or an arrow: the matching one is highlighted.')
            : v.mode === 'regex'
              ? L('Ausdruck eingeben, Wort lesen, mit einer Sprache vergleichen.', 'Enter an expression, read a word, compare with a language.')
              : v.mode === 'chomsky'
                ? L('Sprache antippen: Grammatik, Maschine und Begründung.', 'Tap a language: grammar, machine and reason.')
                : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'count', label: L('Schritte', 'Steps') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tx = (t: Txt) => t[ctx.lang];
    const de = (a: string, b: string) => (ctx.lang === 'de' ? a : b);
    const plain = { tr, lang: ctx.lang } as unknown as View;

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    /* ---------------- Grammatik und Ableitung ---------------- */
    const EMPTY: Grammar = grammarOf(['S>']);
    let grammar: Grammar = EMPTY;
    let error = '';
    let target: string[] = [];
    let words: string[] = [];
    let sel: number | null = null;
    let hint: Step | null = null;

    const ERRORS: Record<string, [string, string]> = {
      empty: ['Gib mindestens eine Regel ein, z. B. S>aSb|ε.', 'Enter at least one rule, e.g. S>aSb|ε.'],
      long: ['Die Grammatik ist zu lang.', 'The grammar is too long.'],
      arrow: ['In Regel {n} fehlt genau ein „>“.', 'Rule {n} needs exactly one “>”.'],
      left: ['In Regel {n} ist die linke Seite falsch.', 'The left side of rule {n} is wrong.'],
      nont: ['In Regel {n} steht links kein Großbuchstabe.', 'The left side of rule {n} has no capital letter.'],
      start: ['Es fehlt eine Regel für das Startsymbol S.', 'A rule for the start symbol S is missing.'],
      symbol: ['In Regel {n} steht ein Zeichen, das nicht erlaubt ist.', 'Rule {n} contains a character that is not allowed.'],
      rules: ['Höchstens 14 Regeln.', 'At most 14 rules.'],
      rhs: ['In Regel {n} ist eine Seite zu lang.', 'One side of rule {n} is too long.'],
    };

    function loadGrammar(): void {
      error = '';
      if (p.gr === 'eigen') {
        const r = parseGrammar(String(p.eg));
        grammar = r.grammar ?? EMPTY;
        if (r.error) error = de(...ERRORS[r.error]!).replace('{n}', String(r.at));
      } else grammar = grammarById(String(p.gr)).grammar(ctx.lang);
      const own = p.gr === 'eigen';
      const def = own ? null : grammarById(String(p.gr));
      const raw = String(p.z).trim();
      const fallback = def ? def.target[ctx.lang] : (wordsUpTo(grammar, 4).at(-1) ?? '');
      target = tokenize(grammar, raw || fallback).slice(0, MAX_TARGET);
      const max = def ? (def.id === 'abc' ? 9 : def.id === 'satz' ? 4 : 6) : 6;
      const goal = joinSymbols(grammar, target);
      words = error ? [] : wordsUpTo(grammar, max).filter((w) => w !== (goal === 'ε' ? '' : goal)).slice(0, 9);
    }

    const derivation = () => derive(grammar, String(p.d));
    function deriveState(): DeriveState {
      const d = derivation();
      const form = d.forms[d.forms.length - 1]!;
      const goalForm = joinSymbols(grammar, target);
      const done = !error && d.steps.length > 0 && isWord(grammar, form) && joinSymbols(grammar, form) === goalForm;
      const reach = error || done ? 'yes' : makeDeriver(grammar, target).can(form);
      const def = p.gr === 'eigen' ? null : grammarById(String(p.gr));
      return {
        g: grammar,
        title: def ? tx(def.title) : de('Eigene Grammatik', 'Your grammar'),
        about: def ? tx(def.about) : de('Deine Regeln. Probiere verschiedene Zielwörter.', 'Your rules. Try different target words.'),
        target,
        d,
        sel: sel !== null && sel < form.length ? sel : null,
        reach,
        done,
        hint,
        words,
        picture: def?.picture ?? 'klemmbrett',
        hidden: ctx.isHidden('res'),
        error,
      };
    }

    function setSteps(steps: Step[]): void {
      sel = null;
      hint = null;
      ctx.set({ d: encodeSteps(steps) });
    }
    function applyRule(rule: number): void {
      const s = deriveState();
      const form = s.d.forms[s.d.forms.length - 1]!;
      const pos = targetPos(grammar, form, s.sel, rule);
      if (s.done || pos < 0 || s.d.steps.length >= MAX_STEPS) return;
      setSteps([...s.d.steps, { rule, pos }]);
      const after = deriveState();
      ctx.announce(`${joinSymbols(grammar, after.d.forms[after.d.forms.length - 1]!)}. ${message(plain, after).text}`);
    }

    /* ---------------- Lesen: Diagramm, Regex, Automat ---------------- */
    let ast: Ast | null = null;
    let nfa: Nfa | null = null;
    let samples: string[] = [];
    let counter: Counter | null = null;
    let regexError: ReturnType<typeof parseRegex>['error'] = null;
    let clockT = 0;

    function loadPattern(): void {
      if (mode() === 'diagramm') {
        ast = diagramById(String(p.dg)).ast;
        regexError = null;
      } else {
        const r = parseRegex(String(p.rx));
        ast = r.ast;
        regexError = r.error;
      }
      nfa = ast ? compile(ast) : null;
      samples = [];
      counter = null;
      if (ast && mode() === 'regex') {
        samples = sampleWords(ast, 8, 7);
        const goal = goalById(String(p.zl));
        if (goal.id !== 'none') counter = counterExample(ast, goal.has, goal.alphabet, 10, goal.extra);
      }
    }
    const readWord = () => [...String(p.w)].slice(0, MAX_REGEX_WORD).join('');
    /** Zeichen, die gelesen werden können (Automaten-Ansicht: Alphabet). */
    function readingWord(): string {
      if (mode() !== 'regulaer') return readWord();
      const a = regularById(String(p.rg)).grammar.t;
      return [...readWord()].filter((c) => a.includes(c)).join('').slice(0, 14);
    }
    const readK = () => clampInt(Number(p.k), 0, readingWord().length);
    function readState(): ReadState | null {
      if (!nfa || mode() === 'regulaer') return null;
      const word = readWord();
      return { word, nfa, run: runNfa(nfa, word), k: readK(), path: onePath(nfa, word), hidden: ctx.isHidden('res') };
    }
    function goTo(k: number): void {
      const next = clampInt(k, 0, readingWord().length);
      if (next !== readK()) ctx.set({ k: next });
      announceStep();
      refresh();
    }
    function announceStep(): void {
      const s = readState();
      if (s) ctx.announce(verdictText(plain, s).text);
      else if (mode() === 'regulaer') ctx.announce(de(`${readK()} Zeichen gelesen.`, `${readK()} characters read.`));
    }

    const automaton = () => {
      const def = regularById(String(p.rg));
      return { def, a: automatonOf(def.grammar, def.at) };
    };

    function regexState(): RegexState {
      return { pattern: String(p.rx), ast, error: regexError, read: readState(), samples, goal: goalById(String(p.zl)), counter, hidden: ctx.isHidden('res') };
    }
    function chomskyState(): ChomskyState {
      const lang = languageById(String(p.cl));
      return { lang, variant: Number(p.gv) - 1, word: readWord(), hidden: ctx.isHidden('res') };
    }

    /* ---------------- Mehrdeutigkeit ---------------- */
    function ambiguity(): AmbiguityState {
      const amb = grammarById('mehrdeutig').grammar(ctx.lang);
      const clear = grammarById('term').grammar(ctx.lang);
      const expr = EXPRESSIONS.includes(String(p.ex)) ? String(p.ex) : 'a+a*a';
      const trees = parseTrees(amb, tokenize(amb, expr), 14);
      return { expr, value: Number(p.va), trees, unique: parseTrees(clear, tokenize(clear, expr), 2)[0] ?? null, first: clampInt(Number(p.ti), 0, 40) % Math.max(1, trees.length), amb, clear, hidden: ctx.isHidden('res') };
    }

    /* ---------------- Üben ---------------- */
    let task: GrTask = makeTask(1);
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
    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('sym')) sel = sel === num ? null : num;
      else if (id.startsWith('rule')) applyRule(num);
      else if (id.startsWith('rrule')) {
        ctx.clock.pause();
        ctx.set({ sr: Number(p.sr) === num ? -1 : num });
      } else if (id.startsWith('edge') || id.startsWith('node')) {
        const { a } = automaton();
        const [from, to] = id.slice(4).split('-').map(Number) as [number, number | undefined];
        const match = (x: (typeof a.arrows)[number]) => (to === undefined || Number.isNaN(to) ? x.from === from : x.from === from && x.to === to && x.sym >= 0);
        const all = a.arrows.map((x, i) => (match(x) ? i : -1)).filter((i) => i >= 0);
        if (all.length) {
          const at = all.indexOf(Number(p.sr));
          ctx.set({ sr: all[(at + 1) % all.length]! });
        }
      } else if (id.startsWith('word')) {
        ctx.set({ z: id.slice(4) || 'ε', d: '' });
        sel = null;
        hint = null;
        loadGrammar();
      } else if (id.startsWith('ex')) {
        ctx.clock.pause();
        ctx.set({ w: id.slice(2), k: 0 });
      } else if (id.startsWith('pos')) {
        ctx.clock.pause();
        goTo(num);
      } else if (id === 'nexttree') {
        const n = ambiguity().trees.length;
        ctx.set({ ti: (Number(p.ti) + 2) % Math.max(1, n) });
      } else if (id.startsWith('lang')) ctx.set({ cl: id.slice(4), gv: 1, w: languageById(id.slice(4)).samples[0] ?? '' });
      else if (id === 'variant') ctx.set({ gv: Number(p.gv) === 1 ? 2 : 1 });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
      const set = (info: string | null, res: string | null, count: string | null) => {
        ctx.readout('info', info);
        ctx.readout('res', res);
        ctx.readout('count', count);
      };
      if (m === 'ueben') return set(tr('qScore', { k: score.right, n: score.total, s: score.streak }), null, null);
      if (m === 'baum' && p.tv === 'zwei') {
        const a = ambiguity();
        // Verdeckt: Die Zahl der Bäume wäre schon die Antwort
        return set(a.hidden ? a.expr : de(`${a.expr}: ${a.trees.length} Bäume`, `${a.expr}: ${a.trees.length} trees`), de(a.trees.length > 1 ? 'mehrdeutig' : 'ein Baum', a.trees.length > 1 ? 'ambiguous' : 'one tree'), null);
      }
      if (m === 'ableiten' || m === 'baum') {
        const s = deriveState();
        const msg = error || message(plain, s).text;
        return set(msg, s.done ? de('abgeleitet', 'derived') : de('noch nicht', 'not yet'), String(s.d.steps.length));
      }
      if (m === 'diagramm') {
        const s = readState()!;
        return set(verdictText(plain, s).text, s.run.accepted ? de('akzeptiert', 'accepted') : de('nicht akzeptiert', 'not accepted'), String(s.k));
      }
      if (m === 'regex') {
        const s = regexState();
        if (!s.read) return set(s.error?.msg[ctx.lang] ?? '', null, null);
        const cmp = s.goal.id === 'none' ? '' : ` ${compareText(plain, s).text}`;
        return set(`${verdictText(plain, s.read).text}${cmp}`, s.read.run.accepted ? de('passt', 'matches') : de('passt nicht', 'no match'), String(s.read.k));
      }
      if (m === 'regulaer') {
        const { def } = automaton();
        const w = readingWord();
        return set(de(`${def.title.de}: ${readK()} von ${w.length} Zeichen`, `${def.title.en}: ${readK()} of ${w.length} characters`), def.has(w) ? de('gehört dazu', 'is in the language') : de('gehört nicht dazu', 'not in the language'), String(readK()));
      }
      const c = chomskyState();
      set(testText(plain, c).text, c.lang.has ? (c.lang.has(c.word) ? de('in der Sprache', 'in the language') : de('nicht in der Sprache', 'not in the language')) : null, null);
    }
    function refresh(): void {
      const m = mode();
      const key = { ableiten: 'canvasDerive', baum: 'canvasTree', diagramm: 'canvasDiagram', regulaer: 'canvasRegular', regex: 'canvasRegex', chomsky: 'canvasChomsky', ueben: 'canvasQuiz' }[m];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
      if (deriving(p)) {
        const s = deriveState();
        const locked = ctx.isHidden('res') || !!error;
        ctx.setAction('back', { enabled: s.d.steps.length > 0 });
        ctx.setAction('restart', { enabled: s.d.steps.length > 0 });
        ctx.setAction('hint', { enabled: !locked && !s.done });
        ctx.setAction('solve', { enabled: !locked && !s.done });
      }
      if (reading(p)) {
        const n = readingWord().length;
        const k = readK();
        const off = !(mode() === 'regulaer' || nfa);
        ctx.setAction('first', { enabled: !off && k > 0 });
        ctx.setAction('prev', { enabled: !off && k > 0 });
        ctx.setAction('next', { enabled: !off && k < n });
        ctx.setAction('last', { enabled: !off && k < n });
      }
      updateReadouts();
      ctx.requestRender();
    }

    loadGrammar();
    loadPattern();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('gr', 'eg')) ctx.set({ d: '', z: '' });
          if (changed.has('mode') && reading(p)) ctx.set({ w: defaultWord(), k: 0 });
          if (changed.has('mode') && p.mode === 'chomsky') ctx.set({ w: languageById(String(p.cl)).samples[0] ?? '' });
          if (changed.has('dg')) ctx.set({ w: diagramById(String(p.dg)).good[0]!, k: 0 });
          if (changed.has('rg')) ctx.set({ w: regularById(String(p.rg)).samples[0]!, k: 0, sr: -1 });
          if (changed.has('cl')) ctx.set({ w: languageById(String(p.cl)).samples[0] ?? '', gv: 1 });
          if (changed.has('rx')) ctx.set({ k: 0 });
          if (changed.has('w')) ctx.set({ k: 0 });
          if (changed.has('ex')) ctx.set({ ti: 0 });
        }
        if (fresh || any('mode', 'gr', 'eg', 'z')) {
          sel = null;
          hint = null;
          loadGrammar();
        }
        if (changed.has('d')) hint = null;
        if (fresh || any('mode', 'dg', 'rx', 'zl')) loadPattern();
        if (fresh || any('mode', 'w', 'dg', 'rg', 'rx')) {
          clockT = 0;
          ctx.clock.pause();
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
        if (id === 'back') setSteps(derivation().steps.slice(0, -1));
        else if (id === 'restart') setSteps([]);
        else if (id === 'hint' || id === 'solve') {
          if (ctx.isHidden('res') || error) return;
          const d = derivation();
          const rest = shortestSteps(grammar, d.forms[d.forms.length - 1]!, target);
          const fromStart = rest ? null : shortestSteps(grammar, [grammar.start], target);
          if (id === 'solve') {
            if (rest) setSteps([...d.steps, ...rest]);
            else if (fromStart) setSteps(fromStart);
            else ctx.announce(de('Keine Ableitung gefunden.', 'No derivation found.'));
          } else {
            hint = rest?.[0] ?? null;
            const s = deriveState();
            ctx.announce(hint ? message(plain, s).text : de('Gehe zuerst einen Schritt zurück.', 'Go one step back first.'));
          }
        } else if (id === 'first') {
          ctx.clock.pause();
          return goTo(0);
        } else if (id === 'prev') {
          ctx.clock.pause();
          return goTo(readK() - 1);
        } else if (id === 'next') {
          ctx.clock.pause();
          return goTo(readK() + 1);
        } else if (id === 'last') {
          ctx.clock.pause();
          return goTo(readingWord().length);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!reading(p)) return ctx.clock.pause();
        const n = readingWord().length;
        if (!n || (mode() !== 'regulaer' && !nfa)) return ctx.clock.pause();
        // Am Ende gedrückt: noch einmal von vorn
        if (readK() >= n && clockT === 0) ctx.set({ k: 0 });
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME) return;
        clockT -= STEP_TIME;
        ctx.set({ k: readK() + 1 });
        if (readK() >= n) {
          clockT = 0;
          ctx.clock.pause();
          announceStep();
        }
        refresh();
      },
      resetTime() {
        clockT = 0;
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
          still: true,
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'ableiten') drawDerive(v, r, deriveState());
        else if (m === 'baum') {
          if (p.tv === 'zwei') drawAmbiguity(v, r, ambiguity());
          else {
            const s = deriveState();
            if (isContextFree(grammar)) drawGrowing(v, r, s, treeOf(grammar, s.d.steps));
            else drawDerive(v, r, { ...s, about: de('Links stehen mehrere Zeichen: Hier gibt es keinen Ableitungsbaum.', 'Several symbols on the left: there is no derivation tree here.') });
          }
        } else if (m === 'diagramm') drawDiagramView(v, r, diagramById(String(p.dg)), readState()!);
        else if (m === 'regulaer') {
          const { def, a } = automaton();
          drawRegular(v, r, { def, a, rule: Number(p.sr), word: readingWord(), k: readK(), hidden: ctx.isHidden('res') });
        } else if (m === 'regex') drawRegexView(v, r, regexState());
        else if (m === 'chomsky') drawChomsky(v, r, chomskyState());
        else drawQuiz(v, r, { task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };

    function defaultWord(): string {
      if (mode() === 'diagramm') return diagramById(String(p.dg)).good[0]!;
      if (mode() === 'regulaer') return regularById(String(p.rg)).samples[0]!;
      return 'aabb';
    }
  },
});

