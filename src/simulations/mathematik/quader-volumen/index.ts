/**
 * Volumen von Quadern: mit Einheitswürfeln füllen, Netz und Oberfläche, gleich
 * viele Würfel, Körper aus Quadern, Volumeneinheiten, Kanten vervielfachen,
 * Alltag und Üben.
 */
import { defineSimulation, drawImageFit, ease, mixColor, Surface, TapTarget, TaskSheet, Tween, type Rect } from '../../../sim-core';
import { drawCards, splitLayout, type Card } from '../../../sim-core/math';
import { bodyVolume, cuboidsWith, grown, litres, makeBody, packing, CARTONS, SMALL, type BodyKind } from './model';
import { drawFactor, factorCards } from './scene-factor';
import { createFillScene } from './scene-fill';
import { drawLife, lifeBox, lifeCards, type LifeKind, type LifeState, type Size } from './scene-life';
import { drawParts, partsCards, type PartsState } from './scene-parts';
import { drawSketch } from './scene-quiz';
import { drawSame, sameCards, shapeName } from './scene-same';
import { drawUnits, UNIT_STAGES, unitsCards, type UnitsState } from './scene-units';
import { SIM_STRINGS } from './strings';
import { judge, makeTask, type Task, type Verdict } from './tasks';
import { fitSolid, solid as drawSolid, type View } from './ui';

const L = (de: string, en: string) => ({ de, en });
const MAX = 10;

type Mode = 'fill' | 'surface' | 'gleich' | 'teile' | 'einheit' | 'mal' | 'alltag' | 'quiz';
type Values = Record<string, unknown>;
const inModes =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const lifeIs =
  (...ids: LifeKind[]) =>
  (v: Values) =>
    v.mode === 'alltag' && ids.includes(v.al as LifeKind);
const sizeOptions = (list: readonly (readonly [number, number, number])[]) => list.map((c, i) => ({ value: String(i + 1) as Size, label: L(c.join(' × ') + ' cm', c.join(' × ') + ' cm') }));

