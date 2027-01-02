import { defineSimulation, roundRect, Surface, TapTarget, subText, type KeyTarget } from '../../../sim-core';
import type { ChargeStep, ChemTheme } from '../../../sim-core/chem';
import { drawLens } from './cell';
import { drawCircuitScene, type SceneLayout } from './circuit';
import { drawCompareView, type CompareLayout } from './compare';
import { drawCapacityView, type CapacityLayout } from './capacity';
import {
  application,
  APPLICATIONS,
  battery,
  BATTERIES,
  capacityCalc,
  cellShape,
  chargeAt,
  chargeDuration,
  chargeProfile,
  currentFromRate,
  currentLabel,
  effectiveCapacity,
  fullDischarge,
  gasVolume,
  lampBrightness,
  leadAcidState,
  material,
  MATERIALS,
  pack,
  packCode,
  partText,
  PART_IDS,
  reactions,
  restVoltage,
  SHORT_NAME,
  startDischarge,
  stepDischarge,
  suitability,
  type BatteryId,
  type ChargeState,
  type Direction,
  type DischargeRun,
  type LoadKind,
  type MaterialId,
  type PartId,
} from './model';
import { drawPackView } from './pack';
import { drawChargeChart, drawDischargeChart, drawReactionCard, type KeptCurve } from './panels';
import { inBox, L, sig, wrapLines, type Box, type Lang } from './util';

/**
 * Batterien und Akkus (Chemie, Schwerpunkt Nr. 28).
 *
 * Technische Zellen: Aufbau im Schnitt mit Teilchenlupe, Entladen mit
 * Entladekurve U(Q), Laden (Bleiakku mit Säuredichte und Gasen,
 * Lithium-Ionen mit CC-CV), Schaltung in Reihe und parallel, Vergleich der
 * Zelltypen für Anwendungen und (vertieft) Kapazität aus den Faraday-Gesetzen.
 * Rechenlogik in `model.ts` und im Kern (`calc/battery.ts`, `data/batteries.ts`),
 * Steckbrief `docs/chemie/steckbriefe/batterien-akkus.md`.
 *
 * Die Zeit läuft im Zeitraffer: Eine ganze Entladung bzw. Ladung dauert je
 * nach Tempo etwa 6, 16 oder 40 Sekunden; die Achsen zeigen echte Stunden.
 */

const cellOptions = BATTERIES.map((b) => ({
  value: b.id,
  label: b.name,
  detail: L(`${String(b.nominal).replace('.', ',')} V${b.rechargeable ? ', Akku' : ''}`, `${b.nominal} V${b.rechargeable ? ', rechargeable' : ''}`),
}));
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));
const rechargeable = (v: { cell?: unknown }) => battery(String(v.cell)).rechargeable;
const rateText = (x: number, lang: Lang) => `${x.toFixed(2).replace('.', lang === 'de' ? ',' : '.')} C`;
const pctText = (x: number) => `${Math.round(x * 100)} %`;

/** Dauer eines ganzen Durchlaufs in Sekunden je Tempo. */
const SPEED_SECONDS: Record<string, number> = { slow: 40, normal: 16, fast: 6 };

/** Stoffbild je Elektrodenmaterial (Ansicht Kapazität). */
const MATERIAL_PHOTOS: Record<string, string> = { zn: 'matZn', pb: 'matPb', li: 'matLi', lic6: 'matC', mno2: 'matMn' };

