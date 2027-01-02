import { defineSimulation, drawPhotoRow, roundRect, Surface, TapTarget, subText, withAlpha } from '../../../sim-core';
import {
  drawDigitalBalance,
  drawNeedleMeter,
  drawLabelPill,
  drawPowerSupply,
  drawStopwatch,
  drawCurrentCable,
  ELEMENTARY_CHARGE,
  formatSci,
  redoxRoleColors,
  type ChemTheme,
  type DevicePoint,
} from '../../../sim-core/chem';
import { cellLayout, drawBench, drawCell, drawGasTubes, drawPlate, drawPlateOnPan, drawSeriesCell, gasTubesLayout, type CellLayout, type Img } from './apparatus';
import { drawChain, drawEnergyBars, drawSeriesBars, drawTable, type ChainStep, type EnergyBar } from './bars';
import { drawChart, type ChartPoint, type ChartSeries } from './chart';
import { drawDepositLens } from './lens';
import {
  CATHODE_START,
  coulometerReading,
  electronMoles,
  energyPerKg,
  evaluateRun,
  F_REFERENCE,
  noise,
  originSlope,
  processByKey,
  PROCESSES,
  product,
  productMass,
  productVolume,
  PRODUCTS,
  roundTo,
  SERIES_RUNS,
  SERIES_SETS,
  seriesResults,
  slopePerCoulomb,
  solve,
  type CoulometerRun,
  type Product,
  type Unknown,
} from './model';
import { amountText, calcLines, coulometerLines, law1Lines, law2Lines, massText, molText, platingLines, sig, tableRow, techLines, timeText, type PanelContext } from './panels';
import { drawButtonRow, drawLinesCard, inRect, type Box, type CanvasButton, type Loc, type PanelLine } from './util';

/**
 * Faraday-Gesetze (Chemie, Schwerpunkt Nr. 7).
 *
 * Ansichten:
 * - Coulometer: Kupfer-Coulometer mit Netzgerät, Strommesser, Stoppuhr und
 *   Digitalwaage; Kathode vor und nach dem Versuch wiegen, F und N_A bestimmen.
 * - Erstes Gesetz: Messpunkte m(Q) bzw. V(Q), Ausgleichsgerade durch den Ursprung.
 * - Zweites Gesetz: Zellen in Reihe, gleiche Ladung, Massen im Verhältnis M/z.
 * - Rechnen: gesuchte Größe, Rechenkette und Rechenweg; Galvanik (vertieft).
 * - Technik: Energiebedarf großtechnischer Elektrolysen in kWh/kg (vertieft).
 *
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/faraday.md`.
 */

const L = (de: string, en: string): Loc => ({ de, en });
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';

const SPEEDS = [
  { value: '30', label: L('30-fach', '30 ×') },
  { value: '60', label: L('60-fach', '60 ×') },
  { value: '120', label: L('120-fach', '120 ×') },
] as const;

/** Produkte im Rechnen (Kathode und Anode). */
const CALC_PRODUCTS = PRODUCTS.map((q) => ({ value: q.key, label: L(`${q.formula} (${q.name.de})`, `${q.formula} (${q.name.en})`) }));

const SET_LABELS: Record<string, Loc> = {
  agcuau: L('Silber, Kupfer, Gold', 'Silver, copper, gold'),
  agcu: L('Silber, Kupfer', 'Silver, copper'),
  cuh2: L('Kupfer, Wasserstoff', 'Copper, hydrogen'),
  agcuni: L('Silber, Kupfer, Nickel', 'Silver, copper, nickel'),
  all: L('Silber, Kupfer, Nickel, Gold', 'Silver, copper, nickel, gold'),
};

/** Kurznamen der Verfahren für die Balken. */
const PROCESS_SHORT: Record<string, Loc> = {
  al: L('Aluminium', 'Aluminium'),
  cl2: L('Chlor', 'Chlorine'),
  h2: L('Wasserstoff', 'Hydrogen'),
  cu: L('Kupferraffination', 'Copper refining'),
  zn: L('Zink', 'Zinc'),
};

/** Masse, bei der der Belag voll sichtbar ist (g), und Gasvolumen der Skala (mL). */
const COAT_VISIBLE = 0.6;
/** Dauer der Animation im zweiten Gesetz (s). */
const SERIES_SECONDS = 5;

/** Foto des Produkts je Verfahren (Ansicht Technik). */
const TECH_PHOTOS: Record<string, { key: string; cap: Record<'de' | 'en', string> }> = {
  al: { key: 'alu', cap: { de: 'Aluminium', en: 'Aluminium' } },
  cl2: { key: 'chlor', cap: { de: 'Chlor', en: 'Chlorine' } },
  h2: { key: 'wasserstoff', cap: { de: 'Wasserstofftank', en: 'Hydrogen tank' } },
  cu: { key: 'kupfer', cap: { de: 'Kupfer', en: 'Copper' } },
  zn: { key: 'zink', cap: { de: 'Zink', en: 'Zinc' } },
};

