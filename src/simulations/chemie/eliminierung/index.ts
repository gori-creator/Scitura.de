import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import type { ModelStyle } from './space';
import {
  antiPossible,
  antiTheta,
  checkTask,
  eliminationShare,
  hBrDihedral,
  mainAlkene,
  mainPath,
  makeTask,
  mechanismSteps,
  newExperiment,
  sayShare,
  STEP_COUNT,
  stepExperiment,
  TUBE_COUNT,
  type BackH,
  type CompPath,
  type CompSubstrate,
  type ElTask,
  type ExpState,
  type Localized,
  type Reaction,
  type Reagent,
  type SayBase,
  type SaySubstrate,
} from './model';
import { drawAnti } from './scene-anti';
import { drawCompetition } from './scene-competition';
import { drawExperiment } from './scene-experiment';
import { drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawQuiz } from './scene-quiz';
import { drawSaytzeff } from './scene-saytzeff';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'saytzeff' | 'konkurrenz' | 'anti' | 'versuch' | 'ueben';

/** Dauer eines Mechanismus-Schritts und der Abspaltung (s). */
const STEP_TIME = 3.2;
const ELIM_TIME = 1.6;

/**
 * Eliminierung (E1/E2) auf drei Ebenen: Versuch „Ethen aus Ethanol“ mit
 * Bromwasser-Probe (Stoff), räumliches Modell mit Base am β-H,
 * anti-periplanarer Anordnung und Carbokation (Teilchen), Teilgleichungen,
 * Energieprofile, Skelettformeln und Anteile (Symbol); dazu Saytzeff,
 * Konkurrenz mit der Substitution und 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'eliminierung',
  images: {
    abzug: 'abzug.webp',
    stativ: 'stativ.webp',
    brenner: 'brenner.webp',
    wanne: 'wanne.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'versuch' || v.mode === 'anti',
  layout: { aspect: 1.65, aspectNarrow: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus: E2 und E1', 'Mechanism: E2 and E1') },
        { value: 'saytzeff', label: L('Regel von Saytzeff', 'Zaitsev’s rule') },
        { value: 'versuch', label: L('Versuch: Ethen aus Ethanol', 'Experiment: ethene from ethanol') },
        { value: 'konkurrenz', label: L('Konkurrenz: SN oder E? (erhöhtes Niveau)', 'Competition: SN or E? (advanced)') },
        { value: 'anti', label: L('Anti-periplanar: Newman-Projektion (erhöhtes Niveau)', 'Anti-periplanar: Newman projection (advanced)') },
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
      key: 'r',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'e2', label: L('2-Brompropan + OH⁻ (E2)', '2-bromopropane + OH⁻ (E2)') },
        { value: 'e2b', label: L('Bromethan + OH⁻ (E2)', 'bromoethane + OH⁻ (E2)') },
        { value: 'e1', label: L('2-Methylpropan-2-ol + Säure (E1)', '2-methylpropan-2-ol + acid (E1)') },
      ],
      default: 'e2',
      display: 'menu',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'darst',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'struct', label: L('Strukturformel', 'Structural formula') },
        { value: 'ballstick', label: L('Kugel-Stab', 'Ball-and-stick') },
        { value: 'spacefill', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'ballstick',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    { key: 'pc', type: 'boolean', label: L('Partialladungen δ+/δ−', 'Partial charges δ+/δ−'), default: true, visibleIf: (v) => v.mode === 'mech' },
    { key: 'rot', type: 'number', label: L('Modell drehen', 'Rotate model'), min: -60, max: 60, step: 5, default: 20, unit: '°', visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'sub',
      type: 'choice',
      label: L('Halogenalkan', 'Haloalkane'),
      options: [
        { value: 'bb', label: L('2-Brombutan', '2-bromobutane') },
        { value: 'bmb', label: L('2-Brom-2-methylbutan', '2-bromo-2-methylbutane') },
      ],
      default: 'bb',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'saytzeff',
    },
    {
      key: 'base',
      type: 'choice',
      label: L('Base', 'Base'),
      options: [
        { value: 'small', label: L('Ethanolat (klein)', 'ethoxide (small)') },
        { value: 'bulky', label: L('tert-Butanolat (sperrig)', 'tert-butoxide (bulky)') },
      ],
      default: 'small',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'saytzeff',
    },
    {
      key: 'ks',
      type: 'choice',
      label: L('Substrat', 'Substrate'),
      options: [
        { value: 'prim', label: L('primär', 'primary') },
        { value: 'sek', label: L('sekundär', 'secondary') },
        { value: 'tert', label: L('tertiär', 'tertiary') },
      ],
      default: 'sek',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'konkurrenz',
    },
    {
      key: 'rg',
      type: 'choice',
      label: L('Reagenz', 'Reagent'),
      options: [
        { value: 'aq', label: L('OH⁻ in Wasser', 'OH⁻ in water') },
        { value: 'eth', label: L('KOH in Ethanol', 'KOH in ethanol') },
        { value: 'tbu', label: L('tert-Butanolat', 'tert-butoxide') },
      ],
      default: 'aq',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'konkurrenz',
    },
    { key: 'temp', type: 'number', label: L('Temperatur', 'Temperature'), min: 20, max: 80, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'konkurrenz' },
    { key: 'dih', type: 'number', label: L('Hintere Gruppe drehen (θ)', 'Rotate back group (θ)'), min: 0, max: 355, step: 5, default: 60, unit: '°', visibleIf: (v) => v.mode === 'anti' },
    {
      key: 'hs',
      type: 'choice',
      label: L('β-H-Atom', 'β hydrogen'),
      options: [
        { value: 'a', label: L('Hₐ', 'Hₐ') },
        { value: 'b', label: L('H_b', 'H_b') },
      ],
      default: 'a',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'anti',
    },
    { key: 'vol', type: 'number', label: L('Ethanol', 'Ethanol'), min: 0.5, max: 3, step: 0.5, default: 2, unit: 'mL', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'tempo', type: 'number', label: L('Zeitraffer', 'Time lapse'), min: 1, max: 20, step: 1, default: 5, unit: '×', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'mech' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Gehe mit „Schritt vor“ durch den Mechanismus. Tippe auf das Energieprofil für Erklärungen.', 'Step through the mechanism with “Next step”. Tap the energy profile for explanations.')
      : v.mode === 'saytzeff'
        ? L('Wähle Halogenalkan und Base. Tippe auf ein Alken, um zu sehen, von welchem β-C-Atom das H stammt.', 'Choose haloalkane and base. Tap an alkene to see which β carbon the H comes from.')
        : v.mode === 'konkurrenz'
          ? L('Ändere Substrat, Reagenz und Temperatur. Tippe auf einen Abschnitt des Balkens.', 'Change substrate, reagent and temperature. Tap a section of the bar.')
          : v.mode === 'anti'
            ? L('Drehe die hintere Gruppe, bis H und Br einander gegenüberstehen – dann „Abspalten“.', 'Rotate the back group until H and Br face each other – then “Eliminate”.')
            : v.mode === 'versuch'
              ? L('Brenner an, Gas auffangen, Rohr aus dem Wasser, Brenner aus – dann Bromwasser zugeben.', 'Burner on, collect the gas, tube out of the water, burner off – then add bromine water.')
              : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'prev', label: L('Schritt zurück', 'Previous step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'step', label: L('Schritt vor', 'Next step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'replay', label: L('Schritt abspielen', 'Play this step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'all', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'snap', label: L('Anti stellen', 'Set anti'), visibleIf: (v) => v.mode === 'anti' },
    { id: 'elim', label: L('Abspalten', 'Eliminate'), primary: true, visibleIf: (v) => v.mode === 'anti' },
    { id: 'burner', label: L('Brenner an/aus', 'Burner on/off'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'lift', label: L('Rohr aus dem Wasser / hinein', 'Tube out of / into water'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'test', label: L('Bromwasser zugeben', 'Add bromine water'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'restart', label: L('Neu aufbauen', 'Set up again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'path', label: L('Weg', 'Path'), spoiler: true },
  ],
  presets: [
    { id: 'e2', label: L('E2: 2-Brompropan → Propen', 'E2: 2-bromopropane → propene'), values: { mode: 'mech', r: 'e2', st: 0, pc: true } },
    { id: 'ts', label: L('Übergangszustand bei E2', 'Transition state in E2'), values: { mode: 'mech', r: 'e2', st: 1 } },
    { id: 'ethen', label: L('Bromethan → Ethen', 'Bromoethane → ethene'), values: { mode: 'mech', r: 'e2b', st: 2 } },
    { id: 'e1', label: L('E1: Dehydratisierung von tert-Butanol', 'E1: dehydration of tert-butanol'), values: { mode: 'mech', r: 'e1', st: 0 } },
    { id: 'kation', label: L('Carbokation als Zwischenstufe', 'Carbocation as intermediate'), values: { mode: 'mech', r: 'e1', st: 2 } },
    { id: 'saytzeff', label: L('Saytzeff: 2-Brombutan', 'Zaitsev: 2-bromobutane'), values: { mode: 'saytzeff', sub: 'bb', base: 'small' } },
    { id: 'hofmann', label: L('Sperrige Base: Hofmann-Produkt', 'Bulky base: Hofmann product'), values: { mode: 'saytzeff', sub: 'bmb', base: 'bulky', lvl: 'vertieft' } },
    { id: 'prim', label: L('Primär + OH⁻ in Wasser: Substitution gewinnt', 'Primary + OH⁻ in water: substitution wins'), values: { mode: 'konkurrenz', ks: 'prim', rg: 'aq', temp: 25, lvl: 'vertieft' } },
    { id: 'tert', label: L('Tertiär + KOH in Ethanol, warm: Eliminierung', 'Tertiary + KOH in ethanol, warm: elimination'), values: { mode: 'konkurrenz', ks: 'tert', rg: 'eth', temp: 70, lvl: 'vertieft' } },
    { id: 'anti', label: L('Anti-periplanar: (E)-But-2-en', 'Anti-periplanar: (E)-but-2-ene'), values: { mode: 'anti', dih: 180, hs: 'a', lvl: 'vertieft' } },
    { id: 'syn', label: L('Synperiplanar: keine Reaktion', 'Syn-periplanar: no reaction'), values: { mode: 'anti', dih: 0, hs: 'a', lvl: 'vertieft' } },
    { id: 'versuch', label: L('Versuch: Ethen aus Ethanol', 'Experiment: ethene from ethanol'), values: { mode: 'versuch', vol: 2, tempo: 5 } },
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
    let played = false;
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    let selectedStage: number | null = null;
    // Saytzeff, Konkurrenz
    let sayPick: string | null = null;
    let compPick: CompPath | null = null;
    // Anti
    let elim = 0;
    let elimRunning = false;
    // Versuch
    let exp: ExpState = newExperiment(2);
    let history: [number, number, number][] = [];
    let expRunning = false;
    let testedAt: (number | null)[] = new Array<number | null>(TUBE_COUNT).fill(null);
    let tubeSel = 0;
    // Üben
    let task: ElTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const reaction = () => p.r as Reaction;
    const still = () => prefersReducedMotion();

    const collected = () => {
      const air = exp.tubes.reduce((s, t) => s + t.air, 0);
      const eth = exp.tubes.reduce((s, t) => s + t.ethene, 0);
      return [air, eth] as const;
    };
    const resetExp = () => {
      exp = newExperiment(p.vol);
      history = [[0, 0, 0]];
      expRunning = false;
      testedAt = new Array<number | null>(TUBE_COUNT).fill(null);
    };
    resetExp();

    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const stepTo = (n: number) => ctx.set({ st: Math.max(0, Math.min(STEP_COUNT - 1, n)) });

    const setBurner = (on: boolean) => {
      exp.burner = on;
      if (on) {
        expRunning = true;
        ctx.clock.play();
      }
    };
    const runTest = () => {
      exp.tubes.forEach((t, i) => {
        if (testedAt[i] === null && t.air + t.ethene > 0.4) testedAt[i] = time;
      });
      play();
    };

    function tap(id: string): void {
      if (id.startsWith('st')) {
        auto.stop();
        stepTo(Number(id.slice(2)));
      } else if (id.startsWith('pf-')) {
        const i = Number(id.slice(3));
        selectedStage = selectedStage === i ? null : i;
      } else if (id.startsWith('sub-')) ctx.set({ sub: id.slice(4) as SaySubstrate });
      else if (id.startsWith('base-')) ctx.set({ base: id.slice(5) as SayBase });
      else if (id.startsWith('alk-')) {
        const a = id.slice(4);
        sayPick = sayPick === a ? null : a;
      } else if (id.startsWith('cp-')) {
        const c = id.slice(3) as CompPath;
        compPick = compPick === c ? null : c;
      } else if (id === 'h-a' || id === 'h-b') ctx.set({ hs: id.slice(2) as BackH });
      else if (id === 'burner') setBurner(!exp.burner);
      else if (id === 'lift') exp.lifted = !exp.lifted;
      else if (id.startsWith('tube-')) tubeSel = Number(id.slice(5));
      else if (id.startsWith('row-')) tubeSel = Number(id.slice(4));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
      let path = '–';
      if (p.mode === 'mech') {
        const st = mechanismSteps(reaction())[p.st]!;
        ctx.readout('info', tr('rdMech', { t: st.title[l] }));
        path = reaction() === 'e1' ? 'E1' : 'E2';
      } else if (p.mode === 'saytzeff') {
        const a = mainAlkene(p.sub as SaySubstrate, p.base as SayBase);
        ctx.readout('info', tr('rdSay', { a: a.name[l], p: fmt.num(sayShare(p.sub as SaySubstrate, p.base as SayBase, a.id), 0) }));
        path = 'E2';
      } else if (p.mode === 'konkurrenz') {
        const m = mainPath(p.ks as CompSubstrate, p.rg as Reagent, p.temp);
        ctx.readout('info', tr('rdComp', { p: m, s: fmt.num(eliminationShare(p.ks as CompSubstrate, p.rg as Reagent, p.temp) * 100, 0) }));
        path = m;
      } else if (p.mode === 'anti') {
        const ok = antiPossible(p.dih, p.hs as BackH);
        ctx.readout('info', tr('rdAnti', { d: fmt.num(hBrDihedral(p.dih, p.hs as BackH), 0), r: tr(ok ? 'possible' : 'impossible') }));
        path = 'E2';
      } else if (p.mode === 'versuch') {
        const full = exp.tubes.filter((t) => t.air + t.ethene >= 19.9).length;
        ctx.readout('info', tr('rdExp', { t: fmt.num(exp.t, 0), T: fmt.num(Math.round(exp.T / 10) * 10, 0), n: full, m: TUBE_COUNT }));
        path = 'E';
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('path', path);
    };

    const canvasLabel = () => {
      const key = { mech: 'canvasM', saytzeff: 'canvasS', konkurrenz: 'canvasC', anti: 'canvasA', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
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
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('r') || changed.has('mode')) auto.stop();
        if (fresh || changed.has('st') || changed.has('r') || changed.has('mode')) {
          selectedStage = null;
          played = !fresh && changed.has('st') && !still();
          progress = played ? 0 : 1;
          if (p.mode === 'mech' && !fresh) ctx.announce(mechanismAnnouncement(ctx.lang, reaction(), p.st));
        }
        if (changed.has('sub') || changed.has('base')) sayPick = null;
        if (['ks', 'rg', 'temp'].some((k) => changed.has(k))) compPick = null;
        if (changed.has('dih') || changed.has('hs')) {
          elim = 0;
          elimRunning = false;
        }
        if (fresh || changed.has('vol')) resetExp();
        if (!still() && ((p.mode === 'mech' && progress < 1) || (p.mode === 'versuch' && expRunning))) ctx.clock.play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'all') auto.stop();
        if (id === 'all') {
          if (still()) return;
          auto.start();
          if (p.st !== 0) {
            stepTo(0);
            return;
          }
          played = true;
          progress = 0;
          play();
        } else if (id === 'step') {
          stepTo(p.st + 1 > STEP_COUNT - 1 ? 0 : p.st + 1);
          return;
        } else if (id === 'prev') {
          stepTo(p.st - 1);
          return;
        } else if (id === 'replay') {
          played = !still();
          progress = played ? 0 : 1;
          play();
        } else if (id === 'snap') {
          ctx.set({ dih: antiTheta(p.hs as BackH) });
          return;
        } else if (id === 'elim') {
          if (antiPossible(p.dih, p.hs as BackH)) {
            elim = still() ? 1 : 0;
            elimRunning = !still();
            play();
          }
        } else if (id === 'burner') setBurner(!exp.burner);
        else if (id === 'lift') exp.lifted = !exp.lifted;
        else if (id === 'test') runTest();
        else if (id === 'restart') resetExp();
        else if (id === 'check') runCheck();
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
          if (auto.next(h, progress, p.st >= STEP_COUNT - 1)) stepTo(p.st + 1);
          busy = progress < 1 || auto.active;
        } else if (p.mode === 'anti') {
          if (elimRunning) {
            elim = Math.min(1, elim + h / ELIM_TIME);
            if (elim >= 1) elimRunning = false;
          }
          busy = elimRunning;
        } else if (p.mode === 'versuch') {
          if (expRunning) {
            // feine Teilschritte für die Gasbilanz
            const total = h * p.tempo;
            const n = Math.max(1, Math.ceil(total / 0.05));
            for (let i = 0; i < n; i++) stepExperiment(exp, total / n);
            const [air, eth] = collected();
            const last = history[history.length - 1]!;
            if (exp.t - last[0] >= 0.5) history.push([exp.t, air, eth]);
            // ruhig, wenn kalt, Brenner aus und nichts mehr passiert
            if (!exp.burner && exp.T < 30) expRunning = false;
            if (exp.suckBack) expRunning = false;
            if (exp.t > 900) expRunning = false;
          }
          const testing = testedAt.some((t) => t !== null && time - t < 2.2);
          busy = expRunning || testing;
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        progress = 1;
        played = false;
        elim = 0;
        elimRunning = false;
        if (p.mode === 'versuch') resetExp();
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
            drawMechanism(v, r, { reaction: reaction(), step: p.st, partial: p.pc, numbers: numbers(), simple: simple(), progress: still() ? 1 : progress, played: played && !still(), selected: selectedStage, yaw: p.rot, time, style: p.darst as ModelStyle });
            break;
          case 'saytzeff':
            drawSaytzeff(v, r, { substrate: p.sub as SaySubstrate, base: p.base as SayBase, numbers: numbers(), simple: simple(), selected: sayPick });
            break;
          case 'konkurrenz':
            drawCompetition(v, r, { substrate: p.ks as CompSubstrate, reagent: p.rg as Reagent, temp: p.temp, numbers: numbers(), selected: compPick });
            break;
          case 'anti':
            drawAnti(v, r, { theta: p.dih, h: p.hs as BackH, numbers: numbers(), elim: still() && elim > 0 ? 1 : elim });
            break;
          case 'versuch':
            drawExperiment(v, r, { exp, history, selected: tubeSel, running: expRunning, numbers: numbers(), now: time, testedAt });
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

