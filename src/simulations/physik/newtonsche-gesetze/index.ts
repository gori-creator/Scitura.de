import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { drawChart } from './chart';
import { BOARD_PUSH, boxDeceleration, checkTask, G, liftAcceleration, makeTask, pulleyAcceleration, pushedBox, pushOff, rocket, scaleReading, slopeThroughOrigin, SURFACES, towing, TRACTOR, TRAILER, type NewtonTask, type SurfaceId } from './model';
import { PRESETS } from './presets';
import { BRAKE, carState, chartValue, liftDir, moves, PUSH, startRun, stepRun, type Mode, type Run } from './run';
import { drawAufzug } from './scene-aufzug';
import { drawGrund, GRUND_TOPICS } from './scene-grund';
import { drawKraft, kraftMessage } from './scene-kraft';
import { drawMess, GATE, type MessSettings, type Point } from './scene-mess';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawTraeg, SURFACE_IDS, TRAEG_TOPICS } from './scene-traeg';
import { drawWechsel, PAIR_IDS, WECHSEL_TOPICS, type PairSettings } from './scene-wechsel';
import { STRINGS } from './strings';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Newton’sche Gesetze in sieben Ansichten: Trägheit (Bremsen, Anfahren, Gleiten),
 * Grundgleichung F = m · a (Zuggewicht, Auto, Rakete), Wechselwirkung (Wagen,
 * Rollbretter, Kräftepaare), Kiste schieben, Waage im Aufzug, Messreihe und Üben.
 */