export default defineSimulation({
  id: 'faraday',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.42 },
  images: {
    bench: 'labortisch.webp',
    supply: 'netzgeraet.webp',
    meter: 'messgeraet.webp',
    balance: 'digitalwaage.webp',
    stopwatch: 'stoppuhr.webp',
    cu: 'blech-kupfer.webp',
    ag: 'blech-silber.webp',
    ni: 'blech-nickel.webp',
    pt: 'blech-platin.webp',
    alu: 'probe-aluminium.webp',
    chlor: 'chlor.webp',
    wasserstoff: 'wasserstofftank.webp',
    kupfer: 'probe-kupfer.webp',
    zink: 'probe-zink.webp',
  },
  groups: [
    { id: 'run', label: L('Versuch', 'Experiment') },
    { id: 'calc', label: L('Rechnung', 'Calculation') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'coulometer', label: L('Coulometer', 'Coulometer') },
        { value: 'gesetz1', label: L('Erstes Gesetz', 'First law') },
        { value: 'gesetz2', label: L('Zweites Gesetz', 'Second law') },
        { value: 'rechnen', label: L('Rechnen', 'Calculating') },
        { value: 'technik', label: L('Technik', 'Industry') },
      ],
      default: 'coulometer',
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
      help: (v) => (v.lvl === 'adv' ? L('Mit Avogadro-Konstante, Stromausbeute, Galvanik und Energiebedarf.', 'With the Avogadro constant, current efficiency, electroplating and energy demand.') : null),
    },
    // Versuch
    { key: 'g1', type: 'choice', label: L('Coulometer', 'Coulometer'), options: [{ value: 'cu', label: L('Kupfer (Masse)', 'Copper (mass)') }, { value: 'gas', label: L('Gas (Volumen)', 'Gas (volume)') }], default: 'cu', group: 'run', visibleIf: inMode('gesetz1') },
    { key: 'I', type: 'number', label: L('Stromstärke', 'Current'), min: 0.1, max: 2, step: 0.05, default: 0.5, unit: 'A', group: 'run', visibleIf: inMode('coulometer', 'gesetz1') },
    { key: 'tz', type: 'number', label: L('Zeit', 'Time'), min: 1, max: 60, step: 1, default: 20, unit: 'min', group: 'run', visibleIf: inMode('coulometer', 'gesetz1') },
    { key: 'speed', type: 'choice', label: L('Zeitraffer', 'Time-lapse'), options: SPEEDS, default: '60', group: 'run', visibleIf: inMode('coulometer') },
    { key: 'err', type: 'boolean', label: L('Messabweichungen', 'Measurement errors'), default: true, group: 'run', visibleIf: inMode('coulometer', 'gesetz1') },
    { key: 'set', type: 'choice', label: L('Zellen in Reihe', 'Cells in series'), options: Object.keys(SERIES_SETS).map((k) => ({ value: k, label: SET_LABELS[k]! })), default: 'agcuau', group: 'run', visibleIf: inMode('gesetz2') },
    { key: 'Qs', type: 'number', label: L('Ladung', 'Charge'), min: 100, max: 3000, step: 50, default: 1000, unit: 'C', group: 'run', visibleIf: inMode('gesetz2') },
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen: Wo die größte Masse?', 'Predict first: where is the largest mass?'), default: false, group: 'run', visibleIf: inMode('gesetz2') },
    {
      key: 'pred',
      type: 'choice',
      label: L('Vorhersage', 'Prediction'),
      options: [{ value: 'none', label: L('noch offen', 'not yet') }, ...['ag', 'cu', 'ni', 'au'].map((k) => ({ value: k, label: L(product(k).name.de, product(k).name.en) }))],
      default: 'none',
      group: 'run',
      visibleIf: (v) => v.ask === true && inMode('gesetz2')(v),
    },
    { key: 'proc', type: 'choice', label: L('Verfahren', 'Process'), options: PROCESSES.map((q) => ({ value: q.key, label: q.name })), default: 'al', group: 'run', visibleIf: inMode('technik') },
    { key: 'U', type: 'number', label: L('Zellspannung', 'Cell voltage'), min: 0.2, max: 6, step: 0.05, default: 4.2, unit: 'V', group: 'run', visibleIf: inMode('technik') },
    // Rechnung
    {
      key: 'unk',
      type: 'choice',
      label: L('Gesucht', 'Find'),
      options: [
        { value: 'amount', label: L('Masse bzw. Volumen', 'Mass or volume') },
        { value: 'time', label: L('Zeit', 'Time') },
        { value: 'current', label: L('Stromstärke', 'Current') },
      ],
      default: 'amount',
      group: 'calc',
      visibleIf: inMode('rechnen'),
    },
    { key: 'prod', type: 'choice', label: L('Produkt', 'Product'), options: CALC_PRODUCTS, default: 'cu', group: 'calc', display: 'menu', visibleIf: inMode('rechnen') },
    { key: 'Ic', type: 'number', label: L('Stromstärke', 'Current'), min: 0.1, max: 10, step: 0.1, default: 2, unit: 'A', group: 'calc', visibleIf: (v) => inMode('rechnen')(v) && v.unk !== 'current' },
    { key: 'tc', type: 'number', label: L('Zeit', 'Time'), min: 1, max: 300, step: 1, default: 20, unit: 'min', group: 'calc', visibleIf: (v) => inMode('rechnen')(v) && v.unk !== 'time' && !(isAdv(v) && v.gal === true) },
    { key: 'm', type: 'number', label: L('Masse', 'Mass'), min: 0.05, max: 50, step: 0.05, default: 1, unit: 'g', group: 'calc', visibleIf: (v) => inMode('rechnen')(v) && v.unk !== 'amount' && !product(String(v.prod)).gas && !(isAdv(v) && v.gal === true) },
    { key: 'V', type: 'number', label: L('Volumen (20 °C)', 'Volume (20 °C)'), min: 10, max: 5000, step: 10, default: 500, unit: 'mL', group: 'calc', visibleIf: (v) => inMode('rechnen')(v) && v.unk !== 'amount' && product(String(v.prod)).gas },
    { key: 'gal', type: 'boolean', label: L('Galvanik: Schicht aus Fläche und Dicke', 'Electroplating: layer from area and thickness'), default: false, group: 'calc', visibleIf: (v) => isAdv(v) && inMode('rechnen')(v) && !product(String(v.prod)).gas },
    { key: 'A', type: 'number', label: L('Fläche', 'Area'), min: 1, max: 500, step: 1, default: 50, unit: 'cm²', group: 'calc', visibleIf: (v) => isAdv(v) && inMode('rechnen')(v) && v.gal === true && !product(String(v.prod)).gas },
    { key: 'd', type: 'number', label: L('Schichtdicke', 'Layer thickness'), min: 1, max: 100, step: 1, default: 10, unit: 'µm', group: 'calc', visibleIf: (v) => isAdv(v) && inMode('rechnen')(v) && v.gal === true && !product(String(v.prod)).gas },
    { key: 'eta', type: 'number', label: L('Stromausbeute', 'Current efficiency'), min: 50, max: 100, step: 1, default: 100, unit: '%', group: 'calc', visibleIf: (v) => (isAdv(v) && inMode('rechnen')(v)) || inMode('technik')(v) },
    // Anzeige
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'Q', label: L('Ladung', 'Charge') },
    { key: 'ne', label: L('Stoffmenge Elektronen', 'Amount of electrons'), spoiler: true },
    { key: 'amount', label: L('Abgeschieden', 'Deposited'), spoiler: true },
    { key: 'F', label: L('Faraday-Konstante (Messung)', 'Faraday constant (measured)'), spoiler: true },
    { key: 'E', label: L('Energie je kg', 'Energy per kg'), spoiler: true },
  ],
  presets: [
    { id: 'coulometer', label: L('Kupfer-Coulometer: 0,5 A, 20 min', 'Copper coulometer: 0.5 A, 20 min'), values: { mode: 'coulometer', I: 0.5, tz: 20, err: false } },
    { id: 'measure-F', label: L('Coulometer mit Messabweichung: F bestimmen', 'Coulometer with measurement error: determine F'), values: { mode: 'coulometer', I: 0.5, tz: 20, err: true } },
    { id: 'double-half', label: L('Doppelte Stromstärke, halbe Zeit', 'Double the current, half the time'), values: { mode: 'coulometer', I: 1, tz: 10, err: false } },
    { id: 'law1-cu', label: L('Erstes Gesetz: Messreihe Kupfer', 'First law: series of copper measurements'), values: { mode: 'gesetz1', g1: 'cu', I: 1, tz: 20 } },
    { id: 'gas-2-1', label: L('Gascoulometer: Wasserstoff und Sauerstoff 2 : 1', 'Gas coulometer: hydrogen and oxygen 2 : 1'), values: { mode: 'gesetz1', g1: 'gas', I: 0.5, tz: 20 } },
    { id: 'law2', label: L('Zweites Gesetz: Silber, Kupfer, Gold in Reihe', 'Second law: silver, copper, gold in series'), values: { mode: 'gesetz2', lvl: 'adv', set: 'agcuau', Qs: 1000 } },
    { id: 'law2-h2', label: L('Zweites Gesetz mit Wasserstoff', 'Second law with hydrogen'), values: { mode: 'gesetz2', lvl: 'adv', set: 'cuh2', Qs: 600 } },
    { id: 'calc-1g', label: L('Rechnen: Wie lange für 1 g Kupfer?', 'Calculating: how long for 1 g of copper?'), values: { mode: 'rechnen', unk: 'time', prod: 'cu', m: 1, Ic: 2 } },
    { id: 'calc-h2', label: L('Rechnen: Wasserstoff aus 1 Ah', 'Calculating: hydrogen from 1 Ah'), values: { mode: 'rechnen', unk: 'amount', prod: 'h2', Ic: 1, tc: 60 } },
    { id: 'plating', label: L('Galvanik: 10 µm Nickel auf 50 cm²', 'Electroplating: 10 µm of nickel on 50 cm²'), values: { mode: 'rechnen', lvl: 'adv', prod: 'ni', gal: true, A: 50, d: 10, Ic: 1, eta: 95 } },
    { id: 'aluminium', label: L('Aluminium: Energie je Kilogramm', 'Aluminium: energy per kilogram'), values: { mode: 'technik', lvl: 'adv', proc: 'al', U: 4.2, eta: 92 } },
    { id: 'hydrogen', label: L('Wasserstoff aus Elektrolyse: 50 kWh/kg', 'Hydrogen from electrolysis: 50 kWh/kg'), values: { mode: 'technik', lvl: 'adv', proc: 'h2', U: 1.9, eta: 100 } },
  ],
  actions: [
    { id: 'weigh', label: L('Kathode wiegen', 'Weigh cathode'), visibleIf: inMode('coulometer') },
    { id: 'record', label: L('Messwert eintragen', 'Record value'), visibleIf: inMode('gesetz1') },
    { id: 'series', label: L('Messreihe aufnehmen', 'Record a series'), visibleIf: inMode('gesetz1') },
    { id: 'clear', label: L('Tabelle löschen', 'Clear table'), visibleIf: inMode('coulometer', 'gesetz1') },
  ],
  hint: (v) =>
    v.mode === 'coulometer'
      ? L('Abspielen: Strom fließt, die Stoppuhr läuft. Danach „Kathode wiegen“.', 'Play: the current flows and the stopwatch runs. Then “Weigh cathode”.')
      : v.mode === 'gesetz1'
        ? L('Stromstärke und Zeit wählen, dann „Messwert eintragen“ – oder gleich eine Messreihe.', 'Choose current and time, then “Record value” – or record a whole series.')
        : v.mode === 'gesetz2'
          ? v.ask
            ? L('Erst antippen, in welcher Zelle die größte Masse entsteht.', 'First tap the cell in which the largest mass forms.')
            : L('Abspielen: Dieselbe Ladung fließt durch alle Zellen.', 'Play: the same charge flows through every cell.')
          : v.mode === 'rechnen'
            ? L('Gesuchte Größe wählen; der Rechenweg steht Schritt für Schritt daneben.', 'Choose the unknown; the working is shown step by step.')
            : L('Verfahren antippen; Zellspannung und Stromausbeute ändern.', 'Tap a process; change the cell voltage and current efficiency.'),
  strings: {
    de: { canvas: 'Elektrolyse-Versuch mit Netzgerät, Strommesser, Stoppuhr und Waage; daneben Messtabelle, Diagramm, Balken oder Rechenweg.' },
    en: { canvas: 'Electrolysis experiment with power supply, ammeter, stopwatch and balance; alongside a table of results, chart, bars or working.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';

    let time = 0;
    let flow = 0;
    /* Coulometer */
    let run = 1;
    let m0 = CATHODE_START;
    let elapsed = 0;
    let weighed: number | null = null;
    let runs: CoulometerRun[] = [];
    /* Erstes Gesetz: Messpunkte (Q in C, y in g bzw. mL; bei Gas zweiter Wert für O₂) */
    let points: { I: number; t: number; Q: number; y: number; y2: number }[] = [];
    let pointsKey = '';
    /* Zweites Gesetz: Fortschritt 0–1 */
    let progress = 1;
    /** Knöpfe (Vorhersage) und Balken (Technik) zum Antippen. */
    let buttons: CanvasButton[] = [];

    const adv = () => p.lvl === 'adv';
    const img = (k: string): Img => ctx.images.get(k);
    const panelContext = (t: ChemTheme): PanelContext => ({ theme: t, lang, advanced: adv() });
    const target = () => p.tz * 60;
    const efficiency = () => (adv() || p.mode === 'technik' ? p.eta / 100 : 1);

    /* -------------------------------------------------------------- */
    /* Zustände                                                        */
    /* -------------------------------------------------------------- */

    const resetCoulometer = () => {
      run = 1;
      m0 = CATHODE_START;
      elapsed = 0;
      weighed = null;
      runs = [];
    };

    /** Nächster Versuch: die gewogene Kathode kommt wieder ins Bad. */
    const nextRun = () => {
      if (weighed !== null) m0 = weighed;
      weighed = null;
      elapsed = 0;
      run++;
    };

    const seriesKeys = (): readonly string[] => SERIES_SETS[p.set] ?? SERIES_SETS.agcuau!;
    const seriesMetals = () => seriesKeys().filter((k) => !product(k).gas);
    const predicting = () => p.mode === 'gesetz2' && p.ask && p.pred === 'none' && seriesMetals().length > 1;

    const calcProduct = (): Product => product(p.prod);
    const plating = () => adv() && p.gal && !calcProduct().gas;
    const calc = () => {
      const x = { p: calcProduct(), I: p.Ic, t: p.tc * 60, amount: calcProduct().gas ? p.V : p.m, efficiency: efficiency() };
      return { x, r: solve(p.unk as Unknown, x) };
    };

    /** Messwert im ersten Gesetz (mit Messabweichung wie im Coulometer). */
    const measurePoint = (I: number, t: number, k: number) => {
      const Q = I * t;
      if (p.g1 === 'gas') {
        const e = p.err ? 1 + 0.012 * noise(k * 5 + 3) : 1;
        return { I, t, Q, y: roundTo(productVolume(product('h2'), Q) * e, 1), y2: roundTo(productVolume(product('o2'), Q) * (p.err ? 1 + 0.015 * noise(k * 11 + 4) : 1), 1) };
      }
      const m = coulometerReading(CATHODE_START, I, t, k + 40, p.err) - CATHODE_START;
      return { I, t, Q, y: roundTo(m, 3), y2: 0 };
    };

    /* -------------------------------------------------------------- */
    /* Ausgaben                                                        */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      const out = new Map<string, string | null>([
        ['Q', null],
        ['ne', null],
        ['amount', null],
        ['F', null],
        ['E', null],
      ]);
      if (p.mode === 'coulometer') {
        const Q = p.I * elapsed;
        out.set('Q', `Q = ${ctx.fmt.num(Q, 0)} C`);
        out.set('ne', `n(e⁻) = ${molText(electronMoles(Q), lang)}`);
        if (weighed !== null) {
          const ev = evaluateRun({ I: p.I, t: elapsed, m0, m1: weighed });
          out.set('amount', `Δm = ${ctx.fmt.fixed(ev.dm, 3)} g Cu`);
          if (ev.F) out.set('F', `F ≈ ${ctx.fmt.num(ev.F, 0)} C/mol`);
        }
      } else if (p.mode === 'gesetz1') {
        const Q = p.I * target();
        out.set('Q', `Q = ${ctx.fmt.num(Q, 0)} C`);
        out.set('ne', `n(e⁻) = ${molText(electronMoles(Q), lang)}`);
        out.set('amount', p.g1 === 'gas' ? `V(H₂) = ${sig(productVolume(product('h2'), Q), lang)} mL` : `m(Cu) = ${massText(productMass(product('cu'), Q), lang)}`);
        const fit = originSlope(points.map((q) => ({ x: q.Q, y: q.y })));
        if (fit && p.g1 === 'cu' && points.length >= 2) out.set('F', `F ≈ ${ctx.fmt.num(product('cu').M / (2 * fit), 0)} C/mol`);
      } else if (p.mode === 'gesetz2') {
        out.set('Q', `Q = ${ctx.fmt.num(p.Qs, 0)} C`);
        out.set('ne', `n(e⁻) = ${molText(electronMoles(p.Qs), lang)}`);
        if (!predicting()) out.set('amount', seriesResults(seriesKeys(), p.Qs).map((r) => `${r.p.formula} ${amountText(r.p, r.amount, lang)}`).join(' · '));
      } else if (p.mode === 'rechnen') {
        const { x, r } = calc();
        if (plating()) {
          out.set('amount', `${massText(platingMass(), lang)} ${x.p.formula}`);
        } else {
          out.set('Q', `Q = ${sig(r.Q, lang, 4)} C`);
          out.set('ne', `n(e⁻) = ${molText(r.n * x.p.z * (p.unk === 'amount' ? 1 : 1), lang)}`);
          out.set('amount', p.unk === 'amount' ? `${amountText(x.p, r.amount, lang)} ${x.p.formula}` : p.unk === 'time' ? `t = ${timeText(r.t, lang)}` : `I = ${sig(r.I, lang)} A`);
        }
      } else {
        const proc = processByKey(p.proc);
        out.set('E', `${sig(energyPerKg(product(proc.product), p.U, efficiency()), lang)} kWh/kg`);
      }
      for (const [k, v] of out) ctx.readout(k, v);
    };

    const platingMass = () => {
      const q = calcProduct();
      return (q.density ?? 0) * p.A * p.d * 1e-4;
    };

    /* -------------------------------------------------------------- */
    /* Antippen: Vorhersage (zweites Gesetz), Verfahren (Technik)      */
    /* -------------------------------------------------------------- */

    const choose = (id: string) => {
      const [k, v] = id.split(':');
      if (k === 'pred') {
        ctx.set({ pred: v });
        progress = 0;
        if (!ctx.clock.playing) ctx.clock.play();
      } else if (k === 'proc') {
        const proc = processByKey(v!);
        ctx.set({ proc: proc.key, U: proc.U, eta: Math.round(proc.efficiency * 100) });
      }
      updateReadouts();
      ctx.requestRender();
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        const b = buttons.find((q) => inRect(q.rect, x, y, 0));
        return b ? b.id : null;
      },
      onTap: (id) => choose(id),
    });

    const keyTargets = () => ctx.setKeyTargets(buttons.map((b) => ({ id: b.id, label: b.label, rect: b.rect, activate: () => choose(b.id) })));

    /* -------------------------------------------------------------- */
    /* Aufteilung der Fläche                                           */
    /* -------------------------------------------------------------- */

    function boxes(W: number, H: number, narrow: boolean, topShare: number, sceneShare: number, narrowScene = 0.36): { scene: Box; top: Box; card: Box } {
      const pad = 10;
      if (narrow) {
        const sh = H * narrowScene;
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

    const plateImage = (metal: string): Img => (metal === 'Cu' ? img('cu') : metal === 'Ag' ? img('ag') : metal === 'Ni' ? img('ni') : metal === 'Pt' ? img('pt') : null);

    /* -------------------------------------------------------------- */
    /* Geräte: Netzgerät, Strommesser, Stoppuhr, Waage                 */
    /* -------------------------------------------------------------- */

    interface Places {
      base: number;
      supply: Box;
      meter: Box;
      cell: Box;
      balance: Box;
      watch: Box;
    }

    function places(s: Box): Places {
      const base = s.y + s.h - Math.max(28, s.h * 0.08);
      const sw = Math.min(s.w * 0.26, 150);
      const sh = (sw * 251) / 347;
      const mw = Math.min(s.w * 0.17, 96, (base - s.y - sh) * 0.5);
      const bw = Math.min(s.w * 0.3, 170);
      const bh = bw / 2;
      const ww = Math.min(s.w * 0.13, 72, (base - s.y - bh) * 0.35);
      const wh = (ww * 448) / 384;
      return {
        base,
        supply: { x: s.x + s.w * 0.02, y: base - sh, w: sw, h: sh },
        meter: { x: s.x + s.w * 0.02 + (sw - mw) / 2, y: base - sh - mw - 24, w: mw, h: mw },
        cell: { x: s.x + s.w * 0.29, y: s.y + s.h * 0.12, w: s.w * 0.4, h: base - s.y - s.h * 0.12 },
        balance: { x: s.x + s.w * 0.98 - bw, y: base - bh, w: bw, h: bh },
        watch: { x: s.x + s.w * 0.98 - bw / 2 - ww / 2, y: base - bh - wh - 26, w: ww, h: wh },
      };
    }

    /**
     * Stromkreis: Minuspol → Kathode; Anode → Strommesser → Pluspol.
     * Elektronen wandern sichtbar in diese Richtung.
     */
    function drawCircuit(g: CanvasRenderingContext2D, t: ChemTheme, pl: Places, cathode: DevicePoint, anode: DevicePoint, I: number, Imax: number, flowing: boolean) {
      const term = drawPowerSupply(g, { ...pl.supply, theme: t, image: img('supply'), value: `${ctx.fmt.fixed(I, 2)} A`, fraction: I / Imax, on: true });
      const mt = drawNeedleMeter(g, { ...pl.meter, theme: t, image: img('meter'), value: I, max: Imax, unit: 'A', lang, hideValue: false });
      const ph = flow % 1;
      drawCurrentCable(g, term.minus, cathode, { color: t.text, theme: t, sag: -50, electrons: flowing, phase: ph });
      drawCurrentCable(g, anode, mt.minus, { color: t.series[1]!, theme: t, sag: -40, electrons: flowing, phase: ph });
      drawCurrentCable(g, mt.plus, term.plus, { color: t.series[1]!, theme: t, sag: 30, electrons: flowing, phase: ph, count: 3 });
      // Gerätenamen auf Plaketten, erst nach den Kabeln
      deviceName(g, t, de ? 'Netzgerät' : 'Power supply', pl.supply.x + pl.supply.w / 2, pl.supply.y + pl.supply.h + 12);
      deviceName(g, t, de ? 'Strommesser' : 'Ammeter', pl.meter.x + pl.meter.w / 2, pl.meter.y + pl.meter.h + 12);
    }

    const deviceName = (g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number) => {
      g.save();
      g.font = `700 11.5px ${t.font}`;
      const half = g.measureText(text).width / 2 + 9;
      g.restore();
      drawLabelPill(g, t, text, Math.max(half + 2, x), y, t.muted, 11.5);
    };

    /** Polnamen als Plaketten außen neben den Blechen, unter den Klemmen (dort verläuft kein Kabel). */
    function poleLabels(g: CanvasRenderingContext2D, t: ChemTheme, c: { cathode: DevicePoint; anode: DevicePoint }) {
      const roles = redoxRoleColors(t);
      for (const [text, p, color, side] of [
        [de ? '− Kathode' : '− cathode', c.cathode, roles.red, -1],
        [de ? '+ Anode' : '+ anode', c.anode, roles.ox, 1],
      ] as const) {
        g.save();
        g.font = `700 ${surface.width < 500 ? 11 : 11.5}px ${t.font}`;
        const half = g.measureText(text).width / 2 + 9;
        g.restore();
        drawLabelPill(g, t, text, p.x + side * (half + (surface.width < 500 ? 4 : 10)), p.y + 18, color, surface.width < 500 ? 11 : 11.5);
      }
    }

    /** Zähler der Teilchen (Elektronen durch den Draht, abgeschiedene Atome). */
    function particleCounter(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, Q: number, q: Product, hide: boolean) {
      const Ne = Q / ELEMENTARY_CHARGE;
      const text = hide
        ? `N(e⁻) = ?  ·  N(${q.formula}) = ?`
        : `N(e⁻) = ${Q > 0 ? formatSci(Ne, lang, 3) : '0'}  ·  N(${q.formula}) = ${Q > 0 ? formatSci(Ne / q.z, lang, 3) : '0'}`;
      const per = de ? `je ${q.z} Elektron${q.z > 1 ? 'en' : ''} ein ${q.formula}` : `${q.z} electron${q.z > 1 ? 's' : ''} per ${q.formula}`;
      g.save();
      g.font = `700 11.5px ${t.font}`;
      const w = g.measureText(text).width + 20;
      g.fillStyle = withAlpha(t.bg, 0.94);
      roundRect(g, x - w / 2, y - 11, w, 36, 8);
      g.fill();
      g.restore();
      subText(g, text, x, y, { size: 11.5, family: t.font, weight: 700, color: t.series[4] ?? t.text });
      subText(g, per, x, y + 15, { size: 11, family: t.font, weight: 500, color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Coulometer                                              */
    /* -------------------------------------------------------------- */

    function renderCoulometer(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.36, 0.56, 0.42);
      const pl = places(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: img('bench') }, pl.base);
      const cu = product('cu');
      const Q = p.I * elapsed;
      const massNow = weighed ?? m0 + productMass(cu, Q);
      const coat = Math.min(1, (massNow - CATHODE_START) / COAT_VISIBLE);
      const c = cellLayout(pl.cell);
      const running = ctx.clock.playing && weighed === null && elapsed < target();
      const clamps = drawCell(g, c, {
        theme: t,
        tint: 'blue',
        cathode: { metal: 'Cu', image: img('cu'), coating: coat, coatMetal: 'Cu' },
        anode: { metal: 'Cu', image: img('cu'), dissolve: coat },
        time,
        cathodeOut: weighed !== null,
        label: de ? 'CuSO₄-Lösung' : 'CuSO₄ solution',
      });
      // Kathode auf der Waage nach dem Versuch; Kabel enden dann an der leeren Klemme
      const bal = drawDigitalBalance(g, { ...pl.balance, theme: t, image: img('balance'), value: weighed !== null ? `${ctx.fmt.fixed(weighed, 3)} g` : `${ctx.fmt.fixed(0, 3)} g` });
      if (weighed !== null) drawPlateOnPan(g, { pan: bal.pan, width: bal.panWidth, metal: 'Cu', coatMetal: 'Cu', coating: coat, theme: t });
      drawStopwatch(g, { ...pl.watch, theme: t, image: img('stopwatch'), seconds: elapsed, running, time });
      drawCircuit(g, t, pl, clamps.cathode, clamps.anode, p.I, 2, running);
      deviceName(g, t, de ? 'Digitalwaage' : 'Digital balance', pl.balance.x + pl.balance.w / 2, pl.base + 12);
      deviceName(g, t, de ? 'Stoppuhr' : 'Stopwatch', pl.watch.x + pl.watch.w / 2, pl.watch.y + pl.watch.h + 12);
      poleLabels(g, t, clamps);
      // Teilchen-Lupe oben links (nur, wenn Platz ist)
      const lensSize = Math.min(b.scene.w * 0.27, pl.meter.y - b.scene.y - 44);
      if (!narrow && lensSize > 80) {
        drawDepositLens(g, { x: b.scene.x + 14, y: b.scene.y + 14, w: lensSize, h: lensSize }, { theme: t, lang, z: cu.z, ion: cu.ion, atom: 'Cu', coat, flowing: running, time });
        particleCounter(g, t, b.scene.x + b.scene.w * 0.66, b.scene.y + 18, Q, cu, ctx.isHidden('ne'));
      } else particleCounter(g, t, c.x, b.scene.y + 18, Q, cu, ctx.isHidden('ne'));
      // Tabelle und Rechenweg
      const head = de ? ['I in A', 't in s', 'Q in C', 'Δm in g', 'F in C/mol'] : ['I in A', 't in s', 'Q in C', 'Δm in g', 'F in C/mol'];
      const Fs = runs.map((r) => evaluateRun(r).F).filter((f): f is number => f !== null);
      const mean = Fs.length >= 2 ? `${de ? 'Mittelwert' : 'Mean'} F ≈ ${ctx.fmt.num(Fs.reduce((s, f) => s + f, 0) / Fs.length, 0)} C/mol` : undefined;
      const th = drawTable(g, b.top, { theme: t, title: de ? 'Messtabelle' : 'Table of results', head, rows: runs.map((r) => tableRow(r, lang)), empty: de ? 'Noch kein Versuch gewogen.' : 'No run weighed yet.', hideLast: ctx.isHidden('F'), accent: t.series[3]!, mean });
      const lines = coulometerLines(panelContext(t), { I: p.I, t: elapsed, m0, m1: weighed, running }, ctx.isHidden('F'));
      const cy = b.top.y + th + 8;
      card(g, t, { ...b.card, y: cy, h: b.card.y + b.card.h - cy }, de ? `Versuch ${run}: Kupfer-Coulometer` : `Run ${run}: copper coulometer`, lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Erstes Gesetz                                           */
    /* -------------------------------------------------------------- */

    /** Gascoulometer: zwei Messrohre über Platinblechen in einer Wanne. */
    function drawGasScene(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, vH2: number, vO2: number, capacity: number, hide: boolean): { cathode: DevicePoint; anode: DevicePoint } {
      const l = gasTubesLayout(box, capacity);
      const top = l.bottom - l.tube * 1.4;
      const bottom = l.basin.y + l.basin.h - 4;
      for (const x of [l.left, l.right]) drawPlate(g, { x, top, bottom, w: Math.max(6, l.tube * 0.4), metal: 'Pt', theme: t, image: img('pt') });
      drawGasTubes(g, l, { theme: t, vLeft: vH2, vRight: vO2, labels: ['H₂', 'O₂'], hideVolumes: hide, lang });
      return { cathode: { x: l.left, y: l.basin.y + l.basin.h }, anode: { x: l.right, y: l.basin.y + l.basin.h } };
    }

    function law1Capacity(maxV: number): number {
      for (const c of [50, 100, 200, 300, 500]) if (maxV <= c) return c;
      return 1000;
    }

    function renderLaw1(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, 0.5, 0.42);
      const pl = places(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: img('bench') }, pl.base);
      const gas = p.g1 === 'gas';
      const Q = p.I * target();
      const hideAmount = ctx.isHidden('amount');
      const appBox = { x: b.scene.x + b.scene.w * (narrow && gas ? 0.38 : 0.36), y: b.scene.y + b.scene.h * 0.16, w: b.scene.w * (narrow && gas ? 0.52 : 0.6), h: pl.base - b.scene.y - b.scene.h * 0.16 };
      let clamps: { cathode: DevicePoint; anode: DevicePoint };
      const vH2 = productVolume(product('h2'), Q);
      if (gas) {
        clamps = drawGasScene(g, t, { ...appBox, h: appBox.h - 4 }, vH2, productVolume(product('o2'), Q), law1Capacity(vH2), hideAmount);
      } else {
        const c = cellLayout(appBox);
        const coat = Math.min(1, productMass(product('cu'), Q) / COAT_VISIBLE);
        clamps = drawCell(g, c, { theme: t, tint: 'blue', cathode: { metal: 'Cu', image: img('cu'), coating: coat, coatMetal: 'Cu' }, anode: { metal: 'Cu', image: img('cu'), dissolve: coat }, time, label: de ? 'CuSO₄-Lösung' : 'CuSO₄ solution' });
      }
      const supplyBox = { ...pl.supply, w: Math.min(b.scene.w * 0.32, 140), h: (Math.min(b.scene.w * 0.32, 140) * 251) / 347 };
      supplyBox.y = pl.base - supplyBox.h;
      const mw = Math.min(supplyBox.w * 0.7, 90);
      drawCircuit(g, t, { ...pl, supply: supplyBox, meter: { x: supplyBox.x + (supplyBox.w - mw) / 2, y: supplyBox.y - mw - 24, w: mw, h: mw } }, clamps.cathode, clamps.anode, p.I, 2, ctx.clock.playing);
      if (!gas) poleLabels(g, t, clamps);
      // Diagramm
      const yUnit = gas ? 'mL' : 'g';
      const maxQ = Math.max(Q, ...points.map((q) => q.Q), 600);
      const xMax = Math.ceil((maxQ * 1.1) / 500) * 500;
      const k1 = slopePerCoulomb(gas ? product('h2') : product('cu'));
      const yMaxRaw = k1 * xMax;
      const yMax = gas ? Math.ceil(yMaxRaw / 50) * 50 : Math.ceil(yMaxRaw * 10) / 10;
      const colors = [t.series[0]!, t.series[1]!, t.series[2]!, t.series[3]!, t.series[4] ?? t.text];
      const currents = [...new Set(points.map((q) => q.I))].sort((a, c) => a - c);
      const chartPoints: ChartPoint[] = points.map((q) => ({ x: q.Q, y: q.y, color: colors[currents.indexOf(q.I) % colors.length]!, r: 4.5 }));
      if (gas) for (const q of points) chartPoints.push({ x: q.Q, y: q.y2, color: colors[currents.indexOf(q.I) % colors.length]!, r: 3.5 });
      const series: ChartSeries[] = [];
      const fit = originSlope(points.map((q) => ({ x: q.Q, y: q.y })));
      const hideFit = ctx.isHidden('F');
      // Blasse Vorschau der erwarteten Geraden, solange noch nichts gemessen ist
      if (!points.length && !hideFit) series.push({ points: [[0, 0], [xMax, k1 * xMax]], color: withAlpha(t.muted, 0.45), width: 1.6, dash: [3, 5], endLabel: de ? 'Vorschau' : 'preview' });
      if (fit !== null && points.length >= 2 && !hideFit) series.push({ points: [[0, 0], [xMax, fit * xMax]], color: t.series[3]!, width: 2, endLabel: gas ? 'H₂' : 'Cu' });
      if (gas && points.length >= 2 && !hideFit) {
        const fit2 = originSlope(points.map((q) => ({ x: q.Q, y: q.y2 })));
        if (fit2 !== null) series.push({ points: [[0, 0], [xMax, fit2 * xMax]], color: t.muted, width: 1.6, dash: [5, 4], endLabel: 'O₂' });
      }
      drawChart(g, b.top, {
        theme: t,
        title: gas ? (de ? 'Gasvolumen und Ladung' : 'Gas volume and charge') : de ? 'Masse und Ladung' : 'Mass and charge',
        xLabel: 'Q in C',
        yLabel: gas ? `V in ${yUnit}` : `Δm in ${yUnit}`,
        xMin: 0,
        xMax,
        yMin: 0,
        yMax,
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => (gas ? ctx.fmt.num(v, 0) : ctx.fmt.num(v, yMax <= 1 ? 2 : 1)),
        series,
        points: chartPoints,
        vMarks: [{ value: Q, color: t.muted, dash: [3, 3], label: `${ctx.fmt.num(p.I, 2)} A · ${ctx.fmt.num(p.tz, 0)} min` }],
      });
      // Legende der Stromstärken
      if (currents.length) {
        let lx = b.top.x + 60;
        const ly = b.top.y + b.top.h - 8;
        for (const I of currents) {
          const col = colors[currents.indexOf(I) % colors.length]!;
          g.save();
          g.fillStyle = col;
          g.beginPath();
          g.arc(lx, ly, 4, 0, Math.PI * 2);
          g.fill();
          g.restore();
          lx += 8 + subText(g, `${ctx.fmt.num(I, 2)} A`, lx + 7, ly, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' }) + 10;
        }
      }
      const q = gas ? product('h2') : product('cu');
      const lines = law1Lines(panelContext(t), q, fit, points.length, hideFit);
      if (gas) {
        lines.splice(1, 0, { label: de ? 'Anode (Pluspol)' : 'Anode (positive pole)', text: product('o2').equation });
        lines.push({ label: de ? 'Verhältnis' : 'Ratio', text: de ? 'V(H₂) : V(O₂) = 2 : 1, denn ein O₂ braucht 4 Elektronen, ein H₂ nur 2.' : 'V(H₂) : V(O₂) = 2 : 1, because one O₂ needs 4 electrons but one H₂ only 2.', hidden: hideFit });
      }
      card(g, t, b.card, de ? 'Erstes Faraday-Gesetz' : 'Faraday’s first law', lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Zweites Gesetz                                          */
    /* -------------------------------------------------------------- */

    function renderLaw2(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const keys = seriesKeys();
      const res = seriesResults(keys, p.Qs);
      const pred = predicting();
      const prog = pred ? 0 : progress;
      const sceneH = narrow ? H * 0.34 : H * 0.48;
      const scene: Box = { x: 0, y: 0, w: W, h: sceneH };
      const base = sceneH - Math.max(26, sceneH * 0.1);
      drawBench(g, { ...scene, theme: t, image: img('bench') }, base);
      const sw = Math.min(W * 0.16, 130);
      const sh = (sw * 251) / 347;
      const supply: Box = { x: pad, y: base - sh, w: sw, h: sh };
      const I = 0.5;
      const flowing = ctx.clock.playing && prog < 1;
      const term = drawPowerSupply(g, { ...supply, theme: t, image: img('supply'), value: `${ctx.fmt.fixed(I, 2)} A`, fraction: 0.25, on: true });
      deviceName(g, t, de ? 'Netzgerät' : 'Power supply', supply.x + supply.w / 2, base + 12);
      const x0 = supply.x + sw + 16;
      const cw = (W - x0 - pad) / keys.length;
      const clamps: { cathode: DevicePoint; anode: DevicePoint }[] = [];
      const colors = [t.series[0]!, t.series[1]!, t.series[2]!, t.series[3]!];
      res.forEach((r, i) => {
        const box = { x: x0 + i * cw + cw * 0.08, y: sceneH * 0.22, w: cw * 0.84, h: base - sceneH * 0.22 - 14 };
        const c: CellLayout = cellLayout(box);
        const full = r.p.gas ? productVolume(r.p, 3000) : productMass(r.p, 3000) / 2;
        const caption = `${r.p.ion} → ${r.p.formula}`;
        clamps.push(drawSeriesCell(g, c, { theme: t, p: r.p, amount: r.amount * prog, full, time, flowing, images: { plate: plateImage(r.p.formula), pt: img('pt') }, caption }));
        drawLabelPill(g, t, `${i + 1}`, c.x, box.y - 8, colors[i % colors.length]!, 12);
      });
      // Reihenschaltung: Minuspol → Kathode 1, Anode 1 → Kathode 2, …, letzte Anode → Pluspol
      const ph = flow % 1;
      drawCurrentCable(g, term.minus, clamps[0]!.cathode, { color: t.text, theme: t, sag: -60, electrons: flowing, phase: ph });
      for (let i = 0; i < clamps.length - 1; i++) drawCurrentCable(g, clamps[i]!.anode, clamps[i + 1]!.cathode, { color: t.muted, theme: t, sag: -26, electrons: flowing, phase: ph, count: 3 });
      drawCurrentCable(g, clamps[clamps.length - 1]!.anode, term.plus, { color: t.series[1]!, theme: t, sag: -sceneH * 0.32, electrons: flowing, phase: ph, count: 8 });
      // Unten: Balken und Rechenweg (bzw. Vorhersage)
      const lower: Box = { x: pad, y: sceneH + 6, w: W - 2 * pad, h: H - sceneH - 6 - pad };
      const barBox: Box = narrow ? { ...lower, h: lower.h * 0.42 } : { ...lower, w: lower.w * 0.5 };
      const cardBox: Box = narrow ? { x: lower.x, y: lower.y + barBox.h + 6, w: lower.w, h: lower.h - barBox.h - 6 } : { x: lower.x + barBox.w + 8, y: lower.y, w: lower.w - barBox.w - 8, h: lower.h };
      drawSeriesBars(g, barBox, { theme: t, lang, results: res, progress: prog, hide: ctx.isHidden('amount') || pred, colors, fmt: (v, d) => ctx.fmt.num(v, d) });
      buttons = [];
      if (pred) {
        const metals = seriesMetals();
        const lines: PanelLine[] = [{ text: de ? 'In welcher Zelle wird die größte Masse abgeschieden? Antippen.' : 'In which cell is the largest mass deposited? Tap one.', bold: true }];
        const h = card(g, t, { ...cardBox, h: Math.min(cardBox.h, 130) }, de ? 'Erst vorhersagen' : 'Predict first', lines);
        buttons = drawButtonRow(g, t, cardBox.x + 14, cardBox.y + h + 10, cardBox.w - 28, metals.map((k) => ({ id: `pred:${k}`, label: product(k).name[lang] })), null, t.series[3]!);
        return;
      }
      const lines = law2Lines(panelContext(t), res, p.Qs, ctx.isHidden('amount'), ctx.isHiddenByTask('amount'));
      if (p.ask && p.pred !== 'none') {
        const metals = res.filter((r) => !r.p.gas);
        const best = metals.reduce((a, r) => (r.amount > a.amount ? r : a), metals[0]!);
        const ok = best.p.key === p.pred;
        lines.unshift({
          text: ok
            ? de
              ? `Vorhersage richtig: ${best.p.name.de} (große molare Masse je Elektron, M/z = ${ctx.fmt.num(best.p.M / best.p.z, 1)} g/mol).`
              : `Prediction correct: ${best.p.name.en} (large molar mass per electron, M/z = ${ctx.fmt.num(best.p.M / best.p.z, 1)} g/mol).`
            : de
              ? `Vorhersage ${product(p.pred).name.de} – die größte Masse hat ${best.p.name.de}: entscheidend ist M/z, nicht M allein.`
              : `Prediction ${product(p.pred).name.en} – the largest mass is ${best.p.name.en}: what counts is M/z, not M alone.`,
          bold: true,
          color: ok ? t.series[2] : t.series[1],
        });
      }
      card(g, t, cardBox, de ? 'Zweites Faraday-Gesetz' : 'Faraday’s second law', lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Rechnen                                                 */
    /* -------------------------------------------------------------- */

    function chainSteps(hide: boolean): { steps: ChainStep[]; ops: string[]; backward: boolean } {
      const { x, r } = calc();
      const q = x.p;
      const unk = p.unk as Unknown;
      const show = (s: string, wanted: boolean) => (wanted && hide ? '?' : s);
      const first: ChainStep =
        unk === 'amount'
          ? { name: 'I, t', value: `${sig(x.I, lang)} A, ${sig(p.tc, lang)} min`, role: 'given' }
          : unk === 'time'
            ? { name: `t (I = ${sig(x.I, lang)} A)`, value: show(timeText(r.t, lang).split(' ≈ ')[1] ?? timeText(r.t, lang), true), role: 'wanted' }
            : { name: `I (t = ${sig(p.tc, lang)} min)`, value: show(`${sig(r.I, lang)} A`, true), role: 'wanted' };
      const mid = unk !== 'amount';
      const steps: ChainStep[] = [
        first,
        { name: 'Q', value: show(`${sig(r.Q, lang, 4)} C`, mid), role: 'step' },
        { name: 'n(e⁻)', value: show(molText(r.n * q.z, lang), mid || unk === 'amount'), role: 'step' },
        { name: `n(${q.formula})`, value: show(molText(r.n, lang), unk === 'amount'), role: 'step' },
        unk === 'amount' ? { name: q.gas ? 'V' : 'm', value: show(amountText(q, r.amount, lang), true), role: 'wanted' } : { name: q.gas ? 'V' : 'm', value: amountText(q, x.amount, lang), role: 'given' },
      ];
      const eff = x.efficiency < 0.9995;
      const ops = unk === 'amount' ? ['I · t', eff ? ': F, · η' : ': F', `: ${q.z}`, q.gas ? '· V_m' : '· M'] : ['Q : I', '· F', `· ${q.z}`, q.gas ? ': V_m' : ': M'];
      if (unk === 'current') ops[0] = 'Q : t';
      if (unk !== 'amount' && eff) ops[1] = '· F : η';
      return { steps, ops, backward: unk !== 'amount' };
    }

    function renderCalc(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = boxes(W, H, narrow, narrow ? 0.2 : 0.2, 0.36);
      const pl = places(b.scene);
      drawBench(g, { ...b.scene, theme: t, image: img('bench') }, pl.base);
      const { x, r } = calc();
      const q = x.p;
      const hide = ctx.isHidden('amount');
      const appBox = { x: b.scene.x + b.scene.w * 0.1, y: b.scene.y + b.scene.h * 0.2, w: b.scene.w * 0.8, h: pl.base - b.scene.y - b.scene.h * 0.2 - 4 };
      const amount = plating() ? platingMass() : p.unk === 'amount' ? r.amount : x.amount;
      if (q.gas) {
        const vH2 = q.key === 'h2' ? amount : q.key === 'o2' ? amount * 2 : 0;
        const left = q.key === 'cl2' ? 0 : vH2;
        const right = q.key === 'cl2' ? amount : vH2 / 2;
        const cap = law1Capacity(Math.max(left, right));
        drawGasScene(g, t, appBox, left, right, cap, hide && p.unk === 'amount');
        if (q.key === 'cl2') deviceName(g, t, de ? 'Chlor aus Kochsalzlösung (Anode)' : 'Chlorine from salt solution (anode)', appBox.x + appBox.w / 2, b.scene.y + 18);
      } else {
        const c = cellLayout(appBox);
        const coat = Math.min(1, amount / (q.key === 'al' ? 0.3 : 2));
        const tint = q.key === 'cu' ? 'blue' : q.key === 'ni' ? 'green' : 'none';
        drawCell(g, c, {
          theme: t,
          tint,
          cathode: { metal: q.key === 'al' ? 'C' : 'Cu', image: q.key === 'al' ? null : img('cu'), coating: coat, coatMetal: q.formula },
          anode: { metal: q.key === 'au' || q.key === 'al' ? 'C' : q.formula, image: plateImage(q.formula), dissolve: q.key === 'au' || q.key === 'al' ? 0 : coat * 0.6 },
          time,
          label: q.key === 'al' ? (de ? 'Al₂O₃ in Kryolith (Modell)' : 'Al₂O₃ in cryolite (model)') : `${q.ion}-${de ? 'Lösung' : 'solution'}`,
        });
      }
      particleCounter(g, t, b.scene.x + b.scene.w / 2, b.scene.y + (q.gas && q.key === 'cl2' ? 44 : 18), plating() ? (platingMass() / q.M) * q.z * F_REFERENCE : r.Q, q, hide);
      if (plating()) {
        drawChain(g, b.top, {
          theme: t,
          steps: [
            { name: 'A · d', value: `${sig(p.A, lang)} cm² · ${sig(p.d, lang)} µm`, role: 'given' },
            { name: 'm', value: hide ? '?' : massText(platingMass(), lang), role: 'step' },
            { name: 'Q', value: hide ? '?' : `${sig((platingMass() / q.M) * q.z * F_REFERENCE / efficiency(), lang, 4)} C`, role: 'step' },
            { name: `t (I = ${sig(p.Ic, lang)} A)`, value: hide ? '?' : (timeText(((platingMass() / q.M) * q.z * F_REFERENCE) / efficiency() / p.Ic, lang).split(' ≈ ')[1] ?? ''), role: 'wanted' },
          ],
          ops: ['· ρ', '· z · F / M', ': I'],
          backward: false,
          accent: t.series[3]!,
        });
        card(g, t, b.card, de ? 'Galvanik: Wie lange?' : 'Electroplating: how long?', platingLines(panelContext(t), q, p.A, p.d, p.Ic, efficiency(), hide));
        return;
      }
      const chain = chainSteps(hide);
      drawChain(g, b.top, { theme: t, steps: chain.steps, ops: chain.ops, backward: chain.backward, accent: t.series[3]! });
      const title = p.unk === 'amount' ? (q.gas ? (de ? `Wie viel ${q.formula} (Volumen)?` : `How much ${q.formula} (volume)?`) : de ? `Wie viel ${q.formula} (Masse)?` : `How much ${q.formula} (mass)?`) : p.unk === 'time' ? (de ? 'Wie lange?' : 'How long?') : de ? 'Welche Stromstärke?' : 'Which current?';
      card(g, t, b.card, title, calcLines(panelContext(t), p.unk as Unknown, x, r, hide, ctx.isHiddenByTask('amount')));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Technik                                                 */
    /* -------------------------------------------------------------- */

    function renderTech(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const active = processByKey(p.proc);
      const hide = ctx.isHidden('E');
      const bars: EnergyBar[] = PROCESSES.map((proc) => {
        const q = product(proc.product);
        const isActive = proc.key === active.key;
        const U = isActive ? p.U : proc.U;
        const eff = isActive ? efficiency() : proc.efficiency;
        return {
          key: proc.key,
          label: PROCESS_SHORT[proc.key]![lang],
          value: energyPerKg(q, U, eff),
          minimum: proc.Umin !== null ? energyPerKg(q, proc.Umin, 1) : null,
          active: isActive,
        };
      });
      const barBox: Box = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.38 } : { x: pad, y: pad, w: W - 2 * pad, h: H * 0.4 };
      const hits = drawEnergyBars(g, barBox, { theme: t, lang, bars, hide, accent: t.series[3]!, fmt: (v) => (v >= 10 ? ctx.fmt.num(v, 0) : v >= 1 ? ctx.fmt.num(v, 1) : ctx.fmt.num(v, 2)) });
      buttons = hits.map((h) => ({ id: `proc:${h.key}`, label: processByKey(h.key).name[lang], rect: h.rect }));
      subText(g, de ? 'Strich: Mindestspannung; der Rest wird Wärme' : 'Mark: minimum voltage; the rest becomes heat', barBox.x + barBox.w - 14, barBox.y + barBox.h - 11, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'right', baseline: 'middle' });
      const cardBox: Box = { x: pad, y: barBox.y + barBox.h + 8, w: W - 2 * pad, h: H - barBox.h - 2 * pad - 8 };
      // Produkt als Foto neben der Karte (nur wenn die Karte breit und hoch genug ist)
      let techBox = cardBox;
      const prodKey = TECH_PHOTOS[active.key];
      if (prodKey && cardBox.w >= 460 && cardBox.h >= 130) {
        const tw = Math.min(120, cardBox.w * 0.22);
        if (drawPhotoRow(g, [{ img: img(prodKey.key), caption: prodKey.cap[lang] }], { x: cardBox.x + cardBox.w - tw, y: cardBox.y, w: tw, h: Math.min(cardBox.h, tw * 1.1) }, { theme: t, maxTile: tw })) techBox = { ...cardBox, w: cardBox.w - tw - 8 };
      }
      card(g, t, techBox, de ? 'Energiebedarf aus den Faraday-Gesetzen' : 'Energy demand from Faraday’s laws', techLines(panelContext(t), active, p.U, efficiency(), hide, ctx.isHiddenByTask('E')));
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                          */
    /* -------------------------------------------------------------- */

    const pointsSignature = () => `${p.g1}|${p.err}`;

    return {
      update(changed, source) {
        if (changed.has('mode') || changed.has('lvl')) {
          resetCoulometer();
          progress = 1;
        }
        // Coulometer: neue Stromstärke während des Versuchs → Versuch neu beginnen
        if (p.mode === 'coulometer' && (changed.has('I') || changed.has('err')) && weighed === null && elapsed > 0) {
          elapsed = 0;
          ctx.clock.pause();
        }
        if (p.mode === 'coulometer' && changed.has('tz') && elapsed > target()) elapsed = target();
        if (pointsSignature() !== pointsKey) {
          points = [];
          pointsKey = pointsSignature();
        }
        if (changed.has('set') || changed.has('Qs') || changed.has('ask')) progress = p.ask ? 0 : 1;
        // Vorhersage schon gesetzt (geteilter Link): Ergebnis gleich ganz zeigen; Antippen startet die Animation selbst
        if (changed.has('pred') && p.pred !== 'none' && !ctx.clock.playing) progress = 1;
        if (source === 'input' && changed.has('set') && p.pred !== 'none') ctx.set({ pred: 'none' });
        if (source === 'input' && changed.has('proc') && !changed.has('U')) {
          const proc = processByKey(p.proc);
          ctx.set({ U: proc.U, eta: Math.round(proc.efficiency * 100) });
        }
        updateReadouts();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'coulometer') {
          if (weighed !== null) nextRun();
          if (elapsed < target()) {
            elapsed = Math.min(target(), elapsed + dt * Number(p.speed));
            flow += dt * 0.8;
          }
          if (elapsed >= target()) ctx.clock.pause();
          updateReadouts();
        } else if (p.mode === 'gesetz2') {
          if (predicting()) {
            ctx.clock.pause();
            return;
          }
          progress = Math.min(1, progress + dt / SERIES_SECONDS);
          flow += dt * 0.8;
          if (progress >= 1) ctx.clock.pause();
        } else flow += dt * 0.8;
      },
      resetTime() {
        if (p.mode === 'coulometer') {
          elapsed = 0;
          weighed = null;
        }
        progress = 0;
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        const narrow = W / H < 1.2;
        buttons = [];
        if (p.mode === 'coulometer') renderCoulometer(g, t, W, H, narrow);
        else if (p.mode === 'gesetz1') renderLaw1(g, t, W, H, narrow);
        else if (p.mode === 'gesetz2') renderLaw2(g, t, W, H, narrow);
        else if (p.mode === 'rechnen') renderCalc(g, t, W, H, narrow);
        else renderTech(g, t, W, H, narrow);
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'weigh' && p.mode === 'coulometer') {
          if (weighed === null && elapsed > 0) {
            ctx.clock.pause();
            weighed = coulometerReading(m0, p.I, elapsed, run, p.err);
            runs = [...runs, { I: p.I, t: elapsed, m0, m1: weighed }];
          }
        } else if (id === 'record' && p.mode === 'gesetz1') {
          const pt = measurePoint(p.I, target(), points.length + 1);
          points = [...points.filter((q) => Math.abs(q.I - pt.I) > 1e-9 || Math.abs(q.t - pt.t) > 1e-9), pt];
        } else if (id === 'series' && p.mode === 'gesetz1') {
          points = SERIES_RUNS.map((r, i) => measurePoint(r.I, r.t, i + 1));
        } else if (id === 'clear') {
          if (p.mode === 'coulometer') {
            resetCoulometer();
            ctx.clock.pause();
          } else points = [];
        }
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

// Nur für Tests: Hilfen ohne Zustand
export const _internal = { SET_LABELS, CALC_PRODUCTS, COAT_VISIBLE, PROCESS_SHORT };
