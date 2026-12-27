import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TapTarget, TaskSheet, type KeyTarget, type Rect } from '../../../sim-core';
import { drawCards, splitLayout, type Card } from './cards';
import { binomialCoefficient, experimentRun, deviationCurve, parsePath, pathIndex, pathText, nthPath, randomPath, rangeBins, rangeProbability, rights, countsOfRun, maxDeviation, binomialPmf, SCENARIOS, type RangeType, type ScenarioId } from './model';
import { holdFormulas } from './notation';
import { createBoard } from './scene-board';
import { drawLife, lifeCards, LIFE, type LifeState } from './scene-life';
import { drawFigure } from './scene-quiz';
import { drawRange, eventText, rangeCards, type RangeState } from './scene-range';
import { drawTest, testCards, type TestState } from './scene-test';
import { cellCount, drawTri, triCards, type TriState } from './scene-tri';
import { drawWay, wayCards, type WayState } from './scene-way';
import { SIM_STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { percent, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'board' | 'way' | 'tri' | 'range' | 'test' | 'life' | 'quiz';
type Values = Record<string, unknown>;
const inModes =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Brett mit fallenden Kugeln: „board“ und die alte Aufgabenreihe. */
const onBoard = (v: Values) => v.mode === 'board' || (v.mode === 'quiz' && v.nv === '0');
const ALL_BALLS: Mode[] = ['board', 'way', 'range', 'test'];

/**
 * Galtonbrett: Kugeln prallen an n Nagelreihen mit Wahrscheinlichkeit p nach
 * rechts ab, die Anzahl der Rechts-Sprünge bestimmt das Fach – so entsteht
 * B(n; p). Ansichten: Brett, ein Weg, Pascal’sches Dreieck, Bereiche, Versuch
 * gegen Theorie, Alltagsbeispiele und Üben.
 */
export default defineSimulation({
  id: 'galtonbrett',
  animated: true,
  animatedIf: (v) => v.mode !== 'quiz' || v.nv === '0',
  layout: { aspect: 1.25, aspectNarrow: 0.56 },
  groups: [
    { id: 'theory', label: L('Theorie einblenden', 'Show theory') },
    { id: 'anim', label: L('Automatisch', 'Automatic') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'board', label: L('Kugeln fallen lassen', 'Dropping balls') },
        { value: 'way', label: L('Ein Weg', 'One path') },
        { value: 'tri', label: L('Pascal’sches Dreieck bauen', 'Build Pascal’s triangle') },
        { value: 'range', label: L('Bereich: mehrere Fächer', 'Range: several bins') },
        { value: 'test', label: L('Versuch gegen Theorie', 'Experiment vs theory') },
        { value: 'life', label: L('Im Alltag', 'Everyday life') },
        { value: 'quiz', label: L('Üben: Wege und Wahrscheinlichkeiten', 'Practice: paths and probabilities') },
      ],
      default: 'board',
      display: 'menu',
    },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '0', label: L('Wege und Fächer', 'Paths and bins') },
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '0',
      visibleIf: inModes('quiz'),
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('z. B. 6 oder 37,5', 'e.g. 6 or 37.5'), visibleIf: inModes('quiz') },
    { key: 'sc', type: 'choice', label: L('Beispiel', 'Example'), options: [
      { value: 'coin', label: L('Münzwürfe', 'Coin tosses') },
      { value: 'test', label: L('Test raten', 'Guessing a test') },
      { value: 'throw', label: L('Freiwürfe', 'Free throws') },
    ], default: 'coin', visibleIf: inModes('life') },
    { key: 'lk', type: 'number', label: L('Gefragte Trefferzahl k', 'Number of hits k'), min: 0, max: 10, step: 1, default: 6, visibleIf: inModes('life') },
    { key: 'n', type: 'number', label: L('Anzahl der Nagelreihen n', 'Number of rows n'), min: 1, max: 16, step: 1, default: 8, visibleIf: inModes(...ALL_BALLS) },
    { key: 'p', type: 'number', label: L('Wahrscheinlichkeit für „rechts“ p', 'Probability of “right” p'), min: 0.05, max: 0.95, step: 0.05, default: 0.5, visibleIf: inModes(...ALL_BALLS) },
    { key: 'lr', type: 'text', label: L('Weg (R und L)', 'Path (R and L)'), default: 'RLRRLRLR', maxLength: 16, placeholder: L('z. B. RLRR', 'e.g. RLRR'), visibleIf: inModes('way') },
    { key: 'st', type: 'number', label: L('Gegangene Schritte', 'Steps taken'), min: 0, max: 16, step: 1, default: 16, visibleIf: inModes('way') },
    { key: 'wa', type: 'boolean', label: L('Alle Wege zum selben Fach zeigen', 'Show all paths to the same bin'), default: false, visibleIf: inModes('way') },
    { key: 'zn', type: 'number', label: L('Zeilen bis n =', 'Rows up to n ='), min: 1, max: 12, step: 1, default: 6, visibleIf: inModes('tri') },
    { key: 'zz', type: 'number', label: L('Gewählte Zeile', 'Selected row'), min: 0, max: 12, step: 1, default: 6, visibleIf: inModes('tri') },
    { key: 'zk', type: 'number', label: L('Gewählter Platz k', 'Selected place k'), min: 0, max: 12, step: 1, default: 2, visibleIf: inModes('tri') },
    { key: 'rt', type: 'choice', label: L('Ereignis', 'Event'), options: [
      { value: 'le', label: L('höchstens a', 'at most a') },
      { value: 'ge', label: L('mindestens a', 'at least a') },
      { value: 'between', label: L('von a bis b', 'from a to b') },
      { value: 's1', label: L('μ ± σ', 'μ ± σ') },
      { value: 's2', label: L('μ ± 2σ', 'μ ± 2σ') },
    ], default: 'le', display: 'menu', visibleIf: inModes('range') },
    { key: 'a', type: 'number', label: L('Grenze a', 'Limit a'), min: 0, max: 16, step: 1, default: 3, visibleIf: (v) => v.mode === 'range' && ['le', 'ge', 'between'].includes(v.rt as string) },
    { key: 'b', type: 'number', label: L('Grenze b', 'Limit b'), min: 0, max: 16, step: 1, default: 5, visibleIf: (v) => v.mode === 'range' && v.rt === 'between' },
    { key: 'tn', type: 'choice', label: L('Anzahl der Kugeln', 'Number of balls'), options: [
      { value: '50', label: L('50', '50') },
      { value: '200', label: L('200', '200') },
      { value: '1000', label: L('1000', '1000') },
      { value: '5000', label: L('5000', '5000') },
    ], default: '200', visibleIf: inModes('test') },
    { key: 'g', type: 'number', label: L('Versuch Nr.', 'Trial no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('test', 'life') },
    { key: 'binomial', type: 'boolean', group: 'theory', label: L('Erwartete Anzahl je Fach (Binomialverteilung)', 'Expected count per bin (binomial distribution)'), default: false, visibleIf: onBoard },
    { key: 'normal', type: 'boolean', group: 'theory', label: L('Glockenkurve (Normalverteilung)', 'Bell curve (normal distribution)'), default: false, visibleIf: onBoard },
    { key: 'pascal', type: 'boolean', group: 'theory', label: L('Anzahl der Wege an den Nägeln (Pascal’sches Dreieck)', 'Number of paths at the pegs (Pascal’s triangle)'), default: false, visibleIf: onBoard },
    { key: 'path', type: 'boolean', group: 'theory', label: L('Weg der letzten Kugel', 'Path of the last ball'), default: true, visibleIf: onBoard },
    { key: 'rate', type: 'number', group: 'anim', label: L('Kugeln pro Sekunde', 'Balls per second'), min: 1, max: 80, step: 1, default: 8, visibleIf: onBoard },
  ],
  actions: [
    { id: 'one', label: L('1 Kugel', '1 ball'), primary: true, visibleIf: onBoard },
    { id: 'ten', label: L('10 Kugeln', '10 balls'), visibleIf: onBoard },
    { id: 'hundred', label: L('100 Kugeln', '100 balls'), visibleIf: onBoard },
    { id: 'instant', label: L('1000 sofort', '1000 instantly'), visibleIf: onBoard },
    { id: 'reset', label: L('Leeren', 'Empty'), visibleIf: onBoard },
    { id: 'back', label: L('Schritt zurück', 'Step back'), visibleIf: inModes('way') },
    { id: 'fwd', label: L('Nächster Nagel', 'Next peg'), primary: true, visibleIf: inModes('way') },
    { id: 'nextpath', label: L('Nächster Weg ins selbe Fach', 'Next path to the same bin'), visibleIf: inModes('way') },
    { id: 'newpath', label: L('Neue Kugel', 'New ball'), visibleIf: inModes('way') },
    { id: 'newrun', label: L('Neuer Versuch', 'New trial'), primary: true, visibleIf: inModes('test', 'life') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inModes('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inModes('quiz') },
  ],
  images: {
    board: 'holzbrett.webp',
    ball: 'stahlkugel.webp',
  },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'count', label: L('Anzahl der Kugeln', 'Number of balls') },
    { key: 'last', label: L('Letzte Kugel', 'Last ball') },
    { key: 'stats', label: L('Mittelwert und Standardabweichung (Versuch)', 'Mean and standard deviation (experiment)') },
    { key: 'theory', label: L('Erwartungswert und Standardabweichung (Theorie)', 'Expected value and standard deviation (theory)'), spoiler: true },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Symmetrisch', 'Symmetric'), values: {} },
    { id: 'skew', label: L('Schief (p = 0,7)', 'Skewed (p = 0.7)'), values: { p: 0.7, binomial: true } },
    { id: 'pascal', label: L('Pascal’sches Dreieck', 'Pascal’s triangle'), values: { n: 6, pascal: true, binomial: true } },
    { id: 'bell', label: L('16 Reihen mit Glockenkurve', '16 rows with bell curve'), values: { n: 16, normal: true, binomial: true, rate: 40 } },
    { id: 'way', label: L('Ein Weg, Schritt für Schritt', 'One path, step by step'), values: { mode: 'way', st: 3 } },
    { id: 'wayall', label: L('Alle Wege in Fach 3', 'All paths to bin 3'), values: { mode: 'way', n: 6, lr: 'RLRLRL', wa: true } },
    { id: 'tri', label: L('Dreieck bauen', 'Build the triangle'), values: { mode: 'tri' } },
    { id: 'tribig', label: L('12 Zeilen', '12 rows'), values: { mode: 'tri', zn: 12, zz: 12, zk: 6 } },
    { id: 'atmost', label: L('Höchstens 3', 'At most 3'), values: { mode: 'range' } },
    { id: 'sigma1', label: L('σ-Umgebung', 'σ-interval'), values: { mode: 'range', n: 16, rt: 's1' } },
    { id: 'sigma2', label: L('2σ bei p = 0,2', '2σ with p = 0.2'), values: { mode: 'range', n: 12, p: 0.2, rt: 's2' } },
    { id: 'test', label: L('200 Kugeln gegen Theorie', '200 balls vs theory'), values: { mode: 'test' } },
    { id: 'testbig', label: L('5000 Kugeln', '5000 balls'), values: { mode: 'test', tn: '5000' } },
    { id: 'coin', label: L('10 Münzwürfe', '10 coin tosses'), values: { mode: 'life' } },
    { id: 'guess', label: L('Test raten', 'Guessing a test'), values: { mode: 'life', sc: 'test', lk: 4 } },
    { id: 'throws', label: L('Freiwürfe', 'Free throws'), values: { mode: 'life', sc: 'throw', lk: 5 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'quiz', q: 1, ans: '' } },
    { id: 'quiz1', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1, ans: '' } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { mode: 'quiz', nv: '2', q: 1, ans: '' } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const mode = () => p.mode as Mode;
    const boardMode = () => onBoard(p);
    const random = seededRandom((Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0);
    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';

    const view = (): View => ({
      g: surface.g,
      th: ctx.theme,
      lang,
      fmt,
      say,
      hit: (id, r, label) => hits.push({ id, r, label }),
      image: (key) => ctx.images.get(key) ?? null,
    });

    const board = createBoard(ctx as never, surface, view);

    /* ---------- Zustände der neuen Ansichten ---------- */
    /** Zwischenstand beim Abspielen; `null` = Stand aus den Reglern. */
    let anim: number | null = null;
    let wait = 0;
    let run: Uint8Array = new Uint8Array(0);
    let curve: [number, number][] = [];
    let runKey = '';
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    let counted = false;

    const way = (): WayState => ({
      path: parsePath(p.lr, p.n),
      p: p.p,
      step: anim ?? Math.min(p.st, p.n),
      all: p.wa,
      veiled: ctx.isHidden('result'),
    });
    const tri = (): TriState => {
      const z = Math.min(p.zz, p.zn);
      return { rows: p.zn, z, k: Math.min(p.zk, z), built: anim === null ? cellCount(p.zn) : Math.floor(anim), veiled: ctx.isHidden('result') };
    };
    const range = (): RangeState => ({ n: p.n, p: p.p, type: p.rt as RangeType, a: p.a, b: p.b, veiled: ctx.isHidden('result') });
    const test = (): TestState => {
      const total = Number(p.tn);
      const key = `${p.n}|${p.p}|${total}|${p.g}`;
      if (key !== runKey) {
        runKey = key;
        run = experimentRun(p.n, p.p, total, seededRandom(p.g * 7907 + 11));
        curve = deviationCurve(run, p.n, p.p);
      }
      return { n: p.n, p: p.p, run, curve, shown: anim === null ? total : Math.min(total, Math.floor(anim)), veiled: ctx.isHidden('result') };
    };
    const life = (): LifeState => {
      const sc = p.sc as ScenarioId;
      const s = SCENARIOS[sc];
      return {
        sc,
        n: s.n,
        p: s.p,
        k: Math.min(p.lk, s.n),
        trial: randomPath(s.n, s.p, seededRandom(p.g * 6151 + 5)),
        shown: anim === null ? s.n : Math.floor(anim),
        veiled: ctx.isHidden('result'),
      };
    };

    const sheet = new TaskSheet(ctx, surface, (i) => {
      ctx.set({ ans: String(i + 1) });
      if (verdict && !verdict.ok) verdict = null;
      updateReadouts();
      ctx.requestRender();
    });

    const solved = () => !!verdict && verdict.got !== null && (verdict.ok || tries >= 2);

    function feedback(): string {
      if (!verdict) return ctx.t('emptyMsg');
      if (verdict.got === null) return ctx.t('wait');
      if (verdict.ok) return `${say('Richtig!', 'Correct!')} ${task.solution[lang]}`;
      return tries >= 2 ? `${say('Noch nicht.', 'Not yet.')} ${task.solution[lang]}` : say('Noch nicht. Schau dir die Angaben noch einmal an.', 'Not yet. Look at the figures again.');
    }

    function resultText(): string {
      const m = mode();
      if (m === 'way') {
        const s = way();
        const k = rights(s.path);
        return say(
          `Weg ${pathText(s.path)} in Fach ${k}; ${binomialCoefficient(p.n, k)} Wege, P(X = ${k}) ${percent(fmt, binomialPmf(p.n, k, p.p))}`,
          `Path ${pathText(s.path)} into bin ${k}; ${binomialCoefficient(p.n, k)} paths, P(X = ${k}) ${percent(fmt, binomialPmf(p.n, k, p.p))}`,
        );
      }
      if (m === 'tri') {
        const s = tri();
        return say(`„${s.z} über ${s.k}“ = ${binomialCoefficient(s.z, s.k)}, Zeilensumme ${2 ** s.z}`, `“${s.z} choose ${s.k}” = ${binomialCoefficient(s.z, s.k)}, row sum ${2 ** s.z}`);
      }
      if (m === 'range') {
        const s = range();
        const [lo, hi] = rangeBins(s.type, s.n, s.p, s.a, s.b);
        return `${eventText(s)} ${percent(fmt, rangeProbability(s.n, s.p, lo, hi))}`;
      }
      if (m === 'test') {
        const s = test();
        const d = maxDeviation(countsOfRun(s.run, s.n, s.shown), s.p);
        return say(`${fmt.num(s.shown, 0)} Kugeln, größte Abweichung ${Number.isNaN(d) ? '–' : `${fmt.num(d * 100, 1)} Prozentpunkte`}`, `${fmt.num(s.shown, 0)} balls, largest deviation ${Number.isNaN(d) ? '–' : `${fmt.num(d * 100, 1)} percentage points`}`);
      }
      const s = life();
      return say(`P(X = ${s.k}) ${percent(fmt, binomialPmf(s.n, s.k, s.p))} bei ${LIFE[s.sc].de[0]}`, `P(X = ${s.k}) ${percent(fmt, binomialPmf(s.n, s.k, s.p))} for ${LIFE[s.sc].en[0].toLowerCase()}`);
    }

    function updateReadouts(): void {
      for (const key of ['task', 'verdict', 'count', 'last', 'stats', 'theory', 'result']) ctx.readout(key, null);
      if (mode() === 'quiz') {
        if (p.nv === '0') board.updateReadouts();
        else {
          ctx.readout('task', holdFormulas(task.question[lang]));
          ctx.readout('verdict', holdFormulas(feedback()));
        }
        return;
      }
      if (mode() === 'board') board.updateReadouts();
      else ctx.readout('result', resultText());
    }

    /* ---------- Antippen in den Bildern ---------- */
    function tap(id: string): void {
      const [key, a, b] = id.split(':') as [string, string, string?];
      anim = null;
      ctx.clock.pause();
      if (key === 'cell') ctx.set({ zz: Number(a), zk: Number(b) });
      if (key === 'bar') {
        const k = Number(a);
        if (p.rt === 'between') ctx.set(Math.abs(k - p.a) <= Math.abs(k - p.b) ? { a: k } : { b: k });
        else if (p.rt === 'le' || p.rt === 'ge') ctx.set({ a: k });
      }
      updateReadouts();
      if (!ctx.hidden) ctx.announce(resultText());
      ctx.requestRender();
    }

    new TapTarget(surface, {
      hit: (px, py) => (mode() === 'tri' || mode() === 'range' ? (hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null) : null),
      onTap: tap,
    });

    function check(): void {
      if (p.nv === '0') {
        const text = board.check();
        updateReadouts();
        if (text) ctx.announce(text);
      } else {
        verdict = checkTask(task, String(p.ans));
        if (verdict.got !== null) {
          if (!counted) {
            counted = true;
            score.all++;
            if (verdict.ok) score.right++;
          }
          tries++;
        }
        updateReadouts();
        ctx.announce(feedback());
      }
      ctx.requestRender();
    }

    function drawQuiz(w: number, h: number): void {
      const v = view();
      sheet.draw(w, h, {
        n: p.q,
        advanced: p.nv === '2',
        question: holdFormulas(task.question[lang]),
        choices: task.options?.map((o) => o[lang]) ?? null,
        answer: String(p.ans),
        badInput: verdict?.got === null,
        verdict: verdict && verdict.got !== null ? verdict.ok : null,
        tries,
        solution: holdFormulas(task.solution[lang]),
        score,
        figure: (r) => drawFigure(v, r, task.figure, solved()),
      });
    }

    function drawView(v: View, w: number, h: number): void {
      const m = mode();
      const lay = splitLayout(w, h, m === 'life' ? 0.7 : m === 'tri' ? 0.66 : 0.64);
      const r = { x: lay.plot.x + 4, y: lay.plot.y + 6, w: lay.plot.w - 8, h: lay.plot.h - (lay.wide ? 12 : 6) };
      let list: Card[];
      if (m === 'way') {
        const s = way();
        drawWay(v, r, s);
        list = wayCards(v, s, lay.wide);
      } else if (m === 'tri') {
        const s = tri();
        drawTri(v, r, s);
        list = triCards(v, s, lay.wide);
      } else if (m === 'range') {
        const s = range();
        drawRange(v, r, s);
        list = rangeCards(v, s, lay.wide);
      } else if (m === 'test') {
        const s = test();
        drawTest(v, r, s);
        list = testCards(v, s, lay.wide);
      } else {
        const s = life();
        drawLife(v, r, s);
        list = lifeCards(v, s, lay.wide);
      }
      drawCards(surface.g, ctx.theme, lay.col, list);
    }

    /** Ein Takt „Abspielen“ in den neuen Ansichten. */
    function play(dt: number): void {
      const m = mode();
      const hold = (seconds: number): boolean => {
        wait += dt;
        if (wait < seconds) return false;
        wait = 0;
        return true;
      };
      if (m === 'way') {
        if (anim === null) anim = p.st >= p.n ? 0 : p.st;
        if (anim >= p.n) {
          // Weiter mit dem nächsten Weg ins selbe Fach (bei nur einem Weg: derselbe von vorn)
          if (!hold(1.4)) return;
          const path = parsePath(p.lr, p.n);
          ctx.set({ lr: pathText(nthPath(p.n, rights(path), pathIndex(path) + 1)) });
          anim = 0;
        } else anim = Math.min(p.n, anim + dt * 2.2);
      } else if (m === 'tri') {
        const total = cellCount(p.zn);
        if (anim === null) anim = 1;
        if (anim >= total) {
          if (hold(2)) anim = 1;
        } else anim = Math.min(total, anim + dt * Math.max(2.5, total / 12));
      } else if (m === 'range') {
        if (!hold(p.rt === 's1' || p.rt === 's2' ? 2.2 : 0.9)) return;
        if (p.rt === 's1' || p.rt === 's2') ctx.set({ rt: p.rt === 's1' ? 's2' : 's1' });
        else if (p.rt === 'between') ctx.set({ b: p.b >= p.n ? Math.min(p.a, p.n) : p.b + 1 });
        else ctx.set({ a: p.a >= p.n ? 0 : p.a + 1 });
        updateReadouts();
        return;
      } else if (m === 'test') {
        const total = Number(p.tn);
        if (anim === null) anim = 0;
        if (anim >= total) {
          if (!hold(2)) return;
          ctx.set({ g: p.g >= 999 ? 1 : p.g + 1 });
          anim = 0;
        } else {
          // anfangs langsam, damit man die ersten Kugeln sieht
          anim = Math.min(total, anim + dt * Math.max(8, anim * 0.8, total / 40));
        }
      } else if (m === 'life') {
        const n = SCENARIOS[p.sc as ScenarioId].n;
        if (anim === null) anim = 0;
        if (anim >= n) {
          if (!hold(2)) return;
          ctx.set({ g: p.g >= 999 ? 1 : p.g + 1 });
          anim = 0;
        } else anim = Math.min(n, anim + dt * 2);
      }
      updateReadouts();
    }

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (first || changed.has('q') || changed.has('nv')) {
          if (source === 'input' && !changed.has('ans')) ctx.set({ ans: '' });
          board.newTask();
          if (p.nv !== '0') task = makeTask(p.q, Number(p.nv) as 1 | 2);
          verdict = null;
          tries = 0;
          counted = false;
        }
        if (changed.has('ans')) {
          board.answerChanged();
          if (verdict && !verdict.ok) verdict = null;
        }
        if (source === 'input' || first) {
          anim = null;
          wait = 0;
        }
        if (source === 'input' && changed.has('sc') && !changed.has('lk')) ctx.set({ lk: p.sc === 'coin' ? 6 : p.sc === 'test' ? 4 : 5 });
        if (source === 'input' && changed.has('mode')) ctx.clock.pause();
        if ((changed.has('n') || changed.has('p') || changed.has('q') || changed.has('mode') || changed.has('nv')) && source !== 'init') board.reset();
        if (boardMode() && board.stale) board.reset();
        updateReadouts();
      },

      action(id) {
        if (id === 'check') return check();
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
          return;
        }
        if (boardMode()) board.act(id);
        else {
          ctx.clock.pause();
          const at = Math.floor(anim ?? Math.min(p.st, p.n));
          anim = null;
          wait = 0;
          if (id === 'back') ctx.set({ st: Math.max(0, at - 1) });
          else if (id === 'fwd') ctx.set({ st: at >= p.n ? 0 : at + 1 });
          else if (id === 'nextpath') {
            const path = parsePath(p.lr, p.n);
            ctx.set({ lr: pathText(nthPath(p.n, rights(path), pathIndex(path) + 1)), st: 16 });
          } else if (id === 'newpath') ctx.set({ lr: pathText(randomPath(p.n, p.p, random)), st: 16 });
          else if (id === 'newrun') ctx.set({ g: p.g >= 999 ? 1 : p.g + 1 });
          updateReadouts();
          if (!ctx.hidden) ctx.announce(resultText());
        }
        ctx.requestRender();
      },

      tick(dt) {
        if (boardMode()) board.tick(dt);
        else {
          play(dt);
          ctx.requestRender();
        }
      },

      resetTime() {
        anim = null;
        wait = 0;
        if (boardMode()) board.reset();
        updateReadouts();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        surface.begin();
        hits = [];
        const w = surface.width;
        const h = surface.height;
        const m = mode();
        if (m === 'quiz' && p.nv !== '0') {
          keySig = '';
          drawQuiz(w, h);
          return;
        }
        sheet.leave();
        if (boardMode()) board.render();
        else drawView(view(), w, h);
        if (board.busy && boardMode()) ctx.requestRender();
        const keys: KeyTarget[] = hits.filter(() => m === 'tri' || m === 'range').map((t) => ({ id: t.id, label: t.label, rect: t.r, activate: () => tap(t.id) }));
        const sig = keys.map((t) => `${t.id}:${Math.round(t.rect!.x)},${Math.round(t.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