export default defineSimulation({
  id: 'newtonsche-gesetze',
  images: { ...IMAGES },
  animated: true,
  animatedIf: (v) => moves(v as never),
  layout: { aspect: 1.2, aspectNarrow: 0.56, aspectPhone: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'traeg', label: L('1. Trägheit: Bremsen, Anfahren, Gleiten', '1st law: braking, starting, gliding') },
        { value: 'grund', label: L('2. F = m · a: Zuggewicht, Auto, Rakete', '2nd law: weight, car, rocket') },
        { value: 'wechsel', label: L('3. Wechselwirkung: Wagen, Rollbretter, Paare', '3rd law: carts, skateboards, pairs') },
        { value: 'kraft', label: L('Kräfte und Bewegung: Kiste schieben', 'Forces and motion: pushing a box') },
        { value: 'aufzug', label: L('Alltag: Waage im Aufzug', 'Everyday: scales in a lift') },
        { value: 'mess', label: L('Messreihe: a–F und a–1/m', 'Measurement series: a–F and a–1/m') },
        { value: 'ueben', label: L('Üben: Aufgaben zu Newton', 'Practice: Newton tasks') },
      ],
      default: 'grund',
      display: 'menu',
    },
    { key: 'tv', type: 'choice', label: L('Versuch', 'Experiment'), options: TRAEG_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`tv_${k}`], STRINGS.en[`tv_${k}`]) })), default: 'brems', display: 'buttons', visibleIf: (v) => v.mode === 'traeg' },
    { key: 'gurt', type: 'boolean', label: L('Kiste festgeschnallt', 'Box strapped down'), default: false, visibleIf: (v) => v.mode === 'traeg' && v.tv !== 'gleit' },
    { key: 'mub', type: 'number', label: L('Reibungszahl Kiste – Ladefläche', 'Friction coefficient box – platform'), min: 0, max: 0.8, step: 0.05, default: 0.3, visibleIf: (v) => v.mode === 'traeg' && v.tv !== 'gleit' && !v.gurt },
    { key: 'ab', type: 'number', label: L('Anfahrbeschleunigung des Wagens', 'Acceleration of the truck'), min: 1, max: 6, step: 0.5, default: 4, unit: 'm/s²', visibleIf: (v) => v.mode === 'traeg' && v.tv === 'anfahr' },
    { key: 'un', type: 'choice', label: L('Unterlage', 'Surface'), options: SURFACE_IDS.map((k) => ({ value: k, label: L(STRINGS.de[`un_${k}`], STRINGS.en[`un_${k}`]) })), default: 'holz', visibleIf: (v) => v.mode === 'traeg' && v.tv === 'gleit' },
    { key: 'u0', type: 'number', label: L('Anfangstempo des Pucks', 'Starting speed of the puck'), min: 0.5, max: 5, step: 0.5, default: 3, unit: 'm/s', visibleIf: (v) => v.mode === 'traeg' && v.tv === 'gleit' },
    { key: 'gv', type: 'choice', label: L('Versuch', 'Experiment'), options: GRUND_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`gv_${k}`], STRINGS.en[`gv_${k}`]) })), default: 'rolle', display: 'buttons', visibleIf: (v) => v.mode === 'grund' },
    { key: 'ak', type: 'choice', label: L('Das Auto', 'The car'), options: [{ value: 'brems', label: L('bremst', 'brakes') }, { value: 'anfahr', label: L('fährt an', 'pulls away') }], default: 'brems', display: 'buttons', visibleIf: (v) => v.mode === 'grund' && v.gv === 'auto' },
    { key: 'av', type: 'number', label: L('Tempo vor dem Bremsen', 'Speed before braking'), min: 10, max: 130, step: 5, default: 50, unit: 'km/h', visibleIf: (v) => v.mode === 'grund' && v.gv === 'auto' && v.ak === 'brems' },
    { key: 'am', type: 'number', label: L('Masse des Autos', 'Mass of the car'), min: 800, max: 2500, step: 100, default: 1200, unit: 'kg', visibleIf: (v) => v.mode === 'grund' && v.gv === 'auto' },
    { key: 'af', type: 'number', label: L('Antriebs- bzw. Bremskraft', 'Driving or braking force'), min: 1, max: 12, step: 0.5, default: 6, unit: 'kN', visibleIf: (v) => v.mode === 'grund' && v.gv === 'auto' },
    { key: 'rk', type: 'number', label: L('Masse der Rakete', 'Mass of the rocket'), min: 50, max: 500, step: 10, default: 200, unit: 'g', visibleIf: (v) => v.mode === 'grund' && v.gv === 'rakete' },
    { key: 'rs', type: 'number', label: L('Schub', 'Thrust'), min: 0.5, max: 10, step: 0.5, default: 6, unit: 'N', visibleIf: (v) => v.mode === 'grund' && v.gv === 'rakete' },
    { key: 'wv', type: 'choice', label: L('Versuch', 'Experiment'), options: WECHSEL_TOPICS.map((k) => ({ value: k, label: L(STRINGS.de[`wv_${k}`], STRINGS.en[`wv_${k}`]) })), default: 'wagen', display: 'buttons', visibleIf: (v) => v.mode === 'wechsel' },
    { key: 'bm1', type: 'number', label: L('Masse links', 'Mass on the left'), min: 20, max: 100, step: 5, default: 70, unit: 'kg', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'board' },
    { key: 'bm2', type: 'number', label: L('Masse rechts', 'Mass on the right'), min: 20, max: 100, step: 5, default: 35, unit: 'kg', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'board' },
    { key: 'bf', type: 'number', label: L('Kraft beim Abdrücken', 'Pushing force'), min: 20, max: 200, step: 10, default: 80, unit: 'N', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'board' },
    { key: 'wp', type: 'choice', label: L('Wer drückt?', 'Who pushes?'), options: [{ value: 'a', label: L('links', 'left') }, { value: 'b', label: L('rechts', 'right') }, { value: 'beide', label: L('beide', 'both') }], default: 'a', display: 'buttons', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'board' },
    { key: 'wm', type: 'boolean', label: L('Vorhersage „Der Schwerere drückt stärker“ zeigen', 'Show the prediction “the heavier one pushes harder”'), default: false, visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'board' },
    { key: 'pv', type: 'choice', label: L('Beispiel', 'Example'), options: PAIR_IDS.map((k) => ({ value: k, label: L(STRINGS.de[`pv_${k}`], STRINGS.en[`pv_${k}`]) })), default: 'apfel', display: 'buttons', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'paare' },
    { key: 'ks', type: 'choice', label: L('Hervorheben', 'Highlight'), options: [{ value: 'gg', label: L('Gleichgewicht', 'balanced forces') }, { value: 'ww', label: L('Wechselwirkung', 'action–reaction') }], default: 'gg', display: 'buttons', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'paare' },
    { key: 'pk', type: 'number', label: L('Masse des Körpers', 'Mass of the body'), min: 0.1, max: 20, step: 0.1, default: 0.2, unit: 'kg', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'paare' && v.pv !== 'gespann' },
    { key: 'hf', type: 'number', label: L('Kraft des Bodens auf den Traktor', 'Force of the ground on the tractor'), min: 0, max: 12, step: 0.5, default: 6, unit: 'kN', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'paare' && v.pv === 'gespann' },
    { key: 'hr', type: 'number', label: L('Rollwiderstand des Anhängers', 'Rolling resistance of the trailer'), min: 0, max: 6, step: 0.5, default: 2, unit: 'kN', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'paare' && v.pv === 'gespann' },
    { key: 'mc', type: 'number', label: L('Masse des Wagens', 'Mass of the cart'), min: 0.2, max: 2, step: 0.1, default: 0.5, unit: 'kg', visibleIf: (v) => v.mode === 'grund' && v.gv === 'rolle' },
    { key: 'mh', type: 'number', label: L('Masse des Zuggewichts', 'Mass of the hanging weight'), min: 0.01, max: 0.5, step: 0.01, default: 0.1, unit: 'kg', visibleIf: (v) => v.mode === 'grund' && v.gv === 'rolle' },
    { key: 'mu', type: 'number', label: L('Reibungszahl der Bahn', 'Friction coefficient of the track'), min: 0, max: 0.3, step: 0.01, default: 0, visibleIf: (v) => v.mode === 'grund' && v.gv === 'rolle' },
    { key: 'm1', type: 'number', label: L('Masse Wagen links', 'Mass left cart'), min: 0.5, max: 4, step: 0.5, default: 1, unit: 'kg', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'wagen' },
    { key: 'm2', type: 'number', label: L('Masse Wagen rechts', 'Mass right cart'), min: 0.5, max: 4, step: 0.5, default: 2, unit: 'kg', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'wagen' },
    { key: 'F', type: 'number', label: L('Kraft der Feder', 'Spring force'), min: 5, max: 40, step: 1, default: 20, unit: 'N', visibleIf: (v) => v.mode === 'wechsel' && v.wv === 'wagen' },
    // Kräfte und Bewegung
    { key: 'fs', type: 'number', label: L('Schubkraft', 'Pushing force'), min: 0, max: 400, step: 5, default: 150, unit: 'N', visibleIf: (v) => v.mode === 'kraft' },
    { key: 'mk', type: 'number', label: L('Masse der Kiste', 'Mass of the box'), min: 5, max: 100, step: 5, default: 40, unit: 'kg', visibleIf: (v) => v.mode === 'kraft' },
    { key: 'muh', type: 'number', label: L('Haftreibungszahl μ_H', 'Static friction coefficient μ_s'), min: 0, max: 1, step: 0.05, default: 0.5, visibleIf: (v) => v.mode === 'kraft' },
    { key: 'mug', type: 'number', label: L('Gleitreibungszahl μ_G', 'Sliding friction coefficient μ_k'), min: 0, max: 1, step: 0.05, default: 0.3, visibleIf: (v) => v.mode === 'kraft' },
    { key: 'toff', type: 'number', label: L('Schieben bis', 'Push until'), min: 0.5, max: 8, step: 0.5, default: 3, unit: 's', visibleIf: (v) => v.mode === 'kraft' },
    // Aufzug
    { key: 'pm', type: 'number', label: L('Masse der Person', 'Mass of the person'), min: 20, max: 120, step: 5, default: 60, unit: 'kg', visibleIf: (v) => v.mode === 'aufzug' },
    {
      key: 'ldir',
      type: 'choice',
      label: L('Fahrtrichtung', 'Direction'),
      options: [
        { value: 'up', label: L('nach oben', 'up') },
        { value: 'down', label: L('nach unten', 'down') },
      ],
      default: 'up',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'aufzug' && !v.fall,
    },
    { key: 'la', type: 'number', label: L('Beschleunigung beim Anfahren und Bremsen', 'Acceleration when starting and braking'), min: 0.5, max: 3, step: 0.1, default: 1.5, unit: 'm/s²', visibleIf: (v) => v.mode === 'aufzug' && !v.fall },
    { key: 'fall', type: 'boolean', label: L('Gedankenexperiment: Seil reißt (freier Fall)', 'Thought experiment: the cable snaps (free fall)'), default: false, visibleIf: (v) => v.mode === 'aufzug' },
    // Messreihe
    {
      key: 'mr',
      type: 'choice',
      label: L('Messreihe', 'Series'),
      options: [
        { value: 'F', label: L('a in Abhängigkeit von F', 'a against F') },
        { value: 'm', label: L('a in Abhängigkeit von m', 'a against m') },
      ],
      default: 'F',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mess',
    },
    { key: 'mf', type: 'number', label: L('Zugkraft F', 'Pulling force F'), min: 0.1, max: 2, step: 0.1, default: 0.5, unit: 'N', visibleIf: (v) => v.mode === 'mess' },
    { key: 'mw', type: 'number', label: L('Masse des Wagens m', 'Mass of the cart m'), min: 0.2, max: 2, step: 0.1, default: 0.5, unit: 'kg', visibleIf: (v) => v.mode === 'mess' },
    // Übung
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'traeg'
      ? L('Sage voraus, was Kiste oder Puck tun, und drücke dann „Start“.', 'Predict what the box or puck will do, then press “Start”.')
      : v.mode === 'grund'
        ? L('Die resultierende Kraft bestimmt die Beschleunigung: F = m · a.', 'The resultant force sets the acceleration: F = m · a.')
        : v.mode === 'wechsel'
          ? L('Kräfte treten immer paarweise auf: gleich groß, entgegengesetzt, an zwei Körpern.', 'Forces always come in pairs: equal, opposite, on two bodies.')
          : v.mode === 'kraft'
            ? L('Erst wenn die Schubkraft größer ist als die Haftreibung, setzt sich die Kiste in Bewegung. Danach zählt die resultierende Kraft.', 'Only when the pushing force exceeds static friction does the box start to move. After that, the resultant force counts.')
            : v.mode === 'aufzug'
              ? L('Die Waage misst, wie stark sie gedrückt wird. Beim Anfahren und Bremsen zeigt sie mehr oder weniger als sonst.', 'The scales measure how hard they are pressed. When starting and braking they show more or less than usual.')
              : v.mode === 'mess'
                ? L('Stelle eine Größe ein, drücke „Messen“ und wiederhole mit anderen Werten. Die Punkte liegen auf einer Ursprungsgeraden.', 'Set a value, press “Measure” and repeat with other values. The points lie on a line through the origin.')
                : L('Rechne im Kopf oder auf Papier, gib die Zahl ein und drücke „Prüfen“. Komma oder Punkt sind beide in Ordnung.', 'Work it out in your head or on paper, enter the number and press “Check”. A comma or a point are both fine.'),
  actions: [
    { id: 'go', label: L('Start', 'Start'), primary: true, visibleIf: (v) => moves(v as never) },
    { id: 'measure', label: L('Messen', 'Measure'), primary: true, visibleIf: (v) => v.mode === 'mess' },
    { id: 'clear', label: L('Messreihe löschen', 'Clear series'), visibleIf: (v) => v.mode === 'mess' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'a', label: L('Beschleunigung', 'Acceleration'), spoiler: true },
    { key: 'F', label: L('Kräfte', 'Forces'), spoiler: true },
    { key: 'v', label: L('Geschwindigkeit', 'Velocity'), spoiler: true },
    { key: 'now', label: L('Stand', 'Status') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const settings = () => p as unknown as PairSettings & MessSettings;
    const mode = () => p.mode as Mode;
    const N = (x: number, d = 2) => fmt.num(Math.abs(x) < 1e-9 ? 0 : x, d);
    let chartRect: Rect = { x: 0, y: 0, w: 10, h: 10 };
    const plot = new Plot(surface, {
      x: [0, 2],
      y: [0, 2],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: () => chartRect,
    });

    /* ---------- Zustand ---------- */
    let run: Run = startRun(settings());
    let running = false;
    let hist: [number, number, number][] = [[0, chartValue(run, settings()), run.v2]];
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    let points: Point[] = [];
    let seriesKey = '';
    let seriesReset = false;
    let noiseSeed = 1;
    const noise = () => {
      noiseSeed = (noiseSeed * 16807) % 2147483647;
      return (noiseSeed / 2147483647 - 0.5) * 2;
    };

    let task: NewtonTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };

    const veiled = () => ctx.isHidden('a');

    function reset(): void {
      run = startRun(settings());
      running = false;
      hist = [[0, chartValue(run, settings()), run.v2]];
    }

    function advance(dt: number): void {
      stepRun(run, settings(), dt);
      if (run.done) running = false;
    }

    /* ---------- Werte neben der Zeichnung ---------- */
    function updateReadouts(): void {
      for (const k of ['a', 'F', 'v', 'now']) ctx.readout(k, null);
      const s = settings();
      const m = mode();
      if (m === 'traeg') {
        if (s.tv === 'gleit') {
          ctx.readout('a', tr('aRead', { a: N(SURFACES[s.un as SurfaceId] * G) }));
          ctx.readout('v', tr('vRead', { v: N(run.v) }));
          ctx.readout('now', tr('nowGlide', { t: N(run.t, 1), v: N(run.v), s: N(run.x, 1) }));
        } else {
          const acc = s.tv === 'anfahr' ? s.ab : BRAKE;
          ctx.readout('a', tr('aRead', { a: N(s.gurt ? acc : boxDeceleration(acc, s.mub)) }));
          ctx.readout('v', tr('vRead', { v: N(run.v2, 1) }));
          ctx.readout('now', tr('nowTraeg', { t: N(run.t), vc: N(run.v, 1), vb: N(run.v2, 1) }));
        }
      } else if (m === 'grund') {
        if (s.gv === 'auto') {
          const c = carState(s);
          ctx.readout('a', tr('aRead', { a: N(c.a) }));
          ctx.readout('F', tr('FRead', { F: N(c.F, 0) }));
          ctx.readout('v', tr('vRead', { v: N(run.v) }));
        } else if (s.gv === 'rakete') {
          const r = rocket(s.rk / 1000, s.rs);
          ctx.readout('a', tr('aRead', { a: N(r.a) }));
          ctx.readout('F', tr('FRead', { F: N(Math.max(0, s.rs - r.weight)) }));
          ctx.readout('v', tr('vRead', { v: N(run.v, 1) }));
        } else {
          ctx.readout('a', tr('aRead', { a: N(pulleyAcceleration(s.mc, s.mh, s.mu), 3) }));
          ctx.readout('F', tr('FRead', { F: N(s.mh * G, 3) }));
          ctx.readout('v', tr('vRead', { v: N(run.v) }));
        }
        ctx.readout('now', tr('nowGrund', { t: N(run.t), v: N(run.v) }));
      } else if (m === 'wechsel') {
        if (s.wv === 'paare') {
          const force = s.pv === 'gespann' ? towing(TRACTOR, TRAILER, s.hf * 1000, s.hr * 1000).S : s.pk * G;
          ctx.readout('F', tr('FPairs', { F: N(force, 1) }));
          ctx.readout('now', ctx.t('nowPairs'));
        } else {
          const board = s.wv === 'board';
          const e = board ? pushOff(s.bm1, s.bm2, s.bf, BOARD_PUSH) : pushOff(s.m1, s.m2, s.F, PUSH);
          const F = board ? s.bf : s.F;
          if (board) ctx.readout('a', tr('aBoard', { a: N(s.bf / s.bm1), b: N(s.bf / s.bm2) }));
          ctx.readout('F', tr('FCarts', { F: N(F, 0) }));
          ctx.readout('v', tr('vPair', { v1: N(e.v1), v2: N(e.v2) }));
          ctx.readout('now', tr('nowWechsel', { t: N(run.t) }));
        }
      } else if (m === 'kraft') {
        const F = run.t < s.toff ? s.fs : 0;
        const r = pushedBox(F, s.mk, s.muh, s.mug, run.v);
        ctx.readout('F', tr('FFriction', { F: N(F, 0), R: N(Math.abs(r.friction), 0), res: N(F + r.friction, 0) }));
        ctx.readout('a', tr('aRead', { a: N(r.a) }));
        ctx.readout('v', tr('vRead', { v: N(run.v) }));
        ctx.readout('now', `${kraftMessage(view(), s, run).text}`);
      } else if (m === 'aufzug') {
        const a = liftAcceleration(run.t, liftDir(s), s.la, s.fall);
        ctx.readout('a', tr('aRead', { a: N(a) }));
        ctx.readout('F', tr('FLift', { F: N(s.pm * (G + a), 0), W: N(s.pm * G, 0) }));
        ctx.readout('v', tr('vRead', { v: N(run.v) }));
        ctx.readout('now', tr('nowLift', { r: N(scaleReading(s.pm, a), 1), m: N(s.pm, 0) }));
      } else if (m === 'mess') {
        const last = points[points.length - 1];
        if (points.length >= 2) {
          const k = slopeThroughOrigin(points.map((q) => [q.x, q.a] as const));
          ctx.readout('a', `a ≈ ${N(k)} · ${s.mr === 'F' ? 'F' : '1/m'}`);
        }
        ctx.readout('now', last ? tr('nowMess', { n: points.length, a: N(last.a) }) : ctx.t('mEmpty'));
      } else {
        ctx.readout('now', tr('qScore', { k: score.right, n: score.all, s: score.streak }));
      }
    }

    /** Zeichenumgebung für die Ansichten. */
    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        compact: surface.width < 560,
        veiled: veiled(),
        dpr: surface.dpr,
        image: (k) => ctx.images.get(k) ?? null,
      };
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(mode() === 'ueben' ? 'canvasQuiz' : 'canvas'));
      updateReadouts();
      ctx.requestRender();
    }

    /* ---------- Antippen ---------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'tv') ctx.set({ tv: a as 'brems' });
      else if (kind === 'gv') ctx.set({ gv: a as 'rolle' });
      else if (kind === 'wv') ctx.set({ wv: a as 'wagen' });
      else if (kind === 'pv') ctx.set({ pv: a as 'apfel' });
      else if (kind === 'ks') ctx.set({ ks: a as 'gg' });
      // ctx.set löst update() nicht immer aus: Versuch zurücksetzen
      reset();
      refresh();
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

    /* ---------- Messen ---------- */
    function measureRun(): void {
      const s = settings();
      const key = s.mr === 'F' ? `F|${s.mw}` : `m|${s.mf}`;
      if (key !== seriesKey) {
        points = [];
        seriesKey = key;
      }
      seriesReset = false;
      // Lichtschranken messen die Zeit für s aus der Ruhe; kleine Messabweichung
      const tTrue = Math.sqrt((2 * GATE) / (s.mf / s.mw));
      const tMeas = tTrue * (1 + 0.012 * noise());
      points.push({ x: s.mr === 'F' ? s.mf : 1 / s.mw, a: (2 * GATE) / (tMeas * tMeas), t: tMeas });
      if (points.length > 30) points.shift();
    }

    /* ---------- Üben ---------- */
    function newTask(): void {
      task = makeTask(Number(p.qn));
      verdict = null;
      tries = 0;
      badInput = false;
    }

    function runCheck(): void {
      const r = checkTask(task, String(p.qa));
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      const solved = verdict === true;
      verdict = r;
      if (solved) return;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1, streak: r ? score.streak + 1 : 0 };
      const solution = showSolution(verdict, tries, ctx.taskMode || veiled()) ? task.solution[lang] : '';
      ctx.announce(`${ctx.t(r ? 'qOk' : 'qNo')} ${solution}`.trim());
    }

    function finishInstantly(): void {
      let k = 0;
      while (running && run.t < 200) {
        advance(0.002);
        if (++k % 10 === 0) hist.push([run.t, chartValue(run, settings()), run.v2]);
      }
      hist.push([run.t, chartValue(run, settings()), run.v2]);
    }

    /** Versuch starten (Knopf „Start“ und „Abspielen“ in der Leiste). */
    function go(): void {
      reset();
      running = true;
      ctx.setAction('go', { label: ctx.t('again') });
      if (prefersReducedMotion()) finishInstantly();
      else if (!ctx.clock.playing) ctx.clock.play();
    }
    const offClock = ctx.clock.onChange((on) => {
      if (on && !running && moves(settings())) {
        go();
        updateReadouts();
      }
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        const motion = ['mode', 'tv', 'gurt', 'mub', 'ab', 'un', 'u0', 'gv', 'mc', 'mh', 'mu', 'ak', 'av', 'am', 'af', 'rk', 'rs', 'wv', 'm1', 'm2', 'F', 'bm1', 'bm2', 'bf', 'wp', 'wm', 'fs', 'mk', 'muh', 'mug', 'toff', 'pm', 'ldir', 'la', 'fall'];
        if (fresh || motion.some((k) => changed.has(k))) {
          reset();
          ctx.clock.pause();
        }
        if (mode() === 'mess') {
          const s = settings();
          const key = s.mr === 'F' ? `F|${s.mw}` : `m|${s.mf}`;
          if (seriesKey && key !== seriesKey && points.length) {
            points = [];
            seriesReset = true;
          }
          seriesKey = key;
        }
        if (fresh || changed.has('qn')) newTask();
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        ctx.setAction('go', { label: ctx.t(run.t > 0 ? 'again' : 'start') });
        refresh();
      },

      action(id) {
        if (id === 'measure') measureRun();
        else if (id === 'clear') {
          points = [];
          seriesReset = false;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'go') go();
        refresh();
      },

      tick(dt) {
        if (!running) {
          ctx.clock.pause();
          return;
        }
        const n = 40;
        for (let k = 0; k < n && running; k++) advance(Math.min(dt, 0.05) / n);
        hist.push([run.t, chartValue(run, settings()), run.v2]);
        updateReadouts();
      },

      resetTime() {
        reset();
        refresh();
      },

      hiddenChange: refresh,

      render() {
        surface.begin();
        hits = [];
        const v = view();
        const s = settings();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        let chart: Rect | null = null;
        if (m === 'traeg') chart = drawTraeg(v, r, s, run);
        else if (m === 'grund') chart = drawGrund(v, r, s, run);
        else if (m === 'wechsel') chart = drawWechsel(v, r, s, run);
        else if (m === 'kraft') chart = drawKraft(v, r, s, run);
        else if (m === 'aufzug') chart = drawAufzug(v, r, s, run);
        else if (m === 'mess') chart = drawMess(v, r, s, points, seriesReset);
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, bad: badInput, tries, score });
        if (chart) {
          chartRect = chart;
          drawChart(plot, chart, ctx, { settings: s, hist, points, mr: s.mr, mf: s.mf, mw: s.mw, veiled: v.veiled });
        }
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },

      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
