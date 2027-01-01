import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { FUNCTIONS, SIDES, sameLimit, normalLine, slopeAngle, tangentLine, TRAIL, trail, trailSlope, type SideId } from './model';
import { holdFormulas } from '../../../sim-core/math';
import { AREA_STEPS, drawArea } from './scene-area';
import { createClassic } from './scene-classic';
import { drawHillRide } from './scene-hill';
import { drawLines, LINE_RANGES, lineText, type LineFn } from './scene-line';
import { drawSides, quotient } from './scene-sides';
import { drawSketch } from './scene-sketch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { rel, type Grip, type View } from '../../../sim-core/math-view';

const L = (de: string, en: string) => ({ de, en });

/** Die vier ursprünglichen Ansichten liegen in `scene-classic.ts`. */
const CLASSIC = ['secant', 'zoom', 'speed', 'fit'];

type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);

/**
 * Von der Sekante zur Tangente: Der Differenzenquotient
 * (f(x₀ + h) − f(x₀)) / h ist die Steigung der Sekante durch P und Q. Für
 * h → 0 wird aus der Sekante die Tangente in P.
 */
export default defineSimulation({
  id: 'sekante-tangente',
  images: { car: 'auto.webp', bike: 'fahrrad.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'hill',
  dragHint: true,
  layout: { aspect: 1.65, aspectNarrow: 0.62 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'secant', label: L('Sekante wird Tangente', 'Secant becomes tangent') },
        { value: 'area', label: L('h-Methode als Fläche', 'First principles as an area') },
        { value: 'zoom', label: L('Lupe: Graph wird gerade', 'Magnifier: the graph gets straight') },
        { value: 'sides', label: L('Von links und rechts', 'From the left and the right') },
        { value: 'line', label: L('Gleichung von Tangente und Normale', 'Equation of tangent and normal') },
        { value: 'speed', label: L('Geschwindigkeit eines Autos', 'Speed of a car') },
        { value: 'hill', label: L('Steigung am Berg', 'Gradient on a hill') },
        { value: 'fit', label: L('Spiel: Tangente anlegen', 'Game: place the tangent') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'secant',
    },
    { key: 'zl', type: 'number', label: L('Vergrößerung der Lupe', 'Magnification'), min: 0, max: 6, step: 1, default: 2, display: (v: number) => `${2 ** v}×`, visibleIf: (v) => v.mode === 'zoom' },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'fit' },
    { key: 'mu', type: 'number', label: L('Deine Steigung', 'Your slope'), min: -8, max: 8, step: 0.05, default: 0, visibleIf: (v) => v.mode === 'fit' },
    {
      key: 'fn',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'x2', label: L('f(x) = x²', 'f(x) = x²') },
        { value: 'cubic', label: L('f(x) = 0,25x³ − x', 'f(x) = 0.25x³ − x') },
        { value: 'sin', label: L('f(x) = sin x', 'f(x) = sin x') },
        { value: 'exp', label: L('f(x) = eˣ', 'f(x) = eˣ') },
        { value: 'abs', label: L('f(x) = |x| (Knick)', 'f(x) = |x| (kink)') },
      ],
      default: 'x2',
      visibleIf: (v) => v.mode === 'secant' || v.mode === 'zoom',
    },
    { key: 'x0', type: 'number', label: L('Stelle x₀ (beim Auto: Zeitpunkt t₀ in s)', 'Point x₀ (for the car: time t₀ in s)'), min: -3.5, max: 7, step: 0.01, default: 1, visibleIf: is('secant', 'zoom', 'speed') },
    { key: 'h', type: 'number', label: L('Abstand h', 'Distance h'), min: -3, max: 3, step: 0.001, default: 1.5, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'triangle', type: 'boolean', group: 'view', label: L('Steigungsdreieck', 'Slope triangle'), default: true, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'tangent', type: 'boolean', group: 'view', label: L('Tangente einzeichnen', 'Show tangent'), default: false, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'trace', type: 'boolean', group: 'view', label: L('Ableitungsgraph f′ entstehen lassen', 'Trace the derivative f′'), default: false, visibleIf: (v) => v.mode === 'secant' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: true, visibleIf: is(...CLASSIC) },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: AREA_STEPS, step: 1, default: 1, visibleIf: is('area') },
    { key: 'ax', type: 'number', label: L('Seite x₀', 'Side x₀'), min: 1, max: 4, step: 0.5, default: 3, visibleIf: is('area') },
    { key: 'ah', type: 'number', label: L('Zuwachs h', 'Increase h'), min: 0.01, max: 1.5, step: 0.01, default: 1, visibleIf: is('area') },
    {
      key: 'sf',
      type: 'choice',
      label: L('Graph', 'Graph'),
      options: [
        { value: 'x2', label: L('Parabel x²', 'Parabola x²') },
        { value: 'abs', label: L('Betrag |x|', 'Absolute value |x|') },
        { value: 'bend', label: L('Zwei Terme mit Knick', 'Two terms with a kink') },
        { value: 'smooth', label: L('Zwei Terme, glatt', 'Two terms, smooth') },
        { value: 'root3', label: L('Kubikwurzel ∛x', 'Cube root ∛x') },
        { value: 'jump', label: L('Sprung', 'Jump') },
      ],
      default: 'abs',
      visibleIf: is('sides'),
    },
    { key: 'sh', type: 'number', label: L('Abstand h', 'Distance h'), min: 0.01, max: 2, step: 0.01, default: 1.2, visibleIf: is('sides') },
    {
      key: 'lf',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'x2', label: L('f(x) = x²', 'f(x) = x²') },
        { value: 'cubic', label: L('f(x) = 0,25x³ − x', 'f(x) = 0.25x³ − x') },
        { value: 'sin', label: L('f(x) = sin x', 'f(x) = sin x') },
        { value: 'exp', label: L('f(x) = eˣ', 'f(x) = eˣ') },
      ],
      default: 'x2',
      visibleIf: is('line'),
    },
    { key: 'lx', type: 'number', label: L('Stelle x₀', 'Point x₀'), min: -3.2, max: 6.5, step: 0.1, default: 1, visibleIf: is('line') },
    { key: 'nor', type: 'boolean', group: 'view', label: L('Normale einzeichnen', 'Show normal'), default: true, visibleIf: is('line') },
    { key: 'bx', type: 'number', label: L('Ort des Fahrrads x', 'Position of the bike x'), min: 0, max: TRAIL, step: 1, default: 35, unit: 'm', visibleIf: is('hill') },
    { key: 'bd', type: 'number', label: L('Abstand zum Fähnchen Δx', 'Distance to the flag Δx'), min: 0, max: 100, step: 5, default: 50, unit: 'm', visibleIf: is('hill') },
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
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. 2,5 oder −1/2', 'e.g. 2.5 or −1/2'), visibleIf: is('train') },
    { key: 'show', type: 'boolean', group: 'view', label: L('Ergebnisse im Bild', 'Results in the picture'), default: true, visibleIf: (v) => v.mode !== 'fit' && v.mode !== 'train' },
  ],
  hint: (v) => {
    if (v.mode === 'zoom') return L('Tipp: Zoom in die Lupe hinein – irgendwann sieht der Graph aus wie eine Gerade: die Tangente.', 'Tip: Zoom into the magnifier – at some point the graph looks like a straight line: the tangent.');
    if (v.mode === 'speed') return L('Tipp: Zieh P oder Q. Die Sekante zeigt die Durchschnittsgeschwindigkeit, die Tangente die Anzeige des Tachos.', 'Tip: Drag P or Q. The secant shows the average speed, the tangent the speedometer reading.');
    if (v.mode === 'fit') return L('Tipp: Dreh die Gerade am Griff, bis sie den Graphen in P nur berührt, und tippe auf „Prüfen“.', 'Tip: Turn the line by its handle until it just touches the graph at P, then tap “Check”.');
    if (v.mode === 'area') return L('Tipp: Geh Schritt für Schritt vor. Zieh an der Ecke, um h zu ändern.', 'Tip: Go step by step. Drag the corner to change h.');
    if (v.mode === 'sides') return L('Tipp: Zieh Q₂ an P heran und vergleiche die beiden Spalten.', 'Tip: Drag Q₂ towards P and compare the two columns.');
    if (v.mode === 'line') return L('Tipp: Zieh P am Graphen entlang. Wo ist die Tangente waagrecht?', 'Tip: Drag P along the graph. Where is the tangent horizontal?');
    if (v.mode === 'hill') return L('Tipp: Zieh das Fahrrad oder tippe auf „Abspielen“.', 'Tip: Drag the bike or tap “Play”.');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „−1/2“.', 'Tip: Fractions work too, e.g. “−1/2”.');
    return L('Tipp: Zieh die Punkte P und Q – wird h klein, wird die Sekante zur Tangente.', 'Tip: Drag points P and Q – as h gets small, the secant becomes the tangent.');
  },
  actions: [
    { id: 'limit', label: L('h → 0', 'h → 0'), primary: true, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { id: 'back', label: L('h zurücksetzen', 'Reset h'), visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { id: 'zoomin', label: L('Hineinzoomen', 'Zoom in'), primary: true, visibleIf: (v) => v.mode === 'zoom' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'fit' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: (v) => v.mode === 'fit' },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'area' && Number(v.st) < AREA_STEPS },
    { id: 'shrink', label: L('h → 0', 'h → 0'), primary: true, visibleIf: (v) => v.mode === 'sides' || (v.mode === 'area' && Number(v.st) === AREA_STEPS) },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('area', 'sides') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  readouts: [
    { key: 'dq', label: L('Differenzenquotient (Sekantensteigung)', 'Difference quotient (secant slope)') },
    { key: 'table', label: L('Annäherung für kleiner werdendes h', 'Approximation as h gets smaller') },
    { key: 'tangent', label: L('Tangentensteigung f′(x₀)', 'Tangent slope f′(x₀)'), spoiler: true },
    { key: 'speed', label: L('Geschwindigkeit', 'Speed') },
    { key: 'gap', label: L('Lupe', 'Magnifier') },
    { key: 'fit', label: L('Spiel', 'Game') },
    { key: 'where', label: L('Stelle', 'Point') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'start', label: L('Parabel', 'Parabola'), values: {} },
    { id: 'negative', label: L('h negativ', 'Negative h'), values: { h: -1.5 } },
    { id: 'cubic', label: L('Kubische Funktion', 'Cubic function'), values: { fn: 'cubic', x0: -1, h: 2 } },
    { id: 'sine', label: L('Sinus mit Ableitungsgraph', 'Sine with derivative'), values: { fn: 'sin', x0: 0.5, h: 1, trace: true } },
    { id: 'exp', label: L('e-Funktion', 'Exponential function'), values: { fn: 'exp', x0: 0, h: 1.2, tangent: true } },
    { id: 'kink', label: L('Knick bei |x|', 'Kink of |x|'), values: { fn: 'abs', x0: 0, h: 1 } },
    { id: 'zoom', label: L('Lupe an der Parabel', 'Magnifier on the parabola'), values: { mode: 'zoom', fn: 'x2', x0: 1, zl: 2 } },
    { id: 'speed', label: L('Auto: Durchschnitt und Tacho', 'Car: average and speedometer'), values: { mode: 'speed', x0: 2, h: 2, tangent: true } },
    { id: 'fit', label: L('Spiel: Tangente anlegen', 'Game: place the tangent'), values: { mode: 'fit', q: 1, mu: 0 } },
    { id: 'area', label: L('Das Quadrat wächst', 'The square grows'), values: { mode: 'area', st: 2 } },
    { id: 'area3', label: L('Zuwachs durch h teilen', 'Divide the increase by h'), values: { mode: 'area', st: 3, ah: 0.5 } },
    { id: 'bend', label: L('Zwei Terme mit Knick', 'Two terms with a kink'), values: { mode: 'sides', sf: 'bend', sh: 0.8 } },
    { id: 'smooth', label: L('Zwei Terme, glatt', 'Two terms, smooth'), values: { mode: 'sides', sf: 'smooth', sh: 1 } },
    { id: 'root3', label: L('Senkrechte Tangente', 'Vertical tangent'), values: { mode: 'sides', sf: 'root3', sh: 0.5 } },
    { id: 'jump', label: L('Sprungstelle', 'Jump'), values: { mode: 'sides', sf: 'jump', sh: 1 } },
    { id: 'line', label: L('Tangente an x² bei 1', 'Tangent to x² at 1'), values: { mode: 'line' } },
    { id: 'flat', label: L('Waagrechte Tangente', 'Horizontal tangent'), values: { mode: 'line', lx: 0 } },
    { id: 'linesin', label: L('Tangente am Sinus', 'Tangent to sine'), values: { mode: 'line', lf: 'sin', lx: 0 } },
    { id: 'hill', label: L('Mountainbike: bergauf', 'Mountain bike: uphill'), values: { mode: 'hill' } },
    { id: 'down', label: L('Steilste Abfahrt', 'Steepest descent'), values: { mode: 'hill', bx: 150, bd: 50 } },
    { id: 'train', label: L('Üben: Aufgaben', 'Practice: exercises'), values: { mode: 'train', an: 1 } },
    { id: 'train2', label: L('Üben: erhöhtes Niveau', 'Practice: advanced level'), values: { mode: 'train', nv: '2', an: 1 } },
  ],
  resultsParam: 'show',
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const isClassic = () => CLASSIC.includes(p.mode);
    const classic = createClassic(ctx, surface);
    const view = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt, say, compact: surface.width < 600 });

    /* Ziehbarer Punkt der neuen Ansichten */
    let grip: Grip | null = null;
    let dragging = false;
    const near = (x: number, y: number) => !!grip && !ctx.locked && !isClassic() && Math.hypot(x - grip.x, y - grip.y) <= 28;
    surface.addTarget({
      contains: (x, y) => near(x, y),
      pointerDown: (e) => (dragging = near(e.px, e.py)),
      pointerMove: (e) => {
        if (dragging) grip?.drag(e.px, e.py);
      },
      pointerUp: () => {
        dragging = false;
      },
      hover: (e) => surface.setCursor(e && near(e.px, e.py) ? 'grab' : ''),
      wheel: () => false,
    });

    /* Animation h → 0: Zwischenstand nur im Bild, der Regler springt am Ende auf 0,01 */
    const shrink = new Tween(2200, ease.inOutCubic);
    let hFrom = 1;
    let shrinking = false;
    const hKey = () => (p.mode === 'area' ? 'ah' : 'sh');
    const hNow = () => (shrinking ? hFrom * (0.01 / hFrom) ** shrink.value : p[hKey()]);

    /** Fahrrad: genauer Ort während der Fahrt (der Regler hat ganze Meter). */
    let ride = p.bx;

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

    const clampLine = (x: number) => {
      const [a, b] = LINE_RANGES[p.lf as LineFn].x0;
      return Math.round(Math.max(a, Math.min(b, x)) * 10) / 10;
    };

    /** Ergebnisse unter der Bühne für die neuen Ansichten. */
    function updateReadouts(): void {
      for (const key of ['where', 'result', 'task', 'fb']) ctx.readout(key, null);
      if (isClassic()) return;
      for (const key of ['dq', 'table', 'tangent', 'speed', 'gap', 'fit']) ctx.readout(key, null);
      const v = view();
      if (p.mode === 'area') {
        const h = hNow();
        ctx.readout('where', `x₀ = ${fmt.num(p.ax)}, h ${fmt.rel(h, 3)} ${fmt.num(h, 3)}`);
        ctx.readout('result', `m = 2x₀ + h ${fmt.rel(2 * p.ax + h, 3)} ${fmt.num(2 * p.ax + h, 3)}, f′(x₀) = 2x₀ = ${fmt.num(2 * p.ax)}`);
      } else if (p.mode === 'sides') {
        const id = p.sf as SideId;
        const h = hNow();
        ctx.readout('where', `x₀ = ${fmt.num(SIDES[id].at)}, h ${fmt.rel(h, 3)} ${fmt.num(h, 3)}`);
        ctx.readout('result', `${say('links', 'left')}: m ${rel(v, quotient(id, h, -1), 3)}, ${say('rechts', 'right')}: m ${rel(v, quotient(id, h, 1), 3)}. ${sameLimit(SIDES[id]) ? say('Differenzierbar.', 'Differentiable.') : say('Nicht differenzierbar.', 'Not differentiable.')}`);
      } else if (p.mode === 'line') {
        const def = FUNCTIONS[p.lf as LineFn];
        const t = tangentLine(def.f, def.df, p.lx);
        const n = normalLine(def.f, def.df, p.lx);
        ctx.readout('where', `x₀ = ${fmt.num(p.lx)}, f(x₀) ${rel(v, def.f(p.lx))}`);
        const eq = (a: number, b: number) => `y ${fmt.rel(a, 2) === '=' && fmt.rel(b, 2) === '=' ? '=' : '≈'} ${lineText(v, a, b)}`;
        ctx.readout('result', `${say('Tangente', 'Tangent')}: ${eq(t.m, t.b)}${p.nor ? `; ${say('Normale', 'Normal')}: ${n ? eq(n.m, n.b) : `x = ${fmt.num(p.lx)}`}` : ''}`);
      } else if (p.mode === 'hill') {
        const m = trailSlope(p.bx);
        ctx.readout('where', `x = ${fmt.num(p.bx)} m, H ${fmt.rel(trail(p.bx), 1)} ${fmt.num(trail(p.bx), 1)} m`);
        ctx.readout('result', `${say('Steigung', 'Gradient')} ${fmt.rel(m * 100, 0)} ${fmt.num(m * 100, 0)}${say(' %', '%')}, α ${fmt.rel(slopeAngle(m), 1)} ${fmt.num(slopeAngle(m), 1)}°`);
      } else {
        ctx.readout('task', task.question[lang]);
        ctx.readout('fb', feedback());
      }
    }

    function drawNew(): void {
      const W = surface.width;
      const H = surface.height;
      grip = null;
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
          figure: (r) => drawSketch(v, r, task.sketch),
        });
        return;
      }
      sheet.leave();
      const secret = !p.show || ctx.hidden;
      const edit = (values: Parameters<typeof ctx.set>[0]) => {
        shrinking = false;
        ctx.set(values);
        updateReadouts();
        ctx.requestRender();
      };
      const hIn = (h: number, max: number) => Math.round(Math.max(0.01, Math.min(max, h)) * 100) / 100;
      if (p.mode === 'area') grip = drawArea(v, W, H, { x0: p.ax, h: hNow(), step: p.st, secret, setH: (h) => edit({ ah: hIn(h, 1.5) }) });
      else if (p.mode === 'sides') grip = drawSides(v, W, H, { id: p.sf as SideId, h: hNow(), secret, setH: (h) => edit({ sh: hIn(h, 2) }) });
      else if (p.mode === 'line') grip = drawLines(v, W, H, { fn: p.lf as LineFn, x0: p.lx, normal: p.nor, secret, setX: (x) => edit({ lx: clampLine(x) }) });
      else {
        const bike = ctx.images.get('bike') ?? undefined;
        grip = drawHillRide(v, W, H, { x: ride, d: p.bd, secret, bike, setX: (x) => edit({ bx: (ride = Math.round(Math.max(0, Math.min(TRAIL, x)))) }) });
      }
      if (ctx.locked) grip = null;
    }

    return {
      update(changed, source) {
        if (source !== 'sim') ride = p.bx;
        if (source !== 'sim' && (changed.has('ah') || changed.has('sh') || changed.has('mode') || changed.has('sf'))) shrinking = false;
        if (changed.has('mode') && source !== 'init' && p.mode !== 'hill') ctx.clock.pause();
        if (source === 'input' && changed.has('lf') && clampLine(p.lx) !== p.lx) ctx.set({ lx: clampLine(p.lx) });
        if (source === 'input' && changed.has('lx') && clampLine(p.lx) !== p.lx) ctx.set({ lx: clampLine(p.lx) });
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        classic.update(changed, source);
        updateReadouts();
      },

      action(id) {
        if (id === 'checkt') return check();
        if (ctx.locked) return;
        if (id === 'newt') {
          ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, ans: '' });
          newTask();
        } else if (id === 'step') ctx.set({ st: Math.min(AREA_STEPS, p.st + 1) });
        else if (id === 'restart') {
          shrinking = false;
          ctx.set(p.mode === 'area' ? { st: 1, ah: 1 } : { sh: 1.2 });
        } else if (id === 'shrink') {
          hFrom = p[hKey()] <= 0.02 ? 1 : p[hKey()];
          shrinking = true;
          shrink.play();
        } else return classic.action(id);
        updateReadouts();
        ctx.requestRender();
      },

      tick(dt) {
        if (p.mode !== 'hill') return;
        ride += 14 * dt;
        if (ride > TRAIL) ride = 0;
        ctx.set({ bx: Math.round(ride) });
        updateReadouts();
        ctx.requestRender();
      },

      resetTime() {
        if (p.mode !== 'hill') return;
        ctx.set({ bx: (ride = 35) });
        updateReadouts();
        ctx.requestRender();
      },

      resetView: () => classic.resetView(),

      hiddenChange() {
        ctx.requestRender();
      },

      render() {
        classic.showControls(isClassic());
        if (isClassic()) {
          sheet.leave();
          grip = null;
          classic.render();
          return;
        }
        if (shrinking && !shrink.running) {
          shrinking = false;
          ctx.set({ [hKey()]: 0.01 });
        }
        surface.begin();
        drawNew();
        if (shrinking) {
          updateReadouts();
          ctx.requestRender();
        }
      },

      destroy: () => classic.destroy(),
    };
  },
});
