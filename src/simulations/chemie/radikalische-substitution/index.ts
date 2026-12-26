import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { MechAutoplay, type MoleculeStyle, readAtomColors } from '../../../sim-core/chem';
import type { Localized } from './model';
import { type View } from './common';
import {
  chainAdvance,
  chainEnergetics,
  chainInitial,
  chainLength,
  checkTask,
  KIN,
  makeTask,
  productName,
  productShares,
  STEPS,
  substitutionDistribution,
  type ChainState,
  type Halogen,
  type RsTask,
} from './model';
import { Reactor } from './reactor';
import { drawChain } from './scene-chain';
import { drawEnergy } from './scene-energy';
import { drawExperiment } from './scene-experiment';
import { drawMechanism, mechanismAnnouncement } from './scene-mechanism';
import { drawMulti } from './scene-multi';
import { drawQuiz } from './scene-quiz';
import { drawSelectivity } from './scene-selectivity';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'mech' | 'kette' | 'energie' | 'selekt' | 'mehrfach' | 'versuch' | 'ueben';

/** Dauer des Lichtblitzes in s. */
const FLASH = 1.5;
/** Dauer eines Mechanismus-Schritts in s */
const STEP_TIME = 3.2;
/** Versuch „erst Halogen belichten“: Licht bis 3 s, Methan bei 3,5 s. */
const PRE_LIGHT = 3;
const PRE_ADD = 3.5;
/** Zeitfenster des Konzentrations-Zeit-Diagramms in s. */
const WINDOW = 60;

