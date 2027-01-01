/**
 * Prisma und Zylinder: Volumen durch Stapeln, Oberfläche durch Abrollen, Netze
 * zum Klappen, besondere Grundflächen, Hohlzylinder, die günstigste Dose,
 * Füllmengen, Verändern von r und h und Üben.
 */
import { defineSimulation, ease, prefersReducedMotion, Surface, TapTarget, TaskSheet, Tween, vec3, View3D, type Rect, type Vec3 } from '../../../sim-core';
import { drawCards, splitLayout, type Card } from '../../../sim-core/math';
import { bestRadius, canHeight, canSurface, circleBase, fillHeight, ground, netBase, polygonBase, regularPolygon, scaled, solid, tankVolume, triangleBase, tube, type BaseShape, type GroundId, type MaterialId, type NetId, type Pt, type TankId } from './model';
import { canCards, drawCan, radiusAt, type CanChart } from './scene-can';
import { drawFactor, factorCards } from './scene-factor';
import { drawFill, fillCards } from './scene-fill';
import { drawGround, groundCards } from './scene-ground';
import { drawNet3D, netCards, netShape, type NetState } from './scene-net';
import { drawSketch } from './scene-quiz';
import { createSolidScene } from './scene-solid';
import { drawTube, tubeCards } from './scene-tube';
import { SIM_STRINGS } from './strings';
import { judge, makeTask, type Task, type Verdict } from './tasks';
import type { View } from './ui';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'volumen' | 'oberflaeche' | 'netz' | 'grund' | 'rohr' | 'dose' | 'fuellen' | 'faktor' | 'quiz';
type Values = Record<string, unknown>;
const inModes =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const solidModes = inModes('volumen', 'oberflaeche');
const nbIs =
  (...ids: NetId[]) =>
  (v: Values) =>
    v.mode === 'netz' && ids.includes(v.nb as NetId);

