import { defineSimulation, Plot, subText, Surface, TapTarget, withAlpha, type KeyTarget } from '../../../sim-core';
import { carnotCrossover, equationText, parseEquation, polarizationCurve, reversibleVoltage, thermoneutralVoltage, type ChemTheme } from '../../../sim-core/chem';
import { drawCellScene, drawLegend, legendKinds, type CellSceneLayout } from './cell';
import { drawCycleEnergy, drawCycleView, type CycleLayout } from './cycle';
import {
  application,
  APPLICATIONS,
  clampTemperature,
  conditions,
  efficiencyCurves,
  energyBalance,
  fullStore,
  fuelCell,
  FUEL_CELLS,
  KIT,
  maxCurrentDensity,
  operatingPoint,
  partText,
  PART_IDS,
  REACTIONS,
  ELECTROLYSIS,
  REAL_ENGINE_FACTOR,
  SHORT_NAME,
  stackState,
  startCycle,
  stepCycle,
  supplyStep,
  type AppId,
  type Basis,
  type CyclePhase,
  type CycleState,
  type FuelCellId,
  type PartId,
} from './model';
import { drawEnergyView, drawLossBars, drawReactionCard, valueBadge } from './panels';
import { drawStackView } from './stack';
import { card, inBox, L, linesCard, roleColors, wrapLines, type Box, type CardLine, type Lang } from './util';

/**
 * Brennstoffzelle (Chemie, Schwerpunkt Nr. 29).
 *
 * Aufbau im Schnitt mit Teilchen (PEM, alkalisch, Festoxid, Direkt-Methanol),
 * Kennlinie mit Verlusten und Leistungsmaximum, Energiebilanz mit ΔH, ΔG und
 * T·ΔS (vertieft mit Carnot-Vergleich), Stapel mit Faraday-Rechnung und der
 * Kreislauf aus Elektrolyse und Brennstoffzelle im Schulversuch.
 * Rechnung im Kern (`calc/fuelcell.ts`, `data/fuelcells.ts`) und in
 * `model.ts`; Steckbrief `docs/chemie/steckbriefe/brennstoffzelle.md`.
 */

const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const dec = (x: number, d: number, lang: Lang) => x.toFixed(d).replace('.', lang === 'de' ? ',' : '.');

/** Zeitraffer: Sekunden Echtzeit je Sekunde Animation im Kreislauf; Sekunden für einen Tank im Stapel. */
const CYCLE_FACTOR: Record<string, number> = { slow: 8, normal: 20, fast: 50 };
const TANK_SECONDS: Record<string, number> = { slow: 40, normal: 16, fast: 6 };

