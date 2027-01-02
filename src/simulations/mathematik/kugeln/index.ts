import { defineSimulation, Surface, TaskSheet } from '../../../sim-core';
import { holdFormulas, num as show, type Lang } from '../../../sim-core/math';
import { CLASSIC, createClassic } from './scene-classic';
import { drawEarth, drawSat, type Pics } from './scene-earth';
import { drawForm } from './scene-form';
import { drawPair, pairName } from './scene-pair';
import { drawSketch } from './scene-sketch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from '../../../sim-core/math-view';
import { centreText, EARTH, FORM_STEPS, FORMS, generalText, horizon, latitude, ORBITS, pair, type Orbit } from './views';

const L = (de: string, en: string) => ({ de, en });

const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, show?: (v: Record<string, unknown>) => boolean, group?: string) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step,
  default: def,
  visibleIf: show,
  group,
});
const isMode =
  (...m: string[]) =>
  (v: Record<string, unknown>) =>
    m.includes(v.mode as string);
const old = isMode(...CLASSIC);
const same = (s: string) => L(s, s);

/**
 * Kugeln in der analytischen Geometrie: Kugelgleichung mit Punktprobe,
 * Lage Kugel – Ebene (Abstand des Mittelpunkts, Schnittkreis mit M′ und ρ),
 * Lage Kugel – Gerade (Einsetzen, quadratische Gleichung, Diskriminante) und
 * Tangentialebene in einem ziehbaren Kugelpunkt B. Glas-Kugel mit Breiten-
 * und Längenkreisen, Kamera drehbar, „Ebene durch die Kugel schieben“ und
 * „Rundflug“ als Aktionen. Dazu Gleichung umformen, Breitenkreise der Erde,
 * Sicht vom Satelliten, zwei Kugeln und Aufgaben.
 */
