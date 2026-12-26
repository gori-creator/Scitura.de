import { withAlpha, roundRect, defineSimulation, drawCard, drawPhotoRow, Surface, TapTarget, subText } from '../../../sim-core';
import { drawDigitalBalance, drawStopwatch, formulaText, mixColor, type ChemTheme, type TemperatureSample } from '../../../sim-core/chem';
import {
  drawBench,
  drawBombCalorimeter,
  drawBubbles,
  drawBurner,
  drawCalorimeterVessel,
  drawCan,
  drawGasCartridge,
  drawGlassThermometer,
  drawPouringBeaker,
  drawReading,
  drawRibbon,
  drawSediment,
  drawStand,
  drawStirBarIn,
  drawStirrer,
  drawWatchGlass,
  solutionColor,
  type Img,
  type LiquidZone,
} from './apparatus';
import { chartRange, drawTemperatureChart } from './chart';
import { drawBurnBalance, drawEnthalpyBars, drawEnthalpyPanel, drawHeatBalance } from './energy';
import { drawParticleLens } from './lens';
import {
  batch,
  burn,
  BURNER_START,
  DURATION,
  energyEntries,
  evaluate,
  defaultPostStart,
  extrapolate,
  fuel,
  FUELS,
  measuredRun,
  meanEnthalpy,
  mixingExperiment,
  progressAt,
  reaction,
  REACTIONS,
  ROOM,
  T_ADD,
  tableEnthalpy,
  tableRow,
  temperatureAt,
  vessel,
  VESSELS,
  type Batch,
  type Evaluation,
  type Reaction,
  type RunSetup,
  type SolutionInput,
  type TableRow,
} from './model';
import { burnSteps, energySteps, evalSteps, kjmol, mixSteps, runSteps, type PanelContext } from './panels';
import { drawPills, plate as namePlate, drawSteps, fixed, inBox, sig, tr, type Box, type Hit, type Loc } from './util';

/**
 * Reaktionsenthalpie und Kalorimetrie (Chemie, Schwerpunkt Nr. 8).
 *
 * Ansichten:
 * - Versuch: Reaktion im Kalorimeter auf dem Magnetrührer, Thermometer,
 *   Stoppuhr, Temperatur-Zeit-Kurve, Rechenweg Q = (m·c + C_K)·ΔT, ΔrH = −Q/n.
 * - Auswertung: dieselbe Messung mit Vor- und Nachperiode und Extrapolation.
 * - Kalorimeterkonstante: Mischversuch warm/kalt, Wärmebilanz.
 * - Verbrennung: Brennstoff unter der Dose (Wirkungsgrad) oder in der Bombe.
 * - Energie: Enthalpiediagramm mit System und Umgebung, ΔrH aller Vorgänge.
 *
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/kalorimetrie.md`.
 */

const L = (de: string, en: string): Loc => ({ de, en });
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';
const kindOf = (v: { rx?: unknown }) => reaction(String(v.rx)).kind;

/** Reaktionen für das Auswahlmenü; vertiefte mit Hinweis. */
const RX_OPTIONS = REACTIONS.map((r) => ({ value: r.key, label: r.advanced ? L(`${r.name.de} (vertieft)`, `${r.name.en} (advanced)`) : r.name }));
/** Alle Vorgänge der Energie-Ansicht (Reaktionen und Brennstoffe). */
const EX_OPTIONS = [...REACTIONS.map((r) => ({ value: r.key, label: r.short })), ...FUELS.map((f) => ({ value: f.key, label: f.name }))];

const SPEEDS = [
  { value: '10', label: L('10-fach', '10 ×') },
  { value: '20', label: L('20-fach', '20 ×') },
  { value: '40', label: L('40-fach', '40 ×') },
] as const;

/** Dauer der Animationen in echten Sekunden: Mischen und Verbrennen. */
const MIX_SECONDS = 4;
const BURN_SECONDS = 8;

/** Pulverfarben je zugegebenem Stoff. */
function powderColor(t: ChemTheme, r: Reaction): string {
  if (r.key === 'zncu') return mixColor(t.muted, '#ffffff', 0.15);
  return mixColor(t.bg, '#ffffff', t.dark ? 0.75 : 0.4);
}

