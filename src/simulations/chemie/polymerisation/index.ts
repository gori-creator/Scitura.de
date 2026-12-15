import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import type { StructureModel } from './structure';
import {
  bondEnthalpyEstimate,
  CHAIN_STEPS,
  chainRun,
  chainStateAt,
  degreeOfPolymerization,
  INITIATOR_LEVELS,
  meanLength,
  mechanismSteps,
  MONOMER,
  MONOMERS,
  PARTICLES,
  type ChainRun,
  type InitiatorLevel,
  type Localized,
  type MechStep,
  type MonomerId,
  type Tacticity,
} from './model';
import { drawChain } from './scene-chain';
import { drawExperiment, EXP_HOURS, experimentNumbers, probeAt } from './scene-experiment';
import { drawMechanism } from './scene-mechanism';
import { drawMonomer } from './scene-monomer';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PolyTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'monomer' | 'mech' | 'kette' | 'versuch' | 'ueben';

/** Dauer eines Zeitraffers (s) */
const RUN_TIME = 12;
/** Dauer eines Mechanismus-Schritts (s) */
const STEP_TIME = 3.2;
/** Monomere mit Seitengruppe (Taktizität möglich) */
const TACTIC: readonly MonomerId[] = ['propen', 'vinylchlorid', 'styrol', 'mma'];

const monOptions = MONOMERS.map((id) => ({ value: id, label: L(`${MONOMER[id].name.de} → ${MONOMER[id].short}`, `${MONOMER[id].name.en} → ${MONOMER[id].short}`) }));

/** typische molare Masse auf das Raster des Reglers gerundet */
const typicalMass = (id: MonomerId) => Math.round(MONOMER[id].mTypical / 100) * 100;

