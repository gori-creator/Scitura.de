import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { holdFormulas, num, sumText, type Lang } from '../../../sim-core/math';
import { CLASSIC, createClassic } from './scene-classic';
import { CROSS_STEPS, drawCross } from './scene-cross';
import { drawCube } from './scene-cube';
import { drawPatio } from './scene-patio';
import { drawSketch } from './scene-sketch';
import { drawTiles } from './scene-tiles';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';
import { cross, linear, patio, polyOf, puzzle } from './views';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);

/**
 * Binomische Formeln am Quadrat: Das Quadrat wird in Teilflächen zerlegt
 * (Animation). Bei der dritten Formel wird ein Streifen gedreht und angelegt,
 * sodass aus a² − b² ein Rechteck (a + b)(a − b) entsteht. Dazu Malkreuz, Terrasse,
 * Holzwürfel (a + b)³, ein Puzzle zum vollständigen Quadrat und Aufgaben.
 */
export default defineSimulation({
  id: 'binomische-formeln',
  layout: { aspectNarrow: 0.6 },
  images: { grass: 'wiese.webp', stone: 'stein.webp', wood: 'holz.webp' },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'area', label: L('Flächenmodell', 'Area model') },
        { value: 'cross', label: L('Malkreuz: Klammer mal Klammer', 'Grid: bracket times bracket') },
        { value: 'patio', label: L('Terrasse vergrößern', 'Enlarging a patio') },
        { value: 'mental', label: L('Kopfrechnen mit Formeln', 'Mental arithmetic') },
        { value: 'complete', label: L('Quadratische Ergänzung', 'Completing the square') },
        { value: 'tiles', label: L('Puzzle: Wird es ein Quadrat?', 'Puzzle: is it a square?') },
        { value: 'cube', label: L('Würfel (a + b)³', 'Cube (a + b)³') },
        { value: 'quiz', label: L('Üben: Welcher Term passt?', 'Practice: which term fits?') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'area',
    },
    {
      key: 'mk',
      type: 'choice',
      label: L('Rechnung', 'Calculation'),
      options: [
        { value: 'sq', label: L('Quadratzahl, z. B. 49²', 'Square, e.g. 49²') },
        { value: 'prod', label: L('Produkt, z. B. 52 · 48', 'Product, e.g. 52 · 48') },
      ],
      default: 'sq',
      visibleIf: (v) => v.mode === 'mental',
    },
    { key: 'n', type: 'number', label: L('Zahl n', 'Number n'), min: 11, max: 99, step: 1, default: 49, visibleIf: (v) => v.mode === 'mental' && v.mk === 'sq' },
    { key: 'r', type: 'number', label: L('Zehnerzahl in der Mitte', 'Round number in the middle'), min: 10, max: 90, step: 10, default: 50, visibleIf: (v) => v.mode === 'mental' && v.mk === 'prod' },
    { key: 'dd', type: 'number', label: L('Abstand d', 'Distance d'), min: 1, max: 9, step: 1, default: 2, visibleIf: (v) => v.mode === 'mental' && v.mk === 'prod' },
    { key: 'pc', type: 'number', label: L('Koeffizient p in x² + px + q', 'Coefficient p in x² + px + q'), min: -8, max: 8, step: 1, default: 6, visibleIf: (v) => v.mode === 'complete' },
    { key: 'qc', type: 'number', label: L('Konstante q', 'Constant q'), min: -10, max: 10, step: 1, default: 5, visibleIf: (v) => v.mode === 'complete' },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'quiz' },
    {
      key: 'formula',
      type: 'choice',
      label: L('Formel', 'Formula'),
      options: [
        { value: '1', label: L('(a + b)²', '(a + b)²') },
        { value: '2', label: L('(a − b)²', '(a − b)²') },
        { value: '3', label: L('(a + b)(a − b)', '(a + b)(a − b)') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'area',
    },
    { key: 'a', type: 'number', label: L('Seitenlänge a', 'Side length a'), min: 1, max: 10, step: 0.5, default: 5, visibleIf: (v) => v.mode === 'area' },
    { key: 'b', type: 'number', label: L('Seitenlänge b', 'Side length b'), min: 0.5, max: 6, step: 0.5, default: 2, visibleIf: (v) => v.mode === 'area' },
    { key: 'k1', type: 'number', label: L('1. Klammer: Zahl vor x', '1st bracket: number before x'), min: 1, max: 5, step: 1, default: 1, visibleIf: is('cross') },
    { key: 'l1', type: 'number', label: L('1. Klammer: zweite Zahl', '1st bracket: second number'), min: -9, max: 9, step: 1, default: 3, visibleIf: is('cross') },
    { key: 'k2', type: 'number', label: L('2. Klammer: Zahl vor x', '2nd bracket: number before x'), min: 1, max: 5, step: 1, default: 1, visibleIf: is('cross') },
    { key: 'l2', type: 'number', label: L('2. Klammer: zweite Zahl', '2nd bracket: second number'), min: -9, max: 9, step: 1, default: 3, visibleIf: is('cross') },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: CROSS_STEPS, step: 1, default: 1, visibleIf: is('cross') },
    { key: 'tn', type: 'number', label: L('Platten je Seite vorher', 'Slabs per side before'), min: 2, max: 12, step: 1, default: 6, visibleIf: is('patio') },
    { key: 'tk', type: 'number', label: L('Neue Reihen', 'New rows'), min: 1, max: 4, step: 1, default: 1, visibleIf: is('patio') },
    { key: 'lg', type: 'boolean', label: L('Neue Platten gelegt', 'New slabs laid'), default: false, visibleIf: is('patio') },
    { key: 'pp', type: 'number', label: L('Streifen x', 'Strips x'), min: 0, max: 12, step: 1, default: 6, visibleIf: is('tiles') },
    { key: 'pq', type: 'number', label: L('Kleine Plättchen', 'Small tiles'), min: 0, max: 36, step: 1, default: 9, visibleIf: is('tiles') },
    { key: 'jo', type: 'boolean', label: L('Zusammengelegt', 'Put together'), default: false, visibleIf: is('tiles') },
    { key: 'wa', type: 'number', label: L('Kante a', 'Edge a'), min: 1, max: 10, step: 0.5, default: 3, unit: 'cm', visibleIf: is('cube') },
    { key: 'wb', type: 'number', label: L('Kante b', 'Edge b'), min: 0.5, max: 6, step: 0.5, default: 2, unit: 'cm', visibleIf: is('cube') },
    { key: 'tu', type: 'number', label: L('Drehen', 'Rotate'), min: 0, max: 350, step: 5, default: 35, unit: '°', visibleIf: is('cube') },
    { key: 'op', type: 'boolean', label: L('Zerlegt', 'Taken apart'), default: false, visibleIf: is('cube') },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '1', label: L('Grundniveau', 'Basic level') },
        { value: '2', label: L('Erhöhtes Niveau', 'Advanced level') },
      ],
      default: '1',
      visibleIf: is('train'),
    },
    { key: 'an', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('train') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. 12 oder 6,25', 'e.g. 12 or 6.25'), visibleIf: is('train') },
    { key: 'numbers', type: 'boolean', group: 'view', label: L('Zahlenwerte einsetzen', 'Show numerical values'), default: true, visibleIf: (v) => v.mode !== 'train' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Kästchen (Einheitsquadrate)', 'Unit squares'), default: true, visibleIf: (v) => v.mode === 'area' },
  ],
  hint: (v) => {
    if (v.mode === 'mental') return L('Tipp: Stell eine Zahl nahe an einer Zehnerzahl ein – die Skizze zeigt, welche Teilflächen du im Kopf rechnest.', 'Tip: Choose a number close to a round number – the sketch shows which parts you work out in your head.');
    if (v.mode === 'complete') return L('Tipp: Drück „Ergänzen“ – ein Streifen wandert nach oben, und das fehlende Eckquadrat macht das große Quadrat voll.', 'Tip: Press “Complete” – one strip moves to the top, and the missing corner square completes the large square.');
    if (v.mode === 'quiz') return L('Tipp: Tippe auf die richtige Antwort – mit der Tastatur: Pfeiltasten und Eingabe.', 'Tip: Tap the correct answer – with the keyboard: arrow keys and Enter.');
    if (v.mode === 'cross') return L('Tipp: Tippe auf „Nächster Schritt“. Probier dann andere Zahlen, auch negative.', 'Tip: Tap “Next step”. Then try other numbers, including negative ones.');
    if (v.mode === 'patio') return L('Tipp: Überleg erst, wie viele Platten du brauchst. Tippe dann auf „Platten legen“.', 'Tip: First think how many slabs you need. Then tap “Lay the slabs”.');
    if (v.mode === 'tiles') return L('Tipp: Tippe auf „Zusammenlegen“. Ändere die Plättchen, bis es ein Quadrat wird.', 'Tip: Tap “Put together”. Change the tiles until it becomes a square.');
    if (v.mode === 'cube') return L('Tipp: Zerlege den Würfel und dreh ihn. Welche Quader sind gleich groß?', 'Tip: Take the cube apart and rotate it. Which blocks are the same size?');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „25/4“.', 'Tip: Fractions work too, e.g. “25/4”.');
    return null;
  },
  resultsParam: 'numbers',
  actions: [
    { id: 'toggle', label: L('Zerlegen', 'Split apart'), primary: true, visibleIf: (v) => v.mode === 'area' },
    { id: 'fill', label: L('Ergänzen', 'Complete'), primary: true, visibleIf: (v) => v.mode === 'complete' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: (v) => v.mode === 'quiz' },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'cross' && Number(v.st) < CROSS_STEPS },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('cross') },
    { id: 'lay', label: L('Platten legen', 'Lay the slabs'), primary: true, visibleIf: (v) => v.mode === 'patio' && v.lg !== true },
    { id: 'unlay', label: L('Platten wegnehmen', 'Take the slabs away'), primary: true, visibleIf: (v) => v.mode === 'patio' && v.lg === true },
    { id: 'joint', label: L('Zusammenlegen', 'Put together'), primary: true, visibleIf: (v) => v.mode === 'tiles' && v.jo !== true },
    { id: 'apart', label: L('Auseinanderlegen', 'Spread out'), primary: true, visibleIf: (v) => v.mode === 'tiles' && v.jo === true },
    { id: 'open', label: L('Würfel zerlegen', 'Take the cube apart'), primary: true, visibleIf: (v) => v.mode === 'cube' && v.op !== true },
    { id: 'shut', label: L('Zusammensetzen', 'Put together'), primary: true, visibleIf: (v) => v.mode === 'cube' && v.op === true },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  readouts: [
    { key: 'formula', label: L('Formel', 'Formula') },
    { key: 'numbers', label: L('Mit Zahlen', 'With numbers'), spoiler: true },
    { key: 'hint', label: L('Hinweis', 'Note') },
    { key: 'calc', label: L('Rechnung', 'Calculation'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'first', label: L('1. Formel', '1st formula'), values: {} },
    { id: 'second', label: L('2. Formel', '2nd formula'), values: { formula: '2', a: 6, b: 2 } },
    { id: 'third', label: L('3. Formel', '3rd formula'), values: { formula: '3', a: 6, b: 2 } },
    { id: 'big', label: L('a = 8, b = 3', 'a = 8, b = 3'), values: { a: 8, b: 3 } },
    { id: 'mental', label: L('Kopfrechnen: 49²', 'Mental: 49²'), values: { mode: 'mental', mk: 'sq', n: 49 } },
    { id: 'prod', label: L('Kopfrechnen: 52 · 48', 'Mental: 52 · 48'), values: { mode: 'mental', mk: 'prod', r: 50, dd: 2 } },
    { id: 'complete', label: L('x² + 6x + 5 ergänzen', 'Complete x² + 6x + 5'), values: { mode: 'complete', pc: 6, qc: 5 } },
    { id: 'quiz', label: L('Üben: Welcher Term passt?', 'Practice: which term fits?'), values: { mode: 'quiz', q: 1 } },
    { id: 'cross1', label: L('Malkreuz: (x + 3)²', 'Grid: (x + 3)²'), values: { mode: 'cross', st: 3 } },
    { id: 'cross2', label: L('Malkreuz: (2x − 5)²', 'Grid: (2x − 5)²'), values: { mode: 'cross', k1: 2, l1: -5, k2: 2, l2: -5, st: 3 } },
    { id: 'cross3', label: L('Malkreuz: (x + 4)(x − 4)', 'Grid: (x + 4)(x − 4)'), values: { mode: 'cross', l1: 4, l2: -4, st: 3 } },
    { id: 'cross4', label: L('Keine binomische Formel', 'Not a binomial formula'), values: { mode: 'cross', k1: 2, l1: 1, l2: 4, st: 3 } },
    { id: 'patio1', label: L('Terrasse: 6 × 6 wird 7 × 7', 'Patio: 6 × 6 becomes 7 × 7'), values: { mode: 'patio', lg: true } },
    { id: 'patio2', label: L('Terrasse: drei Reihen mehr', 'Patio: three more rows'), values: { mode: 'patio', tn: 8, tk: 3, lg: true } },
    { id: 'tiles1', label: L('Puzzle: x² + 6x + 9', 'Puzzle: x² + 6x + 9'), values: { mode: 'tiles', jo: true } },
    { id: 'tiles2', label: L('Puzzle: Plättchen fehlen', 'Puzzle: tiles missing'), values: { mode: 'tiles', pp: 8, pq: 12, jo: true } },
    { id: 'tiles3', label: L('Puzzle: Streifen bleibt übrig', 'Puzzle: one strip left over'), values: { mode: 'tiles', pp: 5, pq: 6, jo: true } },
    { id: 'cube1', label: L('Würfel (3 + 2)³ zerlegt', 'Cube (3 + 2)³ taken apart'), values: { mode: 'cube', op: true } },
    { id: 'train', label: L('Üben: Aufgaben', 'Practice: exercises'), values: { mode: 'train', an: 1 } },
    { id: 'train2', label: L('Üben: erhöhtes Niveau', 'Practice: advanced level'), values: { mode: 'train', nv: '2', an: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const isClassic = () => CLASSIC.includes(p.mode);
    const classic = createClassic(ctx, surface);
    const view = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt: ctx.fmt, say, compact: surface.width < 600 });
    const images = () => ({ grass: ctx.images.get('grass') ?? undefined, stone: ctx.images.get('stone') ?? undefined, wood: ctx.images.get('wood') ?? undefined });

    /* ───── Platten legen, Teile zusammenschieben, Würfel öffnen: 0 … 1 ───── */
    const tween = new Tween(1400, ease.inOutCubic);
    let from = 0;
    const goal = () => ((p.mode === 'patio' && p.lg) || (p.mode === 'tiles' && p.jo) || (p.mode === 'cube' && p.op) ? 1 : 0);
    const moved = () => (tween.running ? from + (goal() - from) * tween.value : goal());

    /* ───── Üben ───── */
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    const sheet = new TaskSheet(ctx, surface, (i) => {
      ctx.set({ ans: String(i + 1) });
      verdict = null;
      updateReadouts();
      ctx.requestRender();
    });
    const newTask = () => {
      task = makeTask(p.an, p.nv === '2' ? 2 : 1);
      verdict = null;
      tries = 0;
    };
    function feedback(): string {
      if (!verdict) return say('Antworte und tippe auf „Prüfen“.', 'Answer and tap “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt oder ist keine Zahl.', 'Your answer is missing or not a number.');
      return verdict.ok ? say('Richtig!', 'Correct!') : say(`Noch nicht. Tipp: ${task.hint.de}`, `Not yet. Hint: ${task.hint.en}`);
    }
    function check(): void {
      const solved = verdict?.ok === true;
      verdict = checkTask(task, String(p.ans));
      if (verdict.got !== null && !solved) {
        // Punkte zählt nur der erste Versuch je Aufgabe
        if (tries === 0 && score.all < 10) {
          score.all++;
          if (verdict.ok) score.right++;
        }
        tries++;
      }
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    /** Ergebnisse unter der Bühne für die neuen Ansichten. */
    function updateReadouts(): void {
      for (const key of ['where', 'result']) ctx.readout(key, null);
      if (isClassic()) return;
      for (const key of ['formula', 'numbers', 'hint', 'calc', 'task', 'fb']) ctx.readout(key, null);
      if (p.mode === 'cross') {
        ctx.readout('where', `(${linear(p.k1, p.l1, lang)})(${linear(p.k2, p.l2, lang)})`);
        ctx.readout('result', polyOf(cross(p.k1, p.l1, p.k2, p.l2), lang));
      } else if (p.mode === 'patio') {
        const q = patio(p.tn, p.tk);
        ctx.readout('where', say(`vorher ${p.tn} × ${p.tn} Platten, nachher ${p.tn + p.tk} × ${p.tn + p.tk}`, `before ${p.tn} × ${p.tn} slabs, after ${p.tn + p.tk} × ${p.tn + p.tk}`));
        ctx.readout('result', say(`${q.added} neue Platten, zusammen ${q.total}`, `${q.added} new slabs, ${q.total} in total`));
      } else if (p.mode === 'tiles') {
        const z = puzzle(p.pp, p.pq);
        const term = sumText([[1, 'x²'], [p.pp, 'x'], [p.pq, '']], lang);
        ctx.readout('where', term);
        ctx.readout('result', z.perfect ? `${term} = (${linear(1, z.h, lang)})²` : z.odd ? say('kein Quadrat, ein Streifen bleibt übrig', 'not a square, one strip is left over') : z.missing > 0 ? say(`es fehlen ${z.missing} Plättchen`, `${z.missing} tiles are missing`) : say(`${-z.missing} Plättchen bleiben übrig`, `${-z.missing} tiles are left over`));
      } else if (p.mode === 'cube') {
        ctx.readout('where', `a = ${num(p.wa, lang)} cm, b = ${num(p.wb, lang)} cm`);
        ctx.readout('result', `${num(p.wa + p.wb, lang)}³ = ${num((p.wa + p.wb) ** 3, lang)}, V = ${num((p.wa + p.wb) ** 3, lang)} cm³`);
      } else {
        ctx.readout('task', task.question[lang]);
        ctx.readout('fb', feedback());
      }
    }

    function drawNew(): void {
      const W = surface.width;
      const H = surface.height;
      const v = view();
      if (p.mode === 'train') {
        sheet.draw(W, H, {
          n: p.an,
          advanced: p.nv === '2',
          question: holdFormulas(task.question[lang]),
          choices: task.choices?.map((c) => c[lang]) ?? null,
          unit: task.unit[lang],
          answer: String(p.ans),
          badInput: verdict?.got === null && String(p.ans).trim() !== '',
          verdict: verdict && verdict.got !== null ? verdict.ok : null,
          tries,
          solution: holdFormulas(task.solution[lang]),
          score,
          figure: (r) => drawSketch(v, r, task.sketch, images()),
        });
        return;
      }
      sheet.leave();
      const secret = !p.numbers || ctx.hidden;
      const im = images();
      if (p.mode === 'cross') drawCross(v, W, H, { c1: p.k1, d1: p.l1, c2: p.k2, d2: p.l2, step: p.st, secret });
      else if (p.mode === 'patio') drawPatio(v, W, H, { n: p.tn, k: p.tk, laid: moved(), secret, images: im });
      else if (p.mode === 'tiles') drawTiles(v, W, H, { p: p.pp, q: p.pq, join: moved(), secret });
      else drawCube(v, W, H, { a: p.wa, b: p.wb, open: moved(), turn: p.tu, secret, wood: im.wood });
      if (tween.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('mode')) tween.finish();
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        classic.update(changed, source);
        updateReadouts();
      },

      action(id) {
        if (id === 'checkt') return check();
        if (isClassic()) return classic.action(id);
        if (ctx.locked) return;
        if (id === 'newt') {
          ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, ans: '' });
          newTask();
        } else if (id === 'step') ctx.set({ st: Math.min(CROSS_STEPS, p.st + 1) });
        else if (id === 'restart') ctx.set({ st: 1 });
        else {
          const at = moved();
          tween.finish();
          ctx.set(p.mode === 'patio' ? { lg: !p.lg } : p.mode === 'tiles' ? { jo: !p.jo } : { op: !p.op });
          from = at;
          tween.play(Math.max(200, 1400 * Math.abs(goal() - at)));
        }
        updateReadouts();
        ctx.requestRender();
      },

      hiddenChange: () => ctx.requestRender(),

      render() {
        if (isClassic()) {
          sheet.leave();
          classic.render();
          return;
        }
        surface.begin();
        drawNew();
      },

      destroy: () => surface.destroy(),
    };
  },
});
