import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  equilibriumDegree,
  meanDegree,
  NYLON,
  nylonMax,
  nylonYield,
  POLYMER,
  POLYMERS,
  repeatUnits,
  STEP_STEPS,
  stepRun,
  stepStateAt,
  SYSTEMS,
  type Localized,
  type PolymerId,
  type StepRun,
  type SystemId,
} from './model';
import { drawBlocks } from './scene-blocks';
import { drawEquilibrium, WATER_LEVELS } from './scene-equilibrium';
import { drawExperiment } from './scene-experiment';
import { drawQuiz } from './scene-quiz';
import { drawStep } from './scene-step';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PolyTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'bausteine' | 'stufen' | 'gleichgewicht' | 'versuch' | 'ueben';

/** Dauer eines Zeitraffers (s) */
const RUN_TIME = 12;
/** Dauer der Verknüpfungs-Animation (s) */
const LINK_TIME = 2.4;
/** Mengenverhältnisse A : B */
const RATIOS = ['1', '0.95', '0.9', '0.8'] as const;

const polOptions = POLYMERS.map((id) => ({ value: id, label: L(`${POLYMER[id].short}: ${POLYMER[id].monomers.map((m) => m.name.de).join(' + ')}`, `${POLYMER[id].short}: ${POLYMER[id].monomers.map((m) => m.name.en).join(' + ')}`) }));

/** typische molare Masse auf das Raster des Reglers gerundet */
const typicalMass = (id: PolymerId) => Math.round(POLYMER[id].mTypical / 500) * 500;

/**
 * Polykondensation und Polyaddition auf drei Ebenen: Nylon wird als Faden aus
 * der Grenzfläche gezogen (Stoff), Monomere verknüpfen sich im Teilchenbild
 * schrittweise (Teilchen), Strukturformeln mit funktionellen Gruppen,
 * Carothers-Gleichung und Gleichgewicht mit Wasserentzug (Symbol); dazu 12
 * Aufgaben.
 */
