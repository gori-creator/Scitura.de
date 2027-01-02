import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { holdFormulas, num, type Lang } from '../../../sim-core/math';
import { CLASSIC, createClassic } from './scene-classic';
import { drawFigure, drawSolve } from './scene-figure';
import { drawBeam, drawGoal, drawLadder } from './scene-life';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { times, type Grip, type View } from '../../../sim-core/math-view';
import { arcPos, beam, goalCircle, LADDER, ladder, onArc, SOLVES, SOLVE_STEPS } from './views';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);
const isOld = is(...CLASSIC);

/**
 * Satz des Thales: Liegt C auf dem Kreis über der Strecke AB, ist der Winkel
 * bei C ein rechter. Mit „frei verschieben“ lässt sich die Umkehrung
 * untersuchen; die Beweisidee zeigt die zwei gleichschenkligen Dreiecke.
 * Weitere Ansichten: Torwinkel (Winkel über einer Sehne), rutschende Leiter
 * (Umkehrung), Balken aus einem Stamm, Rechnen in Schritten und Aufgaben.
 */
export default defineSimulation({
  id: 'thales',
  images: { square: 'geodreieck.webp', plate: 'teller.webp', ball: 'fussball.webp', ladder: 'leiter.webp', wood: 'holz.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'explore' && !v.free,
  dragHint: true,
  layout: { aspect: 1.6, aspectNarrow: 0.58 },
  hint: { de: 'Tipp: Zieh den Punkt C auf dem Kreis – der Winkel bei C bleibt 90°.', en: 'Tip: Drag point C on the circle – the angle at C stays 90°.' },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'explore', label: L('Thaleskreis erkunden', 'Explore the Thales circle') },
        { value: 'proof', label: L('Beweis Schritt für Schritt', 'Proof step by step') },
        { value: 'tangent', label: L('Anwendung: Tangenten an einen Kreis', 'Application: tangents to a circle') },
        { value: 'construct', label: L('Anwendung: rechtwinkliges Dreieck konstruieren', 'Application: construct a right triangle') },
        { value: 'centre', label: L('Alltag: Kreismitte mit dem Geodreieck finden', 'Everyday: find the centre with a set square') },
        { value: 'goal', label: L('Torwinkel: Wo schießt man am besten?', 'Shooting angle: where is the best spot?') },
        { value: 'ladder', label: L('Rutschende Leiter', 'Sliding ladder') },
        { value: 'beam', label: L('Balken aus einem Stamm', 'Beam from a log') },
        { value: 'solve', label: L('Rechnen in Schritten', 'Solving step by step') },
        { value: 'quiz', label: L('Übung: spitz, recht oder stumpf?', 'Practice: acute, right or obtuse?') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'explore',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 5, step: 1, default: 1, visibleIf: (v) => v.mode === 'proof' || v.mode === 'tangent' || v.mode === 'construct' },
    { key: 'kr', type: 'number', label: L('Radius r des Kreises', 'Radius r of the circle'), min: 0.5, max: 3, step: 0.1, default: 2, visibleIf: (v) => v.mode === 'tangent' },
    { key: 'px', type: 'number', label: L('P: x', 'P: x'), min: -6, max: 6, step: 0.1, default: 4.5, visibleIf: (v) => v.mode === 'tangent' },
    { key: 'py', type: 'number', label: L('P: y', 'P: y'), min: -4, max: 4, step: 0.1, default: 1.5, visibleIf: (v) => v.mode === 'tangent' },
    { key: 'hc', type: 'number', label: L('Hypotenuse c = |AB|', 'Hypotenuse c = |AB|'), min: 3, max: 10, step: 0.5, default: 6, unit: 'cm', visibleIf: (v) => v.mode === 'construct' },
    { key: 'ha', type: 'number', label: L('Kathete a = |BC|', 'Leg a = |BC|'), min: 0.5, max: 9.5, step: 0.5, default: 4, unit: 'cm', visibleIf: (v) => v.mode === 'construct' },
    { key: 'v1', type: 'number', label: L('1. Geodreieck: Ecke', '1st set square: corner'), min: 0, max: 359, step: 1, default: 200, unit: '°', visibleIf: (v) => v.mode === 'centre' },
    { key: 'w1', type: 'number', label: L('1. Geodreieck: Schenkel', '1st set square: leg'), min: 0, max: 359, step: 1, default: 60, unit: '°', visibleIf: (v) => v.mode === 'centre' },
    { key: 'v2', type: 'number', label: L('2. Geodreieck: Ecke', '2nd set square: corner'), min: 0, max: 359, step: 1, default: 300, unit: '°', visibleIf: (v) => v.mode === 'centre' },
    { key: 'w2', type: 'number', label: L('2. Geodreieck: Schenkel', '2nd set square: leg'), min: 0, max: 359, step: 1, default: 150, unit: '°', visibleIf: (v) => v.mode === 'centre' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'quiz' },
    {
      key: 'qa',
      type: 'choice',
      label: L('Der Winkel bei C ist …', 'The angle at C is …'),
      options: [
        { value: 'acute', label: L('spitz (< 90°)', 'acute (< 90°)') },
        { value: 'right', label: L('ein rechter (= 90°)', 'right (= 90°)') },
        { value: 'obtuse', label: L('stumpf (> 90°)', 'obtuse (> 90°)') },
      ],
      default: 'right',
      visibleIf: (v) => v.mode === 'quiz',
    },
    { key: 'phi', type: 'number', label: L('Lage von C auf dem Kreis', 'Position of C on the circle'), min: 0, max: 360, step: 1, default: 62, unit: '°', visibleIf: (v) => (v.mode === 'explore' && v.free !== true) || v.mode === 'proof' },
    { key: 'free', type: 'boolean', label: L('C frei verschieben (Umkehrung untersuchen)', 'Move C freely (explore the converse)'), default: false, visibleIf: (v) => v.mode === 'explore' },
    { key: 'cx', type: 'number', label: L('x-Koordinate von C', 'x-coordinate of C'), min: -5, max: 5, step: 0.1, default: 1, visibleIf: (v) => v.free === true && v.mode === 'explore' },
    { key: 'cy', type: 'number', label: L('y-Koordinate von C', 'y-coordinate of C'), min: -4, max: 4, step: 0.1, default: 1.5, visibleIf: (v) => v.free === true && v.mode === 'explore' },
    { key: 'proof', type: 'boolean', group: 'view', label: L('Beweisidee: Radius MC einzeichnen', 'Proof idea: draw the radius MC'), default: false, visibleIf: (v) => v.mode === 'explore' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: false, visibleIf: isOld },
    { key: 'val', type: 'boolean', group: 'view', label: L('Winkelgröße im Bild anzeigen', 'Show the angle size in the picture'), default: true, visibleIf: isOld },
    { key: 'bx', type: 'number', label: L('Ball: seitlich', 'Ball: sideways'), min: -6, max: 6, step: 0.1, default: 3, unit: 'm', visibleIf: is('goal') },
    { key: 'by', type: 'number', label: L('Ball: Abstand zur Torlinie', 'Ball: distance from the goal line'), min: 1, max: 9, step: 0.1, default: 7, unit: 'm', visibleIf: is('goal') },
    { key: 'go', type: 'boolean', label: L('Andere Plätze auf dem Bogen', 'Other spots on the arc'), default: false, visibleIf: is('goal') },
    { key: 'lf', type: 'number', label: L('Abstand des Leiterfußes von der Wand', 'Distance of the foot from the wall'), min: 0, max: 4, step: 0.1, default: 1.2, unit: 'm', visibleIf: is('ladder') },
    { key: 'sd', type: 'number', label: L('Durchmesser d des Stamms', 'Diameter d of the log'), min: 20, max: 60, step: 1, default: 50, unit: 'cm', visibleIf: is('beam') },
    { key: 'sb', type: 'number', label: L('Breite b des Balkens', 'Width b of the beam'), min: 5, max: 59, step: 1, default: 40, unit: 'cm', visibleIf: is('beam') },
    { key: 'sv', type: 'choice', label: L('Was ist gesucht?', 'What do you want to find?'), options: SOLVES.map((q, i) => ({ value: String(i + 1), label: L(q.name[0], q.name[1]) })), default: '1', visibleIf: is('solve') },
    { key: 'ss', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SOLVE_STEPS, step: 1, default: 1, visibleIf: is('solve') },
    { key: 'nv', type: 'choice', label: L('Niveau', 'Level'), options: [{ value: '1', label: L('Grundniveau', 'Basic level') }, { value: '2', label: L('erhöhtes Niveau', 'advanced level') }], default: '1', visibleIf: is('train') },
    { key: 'an', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('train') },
    { key: 'aw', type: 'text', label: L('Deine Antwort', 'Your answer'), maxLength: 20, default: '', visibleIf: is('train') },
  ],
  resultsParam: 'val',
  actions: [
    { id: 'back', label: L('◀ Zurück', '◀ Back'), visibleIf: (v) => v.mode === 'proof' || v.mode === 'tangent' || v.mode === 'construct' },
    { id: 'fwd', label: L('Weiter ▶', 'Next ▶'), primary: true, visibleIf: (v) => v.mode === 'proof' || v.mode === 'tangent' || v.mode === 'construct' },
    { id: 'wander', label: L('Ball auf dem Bogen bewegen', 'Move the ball along the arc'), primary: true, visibleIf: is('goal') },
    { id: 'slide', label: L('Leiter rutschen lassen', 'Let the ladder slide'), primary: true, visibleIf: is('ladder') },
    { id: 'best', label: L('Größter Balken', 'Largest beam'), primary: true, visibleIf: is('beam') },
    { id: 'nextstep', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'solve' && Number(v.ss) < SOLVE_STEPS },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('solve') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
    { id: 'qcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'quiz' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'quiz' },
  ],
  readouts: [
    { key: 'gamma', label: L('Winkel γ bei C', 'Angle γ at C'), spoiler: true },
    { key: 'position', label: L('Lage von C', 'Position of C') },
    { key: 'proof', label: L('Beweisidee', 'Proof idea'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'quest', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'right', label: L('C auf dem Kreis', 'C on the circle'), values: {} },
    { id: 'inside', label: L('C innerhalb', 'C inside'), values: { free: true, cx: 0.8, cy: 1.4 } },
    { id: 'outside', label: L('C außerhalb', 'C outside'), values: { free: true, cx: -1.2, cy: 3.8 } },
    { id: 'proof', label: L('Beweisidee', 'Proof idea'), values: { phi: 70, proof: true } },
    { id: 'steps', label: L('Beweis Schritt für Schritt', 'Proof step by step'), values: { mode: 'proof', st: 1, phi: 65 } },
    { id: 'tangent', label: L('Tangenten an einen Kreis', 'Tangents to a circle'), values: { mode: 'tangent', st: 1 } },
    { id: 'construct', label: L('Dreieck mit c = 6 cm, a = 4 cm', 'Triangle with c = 6 cm, a = 4 cm'), values: { mode: 'construct', st: 1, hc: 6, ha: 4 } },
    { id: 'centre', label: L('Kreismitte finden', 'Find the centre'), values: { mode: 'centre' } },
    { id: 'quiz', label: L('Übung: spitz, recht oder stumpf?', 'Practice: acute, right or obtuse?'), values: { mode: 'quiz', qn: 1 } },
    { id: 'goal', label: L('Torwinkel', 'Shooting angle'), values: { mode: 'goal' } },
    { id: 'goal2', label: L('Gleicher Winkel an vielen Plätzen', 'Same angle at many spots'), values: { mode: 'goal', bx: 3, by: 7, go: true } },
    { id: 'goal3', label: L('Torwinkel 90°', 'Shooting angle of 90°'), values: { mode: 'goal', bx: 1.5, by: 2 } },
    { id: 'ladder', label: L('Rutschende Leiter', 'Sliding ladder'), values: { mode: 'ladder' } },
    { id: 'beam', label: L('Balken 40 cm breit', 'Beam 40 cm wide'), values: { mode: 'beam' } },
    { id: 'beam2', label: L('Größter Balken', 'Largest beam'), values: { mode: 'beam', sd: 50, sb: 35 } },
    { id: 'solve', label: L('Dritten Winkel berechnen', 'Calculate the third angle'), values: { mode: 'solve', sv: '1' } },
    { id: 'solve2', label: L('Länge der Tangente', 'Length of the tangent'), values: { mode: 'solve', sv: '5', ss: 4 } },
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
    const pic = (k: 'ball' | 'ladder' | 'wood') => ctx.images.get(k) ?? undefined;

    /** Ball wandert auf dem Bogen hin und zurück. */
    const wander = new Tween(6000, ease.linear);
    const slide = new Tween(3200, ease.inCubic);
    let slideFrom = 0;
    /** Ende der Rutschpartie: Abstand des Fußes von der Wand in m. */
    const SLIDE_END = 3.9;
    const ballNow = (): [number, number] => {
      if (!wander.running) return [p.bx, p.by];
      const { k } = goalCircle(p.bx, p.by);
      const u0 = arcPos(k, [p.bx, p.by]);
      // Erst zum rechten, dann zum linken Ende und zurück; am Ende steht der Ball wieder am Ausgangsplatz
      const s = Math.sin(2 * Math.PI * wander.value);
      const q = onArc(k, s > 0 ? u0 + (0.92 - u0) * s : u0 + (u0 - 0.08) * s);
      return [q[0], q[1]];
    };
    const footNow = () => (slide.running ? slideFrom + (p.lf - slideFrom) * slide.value : p.lf);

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
    const snap = (x: number, lo: number, hi: number, k: number) => Math.round(Math.max(lo, Math.min(hi, x)) * k) / k;

    /* ───── Üben ───── */
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    const sheet = new TaskSheet(ctx, surface, (i) => {
      ctx.set({ aw: String(i + 1) });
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
      verdict = checkTask(task, String(p.aw));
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
      if (p.mode === 'goal') {
        const q = goalCircle(p.bx, p.by);
        ctx.readout('where', say(`Ball ${num(p.by, lang)} m vor der Torlinie, ${num(Math.abs(p.bx), lang)} m neben der Tormitte`, `ball ${num(p.by, lang)} m from the goal line, ${num(Math.abs(p.bx), lang)} m beside the middle of the goal`));
        ctx.readout('result', `γ ${ctx.fmt.rel(q.gamma, 1)} ${num(q.gamma, lang, 1)}°`);
      } else if (p.mode === 'ladder') {
        const q = ladder(p.lf);
        ctx.readout('where', say(`Leiter ${LADDER} m, Fuß ${num(p.lf, lang)} m von der Wand`, `ladder ${LADDER} m, foot ${num(p.lf, lang)} m from the wall`));
        ctx.readout('result', say(`Mitte immer ${LADDER / 2} m von der Ecke; Höhe ${ctx.fmt.rel(q.h, 2)} ${num(q.h, lang, 2)} m`, `midpoint always ${LADDER / 2} m from the corner; height ${ctx.fmt.rel(q.h, 2)} ${num(q.h, lang, 2)} m`));
      } else if (p.mode === 'beam') {
        const q = beam(p.sd, Math.min(p.sb, p.sd - 1));
        ctx.readout('where', say(`Stamm d = ${p.sd} cm, Balken b = ${Math.min(p.sb, p.sd - 1)} cm`, `log d = ${p.sd} cm, beam b = ${Math.min(p.sb, p.sd - 1)} cm`));
        ctx.readout('result', say(`h ${ctx.fmt.rel(q.h, 1)} ${num(q.h, lang, 1)} cm, genutzt ${num(q.share * 100, lang, 0)} %`, `h ${ctx.fmt.rel(q.h, 1)} ${num(q.h, lang, 1)} cm, used ${num(q.share * 100, lang, 0)}%`));
      } else if (p.mode === 'solve') {
        const q = SOLVES[Number(p.sv) - 1]!;
        ctx.readout('where', times(q.given(lang), lang));
        ctx.readout('result', times(q.steps.at(-1)!.line(lang), lang));
      } else {
        ctx.readout('quest', task.question[lang]);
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
          answer: String(p.aw),
          badInput: verdict?.got === null && String(p.aw).trim() !== '',
          verdict: verdict && verdict.got !== null ? verdict.ok : null,
          tries,
          solution: holdFormulas(task.solution[lang]),
          score,
          figure: (r) => drawFigure(v, r, task.sketch),
        });
        return;
      }
      sheet.leave();
      const secret = ctx.hidden;
      if (p.mode === 'goal') {
        const [x, y] = ballNow();
        grip = drawGoal(v, W, H, { x, y, others: p.go, secret, ball: pic('ball'), setBall: (bx, by) => ctx.set({ bx: snap(bx, -6, 6, 10), by: snap(by, 1, 9, 10) }) });
      } else if (p.mode === 'ladder') grip = drawLadder(v, W, H, { x: footNow(), secret, img: pic('ladder'), setX: (x) => ctx.set({ lf: snap(x, 0, 4, 10) }) });
      else if (p.mode === 'beam') grip = drawBeam(v, W, H, { d: p.sd, b: Math.min(p.sb, p.sd - 1), secret, wood: pic('wood'), setB: (b) => ctx.set({ sb: snap(b, 5, p.sd - 1, 1) }) });
      else drawSolve(v, W, H, { q: SOLVES[Number(p.sv) - 1]!, step: p.ss, secret });
      if (ctx.locked) grip = null;
      if (wander.running || slide.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('mode') || changed.has('bx') || changed.has('by')) wander.finish();
        if (changed.has('mode') || (changed.has('lf') && p.lf !== SLIDE_END)) slide.finish();
        // Der Balken bleibt schmaler als der Stamm
        if (source === 'input' && (changed.has('sd') || changed.has('sb')) && p.sb >= p.sd) ctx.set({ sb: p.sd - 1 });
        if (source === 'input' && changed.has('sv') && !changed.has('ss')) ctx.set({ ss: 1 });
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('aw')) ctx.set({ aw: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('aw') && verdict && !verdict.ok) verdict = null;
        updateReadouts();
        classic.update(changed, source);
        ctx.requestRender();
      },

      action(id) {
        if (id === 'checkt') return check();
        if (isClassic()) return classic.action(id);
        if (ctx.locked) return;
        if (id === 'newt') {
          ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, aw: '' });
          newTask();
        } else if (id === 'wander') wander.play();
        else if (id === 'slide') {
          slideFrom = p.lf > 3 ? 0.4 : p.lf;
          ctx.set({ lf: SLIDE_END });
          slide.play();
        } else if (id === 'best') ctx.set({ sb: Math.round(p.sd / Math.SQRT2) });
        else if (id === 'nextstep') ctx.set({ ss: Math.min(SOLVE_STEPS, p.ss + 1) });
        else if (id === 'restart') ctx.set({ ss: 1 });
        updateReadouts();
        ctx.requestRender();
      },

      tick: (dt) => classic.tick(dt),

      resetTime: () => classic.resetTime(),

      resetView: () => classic.resetView(),

      hiddenChange: () => ctx.requestRender(),

      render() {
        classic.showControls(isClassic());
        if (isClassic()) {
          sheet.leave();
          grip = null;
          classic.render();
          return;
        }
        classic.leave();
        surface.begin();
        drawNew();
      },

      destroy: () => surface.destroy(),
    };
  },
});
