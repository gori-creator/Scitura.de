import { defineSimulation, formatNumber, formatPiFraction, mod, seededRandom, Surface, TapTarget, TaskSheet } from '../../../sim-core';
import { coterminal, exactTrig, nearestSpecial, slopeToDeg, snapRad, tanDefined } from './model';
import { holdTrig } from '../../../sim-core/math';
import { createClassic } from './scene-classic';
import { drawArc } from './scene-arc';
import { drawExact, type ExactKind, type Spot } from './scene-exact';
import { drawSketch } from './scene-sketch';
import { drawRamp, drawTanCurve } from './scene-tan';
import { drawTriangle } from './scene-tri';
import { drawTurns, MAX_TURN } from './scene-turns';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { trigValue, type Grip, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });
const TAU = Math.PI * 2;

/** Die vier ursprünglichen Ansichten liegen in `scene-classic.ts`. */
const CLASSIC = ['explore', 'symm', 'solve', 'quiz'];
/** Ansichten, in denen „Abspielen“ etwas bewegt. */
const MOVING = ['explore', 'symm', 'tri', 'arc', 'turns', 'tan'];
/** Stationen des Bogenmaß-Knopfs. */
const ARC_STEPS = [1, 2, 3, 3.14, 6.28];

type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);

/**
 * Einheitskreis: vom rechtwinkligen Dreieck über Bogenmaß, besondere Winkel,
 * mehrere Umdrehungen und Tangens bis zu Symmetrien, Gleichungen und Üben.
 */