export default defineSimulation({
  id: 'quader-volumen',
  dragHint: true,
  layout: { aspect: 1.6, aspectNarrow: 0.76, aspectPhone: 0.62 },
  images: { wood: 'holz.webp', parcel: 'paket.webp' },
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'fill', label: L('Volumen: mit Würfeln füllen', 'Volume: filling with cubes') },
        { value: 'surface', label: L('Oberfläche und Netz', 'Surface area and net') },
        { value: 'gleich', label: L('Gleich viele Würfel', 'Same number of cubes') },
        { value: 'teile', label: L('Körper aus Quadern', 'Solids made of cuboids') },
        { value: 'einheit', label: L('Einheiten: cm³, dm³, m³', 'Units: cm³, dm³, m³') },
        { value: 'mal', label: L('Kanten verdoppeln', 'Doubling edges') },
        { value: 'alltag', label: L('Im Alltag', 'In real life') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'fill',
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
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('z. B. 60', 'e.g. 60'), visibleIf: inModes('quiz') },
    { key: 'a', type: 'number', label: L('Länge a', 'Length a'), min: 1, max: MAX, step: 1, default: 5, visibleIf: inModes('fill', 'surface', 'mal') },
    { key: 'b', type: 'number', label: L('Breite b', 'Width b'), min: 1, max: MAX, step: 1, default: 3, visibleIf: inModes('fill', 'surface', 'mal') },
    { key: 'c', type: 'number', label: L('Höhe c', 'Height c'), min: 1, max: MAX, step: 1, default: 4, visibleIf: inModes('fill', 'surface', 'mal') },
    {
      key: 'unit',
      type: 'choice',
      label: L('Einheit', 'Unit'),
      options: [
        { value: 'cm', label: L('cm', 'cm') },
        { value: 'dm', label: L('dm', 'dm') },
        { value: 'm', label: L('m', 'm') },
      ],
      default: 'cm',
      visibleIf: inModes('fill', 'surface', 'mal'),
    },
    {
      key: 'fill',
      type: 'choice',
      label: L('Füllstand', 'Fill level'),
      options: [
        { value: 'leer', label: L('leer', 'empty') },
        { value: 'reihe', label: L('1 Reihe', '1 row') },
        { value: 'schicht', label: L('1 Schicht', '1 layer') },
        { value: 'voll', label: L('voll', 'full') },
      ],
      default: 'schicht',
      visibleIf: inModes('fill'),
    },
    {
      key: 'sn',
      type: 'choice',
      label: L('Anzahl der Würfel', 'Number of cubes'),
      options: ['12', '24', '36', '48', '64'].map((n) => ({ value: n, label: L(n, n) })),
      default: '24',
      visibleIf: inModes('gleich'),
    },
    { key: 'sk', type: 'number', label: L('Quader Nr.', 'Cuboid no.'), min: 1, max: 9, step: 1, default: 1, visibleIf: inModes('gleich') },
    {
      key: 'tk',
      type: 'choice',
      label: L('Körper', 'Solid'),
      options: [
        { value: 'l', label: L('L-Form', 'L shape') },
        { value: 'stufe', label: L('Treppe', 'Stairs') },
        { value: 'loch', label: L('Quader mit Loch', 'Cuboid with a hole') },
        { value: 'ecke', label: L('Ecke ausgeschnitten', 'Corner cut out') },
      ],
      default: 'l',
      display: 'menu',
      visibleIf: inModes('teile'),
    },
    { key: 'tg', type: 'number', label: L('Maße (Beispiel Nr.)', 'Sizes (example no.)'), min: 1, max: 3, step: 1, default: 1, visibleIf: inModes('teile') },
    {
      key: 'tw',
      type: 'choice',
      label: L('Rechenweg', 'Method'),
      options: [
        { value: 'zer', label: L('zerlegen', 'split up') },
        { value: 'erg', label: L('ergänzen', 'fill the gap') },
      ],
      default: 'zer',
      visibleIf: inModes('teile'),
    },
    { key: 'tz', type: 'number', label: L('Auseinanderziehen', 'Pull apart'), min: 0, max: 100, step: 1, default: 70, unit: '%', visibleIf: inModes('teile') },
    {
      key: 'ez',
      type: 'choice',
      label: L('Größe', 'Size'),
      options: [
        { value: 'cm', label: L('cm³ in 1 dm³', 'cm³ in 1 dm³') },
        { value: 'dm', label: L('dm³ in 1 m³', 'dm³ in 1 m³') },
      ],
      default: 'cm',
      visibleIf: inModes('einheit'),
    },
    {
      key: 'es',
      type: 'choice',
      label: L('Eingefüllt', 'Filled in'),
      options: [
        { value: 'eins', label: L('1 Würfel', '1 cube') },
        { value: 'reihe', label: L('1 Reihe', '1 row') },
        { value: 'schicht', label: L('1 Schicht', '1 layer') },
        { value: 'voll', label: L('voll', 'full') },
      ],
      default: 'schicht',
      visibleIf: inModes('einheit'),
    },
    { key: 'fa', type: 'number', label: L('Länge mal', 'Length times'), min: 1, max: 3, step: 1, default: 2, visibleIf: inModes('mal') },
    { key: 'fb', type: 'number', label: L('Breite mal', 'Width times'), min: 1, max: 3, step: 1, default: 1, visibleIf: inModes('mal') },
    { key: 'fc', type: 'number', label: L('Höhe mal', 'Height times'), min: 1, max: 3, step: 1, default: 1, visibleIf: inModes('mal') },
    {
      key: 'al',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'aqua', label: L('Aquarium', 'Fish tank') },
        { value: 'paket', label: L('Paket packen', 'Packing a parcel') },
        { value: 'sand', label: L('Sandkasten', 'Sandpit') },
        { value: 'becken', label: L('Schwimmbecken', 'Swimming pool') },
      ],
      default: 'aqua',
      display: 'menu',
      visibleIf: inModes('alltag'),
    },
    { key: 'ag', type: 'choice', label: L('Aquarium', 'Tank'), options: sizeOptions([[60, 30, 40], [80, 35, 40], [100, 40, 50]]), default: '1', display: 'menu', visibleIf: lifeIs('aqua') },
    { key: 'ah', type: 'number', label: L('Wasserhöhe', 'Water height'), min: 1, max: 50, step: 1, default: 25, unit: 'cm', visibleIf: lifeIs('aqua') },
    { key: 'sh', type: 'number', label: L('Sandhöhe', 'Sand height'), min: 10, max: 40, step: 5, default: 30, unit: 'cm', visibleIf: lifeIs('sand') },
    { key: 'bh', type: 'number', label: L('Wassertiefe', 'Water depth'), min: 50, max: 200, step: 10, default: 150, unit: 'cm', visibleIf: lifeIs('becken') },
    { key: 'az', type: 'number', label: L('Wasserhahn (l pro Minute)', 'Tap (l per minute)'), min: 5, max: 60, step: 5, default: 10, visibleIf: lifeIs('aqua', 'becken') },
    { key: 'pk', type: 'choice', label: L('Karton', 'Carton'), options: sizeOptions([[40, 30, 20], [30, 20, 15], [50, 40, 30]]), default: '1', display: 'menu', visibleIf: lifeIs('paket') },
    { key: 'pm', type: 'choice', label: L('Kleine Schachtel', 'Small box'), options: sizeOptions([[10, 10, 5], [12, 8, 6], [15, 10, 8]]), default: '2', display: 'menu', visibleIf: lifeIs('paket') },
    { key: 'pd', type: 'boolean', label: L('Schachteln drehen', 'Turn the boxes'), default: false, visibleIf: lifeIs('paket') },
    { key: 'count', type: 'boolean', group: 'view', label: L('Zählhilfe und Rechnung', 'Counting aid and results'), default: true, visibleIf: (v) => v.mode !== 'quiz' },
    { key: 'dims', type: 'boolean', group: 'view', label: L('Kantenlängen', 'Edge lengths'), default: true, visibleIf: inModes('fill', 'surface') },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'quiz':
        return L('Tipp: Rechne mit Stift und Papier, trag das Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.', 'Tip: Work it out with pen and paper, enter the result under “Your answer” and tap “Check”.');
      case 'gleich':
        return L('Tipp: Tippe einen Quader an. Welcher braucht am wenigsten Papier?', 'Tip: Tap a cuboid. Which one needs the least paper?');
      case 'teile':
        return L('Tipp: Drücke „Auseinanderziehen“ und wechsle den Rechenweg.', 'Tip: Press “Pull apart” and switch the method.');
      case 'einheit':
        return L('Tipp: Drücke „Füllen“ und zähle Reihe, Schicht und den ganzen Würfel.', 'Tip: Press “Fill” and count row, layer and the whole cube.');
      case 'mal':
        return L('Tipp: Verdopple erst eine Kante, dann zwei, dann alle drei.', 'Tip: Double one edge first, then two, then all three.');
      case 'alltag':
        return L('Tipp: Ändere die Maße und schätze zuerst, bevor du nachschaust.', 'Tip: Change the sizes and guess first, then check.');
      default:
        return L('Tipp: Dreh den Quader mit einem Finger, um ihn von allen Seiten zu sehen.', 'Tip: Rotate the cuboid with one finger to see it from all sides.');
    }
  },
  actions: [
    { id: 'fill', label: L('Füllen', 'Fill'), primary: true, visibleIf: inModes('fill') },
    { id: 'open', label: L('Auseinanderziehen', 'Pull apart'), primary: true, visibleIf: inModes('teile') },
    { id: 'pour', label: L('Füllen', 'Fill'), primary: true, visibleIf: inModes('einheit') },
    { id: 'grow', label: L('Nachbauen', 'Build it'), primary: true, visibleIf: inModes('mal') },
    { id: 'go', label: L('Start', 'Start'), primary: true, visibleIf: inModes('alltag') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inModes('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inModes('quiz') },
  ],
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'surface', label: L('Oberfläche', 'Surface area'), spoiler: true },
    { key: 'count', label: L('Eingefüllt', 'Filled in'), spoiler: true },
    { key: 'volume', label: L('Volumen', 'Volume'), spoiler: true },
    { key: 'units', label: L('In anderen Einheiten', 'In other units'), spoiler: true },
    { key: 'result', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  resultsParam: 'count',
  presets: [
    { id: 'start', label: L('Quader 5 × 3 × 4', 'Cuboid 5 × 3 × 4'), values: {} },
    { id: 'cube', label: L('Würfel 3 × 3 × 3', 'Cube 3 × 3 × 3'), values: { a: 3, b: 3, c: 3, fill: 'voll' } },
    { id: 'flat', label: L('Nur eine Schicht', 'Just one layer'), values: { a: 8, b: 5, c: 1, fill: 'voll' } },
    { id: 'tower', label: L('Hoher Turm', 'Tall tower'), values: { a: 2, b: 2, c: 9, fill: 'reihe' } },
    { id: 'litre', label: L('1 Liter = 1000 cm³', '1 litre = 1000 cm³'), values: { a: 10, b: 10, c: 10, fill: 'voll' } },
    { id: 'tank', label: L('Aquarium in dm', 'Fish tank in dm'), values: { a: 6, b: 3, c: 4, unit: 'dm', fill: 'leer' } },
    { id: 'surface', label: L('Oberfläche und Netz', 'Surface area and net'), values: { mode: 'surface' } },
    { id: 'quiz', label: L('Üben: Klassiker', 'Practice: classics'), values: { mode: 'quiz', q: 1, ans: '' } },
    { id: 'same24', label: L('24 Würfel: alle Quader', '24 cubes: all cuboids'), values: { mode: 'gleich' } },
    { id: 'same48', label: L('48 Würfel: wenig Papier', '48 cubes: little paper'), values: { mode: 'gleich', sn: '48', sk: 9 } },
    { id: 'lform', label: L('L-Form zerlegen', 'Split an L shape'), values: { mode: 'teile' } },
    { id: 'hole', label: L('Quader mit Loch', 'Cuboid with a hole'), values: { mode: 'teile', tk: 'loch', tw: 'erg' } },
    { id: 'cm3', label: L('Wie viele cm³ sind 1 dm³?', 'How many cm³ are 1 dm³?'), values: { mode: 'einheit' } },
    { id: 'm3', label: L('Wie viele dm³ sind 1 m³?', 'How many dm³ are 1 m³?'), values: { mode: 'einheit', ez: 'dm', es: 'voll' } },
    { id: 'all2', label: L('Alle Kanten mal 2', 'All edges times 2'), values: { mode: 'mal', fa: 2, fb: 2, fc: 2 } },
    { id: 'aqua', label: L('Aquarium füllen', 'Fill a fish tank'), values: { mode: 'alltag' } },
    { id: 'parcel', label: L('Paket packen', 'Pack a parcel'), values: { mode: 'alltag', al: 'paket' } },
    { id: 'sand', label: L('Sandkasten', 'Sandpit'), values: { mode: 'alltag', al: 'sand' } },
    { id: 'quiz1', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1, ans: '' } },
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
    /** Ganze Zahlen ab 10 000 mit schmalem Leerzeichen gruppieren. */
    const big = (v: number, d = 3) => {
      const s = fmt.num(v, d);
      return Math.abs(v) >= 10000 && Number.isInteger(v) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
    };
    const mode = () => p.mode as Mode;
    const veiled = () => !p.count || ctx.hidden;
    const fillScene = createFillScene(ctx, surface, tr, big);

    const view = (): View => ({ g: surface.g, th: ctx.theme, lang, fmt, images: ctx.images, say, veiled: veiled() });

    /* ---------- Zustände der flachen Ansichten ---------- */

    const partsState = (): PartsState => ({ kind: p.tk as BodyKind, variant: p.tg - 1, complete: p.tw === 'erg', open: openTween ? openFrom + (openTo - openFrom) * openTween.value : p.tz / 100 });
    const unitsState = (): UnitsState => ({ step: p.ez as 'cm' | 'dm', count: pourTween ? Math.max(1, Math.round(1000 * pourTween.value)) : UNIT_STAGES[p.es as keyof typeof UNIT_STAGES] });
    const factorState = () => {
      const all = p.fa * p.fb * p.fc;
      return { a: p.a, b: p.b, c: p.c, fa: p.fa, fb: p.fb, fc: p.fc, unit: p.unit, shown: growTween ? Math.max(1, Math.round(all * growTween.value)) : all };
    };
    const lifeState = (): LifeState => ({
      kind: p.al as LifeKind,
      tank: p.ag as Size,
      height: p.al === 'aqua' ? p.ah : p.al === 'sand' ? p.sh : p.bh,
      carton: p.pk as Size,
      small: p.pm as Size,
      turned: p.pd,
      rate: p.az,
      t: goTween ? goTween.value : 1,
      running: !!goTween,
    });

    let openTween: Tween | null = null;
    let openFrom = 0;
    let openTo = 0;
    let pourTween: Tween | null = null;
    let growTween: Tween | null = null;
    let goTween: Tween | null = null;
    let tiles: Rect[] = [];
    let hover = -1;
    let ownTargets = false;

    /* ---------- Gleich viele Würfel: antippen ---------- */

    const list = () => cuboidsWith(Number(p.sn));
    const selected = () => Math.min(p.sk, list().length) - 1;
    const tileAt = (x: number, y: number) => (mode() === 'gleich' ? tiles.findIndex((t) => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) : -1);
    new TapTarget(surface, {
      hit: (x, y) => {
        const i = tileAt(x, y);
        return i < 0 ? null : String(i);
      },
      onTap: (id) => ctx.set({ sk: Number(id) + 1 }),
      onHover: (id) => (hover = id === null ? -1 : Number(id)),
    });

    /* ---------- Üben ---------- */

    let task: Task = makeTask(p.q, p.nv);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, all: 0 };
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ ans: String(i + 1) }));

    const solutionText = () => task.solution.map((s) => s[lang]).join('\n');
    function feedback(): string {
      if (!verdict) return say('Trag dein Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.', 'Enter your result under “Your answer” and tap “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt noch.', 'Your answer is still missing.');
      if (verdict.ok) return `${say('Richtig!', 'Correct!')} ${task.solution.map((s) => s[lang]).join(' · ')}`;
      return `${say('Noch nicht. Tipp:', 'Not yet. Tip:')} ${task.hint[lang]}`;
    }

    /* ---------- Ergebnisse ---------- */

    function updateReadouts(): void {
      for (const k of ['task', 'verdict', 'surface', 'count', 'volume', 'units', 'result']) ctx.readout(k, null);
      const m = mode();
      if (m === 'fill' || m === 'surface') {
        fillScene.updateReadouts();
        return;
      }
      if (m === 'quiz') {
        ctx.readout('task', `${say('Aufgabe', 'Task')} ${p.q}: ${task.question[lang]}`);
        ctx.readout('verdict', feedback());
        return;
      }
      if (m === 'gleich') {
        const q = list()[selected()]!;
        ctx.readout('volume', `${shapeName(q)} = ${p.sn} cm³`);
        ctx.readout('surface', `${q.surface} cm²`);
      } else if (m === 'teile') {
        ctx.readout('volume', `${fmt.num(bodyVolume(makeBody(p.tk as BodyKind, p.tg - 1)))} cm³`);
      } else if (m === 'einheit') {
        ctx.readout('units', p.ez === 'cm' ? `1 dm³ = ${big(1000)} cm³ = 1 l` : `1 m³ = ${big(1000)} dm³ = ${big(1000)} l`);
      } else if (m === 'mal') {
        const g = grown(p.a, p.b, p.c, p.fa, p.fb, p.fc);
        const u = p.unit;
        ctx.readout('volume', `${big(g.v0)} ${u}³ → ${big(g.v1)} ${u}³ (× ${g.fv})`);
        ctx.readout('surface', `${big(g.o0)} ${u}² → ${big(g.o1)} ${u}² (× ${fmt.num(g.fo, 2)})`);
      } else {
        const s = lifeState();
        if (s.kind === 'paket') {
          const pk = packing(CARTONS[s.carton], SMALL[s.small], s.turned);
          ctx.readout('result', `${pk.n.join(' · ')} = ${pk.count} ${say('Schachteln', 'boxes')}`);
        } else {
          const b = lifeBox(s);
          const l = litres(b.w, b.d, b.level);
          ctx.readout('result', s.kind === 'sand' ? `${fmt.num(l / 1000, 2)} m³ = ${big(l)} l` : `${big(l)} l`);
        }
      }
    }

    function syncActions(): void {
      if (mode() === 'teile') ctx.setAction('open', { label: (openTween ? openTo : p.tz / 100) > 0.5 ? say('Zusammenschieben', 'Push together') : say('Auseinanderziehen', 'Pull apart') });
      if (mode() === 'alltag') ctx.setAction('go', { label: p.al === 'paket' ? say('Einpacken', 'Pack') : p.al === 'sand' ? say('Sand einfüllen', 'Pour in sand') : say('Wasser marsch', 'Turn on the tap') });
    }

    /* ---------- Zeichnen ---------- */

    function paintParcel(r: Rect): void {
      const image = ctx.images.get('parcel');
      if (image) {
        drawImageFit(surface.g, image, r);
        return;
      }
      // gezeichneter Ersatz: Schachtel im Schrägbild
      const v = view();
      const color = mixColor(ctx.theme.series[3]!, ctx.theme.dark ? '#000000' : '#ffffff', 0.35);
      drawSolid(v, fitSolid(r, 6, 4, 3), color, 0, 0, 0, 6, 4, 3);
    }

    /** Laufende Animationen weiterführen. */
    function step(): void {
      let running = false;
      if (openTween) {
        if (openTween.running) running = true;
        else {
          openTween = null;
          ctx.set({ tz: Math.round(openTo * 100) });
          syncActions();
        }
      }
      if (pourTween) {
        if (pourTween.running) running = true;
        else {
          pourTween = null;
          ctx.set({ es: 'voll' });
        }
      }
      if (growTween) {
        if (growTween.running) running = true;
        else growTween = null;
      }
      if (goTween) {
        if (goTween.running) running = true;
        else goTween = null;
      }
      if (running) ctx.requestRender();
    }

    /** Fläche und Karten der flachen Ansichten. */
    function drawFlat(W: number, H: number): void {
      const m = mode();
      const layout = splitLayout(W, H, m === 'gleich' ? 0.72 : m === 'einheit' ? 0.6 : m === 'alltag' ? 0.6 : 0.66);
      const plot = { x: layout.plot.x + 4, y: layout.plot.y + 4, w: layout.plot.w - 8, h: layout.plot.h - 8 };
      const v = view();
      let cards: Card[] = [];
      if (m === 'gleich') {
        tiles = drawSame(v, plot, Number(p.sn), selected(), hover);
        cards = sameCards(v, Number(p.sn), selected(), layout.wide);
      } else if (m === 'teile') {
        drawParts(v, plot, partsState());
        cards = partsCards(v, partsState());
      } else if (m === 'einheit') {
        drawUnits(v, plot, unitsState());
        cards = unitsCards(v, unitsState(), layout.wide);
      } else if (m === 'mal') {
        drawFactor(v, plot, factorState());
        cards = factorCards(v, factorState(), layout.wide);
      } else {
        drawLife(v, plot, lifeState());
        cards = lifeCards(v, lifeState(), layout.wide, paintParcel);
      }
      drawCards(surface.g, ctx.theme, layout.col, cards);
    }

    function render(): void {
      step();
      const m = mode();
      if (m === 'fill' || m === 'surface') {
        sheet.leave();
        fillScene.render();
      } else {
        surface.begin();
        const W = surface.width;
        const H = surface.height;
        if (m === 'quiz') {
          const v = view();
          sheet.draw(W, H, {
            n: p.q,
            advanced: p.nv === '2',
            note: p.nv === '0' ? say('Klassiker', 'classics') : undefined,
            question: task.question[lang],
            choices: task.options?.map((o) => o[lang]),
            unit: task.unit,
            answer: p.ans,
            badInput: verdict !== null && verdict.got === null,
            verdict: verdict && verdict.got !== null ? verdict.ok : null,
            tries,
            solution: solutionText(),
            score,
            figure: (r) => drawSketch(v, r, task.sketch),
          });
        } else {
          sheet.leave();
          drawFlat(W, H);
        }
      }
      if (m === 'gleich') {
        const shapes = list();
        ownTargets = true;
        ctx.setKeyTargets(tiles.map((rect, i) => ({ id: `quader${i + 1}`, label: `${shapeName(shapes[i]!)} cm`, rect, activate: () => ctx.set({ sk: i + 1 }) })));
      } else if (ownTargets) {
        ownTargets = false;
        if (m !== 'quiz') ctx.setKeyTargets([]);
      }
    }

    return {
      update(changed, source) {
        if (changed.has('q') || changed.has('nv') || source === 'init' || source === 'replace') {
          task = makeTask(p.q, p.nv);
          verdict = null;
          tries = 0;
        }
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        if (changed.has('mode') || source === 'replace') {
          openTween = pourTween = growTween = goTween = null;
        }
        if (source !== 'sim') {
          if (changed.has('tz') || changed.has('tk')) openTween = null;
          if (changed.has('es') || changed.has('ez')) pourTween = null;
          if (['a', 'b', 'c', 'fa', 'fb', 'fc'].some((k) => changed.has(k))) growTween = null;
          if (['al', 'ag', 'ah', 'sh', 'bh', 'pk', 'pm', 'pd'].some((k) => changed.has(k))) goTween = null;
        }
        // nur beim Bedienen: ein anderes n hat andere Quader
        if (source === 'input' && changed.has('sn')) ctx.set({ sk: 1 });
        fillScene.update(changed, source);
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
        } else if (id === 'fill') {
          fillScene.fill();
        } else if (id === 'open') {
          openFrom = partsState().open;
          openTo = openFrom > 0.5 ? 0 : 1;
          openTween = new Tween(1400, ease.inOutCubic).play();
          syncActions();
        } else if (id === 'pour') {
          pourTween = new Tween(5000, ease.inCubic).play();
        } else if (id === 'grow') {
          growTween = new Tween(500 + 450 * Math.min(8, p.fa * p.fb * p.fc), ease.linear).play();
        } else if (id === 'go') {
          goTween = new Tween(5000, ease.linear).play();
        }
        ctx.requestRender();
      },

      resetView: () => fillScene.resetView(),

      render,

      destroy: () => surface.destroy(),
    };
  },
});
