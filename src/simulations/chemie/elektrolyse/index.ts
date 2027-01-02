import { defineSimulation, drawCard, drawPhotoRow, Surface, TapTarget, subText } from '../../../sim-core';
import { aqueousColor, liquidColor, mixColor, overpotentialData, readIndicatorColors, redoxRoleColors, type ChemTheme, type ElectrodeMaterial, type IndicatorPalette } from '../../../sim-core/chem';
import {
  drawBench,
  drawBubbles,
  drawDeposit,
  drawGasCap,
  drawGasTest,
  drawHofmann,
  drawMigrationArrow,
  drawNeedleMeter,
  drawRod,
  drawSupply,
  drawTank,
  drawUTube,
  drawWire,
  hofmannLayout,
  tankLayout,
  universalColor,
  uTubeLayout,
  type ApparatusImages,
  type ElectrodeKind,
  type Terminals,
} from './apparatus';
import { drawChart, type ChartPoint, type ChartSeries } from './chart';
import { drawCompetitionLadder, drawRefineLadder } from './ladder';
import { drawElectrolysisLens, productColor } from './lens';
import {
  advanceRefine,
  ANODE_MATERIALS,
  CATHODE_MATERIALS,
  cellProducts,
  cellResistance,
  currentAt,
  CURRENT_DENSITIES,
  electrolysis,
  electrolyte,
  electrolytePh,
  ELECTROLYTES,
  fitDecomposition,
  gasVolumeMl,
  initialRefine,
  productMoles,
  rawCopper,
  REFINE_METALS,
  type CellSetup,
  type ElectrodeReaction,
  type Electrolyte,
  type RefineState,
} from './model';
import { competitionLines, curveLines, experimentLines, refineLines, waterLines, type PanelContext } from './panels';
import { drawButtonRow, drawLinesCard, inRect, plainVolt, type Box, type CanvasButton, type Loc, type PanelLine } from './util';
import { drawLabelPill, drawMeter } from '../../../sim-core/chem';

/**
 * Elektrolyse (Chemie, Schwerpunkt Nr. 6).
 *
 * Ansichten:
 * - Versuch: U-Rohr mit Elektrolyt, Netzgerät und Strommesser; Vorhersage der
 *   Produkte, Abspielen im Zeitraffer, Teilchen-Lupe, Gegenspannung nach dem
 *   Abklemmen.
 * - Wasserzerlegung: Hofmann-Apparat, Gasvolumen 2 : 1, Nachweise, Indikator.
 * - Zersetzungsspannung: I-U-Kurve messen, Ausgleichsgerade, Schnitt mit der U-Achse.
 * - Abscheidung: Potenzialleitern mit Nernst-Potenzial und Überspannung.
 * - Raffination: Rohkupfer-Anode, Anodenschlamm, Fremdionen in Lösung.
 *
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/elektrolyse.md`.
 */

const L = (de: string, en: string): Loc => ({ de, en });
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';

/** Elektrolyte der Ansicht „Versuch“ und „Zersetzungsspannung“. */
const BASIC_KEYS = ['cucl2', 'zni2', 'znbr2', 'hcl', 'nacl', 'cuso4'];
const ADV_KEYS = ['na2so4', 'h2so4', 'naoh'];
const WATER_KEYS = ['na2so4', 'h2so4', 'water'];

const electrolyteChoices = (keys: readonly string[]) =>
  ELECTROLYTES.filter((e) => keys.includes(e.key)).map((e) => ({ value: e.key, label: L(`${e.formula} (${e.name.de})`, `${e.formula} (${e.name.en})`) }));

const materialChoices = (list: readonly ElectrodeMaterial[]) =>
  list.map((m) => {
    const d = overpotentialData(m);
    return { value: m, label: L(d.name.de, d.name.en) };
  });

/** Zeitraffer der Versuche (Faktor). */
const SPEEDS = [
  { value: '20', label: L('20-fach', '20 ×') },
  { value: '60', label: L('60-fach', '60 ×') },
  { value: '200', label: L('200-fach', '200 ×') },
] as const;

/** Eintauchfläche je Elektrode (cm²) und Widerstand der Lösung bei 1 mol/L Ionen (Ω). */
const AREA = 2;
const R0 = 8;
/** Ladung, bei der Belag und Schlieren voll sichtbar sind (C). */
const Q_VISIBLE = 300;
/** Raffination: Spannungsanteile an Anode und Kathode (V) und Zeitraffer (s je s). */
const REFINE_SHIFT = 0.15;
const REFINE_SPEED = 3600;
/** Anfangsmasse der Rohkupfer-Anode im Modell (g). */
const ANODE_MASS = 50;