export default defineSimulation({
  id: 'kalorimetrie',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.42 },
  images: {
    bench: 'labortisch.webp',
    thermo: 'thermometer.webp',
    beaker: 'becherglas.webp',
    foam: 'styroporbecher.webp',
    dewar: 'dewar.webp',
    stirrer: 'magnetruehrer.webp',
    balance: 'digitalwaage.webp',
    stopwatch: 'stoppuhr.webp',
    burner: 'spiritusbrenner.webp',
    can: 'getraenkedose.webp',
    cartridge: 'gaskartusche-brenner.webp',
    cold: 'kaeltekompresse.webp',
    // Stoffproben auf dem Uhrglas (Schlüssel = Formel des Feststoffs in der Reaktion)
    NaOH: 'natriumhydroxid.webp',
    CaCl2: 'calciumchlorid.webp',
    NH4NO3: 'ammoniumnitrat.webp',
    KNO3: 'kaliumnitrat.webp',
    Zn: 'zinkpulver.webp',
    Mg: 'magnesium.webp',
  },
  groups: [
    { id: 'run', label: L('Versuch', 'Experiment') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'auswertung', label: L('Auswertung', 'Evaluation') },
        { value: 'konstante', label: L('Kalorimeterkonstante', 'Calorimeter constant') },
        { value: 'verbrennung', label: L('Verbrennung', 'Combustion') },
        { value: 'energie', label: L('Energie', 'Energy') },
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
      help: (v) => (v.lvl === 'adv' ? L('Mit Nachperiode, begrenzendem Stoff, Bombenkalorimeter und Windschutz.', 'With after period, limiting reactant, bomb calorimeter and wind shield.') : null),
    },
    // Versuch und Auswertung
    { key: 'rx', type: 'choice', label: L('Vorgang', 'Process'), options: RX_OPTIONS, default: 'neut', group: 'run', display: 'menu', visibleIf: inMode('versuch', 'auswertung') },
    { key: 'V', type: 'number', label: L('Volumen je Lösung', 'Volume of each solution'), min: 25, max: 150, step: 5, default: 50, unit: 'mL', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && kindOf(v) === 'mix' },
    { key: 'Vs', type: 'number', label: L('Volumen der Lösung', 'Volume of solution'), min: 25, max: 200, step: 5, default: 100, unit: 'mL', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && (kindOf(v) === 'excess' || kindOf(v) === 'metal') },
    { key: 'c', type: 'number', label: L('Konzentration', 'Concentration'), min: 0.25, max: 2, step: 0.25, default: 1, unit: 'mol/L', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && kindOf(v) !== 'solid' },
    { key: 'ms', type: 'number', label: L('Masse Feststoff', 'Mass of solid'), min: 0.5, max: 15, step: 0.25, default: 2, unit: 'g', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && kindOf(v) === 'solid' },
    { key: 'mm', type: 'number', label: L('Masse Metall', 'Mass of metal'), min: 0.05, max: 6, step: 0.05, default: 0.25, unit: 'g', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && (kindOf(v) === 'excess' || kindOf(v) === 'metal') },
    { key: 'mw', type: 'number', label: L('Wasser', 'Water'), min: 50, max: 250, step: 10, default: 100, unit: 'g', group: 'run', visibleIf: (v) => inMode('versuch', 'auswertung')(v) && kindOf(v) === 'solid' },
    {
      key: 'ves',
      type: 'choice',
      label: L('Gefäß', 'Vessel'),
      options: VESSELS.map((q) => ({ value: q.key, label: q.name })),
      default: 'foam',
      group: 'run',
      visibleIf: inMode('versuch', 'auswertung', 'konstante'),
    },
    { key: 'stir', type: 'boolean', label: L('Rühren', 'Stirring'), default: true, group: 'run', visibleIf: inMode('versuch', 'auswertung') },
    { key: 'T0', type: 'number', label: L('Anfangstemperatur', 'Initial temperature'), min: 15, max: 30, step: 0.5, default: 20, unit: '°C', group: 'run', visibleIf: (v) => isAdv(v) && inMode('versuch', 'auswertung')(v) },
    { key: 'speed', type: 'choice', label: L('Zeitraffer', 'Time-lapse'), options: SPEEDS, default: '20', group: 'run', visibleIf: inMode('versuch', 'auswertung') },
    { key: 'err', type: 'boolean', label: L('Ablesestreuung', 'Reading scatter'), default: false, group: 'run', visibleIf: inMode('versuch', 'auswertung') },
    { key: 'post', type: 'number', label: L('Nachperiode ab', 'After period from'), min: 3, max: 8, step: 0.5, default: 4, unit: 'min', group: 'run', visibleIf: (v) => isAdv(v) && inMode('auswertung')(v) },
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen: wärmer oder kälter?', 'Predict first: warmer or colder?'), default: false, group: 'run', visibleIf: inMode('versuch') },
    {
      key: 'pred',
      type: 'choice',
      label: L('Vorhersage', 'Prediction'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'warm', label: L('wärmer', 'warmer') },
        { value: 'cold', label: L('kälter', 'colder') },
      ],
      default: 'none',
      group: 'run',
      visibleIf: (v) => v.ask === true && inMode('versuch')(v),
    },
    // Mischversuch
    { key: 'm1', type: 'number', label: L('Warmes Wasser m₁', 'Warm water m₁'), min: 20, max: 200, step: 10, default: 100, unit: 'g', group: 'run', visibleIf: inMode('konstante') },
    { key: 'T1', type: 'number', label: L('Temperatur ϑ₁', 'Temperature ϑ₁'), min: 30, max: 80, step: 1, default: 50, unit: '°C', group: 'run', visibleIf: inMode('konstante') },
    { key: 'm2', type: 'number', label: L('Kaltes Wasser m₂', 'Cold water m₂'), min: 20, max: 200, step: 10, default: 100, unit: 'g', group: 'run', visibleIf: inMode('konstante') },
    { key: 'T2', type: 'number', label: L('Temperatur ϑ₂', 'Temperature ϑ₂'), min: 5, max: 25, step: 1, default: 20, unit: '°C', group: 'run', visibleIf: inMode('konstante') },
    // Verbrennung
    { key: 'fu', type: 'choice', label: L('Brennstoff', 'Fuel'), options: FUELS.map((f) => ({ value: f.key, label: f.advanced ? L(`${f.name.de} (nur Bombe)`, `${f.name.en} (bomb only)`) : f.name })), default: 'ethanol', group: 'run', display: 'menu', visibleIf: inMode('verbrennung') },
    {
      key: 'setup',
      type: 'choice',
      label: L('Aufbau', 'Set-up'),
      options: [
        { value: 'can', label: L('Dose über Flamme', 'Can over flame') },
        { value: 'bomb', label: L('Bombenkalorimeter', 'Bomb calorimeter') },
      ],
      default: 'can',
      group: 'run',
      visibleIf: (v) => isAdv(v) && inMode('verbrennung')(v),
    },
    { key: 'mb', type: 'number', label: L('Verbrannte Masse', 'Mass burnt'), min: 0.1, max: 3, step: 0.05, default: 1, unit: 'g', group: 'run', visibleIf: inMode('verbrennung') },
    { key: 'mwc', type: 'number', label: L('Wasser in der Dose', 'Water in the can'), min: 100, max: 400, step: 10, default: 200, unit: 'g', group: 'run', visibleIf: (v) => inMode('verbrennung')(v) && !(isAdv(v) && v.setup === 'bomb') },
    { key: 'shield', type: 'boolean', label: L('Windschutz', 'Wind shield'), default: false, group: 'run', visibleIf: (v) => isAdv(v) && inMode('verbrennung')(v) && v.setup !== 'bomb' },
    // Energie
    { key: 'ex', type: 'choice', label: L('Vorgang', 'Process'), options: EX_OPTIONS, default: 'neut', group: 'run', display: 'menu', visibleIf: inMode('energie') },
    {
      key: 'per',
      type: 'choice',
      label: L('Balken je', 'Bars per'),
      options: [
        { value: 'mol', label: L('mol', 'mol') },
        { value: 'g', label: L('Gramm', 'gram') },
      ],
      default: 'mol',
      group: 'run',
      visibleIf: inMode('energie'),
    },
    // Anzeige
    { key: 'ck', type: 'boolean', label: L('Kalorimeterkonstante einrechnen', 'Include calorimeter constant'), default: true, group: 'show', visibleIf: inMode('versuch', 'auswertung') },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe', 'Particle lens'), default: true, group: 'show', visibleIf: inMode('versuch') },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'n', label: L('Stoffmenge', 'Amount of substance') },
    { key: 'dT', label: L('Temperaturänderung', 'Temperature change'), spoiler: true },
    { key: 'Q', label: L('Wärme', 'Heat'), spoiler: true },
    { key: 'dH', label: L('Reaktionsenthalpie (Messung)', 'Enthalpy of reaction (measured)'), spoiler: true },
    { key: 'ref', label: L('Tabellenwert', 'Table value'), spoiler: true },
  ],
  presets: [
    { id: 'neutral', label: L('Neutralisation: 50 mL + 50 mL, je 1 mol/L', 'Neutralisation: 50 mL + 50 mL, 1 mol/L each'), values: { mode: 'versuch', rx: 'neut', V: 50, c: 1, ves: 'foam', stir: true, ck: true } },
    { id: 'naoh', label: L('Natriumhydroxid löst sich (exotherm)', 'Sodium hydroxide dissolves (exothermic)'), values: { mode: 'versuch', rx: 'naoh', ms: 2, mw: 100, ves: 'foam' } },
    { id: 'coldpack', label: L('Ammoniumnitrat löst sich (Kältekompresse)', 'Ammonium nitrate dissolves (cold pack)'), values: { mode: 'versuch', rx: 'nh4no3', ms: 8, mw: 100, ves: 'foam', ask: true, pred: 'none' } },
    { id: 'double', label: L('Doppelte Menge, gleiche Konzentration', 'Double the amount, same concentration'), values: { mode: 'versuch', rx: 'neut', V: 100, c: 1, ves: 'foam' } },
    { id: 'beaker', label: L('Becherglas ohne Deckel: Wärmeverlust und Extrapolation', 'Beaker without lid: heat loss and extrapolation'), values: { mode: 'auswertung', lvl: 'adv', rx: 'naoh', ms: 4, mw: 100, ves: 'beaker', stir: true, post: 4 } },
    { id: 'constant', label: L('Kalorimeterkonstante eines Styroporbechers', 'Calorimeter constant of a foam cup'), values: { mode: 'konstante', ves: 'foam', m1: 100, T1: 50, m2: 100, T2: 20 } },
    { id: 'ethanol', label: L('Ethanol unter der Dose: Wirkungsgrad', 'Ethanol under the can: efficiency'), values: { mode: 'verbrennung', fu: 'ethanol', mb: 1, mwc: 200, setup: 'can', shield: false } },
    { id: 'zinc', label: L('Zink in Kupfersulfatlösung (vertieft)', 'Zinc in copper sulfate solution (advanced)'), values: { mode: 'versuch', lvl: 'adv', rx: 'zncu', Vs: 100, c: 0.5, mm: 5, ves: 'dewar', post: 7 } },
    { id: 'bomb', label: L('Glucose im Bombenkalorimeter (vertieft)', 'Glucose in the bomb calorimeter (advanced)'), values: { mode: 'verbrennung', lvl: 'adv', fu: 'glucose', mb: 0.5, setup: 'bomb' } },
    { id: 'heatpack', label: L('Wärmekissen: Calciumchlorid', 'Heat pack: calcium chloride'), values: { mode: 'versuch', rx: 'cacl2', ms: 10, mw: 100, ves: 'foam' } },
    { id: 'energy', label: L('Energiediagramm: exotherm und endotherm', 'Energy diagram: exothermic and endothermic'), values: { mode: 'energie', ex: 'nh4no3', per: 'mol' } },
  ],
  actions: [
    { id: 'record', label: L('Messwert eintragen', 'Record result'), visibleIf: inMode('versuch') },
    { id: 'clear', label: L('Tabelle löschen', 'Clear table'), visibleIf: inMode('versuch') },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? v.ask
        ? L('Erst antippen: Wird es wärmer oder kälter?', 'First tap: will it get warmer or colder?')
        : L('Abspielen: 2 min Vorperiode, dann Zugabe. Danach „Messwert eintragen“.', 'Play: 2 min fore period, then the addition. Afterwards “Record result”.')
      : v.mode === 'auswertung'
        ? L('Geraden durch Vor- und Nachperiode, ΔT beim Zugabezeitpunkt ablesen.', 'Lines through the fore and after periods; read ΔT at the time of addition.')
        : v.mode === 'konstante'
          ? L('Abspielen: Warmes Wasser in das kalte Wasser im Kalorimeter gießen.', 'Play: pour warm water into the cold water in the calorimeter.')
          : v.mode === 'verbrennung'
            ? v.lvl === 'adv' && v.setup === 'bomb'
              ? L('Abspielen: Die Probe wird in der Bombe gezündet; das Wasserbad erwärmt sich.', 'Play: the sample is ignited in the bomb; the water bath warms up.')
              : L('Abspielen: Der Brenner erhitzt das Wasser; die Waage zeigt, wie viel verbrennt.', 'Play: the burner heats the water; the balance shows how much burns.')
            : L('Balken antippen, um einen Vorgang im Energiediagramm zu sehen.', 'Tap a bar to see that process in the energy diagram.'),
  strings: {
    de: { canvas: 'Kalorimeter-Versuch mit Thermometer, Rührer, Stoppuhr, Brenner oder Waage; daneben Temperatur-Zeit-Diagramm, Rechenweg oder Energiediagramm.' },
    en: { canvas: 'Calorimetry experiment with thermometer, stirrer, stopwatch, burner or balance; alongside a temperature–time graph, working or energy diagram.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';

    let time = 0;
    /** Simulierte Zeit der Messung (s). */
    let elapsed = 0;
    /** Mischversuch und Verbrennung: Fortschritt 0 … 1. */
    let mixP = 0;
    let burnP = 0;
    let rows: TableRow[] = [];
    let hits: Hit[] = [];

    const adv = () => p.lvl === 'adv';
    const img = (k: string): Img => ctx.images.get(k);
    const panel = (t: ChemTheme): PanelContext => ({ theme: t, lang, advanced: adv() });

    /* -------------------------------------------------------------- */
    /* Versuch in Lösung                                               */
    /* -------------------------------------------------------------- */

    const rx = () => reaction(p.rx);
    const input = (): SolutionInput => {
      const r = rx();
      const metal = r.kind === 'excess' || r.kind === 'metal';
      return { V: metal ? p.Vs : p.V, c: p.c, ms: metal ? p.mm : p.ms, mw: p.mw };
    };
    const setup = (): RunSetup => ({ reaction: rx(), input: input(), vessel: vessel(p.ves), T0: adv() ? p.T0 : ROOM, stir: p.stir });
    const currentBatch = (): Batch => batch(rx(), input());
    /** Volle Messung (für feste Achsen und die Auswertung). */
    const fullRun = (): TemperatureSample[] => measuredRun(setup(), DURATION, p.err);
    const samplesNow = (): TemperatureSample[] => measuredRun(setup(), elapsed, p.err);
    const range = (): [number, number] => {
      const s = setup();
      const vals = fullRun().map((q) => q.T);
      vals.push(s.T0, s.T0 + temperatureAt({ ...s, vessel: { ...s.vessel, k: 0 } }, DURATION) - s.T0);
      return chartRange(vals);
    };
    const predicting = () => p.mode === 'versuch' && p.ask && p.pred === 'none';
    // Einstieg: Nachperiode beginnt automatisch nach dem Ende der Reaktion; vertieft frei wählbar
    const postStart = () => (adv() ? p.post * 60 : defaultPostStart(setup()));

    /** Abgelesene Werte der laufenden Messung: Anfangstemperatur und Extremwert nach der Zugabe. */
    const reading = (samples: readonly TemperatureSample[]) => {
      const T0 = samples[0]?.T ?? setup().T0;
      const after = samples.filter((q) => q.t > T_ADD);
      if (after.length === 0) return { T0, Text: T0, dT: 0, after: false };
      const exo = tableEnthalpy(rx()) < 0;
      const Text = after.reduce((m, q) => (exo ? Math.max(m, q.T) : Math.min(m, q.T)), after[0]!.T);
      return { T0, Text, dT: Text - T0, after: true };
    };

    const evaluation = (dT: number): Evaluation => evaluate(rx(), currentBatch(), dT, p.ck ? vessel(p.ves).CK : 0);

    /* -------------------------------------------------------------- */
    /* Ausgaben                                                        */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      const out = new Map<string, string | null>([
        ['n', null],
        ['dT', null],
        ['Q', null],
        ['dH', null],
        ['ref', null],
      ]);
      if (p.mode === 'versuch' || p.mode === 'auswertung') {
        const b = currentBatch();
        out.set('n', `n = ${sig(b.n, lang, 3)} mol`);
        out.set('ref', `Δ_{r}H° = ${kjmol(tableEnthalpy(rx()), lang)}`);
        if (p.mode === 'versuch') {
          const rd = reading(samplesNow());
          if (rd.after && !predicting()) {
            const ev = evaluation(rd.dT);
            out.set('dT', `ΔT = ${fixed(rd.dT, 1, lang, true)} K`);
            out.set('Q', `Q = ${fixed(ev.Q, 2, lang, true)} kJ`);
            out.set('dH', `Δ_{r}H = ${kjmol(ev.dH, lang)}`);
          }
        } else {
          const fit = extrapolate(fullRun(), postStart());
          if (fit) {
            const ev = evaluation(fit.dT);
            out.set('dT', `ΔT = ${fixed(fit.dT, 2, lang, true)} K`);
            out.set('Q', `Q = ${fixed(ev.Q, 2, lang, true)} kJ`);
            out.set('dH', `Δ_{r}H = ${kjmol(ev.dH, lang)}`);
          }
        }
      } else if (p.mode === 'konstante') {
        const r = mixingExperiment({ m1: p.m1, T1: p.T1, m2: p.m2, T2: p.T2 }, vessel(p.ves));
        if (mixP >= 1) {
          out.set('dT', `ϑ_M = ${fixed(r.measured, 1, lang)} °C`);
          out.set('Q', de ? `Q(abgegeben) = ${fixed(r.released / 1000, 2, lang)} kJ` : `Q(released) = ${fixed(r.released / 1000, 2, lang)} kJ`);
          out.set('dH', `C_K = ${fixed(r.CK, 1, lang)} J/K`);
        }
      } else if (p.mode === 'verbrennung') {
        const x = burnInput();
        const r = burn(x);
        out.set('n', `n = ${sig(r.n, lang, 3)} mol`);
        out.set('ref', `Δ_{c}H° = ${kjmol(r.released / -r.n, lang)}`);
        if (burnP >= 1) {
          out.set('dT', `ΔT = ${fixed(r.dTread, x.setup === 'bomb' ? 3 : 1, lang, true)} K`);
          out.set('Q', `Q = ${fixed(r.Qmeasured, 2, lang)} kJ`);
          out.set('dH', `Δ_{c}H = ${kjmol(r.dHmeasured, lang)}`);
        }
      } else {
        const e = selectedEntry();
        out.set('ref', `Δ_{r}H° = ${kjmol(e.perMol, lang)}`);
      }
      for (const [k, v] of out) ctx.readout(k, v);
    };

    /* -------------------------------------------------------------- */
    /* Verbrennung und Energie                                         */
    /* -------------------------------------------------------------- */

    const burnInput = () => {
      const f = fuel(p.fu);
      const bomb = f.burner === 'none' || (adv() && p.setup === 'bomb');
      return { fuel: f, mb: p.mb, mw: p.mwc, setup: bomb ? ('bomb' as const) : ('can' as const), shield: adv() && p.shield };
    };

    const selectedEntry = () => {
      const all = energyEntries(true);
      return all.find((e) => e.key === p.ex) ?? all[0]!;
    };

    /* -------------------------------------------------------------- */
    /* Antippen                                                        */
    /* -------------------------------------------------------------- */

    const choose = (id: string) => {
      const [k, v] = id.split(':');
      if (k === 'pred') {
        ctx.set({ pred: v as 'warm' | 'cold' });
        elapsed = 0;
        if (!ctx.clock.playing) ctx.clock.play();
      } else if (k === 'ex') {
        ctx.set({ ex: v as typeof p.ex });
      }
      updateReadouts();
      ctx.requestRender();
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        const h = hits.find((q) => inBox(q.rect, x, y, 2));
        return h ? h.id : null;
      },
      onTap: (id) => choose(id),
    });

    const keyTargets = () => ctx.setKeyTargets(hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => choose(h.id) })));

    /* -------------------------------------------------------------- */
    /* Aufteilung                                                      */
    /* -------------------------------------------------------------- */

    /** Szene links (bzw. oben), rechts oben ein Diagramm, rechts unten eine Karte. */
    function split(W: number, H: number, narrow: boolean, sceneShare: number, topShare: number, narrowScene = 0.38): { scene: Box; top: Box; card: Box } {
      const pad = 10;
      if (narrow) {
        const sh = H * narrowScene;
        const th = (H - sh) * topShare;
        return {
          scene: { x: 0, y: 0, w: W, h: sh },
          top: { x: pad, y: sh + 4, w: W - 2 * pad, h: th - 8 },
          card: { x: pad, y: sh + th, w: W - 2 * pad, h: H - sh - th - pad },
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

    /** Schmale Fläche: Rechenwege ohne graue Überschriften. */
    let compact = false;
    const steps = (g: CanvasRenderingContext2D, t: ChemTheme, box: Box, title: string, lines: Parameters<typeof drawSteps>[4]) =>
      drawSteps(g, t, box, title, lines, t.series[3], predicting() ? (de ? '(erst vorhersagen)' : '(predict first)') : '?', compact);

    /* -------------------------------------------------------------- */
    /* Kalorimeter-Szene (Versuch)                                     */
    /* -------------------------------------------------------------- */

    /** Zeichnet Tisch, Rührer, Gefäß, Thermometer, Zugabe und Stoppuhr; gibt die Flüssigkeit zurück. */
    function drawSolutionScene(g: CanvasRenderingContext2D, t: ChemTheme, s: Box, T: number, rg: [number, number], progress: number, showLens: boolean, head = 0): LiquidZone {
      const base = s.y + s.h - Math.max(26, s.h * 0.07);
      drawBench(g, t, s, base, img('bench'));
      // Platz oben für die Vorhersagefrage: Aufbau beginnt darunter
      if (head) s = { ...s, y: s.y + head, h: s.h - head };
      const r = rx();
      const b = currentBatch();
      const added = elapsed > T_ADD;
      const stirW = Math.min(s.w * 0.36, 190, (base - s.y) * 0.5);
      const cx = s.x + s.w * 0.5;
      const plate = drawStirrer(g, t, img('stirrer'), cx, base, stirW, p.stir);
      // Thermometer (1,62 · Gefäßhöhe) und Anzeige darüber müssen auch auf niedriger Bühne ganz sichtbar sein
      const vh = Math.min((plate - s.y) * 0.5, stirW * 0.95, Math.max(30, (plate - s.y - 32) / 1.62));
      // Füllstand: vor der Zugabe nur die vorgelegte Lösung bzw. das Wasser
      const capacity = 400;
      const before = r.kind === 'mix' ? input().V : r.kind === 'solid' ? p.mw : b.mass;
      const volume = added ? b.mass : before;
      const level = Math.min(0.92, 0.18 + (volume / capacity) * 0.9);
      const liquid = solutionColor(t, r.key, progress);
      const z = drawCalorimeterVessel(g, t, lang, { kind: p.ves as 'beaker' | 'foam' | 'dewar', cx, bottom: plate, h: vh, level, liquid, images: { beaker: img('beaker'), foam: img('foam'), dewar: img('dewar') } }, T, rg);
      drawStirBarIn(g, t, z, p.stir, time);
      if (r.key === 'zncu' && added) {
        drawSediment(g, z, mixColor(t.muted, '#ffffff', 0.2), 1 - progress * 0.7);
        drawSediment(g, z, mixColor(t.series[3]!, '#8a3b12', 0.45), progress);
      }
      if (r.key === 'mghcl') {
        drawRibbon(g, t, z, { added, remaining: 1 - progress, label: de ? 'Magnesiumband' : 'magnesium ribbon', restX: img('Mg') ? s.x + s.w * 0.17 : cx + stirW * 0.85, restY: img('Mg') ? base - 6 : plate - 4, photo: img('Mg') });
        if (added) drawBubbles(g, t, z, (1 - progress) * 1.2, time);
      }
      // Thermometer (beim Dewar ohne Foto zeichnet der Kern-Baustein es selbst)
      const thx = z.cx + z.hw * 0.45;
      if (!z.ownThermometer) drawGlassThermometer(g, t, lang, { x: thx, top: z.rim - vh * 0.62, bottom: z.bottom - 4, T, min: rg[0], max: rg[1], image: img('thermo') });
      drawReading(g, t, lang, cx, Math.max(s.y + 16, z.rim - vh * 0.62 - 18), T, 'ϑ');
      // Zugabe: Becherglas gießt, Pulver fällt
      const restX = s.x + s.w * 0.17;
      const target = { x: z.cx - z.hw * 0.3, y: z.rim };
      const pourFrac = Math.max(0, Math.min(1, (elapsed - T_ADD) / 12));
      if (r.kind === 'mix') {
        drawPouringBeaker(g, t, lang, { restX, base, h: vh * 0.62, target, pour: pourFrac, liquid: aqueousLike(t), label: de ? 'Natronlauge' : 'NaOH solution', done: pourFrac >= 1 });
      } else if (r.kind === 'solid' || r.kind === 'excess') {
        drawWatchGlass(g, t, { x: restX, y: base - 6, w: Math.min(70, s.w * 0.14), amount: 1 - pourFrac, powder: powderColor(t, r), label: r.solid ? formulaText(r.solid) : '', falling: pourFrac, target, photo: r.solid ? img(r.solid) : null });
      }
      // Stoppuhr rechts
      const ww = Math.min(s.w * 0.13, 70);
      drawStopwatch(g, { x: s.x + s.w * 0.97 - ww, y: base - ww * 1.17 - 2, w: ww, h: ww * 1.17, theme: t, image: img('stopwatch'), seconds: elapsed, running: ctx.clock.playing && elapsed < DURATION, time, label: '' });
      namePlate(g, t, de ? 'Stoppuhr' : 'Stopwatch', s.x + s.w * 0.97 - ww / 2, base + 12);
      if (showLens) {
        const size = Math.min(s.w * 0.3, (base - s.y) * 0.42, 150);
        if (size > 90) drawParticleLens(g, { x: s.x + 10, y: s.y + 36, w: size, h: size + 30 }, { theme: t, lang, reaction: r, progress, T, T0: setup().T0, time });
      }
      return z;
    }

    /** Farbe der Natronlauge (wie Wasser). */
    function aqueousLike(t: ChemTheme): string {
      return mixColor(t.series[5]!, t.bg, t.dark ? 0.6 : 0.78);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Versuch                                                 */
    /* -------------------------------------------------------------- */

    function renderRun(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = split(W, H, narrow, 0.48, 0.44, predicting() ? 0.44 : 0.36);
      const s = setup();
      const rg = range();
      const samples = samplesNow();
      const T = predicting() ? s.T0 : temperatureAt(s, elapsed);
      const progress = predicting() ? 0 : progressAt(s, elapsed);
      drawSolutionScene(g, t, b.scene, T, rg, progress, p.lens && !narrow, predicting() ? 66 : 0);
      // Vorhersage
      if (predicting()) {
        const items = [
          { id: 'pred:warm', label: de ? 'wird wärmer' : 'gets warmer', color: t.series[1] },
          { id: 'pred:cold', label: de ? 'wird kälter' : 'gets colder', color: t.series[0] },
        ];
        // deckendes Schild: Frage und Knöpfe nicht auf dem Foto
        g.save();
        g.fillStyle = withAlpha(t.bg, 0.94);
        roundRect(g, b.scene.x + 8, b.scene.y + 6, b.scene.w - 16, 62, 10);
        g.fill();
        g.restore();
        subText(g, de ? 'Was passiert bei der Zugabe?' : 'What happens on addition?', b.scene.x + b.scene.w / 2, b.scene.y + 18, { size: 13, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
        hits = drawPills(g, t, b.scene.x + b.scene.w * 0.2, b.scene.y + 30, b.scene.w * 0.6, items, null);
      } else if (p.ask && p.pred !== 'none' && elapsed > T_ADD + 30) {
        const exo = tableEnthalpy(rx()) < 0;
        const right = (p.pred === 'warm') === exo;
        subText(g, right ? (de ? 'Vorhersage stimmt.' : 'Prediction correct.') : de ? 'Vorhersage stimmt nicht.' : 'Prediction wrong.', b.scene.x + b.scene.w / 2, b.scene.y + 18, { size: 13, family: t.font, weight: 700, color: right ? t.series[2]! : t.series[1]!, halo: t.bg, haloWidth: 3 });
      }
      drawTemperatureChart(g, b.top, { theme: t, lang, title: de ? 'Temperatur-Zeit-Diagramm' : 'Temperature–time graph', samples: predicting() ? [] : samples, preview: elapsed <= 0 && !p.ask && !ctx.isHidden('dH') ? fullRun() : undefined, range: rg, tAdd: T_ADD, duration: DURATION, now: ctx.clock.playing ? elapsed : null });
      const rd = reading(samples);
      const phase = elapsed <= T_ADD ? 'before' : elapsed >= DURATION ? 'done' : 'running';
      const ev = rd.after ? evaluation(rd.dT) : null;
      const hide = ctx.isHidden('dH') || predicting();
      // Messtabelle unter dem Rechenweg, wenn Einträge da sind
      const tableH = rows.length ? Math.min(b.card.h * 0.42, 30 + 20 * Math.min(rows.length, 4) + (rows.length > 1 ? 18 : 0)) : 0;
      const cardBox = { ...b.card, h: b.card.h - (tableH ? tableH + 6 : 0) };
      steps(g, t, cardBox, tr(rx().name, lang), runSteps(panel(t), { reaction: rx(), input: input(), batch: currentBatch(), vessel: vessel(p.ves), useCK: p.ck, phase, ev, T0: rd.T0, Text: rd.Text, hide }));
      if (tableH) drawTable(g, t, { x: b.card.x, y: b.card.y + b.card.h - tableH, w: b.card.w, h: tableH }, ctx.isHidden('dH'));
    }

    /** Messtabelle der eingetragenen Versuche (die letzten vier). */
    function drawTable(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, hide: boolean) {
      drawCard(g, box, t);
      const cols = de ? ['Vorgang', 'n in mol', 'm in g', 'ΔT in K', 'Δ_{r}H in kJ/mol'] : ['Process', 'n in mol', 'm in g', 'ΔT in K', 'Δ_{r}H in kJ/mol'];
      const xs = [0.03, 0.34, 0.5, 0.64, 0.79].map((f) => box.x + box.w * f);
      const size = Math.max(9.5, Math.min(11.5, box.w / 44));
      let y = box.y + 15;
      cols.forEach((c, i) => subText(g, c, xs[i]!, y, { size, family: t.font, weight: 700, color: t.muted, align: 'left', baseline: 'middle' }));
      const shown = rows.slice(-4);
      for (const r of shown) {
        y += 20;
        const cells = [tr(reaction(r.reaction).short, lang), sig(r.n, lang, 3), fixed(r.mass, 0, lang), fixed(r.dT, 1, lang, true), hide ? '?' : fixed(r.dH, 1, lang, true)];
        cells.forEach((c, i) => subText(g, c, xs[i]!, y, { size, family: t.font, weight: 600, color: t.text, align: 'left', baseline: 'middle' }));
      }
      const mean = meanEnthalpy(rows, rx().key);
      if (mean !== null && y + 20 < box.y + box.h) subText(g, `${de ? 'Mittelwert' : 'Mean'} (${tr(rx().short, lang)}): ${hide ? '?' : kjmol(mean, lang)}`, xs[0]!, y + 19, { size, family: t.font, weight: 700, color: t.series[3]!, align: 'left', baseline: 'middle' });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Auswertung                                              */
    /* -------------------------------------------------------------- */

    function renderEval(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const s = setup();
      const rg = range();
      const all = fullRun();
      const samples = all.filter((q) => q.t <= elapsed + 1e-9);
      const complete = elapsed >= DURATION;
      const fit = complete ? extrapolate(all, postStart()) : null;
      const hide = ctx.isHidden('dH');
      const chart = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.56 } : { x: pad, y: pad, w: W * 0.6 - pad, h: H - 2 * pad };
      drawTemperatureChart(g, chart, {
        theme: t,
        lang,
        title: `${de ? 'Auswertung' : 'Evaluation'}: ${tr(rx().short, lang)} · ${tr(vessel(p.ves).name, lang)}`,
        samples,
        range: rg,
        tAdd: T_ADD,
        duration: DURATION,
        now: complete ? null : elapsed,
        fit,
        postStart: postStart(),
        showRead: true,
        hideValues: ctx.isHidden('dT'),
      });
      const card = narrow ? { x: pad, y: H * 0.56 + 2 * pad, w: W - 2 * pad, h: H * 0.44 - 3 * pad } : { x: W * 0.6 + 6, y: pad, w: W * 0.4 - 6 - pad, h: H - 2 * pad };
      const b = currentBatch();
      const CK = p.ck ? s.vessel.CK : 0;
      steps(g, t, card, de ? 'ΔT abgelesen und extrapoliert' : 'ΔT read off and extrapolated', evalSteps(panel(t), { reaction: rx(), batch: b, vessel: s.vessel, fit, read: fit ? evaluate(rx(), b, fit.read, CK) : null, extr: fit ? evaluate(rx(), b, fit.dT, CK) : null, postStart: postStart(), hide }));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Kalorimeterkonstante                                    */
    /* -------------------------------------------------------------- */

    function renderConstant(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = split(W, H, narrow, 0.5, 0.36);
      const s = b.scene;
      const base = s.y + s.h - Math.max(26, s.h * 0.07);
      drawBench(g, t, s, base, img('bench'));
      const x = { m1: p.m1, T1: p.T1, m2: p.m2, T2: p.T2 };
      const v = vessel(p.ves);
      const res = mixingExperiment(x, v);
      // Temperatur im Kalorimeter: erst ϑ₂, nach dem Gießen Annäherung an ϑ_M
      const pour = Math.max(0, Math.min(1, mixP / 0.55));
      const settle = Math.max(0, Math.min(1, (mixP - 0.4) / 0.6));
      const Tcal = x.T2 + (res.measured - x.T2) * (1 - Math.exp(-5 * settle)) / (1 - Math.exp(-5));
      const rg: [number, number] = [Math.floor(Math.min(x.T2, 15) / 5) * 5, Math.ceil(Math.max(x.T1, 40) / 5) * 5];
      const stirW = Math.min(s.w * 0.34, 180, (base - s.y) * 0.5);
      const cx = s.x + s.w * 0.58;
      const plate = drawStirrer(g, t, img('stirrer'), cx, base, stirW, true);
      const vh = Math.min((plate - s.y) * 0.5, stirW * 0.95);
      const level = Math.min(0.92, 0.18 + ((x.m2 + x.m1 * pour) / 400) * 0.9);
      const water = mixColor(t.series[5]!, t.bg, t.dark ? 0.62 : 0.8);
      const z = drawCalorimeterVessel(g, t, lang, { kind: p.ves as 'beaker' | 'foam' | 'dewar', cx, bottom: plate, h: vh, level, liquid: water, images: { beaker: img('beaker'), foam: img('foam'), dewar: img('dewar') } }, Tcal, rg);
      drawStirBarIn(g, t, z, true, time);
      if (!z.ownThermometer) drawGlassThermometer(g, t, lang, { x: z.cx + z.hw * 0.45, top: z.rim - vh * 0.62, bottom: z.bottom - 4, T: Tcal, min: rg[0], max: rg[1], image: img('thermo') });
      drawReading(g, t, lang, cx, Math.max(s.y + 16, z.rim - vh * 0.62 - 18), Tcal, mixP >= 1 ? 'ϑ_M' : 'ϑ₂', t.series[0]);
      // Warmes Wasser im Becherglas mit eigenem Thermometer
      const hot = mixColor(t.series[1]!, t.bg, t.dark ? 0.55 : 0.72);
      const restX = s.x + s.w * 0.17;
      drawPouringBeaker(g, t, lang, { restX, base, h: vh * 0.66, target: { x: z.cx - z.hw * 0.3, y: z.rim }, pour, liquid: hot, label: de ? 'warmes Wasser' : 'warm water', done: mixP >= 0.55 }); // Temperatur steht im Schild ϑ₁ (vorher am Rand abgeschnitten)
      if (mixP === 0) drawReading(g, t, lang, restX, base - vh * 0.66 - 20, x.T1, 'ϑ₁', t.series[1]);
      const hide = ctx.isHidden('dH');
      drawHeatBalance(g, t, lang, b.top, { result: res, hide: hide || (mixP > 0 && mixP < 1), preview: mixP === 0, title: de ? 'Wärmebilanz' : 'Heat balance' });
      // Titel mit Gefäß nur, wenn er in die Karte passt (sonst wurde er abgeschnitten)
      const ckTitle = de ? `Kalorimeterkonstante: ${tr(v.name, lang)}` : `Calorimeter constant: ${tr(v.name, lang)}`;
      g.font = `700 14px ${t.font}`;
      steps(g, t, b.card, g.measureText(ckTitle).width <= b.card.w - 28 ? ckTitle : de ? 'Kalorimeterkonstante' : 'Calorimeter constant', mixSteps(panel(t), { input: x, result: res, vessel: v, done: mixP >= 1, hide }));
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Verbrennung                                             */
    /* -------------------------------------------------------------- */

    function renderBurn(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const b = split(W, H, narrow, 0.5, 0, 0.52);
      const s = b.scene;
      const base = s.y + s.h - Math.max(26, s.h * 0.07);
      drawBench(g, t, s, base, img('bench'));
      const x = burnInput();
      const r = burn(x);
      const hide = ctx.isHidden('dH');
      const T = ROOM + r.dT * Math.min(1, burnP);
      if (x.setup === 'bomb') {
        const h = Math.min((base - s.y) * 0.6, s.w * 0.55);
        const rg: [number, number] = [ROOM - 1, ROOM + Math.max(2, Math.ceil(r.dT + 0.5))];
        drawBombCalorimeter(g, t, lang, { cx: s.x + s.w * 0.45, bottom: base, h, T, range: rg, ignited: burnP, label: de ? 'Bombenkalorimeter (C = 10 kJ/K)' : 'Bomb calorimeter (C = 10 kJ/K)' });
        drawReading(g, t, lang, s.x + s.w * 0.45, Math.max(s.y + 16, base - h * 1.4 - 10), T, 'ϑ');
      } else {
        // niedrige Bühne (Handy): Aufbau so verkleinern, dass Dose und Thermometer ganz sichtbar sind
        const bw = Math.min(s.w * 0.4, 200, (base - s.y) * 0.45);
        const bal = { x: s.x + s.w * 0.45 - bw / 2, y: base - bw / 2, w: bw, h: bw / 2 };
        const burnerH = Math.min(bw * 0.5, (base - s.y) * 0.18);
        const mass = BURNER_START - x.mb * Math.min(1, burnP);
        const balance = drawDigitalBalance(g, { ...bal, theme: t, image: img('balance'), value: `${fixed(mass, 2, lang)} g`, label: de ? 'Digitalwaage' : 'Digital balance' });
        const lit = burnP > 0 && burnP < 1;
        const flameH = lit ? burnerH * 0.75 : 0;
        const flameTop =
          x.fuel.burner === 'gas'
            ? drawGasCartridge(g, t, { cx: balance.pan.x, bottom: balance.pan.y, h: burnerH * 1.25, flame: flameH, time, image: img('cartridge') })
            : drawBurner(g, t, img('burner'), { cx: balance.pan.x, bottom: balance.pan.y, h: burnerH, level: 0.7 - 0.3 * Math.min(1, burnP), flame: flameH, time });
        const canH = Math.max(30, Math.min((base - s.y) * 0.34, bw * 0.75, (base - s.y - bw / 2 - burnerH * 1.9 - 20) / 1.55));
        const canBottom = Math.min(flameTop - 4, balance.pan.y - burnerH * 1.9);
        drawStand(g, t, { x: s.x + s.w * 0.12, base, top: canBottom - canH - 30, ringX: balance.pan.x, ringY: canBottom - canH * 0.35, ringW: (canH * 384) / 640 + 14 });
        drawCan(g, t, img('can'), { cx: balance.pan.x, bottom: canBottom, h: canH, level: Math.min(0.9, 0.3 + x.mw / 600), soot: Math.min(1, burnP) * (x.fuel.burner === 'gas' ? 0.15 : 0.6) });
        const rg: [number, number] = [ROOM - 2, ROOM + Math.max(10, Math.ceil((r.dT + 3) / 5) * 5)];
        drawGlassThermometer(g, t, lang, { x: balance.pan.x + canH * 0.12, top: canBottom - canH * 1.55, bottom: canBottom - canH * 0.12, T, min: rg[0], max: rg[1], image: img('thermo') });
        drawReading(g, t, lang, balance.pan.x - canH * 0.55, Math.max(s.y + 16, canBottom - canH * 1.55), T, 'ϑ');
      }
      const title = `${tr(x.fuel.name, lang)} · ${x.setup === 'bomb' ? (de ? 'Bombenkalorimeter' : 'bomb calorimeter') : de ? 'Dose über der Flamme' : 'can over the flame'}`;
      const full = { x: b.top.x, y: b.top.y, w: b.top.w, h: b.card.y + b.card.h - b.top.y };
      const used = steps(g, t, { ...full, h: full.h * (narrow ? 1 : 0.68) }, title, burnSteps(panel(t), { input: x, result: r, done: burnP >= 1, hide }));
      const by = full.y + used + 8;
      const preview = burnP <= 0;
      const share = preview ? 1 : Math.min(1, burnP);
      drawBurnBalance(g, t, lang, { x: full.x, y: by, w: full.w, h: full.y + full.h - by }, { released: r.released * share, absorbed: r.absorbed * share, bomb: x.setup === 'bomb', hide: hide || (!preview && burnP < 1), preview, title: de ? 'Wohin geht die Wärme?' : 'Where does the heat go?' });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Energie                                                 */
    /* -------------------------------------------------------------- */

    function renderEnergy(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const e = selectedEntry();
      const hide = ctx.isHidden('ref');
      const left = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.3 } : { x: pad, y: pad, w: W * 0.56 - pad, h: H * 0.54 };
      const bars = narrow ? { x: pad, y: left.y + left.h + 8, w: W - 2 * pad, h: H * 0.36 } : { x: W * 0.56 + 6, y: pad, w: W * 0.44 - 6 - pad, h: H - 2 * pad };
      const card = narrow ? { x: pad, y: bars.y + bars.h + 8, w: W - 2 * pad, h: H - bars.y - bars.h - 8 - pad } : { x: pad, y: left.y + left.h + 8, w: left.w, h: H - left.h - 8 - 2 * pad };
      drawEnthalpyPanel(g, t, lang, left, { dH: e.perMol, title: de ? `Energiediagramm: ${e.name.de}` : `Energy diagram: ${e.name.en}`, hide });
      hits = drawEnthalpyBars(g, t, lang, bars, { entries: energyEntries(true), perGram: p.per === 'g', selected: e.key, hide, title: p.per === 'g' ? (de ? 'Δ_{r}H je Gramm' : 'Δ_{r}H per gram') : de ? 'Δ_{r}H je mol Formelumsatz' : 'Δ_{r}H per mole of reaction' });
      // Sofort-Kältekompresse (Ammoniumnitrat löst sich) neben der Karte, nur wenn Platz ist
      let cardBox = card;
      if (e.key === 'nh4no3' && card.h >= 150 && card.w >= 420) {
        const tw = Math.min(110, card.w * 0.26);
        if (drawPhotoRow(g, [{ img: img('cold'), caption: de ? 'Kältekompresse' : 'Cold pack' }], { x: card.x + card.w - tw, y: card.y, w: tw, h: Math.min(card.h, tw * 1.15) }, { theme: t, maxTile: tw })) cardBox = { ...card, w: card.w - tw - 8 };
      }
      steps(g, t, cardBox, de ? 'System und Umgebung' : 'System and surroundings', energySteps(panel(t), { name: tr(e.name, lang), equation: e.equation, divide: e.divide, perMol: e.perMol, perGram: e.perGram, use: e.use ? tr(e.use, lang) : undefined, hide }));
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                          */
    /* -------------------------------------------------------------- */

    /** Einstellungen, deren Änderung eine laufende Messung neu beginnt. */
    const RUN_KEYS = ['rx', 'V', 'Vs', 'c', 'ms', 'mm', 'mw', 'ves', 'stir', 'T0', 'err', 'lvl'];

    const startState = () => {
      elapsed = p.mode === 'auswertung' ? DURATION : 0;
      mixP = 0;
      burnP = 0;
    };
    startState();

    return {
      update(changed, source) {
        if (changed.has('mode')) {
          startState();
          ctx.clock.pause();
        } else if (p.mode === 'versuch' && RUN_KEYS.some((k) => changed.has(k)) && elapsed > 0) {
          elapsed = 0;
          ctx.clock.pause();
        }
        if (['m1', 'T1', 'm2', 'T2', 'ves'].some((k) => changed.has(k)) && p.mode === 'konstante') mixP = 0;
        if (['fu', 'mb', 'mwc', 'setup', 'shield', 'lvl'].some((k) => changed.has(k)) && p.mode === 'verbrennung') burnP = 0;
        // Vorhersage aus einem geteilten Link: Messung gleich vollständig zeigen
        if (changed.has('pred') && p.pred !== 'none' && !ctx.clock.playing && p.mode === 'versuch') elapsed = DURATION;
        if (source === 'input' && changed.has('rx') && p.pred !== 'none') ctx.set({ pred: 'none' });
        // Neue Reaktion oder Rühren: Nachperiode passend vorschlagen (nur bei Eingabe, nicht aus Links)
        if (source === 'input' && ['rx', 'stir', 'lvl'].some((k) => changed.has(k)) && adv()) ctx.set({ post: defaultPostStart(setup()) / 60 });
        updateReadouts();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'versuch' || p.mode === 'auswertung') {
          if (predicting()) {
            ctx.clock.pause();
            return;
          }
          if (elapsed >= DURATION) elapsed = 0;
          elapsed = Math.min(DURATION, elapsed + dt * Number(p.speed));
          if (elapsed >= DURATION) ctx.clock.pause();
          updateReadouts();
        } else if (p.mode === 'konstante') {
          if (mixP >= 1) mixP = 0;
          mixP = Math.min(1, mixP + dt / MIX_SECONDS);
          if (mixP >= 1) ctx.clock.pause();
          updateReadouts();
        } else if (p.mode === 'verbrennung') {
          if (burnP >= 1) burnP = 0;
          burnP = Math.min(1, burnP + dt / BURN_SECONDS);
          if (burnP >= 1) ctx.clock.pause();
          updateReadouts();
        }
      },
      resetTime() {
        elapsed = 0;
        mixP = 0;
        burnP = 0;
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        const narrow = W / H < 1.2;
        compact = narrow;
        hits = [];
        if (p.mode === 'versuch') renderRun(g, t, W, H, narrow);
        else if (p.mode === 'auswertung') renderEval(g, t, W, H, narrow);
        else if (p.mode === 'konstante') renderConstant(g, t, W, H, narrow);
        else if (p.mode === 'verbrennung') renderBurn(g, t, W, H, narrow);
        else renderEnergy(g, t, W, H, narrow);
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'record' && p.mode === 'versuch') {
          const rd = reading(samplesNow());
          if (rd.after && elapsed >= DURATION) rows = [...rows, tableRow(rx(), currentBatch(), evaluation(rd.dT))];
        } else if (id === 'clear') rows = [];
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
export const _internal = { RX_OPTIONS, EX_OPTIONS, MIX_SECONDS, BURN_SECONDS };