/**
 * Radikalische Substitution: Halogenierung von Alkanen als Kettenreaktion
 * auf drei Ebenen – Versuch (Heptan + Brom im Licht und im Dunkeln),
 * Teilchen im Gasraum und Mechanismus mit Halbpfeilen, Energetik aus
 * Bindungsenthalpien, Grenzwellenlängen, Regioselektivität und
 * Mehrfachsubstitution; dazu 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'radikalische-substitution',
  images: {
    abzug: 'abzug.webp',
    stativ: 'stativ.webp',
    lampe: 'lampe.webp',
    alufolie: 'alufolie.webp',
    loesemittel: 'loesemittel.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mech' || v.mode === 'kette' || v.mode === 'versuch',
  layout: { aspect: 1.65, aspectNarrow: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mech', label: L('Mechanismus: Schritt für Schritt', 'Mechanism: step by step') },
        { value: 'kette', label: L('Kettenreaktion: Teilchen und Licht', 'Chain reaction: particles and light') },
        { value: 'versuch', label: L('Versuch: Heptan und Brom', 'Experiment: heptane and bromine') },
        { value: 'energie', label: L('Energetik und Licht', 'Energetics and light') },
        { value: 'selekt', label: L('Selektivität (erhöhtes Niveau)', 'Selectivity (advanced)') },
        { value: 'mehrfach', label: L('Mehrfachsubstitution', 'Multiple substitution') },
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
      key: 'x',
      type: 'choice',
      label: L('Halogen', 'Halogen'),
      options: [
        { value: 'F', label: L('F₂', 'F₂') },
        { value: 'Cl', label: L('Cl₂', 'Cl₂') },
        { value: 'Br', label: L('Br₂', 'Br₂') },
        { value: 'I', label: L('I₂', 'I₂') },
      ],
      default: 'Cl',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech' || v.mode === 'kette' || v.mode === 'energie' || v.mode === 'selekt',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 6, step: 1, default: 0, visibleIf: (v) => v.mode === 'mech' },
    {
      key: 'weg',
      type: 'choice',
      label: L('Weg', 'Path'),
      options: [
        { value: 'a', label: L('A: H-Abstraktion', 'A: H abstraction') },
        { value: 'b', label: L('B: direkter Austausch', 'B: direct exchange') },
      ],
      default: 'a',
      display: 'buttons',
      visibleIf: (v) => (v.mode === 'mech' && v.lvl === 'vertieft') || (v.mode === 'energie' && v.el === 'kette'),
    },
    { key: 'het', type: 'boolean', label: L('Vergleich mit Heterolyse', 'Compare with heterolysis'), default: false, visibleIf: (v) => v.mode === 'mech' && v.lvl === 'vertieft' },
    {
      key: 'darst',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'lewis', label: L('Strukturformel', 'Structural formula') },
        { value: 'ballstick', label: L('Kugel-Stab', 'Ball-and-stick') },
        { value: 'spacefill', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'lewis',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'mech',
    },
    {
      key: 'licht',
      type: 'choice',
      label: L('Lampe', 'Lamp'),
      options: [
        { value: 'an', label: L('an', 'on') },
        { value: 'aus', label: L('aus', 'off') },
        { value: 'blitz', label: L('Blitz', 'flash') },
      ],
      default: 'an',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'kette' || v.mode === 'versuch',
    },
    { key: 'I', type: 'number', label: L('Lichtstärke', 'Light intensity'), min: 0.2, max: 1, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'kette' || v.mode === 'versuch' },
    {
      key: 'v',
      type: 'number',
      label: L('Stoffmengenverhältnis Halogen : Methan', 'Amount ratio halogen : methane'),
      min: 0.25,
      max: 4,
      step: 0.05,
      default: 1,
      visibleIf: (v) => v.mode === 'kette' || v.mode === 'mehrfach',
    },
    {
      key: 'ex',
      type: 'choice',
      label: L('Ansatz', 'Set-up'),
      options: [
        { value: 'mix', label: L('Gemisch belichten', 'irradiate the mixture') },
        { value: 'ch4', label: L('nur Methan belichten', 'irradiate methane only') },
        { value: 'pre', label: L('erst Halogen belichten, dann im Dunkeln Methan zugeben', 'irradiate halogen first, then add methane in the dark') },
      ],
      default: 'mix',
      display: 'menu',
      visibleIf: (v) => v.mode === 'kette',
    },
    { key: 'multi', type: 'boolean', label: L('Mehrfachsubstitution', 'Multiple substitution'), default: true, visibleIf: (v) => v.mode === 'kette' },
    {
      key: 'el',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'kette', label: L('Kettenschritte', 'propagation steps') },
        { value: 'licht', label: L('Welche Bindung spaltet das Licht?', 'Which bond does light split?') },
      ],
      default: 'kette',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'nm', type: 'number', label: L('Wellenlänge der Lampe', 'Wavelength of the lamp'), min: 200, max: 800, step: 5, default: 450, unit: 'nm', visibleIf: (v) => v.mode === 'energie' && v.el === 'licht' },
    {
      key: 'alk',
      type: 'choice',
      label: L('Alkan', 'Alkane'),
      options: [
        { value: 'propane', label: L('Propan', 'propane') },
        { value: 'isobutane', label: L('2-Methylpropan', '2-methylpropane') },
      ],
      default: 'propane',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'selekt',
    },
    { key: 'T', type: 'number', label: L('Temperatur (Modell)', 'Temperature (model)'), min: 25, max: 400, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'selekt' },
    { key: 'sg', type: 'number', label: L('Deine Schätzung: Anteil Hauptprodukt', 'Your estimate: share of main product'), min: 0, max: 100, step: 1, default: 50, unit: '%', visibleIf: (v) => v.mode === 'selekt' },
    { key: 'sr', type: 'boolean', label: L('Auflösung zeigen', 'Show solution'), default: false, visibleIf: (v) => v.mode === 'selekt' },
    { key: 'u', type: 'number', label: L('Umsatz des Halogens', 'Conversion of the halogen'), min: 0, max: 100, step: 1, default: 100, unit: '%', visibleIf: (v) => v.mode === 'mehrfach' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numerical values'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number or value'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mech'
      ? L('Tippe auf einen Schritt oder nutze „Schritt vor“. Halbpfeile zeigen, wohin einzelne Elektronen wandern.', 'Tap a step or use “Next step”. Half-headed arrows show where single electrons move.')
      : v.mode === 'kette'
        ? L('Schalte die Lampe an, aus oder gib einen Blitz. Zähle Lichtquanten und Produkte: Ein Lichtquant startet viele Kettenschritte.', 'Switch the lamp on, off or give a flash. Count light quanta and products: one quantum starts many chain steps.')
        : v.mode === 'versuch'
          ? L('Links fällt Licht auf das Glas, rechts steckt es in Alufolie. Was passiert mit der Farbe und dem Indikatorpapier?', 'On the left light falls on the tube, on the right it is wrapped in foil. What happens to the colour and the indicator paper?')
          : v.mode === 'energie'
            ? L('Vergleiche die Halogene: Welcher Kettenschritt kostet Energie? Im zweiten Teil: Welche Bindung kann das Licht spalten?', 'Compare the halogens: which propagation step costs energy? In the second part: which bond can the light split?')
            : v.mode === 'selekt'
              ? L('Schätze zuerst den Anteil des Hauptprodukts mit dem Regler, dann „Auflösung zeigen“.', 'First estimate the share of the main product with the slider, then “Show solution”.')
              : v.mode === 'mehrfach'
                ? L('Mehr Halogen und mehr Umsatz → mehr Mehrfachsubstitution. Mit Methan-Überschuss entsteht vor allem Chlormethan.', 'More halogen and more conversion → more multiple substitution. With excess methane mainly chloromethane forms.')
                : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'prev', label: L('Schritt zurück', 'Previous step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'step', label: L('Schritt vor', 'Next step'), visibleIf: (v) => v.mode === 'mech' },
    { id: 'all', label: L('Alles abspielen', 'Play all'), primary: true, visibleIf: (v) => v.mode === 'mech' },
    { id: 'flash', label: L('Lichtblitz', 'Light flash'), primary: true, visibleIf: (v) => v.mode === 'kette' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'kette' || v.mode === 'versuch' },
    { id: 'reveal', label: L('Auflösen', 'Reveal'), primary: true, visibleIf: (v) => v.mode === 'selekt' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'dH', label: L('Reaktionsenthalpie', 'Reaction enthalpy'), spoiler: true },
    { key: 'len', label: L('Kettenlänge', 'Chain length') },
    { key: 'share', label: L('Hauptprodukt', 'Main product'), spoiler: true },
  ],
  presets: [
    { id: 'licht', label: L('Chlorierung von Methan im Licht', 'Chlorination of methane in light'), values: { mode: 'kette', x: 'Cl', licht: 'an', I: 1, v: 1, ex: 'mix', multi: true } },
    { id: 'dunkel', label: L('Im Dunkeln: keine Reaktion', 'In the dark: no reaction'), values: { mode: 'kette', x: 'Cl', licht: 'aus', v: 1, ex: 'mix' } },
    { id: 'blitz', label: L('Kurzer Lichtblitz: Kette läuft nach', 'Short flash: the chain runs on'), values: { mode: 'kette', x: 'Cl', licht: 'blitz', v: 1, ex: 'mix' } },
    { id: 'methan', label: L('Methan im Überschuss: fast nur CH₃Cl', 'Excess methane: almost only CH₃Cl'), values: { mode: 'mehrfach', v: 0.25, u: 100 } },
    { id: 'chlor', label: L('Chlor im Überschuss: bis CCl₄', 'Excess chlorine: up to CCl₄'), values: { mode: 'mehrfach', v: 4, u: 100 } },
    { id: 'brom', label: L('Bromierung: erster Kettenschritt endotherm', 'Bromination: first propagation step endothermic'), values: { mode: 'energie', el: 'kette', x: 'Br', weg: 'a' } },
    { id: 'fluor', label: L('Fluor: explosionsartig, sogar im Dunkeln', 'Fluorine: explosive, even in the dark'), values: { mode: 'kette', x: 'F', licht: 'aus', v: 1, ex: 'mix' } },
    { id: 'iod', label: L('Iod: keine Reaktion', 'Iodine: no reaction'), values: { mode: 'energie', el: 'kette', x: 'I', weg: 'a' } },
    { id: 'propcl', label: L('Propan + Chlor (43 : 57)', 'Propane + chlorine (43 : 57)'), values: { mode: 'selekt', alk: 'propane', x: 'Cl', T: 25, sr: false, sg: 50 } },
    { id: 'propbr', label: L('Propan + Brom (4 : 96)', 'Propane + bromine (4 : 96)'), values: { mode: 'selekt', alk: 'propane', x: 'Br', T: 150, sr: false, sg: 50 } },
    { id: 'isobr', label: L('2-Methylpropan + Brom: tertiäres Radikal', '2-Methylpropane + bromine: tertiary radical'), values: { mode: 'selekt', alk: 'isobutane', x: 'Br', T: 150, sr: false, sg: 50 } },
    { id: 'wegb', label: L('Falscher Weg: Cl· + CH₄ → CH₃Cl + H·', 'Wrong path: Cl· + CH₄ → CH₃Cl + H·'), values: { mode: 'mech', x: 'Cl', st: 1, weg: 'b', lvl: 'vertieft' } },
    { id: 'lambda', label: L('Welche Bindung spaltet das Licht?', 'Which bond does light split?'), values: { mode: 'energie', el: 'licht', nm: 450 } },
    { id: 'homo', label: L('Homolyse und Heterolyse im Vergleich', 'Homolysis and heterolysis compared'), values: { mode: 'mech', st: 0, het: true, lvl: 'vertieft', x: 'Cl' } },
    { id: 'heptan', label: L('Schulversuch: Heptan + Brom im Licht', 'School experiment: heptane + bromine in light'), values: { mode: 'versuch', licht: 'an', I: 1 } },
    { id: 'nurmethan', label: L('Nur Methan belichten', 'Irradiate methane only'), values: { mode: 'kette', x: 'Cl', ex: 'ch4', licht: 'an' } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasM'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    let colors = readAtomColors();

    // Tippflächen: in jedem Bild neu gesammelt (logische Koordinaten, dann mit dem Maßstab k)
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          const x = px / scale;
          const y = py / scale;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    // Mechanismus
    let progress = 1;
    // „Alles abspielen“: läuft ohne Sprung durch alle Schritte
    const auto = new MechAutoplay();
    // Kettenreaktion
    let reactor: Reactor;
    let kin: ChainState;
    let history: ChainState[] = [];
    let flashFrom = -1;
    let preAdded = false;
    // Versuch
    let expT = 0;
    let dose = 0;
    let expFlash = -1;
    // Üben
    let task: RsTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const x = () => p.x as Halogen;
    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;

    const resetChain = () => {
      const only = p.ex === 'ch4' ? 'ch4' : p.ex === 'pre' ? 'x2' : 'mix';
      reactor = new Reactor({ halogen: x(), ratio: p.v, only, multi: p.multi, seed: 11 });
      kin = chainInitial(p.v);
      if (only === 'ch4') kin.c[KIN.X2] = 0;
      if (only === 'x2') kin.c[KIN.CH4] = 0;
      history = [kin];
      flashFrom = p.licht === 'blitz' ? 0 : -1;
      preAdded = false;
    };
    resetChain();

    /** Lichtstärke in der Kettenreaktion zur Zeit t. */
    const chainLight = (t: number): number => {
      if (p.ex === 'pre') return t < PRE_LIGHT ? p.I : 0;
      if (p.licht === 'an') return p.I;
      if (flashFrom >= 0 && t >= flashFrom && t < flashFrom + FLASH) return p.I;
      return 0;
    };
    const expLight = (): number => {
      if (p.licht === 'an') return p.I;
      if (expFlash >= 0 && expT >= expFlash && expT < expFlash + FLASH) return p.I;
      return 0;
    };

    const stepTo = (n: number) => {
      ctx.set({ st: Math.max(0, Math.min(STEPS.length - 1, n)) });
    };

    function tap(id: string): void {
      if (id.startsWith('st')) {
        auto.stop();
        stepTo(Number(id.slice(2)));
      } else if (id === 'chain1' || id === 'chain2') {
        auto.stop();
        stepTo(id === 'chain1' ? 1 : 2);
      }
      else if (id.startsWith('light-')) {
        ctx.set({ licht: id.slice(6) as 'an' | 'aus' | 'blitz' });
        if (id === 'light-blitz') doFlash();
      } else if (id === 'lamp') {
        ctx.set({ licht: p.licht === 'an' ? 'aus' : 'an' });
      } else if (id.startsWith('part-')) ctx.set({ el: id.slice(5) as 'kette' | 'licht' });
      else if (id.startsWith('path-')) ctx.set({ weg: id.slice(5) as 'a' | 'b' });
      else if (id.startsWith('hal-')) ctx.set({ x: id.slice(4) as Halogen });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      ctx.requestRender();
    }

    function doFlash(): void {
      if (p.mode === 'versuch') {
        expFlash = expT;
      } else {
        flashFrom = reactor.t;
        // sichtbarer Start: einige X₂ sofort spalten (die Kinetik bekommt den Blitz über chainLight)
        reactor.flash(2);
      }
      if (!prefersReducedMotion()) ctx.clock.play();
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

    const lang = () => ctx.lang;

    const updateReadouts = () => {
      const l = lang();
      if (p.mode === 'mech') {
        ctx.readout('info', mechanismAnnouncement({ lang: l }, { x: x(), step: p.st, path: p.weg as 'a' | 'b' }));
        const e = chainEnergetics(x());
        const step = STEPS[p.st]!;
        const dH = step === 'start' ? e.start : step === 'chain1' ? (p.weg === 'b' ? e.wrong1 : e.step1) : step === 'chain2' ? (p.weg === 'b' ? e.wrong2 : e.step2) : step === 'sum' ? e.sum : null;
        ctx.readout('dH', dH === null ? '–' : `ΔH ≈ ${fmt.signed(dH, 1)} kJ/mol`);
      } else if (p.mode === 'kette') {
        ctx.readout('info', tr('rdChain', { p: reactor.photons, c: reactor.chain1 + reactor.chain2, n: reactor.products() }));
        ctx.readout('dH', `ΔH ≈ ${fmt.signed(chainEnergetics(x()).sum, 1)} kJ/mol`);
      } else if (p.mode === 'energie') {
        const e = chainEnergetics(x());
        ctx.readout('info', tr('rdEnergy', { a: fmt.signed(e.step1, 1), b: fmt.signed(e.step2, 1) }));
        ctx.readout('dH', `Σ ${fmt.signed(e.sum, 1)} kJ/mol (Hess: ${fmt.signed(e.hess, 1)})`);
      } else if (p.mode === 'selekt') {
        const sh = productShares(p.alk as 'propane' | 'isobutane', x(), p.T + 273.15);
        const main = sh[sh.length - 1];
        ctx.readout('info', tr('rdSelect', { g: p.sg }));
        ctx.readout('share', main ? `${productName(p.alk as 'propane', main.h, x())[l]}: ${fmt.num(main.share * 100, 1)} %` : '–');
      } else if (p.mode === 'mehrfach') {
        const d = substitutionDistribution(p.v, p.u / 100);
        ctx.readout('info', tr('rdMulti', { a: fmt.num(d[1]! * 100, 1), b: fmt.num(d[4]! * 100, 1) }));
      } else if (p.mode === 'versuch') {
        ctx.readout('info', tr('rdExp', { t: fmt.num(expT, 0) }));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('len', p.mode === 'kette' && reactor.photons > 0 ? `${fmt.num(reactor.chainLength(), 1)} (Modell ${fmt.num(chainLength(kin), 0)})` : '–');
      if (p.mode !== 'selekt') ctx.readout('share', '–');
      if (p.mode !== 'mech' && p.mode !== 'kette' && p.mode !== 'energie') ctx.readout('dH', '–');
    };

    const canvasLabel = () => {
      const key = { mech: 'canvasM', kette: 'canvasK', energie: 'canvasE', selekt: 'canvasS', mehrfach: 'canvasMf', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || ['x', 'v', 'ex', 'multi'].some((k) => changed.has(k)) || (changed.has('mode') && p.mode === 'kette')) resetChain();
        if (changed.has('licht') && p.licht === 'blitz' && source === 'input') doFlash();
        if (fresh || (changed.has('mode') && p.mode === 'versuch')) {
          expT = 0;
          dose = 0;
          expFlash = p.licht === 'blitz' ? 0 : -1;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        // Schätzung geändert → Auflösung wieder verbergen
        if (source === 'input' && ['sg', 'alk', 'x'].some((k) => changed.has(k)) && p.mode === 'selekt' && p.sr) ctx.set({ sr: false });
        if ((source === 'input' && changed.has('st')) || fresh || changed.has('mode') || changed.has('weg') || changed.has('x')) auto.stop();
        if (changed.has('st') || changed.has('weg') || changed.has('x') || fresh) {
          progress = prefersReducedMotion() ? 1 : 0;
          if (p.mode === 'mech') ctx.announce(mechanismAnnouncement({ lang: lang() }, { x: x(), step: p.st, path: p.weg as 'a' | 'b' }));
        }
        if (!prefersReducedMotion() && (p.mode === 'kette' || p.mode === 'versuch') && (fresh || changed.has('mode'))) ctx.clock.play();
        if (p.mode === 'mech' && progress < 1 && !prefersReducedMotion()) ctx.clock.play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id !== 'all') auto.stop();
        if (id === 'all') {
          if (prefersReducedMotion()) return;
          auto.start();
          if (p.st !== 0) {
            stepTo(0);
            return;
          }
          progress = 0;
          ctx.clock.play();
        } else if (id === 'step') stepTo(p.st + 1 > 6 ? 0 : p.st + 1);
        else if (id === 'prev') stepTo(p.st - 1);
        else if (id === 'flash') {
          ctx.set({ licht: 'blitz' });
          doFlash();
        } else if (id === 'restart') {
          if (p.mode === 'versuch') {
            expT = 0;
            dose = 0;
            expFlash = p.licht === 'blitz' ? 0 : -1;
          } else resetChain();
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'reveal') ctx.set({ sr: true });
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
        if (p.mode === 'mech') {
          progress = Math.min(1, progress + h / STEP_TIME);
          if (auto.next(h, progress, p.st >= STEPS.length - 1)) stepTo(p.st + 1);
          if (progress >= 1 && !auto.active) ctx.clock.pause();
        } else if (p.mode === 'kette') {
          const t0 = reactor.t;
          reactor.step(h, chainLight(t0));
          if (p.ex === 'pre' && !preAdded && reactor.t >= PRE_ADD) {
            preAdded = true;
            const n = Math.round(44 / (1 + p.v));
            reactor.addMethane(n);
            kin = { ...kin, c: kin.c.map((c, i) => (i === KIN.CH4 ? c + 1 : c)) };
          }
          kin = chainAdvance(kin, x(), chainLight, h, p.multi);
          const last = history[history.length - 1]!;
          if (kin.t - last.t >= 0.25) {
            history.push(kin);
            while (history.length > 2 && history[0]!.t < kin.t - WINDOW * 3) history.shift();
          }
          if (reactor.t > 600) ctx.clock.pause();
        } else if (p.mode === 'versuch') {
          expT += h;
          dose += expLight() * h;
          if (expT > 300) ctx.clock.pause();
        }
        updateReadouts();
      },
      resetTime() {
        time = 0;
        if (p.mode === 'kette') resetChain();
        if (p.mode === 'versuch') {
          expT = 0;
          dose = 0;
        }
        progress = prefersReducedMotion() ? 1 : 0;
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
          lang: lang(),
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: prefersReducedMotion(),
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'mech':
            drawMechanism(v, r, {
              x: x(),
              step: p.st,
              path: simple() ? 'a' : (p.weg as 'a' | 'b'),
              hetero: p.het,
              style: p.darst as MoleculeStyle,
              numbers: numbers(),
              simple: simple(),
              progress: prefersReducedMotion() ? 1 : progress,
              time,
            });
            break;
          case 'kette':
            drawChain(v, r, {
              x: x(),
              reactor,
              history,
              kin,
              light: chainLight(reactor.t),
              program: p.licht as 'an' | 'aus' | 'blitz',
              experiment: p.ex as 'mix' | 'ch4' | 'pre',
              simple: simple(),
              numbers: numbers(),
              multi: p.multi,
              window: WINDOW,
            });
            break;
          case 'energie':
            drawEnergy(v, r, { x: x(), path: p.weg as 'a' | 'b', part: p.el as 'kette' | 'licht', numbers: !simple(), nm: p.nm });
            break;
          case 'selekt':
            drawSelectivity(v, r, { x: x(), alkane: p.alk as 'propane' | 'isobutane', T: p.T, guess: p.sg, revealed: p.sr, numbers: numbers() });
            break;
          case 'mehrfach':
            drawMulti(v, r, { ratio: p.v, conversion: p.u, numbers: numbers(), simple: simple() });
            break;
          case 'versuch':
            drawExperiment(v, r, { t: expT, light: expLight(), dose, numbers: numbers() });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
            break;
        }
        g.restore();
        // Tastatur: dieselben Ziele wie beim Antippen (nur neu melden, wenn sie sich ändern)
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(
            targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })),
          );
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});

