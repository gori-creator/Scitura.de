import { defineSimulation, drawCard, Surface, TapTarget, subText } from '../../../sim-core';
import { formatSci, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import { drawChart, type ChartPoint, type ChartSeries } from './chart';
import {
  advanceConc,
  analyzeCell,
  cellAtFraction,
  concCellAnode,
  concCellAt,
  concCellEnd,
  concCellSigned,
  concCellVoltage,
  fitLine,
  initialConcRun,
  kelvin,
  kspCellVoltage,
  kspFromVoltage,
  logRatio,
  METAL_PAIRS,
  meterRound,
  pairOption,
  pairPotential,
  PAIRS,
  PH_PAIRS,
  phPotential,
  SALTS,
  saltOption,
  SERIES_LOGS,
  silverOverPrecipitate,
  slope,
  tintStrength,
  zFromSlope,
  type CellAnalysis,
  type ConcCellRun,
  type ConcCellSetup,
  type HalfState,
  type PairConc,
  type PairOption,
  type Side,
} from './model';
import { cellLines, concCellLines, concValue, drawPotentialScale, halfCellLines, kspLines, phLines, poleText, type PanelContext } from './panels';
import { drawElectrodeLens } from './particles';
import { drawScene, type BeakerSpec, type SceneImages, type SceneLayout } from './scene';
import { concPowerText, drawLinesCard, inRect, signedVolt, wrapLines, type Box, type Loc, type PanelLine } from './util';

/**
 * Nernst-Gleichung und Konzentrationszellen (Chemie, Schwerpunkt Nr. 5).
 *
 * Ansichten:
 * - Halbzelle: ein Redoxpaar gegen die Standard-Wasserstoff-Halbzelle,
 *   Konzentration regeln, Messpunkte auf der Nernst-Geraden, z aus der Steigung.
 * - Konzentrationszelle: gleiches Metall, zwei Konzentrationen; Vorhersage
 *   des Minuspols, Betrieb mit Widerstand bis zum Ausgleich (echte Zeitachse).
 * - Zelle: zwei verschiedene Halbzellen mit beliebigen Konzentrationen;
 *   Potenzialachse, vertieft ΔE über lg Q mit lg K, Betrieb bis Q = K.
 * - pH: Redoxpaare mit H⁺ als Geraden E(pH); Messkette mit Wasserstoff-Halbzelle.
 * - Löslichkeit: Silber-Konzentrationszelle mit gesättigter AgX-Lösung → K_L.
 *
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/nernst.md`.
 */

const L = (de: string, en: string): Loc => ({ de, en });
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';

/** Regler für lg c: Anzeige als Konzentration. */
const concDisplay = (x: number, lang: 'de' | 'en') => concPowerText(10 ** x, lang);

const pairChoices = (list: readonly PairOption[]) =>
  list.map((o) => ({
    value: o.key,
    label: o.name,
    detail: L(`E° = ${o.cell.E0 < 0 ? '−' : '+'}${Math.abs(o.cell.E0).toFixed(2).replace('.', ',')} V`, `E° = ${o.cell.E0 < 0 ? '−' : '+'}${Math.abs(o.cell.E0).toFixed(2)} V`),
  }));

const SPEEDS = [
  { value: '36000', label: L('10 h je s', '10 h per s') },
  { value: '360000', label: L('100 h je s', '100 h per s') },
  { value: '3600000', label: L('1000 h je s', '1000 h per s') },
] as const;

/** Dauer des Zeitraffers in der Ansicht „Zelle“ (vom Start bis zum Gleichgewicht). */
const CELL_RUN_SECONDS = 8;

export default defineSimulation({
  id: 'nernst',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.42 },
  images: {
    bench: 'labortisch.webp',
    voltmeter: 'voltmeter.webp',
    zn: 'blech-zink.webp',
    cu: 'blech-kupfer.webp',
    ag: 'blech-silber.webp',
    fe: 'blech-eisen.webp',
    ni: 'blech-nickel.webp',
    pb: 'blech-blei.webp',
    pt: 'blech-platin.webp',
  },
  groups: [
    { id: 'cell', label: L('Halbzellen', 'Half-cells') },
    { id: 'run', label: L('Betrieb', 'Operation') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'halb', label: L('Halbzelle', 'Half-cell') },
        { value: 'konz', label: L('Konzentrationszelle', 'Concentration cell') },
        { value: 'zelle', label: L('Zelle', 'Cell') },
        { value: 'ph', label: L('pH', 'pH') },
        { value: 'loes', label: L('Löslichkeit', 'Solubility') },
      ],
      default: 'halb',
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
      help: (v) => (v.lvl === 'adv' ? L('Mit Eisen(III)/Eisen(II), Temperatur, lg Q und K, weiteren pH-abhängigen Paaren.', 'With iron(III)/iron(II), temperature, lg Q and K, more pH-dependent couples.') : null),
    },
    // Halbzelle
    { key: 'pair', type: 'choice', label: L('Redoxpaar', 'Redox couple'), options: pairChoices(PAIRS), default: 'cu', group: 'cell', display: 'menu', visibleIf: inMode('halb') },
    { key: 'c', type: 'number', label: L('Konzentration der oxidierten Form', 'Concentration of the oxidised form'), min: -6, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: inMode('halb') },
    { key: 'cred', type: 'number', label: L('Konzentration Fe²⁺', 'Concentration Fe²⁺'), min: -6, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: (v) => inMode('halb')(v) && v.pair === 'fe3' },
    // Konzentrationszelle
    { key: 'metal', type: 'choice', label: L('Metall', 'Metal'), options: pairChoices(METAL_PAIRS), default: 'cu', group: 'cell', display: 'menu', visibleIf: inMode('konz') },
    // Zelle
    { key: 'l', type: 'choice', label: L('Linke Halbzelle', 'Left half-cell'), options: pairChoices(PAIRS), default: 'zn', group: 'cell', display: 'menu', visibleIf: inMode('zelle') },
    { key: 'r', type: 'choice', label: L('Rechte Halbzelle', 'Right half-cell'), options: pairChoices(PAIRS), default: 'cu', group: 'cell', display: 'menu', visibleIf: inMode('zelle') },
    { key: 'cl', type: 'number', label: L('Konzentration links', 'Concentration left'), min: -8, max: 0, step: 0.1, default: -3, display: concDisplay, group: 'cell', visibleIf: inMode('konz', 'zelle') },
    { key: 'cr', type: 'number', label: L('Konzentration rechts', 'Concentration right'), min: -8, max: 0, step: 0.1, default: 0, display: concDisplay, group: 'cell', visibleIf: inMode('konz', 'zelle') },
    { key: 'dl', type: 'number', label: L('Fe²⁺ links', 'Fe²⁺ left'), min: -8, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: (v) => inMode('zelle')(v) && v.l === 'fe3' },
    { key: 'dr', type: 'number', label: L('Fe²⁺ rechts', 'Fe²⁺ right'), min: -8, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: (v) => inMode('zelle')(v) && v.r === 'fe3' },
    // pH
    { key: 'pH', type: 'number', label: L('pH-Wert der Probe', 'pH of the sample'), min: 0, max: 14, step: 0.1, default: 0, group: 'cell', visibleIf: inMode('ph') },
    // Löslichkeit
    {
      key: 'salt',
      type: 'choice',
      label: L('Schwer lösliches Salz', 'Sparingly soluble salt'),
      options: SALTS.map((s) => ({ value: s.key, label: L(`${s.formula} in ${s.anion.salt}-Lösung`, `${s.formula} in ${s.anion.salt} solution`) })),
      default: 'agcl',
      group: 'cell',
      visibleIf: inMode('loes'),
    },
    { key: 'ag', type: 'number', label: L('c(Ag⁺) in der Silbernitratlösung', 'c(Ag⁺) in the silver nitrate solution'), min: -3, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: inMode('loes') },
    { key: 'x', type: 'number', label: L('c(Halogenid) über dem Niederschlag', 'c(halide) above the precipitate'), min: -3, max: 0, step: 0.1, default: -1, display: concDisplay, group: 'cell', visibleIf: inMode('loes') },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 60, step: 1, default: 25, unit: '°C', group: 'cell', visibleIf: isAdv },
    // Betrieb
    {
      key: 'R',
      type: 'choice',
      label: L('Widerstand', 'Resistor'),
      options: [
        { value: 'off', label: L('keiner (nur messen)', 'none (measure only)') },
        { value: '10', label: L('10 Ω', '10 Ω') },
        { value: '100', label: L('100 Ω', '100 Ω') },
        { value: '1000', label: L('1000 Ω', '1000 Ω') },
      ],
      default: 'off',
      group: 'run',
      visibleIf: inMode('konz'),
    },
    { key: 'speed', type: 'choice', label: L('Zeitraffer', 'Time-lapse'), options: SPEEDS, default: '3600000', group: 'run', visibleIf: (v) => inMode('konz')(v) && v.R !== 'off' },
    // Anzeige
    { key: 'pts', type: 'boolean', label: L('Messreihe 1 … 10⁻⁶ mol/L einzeichnen', 'Plot measurements 1 … 10⁻⁶ mol/L'), default: false, group: 'show', visibleIf: inMode('halb'), spoiler: true },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe statt Diagramm', 'Particle lens instead of chart'), default: false, group: 'show', visibleIf: inMode('halb', 'konz') },
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen: Wo ist der Minuspol?', 'Predict first: where is the negative pole?'), default: false, group: 'show', visibleIf: inMode('konz', 'zelle') },
    {
      key: 'pred',
      type: 'choice',
      label: L('Meine Vorhersage (Minuspol)', 'My prediction (negative pole)'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'left', label: L('links', 'left') },
        { value: 'right', label: L('rechts', 'right') },
      ],
      default: 'none',
      group: 'show',
      visibleIf: (v) => v.ask === true && inMode('konz', 'zelle')(v),
    },
    { key: 'roles', type: 'boolean', label: L('Pole beschriften', 'Label poles'), default: true, group: 'show', spoiler: true, visibleIf: inMode('konz', 'zelle', 'loes') },
    { key: 'states', type: 'boolean', label: L('Zustandsangaben (s), (aq)', 'State symbols (s), (aq)'), default: true, group: 'show', visibleIf: inMode('zelle') },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'E', label: L('Elektrodenpotenzial', 'Electrode potential'), spoiler: true },
    { key: 'U', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'pole', label: L('Minuspol (Anode)', 'Negative pole (anode)'), spoiler: true, ignoresResultsParam: true },
    { key: 'z', label: L('z aus der Steigung', 'z from the slope'), spoiler: true },
    { key: 'dG', label: L('Freie Reaktionsenthalpie', 'Gibbs energy'), spoiler: true },
    { key: 'K', label: L('Gleichgewichtskonstante', 'Equilibrium constant'), spoiler: true },
    { key: 'Ksp', label: L('Löslichkeitsprodukt', 'Solubility product'), spoiler: true },
  ],
  presets: [
    { id: 'cu-001', label: L('Kupfer bei 0,01 mol/L', 'Copper at 0.01 mol/L'), values: { mode: 'halb', pair: 'cu', c: -2 } },
    { id: 'ag-series', label: L('Messreihe Silber (z = 1)', 'Silver series (z = 1)'), values: { mode: 'halb', pair: 'ag', pts: true, c: -3 } },
    { id: 'cu-series', label: L('Messreihe Kupfer (z = 2)', 'Copper series (z = 2)'), values: { mode: 'halb', pair: 'cu', pts: true, c: -3 } },
    { id: 'lens-dilute', label: L('Teilchen: verdünnte Zinklösung', 'Particles: dilute zinc solution'), values: { mode: 'halb', pair: 'zn', c: -5, lens: true } },
    { id: 'fe3', label: L('Eisen(III)/Eisen(II) an Platin', 'Iron(III)/iron(II) on platinum'), values: { mode: 'halb', lvl: 'adv', pair: 'fe3', c: -1, cred: -2 } },
    { id: 'conc', label: L('Kupfer-Konzentrationszelle 1 : 0,001', 'Copper concentration cell 1 : 0.001'), values: { mode: 'konz', metal: 'cu', cl: -3, cr: 0 } },
    { id: 'conc-predict', label: L('Konzentrationszelle: Minuspol vorhersagen', 'Concentration cell: predict the negative pole'), values: { mode: 'konz', metal: 'ag', cl: 0, cr: -2, ask: true, lens: true } },
    { id: 'conc-run', label: L('Konzentrationszelle im Betrieb', 'Concentration cell in operation'), values: { mode: 'konz', metal: 'cu', cl: -3, cr: 0, R: '10', speed: '3600000' } },
    { id: 'daniell', label: L('Daniell-Element 0,1 und 0,001 mol/L', 'Daniell cell 0.1 and 0.001 mol/L'), values: { mode: 'zelle', l: 'zn', r: 'cu', cl: -1, cr: -3 } },
    { id: 'reversal', label: L('Umpolung Kupfer/Silber', 'Reversal copper/silver'), values: { mode: 'zelle', lvl: 'adv', l: 'cu', r: 'ag', cl: 0, cr: -8 } },
    { id: 'equilibrium', label: L('Daniell-Element bis zum Gleichgewicht', 'Daniell cell to equilibrium'), values: { mode: 'zelle', lvl: 'adv', l: 'zn', r: 'cu', cl: 0, cr: 0 } },
    { id: 'ph7', label: L('Wasserstoff-Halbzelle bei pH 7', 'Hydrogen half-cell at pH 7'), values: { mode: 'ph', pH: 7 } },
    { id: 'mno4', label: L('Permanganat und Chlorid bei pH 3', 'Permanganate and chloride at pH 3'), values: { mode: 'ph', lvl: 'adv', pH: 3 } },
    { id: 'agcl', label: L('Löslichkeitsprodukt von Silberchlorid', 'Solubility product of silver chloride'), values: { mode: 'loes', lvl: 'adv', salt: 'agcl', ag: -1, x: -1 } },
    { id: 'agi', label: L('Silberiodid: winzige Konzentration', 'Silver iodide: tiny concentration'), values: { mode: 'loes', lvl: 'adv', salt: 'agi', ag: -1, x: -1 } },
    { id: 'hot', label: L('Steigung bei 60 °C', 'Slope at 60 °C'), values: { mode: 'halb', lvl: 'adv', pair: 'ag', pts: true, T: 60 } },
  ],
  actions: [
    { id: 'record', label: L('Messwert eintragen', 'Record value'), visibleIf: inMode('halb') },
    { id: 'clear', label: L('Messpunkte löschen', 'Clear points'), visibleIf: inMode('halb') },
  ],
  hint: (v) =>
    v.mode === 'halb'
      ? L('Konzentration ändern und „Messwert eintragen“: Die Punkte liegen auf einer Geraden.', 'Change the concentration and “Record value”: the points lie on a straight line.')
      : v.mode === 'konz'
        ? v.ask
          ? L('Tippe auf die Elektrode, die du für den Minuspol hältst.', 'Tap the electrode you think is the negative pole.')
          : L('Mit Widerstand startet Abspielen den Betrieb; die Zeitachse ist echt.', 'With a resistor, play starts the operation; the time axis is real.')
        : v.mode === 'zelle'
          ? L('Abspielen: Die Reaktion läuft, bis ΔE = 0 ist (Zeitraffer ohne Zeitachse).', 'Play: the reaction runs until ΔE = 0 (time-lapse without a time axis).')
          : v.mode === 'ph'
            ? L('pH-Regler bewegen: Paare mit H⁺ in der Gleichung verschieben sich, die anderen nicht.', 'Move the pH slider: couples with H⁺ in the equation shift, the others do not.')
            : L('Aus der gemessenen Spannung folgt die winzige Silberionen-Konzentration.', 'The tiny silver ion concentration follows from the measured voltage.'),
  strings: {
    de: { canvas: 'Messaufbau mit zwei Halbzellen, Salzbrücke und Voltmeter; daneben Diagramm, Teilchen-Lupe oder Rechenweg zur Nernst-Gleichung.' },
    en: { canvas: 'Set-up with two half-cells, salt bridge and voltmeter; alongside a chart, particle lens or the working for the Nernst equation.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';

    let time = 0;
    let flow = 0;
    /** Messpunkte der Ansicht „Halbzelle“ (lg-Verhältnis, E). */
    let points: { x: number; y: number }[] = [];
    let pointsKey = '';
    /** Konzentrationszelle im Betrieb. */
    let concRun: ConcCellRun = initialConcRun();
    let concHistory: { t: number; U: number }[] = [];
    /** Fortschritt der Zelle 0 … 1 (Anteil des Spannungsabfalls). */
    let cellProgress = 0;
    let layout: SceneLayout | null = null;

    const T = () => (p.lvl === 'adv' ? kelvin(p.T) : 298.15);
    const adv = () => p.lvl === 'adv';

    const panelContext = (t: ChemTheme): PanelContext => ({ theme: t, lang, states: p.states, advanced: adv(), T: T() });
    const images = (): SceneImages => ({
      bench: ctx.images.get('bench'),
      voltmeter: ctx.images.get('voltmeter'),
      plate: (sym: string) => ctx.images.get(sym.toLowerCase()),
    });

    /* -------------------------------------------------------------- */
    /* Zustände je Ansicht                                             */
    /* -------------------------------------------------------------- */

    /** Paar der Halbzelle; Fe³⁺/Fe²⁺ nur im vertieften Niveau (sonst Kupfer). */
    const halfPair = (): PairOption => {
      const o = pairOption(p.pair);
      return o.advanced && !adv() ? pairOption('cu') : o;
    };
    const halfConc = (): PairConc => {
      const o = halfPair();
      return o.red.aqueous ? { ox: 10 ** p.c, red: 10 ** p.cred } : { ox: 10 ** p.c };
    };

    const cellHalf = (side: Side): HalfState => {
      let o = pairOption(side === 'left' ? p.l : p.r);
      if (o.advanced && !adv()) o = pairOption(side === 'left' ? 'zn' : 'cu');
      const ox = 10 ** (side === 'left' ? p.cl : p.cr);
      const c: PairConc = o.red.aqueous ? { ox, red: 10 ** (side === 'left' ? p.dl : p.dr) } : { ox };
      return { opt: o, c };
    };
    /** Zelle zum aktuellen Fortschritt (0 = Startkonzentrationen). */
    const cellNow = (): { left: HalfState; right: HalfState } => {
      const l = cellHalf('left');
      const r = cellHalf('right');
      if (cellProgress <= 0) return { left: l, right: r };
      const pr = cellAtFraction(l, r, cellProgress, T());
      return { left: pr.left, right: pr.right };
    };

    const concMetal = (): PairOption => {
      const o = pairOption(p.metal);
      return o.red.aqueous ? pairOption('cu') : o;
    };
    const concSetup = (): ConcCellSetup => ({ z: concMetal().cell.z, cLeft: 10 ** p.cl, cRight: 10 ** p.cr, V: 0.05, T: T(), R: p.R === 'off' ? Infinity : Number(p.R) });
    const concNow = () => concCellAt(concSetup(), concRun.ne);
    const concRunning = () => p.R !== 'off' && !concRun.done && concCellAnode(10 ** p.cl, 10 ** p.cr) !== null;

    /** Vorhersage offen: Ergebnis (Pole, Spannung) verdeckt. */
    const predicting = () => p.ask && p.pred === 'none' && (p.mode === 'konz' || p.mode === 'zelle');

    const resetAll = () => {
      concRun = initialConcRun();
      concHistory = [];
      cellProgress = 0;
      time = 0;
    };

    /* -------------------------------------------------------------- */
    /* Ausgaben                                                        */
    /* -------------------------------------------------------------- */

    const halfE = () => pairPotential(halfPair(), halfConc(), T());

    /** Messpunkte der Messreihe (falls eingeschaltet) und eigene. */
    const seriesPoints = (): { x: number; y: number }[] => {
      if (!p.pts) return [];
      const o = halfPair();
      return SERIES_LOGS.map((lg) => {
        const c: PairConc = o.red.aqueous ? { ox: 10 ** lg, red: 10 ** p.cred } : { ox: 10 ** lg };
        return { x: logRatio(o, c), y: pairPotential(o, c, T()) };
      });
    };
    const allPoints = () => {
      const own = points.filter((q) => !seriesPoints().some((s) => Math.abs(s.x - q.x) < 1e-6));
      return [...seriesPoints(), ...own];
    };

    const cellAnalysis = (): CellAnalysis => {
      const n = cellNow();
      return analyzeCell(n.left, n.right, T());
    };

    const kspSalt = () => saltOption(p.salt);
    const kspU = () => meterRound(kspCellVoltage(kspSalt(), 10 ** p.ag, 10 ** p.x, T()));

    const updateReadouts = () => {
      const out = new Map<string, string | null>([
        ['E', null],
        ['U', null],
        ['pole', null],
        ['z', null],
        ['dG', null],
        ['K', null],
        ['Ksp', null],
      ]);
      if (p.mode === 'halb') {
        out.set('E', `E = ${signedVolt(halfE(), lang, 3)}`);
        const fit = fitLine(allPoints());
        if (fit) out.set('z', `z = ${zFromSlope(fit.slope, T())} (${de ? 'Steigung' : 'slope'} ${ctx.fmt.fixed(fit.slope, 4)} V)`);
      } else if (p.mode === 'konz') {
        const c = concNow();
        const U = concCellVoltage(concSetup(), concRun.ne);
        if (!predicting()) {
          out.set('U', `U = ${ctx.fmt.fixed(U, 3)} V`);
          out.set('pole', poleText(concCellAnode(c.cLeft, c.cRight), lang));
        }
      } else if (p.mode === 'zelle') {
        const a = cellAnalysis();
        if (!predicting()) {
          out.set('U', `ΔE = ${ctx.fmt.fixed(Math.abs(a.signed), 3)} V`);
          out.set('pole', poleText(a.cathode ? (a.cathode === 'left' ? 'right' : 'left') : null, lang));
        }
        if (adv() && a.cathode && !predicting()) {
          out.set('dG', `ΔᵣG = ${ctx.fmt.num(a.dG, 1)} kJ/mol (z = ${a.standard.z})`);
          out.set('K', `lg K = ${ctx.fmt.fixed(a.standard.lgK, 1)} (${de ? 'Standardrichtung' : 'standard direction'})`);
        }
      } else if (p.mode === 'ph') {
        out.set('U', `U = ${ctx.fmt.fixed(slope(T()) * p.pH, 3)} V`);
        out.set('E', `E(H⁺/H₂) = ${signedVolt(phPotential(PH_PAIRS[0]!, p.pH, T()), lang, 3)}`);
      } else {
        const U = kspU();
        out.set('U', `U = ${ctx.fmt.fixed(U, 3)} V`);
        out.set('Ksp', `K_L = ${formatSci(kspFromVoltage(U, 10 ** p.ag, 10 ** p.x, T()).Ksp, lang, 2)} mol²/L²`);
      }
      for (const [k, v] of out) ctx.readout(k, v);
    };

    /* -------------------------------------------------------------- */
    /* Bedienung auf der Fläche: Elektrode antippen (Vorhersage)       */
    /* -------------------------------------------------------------- */

    const choosePole = (side: Side) => {
      ctx.set({ pred: side });
      updateReadouts();
      ctx.requestRender();
    };

    const electrodeHit = (x: number, y: number): Side | null => {
      if (!layout) return null;
      for (const side of ['left', 'right'] as const) {
        const e = layout.electrode[side];
        const b = layout.beaker[side];
        const box = { x: Math.min(e.x - e.w * 1.5, b.x - b.w / 2), y: e.y - 10, w: Math.max(e.w * 3, b.w), h: b.y - e.y + 10 };
        if (inRect(box, x, y)) return side;
      }
      return null;
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked || !p.ask || !(p.mode === 'konz' || p.mode === 'zelle')) return null;
        const s = electrodeHit(x, y);
        return s ? `pole:${s}` : null;
      },
      onTap: (id) => choosePole(id.split(':')[1] as Side),
    });

    const keyTargets = () => {
      if (!layout || !p.ask || !(p.mode === 'konz' || p.mode === 'zelle')) {
        ctx.setKeyTargets([]);
        return;
      }
      const lay = layout;
      ctx.setKeyTargets(
        (['left', 'right'] as const).map((side) => ({
          id: `pole:${side}`,
          label: de ? `Minuspol ${side === 'left' ? 'links' : 'rechts'}` : `Negative pole ${side}`,
          rect: { x: lay.electrode[side].x - 20, y: lay.electrode[side].y, w: 40, h: lay.electrode[side].h },
          activate: () => choosePole(side),
        })),
      );
    };

    /* -------------------------------------------------------------- */
    /* Aufteilung der Fläche                                           */
    /* -------------------------------------------------------------- */

    function boxes(W: number, H: number, narrow: boolean, chartShare = 0.5): { scene: Box; chart: Box; card: Box } {
      const pad = 10;
      if (narrow) {
        const sh = H * 0.38;
        const ch = (H - sh) * chartShare * 0.88;
        return {
          scene: { x: 0, y: 0, w: W, h: sh },
          chart: { x: pad, y: sh + 4, w: W - 2 * pad, h: ch - 8 },
          card: { x: pad, y: sh + ch + 4, w: W - 2 * pad, h: H - sh - ch - 4 - pad },
        };
      }
      const sw = W * 0.5;
      const x0 = sw + 6;
      const w = W - x0 - pad;
      const ch = (H - 2 * pad) * chartShare;
      return {
        scene: { x: 0, y: 0, w: sw, h: H },
        chart: { x: x0, y: pad, w, h: ch - 5 },
        card: { x: x0, y: pad + ch + 5, w, h: H - 2 * pad - ch - 5 },
      };
    }

    /** Karte mit Zeilen; Platz nach Bedarf, höchstens die Box. */
    const card = (g: CanvasRenderingContext2D, t: ChemTheme, box: Box, title: string, lines: PanelLine[]) => {
      // Offene Vorhersage: verdeckte Zeilen sagen, warum
      drawLinesCard(g, t, box, title, lines, t.series[3], predicting() ? (de ? '(erst vorhersagen)' : '(predict first)') : '?');
    };

    /** Rückmeldung zur Vorhersage des Minuspols. */
    const predictionLine = (t: ChemTheme, anode: Side | null): PanelLine | null => {
      if (!p.ask || p.pred === 'none') return null;
      const right = anode === p.pred;
      return {
        text: right ? (de ? 'Vorhersage richtig.' : 'Prediction correct.') : de ? `Vorhersage falsch: Minuspol ist ${poleText(anode, lang)}.` : `Prediction wrong: the negative pole is ${poleText(anode, lang)}.`,
        color: right ? t.series[2] : t.series[1],
        bold: true,
      };
    };

    /* -------------------------------------------------------------- */
    /* Ansicht Halbzelle                                               */
    /* -------------------------------------------------------------- */

    const solutionText = (o: PairOption): string => o.solution[lang];

    function speBeaker(): BeakerSpec {
      return { kind: 'gas', electrode: 'Pt', tint: 'none', strength: 0, solution: de ? 'Salzsäure' : 'Hydrochloric acid', detail: 'c(H⁺) = 1 mol/L' };
    }

    function renderHalf(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, p.lens ? 0.6 : 0.52);
      const o = halfPair();
      const c = halfConc();
      const E = halfE();
      const hideE = ctx.isHidden('E');
      const detail = o.red.aqueous ? `${concValue(c.ox, lang)} : ${concValue(c.red ?? 1, lang)} mol/L` : `c(${o.ox.text}) = ${concValue(c.ox, lang)} mol/L`;
      layout = drawScene(g, {
        ...b.scene,
        theme: t,
        lang,
        left: { ...speBeaker(), note: de ? 'Standard-Wasserstoff-Halbzelle' : 'Standard hydrogen half-cell' },
        right: { kind: o.electrode === 'Pt' ? 'pt' : 'metal', electrode: o.electrode, tint: o.tint, strength: tintStrength(c.ox), solution: solutionText(o), detail },
        meterText: hideE ? '?' : ctx.fmt.fixed(E, 3),
        cathode: null,
        showRoles: false,
        resistor: null,
        flowing: false,
        flow: 0,
        images: images(),
        highlight: null,
        time,
      });
      if (p.lens) {
        drawLensBox(g, t, b.chart, o, Math.log10(c.ox), 0, 0, de ? `Lupe: ${o.electrode === 'Pt' ? 'Platin' : o.electrode}-Oberfläche` : `Lens: ${o.electrode === 'Pt' ? 'platinum' : o.electrode} surface`);
      } else {
        const k = slope(T()) / o.cell.z;
        const xMin = o.red.aqueous ? -6 : -6;
        const xMax = o.red.aqueous ? 6 : 0;
        const yLo = o.cell.E0 + k * xMin;
        const yHi = o.cell.E0 + k * xMax;
        const span = Math.max(0.2, yHi - yLo);
        const pts = allPoints();
        const chartPoints: ChartPoint[] = pts.map((q) => ({ x: q.x, y: q.y, color: t.series[0]!, r: 4.5 }));
        if (!hideE) chartPoints.push({ x: logRatio(o, c), y: E, color: t.series[1]!, ring: true, label: signedVolt(E, lang, 3) });
        const fit = fitLine(pts);
        const series: ChartSeries[] = [];
        if (!ctx.isHidden('z')) series.push({ points: [[xMin, yLo], [xMax, yHi]], color: t.muted, width: 2, dash: [6, 4], label: de ? 'Nernst-Gerade' : 'Nernst line' });
        if (fit && !ctx.isHidden('z')) series.push({ points: [[xMin, fit.intercept + fit.slope * xMin], [xMax, fit.intercept + fit.slope * xMax]], color: t.series[0]!, width: 1.6, label: de ? 'Ausgleichsgerade' : 'Best-fit line' });
        drawChart(g, b.chart, {
          theme: t,
          title: `${o.ox.text}/${o.red.text}: E ${de ? 'gegen' : 'vs'} ${o.red.aqueous ? 'lg (c(Ox)/c(Red))' : `lg c(${o.ox.text})`}`,
          xLabel: o.red.aqueous ? `lg (c(${o.ox.text})/c(${o.red.text}))` : `lg c(${o.ox.text})`,
          yLabel: 'E in V',
          xMin,
          xMax,
          yMin: yLo - span * 0.12,
          yMax: yHi + span * 0.12,
          xStep: 1,
          fmtX: (v) => ctx.fmt.num(v, 0),
          fmtY: (v) => ctx.fmt.fixed(v, 2),
          series,
          points: chartPoints,
          hMarks: [{ value: o.cell.E0, color: t.muted, label: `E° = ${signedVolt(o.cell.E0, lang)}` }],
        });
      }
      card(g, t, b.card, de ? 'Nernst-Gleichung' : 'Nernst equation', halfCellLines(panelContext(t), o, c, E, hideE, fitLine(allPoints()), ctx.isHidden('z')));
    }

    /** Karte über die ganze Fläche der Lupe (nicht nur um die Überschrift). */
    function lensCard(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, r: number) {
      drawCard(g, box, t);
      if (r < 60) {
        const rc = redoxRoleColors(t);
        const style = { size: 11.5, family: t.font, weight: 700, align: 'left' as const, baseline: 'middle' as const };
        const w = subText(g, de ? '→ Auflösen' : '→ dissolving', box.x + 14, box.y + 37, { ...style, color: rc.ox });
        subText(g, de ? '← Abscheiden' : '← depositing', box.x + 30 + w, box.y + 37, { ...style, color: rc.red });
      }
      subText(g, de ? 'Teilchen-Lupe (Modell)' : 'Particle lens (model)', box.x + 14, box.y + 18, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
    }

    /** Lupe(n) in einer Karte zeichnen; Unterschriften darunter. */
    function drawLensBox(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, o: PairOption, logC: number, logRef: number, net: number, title: string) {
      const r = Math.max(30, Math.min(box.w * 0.32, (box.h - 104) / 2));
      lensCard(g, t, box, r);
      const cx = box.x + box.w / 2;
      const cy = box.y + 48 + r + 16;
      const cap = drawElectrodeLens(g, { x: cx, y: cy, r, theme: t, lang, symbol: o.electrode === 'Pt' ? 'Pt' : o.red.text, ionText: o.ox.text, z: o.cell.z, logC, logCRef: logRef, net, time, title });
      const wrapped = cap.flatMap((line) => wrapLines(g, line, box.w - 28, `600 12px ${t.font}`));
      wrapped.forEach((line, i) => subText(g, line, cx, cy + r + 16 + i * 16, { size: 12, family: t.font, weight: 600, color: t.text, halo: t.bg, haloWidth: 3 }));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Konzentrationszelle                                     */
    /* -------------------------------------------------------------- */

    const fmtTime = (s: number): string => {
      const h = s / 3600;
      if (h < 48) return `${ctx.fmt.num(h, h < 10 ? 1 : 0)} h`;
      const d = h / 24;
      return de ? `${ctx.fmt.num(d, d < 10 ? 1 : 0)} Tagen` : `${ctx.fmt.num(d, d < 10 ? 1 : 0)} days`;
    };

    function renderConc(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, p.lens ? 0.56 : 0.5);
      const o = concMetal();
      const s = concSetup();
      const c = concNow();
      const anode = concCellAnode(c.cLeft, c.cRight);
      const startAnode = concCellAnode(s.cLeft, s.cRight);
      const U = concCellVoltage(s, concRun.ne);
      const hideU = ctx.isHidden('U') || predicting();
      const hidePoles = predicting() || ctx.isHiddenByTask('pole');
      const signed = concCellSigned(o.cell.z, c.cLeft, c.cRight, T());
      const end = concCellEnd(s);
      const frac = end > 0 ? Math.min(1, concRun.ne / end) : 0;
      const spec = (side: Side): BeakerSpec => {
        const cc = side === 'left' ? c.cLeft : c.cRight;
        const dep = startAnode ? (startAnode === side ? -frac : frac) * 0.8 : 0;
        return { kind: 'metal', electrode: o.electrode, tint: o.tint, strength: tintStrength(cc), solution: solutionText(o), detail: `c(${o.ox.text}) = ${concValue(cc, lang)} mol/L`, deposit: dep };
      };
      layout = drawScene(g, {
        ...b.scene,
        theme: t,
        lang,
        left: spec('left'),
        right: spec('right'),
        meterText: hideU ? '?' : ctx.fmt.fixed(signed, 3),
        cathode: hidePoles || !p.roles ? null : anode ? (anode === 'left' ? 'right' : 'left') : null,
        showRoles: p.roles && !hidePoles,
        resistor: p.R === 'off' ? null : `${p.R} Ω`,
        flowing: concRunning() && ctx.clock.playing,
        flow,
        images: images(),
        highlight: p.ask && p.pred !== 'none' ? (p.pred as Side) : null,
        highlightText: de ? 'Deine Wahl: Minuspol' : 'Your choice: negative pole',
        time,
      });

      if (p.lens) {
        const r = Math.max(26, Math.min(b.chart.w * 0.21, (b.chart.h - 120) / 2));
        lensCard(g, t, b.chart, r);
        const running = concRunning() && concRun.ne > 0;
        for (const side of ['left', 'right'] as const) {
          const cx = b.chart.x + b.chart.w * (side === 'left' ? 0.27 : 0.73);
          const cy = b.chart.y + 48 + r + 16;
          const cc = side === 'left' ? c.cLeft : c.cRight;
          const other = side === 'left' ? c.cRight : c.cLeft;
          // Bezug: Mittelwert der beiden lg c; die verdünnte Seite lädt sich negativer auf
          const ref = (Math.log10(cc) + Math.log10(other)) / 2;
          const net = running && anode ? (anode === side ? 1 : -1) : 0;
          const cap = drawElectrodeLens(g, {
            x: cx,
            y: cy,
            r,
            theme: t,
            lang,
            symbol: o.electrode,
            ionText: o.ox.text,
            z: o.cell.z,
            logC: hidePoles ? ref : Math.log10(cc),
            logCRef: ref,
            net: hidePoles ? 0 : net,
            time: time + (side === 'left' ? 0 : 1.1),
            title: side === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right',
          });
          const capLines = hidePoles ? [de ? 'erst vorhersagen' : 'predict first'] : cap;
          // lange Unterschriften auf die halbe Kartenbreite umbrechen
          const wrapped = capLines.flatMap((line) => wrapLines(g, line, b.chart.w * 0.46, `600 11px ${t.font}`));
          wrapped.forEach((line, i) => subText(g, line, cx, cy + r + 16 + i * 15, { size: 11, family: t.font, weight: 600, color: t.text, halo: t.bg, haloWidth: 3 }));
        }
      } else if (concHistory.length > 1) {
        const tMax = Math.max(3600 * 10, concHistory[concHistory.length - 1]!.t);
        const days = tMax > 3600 * 96;
        const scale = days ? 86400 : 3600;
        const U0 = concHistory[0]!.U;
        drawChart(g, b.chart, {
          theme: t,
          title: de ? 'Spannung im Betrieb' : 'Voltage during operation',
          xLabel: days ? (de ? 't in Tagen' : 't in days') : 't in h',
          yLabel: 'U in V',
          xMin: 0,
          xMax: tMax / scale,
          yMin: 0,
          yMax: Math.max(0.01, U0 * 1.15),
          fmtX: (v) => ctx.fmt.num(v, 0),
          fmtY: (v) => ctx.fmt.fixed(v, 3),
          series: hideU ? [] : [{ points: concHistory.map((h) => [h.t / scale, h.U] as const), color: t.series[0]!, label: 'U(t)' }],
          points: hideU ? [] : [{ x: concRun.t / scale, y: U, color: t.series[1]!, ring: true }],
        });
      } else {
        // Vor dem Betrieb: U gegen lg(c_konz/c_verd), Gerade mit Steigung 0,059 V/z
        const k = slope(T()) / o.cell.z;
        const x = Math.abs(Math.log10(c.cRight / c.cLeft));
        drawChart(g, b.chart, {
          theme: t,
          title: de ? 'Spannung und Konzentrationsverhältnis' : 'Voltage and concentration ratio',
          xLabel: de ? 'lg (c(konz.)/c(verd.))' : 'lg (c(conc.)/c(dil.))',
          yLabel: 'U in V',
          xMin: 0,
          xMax: 8,
          yMin: 0,
          yMax: k * 8 * 1.1,
          xStep: 1,
          fmtX: (v) => ctx.fmt.num(v, 0),
          fmtY: (v) => ctx.fmt.fixed(v, 2),
          series: [{ points: [[0, 0], [8, 8 * k]], color: t.series[0]!, dash: [6, 4], label: `U = (${ctx.fmt.fixed(slope(T()), 3)} V/${o.cell.z}) · lg (c₁/c₂)` }],
          points: hideU ? [] : [{ x, y: U, color: t.series[1]!, ring: true, label: `${ctx.fmt.fixed(U, 3)} V` }],
        });
      }
      const lines = concCellLines(panelContext(t), o, { cLeft: c.cLeft, cRight: c.cRight, U, running: concRunning(), t: concRun.t, Q: concRun.Q, done: concRun.done, R: p.R === 'off' ? 0 : Number(p.R) }, hideU, hidePoles, fmtTime);
      const fb = predictionLine(t, startAnode);
      if (fb) lines.unshift(fb);
      if (p.R === 'off')
        lines.push({ text: de ? 'Widerstand anschließen und abspielen: Die Zelle entlädt sich.' : 'Connect a resistor and play: the cell discharges.', color: t.muted });
      card(g, t, b.card, de ? 'Konzentrationszelle' : 'Concentration cell', lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Zelle                                                   */
    /* -------------------------------------------------------------- */

    function renderCell(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, adv() ? 0.44 : 0.46);
      const now = cellNow();
      const a = analyzeCell(now.left, now.right, T());
      const hideU = ctx.isHidden('U') || predicting();
      const hidePoles = predicting() || ctx.isHiddenByTask('pole');
      const spec = (h: HalfState): BeakerSpec => {
        const o = h.opt;
        const detail = o.red.aqueous ? `${concValue(h.c.ox, lang)} : ${concValue(h.c.red ?? 1, lang)} mol/L` : `c(${o.ox.text}) = ${concValue(h.c.ox, lang)} mol/L`;
        return { kind: o.electrode === 'Pt' ? 'pt' : 'metal', electrode: o.electrode, tint: o.tint, strength: tintStrength(h.c.ox), solution: solutionText(o), detail };
      };
      const startA = analyzeCell(cellHalf('left'), cellHalf('right'), T());
      const startAnode: Side | null = startA.cathode ? (startA.cathode === 'left' ? 'right' : 'left') : null;
      layout = drawScene(g, {
        ...b.scene,
        theme: t,
        lang,
        left: spec(now.left),
        right: spec(now.right),
        meterText: hideU ? '?' : ctx.fmt.fixed(a.signed, 3),
        cathode: hidePoles || !p.roles ? null : a.cathode,
        showRoles: p.roles && !hidePoles,
        resistor: cellProgress > 0 && cellProgress < 1 ? (de ? 'Verbraucher' : 'load') : null,
        flowing: cellProgress > 0 && cellProgress < 1 && ctx.clock.playing,
        flow,
        images: images(),
        highlight: p.ask && p.pred !== 'none' ? (p.pred as Side) : null,
        highlightText: de ? 'Deine Wahl: Minuspol' : 'Your choice: negative pole',
        time,
      });
      if (adv()) {
        const st = a.standard;
        const st0 = startA.standard;
        const k = slope(T()) / st.z;
        const xs = [st0.lgQ, st.lgK, 0];
        const xMin = Math.floor(Math.min(...xs) - 3);
        const xMax = Math.ceil(Math.max(...xs) + 3);
        const yA = st.dE0 - k * xMin;
        const yB = st.dE0 - k * xMax;
        const yMin = Math.min(yA, yB, 0);
        const yMax = Math.max(yA, yB, 0);
        const span = Math.max(0.1, yMax - yMin);
        drawChart(g, b.chart, {
          theme: t,
          title: de ? 'ΔE gegen lg Q (Standardrichtung)' : 'ΔE vs lg Q (standard direction)',
          xLabel: 'lg Q',
          yLabel: 'ΔE in V',
          xMin,
          xMax,
          yMin: yMin - span * 0.08,
          yMax: yMax + span * 0.08,
          fmtX: (v) => ctx.fmt.num(v, 0),
          fmtY: (v) => ctx.fmt.fixed(v, 2),
          series: [{ points: [[xMin, yA], [xMax, yB]], color: t.series[0]!, label: `ΔE = ΔE° − (${ctx.fmt.fixed(slope(T()), 3)} V/${st.z}) · lg Q` }],
          vMarks: hideU ? [] : [{ value: st.lgK, color: t.series[2]!, label: `lg K = ${ctx.fmt.fixed(st.lgK, 1)}` }],
          band: hideU ? undefined : { from: st.lgK, to: xMax, color: t.series[1]!, label: de ? 'Umpolung' : 'reversal' },
          points: hideU ? [] : [{ x: st.lgQ, y: st.dE, color: t.series[1]!, ring: true, label: `${ctx.fmt.fixed(st.dE, 3)} V` }],
        });
      } else {
        drawPotentialScale(g, b.chart, { theme: t, lang, left: now.left, right: now.right, analysis: a, hide: hideU, hidePoles });
      }
      const lines = cellLines(panelContext(t), now.left, now.right, a, hideU, hidePoles, cellProgress);
      const fb = predictionLine(t, startAnode);
      if (fb) lines.unshift(fb);
      if (now.left.opt.key === now.right.opt.key) lines.unshift({ text: de ? 'Gleiches Paar auf beiden Seiten: eine Konzentrationszelle.' : 'Same couple on both sides: a concentration cell.', color: t.series[3] });
      card(g, t, b.card, de ? 'Zelle außerhalb des Standards' : 'Cell away from standard conditions', lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht pH                                                      */
    /* -------------------------------------------------------------- */

    function renderPh(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.54);
      const hide = ctx.isHidden('U');
      const Eh = phPotential(PH_PAIRS[0]!, p.pH, T());
      layout = drawScene(g, {
        ...b.scene,
        theme: t,
        lang,
        left: speBeaker(),
        right: { kind: 'gas', electrode: 'Pt', tint: 'none', strength: 0, solution: de ? 'Probe' : 'Sample', detail: `pH = ${ctx.fmt.fixed(p.pH, 1)}` },
        meterText: hide ? '?' : ctx.fmt.fixed(Eh, 3),
        cathode: null,
        showRoles: false,
        resistor: null,
        flowing: false,
        flow: 0,
        images: images(),
        highlight: null,
        time,
      });
      const pairs = PH_PAIRS.filter((q) => adv() || !q.advanced);
      const palette = [t.series[0]!, t.series[4]!, t.series[2]!, t.series[1]!, t.series[3]!, redoxRoleColors(t).anion, t.muted, t.text];
      const series: ChartSeries[] = pairs.map((q, i) => ({
        points: [
          [0, phPotential(q, 0, T())],
          [14, phPotential(q, 14, T())],
        ],
        color: palette[i % palette.length]!,
        width: q.key === 'h' ? 3 : 2.2,
        endLabel: q.label,
      }));
      const pts: ChartPoint[] = hide ? [] : pairs.map((q, i) => ({ x: p.pH, y: phPotential(q, p.pH, T()), color: palette[i % palette.length]!, r: 4.5 }));
      drawChart(g, b.chart, {
        theme: t,
        title: de ? 'Elektrodenpotenzial und pH' : 'Electrode potential and pH',
        xLabel: 'pH',
        yLabel: 'E in V',
        xMin: 0,
        xMax: 14,
        yMin: -0.9,
        yMax: adv() ? 1.65 : 1.5,
        xStep: 2,
        yStep: 0.5,
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => ctx.fmt.fixed(v, 1),
        series,
        points: pts,
        vMarks: [{ value: p.pH, color: t.series[3]!, label: `pH ${ctx.fmt.fixed(p.pH, 1)}`, dash: [2, 3] }],
      });
      card(g, t, b.card, de ? 'pH-Abhängigkeit' : 'pH dependence', phLines(panelContext(t), p.pH, pairs, hide));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Löslichkeit                                             */
    /* -------------------------------------------------------------- */

    function renderKsp(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.46);
      const salt = kspSalt();
      const hide = ctx.isHidden('U');
      const cAg = 10 ** p.ag;
      const cX = 10 ** p.x;
      const U = kspU();
      const cSat = silverOverPrecipitate(salt, cX);
      const ag = pairOption('ag');
      layout = drawScene(g, {
        ...b.scene,
        theme: t,
        lang,
        left: { kind: 'metal', electrode: 'Ag', tint: 'none', strength: 0, solution: `${salt.anion.salt} + ${salt.formula}(s)`, detail: `c(${salt.anion.text}) = ${concPowerText(cX, lang)}`, precipitate: salt.color },
        right: { kind: 'metal', electrode: 'Ag', tint: 'none', strength: 0, solution: de ? 'AgNO₃-Lösung' : 'AgNO₃ solution', detail: `c(Ag⁺) = ${concPowerText(cAg, lang)}` },
        meterText: hide ? '?' : ctx.fmt.fixed(U, 3),
        cathode: p.roles && !ctx.isHiddenByTask('pole') ? 'right' : null,
        showRoles: p.roles && !ctx.isHiddenByTask('pole'),
        resistor: null,
        flowing: false,
        flow: 0,
        images: images(),
        highlight: null,
        time,
      });
      // Diagramm: Silber-Gerade mit beiden Halbzellen, U als Abstand
      const xMin = -18;
      const xMax = 0;
      const Eat = (lg: number) => pairPotential(ag, { ox: 10 ** lg }, T());
      const points: ChartPoint[] = hide
        ? []
        : [
            { x: Math.log10(cSat), y: Eat(Math.log10(cSat)), color: redoxRoleColors(t).ox, label: de ? 'gesättigt' : 'saturated', ring: true },
            { x: Math.log10(cAg), y: Eat(Math.log10(cAg)), color: redoxRoleColors(t).red, label: 'AgNO₃' },
          ];
      drawChart(g, b.chart, {
        theme: t,
        title: de ? 'Silber-Halbzelle: E gegen lg c(Ag⁺)' : 'Silver half-cell: E vs lg c(Ag⁺)',
        xLabel: 'lg c(Ag⁺)',
        yLabel: 'E in V',
        xMin,
        xMax,
        yMin: Eat(xMin) - 0.05,
        yMax: Eat(xMax) + 0.08,
        xStep: 3,
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => ctx.fmt.fixed(v, 1),
        series: [{ points: [[xMin, Eat(xMin)], [xMax, Eat(xMax)]], color: t.series[0]!, dash: [6, 4], label: 'Ag⁺/Ag' }],
        hMarks: hide
          ? []
          : [
              { value: Eat(Math.log10(cSat)), color: redoxRoleColors(t).ox },
              { value: Eat(Math.log10(cAg)), color: redoxRoleColors(t).red, label: `U = ${ctx.fmt.fixed(U, 3)} V` },
            ],
        points,
      });
      card(g, t, b.card, de ? 'Löslichkeitsprodukt aus der Spannung' : 'Solubility product from the voltage', kspLines(panelContext(t), salt, cAg, cX, U, hide));
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                          */
    /* -------------------------------------------------------------- */

    const pointsSignature = () => `${halfPair().key}|${p.cred}|${p.lvl}|${p.T}`;

    return {
      update(changed, source) {
        // Neuer Aufbau: Betrieb von vorn
        if (['mode', 'metal', 'cl', 'cr', 'l', 'r', 'dl', 'dr', 'R', 'T', 'lvl'].some((k) => changed.has(k))) resetAll();
        // Messpunkte gehören zu einem Paar bei fester Temperatur
        if (pointsSignature() !== pointsKey) {
          points = [];
          pointsKey = pointsSignature();
        }
        // Neuer Aufbau von Hand: Vorhersage wieder offen
        if (source === 'input' && ['metal', 'cl', 'cr', 'l', 'r', 'mode'].some((k) => changed.has(k)) && p.pred !== 'none') ctx.set({ pred: 'none' });
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'konz' && concRunning() && !predicting()) {
          const s = concSetup();
          concRun = advanceConc(s, concRun, dt * Number(p.speed));
          if (!concHistory.length) concHistory.push({ t: 0, U: concCellVoltage(s, 0) });
          concHistory.push({ t: concRun.t, U: concCellVoltage(s, concRun.ne) });
          if (concHistory.length > 600) concHistory = concHistory.filter((_, i) => i % 2 === 0 || i === concHistory.length - 1);
          flow += dt * 0.6;
          if (concRun.done) ctx.clock.pause();
          updateReadouts();
        } else if (p.mode === 'zelle' && !predicting()) {
          const a0 = analyzeCell(cellHalf('left'), cellHalf('right'), T());
          if (a0.cathode && cellProgress < 1) {
            cellProgress = Math.min(1, cellProgress + dt / CELL_RUN_SECONDS);
            flow += dt * 0.6;
            if (cellProgress >= 1) ctx.clock.pause();
            updateReadouts();
          }
        }
      },
      resetTime() {
        resetAll();
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        // Schmal heißt hochkant (Handy); die Breite allein sagt wegen des Zooms wenig
        const narrow = W / H < 1.2;
        layout = null;
        if (p.mode === 'halb') renderHalf(g, t, W, H, narrow);
        else if (p.mode === 'konz') renderConc(g, t, W, H, narrow);
        else if (p.mode === 'zelle') renderCell(g, t, W, H, narrow);
        else if (p.mode === 'ph') renderPh(g, t, W, H, narrow);
        else renderKsp(g, t, W, H, narrow);
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'record' && p.mode === 'halb') {
          const o = halfPair();
          const c = halfConc();
          const x = logRatio(o, c);
          // gleicher x-Wert ersetzt den alten Punkt
          points = [...points.filter((q) => Math.abs(q.x - x) > 1e-6), { x, y: halfE() }].sort((a, b) => a.x - b.x);
        } else if (id === 'clear') points = [];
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
