import { defineSimulation, ease, prefersReducedMotion, Surface, TapTarget, Tween, type KeyTarget, type Rect } from '../../../sim-core';
import { FAIR_CASES, isQuarter } from './fair';
import { regions } from './layout';
import { commonDenominator, compareFractions, decimalExpansion, mixed, partOf, QUANTITIES, reduce, type QuantityId } from './model';
import { comparePanel, drawCompare, type CompareState } from './scene-compare';
import { drawFair, fairPanel, type FairState } from './scene-fair';
import { drawMixed, mixedPanel, MIXED_WHOLES, type MixedState } from './scene-mixed';
import { drawPart, partPanel, type PartState } from './scene-part';
import { drawQuiz, quizFeedback, quizPanel, type QuizState } from './scene-quiz';
import { drawShare, sharePanel, shareSteps, type ShareState } from './scene-share';
import { drawShow, MAX_WHOLES, showPanel, type ShowState } from './scene-show';
import { drawWhole, wholePanel, type WholeState } from './scene-whole';
import { strings } from './strings';
import { checkTask, makeTask, taskType, type Task } from './tasks';
import { panel, wood, type Hit, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });
const PIECE_MAX = MAX_WHOLES * 12 + 1;

/** Fragen, bei denen die Antwort getippt wird. */
const typed = (q: number, lv: string): boolean => (lv === '0' ? q % 2 === 1 : !['color', 'equal', 'error'].includes(taskType(q)));

type Values = Record<string, unknown>;
const inMode = (...m: string[]) => (v: Values) => m.includes(String(v.mode));
const steps = (v: Values) => v.mode === 'share' || v.mode === 'part' || v.mode === 'whole';

/**
 * Bruchteile darstellen (Klasse 5–6): einen Bruch auf verschiedene Weise zeigen,
 * gerecht teilen, Bruchteile von Größen, das Ganze finden, prüfen, ob Teile
 * gleich groß sind, unechte Brüche, vergleichen und üben.
 */
