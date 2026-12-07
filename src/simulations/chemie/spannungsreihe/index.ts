import { defineSimulation, drawCard, formatNumber, subText, Surface, TapTarget } from '../../../sim-core';
import { formatSci, type ChemTheme, type HalfCell } from '../../../sim-core/chem';
import { drawLadder, type LadderRow } from './ladder';
import { drawMeasureScene, drawMeasureTable } from './measure';
import {
  addMeasurement,
  FULL_SERIES,
  HALOGENS,
  halogenOption,
  halogenWithHalide,
  L,
  MEASURABLE,
  MEASURABLE_ADV,
  measuredValue,
  METAL_SERIES,
  metalInSolution,
  metalOption,
  METALS,
  NONMETAL_SERIES,
  pair,
  predict,
  seriesIds,
  seriesPairs,
  solutionOption,
  SOLUTIONS,
  type HalogenKey,
  type Measurement,
  type ReferenceKey,
  type SeriesKey,
} from './model';
import { halogenPanelLines, measurePanelLines, metalPanelLines, pairPanelLines, predictionFeedback, type PanelContext } from './panels';
import { drawHalogenScene, drawMatrix, drawMetalScene, metalIon, type MatrixCell, type MatrixMark } from './tubes';
import { drawButtonRow, drawLinesCard, eqText, inRect, linesCardHeight, plainVolt, signedVolt, type Box, type CanvasButton } from './util';

/**
 * Elektrochemische Spannungsreihe (Chemie, Schwerpunkt Nr. 4).
 *
 * Vier Ansichten mit gemeinsamer Leitfrage „Welche Redoxreaktion läuft
 * freiwillig ab?“:
 * - Reihe: Leiter der Redoxpaare (Metalle, Nichtmetalle, vertieft gemischt);
 *   zwei Paare antippen → Pfeil der freiwilligen Reaktion, Gleichung, ΔE°,
 *   vertieft ΔG° und K.
 * - Messen: Halbzelle gegen die Standard-Wasserstoff-Halbzelle (oder Kupfer)
 *   messen, Messwerte eintragen; die Tabelle ordnet sich zur Reihe.
 * - Metalle: Metallstreifen in Salzlösung oder Säure, erst vorhersagen, dann
 *   beobachten (Belag, Farbe, Bläschen), Teilchen-Lupe, Versuchsmatrix.
 * - Halogene: Halogenwasser zu Kaliumhalogenid, wahlweise mit Heptan.
 *
 * Rechenlogik in `model.ts`, Steckbrief `docs/chemie/steckbriefe/spannungsreihe.md`.
 * Alle Werte bei Standardbedingungen; Reaktionen laufen in der Simulation
 * gleich schnell (die Reihe sagt nichts über Geschwindigkeiten).
 */

type Lang = 'de' | 'en';

/** Kommazahl für Beschriftungen in Optionen (ohne ctx). */
const e0Detail = (c: HalfCell) => {
  const v = (lang: Lang) => `E° = ${formatNumber(c.E0, lang, { decimals: 2, fixed: true, signed: true })} V`;
  return L(v('de'), v('en'));
};

/** Alle Redoxpaare, die auf einer der Leitern vorkommen (Auswahl „Paar A/B“). */
const PAIR_IDS = Array.from(new Set<string>([...METAL_SERIES, ...NONMETAL_SERIES, ...FULL_SERIES]))
  .map(pair)
  .sort((a, b) => a.E0 - b.E0);
const pairOptions = PAIR_IDS.map((c) => ({ value: c.id, label: L(c.couple, c.couple.replace('(basisch)', '(basic)')), detail: e0Detail(c) }));

const measureOptions = [...MEASURABLE, ...MEASURABLE_ADV].map((id) => {
  const c = pair(id);
  return { value: id, label: L(c.couple, c.couple), detail: e0Detail(c) };
});

const inMode = (...modes: string[]) => (v: { mode?: unknown }) => modes.includes(String(v.mode));
const experiment = inMode('metalle', 'halogene');

/** Dauer des Versuchs in Sekunden (alle Reaktionen gleich schnell). */
const RUN_SECONDS = 6;