export default defineSimulation({
  id: 'batterien-akkus',
  animated: true,
  animatedIf: (v) => v.mode !== 'vergleich' && v.mode !== 'kapazitaet',
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    bench: 'labortisch.webp',
    aa: 'zelle-aa.webp',
    ninemh: 'akku-aa.webp',
    lead: 'autobatterie.webp',
    liion: 'zelle-18650.webp',
    phone: 'smartphone-akku.webp',
    charger: 'ladegeraet.webp',
    hydrometer: 'saeureheber.webp',
    flashlight: 'taschenlampe.webp',
    remote: 'fernbedienung.webp',
    ecar: 'e-auto.webp',
    hearing: 'hoergeraet.webp',
    collect: 'sammelbox.webp',
    bulb: 'gluehlampe.webp',
    meter: 'messgeraet.webp',
    matZn: 'blech-zink.webp',
    matPb: 'blech-blei.webp',
    matLi: 'lithium.webp',
    matC: 'graphit.webp',
    matMn: 'braunstein.webp',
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
        { value: 'entladen', label: L('Entladen', 'Discharge') },
        { value: 'laden', label: L('Laden', 'Charge') },
        { value: 'schaltung', label: L('Schaltung', 'Circuit') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'kapazitaet', label: L('Kapazität', 'Capacity') },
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
          ? L('Ruhespannung, Innenwiderstand, Oxidationszahlen und Belastung frei wählbar.', 'Open-circuit voltage, internal resistance, oxidation numbers and load can be chosen.')
          : null,
    },
    { key: 'cell', type: 'choice', label: L('Zelltyp', 'Cell type'), options: cellOptions, default: 'alkaline', group: 'cell', display: 'menu', visibleIf: (v) => v.mode !== 'kapazitaet' || isAdv(v) },
    {
      key: 'dir',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'dis', label: L('Entladen', 'Discharge') },
        { value: 'chg', label: L('Laden', 'Charge') },
      ],
      default: 'dis',
      group: 'cell',
      visibleIf: (v) => inMode('aufbau')(v) && rechargeable(v),
    },
    {
      key: 'soc',
      type: 'number',
      label: L('Ladezustand zu Beginn', 'Initial state of charge'),
      min: 0,
      max: 1,
      step: 0.05,
      default: 1,
      display: pctText,
      group: 'cell',
      visibleIf: inMode('aufbau', 'laden'),
    },
    {
      key: 'load',
      type: 'choice',
      label: L('Angeschlossen', 'Connected'),
      options: [
        { value: 'lamp', label: L('Lampe', 'Lamp') },
        { value: 'motor', label: L('Motor', 'Motor') },
        { value: 'resistor', label: L('Widerstand', 'Resistor') },
      ],
      default: 'lamp',
      group: 'run',
      visibleIf: inMode('entladen'),
    },
    {
      key: 'rate',
      type: 'number',
      label: L('Belastung (Strom je Kapazität)', 'Load (current per capacity)'),
      min: 0.02,
      max: 2,
      step: 0.02,
      default: 0.2,
      display: rateText,
      group: 'run',
      visibleIf: inMode('entladen'),
      help: () => L('1 C ist der Strom, der die Zelle in etwa einer Stunde leert.', '1 C is the current that empties the cell in about one hour.'),
    },
    {
      key: 'ref',
      type: 'choice',
      label: L('Vergleichskurve', 'Comparison curve'),
      options: [{ value: 'none', label: L('keine', 'none') }, ...cellOptions],
      default: 'none',
      group: 'run',
      display: 'menu',
      visibleIf: inMode('entladen'),
    },
    {
      key: 'crate',
      type: 'number',
      label: L('Ladestrom (je Kapazität)', 'Charging current (per capacity)'),
      min: 0.1,
      max: 1,
      step: 0.05,
      default: 0.5,
      display: rateText,
      group: 'run',
      visibleIf: inMode('laden'),
    },
    {
      key: 'over',
      type: 'boolean',
      label: L('Ohne Abschaltung weiterladen (Überladen)', 'Keep charging without cut-off (overcharge)'),
      default: false,
      group: 'run',
      visibleIf: (v) => inMode('laden')(v) && (v.cell === 'lead-acid' || v.cell === 'nimh'),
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
      visibleIf: inMode('aufbau', 'entladen', 'laden'),
    },
    { key: 'ns', type: 'number', label: L('Zellen in Reihe', 'Cells in series'), min: 1, max: 6, step: 1, default: 2, group: 'cell', visibleIf: inMode('schaltung') },
    { key: 'np', type: 'number', label: L('Stränge parallel', 'Strings in parallel'), min: 1, max: 4, step: 1, default: 1, group: 'cell', visibleIf: inMode('schaltung') },
    {
      key: 'app',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: APPLICATIONS.map((a) => ({ value: a.id, label: a.name })),
      default: 'phone',
      group: 'run',
      display: 'menu',
      visibleIf: inMode('vergleich'),
    },
    {
      key: 'mat',
      type: 'choice',
      label: L('Elektrodenmaterial', 'Electrode material'),
      options: MATERIALS.map((m) => ({ value: m.id, label: L(`${m.name.de} (${m.label})`, `${m.name.en} (${m.label})`) })),
      default: 'zn',
      group: 'cell',
      display: 'menu',
      visibleIf: inMode('kapazitaet'),
    },
    { key: 'm', type: 'number', label: L('Masse', 'Mass'), min: 0.1, max: 100, step: 0.1, default: 1, unit: 'g', group: 'cell', visibleIf: inMode('kapazitaet') },
    {
      key: 'roles',
      type: 'boolean',
      label: L('Anode und Kathode beschriften', 'Label anode and cathode'),
      default: true,
      group: 'show',
      spoiler: true,
      visibleIf: inMode('aufbau', 'entladen', 'laden'),
    },
    { key: 'ox', type: 'boolean', label: L('Oxidationszahlen', 'Oxidation numbers'), default: false, group: 'show', visibleIf: (v) => inMode('aufbau')(v) },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'U', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'I', label: L('Stromstärke', 'Current') },
    { key: 'q', label: L('Ladung und Energie', 'Charge and energy'), spoiler: true },
    { key: 't', label: L('Laufzeit', 'Running time'), spoiler: true },
    { key: 'soc', label: L('Ladezustand', 'State of charge') },
    { key: 'rho', label: L('Säuredichte', 'Acid density'), spoiler: true },
    { key: 'gas', label: L('Gas beim Überladen', 'Gas from overcharging'), spoiler: true },
    { key: 'poles', label: L('Minuspol', 'Negative pole'), spoiler: true, ignoresResultsParam: true },
    { key: 'eq', label: L('Gesamtreaktion', 'Overall reaction'), spoiler: true, ignoresResultsParam: true },
    { key: 'pack', label: L('Batterie aus Zellen', 'Battery of cells'), spoiler: true },
    { key: 'cap', label: L('Theoretische Kapazität', 'Theoretical capacity'), spoiler: true },
    { key: 'app', label: L('Passt der Zelltyp?', 'Does the cell type fit?'), spoiler: true, ignoresResultsParam: true },
  ],
  presets: [
    { id: 'alkaline-lamp', label: L('Alkali-Mangan-Zelle an einer Lampe', 'Alkaline cell with a lamp'), values: { mode: 'entladen', cell: 'alkaline', load: 'lamp', rate: 0.1 } },
    { id: 'zc-vs-alk', label: L('Zink-Kohle gegen Alkali-Mangan', 'Zinc–carbon vs alkaline'), values: { mode: 'entladen', cell: 'zinc-carbon', ref: 'alkaline', rate: 0.1 } },
    {
      id: 'lead-discharge',
      label: L('Bleiakku entladen: Säuredichte sinkt', 'Discharging a lead–acid cell: acid density falls'),
      values: { mode: 'entladen', cell: 'lead-acid', load: 'lamp', rate: 0.2 },
    },
    {
      id: 'lead-overcharge',
      label: L('Bleiakku laden und überladen (Gasen)', 'Charging and overcharging a lead–acid cell (gassing)'),
      values: { mode: 'laden', cell: 'lead-acid', over: true, soc: 0.5, crate: 0.2 },
    },
    { id: 'liion-cccv', label: L('Lithium-Ionen-Akku laden (CC-CV)', 'Charging a lithium-ion cell (CC-CV)'), values: { mode: 'laden', cell: 'li-ion', soc: 0.1, crate: 0.5 } },
    { id: 'car', label: L('Autobatterie: sechs Zellen in Reihe', 'Car battery: six cells in series'), values: { mode: 'schaltung', cell: 'lead-acid', ns: 6, np: 1 } },
    { id: 'flashlight', label: L('Taschenlampe: zwei Zellen in Reihe', 'Torch: two cells in series'), values: { mode: 'schaltung', cell: 'alkaline', ns: 2, np: 1 } },
    { id: 'pack-3s2p', label: L('Akkupack 3s2p (Lithium-Ionen)', 'Battery pack 3s2p (lithium-ion)'), values: { mode: 'schaltung', cell: 'li-ion', ns: 3, np: 2 } },
    { id: 'phone', label: L('Welche Zelle fürs Smartphone?', 'Which cell for a smartphone?'), values: { mode: 'vergleich', app: 'phone', cell: 'lead-acid' } },
    { id: 'high-current', label: L('Hoher Strom: Innenwiderstand', 'High current: internal resistance'), values: { mode: 'entladen', lvl: 'adv', cell: 'alkaline', load: 'motor', rate: 1 } },
    { id: 'zinc-1g', label: L('Faraday: Kapazität von 1 g Zink', 'Faraday: capacity of 1 g of zinc'), values: { mode: 'kapazitaet', lvl: 'adv', mat: 'zn', m: 1, cell: 'alkaline' } },
    {
      id: 'lithium',
      label: L('Lithium: leichtestes Metall, größte Kapazität', 'Lithium: lightest metal, largest capacity'),
      values: { mode: 'kapazitaet', lvl: 'adv', mat: 'li', m: 1, cell: 'li-ion' },
    },
    { id: 'inside-alkaline', label: L('Im Inneren einer Alkali-Mangan-Zelle', 'Inside an alkaline cell'), values: { mode: 'aufbau', cell: 'alkaline' } },
    {
      id: 'lead-charge-roles',
      label: L('Bleiakku laden: Wer ist jetzt Anode?', 'Charging lead–acid: which is the anode now?'),
      values: { mode: 'aufbau', cell: 'lead-acid', dir: 'chg', soc: 0.3, ox: true },
    },
  ],
  actions: [
    { id: 'new', label: L('Neue Zelle', 'New cell'), visibleIf: (v) => inMode('aufbau', 'entladen', 'laden')(v) },
    { id: 'keep', label: L('Kurve merken', 'Keep curve'), visibleIf: inMode('entladen') },
    { id: 'clear', label: L('Messreihe löschen', 'Clear curves'), visibleIf: inMode('entladen') },
  ],
  hint: (v) =>
    v.mode === 'aufbau'
      ? L('Abspielen: Die Zelle arbeitet. Tippe ein Bauteil an, um es zu benennen.', 'Play: the cell works. Tap a part to name it.')
      : v.mode === 'entladen'
        ? L('Abspielen entlädt die Zelle im Zeitraffer; die Achsen zeigen echte Werte.', 'Play discharges the cell in time-lapse; the axes show real values.')
        : v.mode === 'laden'
          ? L('Abspielen lädt den Akku im Zeitraffer.', 'Play charges the cell in time-lapse.')
          : v.mode === 'schaltung'
            ? L('Mehr Zellen in Reihe erhöhen die Spannung, parallel die Kapazität.', 'More cells in series raise the voltage, in parallel the capacity.')
            : v.mode === 'vergleich'
              ? L('Tippe einen Bereich im Diagramm an, um den Zelltyp zu wählen.', 'Tap an area in the chart to choose the cell type.')
              : L('Tippe einen Balken an, um das Material zu wählen.', 'Tap a bar to choose the material.'),
  strings: {
    de: { canvas: 'Batterie oder Akku im Schnitt mit Verbraucher oder Ladegerät; daneben Gleichungen, Kennlinien, Schaltungen oder Vergleiche.' },
    en: { canvas: 'Battery or rechargeable cell in cross-section with a load or charger; equations, characteristic curves, circuits or comparisons alongside.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';
    const fmt = (v: number, d: number) => ctx.fmt.num(v, d);
    const fixed = (v: number, d: number) => ctx.fmt.fixed(v, d);

    const cellId = (): BatteryId => battery(p.cell).id;
    const dirOf = (): Direction => (p.mode === 'laden' || (p.mode === 'aufbau' && p.dir === 'chg' && battery(p.cell).rechargeable) ? 'charge' : 'discharge');

    // Zustand
    let animTime = 0;
    let motorAngle = 0;
    let phase = 0;
    let aSoc = 1;
    let run: DischargeRun = startDischarge(cellId(), currentFromRate(cellId(), p.rate));
    let kept: KeptCurve[] = [];
    let chg: ChargeStep[] = [];
    let chgT = 0;
    let chgState: ChargeState | null = null;
    let highlight: PartId | null = null;
    let scene: SceneLayout | null = null;
    let compareLayout: CompareLayout | null = null;
    let capLayout: CapacityLayout | null = null;
    let refRun: DischargeRun | null = null;
    /** Ganze Entladung vorab, als blasse Vorschau im leeren Diagramm. */
    let preRun: DischargeRun | null = null;

    const I = () => currentFromRate(cellId(), p.rate);
    const Ic = () => battery(p.cell).capacity * p.crate;

    const resetDischarge = () => {
      run = startDischarge(cellId(), I());
      preRun = fullDischarge(cellId(), I());
      refRun = p.ref !== 'none' ? fullDischarge(battery(p.ref).id, I()) : null;
    };
    const resetCharge = () => {
      chgT = 0;
      chg = battery(p.cell).rechargeable ? chargeProfile(cellId(), Ic(), p.soc, p.over) : [];
      chgState = chg.length ? chargeAt(cellId(), chg, Ic(), 0, p.over) : null;
    };
    const resetAufbau = () => {
      aSoc = p.soc;
    };

    /** Ladedauer bis zum Diagrammende (h), beim Überladen etwas länger. */
    const chargeSpan = () => chargeDuration(chg) * (p.over ? 1.35 : 1.05) || 1;

    const socNow = (): number => {
      if (p.mode === 'entladen') return run.soc;
      if (p.mode === 'laden') return chgState?.soc ?? p.soc;
      return aSoc;
    };

    const hideRoles = () => ctx.isHiddenByTask('poles') || !p.roles;
    const hideU = () => ctx.isHidden('U');

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const ahText = (ah: number) => (ah < 10 ? `${fmt(ah * 1000, 0)} mAh` : `${fmt(ah, 1)} Ah`);
    const hoursText = (h: number) => (h < 1 ? `${fmt(h * 60, 0)} min` : `${fmt(h, h < 10 ? 1 : 0)} h`);

    const updateReadouts = () => {
      const id = cellId();
      const b = battery(id);
      const dir = dirOf();
      for (const k of ['U', 'I', 'q', 't', 'soc', 'rho', 'gas', 'poles', 'eq', 'pack', 'cap', 'app']) ctx.readout(k, null);
      if (p.mode === 'aufbau' || p.mode === 'entladen' || p.mode === 'laden') {
        const rx = reactions(id, dir);
        const minusAnode = dir === 'discharge';
        ctx.readout('poles', minusAnode ? (de ? 'Anode (Oxidation)' : 'anode (oxidation)') : de ? 'Kathode (Reduktion)' : 'cathode (reduction)');
        ctx.readout('eq', rx.overall);
      }
      if (p.mode === 'aufbau') {
        ctx.readout('U', `U₀ = ${fixed(restVoltage(id, aSoc), 2)} V`);
        ctx.readout('soc', pctText(aSoc));
      }
      if (p.mode === 'entladen') {
        const i = I();
        ctx.readout('U', `U = ${fixed(run.u, 2)} V${isAdv(p) ? ` · U₀ = ${fixed(restVoltage(id, run.soc), 2)} V` : ''}`);
        ctx.readout('I', `I = ${currentLabel(i, fmt)}${isAdv(p) ? ` · Rᵢ = ${fmt(b.internalResistance * 1000, 0)} mΩ` : ''}`);
        ctx.readout('q', `Q = ${ahText(run.q)} · W = ${fmt(run.w, run.w < 10 ? 2 : 1)} Wh`);
        ctx.readout('t', `t = ${hoursText(run.t)}${run.done ? (de ? ' (leer)' : ' (empty)') : ''}`);
        ctx.readout('soc', pctText(run.soc));
        if (id === 'lead-acid') ctx.readout('rho', `ρ = ${fixed(leadAcidState(run.soc).density, 2)} g/cm³`);
      }
      if (p.mode === 'laden' && chgState) {
        const s = chgState;
        ctx.readout('U', `U = ${fixed(s.u, 2)} V`);
        ctx.readout('I', `I = ${currentLabel(s.current, fmt)}`);
        ctx.readout('q', `Q = ${ahText(s.q)} · W = ${fmt(s.w, s.w < 10 ? 2 : 1)} Wh`);
        ctx.readout('t', `t = ${hoursText(s.t)}`);
        ctx.readout('soc', pctText(s.soc));
        if (id === 'lead-acid') ctx.readout('rho', `ρ = ${fixed(leadAcidState(s.soc).density, 2)} g/cm³ · U₀ ≈ ${fixed(leadAcidState(s.soc).rest, 2)} V`);
        if (s.h2 > 0) ctx.readout('gas', `H₂: ${fmt(gasVolume(s.h2), 2)} L · O₂: ${fmt(gasVolume(s.o2), 2)} L`);
      }
      if (p.mode === 'schaltung') {
        const pk = pack(id, p.ns, p.np);
        ctx.readout('pack', `${packCode(p.ns, p.np)}: ${fmt(pk.voltage, 1)} V · ${fmt(pk.capacity, 1)} Ah · ${fmt(pk.energy, pk.energy < 100 ? 1 : 0)} Wh`);
      }
      if (p.mode === 'vergleich') {
        const s = suitability(id, application(p.app));
        ctx.readout('app', s.good ? (de ? 'ja, übliche Wahl' : 'yes, the usual choice') : de ? 'eher nicht' : 'not really');
      }
      if (p.mode === 'kapazitaet') {
        const c = capacityCalc(material(p.mat), p.m);
        ctx.readout('cap', `${fmt(c.specific, 0)} mAh/g · ${fmt(c.ah, c.ah < 1 ? 3 : 2)} Ah`);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen                                                        */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'aufbau' && scene) {
          for (const part of PART_IDS) {
            const b = scene.cell.parts[part];
            if (b && inBox(b, x, y, 4)) return `part:${part}`;
          }
        }
        if (p.mode === 'vergleich' && compareLayout) {
          for (const h of compareLayout.hits) if (inBox(h.box, x, y, 2)) return `cell:${h.id}`;
        }
        if (p.mode === 'kapazitaet' && capLayout) {
          for (const h of capLayout.hits) if (inBox(h.box, x, y)) return `mat:${h.id}`;
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, value] = id.split(':') as [string, string];
      if (kind === 'part') highlight = highlight === value ? null : (value as PartId);
      if (kind === 'cell') ctx.set({ cell: value as BatteryId });
      if (kind === 'mat') ctx.set({ mat: value as MaterialId });
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'aufbau' && scene) {
        for (const part of PART_IDS) {
          const b = scene.cell.parts[part];
          if (b) list.push({ id: `part:${part}`, label: partText(cellId(), part).name[lang], rect: b, activate: () => activate(`part:${part}`) });
        }
      }
      if (p.mode === 'vergleich' && compareLayout)
        for (const h of compareLayout.hits) list.push({ id: `cell:${h.id}`, label: SHORT_NAME[h.id][lang], rect: h.box, activate: () => activate(`cell:${h.id}`) });
      if (p.mode === 'kapazitaet' && capLayout)
        for (const h of capLayout.hits) list.push({ id: `mat:${h.id}`, label: material(h.id).name[lang], rect: h.box, activate: () => activate(`mat:${h.id}`) });
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    /** Hinweiszeile oben in einer Box. */
    function banner(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, text: string, color: string) {
      const lines = wrapLines(g, text, box.w - 40, `700 13px ${t.font}`);
      g.save();
      g.font = `700 13px ${t.font}`;
      const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 24;
      g.globalAlpha = 0.94;
      g.fillStyle = t.bg;
      roundRect(g, box.x + (box.w - w) / 2, box.y + 6, w, lines.length * 17 + 10, 8);
      g.fill();
      g.restore();
      lines.forEach((line, i) => subText(g, line, box.x + box.w / 2, box.y + 20 + i * 17, { size: 13, family: t.font, weight: 700, color }));
    }

    /** Höhe, die die Hinweisplakette über der Schaltung braucht. */
    function bannerHeight(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, text: string): number {
      return wrapLines(g, text, box.w - 40, `700 13px ${t.font}`).length * 17 + 16;
    }

    function benchBackground(g: CanvasRenderingContext2D, box: Box) {
      const img = ctx.images.get('bench');
      if (!img) return;
      g.save();
      g.globalAlpha = 0.28;
      const s = Math.max(box.w / img.width, box.h / img.height);
      g.beginPath();
      g.rect(box.x, box.y, box.w, box.h);
      g.clip();
      g.drawImage(img, box.x + (box.w - img.width * s) / 2, box.y + box.h - img.height * s, img.width * s, img.height * s);
      g.restore();
    }

    function renderAufbau(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const id = cellId();
      const dir = dirOf();
      const split = 0.6;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * split } : { x: 0, y: 0, w: W * 0.56, h: H };
      const panel: Box = narrow ? { x: 10, y: H * split + 6, w: W - 20, h: H * (1 - split) - 16 } : { x: W * 0.56 + 6, y: 10, w: W * 0.44 - 16, h: H - 20 };
      benchBackground(g, sceneBox);
      const flowing = !(dir === 'discharge' ? aSoc <= 0 : aSoc >= 1);
      const note =
        p.dir === 'chg' && !battery(id).rechargeable
          ? { text: de ? 'Primärzelle: nicht wiederaufladbar' : 'Primary cell: not rechargeable', color: t.series[1]! }
          : !flowing
            ? { text: dir === 'discharge' ? (de ? 'Entladen – „Neue Zelle“ startet neu' : 'Discharged – “New cell” starts again') : de ? 'Voll geladen' : 'Fully charged', color: t.series[3]! }
            : null;
      const head = note ? bannerHeight(g, t, sceneBox, note.text) : 0;
      scene = drawCircuitScene(g, {
        box: { x: sceneBox.x + 8, y: sceneBox.y + 6 + head, w: sceneBox.w - 16, h: sceneBox.h - 12 - head },
        theme: t,
        lang,
        cell: { id, soc: aSoc, dir, time: animTime, flowing, highlight, roles: !hideRoles(), gas: 0 },
        dir,
        device: dir === 'charge' ? 'charger' : 'lamp',
        brightness: flowing ? lampBrightness(id, battery(id).nominal * battery(id).capacity * 0.2) : 0,
        motorAngle,
        resistorLabel: '',
        flowing,
        phase,
        meterU: '',
        meterI: '',
        meters: false,
        photos: { bulb: ctx.images.get('bulb') },
        charger: {
          text: dir === 'charge' ? `${fixed((battery(id).chargeMax ?? battery(id).nominal) * 0.98, 2)} V` : '',
          led: flowing ? 'charging' : aSoc >= 1 ? 'full' : 'off',
          image: ctx.images.get('charger'),
        },
      });
      // Teilchenlupen unter dem Gerät
      const c = scene.cell;
      const sl = scene.slots;
      const lensW = Math.max(60, sl.b.x - sl.a.x - 10);
      drawLens(g, {
        x: sl.a.x,
        y: sl.a.y,
        r: sl.r,
        theme: t,
        lang,
        id,
        pole: 'minus',
        dir,
        soc: aSoc,
        time: animTime,
        flowing,
        maxW: lensW,
        from: { x: c.minusZone.x + c.minusZone.w / 2, y: c.minusZone.y + c.minusZone.h / 2 },
      });
      drawLens(g, {
        x: sl.b.x,
        y: sl.b.y,
        r: sl.r,
        theme: t,
        lang,
        id,
        pole: 'plus',
        dir,
        soc: aSoc,
        time: animTime,
        flowing,
        maxW: lensW,
        from: { x: c.plusZone.x + c.plusZone.w / 2, y: c.plusZone.y + c.plusZone.h / 2 },
      });
      if (note) banner(g, t, sceneBox, note.text, note.color);
      drawReactionCard(g, t, panel, { id, dir, lang, hideRoles: hideRoles(), hideEq: ctx.isHiddenByTask('eq'), ox: p.ox || isAdv(p), part: highlight });
    }

    function renderEntladen(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const id = cellId();
      const b = battery(id);
      const i = I();
      const split = 0.48;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * split } : { x: 0, y: 0, w: W * 0.55, h: H };
      const panel: Box = narrow ? { x: 10, y: H * split + 6, w: W - 20, h: H * (1 - split) - 16 } : { x: W * 0.55 + 6, y: 10, w: W * 0.45 - 16, h: H - 20 };
      benchBackground(g, sceneBox);
      const flowing = !run.done;
      const power = run.done ? 0 : run.u * i;
      scene = drawCircuitScene(g, {
        box: { x: sceneBox.x + 8, y: sceneBox.y + 6, w: sceneBox.w - 16, h: sceneBox.h - 12 },
        theme: t,
        lang,
        cell: { id, soc: run.soc, dir: 'discharge', time: animTime, flowing, highlight: null, roles: !hideRoles() },
        dir: 'discharge',
        device: p.load as LoadKind,
        brightness: lampBrightness(id, power),
        motorAngle,
        resistorLabel: `${fmt(run.u / Math.max(i, 1e-9), 1)} Ω`,
        flowing,
        phase,
        meterU: hideU() ? '?' : fixed(run.done ? b.cutoff : run.u, 2),
        meterI: fixed(run.done ? 0 : i, i < 1 ? 3 : 2),
        photos: { bulb: ctx.images.get('bulb'), meter: ctx.images.get('meter') },
        hydrometer: id === 'lead-acid' ? { density: leadAcidState(run.soc).density, hide: ctx.isHidden('rho'), image: ctx.images.get('hydrometer'), fmt: (v) => fixed(v, 2) } : undefined,
      });
      if (run.done && !b.rechargeable) collectHint(g, t, sceneBox);
      const curves = [...kept];
      if (refRun) curves.unshift({ label: SHORT_NAME[battery(p.ref).id][lang], points: refRun.points });
      drawDischargeChart(g, t, panel, { id, run, kept: curves, showRest: isAdv(p), current: i, lang, fmt: fixed, hideEnd: false,
        // Vorschau nur, solange noch kaum etwas entladen ist, und nie bei gesperrten oder verdeckten Werten
        preview: !ctx.locked && !['U', 'q', 't', 'soc'].some((k) => ctx.isHidden(k)) && run.q < b.capacity * 0.05 ? preRun?.points : undefined,
      });
    }

    /** Sammelbox-Hinweis nach dem Entladen einer Primärzelle (Foto oder gezeichnet). */
    function collectHint(g: CanvasRenderingContext2D, t: ChemTheme, box: Box) {
      const img = ctx.images.get('collect');
      const s = Math.min(70, box.h * 0.16);
      const x = box.x + 14;
      const y = box.y + box.h - s - 30;
      if (img) {
        const k = Math.min(s / img.width, s / img.height);
        g.drawImage(img, x, y, img.width * k, img.height * k);
      } else {
        g.save();
        g.fillStyle = t.series[2]!;
        g.fillRect(x + s * 0.15, y + s * 0.2, s * 0.7, s * 0.8);
        g.fillStyle = t.bg;
        g.fillRect(x + s * 0.3, y + s * 0.3, s * 0.4, s * 0.08);
        g.restore();
      }
      subText(g, de ? 'Leere Batterien in die Sammelbox' : 'Empty batteries go in the collection box', x, y + s + 14, {
        size: 11.5,
        family: t.font,
        weight: 700,
        color: t.text,
        align: 'left',
        halo: t.bg,
        haloWidth: 4,
      });
    }

    function renderLaden(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const id = cellId();
      const b = battery(id);
      const split = 0.48;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * split } : { x: 0, y: 0, w: W * 0.55, h: H };
      const panel: Box = narrow ? { x: 10, y: H * split + 6, w: W - 20, h: H * (1 - split) - 16 } : { x: W * 0.55 + 6, y: 10, w: W * 0.45 - 16, h: H - 20 };
      benchBackground(g, sceneBox);
      if (!b.rechargeable || !chgState) {
        const warn = de ? 'Primärzelle: nicht laden!' : 'Primary cell: do not charge!';
        const head = bannerHeight(g, t, sceneBox, warn);
        scene = drawCircuitScene(g, {
          box: { x: sceneBox.x + 8, y: sceneBox.y + 6 + head, w: sceneBox.w - 16, h: sceneBox.h - 12 - head },
          theme: t,
          lang,
          cell: { id, soc: p.soc, dir: 'charge', time: animTime, flowing: false, highlight: null, roles: false },
          dir: 'charge',
          device: 'charger',
          brightness: 0,
          motorAngle: 0,
          resistorLabel: '',
          flowing: false,
          phase,
          meterU: fixed(restVoltage(id, p.soc), 2),
          meterI: fixed(0, 2),
          photos: { meter: ctx.images.get('meter') },
          charger: { text: de ? 'Fehler' : 'Error', led: 'warn', image: ctx.images.get('charger') },
        });
        banner(g, t, sceneBox, warn, t.series[1]!);
        drawReactionCard(g, t, panel, { id, dir: 'charge', lang, hideRoles: hideRoles(), hideEq: ctx.isHiddenByTask('eq'), ox: isAdv(p), part: null });
        return;
      }
      const s = chgState;
      const flowing = s.current > 0;
      const gasAmount = s.phase === 'gas' ? 1 : id === 'lead-acid' && s.u >= 2.35 ? 0.35 : 0;
      const gasText = de ? 'Gasen: Wasserstoff und Sauerstoff (Knallgas!) – lüften, keine Funken' : 'Gassing: hydrogen and oxygen (explosive mixture!) – ventilate, no sparks';
      const head = s.phase === 'gas' ? bannerHeight(g, t, sceneBox, gasText) : 0;
      scene = drawCircuitScene(g, {
        box: { x: sceneBox.x + 8, y: sceneBox.y + 6 + head, w: sceneBox.w - 16, h: sceneBox.h - 12 - head },
        theme: t,
        lang,
        cell: { id, soc: s.soc, dir: 'charge', time: animTime, flowing, highlight: null, roles: !hideRoles(), gas: gasAmount },
        dir: 'charge',
        device: 'charger',
        brightness: 0,
        motorAngle: 0,
        resistorLabel: '',
        flowing,
        phase,
        meterU: hideU() ? '?' : fixed(s.u, 2),
        meterI: fixed(s.current, s.current < 1 ? 3 : 2),
        photos: { meter: ctx.images.get('meter') },
        charger: {
          text: s.phase === 'full' ? (de ? 'voll' : 'full') : `${fixed(s.u, 2)} V`,
          led: s.phase === 'full' ? 'full' : s.phase === 'gas' ? 'warn' : 'charging',
          image: ctx.images.get('charger'),
        },
        hydrometer: id === 'lead-acid' ? { density: leadAcidState(s.soc).density, hide: ctx.isHidden('rho'), image: ctx.images.get('hydrometer'), fmt: (v) => fixed(v, 2) } : undefined,
      });
      if (s.phase === 'gas') banner(g, t, sceneBox, gasText, t.series[1]!);
      const top = narrow ? 0 : Math.min(130, panel.h * 0.27);
      if (top > 0) drawReactionCard(g, t, { x: panel.x, y: panel.y, w: panel.w, h: top }, { id, dir: 'charge', lang, hideRoles: hideRoles(), hideEq: ctx.isHiddenByTask('eq'), ox: false, part: null, compact: true });
      drawChargeChart(
        g,
        t,
        { x: panel.x, y: panel.y + top + (top ? 8 : 0), w: panel.w, h: panel.h - top - (top ? 8 : 0) },
        { id, curve: chg, state: s, tMax: chargeSpan(), lang, fmt: fixed, current: Ic() },
      );
    }

    function renderSchaltung(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const id = cellId();
      const imgKey = cellShape(id) === 'plates' ? null : id === 'nimh' ? 'ninemh' : id === 'li-ion' || id === 'lfp' ? 'liion' : 'aa';
      const example =
        id === 'lead-acid' && p.ns === 6 && p.np === 1
          ? L('Autobatterie: 6 Bleizellen in Reihe ergeben 12 V.', 'Car battery: 6 lead cells in series give 12 V.')
          : id === 'alkaline' && p.ns === 2 && p.np === 1
            ? L('Taschenlampe: zwei Mignon-Zellen in Reihe, 3 V.', 'Torch: two AA cells in series, 3 V.')
            : (id === 'li-ion' || id === 'lfp') && p.np > 1
              ? L('Akkupacks (Werkzeug, Laptop, E-Bike) kombinieren Reihe und parallel.', 'Battery packs (tools, laptops, e-bikes) combine series and parallel.')
              : null;
      drawPackView(g, {
        box: { x: 10, y: 10, w: W - 20, h: H - 20 },
        theme: t,
        lang,
        id,
        series: p.ns,
        parallel: p.np,
        img: imgKey ? ctx.images.get(imgKey) : null,
        appImg: example ? null : undefined,
        appLabel: example ? example[lang] : undefined,
        phase,
        flowing: true,
        hide: ctx.isHidden('pack'),
        fmt: fixed,
        narrow,
      });
      scene = null;
    }

    function renderVergleich(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const app = application(p.app);
      compareLayout = drawCompareView(g, {
        box: { x: 10, y: 10, w: W - 20, h: H - 20 },
        theme: t,
        lang,
        selected: cellId(),
        app,
        appImg: ctx.images.get(app.image),
        hideVerdict: ctx.isHidden('app'),
        fmt: fixed,
        narrow,
      });
      scene = null;
    }

    function renderKapazitaet(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      capLayout = drawCapacityView(g, {
        box: { x: 10, y: 10, w: W - 20, h: H - 20 },
        theme: t,
        lang,
        mat: material(p.mat).id,
        mass: p.m,
        cell: isAdv(p) ? cellId() : (material(p.mat).cells[0] ?? 'li-ion'),
        hide: ctx.isHidden('cap'),
        fmt: fixed,
        sci: (v) => sig(v, lang),
        narrow,
        photo: MATERIAL_PHOTOS[material(p.mat).id] ? ctx.images.get(MATERIAL_PHOTOS[material(p.mat).id]!) : null,
      });
      scene = null;
    }

    return {
      update(changed, source) {
        const id = cellId();
        if (changed.has('cell') || changed.has('rate') || changed.has('ref') || changed.has('mode')) resetDischarge();
        if (changed.has('cell') || changed.has('crate') || changed.has('soc') || changed.has('over') || changed.has('mode')) resetCharge();
        if (changed.has('cell') || changed.has('soc') || changed.has('dir') || changed.has('mode')) resetAufbau();
        if (changed.has('cell')) highlight = null;
        // Laden einer Primärzelle in „Aufbau“: Richtung zurück auf Entladen (nur bei Bedienung)
        if (source === 'input' && changed.has('cell') && !battery(id).rechargeable && p.dir === 'chg') ctx.set({ dir: 'dis' });
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        animTime += dt;
        phase += dt * 60;
        const span = SPEED_SECONDS[p.speed] ?? 16;
        const id = cellId();
        if (p.mode === 'entladen' && !run.done) {
          const i = I();
          const total = effectiveCapacity(id, i) / Math.max(i, 1e-9);
          run = stepDischarge(id, run, i, (dt * total) / span);
          if (p.load === 'motor') motorAngle += dt * Math.max(0, run.u) * 3;
          updateReadouts();
        } else if (p.mode === 'laden' && chgState && chg.length) {
          const end = chargeSpan();
          if (chgT < end) {
            chgT = Math.min(end, chgT + (dt * chargeDuration(chg)) / span);
            chgState = chargeAt(id, chg, Ic(), chgT, p.over);
            updateReadouts();
          }
        } else if (p.mode === 'aufbau') {
          const dir = dirOf();
          if (dir === 'discharge') aSoc = Math.max(0, aSoc - dt / span);
          else if (battery(id).rechargeable) aSoc = Math.min(1, aSoc + dt / span);
          updateReadouts();
        }
      },
      resetTime() {
        animTime = 0;
        motorAngle = 0;
        phase = 0;
        resetDischarge();
        resetCharge();
        resetAufbau();
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        const narrow = W / H < 1.2;
        compareLayout = null;
        capLayout = null;
        switch (p.mode) {
          case 'entladen':
            renderEntladen(g, t, W, H, narrow);
            break;
          case 'laden':
            renderLaden(g, t, W, H, narrow);
            break;
          case 'schaltung':
            renderSchaltung(g, t, W, H, narrow);
            break;
          case 'vergleich':
            renderVergleich(g, t, W, H, narrow);
            break;
          case 'kapazitaet':
            renderKapazitaet(g, t, W, H, narrow);
            break;
          default:
            renderAufbau(g, t, W, H, narrow);
        }
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'new') {
          resetDischarge();
          resetCharge();
          resetAufbau();
        } else if (id === 'keep' && run.points.length > 1) {
          kept = [...kept, { label: `${SHORT_NAME[cellId()][lang]}, ${currentLabel(I(), fmt)}`, points: run.points }].slice(-4);
          resetDischarge();
        } else if (id === 'clear') {
          kept = [];
          resetDischarge();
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