export default defineSimulation({
  id: 'einheitskreis',
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as string),
  dragHint: true,
  layout: { aspect: 1.65, aspectNarrow: 0.56 },
  groups: [
    { id: 'show', label: L('Anzeige', 'Display') },
    { id: 'anim', label: L('Animation', 'Animation') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'explore', label: L('Sinus und Kosinus am Kreis', 'Sine and cosine on the circle') },
        { value: 'tri', label: L('Vom Dreieck zum Kreis', 'From the triangle to the circle') },
        { value: 'arc', label: L('Bogenmaß', 'Radians') },
        { value: 'exact', label: L('Besondere Winkel', 'Special angles') },
        { value: 'turns', label: L('Über 360° und negativ', 'Beyond 360° and negative') },
        { value: 'tan', label: L('Tangens und Steigung', 'Tangent and gradient') },
        { value: 'symm', label: L('Symmetrien', 'Symmetries') },
        { value: 'solve', label: L('Gleichung lösen', 'Solve an equation') },
        { value: 'quiz', label: L('Üben: Winkel finden', 'Practice: find the angle') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'explore',
    },
    { key: 'angle', type: 'number', label: L('Winkel α', 'Angle α'), min: 0, max: 360, step: 0.5, default: 30, unit: '°', visibleIf: is('explore', 'symm') },
    {
      key: 'rel',
      type: 'choice',
      label: L('Zugehöriger Winkel', 'Related angle'),
      options: [
        { value: 'y', label: L('180° − α', '180° − α') },
        { value: 'o', label: L('180° + α', '180° + α') },
        { value: 'x', label: L('360° − α', '360° − α') },
      ],
      default: 'y',
      visibleIf: is('symm'),
    },
    {
      key: 'fn',
      type: 'choice',
      label: L('Gleichung', 'Equation'),
      options: [
        { value: 'sin', label: L('sin α = c', 'sin α = c') },
        { value: 'cos', label: L('cos α = c', 'cos α = c') },
      ],
      default: 'sin',
      visibleIf: is('solve'),
    },
    { key: 'cv', type: 'number', label: L('Wert c', 'Value c'), min: -1, max: 1, step: 0.05, default: 0.5, visibleIf: is('solve') },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('quiz') },
    { key: 'tw', type: 'number', label: L('Winkel α', 'Angle α'), min: 0, max: 360, step: 1, default: 35, unit: '°', visibleIf: is('tri') },
    { key: 'hr', type: 'number', label: L('Länge der Hypotenuse r', 'Length of the hypotenuse r'), min: 1, max: 3, step: 0.5, default: 1, visibleIf: is('tri') },
    {
      key: 'bx',
      type: 'number',
      label: L('Bogen (Bogenmaß x)', 'Arc (radians x)'),
      min: 0,
      max: 6.28,
      step: 0.01,
      default: 1,
      display: (value, lang) => formatPiFraction(snapRad(value)) ?? formatNumber(value, lang, { decimals: 2 }),
      visibleIf: is('arc'),
    },
    {
      key: 'bs',
      type: 'choice',
      label: L('Herleitung', 'Derivation'),
      options: [
        { value: '45', label: L('45°', '45°') },
        { value: '30', label: L('30°', '30°') },
        { value: '60', label: L('60°', '60°') },
        { value: 'all', label: L('Alle 16 Winkel', 'All 16 angles') },
      ],
      default: '45',
      visibleIf: is('exact'),
    },
    { key: 'ew', type: 'number', label: L('Winkel im Kranz', 'Angle in the ring'), min: 0, max: 330, step: 15, default: 30, unit: '°', visibleIf: (v) => v.mode === 'exact' && v.bs === 'all' },
    { key: 'aw', type: 'number', label: L('Winkel α', 'Angle α'), min: -MAX_TURN, max: MAX_TURN, step: 5, default: 390, unit: '°', visibleIf: is('turns') },
    {
      key: 'tv',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'curve', label: L('Tangenskurve', 'Tangent curve') },
        { value: 'ramp', label: L('Steigung einer Straße', 'Gradient of a road') },
      ],
      default: 'curve',
      visibleIf: is('tan'),
    },
    { key: 'ta', type: 'number', label: L('Winkel α', 'Angle α'), min: 0, max: 360, step: 1, default: 35, unit: '°', visibleIf: (v) => v.mode === 'tan' && v.tv === 'curve' },
    { key: 'pz', type: 'number', label: L('Steigung', 'Gradient'), min: 0, max: 200, step: 1, default: 12, unit: '%', visibleIf: (v) => v.mode === 'tan' && v.tv === 'ramp' },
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
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. √3/2, 3π/4 oder 0,87', 'e.g. √3/2, 3π/4 or 0.87'), visibleIf: is('train') },
    {
      key: 'unit',
      type: 'choice',
      label: L('Winkelmaß der Graph-Achse', 'Angle unit of the graph axis'),
      options: [
        { value: 'deg', label: L('Gradmaß', 'Degrees') },
        { value: 'rad', label: L('Bogenmaß', 'Radians') },
      ],
      default: 'deg',
      visibleIf: is(...CLASSIC),
    },
    { key: 'sin', type: 'boolean', group: 'show', label: L('Sinus', 'Sine'), default: true, visibleIf: is('explore', 'symm') },
    { key: 'cos', type: 'boolean', group: 'show', label: L('Kosinus', 'Cosine'), default: true, visibleIf: is('explore', 'symm') },
    { key: 'tan', type: 'boolean', group: 'show', label: L('Tangens', 'Tangent'), default: false, visibleIf: is('explore') },
    { key: 'snap', type: 'boolean', group: 'show', label: L('Beim Ziehen auf 5°-Schritte einrasten', 'Snap to 5° steps when dragging'), default: true, visibleIf: is('explore', 'symm') },
    { key: 'show', type: 'boolean', group: 'show', label: L('Lösungen im Bild', 'Solutions in the picture'), default: true, visibleIf: is('solve', 'tri', 'arc', 'exact', 'turns', 'tan') },
    { key: 'speed', type: 'number', group: 'anim', label: L('Geschwindigkeit', 'Speed'), min: 5, max: 120, step: 5, default: 30, unit: '°/s', visibleIf: (v) => ['explore', 'symm', 'tri', 'arc', 'turns'].includes(v.mode as string) || (v.mode === 'tan' && v.tv === 'curve') },
  ],
  hint: (v) => {
    if (v.mode === 'symm') return L('Tipp: Zieh P – der gespiegelte Punkt läuft mit. Vergleiche die Höhen im Graphen.', 'Tip: Drag P – the reflected point moves along. Compare the heights in the graph.');
    if (v.mode === 'solve') return L('Tipp: Zieh die waagrechte Linie im Graphen oder den Regler c – beide Schnittpunkte sind Lösungen.', 'Tip: Drag the horizontal line in the graph or the slider c – both intersections are solutions.');
    if (v.mode === 'quiz') return L('Tipp: Tippe auf den passenden Punkt am Kreis – mit der Tastatur: Pfeiltasten und Eingabe.', 'Tip: Tap the matching point on the circle – with the keyboard: arrow keys and Enter.');
    if (v.mode === 'tri') return L('Tipp: Zieh P oder verlängere die Hypotenuse mit dem Regler r.', 'Tip: Drag P or make the hypotenuse longer with slider r.');
    if (v.mode === 'arc') return L('Tipp: Zieh den Punkt am Kreis und lege Radius um Radius auf den Bogen.', 'Tip: Drag the point on the circle and lay radius after radius along the arc.');
    if (v.mode === 'exact') return v.bs === 'all' ? L('Tipp: Tippe auf einen Punkt im Kranz – mit der Tastatur: Pfeiltasten und Eingabe.', 'Tip: Tap a point in the ring – with the keyboard: arrow keys and Enter.') : L('Tipp: Wähle 45°, 30°, 60° oder den Kranz mit allen Winkeln.', 'Tip: Choose 45°, 30°, 60° or the ring with all angles.');
    if (v.mode === 'turns') return L('Tipp: Zieh P immer weiter im Kreis – auch rückwärts.', 'Tip: Keep dragging P around the circle – backwards too.');
    if (v.mode === 'tan') return v.tv === 'ramp' ? L('Tipp: Zieh den oberen Punkt der Straße. „Abspielen“ lässt das Auto fahren.', 'Tip: Drag the top end of the road. “Play” makes the car drive.') : L('Tipp: Zieh P und achte auf die Stellen bei 90° und 270°.', 'Tip: Drag P and watch what happens at 90° and 270°.');
    if (v.mode === 'train') return L('Tipp: Antworten mit π, Wurzel oder Bruch gehen auch, z. B. „5π/6“ oder „wurzel3/2“.', 'Tip: Answers with π, roots or fractions work too, e.g. “5π/6” or “sqrt3/2”.');
    return L('Tipp: Zieh den Punkt P auf dem Kreis – Sinus und Kosinus laufen im Graphen mit.', 'Tip: Drag point P around the circle – sine and cosine follow in the graph.');
  },
  actions: [
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: is('quiz') },
    { id: 'arcstep', label: L('Nächste Station: 1, 2, 3, π, 2π', 'Next stop: 1, 2, 3, π, 2π'), primary: true, visibleIf: is('arc') },
    { id: 'plus', label: L('+ 360°', '+ 360°'), visibleIf: is('turns') },
    { id: 'minus', label: L('− 360°', '− 360°'), visibleIf: is('turns') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  readouts: [
    { key: 'angle', label: L('Winkel', 'Angle') },
    { key: 'conv', label: L('Umrechnung', 'Conversion'), spoiler: true },
    { key: 'sin', label: L('Sinus', 'Sine'), spoiler: true },
    { key: 'cos', label: L('Kosinus', 'Cosine'), spoiler: true },
    { key: 'tan', label: L('Tangens', 'Tangent'), spoiler: true },
    { key: 'quadrant', label: L('Quadrant', 'Quadrant') },
    { key: 'pyth', label: L('Trigonometrischer Pythagoras', 'Pythagorean identity'), spoiler: true },
    { key: 'rel', label: L('Beziehung', 'Relation') },
    { key: 'sol', label: L('Lösungen', 'Solutions'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: '30', label: L('30°', '30°'), values: { angle: 30 } },
    { id: '45', label: L('45°', '45°'), values: { angle: 45 } },
    { id: '60', label: L('60°', '60°'), values: { angle: 60 } },
    { id: '150', label: L('150° (II. Quadrant)', '150° (2nd quadrant)'), values: { angle: 150 } },
    { id: 'rad', label: L('Bogenmaß', 'Radians'), values: { angle: 90, unit: 'rad' } },
    { id: 'tan', label: L('Mit Tangens', 'With tangent'), values: { angle: 40, tan: true, cos: false } },
    { id: 'tri', label: L('Dreieck mit Hypotenuse 1', 'Triangle with hypotenuse 1'), values: { mode: 'tri' } },
    { id: 'tri2', label: L('Doppelt so großes Dreieck', 'Twice as large'), values: { mode: 'tri', hr: 2 } },
    { id: 'arc', label: L('Halber Kreis: π', 'Half a circle: π'), values: { mode: 'arc', bx: 3.14 } },
    { id: 'e45', label: L('Exakte Werte für 45°', 'Exact values for 45°'), values: { mode: 'exact' } },
    { id: 'e30', label: L('Exakte Werte für 30°', 'Exact values for 30°'), values: { mode: 'exact', bs: '30' } },
    { id: 'ring', label: L('Kranz: 16 Winkel', 'Ring: 16 angles'), values: { mode: 'exact', bs: 'all', ew: 135 } },
    { id: 'turns', label: L('750°: zwei Runden und mehr', '750°: two turns and more'), values: { mode: 'turns', aw: 750 } },
    { id: 'neg', label: L('Negativer Winkel: −330°', 'Negative angle: −330°'), values: { mode: 'turns', aw: -330 } },
    { id: 'tanc', label: L('Tangenskurve', 'Tangent curve'), values: { mode: 'tan', ta: 55 } },
    { id: 'ramp', label: L('Passstraße: 12 %', 'Mountain road: 12%'), values: { mode: 'tan', tv: 'ramp' } },
    { id: 'symm', label: L('Symmetrie: 180° − α', 'Symmetry: 180° − α'), values: { mode: 'symm', angle: 30, rel: 'y' } },
    { id: 'solve', label: L('sin α = 0,5 lösen', 'Solve sin α = 0.5'), values: { mode: 'solve', fn: 'sin', cv: 0.5 } },
    { id: 'quiz', label: L('Üben: Winkel finden', 'Practice: find the angle'), values: { mode: 'quiz', q: 1 } },
    { id: 'train', label: L('Üben: Aufgaben', 'Practice: exercises'), values: { mode: 'train', an: 1 } },
  ],
  resultsParam: 'show',
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const classic = createClassic(ctx, surface);
    const isClassic = () => CLASSIC.includes(p.mode);
    const view = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt, say, compact: surface.width < 600 });

    /* Stände der Animation (die Parameter sind gerundet) */
    let tw = p.tw;
    let bx = p.bx;
    let aw = p.aw;
    let ta = p.ta;
    let car = 0.3;

    /* Ziehbarer Punkt der neuen Ansichten */
    let grip: Grip | null = null;
    let dragging = false;
    const near = (x: number, y: number) => !!grip && !ctx.locked && !isClassic() && Math.hypot(x - grip.x, y - grip.y) <= 24;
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

    /* Kranz der besonderen Winkel: antippen oder Tastatur */
    let spots: Spot[] = [];
    let hover: number | null = null;
    let ringKeys = false;
    const pickAngle = (deg: number) => {
      if (ctx.locked) return;
      ctx.set({ ew: deg });
      ctx.announce(`${deg}°`);
      ctx.requestRender();
    };
    new TapTarget(surface, {
      hit: (x, y) => {
        if (p.mode !== 'exact' || p.bs !== 'all' || ctx.locked) return null;
        const s = spots.find((o) => Math.hypot(x - o.x, y - o.y) <= 16);
        return s ? String(s.deg) : null;
      },
      onTap: (id) => pickAngle(Number(id)),
      onHover: (id) => {
        hover = id === null ? null : Number(id);
        ctx.requestRender();
      },
    });
    const dropRingKeys = () => {
      if (!ringKeys) return;
      ringKeys = false;
      ctx.setKeyTargets([]);
    };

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

    const trig = (fn: 'sin' | 'cos' | 'tan', deg: number) => `${fn} α ${trigValue(view(), deg, fn)}`;

    /** Ergebnisse unter der Bühne für die neuen Ansichten. */
    function updateReadouts(): void {
      if (isClassic()) {
        ctx.readout('conv', null);
        return;
      }
      for (const key of ['angle', 'conv', 'sin', 'cos', 'tan', 'quadrant', 'pyth', 'rel', 'sol', 'task', 'fb']) ctx.readout(key, null);
      const deg = (d: number) => `α = ${fmt.num(d, 1)}°`;
      if (p.mode === 'tri') {
        ctx.readout('angle', `${deg(p.tw)}, r = ${fmt.num(p.hr)}`);
        ctx.readout('sin', trig('sin', p.tw));
        ctx.readout('cos', trig('cos', p.tw));
      } else if (p.mode === 'arc') {
        const x = snapRad(p.bx);
        const pi = formatPiFraction(x);
        ctx.readout('angle', `x = ${pi ?? fmt.num(x, 2)}`);
        const d = (x * 180) / Math.PI;
        ctx.readout('conv', `α = x · 180° ${say(':', '÷')} π ${fmt.rel(d, 1)} ${fmt.num(d, 1)}°`);
      } else if (p.mode === 'exact') {
        const a = p.bs === 'all' ? nearestSpecial(p.ew) : Number(p.bs);
        ctx.readout('angle', deg(a));
        ctx.readout('sin', `sin α = ${exactTrig(a, 'sin')}`);
        ctx.readout('cos', `cos α = ${exactTrig(a, 'cos')}`);
        ctx.readout('tan', tanDefined(a) ? `tan α = ${exactTrig(a, 'tan')}` : trig('tan', a));
      } else if (p.mode === 'turns') {
        const { base, k } = coterminal(p.aw);
        ctx.readout('angle', deg(p.aw));
        ctx.readout('conv', k === 0 ? `${fmt.num(base)}°` : `${fmt.num(p.aw)}° = ${fmt.num(base)}° ${k > 0 ? '+' : '−'} ${Math.abs(k)} ${say('·', '×')} 360°`);
        ctx.readout('sin', trig('sin', base));
        ctx.readout('cos', trig('cos', base));
      } else if (p.mode === 'tan') {
        if (p.tv === 'ramp') {
          const a = slopeToDeg(p.pz);
          ctx.readout('angle', `${say('Steigung', 'gradient')} ${fmt.num(p.pz)} %`);
          ctx.readout('conv', `α = tan⁻¹(${fmt.num(p.pz / 100)}) ${fmt.rel(a, 1)} ${fmt.num(a, 1)}°`);
        } else {
          ctx.readout('angle', deg(p.ta));
          ctx.readout('tan', trig('tan', p.ta));
        }
      } else {
        ctx.readout('task', task.question[lang]);
        ctx.readout('fb', feedback());
      }
    }

    function drawNew(): void {
      const W = surface.width;
      const H = surface.height;
      grip = null;
      spots = [];
      if (p.mode === 'train') {
        dropRingKeys();
        const v = view();
        sheet.draw(W, H, {
          n: p.an,
          advanced: p.nv === '2',
          question: holdTrig(task.question[lang]),
          choices: task.choices?.map((c) => c[lang]) ?? null,
          unit: task.unit[lang],
          answer: String(p.ans),
          badInput: verdict?.got === null && String(p.ans).trim() !== '',
          verdict: verdict && verdict.got !== null ? verdict.ok : null,
          tries,
          solution: holdTrig(task.solution[lang]),
          score,
          figure: (r) => drawSketch(v, r, task.sketch),
        });
        return;
      }
      sheet.leave();
      const v = view();
      const secret = !p.show || ctx.hidden;
      const edit = (values: Parameters<typeof ctx.set>[0]) => {
        ctx.set(values);
        updateReadouts();
        ctx.requestRender();
      };
      if (p.mode === 'exact') {
        const deg = nearestSpecial(p.ew);
        spots = drawExact(v, W, H, { kind: p.bs as ExactKind, deg, secret, focus: ctx.keyFocus ? Number(ctx.keyFocus) : hover });
        if (p.bs === 'all') {
          ringKeys = true;
          ctx.setKeyTargets(
            spots.map((s) => ({ id: String(s.deg), label: say(`Winkel ${s.deg}°`, `Angle ${s.deg}°`), rect: { x: s.x - 12, y: s.y - 12, w: 24, h: 24 }, activate: () => pickAngle(s.deg) })),
          );
        } else dropRingKeys();
        return;
      }
      dropRingKeys();
      if (p.mode === 'tri') {
        grip = drawTriangle(v, W, H, { deg: p.tw, r: p.hr, secret, setDeg: (d) => edit({ tw: (tw = Math.round(mod(d, 360))) }) });
      } else if (p.mode === 'arc') {
        grip = drawArc(v, W, H, { x: snapRad(bx), secret, setRad: (x) => edit({ bx: (bx = Math.min(6.28, Math.round(x * 100) / 100)) }) });
      } else if (p.mode === 'turns') {
        grip = drawTurns(v, W, H, { deg: aw, secret, setDeg: (d) => edit({ aw: (aw = Math.round(d / 5) * 5) }) });
      } else if (p.tv === 'ramp') {
        grip = drawRamp(v, W, H, { percent: p.pz, car, secret, setPercent: (x) => edit({ pz: Math.round(Math.max(0, Math.min(200, x))) }) });
      } else {
        grip = drawTanCurve(v, W, H, { deg: p.ta, secret, setDeg: (d) => edit({ ta: (ta = Math.round(mod(d, 360))) }) });
      }
      if (ctx.locked) grip = null;
    }

    return {
      update(changed, source) {
        if (changed.has('tw') && Math.abs(p.tw - tw) > 0.6) tw = p.tw;
        if (changed.has('bx') && Math.abs(p.bx - bx) > 0.006) bx = p.bx;
        if (changed.has('aw') && Math.abs(p.aw - aw) > 2.6) aw = p.aw;
        if (changed.has('ta') && Math.abs(p.ta - ta) > 0.6) ta = p.ta;
        if (source !== 'sim') {
          tw = p.tw;
          bx = p.bx;
          aw = p.aw;
          ta = p.ta;
        }
        if (changed.has('mode') && source !== 'init' && !MOVING.includes(p.mode)) ctx.clock.pause();
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        classic.update(changed, source);
        updateReadouts();
      },

      action(id) {
        if (id === 'check') return check();
        if (ctx.locked) return;
        if (id === 'newt') {
          ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, ans: '' });
          newTask();
        } else if (id === 'arcstep') {
          const next = ARC_STEPS.find((s) => s > p.bx + 0.005) ?? ARC_STEPS[0]!;
          ctx.set({ bx: (bx = next) });
        } else if (id === 'plus' || id === 'minus') {
          const d = p.aw + (id === 'plus' ? 360 : -360);
          if (Math.abs(d) <= MAX_TURN) ctx.set({ aw: (aw = d) });
        } else classic.action(id);
        updateReadouts();
        ctx.requestRender();
      },

      tick(dt) {
        if (p.mode === 'explore' || p.mode === 'symm') return classic.tick(dt);
        if (p.mode === 'tri') ctx.set({ tw: Math.round((tw = mod(tw + p.speed * dt, 360))) });
        else if (p.mode === 'arc') {
          bx = (bx + (p.speed / 50) * dt) % TAU;
          ctx.set({ bx: Math.min(6.28, Math.round(bx * 100) / 100) });
        }
        else if (p.mode === 'turns') {
          aw += 2 * p.speed * dt;
          if (aw > MAX_TURN) aw = -MAX_TURN;
          ctx.set({ aw: Math.round(aw / 5) * 5 });
        } else if (p.mode === 'tan') {
          if (p.tv === 'ramp') car = (car + 0.16 * dt) % 1;
          else ctx.set({ ta: Math.round((ta = mod(ta + p.speed * dt, 360))) });
        }
        updateReadouts();
        ctx.requestRender();
      },

      resetTime() {
        if (p.mode === 'explore' || p.mode === 'symm') return classic.resetTime();
        car = 0.3;
        if (p.mode === 'tri') ctx.set({ tw: (tw = 35) });
        else if (p.mode === 'arc') ctx.set({ bx: (bx = 1) });
        else if (p.mode === 'turns') ctx.set({ aw: (aw = 390) });
        else if (p.mode === 'tan' && p.tv === 'curve') ctx.set({ ta: (ta = 35) });
        updateReadouts();
        ctx.requestRender();
      },

      hiddenChange() {
        ctx.requestRender();
      },

      render() {
        if (isClassic()) {
          sheet.leave();
          dropRingKeys();
          grip = null;
          classic.render();
          return;
        }
        classic.clearKeys();
        surface.begin();
        drawNew();
      },

      destroy: () => surface.destroy(),
    };
  },
});