export default defineSimulation({
  id: 'kugeln',
  dragHint: true,
  layout: { aspect: 1.6, aspectNarrow: 0.6 },
  images: { earth: 'erde.webp', pole: 'erde-pol.webp', sat: 'satellit.webp', iss: 'raumstation.webp' },
  groups: [
    { id: 'kugel', label: L('Kugel K', 'Sphere K') },
    { id: 'view', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'sphere', label: L('Kugelgleichung', 'Equation of a sphere') },
        { value: 'plane', label: L('Kugel und Ebene', 'Sphere and plane') },
        { value: 'line', label: L('Kugel und Gerade', 'Sphere and line') },
        { value: 'tangent', label: L('Tangentialebene', 'Tangent plane') },
        { value: 'form', label: L('Gleichung umformen', 'Rearranging the equation') },
        { value: 'earth', label: L('Breitenkreise der Erde', 'Circles of latitude') },
        { value: 'sat', label: L('Sicht vom Satelliten', 'View from a satellite') },
        { value: 'pair', label: L('Zwei Kugeln (GPS)', 'Two spheres (GPS)') },
        { value: 'train', label: L('Üben: Aufgaben', 'Practice: exercises') },
      ],
      default: 'sphere',
    },
    num('m1', L('Mittelpunkt m₁', 'Centre m₁'), -4, 4, 0.5, 1, old, 'kugel'),
    num('m2', L('Mittelpunkt m₂', 'Centre m₂'), -4, 4, 0.5, 2, old, 'kugel'),
    num('m3', L('Mittelpunkt m₃', 'Centre m₃'), -4, 4, 0.5, 3, old, 'kugel'),
    num('r', L('Radius r', 'Radius r'), 0.5, 5, 0.25, 3, old, 'kugel'),
    num('p1', L('Punkt P: p₁', 'Point P: p₁'), -8, 8, 0.5, 1, isMode('sphere')),
    num('p2', same('p₂'), -8, 8, 0.5, 7, isMode('sphere')),
    num('p3', same('p₃'), -8, 8, 0.5, 3, isMode('sphere')),
    { ...num('n1', L('Ebene E: n₁', 'Plane E: n₁'), -3, 3, 1, 2, isMode('plane')), help: L('E: n₁x₁ + n₂x₂ + n₃x₃ = c (Koordinatenform)', 'E: n₁x₁ + n₂x₂ + n₃x₃ = c (coordinate form)') },
    num('n2', same('n₂'), -3, 3, 1, -1, isMode('plane')),
    num('n3', same('n₃'), -3, 3, 1, 2, isMode('plane')),
    num('c', L('rechte Seite c', 'right-hand side c'), -40, 40, 0.5, 12, isMode('plane')),
    { ...num('a1', L('Gerade g: Aufpunkt a₁', 'Line g: point a₁'), -8, 8, 0.5, 4, isMode('line')), help: L('g: X = A + t · u (Aufpunkt A, Richtungsvektor u)', 'g: X = A + t · u (point A, direction vector u)') },
    num('a2', same('a₂'), -8, 8, 0.5, 5, isMode('line')),
    num('a3', same('a₃'), -8, 8, 0.5, 6, isMode('line')),
    num('u1', L('Richtung u₁', 'Direction u₁'), -3, 3, 0.5, -1, isMode('line')),
    num('u2', same('u₂'), -3, 3, 0.5, -1, isMode('line')),
    num('u3', same('u₃'), -3, 3, 0.5, -2, isMode('line')),
    { ...num('b1', L('Berührpunkt B: b₁', 'Point of contact B: b₁'), -9, 9, 0.1, 0, isMode('tangent')), help: L('Liegt B nicht genau auf K, wird der Punkt vom Mittelpunkt aus auf die Kugel geschoben.', 'If B is not exactly on K, it is pushed onto the sphere along the ray from the centre.') },
    num('b2', same('b₂'), -9, 9, 0.1, 4, isMode('tangent')),
    num('b3', same('b₃'), -9, 9, 0.1, 5, isMode('tangent')),
    { key: 'show', type: 'boolean', group: 'view', label: L('Ergebnis anzeigen', 'Show result'), default: true, visibleIf: old },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitter in der x₁x₂-Ebene', 'Grid in the x₁x₂ plane'), default: true, visibleIf: old },
    num('gl', L('Gleichung Nr.', 'Equation no.'), 1, FORMS.length, 1, 1, isMode('form')),
    num('st', L('Schritt', 'Step'), 1, FORM_STEPS, 1, 1, isMode('form')),
    { ...num('br', L('Geografische Breite', 'Latitude'), 0, 90, 0.5, 52.5, isMode('earth')), unit: '°' },
    {
      key: 'so',
      type: 'choice',
      label: L('Satellit', 'Satellite'),
      options: [
        { value: 'iss', label: L('Raumstation ISS (400 km)', 'Space station ISS (400 km)') },
        { value: 'weather', label: L('Wettersatellit (800 km)', 'Weather satellite (800 km)') },
        { value: 'gps', label: L('GPS (20 200 km)', 'GPS (20,200 km)') },
        { value: 'geo', label: L('Fernsehsatellit (35 800 km)', 'TV satellite (35,800 km)') },
      ],
      default: 'gps',
      visibleIf: isMode('sat'),
    },
    num('ab', L('Abstand a der Satelliten', 'Distance a between the satellites'), 0, 12, 0.5, 6, isMode('pair')),
    num('q1', L('Entfernung r₁', 'Distance r₁'), 1, 8, 0.5, 5, isMode('pair')),
    num('q2', L('Entfernung r₂', 'Distance r₂'), 1, 8, 0.5, 4, isMode('pair')),
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '1', label: L('Grundniveau', 'Basic level') },
        { value: '2', label: L('Erhöhtes Niveau', 'Advanced level') },
      ],
      default: '1',
      visibleIf: isMode('train'),
    },
    num('an', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 1, isMode('train')),
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 30, placeholder: L('z. B. 5 oder −2', 'e.g. 5 or −2'), visibleIf: isMode('train') },
  ],
  hint: (v) => {
    if (v.mode === 'form') return L('Tipp: Tippe auf „Nächster Schritt“. Bei zwei Gleichungen kommt keine Kugel heraus.', 'Tip: Tap “Next step”. Two of the equations do not give a sphere.');
    if (v.mode === 'earth') return L('Tipp: Schieb die Breite zum Pol. Der Kreis schrumpft erst langsam, dann schnell.', 'Tip: Move the latitude towards the pole. The circle shrinks slowly at first, then quickly.');
    if (v.mode === 'sat') return L('Tipp: Vergleiche die Raumstation mit dem Fernsehsatelliten.', 'Tip: Compare the space station with the TV satellite.');
    if (v.mode === 'pair') return L('Tipp: Ändere den Abstand, bis sich die Kugeln nur noch berühren.', 'Tip: Change the distance until the spheres only just touch.');
    if (v.mode === 'train') return L('Tipp: Rechne auf Papier, runde erst am Ende.', 'Tip: Work on paper and round only at the end.');
    return L('Tipp: Zieh die Punkte oder dreh die Ansicht mit einem Finger.', 'Tip: Drag the points or rotate the view with one finger.');
  },
  actions: [
    { id: 'play', label: L('Animation abspielen', 'Play animation'), primary: true, visibleIf: old },
    { id: 'sweep', label: L('Ebene durch die Kugel schieben', 'Slide the plane through the sphere'), visibleIf: (v) => v.mode === 'plane' },
    { id: 'fly', label: L('Rundflug', 'Fly around'), visibleIf: old },
    { id: 'nextstep', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'form' && Number(v.st) < FORM_STEPS },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: isMode('form') },
    { id: 'checkt', label: L('Prüfen', 'Check'), primary: true, visibleIf: isMode('train') },
    { id: 'newt', label: L('Neue Aufgabe', 'New task'), visibleIf: isMode('train') },
  ],
  readouts: [
    { key: 'eq', label: L('Kugelgleichung', 'Equation of the sphere') },
    { key: 'calc', label: L('Rechnung', 'Calculation'), spoiler: true },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'where', label: L('Gegeben', 'Given') },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'quest', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  resultsParam: 'show',
  presets: [
    { id: 'start', label: L('Punktprobe: P außerhalb', 'Point test: P outside'), values: {} },
    { id: 'on', label: L('Punkt P(1 | 2 | 6) auf K', 'Point P(1, 2, 6) on K'), values: { p1: 1, p2: 2, p3: 6 } },
    { id: 'in', label: L('Punkt Q(2 | 2 | 3) innen', 'Point Q(2, 2, 3) inside'), values: { p1: 2, p2: 2, p3: 3 } },
    { id: 'circle', label: L('Ebene x₃ = 5: Schnittkreis', 'Plane x₃ = 5: circle of intersection'), values: { mode: 'plane', n1: 0, n2: 0, n3: 1, c: 5 } },
    { id: 'great', label: L('Ebene durch M: Großkreis', 'Plane through M: great circle'), values: { mode: 'plane', n1: 1, n2: 1, n3: 1, c: 6 } },
    { id: 'secant', label: L('Sekante mit zwei Schnittpunkten', 'Secant with two intersection points'), values: { mode: 'line' } },
    { id: 'tangentLine', label: L('Tangente (4 | 2 | 0) + t · (0 | 0 | 1)', 'Tangent line (4, 2, 0) + t · (0, 0, 1)'), values: { mode: 'line', a1: 4, a2: 2, a3: 0, u1: 0, u2: 0, u3: 1 } },
    { id: 'tplane', label: L('Tangentialebene in B(0 | 4 | 5)', 'Tangent plane at B(0, 4, 5)'), values: { mode: 'tangent' } },
    { id: 'tflat', label: L('Waagerechte Tangentialebene in B(1 | 2 | 6)', 'Horizontal tangent plane at B(1, 2, 6)'), values: { mode: 'tangent', b1: 1, b2: 2, b3: 6 } },
    { id: 'form', label: L('Mittelpunkt ablesen', 'Read off the centre'), values: { mode: 'form', st: 4 } },
    { id: 'form2', label: L('Quadratisch ergänzen', 'Completing the squares'), values: { mode: 'form', gl: 3, st: 3 } },
    { id: 'form3', label: L('Gar keine Kugel', 'Not a sphere at all'), values: { mode: 'form', gl: 6, st: 4 } },
    { id: 'earth', label: L('Breitenkreis von Berlin', 'Circle of latitude of Berlin'), values: { mode: 'earth' } },
    { id: 'earth2', label: L('60°: halber Äquator', '60°: half the equator'), values: { mode: 'earth', br: 60 } },
    { id: 'sat', label: L('GPS-Satellit', 'GPS satellite'), values: { mode: 'sat' } },
    { id: 'sat2', label: L('Blick aus der Raumstation', 'View from the space station'), values: { mode: 'sat', so: 'iss' } },
    { id: 'pair', label: L('Zwei Kugeln schneiden sich', 'Two spheres intersect'), values: { mode: 'pair' } },
    { id: 'pair2', label: L('Zwei Kugeln berühren sich', 'Two spheres touch'), values: { mode: 'pair', ab: 9 } },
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
    const pics = (): Pics => ({ earth: ctx.images.get('earth') ?? undefined, pole: ctx.images.get('pole') ?? undefined, sat: ctx.images.get('sat') ?? undefined, iss: ctx.images.get('iss') ?? undefined });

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
      for (const key of ['eq', 'calc', 'res']) ctx.readout(key, null);
      if (p.mode === 'form') {
        const f = FORMS[p.gl - 1]!;
        ctx.readout('where', generalText(f, lang));
        ctx.readout('result', f.r2 < 0 ? `${centreText(f, lang)}: ${say('keine Kugel', 'not a sphere')}` : f.r2 === 0 ? `${centreText(f, lang)}: ${say('nur ein Punkt', 'just one point')}` : centreText(f, lang));
      } else if (p.mode === 'earth') {
        const q = latitude(p.br);
        ctx.readout('where', say(`R = 6371 km, Breite ${show(p.br, lang)}°`, `R = 6371 km, latitude ${show(p.br, lang)}°`));
        ctx.readout('result', `d ≈ ${show(q.d, lang, 0)} km, ρ ≈ ${show(q.rho, lang, 0)} km`);
      } else if (p.mode === 'sat') {
        const h = ORBITS[p.so as Orbit];
        const q = horizon(h);
        ctx.readout('where', say(`Höhe ${show(h, lang)} km, |MS| = ${show(EARTH + h, lang)} km`, `height ${show(h, lang)} km, |MS| = ${show(EARTH + h, lang)} km`));
        ctx.readout('result', say(`Berührkreis: ρ ≈ ${show(q.rho, lang, 0)} km; sichtbar ≈ ${show(q.share * 100, lang, 1)} % der Erde`, `contact circle: ρ ≈ ${show(q.rho, lang, 0)} km; visible ≈ ${show(q.share * 100, lang, 1)}% of the Earth`));
      } else if (p.mode === 'pair') {
        const q = pair(p.ab, p.q1, p.q2);
        ctx.readout('where', `a = ${show(p.ab, lang)}, r₁ = ${show(p.q1, lang)}, r₂ = ${show(p.q2, lang)}`);
        ctx.readout('result', pairName(q.kind, lang) + (q.kind === 'circle' ? ` ρ ${ctx.fmt.rel(q.rho, 2)} ${show(q.rho, lang, 2)}` : ''));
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
          figure: (r) => drawSketch(v, r, task.sketch, pics()),
        });
        return;
      }
      sheet.leave();
      const secret = ctx.hidden;
      if (p.mode === 'form') drawForm(v, W, H, { no: p.gl, step: p.st, secret });
      else if (p.mode === 'earth') drawEarth(v, W, H, { phi: p.br, secret, pics: pics() });
      else if (p.mode === 'sat') drawSat(v, W, H, { orbit: p.so as Orbit, secret, pics: pics() });
      else drawPair(v, W, H, { a: p.ab, r1: p.q1, r2: p.q2, secret, sat: pics().sat });
    }

    return {
      update(changed, source) {
        if (source === 'input' && changed.has('gl')) ctx.set({ st: 1 });
        if (source === 'input' && (changed.has('an') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (source === 'init' || source === 'replace' || changed.has('an') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        updateReadouts();
        classic.update(changed, source);
        ctx.requestRender();
      },

      action(id) {
        if (id === 'checkt') return check();
        if (isClassic()) return classic.action(id);
        if (ctx.locked) return;
        if (id === 'newt') {
          ctx.set({ an: p.an >= 999 ? 1 : p.an + 1, ans: '' });
          newTask();
        } else if (id === 'nextstep') ctx.set({ st: Math.min(FORM_STEPS, p.st + 1) });
        else if (id === 'restart') ctx.set({ st: 1 });
        updateReadouts();
        ctx.requestRender();
      },

      resetView: () => classic.resetView(),

      hiddenChange: () => ctx.requestRender(),

      render() {
        surface.begin();
        if (isClassic()) {
          sheet.leave();
          classic.render();
        } else drawNew();
      },

      destroy: () => surface.destroy(),
    };
  },
});
