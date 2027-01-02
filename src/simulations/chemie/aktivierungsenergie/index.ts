import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  aboveEa,
  COLLISION,
  COLLISIONS,
  DATASETS,
  dataset,
  eaFromSlope,
  effectiveCollision,
  igniteAt,
  igniteRun,
  igniteState,
  IGNITE_T,
  K0,
  linearFit,
  arrheniusPoints,
  MIXTURE,
  MIXTURES,
  ORIENTATIONS,
  peakTemperature,
  randomCollision,
  rng,
  timeToConversion,
  type CollisionId,
  type DatasetId,
  type IgniteSample,
  type Localized,
  type MixtureId,
  type Orientation,
} from './model';
import { drawArrhenius } from './scene-arrhenius';
import { drawCollision } from './scene-collision';
import { drawDistribution } from './scene-distribution';
import { drawIgnite } from './scene-ignite';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type EaTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'zuendung' | 'stoss' | 'verteilung' | 'arrhenius' | 'ueben';

/** Dauer eines Zündversuchs im Zeitraffer (s) */
const RUN_TIME = 15;
/** Dauer eines Stoßes in der Animation (s) */
const COLL_TIME = 2.4;

/**
 * Stoßtheorie und Aktivierungsenergie auf drei Ebenen: Zünden von Gemischen
 * im Reagenzglas (Stoff), Einzelstoß und Energieverteilung als Teilchenbild
 * (Teilchen), Energiediagramm, Verteilungskurve und Arrhenius-Auftragung
 * (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'aktivierungsenergie',
  images: {
    burner: 'brenner.webp',
    stand: 'stativ.webp',
    candle: 'kerze.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'zuendung' || v.mode === 'stoss',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zuendung', label: L('Zünden: Energie zuführen', 'Ignition: supplying energy') },
        { value: 'stoss', label: L('Stoß: Energie und Ausrichtung', 'Collision: energy and orientation') },
        { value: 'verteilung', label: L('Energieverteilung und Temperatur', 'Energy distribution and temperature') },
        { value: 'arrhenius', label: L('Arrhenius: E_A aus Messwerten', 'Arrhenius: E_A from data') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'zuendung',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    {
      key: 'mix',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'fes', label: L('Eisen + Schwefel (exotherm)', 'Iron + sulfur (exothermic)') },
        { value: 'cuso4', label: L('Kupfersulfat-Hydrat (endotherm)', 'Copper sulfate hydrate (endothermic)') },
        { value: 'knallgas', label: L('Knallgasprobe', 'Hydrogen pop test') },
      ],
      default: 'fes',
      visibleIf: (v) => v.mode === 'zuendung',
    },
    {
      key: 'heat',
      type: 'choice',
      label: L('Brenner', 'Burner'),
      options: [
        { value: 'dauer', label: L('bleibt an', 'stays on') },
        { value: 'kurz', label: L('wird weggenommen', 'is removed') },
      ],
      default: 'kurz',
      visibleIf: (v) => v.mode === 'zuendung' && v.mix !== 'knallgas',
    },
    { key: 'toff', type: 'number', label: L('Brenner weg nach', 'Burner removed after'), min: 5, max: 60, step: 1, default: 20, unit: 's', visibleIf: (v) => v.mode === 'zuendung' && v.mix !== 'knallgas' && v.heat === 'kurz' },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: IGNITE_T, step: 0.5, default: IGNITE_T, unit: 's', visibleIf: (v) => v.mode === 'zuendung' },
    {
      key: 'rxc',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'no2co', label: L('NO₂ + CO → NO + CO₂', 'NO₂ + CO → NO + CO₂') },
        { value: 'o3no', label: L('O₃ + NO → NO₂ + O₂', 'O₃ + NO → NO₂ + O₂') },
        { value: 'h2i2', label: L('H₂ + I₂ → 2 HI', 'H₂ + I₂ → 2 HI') },
      ],
      default: 'no2co',
      visibleIf: (v) => v.mode === 'stoss',
    },
    { key: 'e', type: 'number', label: L('Stoßenergie', 'Collision energy'), min: 0, max: 200, step: 5, default: 150, unit: 'kJ/mol', visibleIf: (v) => v.mode === 'stoss' },
    {
      key: 'ori',
      type: 'choice',
      label: L('Ausrichtung', 'Orientation'),
      options: [
        { value: 'gut', label: L('passend', 'suitable') },
        { value: 'ende', label: L('falsches Ende', 'wrong end') },
        { value: 'seite', label: L('seitlich', 'sideways') },
      ],
      default: 'gut',
      visibleIf: (v) => v.mode === 'stoss',
    },
    { key: 'Tc', type: 'number', label: L('Temperatur für Zufallsstöße', 'Temperature for random collisions'), min: 0, max: 1000, step: 25, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'stoss' && v.lvl === 'vertieft' },
    { key: 'T1', type: 'number', label: L('Temperatur T₁', 'Temperature T₁'), min: -50, max: 300, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'verteilung' },
    { key: 'two', type: 'boolean', label: L('zweite Temperatur zeigen', 'show a second temperature'), default: true, visibleIf: (v) => v.mode === 'verteilung' },
    { key: 'T2', type: 'number', label: L('Temperatur T₂', 'Temperature T₂'), min: -50, max: 300, step: 5, default: 35, unit: '°C', visibleIf: (v) => v.mode === 'verteilung' && v.two === true },
    { key: 'ea', type: 'number', label: L('Aktivierungsenergie', 'Activation energy'), min: 5, max: 150, step: 5, default: 50, unit: 'kJ/mol', visibleIf: (v) => v.mode === 'verteilung' },
    {
      key: 'ds',
      type: 'choice',
      label: L('Messreihe', 'Data set'),
      options: [
        { value: 'n2o5', label: L('Zerfall von N₂O₅', 'Decomposition of N₂O₅') },
        { value: 'hi', label: L('Zerfall von HI', 'Decomposition of HI') },
        { value: 'modell', label: L('Modellreaktion (E_A wählbar)', 'Model reaction (choose E_A)') },
      ],
      default: 'n2o5',
      visibleIf: (v) => v.mode === 'arrhenius',
    },
    { key: 'eam', type: 'number', label: L('E_A der Modellreaktion', 'E_A of the model reaction'), min: 20, max: 150, step: 5, default: 75, unit: 'kJ/mol', visibleIf: (v) => v.mode === 'arrhenius' && v.ds === 'modell' },
    { key: 'p1', type: 'number', label: L('Messpunkt 1', 'Data point 1'), min: 1, max: 6, step: 1, default: 1, visibleIf: (v) => v.mode === 'arrhenius' },
    { key: 'p2', type: 'number', label: L('Messpunkt 2', 'Data point 2'), min: 1, max: 6, step: 1, default: 5, visibleIf: (v) => v.mode === 'arrhenius' },
    { key: 'fit', type: 'boolean', label: L('Ausgleichsgerade', 'Line of best fit'), default: true, visibleIf: (v) => v.mode === 'arrhenius' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'zuendung'
      ? L('Start: Der Versuch läuft im Zeitraffer. Vergleiche: Brenner bleibt an oder wird weggenommen.', 'Start: the experiment runs in time-lapse. Compare: burner stays on or is removed.')
      : v.mode === 'stoss'
        ? L('Stelle Energie und Ausrichtung ein und löse den Stoß aus. „100 Zufallsstöße“ würfelt Energie und Ausrichtung bei der gewählten Temperatur.', 'Set energy and orientation and trigger the collision. "100 random collisions" picks energy and orientation at random at the chosen temperature.')
        : v.mode === 'verteilung'
          ? L('Ändere die Temperaturen und E_A. Der Kasten rechts oben vergrößert den Ausläufer der Kurve.', 'Change the temperatures and E_A. The box at the top right magnifies the tail of the curve.')
          : v.mode === 'arrhenius'
            ? L('Wähle zwei Messpunkte für die Zwei-Punkte-Rechnung; die Gerade nutzt alle Punkte.', 'Choose two data points for the two-point calculation; the line uses all points.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'run', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'zuendung' },
    { id: 'zero', label: L('Zurück auf 0', 'Back to 0'), visibleIf: (v) => v.mode === 'zuendung' },
    { id: 'fire', label: L('Stoß auslösen', 'Trigger collision'), primary: true, visibleIf: (v) => v.mode === 'stoss' },
    { id: 'many', label: L('100 Zufallsstöße', '100 random collisions'), visibleIf: (v) => v.mode === 'stoss' },
    { id: 'cnt0', label: L('Zähler auf 0', 'Reset counter'), visibleIf: (v) => v.mode === 'stoss' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'fes', label: L('Eisen und Schwefel: zünden, dann glüht es weiter', 'Iron and sulfur: ignite, then it keeps glowing'), values: { mode: 'zuendung', mix: 'fes', heat: 'kurz', toff: 20, vt: IGNITE_T } },
    { id: 'fes-kurz', label: L('Eisen und Schwefel: Brenner zu früh weg', 'Iron and sulfur: burner removed too early'), values: { mode: 'zuendung', mix: 'fes', heat: 'kurz', toff: 10, vt: IGNITE_T } },
    { id: 'cuso4', label: L('Kupfersulfat-Hydrat: nur solange geheizt wird', 'Copper sulfate hydrate: only while heated'), values: { mode: 'zuendung', mix: 'cuso4', heat: 'kurz', toff: 30, vt: IGNITE_T } },
    { id: 'knallgas', label: L('Knallgasprobe', 'Hydrogen pop test'), values: { mode: 'zuendung', mix: 'knallgas', vt: IGNITE_T } },
    { id: 'zu-wenig', label: L('Stoß mit zu wenig Energie', 'Collision with too little energy'), values: { mode: 'stoss', rxc: 'no2co', e: 80, ori: 'gut' } },
    { id: 'falsch', label: L('Genug Energie, aber falsche Ausrichtung', 'Enough energy but wrong orientation'), values: { mode: 'stoss', rxc: 'no2co', e: 180, ori: 'ende' } },
    { id: 'wirksam', label: L('Wirksamer Stoß (NO₂ + CO)', 'Effective collision (NO₂ + CO)'), values: { mode: 'stoss', rxc: 'no2co', e: 150, ori: 'gut' } },
    { id: 'o3no', label: L('Kleine Aktivierungsenergie: O₃ + NO', 'Small activation energy: O₃ + NO'), values: { mode: 'stoss', rxc: 'o3no', e: 20, ori: 'gut', Tc: 25 } },
    { id: 'rgt', label: L('Energieverteilung bei 25 °C und 35 °C', 'Energy distribution at 25 °C and 35 °C'), values: { mode: 'verteilung', T1: 25, T2: 35, two: true, ea: 50 } },
    { id: 'hoch', label: L('Hohe Aktivierungsenergie: kaum Teilchen über E_A', 'High activation energy: hardly any particles above E_A'), values: { mode: 'verteilung', T1: 25, T2: 100, two: true, ea: 120 } },
    { id: 'n2o5', label: L('Arrhenius-Auftragung: Zerfall von N₂O₅', 'Arrhenius plot: decomposition of N₂O₅'), values: { mode: 'arrhenius', ds: 'n2o5', p1: 1, p2: 5, fit: true, lvl: 'vertieft' } },
    { id: 'modell', label: L('RGT-Regel und Aktivierungsenergie', '10-degree rule and activation energy'), values: { mode: 'arrhenius', ds: 'modell', eam: 50, p1: 2, p2: 3, fit: true, lvl: 'vertieft' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasZ'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    // Zünden
    let run: IgniteSample[] = [];
    let running = false;
    let runT = 0;
    // Stoß
    let phase: number | null = null;
    let tries = 0;
    let hitsCount = 0;
    let seed = 11;
    // Üben
    let task: EaTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const mixId = (): MixtureId => ((MIXTURES as readonly string[]).includes(p.mix) ? (p.mix as MixtureId) : 'fes');
    const rebuildRun = () => {
      run = igniteRun({ mix: mixId(), heat: p.heat === 'dauer' ? 'dauer' : 'kurz', toff: p.toff });
    };
    const shownT = () => (running ? runT : Math.min(p.vt, IGNITE_T));
    const collRx = () => COLLISION[(COLLISIONS as readonly string[]).includes(p.rxc) ? (p.rxc as CollisionId) : 'no2co'];
    const orientation = (): Orientation => ((ORIENTATIONS as readonly string[]).includes(p.ori) ? (p.ori as Orientation) : 'gut');
    const dsId = (): DatasetId => ((DATASETS as readonly string[]).includes(p.ds) ? (p.ds as DatasetId) : 'n2o5');
    const data = () => dataset(dsId(), p.eam);
    const pointIndex = (n: number) => Math.max(0, Math.min(data().T.length - 1, Math.round(n) - 1));

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      updateReadouts();
      ctx.requestRender();
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      let key = '–';
      const mode = p.mode as Mode;
      if (mode === 'zuendung') {
        const m = MIXTURE[mixId()];
        const s = igniteAt(run, shownT());
        ctx.readout('info', tr('rdIgnite', { t: fmt.num(s.t, 1), T: fmt.num(s.T - K0, 0), x: fmt.num(s.x * 100, 0), st: tr(`rdSt_${igniteState(s, m)}`) }));
        const t50 = timeToConversion(run, 0.5);
        key = t50 === null ? tr('rdNoHalf', { p: fmt.num(peakTemperature(run) - K0, 0) }) : tr('rdHalf', { t: fmt.num(t50, 1), p: fmt.num(peakTemperature(run) - K0, 0) });
      } else if (mode === 'stoss') {
        const rx = collRx();
        ctx.readout('info', tr('rdColl', { n: tries, k: hitsCount }));
        key = tr(effectiveCollision(rx, p.e, orientation()) ? 'rdCollYes' : 'rdCollNo', { e: fmt.num(rx.ea, 0) });
      } else if (mode === 'verteilung') {
        const f1 = aboveEa(p.ea, p.T1 + K0);
        ctx.readout('info', tr('rdDist', { t: fmt.num(p.T1, 0), f: sci(f1) }));
        const ratio = aboveEa(p.ea, p.T2 + K0) / f1;
        key = p.two ? tr('rdRatio', { r: ratio >= 1e5 || ratio < 0.01 ? sci(ratio) : fmt.num(ratio, 2) }) : '–';
      } else if (mode === 'arrhenius') {
        const d = data();
        const fit = linearFit(arrheniusPoints(d));
        ctx.readout('info', tr('rdArr', { n: d.T.length }));
        key = tr('rdEa', { e: fmt.num(eaFromSlope(fit.b), 1) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    /** Kleine Zahl als „9,03 · 10⁻⁹“ */
    const sci = (x: number) => {
      if (x <= 0) return '0';
      const e = Math.floor(Math.log10(x));
      if (e >= -2 && e < 5) return fmt.num(x, 4);
      const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      return `${fmt.num(x / Math.pow(10, e), 2)} · 10${sup}`;
    };

    const canvasLabel = () => {
      const k = { zuendung: 'canvasZ', stoss: 'canvasS', verteilung: 'canvasD', arrhenius: 'canvasA', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasZ';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** 100 Zufallsstöße bei der gewählten Temperatur: nur zählen */
    const manyCollisions = () => {
      const rand = rng(seed++);
      const rx = collRx();
      const T = p.Tc + K0;
      for (let i = 0; i < 100; i++) {
        const c = randomCollision(T, rand);
        tries++;
        if (effectiveCollision(rx, c.e, c.o)) hitsCount++;
      }
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || ['mix', 'heat', 'toff'].some((k) => changed.has(k))) {
          rebuildRun();
          if (!fresh) running = false;
        }
        if (changed.has('vt') && !fresh) running = false;
        if (!fresh && ['rxc', 'e', 'ori'].some((k) => changed.has(k))) phase = null;
        if (changed.has('rxc') && !fresh) {
          tries = 0;
          hitsCount = 0;
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'run') {
          running = !still();
          runT = 0;
          if (still() && p.vt !== IGNITE_T) {
            ctx.set({ vt: IGNITE_T });
            return;
          }
          play();
        } else if (id === 'zero') {
          running = false;
          if (p.vt !== 0) {
            ctx.set({ vt: 0 });
            return;
          }
        } else if (id === 'fire') {
          tries++;
          if (effectiveCollision(collRx(), p.e, orientation())) hitsCount++;
          phase = still() ? 1 : 0;
          play();
        } else if (id === 'many') manyCollisions();
        else if (id === 'cnt0') {
          tries = 0;
          hitsCount = 0;
          phase = null;
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        let busy = false;
        if (p.mode === 'zuendung') {
          if (running) {
            runT = Math.min(IGNITE_T, runT + (h * IGNITE_T) / RUN_TIME);
            if (runT >= IGNITE_T) {
              running = false;
              if (p.vt !== IGNITE_T) ctx.set({ vt: IGNITE_T });
            }
          }
          // Flamme und Teilchen bewegen sich, solange der Versuch läuft oder etwas glüht
          const s = igniteAt(run, shownT());
          busy = running || s.on || s.r > 0.005;
        } else if (p.mode === 'stoss') {
          if (phase !== null && phase < 1) {
            phase = Math.min(1, phase + h / COLL_TIME);
            busy = true;
          }
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'zuendung':
            drawIgnite(v, r, { mix: MIXTURE[mixId()], run, now: igniteAt(run, shownT()), numbers: numbers(), simple: simple() });
            break;
          case 'stoss':
            drawCollision(v, r, { rx: collRx(), e: p.e, o: orientation(), phase, T: p.Tc + K0, tries, hits: hitsCount, numbers: numbers(), simple: simple() });
            break;
          case 'verteilung':
            drawDistribution(v, r, { T1: p.T1 + K0, T2: p.T2 + K0, two: p.two, ea: p.ea, numbers: numbers(), simple: simple() });
            break;
          case 'arrhenius':
            drawArrhenius(v, r, { d: data(), i: pointIndex(p.p1), j: pointIndex(p.p2), showFit: p.fit, numbers: numbers(), simple: simple() });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
            break;
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
