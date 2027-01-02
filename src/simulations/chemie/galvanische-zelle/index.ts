import { defineSimulation, Surface, TapTarget, subText, withAlpha } from '../../../sim-core';
import { readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import {
  advance,
  analyzeCell,
  bulbBrightness,
  chargeWithoutBridge,
  compartmentsAt,
  concentrations,
  createCell,
  currentAt,
  finalElectrons,
  HALF_CELL_OPTIONS,
  halfCellOption,
  initialRun,
  internalResistance,
  loadResistance,
  massChange,
  molarMassOf,
  speciesText,
  motorSpeed,
  terminalVoltage,
  voltageAt,
  type Cell,
  type CellAnalysis,
  type CellSetup,
  type LoadKind,
  type RunState,
  type Side,
} from './model';
import { drawChart, drawLadder, drawLinesCard, drawSetupPanel, energyLines, eqText, wrapLines, type Box } from './panels';
import { drawDoubleLayerView, drawParticleView } from './particles';
import { drawScene, sceneLayout, type HalfView, type SceneImages } from './scene';
import { concText, L, plate, sci } from './util';

/**
 * Galvanische Zelle (Chemie, Schwerpunkt Nr. 3).
 *
 * Zwei Halbzellen aus der Kern-Tabelle, verbunden über Draht und Salzbrücke.
 * Ansichten: Aufbau (Labor + Gleichungen), Teilchen (Ladungsträger je
 * Abschnitt), Doppelschicht (Modell der Potenzialbildung), Betrieb (Entladung
 * im Zeitraffer mit Nernst und Faraday) und Energie (Potenzialleiter, ΔG, K).
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/galvanische-zelle.md`.
 *
 * Gemeinsamer Zustand aller Ansichten: Die Zelle (`cell`) und der Betrieb
 * (`run`: Zeit, umgesetzte Elektronen, Ladung, Energie) bleiben beim Wechsel
 * der Ansicht erhalten. So zeigt „Energie“ nach einer Entladung in „Betrieb“
 * die aktuellen Konzentrationen, ΔE, ΔᵣG, Q und die Energiebilanz.
 * Neu angelegt wird die Zelle nur, wenn sich ihr Aufbau ändert (Halbzellen,
 * Konzentrationen, Volumen, Masse, Temperatur, Fläche, Salzbrücke).
 */

const cellOptions = HALF_CELL_OPTIONS.map((o) => ({
  value: o.key,
  label: o.name,
  detail: L(`E° = ${o.cell.E0 < 0 ? '−' : '+'}${Math.abs(o.cell.E0).toFixed(2).replace('.', ',')} V`, `E° = ${o.cell.E0 < 0 ? '−' : '+'}${Math.abs(o.cell.E0).toFixed(2)} V`),
}));

type Key = (typeof HALF_CELL_OPTIONS)[number]['key'];
const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';
const inMode = (...modes: string[]) => (v: { mode?: unknown }) => modes.includes(String(v.mode));

/** Konzentrationsregler: Zehnerlogarithmus der Konzentration. */
const concDisplay = (x: number, lang: 'de' | 'en') => concText(10 ** x, lang);

const SPEEDS = [
  { value: '600', label: L('10 min je s', '10 min per s') },
  { value: '3600', label: L('1 h je s', '1 h per s') },
  { value: '36000', label: L('10 h je s', '10 h per s') },
] as const;

export default defineSimulation({
  id: 'galvanische-zelle',
  animated: true,
  animatedIf: (v) => v.mode !== 'energie',
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    bench: 'labortisch.webp',
    voltmeter: 'voltmeter.webp',
    bulb: 'gluehlampe.webp',
    motor: 'motor.webp',
    resistor: 'widerstand.webp',
    zn: 'blech-zink.webp',
    cu: 'blech-kupfer.webp',
    ag: 'blech-silber.webp',
    fe: 'blech-eisen.webp',
    ni: 'blech-nickel.webp',
    pb: 'blech-blei.webp',
    sn: 'blech-zinn.webp',
    mg: 'blech-magnesium.webp',
    al: 'blech-aluminium.webp',
    pt: 'blech-platin.webp',
  },
  groups: [
    { id: 'cell', label: L('Halbzellen', 'Half-cells') },
    { id: 'circuit', label: L('Stromkreis', 'Circuit') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Set-up') },
        { value: 'teilchen', label: L('Teilchen', 'Particles') },
        { value: 'doppel', label: L('Doppelschicht', 'Double layer') },
        { value: 'betrieb', label: L('Betrieb', 'Operation') },
        { value: 'energie', label: L('Energie', 'Energy') },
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
      help: (v) => (v.lvl === 'adv' ? L('Konzentrationen, Volumen, Temperatur und Platin-Halbzellen frei wählbar.', 'Concentrations, volume, temperature and platinum half-cells can be chosen.') : null),
    },
    { key: 'l', type: 'choice', label: L('Linke Halbzelle', 'Left half-cell'), options: cellOptions, default: 'zn', group: 'cell', display: 'menu' },
    { key: 'r', type: 'choice', label: L('Rechte Halbzelle', 'Right half-cell'), options: cellOptions, default: 'cu', group: 'cell', display: 'menu' },
    { key: 'cl', type: 'number', label: L('Konzentration links', 'Concentration left'), min: -3, max: 0.3, step: 0.1, default: 0, display: concDisplay, group: 'cell', visibleIf: isAdv },
    { key: 'cr', type: 'number', label: L('Konzentration rechts', 'Concentration right'), min: -3, max: 0.3, step: 0.1, default: 0, display: concDisplay, group: 'cell', visibleIf: isAdv },
    { key: 'vol', type: 'number', label: L('Volumen je Halbzelle', 'Volume per half-cell'), min: 50, max: 500, step: 10, default: 100, unit: 'mL', group: 'cell', visibleIf: (v) => isAdv(v) && inMode('aufbau', 'betrieb', 'energie')(v) },
    { key: 'mass', type: 'number', label: L('Masse je Metallelektrode', 'Mass per metal electrode'), min: 1, max: 50, step: 1, default: 10, unit: 'g', group: 'cell', visibleIf: (v) => isAdv(v) && inMode('betrieb')(v) },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 60, step: 1, default: 25, unit: '°C', group: 'cell', visibleIf: (v) => isAdv(v) && inMode('betrieb', 'energie', 'aufbau')(v) },
    { key: 'bridge', type: 'boolean', label: L('Salzbrücke eingesetzt', 'Salt bridge in place'), default: true, group: 'circuit' },
    {
      key: 'load',
      type: 'choice',
      label: L('Angeschlossen', 'Connected'),
      options: [
        { value: 'meter', label: L('Messgerät', 'Voltmeter') },
        { value: 'resistor', label: L('Widerstand', 'Resistor') },
        { value: 'motor', label: L('Motor', 'Motor') },
        { value: 'bulb', label: L('Glühlampe', 'Bulb') },
      ],
      default: 'meter',
      group: 'circuit',
    },
    { key: 'R', type: 'number', label: L('Widerstand R', 'Resistance R'), min: 1, max: 100, step: 1, default: 10, unit: 'Ω', group: 'circuit', visibleIf: (v) => v.load === 'resistor' },
    { key: 'flip', type: 'boolean', label: L('Messgerät umgekehrt anschließen', 'Connect meter the other way round'), default: false, group: 'circuit', visibleIf: (v) => v.load === 'meter' && inMode('aufbau', 'betrieb')(v) },
    { key: 'area', type: 'number', label: L('Eintauchfläche der Elektroden', 'Immersed electrode area'), min: 2, max: 50, step: 1, default: 10, unit: 'cm²', group: 'circuit', visibleIf: inMode('aufbau', 'betrieb') },
    { key: 'speed', type: 'choice', label: L('Zeitraffer', 'Time-lapse'), options: SPEEDS, default: '3600', group: 'circuit', visibleIf: inMode('betrieb', 'aufbau') },
    { key: 'roles', type: 'boolean', label: L('Anode, Kathode und Pole beschriften', 'Label anode, cathode and poles'), default: true, group: 'show', spoiler: true },
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen: Wo ist der Minuspol?', 'Predict first: where is the negative pole?'), default: false, group: 'show', visibleIf: inMode('aufbau') },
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
      visibleIf: (v) => v.ask === true && inMode('aufbau')(v),
    },
    { key: 'states', type: 'boolean', label: L('Zustandsangaben (s), (aq), (g)', 'State symbols (s), (aq), (g)'), default: true, group: 'show' },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'U', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'poles', label: L('Minuspol (Anode)', 'Negative pole (anode)'), spoiler: true, ignoresResultsParam: true },
    { key: 'eq', label: L('Gesamtreaktion', 'Overall reaction'), spoiler: true, ignoresResultsParam: true },
    { key: 'I', label: L('Stromstärke', 'Current') },
    { key: 'run', label: L('Betrieb', 'Operation') },
    { key: 'mass', label: L('Elektroden', 'Electrodes'), spoiler: true },
    { key: 'limit', label: L('Geht zuerst aus', 'Runs out first'), spoiler: true },
    { key: 'dG', label: L('Freie Reaktionsenthalpie', 'Gibbs energy'), spoiler: true },
    { key: 'K', label: L('Gleichgewichtskonstante', 'Equilibrium constant'), spoiler: true },
  ],
  presets: [
    { id: 'daniell', label: L('Daniell-Element (Zn/Cu)', 'Daniell cell (Zn/Cu)'), values: {} },
    { id: 'no-bridge', label: L('Ohne Salzbrücke', 'Without salt bridge'), values: { bridge: false, load: 'motor', mode: 'teilchen' } },
    { id: 'swapped', label: L('Halbzellen vertauscht', 'Half-cells swapped'), values: { l: 'cu', r: 'zn' } },
    { id: 'zn-ag', label: L('Zink-Silber-Zelle', 'Zinc–silver cell'), values: { r: 'ag' } },
    { id: 'she-cu', label: L('Kupfer gegen Wasserstoff', 'Copper vs hydrogen'), values: { lvl: 'adv', l: 'h', r: 'cu' } },
    { id: 'she-zn', label: L('Zink gegen Wasserstoff', 'Zinc vs hydrogen'), values: { lvl: 'adv', l: 'zn', r: 'h' } },
    { id: 'pb-cu', label: L('Blei/Kupfer', 'Lead/copper'), values: { l: 'pb', r: 'cu' } },
    { id: 'ni-cl', label: L('Nickel/Chlor', 'Nickel/chlorine'), values: { lvl: 'adv', l: 'ni', r: 'cl2' } },
    { id: 'redox-pt', label: L('Redoxzelle Sn²⁺/Fe³⁺ (Platin)', 'Redox cell Sn²⁺/Fe³⁺ (platinum)'), values: { lvl: 'adv', l: 'sn4', r: 'fe3' } },
    { id: 'run', label: L('Daniell im Betrieb bis zum Gleichgewicht', 'Daniell cell running to equilibrium'), values: { mode: 'betrieb', lvl: 'adv', load: 'resistor', R: 10, speed: '36000' } },
    { id: 'zinc-gone', label: L('Zink zuerst verbraucht', 'Zinc used up first'), values: { mode: 'betrieb', lvl: 'adv', load: 'resistor', R: 5, mass: 3, vol: 500, cr: 0.3, speed: '36000' } },
    { id: 'area', label: L('Kleine gegen große Elektrode', 'Small vs large electrode'), values: { mode: 'betrieb', load: 'motor', area: 2 } },
    { id: 'mg-cu', label: L('Magnesium/Kupfer', 'Magnesium/copper'), values: { l: 'mg', r: 'cu', load: 'bulb' } },
    { id: 'particles', label: L('Teilchen: wer wandert wo?', 'Particles: who moves where?'), values: { mode: 'teilchen', load: 'motor' } },
    { id: 'layer', label: L('Doppelschicht Zink und Kupfer', 'Double layer zinc and copper'), values: { mode: 'doppel' } },
    { id: 'energy', label: L('Energie des Daniell-Elements', 'Energy of the Daniell cell'), values: { mode: 'energie', lvl: 'adv' } },
  ],
  actions: [{ id: 'swap', label: L('Halbzellen tauschen', 'Swap half-cells'), visibleIf: (v) => v.mode !== 'doppel' }],
  hint: (v) =>
    v.mode === 'aufbau' && v.ask
      ? L('Tippe auf die Elektrode, die du für den Minuspol hältst.', 'Tap the electrode you think is the negative pole.')
      : v.mode === 'aufbau'
        ? L('Tippe auf eine Elektrode: Ihre Teilgleichung wird hervorgehoben.', 'Tap an electrode to highlight its half-equation.')
        : v.mode === 'teilchen'
          ? L('Abspielen: Die Zähler unten zeigen, welche Teilchen durch Draht und Salzbrücke gehen.', 'Play: the counters at the bottom show which particles pass through the wire and the salt bridge.')
          : v.mode === 'doppel'
            ? L('Modell, nicht maßstäblich: In Wirklichkeit gehen nur winzige Stoffmengen in Lösung.', 'Model, not to scale: in reality only tiny amounts go into solution.')
            : v.mode === 'betrieb'
              ? L('Abspielen startet die Entladung im Zeitraffer; die Zeitachse ist echt.', 'Play starts the discharge in time-lapse; the time axis is real.')
              : L('Wer vorher in „Betrieb“ entladen hat, sieht hier die Energiebilanz.', 'After a discharge in “Operation”, the energy balance appears here.'),
  strings: {
    de: { canvas: 'Galvanische Zelle mit zwei Halbzellen, Salzbrücke und Verbraucher; daneben Gleichungen oder Diagramme.' },
    en: { canvas: 'Galvanic cell with two half-cells, salt bridge and load; equations or charts alongside.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang;
    const de = lang === 'de';
    const tr = (l: { de: string; en: string }) => l[lang];
    let colors: AtomColors = readAtomColors();

    // Zustand des Betriebs
    let cell: Cell;
    let run: RunState = initialRun();
    let history: { t: number; U0: number; U: number; I: number; cL: number; cR: number }[] = [];
    let animTime = 0;
    let motorAngle = 0;
    let highlight: Side | null = null;
    let layout: ReturnType<typeof sceneLayout> | null = null;

    const setupFromParams = (): CellSetup => ({
      left: { option: halfCellOption(p.l), c: p.lvl === 'adv' ? 10 ** p.cl : 1, V: (p.lvl === 'adv' ? p.vol : 100) / 1000, mass: p.lvl === 'adv' ? p.mass : 10 },
      right: { option: halfCellOption(p.r), c: p.lvl === 'adv' ? 10 ** p.cr : 1, V: (p.lvl === 'adv' ? p.vol : 100) / 1000, mass: p.lvl === 'adv' ? p.mass : 10 },
      T: p.lvl === 'adv' ? p.T + 273.15 : 298.15,
      area: p.area,
      bridge: p.bridge,
    });

    const loadR = () => loadResistance(p.load as LoadKind, p.R);

    const resetRun = () => {
      cell = createCell(setupFromParams());
      run = initialRun();
      history = [sample()];
    };

    function currentState(): { left: Record<string, number>; right: Record<string, number>; massL: number; massR: number } {
      const st = compartmentsAt(cell, run.ne);
      return {
        left: concentrations(st.left, cell.setup.left.V),
        right: concentrations(st.right, cell.setup.right.V),
        massL: st.left.metal,
        massR: st.right.metal,
      };
    }

    function sample() {
      const R = loadR();
      const cs = currentState();
      const ionL = cell.setup.left.option.ions[0]!;
      const ionR = cell.setup.right.option.ions[0]!;
      return { t: run.t, U0: voltageAt(cell, run.ne), U: terminalVoltage(cell, run.ne, R), I: currentAt(cell, run.ne, R), cL: cs.left[ionL] ?? 0, cR: cs.right[ionR] ?? 0 };
    }

    /** Hat die Zelle überhaupt eine Spannung (zu Beginn)? Gleiche Halbzellen: nein. */
    const active = () => voltageAt(cell, 0) > 1e-9;

    const analysis = (): CellAnalysis => {
      const cs = currentState();
      const a = analyzeCell(cell.setup.left.option, cell.setup.right.option, cs.left, cs.right, cell.setup.T);
      // Im Gleichgewicht kann die Rechnung die Seiten wegen Rundung vertauschen.
      // Die Richtung legt die Zelle beim Start fest; dann gilt U = 0 und Q = K.
      if (run.ne > 0 && a.cathode !== cell.cathode) {
        const start = analyzeCell(cell.setup.left.option, cell.setup.right.option, concentrations(cell.start.left, cell.setup.left.V), concentrations(cell.start.right, cell.setup.right.V), cell.setup.T);
        return { ...start, eLeft: a.eLeft, eRight: a.eRight, U: 0, dG: 0, Q: start.K, meterLeftToRight: 0 };
      }
      return a;
    };

    const fmtV = (v: number) => `${ctx.fmt.fixed(v, 2)} V`;
    const fmtKJ = (v: number) => `${ctx.fmt.num(v, 1)} kJ/mol`;
    const fmtK = (v: number) => sci(v, lang, 2);
    const fmtTime = (s: number) => (s < 3600 ? `${ctx.fmt.num(s / 60, 0)} min` : `${ctx.fmt.num(s / 3600, s < 36000 ? 1 : 0)} h`);
    const fmtI = (a: number) => (a <= 0 ? '0 A' : a < 1e-3 ? `${sci(a * 1e6, lang, 2)} µA` : `${ctx.fmt.num(a * 1000, 1)} mA`);

    /** Fließt im Stromkreis merklich Strom? */
    const flowing = () => p.bridge && p.load !== 'meter' && currentAt(cell, run.ne, loadR()) > 1e-6 && run.done === 'running';

    const stopReason = (): string | null => {
      if (!p.bridge) return de ? 'Ohne Salzbrücke ist der Stromkreis offen: kein Strom.' : 'Without the salt bridge the circuit is open: no current.';
      if (p.load === 'meter') return de ? 'Am Messgerät fließt fast kein Strom (es misst nur die Spannung).' : 'Almost no current flows through the voltmeter (it only measures voltage).';
      if (run.done === 'equilibrium') return de ? 'Gleichgewicht erreicht: U = 0, kein Strom mehr.' : 'Equilibrium reached: U = 0, no more current.';
      if (run.done === 'metal') return de ? 'Die Anode hat sich aufgelöst: Stromkreis unterbrochen.' : 'The anode has dissolved: circuit broken.';
      if (voltageAt(cell, run.ne) < 1e-9) return de ? 'Keine Spannung zwischen gleichen Halbzellen.' : 'No voltage between identical half-cells.';
      return null;
    };

    /** Ohne Salzbrücke: Wie wenig Ladung reicht, bis die Gegenspannung die Zellspannung erreicht (Kugel mit r = 5 cm). */
    const noBridgeText = (): string => {
      // Im Aufgabenmodus ist die Erklärung die Lösung
      if (ctx.isHiddenByTask('poles')) return de ? 'Ohne Salzbrücke fließt kein Strom. Warum?' : 'No current flows without the salt bridge. Why?';
      const U = voltageAt(cell, run.ne);
      const n = sci(chargeWithoutBridge(U), lang, 1);
      return de
        ? `Ohne Salzbrücke fließt kein Strom. Schon ${n} mol Elektronen würden die Lösungen so aufladen, dass ihre Gegenspannung die Zellspannung erreicht.`
        : `Without the salt bridge no current flows. Just ${n} mol of electrons would charge the solutions until their counter-voltage equals the cell voltage.`;
    };

    const meterText = (): string => {
      if (!p.bridge) return ctx.fmt.fixed(0, 2);
      const a = analysis();
      const v = p.flip ? -a.meterLeftToRight : a.meterLeftToRight;
      return ctx.isHidden('U') ? '?' : ctx.fmt.fixed(v, 2);
    };

    const sceneImages = (): SceneImages => ({
      bench: ctx.images.get('bench'),
      voltmeter: ctx.images.get('voltmeter'),
      bulb: ctx.images.get('bulb'),
      motor: ctx.images.get('motor'),
      resistor: ctx.images.get('resistor'),
      plate: (sym: string) => ctx.images.get(sym.toLowerCase()),
    });

    const halfView = (side: Side): HalfView => {
      const opt = side === 'left' ? cell.setup.left.option : cell.setup.right.option;
      const cs = currentState();
      const conc = side === 'left' ? cs.left : cs.right;
      const start = side === 'left' ? cell.start.left.metal : cell.start.right.metal;
      const now = side === 'left' ? cs.massL : cs.massR;
      const colorIon = opt.key === 'fe3' ? 'Fe^3+' : opt.ions[0]!;
      return {
        option: opt,
        c: conc[opt.ions[0]!] ?? 0,
        colorC: conc[colorIon] ?? 0,
        massFraction: start > 0 ? now / start : 1,
        deposit: start > 0 ? Math.max(0, now - start) / start : 0,
      };
    };

    /** Rollen (Anode/Kathode) verdeckt? Im Aufgabenmodus bis zum Aufdecken, bei Vorhersage bis zum Tippen. */
    const rolesHidden = () => ctx.isHiddenByTask('poles') || !p.roles || (p.ask && p.pred === 'none' && p.mode === 'aufbau');

    /**
     * Welcher Reaktionspartner zuerst verbraucht ist (Fehlvorstellung „leer,
     * wenn das Zink weg ist“): im Daniell-Element meist Cu²⁺, Zink bleibt übrig.
     */
    const limitText = (): string => {
      const lim = cell.limiting;
      const side = lim.side === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right';
      const what = lim.metal ? `${lim.species}${de ? '-Elektrode' : ' electrode'}` : speciesText(lim.species);
      const f = finalElectrons(cell);
      if (f.reason === 'equilibrium') {
        return de
          ? `${what} (${side}), bis auf einen Rest im Gleichgewicht`
          : `${what} (${side}), except for a remainder at equilibrium`;
      }
      return de ? `${what} (${side}), danach ist der Stromkreis unterbrochen` : `${what} (${side}); then the circuit is broken`;
    };

    const updateReadouts = () => {
      const a = analysis();
      const R = loadR();
      const anodeOpt = a.anode === 'left' ? cell.setup.left.option : cell.setup.right.option;
      const same = !active();
      if (!p.bridge) ctx.readout('U', de ? 'U = 0 V (Stromkreis offen)' : 'U = 0 V (circuit open)');
      else if (p.load === 'meter') ctx.readout('U', `U = ${fmtV(p.flip ? -a.meterLeftToRight : a.meterLeftToRight)}`);
      else ctx.readout('U', `U = ${fmtV(terminalVoltage(cell, run.ne, R))} ${de ? '(Klemmenspannung)' : '(terminal voltage)'} · ${de ? 'Leerlauf' : 'open circuit'} ${fmtV(a.U)}`);
      ctx.readout('poles', same ? (de ? 'keiner (U = 0)' : 'none (U = 0)') : `${tr(anodeOpt.name)} (${a.anode === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right'})`);
      ctx.readout('eq', same ? '–' : eqText(a.reaction.overall, p.states));
      const I = currentAt(cell, run.ne, R);
      ctx.readout('I', p.bridge ? `I = ${fmtI(I)} · R${'ᵢ'} = ${ctx.fmt.num(internalResistance(cell.setup), 0)} Ω` : 'I = 0 A');
      if (p.mode === 'betrieb' || run.t > 0) {
        ctx.readout('run', `t = ${fmtTime(run.t)} · Q = ${ctx.fmt.num(run.Q, 0)} C · W = ${ctx.fmt.num(run.W / 1000, 2)} kJ`);
      } else ctx.readout('run', null);
      const parts: string[] = [];
      for (const side of ['left', 'right'] as const) {
        const opt = side === 'left' ? cell.setup.left.option : cell.setup.right.option;
        if (!opt.metal) continue;
        const cs = currentState();
        const m = (side === 'left' ? cs.massL : cs.massR) * molarMassOf(opt.metal);
        parts.push(`${opt.metal}: ${ctx.fmt.num(m, 2)} g`);
      }
      ctx.readout('limit', p.mode === 'betrieb' && active() && p.bridge ? limitText() : null);
      ctx.readout('mass', parts.length && (p.mode === 'betrieb' || run.t > 0) ? parts.join(' · ') : null);
      if (p.mode === 'energie' || p.lvl === 'adv') {
        ctx.readout('dG', same ? '–' : `ΔᵣG° = ${fmtKJ(a.dG0)} · ΔᵣG = ${fmtKJ(a.dG)}`);
        ctx.readout('K', same ? '–' : `K = ${fmtK(a.K)}`);
      } else {
        ctx.readout('dG', null);
        ctx.readout('K', null);
      }
    };

    // Antippen der Elektroden
    new TapTarget(surface, {
      hit: (x, y) => {
        if (p.mode !== 'aufbau' || !layout || ctx.locked) return null;
        for (const side of ['left', 'right'] as const) {
          const e = layout.electrode[side];
          const b = layout.beaker[side];
          if (x > e.x - Math.max(24, e.w) && x < e.x + Math.max(24, e.w) && y > e.y - 12 && y < b.y) return side;
        }
        return null;
      },
      onTap: (id) => {
        const side = id as Side;
        if (p.ask) ctx.set({ pred: side });
        highlight = highlight === side ? null : side;
        ctx.requestRender();
      },
    });

    const keyTargets = () => {
      if (p.mode !== 'aufbau' || !layout) {
        ctx.setKeyTargets([]);
        return;
      }
      ctx.setKeyTargets(
        (['left', 'right'] as const).map((side) => {
          const e = layout!.electrode[side];
          return {
            id: side,
            label: `${de ? 'Elektrode' : 'Electrode'} ${tr((side === 'left' ? cell.setup.left : cell.setup.right).option.name)}`,
            rect: { x: e.x - 24, y: e.y - 12, w: 48, h: e.h + 24 },
            activate: () => {
              if (p.ask) ctx.set({ pred: side });
              highlight = side;
              ctx.requestRender();
            },
          };
        }),
      );
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    /** Hinweis oben in der Szene, bei Bedarf mehrzeilig (schmale Fenster). */
    let statusLines = 0;
    function drawStatus(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, text: string, color: string) {
      const font = `700 13px ${t.font}`;
      const lines = wrapLines(g, text, box.w - 36, font);
      statusLines = lines.length;
      g.save();
      g.font = font;
      const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 20;
      g.restore();
      plate(g, t.bg, box.x + box.w / 2, box.y + 4, w, lines.length * 17 + 4);
      lines.forEach((line, i) => subText(g, line, box.x + box.w / 2, box.y + 14 + i * 17, { size: 13, family: t.font, weight: 700, color }));
    }

    /** Hinweis oben in der Szene (Vorhersage, Aufforderung oder Grund, warum kein Strom fließt). */
    function statusText(t: ChemTheme, width: number): { text: string; color: string } | null {
      const a = analysis();
      const predicted = p.ask && p.pred !== 'none' && p.mode === 'aufbau' ? (p.pred as Side) : null;
      // Rückmeldung zur Vorhersage
      if (predicted && active()) {
        const right = predicted === a.anode;
        return {
          text: right ? (de ? 'Richtig: Dort wird oxidiert, dort entstehen die Elektronen.' : 'Correct: oxidation happens there, electrons are released.') : de ? 'Nicht ganz: Minuspol ist die Elektrode, an der oxidiert wird.' : 'Not quite: the negative pole is where oxidation happens.',
          color: right ? t.series[2]! : t.series[1]!,
        };
      }
      if (p.ask && p.pred === 'none' && p.mode === 'aufbau') return { text: de ? 'Wo ist der Minuspol? Tippe auf eine Elektrode.' : 'Where is the negative pole? Tap an electrode.', color: t.series[3]! };
      const reason = p.mode === 'betrieb' || p.load !== 'meter' ? stopReason() : !p.bridge ? stopReason() : null;
      // Schmal: kurzer Hinweis in einer Zeile, damit die Anzeige des Messgeräts frei bleibt
      const short = width < 420 && p.load === 'meter' && p.bridge ? (de ? 'Messgerät: fast kein Strom.' : 'Voltmeter: almost no current.') : null;
      return reason ? { text: short ?? reason, color: t.series[3]! } : null;
    }

    function renderScene(g: CanvasRenderingContext2D, t: ChemTheme, box: Box) {
      statusLines = 0;
      const a = analysis();
      const R = loadR();
      const I = currentAt(cell, run.ne, R);
      const P = I * I * R;
      const predicted = p.ask && p.pred !== 'none' && p.mode === 'aufbau' ? (p.pred as Side) : null;
      const status = statusText(t, box.w);
      // Schmal bekommt der Hinweis einen eigenen Streifen über der Szene, sonst deckt er das Messgerät ab
      const strip = status && box.w < 420 ? wrapLines(g, status.text, box.w - 36, `700 13px ${t.font}`).length * 17 + 10 : 0;
      layout = drawScene(g, {
        ...box,
        y: box.y + strip,
        h: box.h - strip,
        theme: t,
        lang,
        left: halfView('left'),
        right: halfView('right'),
        bridge: p.bridge,
        load: p.load as LoadKind,
        meterText: meterText(),
        meterFlipped: p.flip,
        cathode: active() && p.bridge ? a.cathode : null,
        showRoles: !rolesHidden(),
        flow: animTime * (0.12 + 0.5 * Math.min(1, I / 0.05)),
        flowing: flowing(),
        bulbBrightness: p.load === 'bulb' ? bulbBrightness(P) : 0,
        motorAngle,
        resistorLabel: `${ctx.fmt.num(p.R, 0)} Ω`,
        images: sceneImages(),
        highlight,
        predicted,
        time: animTime,
      });
      if (status) drawStatus(g, t, box, status.text, status.color);
    }

    /** Verlauf vorausgerechnet (nur solange noch nichts gelaufen ist): blasse Vorschaukurven. */
    function previewRun(tMax: number, R: number): typeof history {
      if (run.t > 0 || !p.bridge) return [];
      const ionL = cell.setup.left.option.ions[0]!;
      const ionR = cell.setup.right.option.ions[0]!;
      let r = initialRun();
      const out: typeof history = [];
      for (let i = 0; i <= 80; i++) {
        if (i > 0) r = advance(cell, r, tMax / 80, R);
        const cs = compartmentsAt(cell, r.ne);
        const cLeft = concentrations(cs.left, cell.setup.left.V)[ionL] ?? 0;
        const cRight = concentrations(cs.right, cell.setup.right.V)[ionR] ?? 0;
        out.push({ t: (tMax * i) / 80, U0: voltageAt(cell, r.ne), U: terminalVoltage(cell, r.ne, R), I: currentAt(cell, r.ne, R), cL: cLeft, cR: cRight });
      }
      return out;
    }

    function renderBetriebCharts(g: CanvasRenderingContext2D, t: ChemTheme, box: Box) {
      const R = loadR();
      const f = finalElectrons(cell);
      // Zeitachse: Laufzeit bis zum Ende, geschätzt mit dem Anfangsstrom (mindestens bis jetzt)
      const I0 = currentAt(cell, 0, R);
      const est = Number.isFinite(f.ne) && I0 > 0 ? (f.ne * 96485.33212) / I0 : 10 * 3600;
      // Mit dem Messgerät als Last fließt kaum Strom: Die Schätzung ergäbe zehntausende Stunden und eine
      // unlesbare Achse. Darum höchstens 100 h – läuft die Entladung länger, wächst die Achse mit run.t.
      const tMax = Math.max(run.t * 1.05, Math.min(est * 1.15, 100 * 3600), 3600);
      const hours = tMax / 3600;
      const pts = (fn: (h: (typeof history)[number]) => number): [number, number][] => history.map((h) => [h.t / 3600, fn(h)]);
      const ahead = previewRun(tMax, R);
      const pre = (fn: (h: (typeof history)[number]) => number, color: string) => (ahead.length ? [{ label: '', color: withAlpha(color, 0.35), points: ahead.map((h): [number, number] => [h.t / 3600, fn(h)]), dash: [2, 5], preview: true }] : []);
      const note = ahead.length ? (de ? 'Vorschau (gepunktet)' : 'preview (dotted)') : undefined;
      const gap = 8;
      // Schmal: Strom nur als Messwert, zwei Diagramme
      const showI = box.h >= 420;
      const n = showI ? 3 : 2;
      const ch = (box.h - gap * (n - 1)) / n;
      const U0 = Math.max(0.2, voltageAt(cell, 0) * 1.1);
      drawChart(g, { x: box.x, y: box.y, w: box.w, h: ch }, {
        theme: t,
        title: de ? 'Spannung' : 'Voltage',
        xLabel: 't in h',
        yLabel: 'U in V',
        xMax: hours,
        yMin: 0,
        yMax: U0,
        series: [
          ...pre((h) => h.U, t.series[0]!),
          { label: de ? 'Leerlauf' : 'open circuit', color: t.series[5]!, points: pts((h) => h.U0), dash: [5, 3] },
          { label: de ? 'Klemme' : 'terminal', color: t.series[0]!, points: pts((h) => h.U) },
        ],
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => ctx.fmt.num(v, 1),
        marker: run.t / 3600,
        note,
      });
      if (run.done !== 'running') {
        const end = run.done === 'equilibrium' ? (de ? 'Gleichgewicht: U = 0' : 'equilibrium: U = 0') : de ? 'Anode aufgelöst' : 'anode dissolved';
        subText(g, end, box.x + box.w - 16, box.y + ch * 0.45, { size: 11.5, family: t.font, weight: 700, color: t.series[3]!, align: 'right', halo: t.bg, haloWidth: 3 });
      }
      const Imax = Math.max(1, ...history.map((h) => h.I * 1000), ...ahead.map((h) => h.I * 1000)) * 1.15;
      if (showI) drawChart(g, { x: box.x, y: box.y + ch + gap, w: box.w, h: ch }, {
        theme: t,
        title: de ? 'Stromstärke' : 'Current',
        xLabel: 't in h',
        yLabel: 'I in mA',
        xMax: hours,
        yMin: 0,
        yMax: Imax,
        series: [...pre((h) => h.I * 1000, t.series[1]!), { label: 'I', color: t.series[1]!, points: pts((h) => h.I * 1000) }],
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => ctx.fmt.num(v, Imax < 4 ? 1 : 0),
        marker: run.t / 3600,
      });
      const ionL = cell.setup.left.option.ions[0]!;
      const ionR = cell.setup.right.option.ions[0]!;
      const cMax = Math.max(0.1, ...[...history, ...ahead].map((h) => Math.max(h.cL, h.cR))) * 1.15;
      drawChart(g, { x: box.x, y: box.y + (n - 1) * (ch + gap), w: box.w, h: ch }, {
        theme: t,
        title: de ? 'Konzentrationen' : 'Concentrations',
        xLabel: 't in h',
        yLabel: 'c in mol/L',
        xMax: hours,
        yMin: 0,
        yMax: cMax,
        series: [
          ...pre((h) => h.cL, t.series[4]!),
          ...pre((h) => h.cR, t.series[2]!),
          { label: ionLabelOf(ionL), color: t.series[4]!, points: pts((h) => h.cL) },
          { label: ionLabelOf(ionR), color: t.series[2]!, points: pts((h) => h.cR) },
        ],
        fmtX: (v) => ctx.fmt.num(v, 0),
        fmtY: (v) => ctx.fmt.num(v, 1),
        marker: run.t / 3600,
      });
    }

    function ionLabelOf(src: string) {
      return src.replace('^', '').replace(/(\d)\+$/, '$1+').replace('2+', '²⁺').replace('3+', '³⁺').replace('4+', '⁴⁺').replace(/\+$/, '⁺').replace(/-$/, '⁻');
    }

    /**
     * Energiebilanz des bisherigen Betriebs: umgesetzte Stoffmenge, frei
     * gewordene Energie (∫U·I dt = ∫ΔE·F dn), davon am Verbraucher und als Wärme
     * im Innenwiderstand. Nur, wenn schon Strom geflossen ist.
     */
    function runBalance(z: number) {
      if (run.ne <= 0) return [];
      const hide = ctx.isHidden('dG');
      const kJ = (j: number) => `${ctx.fmt.num(j / 1000, j < 100 ? 3 : 2)} kJ`;
      return [
        {
          label: de ? `Bisher im Betrieb (t = ${fmtTime(run.t)}, Umsatz ${sci(run.ne / z, lang, 2)} mol)` : `So far in operation (t = ${fmtTime(run.t)}, extent ${sci(run.ne / z, lang, 2)} mol)`,
          text: de
            ? `W = ${kJ(run.W)}, davon Verbraucher ${kJ(run.Wload)}, Wärme in der Zelle ${kJ(run.W - run.Wload)}`
            : `W = ${kJ(run.W)}: load ${kJ(run.Wload)}, heat in the cell ${kJ(run.W - run.Wload)}`,
          hidden: hide,
        },
      ];
    }

    function renderEnergy(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, narrow: boolean) {
      const a = analysis();
      const opts = {
        theme: t,
        lang,
        analysis: a,
        left: cell.setup.left.option,
        right: cell.setup.right.option,
        showStandard: p.lvl === 'adv',
        hideValues: ctx.isHidden('dG'),
        fmtV,
        fmtKJ,
        fmtK,
        z: a.reaction.z,
        T: cell.setup.T,
        runLines: runBalance(a.reaction.z),
      };
      if (!active()) {
        drawLinesCard(g, t, box, de ? 'Energie' : 'Energy', [{ text: de ? 'Keine Spannung: Beide Halbzellen haben dasselbe Potenzial.' : 'No voltage: both half-cells have the same potential.' }]);
        return;
      }
      // Mit Bilanz des Betriebs braucht der Rechenweg mehr Platz
      const h1 = box.h * (opts.runLines.length ? 0.33 : narrow ? 0.46 : 0.5);
      drawLadder(g, { x: box.x, y: box.y, w: box.w, h: h1 }, opts);
      drawLinesCard(g, t, { x: box.x, y: box.y + h1 + 10, w: box.w, h: box.h - h1 - 10 }, de ? 'Rechenweg' : 'Calculation', energyLines(opts), t.series[3]);
    }

    return {
      update(changed, source) {
        const structural = ['l', 'r', 'cl', 'cr', 'vol', 'mass', 'T', 'lvl', 'area', 'bridge'];
        if (!cell || structural.some((k) => changed.has(k))) {
          resetRun();
          highlight = null;
        }
        if (changed.has('load') || changed.has('R')) history.push(sample());
        // Neue Zelle gewählt: Vorhersage zurücksetzen (nur bei Bedienung von Hand)
        if (source === 'input' && (changed.has('l') || changed.has('r')) && p.pred !== 'none') ctx.set({ pred: 'none' });
        colors = readAtomColors();
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        animTime += dt;
        const R = loadR();
        const I = currentAt(cell, run.ne, R);
        if (p.load === 'motor') motorAngle += dt * motorSpeed(terminalVoltage(cell, run.ne, R)) * Math.PI * 2;
        if ((p.mode === 'betrieb' || p.mode === 'aufbau') && p.load !== 'meter' && I > 0 && run.done === 'running') {
          run = advance(cell, run, dt * Number(p.speed), R);
          const last = history[history.length - 1];
          if (!last || run.t - last.t > 60 || run.done !== 'running') history.push(sample());
          if (history.length > 1500) history = history.filter((_, i) => i % 2 === 0 || i === history.length - 1);
          updateReadouts();
        }
      },
      resetTime() {
        animTime = 0;
        motorAngle = 0;
        run = initialRun();
        history = [sample()];
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        // Schmal heißt hochkant (Handy); die Breite allein sagt wegen des Zooms wenig
        const narrow = W / H < 1.2;
        const pad = 10;
        if (p.mode === 'teilchen') {
          const a = analysis();
          drawParticleView(g, {
            x: pad,
            y: pad,
            w: W - 2 * pad,
            h: H - 2 * pad,
            theme: t,
            colors,
            lang,
            left: cell.setup.left.option,
            right: cell.setup.right.option,
            cathode: active() ? a.cathode : null,
            zAnode: a.reaction.oxidation.products.find((x) => x.formula.electron)?.coefficient ?? 2,
            zCathode: a.reaction.reduction.reactants.find((x) => x.formula.electron)?.coefficient ?? 2,
            time: animTime,
            flowing: flowing(),
            bridge: p.bridge,
            stopReason: flowing() ? null : !p.bridge ? noBridgeText() : stopReason(),
            showCounters: true,
            showRoles: !rolesHidden(),
          });
          keyTargets();
          return;
        }
        if (p.mode === 'doppel') {
          const cs = currentState();
          const opt = { left: cell.setup.left.option, right: cell.setup.right.option };
          drawDoubleLayerView(g, {
            x: pad,
            y: pad,
            w: W - 2 * pad,
            h: H - 2 * pad,
            theme: t,
            colors,
            lang,
            ...opt,
            eLeft: analyzeCell(opt.left, opt.right, cs.left, cs.right, cell.setup.T).eLeft,
            eRight: analyzeCell(opt.left, opt.right, cs.left, cs.right, cell.setup.T).eRight,
            time: animTime,
            showValues: !ctx.isHidden('U'),
            fmtV,
          });
          keyTargets();
          return;
        }
        // Szene + Seitenfeld
        const frac = p.mode === 'energie' ? 0.45 : 0.55;
        const split = p.mode === 'aufbau' ? 0.46 : 0.4;
        const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * split - 22 } : { x: 0, y: 0, w: W * frac, h: H };
        const panelBox: Box = narrow ? { x: pad, y: H * split + 8, w: W - 2 * pad, h: H * (1 - split) - 8 - pad } : { x: W * frac + 6, y: pad, w: W * (1 - frac) - 6 - pad, h: H - 2 * pad };
        if (p.mode === 'energie') {
          // Schmal: nur Leiter und Rechenweg, die Zelle steht schon in „Aufbau“
          if (narrow) renderEnergy(g, t, { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad }, narrow);
          else {
            renderScene(g, t, sceneBox);
            renderEnergy(g, t, panelBox, narrow);
          }
        } else if (p.mode === 'betrieb') {
          renderScene(g, t, sceneBox);
          renderBetriebCharts(g, t, panelBox);
        } else {
          renderScene(g, t, sceneBox);
          const a = analysis();
          drawSetupPanel(g, panelBox, {
            theme: t,
            lang,
            analysis: a,
            left: cell.setup.left.option,
            right: cell.setup.right.option,
            hideRoles: rolesHidden(),
            hideValues: ctx.isHidden('U'),
            fmtV,
            states: p.states,
          });
          if (highlight && active()) {
            const isAnode = highlight === a.anode;
            const eq = isAnode ? a.reaction.oxidation : a.reaction.reduction;
            const txt = `${tr((highlight === 'left' ? cell.setup.left : cell.setup.right).option.name)}: ${rolesHidden() ? '?' : eqText(eq, p.states)}`;
            const y = sceneBox.y + 16 + statusLines * 17 + (statusLines ? 6 : 0);
            const lines = wrapLines(g, txt, sceneBox.w - 36, `700 13px ${t.font}`);
            g.save();
            g.font = `700 13px ${t.font}`;
            const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 20;
            g.restore();
            plate(g, t.bg, sceneBox.x + sceneBox.w / 2, y - 10, w, lines.length * 17 + 4);
            lines.forEach((line, i) => subText(g, line, sceneBox.x + sceneBox.w / 2, y + i * 17, { size: 13, family: t.font, weight: 700, color: t.text }));
          }
        }
        keyTargets();
      },
      action(id) {
        if (ctx.locked || id !== 'swap') return;
        // Seiten tauschen: Anode und Kathode wandern mit, die Spannung bleibt
        ctx.set({ l: p.r, r: p.l, cl: p.cr, cr: p.cl, pred: 'none' });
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

export type { Key };
export { massChange };
