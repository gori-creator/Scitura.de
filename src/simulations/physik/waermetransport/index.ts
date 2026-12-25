import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { nf, type Chart, type Lang, type Params, type View } from './common';
import {
  BODY_MAKES,
  bodyLoss,
  CLO,
  airTransfer,
  checkTask,
  collectorEfficiency,
  conductionStep,
  CONTAINERS,
  cooling,
  coolingTime,
  diffusivity,
  heatLoss,
  iceMeltHours,
  makeTask,
  uValue,
  airDensity,
  waterDensity,
  WINDOWS,
  type ContainerId,
  type HeatTask,
  type MaterialId,
  type WindowId,
} from './model';
import { PRESETS } from './presets';
import { cupTimeText, drawAbkuehlen, ROOM } from './scene-abkuehlen';
import { drawDaemmung, layers, WALL_AREA } from './scene-daemmung';
import { balance, drawKollektor } from './scene-kollektor';
import { bodyState, drawKoerper } from './scene-koerper';
import { contact, drawLeitung, lambdaText, N, ROD_LEN, RODS, steadyPower, T_COLD, timeText, type RodState } from './scene-leitung';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawStroemung, spots } from './scene-stroemung';
import { drawStrahlung, radiation } from './scene-strahlung';
import { STRINGS } from './strings';
import { IMAGES, type ImageKey } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Wärmetransport: Wärmeleitung (Stab, Vergleich, Anfassen), Wärmeströmung (Topf,
 * Zimmer, Küste), Wärmestrahlung, Dämmung, Abkühlen, Kleidung und Eis,
 * Sonnenkollektor und eine Übung.
 */
