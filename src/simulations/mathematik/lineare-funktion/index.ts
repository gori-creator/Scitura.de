import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { holdFormulas, num, type Lang } from '../../../sim-core/math';
import { CLASSIC, createClassic } from './scene-classic';
import { drawData, drawSolve } from './scene-calc';
import { drawChase, drawRamp, type Pics } from './scene-move';
import { drawSketch } from './scene-sketch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';
import { DATA_IDS, judge, meeting, SERIES, SOLVES, SOLVE_STEPS, solveName, solveSteps, type DataId, type RampObject } from './views';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);

/**
 * Lineare Funktion f(x) = m·x + t
 *
 * Bezeichnung wie in Bayern: y-Achsenabschnitt t (englisch c). Der
 * Parameter-Schlüssel bleibt `b` bzw. `b2`, weil er in geteilten Links steht.
 *
 * Ziehbare Punkte: y-Achsenabschnitt (ändert t) und Spitze des
 * Steigungsdreiecks (ändert m). Optional eine zweite Gerade g zum Vergleich
 * (parallel, senkrecht, Schnittpunkt).
 *
 * Weitere Ansichten: Steigung in Prozent, linear oder nicht, Rechnen in Schritten,
 * Einholen und Aufgaben auf zwei Niveaus.
 */