export default defineSimulation({
  id: 'prisma-zylinder',
  images: { can: 'dose-seitlich.webp', tent: 'zelt.webp', tin: 'konservendose.webp', drink: 'getraenkedose.webp' },
  layout: { aspect: 1.6, aspectNarrow: 0.76, aspectPhone: 0.62 },
  groups: [
    { id: 'size', label: L('Maße in cm', 'Dimensions in cm') },
    { id: 'view', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'volumen', label: L('Volumen: Schichten', 'Volume: layers') },
        { value: 'oberflaeche', label: L('Oberfläche: abrollen', 'Surface: roll out') },
        { value: 'netz', label: L('Netz: aufklappen', 'Net: unfold') },
        { value: 'grund', label: L('Besondere Grundflächen', 'Special bases') },
        { value: 'rohr', label: L('Rohr (Hohlzylinder)', 'Tube (hollow cylinder)') },
        { value: 'dose', label: L('Die günstigste Dose', 'The best can') },
        { value: 'fuellen', label: L('Füllen: Liter', 'Filling: litres') },
        { value: 'faktor', label: L('r und h verändern', 'Changing r and h') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'volumen',
      display: 'menu',
    },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '0', label: L('Klassiker', 'Classics') },
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '0',
      visibleIf: inModes('quiz'),
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('z. B. 62,8', 'e.g. 62.8'), visibleIf: inModes('quiz') },
    {
      key: 'base',
      type: 'choice',
      label: L('Grundfläche', 'Base'),
      options: [
        { value: 'dreieck', label: L('Dreieck', 'Triangle') },
        { value: 'neck', label: L('n-Eck', 'n-gon') },
        { value: 'kreis', label: L('Kreis (Zylinder)', 'Circle (cylinder)') },
      ],
      default: 'neck',
      visibleIf: solidModes,
    },
    {
      key: 'nb',
      type: 'choice',
      label: L('Grundfläche', 'Base'),
      options: [
        { value: 'dreieck', label: L('Dreieck', 'Triangle') },
        { value: 'rechteck', label: L('Rechteck', 'Rectangle') },
        { value: 'trapez', label: L('Trapez', 'Trapezium') },
        { value: 'neck', label: L('n-Eck', 'n-gon') },
        { value: 'kreis', label: L('Kreis (Zylinder)', 'Circle (cylinder)') },
      ],
      default: 'neck',
      display: 'menu',
      visibleIf: inModes('netz'),
    },
    {
      key: 'gf',
      type: 'choice',
      label: L('Grundfläche', 'Base'),
      options: [
        { value: 'trapez', label: L('Trapez', 'Trapezium') },
        { value: 'rdreieck', label: L('Rechtwinkliges Dreieck', 'Right triangle') },
        { value: 'lform', label: L('L-Profil', 'L profile') },
        { value: 'parallel', label: L('Parallelogramm', 'Parallelogram') },
      ],
      default: 'trapez',
      display: 'menu',
      visibleIf: inModes('grund'),
    },
    {
      key: 'n',
      type: 'number',
      label: L('Eckenzahl n', 'Number of vertices n'),
      help: L('Regelmäßiges n-Eck. Je mehr Ecken, desto näher kommt das Prisma dem Zylinder.', 'Regular n-gon. The more vertices, the closer the prism gets to the cylinder.'),
      min: 3,
      max: 40,
      step: 1,
      default: 6,
      visibleIf: (v) => (solidModes(v) && v.base === 'neck') || nbIs('neck')(v),
    },
    {
      key: 'r',
      type: 'number',
      group: 'size',
      label: L('Radius r', 'Radius r'),
      help: L(
        'Beim n-Eck: Radius des Umkreises. In der Rechnung ist s die Seitenlänge und ρ der Inkreisradius (Höhe der Teildreiecke).',
        'For the n-gon: radius of the circumcircle. In the calculation, s is the side length and ρ the radius of the incircle (height of the small triangles).',
      ),
      min: 1,
      max: 4,
      step: 0.5,
      default: 2,
      unit: 'cm',
      visibleIf: (v) => (solidModes(v) && v.base !== 'dreieck') || nbIs('neck', 'kreis')(v) || v.mode === 'faktor',
    },
    { key: 'g', type: 'number', group: 'size', label: L('Grundseite g', 'Base side g'), min: 1, max: 8, step: 0.5, default: 4, unit: 'cm', visibleIf: (v) => (solidModes(v) && v.base === 'dreieck') || nbIs('dreieck', 'rechteck', 'trapez')(v) },
    { key: 'hg', type: 'number', group: 'size', label: L('Höhe h_g der Grundfläche', 'Height h_g of the base'), min: 1, max: 6, step: 0.5, default: 3, unit: 'cm', visibleIf: (v) => (solidModes(v) && v.base === 'dreieck') || nbIs('dreieck', 'rechteck', 'trapez')(v) },
    { key: 'c', type: 'number', group: 'size', label: L('Obere Seite c', 'Top side c'), min: 1, max: 8, step: 0.5, default: 2, unit: 'cm', visibleIf: nbIs('trapez') },
    { key: 'h', type: 'number', group: 'size', label: L('Körperhöhe h', 'Height h of the solid'), min: 1, max: 8, step: 0.5, default: 4, unit: 'cm', visibleIf: inModes('volumen', 'oberflaeche', 'netz', 'faktor') },
    { key: 'ga', type: 'number', group: 'size', label: L('Seite a', 'Side a'), min: 4, max: 20, step: 1, default: 12, unit: 'cm', visibleIf: inModes('grund') },
    { key: 'gh', type: 'number', group: 'size', label: L('Höhe der Grundfläche', 'Height of the base'), min: 3, max: 16, step: 1, default: 8, unit: 'cm', visibleIf: inModes('grund') },
    { key: 'gc', type: 'number', group: 'size', label: L('Seite c', 'Side c'), min: 2, max: 20, step: 1, default: 7, unit: 'cm', visibleIf: (v) => v.mode === 'grund' && v.gf === 'trapez' },
    { key: 'gd', type: 'number', group: 'size', label: L('Dicke d', 'Thickness d'), min: 1, max: 6, step: 0.5, default: 3, unit: 'cm', visibleIf: (v) => v.mode === 'grund' && v.gf === 'lform' },
    { key: 'gs', type: 'number', group: 'size', label: L('Versatz s', 'Offset s'), min: 1, max: 8, step: 1, default: 4, unit: 'cm', visibleIf: (v) => v.mode === 'grund' && v.gf === 'parallel' },
    { key: 'gl', type: 'number', group: 'size', label: L('Länge l des Prismas', 'Length l of the prism'), min: 2, max: 60, step: 1, default: 20, unit: 'cm', visibleIf: inModes('grund') },
    { key: 'ra', type: 'number', group: 'size', label: L('Außenradius R', 'Outer radius R'), min: 1, max: 50, step: 0.5, default: 5, unit: 'cm', visibleIf: inModes('rohr') },
    { key: 'ri', type: 'number', group: 'size', label: L('Innenradius r', 'Inner radius r'), min: 0.5, max: 49.5, step: 0.5, default: 4, unit: 'cm', visibleIf: inModes('rohr') },
    { key: 'rh', type: 'number', group: 'size', label: L('Länge h', 'Length h'), min: 10, max: 300, step: 5, default: 100, unit: 'cm', visibleIf: inModes('rohr') },
    {
      key: 'mat',
      type: 'choice',
      label: L('Material', 'Material'),
      options: [
        { value: 'stahl', label: L('Stahl (7,9 g/cm³)', 'Steel (7.9 g/cm³)') },
        { value: 'kupfer', label: L('Kupfer (8,9 g/cm³)', 'Copper (8.9 g/cm³)') },
        { value: 'beton', label: L('Beton (2,4 g/cm³)', 'Concrete (2.4 g/cm³)') },
        { value: 'kunststoff', label: L('Kunststoff (1,4 g/cm³)', 'Plastic (1.4 g/cm³)') },
      ],
      default: 'stahl',
      display: 'menu',
      visibleIf: inModes('rohr'),
    },
    {
      key: 'dv',
      type: 'choice',
      label: L('Volumen der Dose', 'Volume of the can'),
      options: [
        { value: '330', label: L('330 ml', '330 ml') },
        { value: '500', label: L('500 ml', '500 ml') },
        { value: '850', label: L('850 ml', '850 ml') },
      ],
      default: '330',
      visibleIf: inModes('dose'),
    },
    { key: 'dr', type: 'number', label: L('Radius der Dose r', 'Radius r of the can'), min: 2.5, max: 7, step: 0.1, default: 3, unit: 'cm', visibleIf: inModes('dose') },
    {
      key: 'fk',
      type: 'choice',
      label: L('Gefäß', 'Container'),
      options: [
        { value: 'tonne', label: L('Regentonne', 'Rain barrel') },
        { value: 'aquarium', label: L('Aquarium', 'Aquarium') },
        { value: 'rinne', label: L('Futterrinne', 'Feeding trough') },
      ],
      default: 'tonne',
      visibleIf: inModes('fuellen'),
    },
    { key: 'fp', type: 'number', label: L('Gefüllt', 'Filled'), min: 0, max: 100, step: 1, default: 40, unit: '%', visibleIf: inModes('fuellen') },
    { key: 'kr', type: 'number', label: L('Radius mal', 'Radius times'), min: 1, max: 3, step: 0.5, default: 2, visibleIf: inModes('faktor') },
    { key: 'kh', type: 'number', label: L('Höhe mal', 'Height times'), min: 1, max: 3, step: 0.5, default: 1, visibleIf: inModes('faktor') },
    { key: 'kl', type: 'number', label: L('Aufklappen', 'Unfold'), min: 0, max: 100, step: 1, default: 65, unit: '%', visibleIf: inModes('netz') },
    { key: 'roll', type: 'number', label: L('Abrollen', 'Rolling out'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: inModes('oberflaeche') },
    {
      key: 'ghost',
      type: 'boolean',
      group: 'view',
      label: L('Zylinder zum Vergleich', 'Cylinder for comparison'),
      default: false,
      visibleIf: (v) => v.base === 'neck' && v.mode === 'volumen',
    },
    { key: 'calc', type: 'boolean', group: 'view', label: L('Rechnung im Bild', 'Calculation in the picture'), default: true, visibleIf: (v) => v.mode !== 'quiz' },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'quiz':
        return L('Tipp: Rechne mit Taschenrechner, trag das Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.', 'Tip: Work it out with a calculator, enter the result under “Your answer” and tap “Check”.');
      case 'netz':
        return L('Tipp: Drücke „Aufklappen“ und drehe die Ansicht.', 'Tip: Press “Unfold” and rotate the view.');
      case 'dose':
        return L('Tipp: Verändere den Radius oder tippe in das Diagramm.', 'Tip: Change the radius or tap into the chart.');
      case 'fuellen':
        return L('Tipp: Drücke „Füllen“ und beobachte, wie schnell der Wasserstand steigt.', 'Tip: Press “Fill” and watch how fast the water level rises.');
      default:
        return null;
    }
  },
  actions: [
    { id: 'stack', label: L('Schichten stapeln', 'Stack layers'), primary: true, visibleIf: inModes('volumen') },
    { id: 'roll', label: L('Abrollen', 'Roll out'), primary: true, visibleIf: inModes('oberflaeche') },
    { id: 'fold', label: L('Aufklappen', 'Unfold'), primary: true, visibleIf: inModes('netz') },
    { id: 'fill', label: L('Füllen', 'Fill'), primary: true, visibleIf: inModes('fuellen') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inModes('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inModes('quiz') },
  ],
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'G', label: L('Grundfläche', 'Base area'), spoiler: true },
    { key: 'u', label: L('Umfang der Grundfläche', 'Perimeter of the base'), spoiler: true },
    { key: 'M', label: L('Mantel', 'Lateral surface'), spoiler: true },
    { key: 'V', label: L('Volumen', 'Volume'), spoiler: true },
    { key: 'O', label: L('Oberfläche', 'Surface area'), spoiler: true },
    { key: 'height', label: L('Höhe', 'Height'), spoiler: true },
    { key: 'mass', label: L('Masse', 'Mass'), spoiler: true },
    { key: 'factor', label: L('Faktoren', 'Factors'), spoiler: true },
    { key: 'cmp', label: L('Vergleich mit dem Zylinder', 'Compared with the cylinder'), spoiler: true },
  ],
  resultsParam: 'calc',
  presets: [
    { id: 'start', label: L('Sechseckprisma', 'Hexagonal prism'), values: {} },
    { id: 'triangle', label: L('Dreiecksprisma', 'Triangular prism'), values: { base: 'dreieck', g: 4, hg: 3, h: 5 } },
    { id: 'limit', label: L('Fast ein Zylinder', 'Almost a cylinder'), values: { n: 24, ghost: true } },
    { id: 'cylinder', label: L('Zylinder', 'Cylinder'), values: { base: 'kreis', r: 2, h: 4 } },
    { id: 'roll-hex', label: L('Sechseckprisma abrollen', 'Roll a hexagonal prism'), values: { mode: 'oberflaeche', roll: 45 } },
    { id: 'roll-cyl', label: L('Zylindernetz', 'Net of a cylinder'), values: { mode: 'oberflaeche', base: 'kreis', r: 1.5, h: 4, roll: 100 } },
    { id: 'net-tri', label: L('Netz: Dreiecksprisma', 'Net: triangular prism'), values: { mode: 'netz', nb: 'dreieck', kl: 100 } },
    { id: 'net-cyl', label: L('Netz klappt: Zylinder', 'Folding net: cylinder'), values: { mode: 'netz', nb: 'kreis', r: 1.5, kl: 55 } },
    { id: 'trough', label: L('Kasten: Trapez', 'Planter: trapezium'), values: { mode: 'grund' } },
    { id: 'lform', label: L('L-Profil', 'L profile'), values: { mode: 'grund', gf: 'lform', ga: 10, gh: 8, gd: 2, gl: 50 } },
    { id: 'pipe', label: L('Stahlrohr', 'Steel tube'), values: { mode: 'rohr' } },
    { id: 'concrete', label: L('Betonrohr', 'Concrete pipe'), values: { mode: 'rohr', ra: 30, ri: 25, rh: 200, mat: 'beton' } },
    { id: 'can', label: L('Dose: 330 ml', 'Can: 330 ml'), values: { mode: 'dose' } },
    { id: 'can-best', label: L('Günstigste 850-ml-Dose', 'Best 850 ml can'), values: { mode: 'dose', dv: '850', dr: 5.1 } },
    { id: 'barrel', label: L('Regentonne füllen', 'Fill a rain barrel'), values: { mode: 'fuellen' } },
    { id: 'vtrough', label: L('Futterrinne füllen', 'Fill a trough'), values: { mode: 'fuellen', fk: 'rinne', fp: 25 } },
    { id: 'double', label: L('Doppelter Radius', 'Double radius'), values: { mode: 'faktor' } },
    { id: 'quiz', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1, ans: '' } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { mode: 'quiz', nv: '2', q: 1, ans: '' } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const cm = (v: number, d = 2) => `${fmt.num(v, d)} cm`;
    const cm2 = (v: number, d = 2) => `${fmt.num(v, d)} cm²`;
    const cm3 = (v: number, d = 2) => `${fmt.num(v, d)} cm³`;
    /** „=“ nur, wenn alle Werte mit zwei Stellen genau sind. */
    const both = (...x: number[]) => (x.every((y) => fmt.rel(y, 2) === '=') ? '=' : '≈');
    const mode = () => p.mode as Mode;
    const is3d = () => mode() === 'volumen' || mode() === 'oberflaeche' || mode() === 'netz';
    const calcShown = () => p.calc && !ctx.hidden;

    const VIEWS = { volumen: { azimuth: 30, elevation: 22 }, oberflaeche: { azimuth: 22, elevation: 38 }, netz: { azimuth: 7, elevation: 52 } } as const;
    /** Rechnung bzw. Alltagsbeispiel rechts oder unten. */
    const hasCards = (w: number, h: number) => (mode() === 'volumen' || mode() === 'oberflaeche' ? calcShown() || (splitLayout(w, h).wide && (p.base === 'kreis' || p.base === 'dreieck')) : calcShown());
    const layoutFor = (w: number, h: number) => splitLayout(w, h, mode() === 'volumen' || mode() === 'oberflaeche' || mode() === 'netz' ? 0.68 : 0.7);
    const stageRect = (w: number, h: number): Rect => (hasCards(w, h) ? layoutFor(w, h).plot : { x: 0, y: 0, w, h });
    const view = new View3D(surface, { ...VIEWS.volumen, elevationLimits: [-20, 88], region: (w, h) => (is3d() ? stageRect(w, h) : { x: -10, y: -10, w: 1, h: 1 }) });

    const currentBase = (): BaseShape => {
      const base = p.base === 'dreieck' ? triangleBase(p.g, p.hg) : p.base === 'kreis' ? circleBase(p.r) : polygonBase(p.n, p.r);
      // Dreieck mit der Spitze zur Kamera drehen, damit zwei Seitenflächen sichtbar sind (Seite 0 bleibt Seite 0)
      return p.base === 'dreieck' ? { ...base, points: base.points.map(([x, y]) => [-x, -y] as Pt) } : base;
    };
    let base = currentBase();
    const solidScene = createSolidScene({ ctx, surface, view, tr, base: () => base, show: calcShown });

    /* ---------- Zustände der Ansichten ---------- */

    const netState = (): NetState => ({ id: p.nb as NetId, base: netBase(p.nb as NetId, { g: p.g, hg: p.hg, c: p.c, r: p.r, n: p.n }), H: p.h, open: foldShown / 100 });
    const groundState = () => ({ kind: p.gf as GroundId, g: ground(p.gf as GroundId, { a: p.ga, h: p.gh, c: p.gc, d: p.gd, s: p.gs }), length: p.gl });
    const tubeState = () => tube(p.ra, p.ri, p.rh, p.mat as MaterialId);
    const canState = () => ({ volume: Number(p.dv), r: p.dr });
    const fillState = () => ({ tank: p.fk as TankId, f: fillShown / 100 });
    const factorState = () => ({ r: p.r, h: p.h, kr: p.kr, kh: p.kh });

    let foldShown = p.kl;
    let fillShown = p.fp;
    let foldAnim: { tween: Tween; from: number; to: number } | null = null;
    let fillAnim: { tween: Tween; from: number } | null = null;
    let frame: { target: Vec3; radius: number } | null = null;
    let lastTime = performance.now();
    let chart: CanChart | null = null;

    /* ---------- Üben ---------- */

    let task: Task = makeTask(p.q, p.nv);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ ans: String(i + 1) }));

    new TapTarget(surface, {
      hit: (x, y) => {
        const r = chart?.plot;
        return mode() === 'dose' && r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h ? String(radiusAt(chart!, x)) : null;
      },
      onTap: (id) => ctx.set({ dr: Number(id) }),
    });

    /* ---------- Rückmeldung ---------- */

    const calcText = () => task.solution.map((s) => s[lang]).join(' · ');
    function feedback(): string {
      if (!verdict) return ctx.t('emptyMsg');
      if (verdict.got === null) return ctx.t('wait');
      return verdict.ok ? tr('okMsg', { calc: calcText() }) : tr('noMsg', { hint: task.hint[lang] });
    }

    /* ---------- Ergebnisse ---------- */

    function updateReadouts(): void {
      for (const k of ['task', 'verdict', 'G', 'u', 'M', 'V', 'O', 'height', 'mass', 'factor', 'cmp']) ctx.readout(k, null);
      const v = (x: string) => `<var>${x}</var>`;
      const m = mode();
      if (m === 'quiz') {
        ctx.readout('task', task.question[lang]);
        ctx.readout('verdict', feedback());
        return;
      }
      if (m === 'volumen' || m === 'oberflaeche') {
        const s = solid(base, p.h);
        let gHtml: string;
        let uHtml: string;
        if (p.base === 'dreieck') {
          gHtml = `${v('G')} = ½ · ${v('g')} · ${v('h')}<sub>g</sub> = ½ · ${cm(p.g)} · ${cm(p.hg)} = <strong>${cm2(base.area)}</strong>`;
          // Schenkellänge ist gerundet, daher schon vor der Summe „≈“
          uHtml = `${v('u')} ≈ ${cm(p.g)} + 2 · ${cm(base.sides[1]!)} ≈ <strong>${cm(base.perimeter)}</strong>`;
        } else if (p.base === 'neck') {
          const q = regularPolygon(p.n, p.r);
          gHtml = `${v('G')} = ${p.n} · ½ · ${v('s')} · ${v('ρ')} ≈ ${p.n} · ½ · ${cm(q.side)} · ${cm(q.apothem)} ≈ <strong>${cm2(base.area)}</strong>`;
          uHtml = `${v('u')} = ${p.n} · ${v('s')} ≈ ${p.n} · ${cm(q.side)} ≈ <strong>${cm(base.perimeter)}</strong>`;
        } else {
          gHtml = `${v('G')} = π · ${v('r')}² = π · (${cm(p.r)})² ≈ <strong>${cm2(base.area)}</strong>`;
          uHtml = `${v('u')} = 2π · ${v('r')} ≈ <strong>${cm(base.perimeter)}</strong>`;
        }
        ctx.readout('G', { html: gHtml });
        ctx.readout('u', { html: uHtml });
        ctx.readout('V', { html: `${v('V')} = ${v('G')} · ${v('h')} ${both(base.area)} ${cm2(base.area)} · ${cm(p.h)} ${both(s.volume)} <strong>${cm3(s.volume)}</strong>` });
        ctx.readout('O', { html: `${v('O')} = 2 · ${v('G')} + ${v('u')} · ${v('h')} ${both(base.area, base.perimeter)} 2 · ${cm2(base.area)} + ${cm(base.perimeter)} · ${cm(p.h)} ${both(s.surface, base.perimeter)} <strong>${cm2(s.surface)}</strong>` });
        if (p.base === 'neck') {
          const cyl = solid(circleBase(p.r), p.h);
          ctx.readout('cmp', { html: `${v('V')}<sub>${say('Zyl', 'cyl')}</sub> = π${v('r')}²${v('h')} ≈ ${cm3(cyl.volume)} · ${tr('percent', { p: fmt.num((100 * s.volume) / cyl.volume, 1) })}` });
        }
        return;
      }
      const strong = (value: number, unit: string, d = 2) => `${fmt.rel(value, d)} <strong>${fmt.num(value, d)} ${unit}</strong>`;
      if (m === 'netz') {
        const s = netState();
        const M = s.base.perimeter * s.H;
        ctx.readout('G', { html: `${v('G')} ${strong(s.base.area, 'cm²')}` });
        ctx.readout('u', { html: `${v('u')} ${strong(s.base.perimeter, 'cm')}` });
        ctx.readout('M', { html: `${v('M')} = ${v('u')} · ${v('h')} ${strong(M, 'cm²')}` });
        ctx.readout('V', { html: `${v('V')} = ${v('G')} · ${v('h')} ${strong(s.base.area * s.H, 'cm³')}` });
        ctx.readout('O', { html: `${v('O')} = 2 · ${v('G')} + ${v('M')} ${strong(2 * s.base.area + M, 'cm²')}` });
      } else if (m === 'grund') {
        const s = groundState();
        const M = s.g.perimeter * s.length;
        ctx.readout('G', { html: `${v('G')} ${strong(s.g.area, 'cm²')}` });
        ctx.readout('u', { html: `${v('u')} ${strong(s.g.perimeter, 'cm')}` });
        ctx.readout('M', { html: `${v('M')} = ${v('u')} · ${v('l')} ${strong(M, 'cm²')}` });
        ctx.readout('V', { html: `${v('V')} = ${v('G')} · ${v('l')} ${strong(s.g.area * s.length, 'cm³')}` });
        ctx.readout('O', { html: `${v('O')} = 2 · ${v('G')} + ${v('M')} ${strong(2 * s.g.area + M, 'cm²')}` });
      } else if (m === 'rohr') {
        const t = tubeState();
        ctx.readout('G', { html: `${v('G')} = π · (${v('R')}² − ${v('r')}²) ≈ <strong>${cm2(Math.PI * (t.ra ** 2 - t.ri ** 2))}</strong>` });
        ctx.readout('V', { html: `${v('V')} = ${v('G')} · ${v('h')} ≈ <strong>${cm3(t.volume, 1)}</strong>` });
        ctx.readout('mass', { html: `${v('m')} = ${v('V')} · ${fmt.num(t.density, 1)} g/cm³ ≈ <strong>${fmt.num(t.mass / 1000, 2)} kg</strong>` });
      } else if (m === 'dose') {
        const s = canState();
        ctx.readout('height', { html: `${v('h')} = ${v('V')} ${say(':', '÷')} (π · ${v('r')}²) ≈ <strong>${cm(canHeight(s.volume, s.r))}</strong>` });
        ctx.readout('O', { html: `${v('O')} = 2π · ${v('r')}² + 2 · ${v('V')} ${say(':', '÷')} ${v('r')} ≈ <strong>${cm2(canSurface(s.volume, s.r), 1)}</strong>` });
        const rb = bestRadius(s.volume);
        ctx.readout('factor', { html: `${say('Günstigste Dose', 'Best can')}: ${v('r')} ≈ ${cm(rb)}, ${v('h')} = 2${v('r')} ≈ ${cm(2 * rb)}` });
      } else if (m === 'fuellen') {
        const tank = p.fk as TankId;
        ctx.readout('V', { html: `${say('Wasser', 'Water')} ${fmt.rel((p.fp / 100) * (tankVolume(tank) / 1000), 1)} <strong>${fmt.num((p.fp / 100) * (tankVolume(tank) / 1000), 1)} l</strong>` });
        ctx.readout('height', { html: `${v('x')} ${fmt.rel(fillHeight(tank, p.fp / 100), 1)} <strong>${cm(fillHeight(tank, p.fp / 100), 1)}</strong>` });
      } else if (m === 'faktor') {
        const s = factorState();
        const res = scaled(s.r, s.h, s.kr, s.kh);
        ctx.readout('factor', { html: `${v('V')} · <strong>${fmt.num(res.fv)}</strong>, ${v('M')} · <strong>${fmt.num(res.fm)}</strong>, ${v('O')} · <strong>${fmt.num(res.fo)}</strong>` });
        ctx.readout('V', { html: `${v('V')} ≈ ${cm3(res.a.volume, 1)} → <strong>${cm3(res.b.volume, 1)}</strong>` });
        ctx.readout('O', { html: `${v('O')} ≈ ${cm2(res.a.surface, 1)} → <strong>${cm2(res.b.surface, 1)}</strong>` });
      }
    }

    function syncActions(): void {
      ctx.setAction('roll', { label: solidScene.rollLabel() });
      const to = foldAnim ? foldAnim.to : foldShown;
      ctx.setAction('fold', { label: ctx.t(to >= 100 ? 'foldClose' : 'foldOpen') });
      ctx.setAction('fill', { label: ctx.t(!fillAnim && fillShown >= 100 ? 'fillAgain' : 'fill') });
    }

    /* ---------- Zeichnen ---------- */

    const view2d = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt, say, veiled: !calcShown() });

    function step(): boolean {
      let animating = false;
      const s = solidScene.step();
      if (s.finished) syncActions();
      animating = s.animating;
      if (foldAnim) {
        foldShown = foldAnim.from + (foldAnim.to - foldAnim.from) * foldAnim.tween.value;
        const running = foldAnim.tween.running;
        if (!running) foldShown = foldAnim.to;
        if (Math.round(foldShown) !== p.kl) ctx.set({ kl: Math.round(foldShown) });
        if (!running) {
          foldAnim = null;
          syncActions();
        } else animating = true;
      }
      if (fillAnim) {
        fillShown = fillAnim.from + (100 - fillAnim.from) * fillAnim.tween.value;
        const running = fillAnim.tween.running;
        if (!running) fillShown = 100;
        if (Math.round(fillShown) !== p.fp) ctx.set({ fp: Math.round(fillShown) });
        if (!running) {
          fillAnim = null;
          syncActions();
        } else animating = true;
      }
      return animating;
    }

    function drawQuizSheet(): void {
      const v = view2d();
      const sol = task.solution.map((s) => s[lang]).join('\n');
      sheet.draw(surface.width, surface.height, {
        n: p.q,
        advanced: task.level === 2,
        note: p.nv === '0' ? say('Klassiker', 'classics') : undefined,
        question: task.question[lang],
        choices: task.options?.map((o) => o[lang]) ?? null,
        unit: task.unit,
        answer: p.ans,
        badInput: verdict !== null && verdict.got === null && p.ans.trim() !== '',
        verdict: verdict && verdict.got !== null ? verdict.ok : null,
        tries,
        solution: sol,
        score,
        figure: (r) => drawSketch(v, r, task.sketch),
      });
    }

    function render(): void {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      let animating = step();
      const m = mode();
      view.setControlsVisible(is3d());
      surface.begin();
      if (m === 'quiz') {
        drawQuizSheet();
        if (animating) ctx.requestRender();
        return;
      }
      sheet.leave();
      const W = surface.width;
      const H = surface.height;
      const region = stageRect(W, H);
      const wide = layoutFor(W, H).wide;
      let cards: Card[] = [];
      const v2 = view2d();
      chart = null;
      if (is3d()) {
        const narrow = W < 560;
        let goal: { target: Vec3; radius: number };
        const net = m === 'netz' ? netState() : null;
        const shape = net ? netShape(net) : null;
        if (shape) goal = { target: shape.target, radius: shape.radius * (narrow ? 1.1 : 1.04) + 0.3 };
        else goal = m === 'volumen' ? solidScene.volumeFrame() : solidScene.surfaceFrame();
        if (!frame || prefersReducedMotion()) frame = goal;
        const k = 1 - Math.exp(-dt / 0.2);
        frame = { target: vec3.lerp(frame.target, goal.target, k), radius: frame.radius + (goal.radius - frame.radius) * k };
        if (vec3.distance(frame.target, goal.target) > 0.005 || Math.abs(frame.radius - goal.radius) > 0.005) animating = true;
        if (view.camera.rect.w !== region.w || view.camera.rect.h !== region.h) view.resize();
        // schmal: Abdruck etwas nach rechts (links steht h); beim Stapeln etwas nach links (rechts steht „h = … cm“)
        const ax = m === 'netz' ? 0.52 : narrow ? (m === 'oberflaeche' ? 0.57 : 0.42) : m === 'oberflaeche' ? 0.51 : 0.45;
        // im schmaleren Bildbereich etwas Abstand, damit „h = … cm“ nicht abgeschnitten wird
        const room = m === 'volumen' && region.w < W ? 1.12 : 1;
        view.setScene({ target: frame.target, radius: frame.radius * room, anchor: [ax, 0.53] });
        view.begin();
        if (net) {
          drawNet3D(v2, view, net, shape!);
          cards = netCards(v2, net, wide);
        } else if (m === 'volumen') solidScene.drawVolume();
        else solidScene.drawSurface();
        view.end();
        if (!net) {
          if (calcShown()) cards = m === 'oberflaeche' ? solidScene.surfaceCards(wide) : solidScene.volumeCards(wide);
          if (wide && (p.base === 'kreis' || p.base === 'dreieck'))
            cards.push({ title: ctx.t('exampleTitle'), color: ctx.theme.series[1]!, optional: true, figure: { height: (w) => Math.min(150, Math.round(w * 0.55)), paint: solidScene.paintExample } });
        }
      } else if (m === 'grund') {
        const s = groundState();
        drawGround(v2, region, s);
        cards = groundCards(v2, s, wide);
      } else if (m === 'rohr') {
        const t = tubeState();
        drawTube(v2, region, t, p.mat as MaterialId);
        cards = tubeCards(v2, t, p.mat as MaterialId, wide);
      } else if (m === 'dose') {
        const s = canState();
        chart = drawCan(v2, region, s);
        cards = canCards(v2, s, wide, ctx.images.get(s.volume === 850 ? 'tin' : 'drink') ?? null);
      } else if (m === 'fuellen') {
        const s = fillState();
        drawFill(v2, region, s);
        cards = fillCards(v2, s, wide);
      } else {
        drawFactor(v2, region, factorState());
        cards = factorCards(v2, factorState(), wide);
      }
      // Ohne Rechnung (oder verdeckt) gehört die ganze Bühne der Zeichnung
      if (!is3d() || m === 'netz') cards = calcShown() ? cards : [];
      if (cards.length) drawCards(surface.g, ctx.theme, layoutFor(W, H).col, cards);
      if (animating) ctx.requestRender();
    }

    return {
      update(changed, source) {
        const loaded = source === 'init' || source === 'replace';
        if (changed.has('q') || changed.has('nv') || loaded) {
          task = makeTask(p.q, p.nv);
          verdict = null;
          tries = 0;
        }
        if (changed.has('ans')) verdict = null;
        if (source === 'input' && (changed.has('ra') || changed.has('ri')) && p.ri >= p.ra) ctx.set({ ri: Math.max(0.5, p.ra - 0.5) });
        if (['base', 'n', 'r', 'g', 'hg', 'mode'].some((k) => changed.has(k)) || loaded) {
          base = currentBase();
          solidScene.setBase(base);
        }
        if (changed.has('roll') && source !== 'sim') solidScene.setRoll(p.roll);
        if ((changed.has('kl') && source !== 'sim') || loaded) {
          foldAnim = null;
          foldShown = p.kl;
        }
        if ((changed.has('fp') && source !== 'sim') || changed.has('fk') || loaded) {
          fillAnim = null;
          fillShown = p.fp;
        }
        if (changed.has('mode') || loaded) {
          const view3 = VIEWS[mode() === 'oberflaeche' ? 'oberflaeche' : mode() === 'netz' ? 'netz' : 'volumen'];
          view.setInitialView(view3);
          if (source === 'input' || source === 'replace') view.animateTo(view3, 700);
          else if (source === 'init') view.setCamera(view3);
          view.resize();
          frame = null;
          solidScene.stopStack();
        }
        if (changed.has('h') || changed.has('base')) solidScene.stopStack();
        syncActions();
        updateReadouts();
      },

      action(id) {
        if (id === 'check') {
          verdict = judge(task, p.ans);
          if (verdict.got !== null) {
            tries++;
            if (tries === 1) {
              score.all++;
              if (verdict.ok) score.right++;
            }
          }
          updateReadouts();
          ctx.announce(feedback());
        } else if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
          return;
        } else if (id === 'stack') solidScene.startStack();
        else if (id === 'roll') {
          solidScene.startRoll();
          syncActions();
        } else if (id === 'fold') {
          const to = (foldAnim ? foldAnim.to : foldShown) >= 100 ? 0 : 100;
          foldAnim = { tween: new Tween(prefersReducedMotion() ? 0 : 2600, ease.inOutCubic).play(), from: foldShown, to };
          syncActions();
        } else if (id === 'fill') {
          const from = fillShown >= 100 ? 0 : fillShown;
          fillShown = from;
          fillAnim = { tween: new Tween(prefersReducedMotion() ? 0 : 6000 * Math.max(0.2, 1 - from / 100), ease.linear).play(), from };
          syncActions();
        }
        ctx.requestRender();
      },

      resetView: () => view.resetView(false),

      render,

      destroy: () => surface.destroy(),
    };
  },
});
