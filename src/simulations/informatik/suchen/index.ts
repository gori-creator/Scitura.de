import { defineSimulation, Surface, TapTarget, type Rect } from '../../../sim-core';
import { StepPlayer, STEP_SPEEDS } from '../../../sim-core/info';
import type { View } from './common';
import { PRESETS } from './presets';
import { cardsDone, cardsMessage, drawCards, type CardsState } from './scene-cards';
import { drawCost, roundPick, type CostState } from './scene-cost';
import { drawGuess, firstTip, guessMessage, numberAt, type GuessState } from './scene-guess';
import { drawQuiz } from './scene-quiz';
import { drawSteps, type StepsState } from './scene-steps';
import { drawWorth, worthMessage, type WorthState } from './scene-worth';
import { STRINGS } from './strings';
import { checkTask, makeTask, type SearchTask } from './tasks';
import { IMAGES } from './tiles';
import {
  answerFor,
  applyGuess,
  clampInt,
  makeDeck,
  makeList,
  maxBinary,
  MAX_COST_N,
  MAX_LIST,
  middleOf,
  newGame,
  remaining,
  runSearch,
  secretOf,
  solved,
  targetFor,
  type Algo,
  type GuessAnswer,
  type SearchRun,
  type SearchState,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'raten' | 'karten' | 'schritt' | 'messen' | 'lohnt' | 'ueben';

/**
 * Linear Search und Binary Search: Zahlen raten, Karten aufdecken, beide Verfahren
 * Schritt für Schritt, Vergleiche messen, Nutzen des Sortierens und Aufgaben.
 */
export default defineSimulation({
  id: 'suchen',
  animated: true,
  animatedIf: (v) => v.mode === 'schritt',
  layout: { aspect: 1.62, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'raten', label: L('Zahlen raten', 'Guess the number') },
        { value: 'karten', label: L('Karten aufdecken', 'Turn over cards') },
        { value: 'schritt', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'messen', label: L('Vergleiche messen', 'Measure comparisons') },
        { value: 'lohnt', label: L('Lohnt sich Sortieren?', 'Is sorting worth it?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schritt',
    },
    {
      key: 'rw',
      type: 'choice',
      label: L('Wer rät?', 'Who guesses?'),
      options: [
        { value: 'du', label: L('Du', 'You') },
        { value: 'comp', label: L('Der Computer', 'The computer') },
      ],
      default: 'du',
      visibleIf: (v) => v.mode === 'raten',
    },
    {
      key: 'rn',
      type: 'choice',
      label: L('Zahlen von 1 bis', 'Numbers from 1 to'),
      options: ['15', '31', '100', '1000'].map((value) => ({ value, label: L(value, value) })),
      default: '100',
      visibleIf: (v) => v.mode === 'raten',
    },
    {
      key: 'alg',
      type: 'choice',
      label: L('Verfahren', 'Algorithm'),
      options: [
        { value: 'linear', label: L('Linear Search', 'Linear Search') },
        { value: 'binary', label: L('Binary Search', 'Binary Search') },
      ],
      default: 'binary',
      visibleIf: (v) => v.mode === 'schritt',
    },
    {
      key: 'so',
      type: 'boolean',
      label: L('Sortiert', 'Sorted'),
      default: true,
      help: (v) => (v.mode === 'schritt' && v.alg === 'binary' && v.so === false ? L('Probiere aus, was Binary Search bei einer unsortierten Liste macht.', 'Try what Binary Search does with an unsorted list.') : null),
      visibleIf: (v) => v.mode === 'schritt' || v.mode === 'karten',
    },
    {
      key: 'cn',
      type: 'number',
      label: L('Zahl der Karten', 'Number of cards'),
      min: 3,
      max: MAX_LIST,
      step: 1,
      default: 15,
      visibleIf: (v) => v.mode === 'karten',
    },
    {
      key: 'da',
      type: 'choice',
      label: L('Auf den Karten stehen', 'The cards show'),
      options: [
        { value: 'zahlen', label: L('Zahlen', 'Numbers') },
        { value: 'tiere', label: L('Tiernamen', 'Animal names') },
      ],
      default: 'zahlen',
      visibleIf: (v) => v.mode === 'karten',
    },
    {
      key: 'hl',
      type: 'boolean',
      label: L('Unmögliche Karten durchstreichen', 'Cross out impossible cards'),
      default: true,
      visibleIf: (v) => v.mode === 'karten' && v.so === true,
    },
    {
      key: 'zf',
      type: 'boolean',
      label: L('Die Karte kann auch fehlen', 'The card may be missing'),
      default: false,
      visibleIf: (v) => v.mode === 'karten',
    },
    {
      key: 'cv',
      type: 'choice',
      label: L('Diagramm', 'Chart'),
      options: [
        { value: 'n', label: L('über n', 'against n') },
        { value: 'platz', label: L('je Platz', 'per position') },
      ],
      default: 'n',
      visibleIf: (v) => v.mode === 'messen',
    },
    {
      key: 'n',
      type: 'number',
      label: L('Zahl der Elemente n', 'Number of elements n'),
      min: 1,
      max: MAX_LIST,
      step: 1,
      default: 15,
      visibleIf: (v) => v.mode === 'schritt' || (v.mode === 'messen' && v.cv === 'platz'),
    },
    {
      key: 'tp',
      type: 'number',
      label: L('Gesucht wird das Element auf Platz', 'Search for the element at position'),
      min: 0,
      max: MAX_LIST - 1,
      step: 1,
      default: 10,
      help: L('Oder ein Element in der Liste antippen.', 'Or tap an element in the list.'),
      visibleIf: (v) => v.mode === 'schritt',
    },
    {
      key: 'ms',
      type: 'boolean',
      label: L('Eine Zahl suchen, die fehlt', 'Search for a number that is missing'),
      default: false,
      help: L('Dann ist x um 1 größer als das gewählte Element.', 'Then x is 1 more than the chosen element.'),
      visibleIf: (v) => v.mode === 'schritt',
    },
    {
      key: 'sd',
      type: 'number',
      label: L('Zufall Nr.', 'Random no.'),
      min: 1,
      max: 99,
      step: 1,
      default: 1,
      help: L('Gleiche Nummer, gleiche Zahlen.', 'Same number, same values.'),
      visibleIf: (v) => v.mode === 'schritt' || v.mode === 'karten' || (v.mode === 'raten' && v.rw === 'du'),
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
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'schritt',
    },
    {
      key: 'mx',
      type: 'choice',
      label: L('n-Achse bis', 'n axis up to'),
      options: [
        { value: '100', label: L('100', '100') },
        { value: '1000', label: L('1000', '1000') },
        { value: '1000000', label: L('1 Million', '1 million') },
      ],
      default: '100',
      visibleIf: (v) => v.mode === 'messen' && v.cv === 'n',
    },
    {
      key: 'nk',
      type: 'number',
      label: L('Zahl der Elemente n', 'Number of elements n'),
      min: 1,
      max: MAX_COST_N,
      step: 1,
      default: 64,
      help: L('Zahl eintippen oder auf das Diagramm tippen.', 'Type a number or tap the chart.'),
      visibleIf: (v) => v.mode === 'messen' && v.cv === 'n',
    },
    {
      key: 'yz',
      type: 'boolean',
      label: L('Binary Search vergrößern', 'Zoom in on Binary Search'),
      default: false,
      visibleIf: (v) => v.mode === 'messen' && v.cv === 'n',
    },
    {
      key: 'nl',
      type: 'choice',
      label: L('Zahl der Elemente n', 'Number of elements n'),
      options: [
        { value: '10', label: L('10', '10') },
        { value: '100', label: L('100', '100') },
        { value: '1000', label: L('1000', '1000') },
        { value: '10000', label: L('10 000', '10 000') },
        { value: '100000', label: L('100 000', '100 000') },
      ],
      default: '1000',
      display: 'menu',
      visibleIf: (v) => v.mode === 'lohnt',
    },
    {
      key: 'sv',
      type: 'choice',
      label: L('Sortiert wird mit', 'Sorted with'),
      options: [
        { value: 'merge', label: L('Merge Sort', 'Merge Sort') },
        { value: 'selection', label: L('Selection Sort', 'Selection Sort') },
      ],
      default: 'merge',
      visibleIf: (v) => v.mode === 'lohnt',
    },
    {
      key: 'k',
      type: 'number',
      label: L('Zahl der Suchen k', 'Number of searches k'),
      min: 1,
      max: 2000,
      step: 1,
      default: 30,
      help: L('Oder auf das Diagramm tippen.', 'Or tap the chart.'),
      visibleIf: (v) => v.mode === 'lohnt',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'guess', label: L('Raten', 'Guess'), primary: true, visibleIf: (v) => v.mode === 'raten' && v.rw === 'du' },
    { id: 'half', label: L('Mitte nehmen', 'Take the middle'), visibleIf: (v) => v.mode === 'raten' && v.rw === 'du' },
    { id: 'gnew', label: L('Neue Zahl', 'New number'), visibleIf: (v) => v.mode === 'raten' },
    { id: 'cagain', label: L('Karten umdrehen', 'Turn cards back'), visibleIf: (v) => v.mode === 'karten' },
    { id: 'cnew', label: L('Neue Karten', 'New cards'), primary: true, visibleIf: (v) => v.mode === 'karten' },
    { id: 'first', label: L('⏮ Anfang', '⏮ Start'), visibleIf: (v) => v.mode === 'schritt' },
    { id: 'prev', label: L('◀ Zurück', '◀ Back'), visibleIf: (v) => v.mode === 'schritt' },
    { id: 'next', label: L('Vor ▶', 'Next ▶'), primary: true, visibleIf: (v) => v.mode === 'schritt' },
    { id: 'last', label: L('Ende ⏭', 'End ⏭'), visibleIf: (v) => v.mode === 'schritt' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) => {
    switch (v.mode) {
      case 'raten':
        return v.rw === 'comp'
          ? L('Merke dir eine Zahl und antworte dem Computer. Nach wie vielen Tipps hat er sie?', 'Remember a number and answer the computer. How many guesses does it need?')
          : L('Errate die Zahl mit möglichst wenigen Tipps. Welcher Tipp schließt immer am meisten aus?', 'Guess the number with as few guesses as possible. Which guess always rules out the most?');
      case 'karten':
        return L('Tippe Karten an, um sie aufzudecken. Schalte „Sortiert“ aus und vergleiche, wie viele du dann brauchst.', 'Tap cards to turn them over. Switch off "Sorted" and compare how many you need then.');
      case 'schritt':
        return L(
          'Mit „Vor“ und „Zurück“ gehst du Schritt für Schritt, „Abspielen“ läuft von allein. Tippe ein Element an, um danach zu suchen.',
          '"Next" and "Back" move step by step, "Play" runs on its own. Tap an element to search for it.',
        );
      case 'messen':
        return L('Verdopple n und achte auf beide Zahlen. Gezählt wird ein Vergleich je angesehenem Element.', 'Double n and watch both numbers. One comparison is counted per element checked.');
      case 'lohnt':
        return L('Ab welcher Zahl von Suchen liegt die gestrichelte Linie unter der durchgezogenen?', 'From how many searches is the dashed line below the solid one?');
      default:
        return L('Antwort antippen oder Nummer bzw. Zahl eingeben, dann „Prüfen“.', 'Tap an answer or enter its number or the figure, then "Check".');
    }
  },
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'cmp', label: L('Vergleiche', 'Comparisons'), spoiler: true },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 470);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Stelle des letzten Antippens (für Zahlenstrahl und Diagrammachsen). */
    let lastX = 0;

    const guess: GuessState = { role: 'du', game: newGame(100), tip: 20, line: { x: 0, w: 1 }, hidden: false };
    let secret = 1;
    const cards: CardsState = { deck: makeDeck({ n: 15, seed: 1, sorted: true, animals: false, mayMiss: false, lang: ctx.lang }), open: [], gaveUp: false, help: true, mayMiss: false };
    let run: SearchRun = runSearch('binary', [1], 1);
    const player = new StepPlayer<SearchState>(run.steps);
    const cost: CostState = { chart: 'n', xmax: 100, n: 64, zoom: false, hidden: false, axis: null };
    const worth: WorthState = { sort: 'merge', n: 1000, k: 30, hidden: false, axis: null };
    let task: SearchTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const algo = (): Algo => (p.alg === 'linear' ? 'linear' : 'binary');

    /* ---------------- Aufbauen ---------------- */
    function newGuess(): void {
      const max = clampInt(Number(p.rn), 15, 1000);
      guess.role = p.rw === 'comp' ? 'comp' : 'du';
      guess.game = newGame(max);
      secret = secretOf(max, p.sd);
      guess.tip = guess.role === 'comp' ? middleOf(guess.game) : firstTip(max);
    }
    function newDeck(): void {
      cards.deck = makeDeck({ n: p.cn, seed: p.sd, sorted: p.so, animals: p.da === 'tiere', mayMiss: p.zf, lang: ctx.lang });
      cards.open = [];
      cards.gaveUp = false;
    }
    function newRun(): void {
      const list = makeList(p.so, p.n, p.sd);
      run = runSearch(algo(), list, targetFor(list, p.tp, p.ms));
      player.load(run.steps);
      ctx.clock.pause();
    }

    /* ---------------- Aktionen ---------------- */
    const say = () => ctx.announce(guessMessage({ tr, fmt: ctx.fmt }, guess).text);
    function setTip(x: number): void {
      guess.tip = clampInt(x, 1, guess.game.max);
      ctx.announce(ctx.fmt.num(guess.tip, 0));
    }
    function doGuess(): void {
      if (guess.role !== 'du' || solved(guess.game)) return;
      guess.game = applyGuess(guess.game, guess.tip, answerFor(secret, guess.tip));
      say();
    }
    function doAnswer(a: GuessAnswer): void {
      if (guess.role !== 'comp' || solved(guess.game) || guess.game.lo > guess.game.hi) return;
      guess.game = applyGuess(guess.game, guess.tip, a);
      if (guess.game.lo <= guess.game.hi) guess.tip = middleOf(guess.game);
      say();
    }
    function openCard(i: number): void {
      if (cardsDone(cards) || cards.open.includes(i) || i < 0 || i >= cards.deck.labels.length) return;
      cards.open = [...cards.open, i];
      ctx.announce(cardsMessage({ tr }, cards).text);
    }
    function noteStep(): void {
      if (!ctx.clock.playing || STEP_SPEEDS[Number(p.sp) || 0]! <= 2) ctx.announce(player.describe(ctx.lang));
    }
    function runCheck(): void {
      const already = verdict === 'ok';
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid' || already) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }
    function tap(id: string): void {
      if (id === 'line') setTip(numberAt(guess.line, guess.game.max, lastX));
      else if (id === 'go') doGuess();
      else if (id.startsWith('tip')) setTip(guess.tip + Number(id.slice(3)));
      else if (id.startsWith('ans-')) doAnswer(id.slice(4) as GuessAnswer);
      else if (id.startsWith('card')) openCard(Number(id.slice(4)));
      else if (id === 'absent') {
        cards.gaveUp = true;
        ctx.announce(cardsMessage({ tr }, cards).text);
      } else if (id.startsWith('el')) ctx.set({ tp: Number(id.slice(2)), ms: false });
      else if (id.startsWith('opt')) {
        if (verdict !== 'ok') ctx.set({ qa: id.slice(3) });
      } else if (id === 'axis') {
        const a = mode() === 'lohnt' ? worth.axis : cost.axis;
        if (!a) return;
        const x = ((lastX - a.x) / a.w) * a.max;
        if (mode() === 'lohnt') ctx.set({ k: clampInt(x, 1, 2000) });
        else ctx.set({ nk: roundPick(x, a.max) });
      }
      refresh();
    }

    /* ---------------- Anzeige ---------------- */
    function syncCharts(): void {
      cost.chart = p.cv === 'platz' ? 'platz' : 'n';
      cost.xmax = clampInt(Number(p.mx), 100, MAX_COST_N);
      cost.n = cost.chart === 'platz' ? p.n : Math.min(cost.xmax, p.nk);
      cost.zoom = p.yz;
      worth.sort = p.sv === 'selection' ? 'selection' : 'merge';
      worth.n = clampInt(Number(p.nl), 10, 100000);
      worth.k = p.k;
      cards.help = p.hl;
      cards.mayMiss = p.zf;
    }
    function updateReadouts(): void {
      const m = mode();
      let info = '';
      let cmp: string | null = null;
      let res: string | null = null;
      if (m === 'raten') {
        const k = guess.game.tries.length;
        info = tr(k === 1 ? 'rdGuess1' : 'rdGuess', { k, n: ctx.fmt.num(remaining(guess.game), 0) });
        ctx.setAction('guess', { enabled: !solved(guess.game) });
        ctx.setAction('half', { enabled: !solved(guess.game) });
        // Höchstzahl als Ergebnis: Nur so gibt es im Aufgabenlink den Knopf „Aufdecken“
        res = `${tr('gBest')} ${maxBinary(guess.game.max)}`;
      } else if (m === 'karten') info = tr('rdCards', { k: cards.open.length });
      else if (m === 'schritt') {
        info = tr('rdStep', { k: player.index + 1, n: player.length });
        cmp = String(player.step.counters.comparisons ?? 0);
        const r = player.step.state.result;
        if (r === 'found') res = tr('rdResultFound', { i: run.result });
        else if (r === 'missing') res = tr('rdResultMissing');
        else if (r === 'wrong') res = tr('rdResultWrong', { i: run.list.indexOf(run.x) });
      } else if (m === 'messen') res = tr('rdCost', { n: ctx.fmt.num(cost.n, 0), l: ctx.fmt.num(cost.n, 0), b: maxBinary(cost.n) });
      else if (m === 'lohnt') res = worthMessage({ tr, fmt: ctx.fmt }, worth);
      else info = tr('rdScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info || null);
      ctx.readout('cmp', cmp);
      ctx.readout('res', res);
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
        compact: surface.width < 560,
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    new TapTarget(surface, {
      hit: (px, py) => {
        lastX = px;
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r, id } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return id;
        }
        return null;
      },
      onTap: tap,
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (fresh || any('rw', 'rn', 'sd')) newGuess();
        if (fresh || any('cn', 'so', 'da', 'zf', 'sd')) newDeck();
        if (fresh || any('alg', 'so', 'n', 'tp', 'ms', 'sd')) newRun();
        if (any('mode')) ctx.clock.pause();
        if (fresh || any('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        } else if (any('qa')) verdict = null;
        syncCharts();
        const label = { raten: 'canvasGuess', karten: 'canvasCards', schritt: 'canvasSteps', messen: 'canvasCost', lohnt: 'canvasWorth', ueben: 'canvasQuiz' }[mode()];
        surface.canvas.setAttribute('aria-label', ctx.t(label));
        updateReadouts();
      },
      action(id) {
        if (id === 'guess') doGuess();
        else if (id === 'half') {
          if (!solved(guess.game)) setTip(middleOf(guess.game));
        } else if (id === 'gnew') {
          if (p.rw === 'comp') newGuess();
          else {
            ctx.set({ sd: (p.sd % 99) + 1 });
            return;
          }
        } else if (id === 'cagain') {
          cards.open = [];
          cards.gaveUp = false;
        } else if (id === 'cnew') {
          ctx.set({ sd: (p.sd % 99) + 1 });
          return;
        } else if (id === 'first') {
          if (player.first()) noteStep();
        } else if (id === 'last') {
          if (player.last()) noteStep();
        } else if (id === 'next') {
          if (player.next()) noteStep();
        } else if (id === 'prev') {
          if (player.prev()) noteStep();
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'schritt') {
          ctx.clock.pause();
          return;
        }
        if (player.atEnd) player.first();
        if (player.advance(Math.min(dt, 0.1), STEP_SPEEDS[clampInt(Number(p.sp), 0, 3)]!) > 0) noteStep();
        if (player.atEnd) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        player.first();
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        const v = viewFor();
        hits = [];
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        switch (mode()) {
          case 'raten':
            guess.hidden = ctx.isHidden('res');
            drawGuess(v, r, guess);
            break;
          case 'karten':
            drawCards(v, r, cards);
            break;
          case 'schritt': {
            const s: StepsState = { run, player, sorted: p.so, hidden: ctx.isHidden('cmp') };
            drawSteps(v, r, s);
            break;
          }
          case 'messen':
            cost.hidden = ctx.isHidden('res');
            drawCost(v, r, cost);
            break;
          case 'lohnt':
            worth.hidden = ctx.isHidden('res');
            drawWorth(v, r, worth);
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
            break;
        }
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${h.label}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