/**
 * Radikalische Polymerisation auf drei Ebenen: Styrol wird im Wasserbad fest
 * (Stoff), Ketten wachsen und brechen im Teilchenbild ab (Teilchen),
 * Strukturformeln, Mechanismus mit Halbpfeilen, Polymerisationsgrad und
 * Kinetik (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'polymerisation',
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'kette' || v.mode === 'versuch',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  // Fotos (Runde 18): Heizrührer im Versuch, Kunststoffproben (Schlüssel = Monomer); TFE (Pfanne) seit Runde 19 auch als Foto; MMA (rote Rückleuchten-Abdeckung aus Acrylglas) seit Runde 20
  images: {
    heizruehrer: 'heizruehrer.webp',
    ethen: 'kunststoff-peld.webp',
    propen: 'kunststoff-pp.webp',
    vinylchlorid: 'kunststoff-pvc.webp',
    styrol: 'kunststoff-ps.webp',
    tfe: 'kunststoff-ptfe.webp',
    mma: 'kunststoff-pmma.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'monomer', label: L('Monomer und Polymer', 'Monomer and polymer') },
        { value: 'mech', label: L('Mechanismus: Start, Wachstum, Abbruch', 'Mechanism: initiation, propagation, termination') },
        { value: 'kette', label: L('Kettenwachstum im Teilchenbild', 'Chain growth as a particle picture') },
        { value: 'versuch', label: L('Versuch: Styrol wird fest', 'Experiment: styrene becomes solid') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'monomer',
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
    { key: 'mon', type: 'choice', label: L('Monomer', 'Monomer'), options: monOptions, default: 'ethen', visibleIf: (v) => v.mode === 'monomer' || v.mode === 'mech' },
    { key: 'Mp', type: 'number', label: L('Molare Masse des Polymers', 'Molar mass of the polymer'), min: 1000, max: 1000000, step: 100, default: 28000, unit: 'g/mol', visibleIf: (v) => v.mode === 'monomer' },
    {
      key: 'seg',
      type: 'choice',
      label: L('Strukturausschnitt', 'Chain segment'),
      options: [
        { value: '3', label: L('3 Einheiten', '3 units') },
        { value: '4', label: L('4 Einheiten', '4 units') },
      ],
      default: '4',
      visibleIf: (v) => v.mode === 'monomer',
    },
    {
      key: 'tak',
      type: 'choice',
      label: L('Taktizität', 'Tacticity'),
      options: [
        { value: 'aus', label: L('nicht zeigen', 'do not show') },
        { value: 'iso', label: L('isotaktisch', 'isotactic') },
        { value: 'syndio', label: L('syndiotaktisch', 'syndiotactic') },
        { value: 'ata', label: L('ataktisch', 'atactic') },
      ],
      default: 'aus',
      visibleIf: (v) => v.mode === 'monomer' && v.lvl === 'vertieft' && (TACTIC as readonly string[]).includes(String(v.mon)),
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 5, step: 1, default: 1, visibleIf: (v) => v.mode === 'mech' },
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
    {
      key: 'term',
      type: 'choice',
      label: L('Abbruch', 'Termination'),
      options: [
        { value: 'rek', label: L('Rekombination', 'recombination') },
        { value: 'disp', label: L('Disproportionierung', 'disproportionation') },
      ],
      default: 'rek',
      visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft',
    },
    {
      key: 'ini',
      type: 'choice',
      label: L('Initiator', 'Initiator'),
      options: [
        { value: 'wenig', label: L(`wenig (${INITIATOR_LEVELS.wenig} Moleküle)`, `little (${INITIATOR_LEVELS.wenig} molecules)`) },
        { value: 'mittel', label: L(`mittel (${INITIATOR_LEVELS.mittel} Moleküle)`, `medium (${INITIATOR_LEVELS.mittel} molecules)`) },
        { value: 'viel', label: L(`viel (${INITIATOR_LEVELS.viel} Moleküle)`, `a lot (${INITIATOR_LEVELS.viel} molecules)`) },
      ],
      default: 'mittel',
      visibleIf: (v) => v.mode === 'kette',
    },
    { key: 'kt', type: 'number', label: L('Zeitschritt', 'Time step'), min: 0, max: CHAIN_STEPS, step: 1, default: CHAIN_STEPS, visibleIf: (v) => v.mode === 'kette' },
    { key: 'Tv', type: 'number', label: L('Wasserbad', 'Water bath'), min: 60, max: 100, step: 5, default: 90, unit: '°C', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'w', type: 'number', label: L('Initiator (Massenanteil)', 'Initiator (mass fraction)'), min: 0.5, max: 4, step: 0.5, default: 1, unit: '%', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'cmpw', type: 'number', label: L('Vergleich B: Initiator (0 = aus)', 'Comparison B: initiator (0 = off)'), min: 0, max: 4, step: 0.5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: EXP_HOURS, step: 0.1, default: EXP_HOURS, unit: 'h', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'monomer'
      ? L('Wähle ein Monomer: Die Doppelbindung öffnet sich, die Einheiten hängen sich zur Kette. Die molare Masse ergibt den Polymerisationsgrad.', 'Choose a monomer: the double bond opens and the units join to a chain. The molar mass gives the degree of polymerization.')
      : v.mode === 'mech'
        ? L('„Weiter“ zeigt erst die Halbpfeile, dann das Produkt. Die Schritte rechts lassen sich antippen.', '"Next" first shows the fishhook arrows, then the product. Tap the steps on the right.')
        : v.mode === 'kette'
          ? L('Start: Radikale entstehen, Ketten wachsen und brechen ab. Vergleiche wenig und viel Initiator.', 'Start: radicals form, chains grow and stop. Compare little and a lot of initiator.')
          : v.mode === 'versuch'
            ? L('Start: Der Versuch läuft im Zeitraffer. Die Stahlkugel zeigt, wie zäh die Probe ist.', 'Start: the experiment runs in time-lapse. The steel ball shows how viscous the sample is.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'next', label: L('Weiter', 'Next'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'all', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'run', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'kette' || v.mode === 'versuch' },
    { id: 'zero', label: L('Zurück auf 0', 'Back to 0'), visibleIf: (v) => v.mode === 'kette' || v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'ethen', label: L('Ethen wird zu Polyethen', 'Ethene becomes polyethene'), values: { mode: 'monomer', mon: 'ethen', Mp: 28000, seg: '4', tak: 'aus' } },
    { id: 'pvc', label: L('Vinylchlorid wird zu PVC', 'Vinyl chloride becomes PVC'), values: { mode: 'monomer', mon: 'vinylchlorid', Mp: 62500, seg: '4', tak: 'aus' } },
    { id: 'styrol', label: L('Styrol: Strukturausschnitt und Polymerisationsgrad', 'Styrene: chain segment and degree of polymerization'), values: { mode: 'monomer', mon: 'styrol', Mp: 100000, seg: '3', tak: 'aus', lvl: 'vertieft', nums: true } },
    { id: 'taktizitaet', label: L('Taktizität von Polypropen', 'Tacticity of polypropene'), values: { mode: 'monomer', mon: 'propen', Mp: 42000, seg: '4', tak: 'iso', lvl: 'vertieft' } },
    { id: 'start', label: L('Mechanismus: Start mit dem Initiator', 'Mechanism: initiation by the initiator'), values: { mode: 'mech', mon: 'ethen', st: 2, term: 'rek' } },
    { id: 'abbruch', label: L('Mechanismus: Kettenabbruch durch Rekombination', 'Mechanism: termination by recombination'), values: { mode: 'mech', mon: 'ethen', st: 5, term: 'rek' } },
    { id: 'disp', label: L('Mechanismus: Disproportionierung bei Styrol', 'Mechanism: disproportionation with styrene'), values: { mode: 'mech', mon: 'styrol', st: 5, term: 'disp', lvl: 'vertieft' } },
    { id: 'wenig', label: L('Wenig Initiator: lange Ketten', 'Little initiator: long chains'), values: { mode: 'kette', ini: 'wenig', kt: CHAIN_STEPS } },
    { id: 'viel', label: L('Viel Initiator: viele kurze Ketten', 'A lot of initiator: many short chains'), values: { mode: 'kette', ini: 'viel', kt: CHAIN_STEPS } },
    { id: 'versuch', label: L('Versuch: Styrol im Wasserbad', 'Experiment: styrene in a water bath'), values: { mode: 'versuch', Tv: 90, w: 1, cmpw: 0, vt: EXP_HOURS } },
    { id: 'waermer', label: L('Wärmer: schneller, aber kürzere Ketten', 'Warmer: faster, but shorter chains'), values: { mode: 'versuch', Tv: 100, w: 1, cmpw: 0, vt: EXP_HOURS, lvl: 'vertieft', nums: true } },
    { id: 'initiator', label: L('Mehr Initiator: 1 % und 4 % im Vergleich', 'More initiator: 1 % and 4 % compared'), values: { mode: 'versuch', Tv: 80, w: 1, cmpw: 4, vt: EXP_HOURS, lvl: 'vertieft', nums: true } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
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

    // Mechanismus: Phase des aktuellen Schritts (0 → Pfeile → Produkt)
    let phase = 1;
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    // Zeitraffer (Kette und Versuch)
    let running = false;
    let runT = 0;
    // Teilchenbild: Läufe je Initiatormenge zwischenspeichern
    const runs = new Map<InitiatorLevel, ChainRun>();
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

    const mon = (): MonomerId => ((MONOMERS as readonly string[]).includes(p.mon) ? (p.mon as MonomerId) : 'ethen');
    const level = (): InitiatorLevel => (p.ini in INITIATOR_LEVELS ? (p.ini as InitiatorLevel) : 'mittel');
    const tacticity = (): Tacticity | null => (!simple() && TACTIC.includes(mon()) && ['iso', 'syndio', 'ata'].includes(p.tak) ? (p.tak as Tacticity) : null);
    const steps = (): MechStep[] => mechanismSteps(mon(), simple() ? 'rek' : p.term === 'disp' ? 'disp' : 'rek');
    const stepIndex = () => Math.max(0, Math.min(4, Math.round(p.st) - 1));
    const run = (): ChainRun => {
      const l = level();
      let r = runs.get(l);
      if (!r) {
        r = chainRun(l);
        runs.set(l, r);
      }
      return r;
    };
    const chainT = () => (running ? runT : p.kt);
    const expT = () => (running ? runT : p.vt);

    /** Mechanismus-Schritt setzen und animiert zeigen */
    const goStep = (n: number) => {
      const target = Math.max(1, Math.min(5, n));
      phase = still() ? 1 : 0;
      if (target !== p.st) ctx.set({ st: target });
      else {
        updateReadouts();
        ctx.requestRender();
      }
      play();
    };

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (id.startsWith('step')) {
        auto.stop();
        goStep(Number(id.slice(4)) + 1);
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
      if (mode === 'monomer') {
        const m = MONOMER[mon()];
        ctx.readout('info', tr('rdMon', { name: m.short, p: fmt.num(degreeOfPolymerization(mon(), p.Mp), 0), m: fmt.num(p.Mp, 0) }));
        key = tr('rdDH', { h: fmt.num(bondEnthalpyEstimate(), 0) });
      } else if (mode === 'mech') {
        const all = steps();
        const st = all[stepIndex()]!;
        ctx.readout('info', tr('rdMech', { i: stepIndex() + 1, n: all.length, title: st.title[ctx.lang] }));
        key = tr('rdArrows', { a: st.arrows.length });
      } else if (mode === 'kette') {
        const st = chainStateAt(run(), level(), chainT());
        ctx.readout('info', tr('rdChain', { x: fmt.num((st.consumed / PARTICLES) * 100, 0), k: st.dead.length + st.growing.length }));
        key = tr('rdPn', { p: fmt.num(meanLength(st), 1) });
      } else if (mode === 'versuch') {
        const pr = probeAt(p.Tv, p.w, expT());
        ctx.readout('info', tr('rdExp', { t: fmt.num(expT(), 1), x: fmt.num(pr.x * 100, 0) }));
        const n = experimentNumbers(p.Tv, p.w);
        key = tr('rdNu', { p: fmt.num(n.degree, 0), m: fmt.num(Math.round(n.mn / 1000) * 1000, 0) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { monomer: 'canvasM', mech: 'canvasH', kette: 'canvasK', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasM';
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
        // Neues Monomer: typische molare Masse vorschlagen (nur bei Eingabe, nicht aus geteilten Links)
        if (source === 'input' && changed.has('mon') && p.mode === 'monomer') {
          const m = typicalMass(mon());
          if (m !== p.Mp) {
            ctx.set({ Mp: m });
            return;
          }
        }
        if ((source === 'input' && changed.has('st')) || fresh || ['mon', 'term', 'mode'].some((k) => changed.has(k))) auto.stop();
        if (source === 'input' && (changed.has('st') || changed.has('mon') || changed.has('term'))) {
          phase = still() ? 1 : 0;
          play();
        }
        if (fresh) phase = 1;
        if (!fresh && ['ini', 'kt', 'Tv', 'w', 'cmpw', 'vt', 'mode'].some((k) => changed.has(k))) running = false;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'all') auto.stop();
        if (id === 'all') {
          if (still()) return;
          auto.start();
          goStep(1);
          return;
        } else if (id === 'next') {
          if (phase < 1) phase = 1;
          else if (p.st < 5) {
            goStep(p.st + 1);
            return;
          }
        } else if (id === 'prev') {
          phase = 1;
          if (p.st > 1) {
            ctx.set({ st: p.st - 1 });
            return;
          }
        } else if (id === 'run') {
          const end = p.mode === 'kette' ? CHAIN_STEPS : EXP_HOURS;
          running = !still();
          runT = 0;
          if (still()) {
            const key = p.mode === 'kette' ? 'kt' : 'vt';
            if (p[key] !== end) {
              ctx.set({ [key]: end });
              return;
            }
          }
          play();
        } else if (id === 'zero') {
          running = false;
          const key = p.mode === 'kette' ? 'kt' : 'vt';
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
        if (p.mode === 'mech') {
          if (phase < 1) phase = Math.min(1, phase + h / STEP_TIME);
          if (auto.next(h, phase, p.st >= 5)) goStep(p.st + 1);
          busy = phase < 1 || auto.active;
        } else if (p.mode === 'kette' || p.mode === 'versuch') {
          const kette = p.mode === 'kette';
          const end = kette ? CHAIN_STEPS : EXP_HOURS;
          if (running) {
            runT = Math.min(end, runT + (h * end) / RUN_TIME);
            if (runT >= end) {
              running = false;
              const key = kette ? 'kt' : 'vt';
              if (p[key] !== end) ctx.set({ [key]: end });
            }
          }
          // im Versuch bewegt sich die Kugel auch ohne Zeitraffer, solange die Probe nicht fest ist
          busy = running || (!kette && !still() && probeAt(p.Tv, p.w, expT()).state !== 'fest');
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
          case 'monomer':
            drawMonomer(v, r, { id: mon(), mPolymer: p.Mp, units: p.seg === '3' ? 3 : 4, tacticity: tacticity(), numbers: numbers(), simple: simple() });
            break;
          case 'mech':
            drawMechanism(v, r, { steps: steps(), index: stepIndex(), phase, numbers: numbers(), simple: simple(), time, model: p.darst as StructureModel });
            break;
          case 'kette':
            drawChain(v, r, { run: run(), level: level(), t: chainT(), numbers: numbers(), simple: simple() });
            break;
          case 'versuch':
            drawExperiment(v, r, { T: p.Tv, w: p.w, cmp: p.cmpw, t: expT(), numbers: numbers(), simple: simple() });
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
