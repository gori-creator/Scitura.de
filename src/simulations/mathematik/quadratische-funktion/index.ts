import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { holdFormulas, num, sumText, type Lang } from '../../../sim-core/math';
import { archTerm, drawArch } from './scene-arch';
import { drawBrake } from './scene-brake';
import { CLASSIC, createClassic } from './scene-classic';
import { drawShift, SHIFT_STEPS } from './scene-shift';
import { drawSketch } from './scene-sketch';
import { drawZeros } from './scene-zeros';
import { STRINGS } from './strings';
import { checkTask, makeTask, vertexText, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';
import { archY, EQUATIONS, stopping, ZERO_STEPS, zeroSteps, type Ground, type Method } from './views';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);
const old = is(...CLASSIC);

/**
 * Quadratische Funktion in Scheitelpunktform f(x) = a(x − d)² + e oder in
 * allgemeiner Form f(x) = ax² + bx + c. Beim Umschalten der Form wird die
 * Parabel umgerechnet und bleibt (bis auf Rundung) gleich. Dazu Verschieben mit
 * Wertetabelle, Nullstellen in Schritten, Brückenbogen, Bremsweg und Aufgaben.
 */
export default defineSimulation({
  id: 'quadratische-funktion',
  images: { field: 'sportplatz.webp', ball: 'ball.webp', thrower: 'person-wirft.webp', bus: 'bus.webp', car: 'auto.webp' },
  dragHint: true,
  // Am Handy hochkant: Graph oben, Karten darunter
  layout: { aspect: 1.6, aspectNarrow: 0.58 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'explore', label: L('Parabel verändern', 'Change the parabola') },
        { value: 'shift', label: L('Verschieben mit Wertetabelle', 'Shifting with a table of values') },
        { value: 'zeros', label: L('Nullstellen berechnen', 'Calculating zeros') },
        { value: 'line', label: L('Parabel und Gerade', 'Parabola and line') },
        { value: 'throw', label: L('Wurfparabel', 'Throwing a ball') },
        { value: 'arch', label: L('Brückenbogen', 'Bridge arch') },
        { value: 'brake', label: L('Bremsweg', 'Braking distance') },
        { value: 'match', label: L('Spiel: Parabel treffen', 'Game: match the parabola') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'explore',
    },
    { key: 'm', type: 'number', label: L('Steigung der Geraden m', 'Slope of the line m'), min: -5, max: 5, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'line' },
    { key: 'n', type: 'number', label: L('y-Achsenabschnitt n', 'y-intercept n'), min: -8, max: 8, step: 0.1, default: 2, visibleIf: (v) => v.mode === 'line' },
    { key: 'q', type: 'number', label: L('Parabel Nr.', 'Parabola no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'match' },
    {
      key: 'form',
      type: 'choice',
      label: L('Darstellung', 'Form'),
      options: [
        { value: 'scheitel', label: L('Scheitelpunktform', 'Vertex form') },
        { value: 'allgemein', label: L('Allgemeine Form', 'Standard form') },
      ],
      default: 'scheitel',
      visibleIf: (v) => v.mode === 'explore' || v.mode === 'line',
    },
    {
      key: 'a',
      type: 'number',
      label: L('Streckfaktor a', 'Stretch factor a'),
      help: L('a > 0: nach oben geöffnet, a < 0: nach unten geöffnet', 'a > 0: opens upwards, a < 0: opens downwards'),
      min: -3,
      max: 3,
      step: 0.1,
      default: 1,
      visibleIf: is(...CLASSIC, 'shift'),
    },
    {
      key: 'd',
      type: 'number',
      label: L('Verschiebung in x-Richtung d', 'Horizontal shift d'),
      min: -8,
      max: 8,
      step: 0.1,
      default: 0,
      visibleIf: (v) => (v.form === 'scheitel' && old(v)) || v.mode === 'throw' || v.mode === 'match' || v.mode === 'shift',
    },
    {
      key: 'e',
      type: 'number',
      label: L('Verschiebung in y-Richtung e', 'Vertical shift e'),
      min: -8,
      max: 8,
      step: 0.1,
      default: 0,
      visibleIf: (v) => (v.form === 'scheitel' && old(v)) || v.mode === 'throw' || v.mode === 'match' || v.mode === 'shift',
    },
    {
      key: 'b',
      type: 'number',
      label: L('Koeffizient b', 'Coefficient b'),
      min: -20,
      max: 20,
      step: 0.1,
      default: 0,
      visibleIf: (v) => v.form === 'allgemein' && (v.mode === 'explore' || v.mode === 'line'),
    },
    {
      key: 'c',
      type: 'number',
      label: L('Absolutglied c', 'Constant term c'),
      min: -20,
      max: 20,
      step: 0.1,
      default: 0,
      visibleIf: (v) => v.form === 'allgemein' && (v.mode === 'explore' || v.mode === 'line'),
    },
    {
      key: 'notation',
      type: 'choice',
      group: 'view',
      label: L('Schreibweise der Scheitelpunktform', 'Notation of the vertex form'),
      options: [
        { value: 'minus', label: L('a(x − d)² + e', 'a(x − d)² + e') },
        { value: 'plus', label: L('a(x + d)² + e', 'a(x + d)² + e') },
      ],
      default: 'minus',
      help: L(
        'Bei „x + d“ (so in manchen Lehrplänen und Lehrwerken) verschiebt ein positives d nach links.',
        'With “x + d” (as in some curricula and textbooks), a positive d shifts the graph to the left.',
      ),
      visibleIf: (v) => v.form === 'scheitel' && old(v),
    },
    { key: 'normal', type: 'boolean', group: 'view', label: L('Normalparabel y = x² zum Vergleich', 'Standard parabola y = x² for comparison'), default: true, visibleIf: (v) => v.mode === 'explore' || v.mode === 'match' },
    { key: 'axis', type: 'boolean', group: 'view', label: L('Symmetrieachse', 'Axis of symmetry'), default: true, visibleIf: old },
    { key: 'zeros', type: 'boolean', group: 'view', label: L('Nullstellen', 'Zeros'), default: true, visibleIf: old },
    { key: 'step', type: 'boolean', group: 'view', label: L('Streckfaktor-Dreieck (1 nach rechts, a nach oben)', 'Stretch triangle (1 right, a up)'), default: false, visibleIf: old },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: true, visibleIf: old },
    { key: 'vs', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SHIFT_STEPS, step: 1, default: 1, visibleIf: is('shift') },
    { key: 'gl', type: 'number', label: L('Gleichung Nr.', 'Equation no.'), min: 1, max: EQUATIONS.length, step: 1, default: 1, visibleIf: is('zeros') },
    {
      key: 've',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'pq', label: L('pq-Formel', 'pq formula') },
        { value: 'abc', label: L('abc-Formel', 'Quadratic formula') },
        { value: 'complete', label: L('Quadratische Ergänzung', 'Completing the square') },
      ],
      default: 'pq',
      visibleIf: is('zeros'),
    },
    { key: 'zs', type: 'number', label: L('Schritt', 'Step'), min: 1, max: ZERO_STEPS, step: 1, default: 1, visibleIf: is('zeros') },
    { key: 'bw', type: 'number', label: L('Breite des Bogens', 'Width of the arch'), min: 20, max: 120, step: 5, default: 60, unit: 'm', visibleIf: is('arch') },
    { key: 'bh', type: 'number', label: L('Höhe des Bogens', 'Height of the arch'), min: 5, max: 40, step: 1, default: 20, unit: 'm', visibleIf: is('arch') },
    { key: 'bx', type: 'number', label: L('Stelle, vom linken Fuß aus', 'Place, from the left foot'), min: 0, max: 120, step: 1, default: 12, unit: 'm', visibleIf: is('arch') },
    {
      key: 'or',
      type: 'choice',
      label: L('Ursprung', 'Origin'),
      options: [
        { value: 'middle', label: L('in der Mitte', 'in the middle') },
        { value: 'foot', label: L('am linken Fuß', 'at the left foot') },
      ],
      default: 'middle',
      visibleIf: is('arch'),
    },
    { key: 'bv', type: 'number', label: L('Tempo', 'Speed'), min: 10, max: 130, step: 10, default: 100, unit: 'km/h', visibleIf: is('brake') },
    {
      key: 'gr',
      type: 'choice',
      label: L('Straße', 'Road'),
      options: [
        { value: 'dry', label: L('trocken', 'dry') },
        { value: 'wet', label: L('nass', 'wet') },
        { value: 'snow', label: L('Schnee', 'snow') },
      ],
      default: 'dry',
      visibleIf: is('brake'),
    },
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
  ],
  hint: (v) => {
    if (v.mode === 'line') return L('Tipp: Zieh die beiden Punkte der Geraden – wie viele Schnittpunkte gibt es?', 'Tip: Drag the two points of the line – how many intersection points are there?');
    if (v.mode === 'throw') return L('Tipp: Ändere den höchsten Punkt (d | e) und a, dann tippe auf „Werfen“.', 'Tip: Change the highest point (d | e) and a, then tap “Throw”.');
    if (v.mode === 'match') return L('Tipp: Zieh den Scheitel S und den hohlen Punkt, bis deine Parabel auf der orangen liegt.', 'Tip: Drag the vertex S and the hollow point until your parabola lies on the orange one.');
    if (v.mode === 'shift') return L('Tipp: Tippe auf „Nächster Schritt“ und such in der Tabelle die Null.', 'Tip: Tap “Next step” and look for the zero in the table.');
    if (v.mode === 'zeros') return L('Tipp: Tippe auf „Nächster Schritt“. Vergleiche danach die drei Verfahren.', 'Tip: Tap “Next step”. Then compare the three methods.');
    if (v.mode === 'arch') return L('Tipp: Verschieb die Stelle und wechsle den Ursprung. Der Bogen bleibt gleich, die Gleichung nicht.', 'Tip: Move the place and change the origin. The arch stays the same, the equation does not.');
    if (v.mode === 'brake') return L('Tipp: Tippe auf „Bremsen“. Oben fährt das Auto mit halbem Tempo.', 'Tip: Tap “Brake”. The upper car drives at half the speed.');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „−1/2“.', 'Tip: Fractions work too, e.g. “−1/2”.');
    return L('Tipp: Zieh den Scheitel S oder den hohlen Punkt rechts daneben (Streckfaktor a).', 'Tip: Drag the vertex S or the hollow point to its right (stretch factor a).');
  },
  actions: [
    { id: 'throw', label: L('Werfen', 'Throw'), primary: true, visibleIf: (v) => v.mode === 'throw' },
    { id: 'newq', label: L('Neue Parabel', 'New parabola'), primary: true, visibleIf: (v) => v.mode === 'match' },
    { id: 'reveal', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'match' },
    { id: 'nextstep', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => (v.mode === 'shift' && Number(v.vs) < SHIFT_STEPS) || (v.mode === 'zeros' && Number(v.zs) < ZERO_STEPS) },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('shift', 'zeros') },
    { id: 'brake', label: L('Bremsen', 'Brake'), primary: true, visibleIf: is('brake') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'line', label: L('Parabel und Gerade', 'Parabola and line'), spoiler: true },
    { key: 'throwInfo', label: L('Wurf', 'Throw'), spoiler: true },
    { key: 'game', label: L('Spiel', 'Game') },
    { key: 'vertexForm', label: L('Scheitelpunktform', 'Vertex form'), spoiler: true },
    { key: 'generalForm', label: L('Allgemeine Form', 'Standard form'), spoiler: true },
    { key: 'factored', label: L('Linearfaktorform', 'Factored form'), spoiler: true },
    { key: 'vertex', label: L('Scheitelpunkt', 'Vertex'), spoiler: true },
    { key: 'zeros', label: L('Nullstellen', 'Zeros'), spoiler: true },
    { key: 'disc', label: L('Diskriminante b² − 4ac', 'Discriminant b² − 4ac'), spoiler: true },
    { key: 'shape', label: L('Form der Parabel', 'Shape') },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'quest', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'normal', label: L('Normalparabel', 'Standard parabola'), values: {} },
    { id: 'down', label: L('Nach unten geöffnet, gestaucht', 'Opens downwards, compressed'), values: { a: -0.5, d: 1, e: 3 } },
    { id: 'shifted', label: L('Verschobene Normalparabel', 'Shifted standard parabola'), values: { d: -2, e: -3 } },
    { id: 'no-zeros', label: L('Keine Nullstellen', 'No zeros'), values: { a: 0.5, d: 1, e: 2 } },
    { id: 'double', label: L('Doppelte Nullstelle', 'Double zero'), values: { a: 2, d: 1.5, e: 0 } },
    { id: 'general', label: L('Allgemeine Form', 'Standard form'), values: { form: 'allgemein', a: 1, b: -2, c: -3 } },
    { id: 'line', label: L('Parabel und Gerade', 'Parabola and line'), values: { mode: 'line', a: 1, d: 0, e: 0, m: 1, n: 2 } },
    { id: 'throw', label: L('Wurfparabel', 'Throwing a ball'), values: { mode: 'throw', a: -0.1, d: 6, e: 5 } },
    { id: 'match', label: L('Spiel: Parabel treffen', 'Game: match the parabola'), values: { mode: 'match', q: 1, a: 1, d: 0, e: 0 } },
    { id: 'shift', label: L('Warum nach rechts?', 'Why to the right?'), values: { mode: 'shift', a: 1, d: 3, e: 0, vs: 2 } },
    { id: 'shift2', label: L('Alle drei Veränderungen', 'All three changes'), values: { mode: 'shift', a: 0.5, d: -2, e: -3, vs: 4 } },
    { id: 'zeros', label: L('Nullstellen mit pq-Formel', 'Zeros with the pq formula'), values: { mode: 'zeros', zs: 4 } },
    { id: 'zeros2', label: L('Quadratisch ergänzen', 'Completing the square'), values: { mode: 'zeros', gl: 2, ve: 'complete', zs: 3 } },
    { id: 'zeros3', label: L('Keine Lösung', 'No solution'), values: { mode: 'zeros', gl: 4, zs: 4 } },
    { id: 'arch', label: L('Brückenbogen', 'Bridge arch'), values: { mode: 'arch' } },
    { id: 'arch2', label: L('Ursprung am linken Fuß', 'Origin at the left foot'), values: { mode: 'arch', or: 'foot', bw: 100, bh: 25, bx: 70 } },
    { id: 'brake', label: L('Bremsweg bei 100 km/h', 'Braking from 100 km/h'), values: { mode: 'brake' } },
    { id: 'brake2', label: L('Bremsen auf Schnee', 'Braking on snow'), values: { mode: 'brake', bv: 50, gr: 'snow' } },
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
    const img = (key: 'bus' | 'car') => ctx.images.get(key) ?? undefined;
    /** x-Koordinate des Scheitels, je nach Schreibweise der Klammer. */
    const shiftX = () => (p.notation === 'plus' ? -p.d : p.d) || 0;
    const point = (x: number, y: number) => ctx.fmt.point(x, y);

    /* ───── Bremsen: 0 … 1 bis zum Stillstand ───── */
    const ride = new Tween(3000, ease.linear);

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
      for (const key of ['where', 'result', 'quest', 'fb']) ctx.readout(key, null);
      if (isClassic()) return;
      for (const key of ['task', 'line', 'throwInfo', 'game', 'vertexForm', 'generalForm', 'factored', 'vertex', 'zeros', 'disc', 'shape']) ctx.readout(key, null);
      if (p.mode === 'shift') {
        ctx.readout('where', `y = ${vertexText(p.a, shiftX(), p.e, lang)}`);
        ctx.readout('result', p.a === 0 ? say('keine Parabel', 'not a parabola') : `S${point(shiftX(), p.e)}`);
      } else if (p.mode === 'zeros') {
        const [a, b, c] = EQUATIONS[p.gl - 1]!;
        ctx.readout('where', `${sumText([[a, 'x²'], [b, 'x'], [c, '']], lang)} = 0`);
        ctx.readout('result', zeroSteps(a, b, c, 'pq', lang)[3]!.lines.join(', '));
      } else if (p.mode === 'arch') {
        const x = Math.min(p.bw, p.bx);
        ctx.readout('where', say(`Bogen ${p.bw} m breit, ${p.bh} m hoch`, `arch ${p.bw} m wide, ${p.bh} m high`));
        ctx.readout('result', `${archTerm(p.bw, p.bh, p.or === 'middle', lang)}; ${say('Höhe an der Stelle', 'height at this place')} ${ctx.fmt.rel(archY(p.bw, p.bh, x), 2) === '=' ? '' : '≈ '}${num(archY(p.bw, p.bh, x), lang, 2)} m`);
      } else if (p.mode === 'brake') {
        const s = stopping(p.bv, p.gr as Ground);
        const road = { dry: say('trockene', 'dry'), wet: say('nasse', 'wet'), snow: say('verschneite', 'snowy') }[p.gr as Ground];
        ctx.readout('where', say(`${p.bv} km/h, ${road} Straße`, `${p.bv} km/h, ${road} road`));
        ctx.readout('result', say(`Bremsweg rund ${num(s.brake, lang, 1)} m, Anhalteweg rund ${num(s.brake + s.react, lang, 1)} m`, `braking distance about ${num(s.brake, lang, 1)} m, stopping distance about ${num(s.brake + s.react, lang, 1)} m`));
      } else {
        ctx.readout('quest', task.question[lang]);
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
          figure: (r) => drawSketch(v, r, task.sketch, { bus: img('bus'), car: img('car') }),
        });
        return;
      }
      sheet.leave();
      const secret = ctx.hidden;
      if (p.mode === 'shift') drawShift(v, W, H, { a: p.a, d: shiftX(), e: p.e, step: p.vs, secret });
      else if (p.mode === 'zeros') drawZeros(v, W, H, { no: p.gl, method: p.ve as Method, step: p.zs, secret });
      else if (p.mode === 'arch') drawArch(v, W, H, { w: p.bw, h: p.bh, x: p.bx, middle: p.or === 'middle', secret, bus: img('bus') });
      else drawBrake(v, W, H, { v: p.bv, ground: p.gr as Ground, t: ride.running ? ride.value : 1, secret, car: img('car') });
      if (ride.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('mode') || changed.has('bv') || changed.has('gr')) ride.finish();
        // Von Hand gewechselt, aber nichts verschoben: mit einer verschobenen Parabel beginnen
        if (source === 'input' && changed.has('mode') && p.mode === 'shift' && p.d === 0) ctx.set({ a: 0.5, d: p.notation === 'plus' ? -3 : 3, e: -2 });
        if (source === 'input' && changed.has('gl')) ctx.set({ zs: 1 });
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
        } else if (id === 'nextstep') ctx.set(p.mode === 'shift' ? { vs: Math.min(SHIFT_STEPS, p.vs + 1) } : { zs: Math.min(ZERO_STEPS, p.zs + 1) });
        else if (id === 'restart') ctx.set(p.mode === 'shift' ? { vs: 1 } : { zs: 1 });
        else if (id === 'brake') ride.play();
        updateReadouts();
        ctx.requestRender();
      },

      resetView: () => classic.resetView(),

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
