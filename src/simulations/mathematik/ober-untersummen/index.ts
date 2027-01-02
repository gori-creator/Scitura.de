import { defineSimulation, ease, Surface, TaskSheet, Tween } from '../../../sim-core';
import { holdFormulas, num, type Lang } from '../../../sim-core/math';
import { CLASSIC, createClassic } from './scene-classic';
import { drawDrive, drawLake, type Pics } from './scene-field';
import { drawGap, drawProof } from './scene-gap';
import { drawSketch } from './scene-sketch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';
import { DRIVE_TIME, estimate, GAPS, gapOf, LAKE, LAKE_AREA, measureLake, PROOF_STEPS, upperX2, way, type DriveId, type DriveKind, type GapId, type LakeKind } from './views';

const L = (de: string, en: string) => ({ de, en });
type V = Readonly<Record<string, unknown>>;
const is =
  (...modes: string[]) =>
  (v: V) =>
    modes.includes(v.mode as string);

/**
 * Integral als Flächenbilanz: Die Fläche zwischen Graph und x-Achse wird durch
 * Rechtecke (Unter-, Ober-, Links-, Rechts-, Mittelsumme) oder Trapeze
 * angenähert. Mit wachsendem n nähern sich die Summen dem Integral.
 * Dazu: ein Becken, dessen Wassermenge sich aus der Zuflussrate ergibt
 * (Rekonstruktion eines Bestands), und Übungsaufgaben zum Rechnen von Hand.
 * Außerdem: Differenz stapeln, Grenzwert ausrechnen, Weg aus dem Tacho, See.
 */