export default defineSimulation({
  id: 'lineare-funktion',
  images: { candle: 'kerze.webp', taxi: 'taxi.webp', chair: 'rollstuhl.webp', bike: 'fahrrad.webp', car: 'e-auto.webp', tea: 'teebecher.webp', ball: 'stahlkugel.webp' },
  dragHint: true,
  layout: { aspect: 1.6, aspectNarrow: 0.56 },
  groups: [
    { id: 'g', label: L('Zweite Gerade g', 'Second line g') },
    { id: 'view', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'explore', label: L('Gerade erkunden', 'Explore the line') },
        { value: 'points', label: L('Gerade durch zwei Punkte', 'Line through two points') },
        { value: 'table', label: L('Wertetabelle', 'Table of values') },
        { value: 'context', label: L('Aus dem Alltag', 'Everyday situations') },
        { value: 'ramp', label: L('Steigung in Prozent', 'Slope in per cent') },
        { value: 'data', label: L('Linear oder nicht?', 'Linear or not?') },
        { value: 'solve', label: L('Rechnen in Schritten', 'Solving step by step') },
        { value: 'chase', label: L('Einholen', 'Catching up') },
        { value: 'quiz', label: L('Übung: Gerade treffen', 'Practice: hit the line') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'explore',
    },
    {
      key: 'cx',
      type: 'choice',
      label: L('Situation', 'Situation'),
      options: [
        { value: 'taxi', label: L('Taxifahrt', 'Taxi ride') },
        { value: 'candle', label: L('Brennende Kerze', 'Burning candle') },
        { value: 'tariff', label: L('Zwei Handytarife', 'Two phone plans') },
        { value: 'tank', label: L('Wassertank füllen', 'Filling a water tank') },
      ],
      default: 'taxi',
      visibleIf: (v) => v.mode === 'context',
    },
    { key: 'cs', type: 'number', label: L('Ablesestelle x', 'Read-off value x'), min: 0, max: 400, step: 0.5, default: 6, visibleIf: (v) => v.mode === 'context' },
    {
      key: 'qt',
      type: 'choice',
      label: L('Aufgabe', 'Task'),
      options: [
        { value: 'read', label: L('Gleichung ablesen', 'Read the equation') },
        { value: 'draw', label: L('Gerade zeichnen', 'Draw the line') },
      ],
      default: 'read',
      visibleIf: (v) => v.mode === 'quiz',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'quiz' },
    { key: 'px1', type: 'number', label: L('P: x', 'P: x'), min: -9, max: 9, step: 0.5, default: -2, visibleIf: (v) => v.mode === 'points' },
    { key: 'py1', type: 'number', label: L('P: y', 'P: y'), min: -6, max: 6, step: 0.5, default: -1, visibleIf: (v) => v.mode === 'points' },
    { key: 'px2', type: 'number', label: L('Q: x', 'Q: x'), min: -9, max: 9, step: 0.5, default: 4, visibleIf: (v) => v.mode === 'points' },
    { key: 'py2', type: 'number', label: L('Q: y', 'Q: y'), min: -6, max: 6, step: 0.5, default: 2, visibleIf: (v) => v.mode === 'points' },
    { key: 'm', type: 'number', label: L('Steigung m', 'Slope m'), min: -5, max: 5, step: 0.1, default: 0.5, visibleIf: (v) => v.mode === 'explore' || v.mode === 'table' || (v.mode === 'quiz' && v.qt === 'read') },
    { key: 'b', type: 'number', label: L('y-Achsenabschnitt t', 'y-intercept c'), min: -8, max: 8, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'explore' || v.mode === 'table' || (v.mode === 'quiz' && v.qt === 'read') },
    { key: 'second', type: 'boolean', group: 'g', label: L('Zweite Gerade g(x) = m₂x + t₂', 'Second line g(x) = m₂x + c₂'), default: false, visibleIf: (v) => v.mode === 'explore' },
    {
      key: 'm2',
      type: 'number',
      group: 'g',
      label: L('Steigung m₂', 'Slope m₂'),
      min: -5,
      max: 5,
      step: 0.1,
      default: -2,
      visibleIf: (v) => v.second === true && v.mode === 'explore',
    },
    {
      key: 'b2',
      type: 'number',
      group: 'g',
      label: L('y-Achsenabschnitt t₂', 'y-intercept c₂'),
      min: -8,
      max: 8,
      step: 0.1,
      default: 3,
      visibleIf: (v) => v.second === true && v.mode === 'explore',
    },
    { key: 'triangle', type: 'boolean', group: 'view', label: L('Steigungsdreieck', 'Slope triangle'), default: true, visibleIf: (v) => v.mode === 'explore' || v.mode === 'quiz' },
    { key: 'zero', type: 'boolean', group: 'view', label: L('Nullstelle', 'Zero (x-intercept)'), default: true, visibleIf: (v) => v.mode === 'explore' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: true, visibleIf: is('explore', 'points', 'table', 'quiz') },
    { key: 'gp', type: 'number', label: L('Steigung in %', 'Slope in %'), min: 0, max: 100, step: 1, default: 6, unit: '%', visibleIf: is('ramp') },
    {
      key: 'ob',
      type: 'choice',
      label: L('Wer fährt hoch?', 'Who goes up?'),
      options: [
        { value: 'chair', label: L('Rollstuhl', 'Wheelchair') },
        { value: 'bike', label: L('Fahrrad', 'Bicycle') },
        { value: 'car', label: L('Auto', 'Car') },
      ],
      default: 'chair',
      visibleIf: is('ramp'),
    },
    {
      key: 'ds',
      type: 'choice',
      label: L('Messreihe', 'Measurements'),
      options: [
        { value: 'taxi', label: L('Preis einer Taxifahrt', 'Price of a taxi ride') },
        { value: 'bike', label: L('Weg eines Fahrrads', 'Distance of a bicycle') },
        { value: 'candle', label: L('Höhe einer Kerze', 'Height of a candle') },
        { value: 'tea', label: L('Tee kühlt ab', 'Tea cooling down') },
        { value: 'ball', label: L('Fallende Kugel', 'Falling ball') },
      ],
      default: 'taxi',
      visibleIf: is('data'),
    },
    { key: 'dd', type: 'boolean', label: L('Differenzen zeigen', 'Show the differences'), default: false, visibleIf: is('data') },
    {
      key: 'sv',
      type: 'choice',
      label: L('Rechnung', 'Calculation'),
      options: SOLVES.map((q, i) => ({ value: String(i + 1), label: { de: solveName(q, 'de'), en: solveName(q, 'en') } })),
      default: '1',
      visibleIf: is('solve'),
    },
    { key: 'ss', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SOLVE_STEPS, step: 1, default: 1, visibleIf: is('solve') },
    { key: 'v1', type: 'number', label: L('Tempo Fahrrad', 'Speed of the bicycle'), min: 2, max: 10, step: 0.5, default: 5, unit: 'm/s', visibleIf: is('chase') },
    { key: 'v2', type: 'number', label: L('Tempo Auto', 'Speed of the car'), min: 2, max: 16, step: 0.5, default: 10, unit: 'm/s', visibleIf: is('chase') },
    { key: 'vd', type: 'number', label: L('Vorsprung Fahrrad', 'Head start of the bicycle'), min: 0, max: 150, step: 5, default: 60, unit: 'm', visibleIf: is('chase') },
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
    { key: 'aw', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. −1,5 oder 2/3', 'e.g. −1.5 or 2/3'), visibleIf: is('train') },
  ],
  hint: (v) => {
    if (v.mode === 'ramp') return L('Tipp: Verändere die Steigung und tippe auf „Hochfahren“.', 'Tip: Change the slope and tap “Go up”.');
    if (v.mode === 'data') return L('Tipp: Überlege zuerst selbst, dann tippe auf „Differenzen zeigen“.', 'Tip: Think first, then tap “Show the differences”.');
    if (v.mode === 'solve') return L('Tipp: Rechne erst selbst, dann tippe auf „Nächster Schritt“.', 'Tip: Work it out first, then tap “Next step”.');
    if (v.mode === 'chase') return L('Tipp: Schätze, wo das Auto das Fahrrad einholt, und tippe auf „Losfahren“.', 'Tip: Guess where the car catches up with the bicycle, then tap “Start”.');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „2/3“.', 'Tip: Fractions work too, e.g. “2/3”.');
    if (v.mode === 'points') return L('Tipp: Zieh die Punkte P und Q.', 'Tip: Drag the points P and Q.');
    if (v.mode === 'context') return L('Tipp: Zieh den Punkt auf der Geraden.', 'Tip: Drag the point on the line.');
    return L('Tipp: Zieh den Punkt auf der y-Achse (t) oder am Steigungsdreieck (m).', 'Tip: Drag the point on the y-axis (c) or on the slope triangle (m).');
  },
  actions: [
    { id: 'climb', label: L('Hochfahren', 'Go up'), primary: true, visibleIf: is('ramp') },
    { id: 'diff', label: L('Differenzen zeigen', 'Show the differences'), primary: true, visibleIf: (v) => v.mode === 'data' && !v.dd },
    { id: 'nextset', label: L('Nächste Messreihe', 'Next measurements'), visibleIf: is('data') },
    { id: 'nextstep', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'solve' && Number(v.ss) < SOLVE_STEPS },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('solve') },
    { id: 'chase', label: L('Losfahren', 'Start'), primary: true, visibleIf: is('chase') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
    { id: 'qcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'quiz' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'quiz' },
  ],
  readouts: [
    { key: 'f', label: L('Funktionsgleichung', 'Equation'), spoiler: true },
    { key: 'course', label: L('Verlauf', 'Behaviour') },
    { key: 'angle', label: L('Steigungswinkel', 'Angle of inclination'), spoiler: true },
    { key: 'zero', label: L('Nullstelle', 'Zero'), spoiler: true },
    { key: 'g', label: L('Zweite Gerade', 'Second line'), spoiler: true },
    { key: 'relation', label: L('Lage der Geraden', 'Relative position'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'quest', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'origin', label: L('Ursprungsgerade', 'Line through origin'), values: { m: 1, b: 0 } },
    { id: 'falling', label: L('Fallende Gerade', 'Decreasing line'), values: { m: -2, b: 3 } },
    { id: 'constant', label: L('Konstante Funktion', 'Constant function'), values: { m: 0, b: 2 } },
    { id: 'parallel', label: L('Parallele Geraden', 'Parallel lines'), values: { m: 0.5, b: 1, second: true, m2: 0.5, b2: -2 } },
    { id: 'perpendicular', label: L('Senkrechte Geraden', 'Perpendicular lines'), values: { m: 2, b: -1, second: true, m2: -0.5, b2: 2 } },
    { id: 'points', label: L('Gerade durch P und Q', 'Line through P and Q'), values: { mode: 'points', px1: -2, py1: -1, px2: 4, py2: 2 } },
    { id: 'table', label: L('Wertetabelle', 'Table of values'), values: { mode: 'table', m: 1.5, b: -2 } },
    { id: 'taxi', label: L('Taxifahrt', 'Taxi ride'), values: { mode: 'context', cx: 'taxi', cs: 6 } },
    { id: 'tariff', label: L('Handytarife vergleichen', 'Compare phone plans'), values: { mode: 'context', cx: 'tariff', cs: 100 } },
    { id: 'quiz', label: L('Übung: Gerade treffen', 'Practice: hit the line'), values: { mode: 'quiz', qt: 'read', qn: 1, m: 1, b: 0 } },
    { id: 'ramp', label: L('Rampe mit 6 %', 'Ramp with 6%'), values: { mode: 'ramp' } },
    { id: 'ramp2', label: L('100 % ist nicht senkrecht', '100% is not vertical'), values: { mode: 'ramp', gp: 100, ob: 'car' } },
    { id: 'data', label: L('Taxi: linear?', 'Taxi: linear?'), values: { mode: 'data', dd: true } },
    { id: 'data2', label: L('Tee kühlt ab', 'Tea cooling down'), values: { mode: 'data', ds: 'tea', dd: true } },
    { id: 'solve', label: L('Nullstelle berechnen', 'Calculate the zero'), values: { mode: 'solve', sv: '1' } },
    { id: 'solve2', label: L('Schnittpunkt berechnen', 'Calculate the intersection'), values: { mode: 'solve', sv: '4', ss: 4 } },
    { id: 'chase', label: L('Auto holt Fahrrad ein', 'Car catches up with bicycle'), values: { mode: 'chase' } },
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
    const pic = (k: 'candle' | 'taxi' | 'chair' | 'bike' | 'car' | 'tea' | 'ball') => ctx.images.get(k) ?? undefined;
    const pics = (): Pics => ({ candle: pic('candle'), taxi: pic('taxi'), chair: pic('chair'), bike: pic('bike'), car: pic('car'), tea: pic('tea'), ball: pic('ball') });

    /** Fahrt die Rampe hinauf bzw. Verfolgung im Zeitraffer. */
    const climb = new Tween(3600, ease.inOutCubic);
    const chase = new Tween(6000, ease.linear);
    /** Nach der Fahrt bleiben beide am Ende der Strecke stehen. */
    let arrived = false;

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
      for (const key of ['f', 'course', 'angle', 'zero', 'g', 'relation']) ctx.readout(key, null);
      if (p.mode === 'ramp') {
        const a = (Math.atan(p.gp / 100) * 180) / Math.PI;
        ctx.readout('where', say(`Steigung ${p.gp} %`, `slope ${p.gp}%`));
        ctx.readout('result', `m = ${num(p.gp / 100, lang)}, α ${ctx.fmt.rel(a, 1)} ${num(a, lang, 1)}°`);
      } else if (p.mode === 'data') {
        const q = SERIES[p.ds as DataId];
        const j = judge(q);
        ctx.readout('where', `${q.name[lang]}: ${q.y.map((y) => num(y, lang)).join('; ')} ${q.unit[1]}`);
        ctx.readout('result', j.kind === 'none' ? say('nicht linear', 'not linear') : say(`${j.kind === 'prop' ? 'proportional' : 'linear'}: ${j.eq.de}`, `${j.kind === 'prop' ? 'proportional' : 'linear'}: ${j.eq.en}`));
      } else if (p.mode === 'solve') {
        const q = SOLVES[Number(p.sv) - 1]!;
        ctx.readout('where', solveName(q, lang));
        ctx.readout('result', solveSteps(q, lang).at(-1)!.lines[q.g && q.g[0] === q.f[0] ? 0 : 1]!);
      } else if (p.mode === 'chase') {
        const q = meeting(p.v1, p.v2, p.vd);
        ctx.readout('where', say(`Fahrrad ${num(p.v1, lang)} m/s mit ${p.vd} m Vorsprung, Auto ${num(p.v2, lang)} m/s`, `bicycle ${num(p.v1, lang)} m/s with a head start of ${p.vd} m, car ${num(p.v2, lang)} m/s`));
        ctx.readout('result', q ? say(`eingeholt nach ${num(q.t, lang, 1)} s bei ${num(q.s, lang, 0)} m`, `caught up after ${num(q.t, lang, 1)} s at ${num(q.s, lang, 0)} m`) : say('wird nie eingeholt', 'never caught up'));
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
          answer: String(p.aw),
          badInput: verdict?.got === null && String(p.aw).trim() !== '',
          verdict: verdict && verdict.got !== null ? verdict.ok : null,
          tries,
          solution: holdFormulas(task.solution[lang]),
          score,
          figure: (r) => drawSketch(v, r, task.sketch),
        });
        return;
      }
      sheet.leave();
      const secret = ctx.hidden;
      if (p.mode === 'ramp') drawRamp(v, W, H, { p: p.gp, ob: p.ob as RampObject, k: climb.running ? climb.value : 0.62, secret, pics: pics() });
      else if (p.mode === 'data') drawData(v, W, H, { id: p.ds as DataId, diff: p.dd, secret, pics: pics() });
      else if (p.mode === 'solve') drawSolve(v, W, H, { q: SOLVES[Number(p.sv) - 1]!, step: p.ss, secret });
      else drawChase(v, W, H, { v1: p.v1, v2: p.v2, d: p.vd, k: chase.running ? chase.value : arrived ? 1 : null, secret, pics: pics() });
      if (climb.running || chase.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('mode')) climb.finish();
        if (changed.has('mode') || changed.has('v1') || changed.has('v2') || changed.has('vd')) {
          chase.finish();
          arrived = false;
        }
        if (source === 'input' && changed.has('ds') && !changed.has('dd')) ctx.set({ dd: false });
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
        } else if (id === 'climb') climb.play();
        else if (id === 'chase') {
          chase.play();
          arrived = true;
        }
        else if (id === 'diff') ctx.set({ dd: true });
        else if (id === 'nextset') ctx.set({ ds: DATA_IDS[(DATA_IDS.indexOf(p.ds as DataId) + 1) % DATA_IDS.length]!, dd: false });
        else if (id === 'nextstep') ctx.set({ ss: Math.min(SOLVE_STEPS, p.ss + 1) });
        else if (id === 'restart') ctx.set({ ss: 1 });
        updateReadouts();
        ctx.requestRender();
      },

      resetView: () => classic.resetView(),

      hiddenChange: () => ctx.requestRender(),

      render() {
        classic.showControls();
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
