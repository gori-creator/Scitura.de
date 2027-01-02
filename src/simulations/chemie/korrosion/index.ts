import { defineSimulation, Plot, subText, Surface, TapTarget, withAlpha, type KeyTarget } from '../../../sim-core';
import { equationText, parseEquation, rustFromIron, type ChemTheme, type CorrosionMetalId } from '../../../sim-core/chem';
import { anodeNotes, calcLines, drawAnodeScene, BARS_HEIGHT, drawMetalBars } from './anode';
import { drawContactScene, drawSeriesLadder } from './contact';
import { drawDropScene, drawParticleLegend, dropStep, legendKinds } from './drop';
import {
  ACID_CORROSION,
  ANODE_METALS,
  anodeCalc,
  contactState,
  CORROSION_METALS,
  corrosionMetal,
  dissolveEquation,
  DROP_PH,
  DROP_SPEED,
  dropVoltage,
  OBJECTS,
  OXYGEN_CORROSION,
  PLATE,
  protectedObject,
  protection,
  protectionAt,
  PROTECTION_IDS,
  PROTECTIONS,
  rankTubes,
  ratesAt,
  rustAt,
  tube,
  TUBES,
  woolWaterRise,
  yearsToFailure,
  type DropEnv,
  type ObjectId,
  type ProtectionId,
  type SiteId,
  type TubeId,
} from './model';
import { drawExampleCard, drawProtectionScene, EXAMPLE_IMAGE } from './protect';
import { drawConditionTable, drawTubeScene, drawWoolTube, rustGrade } from './tubes';
import { card, inBox, L, linesCard, roleColors, type Box, type CardLine, type Lang } from './util';

/**
 * Korrosion und Korrosionsschutz (Chemie, Schwerpunkt Nr. 30).
 *
 * Rostversuch mit sechs Reagenzgläsern (vertieft Eisenwolle), Wassertropfen
 * als Lokalelement mit Teilchen und Ferroxylindikator, Kontaktkorrosion
 * zweier Metalle, Schutzverfahren über Jahre und (vertieft) die
 * Faraday-Rechnung für Abtrag und Opferanode. Rechnung im Kern
 * (`calc/corrosion.ts`, `data/corrosion.ts`) und in `model.ts`;
 * Steckbrief `docs/chemie/steckbriefe/korrosion.md`.
 */

const isAdv = (v: { lvl?: unknown }) => v.lvl === 'adv';
const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Zeitraffer: Tage bzw. Jahre je Sekunde Animation. */
const DAYS_PER_S: Record<string, number> = { slow: 0.4, normal: 1, fast: 2.5 };
const YEARS_PER_S: Record<string, number> = { slow: 0.8, normal: 2, fast: 5 };
const SPEED: Record<string, number> = { slow: 0.5, normal: 1, fast: 2 };
const MAX_DAYS = 14;
const MAX_YEARS = 30;

const metalOptions = CORROSION_METALS.map((m) => ({ value: m.id, label: L(`${m.name.de} (${m.symbol})`, `${m.name.en} (${m.symbol})`) }));

