import { defineSimulation, Surface, TaskSheet } from '../../../sim-core';
import { fracText, generalText, pointText, solve, value, type Lang } from './model';
import { holdFormulas } from '../../../sim-core/math';
import { createClassic } from './scene-classic';
import { drawMeet } from './scene-meet';
import { drawShop, euro, SHOP_STEPS } from './scene-shop';
import { drawSketch } from './scene-sketch';
import { drawSolve, SOLVE_STEPS } from './scene-solve';
import { bikeAt, carAt, meeting, plan, SHOPPING, SYSTEMS, tripSpan, type Method, type Trip } from './steps';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);
/** Gleichungsform der Ansicht „Zwei Geraden“. */
const isForm = (f: string) => (v: V) => v.mode === 'graph' && v.form === f;

/**
 * Lineare Gleichungssysteme grafisch lösen: zwei Geraden, ihr Schnittpunkt
 * und die drei Fälle (eine, keine, unendlich viele Lösungen). Gleichungen in
 * Normalform oder allgemeiner Form, dazu ein Tarifvergleich, die rechnerischen
 * Verfahren Schritt für Schritt, ein Einkauf, ein Treffpunkt und Aufgaben.
 */
export default defineSimulation({
  id: 'lgs-grafisch',
  dragHint: true,
  animated: true,
  animatedIf: (v) => v.mode === 'meet',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  images: { phone: 'handy.webp', apple: 'apfel.webp', banana: 'banane.webp', bike: 'fahrrad.webp', car: 'auto.webp' },
  groups: [
    { id: 'eq1', label: L('Gleichung I', 'Equation I') },
    { id: 'eq2', label: L('Gleichung II', 'Equation II') },
    { id: 'view', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'graph', label: L('Zwei Geraden', 'Two lines') },
        { value: 'solve', label: L('Rechnen Schritt für Schritt', 'Solving step by step') },
        { value: 'shop', label: L('Obst einkaufen', 'Buying fruit') },
        { value: 'meet', label: L('Auto und Fahrrad', 'Car and bike') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'graph',
    },
    {
      key: 'form',
      type: 'choice',
      label: L('Gleichungen', 'Equations'),
      options: [
        { value: 'normal', label: L('y = mx + t', 'y = mx + t') },
        { value: 'general', label: L('ax + by = c', 'ax + by = c') },
        { value: 'tarif', label: L('Handytarife', 'Phone tariffs') },
      ],
      default: 'normal',
      visibleIf: is('graph'),
    },
    { key: 'm1', type: 'number', group: 'eq1', label: L('Steigung m₁', 'Slope m₁'), min: -5, max: 5, step: 0.25, default: 2, visibleIf: isForm('normal') },
    { key: 't1', type: 'number', group: 'eq1', label: L('y-Achsenabschnitt t₁', 'y-intercept t₁'), min: -10, max: 10, step: 0.5, default: -1, visibleIf: isForm('normal') },
    { key: 'a1', type: 'number', group: 'eq1', label: L('a₁ (vor x)', 'a₁ (with x)'), min: -9, max: 9, step: 1, default: 2, visibleIf: isForm('general') },
    { key: 'b1', type: 'number', group: 'eq1', label: L('b₁ (vor y)', 'b₁ (with y)'), min: -9, max: 9, step: 1, default: 1, visibleIf: isForm('general') },
    { key: 'c1', type: 'number', group: 'eq1', label: L('c₁ (rechte Seite)', 'c₁ (right-hand side)'), min: -20, max: 20, step: 1, default: 5, visibleIf: isForm('general') },
    { key: 'g1', type: 'number', group: 'eq1', label: L('Tarif A: Grundgebühr', 'Tariff A: monthly fee'), min: 0, max: 30, step: 0.5, default: 10, unit: '€', visibleIf: isForm('tarif') },
    { key: 'p1', type: 'number', group: 'eq1', label: L('Tarif A: Preis pro Minute', 'Tariff A: price per minute'), min: 0, max: 40, step: 1, default: 5, unit: 'ct', visibleIf: isForm('tarif') },
    { key: 'm2', type: 'number', group: 'eq2', label: L('Steigung m₂', 'Slope m₂'), min: -5, max: 5, step: 0.25, default: -1, visibleIf: isForm('normal') },
    { key: 't2', type: 'number', group: 'eq2', label: L('y-Achsenabschnitt t₂', 'y-intercept t₂'), min: -10, max: 10, step: 0.5, default: 5, visibleIf: isForm('normal') },
    { key: 'a2', type: 'number', group: 'eq2', label: L('a₂ (vor x)', 'a₂ (with x)'), min: -9, max: 9, step: 1, default: 1, visibleIf: isForm('general') },
    { key: 'b2', type: 'number', group: 'eq2', label: L('b₂ (vor y)', 'b₂ (with y)'), min: -9, max: 9, step: 1, default: -1, visibleIf: isForm('general') },
    { key: 'c2', type: 'number', group: 'eq2', label: L('c₂ (rechte Seite)', 'c₂ (right-hand side)'), min: -20, max: 20, step: 1, default: 1, visibleIf: isForm('general') },
    { key: 'g2', type: 'number', group: 'eq2', label: L('Tarif B: Grundgebühr', 'Tariff B: monthly fee'), min: 0, max: 30, step: 0.5, default: 4, unit: '€', visibleIf: isForm('tarif') },
    { key: 'p2', type: 'number', group: 'eq2', label: L('Tarif B: Preis pro Minute', 'Tariff B: price per minute'), min: 0, max: 40, step: 1, default: 11, unit: 'ct', visibleIf: isForm('tarif') },
    { key: 'read', type: 'boolean', group: 'view', label: L('Koordinaten ablesen (Hilfslinien)', 'Read off coordinates (guides)'), default: true, visibleIf: is('graph') },
    { key: 'tri', type: 'boolean', group: 'view', label: L('Steigungsdreiecke', 'Slope triangles'), default: false, visibleIf: (v) => v.mode === 'graph' && v.form !== 'general' },
    { key: 'sy', type: 'number', label: L('Gleichungssystem Nr.', 'System no.'), min: 1, max: SYSTEMS.length, step: 1, default: 1, visibleIf: is('solve') },
    {
      key: 'me',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'equate', label: L('Gleichsetzen', 'Equating') },
        { value: 'insert', label: L('Einsetzen', 'Substitution') },
        { value: 'add', label: L('Addieren', 'Elimination') },
      ],
      default: 'equate',
      visibleIf: is('solve'),
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SOLVE_STEPS, step: 1, default: 1, visibleIf: is('solve') },
    { key: 'ek', type: 'number', label: L('Einkauf Nr.', 'Purchase no.'), min: 1, max: SHOPPING.length, step: 1, default: 1, visibleIf: is('shop') },
    { key: 'es', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SHOP_STEPS, step: 1, default: 1, visibleIf: is('shop') },
    {
      key: 'md',
      type: 'choice',
      label: L('Das Auto', 'The car'),
      options: [
        { value: 'follow', label: L('fährt hinterher', 'follows') },
        { value: 'toward', label: L('kommt entgegen', 'comes towards the bike') },
      ],
      default: 'follow',
      visibleIf: is('meet'),
    },
    { key: 'gap', type: 'number', label: L('Abstand beim Start', 'Distance at the start'), min: 5, max: 60, step: 5, default: 20, unit: 'km', visibleIf: is('meet') },
    { key: 'vb', type: 'number', label: L('Fahrrad', 'Bike'), min: 10, max: 30, step: 5, default: 20, unit: 'km/h', visibleIf: is('meet') },
    { key: 'vc', type: 'number', label: L('Auto', 'Car'), min: 50, max: 120, step: 5, default: 60, unit: 'km/h', visibleIf: is('meet') },
    { key: 'mt', type: 'number', label: L('Zeit', 'Time'), min: 0, max: 300, step: 1, default: 0, unit: 'min', visibleIf: is('meet') },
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
    { key: 'show', type: 'boolean', group: 'view', label: L('Lösung anzeigen', 'Show solution'), default: true, visibleIf: (v) => v.mode !== 'train' },
  ],
  hint: (v) => {
    if (v.mode === 'solve') return L('Tipp: Tippe auf „Nächster Schritt“ und schau, was im Bild passiert.', 'Tip: Tap “Next step” and watch what happens in the picture.');
    if (v.mode === 'shop') return L('Tipp: Streich weg, was in beiden Einkäufen gleich ist.', 'Tip: Cross out what both purchases have in common.');
    if (v.mode === 'meet') return L('Tipp: Tippe auf „Abspielen“ oder stell die Zeit ein.', 'Tip: Tap “Play” or set the time.');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „−1/2“.', 'Tip: Fractions work too, e.g. “−1/2”.');
    return L('Tipp: Zieh die Punkte auf den Geraden – der Schnittpunkt wandert mit.', 'Tip: Drag the points on the lines – the intersection moves along.');
  },
  actions: [
    { id: 'probe', label: L('Probe durch Einsetzen', 'Check by substituting'), primary: true, visibleIf: is('graph') },
    { id: 'fit', label: L('Schnittpunkt ins Bild', 'Show the intersection'), visibleIf: is('graph') },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => (v.mode === 'solve' && Number(v.st) < SOLVE_STEPS) || (v.mode === 'shop' && Number(v.es) < SHOP_STEPS) },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('solve', 'shop') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  resultsParam: 'show',
  readouts: [
    { key: 'sys', label: L('Gleichungssystem', 'System of equations') },
    { key: 'case', label: L('Lage der Geraden', 'Relative position'), spoiler: true },
    { key: 'sol', label: L('Lösungsmenge', 'Solution set'), spoiler: true },
    { key: 'calc', label: L('Rechnerisch (Gleichsetzen)', 'Algebraically (equating)'), spoiler: true },
    { key: 'probe', label: L('Probe', 'Check'), spoiler: true },
    { key: 'tarif', label: L('Welcher Tarif lohnt sich?', 'Which tariff is cheaper?'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'start', label: L('Genau eine Lösung', 'Exactly one solution'), values: {} },
    { id: 'parallel', label: L('Parallele Geraden', 'Parallel lines'), values: { m1: 0.5, t1: 1, m2: 0.5, t2: -2 } },
    { id: 'identical', label: L('Identische Geraden', 'Identical lines'), values: { form: 'general', a1: 2, b1: -1, c1: 1, a2: -4, b2: 2, c2: -2 } },
    { id: 'general', label: L('Allgemeine Form', 'General form'), values: { form: 'general' } },
    { id: 'fraction', label: L('Krummer Schnittpunkt', 'Awkward intersection'), values: { m1: 1, t1: 0, m2: -0.5, t2: 2 } },
    { id: 'tarif', label: L('Handytarife vergleichen', 'Comparing phone tariffs'), values: { form: 'tarif' } },
    { id: 'equate', label: L('Gleichsetzen', 'Equating'), values: { mode: 'solve', st: 2 } },
    { id: 'insert', label: L('Einsetzen', 'Substitution'), values: { mode: 'solve', sy: 2, me: 'insert', st: 2 } },
    { id: 'add', label: L('Addieren', 'Elimination'), values: { mode: 'solve', sy: 3, me: 'add', st: 2 } },
    { id: 'wrong', label: L('0 = 10: keine Lösung', '0 = 10: no solution'), values: { mode: 'solve', sy: 6, me: 'add', st: 4 } },
    { id: 'always', label: L('0 = 0: unendlich viele', '0 = 0: infinitely many'), values: { mode: 'solve', sy: 7, me: 'add', st: 4 } },
    { id: 'shop', label: L('Obst: Was kostet ein Apfel?', 'Fruit: what does an apple cost?'), values: { mode: 'shop', es: 3 } },
    { id: 'shop2', label: L('Obst: erst verdoppeln', 'Fruit: double first'), values: { mode: 'shop', ek: 3, es: 2 } },
    { id: 'shop0', label: L('Obst: Preis nicht zu finden', 'Fruit: price cannot be found'), values: { mode: 'shop', ek: 5, es: 3 } },
    { id: 'catch', label: L('Auto holt Fahrrad ein', 'Car catches the bike'), values: { mode: 'meet', mt: 15 } },
    { id: 'toward', label: L('Aufeinander zu', 'Towards each other'), values: { mode: 'meet', md: 'toward', gap: 40, mt: 15 } },
    { id: 'train', label: L('Üben: Aufgaben', 'Practice: exercises'), values: { mode: 'train', an: 1 } },
    { id: 'train2', label: L('Üben: erhöhtes Niveau', 'Practice: advanced level'), values: { mode: 'train', nv: '2', an: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const isClassic = () => p.mode === 'graph';
    const classic = createClassic(ctx, surface);
    const view = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt, say, compact: surface.width < 600 });
    const img = (key: 'apple' | 'banana' | 'bike' | 'car') => ctx.images.get(key) ?? undefined;
    const trip = (): Trip => ({ toward: p.md === 'toward', bike: p.vb, car: p.vc, gap: p.gap });
    /** Genaue Zeit während der Fahrt (der Regler hat ganze Minuten). */
    let ride = p.mt;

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
      for (const key of ['where', 'result', 'task', 'fb']) ctx.readout(key, null);
      if (isClassic()) return;
      for (const key of ['sys', 'case', 'sol', 'calc', 'probe', 'tarif']) ctx.readout(key, null);
      if (p.mode === 'solve') {
        const { a, b } = SYSTEMS[p.sy - 1]!;
        const sol = solve(a, b);
        ctx.readout('where', `I: ${generalText(a, lang)}; II: ${generalText(b, lang)}`);
        ctx.readout('result', sol.kind === 'unique' ? `x = ${fracText(sol.x, lang)}, y = ${fracText(sol.y, lang)}; S${pointText(sol.x, sol.y, lang)}` : sol.kind === 'parallel' ? say('keine Lösung', 'no solution') : say('unendlich viele Lösungen', 'infinitely many solutions'));
      } else if (p.mode === 'shop') {
        const s = SHOPPING[p.ek - 1]!;
        const v = view();
        ctx.readout('where', say(`I: ${s.one.apples} Äpfel, ${s.one.bananas} Bananen; II: ${s.two.apples} Äpfel, ${s.two.bananas} Bananen`, `I: ${s.one.apples} apples, ${s.one.bananas} bananas; II: ${s.two.apples} apples, ${s.two.bananas} bananas`).replace(/\b1 Äpfel/g, '1 Apfel').replace(/\b1 Bananen/g, '1 Banane').replace(/\b1 (apple|banana)s/g, '1 $1'));
        ctx.readout('result', plan(s).useless ? say('unendlich viele passende Preise', 'infinitely many possible prices') : say(`Apfel ${euro(v, s.apple)}, Banane ${euro(v, s.banana)}`, `apple ${euro(v, s.apple)}, banana ${euro(v, s.banana)}`));
      } else if (p.mode === 'meet') {
        const t = trip();
        const m = meeting(t);
        const h = Math.min(ride / 60, tripSpan(t));
        ctx.readout('where', say(`nach ${fmt.num(h * 60, 0)} min: Fahrrad bei ${fmt.num(bikeAt(t, h), 1)} km, Auto bei ${fmt.num(carAt(t, h), 1)} km`, `after ${fmt.num(h * 60, 0)} min: bike at ${fmt.num(bikeAt(t, h), 1)} km, car at ${fmt.num(carAt(t, h), 1)} km`));
        const min = m ? value(m.h) * 60 : 0;
        const km = m ? value(m.km) : 0;
        ctx.readout('result', m ? say(`Treffen nach ${fmt.rel(min, 0) === '=' ? '' : 'rund '}${fmt.num(min, 0)} min bei ${fmt.num(km, 1)} km`, `they meet after ${fmt.rel(min, 0) === '=' ? '' : 'about '}${fmt.num(min, 0)} min at ${fmt.num(km, 1)} km`) : say('kein Treffen', 'no meeting'));
      } else {
        ctx.readout('task', task.question[lang]);
        ctx.readout('fb', feedback());
      }
    }

    function drawNew(): void {
      const W = surface.width;
      const H = surface.height;
      const v = view();
      const fruit = { apple: img('apple'), banana: img('banana') };
      const ridden = { bike: img('bike'), car: img('car') };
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
          figure: (r) => drawSketch(v, r, task.sketch, { ...fruit, ...ridden }),
        });
        return;
      }
      sheet.leave();
      const secret = !p.show || ctx.hidden;
      if (p.mode === 'solve') drawSolve(v, W, H, { system: p.sy, method: p.me as Method, step: p.st, secret });
      else if (p.mode === 'shop') drawShop(v, W, H, { no: p.ek, step: p.es, secret, images: fruit });
      else drawMeet(v, W, H, { trip: trip(), min: ride, secret, images: ridden });
    }

    return {
      update(changed, source) {
        if (source !== 'sim') ride = p.mt;
        if (changed.has('mode') && source !== 'init' && p.mode !== 'meet') ctx.clock.pause();
        if (source === 'input' && changed.has('sy')) ctx.set({ st: 1 });
        if (source === 'input' && changed.has('ek')) ctx.set({ es: 1 });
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
        } else if (id === 'step') ctx.set(p.mode === 'solve' ? { st: Math.min(SOLVE_STEPS, p.st + 1) } : { es: Math.min(SHOP_STEPS, p.es + 1) });
        else if (id === 'restart') ctx.set(p.mode === 'solve' ? { st: 1 } : { es: 1 });
        updateReadouts();
        ctx.requestRender();
      },

      tick(dt) {
        if (p.mode !== 'meet') return;
        const span = tripSpan(trip()) * 60;
        ride += (span / 9) * dt;
        if (ride > span) ride = 0;
        ctx.set({ mt: Math.round(ride) });
        updateReadouts();
        ctx.requestRender();
      },

      resetTime() {
        if (p.mode !== 'meet') return;
        ctx.set({ mt: (ride = 0) });
        updateReadouts();
        ctx.requestRender();
      },

      resetView: () => classic.resetView(),

      hiddenChange() {
        classic.hiddenChange();
        ctx.requestRender();
      },

      render() {
        classic.showControls(isClassic());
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