export default defineSimulation({
  id: 'elektrolyse',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.42 },
  images: {
    bench: 'labortisch.webp',
    supply: 'netzgeraet.webp',
    meter: 'messgeraet.webp',
    graphite: 'graphitstab.webp',
    pt: 'blech-platin.webp',
    cu: 'blech-kupfer.webp',
    wanne: 'wanne.webp',
    cuso4: 'kupfersulfat.webp',
    nacl: 'probe-kochsalz.webp',
  },
  groups: [
    { id: 'cell', label: L('Aufbau', 'Set-up') },
    { id: 'run', label: L('Betrieb', 'Operation') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'wasser', label: L('Wasserzerlegung', 'Splitting water') },
        { value: 'kurve', label: L('Zersetzungsspannung', 'Decomposition voltage') },
        { value: 'abscheid', label: L('Abscheidung', 'Deposition') },
        { value: 'raffi', label: L('Raffination', 'Refining') },
      ],
      default: 'versuch',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'basic', label: L('Einstieg', 'Basic') },
        { value: 'adv', label: L('Vertieft', 'Advanced') },
      ],
      default: 'basic',
      help: (v) => (v.lvl === 'adv' ? L('Mit Konzentration, Elektrodenwerkstoff, Überspannung und weiteren Elektrolyten.', 'With concentration, electrode material, overpotential and more electrolytes.') : null),
    },
    // Aufbau
    { key: 'el', type: 'choice', label: L('Elektrolyt', 'Electrolyte'), options: electrolyteChoices([...BASIC_KEYS, ...ADV_KEYS]), default: 'cucl2', group: 'cell', display: 'menu', visibleIf: inMode('versuch', 'kurve', 'abscheid') },
    { key: 'wel', type: 'choice', label: L('Flüssigkeit', 'Liquid'), options: electrolyteChoices(WATER_KEYS), default: 'na2so4', group: 'cell', visibleIf: inMode('wasser') },
    {
      key: 'lc',
      type: 'number',
      label: L('Konzentration', 'Concentration'),
      min: -2,
      max: 0.7,
      step: 0.1,
      default: 0,
      display: (x, lang) => `${(10 ** x).toFixed(10 ** x < 0.1 ? 3 : 10 ** x < 1 ? 2 : 1).replace('.', lang === 'de' ? ',' : '.')} mol/L`,
      group: 'cell',
      visibleIf: (v) => isAdv(v) && inMode('versuch', 'kurve', 'abscheid')(v),
    },
    { key: 'cat', type: 'choice', label: L('Kathode (Minuspol)', 'Cathode (negative pole)'), options: materialChoices(CATHODE_MATERIALS), default: 'graphite', group: 'cell', display: 'menu', visibleIf: (v) => isAdv(v) && inMode('versuch', 'kurve', 'abscheid')(v) },
    { key: 'an', type: 'choice', label: L('Anode (Pluspol)', 'Anode (positive pole)'), options: materialChoices(ANODE_MATERIALS), default: 'graphite', group: 'cell', display: 'menu', visibleIf: (v) => isAdv(v) && inMode('versuch', 'kurve', 'abscheid')(v) },
    {
      key: 'j',
      type: 'choice',
      label: L('Stromdichte', 'Current density'),
      options: CURRENT_DENSITIES.map((j) => ({ value: String(j), label: L(`${j} mA/cm²`, `${j} mA/cm²`) })),
      default: '100',
      group: 'cell',
      visibleIf: (v) => isAdv(v) && inMode('abscheid')(v),
    },
    { key: 'eta', type: 'boolean', label: L('Überspannung einrechnen', 'Include overpotential'), default: true, group: 'cell', visibleIf: inMode('abscheid') },
    { key: 'imp', type: 'number', label: L('Fremdmetalle im Rohkupfer', 'Impurities in the crude copper'), min: 0, max: 10, step: 0.5, default: 5, unit: '%', group: 'cell', visibleIf: inMode('raffi') },
    // Betrieb
    { key: 'U', type: 'number', label: L('Spannung am Netzgerät', 'Power supply voltage'), min: 0, max: 12, step: 0.5, default: 6, unit: 'V', group: 'run', visibleIf: inMode('versuch', 'wasser') },
    { key: 'uk', type: 'number', label: L('Spannung', 'Voltage'), min: 0, max: 4, step: 0.1, default: 1, unit: 'V', group: 'run', visibleIf: inMode('kurve') },
    { key: 'Ir', type: 'number', label: L('Stromstärke', 'Current'), min: 0.5, max: 5, step: 0.5, default: 2, unit: 'A', group: 'run', visibleIf: inMode('raffi') },
    { key: 'speed', type: 'choice', label: L('Zeitraffer', 'Time-lapse'), options: SPEEDS, default: '60', group: 'run', visibleIf: inMode('versuch', 'wasser') },
    // Anzeige
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen: Was entsteht?', 'Predict first: what forms?'), default: false, group: 'show', visibleIf: inMode('versuch') },
    {
      key: 'pk',
      type: 'choice',
      label: L('Vorhersage Minuspol', 'Prediction negative pole'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'metal', label: L('Metall', 'Metal') },
        { value: 'h2', label: L('Wasserstoff', 'Hydrogen') },
      ],
      default: 'none',
      group: 'show',
      visibleIf: (v) => v.ask === true && inMode('versuch')(v),
    },
    {
      key: 'pa',
      type: 'choice',
      label: L('Vorhersage Pluspol', 'Prediction positive pole'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'halogen', label: L('Halogen', 'Halogen') },
        { value: 'o2', label: L('Sauerstoff', 'Oxygen') },
        { value: 'dissolve', label: L('Anode löst sich', 'Anode dissolves') },
      ],
      default: 'none',
      group: 'show',
      visibleIf: (v) => v.ask === true && inMode('versuch')(v),
    },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe', 'Particle lens'), default: false, group: 'show', visibleIf: inMode('versuch') },
    { key: 'ind', type: 'boolean', label: L('Universalindikator', 'Universal indicator'), default: true, group: 'show', visibleIf: (v) => inMode('wasser')(v) && v.wel === 'na2so4' },
    { key: 'roles', type: 'boolean', label: L('Pole und Ionenwanderung beschriften', 'Label poles and ion migration'), default: true, group: 'show', spoiler: true, visibleIf: inMode('versuch', 'wasser', 'kurve') },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'I', label: L('Stromstärke', 'Current'), spoiler: true },
    { key: 'Uz', label: L('Zersetzungsspannung', 'Decomposition voltage'), spoiler: true },
    { key: 'Urev', label: L('Gegenspannung', 'Back voltage'), spoiler: true },
    { key: 'prod', label: L('Produkte', 'Products'), spoiler: true },
    { key: 'amount', label: L('Entstandene Menge', 'Amount formed'), spoiler: true },
  ],
  presets: [
    { id: 'cucl2', label: L('Kupfer(II)-chlorid: Kupfer und Chlor', 'Copper(II) chloride: copper and chlorine'), values: { mode: 'versuch', el: 'cucl2', U: 6, roles: true } },
    { id: 'zni2-predict', label: L('Zinkiodid mit Vorhersage', 'Zinc iodide with prediction'), values: { mode: 'versuch', el: 'zni2', U: 4, ask: true, lens: true } },
    { id: 'zni2-back', label: L('Gegenspannung nach der Zinkiodid-Elektrolyse', 'Back voltage after zinc iodide electrolysis'), values: { mode: 'versuch', el: 'zni2', U: 4 } },
    { id: 'below', label: L('Unter der Zersetzungsspannung: nichts (ZnBr₂ bei 1,5 V)', 'Below the decomposition voltage: nothing (ZnBr₂ at 1.5 V)'), values: { mode: 'versuch', el: 'znbr2', U: 1.5 } },
    { id: 'hofmann', label: L('Wasserzerlegung im Hofmann-Apparat', 'Splitting water in the Hofmann apparatus'), values: { mode: 'wasser', wel: 'na2so4', U: 8, ind: true } },
    { id: 'pure-water', label: L('Reines Wasser leitet nicht', 'Pure water does not conduct'), values: { mode: 'wasser', wel: 'water', U: 12 } },
    { id: 'curve-hcl', label: L('I-U-Kurve von Salzsäure', 'I–U curve of hydrochloric acid'), values: { mode: 'kurve', el: 'hcl', uk: 2.5 } },
    { id: 'water-1-70', label: L('Wasser an platiniertem Platin: 1,70 V', 'Water on platinised platinum: 1.70 V'), values: { mode: 'abscheid', lvl: 'adv', el: 'h2so4', lc: -0.3, cat: 'pt-black', an: 'pt-black', j: '1', eta: true } },
    { id: 'nacl-h2', label: L('Kochsalzlösung: Wasserstoff statt Natrium', 'Salt solution: hydrogen instead of sodium'), values: { mode: 'abscheid', lvl: 'adv', el: 'nacl', lc: 0.7, cat: 'graphite', an: 'graphite', j: '100', eta: true } },
    { id: 'nacl-dilute', label: L('Verdünnte Kochsalzlösung: vor allem Sauerstoff', 'Dilute salt solution: mainly oxygen'), values: { mode: 'abscheid', lvl: 'adv', el: 'nacl', lc: -1, cat: 'graphite', an: 'graphite', j: '100', eta: true } },
    { id: 'no-eta', label: L('Ohne Überspannung gerechnet', 'Calculated without overpotential'), values: { mode: 'abscheid', lvl: 'adv', el: 'nacl', lc: 0.7, eta: false } },
    { id: 'zinc', label: L('Zink statt Wasserstoff an der Kathode', 'Zinc instead of hydrogen at the cathode'), values: { mode: 'abscheid', lvl: 'adv', el: 'znbr2', lc: -0.3, cat: 'graphite', an: 'graphite', j: '100', eta: true } },
    { id: 'refine', label: L('Kupferraffination mit 5 % Fremdmetallen', 'Copper refining with 5 % impurities'), values: { mode: 'raffi', lvl: 'adv', imp: 5, Ir: 2 } },
    { id: 'cu-anode', label: L('Kupferanode löst sich: Spannung fast null', 'Copper anode dissolves: voltage almost zero'), values: { mode: 'kurve', lvl: 'adv', el: 'cuso4', cat: 'cu', an: 'cu', uk: 0.5 } },
  ],
  actions: [
    { id: 'disconnect', label: L('Netzgerät abklemmen / anklemmen', 'Disconnect / reconnect power supply'), visibleIf: inMode('versuch') },
    { id: 'pop', label: L('Knallgasprobe (Minuspol)', 'Pop test (negative pole)'), visibleIf: inMode('wasser') },
    { id: 'splint', label: L('Glimmspanprobe (Pluspol)', 'Glowing splint (positive pole)'), visibleIf: inMode('wasser') },
    { id: 'record', label: L('Messwert eintragen', 'Record value'), visibleIf: inMode('kurve') },
    { id: 'series', label: L('Messreihe aufnehmen', 'Record a series'), visibleIf: inMode('kurve') },
    { id: 'clear', label: L('Punkte löschen', 'Clear points'), visibleIf: inMode('kurve') },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? v.ask
        ? L('Erst für beide Pole vorhersagen, dann abspielen.', 'Predict for both poles first, then play.')
        : L('Abspielen startet die Elektrolyse im Zeitraffer; danach das Netzgerät abklemmen.', 'Play starts the electrolysis in time-lapse; then disconnect the power supply.')
      : v.mode === 'wasser'
        ? L('Abspielen: Die Gase sammeln sich in den Rohren; dann die Nachweise.', 'Play: the gases collect in the tubes; then do the tests.')
        : v.mode === 'kurve'
          ? L('Spannung schrittweise erhöhen und Messwerte eintragen (auch mit Pfeiltasten).', 'Raise the voltage step by step and record values (arrow keys work too).')
          : v.mode === 'abscheid'
            ? L('Konzentration, Werkstoff und Stromdichte ändern: Welche Reaktion gewinnt?', 'Change concentration, material and current density: which reaction wins?')
            : L('Abspielen: Die Anode löst sich, edle Metalle fallen als Schlamm.', 'Play: the anode dissolves, noble metals fall as slime.'),
  strings: {
    de: { canvas: 'Elektrolyse-Aufbau mit Netzgerät, Strommesser und Elektroden; daneben Teilchen-Lupe, Diagramm, Potenzialleitern oder Rechenweg.' },
    en: { canvas: 'Electrolysis set-up with power supply, ammeter and electrodes; alongside a particle lens, chart, potential ladders or working.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';

    let time = 0;
    let flow = 0;
    /** Geflossene Ladung im Versuch bzw. in der Wasserzerlegung (C). */
    let charge = 0;
    let disconnected = false;
    /** Gasnachweis: Art und Startzeit. */
    let test: { kind: 'pop' | 'splint'; start: number } | null = null;
    /** Messpunkte der I-U-Kurve. */
    let points: { U: number; I: number }[] = [];
    let pointsKey = '';
    let refine: RefineState = initialRefine();
    let palette: IndicatorPalette = readIndicatorColors();
    /** Knöpfe der Vorhersage (Lage für Antippen). */
    let buttons: CanvasButton[] = [];

    const adv = () => p.lvl === 'adv';
    const images = (): ApparatusImages => ({
      bench: ctx.images.get('bench'),
      supply: ctx.images.get('supply'),
      meter: ctx.images.get('meter'),
      graphite: ctx.images.get('graphite'),
      pt: ctx.images.get('pt'),
      cu: ctx.images.get('cu'),
      wanne: ctx.images.get('wanne'),
    });
    const panelContext = (t: ChemTheme): PanelContext => ({ theme: t, lang, advanced: adv() });

    /* -------------------------------------------------------------- */
    /* Zustände                                                        */
    /* -------------------------------------------------------------- */

    /** Elektrolyt der Ansicht; vertiefte nur im vertieften Niveau. */
    const currentElectrolyte = (): Electrolyte => {
      if (p.mode === 'wasser') return electrolyte(p.wel);
      const e = electrolyte(p.el);
      return e.advanced && !adv() ? electrolyte('cucl2') : e;
    };
    const conc = (): number => {
      const e = currentElectrolyte();
      if (e.key === 'water') return 0;
      return adv() && p.mode !== 'wasser' ? 10 ** p.lc : e.c;
    };
    const material = (side: 'cat' | 'an'): ElectrodeMaterial => {
      if (p.mode === 'wasser') return 'pt-black';
      if (!adv()) return 'graphite';
      return (side === 'cat' ? p.cat : p.an) as ElectrodeMaterial;
    };
    const cell = (): CellSetup => ({ electrolyte: currentElectrolyte(), c: conc(), cathode: material('cat'), anode: material('an'), withEta: true, area: AREA, R0 });
    const pH = () => electrolytePh(currentElectrolyte(), conc());
    const supplyVoltage = () => (p.mode === 'kurve' ? p.uk : p.U);
    const current = (): number => (disconnected && p.mode === 'versuch' ? 0 : currentAt(cell(), supplyVoltage()));
    const products = () => cellProducts(cell());
    const predicting = () => p.mode === 'versuch' && p.ask && (p.pk === 'none' || p.pa === 'none');

    const resetRun = () => {
      charge = 0;
      disconnected = false;
      test = null;
      refine = initialRefine();
      time = 0;
    };

    /* -------------------------------------------------------------- */
    /* Ausgaben                                                        */
    /* -------------------------------------------------------------- */

    const fmtCurrent = (I: number) => (I < 0.001 ? `${ctx.fmt.num(I * 1e6, 1)} µA` : I < 1 ? `${ctx.fmt.num(I * 1000, 0)} mA` : `${ctx.fmt.fixed(I, 2)} A`);

    const updateReadouts = () => {
      const out = new Map<string, string | null>([
        ['I', null],
        ['Uz', null],
        ['Urev', null],
        ['prod', null],
        ['amount', null],
      ]);
      if (p.mode === 'versuch' || p.mode === 'wasser' || p.mode === 'kurve') {
        const res = products();
        if (!predicting()) {
          out.set('I', `I = ${fmtCurrent(current())}`);
          out.set('prod', `${res.atCathode.product} (−) · ${res.atAnode.product} (+)`);
          out.set('Urev', `U = ${ctx.fmt.fixed(res.Urev, 2)} V`);
        }
        if (p.mode === 'kurve') {
          const fit = fitDecomposition(points);
          if (fit) out.set('Uz', `U_Z ≈ ${ctx.fmt.fixed(fit.Uz, 2)} V (${de ? 'Messung' : 'measured'})`);
        }
        if (charge > 0 && !predicting()) {
          const n = productMoles(res.atCathode, charge);
          out.set('amount', res.atCathode.gas ? `${ctx.fmt.num(gasVolumeMl(n), 1)} mL ${res.atCathode.product}` : `${ctx.fmt.num(n * 1000, 2)} mmol ${res.atCathode.product}`);
        }
      } else if (p.mode === 'abscheid') {
        const res = competition();
        out.set('Uz', `U_Z = ${ctx.fmt.fixed(p.eta ? res.Uz : res.Urev, 2)} V`);
        out.set('Urev', `U = ${ctx.fmt.fixed(res.Urev, 2)} V`);
        out.set('prod', `${res.atCathode.product} (−) · ${res.atAnode.product} (+)`);
      } else {
        out.set('I', `I = ${ctx.fmt.fixed(p.Ir, 1)} A`);
        if (refine.Q > 0) out.set('amount', `${ctx.fmt.num(refine.cathodeCu, 2)} g Cu`);
      }
      for (const [k, v] of out) ctx.readout(k, v);
    };

    const competition = () =>
      electrolysis({ electrolyte: currentElectrolyte(), c: conc(), cathode: material('cat'), anode: material('an'), j: adv() ? Number(p.j) : 100, withEta: p.eta });

    /* -------------------------------------------------------------- */
    /* Vorhersage auf der Fläche                                       */
    /* -------------------------------------------------------------- */

    const predictionItems = (): { cat: { id: string; label: string }[]; an: { id: string; label: string }[] } => {
      const e = currentElectrolyte();
      const metalName: Record<string, Loc> = { cu: L('Kupfer', 'Copper'), zn: L('Zink', 'Zinc'), na: L('Natrium', 'Sodium') };
      const halName: Record<string, Loc> = { cl: L('Chlor', 'Chlorine'), br: L('Brom', 'Bromine'), i: L('Iod', 'Iodine') };
      const cat = [] as { id: string; label: string }[];
      if (e.cation.metal) cat.push({ id: 'pk:metal', label: metalName[e.cation.metal]![lang] });
      cat.push({ id: 'pk:h2', label: de ? 'Wasserstoff' : 'Hydrogen' });
      const an = [] as { id: string; label: string }[];
      if (e.anion.halide) an.push({ id: 'pa:halogen', label: halName[e.anion.halide]![lang] });
      an.push({ id: 'pa:o2', label: de ? 'Sauerstoff' : 'Oxygen' });
      if (material('an') === 'cu') an.push({ id: 'pa:dissolve', label: de ? 'Anode löst sich' : 'Anode dissolves' });
      return { cat, an };
    };

    const choose = (id: string) => {
      const [k, v] = id.split(':');
      if (k === 'pk' || k === 'pa') ctx.set({ [k]: v });
      updateReadouts();
      ctx.requestRender();
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked || !predicting()) return null;
        const b = buttons.find((q) => inRect(q.rect, x, y));
        return b ? b.id : null;
      },
      onTap: (id) => choose(id),
    });

    const keyTargets = () => {
      if (!predicting() || !buttons.length) {
        ctx.setKeyTargets([]);
        return;
      }
      ctx.setKeyTargets(buttons.map((b) => ({ id: b.id, label: b.label, rect: b.rect, activate: () => choose(b.id) })));
    };

    /* -------------------------------------------------------------- */
    /* Aufteilung der Fläche                                           */
    /* -------------------------------------------------------------- */

    function boxes(W: number, H: number, narrow: boolean, topShare = 0.5, sceneShare = 0.52): { scene: Box; top: Box; card: Box } {
      const pad = 10;
      if (narrow) {
        const sh = H * 0.4;
        const th = (H - sh) * topShare;
        return {
          scene: { x: 0, y: 0, w: W, h: sh },
          top: { x: pad, y: sh + 4, w: W - 2 * pad, h: th - 8 },
          card: { x: pad, y: sh + th + 2, w: W - 2 * pad, h: H - sh - th - 2 - pad },
        };
      }
      const sw = W * sceneShare;
      const x0 = sw + 6;
      const w = W - x0 - pad;
      const th = (H - 2 * pad) * topShare;
      return {
        scene: { x: 0, y: 0, w: sw, h: H },
        top: { x: x0, y: pad, w, h: th - 5 },
        card: { x: x0, y: pad + th + 5, w, h: H - 2 * pad - th - 5 },
      };
    }

    const card = (g: CanvasRenderingContext2D, t: ChemTheme, box: Box, title: string, lines: PanelLine[]) =>
      drawLinesCard(g, t, box, title, lines, t.series[3], predicting() ? (de ? '(erst vorhersagen)' : '(predict first)') : '?');

    /* -------------------------------------------------------------- */
    /* Szene: Netzgerät, Strommesser, U-Rohr                           */
    /* -------------------------------------------------------------- */

    const kindOf = (m: ElectrodeMaterial): ElectrodeKind => (m === 'cu' ? 'cu' : m === 'pt' || m === 'pt-black' ? 'pt' : 'graphite');
    const imageOf = (k: ElectrodeKind) => (k === 'graphite' ? images().graphite : k === 'pt' ? images().pt : k === 'cu' ? images().cu : null);

    /** Halogen- bzw. Gasfarbe an der Anode. */
    const anodeTint = (r: ElectrodeReaction): string | null => (r.product === 'I₂' || r.product === 'Br₂' ? productColor(r.product, ctx.theme as unknown as ChemTheme, palette) : null);

    interface DevicePlaces {
      supply: Box;
      meter: Box;
      tube: Box;
      base: number;
    }

    function devicePlaces(s: Box): DevicePlaces {
      const base = s.y + s.h - Math.max(46, s.h * 0.11);
      const sw = Math.min(s.w * 0.3, 170);
      const sh = (sw * 251) / 347;
      const mw = Math.min(s.w * 0.22, sh * 1.1, 120);
      const tubeW = Math.min(s.w * 0.36, 190);
      const tubeH = Math.min(s.h * 0.56, base - s.y - 110);
      return {
        supply: { x: s.x + s.w * 0.03, y: base - sh, w: sw, h: sh },
        meter: { x: s.x + s.w * 0.97 - mw, y: base - mw, w: mw, h: mw },
        tube: { x: s.x + s.w / 2 - tubeW / 2, y: base - tubeH - 6, w: tubeW, h: tubeH },
        base,
      };
    }

    /** Netzgerät, Strommesser und Kabel zu zwei Elektrodenköpfen; gibt nichts zurück. */
    function drawCircuit(g: CanvasRenderingContext2D, t: ChemTheme, places: DevicePlaces, cathTop: { x: number; y: number }, anTop: { x: number; y: number }, I: number, Imax: number, hideI: boolean) {
      const on = !disconnected;
      const term: Terminals = drawSupply(g, { ...places.supply, theme: t, image: images().supply, value: on ? `${ctx.fmt.fixed(supplyVoltage(), 1)} V` : '', fraction: supplyVoltage() / (p.mode === 'kurve' ? 4 : 12), on: on && supplyVoltage() > 0 });
      const mt = drawNeedleMeter(g, { ...places.meter, theme: t, image: images().meter, value: on ? I : 0, max: Imax, unit: 'A', lang, hideValue: hideI });
      const flowing = on && I > 1e-4;
      const ph = flow % 1;
      if (on) {
        // Elektronen: vom Minuspol zur Kathode; von der Anode über den Strommesser zum Pluspol
        drawWire(g, term.minus, cathTop, { color: t.text, theme: t, sag: -60, electrons: flowing, phase: ph });
        drawWire(g, anTop, mt.minus, { color: t.series[1]!, theme: t, sag: -50, electrons: flowing, phase: ph });
        drawWire(g, mt.plus, term.plus, { color: t.series[1]!, theme: t, sag: 40, electrons: flowing, phase: ph });
      }
      // Gerätenamen unter dem unteren Kabel (dort verläuft nichts)
      deviceName(g, t, de ? 'Netzgerät' : 'Power supply', places.supply.x + places.supply.w / 2, places.base + 32);
      deviceName(g, t, de ? 'Strommesser' : 'Ammeter', places.meter.x + places.meter.w / 2, places.base + 32);
    }

    const deviceName = (g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number) => drawLabelPill(g, t, text, x, y, t.muted, 11.5);

    /** Polbeschriftung auf einer Plakette um (x, y); bleibt innerhalb von `maxX`. */
    function poleName(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, color: string, side: 1 | -1, maxX = Infinity) {
      g.save();
      g.font = `700 12px ${t.font}`;
      const half = g.measureText(text).width / 2 + 9;
      g.restore();
      drawLabelPill(g, t, text, Math.min(x + side * half, maxX - half), y, color, 12);
    }

    /** Pole unter den Schenkeln (dort verläuft kein Kabel); mindestens so weit auseinander, dass nichts überlappt. */
    function poleRow(g: CanvasRenderingContext2D, t: ChemTheme, left: number, right: number, y: number) {
      const roles = redoxRoleColors(t);
      const mid = (left + right) / 2;
      // schmal: etwas kleiner und enger, damit nichts an die Gerätenamen stößt
      const small = surface.width < 500;
      const d = Math.max((right - left) / 2, small ? 37 : 42);
      drawLabelPill(g, t, de ? '− Kathode' : '− cathode', mid - d, y, roles.red, small ? 11 : 12);
      drawLabelPill(g, t, de ? '+ Anode' : '+ anode', mid + d, y, roles.ox, small ? 11 : 12);
    }

    const tubePoles = (g: CanvasRenderingContext2D, t: ChemTheme, places: DevicePlaces) => {
      if (!p.roles || ctx.isHiddenByTask('prod')) return;
      const u = uTubeLayout(places.tube);
      poleRow(g, t, u.left, u.right, places.base + 32);
    };

    /** U-Rohr mit Elektroden, Belag, Bläschen, Schlieren; Lage der Elektrodenköpfe zurück. */
    function drawTubeScene(g: CanvasRenderingContext2D, t: ChemTheme, places: DevicePlaces, res: ReturnType<typeof products>, I: number, hideProducts: boolean): { cath: { x: number; y: number }; an: { x: number; y: number } } {
      const u = uTubeLayout(places.tube);
      const e = currentElectrolyte();
      const c = conc();
      const k = Math.min(1, charge / Q_VISIBLE);
      // Lösungsfarbe: Cu²⁺ blau (wird mit der Zeit etwas blasser, wenn Kupfer abgeschieden wird)
      const strength = e.tint === 'blue' ? Math.max(0.15, Math.min(1, c) * (res.atCathode.product === 'Cu' && res.atAnode.key !== 'dissolve' ? 1 - 0.35 * k : 1)) : 0;
      const liquid = e.tint === 'blue' ? aqueousColor('blue', strength, t) : liquidColor(t);
      const anTint = anodeTint(res.atAnode);
      drawUTube(g, u, { theme: t, liquid, rightTint: anTint && !hideProducts ? { color: anTint, amount: k } : undefined });
      // Elektroden von oben in die Schenkel
      const ew = Math.max(8, u.arm * 0.42);
      const top = u.top - u.arm * 1.6;
      const bottom = u.bendTop - u.arm * 0.3;
      const catKind = kindOf(material('cat'));
      const anKind = kindOf(material('an'));
      drawRod(g, { x: u.left, top, bottom, w: ew, kind: catKind, theme: t, image: imageOf(catKind) });
      // Anode löst sich (Kupfer): wird unten dünner
      const anW = res.atAnode.key === 'dissolve' && !hideProducts ? ew * (1 - 0.4 * k) : ew;
      drawRod(g, { x: u.right, top, bottom, w: anW, kind: anKind, theme: t, image: imageOf(anKind) });
      if (!hideProducts) {
        if (res.atCathode.key === 'metal' && (res.atCathode.product === 'Cu' || res.atCathode.product === 'Zn')) drawDeposit(g, { x: u.left, top: u.level, bottom, w: ew, amount: k, metal: res.atCathode.product, theme: t });
        const rate = Math.min(1, I / 0.6);
        if (res.atCathode.gas === 'H2') drawBubbles(g, { x: u.left, w: ew, from: bottom, to: u.level, rate, time, theme: t, seed: 1 });
        if (res.atAnode.gas === 'O2' || res.atAnode.gas === 'Cl2') drawBubbles(g, { x: u.right, w: ew, from: bottom, to: u.level, rate, time, theme: t, seed: 2 });
        if (res.alsoAnode && (res.alsoAnode.gas === 'O2' || res.alsoAnode.gas === 'Cl2')) drawBubbles(g, { x: u.right, w: ew, from: bottom, to: u.level, rate: rate * 0.3, time, theme: t, seed: 5 });
        if (res.atAnode.gas === 'Cl2') drawGasCap(g, u.right, u, productColor('Cl₂', t, palette), k);
      }
      // Pole beschriften
      if (p.roles && !ctx.isHiddenByTask('prod')) {
        const roles = redoxRoleColors(t);
        if (I > 1e-4 && !disconnected) {
          const y = (u.level + u.bendTop) / 2;
          drawMigrationArrow(g, t, (u.left + u.right) / 2 + 10, u.left + ew, y + u.arm * 0.9, roles.cation, e.cation.text);
          drawMigrationArrow(g, t, (u.left + u.right) / 2 - 10, u.right - ew, y + u.arm * 1.9, roles.anion, e.anion.text);
        }
      }
      return { cath: { x: u.left, y: top }, an: { x: u.right, y: top } };
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Versuch                                                 */
    /* -------------------------------------------------------------- */

    function renderExperiment(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pred = predicting();
      const b = boxes(W, H, narrow, p.lens || pred ? 0.5 : 0);
      drawBench(g, { ...b.scene, theme: t, image: images().bench }, devicePlaces(b.scene).base);
      const places = devicePlaces(b.scene);
      const res = products();
      const I = pred ? 0 : current();
      const tops = drawTubeScene(g, t, places, res, I, pred);
      drawCircuit(g, t, places, tops.cath, tops.an, I, 2, ctx.isHidden('I'));
      tubePoles(g, t, places);
      if (disconnected) {
        // Voltmeter an den Elektroden: Gegenspannung
        const vm = { x: b.scene.x + b.scene.w / 2, y: places.tube.y - 135, w: 104, h: 72 };
        const term = drawMeter(g, { x: vm.x, y: Math.max(b.scene.y + 44, vm.y), w: vm.w, h: vm.h, value: ctx.isHidden('Urev') ? '?' : charge > 0 ? ctx.fmt.fixed(res.Urev, 2) : ctx.fmt.fixed(0, 2), unit: 'V', theme: t, label: 'Voltmeter' });
        drawWire(g, term.minus, tops.cath, { color: t.text, theme: t, sag: 30 });
        drawWire(g, term.plus, tops.an, { color: t.series[1]!, theme: t, sag: 30 });
      }
      buttons = [];
      if (pred) drawPrediction(g, t, b.top);
      else if (p.lens) {
        const e = currentElectrolyte();
        drawElectrolysisLens(g, b.top, { theme: t, lang, pal: palette, cation: e.cation.text, anion: e.anion.text, atCathode: res.atCathode, atAnode: res.atAnode, flow: disconnected ? 0 : Math.min(1, I / 0.6), time, hideProducts: false, hideNote: ctx.isHiddenByTask('prod'), progress: charge > 0 ? Math.max(0.2, Math.min(1, charge / Q_VISIBLE)) : 0 });
      }
      const lines = experimentLines(panelContext(t), currentElectrolyte(), res, pH(), { U: supplyVoltage(), I, Q: charge, running: ctx.clock.playing, disconnected }, pred || ctx.isHidden('prod'), ctx.isHidden('amount'));
      const fb = predictionFeedback(t, res);
      if (fb) lines.unshift(fb);
      const cardBox = p.lens || pred ? b.card : { x: b.top.x, y: b.top.y, w: b.top.w, h: b.card.y + b.card.h - b.top.y };
      // Foto des Ausgangsstoffs (Feststoff) über der Karte, nur wenn Platz ist
      const el = currentElectrolyte();
      const photo = el.key === 'cuso4' ? ctx.images.get('cuso4') : el.key === 'nacl' ? ctx.images.get('nacl') : null;
      const th = Math.min(84, cardBox.h * 0.2);
      if (photo && !pred && cardBox.h >= 250 && drawPhotoRow(g, [{ img: photo, caption: el.key === 'cuso4' ? (de ? 'Kupfer(II)-sulfat, fest' : 'Copper(II) sulfate, solid') : de ? 'Kochsalz, fest' : 'Table salt, solid' }], { x: cardBox.x, y: cardBox.y, w: cardBox.w, h: th }, { theme: t, maxTile: 190 })) {
        card(g, t, { x: cardBox.x, y: cardBox.y + th + 6, w: cardBox.w, h: cardBox.h - th - 6 }, `${el.formula}: ${el.name[lang]}`, lines);
      } else card(g, t, cardBox, `${el.formula}: ${el.name[lang]}`, lines);
    }

    function drawPrediction(g: CanvasRenderingContext2D, t: ChemTheme, box: Box) {
      drawCard(g, { x: box.x, y: box.y, w: box.w, h: Math.min(box.h, 56 + 2 * 64) }, t, t.series[3]);
      subText(g, de ? 'Erst vorhersagen' : 'Predict first', box.x + 14, box.y + 18, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
      const items = predictionItems();
      const roles = redoxRoleColors(t);
      const rowY = (i: number) => box.y + 56 + i * 64;
      subText(g, de ? 'Was entsteht am Minuspol?' : 'What forms at the negative pole?', box.x + 14, rowY(0) - 10, { size: 12.5, family: t.font, weight: 700, color: roles.red, align: 'left', baseline: 'middle' });
      buttons.push(...drawButtonRow(g, t, box.x + 14, rowY(0) + 2, box.w - 28, items.cat, p.pk === 'none' ? null : `pk:${p.pk}`, roles.red));
      subText(g, de ? 'Was entsteht am Pluspol?' : 'What forms at the positive pole?', box.x + 14, rowY(1) - 10, { size: 12.5, family: t.font, weight: 700, color: roles.ox, align: 'left', baseline: 'middle' });
      buttons.push(...drawButtonRow(g, t, box.x + 14, rowY(1) + 2, box.w - 28, items.an, p.pa === 'none' ? null : `pa:${p.pa}`, roles.ox));
    }

    /** Rückmeldung zur Vorhersage (nach beiden Antworten). */
    function predictionFeedback(t: ChemTheme, res: ReturnType<typeof products>): PanelLine | null {
      if (p.mode !== 'versuch' || !p.ask || p.pk === 'none' || p.pa === 'none') return null;
      const okC = p.pk === res.atCathode.key;
      const okA = p.pa === res.atAnode.key;
      const text = okC && okA
        ? de
          ? 'Vorhersage richtig.'
          : 'Prediction correct.'
        : de
          ? `Vorhersage ${okC ? 'am Minuspol richtig' : 'am Minuspol falsch'}, ${okA ? 'am Pluspol richtig' : 'am Pluspol falsch'}.`
          : `Prediction ${okC ? 'right' : 'wrong'} at the negative pole, ${okA ? 'right' : 'wrong'} at the positive pole.`;
      return { text, bold: true, color: okC && okA ? t.series[2] : t.series[1] };
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Wasserzerlegung                                         */
    /* -------------------------------------------------------------- */

    function renderWater(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0, 0.5);
      const places = devicePlaces(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: images().bench }, places.base);
      const e = currentElectrolyte();
      const res = products();
      const I = current();
      const nH2 = productMoles(res.atCathode, charge);
      const nO2 = productMoles(res.atAnode, charge);
      const vH2 = gasVolumeMl(nH2);
      const vO2 = gasVolumeMl(nO2);
      const hbox = { x: b.scene.x + b.scene.w * 0.35, y: b.scene.y + 30, w: b.scene.w * 0.36, h: places.base - b.scene.y - 40 };
      const hl = hofmannLayout(hbox, 50);
      // Indikatorfarben: am Minuspol basisch, am Pluspol sauer (mit der Ladung stärker)
      const k = Math.min(1, charge / 60);
      const base = pH();
      const colorAt = (ph: number) => (p.ind && e.key === 'na2so4' ? universalColor(palette, ph, t) : liquidColor(t));
      const colors = { left: colorAt(base + 4 * k), mid: colorAt(base), right: colorAt(base - 4 * k) };
      drawHofmann(g, hl, { theme: t, lang, vLeft: vH2, vRight: vO2, colors, hideVolumes: ctx.isHidden('amount') });
      // Elektroden unten in den Messrohren
      const ew = hl.tube * 0.5;
      for (const x of [hl.left, hl.right]) drawRod(g, { x, top: hl.bottom - hl.tube * 2.6, bottom: hl.bottom - hl.tube * 0.7, w: ew, kind: 'pt', theme: t, image: images().pt });
      const rate = Math.min(1, I / 0.4);
      const gasTop = (v: number) => hl.y0 + ((hl.yFull - hl.y0) * Math.min(hl.capacity, v)) / hl.capacity;
      drawBubbles(g, { x: hl.left, w: ew, from: hl.bottom - hl.tube, to: gasTop(vH2) + 4, rate, time, theme: t, seed: 3 });
      drawBubbles(g, { x: hl.right, w: ew, from: hl.bottom - hl.tube, to: gasTop(vO2) + 4, rate: rate * 0.5, time, theme: t, seed: 4 });
      const catTop = { x: hl.left, y: hl.bottom + hl.tube * 0.3 };
      const anTop = { x: hl.right, y: hl.bottom + hl.tube * 0.3 };
      drawCircuit(g, t, { ...places, tube: hbox }, catTop, anTop, I, 1, ctx.isHidden('I'));
      if (p.roles) poleRow(g, t, hl.left, hl.right, places.base + 32);
      // Gasnachweis
      if (test) {
        const prog = Math.min(1, (time - test.start) / 2.5);
        const x = test.kind === 'pop' ? hl.left : hl.right;
        const v = test.kind === 'pop' ? vH2 : vO2;
        const enough = v > 2;
        const text = !enough
          ? de
            ? 'zu wenig Gas'
            : 'too little gas'
          : test.kind === 'pop'
            ? de
              ? 'Plopp! Wasserstoff'
              : 'Pop! Hydrogen'
            : de
              ? 'Span glüht auf: Sauerstoff'
              : 'Splint relights: oxygen';
        drawGasTest(g, { x, y: hl.top - hl.tube * 1.1, minLabelY: b.scene.y + 16, size: hl.tube * 2.2, kind: test.kind, progress: enough ? prog : 1, theme: t, pal: palette, text });
        if (prog >= 1 && time - test.start > 4) test = null;
      }
      card(g, t, { x: b.top.x, y: b.top.y, w: b.top.w, h: b.card.y + b.card.h - b.top.y }, de ? 'Wasserzerlegung (Hofmann-Apparat)' : 'Splitting water (Hofmann apparatus)', waterLines(panelContext(t), e, res, vH2, vO2, I, ctx.isHidden('amount'), ctx.isHiddenByTask('prod')));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Zersetzungsspannung                                     */
    /* -------------------------------------------------------------- */

    const pointsSignature = () => `${currentElectrolyte().key}|${conc()}|${material('cat')}|${material('an')}`;

    const seriesPoints = (): { U: number; I: number }[] => {
      const s = cell();
      const out: { U: number; I: number }[] = [];
      for (let U = 0; U <= 4 + 1e-9; U += 0.25) out.push({ U: Math.round(U * 100) / 100, I: currentAt(s, U) });
      return out;
    };

    function renderCurve(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.48, 0.46);
      const places = devicePlaces(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: images().bench }, places.base);
      const res = products();
      const I = current();
      const tops = drawTubeScene(g, t, places, res, I, false);
      drawCircuit(g, t, places, tops.cath, tops.an, I, 0.5, ctx.isHidden('I'));
      tubePoles(g, t, places);
      const fit = fitDecomposition(points);
      const hideFit = ctx.isHidden('Uz');
      const Imax = Math.max(0.05, ...points.map((q) => q.I), currentAt(cell(), 4)) * 1000;
      const yMax = Math.ceil((Imax * 1.1) / 50) * 50;
      const chartPoints: ChartPoint[] = points.map((q) => ({ x: q.U, y: q.I * 1000, color: t.series[0]!, r: 4.5 }));
      if (!ctx.isHidden('I')) chartPoints.push({ x: p.uk, y: I * 1000, color: t.series[1]!, ring: true });
      const series: ChartSeries[] = [];
      if (fit && !hideFit) {
        const Uend = 4;
        series.push({ points: [[fit.Uz, 0], [Uend, (fit.intercept + fit.slope * Uend) * 1000]], color: t.series[0]!, width: 1.8, dash: [6, 4], label: de ? 'Ausgleichsgerade' : 'Best-fit line' });
      }
      drawChart(g, b.top, {
        theme: t,
        title: de ? 'Strom-Spannungs-Kurve' : 'Current–voltage curve',
        xLabel: 'U in V',
        yLabel: 'I in mA',
        xMin: 0,
        xMax: 4,
        yMin: 0,
        yMax,
        xStep: 0.5,
        fmtX: (v) => ctx.fmt.num(v, 1),
        fmtY: (v) => ctx.fmt.num(v, 0),
        series,
        points: chartPoints,
        vMarks: [
          ...(fit && !hideFit ? [{ value: fit.Uz, color: t.series[3]!, label: `U_Z ≈ ${ctx.fmt.fixed(fit.Uz, 2)} V` }] : []),
          ...(!ctx.isHidden('Urev') ? [{ value: res.Urev, color: t.muted, dash: [3, 3], label: de ? 'Gegenspannung' : 'Back voltage' }] : []),
        ],
      });
      card(g, t, b.card, de ? 'Zersetzungsspannung' : 'Decomposition voltage', curveLines(panelContext(t), res, pH(), fit, hideFit, ctx.isHiddenByTask('Uz')));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Abscheidung                                             */
    /* -------------------------------------------------------------- */

    function renderCompetition(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const res = competition();
      const hide = ctx.isHidden('prod');
      const ladder: Box = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.58 } : { x: pad, y: pad, w: W * 0.6 - pad, h: H - 2 * pad };
      const cardBox: Box = narrow ? { x: pad, y: ladder.y + ladder.h + 8, w: W - 2 * pad, h: H - ladder.h - 2 * pad - 8 } : { x: W * 0.6 + 6, y: pad, w: W * 0.4 - pad - 6, h: H - 2 * pad };
      drawCompetitionLadder(g, ladder, { theme: t, lang, res, hideValues: ctx.isHidden('Uz'), hideWinner: hide, withEta: p.eta });
      const e = currentElectrolyte();
      const lines = competitionLines(panelContext(t), res, pH(), p.eta, hide);
      const c = conc();
      lines.unshift({
        label: de ? 'Lösung' : 'Solution',
        text: `${e.formula}, c = ${ctx.fmt.num(c, c < 0.1 ? 3 : 2)} mol/L, pH ${ctx.fmt.num(pH(), 1)}${pH() === 7 && e.key !== 'na2so4' && e.key !== 'nacl' ? (de ? ' (angenommen)' : ' (assumed)') : ''} · ${de ? 'Kathode' : 'cathode'} ${overpotentialData(material('cat')).name[lang]}, ${de ? 'Anode' : 'anode'} ${overpotentialData(material('an')).name[lang]}${adv() ? `, j = ${p.j} mA/cm²` : ''}`,
      });
      card(g, t, cardBox, de ? 'Welche Reaktion läuft ab?' : 'Which reaction takes place?', lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Raffination                                             */
    /* -------------------------------------------------------------- */

    function renderRefine(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.5, 0.48);
      const places = devicePlaces(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: images().bench }, places.base);
      const raw = rawCopper(p.imp / 100);
      const slimeMass = refine.slime.ag + refine.slime.au;
      const tankBox = { x: b.scene.x + b.scene.w * 0.25, y: b.scene.y + b.scene.h * 0.3, w: b.scene.w * 0.72, h: places.base - b.scene.y - b.scene.h * 0.3 };
      const k = tankLayout(tankBox, !!images().wanne);
      const liquid = aqueousColor('blue', Math.max(0.3, 0.9 + Math.max(-0.5, refine.dCu * 4)), t);
      drawTank(g, k, { theme: t, liquid, anodeScale: 1 - refine.anodeLoss / ANODE_MASS, cathodeScale: 1 + refine.cathodeCu / (ANODE_MASS * 0.4), slime: Math.min(1, slimeMass / 0.5), images: images(), time });
      const supplyBox = { x: b.scene.x + 6, y: places.base - places.supply.h, w: places.supply.w, h: places.supply.h };
      const term = drawSupply(g, { ...supplyBox, theme: t, image: images().supply, value: `${ctx.fmt.fixed(0.3, 1)} V`, fraction: 0.3 / 12, on: true });
      deviceName(g, t, de ? 'Netzgerät' : 'Power supply', supplyBox.x + supplyBox.w / 2, places.base + 32);
      const playing = ctx.clock.playing;
      drawWire(g, term.plus, { x: k.anodeX, y: k.plateTop }, { color: t.series[1]!, theme: t, sag: -70, electrons: playing, phase: flow % 1, dir: -1 });
      drawWire(g, term.minus, { x: k.cathodeX, y: k.plateTop }, { color: t.text, theme: t, sag: -110, electrons: playing, phase: flow % 1 });
      const roles = redoxRoleColors(t);
      // Beschriftung neben den Platten (die Kabel kommen von oben links)
      poleName(g, t, de ? '+ Rohkupfer' : '+ crude copper', k.anodeX - 10, k.plateTop + 16, roles.ox, -1);
      poleName(g, t, de ? '− Reinkupfer' : '− pure copper', k.cathodeX + 10, k.plateTop + 16, roles.red, 1, b.scene.x + b.scene.w - 4);
      if (slimeMass > 0 && !ctx.isHiddenByTask('prod')) deviceName(g, t, de ? 'Anodenschlamm' : 'Anode slime', k.anodeX, Math.min(k.y + k.h + 14, places.base + 32));
      const Ecu = REFINE_METALS.find((m) => m.key === 'cu')!.E0;
      drawRefineLadder(g, b.top, { theme: t, lang, metals: REFINE_METALS, Eanode: Ecu + REFINE_SHIFT, Ecathode: Ecu - REFINE_SHIFT, hide: ctx.isHidden('prod') });
      card(g, t, b.card, de ? 'Kupferraffination' : 'Copper refining', refineLines(panelContext(t), raw, refine, ctx.isHidden('amount'), ctx.isHiddenByTask('prod')));
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                          */
    /* -------------------------------------------------------------- */

    return {
      update(changed, source) {
        if (['mode', 'el', 'wel', 'lc', 'cat', 'an', 'imp', 'lvl'].some((k) => changed.has(k))) resetRun();
        if (pointsSignature() !== pointsKey) {
          points = [];
          pointsKey = pointsSignature();
        }
        if (source === 'input' && ['el', 'cat', 'an', 'lc', 'mode'].some((k) => changed.has(k)) && (p.pk !== 'none' || p.pa !== 'none')) ctx.set({ pk: 'none', pa: 'none' });
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if ((p.mode === 'versuch' || p.mode === 'wasser') && !predicting()) {
          const I = current();
          if (I > 1e-6) {
            charge += I * dt * Number(p.speed);
            flow += dt * 0.8;
          }
          if (p.mode === 'wasser' && gasVolumeMl(productMoles(products().atCathode, charge)) >= 50) ctx.clock.pause();
          updateReadouts();
        } else if (p.mode === 'raffi') {
          if (refine.anodeLoss < ANODE_MASS * 0.6) {
            refine = advanceRefine(rawCopper(p.imp / 100), refine, p.Ir * dt * REFINE_SPEED);
            flow += dt * 0.8;
          } else ctx.clock.pause();
          updateReadouts();
        }
      },
      resetTime() {
        resetRun();
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        palette = readIndicatorColors();
        const W = surface.width;
        const H = surface.height;
        const narrow = W / H < 1.2;
        buttons = [];
        if (p.mode === 'versuch') renderExperiment(g, t, W, H, narrow);
        else if (p.mode === 'wasser') renderWater(g, t, W, H, narrow);
        else if (p.mode === 'kurve') renderCurve(g, t, W, H, narrow);
        else if (p.mode === 'abscheid') renderCompetition(g, t, W, H, narrow);
        else renderRefine(g, t, W, H, narrow);
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'disconnect' && p.mode === 'versuch') {
          disconnected = !disconnected;
          if (disconnected) ctx.clock.pause();
        } else if ((id === 'pop' || id === 'splint') && p.mode === 'wasser') {
          test = { kind: id, start: time };
          if (!ctx.clock.playing) ctx.clock.play();
        } else if (id === 'record' && p.mode === 'kurve') {
          const U = Math.round(p.uk * 100) / 100;
          points = [...points.filter((q) => Math.abs(q.U - U) > 1e-6), { U, I: current() }].sort((a, b) => a.U - b.U);
        } else if (id === 'series' && p.mode === 'kurve') points = seriesPoints();
        else if (id === 'clear') points = [];
        updateReadouts();
        ctx.requestRender();
      },
      hiddenChange() {
        updateReadouts();
      },
      destroy: () => surface.destroy(),
    };
  },
});

// Nur für Tests: Hilfen, die keinen Zustand brauchen
export const _internal = { cellResistance, plainVolt, mixColor };