export default defineSimulation({
  id: 'bruchteile',
  layout: { aspect: 1.6, aspectNarrow: 0.64, aspectPhone: 0.6 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'show', label: L('Bruch darstellen', 'Showing a fraction') },
        { value: 'share', label: L('Gerecht teilen', 'Fair sharing') },
        { value: 'part', label: L('Bruchteil von einer Größe', 'Fraction of a quantity') },
        { value: 'whole', label: L('Das Ganze finden', 'Finding the whole') },
        { value: 'fair', label: L('Ist das ein Viertel?', 'Is that a quarter?') },
        { value: 'mixed', label: L('Mehr als ein Ganzes', 'More than one whole') },
        { value: 'compare', label: L('Brüche vergleichen', 'Comparing fractions') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'show',
    },
    {
      key: 'shape',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'pizza', label: L('Pizza', 'Pizza') },
        { value: 'kuchen', label: L('Blechkuchen', 'Sheet cake') },
        { value: 'strecke', label: L('Strecke', 'Line segment') },
        { value: 'becher', label: L('Messbecher', 'Measuring jug') },
        { value: 'schoko', label: L('Schokolade', 'Chocolate') },
        { value: 'menge', label: L('Menge', 'Set of things') },
      ],
      default: 'pizza',
      visibleIf: inMode('show'),
    },
    { key: 'z', type: 'number', label: L('Zähler z (genommene Teile)', 'Numerator z (parts taken)'), min: 0, max: 36, step: 1, default: 3, spoiler: true, visibleIf: inMode('show', 'compare', 'part', 'whole') },
    { key: 'n', type: 'number', label: L('Nenner n (Teile pro Ganzes)', 'Denominator n (parts per whole)'), min: 1, max: 12, step: 1, default: 4, spoiler: true, visibleIf: inMode('show', 'compare', 'part', 'whole', 'mixed') },
    { key: 'z2', type: 'number', label: L('Zweiter Bruch: Zähler', 'Second fraction: numerator'), min: 0, max: 12, step: 1, default: 2, visibleIf: inMode('compare') },
    { key: 'n2', type: 'number', label: L('Zweiter Bruch: Nenner', 'Second fraction: denominator'), min: 1, max: 12, step: 1, default: 3, visibleIf: inMode('compare') },
    { key: 'common', type: 'boolean', label: L('Gleichnamig machen', 'Use a common denominator'), default: false, visibleIf: inMode('compare') },
    {
      key: 'k',
      type: 'number',
      label: L('Feiner schneiden (mal k)', 'Cut finer (times k)'),
      help: L('Jedes Teil wird noch einmal in k gleiche Teile geschnitten.', 'Each part is cut again into k equal parts.'),
      min: 1,
      max: 5,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'show' && v.shape !== 'menge',
    },
    { key: 'pz', type: 'number', label: L('Pizzen', 'Pizzas'), min: 1, max: 6, step: 1, default: 3, visibleIf: inMode('share') },
    { key: 'kids', type: 'number', label: L('Kinder', 'Children'), min: 2, max: 8, step: 1, default: 4, visibleIf: inMode('share') },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 7, step: 1, default: 0, visibleIf: inMode('share') },
    {
      key: 'gr',
      type: 'choice',
      label: L('Größe', 'Quantity'),
      options: [
        { value: 'min', label: L('60 Minuten', '60 minutes') },
        { value: 'g', label: L('200 g', '200 g') },
        { value: 'km', label: L('2 km', '2 km') },
        { value: 'kinder', label: L('24 Kinder', '24 children') },
        { value: 'eier', label: L('12 Eier', '12 eggs') },
        { value: 'geld', label: L('80 €', '€80') },
      ],
      default: 'min',
      visibleIf: inMode('part'),
    },
    { key: 'ps', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 2, step: 1, default: 2, visibleIf: inMode('part') },
    {
      key: 'wf',
      type: 'choice',
      label: L('Gegeben als', 'Given as'),
      options: [
        { value: 'schoko', label: L('Schokolade', 'Chocolate') },
        { value: 'menge', label: L('Murmeln', 'Marbles') },
        { value: 'pizza', label: L('Pizza', 'Pizza') },
      ],
      default: 'schoko',
      visibleIf: inMode('whole'),
    },
    { key: 'ez', type: 'number', label: L('Stücke je Teil', 'Pieces per part'), min: 1, max: 6, step: 1, default: 3, spoiler: true, visibleIf: (v) => v.mode === 'whole' && v.wf !== 'pizza' },
    { key: 'ws', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 2, step: 1, default: 0, spoiler: true, visibleIf: inMode('whole') },
    { key: 'fc', type: 'number', label: L('Figur Nr.', 'Figure no.'), min: 1, max: FAIR_CASES.length, step: 1, default: 1, visibleIf: inMode('fair') },
    {
      key: 'fa',
      type: 'choice',
      label: L('Antwort', 'Answer'),
      options: [
        { value: '0', label: L('offen', 'open') },
        { value: 'ja', label: L('Ja', 'Yes') },
        { value: 'nein', label: L('Nein', 'No') },
      ],
      default: '0',
      visibleIf: () => false,
    },
    { key: 'm', type: 'number', label: L('Zähler (Stücke)', 'Numerator (slices)'), min: 0, max: 48, step: 1, default: 7, spoiler: true, visibleIf: inMode('mixed') },
    {
      key: 'lv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '0', label: L('Start', 'Start') },
        { value: '1', label: L('leicht', 'easy') },
        { value: '2', label: L('schwerer', 'harder') },
      ],
      default: '0',
      visibleIf: inMode('quiz'),
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inMode('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('z. B. 3/4', 'e.g. 3/4'), visibleIf: (v) => v.mode === 'quiz' && typed(Number(v.q), String(v.lv)) },
    { key: 'sel', type: 'number', label: L('Gefärbte Stücke', 'Coloured pieces'), min: 0, max: 4095, step: 1, default: 0, visibleIf: () => false },
    { key: 'decimal', type: 'boolean', group: 'view', label: L('Dezimalzahl und Prozent', 'Decimal and percentage'), default: true, visibleIf: inMode('show') },
  ],
  hint: (v) => {
    if (v.mode === 'show') return L('Tipp: Tippe auf ein Teil, um bis dorthin zu nehmen.', 'Tip: Tap a part to take everything up to it.');
    if (v.mode === 'share' || v.mode === 'part' || v.mode === 'whole') return L('Tipp: Mit „Weiter“ geht es Schritt für Schritt.', 'Tip: Use “Next” to go step by step.');
    if (v.mode === 'fair') return L('Tipp: Erst schätzen, dann antippen.', 'Tip: Guess first, then tap.');
    if (v.mode === 'compare') return L('Tipp: „Gleichnamig machen“ schneidet beide Leisten in gleich große Stücke.', 'Tip: “Use a common denominator” cuts both bars into pieces of the same size.');
    if (v.mode === 'quiz') return L('Tipp: Antworte und tippe auf „Prüfen“.', 'Tip: Answer and tap “Check”.');
    return null;
  },
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: steps },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: steps },
    { id: 'replay', label: L('Noch einmal füllen', 'Fill again'), visibleIf: inMode('mixed') },
    { id: 'nextfig', label: L('Nächste Figur', 'Next figure'), visibleIf: inMode('fair') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inMode('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inMode('quiz') },
  ],
  images: { pizza: 'pizza.webp', cake: 'blechkuchen.webp' },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'cmp', label: L('Vergleich', 'Comparison'), spoiler: true },
    { key: 'fraction', label: L('Bruch', 'Fraction') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'reduced', label: L('Vollständig gekürzt', 'Fully reduced'), spoiler: true },
    { key: 'decimal', label: L('Dezimalzahl', 'Decimal'), spoiler: true },
    { key: 'percent', label: L('Prozent', 'Percentage'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Drei Viertel', 'Three quarters'), values: {} },
    { id: 'expand', label: L('Feiner schneiden: 3/4 = 6/8', 'Cut finer: 3/4 = 6/8'), values: { k: 2 } },
    { id: 'third', label: L('Ein Drittel Blechkuchen', 'One third of a cake'), values: { z: 1, n: 3, shape: 'kuchen' } },
    { id: 'improper', label: L('Mehr als ein Ganzes: 7/4', 'More than a whole: 7/4'), values: { z: 7, n: 4 } },
    { id: 'line', label: L('Auf der Strecke: 5/6', 'On the line: 5/6'), values: { z: 5, n: 6, shape: 'strecke' } },
    { id: 'jug', label: L('3/4 Liter im Messbecher', '3/4 litre in the jug'), values: { shape: 'becher' } },
    { id: 'choco', label: L('Schokolade: 5/12', 'Chocolate: 5/12'), values: { shape: 'schoko', z: 5, n: 12 } },
    { id: 'set', label: L('2/3 von 12 Eiern', '2/3 of 12 eggs'), values: { shape: 'menge', z: 2, n: 3 } },
    { id: 'share', label: L('3 Pizzen für 4 Kinder', '3 pizzas for 4 children'), values: { mode: 'share' } },
    { id: 'clock', label: L('3/4 von 60 Minuten', '3/4 of 60 minutes'), values: { mode: 'part' } },
    { id: 'scale', label: L('3/5 von 200 g', '3/5 of 200 g'), values: { mode: 'part', gr: 'g', z: 3, n: 5 } },
    { id: 'whole', label: L('Das Ganze finden', 'Finding the whole'), values: { mode: 'whole' } },
    { id: 'fair', label: L('Gleich breit – gleich groß?', 'Equal width – equal size?'), values: { mode: 'fair', fc: 12 } },
    { id: 'mixed', label: L('7 Viertel füllen', 'Fill 7 quarters'), values: { mode: 'mixed' } },
    { id: 'compare', label: L('3/4 oder 2/3?', '3/4 or 2/3?'), values: { mode: 'compare', z: 3, n: 4, z2: 2, n2: 3 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'quiz', q: 1, ans: '', sel: 0 } },
    { id: 'hard', label: L('Üben: schwerer', 'Practice: harder'), values: { mode: 'quiz', lv: '2', q: 1, ans: '', sel: 0 } },
  ],
  strings,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const lang = ctx.lang;
    const say = (de: string, en: string) => (lang === 'de' ? de : en);
    const cut = new Tween(650, ease.outCubic);
    const move = new Tween(900, ease.inOutCubic);
    const fill = new Tween(1600, ease.linear);
    const fairMove = new Tween(1400, ease.inOutCubic);
    let lift: number[] = [];
    let lastFrame = performance.now();
    let hover = -1;
    let hits: Hit[] = [];
    let keySig = '';
    let task: Task = makeTask(1, 0);
    let verdict: QuizState['verdict'] = null;
    let tries = 0;

    const level = () => Number(p.lv) as 0 | 1 | 2;
    const takenNow = () => (p.shape === 'menge' && p.mode === 'show' ? Math.min(p.z, p.n) : p.z);
    const partZ = () => Math.min(p.z, p.n);
    const wholeZ = () => Math.min(Math.max(1, p.z), p.n);

    const quizState = (): QuizState => ({ q: p.q, level: level(), task, answer: p.ans, sel: p.sel, verdict, tries });
    const showState = (): ShowState => ({ shape: p.shape, z: takenNow(), n: p.n, k: p.shape === 'menge' ? 1 : p.k, decimal: p.decimal, cut: cut.value, lift, hover });
    const compareState = (): CompareState => ({ z: p.z, n: p.n, z2: p.z2, n2: p.n2, common: p.common });
    const shareState = (): ShareState => ({ m: p.pz, kids: p.kids, st: p.st, move: move.value });
    const partState = (): PartState => ({ gr: p.gr as QuantityId, z: partZ(), n: p.n, step: p.ps });
    const wholeState = (): WholeState => ({ kind: p.wf, z: wholeZ(), n: p.n, each: p.ez, step: p.ws, grow: move.value });
    const mixedState = (): MixedState => ({ m: Math.min(p.m, MIXED_WHOLES * p.n), n: p.n, fill: fill.value });
    const fairState = (): FairState => ({ nr: p.fc, answer: p.fa, move: fairMove.value });

    const view = (): View => ({
      g: surface.g,
      th: ctx.theme,
      lang,
      fmt: ctx.fmt,
      say,
      hit: (h) => hits.push(h),
      veiled: ctx.hidden,
      image: (k) => ctx.images.get(k) ?? null,
      dpr: surface.dpr,
    });

    function newTask(): void {
      task = makeTask(p.q, level());
      verdict = null;
      tries = 0;
    }

    function hitAt(px: number, py: number): Hit | null {
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]!;
        if (h.contains ? h.contains(px, py) : px >= h.r.x && px <= h.r.x + h.r.w && py >= h.r.y && py <= h.r.y + h.r.h) return h;
      }
      return null;
    }

    function tap(id: string): void {
      if (ctx.locked) return;
      if (id.startsWith('p')) {
        const i = Number(id.slice(1));
        ctx.set({ z: i + 1 === takenNow() ? i : i + 1 });
      } else if (id.startsWith('q')) {
        verdict = null;
        ctx.set({ sel: p.sel ^ (1 << Number(id.slice(1))) });
      } else if (id.startsWith('ans:')) {
        verdict = null;
        ctx.set({ ans: id.slice(4) });
      } else if (id.startsWith('fa:')) {
        const fa = id.slice(3) as 'ja' | 'nein';
        fairMove.play();
        ctx.set({ fa });
        const right = (fa === 'ja') === isQuarter(FAIR_CASES[p.fc - 1]!);
        ctx.announce(right ? say('Richtig.', 'Correct.') : say('Noch nicht richtig.', 'Not quite right.'));
      } else if (id === 'fc:next') nextFigure();
    }

    function nextFigure(): void {
      ctx.set({ fc: (p.fc % FAIR_CASES.length) + 1, fa: '0' });
    }

    new TapTarget(surface, {
      hit: (px, py) => hitAt(px, py)?.id ?? null,
      onHover: (id) => {
        const next = id?.startsWith('p') ? Number(id.slice(1)) : -1;
        if (next !== hover) {
          hover = next;
          ctx.requestRender();
        }
        surface.setCursor(id === null ? '' : 'pointer');
      },
      onTap: tap,
    });

    function frac(z: number | string, n: number): string {
      return `<span class="frac"><span>${z}</span><span>${n}</span></span>`;
    }
    function mixedHtml(z: number, n: number): string {
      const m = mixed(z, n);
      return m.rest ? `${m.whole}${frac(m.rest, n)}` : String(m.whole);
    }
    function decimalHtml(z: number, n: number): string {
      const d = decimalExpansion(z, n);
      const sep = lang === 'de' ? ',' : '.';
      if (!d.pre && !d.period) return String(d.integer);
      return `${d.integer}${sep}${d.pre}${d.period ? `<span style="text-decoration: overline">${d.period}</span>` : ''}`;
    }

    function updateReadouts(): void {
      const values: Record<string, string | { html: string } | null> = { task: null, verdict: null, cmp: null, fraction: null, result: null, reduced: null, decimal: null, percent: null };
      if (p.mode === 'quiz') {
        values.task = task.question[lang];
        const fb = quizFeedback(view(), quizState());
        values.verdict = fb ? fb.text : say('Noch nicht geprüft.', 'Not checked yet.');
      } else if (p.mode === 'compare') {
        const c = commonDenominator(p.z, p.n, p.z2, p.n2);
        const cmp = compareFractions(p.z, p.n, p.z2, p.n2);
        const sign = cmp > 0 ? '>' : cmp < 0 ? '<' : '=';
        values.fraction = { html: `${frac(p.z, p.n)} ${say('und', 'and')} ${frac(p.z2, p.n2)}` };
        values.cmp = { html: `${frac(p.z, p.n)} = ${frac(c.z1, c.n)} ${sign} ${frac(c.z2, c.n)} = ${frac(p.z2, p.n2)}` };
      } else if (p.mode === 'show') {
        const z = takenNow();
        const n = p.n;
        const k = p.shape === 'menge' ? 1 : p.k;
        const red = reduce(z, n);
        // Im Aufgabenmodus nicht den Bruch nennen, der gesucht ist
        values.fraction = ctx.hidden ? '?' : { html: `${frac(z, n)}${k > 1 ? ` = ${frac(z * k, n * k)}` : ''}${z > n ? ` = ${mixedHtml(z, n)}` : ''}` };
        values.reduced = {
          html: z === 0 ? `${frac(z, n)} = 0` : red.n === n ? `${frac(z, n)} (${say('nicht kürzbar', 'cannot be reduced')})` : `${frac(z, n)} = ${frac(red.z, red.n)}${red.n === 1 ? ` = ${red.z}` : ''}`,
        };
        values.decimal = { html: decimalHtml(z, n) };
        values.percent = `${decimalExpansion(z, n).period ? '≈ ' : ''}${ctx.fmt.num((z / n) * 100, 2)} %`;
      } else if (p.mode === 'share') {
        values.fraction = `${p.pz} ${say(':', '÷')} ${p.kids}`;
        values.result = { html: frac(p.pz, p.kids) };
      } else if (p.mode === 'part') {
        const q = QUANTITIES[p.gr as QuantityId];
        const res = partOf(q.whole, partZ(), p.n);
        values.fraction = { html: `${frac(partZ(), p.n)} ${say('von', 'of')} ${q.wholeText[lang]}` };
        values.result = res ? `${ctx.fmt.num(res.all, 0)} ${q.unit[lang]}` : say('geht nicht glatt auf', 'does not divide evenly');
      } else if (p.mode === 'whole') {
        values.fraction = { html: frac(wholeZ(), p.n) };
        values.result = p.wf === 'pizza' ? say('1 Pizza', '1 pizza') : String(p.ez * p.n);
      } else if (p.mode === 'mixed') {
        const m = Math.min(p.m, MIXED_WHOLES * p.n);
        values.fraction = ctx.hidden ? '?' : { html: frac(m, p.n) };
        values.result = { html: mixedHtml(m, p.n) };
      }
      for (const [k, v] of Object.entries(values)) ctx.readout(k, v);
    }

    function stepInfo(): { key: 'st' | 'ps' | 'ws'; at: number; max: number } | null {
      if (p.mode === 'share') return { key: 'st', at: Math.min(p.st, shareSteps(p.pz)), max: shareSteps(p.pz) };
      if (p.mode === 'part') return { key: 'ps', at: p.ps, max: 2 };
      if (p.mode === 'whole') return { key: 'ws', at: p.ws, max: ctx.hidden ? 1 : 2 };
      return null;
    }

    function syncLift(): boolean {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      let moving = false;
      for (let i = 0; i < PIECE_MAX; i++) {
        const target = i < takenNow() ? 1 : 0;
        const cur = lift[i] ?? 0;
        const next = prefersReducedMotion() ? target : cur + (target - cur) * Math.min(1, dt * 12);
        lift[i] = Math.abs(next - target) < 0.002 ? target : next;
        if (lift[i] !== target) moving = true;
      }
      return moving;
    }

    lift = Array.from({ length: PIECE_MAX }, (_, i) => (i < takenNow() ? 1 : 0));

    return {
      update(changed, source) {
        if (changed.has('q') || changed.has('lv') || source === 'init' || source === 'replace') newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        if (source === 'input') {
          if (p.mode === 'compare') {
            if (p.z > p.n) ctx.set({ z: p.n });
            if (p.z2 > p.n2) ctx.set({ z2: p.n2 });
          }
          if (p.z > MAX_WHOLES * p.n) ctx.set({ z: MAX_WHOLES * p.n });
          if ((p.mode === 'part' || p.mode === 'whole' || (p.mode === 'show' && p.shape === 'menge')) && p.z > p.n) ctx.set({ z: p.n });
          if (p.mode === 'mixed' && p.m > MIXED_WHOLES * p.n) ctx.set({ m: MIXED_WHOLES * p.n });
          if (changed.has('pz') || changed.has('kids')) ctx.set({ st: 0 });
          if (changed.has('fc')) ctx.set({ fa: '0' });
        }
        if (changed.has('n') || changed.has('k') || changed.has('shape')) cut.play();
        if (source !== 'init' && (changed.has('m') || changed.has('n') || changed.has('mode'))) fill.play();
        if (source !== 'init' && (changed.has('st') || changed.has('ws'))) move.play();
        updateReadouts();
      },

      action(id) {
        if (id === 'next' || id === 'back') {
          const s = stepInfo();
          if (!s || ctx.locked) return;
          // nach dem letzten Schritt geht es wieder von vorn los
          const to = id === 'next' ? (s.at >= s.max ? 0 : s.at + 1) : Math.max(0, s.at - 1);
          ctx.set({ [s.key]: to });
          move.play();
          updateReadouts();
          ctx.announce(say(`Schritt ${to + 1} von ${s.max + 1}`, `Step ${to + 1} of ${s.max + 1}`));
          return;
        }
        if (id === 'replay') {
          fill.play(1600);
          ctx.requestRender();
          return;
        }
        if (id === 'nextfig') return nextFigure();
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '', sel: 0 });
          return;
        }
        if (id !== 'check') return;
        const r = checkTask(task, p.ans, p.sel);
        if (!r.empty && !(verdict && !verdict.ok && !verdict.empty && task.input === 'choice' && tries >= 2)) tries++;
        verdict = r;
        updateReadouts();
        const fb = quizFeedback(view(), quizState());
        if (fb) ctx.announce(fb.text);
        ctx.requestRender();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        const g = surface.begin();
        hits = [];
        const v = view();
        const mode = p.mode;
        const share = mode === 'quiz' ? 0.48 : mode === 'fair' && p.fa !== '0' ? 0.6 : 0.62;
        const { visual, panel: side } = regions(surface.width, surface.height, share);
        wood(v, visual);
        let moving = false;
        const area: Rect = visual;
        if (mode === 'show') {
          moving = syncLift();
          drawShow(v, area, showState());
          panel(v, side, showPanel(v, showState()));
        } else if (mode === 'compare') {
          drawCompare(v, area, compareState());
          panel(v, side, comparePanel(v, compareState()));
        } else if (mode === 'share') {
          drawShare(v, area, shareState());
          panel(v, side, sharePanel(v, shareState()));
        } else if (mode === 'part') {
          drawPart(v, area, partState());
          panel(v, side, partPanel(v, partState()));
        } else if (mode === 'whole') {
          drawWhole(v, area, wholeState());
          panel(v, side, wholePanel(v, wholeState()));
        } else if (mode === 'mixed') {
          drawMixed(v, area, mixedState());
          panel(v, side, mixedPanel(v, mixedState()));
        } else if (mode === 'fair') {
          drawFair(v, area, fairState());
          panel(v, side, fairPanel(v, fairState()));
        } else {
          drawQuiz(v, area, quizState());
          panel(v, side, quizPanel(v, quizState()));
        }
        g.globalAlpha = 1;
        const keys: KeyTarget[] = ctx.locked ? [] : hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
        if (moving || cut.running || move.running || fill.running || fairMove.running) ctx.requestRender();
      },

      destroy: () => surface.destroy(),
    };
  },
});