export default defineSimulation({
  id: 'polykondensation',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  // Fotos der Gegenstände in der Karte „Kunststoff“ (Schlüssel = Gegenstand des Polymers): PET-Flasche (Runde 18), Strumpf (PA 6,6), Zahnrad (PA 6), Becher (PLA), Schaumstoff (PU)
  images: {
    flasche: 'kunststoff-pet.webp',
    seil: 'kunststoff-pa66.webp',
    zahnrad: 'kunststoff-pa6.webp',
    becher: 'kunststoff-pla.webp',
    schaum: 'kunststoff-pu.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bausteine', label: L('Bausteine und Verknüpfung', 'Building blocks and linkage') },
        { value: 'stufen', label: L('Stufenwachstum im Teilchenbild', 'Step growth as a particle picture') },
        { value: 'gleichgewicht', label: L('Gleichgewicht: Wasser entfernen', 'Equilibrium: removing water') },
        { value: 'versuch', label: L('Versuch: Nylonseiltrick', 'Experiment: nylon rope trick') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'bausteine',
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
    { key: 'pol', type: 'choice', label: L('Kunststoff', 'Plastic'), options: polOptions, default: 'pet', visibleIf: (v) => v.mode === 'bausteine' },
    { key: 'Mp', type: 'number', label: L('Molare Masse des Polymers', 'Molar mass of the polymer'), min: 1000, max: 200000, step: 500, default: 25000, unit: 'g/mol', visibleIf: (v) => v.mode === 'bausteine' && v.lvl === 'vertieft' },
    {
      key: 'r',
      type: 'choice',
      label: L('Mengenverhältnis A : B', 'Ratio A : B'),
      options: [
        { value: '1', label: L('1 : 1 (genau gleich)', '1 : 1 (exactly equal)') },
        { value: '0.95', label: L('0,95 : 1', '0.95 : 1') },
        { value: '0.9', label: L('0,9 : 1', '0.9 : 1') },
        { value: '0.8', label: L('0,8 : 1', '0.8 : 1') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'stufen' && v.lvl === 'vertieft',
    },
    { key: 'st', type: 'number', label: L('Zeitschritt', 'Time step'), min: 0, max: STEP_STEPS, step: 1, default: STEP_STEPS, visibleIf: (v) => v.mode === 'stufen' },
    {
      key: 'sys',
      type: 'choice',
      label: L('Kunststoff', 'Plastic'),
      options: [
        { value: 'ester', label: L('Polyester (PET), K ≈ 4', 'polyester (PET), K ≈ 4') },
        { value: 'amid', label: L('Polyamid (PA 6,6), K ≈ 300', 'polyamide (PA 6,6), K ≈ 300') },
      ],
      default: 'ester',
      visibleIf: (v) => v.mode === 'gleichgewicht',
    },
    {
      key: 'rw',
      type: 'choice',
      label: L('Wasser im Kolben', 'Water left in the flask'),
      options: [
        { value: '1', label: L('alles (Kolben geschlossen)', 'all (flask closed)') },
        { value: '0.1', label: L('10 % (Wasserabscheider)', '10 % (water trap)') },
        { value: '0.01', label: L('1 % (heiß, Stickstoffstrom)', '1 % (hot, nitrogen stream)') },
        { value: '0.001', label: L('0,1 % (Vakuum)', '0.1 % (vacuum)') },
        { value: '0.0001', label: L('0,01 % (Hochvakuum)', '0.01 % (high vacuum)') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'gleichgewicht',
    },
    { key: 'mg', type: 'number', label: L('Adipinsäuredichlorid', 'Adipoyl dichloride'), min: 0.25, max: 1, step: 0.25, default: 0.5, unit: 'g', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'naoh', type: 'boolean', label: L('Natronlauge in der Wasserphase', 'Sodium hydroxide in the water phase'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'pull', type: 'boolean', label: L('Faden herausziehen', 'Pull out the thread'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: NYLON.duration, step: 5, default: NYLON.duration, unit: 's', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bausteine'
      ? L('Wähle einen Kunststoff. „Verknüpfen“ zeigt, welche Gruppen reagieren und was abgespalten wird.', 'Choose a plastic. "Link" shows which groups react and what is split off.')
      : v.mode === 'stufen'
        ? L('Start: Die Monomere verknüpfen sich Schritt für Schritt. Achte darauf, wann die erste lange Kette entsteht.', 'Start: the monomers link step by step. Watch when the first long chain appears.')
        : v.mode === 'gleichgewicht'
          ? L('Stelle ein, wie viel Wasser im Kolben bleibt, und vergleiche die Kettenlänge.', 'Set how much water stays in the flask and compare the chain length.')
          : v.mode === 'versuch'
            ? L('Start: Der Faden wird im Zeitraffer aus der Grenzfläche gezogen.', 'Start: the thread is pulled out of the interface in time-lapse.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'link', label: L('Verknüpfen', 'Link'), primary: true, visibleIf: (v) => v.mode === 'bausteine' },
    { id: 'run', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'stufen' || v.mode === 'versuch' },
    { id: 'zero', label: L('Zurück auf 0', 'Back to 0'), visibleIf: (v) => v.mode === 'stufen' || v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'pet', label: L('PET: Terephthalsäure und Ethandiol', 'PET: terephthalic acid and ethane-1,2-diol'), values: { mode: 'bausteine', pol: 'pet', Mp: 25000 } },
    { id: 'pa66', label: L('Polyamid 6,6: Adipinsäure und Hexamethylendiamin', 'Polyamide 6,6: adipic acid and hexamethylenediamine'), values: { mode: 'bausteine', pol: 'pa66', Mp: 20000, lvl: 'vertieft', nums: true } },
    { id: 'pla', label: L('Polymilchsäure: ein Monomer mit zwei Gruppen', 'Polylactic acid: one monomer with two groups'), values: { mode: 'bausteine', pol: 'pla', Mp: 50000 } },
    { id: 'pu', label: L('Polyurethan: Polyaddition ohne Nebenprodukt', 'Polyurethane: polyaddition without a by-product'), values: { mode: 'bausteine', pol: 'pu', Mp: 40000 } },
    { id: 'stufen', label: L('Stufenwachstum: erst kurze Stücke', 'Step growth: short pieces first'), values: { mode: 'stufen', r: '1', st: 100 } },
    { id: 'ueberschuss', label: L('Überschuss eines Monomers begrenzt die Kettenlänge', 'An excess of one monomer limits the chain length'), values: { mode: 'stufen', r: '0.9', st: STEP_STEPS, lvl: 'vertieft', nums: true } },
    { id: 'geschlossen', label: L('Geschlossener Kolben: nur kurze Ketten', 'Closed flask: only short chains'), values: { mode: 'gleichgewicht', sys: 'ester', rw: '1' } },
    { id: 'vakuum', label: L('Wasser entfernen: lange Ketten', 'Removing water: long chains'), values: { mode: 'gleichgewicht', sys: 'ester', rw: '0.0001', lvl: 'vertieft', nums: true } },
    { id: 'nylon', label: L('Nylonseiltrick', 'Nylon rope trick'), values: { mode: 'versuch', mg: 0.5, naoh: true, pull: true, vt: NYLON.duration } },
    { id: 'ohnenaoh', label: L('Ohne Natronlauge', 'Without sodium hydroxide'), values: { mode: 'versuch', mg: 0.5, naoh: false, pull: true, vt: NYLON.duration, lvl: 'vertieft', nums: true } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasB'));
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

    // Bausteine: Phase der Verknüpfung (0 Edukte → 1 Produkt)
    let phase = 1;
    // Zeitraffer (Stufen und Versuch)
    let running = false;
    let runT = 0;
    // Teilchenbild: Läufe je Mengenverhältnis zwischenspeichern
    const runs = new Map<number, StepRun>();
    // Üben
    let task: PolyTask = makeTask(1);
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

    const pol = (): PolymerId => ((POLYMERS as readonly string[]).includes(p.pol) ? (p.pol as PolymerId) : 'pet');
    const ratio = (): number => (simple() ? 1 : (RATIOS as readonly string[]).includes(p.r) ? Number(p.r) : 1);
    const system = (): SystemId => (p.sys === 'amid' ? 'amid' : 'ester');
    const rest = (): number => ((WATER_LEVELS as readonly number[]).includes(Number(p.rw)) ? Number(p.rw) : 1);
    const run = (): StepRun => {
      const r = ratio();
      let res = runs.get(r);
      if (!res) {
        res = stepRun(r);
        runs.set(r, res);
      }
      return res;
    };
    const stepT = () => (running ? runT : p.st);
    const expT = () => (running ? runT : p.vt);
    const timeKey = () => (p.mode === 'stufen' ? 'st' : 'vt');
    const timeEnd = () => (p.mode === 'stufen' ? STEP_STEPS : NYLON.duration);

    /** Verknüpfung von vorn zeigen */
    const replay = () => {
      phase = still() ? 1 : 0;
      play();
    };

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
      if (mode === 'bausteine') {
        const info = POLYMER[pol()];
        ctx.readout('info', tr('rdBlocks', { name: info.short, n: fmt.num(repeatUnits(pol(), p.Mp), 0), m: fmt.num(p.Mp, 0) }));
        key = tr('rdBy', { b: info.water ? `${info.water === 1 ? '' : `${info.water} `}H₂O` : ctx.t('none') });
      } else if (mode === 'stufen') {
        const st = stepStateAt(run(), stepT());
        ctx.readout('info', tr('rdStep', { p: fmt.num(st.p * 100, 0), k: st.sizes.length }));
        key = tr('rdXn', { x: fmt.num(meanDegree(st), 1) });
      } else if (mode === 'gleichgewicht') {
        const w = rest();
        ctx.readout('info', tr('rdEq', { w: fmt.num(w * 100, w >= 0.01 ? 0 : w >= 0.001 ? 1 : 2) }));
        const xn = equilibriumDegree(SYSTEMS[system()], w);
        key = tr('rdXn', { x: fmt.num(xn, xn < 10 ? 1 : 0) });
      } else if (mode === 'versuch') {
        const m = nylonMax(p.mg);
        ctx.readout('info', tr('rdNylon', { t: fmt.num(expT(), 0), m: fmt.fixed(m * nylonYield(expT(), p.pull, p.naoh), 2) }));
        key = tr('rdMax', { m: fmt.fixed(m, 2) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { bausteine: 'canvasB', stufen: 'canvasS', gleichgewicht: 'canvasG', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasB';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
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
        // Neuer Kunststoff: typische molare Masse vorschlagen (nur bei Eingabe, nicht aus geteilten Links)
        if (source === 'input' && changed.has('pol') && p.mode === 'bausteine') {
          const m = typicalMass(pol());
          if (m !== p.Mp) {
            ctx.set({ Mp: m });
            return;
          }
        }
        if (source === 'input' && changed.has('pol')) replay();
        if (fresh) phase = 1;
        if (!fresh && ['r', 'st', 'mg', 'naoh', 'pull', 'vt', 'mode', 'lvl'].some((k) => changed.has(k))) running = false;
        // Gleichgewicht: Bläschen bewegen sich, solange Wasser entweicht
        if (p.mode === 'gleichgewicht') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'link') replay();
        else if (id === 'run') {
          const end = timeEnd();
          running = !still();
          runT = 0;
          if (still()) {
            const key = timeKey();
            if (p[key] !== end) {
              ctx.set({ [key]: end });
              return;
            }
          }
          play();
        } else if (id === 'zero') {
          running = false;
          const key = timeKey();
          if (p[key] !== 0) {
            ctx.set({ [key]: 0 });
            return;
          }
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
        if (p.mode === 'bausteine') {
          if (phase < 1) phase = Math.min(1, phase + h / LINK_TIME);
          busy = phase < 1;
        } else if (p.mode === 'stufen' || p.mode === 'versuch') {
          const end = timeEnd();
          if (running) {
            runT = Math.min(end, runT + (h * end) / RUN_TIME);
            if (runT >= end) {
              running = false;
              const key = timeKey();
              if (p[key] !== end) ctx.set({ [key]: end });
            }
          }
          busy = running;
        } else if (p.mode === 'gleichgewicht') busy = !still();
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
          case 'bausteine':
            drawBlocks(v, r, { id: pol(), phase, mPolymer: p.Mp, numbers: numbers(), simple: simple() });
            break;
          case 'stufen':
            drawStep(v, r, { run: run(), r: ratio(), t: stepT(), numbers: numbers(), simple: simple() });
            break;
          case 'gleichgewicht':
            drawEquilibrium(v, r, { system: system(), w: rest(), numbers: numbers(), simple: simple() });
            break;
          case 'versuch':
            drawExperiment(v, r, { g: p.mg, naoh: p.naoh, pull: p.pull, t: expT(), numbers: numbers(), simple: simple() });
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