export default defineSimulation({
  id: 'waermetransport',
  images: { ...IMAGES },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && !(v.mode === 'leitung' && v.vers === 'anfassen'),
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.46 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Art des Wärmetransports', 'Kind of heat transfer'),
      options: [
        { value: 'leitung', label: L('Wärmeleitung', 'Conduction') },
        { value: 'stroemung', label: L('Wärmeströmung', 'Convection') },
        { value: 'strahlung', label: L('Wärmestrahlung', 'Radiation') },
        { value: 'daemmung', label: L('Wärmedämmung: Wand und Fenster', 'Insulation: wall and window') },
        { value: 'abkuehlen', label: L('Alltag: Tee im Becher und in der Thermoskanne', 'Everyday: tea in a mug and a vacuum flask') },
        { value: 'koerper', label: L('Alltag: Kleidung und Wind', 'Everyday: clothing and wind') },
        { value: 'kollektor', label: L('Sonnenkollektor auf dem Dach', 'Solar collector on the roof') },
        { value: 'ueben', label: L('Üben: Aufgaben zum Wärmetransport', 'Practice: heat transfer tasks') },
      ],
      default: 'leitung',
      display: 'menu',
    },
    {
      key: 'vers',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'stab', label: L('Ein Stab', 'One rod') },
        { value: 'alle', label: L('Fünf Stäbe', 'Five rods') },
        { value: 'anfassen', label: L('Anfassen', 'Touching') },
      ],
      default: 'stab',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'leitung',
    },
    {
      key: 'mat',
      type: 'choice',
      label: L('Material des Stabs', 'Material of the rod'),
      options: [
        { value: 'copper', label: L('Kupfer', 'copper') },
        { value: 'aluminium', label: L('Aluminium', 'aluminium') },
        { value: 'iron', label: L('Eisen', 'iron') },
        { value: 'glass', label: L('Glas', 'glass') },
        { value: 'wood', label: L('Holz', 'wood') },
      ],
      default: 'copper',
      visibleIf: (v) => v.mode === 'leitung' && v.vers === 'stab',
    },
    { key: 'th', type: 'number', label: L('Temperatur heißes Ende', 'Temperature of hot end'), min: 30, max: 100, step: 5, default: 100, unit: '°C', visibleIf: (v) => v.mode === 'leitung' && v.vers !== 'anfassen' },
    {
      key: 'raffer',
      type: 'choice',
      label: L('Zeitraffer', 'Time-lapse'),
      options: [
        { value: '100', label: L('100-fach', '100×') },
        { value: '1000', label: L('1000-fach', '1000×') },
        { value: '10000', label: L('10 000-fach', '10,000×') },
      ],
      default: '100',
      visibleIf: (v) => v.mode === 'leitung' && v.vers !== 'anfassen',
    },
    {
      key: 'rt',
      type: 'number',
      label: L('Temperatur im Raum', 'Temperature of the room'),
      min: -10,
      max: 90,
      step: 1,
      default: 20,
      unit: '°C',
      visibleIf: (v) => (v.mode === 'leitung' && v.vers === 'anfassen') || (v.mode === 'koerper' && v.kw === 'eis'),
    },
    {
      key: 'sz',
      type: 'choice',
      label: L('Schauplatz', 'Scene'),
      options: [
        { value: 'topf', label: L('Wassertopf', 'Pot of water') },
        { value: 'zimmer', label: L('Zimmer mit Heizkörper', 'Room with radiator') },
        { value: 'see', label: L('Küste: Wind', 'Coast: wind') },
      ],
      default: 'topf',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stroemung',
    },
    { key: 'heiz', type: 'number', label: L('Heizleistung', 'Heating power'), min: 0, max: 100, step: 5, default: 60, unit: '%', visibleIf: (v) => v.mode === 'stroemung' && v.sz !== 'see' },
    {
      key: 'ho',
      type: 'choice',
      label: L('Heizung', 'Heater'),
      options: [
        { value: 'unten', label: L('unten', 'below') },
        { value: 'oben', label: L('oben', 'on top') },
      ],
      default: 'unten',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'stroemung' && v.sz === 'topf',
    },
    { key: 'gr', type: 'boolean', label: L('mit Schwerkraft', 'with gravity'), default: true, visibleIf: (v) => v.mode === 'stroemung' && v.sz === 'topf' },
    { key: 'nacht', type: 'boolean', label: L('Nacht', 'night'), default: false, visibleIf: (v) => v.mode === 'stroemung' && v.sz === 'see' },
    { key: 'tk', type: 'number', label: L('Temperatur des Körpers', 'Temperature of the body'), min: 20, max: 800, step: 1, default: 200, unit: '°C', visibleIf: (v) => v.mode === 'strahlung' },
    {
      key: 'surf',
      type: 'choice',
      label: L('Oberfläche', 'Surface'),
      options: [
        { value: '0.95', label: L('matt schwarz', 'matt black') },
        { value: '0.5', label: L('grau', 'grey') },
        { value: '0.05', label: L('blank (Metall)', 'shiny (metal)') },
      ],
      default: '0.95',
      visibleIf: (v) => v.mode === 'strahlung',
    },
    { key: 'tu', type: 'number', label: L('Temperatur der Umgebung', 'Temperature of the surroundings'), min: -100, max: 100, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'strahlung' },
    {
      key: 'bau',
      type: 'choice',
      label: L('Bauteil', 'Building part'),
      options: [
        { value: 'wand', label: L('Wand', 'wall') },
        { value: 'fenster', label: L('Fenster', 'window') },
      ],
      default: 'wand',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'daemmung',
    },
    {
      key: 'fen',
      type: 'choice',
      label: L('Verglasung', 'Glazing'),
      options: [
        { value: 'einfach', label: L('Einfachglas', 'single glazing') },
        { value: 'doppel', label: L('Doppelglas (alt)', 'double glazing (old)') },
        { value: 'waerme', label: L('Wärmeschutzglas', 'low-e double glazing') },
        { value: 'dreifach', label: L('Dreifachglas', 'triple glazing') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode === 'daemmung' && v.bau === 'fenster',
    },
    { key: 'fa', type: 'number', label: L('Fensterfläche', 'Window area'), min: 1, max: 20, step: 0.5, default: 4, unit: 'm²', visibleIf: (v) => v.mode === 'daemmung' && v.bau === 'fenster' },
    {
      key: 'gef',
      type: 'choice',
      label: L('Gefäß', 'Container'),
      options: [
        { value: 'becher', label: L('Becher, offen', 'mug, open') },
        { value: 'deckel', label: L('Becher mit Deckel', 'mug with lid') },
        { value: 'doppel', label: L('Doppelwandiger Becher', 'double-walled mug') },
        { value: 'thermos', label: L('Thermoskanne', 'vacuum flask') },
      ],
      default: 'becher',
      visibleIf: (v) => v.mode === 'abkuehlen',
    },
    {
      key: 't0',
      type: 'number',
      label: L('Anfangstemperatur des Tees', 'Starting temperature of the tea'),
      min: 50,
      max: 95,
      step: 1,
      default: 85,
      unit: '°C',
      visibleIf: (v) => v.mode === 'abkuehlen',
    },
    {
      key: 'dauer',
      type: 'choice',
      label: L('Beobachtungszeit', 'Observation time'),
      options: [
        { value: '60', label: L('1 Stunde', '1 hour') },
        { value: '360', label: L('6 Stunden', '6 hours') },
      ],
      default: '60',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'abkuehlen',
    },
    {
      key: 'kw',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'mensch', label: L('Mensch im Wind', 'Person in the wind') },
        { value: 'eis', label: L('Eis im Wolltuch', 'Ice in wool') },
      ],
      default: 'mensch',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'koerper',
    },
    { key: 'wd', type: 'number', label: L('Dicke des Wolltuchs', 'Thickness of the wool cloth'), min: 0, max: 3, step: 0.5, default: 1, unit: 'cm', visibleIf: (v) => v.mode === 'koerper' && v.kw === 'eis' },
    { key: 'kclo', type: 'number', label: L('Kleidung', 'Clothing'), min: 0, max: 3, step: 0.5, default: 1, unit: 'clo', visibleIf: (v) => v.mode === 'koerper' && v.kw !== 'eis' },
    { key: 'kta', type: 'number', label: L('Lufttemperatur', 'Air temperature'), min: -20, max: 30, step: 1, default: 5, unit: '°C', visibleIf: (v) => v.mode === 'koerper' && v.kw !== 'eis' },
    { key: 'kv', type: 'number', label: L('Wind', 'Wind'), min: 0, max: 15, step: 0.5, default: 0, unit: 'm/s', visibleIf: (v) => v.mode === 'koerper' && v.kw !== 'eis' },
    {
      key: 'kakt',
      type: 'choice',
      label: L('Tätigkeit', 'Activity'),
      options: [
        { value: 'ruhe', label: L('stehen (100 W)', 'standing (100 W)') },
        { value: 'gehen', label: L('zügig gehen (250 W)', 'brisk walking (250 W)') },
      ],
      default: 'ruhe',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'koerper' && v.kw !== 'eis',
    },
    { key: 'sg', type: 'number', label: L('Sonnenstrahlung G', 'Solar irradiance G'), min: 100, max: 1000, step: 50, default: 800, unit: 'W/m²', visibleIf: (v) => v.mode === 'kollektor' },
    {
      key: 'stc',
      type: 'number',
      label: L('Wassertemperatur im Kollektor', 'Water temperature in the collector'),
      min: 10,
      max: 90,
      step: 5,
      default: 50,
      unit: '°C',
      visibleIf: (v) => v.mode === 'kollektor',
    },
    { key: 'sta', type: 'number', label: L('Lufttemperatur', 'Air temperature'), min: -10, max: 35, step: 1, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'kollektor' },
    { key: 'sglas', type: 'boolean', label: L('Glasabdeckung', 'glass cover'), default: true, visibleIf: (v) => v.mode === 'kollektor' },
    { key: 'sschw', type: 'boolean', label: L('schwarzer Absorber', 'black absorber'), default: true, visibleIf: (v) => v.mode === 'kollektor' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
    {
      key: 'dw',
      type: 'number',
      label: L('Mauerwerk (Ziegel)', 'Masonry (brick)'),
      min: 10,
      max: 50,
      step: 1,
      default: 24,
      unit: 'cm',
      visibleIf: (v) => v.mode === 'daemmung' && v.bau !== 'fenster',
    },
    {
      key: 'di',
      type: 'number',
      label: L('Dämmung (Styropor)', 'Insulation (polystyrene)'),
      min: 0,
      max: 30,
      step: 1,
      default: 0,
      unit: 'cm',
      visibleIf: (v) => v.mode === 'daemmung' && v.bau !== 'fenster',
    },
    { key: 'ta', type: 'number', label: L('Außentemperatur', 'Outside temperature'), min: -20, max: 15, step: 1, default: -5, unit: '°C', visibleIf: (v) => v.mode === 'daemmung' },
  ],
  hint: (v) =>
    v.mode === 'leitung'
      ? v.vers === 'anfassen'
        ? L('Sage voraus: Welcher Gegenstand fühlt sich am kältesten an? Und in der Sauna?', 'Predict: which object feels coldest? And in the sauna?')
        : L('Das linke Ende wird heiß gehalten, das rechte kalt. Vergleiche die Materialien.', 'The left end is kept hot, the right end cold. Compare the materials.')
      : v.mode === 'stroemung'
        ? L('Heize von oben oder schalte die Schwerkraft aus. Was passiert mit der Strömung?', 'Heat from the top or switch off gravity. What happens to the flow?')
        : v.mode === 'strahlung'
          ? L('Jeder Körper strahlt und nimmt Strahlung auf. Mache die Umgebung wärmer als den Körper.', 'Every body emits and absorbs radiation. Make the surroundings warmer than the body.')
          : v.mode === 'daemmung'
            ? L('Innen 20 °C, außen kalt. Wie viel Wärme geht durch Wand oder Fenster verloren?', 'Inside 20 °C, outside cold. How much heat is lost through the wall or window?')
            : v.mode === 'koerper'
              ? v.kw === 'eis'
                ? L('Sage voraus: Schmilzt der eingewickelte Eiswürfel schneller oder langsamer?', 'Predict: does the wrapped ice cube melt faster or slower?')
                : L('Kleidung hält eine ruhende Luftschicht fest, Wind bläst sie weg. Wann frierst du?', 'Clothing holds a layer of still air, wind blows it away. When do you feel cold?')
              : v.mode === 'kollektor'
                ? L('Je heißer das Wasser, desto mehr Wärme geht wieder verloren. Was bringt die Glasscheibe?', 'The hotter the water, the more heat is lost again. What does the glass do?')
                : v.mode === 'abkuehlen'
                  ? L('Drücke „Start“: Vier Gefäße kühlen gleichzeitig ab. Welches hält den Tee am längsten warm?', 'Press “Start”: four containers cool down at the same time. Which keeps the tea warm longest?')
                  : L('Aufgabe lesen, Antwort antippen oder eine Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter a number, then “Check”.'),
  actions: [
    { id: 'reset', label: L('Neu starten', 'Restart'), visibleIf: (v) => v.mode === 'leitung' && v.vers !== 'anfassen' },
    { id: 'go', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'abkuehlen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'time', label: L('Zeit', 'Time') },
    { key: 'lam', label: L('Wärmeleitfähigkeit', 'Thermal conductivity') },
    { key: 'P', label: L('Wärmestrom', 'Heat flow'), spoiler: true },
    { key: 'rad', label: L('Abgestrahlte Leistung', 'Radiated power'), spoiler: true },
    { key: 'U', label: L('U-Wert', 'U-value'), spoiler: true },
    { key: 'loss', label: L('Wärmeverlust', 'Heat loss'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params as unknown as Params;
    const lang = ctx.lang as Lang;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const fmt = ctx.fmt;
    const veiled = () => ctx.isHidden('P');

    let chartRect: Rect = { x: 0, y: 0, w: 100, h: 100 };
    const plot = new Plot(surface, { x: [0, 20], y: [0, 100], equalAspect: false, pan: false, zoom: false, controls: false, region: () => chartRect });
    const chart: Chart = (r, spec, draw) => {
      if (r.w < 80 || r.h < 60) return;
      chartRect = r;
      plot.resize();
      plot.setRangePadded(spec.x, spec.y, { left: 46, right: 14, top: 22, bottom: 26 });
      plot.setAxes({ x: { label: spec.xLabel, numbers: spec.xNumbers ?? true }, y: { label: spec.yLabel } });
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      draw(plot);
      plot.end();
    };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit für alle Bewegungen (Sekunden). */
    let anim = 0;
    const rodState: RodState = { rods: {}, time: 0 };
    /** Abkühlen: Zeit in Minuten seit dem Start. */
    let tc = 0;
    let coolingOn = false;
    let task: HeatTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const t = () => (prefersReducedMotion() ? 1.3 : anim);

    function stepRods(seconds: number): void {
      for (const m of RODS) {
        const T = rodState.rods[m]!;
        conductionStep(T, diffusivity(m), ROD_LEN / (N - 1), seconds);
        T[0] = p.th;
      }
      rodState.time += seconds;
    }

    function resetRod(): void {
      for (const m of RODS) rodState.rods[m] = Array.from({ length: N }, (_, i) => (i === 0 ? p.th : T_COLD));
      rodState.time = 0;
      // Ohne Animation gleich einen Zwischenstand zeigen
      if (prefersReducedMotion()) stepRods(Math.min(1800, Number(p.raffer) * 6));
    }
    resetRod();

    function updateReadouts(): void {
      for (const k of ['time', 'lam', 'P', 'rad', 'U', 'loss', 'info']) ctx.readout(k, null);
      if (p.mode === 'leitung') {
        if (p.vers === 'anfassen') {
          ctx.readout('P', tr('touchVal', { m: fmt.num(contact('iron', p.rt), 0), w: fmt.num(contact('wood', p.rt), 0) }));
          return;
        }
        const m = p.mat as MaterialId;
        ctx.readout('time', timeText(view(), rodState.time));
        if (p.vers === 'stab') {
          ctx.readout('lam', tr('lamVal', { v: lambdaText(view(), m) }));
          ctx.readout('P', tr('Pval', { P: fmt.num(steadyPower(p, m), 3) }));
        }
      } else if (p.mode === 'stroemung') {
        const rho = p.sz === 'topf' ? waterDensity : airDensity;
        const { warm, cool } = spots(p);
        const d = p.sz === 'topf' ? 1 : 3;
        ctx.readout('P', tr('rhoVal', { w: fmt.num(rho(warm), d), c: fmt.num(rho(cool), d) }));
      } else if (p.mode === 'koerper' && p.kw === 'eis') {
        const hours = (wool: number) => {
          const h = iceMeltHours(p.rt, wool);
          return Number.isFinite(h) ? `${fmt.num(h, 1)}\u00a0h` : ctx.t('never');
        };
        ctx.readout('time', tr('iceVal', { a: hours(0), b: hours(p.wd / 100) }));
      } else if (p.mode === 'koerper') {
        const P = bodyLoss(p.kclo, p.kta, p.kv);
        const M = BODY_MAKES[p.kakt as 'ruhe' | 'gehen'];
        const rc = p.kclo * CLO;
        const ra = 1 / airTransfer(p.kv);
        ctx.readout('P', tr('bLoss', { P: fmt.num(P, 0), M: fmt.num(M, 0) }));
        ctx.readout('loss', ctx.t(bodyState(P, M)));
        ctx.readout('U', tr('bShare', { c: fmt.num((rc / (rc + ra)) * 100, 0), a: fmt.num((ra / (rc + ra)) * 100, 0) }));
        ctx.readout('info', ctx.t('bInfo'));
      } else if (p.mode === 'kollektor') {
        const eta = collectorEfficiency(p.sg, p.stc, p.sta, p.sglas, p.sschw);
        const b = balance(p);
        ctx.readout('lam', tr('sEta', { e: fmt.num(eta * 100, 0) }));
        ctx.readout('P', tr('sP', { P: fmt.num(b.useful, 0) }));
        ctx.readout('loss', tr('sLoss', { L: fmt.num(b.sun - b.useful, 0) }));
        ctx.readout('info', ctx.t('sInfo'));
      } else if (p.mode === 'strahlung') {
        const { emitted, net } = radiation(p);
        ctx.readout('rad', tr('radVal', { P: fmt.num(emitted, 0), K: fmt.num(p.tk + 273.15, 0), U: fmt.num(p.tu, 0), N: nf({ fmt }, net, 0) }));
      } else if (p.mode === 'daemmung' && p.bau === 'fenster') {
        const U = WINDOWS[p.fen as WindowId];
        const P = heatLoss(U, p.fa, 20 - p.ta);
        ctx.readout('U', tr('winU', { U: fmt.num(U, 1) }));
        ctx.readout('loss', tr('winLoss', { U: fmt.num(U, 1), A: fmt.num(p.fa, 1), dT: fmt.num(20 - p.ta, 0), P: fmt.num(P, 0), E: fmt.num((P * 24) / 1000, 1) }));
        ctx.readout('info', ctx.t('winInfo'));
      } else if (p.mode === 'daemmung') {
        const U = uValue(layers(p));
        const P = U * WALL_AREA * (20 - p.ta);
        ctx.readout('U', tr('Uval', { U: fmt.num(U, 2) }));
        ctx.readout('loss', tr('lossVal', { P: fmt.num(P, 0), E: fmt.num((P * 24) / 1000, 1) }));
      } else if (p.mode === 'abkuehlen') {
        const k = CONTAINERS[p.gef as ContainerId].k;
        ctx.readout('time', cupTimeText(view(), tc));
        ctx.readout('P', tr('cupNow', { t: cupTimeText(view(), tc), T: fmt.num(cooling(p.t0, ROOM, k, tc), 1) }));
        const tt = (c: ContainerId) => {
          const m = coolingTime(p.t0, ROOM, CONTAINERS[c].k, 50);
          return Number.isFinite(m) ? cupTimeText(view(), m) : ctx.t('never');
        };
        ctx.readout('loss', tr('cupTime', { a: tt('becher'), b: tt('deckel'), c: tt('doppel'), d: tt('thermos') }));
        ctx.readout('info', ctx.t('cupInfo'));
      } else if (p.mode === 'ueben') {
        ctx.readout('info', tr('quizScore', { k: score.right, n: score.total, s: score.streak }));
      }
    }

    /** Zeichenzugriff (auch für Texte außerhalb des Bildes). */
    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        compact: surface.width < 560,
        image: (k: ImageKey) => ctx.images.get(k) ?? null,
        dpr: surface.dpr,
        t: t(),
        veiled: veiled(),
      };
    }

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) {
        score.total++;
        if (res) {
          score.right++;
          score.streak++;
        } else score.streak = 0;
      }
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${p.mode}`));
      updateReadouts();
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind, a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || ['mode', 'mat', 'th', 'vers'].some((k) => changed.has(k))) resetRod();
        if ((p.mode === 'koerper' || p.mode === 'kollektor' || p.mode === 'daemmung') && !prefersReducedMotion()) ctx.clock.play();
        if (fresh || ['mode', 't0', 'dauer'].some((k) => changed.has(k))) {
          tc = 0;
          coolingOn = false;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },

      action(id) {
        if (id === 'go') {
          tc = 0;
          if (prefersReducedMotion()) tc = Number(p.dauer);
          else {
            coolingOn = true;
            ctx.clock.play();
          }
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'reset') {
          resetRod();
          ctx.clock.play();
        }
        refresh();
      },

      tick(dt) {
        if (p.mode === 'ueben') {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.05);
        anim += step;
        if (p.mode === 'abkuehlen' && coolingOn) {
          // ganze Beobachtungszeit in etwa 12 Sekunden
          tc = Math.min(Number(p.dauer), tc + (step * Number(p.dauer)) / 12);
          if (tc >= Number(p.dauer)) coolingOn = false;
          updateReadouts();
        }
        if (p.mode === 'leitung' && p.vers !== 'anfassen') {
          stepRods(step * Number(p.raffer));
          updateReadouts();
        }
        ctx.requestRender();
      },

      resetTime() {
        resetRod();
        anim = 0;
        refresh();
      },

      hiddenChange: refresh,

      render() {
        surface.begin();
        hits = [];
        const v = view();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        if (p.mode === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        else if (p.mode === 'leitung') drawLeitung(v, r, p, rodState, chart);
        else if (p.mode === 'stroemung') drawStroemung(v, r, p, chart);
        else if (p.mode === 'strahlung') drawStrahlung(v, r, p, chart);
        else if (p.mode === 'daemmung') drawDaemmung(v, r, p, chart);
        else if (p.mode === 'abkuehlen') drawAbkuehlen(v, r, p, tc, chart);
        else if (p.mode === 'koerper') drawKoerper(v, r, p, chart);
        else drawKollektor(v, r, p, chart);
        // Antworten im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