export default defineSimulation({
  id: 'ober-untersummen',
  dragHint: true,
  images: { tank: 'wassertank.webp', car: 'auto.webp', grass: 'wiese.webp' },
  layout: { aspect: 1.6, aspectNarrow: 0.55 },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'sum', label: L('Rechtecksummen', 'Rectangle sums') },
        { value: 'fill', label: L('Zufluss und Wassermenge', 'Inflow and amount of water') },
        { value: 'gap', label: L('Differenz stapeln', 'Stacking the difference') },
        { value: 'proof', label: L('Grenzwert ausrechnen', 'Working out the limit') },
        { value: 'drive', label: L('Weg aus dem Tacho', 'Distance from the speedometer') },
        { value: 'lake', label: L('Fläche eines Sees', 'Area of a lake') },
        { value: 'quiz', label: L('Üben: Summe berechnen', 'Practice: calculate a sum') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'sum',
    },
    {
      key: 'fn',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'x2', label: L('f(x) = x²', 'f(x) = x²') },
        { value: 'sqrt', label: L('f(x) = √x', 'f(x) = √x') },
        { value: 'sin', label: L('f(x) = sin x', 'f(x) = sin x') },
        { value: 'cubic', label: L('f(x) = 0,5x³ − 2x', 'f(x) = 0.5x³ − 2x') },
        { value: 'exp', label: L('f(x) = e^(x/2)', 'f(x) = e^(x/2)') },
      ],
      default: 'x2',
      visibleIf: (v) => v.mode === 'sum',
    },
    {
      key: 'prof',
      type: 'choice',
      label: L('Zufluss', 'Inflow'),
      options: [
        { value: 'const', label: L('gleichmäßig', 'steady') },
        { value: 'linear', label: L('Hahn wird aufgedreht', 'tap is opened slowly') },
        { value: 'wave', label: L('schwankend', 'fluctuating') },
        { value: 'outflow', label: L('erst Zufluss, dann Abfluss', 'first inflow, then outflow') },
      ],
      default: 'const',
      visibleIf: (v) => v.mode === 'fill',
    },
    { key: 't', type: 'number', label: L('Zeit t', 'Time t'), min: 0, max: 10, step: 0.1, default: 10, unit: 'min', visibleIf: (v) => v.mode === 'fill' },
    { key: 'a', type: 'number', label: L('Untere Grenze a', 'Lower limit a'), min: -5, max: 9, step: 0.05, default: 0, visibleIf: (v) => v.mode === 'sum' },
    { key: 'b', type: 'number', label: L('Obere Grenze b', 'Upper limit b'), min: -5, max: 9, step: 0.05, default: 2, visibleIf: (v) => v.mode === 'sum' },
    { key: 'n', type: 'number', label: L('Anzahl der Streifen n', 'Number of strips n'), min: 1, max: 128, step: 1, default: 4, visibleIf: is('sum', 'fill', 'gap', 'proof') },
    {
      key: 'kind',
      type: 'choice',
      label: L('Art der Summe', 'Type of sum'),
      options: [
        { value: 'both', label: L('Unter- und Obersumme', 'Lower and upper sum') },
        { value: 'lower', label: L('Untersumme', 'Lower sum') },
        { value: 'upper', label: L('Obersumme', 'Upper sum') },
        { value: 'left', label: L('Linkssumme', 'Left sum') },
        { value: 'right', label: L('Rechtssumme', 'Right sum') },
        { value: 'mid', label: L('Mittelsumme', 'Midpoint sum') },
        { value: 'trapez', label: L('Trapezsumme', 'Trapezoidal sum') },
      ],
      default: 'both',
      visibleIf: (v) => v.mode === 'sum',
    },
    { key: 'area', type: 'boolean', group: 'view', label: L('Exakte Fläche einfärben', 'Shade the exact area'), default: false, visibleIf: (v) => v.mode === 'sum' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: true, visibleIf: is(...CLASSIC) },
    {
      key: 'gf',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'x2', label: L('f(x) = x²', 'f(x) = x²') },
        { value: 'sqrt', label: L('f(x) = √x', 'f(x) = √x') },
        { value: 'fall', label: L('f(x) = 4 − x²', 'f(x) = 4 − x²') },
      ],
      default: 'x2',
      visibleIf: is('gap'),
    },
    { key: 'sk', type: 'boolean', label: L('Gestapelt', 'Stacked'), default: false, visibleIf: is('gap') },
    { key: 'pb', type: 'number', label: L('Obere Grenze b', 'Upper limit b'), min: 1, max: 4, step: 0.5, default: 2, visibleIf: is('proof') },
    { key: 'ps', type: 'number', label: L('Schritt', 'Step'), min: 1, max: PROOF_STEPS, step: 1, default: 1, visibleIf: is('proof') },
    {
      key: 'fd',
      type: 'choice',
      label: L('Fahrt', 'Drive'),
      options: [
        { value: 'city', label: L('in der Stadt', 'in town') },
        { value: 'road', label: L('Beschleunigen auf der Landstraße', 'speeding up on a country road') },
        { value: 'brake', label: L('Ausfahrt bis zum Stillstand', 'leaving the motorway to a stop') },
      ],
      default: 'city',
      visibleIf: is('drive'),
    },
    {
      key: 'dt',
      type: 'choice',
      label: L('Ablesen alle …', 'Reading every …'),
      options: [
        { value: '20', label: L('20 s', '20 s') },
        { value: '10', label: L('10 s', '10 s') },
        { value: '5', label: L('5 s', '5 s') },
        { value: '2', label: L('2 s', '2 s') },
      ],
      default: '10',
      visibleIf: is('drive'),
    },
    {
      key: 'fk',
      type: 'choice',
      label: L('Art der Summe', 'Type of sum'),
      options: [
        { value: 'lower', label: L('Untersumme', 'Lower sum') },
        { value: 'upper', label: L('Obersumme', 'Upper sum') },
        { value: 'trapez', label: L('Trapezsumme', 'Trapezoidal sum') },
      ],
      default: 'lower',
      visibleIf: is('drive'),
    },
    { key: 'sn', type: 'number', label: L('Anzahl der Streifen n', 'Number of strips n'), min: 2, max: 20, step: 1, default: 4, visibleIf: is('lake') },
    {
      key: 'lk',
      type: 'choice',
      label: L('Art der Summe', 'Type of sum'),
      options: [
        { value: 'mid', label: L('Mittelsumme', 'Midpoint sum') },
        { value: 'trapez', label: L('Trapezsumme', 'Trapezoidal sum') },
      ],
      default: 'mid',
      visibleIf: is('lake'),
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
    { key: 'aw', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. 2,5 oder 8/3', 'e.g. 2.5 or 8/3'), visibleIf: is('train') },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'quiz' },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('z. B. 1,75', 'e.g. 1.75'), visibleIf: (v) => v.mode === 'quiz' },
  ],
  hint: (v) => {
    if (v.mode === 'gap') return L('Tipp: Tippe auf „Stapeln“ und verdopple danach n.', 'Tip: Tap “Stack” and then double n.');
    if (v.mode === 'proof') return L('Tipp: Tippe auf „Nächster Schritt“ und vergrößere zwischendurch n.', 'Tip: Tap “Next step” and increase n along the way.');
    if (v.mode === 'drive') return L('Tipp: Tippe auf „Losfahren“ und lies danach öfter ab.', 'Tip: Tap “Drive” and then read more often.');
    if (v.mode === 'lake') return L('Tipp: Nimm mehr Streifen und vergleiche mit der wirklichen Fläche.', 'Tip: Use more strips and compare with the real area.');
    if (v.mode === 'train') return L('Tipp: Brüche gehen auch, z. B. „8/3“.', 'Tip: Fractions work too, e.g. “8/3”.');
    if (v.mode === 'fill') return L('Tipp: Zieh die Zeit t auf der Achse oder drück „Abspielen“.', 'Tip: Drag the time t along the axis or press “Play”.');
    if (v.mode === 'quiz') return L('Tipp: Rechne mit Stift und Taschenrechner, trag das Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.', 'Tip: Work it out with pen and calculator, enter the result under “Your answer” and tap “Check”.');
    return L('Tipp: Zieh die Grenzen a und b auf der x-Achse.', 'Tip: Drag the limits a and b on the x-axis.');
  },
  actions: [
    { id: 'double', label: L('n verdoppeln', 'Double n'), primary: true, visibleIf: is('sum') },
    { id: 'stack', label: L('Stapeln', 'Stack'), primary: true, visibleIf: (v) => v.mode === 'gap' && !v.sk },
    { id: 'back', label: L('Zurück an den Graphen', 'Back to the graph'), primary: true, visibleIf: (v) => v.mode === 'gap' && Boolean(v.sk) },
    { id: 'nextstep', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'proof' && Number(v.ps) < PROOF_STEPS },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('proof') },
    { id: 'drive', label: L('Losfahren', 'Drive'), primary: true, visibleIf: is('drive') },
    { id: 'more', label: L('n verdoppeln', 'Double n'), visibleIf: is('gap', 'proof', 'lake') },
    { id: 'halve', label: L('n halbieren', 'Halve n'), visibleIf: (v) => v.mode === 'sum' },
    { id: 'play', label: L('Abspielen', 'Play'), primary: true, visibleIf: (v) => v.mode === 'fill' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'quiz' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: (v) => v.mode === 'quiz' },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: is('train') },
  ],
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'water', label: L('Wassermenge', 'Amount of water') },
    { key: 'sum', label: L('Summe', 'Sum'), spoiler: true },
    { key: 'exact', label: L('Integral (exakt)', 'Integral (exact)'), spoiler: true },
    { key: 'table', label: L('Annäherung für wachsendes n', 'Approximation as n grows'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'quest', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'start', label: L('x² von 0 bis 2', 'x² from 0 to 2'), values: {} },
    { id: 'fine', label: L('64 Streifen', '64 strips'), values: { n: 64 } },
    { id: 'sine', label: L('sin x: Flächenbilanz', 'sin x: signed area'), values: { fn: 'sin', a: 0, b: 6.3, kind: 'mid', n: 12 } },
    { id: 'cubic', label: L('Fläche unter der x-Achse', 'Area below the x-axis'), values: { fn: 'cubic', a: -2, b: 3, kind: 'mid', n: 10 } },
    { id: 'trapez', label: L('Trapezsumme', 'Trapezoidal sum'), values: { fn: 'sqrt', a: 0, b: 9, kind: 'trapez', n: 6 } },
    { id: 'fill', label: L('Becken füllen', 'Filling a tank'), values: { mode: 'fill', prof: 'const', t: 0, n: 10 } },
    { id: 'outflow', label: L('Zufluss und Abfluss', 'Inflow and outflow'), values: { mode: 'fill', prof: 'outflow', t: 10, n: 10 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'quiz', q: 1, ans: '' } },
    { id: 'gap', label: L('Differenz stapeln', 'Stack the difference'), values: { mode: 'gap', sk: true } },
    { id: 'gap2', label: L('Fallende Funktion, 16 Streifen', 'Decreasing function, 16 strips'), values: { mode: 'gap', gf: 'fall', n: 16, sk: true } },
    { id: 'proof', label: L('Oₙ für x² aufstellen', 'Setting up Oₙ for x²'), values: { mode: 'proof', ps: 3 } },
    { id: 'proof2', label: L('Grenzwert 8/3', 'The limit 8/3'), values: { mode: 'proof', ps: 5, n: 16 } },
    { id: 'drive', label: L('Weg aus dem Tacho', 'Distance from the speedometer'), values: { mode: 'drive' } },
    { id: 'drive2', label: L('Alle 2 s ablesen', 'Reading every 2 s'), values: { mode: 'drive', fd: 'brake', dt: '2', fk: 'upper' } },
    { id: 'lake', label: L('Fläche eines Sees', 'Area of a lake'), values: { mode: 'lake' } },
    { id: 'lake2', label: L('See mit 10 Trapezen', 'Lake with 10 trapezoids'), values: { mode: 'lake', sn: 10, lk: 'trapez' } },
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
    const pics = (): Pics => ({ car: ctx.images.get('car') ?? undefined, grass: ctx.images.get('grass') ?? undefined });

    /** Differenzstücke wandern in den Stapel (oder zurück). */
    const pile = new Tween(1300, ease.inOutCubic);
    /** Fahrt von einer Minute im Zeitraffer. */
    const ride = new Tween(6000, ease.linear);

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
      for (const key of ['task', 'verdict', 'water', 'sum', 'exact', 'table']) ctx.readout(key, null);
      const about = (x: number, d: number) => `${ctx.fmt.rel(x, d)} ${num(x, lang, d)}`;
      if (p.mode === 'gap') {
        const q = GAPS[p.gf as GapId];
        ctx.readout('where', say(`f(x) = ${q.term} auf [0; ${q.b}], n = ${p.n}`, `f(x) = ${q.term} on [0, ${q.b}], n = ${p.n}`));
        ctx.readout('result', say(`Obersumme − Untersumme ${about(gapOf(p.gf as GapId, p.n), 3)}`, `upper sum − lower sum ${about(gapOf(p.gf as GapId, p.n), 3)}`));
      } else if (p.mode === 'proof') {
        ctx.readout('where', say(`f(x) = x² auf [0; ${num(p.pb, lang)}], n = ${p.n}`, `f(x) = x² on [0, ${num(p.pb, lang)}], n = ${p.n}`));
        ctx.readout('result', say(`Obersumme ${about(upperX2(p.pb, p.n), 3)}, Grenzwert ${about(p.pb ** 3 / 3, 3)}`, `upper sum ${about(upperX2(p.pb, p.n), 3)}, limit ${about(p.pb ** 3 / 3, 3)}`));
      } else if (p.mode === 'drive') {
        const id = p.fd as DriveId;
        const dt = Number(p.dt);
        ctx.readout('where', say(`Tacho alle ${dt} s abgelesen, eine Minute lang`, `speedometer read every ${dt} s for one minute`));
        ctx.readout('result', say(`zwischen ${num(estimate(id, dt, 'lower'), lang, 1)} m und ${num(estimate(id, dt, 'upper'), lang, 1)} m, wirklich rund ${num(way(id, DRIVE_TIME), lang, 0)} m`, `between ${num(estimate(id, dt, 'lower'), lang, 1)} m and ${num(estimate(id, dt, 'upper'), lang, 1)} m, actually about ${num(way(id, DRIVE_TIME), lang, 0)} m`));
      } else if (p.mode === 'lake') {
        ctx.readout('where', say(`See, ${LAKE} m lang, n = ${p.sn} Streifen`, `lake, ${LAKE} m long, n = ${p.sn} strips`));
        ctx.readout('result', say(`A ≈ ${num(measureLake(p.sn, p.lk as LakeKind).area, lang, 0)} m², wirklich rund ${num(LAKE_AREA, lang, 0)} m²`, `A ≈ ${num(measureLake(p.sn, p.lk as LakeKind).area, lang, 0)} m², actually about ${num(LAKE_AREA, lang, 0)} m²`));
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
      if (p.mode === 'gap') {
        const k = pile.running ? pile.value : 1;
        drawGap(v, W, H, { id: p.gf as GapId, n: p.n, k: p.sk ? k : 1 - k, secret });
      } else if (p.mode === 'proof') drawProof(v, W, H, { b: p.pb, n: p.n, step: p.ps, secret });
      else if (p.mode === 'drive') drawDrive(v, W, H, { id: p.fd as DriveId, dt: Number(p.dt), kind: p.fk as DriveKind, t: ride.running ? ride.value : 1, secret, pics: pics() });
      else drawLake(v, W, H, { n: p.sn, kind: p.lk as LakeKind, secret, pics: pics() });
      if (pile.running || ride.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('mode') || changed.has('fd')) ride.finish();
        if (changed.has('sk')) {
          if (source === 'input' && p.mode === 'gap') pile.play();
          else pile.finish();
        }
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
        } else if (id === 'stack' || id === 'back') {
          ctx.set({ sk: id === 'stack' });
          pile.play();
        } else if (id === 'nextstep') ctx.set({ ps: Math.min(PROOF_STEPS, p.ps + 1) });
        else if (id === 'restart') ctx.set({ ps: 1 });
        else if (id === 'drive') ride.play();
        else if (id === 'more') ctx.set(p.mode === 'lake' ? { sn: Math.min(20, p.sn * 2) } : { n: Math.min(128, p.n * 2) });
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