export default defineSimulation({
  id: 'brennstoffzelle',
  animated: true,
  animatedIf: (v) => v.mode !== 'kennlinie' && v.mode !== 'energie',
  layout: { aspect: 16 / 10, aspectNarrow: 0.46 },
  images: {
    bench: 'labortisch.webp',
    kit: 'schul-brennstoffzelle.webp',
    solar: 'solarmodul.webp',
    fan: 'ventilator.webp',
    stack: 'stapel.webp',
    tank: 'wasserstofftank.webp',
    car: 'wasserstoff-auto.webp',
    bus: 'wasserstoff-bus.webp',
    home: 'hausheizung.webp',
    backup: 'notstrom.webp',
    plant: 'kraftwerk.webp',
  },
  groups: [
    { id: 'cell', label: L('Zelle', 'Cell') },
    { id: 'run', label: L('Betrieb', 'Operation') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Structure') },
        { value: 'kennlinie', label: L('Kennlinie', 'Characteristic') },
        { value: 'energie', label: L('Energie', 'Energy') },
        { value: 'stapel', label: L('Stapel', 'Stack') },
        { value: 'kreislauf', label: L('Kreislauf', 'Cycle') },
      ],
      default: 'aufbau',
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
      help: (v) =>
        v.lvl === 'adv'
          ? L('Zustände in den Gleichungen, Verluste in der Kennlinie, Druck, Carnot-Vergleich.', 'States in the equations, losses in the characteristic, pressure, Carnot comparison.')
          : null,
    },
    {
      key: 'fc',
      type: 'choice',
      label: L('Zelltyp', 'Cell type'),
      options: FUEL_CELLS.map((f) => ({
        value: f.id,
        label: L(`${SHORT_NAME[f.id].de} (${f.short})`, `${SHORT_NAME[f.id].en} (${f.short})`),
        detail: L(`${f.temperature} °C`, `${f.temperature} °C`),
      })),
      default: 'pem',
      group: 'cell',
      display: 'menu',
      visibleIf: (v) => v.mode !== 'kreislauf',
    },
    { key: 'gas', type: 'boolean', label: L('Gaszufuhr offen', 'Gas supply open'), default: true, group: 'run', visibleIf: inMode('aufbau') },
    {
      key: 'load',
      type: 'choice',
      label: L('Verbraucher', 'Load'),
      options: [
        { value: 'motor', label: L('Motor', 'Motor') },
        { value: 'lamp', label: L('Lampe', 'Lamp') },
      ],
      default: 'motor',
      group: 'run',
      visibleIf: inMode('aufbau'),
    },
    {
      key: 'j',
      type: 'number',
      label: L('Stromdichte j', 'Current density j'),
      min: 0,
      max: 2,
      step: 0.01,
      default: 0.5,
      unit: 'A/cm²',
      group: 'run',
      visibleIf: inMode('kennlinie', 'energie'),
      help: () => L('Strom je Quadratzentimeter Zellfläche.', 'Current per square centimetre of cell area.'),
    },
    {
      key: 'T',
      type: 'number',
      label: L('Temperatur', 'Temperature'),
      min: 20,
      max: 1000,
      step: 5,
      default: 80,
      unit: '°C',
      group: 'run',
      visibleIf: (v) => inMode('kennlinie', 'energie')(v),
      help: (v) => {
        const [a, b] = fuelCell(String(v.fc)).temperatureRange;
        return L(`Dieser Zelltyp arbeitet zwischen ${a} und ${b} °C.`, `This cell type works between ${a} and ${b} °C.`);
      },
    },
    { key: 'p', type: 'number', label: L('Gasdruck', 'Gas pressure'), min: 1, max: 3, step: 0.1, default: 1, unit: 'bar', group: 'run', visibleIf: (v) => inMode('kennlinie')(v) && isAdv(v) },
    { key: 'air', type: 'boolean', label: L('Luft statt reinem Sauerstoff', 'Air instead of pure oxygen'), default: true, group: 'run', visibleIf: (v) => inMode('kennlinie')(v) && isAdv(v) },
    {
      key: 'basis',
      type: 'choice',
      label: L('Wasser im Produkt', 'Water in the product'),
      options: [
        { value: 'hhv', label: L('flüssig (Brennwert)', 'liquid (HHV)') },
        { value: 'lhv', label: L('gasförmig (Heizwert)', 'gas (LHV)') },
      ],
      default: 'hhv',
      group: 'run',
      visibleIf: inMode('energie'),
    },
    {
      key: 'app',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: APPLICATIONS.map((a) => ({ value: a.id, label: a.name })),
      default: 'car',
      group: 'run',
      display: 'menu',
      visibleIf: inMode('stapel'),
    },
    { key: 'n', type: 'number', label: L('Zellen in Reihe', 'Cells in series'), min: 1, max: 400, step: 1, default: 330, group: 'cell', visibleIf: inMode('stapel') },
    { key: 'A', type: 'number', label: L('Fläche je Zelle', 'Area per cell'), min: 1, max: 500, step: 1, default: 300, unit: 'cm²', group: 'cell', visibleIf: inMode('stapel') },
    { key: 'I', type: 'number', label: L('Stromstärke', 'Current'), min: 0, max: 500, step: 0.1, default: 300, unit: 'A', group: 'run', visibleIf: inMode('stapel') },
    { key: 'tank', type: 'number', label: L('Wasserstoff im Tank', 'Hydrogen in the tank'), min: 0, max: 50, step: 0.1, default: 5.6, unit: 'kg', group: 'run', visibleIf: inMode('stapel') },
    {
      key: 'ph',
      type: 'choice',
      label: L('Schritt', 'Step'),
      options: [
        { value: 'store', label: L('Speichern (Elektrolyse)', 'Store (electrolysis)') },
        { value: 'use', label: L('Nutzen (Brennstoffzelle)', 'Use (fuel cell)') },
      ],
      default: 'store',
      group: 'run',
      visibleIf: inMode('kreislauf'),
    },
    {
      key: 'sun',
      type: 'number',
      label: L('Sonne', 'Sunlight'),
      min: 0,
      max: 1,
      step: 0.05,
      default: 1,
      display: (x: number) => `${Math.round(x * 100)} %`,
      group: 'run',
      visibleIf: (v) => inMode('kreislauf')(v) && v.ph === 'store',
    },
    {
      key: 'speed',
      type: 'choice',
      label: L('Zeitraffer', 'Time-lapse'),
      options: [
        { value: 'slow', label: L('langsam', 'slow') },
        { value: 'normal', label: L('mittel', 'medium') },
        { value: 'fast', label: L('schnell', 'fast') },
      ],
      default: 'normal',
      group: 'run',
      visibleIf: inMode('aufbau', 'stapel', 'kreislauf'),
    },
    { key: 'roles', type: 'boolean', label: L('Anode und Kathode beschriften', 'Label anode and cathode'), default: true, group: 'show', spoiler: true, visibleIf: inMode('aufbau', 'kreislauf') },
    { key: 'ox', type: 'boolean', label: L('Oxidationszahlen', 'Oxidation numbers'), default: false, group: 'show', visibleIf: inMode('aufbau') },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'U', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'P', label: L('Leistung', 'Power'), spoiler: true },
    { key: 'eta', label: L('Wirkungsgrad', 'Efficiency'), spoiler: true },
    { key: 'heat', label: L('Wärme', 'Heat'), spoiler: true },
    { key: 'E', label: L('Reversible Spannung', 'Reversible voltage'), spoiler: true },
    { key: 'flow', label: L('Wasserstoffverbrauch', 'Hydrogen consumption'), spoiler: true },
    { key: 'run', label: L('Laufzeit', 'Running time'), spoiler: true },
    { key: 'vol', label: L('Gas im Speicher', 'Gas in the store'), spoiler: true },
    { key: 'poles', label: L('Minuspol', 'Negative pole'), spoiler: true, ignoresResultsParam: true },
    { key: 'eq', label: L('Gesamtreaktion', 'Overall reaction'), spoiler: true, ignoresResultsParam: true },
  ],
  presets: [
    { id: 'pem-motor', label: L('PEM-Brennstoffzelle mit Motor', 'PEM fuel cell with a motor'), values: { mode: 'aufbau', fc: 'pem', load: 'motor', gas: true } },
    { id: 'afc', label: L('Alkalische Brennstoffzelle: OH⁻ wandert', 'Alkaline fuel cell: OH⁻ moves'), values: { mode: 'aufbau', fc: 'afc', gas: true } },
    { id: 'gas-off', label: L('Gas abgestellt: Der Strom bricht ab', 'Gas turned off: the current stops'), values: { mode: 'aufbau', fc: 'pem', gas: false, load: 'lamp' } },
    { id: 'curve', label: L('Kennlinie der PEM-Zelle bei 0,7 V', 'Characteristic of the PEM cell at 0.7 V'), values: { mode: 'kennlinie', fc: 'pem', T: 80, j: 0.85 } },
    { id: 'mpp', label: L('Leistungsmaximum der Kennlinie', 'Maximum power on the characteristic'), values: { mode: 'kennlinie', lvl: 'adv', fc: 'pem', T: 80, j: 1.15 } },
    { id: 'energy', label: L('Energiebilanz: 1,23 V und 1,48 V', 'Energy balance: 1.23 V and 1.48 V'), values: { mode: 'energie', fc: 'pem', T: 25, basis: 'hhv', j: 0.3 } },
    { id: 'carnot', label: L('Wirkungsgrad gegen Temperatur: Carnot', 'Efficiency against temperature: Carnot'), values: { mode: 'energie', lvl: 'adv', fc: 'sofc', T: 800, basis: 'lhv', j: 0.5 } },
    { id: 'sofc', label: L('Festoxid-Zelle bei 800 °C', 'Solid oxide cell at 800 °C'), values: { mode: 'aufbau', lvl: 'adv', fc: 'sofc', gas: true } },
    { id: 'dmfc', label: L('Direkt-Methanol-Zelle: CO₂ entsteht', 'Direct methanol cell: CO₂ forms'), values: { mode: 'aufbau', lvl: 'adv', fc: 'dmfc', gas: true } },
    { id: 'car', label: L('Stapel im Auto', 'Stack in a car'), values: { mode: 'stapel', fc: 'pem', app: 'car', n: 330, A: 300, I: 300, tank: 5.6 } },
    { id: 'home', label: L('Hausheizung mit Brennstoffzelle', 'Home heating with a fuel cell'), values: { mode: 'stapel', fc: 'pem', app: 'home', n: 60, A: 80, I: 25, tank: 0 } },
    { id: 'kit-store', label: L('Schulversuch: Wasserstoff speichern', 'School experiment: storing hydrogen'), values: { mode: 'kreislauf', ph: 'store', sun: 1 } },
    { id: 'kit-use', label: L('Schulversuch: Wasserstoff nutzen', 'School experiment: using hydrogen'), values: { mode: 'kreislauf', ph: 'use' } },
    { id: 'chain', label: L('Strom → Wasserstoff → Strom: Wirkungsgrad', 'Electricity → hydrogen → electricity: efficiency'), values: { mode: 'kreislauf', lvl: 'adv', ph: 'use' } },
  ],
  actions: [
    { id: 'restart', label: L('Neu starten', 'Start again'), visibleIf: (v) => inMode('aufbau', 'kreislauf')(v) },
    { id: 'refill', label: L('Tank füllen', 'Fill the tank'), visibleIf: inMode('stapel') },
    { id: 'keep', label: L('Kennlinie merken', 'Keep curve'), visibleIf: inMode('kennlinie') },
    { id: 'clear', label: L('Gemerkte löschen', 'Clear kept curves'), visibleIf: inMode('kennlinie') },
  ],
  hint: (v) =>
    v.mode === 'aufbau'
      ? L('Abspielen: Gas strömt, Teilchen reagieren. Tippe ein Bauteil an, um es zu benennen.', 'Play: gas flows and particles react. Tap a part to name it.')
      : v.mode === 'kennlinie'
        ? L('Ziehe den Arbeitspunkt auf der Kennlinie.', 'Drag the operating point along the characteristic.')
        : v.mode === 'energie'
          ? L('Je größer der Strom, desto kleiner die Spannung – und desto mehr Wärme.', 'The larger the current, the smaller the voltage – and the more heat.')
          : v.mode === 'stapel'
            ? L('Abspielen leert den Tank im Zeitraffer.', 'Play empties the tank in time-lapse.')
            : L('Abspielen: Speichern oder Nutzen im Zeitraffer. Tippe auf das Solarmodul oder den Ventilator.', 'Play: storing or using in time-lapse. Tap the solar module or the fan.'),
  strings: {
    de: { canvas: 'Brennstoffzelle im Schnitt mit Teilchen, Kennlinie, Energiebilanz, Stapel oder Kreislauf aus Elektrolyse und Brennstoffzelle.' },
    en: { canvas: 'Fuel cell in cross-section with particles, characteristic, energy balance, stack or cycle of electrolysis and fuel cell.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';
    const fmt = (v: number, d: number) => ctx.fmt.num(v, d);
    const fixed = (v: number, d: number) => ctx.fmt.fixed(v, d);
    const th = () => ctx.theme as unknown as ChemTheme;

    const fcId = (): FuelCellId => fuelCell(p.fc).id;
    const T = () => clampTemperature(fcId(), p.T);
    const cond = () => conditions(fcId(), p.T, isAdv(p) ? p.p : 1, isAdv(p) ? p.air : true);
    const jNow = () => Math.min(p.j, maxCurrentDensity(fcId(), cond()));

    // Zustand
    let phase = 0;
    let time = 0;
    let motorAngle = 0;
    let fanAngle = 0;
    let supply = p.gas ? 1 : 0;
    let highlight: PartId | null = null;
    let cellLayout: CellSceneLayout | null = null;
    let cycleLayout: CycleLayout | null = null;
    let cycle: CycleState = p.ph === 'use' ? fullStore() : startCycle();
    let tankLeft = 1;
    let kept: { label: string; pts: [number, number][] }[] = [];

    /* -------------------------------------------------------------- */
    /* Diagramme                                                       */
    /* -------------------------------------------------------------- */

    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const PAD = { left: 46, right: 14, top: 26, bottom: 30 };
    const wideOf = (w: number, h: number) => w / h >= 1.2;
    const curveRegions = (w: number, h: number) => {
      if (wideOf(w, h)) {
        const pw = w * 0.6;
        return { u: { x: 18, y: 40, w: pw - 24, h: h * 0.52 - 40 }, pw: { x: 18, y: h * 0.52 + 34, w: pw - 24, h: h * 0.48 - 46 } };
      }
      return { u: { x: 12, y: 34, w: w - 24, h: h * 0.3 - 34 }, pw: { x: 12, y: h * 0.3 + 30, w: w - 24, h: h * 0.2 - 30 } };
    };
    const etaRegion = (w: number, h: number) => (wideOf(w, h) ? { x: w * 0.56 + 14, y: 44, w: w * 0.44 - 28, h: h * 0.62 - 44 } : { x: 12, y: h * 0.52 + 34, w: w - 24, h: h * 0.27 - 34 });
    const plotOpts = { equalAspect: false, pan: false, zoom: false, controls: false } as const;
    const plotU = new Plot(surface, { ...plotOpts, x: [0, 2], y: [0, 1.3], region: (w, h) => (p.mode === 'kennlinie' ? curveRegions(w, h).u : hidden) });
    const plotP = new Plot(surface, { ...plotOpts, x: [0, 2], y: [0, 1], region: (w, h) => (p.mode === 'kennlinie' ? curveRegions(w, h).pw : hidden) });
    const plotEta = new Plot(surface, { ...plotOpts, x: [0, 1100], y: [0, 1], region: (w, h) => (p.mode === 'energie' && isAdv(p) ? etaRegion(w, h) : hidden) });

    const setJ = (x: number) => {
      const j = Math.max(0, Math.min(maxCurrentDensity(fcId(), cond()), Math.round(x * 100) / 100));
      if (j !== p.j) ctx.set({ j });
    };
    plotU.addHandle({
      get: () => [jNow(), operatingPoint(fcId(), jNow(), cond()).U],
      set: (x) => setJ(x),
      axis: 'x',
      enabled: () => p.mode === 'kennlinie' && !ctx.locked,
      color: () => roleColors(th()).power,
    });
    plotP.addHandle({
      get: () => [jNow(), operatingPoint(fcId(), jNow(), cond()).P],
      set: (x) => setJ(x),
      axis: 'x',
      enabled: () => p.mode === 'kennlinie' && !ctx.locked,
      color: () => th().series[2]!,
    });

    const setupPlots = () => {
      const c = cond();
      const jmax = maxCurrentDensity(fcId(), c);
      const curve = polarizationCurve(fcId(), c);
      const pmax = Math.max(0.05, ...curve.map((q) => q.P), ...kept.flatMap((k) => k.pts.map((q) => q[0] * q[1])));
      plotU.setAxes({ x: { label: 'j in A/cm²', minStep: 0.1 }, y: { label: 'U in V', minStep: 0.2, format: (v) => fixed(v, 1) } });
      plotU.setRangePadded([0, jmax], [0, 1.3], PAD);
      plotP.setAxes({ x: { label: 'j in A/cm²', minStep: 0.1 }, y: { label: 'P in W/cm²', minStep: 0.1, format: (v) => fixed(v, 1) } });
      plotP.setRangePadded([0, jmax], [0, pmax * 1.15], PAD);
      plotEta.setAxes({ x: { label: 'ϑ in °C', minStep: 100 }, y: { label: 'η', minStep: 0.2, format: (v) => `${Math.round(v * 100)} %` } });
      plotEta.setRangePadded([0, 1100], [0, 1], PAD);
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const kW = (w: number) => (w >= 1000 ? `${fmt(w / 1000, 1)} kW` : `${fmt(w, w < 10 ? 2 : 0)} W`);
    const hours = (h: number) => (!Number.isFinite(h) ? '–' : h < 1 ? `${fmt(h * 60, 0)} min` : `${fmt(h, h < 10 ? 1 : 0)} h`);

    const updateReadouts = () => {
      for (const k of ['U', 'P', 'eta', 'heat', 'E', 'flow', 'run', 'vol', 'poles', 'eq']) ctx.readout(k, null);
      const id = fcId();
      const f = fuelCell(id);
      if (p.mode !== 'kreislauf') {
        ctx.readout('poles', de ? 'Anode (Oxidation)' : 'anode (oxidation)');
        ctx.readout('eq', equationText(parseEquation(REACTIONS[id].overall)));
      }
      if (p.mode === 'aufbau') {
        const op = operatingPoint(id, 0.5 * supply, conditions(id, f.temperature));
        ctx.readout('U', supply < 0.02 ? 'U = 0 V' : `U ≈ ${fixed(op.U, 2)} V`);
      }
      if (p.mode === 'kennlinie' || p.mode === 'energie') {
        const op = operatingPoint(id, jNow(), cond());
        ctx.readout('U', `U = ${fixed(op.U, 3)} V · j = ${fixed(op.j, 2)} A/cm²`);
        ctx.readout('P', `P = ${fixed(op.P, 3)} W/cm²`);
        ctx.readout('eta', `η = ${fmt(op.etaHHV * 100, 0)} % (${de ? 'Brennwert' : 'HHV'}) · ${fmt(op.etaLHV * 100, 0)} % (${de ? 'Heizwert' : 'LHV'})`);
        ctx.readout('heat', `${fixed(op.heat, 3)} W/cm²`);
        ctx.readout('E', `E = ${fixed(op.E, 3)} V · U_th = ${fixed(thermoneutralVoltage(id, T() >= 100), 3)} V`);
      }
      if (p.mode === 'stapel') {
        const st = stackState(id, p.n, p.A, p.I, p.tank, conditions(id, f.temperature));
        ctx.readout('U', `U = ${fmt(st.U, st.U < 10 ? 2 : 0)} V`);
        ctx.readout('P', `P = ${kW(st.P)}`);
        ctx.readout(
          'flow',
          `${st.fuelGH >= 1000 ? `${fmt(st.fuelGH / 1000, 2)} kg/h` : `${fmt(st.fuelGH, st.fuelGH < 1 ? 3 : 1)} g/h`}${st.fuelLMin > 0 ? ` · ${fmt(st.fuelLMin, st.fuelLMin < 1 ? 3 : 1)} L/min` : ''}`,
        );
        if (p.tank > 0) ctx.readout('run', `${hours(st.runtime)} (${de ? 'noch' : 'left'} ${hours(st.runtime * tankLeft)})`);
        ctx.readout('heat', kW(st.heat));
      }
      if (p.mode === 'kreislauf') {
        ctx.readout('vol', `H₂: ${fmt(cycle.h2, 1)} mL · O₂: ${fmt(cycle.o2, 1)} mL`);
        if (cycle.current > 0) ctx.readout('U', `U = ${fixed(cycle.voltage, 2)} V · I = ${fixed(cycle.current, 2)} A`);
        if (cycle.energyOut > 0)
          ctx.readout('eta', `${fmt((cycle.voltage > 0 && p.ph === 'use' ? cycle.voltage / KIT.electrolysisVoltage : cycle.energyOut / Math.max(cycle.energyIn, 1e-9)) * 100, 0)} %`);
        ctx.readout('poles', p.ph === 'store' ? (de ? 'Kathode (Reduktion)' : 'cathode (reduction)') : de ? 'Anode (Oxidation)' : 'anode (oxidation)');
        ctx.readout('eq', equationText(parseEquation(p.ph === 'store' ? ELECTROLYSIS.overall : REACTIONS.pem.overall)));
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen                                                        */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'aufbau' && cellLayout) for (const part of PART_IDS) if (cellLayout.parts[part] && inBox(cellLayout.parts[part]!, x, y)) return `part:${part}`;
        if (p.mode === 'kreislauf' && cycleLayout) for (const h of cycleLayout.hits) if (inBox(h.box, x, y)) return `ph:${h.id}`;
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, value] = id.split(':') as [string, string];
      if (kind === 'part') highlight = highlight === value ? null : (value as PartId);
      if (kind === 'ph') ctx.set({ ph: value as CyclePhase });
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'aufbau' && cellLayout)
        for (const part of PART_IDS) {
          const b = cellLayout.parts[part];
          if (b) list.push({ id: `part:${part}`, label: partText(fcId(), part).name[lang], rect: b, activate: () => activate(`part:${part}`) });
        }
      if (p.mode === 'kreislauf' && cycleLayout)
        for (const h of cycleLayout.hits)
          list.push({ id: `ph:${h.id}`, label: h.id === 'store' ? (de ? 'Speichern' : 'Store') : de ? 'Nutzen' : 'Use', rect: h.box, activate: () => activate(`ph:${h.id}`) });
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    function title(text: string, r: Box) {
      subText(surface.g, text, r.x + 4, r.y - 12, { size: 13, family: th().font, weight: 700, color: th().text, align: 'left' });
    }

    function renderAufbau(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const id = fcId();
      const sceneBox: Box = narrow ? { x: 8, y: 6, w: W - 16, h: H * 0.56 } : { x: 10, y: 8, w: W * 0.58 - 14, h: H - 16 };
      const panel: Box = narrow ? { x: 10, y: H * 0.56 + 10, w: W - 20, h: H * 0.44 - 18 } : { x: W * 0.58 + 6, y: 10, w: W * 0.42 - 16, h: H - 20 };
      cellLayout = drawCellScene(g, {
        box: sceneBox,
        theme: t,
        lang,
        id,
        phase,
        supply,
        load: p.load === 'lamp' ? 'lamp' : 'motor',
        brightness: supply,
        motorAngle,
        highlight,
        roles: !hideRoles(),
      });
      const legendH = 40;
      const reactionBox: Box = { ...panel, h: panel.h - legendH - 8 };
      const part = highlight ? partText(id, highlight) : null;
      drawReactionCard(g, t, reactionBox, {
        id,
        lang,
        roles: !hideRoles(),
        ox: p.ox,
        states: isAdv(p),
        part: part ? { name: part.name[lang], text: part.text[lang] } : null,
        gasOff: !p.gas,
        hideEq: ctx.isHiddenByTask('eq'),
      });
      const lb: Box = { x: panel.x, y: panel.y + panel.h - legendH, w: panel.w, h: legendH };
      card(g, t, lb);
      drawLegend(g, t, legendKinds(id), lb.x + 6, lb.y + lb.h / 2, lb.w - 12);
    }

    const hideRoles = () => ctx.isHiddenByTask('poles') || !p.roles;

    function renderKennlinie(g: CanvasRenderingContext2D, W: number, H: number) {
      const t = th();
      const id = fcId();
      const c = cond();
      const op = operatingPoint(id, jNow(), c);
      const curve = polarizationCurve(id, c);
      const hide = ctx.isHidden('U');
      const rc = roleColors(t);
      // Spannung
      plotU.begin();
      plotU.grid();
      plotU.hline(op.E, { color: withAlpha(t.muted, 0.8), width: 1.2, dash: [6, 4] });
      for (const [i, k] of kept.entries()) plotU.polyline(k.pts, { color: t.series[(i + 5) % t.series.length], width: 2, dash: [5, 4] });
      plotU.polyline(
        curve.map((q) => [q.j, q.U] as [number, number]),
        { color: rc.power, width: 3 },
      );
      plotU.vline(op.j, { color: withAlpha(t.text, 0.3), width: 1, dash: [3, 4] });
      plotU.point(op.j, op.U, { color: rc.power, radius: 6 });
      plotU.textPx(plotU.px(0) + 8, plotU.py(op.E) - 9, `E = ${fixed(op.E, 2)} V`, { color: t.muted, size: 11.5, align: 'left' });
      plotU.axes();
      plotU.end();
      const ur = plotU.rect;
      title(de ? `Kennlinie: ${SHORT_NAME[id].de}, ${fmt(T(), 0)} °C` : `Characteristic: ${SHORT_NAME[id].en}, ${fmt(T(), 0)} °C`, ur);
      if (!hide) valueBadge(g, t, ur.x + ur.w - 6, ur.y + 6, `U = ${fixed(op.U, 2)} V`, rc.power);
      // Leistung
      const mpp = curve.reduce((a, b) => (b.P > a.P ? b : a), curve[0]!);
      plotP.begin();
      plotP.grid();
      for (const [i, k] of kept.entries())
        plotP.polyline(
          k.pts.map((q) => [q[0], q[0] * q[1]] as [number, number]),
          { color: t.series[(i + 5) % t.series.length], width: 2, dash: [5, 4] },
        );
      plotP.polyline(
        curve.map((q) => [q.j, q.P] as [number, number]),
        { color: t.series[2], width: 3 },
      );
      if (isAdv(p)) {
        plotP.vline(mpp.j, { color: withAlpha(t.series[2]!, 0.6), width: 1.2, dash: [4, 4] });
        plotP.textPx(plotP.px(mpp.j) - 6, plotP.py(mpp.P * 0.12), de ? 'Maximum' : 'maximum', { color: t.series[2], size: 11.5, align: 'right' });
      }
      plotP.point(op.j, op.P, { color: t.series[2], radius: 6 });
      plotP.axes();
      plotP.end();
      const pr = plotP.rect;
      title(de ? 'Leistung je Fläche P = U · j' : 'Power per area P = U · j', pr);
      if (!ctx.isHidden('P')) valueBadge(g, t, pr.x + pr.w - 6, pr.y + 6, `P = ${fixed(op.P, 2)} W/cm²`, t.series[2]!);
      // Rechts: Verluste und Werte
      const wide = wideOf(W, H);
      const panel: Box = wide ? { x: W * 0.6 + 6, y: 10, w: W * 0.4 - 16, h: H - 20 } : { x: 10, y: H * 0.52, w: W - 20, h: H * 0.48 - 10 };
      const lossH = isAdv(p) ? panel.h * (wide ? 0.5 : 0.42) : 0;
      if (isAdv(p)) drawLossBars(g, t, { ...panel, h: lossH - 8 }, { op, lang, hide, fmt: fixed, detail: true });
      const infoBox: Box = isAdv(p) ? { ...panel, y: panel.y + lossH, h: panel.h - lossH } : panel;
      const lines: CardLine[] = [];
      const effHidden = ctx.isHidden('eta');
      lines.push({ text: de ? 'Arbeitspunkt' : 'Operating point', head: true });
      lines.push({ text: `j = ${fixed(op.j, 2)} A/cm²${hide ? '' : ` · U = ${fixed(op.U, 3)} V`}`, bold: true });
      if (!ctx.isHidden('P')) lines.push({ text: `P = U · j = ${fixed(op.P, 3)} W/cm²`, color: t.series[2] });
      lines.push({ text: de ? 'Wirkungsgrad' : 'Efficiency', head: true });
      lines.push({ text: effHidden ? `η = U / ${fixed(thermoneutralVoltage(id), 2)} V` : `η = U / ${fixed(thermoneutralVoltage(id), 2)} V = ${fmt(op.etaHHV * 100, 0)} %`, color: effHidden ? undefined : rc.power });
      if (!ctx.isHidden('heat')) lines.push({ text: `${de ? 'Wärme' : 'heat'}: (${fixed(thermoneutralVoltage(id), 2)} V − U) · j = ${fixed(op.heat, 3)} W/cm²`, color: rc.heat });
      lines.push({
        text: de
          ? 'Mehr Strom: Die Spannung sinkt, der Wirkungsgrad auch; die Leistung steigt nur bis zum Maximum.'
          : 'More current: the voltage falls and so does the efficiency; the power only rises up to the maximum.',
      });
      if (!isAdv(p)) lines.push({ text: de ? 'Vertieft: Verluste, Druck und Luft.' : 'Advanced: losses, pressure and air.', head: true });
      if (op.U <= 0) lines.push({ text: de ? 'Grenzstrom erreicht: Es kommt nicht genug Gas an.' : 'Limiting current reached: not enough gas arrives.', color: t.series[1] });
      linesCard(g, t, infoBox, SHORT_NAME[id][lang], lines, rc.power);
    }

    function renderEnergie(g: CanvasRenderingContext2D, W: number, H: number) {
      const t = th();
      const id = fcId();
      const op = operatingPoint(id, jNow(), cond());
      const eb = energyBalance(id, T(), p.basis as Basis, op.U);
      const wide = wideOf(W, H);
      const left: Box = wide ? { x: 10, y: 10, w: W * 0.56 - 14, h: H - 20 } : { x: 10, y: 10, w: W - 20, h: H * 0.5 - 14 };
      drawEnergyView(g, t, left, { eb, id, lang, T: T(), U: op.U, hide: ctx.isHidden('eta'), fmt });
      const rc = roleColors(t);
      if (isAdv(p)) {
        const curves = efficiencyCurves(id);
        const cross = carnotCrossover(id);
        plotEta.begin();
        plotEta.grid();
        plotEta.polyline(
          curves.map((q) => [q.T, q.fc] as [number, number]),
          { color: rc.power, width: 3 },
        );
        plotEta.polyline(
          curves.map((q) => [q.T, q.carnot] as [number, number]),
          { color: rc.heat, width: 3 },
        );
        plotEta.polyline(
          curves.map((q) => [q.T, q.carnot * REAL_ENGINE_FACTOR] as [number, number]),
          { color: rc.heat, width: 1.6, dash: [5, 4] },
        );
        plotEta.vline(T(), { color: withAlpha(t.text, 0.35), width: 1, dash: [3, 4] });
        plotEta.point(T(), eb.etaMax, { color: rc.power, radius: 6 });
        plotEta.point(cross, curves.find((q) => q.T >= cross)?.carnot ?? 0.77, { color: t.muted, radius: 4, hollow: true });
        const pr = plotEta.rect;
        plotEta.textPx(pr.x + 54, plotEta.py(0.95) + 2, de ? 'Brennstoffzelle: ΔG/ΔH' : 'fuel cell: ΔG/ΔH', { color: rc.power, size: 11.5, align: 'left' });
        plotEta.textPx(pr.x + pr.w - 8, plotEta.py(0.86), de ? 'Carnot (25 °C kalt)' : 'Carnot (25 °C cold)', { color: rc.heat, size: 11.5, align: 'right' });
        plotEta.textPx(pr.x + pr.w - 8, plotEta.py(0.44), de ? 'reale Wärmekraftmaschine' : 'real heat engine', { color: rc.heat, size: 11, align: 'right' });
        plotEta.axes();
        plotEta.end();
        title(de ? 'Größter Wirkungsgrad gegen die Temperatur' : 'Maximum efficiency against temperature', pr);
        const nb: Box = wide ? { x: pr.x - 6, y: pr.y + pr.h + 10, w: pr.w + 12, h: H - (pr.y + pr.h + 10) - 10 } : { x: 10, y: pr.y + pr.h + 8, w: W - 20, h: H - (pr.y + pr.h + 8) - 10 };
        const hideE = ctx.isHidden('E');
        linesCard(
          g,
          t,
          nb,
          de ? `Bei ${fmt(T(), 0)} °C` : `At ${fmt(T(), 0)} °C`,
          [
            { text: hideE ? 'E = −ΔG / (z · F)' : `E = −ΔG / (z · F) = ${fixed(reversibleVoltage(id, { temperature: T(), air: false, waterGas: eb.waterGas }), 3)} V` },
            { text: hideE ? 'η_max = ΔG / ΔH' : `η_max = ${fmt(eb.etaMax * 100, 1)} % · Carnot ${fmt(Math.max(0, 1 - 298.15 / (T() + 273.15)) * 100, 1)} %` },
            ...(hideE ? [] : [{ text: de ? `Gleich groß bei etwa ${fmt(cross, 0)} °C.` : `Equal at about ${fmt(cross, 0)} °C.`, color: t.muted }]),
          ],
          rc.power,
        );
      } else {
        const rb: Box = wide ? { x: W * 0.56 + 6, y: 10, w: W * 0.44 - 16, h: H - 20 } : { x: 10, y: H * 0.5 + 4, w: W - 20, h: H * 0.5 - 14 };
        drawCompareBars(g, rb, eb.eta);
      }
    }

    /** Einstieg: Wirkungsgrad der Brennstoffzelle neben typischen Werten anderer Wandler (Richtwerte). */
    function drawCompareBars(g: CanvasRenderingContext2D, r: Box, eta: number) {
      const t = th();
      const rc = roleColors(t);
      card(g, t, r);
      subText(g, de ? 'Wie viel wird zu Strom?' : 'How much becomes electricity?', r.x + 14, r.y + 22, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
      const rows: { label: string; v: number; color: string; note?: string }[] = [
        { label: de ? 'Brennstoffzelle (hier)' : 'fuel cell (here)', v: eta, color: rc.power },
        { label: de ? 'Brennstoffzelle ideal' : 'fuel cell, ideal', v: energyBalance(fcId(), T(), p.basis as Basis, 2).etaMax, color: withAlpha(rc.power, 0.5) },
        { label: de ? 'Kohlekraftwerk' : 'coal power plant', v: 0.4, color: rc.heat, note: de ? 'Richtwert' : 'typical value' },
        { label: de ? 'Automotor (Benzin)' : 'car engine (petrol)', v: 0.3, color: rc.heat, note: de ? 'Richtwert' : 'typical value' },
      ];
      const img = ctx.images.get('plant');
      const top = r.y + 44;
      const barX = r.x + 16;
      // rechts bleibt Platz für die Prozentzahl hinter dem längsten Balken
      const barW = r.w - 62;
      const rowH = Math.min(66, (r.h - 96 - (img ? r.h * 0.25 : 0)) / rows.length);
      rows.forEach((row, i) => {
        const y = top + i * rowH;
        subText(g, `${row.label}${row.note ? ` (${row.note})` : ''}`, barX, y + 6, { size: 12, family: t.font, weight: 600, color: t.text, align: 'left' });
        g.fillStyle = withAlpha(t.text, 0.08);
        g.fillRect(barX, y + 14, barW, 14);
        g.fillStyle = withAlpha(row.color, 0.8);
        g.fillRect(barX, y + 14, barW * Math.max(0, Math.min(1, row.v)), 14);
        if (i > 1 || !ctx.isHidden('eta'))
          subText(g, `${fmt(row.v * 100, 0)} %`, barX + barW * Math.min(1, row.v) + 6, y + 21, { size: 12, family: t.font, weight: 700, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
      });
      if (img) {
        const ib: Box = { x: r.x + r.w * 0.55, y: r.y + r.h - r.h * 0.28, w: r.w * 0.42, h: r.h * 0.25 };
        const s = Math.min(ib.w / img.width, ib.h / img.height);
        g.drawImage(img, ib.x + ib.w - img.width * s, ib.y + ib.h - img.height * s, img.width * s, img.height * s);
      }
      const foot = wrapLines(
        g,
        de
          ? 'Kraftwerk und Motor verbrennen den Brennstoff erst und machen dann aus der Wärme Bewegung. Die Brennstoffzelle liefert den Strom direkt.'
          : 'Power plants and engines first burn the fuel and then turn the heat into motion. The fuel cell delivers the electricity directly.',
        (img ? r.w * 0.52 : r.w) - 28,
        `11.5px ${t.font}`,
      );
      foot.forEach((line, i) => subText(g, line, r.x + 14, r.y + r.h - 14 - (foot.length - 1 - i) * 15, { size: 11.5, family: t.font, color: t.muted, align: 'left' }));
    }

    function renderStapel(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const id = fcId();
      const app = application(p.app);
      const st = stackState(id, p.n, p.A, p.I, p.tank, conditions(id, fuelCell(id).temperature));
      drawStackView(g, {
        box: { x: 10, y: 10, w: W - 20, h: H - 20 },
        theme: t,
        lang,
        id,
        app,
        state: st,
        cells: p.n,
        area: p.A,
        current: p.I,
        tank: p.tank,
        tankLeft,
        phase,
        stackImg: ctx.images.get('stack'),
        tankImg: ctx.images.get('tank'),
        appImg: ctx.images.get(app.image),
        hide: ctx.isHidden('P'),
        fmt,
        narrow,
      });
    }

    function renderKreislauf(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const top: Box = { x: 10, y: 10, w: W - 20, h: H * (narrow ? 0.5 : 0.6) - 14 };
      cycleLayout = drawCycleView(g, {
        box: top,
        theme: t,
        lang,
        state: cycle,
        phase: p.ph as CyclePhase,
        sun: p.sun,
        time,
        fanAngle,
        solarImg: ctx.images.get('solar'),
        kitImg: ctx.images.get('kit'),
        fanImg: ctx.images.get('fan'),
        hide: ctx.isHidden('vol'),
        fmt,
      });
      const y = top.y + top.h + 10;
      const h = H - y - 10;
      // schmal mindestens so hoch, dass alle drei Zeilen der Energiebilanz hineinpassen
      const eh = Math.max(132, h * 0.42);
      const eBox: Box = narrow ? { x: 10, y, w: W - 20, h: eh } : { x: 10, y, w: W * 0.4 - 14, h };
      const rBox: Box = narrow ? { x: 10, y: y + eh + 8, w: W - 20, h: h - eh - 8 } : { x: W * 0.4 + 4, y, w: W * 0.6 - 14, h };
      drawCycleEnergy(g, t, eBox, cycle, lang, fmt, ctx.isHidden('eta'));
      drawReactionCard(g, t, rBox, { id: 'pem', lang, electrolysis: p.ph === 'store', roles: !hideRoles(), ox: false, states: isAdv(p), hideEq: ctx.isHiddenByTask('eq') });
    }

    function benchBackground(g: CanvasRenderingContext2D, W: number, H: number) {
      const img = ctx.images.get('bench');
      if (!img || p.mode !== 'aufbau') return;
      g.save();
      g.globalAlpha = 0.22;
      const s = Math.max(W / img.width, H / img.height);
      g.drawImage(img, (W - img.width * s) / 2, H - img.height * s, img.width * s, img.height * s);
      g.restore();
    }

    const resetCycle = () => {
      cycle = p.ph === 'use' ? fullStore() : startCycle();
    };

    return {
      update(changed, source) {
        // Zelltyp gewechselt: Temperatur auf den üblichen Wert (nur bei Bedienung)
        if (source === 'input' && changed.has('fc'))
          ctx.set({ T: fuelCell(p.fc).temperature, j: Math.min(p.j, Math.round(maxCurrentDensity(fuelCell(p.fc).id, conditions(fuelCell(p.fc).id, fuelCell(p.fc).temperature)) * 50) / 100) });
        // Anwendung gewählt: Zellen, Fläche, Strom und Tank übernehmen (nur bei Bedienung)
        if (source === 'input' && changed.has('app')) {
          const a = application(p.app as AppId);
          ctx.set({ n: a.cells, A: a.area, I: a.current, tank: a.tank < 0.001 ? 0 : a.tank });
        }
        if (changed.has('fc')) highlight = null;
        if (changed.has('mode') || changed.has('app') || changed.has('tank')) tankLeft = 1;
        if (changed.has('mode') && p.mode === 'kreislauf') resetCycle();
        if (source !== 'input' && changed.has('ph')) resetCycle();
        if (changed.has('gas') && source !== 'input') supply = p.gas ? 1 : 0;
        setupPlots();
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        const speed = p.speed === 'slow' ? 0.5 : p.speed === 'fast' ? 2 : 1;
        if (p.mode === 'aufbau') {
          supply = supplyStep(supply, p.gas, dt);
          phase += dt * 0.28 * speed * supply;
          if (p.load === 'motor') motorAngle += dt * 6 * supply;
          updateReadouts();
        } else if (p.mode === 'stapel') {
          phase += dt * speed;
          const st = stackState(fcId(), p.n, p.A, p.I, p.tank, conditions(fcId(), fuelCell(fcId()).temperature));
          if (p.tank > 0 && Number.isFinite(st.runtime) && tankLeft > 0) {
            tankLeft = Math.max(0, tankLeft - dt / (TANK_SECONDS[p.speed] ?? 16));
            updateReadouts();
          }
        } else if (p.mode === 'kreislauf') {
          cycle = stepCycle(cycle, p.ph as CyclePhase, p.sun, dt * (CYCLE_FACTOR[p.speed] ?? 20));
          if (p.ph === 'use' && cycle.current > 0) fanAngle += dt * 10;
          updateReadouts();
        }
      },
      resetTime() {
        phase = 0;
        time = 0;
        motorAngle = 0;
        fanAngle = 0;
        supply = p.gas ? 1 : 0;
        tankLeft = 1;
        resetCycle();
        updateReadouts();
      },
      render() {
        plotU.resize();
        plotP.resize();
        plotEta.resize();
        setupPlots();
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        const narrow = !wideOf(W, H);
        cellLayout = null;
        cycleLayout = null;
        benchBackground(g, W, H);
        switch (p.mode) {
          case 'kennlinie':
            renderKennlinie(g, W, H);
            break;
          case 'energie':
            renderEnergie(g, W, H);
            break;
          case 'stapel':
            renderStapel(g, W, H, narrow);
            break;
          case 'kreislauf':
            renderKreislauf(g, W, H, narrow);
            break;
          default:
            renderAufbau(g, W, H, narrow);
        }
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'restart') {
          supply = p.gas ? 1 : 0;
          phase = 0;
          resetCycle();
        } else if (id === 'refill') tankLeft = 1;
        else if (id === 'keep') {
          const c = cond();
          kept = [
            ...kept,
            {
              label: `${fuelCell(fcId()).short}, ${fmt(T(), 0)} °C`,
              pts: polarizationCurve(fcId(), c).map((q) => [q.j, q.U] as [number, number]),
            },
          ].slice(-4);
          setupPlots();
        } else if (id === 'clear') {
          kept = [];
          setupPlots();
        }
        updateReadouts();
        ctx.requestRender();
      },
      hiddenChange() {
        updateReadouts();
      },
      resetView() {
        highlight = null;
      },
      destroy: () => surface.destroy(),
    };
  },
});

/** Für Tests: Dezimaltext. */
export const _dec = dec;
