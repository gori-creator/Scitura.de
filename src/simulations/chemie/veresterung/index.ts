import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import type { FormulaModel } from './formula';
import {
  ACIDS,
  ALCOHOLS,
  checkTask,
  DIRECTIONS,
  ester,
  isotopeDestination,
  makeTask,
  MAX_STAGES,
  newBench,
  observation,
  quotient,
  simulate,
  stageCount,
  stages,
  stepBench,
  timeWindow,
  TUBE_KINDS,
  yieldOf,
  type Bench,
  type Direction,
  type EqRun,
  type EsTask,
  type Event,
  type Localized,
  type Sample,
} from './model';
import { drawEquilibrium } from './scene-equilibrium';
import { drawEsterBuilder } from './scene-ester';
import { drawExperiment } from './scene-experiment';
import { arrowList, drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'gleich' | 'ester' | 'versuch' | 'ueben';
type Intervention = 'none' | 'water' | 'ester' | 'alcohol';

/** Dauer der Überblendung nach einem Schrittwechsel (s). */
const STEP_TIME = 3.4;
/** Stützstellen des Diagramms */
const STEPS = 300;

/**
 * Veresterung auf drei Ebenen: Versuch im Wasserbad mit Esterphase, Geruch
 * und Titration (Stoff), Teilchen-Zoom und ¹⁸O-Markierung (Teilchen),
 * Mechanismus mit Elektronenpaar-Pfeilen, Massenwirkungsgesetz,
 * Stoffmengen-Zeit-Diagramm und Ester-Baukasten (Symbol); dazu 14 Aufgaben.
 */
export default defineSimulation({
  id: 'veresterung',
  images: {
    abzug: 'abzug.webp',
    wasserbad: 'wasserbad.webp',
    tropfflasche: 'tropfflasche.webp',
    stativ: 'stativ.webp',
    fruechte: 'fruechte.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'gleich' || v.mode === 'versuch',
  layout: { aspect: 1.65, aspectNarrow: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus', 'Mechanism') },
        { value: 'gleich', label: L('Gleichgewicht und Le Chatelier', 'Equilibrium and Le Chatelier') },
        { value: 'ester', label: L('Ester-Baukasten: Namen und Düfte', 'Ester builder: names and smells') },
        { value: 'versuch', label: L('Versuch: Estersynthese im Wasserbad', 'Experiment: ester synthesis in a water bath') },
        { value: 'ueben', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks') },
      ],
      default: 'mech',
      display: 'menu',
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
      display: 'buttons',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    {
      key: 'dir',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'ver', label: L('Veresterung (Säurekatalyse)', 'Esterification (acid catalysis)') },
        { value: 'sap', label: L('Verseifung (mit Natronlauge)', 'Saponification (with sodium hydroxide)') },
      ],
      default: 'ver',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'st', type: 'number', label: L('Stufe', 'Stage'), min: 0, max: MAX_STAGES - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'darst',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'struct', label: L('Strukturformel', 'Structural formula') },
        { value: 'ballstick', label: L('Kugel-Stab', 'Ball-and-stick') },
        { value: 'spacefill', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'struct',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'iso', type: 'boolean', label: L('¹⁸O im Alkohol markieren', 'Label the alcohol with ¹⁸O'), default: false, visibleIf: (v) => v.mode === 'mech' },
    { key: 'gf', type: 'boolean', label: L('Grenzformeln', 'Resonance structures'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    { key: 'wrong', type: 'boolean', label: L('Pfeilprüfung: falscher Pfeil', 'Arrow check: wrong arrow'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    { key: 's0', type: 'number', label: L('Start: Ethansäure', 'Start: ethanoic acid'), min: 0, max: 3, step: 0.5, default: 1, unit: 'mol', visibleIf: (v) => v.mode === 'gleich' },
    { key: 'a0', type: 'number', label: L('Start: Ethanol', 'Start: ethanol'), min: 0, max: 4, step: 0.5, default: 1, unit: 'mol', visibleIf: (v) => v.mode === 'gleich' },
    { key: 'e0', type: 'number', label: L('Start: Ester', 'Start: ester'), min: 0, max: 3, step: 0.5, default: 0, unit: 'mol', visibleIf: (v) => v.mode === 'gleich' },
    { key: 'w0', type: 'number', label: L('Start: Wasser', 'Start: water'), min: 0, max: 3, step: 0.5, default: 0, unit: 'mol', visibleIf: (v) => v.mode === 'gleich' },
    { key: 'kat', type: 'boolean', label: L('Katalysator (Schwefelsäure)', 'Catalyst (sulfuric acid)'), default: true, visibleIf: (v) => v.mode === 'gleich' },
    { key: 'warm', type: 'boolean', label: L('Erwärmen (Rückfluss)', 'Heat (reflux)'), default: true, visibleIf: (v) => v.mode === 'gleich' },
    {
      key: 'ew',
      type: 'choice',
      label: L('Eingriff im Gleichgewicht', 'Change at equilibrium'),
      options: [
        { value: 'none', label: L('keiner', 'none') },
        { value: 'water', label: L('Wasser entfernen', 'remove water') },
        { value: 'ester', label: L('Ester abdestillieren', 'distil off ester') },
        { value: 'alcohol', label: L('1 mol Alkohol zugeben', 'add 1 mol alcohol') },
      ],
      default: 'none',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gleich',
    },
    { key: 'mark', type: 'boolean', label: L('Ester mit ¹⁸O markiert (dynamisches Gleichgewicht)', 'Ester labelled with ¹⁸O (dynamic equilibrium)'), default: false, visibleIf: (v) => v.mode === 'gleich' && v.lvl === 'vertieft' },
    {
      key: 'sa',
      type: 'choice',
      label: L('Säure', 'Acid'),
      options: ACIDS.map((a) => ({ value: a.id, label: a.name })),
      default: 'c2',
      display: 'menu',
      visibleIf: (v) => v.mode === 'ester',
    },
    {
      key: 'al',
      type: 'choice',
      label: L('Alkohol', 'Alcohol'),
      options: ALCOHOLS.map((a) => ({ value: a.id, label: a.name })),
      default: 'et',
      display: 'menu',
      visibleIf: (v) => v.mode === 'ester',
    },
    { key: 'heat', type: 'boolean', label: L('Wasserbad heizen (70 °C)', 'Heat water bath (70 °C)'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'vt', type: 'number', label: L('Zeit im Wasserbad', 'Time in the water bath'), min: 0, max: 1440, step: 5, default: 0, unit: 'min', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'tit', type: 'boolean', label: L('Titration zeigen', 'Show titration'), default: false, visibleIf: (v) => v.mode === 'versuch' && v.lvl === 'vertieft' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'mech' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Gehe mit „Nächste Stufe“ durch den Mechanismus. Tippe auf einen roten Pfeil: Er zeigt, wohin ein Elektronenpaar wandert.', 'Go through the mechanism with “Next stage”. Tap a red arrow: it shows where an electron pair moves.')
      : v.mode === 'gleich'
        ? L('Ändere die Startmengen oder greife ein. Vergleiche: Wo endet die Esterkurve mit und ohne Katalysator?', 'Change the starting amounts or intervene. Compare: where does the ester curve end with and without catalyst?')
        : v.mode === 'ester'
          ? L('Tippe eine Säure und einen Alkohol an. Woher stammen die Teile des Esternamens?', 'Tap an acid and an alcohol. Where do the parts of the ester name come from?')
          : v.mode === 'versuch'
            ? L('Erwärme die Gläser, gieße sie dann in die Natriumcarbonat-Lösung und vergleiche Geruch und Esterphase.', 'Heat the tubes, then pour them into the sodium carbonate solution and compare smell and ester layer.')
            : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'sprev', label: L('Vorige Stufe', 'Previous stage'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'snext', label: L('Nächste Stufe', 'Next stage'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'mall', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'run', label: L('Von vorn ablaufen lassen', 'Run from the start'), primary: true, visibleIf: (v) => v.mode === 'gleich' },
    { id: 'water', label: L('Jetzt: Wasser entfernen', 'Now: remove water'), visibleIf: (v) => v.mode === 'gleich' },
    { id: 'distill', label: L('Jetzt: Ester abdestillieren', 'Now: distil off ester'), visibleIf: (v) => v.mode === 'gleich' },
    { id: 'alcohol', label: L('Jetzt: 1 mol Alkohol zugeben', 'Now: add 1 mol alcohol'), visibleIf: (v) => v.mode === 'gleich' },
    { id: 'heat10', label: L('10 min erwärmen', 'Heat for 10 min'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'pour', label: L('Gewähltes Glas ausgießen', 'Pour out selected tube'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'pourall', label: L('Alle ausgießen', 'Pour out all'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'mech', label: L('Veresterung: Mechanismus Schritt für Schritt', 'Esterification: mechanism step by step'), values: { mode: 'mech', dir: 'ver', st: 0, iso: false, gf: false, wrong: false } },
    { id: 'o18', label: L('¹⁸O-Markierung: Woher kommt das Wasser?', '¹⁸O label: where does the water come from?'), values: { mode: 'mech', dir: 'ver', st: 5, iso: true } },
    { id: 'pfeil', label: L('Pfeilprüfung: Welcher Pfeil ist falsch?', 'Arrow check: which arrow is wrong?'), values: { mode: 'mech', dir: 'ver', st: 2, wrong: true, lvl: 'vertieft' } },
    { id: 'verseifung', label: L('Verseifung: nicht umkehrbar', 'Saponification: not reversible'), values: { mode: 'mech', dir: 'sap', st: 0, iso: false } },
    { id: 'gg', label: L('Gleichgewicht: 1 mol + 1 mol → 2/3 mol Ester', 'Equilibrium: 1 mol + 1 mol → 2/3 mol ester'), values: { mode: 'gleich', s0: 1, a0: 1, e0: 0, w0: 0, kat: true, warm: true, ew: 'none', mark: false } },
    { id: 'kat', label: L('Katalysator: schneller, aber nicht mehr Ester', 'Catalyst: faster, but not more ester'), values: { mode: 'gleich', s0: 1, a0: 1, e0: 0, w0: 0, kat: false, warm: true, ew: 'none', mark: false } },
    { id: 'ueberschuss', label: L('Alkohol im Überschuss', 'Excess alcohol'), values: { mode: 'gleich', s0: 1, a0: 3, e0: 0, w0: 0, kat: true, warm: true, ew: 'none', mark: false } },
    { id: 'wasser', label: L('Wasser entfernen', 'Remove water'), values: { mode: 'gleich', s0: 1, a0: 1, e0: 0, w0: 0, kat: true, warm: true, ew: 'water', mark: false } },
    { id: 'rueck', label: L('Rückreaktion: vom Ester zum gleichen Gleichgewicht', 'Reverse reaction: from the ester to the same equilibrium'), values: { mode: 'gleich', s0: 0, a0: 0, e0: 1, w0: 1, kat: true, warm: true, ew: 'none', mark: false } },
    { id: 'dynamisch', label: L('Dynamisches Gleichgewicht mit ¹⁸O', 'Dynamic equilibrium with ¹⁸O'), values: { mode: 'gleich', s0: 0.5, a0: 0.5, e0: 1, w0: 1, kat: true, warm: true, ew: 'none', mark: true, lvl: 'vertieft' } },
    { id: 'banane', label: L('Ester-Baukasten: Bananenduft', 'Ester builder: banana smell'), values: { mode: 'ester', sa: 'c2', al: 'iso' } },
    { id: 'siede', label: L('Siedetemperaturen: Säure, Alkohol, Ester', 'Boiling points: acid, alcohol, ester'), values: { mode: 'ester', sa: 'c2', al: 'et', lvl: 'vertieft' } },
    { id: 'versuch', label: L('Versuch: Estersynthese im Wasserbad', 'Experiment: ester synthesis in a water bath'), values: { mode: 'versuch', heat: true, vt: 0, tit: false } },
    { id: 'titration', label: L('Versuch: K_c aus der Titration', 'Experiment: K_c from a titration'), values: { mode: 'versuch', heat: true, vt: 1440, tit: true, lvl: 'vertieft' } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasM'));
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

    // Mechanismus
    let progress = 1;
    let fromStage: number | null = null;
    // „Alles abspielen“: läuft ohne Sprung durch alle Stufen
    const auto = new MechAutoplay(0.2);
    let lastStage = 0;
    let selectedArrow: number | null = null;
    // Gleichgewicht
    let manual: Event[] = [];
    let curve: Sample[] = [];
    let ghost: Sample[] | null = null;
    let windowEnd = 4;
    let tNow = 4;
    let eqPlaying = false;
    // Versuch
    let bench: Bench = newBench(true);
    let shownMin = 0;
    let tubeSel = 1;
    let pouredAt: number[] = TUBE_KINDS.map(() => 99);
    // Üben
    let task: EsTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const dir = (): Direction => ((DIRECTIONS as readonly string[]).includes(p.dir) ? (p.dir as Direction) : 'ver');
    const stage = () => Math.max(0, Math.min(stageCount(dir()) - 1, Math.round(p.st)));
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const baseWindow = () => timeWindow(p.kat, p.warm);
    const run = (): EqRun => {
      const events: Event[] = [];
      const ew = p.ew as Intervention;
      if (ew !== 'none') events.push({ t: baseWindow(), kind: ew });
      return { n0: { acid: p.s0, alc: p.a0, ester: p.e0, water: p.w0 }, cat: p.kat, warm: p.warm, mark: p.mark && !simple(), events: [...events, ...manual] };
    };
    const recompute = () => {
      const r = run();
      curve = simulate(r, windowEnd, STEPS);
      ghost = simulate({ ...r, cat: !r.cat, events: [] }, windowEnd, STEPS);
    };
    const resetEq = () => {
      manual = [];
      windowEnd = baseWindow() * ((p.ew as Intervention) !== 'none' ? 2 : 1);
      recompute();
      tNow = windowEnd;
      eqPlaying = false;
    };
    const sampleNow = (): Sample => {
      if (!curve.length) recompute();
      const idx = Math.max(0, Math.min(curve.length - 1, Math.round((tNow / windowEnd) * STEPS)));
      return curve[idx]!;
    };
    const intervene = (kind: Event['kind']) => {
      const now = sampleNow();
      manual.push({ t: now.t, kind });
      const end = Math.max(windowEnd, now.t + baseWindow());
      // Zeitfenster verlängern; Stützstellen neu (Zeitpunkt bleibt auf dem Raster)
      windowEnd = end;
      recompute();
      tNow = now.t;
      eqPlaying = true;
      play();
    };

    const rebuildBench = (minutes: number) => {
      bench = newBench(p.heat);
      stepBench(bench, minutes);
      shownMin = minutes;
    };

    function tap(id: string): void {
      if (id.startsWith('st-')) {
        auto.stop();
        ctx.set({ st: Number(id.slice(3)) });
        return;
      } else if (id.startsWith('arr-')) {
        const k = Number(id.slice(4));
        selectedArrow = selectedArrow === k ? null : k;
        const list = arrowList(stages(dir())[stage()]!, p.wrong && !simple(), stage());
        const a = list[k];
        if (a) ctx.announce(a.wrong ? tr('wrongArrow') : a.spec.text[ctx.lang]);
      } else if (id.startsWith('ac-')) {
        ctx.set({ sa: id.slice(3) });
        return;
      } else if (id.startsWith('al-')) {
        ctx.set({ al: id.slice(3) });
        return;
      } else if (id.startsWith('tube-')) tubeSel = Number(id.slice(5));
      else if (id.startsWith('row-')) tubeSel = Number(id.slice(4));
      else if (id.startsWith('opt')) {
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
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const l = ctx.lang;
      let key = '–';
      if (p.mode === 'mech') {
        const s = stages(dir())[stage()]!;
        ctx.readout('info', tr('rdStage', { dir: tr(dir() === 'ver' ? 'dirVer' : 'dirSap'), k: stage() + 1, name: s.name[l] }));
        key = tr('rdIso', { where: tr(isotopeDestination(dir()) === 'ester' ? 'whereEster' : 'whereAlc') });
      } else if (p.mode === 'gleich') {
        const s = sampleNow();
        const r = run();
        ctx.readout('info', tr('rdEq', { e: fmt.num(s.n.ester, 2), y: fmt.num(yieldOf(r.n0, s.n) * 100, 1) }));
        const q = quotient(s.n);
        key = tr('rdQ', { q: Number.isFinite(q) ? fmt.num(q, 2) : '∞' });
      } else if (p.mode === 'ester') {
        const e = ester(p.sa, p.al);
        ctx.readout('info', tr('rdEster', { name: e.iupac[l], m: fmt.num(e.M, 2) }));
        key = tr('rdBp', { bp: e.bp !== null ? `${fmt.num(e.bp, 0)} °C` : '–' });
      } else if (p.mode === 'versuch') {
        const t = bench.tubes[tubeSel]!;
        ctx.readout('info', tr('rdTube', { n: tubeSel + 1, obs: tr(`obs_${observation(t)}`) }));
        key = tr('rdTime', { t: fmt.num(shownMin, 0) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { mech: 'canvasM', gleich: 'canvasG', ester: 'canvasE', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasM';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (changed.has('dir') && source === 'input' && p.st !== 0) {
          ctx.set({ st: 0 });
          return;
        }
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('dir') || changed.has('mode')) auto.stop();
        if (changed.has('st') || changed.has('dir')) {
          selectedArrow = null;
          const sNow = stage();
          fromStage = !fresh && !still() && !changed.has('dir') && Math.abs(sNow - lastStage) === 1 ? lastStage : null;
          progress = !fresh && !still() ? 0 : 1;
          lastStage = sNow;
          if (p.mode === 'mech' && !fresh) ctx.announce(mechanismAnnouncement({ tr, lang: ctx.lang }, dir(), sNow));
          if (progress < 1) play();
        }
        if (changed.has('wrong') || changed.has('gf')) selectedArrow = null;
        if (fresh || ['s0', 'a0', 'e0', 'w0', 'kat', 'warm', 'ew', 'mark', 'lvl'].some((k) => changed.has(k))) resetEq();
        if (fresh || changed.has('heat')) {
          rebuildBench(fresh ? p.vt : shownMin);
          pouredAt = TUBE_KINDS.map(() => 99);
        }
        if (changed.has('vt') && !fresh) {
          if (p.vt < shownMin || still() || p.vt - shownMin > 60) rebuildBench(p.vt);
          else play();
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'mall') auto.stop();
        if (id === 'mall') {
          if (still()) return;
          auto.start();
          if (stage() !== 0) {
            ctx.set({ st: 0 });
            return;
          }
          fromStage = null;
          progress = 0;
          play();
        } else if (id === 'snext') {
          ctx.set({ st: stage() >= stageCount(dir()) - 1 ? 0 : stage() + 1 });
          return;
        } else if (id === 'sprev') {
          ctx.set({ st: Math.max(0, stage() - 1) });
          return;
        } else if (id === 'run') {
          tNow = 0;
          eqPlaying = true;
          if (still()) {
            tNow = windowEnd;
            eqPlaying = false;
          }
          play();
        } else if (id === 'water') intervene('water');
        else if (id === 'distill') intervene('ester');
        else if (id === 'alcohol') intervene('alcohol');
        else if (id === 'heat10') {
          ctx.set({ vt: Math.min(1440, p.vt + 10) });
          return;
        } else if (id === 'pour') {
          const t = bench.tubes[tubeSel]!;
          if (!t.poured) {
            t.poured = true;
            pouredAt[tubeSel] = 0;
            play();
          }
        } else if (id === 'pourall') {
          bench.tubes.forEach((t, i) => {
            if (!t.poured) {
              t.poured = true;
              pouredAt[i] = 0;
            }
          });
          play();
        } else if (id === 'restart') {
          pouredAt = TUBE_KINDS.map(() => 99);
          if (p.vt !== 0) {
            ctx.set({ vt: 0 });
            rebuildBench(0);
            return;
          }
          rebuildBench(0);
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
        if (p.mode === 'mech') {
          progress = Math.min(1, progress + h / STEP_TIME);
          if (auto.next(h, progress, stage() >= stageCount(dir()) - 1)) ctx.set({ st: stage() + 1 });
          busy = progress < 1 || auto.active;
        } else if (p.mode === 'gleich') {
          if (eqPlaying) {
            tNow = Math.min(windowEnd, tNow + (h * baseWindow()) / 8);
            if (tNow >= windowEnd) eqPlaying = false;
          }
          busy = eqPlaying;
        } else if (p.mode === 'versuch') {
          if (shownMin < p.vt) {
            const d = Math.min(p.vt - shownMin, h * Math.max(4, (p.vt - shownMin) * 0.8));
            stepBench(bench, d);
            shownMin += d;
            if (p.vt - shownMin < 1e-6) shownMin = p.vt;
          }
          pouredAt = pouredAt.map((s) => (s < 99 ? s + h : s));
          // Dampf und Bläschen bewegen sich nur, solange etwas passiert
          busy = shownMin < p.vt || pouredAt.some((s) => s < 6);
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        progress = 1;
        if (p.mode === 'versuch') {
          rebuildBench(p.vt);
          pouredAt = TUBE_KINDS.map(() => 99);
        }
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
          case 'mech':
            drawMechanism(v, r, { dir: dir(), stage: stage(), progress: still() ? 1 : progress, from: fromStage, iso: p.iso, resonance: p.gf, wrong: p.wrong, simple: simple(), selectedArrow, time, model: p.darst as FormulaModel });
            break;
          case 'gleich':
            drawEquilibrium(v, r, { run: run(), curve, ghost, now: sampleNow(), window: windowEnd, numbers: numbers(), simple: simple(), playing: eqPlaying });
            break;
          case 'ester':
            drawEsterBuilder(v, r, { acid: p.sa, alcohol: p.al, numbers: numbers(), simple: simple() });
            break;
          case 'versuch':
            drawExperiment(v, r, { bench, selected: tubeSel, numbers: numbers(), simple: simple(), titration: p.tit && !simple(), pouredAt, time });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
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