export default defineSimulation({
  id: 'spannungsreihe',
  animated: true,
  animatedIf: (v) => v.mode !== 'reihe',
  layout: { aspect: 16 / 10, aspectNarrow: 0.42 },
  images: {
    bench: 'labortisch.webp',
    voltmeter: 'voltmeter.webp',
    rack: 'reagenzglasstaender.webp',
    dropper: 'tropfflasche.webp',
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
    { id: 'choice', label: L('Auswahl', 'Selection') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reihe', label: L('Reihe', 'Series') },
        { value: 'messen', label: L('Messen', 'Measure') },
        { value: 'metalle', label: L('Metalle', 'Metals') },
        { value: 'halogene', label: L('Halogene', 'Halogens') },
      ],
      default: 'reihe',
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
          ? L('Zusätzlich ΔG° und K, die gemischte Tabelle, Platin-Halbzellen und Salpetersäure.', 'Adds ΔG° and K, the mixed table, platinum half-cells and nitric acid.')
          : null,
    },
    {
      key: 'set',
      type: 'choice',
      label: L('Redoxpaare', 'Redox couples'),
      options: [
        { value: 'metals', label: L('Metalle', 'Metals') },
        { value: 'nonmetals', label: L('Nichtmetalle', 'Non-metals') },
        { value: 'all', label: L('Gemischt (vertieft)', 'Mixed (advanced)') },
      ],
      default: 'metals',
      group: 'choice',
      visibleIf: inMode('reihe'),
    },
    { key: 'a', type: 'choice', label: L('Paar A', 'Couple A'), options: pairOptions, default: 'zn', group: 'choice', display: 'menu', visibleIf: inMode('reihe') },
    { key: 'b', type: 'choice', label: L('Paar B', 'Couple B'), options: pairOptions, default: 'cu', group: 'choice', display: 'menu', visibleIf: inMode('reihe') },
    { key: 'cell', type: 'choice', label: L('Messhalbzelle', 'Test half-cell'), options: measureOptions, default: 'zn', group: 'choice', display: 'menu', visibleIf: inMode('messen') },
    {
      key: 'ref',
      type: 'choice',
      label: L('Bezug', 'Reference'),
      options: [
        { value: 'h', label: L('Wasserstoff', 'Hydrogen') },
        { value: 'cu', label: L('Kupfer', 'Copper') },
      ],
      default: 'h',
      group: 'choice',
      visibleIf: inMode('messen'),
    },
    {
      key: 'metal',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: METALS.map((m) => ({ value: m.key, label: m.name, detail: L(m.symbol, m.symbol) })),
      default: 'zn',
      group: 'choice',
      display: 'menu',
      visibleIf: inMode('metalle'),
    },
    {
      key: 'sol',
      type: 'choice',
      label: L('Lösung', 'Solution'),
      options: SOLUTIONS.map((s) => ({ value: s.key, label: s.name, detail: L(s.advanced ? `${s.formula} (vertieft)` : s.formula, s.advanced ? `${s.formula} (advanced)` : s.formula) })),
      default: 'cuso4',
      group: 'choice',
      display: 'menu',
      visibleIf: inMode('metalle'),
    },
    {
      key: 'hal',
      type: 'choice',
      label: L('Halogenwasser', 'Halogen water'),
      options: HALOGENS.map((h) => ({ value: h.key, label: h.name, detail: L(h.formula, h.formula) })),
      default: 'cl2',
      group: 'choice',
      visibleIf: inMode('halogene'),
    },
    {
      key: 'halide',
      type: 'choice',
      label: L('Salzlösung', 'Salt solution'),
      options: HALOGENS.map((h) => ({ value: h.key, label: h.saltName, detail: L(h.salt, h.salt) })),
      default: 'br2',
      group: 'choice',
      visibleIf: inMode('halogene'),
    },
    { key: 'hep', type: 'boolean', label: L('Mit Heptan ausschütteln', 'Shake with heptane'), default: true, group: 'choice', visibleIf: inMode('halogene') },
    { key: 'ask', type: 'boolean', label: L('Erst vorhersagen', 'Predict first'), default: true, group: 'show', visibleIf: experiment },
    {
      key: 'pred',
      type: 'choice',
      label: L('Meine Vorhersage', 'My prediction'),
      options: [
        { value: 'none', label: L('noch offen', 'not yet') },
        { value: 'yes', label: L('reagiert', 'reacts') },
        { value: 'no', label: L('reagiert nicht', 'no reaction') },
      ],
      default: 'none',
      group: 'show',
      visibleIf: (v) => v.ask === true && experiment(v),
    },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe', 'Particle lens'), default: true, group: 'show', visibleIf: experiment },
    { key: 'roles', type: 'boolean', label: L('Oxidations- und Reduktionsmittel färben', 'Colour oxidising and reducing agents'), default: true, group: 'show', visibleIf: inMode('reihe') },
    { key: 'poles', type: 'boolean', label: L('Pole zeigen', 'Show poles'), default: true, group: 'show', visibleIf: inMode('messen'), spoiler: true },
    { key: 'states', type: 'boolean', label: L('Zustandsangaben (s), (aq), (g)', 'State symbols (s), (aq), (g)'), default: true, group: 'show' },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'U', label: L('Anzeige des Messgeräts', 'Meter reading'), spoiler: true },
    { key: 'dE', label: L('Spannungsdifferenz ΔE°', 'Potential difference ΔE°'), spoiler: true },
    { key: 'obs', label: L('Beobachtung', 'Observation'), spoiler: true, ignoresResultsParam: true },
    { key: 'eq', label: L('Freiwillige Reaktion', 'Spontaneous reaction'), spoiler: true, ignoresResultsParam: true },
    { key: 'dG', label: L('Freie Standard-Reaktionsenthalpie', 'Standard Gibbs energy'), spoiler: true },
    { key: 'K', label: L('Gleichgewichtskonstante', 'Equilibrium constant'), spoiler: true },
    { key: 'table', label: L('Messwerte', 'Readings') },
  ],
  presets: [
    { id: 'metals', label: L('Spannungsreihe der Metalle', 'Electrochemical series of metals'), values: {} },
    { id: 'nonmetals', label: L('Nichtmetalle: Halogene und Sauerstoff', 'Non-metals: halogens and oxygen'), values: { set: 'nonmetals', a: 'cl2', b: 'i2' } },
    { id: 'she-zn', label: L('Zink gegen Wasserstoff messen', 'Measure zinc against hydrogen'), values: { mode: 'messen', cell: 'zn' } },
    { id: 'she-cu', label: L('Kupfer gegen Wasserstoff messen', 'Measure copper against hydrogen'), values: { mode: 'messen', cell: 'cu' } },
    { id: 'ref-cu', label: L('Bezug Kupfer statt Wasserstoff', 'Copper instead of hydrogen as reference'), values: { mode: 'messen', ref: 'cu', cell: 'zn' } },
    { id: 'zn-cuso4', label: L('Zink in Kupfersulfatlösung', 'Zinc in copper sulfate solution'), values: { mode: 'metalle', metal: 'zn', sol: 'cuso4' } },
    { id: 'cu-znso4', label: L('Kupfer in Zinksulfatlösung', 'Copper in zinc sulfate solution'), values: { mode: 'metalle', metal: 'cu', sol: 'znso4' } },
    { id: 'cu-agno3', label: L('Kupfer in Silbernitratlösung', 'Copper in silver nitrate solution'), values: { mode: 'metalle', metal: 'cu', sol: 'agno3' } },
    { id: 'mg-hcl', label: L('Magnesium in Salzsäure', 'Magnesium in hydrochloric acid'), values: { mode: 'metalle', metal: 'mg', sol: 'hcl' } },
    { id: 'cu-hcl', label: L('Kupfer in Salzsäure', 'Copper in hydrochloric acid'), values: { mode: 'metalle', metal: 'cu', sol: 'hcl' } },
    { id: 'cu-hno3', label: L('Kupfer in Salpetersäure (vertieft)', 'Copper in nitric acid (advanced)'), values: { mode: 'metalle', lvl: 'adv', metal: 'cu', sol: 'hno3' } },
    { id: 'cl2-kbr', label: L('Chlorwasser zu Kaliumbromid', 'Chlorine water with potassium bromide'), values: { mode: 'halogene', hal: 'cl2', halide: 'br2', hep: true } },
    { id: 'i2-kbr', label: L('Iodwasser zu Kaliumbromid', 'Iodine water with potassium bromide'), values: { mode: 'halogene', hal: 'i2', halide: 'br2', hep: true } },
    { id: 'mno4-fe', label: L('Permanganat gegen Eisen(II) (vertieft)', 'Permanganate vs iron(II) (advanced)'), values: { lvl: 'adv', set: 'all', a: 'mno4', b: 'fe3-fe2' } },
  ],
  actions: [
    { id: 'record', label: L('Messwert eintragen', 'Record reading'), primary: true, visibleIf: (v) => v.mode === 'messen' },
    { id: 'fill', label: L('Alle Ergebnisse eintragen', 'Fill in all results'), visibleIf: experiment },
    { id: 'clear', label: L('Tabelle leeren', 'Clear table'), visibleIf: (v) => v.mode !== 'reihe' },
  ],
  hint: (v) =>
    v.mode === 'reihe'
      ? L('Tippe zwei Redoxpaare an: Der Pfeil zeigt die freiwillige Reaktion (oben links mit unten rechts).', 'Tap two redox couples: the arrow shows the spontaneous reaction (upper left with lower right).')
      : v.mode === 'messen'
        ? L('Halbzelle wählen, Wert ablesen und eintragen. Mit „Bezug“ verschiebst du die Null.', 'Choose a half-cell, read the value and record it. “Reference” shifts the zero.')
        : v.ask
          ? L('Erst vorhersagen (Knöpfe rechts), dann Abspielen. Antippen der Tabelle wählt eine andere Kombination.', 'Predict first (buttons on the right), then play. Tapping the table picks another combination.')
          : L('Abspielen startet den Versuch. Antippen der Tabelle wählt eine andere Kombination.', 'Play starts the experiment. Tapping the table picks another combination.'),
  strings: {
    de: { canvas: 'Spannungsreihe als Leiter, Messaufbau mit Wasserstoff-Halbzelle oder Reagenzglasversuche, daneben Gleichungen und Tabellen.' },
    en: { canvas: 'Electrochemical series as a ladder, measuring set-up with hydrogen half-cell or test-tube experiments, with equations and tables alongside.' },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';

    // Zustand der Versuche (nicht im Link: entsteht beim Benutzen)
    let measurements: Measurement[] = [];
    const seenMetal = new Set<string>();
    const seenHalogen = new Set<string>();
    let progress = 0;
    let phase = 0;
    let time = 0;
    /** Welches Paar wird beim nächsten Antippen ersetzt? */
    let replaceA = false;

    // Trefferflächen aus dem letzten Zeichnen
    let ladderRows: LadderRow[] = [];
    let matrixCells: MatrixCell[] = [];
    let buttons: CanvasButton[] = [];

    const fmtE = (v: number) => signedVolt(v, lang);
    const metal = () => metalOption(p.metal);
    const solution = () => solutionOption(p.sol);
    const metalResult = () => metalInSolution(metal(), solution());
    const halogenResult = () => halogenWithHalide(p.hal as HalogenKey, p.halide as HalogenKey);
    const comboKey = () => (p.mode === 'metalle' ? `${p.metal}|${p.sol}` : `${p.hal}|${p.halide}`);
    const observed = () => progress >= 1;

    /** Ergebnis verdeckt: Vorhersage offen oder Aufgabenmodus. */
    const resultHidden = () => (p.ask && p.pred === 'none') || ctx.isHiddenByTask('obs');
    /** Läuft der Versuch? Mit offener Vorhersage bleibt er stehen. */
    const mayRun = () => !(p.ask && p.pred === 'none');

    /** Paare der Leiter: gewählter Satz; vertieft kommen die gewählten Paare dazu, falls sie fehlen. */
    const ladderPairs = (): HalfCell[] => seriesPairs(p.set as SeriesKey);
    const selectedPairs = (): [HalfCell, HalfCell] => [pair(p.a), pair(p.b)];

    const panelContext = (t: ChemTheme): PanelContext => ({
      theme: t,
      lang,
      states: p.states,
      hideValues: ctx.isHidden('dE'),
      advanced: p.lvl === 'adv',
      num: (v, d) => ctx.fmt.num(v, d),
    });

    /* -------------------------------------------------------------- */
    /* Ausgaben                                                        */
    /* -------------------------------------------------------------- */

    const energyReadouts = (z: number, dE0: number) => {
      if (p.lvl !== 'adv' || dE0 <= 0) {
        ctx.readout('dG', null);
        ctx.readout('K', null);
        return;
      }
      const dG = (-z * 96485.33212 * dE0) / 1000;
      const K = Math.exp((z * 96485.33212 * dE0) / (8.314462618 * 298.15));
      ctx.readout('dG', `ΔᵣG° = ${ctx.fmt.num(dG, 1)} kJ/mol (z = ${z})`);
      ctx.readout('K', `K = ${formatSci(K, lang, 2)}`);
    };

    const updateReadouts = () => {
      const keys = ['U', 'dE', 'obs', 'eq', 'dG', 'K', 'table'];
      const set = new Map<string, string | null>(keys.map((k) => [k, null]));
      if (p.mode === 'reihe') {
        const [a, b] = selectedPairs();
        const hi = a.E0 >= b.E0 ? a : b;
        const lo = hi === a ? b : a;
        const pr = predict(hi, lo);
        if (pr.spontaneous) {
          set.set('dE', `ΔE° = ${plainVolt(pr.dE0, lang)}`);
          set.set('eq', eqText(pr.reaction.overall, p.states));
        } else {
          set.set('dE', 'ΔE° = 0 V');
          set.set('eq', de ? 'keine' : 'none');
        }
        for (const [k, v] of set) if (k !== 'dG' && k !== 'K') ctx.readout(k, v);
        energyReadouts(pr.reaction.z, pr.spontaneous ? pr.dE0 : 0);
        return;
      }
      if (p.mode === 'messen') {
        const v = measuredValue(p.cell, p.ref as ReferenceKey);
        set.set('U', `U = ${fmtE(v)}`);
        set.set('table', measurements.length ? `${measurements.length} ${de ? (measurements.length === 1 ? 'Eintrag' : 'Einträge') : measurements.length === 1 ? 'entry' : 'entries'}` : null);
      } else if (p.mode === 'metalle') {
        const r = metalResult();
        set.set('dE', r.outcome === 'same' ? 'ΔE° = 0 V' : `ΔE° = ${plainVolt(r.dE0, lang)}`);
        set.set('obs', r.outcome === 'reacts' ? (de ? 'Reaktion' : 'reaction') : r.outcome === 'inhibited' ? (de ? 'kaum (gehemmt)' : 'hardly (inhibited)') : de ? 'keine Reaktion' : 'no reaction');
        set.set('eq', r.prediction ? eqText(r.prediction.reaction.overall, p.states) : de ? 'keine' : 'none');
      } else {
        const r = halogenResult();
        set.set('dE', r.outcome === 'same' ? 'ΔE° = 0 V' : `ΔE° = ${plainVolt(r.dE0, lang)}`);
        set.set('obs', r.outcome === 'reacts' ? (de ? 'Reaktion' : 'reaction') : de ? 'keine Reaktion' : 'no reaction');
        set.set('eq', r.prediction ? eqText(r.prediction.reaction.overall, p.states) : de ? 'keine' : 'none');
      }
      for (const [k, v] of set) if (k !== 'dG' && k !== 'K') ctx.readout(k, v);
      if (p.mode === 'metalle') {
        const r = metalResult();
        energyReadouts(r.prediction?.reaction.z ?? 0, r.prediction ? r.dE0 : 0);
      } else if (p.mode === 'halogene') {
        const r = halogenResult();
        energyReadouts(r.prediction?.reaction.z ?? 0, r.prediction ? r.dE0 : 0);
      } else energyReadouts(0, 0);
    };

    /* -------------------------------------------------------------- */
    /* Bedienung auf der Fläche                                        */
    /* -------------------------------------------------------------- */

    const choosePair = (id: string) => {
      if (id === p.a || id === p.b) return;
      // Das länger gewählte Paar wird ersetzt
      if (replaceA) ctx.set({ a: id });
      else ctx.set({ b: id });
      replaceA = !replaceA;
    };

    const chooseCell = (row: string, col: string) => {
      if (p.mode === 'metalle') ctx.set({ metal: row, sol: col, pred: 'none' });
      else ctx.set({ hal: row as HalogenKey, halide: col as HalogenKey, pred: 'none' });
    };

    const pressButton = (id: string) => {
      if (id === 'yes' || id === 'no') {
        ctx.set({ pred: id });
        ctx.clock.play();
      }
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'reihe') {
          const row = ladderRows.find((r) => inRect(r.rect, x, y, 0));
          return row ? `pair:${row.id}` : null;
        }
        if (experiment(p)) {
          const b = buttons.find((r) => inRect(r.rect, x, y));
          if (b) return `btn:${b.id}`;
          const c = matrixCells.find((m) => inRect(m.rect, x, y, 0));
          if (c) return `cell:${c.row}|${c.col}`;
        }
        return null;
      },
      onTap: (id) => {
        const [kind, rest] = id.split(':') as [string, string];
        if (kind === 'pair') choosePair(rest);
        else if (kind === 'btn') pressButton(rest);
        else if (kind === 'cell') {
          const [row, col] = rest.split('|') as [string, string];
          chooseCell(row, col);
        }
        ctx.requestRender();
      },
    });

    const keyTargets = () => {
      if (p.mode === 'reihe') {
        ctx.setKeyTargets(
          ladderRows.map((r) => ({
            id: r.id,
            label: `${pair(r.id).couple}${r.id === p.a || r.id === p.b ? (de ? ' (gewählt)' : ' (selected)') : ''}`,
            rect: r.rect,
            activate: () => choosePair(r.id),
          })),
        );
        return;
      }
      if (experiment(p)) {
        const name = (row: string, col: string) =>
          p.mode === 'metalle' ? `${metalOption(row).symbol} in ${solutionOption(col).formula}` : `${halogenOption(row).formula} + ${halogenOption(col).salt}`;
        ctx.setKeyTargets([
          ...buttons.map((b) => ({ id: `btn:${b.id}`, label: b.label, rect: b.rect, activate: () => pressButton(b.id) })),
          ...matrixCells.map((c) => ({ id: `cell:${c.row}|${c.col}`, label: name(c.row, c.col), rect: c.rect, activate: () => chooseCell(c.row, c.col) })),
        ]);
        return;
      }
      ctx.setKeyTargets([]);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    const images = () => ({
      bench: ctx.images.get('bench'),
      voltmeter: ctx.images.get('voltmeter'),
      rack: ctx.images.get('rack'),
      dropper: ctx.images.get('dropper'),
      plate: (sym: string) => ctx.images.get(sym.toLowerCase()),
    });

    function renderSeries(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const ladderBox: Box = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.55 - pad } : { x: pad, y: pad, w: W * 0.56 - pad, h: H - 2 * pad };
      const panelBox: Box = narrow ? { x: pad, y: H * 0.55 + 8, w: W - 2 * pad, h: H * 0.45 - 8 - pad } : { x: W * 0.56 + 8, y: pad, w: W * 0.44 - 8 - pad, h: H - 2 * pad };
      const pairs = ladderPairs();
      const ids = new Set(pairs.map((c) => c.id));
      const selected = [p.a, p.b].filter((id) => ids.has(id));
      const title =
        p.set === 'metals' ? (de ? 'Spannungsreihe der Metalle' : 'Electrochemical series of metals') : p.set === 'nonmetals' ? (de ? 'Nichtmetalle und Wasserstoff' : 'Non-metals and hydrogen') : de ? 'Gemischte Tabelle (Auszug)' : 'Mixed table (excerpt)';
      ladderRows = drawLadder(g, ladderBox, {
        theme: t,
        lang,
        pairs,
        selected,
        showRoles: p.roles,
        showValues: !ctx.isHidden('dE'),
        fmtE,
        title,
      });
      const [a, b] = selectedPairs();
      const lines = pairPanelLines(panelContext(t), a, b, ctx.isHiddenByTask('eq'));
      const missing = [p.a, p.b].filter((id) => !ids.has(id));
      if (missing.length) {
        lines.unshift({
          text: de ? `Nicht auf dieser Leiter: ${missing.map((id) => pair(id).couple).join(', ')}` : `Not on this ladder: ${missing.map((id) => pair(id).couple).join(', ')}`,
          color: t.series[3],
        });
      }
      drawLinesCard(g, t, panelBox, de ? 'Welche Reaktion läuft freiwillig?' : 'Which reaction is spontaneous?', lines, t.series[3]);
    }

    function renderMeasure(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * 0.46 } : { x: 0, y: 0, w: W * 0.56, h: H };
      const panelBox: Box = narrow ? { x: pad, y: H * 0.46 + 6, w: W - 2 * pad, h: H * 0.54 - 6 - pad } : { x: W * 0.56 + 6, y: pad, w: W * 0.44 - 6 - pad, h: H - 2 * pad };
      const v = measuredValue(p.cell, p.ref as ReferenceKey);
      drawMeasureScene(g, sceneBox, {
        theme: t,
        lang,
        reference: p.ref as ReferenceKey,
        cell: p.cell,
        meterText: ctx.isHidden('U') ? '?' : ctx.fmt.fixed(v, 2),
        showPoles: p.poles && !ctx.isHidden('U'),
        images: images(),
        time,
      });
      const lines = measurePanelLines(panelContext(t), p.cell, p.ref as ReferenceKey, ctx.isHidden('U'));
      const need = linesCardHeight(g, t, panelBox.w, lines);
      const h1 = Math.min(need, panelBox.h * 0.55);
      drawLinesCard(g, t, { ...panelBox, h: h1 }, de ? 'Messung' : 'Measurement', lines, t.series[3]);
      drawMeasureTable(g, { x: panelBox.x, y: panelBox.y + h1 + 10, w: panelBox.w, h: panelBox.h - h1 - 10 }, {
        theme: t,
        lang,
        list: measurements,
        reference: p.ref as ReferenceKey,
        fmtE,
        current: p.cell,
        hideValues: ctx.isHidden('U'),
      });
    }

    /** Seitenfeld der Versuche: Vorhersage, Text, Matrix. */
    function renderExperimentPanel(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, reacts: boolean, lines: ReturnType<typeof metalPanelLines>, matrix: Parameters<typeof drawMatrix>[2]) {
      buttons = [];
      let y = box.y;
      if (p.ask) {
        subText(g, de ? 'Deine Vorhersage:' : 'Your prediction:', box.x + 4, y + 16, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
        buttons = drawButtonRow(
          g,
          t,
          box.x + 4 + (de ? 132 : 118),
          y,
          box.w - (de ? 136 : 122),
          [
            { id: 'yes', label: de ? 'reagiert' : 'reacts' },
            { id: 'no', label: de ? 'reagiert nicht' : 'no reaction' },
          ],
          p.pred === 'none' ? null : p.pred,
          t.series[3]!,
        );
        y += 40;
        if (p.pred !== 'none' && observed() && !ctx.isHiddenByTask('obs')) {
          const fb = predictionFeedback(p.pred as 'yes' | 'no', reacts, lang);
          subText(g, fb.text, box.x + 4, y + 6, { size: 12.5, family: t.font, weight: 700, color: fb.right ? t.series[2]! : t.series[1]!, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
          y += 22;
        }
      }
      const rows = matrix.rows.length + 1;
      const matrixH = Math.min(box.h * 0.42, 32 + rows * 21 + 24);
      const cardH = box.y + box.h - y - matrixH - 10;
      drawLinesCard(g, t, { x: box.x, y, w: box.w, h: cardH }, p.mode === 'metalle' ? (de ? 'Versuch' : 'Experiment') : de ? 'Versuch' : 'Experiment', lines, t.series[3]);
      const mBox = { x: box.x, y: box.y + box.h - matrixH, w: box.w, h: matrixH };
      drawCard(g, mBox, t);
      matrixCells = drawMatrix(g, mBox, matrix);
    }

    function renderMetals(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * 0.36 } : { x: 0, y: 0, w: W * 0.5, h: H };
      const panelBox: Box = narrow ? { x: pad, y: H * 0.36 + 6, w: W - 2 * pad, h: H * 0.64 - 6 - pad } : { x: W * 0.5 + 6, y: pad, w: W * 0.5 - 6 - pad, h: H - 2 * pad };
      const r = metalResult();
      const hide = resultHidden();
      drawMetalScene(g, sceneBox, {
        theme: t,
        lang,
        metal: metal(),
        solution: solution(),
        result: r,
        progress,
        phase,
        running: progress > 0,
        time,
        images: images(),
        lens: p.lens,
        hideResult: hide,
      });
      const advanced = p.lvl === 'adv';
      const sols = SOLUTIONS.filter((s) => advanced || !s.advanced || s.key === p.sol);
      const lines = metalPanelLines(panelContext(t), metal(), solution(), r, hide, observed());
      renderExperimentPanel(g, t, panelBox, r.outcome === 'reacts' || r.outcome === 'inhibited', lines, {
        theme: t,
        lang,
        title: de ? 'Versuchsreihe: Metall (Zeile) in Lösung (Spalte)' : 'Series of tests: metal (row) in solution (column)',
        rows: METALS.map((m) => ({ key: m.key, label: m.symbol })),
        // Spalten nach dem Teilchen, das oxidieren kann (Kation bzw. Säure)
        cols: sols.map((s) => ({ key: s.key, label: s.product.metal ? metalIon(s.product.metal) : s.formula })),
        mark: (row, col) => metalMark(row, col),
        current: { row: p.metal, col: p.sol },
      });
    }

    function metalMark(row: string, col: string): MatrixMark {
      const r = metalInSolution(metalOption(row), solutionOption(col));
      if (r.outcome === 'same') return 'same';
      if (!seenMetal.has(`${row}|${col}`)) return 'unknown';
      return r.outcome;
    }

    function halogenMark(row: string, col: string): MatrixMark {
      const r = halogenWithHalide(row as HalogenKey, col as HalogenKey);
      if (r.outcome === 'same') return 'same';
      if (!seenHalogen.has(`${row}|${col}`)) return 'unknown';
      return r.outcome;
    }

    function renderHalogens(g: CanvasRenderingContext2D, t: ChemTheme, W: number, H: number, narrow: boolean) {
      const pad = 10;
      const sceneBox: Box = narrow ? { x: 0, y: 0, w: W, h: H * 0.36 } : { x: 0, y: 0, w: W * 0.5, h: H };
      const panelBox: Box = narrow ? { x: pad, y: H * 0.36 + 6, w: W - 2 * pad, h: H * 0.64 - 6 - pad } : { x: W * 0.5 + 6, y: pad, w: W * 0.5 - 6 - pad, h: H - 2 * pad };
      const r = halogenResult();
      const hide = resultHidden();
      drawHalogenScene(g, sceneBox, {
        theme: t,
        lang,
        halogen: p.hal as HalogenKey,
        halide: p.halide as HalogenKey,
        result: r,
        heptane: p.hep,
        progress,
        phase,
        running: progress > 0,
        time,
        images: images(),
        lens: p.lens,
        hideResult: hide,
      });
      const lines = halogenPanelLines(panelContext(t), p.hal as HalogenKey, p.halide as HalogenKey, r, p.hep, hide, observed());
      renderExperimentPanel(g, t, panelBox, r.outcome === 'reacts', lines, {
        theme: t,
        lang,
        title: de ? 'Halogen (Zeile) zu Halogenid (Spalte)' : 'Halogen (row) with halide (column)',
        rows: HALOGENS.map((h) => ({ key: h.key, label: h.formula })),
        cols: HALOGENS.map((h) => ({ key: h.key, label: h.halide })),
        mark: (row, col) => halogenMark(row, col),
        current: { row: p.hal, col: p.halide },
      });
    }

    const resetRun = () => {
      progress = 0;
      phase = 0;
      time = 0;
    };

    return {
      update(changed, source) {
        const combo = ['metal', 'sol', 'hal', 'halide', 'hep', 'mode'];
        if (combo.some((k) => changed.has(k))) resetRun();
        // Neue Kombination von Hand gewählt: Vorhersage zurücksetzen
        if (source === 'input' && ['metal', 'sol', 'hal', 'halide'].some((k) => changed.has(k)) && p.pred !== 'none') ctx.set({ pred: 'none' });
        // Satz gewechselt: gewählte Paare auf die neue Leiter holen
        if (source === 'input' && changed.has('set')) {
          const ids = seriesIds(p.set as SeriesKey);
          if (!ids.includes(p.a) || !ids.includes(p.b)) {
            const defaults: Record<string, [string, string]> = { metals: ['zn', 'cu'], nonmetals: ['cl2', 'i2'], all: ['mno4', 'fe3-fe2'] };
            const [a, b] = defaults[p.set] ?? ['zn', 'cu'];
            ctx.set({ a, b });
          }
        }
        // Vorhersage gerade getroffen: Versuch beginnt von vorn
        if (changed.has('pred') && p.pred !== 'none' && progress >= 1) resetRun();
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (!experiment(p)) return;
        if (!mayRun()) return;
        if (progress < 1) {
          progress = Math.min(1, progress + dt / RUN_SECONDS);
          // Die Teilchen-Lupe zeigt den Ablauf dreimal; am Ende das fertige Bild
          phase = (progress * 2.97) % 1;
          if (progress >= 1) {
            phase = 0.97;
            // Im Aufgabenmodus verrät die Matrix das Ergebnis nicht
            if (!ctx.isHiddenByTask('obs')) (p.mode === 'metalle' ? seenMetal : seenHalogen).add(comboKey());
            ctx.clock.pause();
            updateReadouts();
          }
        }
      },
      resetTime() {
        resetRun();
        updateReadouts();
      },
      render() {
        const g = surface.begin();
        const t = ctx.theme as unknown as ChemTheme;
        const W = surface.width;
        const H = surface.height;
        // Schmal heißt hochkant (Handy); die Breite allein sagt wegen des Zooms wenig
        const narrow = W / H < 1.2;
        ladderRows = [];
        matrixCells = [];
        buttons = [];
        if (p.mode === 'reihe') renderSeries(g, t, W, H, narrow);
        else if (p.mode === 'messen') renderMeasure(g, t, W, H, narrow);
        else if (p.mode === 'metalle') renderMetals(g, t, W, H, narrow);
        else renderHalogens(g, t, W, H, narrow);
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'record' && p.mode === 'messen') {
          const ref = p.ref as ReferenceKey;
          measurements = addMeasurement(measurements, { id: p.cell, reference: ref, value: measuredValue(p.cell, ref) });
        } else if (id === 'clear') {
          if (p.mode === 'messen') measurements = [];
          else if (p.mode === 'metalle') seenMetal.clear();
          else if (p.mode === 'halogene') seenHalogen.clear();
        } else if (id === 'fill') {
          if (p.mode === 'metalle') for (const m of METALS) for (const s of SOLUTIONS) seenMetal.add(`${m.key}|${s.key}`);
          else for (const h of HALOGENS) for (const k of HALOGENS) seenHalogen.add(`${h.key}|${k.key}`);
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