export default defineSimulation({
  id: 'korrosion',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    bench: 'labortisch.webp',
    rack: 'staender.webp',
    nail: 'eisennagel.webp',
    sheet: 'stahlblech.webp',
    ship: 'schiffsrumpf.webp',
    pipe: 'rohrleitung.webp',
    supply: 'netzgeraet.webp',
    meter: 'messgeraet.webp',
    anode: 'opferanode.webp',
    bridge: 'bruecke.webp',
    can: 'konservendose.webp',
    fence: 'zaun-verzinkt.webp',
  },
  groups: [
    { id: 'setup', label: L('Aufbau', 'Set-up') },
    { id: 'time', label: L('Zeit', 'Time') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'tropfen', label: L('Tropfen', 'Drop') },
        { value: 'kontakt', label: L('Kontakt', 'Contact') },
        { value: 'schutz', label: L('Schutz', 'Protection') },
        { value: 'anode', label: L('Opferanode', 'Sacrificial anode') },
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
      help: (v) =>
        v.lvl === 'adv'
          ? L(
              'Eisenwolle im Versuch, Nernst-Gleichung im Tropfen, Abtrag in µm pro Jahr, Faraday-Rechnung.',
              'Iron wool in the experiment, Nernst equation in the drop, loss in µm per year, Faraday calculation.',
            )
          : null,
    },
    {
      key: 'd',
      type: 'number',
      label: L('Zeit in Tagen', 'Time in days'),
      min: 0,
      max: MAX_DAYS,
      step: 0.1,
      default: 0,
      group: 'time',
      visibleIf: inMode('versuch'),
    },
    {
      key: 'tube',
      type: 'choice',
      label: L('Glas', 'Tube'),
      options: TUBES.map((t, i) => ({ value: t.id, label: L(`${i + 1}: ${t.name.de}`, `${i + 1}: ${t.name.en}`) })),
      default: 'tap',
      group: 'setup',
      display: 'menu',
      visibleIf: (v) => inMode('versuch')(v) && !(isAdv(v) && v.wool),
    },
    { key: 'wool', type: 'boolean', label: L('Eisenwolle im umgedrehten Glas', 'Iron wool in an inverted tube'), default: false, group: 'setup', visibleIf: (v) => inMode('versuch')(v) && isAdv(v) },
    {
      key: 'drop',
      type: 'choice',
      label: L('Tropfen', 'Drop'),
      options: [
        { value: 'neutral', label: L('Wasser', 'water') },
        { value: 'salt', label: L('Salzwasser', 'salt water') },
        { value: 'acid', label: L('Säure', 'acid') },
      ],
      default: 'neutral',
      group: 'setup',
      visibleIf: inMode('tropfen'),
    },
    {
      key: 'ind',
      type: 'boolean',
      label: L('Ferroxylindikator', 'Ferroxyl indicator'),
      default: true,
      group: 'setup',
      visibleIf: inMode('tropfen'),
      help: () => L('Färbt Fe²⁺-Ionen blau und OH⁻-Ionen rosa.', 'Turns Fe²⁺ ions blue and OH⁻ ions pink.'),
    },
    { key: 'm1', type: 'choice', label: L('Metall links', 'Metal on the left'), options: metalOptions, default: 'fe', group: 'setup', display: 'menu', visibleIf: inMode('kontakt') },
    { key: 'm2', type: 'choice', label: L('Metall rechts', 'Metal on the right'), options: metalOptions, default: 'cu', group: 'setup', display: 'menu', visibleIf: inMode('kontakt') },
    {
      key: 'prot',
      type: 'choice',
      label: L('Schutz', 'Protection'),
      options: PROTECTIONS.map((x) => ({ value: x.id, label: x.name })),
      default: 'zinc',
      group: 'setup',
      display: 'menu',
      visibleIf: inMode('schutz'),
    },
    {
      key: 'site',
      type: 'choice',
      label: L('Umgebung', 'Environment'),
      options: [
        { value: 'coast', label: L('Küstenluft', 'coastal air') },
        { value: 'seawater', label: L('Meerwasser', 'seawater') },
      ],
      default: 'seawater',
      group: 'setup',
      visibleIf: inMode('schutz'),
    },
    { key: 'yr', type: 'number', label: L('Zeit in Jahren', 'Time in years'), min: 0, max: MAX_YEARS, step: 0.1, default: 0, group: 'time', visibleIf: inMode('schutz') },
    {
      key: 'obj',
      type: 'choice',
      label: L('Bauwerk', 'Structure'),
      options: OBJECTS.map((o) => ({ value: o.id, label: o.name })),
      default: 'ship',
      group: 'setup',
      visibleIf: inMode('anode'),
    },
    { key: 'area', type: 'number', label: L('Fläche', 'Area'), min: 10, max: 5000, step: 10, default: 500, unit: 'm²', group: 'setup', visibleIf: inMode('anode') },
    {
      key: 'coat',
      type: 'boolean',
      label: L('Zusätzlich beschichtet', 'Coated as well'),
      default: true,
      group: 'setup',
      visibleIf: inMode('anode'),
      help: () => L('Eine Beschichtung senkt den nötigen Schutzstrom stark.', 'A coating greatly reduces the protective current needed.'),
    },
    {
      key: 'am',
      type: 'choice',
      label: L('Anodenmetall', 'Anode metal'),
      options: ANODE_METALS.map((id) => ({ value: id, label: corrosionMetal(id).name })),
      default: 'zn',
      group: 'setup',
      visibleIf: inMode('anode'),
    },
    { key: 'yrs', type: 'number', label: L('Schutzdauer in Jahren', 'Protection period in years'), min: 1, max: 30, step: 1, default: 5, group: 'time', visibleIf: inMode('anode') },
    {
      key: 'cd',
      type: 'number',
      label: L('Korrosionsstromdichte', 'Corrosion current density'),
      min: 0.1,
      max: 100,
      step: 0.1,
      default: 1,
      unit: 'µA/cm²',
      group: 'setup',
      visibleIf: inMode('anode'),
      help: () => L('Strom je Fläche, mit dem sich ein Metall auflöst.', 'Current per area with which a metal dissolves.'),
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
      group: 'time',
    },
    {
      key: 'roles',
      type: 'boolean',
      label: L('Anode und Kathode beschriften', 'Label anode and cathode'),
      default: true,
      group: 'show',
      spoiler: true,
      visibleIf: inMode('tropfen', 'kontakt', 'schutz'),
    },
    { key: 'ox', type: 'boolean', label: L('Oxidationszahlen', 'Oxidation numbers'), default: false, group: 'show', visibleIf: inMode('tropfen') },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, group: 'show' },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'rust', label: L('Beobachtung', 'Observation'), spoiler: true },
    { key: 'U', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'I', label: L('Strom', 'Current'), spoiler: true },
    { key: 'loss', label: L('Abtrag', 'Loss'), spoiler: true },
    { key: 'life', label: L('Haltbarkeit', 'Service life'), spoiler: true },
    { key: 'mass', label: L('Anodenmasse', 'Anode mass'), spoiler: true },
    { key: 'anode', label: L('Anode', 'Anode'), spoiler: true, ignoresResultsParam: true },
    { key: 'eq', label: L('Gesamtreaktion', 'Overall reaction'), spoiler: true, ignoresResultsParam: true },
  ],
  presets: [
    { id: 'needs', label: L('Rostversuch: Was braucht Eisen zum Rosten?', 'Rust experiment: what does iron need to rust?'), values: { mode: 'versuch', lvl: 'basic', d: 7, tube: 'tap' } },
    { id: 'salt', label: L('Salzwasser beschleunigt das Rosten', 'Salt water speeds up rusting'), values: { mode: 'versuch', lvl: 'basic', d: 14, tube: 'salt' } },
    { id: 'ferroxyl', label: L('Tropfen mit Ferroxylindikator', 'Drop with ferroxyl indicator'), values: { mode: 'tropfen', drop: 'neutral', ind: true, roles: true } },
    { id: 'acid', label: L('Säurekorrosion: Wasserstoff entsteht', 'Acid corrosion: hydrogen forms'), values: { mode: 'tropfen', drop: 'acid', ind: false } },
    { id: 'fe-cu', label: L('Kontaktkorrosion: Eisen und Kupfer', 'Contact corrosion: iron and copper'), values: { mode: 'kontakt', m1: 'fe', m2: 'cu' } },
    { id: 'fe-zn', label: L('Zink schützt Eisen', 'Zinc protects iron'), values: { mode: 'kontakt', m1: 'fe', m2: 'zn' } },
    { id: 'tin', label: L('Verzinnt mit Kratzer', 'Tin-plated with a scratch'), values: { mode: 'schutz', prot: 'tin', site: 'coast', yr: 10 } },
    { id: 'zinc', label: L('Verzinkt mit Kratzer', 'Galvanised with a scratch'), values: { mode: 'schutz', prot: 'zinc', site: 'coast', yr: 10 } },
    { id: 'ship', label: L('Opferanode am Schiff', 'Sacrificial anode on a ship'), values: { mode: 'schutz', prot: 'anode', site: 'seawater', yr: 5 } },
    { id: 'pipe', label: L('Fremdstrom an der Rohrleitung', 'Impressed current on a pipeline'), values: { mode: 'schutz', prot: 'current', site: 'seawater', yr: 20 } },
    { id: 'al-cu', label: L('Aluminium und Kupfer: Vorsicht bei Nieten', 'Aluminium and copper: beware of rivets'), values: { mode: 'kontakt', lvl: 'adv', m1: 'al', m2: 'cu' } },
    { id: 'faraday', label: L('Abtrag nach Faraday', 'Loss by Faraday'), values: { mode: 'anode', lvl: 'adv', cd: 10, obj: 'ship', area: 500, coat: true, am: 'zn', yrs: 1 } },
    { id: 'anode-calc', label: L('Opferanode berechnen', 'Calculating a sacrificial anode'), values: { mode: 'anode', lvl: 'adv', obj: 'ship', area: 500, coat: true, am: 'zn', yrs: 1, cd: 1 } },
    { id: 'wool', label: L('Eisenwolle verbraucht Sauerstoff', 'Iron wool uses up oxygen'), values: { mode: 'versuch', lvl: 'adv', wool: true, d: 7 } },
  ],
  actions: [{ id: 'restart', label: L('Neu starten', 'Start again') }],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Abspielen: zwei Wochen im Zeitraffer. Tippe ein Glas an.', 'Play: two weeks in time-lapse. Tap a tube.')
      : v.mode === 'tropfen'
        ? L('Abspielen: Teilchen im Tropfen. Wo löst sich Eisen, wo entsteht Rost?', 'Play: particles in the drop. Where does iron dissolve, where does rust form?')
        : v.mode === 'kontakt'
          ? L('Wähle zwei Metalle oder tippe eines in der Reihe an.', 'Choose two metals or tap one in the series.')
          : v.mode === 'schutz'
            ? L('Abspielen: 30 Jahre im Zeitraffer. Ziehe den Punkt im Diagramm.', 'Play: 30 years in time-lapse. Drag the point in the chart.')
            : L('Fläche, Schutzstromdichte und Jahre bestimmen die Masse der Anode.', 'Area, protective current density and years determine the mass of the anode.'),
  strings: {
    de: { canvas: 'Korrosion: Rostversuch mit Reagenzgläsern, Wassertropfen auf Eisen mit Teilchen, Kontaktkorrosion zweier Metalle, Schutzverfahren oder Opferanode.' },
    en: { canvas: 'Corrosion: rust experiment with test tubes, water drop on iron with particles, contact corrosion of two metals, protection methods or sacrificial anode.' },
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

    const dropEnv = (): DropEnv => (p.drop === 'salt' || p.drop === 'acid' ? p.drop : 'neutral');
    const site = (): SiteId => (p.site === 'coast' ? 'coast' : 'seawater');
    const protId = (): ProtectionId => protection(p.prot).id;
    const objId = (): ObjectId => protectedObject(p.obj).id;
    const anodeMetal = (): CorrosionMetalId => (ANODE_METALS.includes(p.am as CorrosionMetalId) ? (p.am as CorrosionMetalId) : 'zn');
    const woolOn = () => isAdv(p) && !!p.wool;

    // Zustand
    let days = p.d;
    let years = p.yr;
    let s = 0;
    let cycles = 0;
    let time = 0;
    let wear = 0;
    let used = 0;
    let tubeHits: { id: TubeId; box: Box }[] = [];
    let ladderHits: { id: string; box: Box }[] = [];
    let barHits: { id: CorrosionMetalId; box: Box }[] = [];

    /* -------------------------------------------------------------- */
    /* Diagramm: Reststärke über die Jahre                             */
    /* -------------------------------------------------------------- */

    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const PAD = { left: 46, right: 14, top: 26, bottom: 30 };
    const wideOf = (w: number, h: number) => w / h >= 1.2;
    const plotRegion = (w: number, h: number) => (wideOf(w, h) ? { x: 14, y: h * 0.52 + 26, w: w * 0.6 - 22, h: h * 0.48 - 34 } : { x: 10, y: h * 0.4 + 26, w: w - 20, h: h * 0.26 - 30 });
    const plotOpts = { equalAspect: false, pan: false, zoom: false, controls: false } as const;
    const plot = new Plot(surface, { ...plotOpts, x: [0, MAX_YEARS], y: [0, 2.1], region: (w, h) => (p.mode === 'schutz' ? plotRegion(w, h) : hidden) });
    const setYears = (x: number) => {
      const y = Math.max(0, Math.min(MAX_YEARS, Math.round(x * 10) / 10));
      years = y;
      if (y !== p.yr) ctx.set({ yr: y });
    };
    plot.addHandle({
      get: () => [years, protectionAt(protId(), site(), years).steel / 1000],
      set: (x) => setYears(x),
      axis: 'x',
      enabled: () => p.mode === 'schutz' && !ctx.locked,
      color: () => roleColors(th()).time,
    });
    const setupPlot = () => {
      plot.setAxes({ x: { label: de ? 't in Jahren' : 't in years', minStep: 5 }, y: { label: de ? 'Stahl in mm' : 'steel in mm', minStep: 0.5, format: (v) => fixed(v, 1) } });
      plot.setRangePadded([0, MAX_YEARS], [0, 2.1], PAD);
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const yearsText = (y: number) =>
      !Number.isFinite(y) ? (de ? 'mehr als 2000 Jahre' : 'more than 2000 years') : de ? `etwa ${fmt(y, y < 10 ? 1 : 0)} Jahre` : `about ${fmt(y, y < 10 ? 1 : 0)} years`;
    const kgText = (x: number) => `${fmt(x, x >= 100 ? 0 : x >= 10 ? 1 : 2)} kg`;

    const updateReadouts = () => {
      for (const k of ['rust', 'U', 'I', 'loss', 'life', 'mass', 'anode', 'eq']) ctx.readout(k, null);
      if (p.mode === 'versuch') {
        if (woolOn()) ctx.readout('rust', de ? `Wasser gestiegen um ${fmt(woolWaterRise(days) * 100, 0)} %` : `water risen by ${fmt(woolWaterRise(days) * 100, 0)} %`);
        else {
          const tb = tube(p.tube);
          ctx.readout('rust', days <= 0 ? (de ? 'noch nichts' : 'nothing yet') : `${tb.result[lang]} (${rustGrade(rustAt(tb.id, days))})`);
          const order = rankTubes(days)
            .filter((id) => rustAt(id, days) >= 0.04)
            .map((id) => TUBES.findIndex((x) => x.id === id) + 1);
          if (order.length) ctx.readout('loss', `${de ? 'Reihenfolge' : 'order'}: ${order.join(' > ')}`);
        }
        ctx.readout('eq', equationText(parseEquation(OXYGEN_CORROSION.overall)));
      }
      if (p.mode === 'tropfen') {
        const env = dropEnv();
        const v = dropVoltage(env, DROP_PH[env], isAdv(p));
        ctx.readout('U', `U = ${fixed(v.U, 2)} V`);
        ctx.readout('anode', de ? 'Mitte des Tropfens' : 'centre of the drop');
        ctx.readout('eq', equationText(parseEquation(env === 'acid' ? ACID_CORROSION.overall : OXYGEN_CORROSION.overall)));
      }
      if (p.mode === 'kontakt') {
        const st = contactState(p.m1, p.m2);
        ctx.readout('U', `U = ${fixed(st.voltage, 2)} V`);
        ctx.readout('I', `I ≈ ${fixed(st.current * 1000, 1)} mA`);
        if (!st.same) {
          ctx.readout('loss', `${fmt(st.mgPerHour, 2)} mg/h`);
          ctx.readout('anode', `${st.anode.name[lang]} (${st.anode.symbol})`);
          ctx.readout('eq', dissolveEquation(st.anode.id));
        } else ctx.readout('anode', de ? 'keine' : 'none');
      }
      if (p.mode === 'schutz') {
        const st = protectionAt(protId(), site(), years);
        ctx.readout('loss', de ? `Stahl übrig: ${fixed(st.steel / 1000, 2)} mm` : `steel left: ${fixed(st.steel / 1000, 2)} mm`);
        ctx.readout('life', yearsText(yearsToFailure(protId(), site())));
        if (st.current > 0) ctx.readout('I', `I = ${fixed(st.current, 2)} A`);
        const anodeName: Record<ProtectionId, { de: string; en: string } | null> = {
          none: L('Stahl', 'steel'),
          paint: null,
          paintx: L('Stahl am Kratzer', 'steel at the scratch'),
          zinc: L('Zink', 'zinc'),
          tin: L('Stahl am Kratzer', 'steel at the scratch'),
          anode: L('Zinkblock', 'zinc block'),
          current: L('Hilfsanode', 'auxiliary anode'),
          steel: null,
        };
        const a = anodeName[protId()];
        if (a) ctx.readout('anode', a[lang]);
      }
      if (p.mode === 'anode') {
        const c = anodeCalc(objId(), p.area, p.coat, anodeMetal(), p.yrs);
        ctx.readout('I', `I = ${fixed(c.current, 2)} A`);
        ctx.readout('mass', `${kgText(c.practical)} (${de ? 'theoretisch' : 'theoretical'} ${kgText(c.theoretical)})`);
        const fe = ratesAt(p.cd).find((x) => x.id === 'fe')!;
        ctx.readout('loss', `${de ? 'Eisen' : 'iron'}: ${fmt(fe.rate, fe.rate < 100 ? 1 : 0)} µm/a`);
        ctx.readout('anode', corrosionMetal(anodeMetal()).name[lang]);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen                                                        */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'versuch') for (const h of tubeHits) if (inBox(h.box, x, y)) return `tube:${h.id}`;
        if (p.mode === 'kontakt') for (const h of ladderHits) if (inBox(h.box, x, y)) return `metal:${h.id}`;
        if (p.mode === 'anode') for (const h of barHits) if (inBox(h.box, x, y)) return `am:${h.id}`;
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, value] = id.split(':') as [string, string];
      if (kind === 'tube') ctx.set({ tube: tube(value).id });
      if (kind === 'metal') {
        const m = corrosionMetal(value).id;
        ctx.set(m === p.m1 ? { m1: p.m2, m2: m } : { m2: m });
      }
      if (kind === 'am') ctx.set({ am: corrosionMetal(value).id as (typeof ANODE_METALS)[number] });
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'versuch') tubeHits.forEach((h, i) => list.push({ id: `tube:${h.id}`, label: `${i + 1}: ${tube(h.id).name[lang]}`, rect: h.box, activate: () => activate(`tube:${h.id}`) }));
      if (p.mode === 'kontakt') for (const h of ladderHits) list.push({ id: `metal:${h.id}`, label: corrosionMetal(h.id).name[lang], rect: h.box, activate: () => activate(`metal:${h.id}`) });
      if (p.mode === 'anode') for (const h of barHits) list.push({ id: `am:${h.id}`, label: corrosionMetal(h.id).name[lang], rect: h.box, activate: () => activate(`am:${h.id}`) });
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    const hideRoles = () => ctx.isHiddenByTask('anode') || !p.roles;
    const img = (k: string) => ctx.images.get(k);

    /** Spalten: links Bild, rechts Karten (breit) oder untereinander (schmal). */
    const split = (W: number, H: number, narrow: boolean, f = 0.6, fn = 0.5): { main: Box; side: Box } =>
      narrow
        ? { main: { x: 8, y: 8, w: W - 16, h: H * fn - 12 }, side: { x: 8, y: H * fn + 2, w: W - 16, h: H * (1 - fn) - 10 } }
        : { main: { x: 10, y: 10, w: W * f - 16, h: H - 20 }, side: { x: W * f + 2, y: 10, w: W * (1 - f) - 12, h: H - 20 } };

    function renderVersuch(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const { main, side } = split(W, H, narrow, 0.62, 0.52);
      const hide = ctx.isHidden('rust');
      if (woolOn()) {
        drawWoolTube(g, { box: main, theme: t, lang, days, hide, fmt });
        const rust = rustFromIron(1);
        const hideTask = ctx.isHiddenByTask('eq');
        const lines: CardLine[] = [
          { text: de ? 'Gesamtreaktion' : 'Overall reaction', head: true },
          { text: hideTask ? '?' : equationText(parseEquation(OXYGEN_CORROSION.overall)), bold: true },
          { text: de ? 'Für 1 g Eisen' : 'For 1 g of iron', head: true },
          { text: hide ? '?' : de ? `${fmt(rust.oxygenL * 1000, 0)} mL Sauerstoff, das sind ${fmt(rust.airL, 2)} L Luft` : `${fmt(rust.oxygenL * 1000, 0)} mL of oxygen, that is ${fmt(rust.airL, 2)} L of air` },
          { text: hide ? '?' : de ? `${fmt(rust.rust, 2)} g Rost, ${fmt(rust.volumeRatio, 1)}-faches Volumen` : `${fmt(rust.rust, 2)} g of rust, ${fmt(rust.volumeRatio, 1)} times the volume` },
          { text: de ? 'Beobachtung' : 'Observation', head: true },
          {
            text: hideTask
              ? '?'
              : de
              ? 'Die Eisenwolle wird braun, das Wasser steigt. Es hört bei etwa einem Fünftel auf: Dann ist der Sauerstoff verbraucht, Stickstoff bleibt übrig.'
              : 'The iron wool turns brown and the water rises. It stops at about one fifth: then the oxygen is used up and nitrogen is left.',
          },
        ];
        linesCard(g, t, side, de ? 'Sauerstoff wird verbraucht' : 'Oxygen is used up', lines, roleColors(t).red);
        tubeHits = [];
        return;
      }
      const sceneH = narrow ? main.h : main.h;
      const layout = drawTubeScene(g, {
        box: { ...main, h: sceneH },
        theme: t,
        lang,
        days,
        selected: tube(p.tube).id,
        time,
        hide,
        rack: img('rack'),
        nail: img('nail'),
        bench: img('bench'),
      });
      tubeHits = layout.tubes;
      subText(g, de ? `Tag ${fmt(days, 1)}` : `day ${fmt(days, 1)}`, main.x + 12, main.y + 16, {
        size: 13,
        family: t.font,
        weight: 700,
        color: roleColors(t).time,
        align: 'left',
        halo: t.bg,
        haloWidth: 3,
      });
      const tableH = Math.min(side.h * 0.5, 190);
      drawConditionTable(g, { box: { ...side, h: tableH }, theme: t, lang, days, selected: tube(p.tube).id, hide });
      const tb = tube(p.tube);
      const lines: CardLine[] = [
        { text: de ? 'Im Glas' : 'In the tube', head: true },
        { text: tb.content[lang] },
        { text: de ? 'Beobachtung' : 'Observation', head: true },
        { text: hide || days <= 0 ? (de ? 'Abspielen und abwarten …' : 'Play and wait …') : tb.result[lang], bold: true },
      ];
      if (!hide && days > 0) lines.push({ text: de ? 'Erklärung' : 'Explanation', head: true }, { text: tb.reason[lang] });
      const idx = TUBES.findIndex((x) => x.id === tb.id) + 1;
      linesCard(g, t, { x: side.x, y: side.y + tableH + 8, w: side.w, h: side.h - tableH - 8 }, `${de ? 'Glas' : 'Tube'} ${idx}: ${tb.name[lang]}`, lines, roleColors(t).ox);
    }

    function renderTropfen(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const env = dropEnv();
      const { main, side } = split(W, H, narrow, 0.6, 0.48);
      const legendH = env === 'salt' ? 62 : 46;
      drawDropScene(g, { box: { ...main, h: main.h - (narrow ? 0 : legendH + 8) }, theme: t, lang, env, s, cycles, indicator: !!p.ind, roles: !hideRoles(), ox: !!p.ox, sheet: img('sheet') });
      const rc = roleColors(t);
      // Gleichungen mit aktuellem Schritt
      const step = dropStep(env, s);
      const R = env === 'acid' ? ACID_CORROSION : OXYGEN_CORROSION;
      // Aufgabenmodus: Die Teilgleichungen sind gesucht.
      const hideEq = ctx.isHiddenByTask('eq');
      const eq = (x: string) => (hideEq ? '?' : equationText(parseEquation(x)));
      const rows: { head: string; text: string; color: string }[] =
        env === 'acid'
          ? [
              { head: de ? '1  Oxidation (Anode)' : '1  oxidation (anode)', text: eq(R.anode), color: rc.ox },
              { head: de ? '2  Reduktion (Kathode)' : '2  reduction (cathode)', text: eq(R.cathode), color: rc.red },
              { head: de ? 'Gesamt' : 'overall', text: eq(R.overall), color: t.text },
            ]
          : [
              { head: de ? '1  Oxidation (Anode)' : '1  oxidation (anode)', text: hideEq ? '?' : `${eq(R.anode)}  | ·2`, color: rc.ox },
              { head: de ? '2  Reduktion (Kathode)' : '2  reduction (cathode)', text: eq(R.cathode), color: rc.red },
              { head: de ? '3  Fällung' : '3  precipitation', text: eq(R.follow[0]!), color: t.text },
              { head: de ? '4  Oxidation an der Luft' : '4  oxidation by air', text: eq(R.follow[1]!), color: t.text },
            ];
      const lines: CardLine[] = [];
      rows.forEach((row, i) => {
        lines.push({ text: row.head, head: true });
        lines.push({ text: row.text, color: i === step ? row.color : undefined, bold: i === step });
      });
      if (env !== 'acid') lines.push({ text: de ? 'Gesamt' : 'overall', head: true }, { text: eq(R.overall), bold: true });
      const v = dropVoltage(env, DROP_PH[env], isAdv(p));
      const hideU = ctx.isHidden('U');
      if (!hideU) {
        lines.push({ text: de ? 'Spannung' : 'Voltage', head: true });
        if (isAdv(p))
          lines.push({
            text:
              env === 'acid'
                ? `E(H⁺/H₂, pH ${fmt(DROP_PH[env], 0)}) = ${fixed(v.cathode, 2)} V; E(Fe²⁺/Fe, 10⁻⁶ mol/L) = ${fixed(v.anode, 2)} V → U = ${fixed(v.U, 2)} V`
                : `E(O₂, pH 7) = 1,229 V − 0,0592 V · 7 = ${fixed(v.cathode, 3)} V; E(Fe²⁺/Fe, 10⁻⁶ mol/L) = ${fixed(v.anode, 2)} V → U = ${fixed(v.U, 2)} V`.replace(/1,229|0,0592/g, (m) =>
                    de ? m : m.replace(',', '.'),
                  ),
          });
        else lines.push({ text: `U = ${fixed(v.cathode, 2)} V − (${fixed(v.anode, 2)} V) = ${fixed(v.U, 2)} V` });
      }
      if (env === 'salt')
        lines.push({
          text: de ? 'Na⁺ und Cl⁻ reagieren nicht mit, machen das Wasser aber leitfähig: Es geht schneller.' : 'Na⁺ and Cl⁻ do not react, but they make the water conductive: it goes faster.',
        });
      const sideBox = narrow ? { ...side, h: side.h - legendH - 6 } : side;
      const textBottom = linesCard(g, t, sideBox, env === 'acid' ? (de ? 'Säurekorrosion' : 'Acid corrosion') : de ? 'Sauerstoffkorrosion' : 'Oxygen corrosion', lines, rc.ox);
      const lb: Box = narrow ? { x: side.x, y: textBottom + 8, w: side.w, h: legendH } : { x: main.x, y: main.y + main.h - legendH, w: main.w, h: legendH };
      card(g, t, lb);
      drawParticleLegend(g, t, legendKinds(env), lb);
    }

    function renderKontakt(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const st = contactState(p.m1, p.m2);
      const { main, side } = split(W, H, narrow, 0.56, 0.48);
      const hide = ctx.isHidden('I');
      drawContactScene(g, { box: main, theme: t, lang, left: p.m1, right: p.m2, state: st, time, wear, roles: !hideRoles(), hide, meter: img('meter'), fmt });
      const ladderH = narrow ? side.h * 0.5 : side.h * 0.56;
      ladderHits = drawSeriesLadder(g, { box: { ...side, h: ladderH }, theme: t, lang, left: p.m1, right: p.m2, state: st, hide: ctx.isHidden('U'), fmt: fixed });
      const rc = roleColors(t);
      const lines: CardLine[] = [];
      if (st.same) lines.push({ text: de ? 'Zwei gleiche Metalle: Es gibt keine Spannung und keinen Strom.' : 'Two identical metals: there is no voltage and no current.' });
      else {
        const anodeHidden = ctx.isHidden('anode');
        lines.push({ text: de ? 'Anode (löst sich)' : 'Anode (dissolves)', head: true });
        lines.push({ text: anodeHidden ? '?' : dissolveEquation(st.anode.id), color: rc.ox });
        const cathode = anodeHidden ? '?' : st.cathode.name[lang];
        lines.push({ text: de ? `Kathode: ${cathode}` : `Cathode: ${cathode}`, head: true });
        lines.push({ text: equationText(parseEquation(OXYGEN_CORROSION.cathode)), color: rc.red });
        if (!hide) {
          lines.push({ text: de ? 'Strom und Abtrag (Modell)' : 'Current and loss (model)', head: true });
          lines.push({ text: `I ≈ ${fixed(st.current * 1000, 1)} mA · ${fmt(st.mgPerHour, 2)} mg ${st.anode.symbol} ${de ? 'pro Stunde' : 'per hour'}` });
          if (isAdv(p)) {
            const q = st.current * 3600;
            lines.push({
              text: de
                ? `In 1 h: Q = I · t = ${fmt(q, 1)} C; m = Q · M / (z · F) = ${fmt(st.mgPerHour, 2)} mg`
                : `In 1 h: Q = I · t = ${fmt(q, 1)} C; m = Q · M / (z · F) = ${fmt(st.mgPerHour, 2)} mg`,
            });
          }
        }
        if (st.passiveAnode && !ctx.isHiddenByTask('eq'))
          lines.push({
            text: de
              ? 'Sonst schützt Aluminium seine Oxidschicht; in Salzwasser mit Kupfer wird es angegriffen.'
              : 'Normally its oxide layer protects aluminium; in salt water with copper it is attacked.',
          });
      }
      linesCard(g, t, { x: side.x, y: side.y + ladderH + 8, w: side.w, h: side.h - ladderH - 8 }, de ? 'Was passiert?' : 'What happens?', lines, rc.ox);
    }

    function renderSchutz(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const id = protId();
      const st = protectionAt(id, site(), years);
      const sceneBox: Box = narrow ? { x: 8, y: 8, w: W - 16, h: H * 0.4 - 10 } : { x: 10, y: 10, w: W * 0.6 - 16, h: H * 0.52 - 14 };
      drawProtectionScene(g, {
        box: sceneBox,
        theme: t,
        lang,
        id,
        site: site(),
        years,
        state: st,
        time,
        roles: !hideRoles(),
        hide: ctx.isHidden('loss'),
        sheet: img('sheet'),
        supply: img('supply'),
        anode: img('anode'),
        fmt,
      });
      // Diagramm
      const rc = roleColors(t);
      plot.begin();
      plot.grid();
      const hideLoss = ctx.isHidden('loss');
      if (!hideLoss)
        for (const other of PROTECTION_IDS) {
          if (other === id) continue;
          const pts: [number, number][] = [];
          for (let y = 0; y <= MAX_YEARS; y += 0.5) pts.push([y, protectionAt(other, site(), y).steel / 1000]);
          plot.polyline(pts, { color: withAlpha(t.muted, 0.35), width: 1.2 });
        }
      const pts: [number, number][] = [];
      for (let y = 0; y <= (hideLoss ? years : MAX_YEARS); y += 0.25) pts.push([y, protectionAt(id, site(), y).steel / 1000]);
      plot.polyline(pts, { color: rc.protect, width: 3 });
      plot.vline(years, { color: withAlpha(rc.time, 0.6), width: 1.2, dash: [4, 4] });
      plot.axes();
      plot.end();
      subText(g, de ? 'Stahl übrig über die Jahre (grau: andere Verfahren)' : 'Steel left over the years (grey: other methods)', plot.rect.x + 4, plot.rect.y - 12, {
        size: 12.5,
        family: t.font,
        weight: 700,
        color: t.text,
        align: 'left',
      });
      // Karte rechts / unten
      const cardBox: Box = narrow ? { x: 8, y: H * 0.66 + 4, w: W - 16, h: H * 0.34 - 12 } : { x: W * 0.6 + 2, y: 10, w: W * 0.4 - 12, h: H - 20 };
      const extra: string[] = [];
      if (!ctx.isHidden('life')) {
        const life = yearsToFailure(id, site());
        extra.push(de ? `Durchgerostet nach: ${yearsText(life)}` : `Rusted through after: ${yearsText(life)}`);
      }
      if (st.current > 0 && !ctx.isHidden('I'))
        extra.push(de ? `Schutzstrom: ${fixed(st.current, 2)} A für ${fmt(PLATE.area, 0)} m²` : `Protective current: ${fixed(st.current, 2)} A for ${fmt(PLATE.area, 0)} m²`);
      if (st.energyPerYear > 0 && !ctx.isHidden('I')) extra.push(de ? `Energie: ${fmt(st.energyPerYear, 1)} kWh pro Jahr` : `Energy: ${fmt(st.energyPerYear, 1)} kWh per year`);
      if (st.invalid) extra.push(de ? 'Nur im Wasser oder im Boden möglich.' : 'Only possible in water or in the ground.');
      const key = EXAMPLE_IMAGE[id];
      drawExampleCard(g, { box: cardBox, theme: t, lang, id, img: key ? img(key) : null, extra, hideHow: ctx.isHiddenByTask('anode') });
    }

    function renderAnode(g: CanvasRenderingContext2D, W: number, H: number, narrow: boolean) {
      const t = th();
      const obj = objId();
      const metal = anodeMetal();
      const c = anodeCalc(obj, p.area, p.coat, metal, p.yrs);
      const hide = ctx.isHidden('mass');
      const sceneBox: Box = narrow ? { x: 8, y: 8, w: W - 16, h: H * 0.28 } : { x: 10, y: 10, w: W * 0.58 - 16, h: H * 0.56 };
      drawAnodeScene(g, { box: sceneBox, theme: t, lang, obj, metal, calc: c, years: p.yrs, used, img: img(protectedObject(obj).image), hide, fmt });
      const calcBox: Box = narrow ? { x: 8, y: sceneBox.y + sceneBox.h + 8, w: W - 16, h: H * 0.3 } : { x: 10, y: sceneBox.y + sceneBox.h + 8, w: W * 0.58 - 16, h: H - sceneBox.h - 28 };
      const lines: CardLine[] = hide
        ? [{ text: de ? 'Rechne selbst: I = A · j, Q = I · t, m = Q · M / (z · F)' : 'Work it out: I = A · j, Q = I · t, m = Q · M / (z · F)' }]
        : calcLines({ lang, area: p.area, years: p.yrs, metal, calc: c, fmt }).map((text, i) => ({ text, bold: i === 3, color: i === 3 ? roleColors(t).ox : undefined }));
      for (const n of anodeNotes(lang, metal)) lines.push({ text: n, head: true });
      const calcBottom = linesCard(g, t, calcBox, de ? 'Rechenweg' : 'Calculation', lines, roleColors(t).ox);
      const sideX = narrow ? 8 : W * 0.58 + 2;
      const sideW = narrow ? W - 16 : W * 0.42 - 12;
      const barsY = narrow ? calcBottom + 8 : 10;
      const barsH = Math.min(narrow ? H * 0.17 : H * 0.42, BARS_HEIGHT);
      barHits = drawMetalBars(g, { box: { x: sideX, y: barsY, w: sideW, h: barsH }, theme: t, lang, obj, area: p.area, coated: p.coat, years: p.yrs, metal, hide, fmt });
      // Abtrag bei gleicher Stromdichte
      const rateBox: Box = { x: sideX, y: barsY + barsH + 8, w: sideW, h: H - (barsY + barsH + 8) - 10 };
      const rates = ratesAt(p.cd);
      const hideLoss = ctx.isHidden('loss');
      const shown = rates.filter((r) => r.id !== 'ni' && r.id !== 'sn');
      const value = (r: { rate: number }) => (hideLoss ? '?' : `${fmt(r.rate, r.rate < 100 ? 1 : 0)} µm/a`);
      const rLines: CardLine[] = narrow
        ? [{ text: shown.map((r) => `${corrosionMetal(r.id).symbol} ${value(r)}`).join(' · ') }]
        : shown.map((r) => ({ text: `${corrosionMetal(r.id).name[lang]}: ${value(r)}`, bold: r.id === 'fe' }));
      rLines.push({ text: de ? 'Abtrag = j · t · M / (z · F · ρ)' : 'loss = j · t · M / (z · F · ρ)', head: true });
      linesCard(g, t, rateBox, de ? `Abtrag bei ${fmt(p.cd, p.cd < 1 ? 1 : 0)} µA/cm²` : `Loss at ${fmt(p.cd, p.cd < 1 ? 1 : 0)} µA/cm²`, rLines);
    }

    const resetTime = () => {
      s = 0;
      cycles = 0;
      wear = 0;
      used = 0;
      time = 0;
    };

    return {
      update(changed, source) {
        if (changed.has('d') || source !== 'sim') days = p.d;
        if (changed.has('yr') || source !== 'sim') years = p.yr;
        if (changed.has('mode') || changed.has('drop') || changed.has('m1') || changed.has('m2') || changed.has('obj') || changed.has('am') || changed.has('yrs')) {
          s = 0;
          cycles = 0;
          wear = 0;
          used = 0;
        }
        setupPlot();
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        const k = SPEED[p.speed] ?? 1;
        if (p.mode === 'versuch') {
          if (days < MAX_DAYS) {
            days = Math.min(MAX_DAYS, days + dt * (DAYS_PER_S[p.speed] ?? 1));
            const d = Math.round(days * 10) / 10;
            if (d !== p.d) ctx.set({ d });
            updateReadouts();
          }
        } else if (p.mode === 'tropfen') {
          s += dt * DROP_SPEED[dropEnv()] * k;
          if (s >= 1) {
            s -= 1;
            cycles += 1;
          }
        } else if (p.mode === 'kontakt') {
          const st = contactState(p.m1, p.m2);
          wear = Math.min(1, wear + dt * k * st.current * 1.2);
        } else if (p.mode === 'schutz') {
          if (years < MAX_YEARS) {
            years = Math.min(MAX_YEARS, years + dt * (YEARS_PER_S[p.speed] ?? 2));
            const y = Math.round(years * 10) / 10;
            if (y !== p.yr) ctx.set({ yr: y });
            updateReadouts();
          }
        } else if (p.mode === 'anode') used = Math.min(1, used + (dt * k) / 12);
      },
      resetTime() {
        resetTime();
        updateReadouts();
      },
      render() {
        plot.resize();
        setupPlot();
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        const narrow = !wideOf(W, H);
        tubeHits = [];
        ladderHits = [];
        barHits = [];
        switch (p.mode) {
          case 'tropfen':
            renderTropfen(g, W, H, narrow);
            break;
          case 'kontakt':
            renderKontakt(g, W, H, narrow);
            break;
          case 'schutz':
            renderSchutz(g, W, H, narrow);
            break;
          case 'anode':
            renderAnode(g, W, H, narrow);
            break;
          default:
            renderVersuch(g, W, H, narrow);
        }
        keyTargets();
      },
      action(id) {
        if (ctx.locked) return;
        if (id === 'restart') {
          resetTime();
          if (p.mode === 'versuch') {
            days = 0;
            ctx.set({ d: 0 });
          }
          if (p.mode === 'schutz') {
            years = 0;
            ctx.set({ yr: 0 });
          }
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
