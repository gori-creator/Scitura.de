import { defineSimulation, drawCard, drawImageFit, Plot, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawLabBench, drawSpecies, type ChemTheme } from '../../../sim-core/chem';
import {
  boltzmannEntropy,
  checkTask,
  countLeft,
  distribution,
  einsteinCurve,
  einsteinTemperature,
  exchange,
  GROUP_IDS,
  GROUPS,
  groupEntropies,
  initEinstein,
  initGas,
  lnBinomial,
  lnMultiplicity,
  limitTemperature,
  makeTask,
  mostProbableQA,
  probAllLeft,
  probNearHalf,
  quantaIn,
  REACTION_IDS,
  REACTIONS,
  reactionData,
  rng,
  speciesLabel,
  spontaneity,
  stepGas,
  TABLE_REACTION_IDS,
  totalEntropy,
  TROUTON,
  vapourEntropy,
  WATER,
  WATER_FUSION_ENTROPY,
  WATER_VAPOUR_ENTROPY,
  waterCurve,
  waterEntropy,
  type EntropyTask,
  type GasParticle,
  type GroupId,
  type Phase,
  type ReactionData,
  type ReactionId,
} from './model';
import { bare, copies, drawMol, drawSide, glassBox, SHAPES, type Photo } from './molecules';
import { drawGasBox, drawHBars, drawPhaseBox, drawSolid, drawTrace, drawVBar } from './scene';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'teilchen' | 'energie' | 'temperatur' | 'tabelle' | 'reaktion' | 'gesamt' | 'ueben';

interface Layout {
  main: Rect | null;
  chart: Rect;
  card: Rect | null;
  /** Zeitverlauf neben der Bühne (breit); sonst unter der Bühne */
  trace?: Rect;
  /** Bild des Vorgangs (System in seiner Umgebung) */
  scene?: Rect;
}
const NONE: Rect = { x: 0, y: 0, w: 1, h: 1 };

/** Breit, wenn genug Platz für zwei Spalten ist (Bühne ist auf großen Seiten nur ~710 px breit). */
function layoutFor(mode: Mode, w: number, h: number, quizSide: boolean): Layout {
  const wide = w >= 600 && w / h >= 1.1;
  if (mode === 'teilchen' || mode === 'energie') {
    if (wide) {
      const sw = Math.round(w * 0.63);
      const mh = Math.round(h * 0.58);
      const th = Math.round(h * 0.24);
      return { main: { x: 0, y: 0, w: sw, h: mh }, chart: { x: 0, y: mh, w: sw, h: h - mh }, card: { x: sw, y: 0, w: w - sw, h: h - th }, trace: { x: sw + 8, y: h - th + 4, w: w - sw - 16, h: th - 12 } };
    }
    const sh = Math.round(h * 0.38);
    const ch = Math.round(h * 0.3);
    return { main: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w, h: ch }, card: { x: 0, y: sh + ch, w, h: h - sh - ch } };
  }
  if (mode === 'gesamt') {
    if (wide) {
      const lw = Math.round(w * 0.42);
      const bh = Math.round(h * 0.52);
      return { scene: { x: 0, y: 0, w: lw, h: bh }, main: { x: 0, y: bh, w: lw, h: h - bh }, chart: { x: lw, y: 0, w: w - lw, h: Math.round(h * 0.56) }, card: { x: lw, y: Math.round(h * 0.56), w: w - lw, h: h - Math.round(h * 0.56) } };
    }
    const bh = Math.round(h * 0.25);
    const ch = Math.round(h * 0.33);
    const sw = Math.round(w * 0.46);
    return { scene: { x: 0, y: 0, w: sw, h: bh }, main: { x: sw, y: 0, w: w - sw, h: bh }, chart: { x: 0, y: bh, w, h: ch }, card: { x: 0, y: bh + ch, w, h: h - bh - ch } };
  }
  if (mode === 'reaktion') {
    if (wide) {
      const sw = Math.round(w * 0.64);
      const mh = Math.round(h * 0.46);
      return { main: { x: 0, y: 0, w: sw, h: mh }, chart: { x: 0, y: mh, w: sw, h: h - mh }, card: { x: sw, y: 0, w: w - sw, h } };
    }
    const mh = Math.round(h * 0.27);
    const ch = Math.round(h * 0.38);
    return { main: { x: 0, y: 0, w, h: mh }, chart: { x: 0, y: mh, w, h: ch }, card: { x: 0, y: mh + ch, w, h: h - mh - ch } };
  }
  if (mode === 'ueben') {
    if (!quizSide) return { main: null, chart: NONE, card: null };
    if (wide) return { main: null, chart: { x: Math.round(w * 0.56), y: Math.round(h * 0.08), w: Math.round(w * 0.44), h: Math.round(h * 0.8) }, card: null };
    return { main: null, chart: { x: 0, y: Math.round(h * 0.68), w, h: Math.round(h * 0.3) }, card: null };
  }
  // temperatur, tabelle: Diagramm und Karte
  if (wide) {
    const cw = Math.max(240, Math.round(w * (mode === 'tabelle' ? 0.34 : 0.37)));
    return { main: null, chart: { x: 0, y: 0, w: w - cw, h }, card: { x: w - cw, y: 0, w: cw, h } };
  }
  const ch = Math.round(h * 0.55);
  return { main: null, chart: { x: 0, y: 0, w, h: ch }, card: { x: 0, y: ch, w, h: h - ch } };
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/**
 * Entropie: Teilchen und Energie verteilen (Mikrozustände, S = k · ln W),
 * S(T) von Wasser mit Phasenübergängen, Standardentropien vergleichen,
 * Reaktionsentropie berechnen und der zweite Hauptsatz mit System und
 * Umgebung. Übungsaufgaben auf zwei Niveaus.
 */
export default defineSimulation({
  id: 'entropie',
  animated: true,
  animatedIf: (v) => v.mode === 'teilchen' || v.mode === 'energie' || v.mode === 'temperatur',
  layout: { aspect: 1.42, aspectNarrow: 0.53 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teilchen', label: L('Teilchen verteilen', 'Spreading particles') },
        { value: 'energie', label: L('Energie verteilen (eA)', 'Spreading energy (advanced)') },
        { value: 'temperatur', label: L('Entropie und Temperatur', 'Entropy and temperature') },
        { value: 'tabelle', label: L('Standardentropien', 'Standard entropies') },
        { value: 'reaktion', label: L('Reaktionsentropie', 'Entropy of reaction') },
        { value: 'gesamt', label: L('System und Umgebung', 'System and surroundings') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teilchen',
    },
    { key: 'n', type: 'number', label: L('Zahl der Teilchen N', 'Number of particles N'), min: 2, max: 60, step: 1, default: 20, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'open', type: 'boolean', label: L('Trennwand offen', 'Partition open'), default: true, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'na', type: 'number', label: L('Oszillatoren in A', 'Oscillators in A'), min: 2, max: 60, step: 1, default: 20, visibleIf: (v) => v.mode === 'energie' },
    { key: 'nb', type: 'number', label: L('Oszillatoren in B', 'Oscillators in B'), min: 2, max: 60, step: 1, default: 40, visibleIf: (v) => v.mode === 'energie' },
    { key: 'q', type: 'number', label: L('Energiequanten q', 'Energy quanta q'), min: 1, max: 120, step: 1, default: 60, visibleIf: (v) => v.mode === 'energie' },
    { key: 'tk', type: 'number', label: L('Temperatur T', 'Temperature T'), min: 0, max: 500, step: 1, default: 298, unit: 'K', visibleIf: (v) => v.mode === 'temperatur' && v.tr !== true },
    { key: 'tr', type: 'boolean', label: L('Verdampfungsentropien vergleichen (Trouton)', 'Compare entropies of vaporisation (Trouton)'), default: false, visibleIf: (v) => v.mode === 'temperatur' },
    {
      key: 'grp',
      type: 'choice',
      label: L('Stoffgruppe', 'Group of substances'),
      options: GROUP_IDS.map((id) => ({ value: id, label: GROUPS[id].name })),
      default: 'state',
      display: 'menu',
      visibleIf: (v) => v.mode === 'tabelle',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: TABLE_REACTION_IDS.map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'nh3',
      display: 'menu',
      visibleIf: (v) => v.mode === 'reaktion',
    },
    { key: 'gs', type: 'boolean', label: L('Erst vermuten, dann aufdecken', 'Guess first, then reveal'), default: false, visibleIf: (v) => v.mode === 'tabelle' || v.mode === 'reaktion' },
    {
      key: 'pr',
      type: 'choice',
      label: L('Vorgang', 'Process'),
      options: REACTION_IDS.map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'nh4no3',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gesamt',
    },
    { key: 't', type: 'number', label: L('Temperatur T', 'Temperature T'), min: 50, max: 2500, step: 1, default: 298, unit: 'K', visibleIf: (v) => v.mode === 'gesamt' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'reset', label: L('Neu starten', 'Start again'), primary: true, visibleIf: (v) => v.mode === 'teilchen' || v.mode === 'energie' },
    { id: 'reveal', label: L('Aufdecken', 'Reveal'), primary: true, visibleIf: (v) => (v.mode === 'tabelle' || v.mode === 'reaktion') && v.gs === true },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  images: {
    bench: 'labortisch.webp',
    'C(s)': 'graphit.webp',
    'NaCl(s)': 'kochsalz.webp',
    'H2O(l)': 'wasser.webp',
    'C2H5OH(l)': 'ethanol.webp',
    'Fe(s)': 'eisen.webp',
    'Cu(s)': 'probe-kupfer.webp',
    'Ag(s)': 'blech-silber.webp',
    'Na(s)': 'natrium.webp',
    'MgO(s)': 'magnesiumoxid.webp',
    'CaO(s)': 'branntkalk.webp',
    'CuSO4·5H2O(s)': 'kupfersulfat.webp',
    'NH4NO3(s)': 'ammoniumnitrat.webp',
    'CaCO3(s)': 'kalkstein.webp',
    'Al(s)': 'aluminium.webp',
    'Fe2O3(s)': 'eisenoxid.webp',
    'C6H12O6(s)': 'traubenzucker.webp',
    'H2O(s)': 'eiswuerfel.webp',
    'pot': 'kochtopf.webp',
    'cold': 'kaeltekompresse.webp',
    'kiln': 'kalkschachtofen.webp',
    'flame': 'gasflamme.webp',
    'thermite': 'thermit.webp',
    'reactor': 'reaktor.webp',
  },
  hint: (v) =>
    v.mode === 'teilchen'
      ? L(
          'Die Teilchen bewegen sich zufällig. Sieh zu, wie sie sich verteilen – und wie selten alle auf einer Seite sind.',
          'The particles move at random. Watch how they spread out – and how rarely they are all on one side.',
        )
      : v.mode === 'energie'
        ? L(
            'Jeder Punkt ist ein Energiequant. Quanten springen zufällig zwischen den Oszillatoren. Wohin fließt die Energie?',
            'Each dot is a quantum of energy. Quanta hop at random between the oscillators. Where does the energy flow?',
          )
        : v.mode === 'temperatur'
          ? L(
              'Schieb die Temperatur. Wo steigt die Entropie sprunghaft – und warum gerade dort?',
              'Move the temperature. Where does the entropy jump – and why exactly there?',
            )
          : v.mode === 'tabelle'
            ? L('Welcher Stoff hat die meiste Entropie? Vermute erst, dann vergleiche die Balken.', 'Which substance has the most entropy? Guess first, then compare the bars.')
            : v.mode === 'reaktion'
              ? L(
                  'Zähle zuerst die Gasteilchen links und rechts. Daraus folgt meist schon das Vorzeichen von ΔrS°.',
                  'First count the gas particles on the left and right. That usually already gives the sign of ΔrS°.',
                )
              : v.mode === 'gesamt'
                ? L(
                    'Ein Vorgang läuft von selbst, wenn die Entropie von System und Umgebung zusammen zunimmt.',
                    'A process runs by itself if the entropy of system and surroundings together increases.',
                  )
                : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  readouts: [
    { key: 'w', label: L('Möglichkeiten W', 'Ways W'), spoiler: true },
    { key: 's', label: L('Entropie', 'Entropy'), spoiler: true },
    { key: 'ds', label: L('Entropieänderung', 'Entropy change'), spoiler: true },
    { key: 'verdict', label: L('Freiwillig?', 'Spontaneous?'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Gas verteilt sich', 'A gas spreads out'), values: { mode: 'teilchen', n: 20, open: true } },
    { id: 'four', label: L('Vier Teilchen: alle Möglichkeiten', 'Four particles: every possibility'), values: { mode: 'teilchen', n: 4, open: true } },
    { id: 'heat', label: L('Wärme fließt von heiß nach kalt', 'Heat flows from hot to cold'), values: { mode: 'energie', na: 20, nb: 40, q: 60 } },
    { id: 'water', label: L('Eis schmilzt und verdampft', 'Ice melts and boils'), values: { mode: 'temperatur', tk: 298, tr: false } },
    { id: 'trouton', label: L('Trouton-Regel', 'Trouton’s rule'), values: { mode: 'temperatur', tr: true } },
    { id: 'gases', label: L('Gase haben viel Entropie', 'Gases have a lot of entropy'), values: { mode: 'tabelle', grp: 'state', gs: true } },
    { id: 'nh3', label: L('Ammoniaksynthese: ΔS < 0', 'Ammonia synthesis: ΔS < 0'), values: { mode: 'reaktion', rx: 'nh3', gs: true } },
    { id: 'lime', label: L('Kalk brennen: erst ab 1119 K', 'Lime burning: only above 1119 K'), values: { mode: 'gesamt', pr: 'caco3', t: 1200 } },
    { id: 'cold', label: L('Kältepack: endotherm und freiwillig', 'Cold pack: endothermic and spontaneous'), values: { mode: 'gesamt', pr: 'nh4no3', t: 298 } },
    { id: 'freeze', label: L('Wasser gefriert: S sinkt trotzdem', 'Water freezes: S falls anyway'), values: { mode: 'gesamt', pr: 'freeze', t: 263 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Entropie: Teilchen und Energie verteilen, Diagramme zu Standardentropien und zum zweiten Hauptsatz',
      canvasGas: 'Kasten mit zwei Kammern und Gasteilchen, daneben die Wahrscheinlichkeit jeder Verteilung',
      canvasSolid: 'Zwei Festkörper aus Oszillatoren tauschen Energiequanten, daneben die Zahl der Möglichkeiten',
      canvasTemp: 'Entropie von Wasser in Abhängigkeit von der Temperatur mit Sprüngen beim Schmelzen und Verdampfen',
      canvasTable: 'Balkendiagramm der Standardentropien',
      canvasReaction: 'Standardentropien der Edukte und Produkte einer Reaktion als Säulen',
      canvasTotal: 'Entropieänderung von System, Umgebung und gesamt in Abhängigkeit von der Temperatur',
      canvasQuiz: 'Übungsaufgabe zur Entropie',
    },
    en: {
      canvas: 'Entropy: spreading particles and energy, charts of standard entropies and of the second law',
      canvasGas: 'Box with two chambers and gas particles, beside it the probability of each distribution',
      canvasSolid: 'Two solids made of oscillators exchange quanta of energy, beside it the number of ways',
      canvasTemp: 'Entropy of water against temperature with jumps on melting and boiling',
      canvasTable: 'Bar chart of standard entropies',
      canvasReaction: 'Standard entropies of the reactants and products of a reaction as columns',
      canvasTotal: 'Entropy change of system, surroundings and total against temperature',
      canvasQuiz: 'Practice task on entropy',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const num = (x: number, d = 1) => fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;

    // ---- Zustand der Animationen ----
    let seed = 1;
    let gas: GasParticle[] = initGas(p.n, seed);
    let gasRng = rng(seed + 100);
    let gasTrace: number[] = [];
    let gasCounts: number[] = new Array<number>(p.n + 1).fill(0);
    let gasSamples = 0;
    let gasClock = 0;
    let osc: number[] = initEinstein(p.na, p.nb, p.q);
    let oscRng = rng(7);
    let oscTrace: number[] = [];
    let oscAcc = 0;
    let oscClock = 0;
    let phaseT = 0;

    // ---- Vermuten und Üben ----
    let revealed = false;
    let task: EntropyTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const showQuizSide = () => mode() === 'ueben' && task.reaction !== undefined && (verdict === true || tries >= 2);
    const lay = (w: number, h: number) => layoutFor(mode(), w, h, showQuizSide());

    const plot = new Plot(surface, { x: [0, 10], y: [0, 10], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart });

    plot.addHandle({
      get: () => [p.tk, waterEntropy(p.tk).S],
      set: (x) => ctx.set({ tk: Math.round(Math.max(0, Math.min(500, x))) }),
      axis: 'x',
      enabled: () => mode() === 'temperatur' && p.tr !== true,
      color: () => ctx.theme.series[1]!,
    });
    plot.addHandle({
      get: () => [p.t, 0],
      set: (x) => ctx.set({ t: Math.round(Math.max(50, Math.min(2500, x))) }),
      axis: 'x',
      enabled: () => mode() === 'gesamt',
      color: () => ctx.theme.series[4]!,
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function niceCeil(x: number): number {
      if (x <= 0) return 1;
      const e = 10 ** Math.floor(Math.log10(x));
      for (const f of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (f * e >= x - 1e-12) return f * e;
      return 10 * e;
    }

    /** Große Zahl aus ihrem natürlichen Logarithmus: genau bis 10⁶, darüber m · 10ⁿ. */
    function bigText(lnW: number): string {
      if (!Number.isFinite(lnW)) return '0';
      const log10 = lnW / Math.LN10;
      if (log10 < 6) return fmt.num(Math.round(Math.exp(lnW)), 0);
      const e = Math.floor(log10);
      const m = 10 ** (log10 - e);
      return `${num(m, 2)} · 10${sup(e)}`;
    }

    /** Wert · 10ⁿ mit fester Mantisse (für k · ln W in J/K). */
    function sciText(x: number, d = 2): string {
      if (x === 0) return '0';
      const e = Math.floor(Math.log10(Math.abs(x)));
      return `${num(x / 10 ** e, d)} · 10${sup(e)}`;
    }

    /** Zeilenzahl, die wrapText für den Text brauchen würde (mit der aktuellen Schrift). */
    function countLines(t: string, maxW: number): number {
      const g = surface.g;
      let n = 0;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            n++;
            line = word;
          } else line = next;
        }
        n++;
      }
      return n;
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line, x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) g.fillText(line, x, y);
        y += lh;
      }
      return y;
    }

    function cardWriter(box: Rect) {
      const g = surface.g;
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 14;
      const bottom = box.y + box.h - 8;
      const up = surface.width >= 640 ? 1.5 : 0;
      return {
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        x,
        maxW,
        bottom,
        // Absätze ganz oder gar nicht: Passt ein Absatz nicht mehr ganz, entfällt er (und alle folgenden)
        head(t: string, color = th().series[0]!) {
          g.font = `700 ${13 + up}px ${th().font}`;
          if (y + (countLines(t, maxW) - 1) * (17 + up) + 15 > bottom) {
            y = bottom + 1;
            return;
          }
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, 17 + up) + 2 + up * 2;
        },
        line(t: string, color = th().text, weight = 500, px = 12) {
          const size = px + up;
          g.font = `${weight} ${size}px ${th().font}`;
          if (y + (countLines(t, maxW) - 1) * size * 1.35 + size > bottom) {
            y = bottom + 1;
            return;
          }
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35) + up * 2;
        },
      };
    }

    function card(r: Rect, accent: string) {
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(surface.g, box, th(), accent);
      surface.g.save();
      surface.g.textAlign = 'left';
      surface.g.textBaseline = 'top';
      return cardWriter(box);
    }

    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Bild eines Stoffes: Foto, sonst Teilchen in einer Glaskugel, Ion oder Kristall */
    function substanceIcon(species: string, x: number, y: number, size: number): void {
      const g = surface.g;
      const t = th();
      const img = image(species);
      if (img) {
        drawImageFit(g, img, { x: x - size / 2, y: y - size / 2, w: size, h: size });
        return;
      }
      const state = stateOf(species);
      const key = bare(species);
      if (state === 'aq') {
        const label = reactionLabel(species);
        g.save();
        g.fillStyle = withAlpha('#5aa9e0', t.dark ? 0.3 : 0.25);
        g.beginPath();
        g.arc(x, y, size / 2, 0, 7);
        g.fill();
        g.restore();
        drawSpecies(g, { label, x, y, radius: size * 0.27, colors: atomColorsFor(t), theme: t, showLabel: size >= 46, shadow: true });
        return;
      }
      if (SHAPES[key]) {
        g.save();
        const lg = g.createRadialGradient(x - size * 0.15, y - size * 0.2, 2, x, y, size / 2);
        lg.addColorStop(0, t.dark ? '#2b3b54' : '#ffffff');
        lg.addColorStop(1, t.dark ? '#16202f' : '#d5e4f3');
        g.fillStyle = lg;
        g.strokeStyle = withAlpha(t.muted, 0.6);
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(x, y, size / 2 - 1, 0, 7);
        g.fill();
        g.stroke();
        g.restore();
        drawMol(g, key, x, y, size * (key === 'C3H8' || key === 'C2H6' ? 0.11 : 0.135), key.length > 3 ? 0 : -0.4, t);
        return;
      }
      if (state === 'l') {
        // ohne Foto: Becherglas mit farbloser Flüssigkeit
        const w = size * 0.56;
        const h = size * 0.74;
        g.save();
        roundRect(g, x - w / 2, y - h / 2, w, h, 4);
        g.fillStyle = withAlpha(t.dark ? '#ffffff' : '#b8cfe2', t.dark ? 0.08 : 0.25);
        g.fill();
        roundRect(g, x - w / 2 + 2, y - h * 0.12, w - 4, h * 0.62 - 2, 3);
        g.fillStyle = withAlpha('#7fb4d8', t.dark ? 0.5 : 0.45);
        g.fill();
        g.strokeStyle = withAlpha(t.muted, 0.9);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x - w / 2 - 2, y - h / 2);
        g.lineTo(x - w / 2, y - h / 2 + 3);
        g.lineTo(x - w / 2, y + h / 2 - 3);
        g.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2 + 3, y + h / 2);
        g.lineTo(x + w / 2 - 3, y + h / 2);
        g.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2, y + h / 2 - 3);
        g.lineTo(x + w / 2, y - h / 2 + 3);
        g.lineTo(x + w / 2 + 2, y - h / 2);
        g.stroke();
        g.restore();
        return;
      }
      // ohne Foto: Häufchen in passender Farbe
      const tint: Record<string, string> = { 'CuSO4(s)': '#f2f3f1', 'KCl(s)': '#f7f7f5' };
      g.save();
      g.beginPath();
      g.ellipse(x, y + size * 0.24, size * 0.46, size * 0.14, 0, 0, 7);
      g.fillStyle = t.dark ? '#41546c' : '#d9e6f0';
      g.fill();
      g.strokeStyle = withAlpha(t.muted, 0.5);
      g.stroke();
      const lg = g.createLinearGradient(x - size * 0.3, y - size * 0.2, x + size * 0.3, y + size * 0.3);
      lg.addColorStop(0, tint[species] ?? '#f4f4f2');
      lg.addColorStop(1, '#b9c0c6');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(x - size * 0.34, y + size * 0.26);
      g.quadraticCurveTo(x - size * 0.12, y - size * 0.24, x, y - size * 0.25);
      g.quadraticCurveTo(x + size * 0.12, y - size * 0.24, x + size * 0.34, y + size * 0.26);
      g.quadraticCurveTo(x, y + size * 0.36, x - size * 0.34, y + size * 0.26);
      g.fill();
      g.restore();
    }

    const stateColor = (state: string) => {
      const s = th().series;
      return state === 'g' ? s[0]! : state === 'l' ? s[5]! : state === 'aq' ? s[4]! : s[3]!;
    };
    const reactionLabel = (species: string) => speciesLabel(species).replace(/\(aq\)$/, '');
    const stateOf = (species: string) => {
      const m = /\((s|l|g|aq)\)$/.exec(species);
      return m ? m[1]! : 's';
    };

    /* -------------------------------------------------------------- */
    /* Animationen zurücksetzen                                       */
    /* -------------------------------------------------------------- */

    function resetGas(): void {
      seed += 1;
      gas = initGas(p.n, seed);
      gasRng = rng(seed + 100);
      gasTrace = [countLeft(gas)];
      gasCounts = new Array<number>(p.n + 1).fill(0);
      gasSamples = 0;
      gasClock = 0;
      if (prefersReducedMotion() && p.open) {
        // ohne Bewegung: gleich den Zustand nach einigen Sekunden zeigen
        for (let i = 0; i < 400; i++) stepGas(gas, 0.03, true, gasRng);
        gasTrace.push(countLeft(gas));
      }
    }

    function resetSolid(): void {
      osc = initEinstein(p.na, p.nb, Math.max(1, p.q));
      oscRng = rng(seed + 31);
      oscTrace = [quantaIn(osc, 0, p.na)];
      oscAcc = 0;
      oscClock = 0;
      if (prefersReducedMotion()) {
        for (let i = 0; i < 400 * (p.na + p.nb); i++) exchange(osc, oscRng);
        oscTrace.push(quantaIn(osc, 0, p.na));
      }
    }

    /* -------------------------------------------------------------- */
    /* Achsen                                                         */
    /* -------------------------------------------------------------- */

    const PAD = { left: 48, right: 16, top: 30, bottom: 30 };

    function gesamtRange(d: ReactionData): [number, number] {
      const tc = limitTemperature(d.dH, d.dS);
      let xmax = tc !== null ? niceCeil(Math.max(400, tc * 2)) : 1500;
      if (d.id === 'freeze') xmax = 400;
      xmax = Math.min(2500, Math.max(xmax, niceCeil(p.t * 1.1)));
      return [0, xmax];
    }
    function gesamtY(d: ReactionData, xmax: number): number {
      const at = totalEntropy(d.dH, d.dS, p.t);
      const far = totalEntropy(d.dH, d.dS, xmax);
      return niceCeil(Math.max(Math.abs(d.dS) * 2.2, Math.abs(far.surr) * 1.6, Math.abs(at.total) * 1.25, Math.abs(at.surr) * 1.1, 10));
    }

    function setupPlot(): void {
      const m = mode();
      if (m === 'teilchen') {
        const dist = distribution(p.n);
        const top = Math.max(...dist);
        plot.setAxes({ x: { label: tx('n links', 'n on the left'), minStep: 1 }, y: { label: tx('Wahrscheinlichkeit', 'Probability'), format: (v) => `${num(v * 100, v < 0.1 ? 1 : 0)} %` } });
        plot.setRangePadded([-0.6, p.n + 0.6], [0, niceCeil(top * 1.25)], { left: 52, right: 14, top: 30, bottom: 30 });
      } else if (m === 'energie') {
        const c = einsteinCurve(p.na, p.nb, p.q);
        const top = Math.max(...c.map((x) => x.lnW));
        plot.setAxes({ x: { label: tx('q(A) – Quanten in A', 'q(A) – quanta in A'), minStep: 1 }, y: { label: 'ln W', minStep: 1 } });
        plot.setRangePadded([0, p.q], [0, niceCeil(top * 1.12)], PAD);
      } else if (m === 'temperatur') {
        plot.setAxes({ x: { label: 'T in K', minStep: 50 }, y: { label: 'S in J/(mol·K)', minStep: 20 } });
        plot.setRangePadded([0, 500], [0, 240], PAD);
      } else if (m === 'gesamt') {
        const d = reactionData(p.pr as ReactionId);
        const [x0, x1] = gesamtRange(d);
        const ym = gesamtY(d, x1);
        plot.setAxes({ x: { label: 'T in K', minStep: 50 }, y: { label: 'ΔS in J/(mol·K)' } });
        plot.setRangePadded([x0, x1], [-ym, ym], { left: 56, right: 16, top: 30, bottom: 30 });
      }
    }

    /* -------------------------------------------------------------- */
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const clear = () => ['w', 's', 'ds', 'verdict'].forEach((k) => ctx.readout(k, null));
      clear();
      if (m === 'teilchen') {
        const n = countLeft(gas);
        const lnW = lnBinomial(p.n, n);
        ctx.readout('w', `${bigText(lnW)} (n = ${n})`);
        ctx.readout('s', `${sciText(boltzmannEntropy(lnW))} J/K`);
      } else if (m === 'energie') {
        const qa = quantaIn(osc, 0, p.na);
        const lnW = lnMultiplicity(p.na, qa) + lnMultiplicity(p.nb, p.q - qa);
        ctx.readout('w', bigText(lnW));
        ctx.readout('s', `${sciText(boltzmannEntropy(lnW))} J/K`);
      } else if (m === 'temperatur' && !p.tr) {
        ctx.readout('s', `S = ${num(waterEntropy(p.tk).S)} J/(mol·K)`);
      } else if (m === 'reaktion' && !(p.gs && !revealed)) {
        ctx.readout('ds', `ΔrS° = ${num(reactionData(p.rx as ReactionId).dS)} J/(mol·K)`);
      } else if (m === 'gesamt') {
        const d = reactionData(p.pr as ReactionId);
        const t = totalEntropy(d.dH, d.dS, p.t);
        ctx.readout('ds', `ΔS(${tx('gesamt', 'total')}) = ${num(t.total)} J/(mol·K)`);
        ctx.readout('verdict', t.total > 0 ? tx('ja', 'yes') : tx('nein', 'no'));
      }
    }

    function updateAria(): void {
      const m = mode();
      const key = m === 'teilchen' ? 'canvasGas' : m === 'energie' ? 'canvasSolid' : m === 'temperatur' ? 'canvasTemp' : m === 'tabelle' ? 'canvasTable' : m === 'reaktion' ? 'canvasReaction' : m === 'gesamt' ? 'canvasTotal' : 'canvasQuiz';
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    }

    /* -------------------------------------------------------------- */
    /* Teilchen verteilen                                             */
    /* -------------------------------------------------------------- */

    function drawGasScene(r: Rect, side?: Rect): void {
      const g = surface.g;
      const t = th();
      const narrow = r.w < 400;
      const traceH = side ? 0 : Math.min(70, Math.max(44, r.h * 0.2));
      const boxR = { x: r.x + 14, y: r.y + 28, w: r.w - 28, h: r.h - traceH - (side ? 44 : 50) };
      const n = countLeft(gas);
      drawGasBox(g, t, boxR, gas, p.open, {
        left: `${tx('links', 'left')}: ${n}`,
        right: `${tx('rechts', 'right')}: ${p.n - n}`,
      });
      drawTrace(g, t, side ?? { x: r.x + 14, y: r.y + r.h - traceH - 8, w: r.w - 28, h: traceH }, gasTrace, p.n, p.n / 2, tx('Teilchen links im Lauf der Zeit', 'Particles on the left over time'), t.series[0]!);
      if (!narrow && !p.open) {
        g.save();
        g.font = `700 12px ${t.font}`;
        g.fillStyle = t.series[3]!;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(tx('Trennwand zu', 'Partition closed'), r.x + r.w / 2, r.y + 4);
        g.restore();
      }
    }

    function drawGasChart(): void {
      const t = th();
      const dist = distribution(p.n);
      const n = countLeft(gas);
      plot.begin();
      plot.grid();
      // Aufgabenmodus: nur die beobachteten Häufigkeiten, keine berechneten Balken
      const hide = ctx.hidden;
      if (!hide) dist.forEach((pr, k) => {
        const cur = k === n;
        plot.polygon(
          [
            [k - 0.38, 0],
            [k + 0.38, 0],
            [k + 0.38, pr],
            [k - 0.38, pr],
          ],
          { fill: withAlpha(cur ? t.series[1]! : t.series[0]!, cur ? 0.85 : 0.35), stroke: cur ? t.series[1] : undefined, width: 1 },
        );
      });
      // beobachtete Häufigkeiten seit dem Öffnen
      if (gasSamples >= 20) {
        gasCounts.forEach((c, k) => {
          if (c > 0) plot.point(k, c / gasSamples, { color: t.series[3], radius: 3.2 });
        });
      }
      plot.axes();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `600 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[0]!;
      if (!hide) g.fillText(tx('Balken: berechnet', 'Bars: calculated'), r.x + r.w - 4, r.y + 2);
      if (gasSamples >= 20) {
        g.fillStyle = t.series[3]!;
        g.fillText(tx('Punkte: beobachtet', 'Dots: observed'), r.x + r.w - 4, r.y + 16);
      }
      g.restore();
    }

    function drawGasCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[0]!);
      const n = countLeft(gas);
      const lnW = lnBinomial(p.n, n);
      const lnMax = lnBinomial(p.n, Math.floor(p.n / 2));
      w.head(tx('Zahl der Möglichkeiten', 'Number of ways'));
      if (ctx.hidden) {
        w.line(`W = N! / (n! · (N − n)!) = ?`, t.text, 700, 13);
        w.line(tx(`N = ${p.n} Teilchen, n davon links. Rechne selbst, dann decke die Ergebnisse auf.`, `N = ${p.n} particles, n of them on the left. Work it out yourself, then reveal the results.`));
        surface.g.restore();
        return;
      }
      w.line(`W = ${p.n}! / (${n}! · ${p.n - n}!) = ${bigText(lnW)}`, t.text, 700, 13);
      w.line(`S = k · ln W = ${sciText(boltzmannEntropy(lnW))} J/K`, t.series[1]!, 700, 13);
      w.y += 4;
      w.line(
        tx(
          `Alle links: nur 1 Möglichkeit (S = 0). Wahrscheinlichkeit ½${sup(p.n)} = ${sciText(probAllLeft(p.n))}.`,
          `All on the left: only 1 way (S = 0). Probability ½${sup(p.n)} = ${sciText(probAllLeft(p.n))}.`,
        ),
      );
      w.line(
        tx(
          `Halb und halb: ${bigText(lnMax)} Möglichkeiten – die meisten. Anteil links zwischen 40 % und 60 %: ${num(probNearHalf(p.n, 0.1) * 100, 0)} % der Zeit.`,
          `Half and half: ${bigText(lnMax)} ways – the most. Share on the left between 40 % and 60 %: ${num(probNearHalf(p.n, 0.1) * 100, 0)} % of the time.`,
        ),
      );
      w.y += 4;
      w.line(
        tx(
          'Je mehr Teilchen, desto sicherer ist die Gleichverteilung. Für 1 mol Gas, das sich auf das doppelte Volumen ausbreitet: ΔS = R · ln 2 = 5,76 J/(mol·K).',
          'The more particles, the surer the even spread. For 1 mol of gas spreading into twice the volume: ΔS = R · ln 2 = 5.76 J/(mol·K).',
        ),
        t.muted,
        500,
        11,
      );
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Energie verteilen                                              */
    /* -------------------------------------------------------------- */

    function drawSolidScene(r: Rect, side?: Rect): void {
      const g = surface.g;
      const t = th();
      const traceH = side ? -12 : Math.min(64, Math.max(40, r.h * 0.18));
      const top = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - traceH - 26 };
      const wide = top.w > top.h * 1.1;
      const gap = 26;
      const total = p.na + p.nb;
      const qa = quantaIn(osc, 0, p.na);
      const qb = p.q - qa;
      let ra: Rect;
      let rb: Rect;
      if (wide) {
        const wa = Math.max(top.w * 0.3, (top.w - gap) * (p.na / total));
        ra = { x: top.x, y: top.y, w: Math.min(top.w * 0.7, wa), h: top.h };
        rb = { x: ra.x + ra.w + gap, y: top.y, w: top.w - ra.w - gap, h: top.h };
      } else {
        const ha = Math.max(top.h * 0.3, (top.h - gap) * (p.na / total));
        ra = { x: top.x, y: top.y, w: top.w, h: Math.min(top.h * 0.7, ha) };
        rb = { x: top.x, y: ra.y + ra.h + gap, w: top.w, h: top.h - ra.h - gap };
      }
      const perA = qa / p.na;
      const perB = qb / p.nb;
      const sub = (n: number, per: number, w: number) =>
        w < 150 ? tx(`${n} Osz.`, `${n} osc.`) : w < 230 ? tx(`${n} Osz. · ${num(per, 2)} je Osz.`, `${n} osc. · ${num(per, 2)} each`) : tx(`${n} Oszillatoren · ${num(per, 2)} je Oszillator`, `${n} oscillators · ${num(per, 2)} each`);
      drawSolid(g, t, ra, osc, 0, p.na, t.series[0]!, `A · q = ${qa}`, sub(p.na, perA, ra.w));
      drawSolid(g, t, rb, osc, p.na, total, t.series[4]!, `B · q = ${qb}`, sub(p.nb, perB, rb.w));
      // Pfeil: Richtung des Wärmeflusses (vom höheren zum niedrigeren Energieanteil)
      const diff = perA - perB;
      if (Math.abs(diff) > 0.15) {
        g.save();
        g.strokeStyle = t.series[1]!;
        g.fillStyle = t.series[1]!;
        g.lineWidth = 3;
        const cx = wide ? ra.x + ra.w + gap / 2 : ra.x + ra.w / 2;
        const cy = wide ? ra.y + ra.h / 2 : ra.y + ra.h + gap / 2;
        const dir = diff > 0 ? 1 : -1;
        const len = 9;
        g.beginPath();
        if (wide) {
          g.moveTo(cx - dir * len, cy);
          g.lineTo(cx + dir * len, cy);
        } else {
          g.moveTo(cx, cy - dir * len);
          g.lineTo(cx, cy + dir * len);
        }
        g.stroke();
        g.beginPath();
        if (wide) {
          g.moveTo(cx + dir * (len + 4), cy);
          g.lineTo(cx + dir * (len - 4), cy - 6);
          g.lineTo(cx + dir * (len - 4), cy + 6);
        } else {
          g.moveTo(cx, cy + dir * (len + 4));
          g.lineTo(cx - 6, cy + dir * (len - 4));
          g.lineTo(cx + 6, cy + dir * (len - 4));
        }
        g.closePath();
        g.fill();
        g.restore();
      }
      const best = mostProbableQA(p.na, p.nb, p.q);
      drawTrace(g, t, side ?? { x: r.x + 10, y: r.y + r.h - traceH - 8, w: r.w - 20, h: traceH }, oscTrace, p.q, best, tx('Quanten in A im Lauf der Zeit', 'Quanta in A over time'), t.series[0]!);
    }

    function drawSolidChart(): void {
      const t = th();
      const c = einsteinCurve(p.na, p.nb, p.q);
      const qa = quantaIn(osc, 0, p.na);
      const best = mostProbableQA(p.na, p.nb, p.q);
      plot.begin();
      plot.grid();
      plot.polyline(c.map((x) => [x.qA, x.lnWA] as [number, number]), { color: t.series[0], width: 2, dash: [6, 4] });
      plot.polyline(c.map((x) => [x.qA, x.lnWB] as [number, number]), { color: t.series[4], width: 2, dash: [6, 4] });
      plot.polyline(c.map((x) => [x.qA, x.lnW] as [number, number]), { color: t.series[2], width: 3 });
      plot.vline(best, { color: withAlpha(t.series[2]!, 0.6), width: 1.2, dash: [4, 4] });
      const cur = c[qa]!;
      plot.point(qa, cur.lnW, { color: t.series[1], radius: 6 });
      plot.axes();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      const items: [string, string][] = [
        [t.series[2]!, tx('ln W gesamt', 'ln W total')],
        [t.series[0]!, 'ln W(A)'],
        [t.series[4]!, 'ln W(B)'],
      ];
      items.forEach(([col, text], i) => {
        g.fillStyle = col;
        g.fillText(text, r.x + r.w - 4, r.y + 2 + i * 14);
      });
      g.restore();
    }

    function drawSolidCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[2]!);
      const qa = quantaIn(osc, 0, p.na);
      const qb = p.q - qa;
      const lnA = lnMultiplicity(p.na, qa);
      const lnB = lnMultiplicity(p.nb, qb);
      const best = mostProbableQA(p.na, p.nb, p.q);
      w.head(tx('Möglichkeiten zählen', 'Counting the ways'));
      w.line(`W = W(A) · W(B) = ${bigText(lnA)} · ${bigText(lnB)} = ${bigText(lnA + lnB)}`, t.text, 700, 12);
      w.line(
        tx(
          `Am meisten Möglichkeiten bei q(A) = ${best}: Dann hat jeder Oszillator in A und B etwa gleich viel Energie (je ${num(p.q / (p.na + p.nb), 2)} Quanten).`,
          `Most ways at q(A) = ${best}: then every oscillator in A and B has about the same energy (${num(p.q / (p.na + p.nb), 2)} quanta each).`,
        ),
      );
      w.y += 3;
      const TA = einsteinTemperature(p.na, qa);
      const TB = einsteinTemperature(p.nb, qb);
      w.line(
        tx(
          `Temperatur (in ε/k): A ${num(TA, 2)}, B ${num(TB, 2)}. Energie fließt vom wärmeren zum kälteren Körper, weil W dabei wächst – bis beide gleich warm sind.`,
          `Temperature (in ε/k): A ${num(TA, 2)}, B ${num(TB, 2)}. Energy flows from the warmer to the colder body because W grows – until both are equally warm.`,
        ),
        t.series[1]!,
        600,
        12,
      );
      w.y += 3;
      w.line(
        tx(
          'Nichts wird hier „unordentlicher“. Entropie misst, auf wie viele Arten sich die Energie verteilen kann.',
          'Nothing becomes “messier” here. Entropy measures in how many ways the energy can be spread.',
        ),
        t.muted,
        500,
        11,
      );
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Entropie und Temperatur                                        */
    /* -------------------------------------------------------------- */

    const phaseName = (ph: Phase) => (ph === 's' ? tx('Eis', 'ice') : ph === 'l' ? tx('flüssiges Wasser', 'liquid water') : tx('Wasserdampf', 'steam'));

    function drawTempChart(): void {
      const t = th();
      const pts = waterCurve(500, 250).map((x) => [x.T, x.S] as [number, number]);
      plot.begin();
      plot.grid();
      // Bereiche
      const band = (a: number, b: number, col: string, label: string) => {
        plot.polygon(
          [
            [a, 0],
            [b, 0],
            [b, 240],
            [a, 240],
          ],
          { fill: withAlpha(col, t.dark ? 0.08 : 0.05) },
        );
        plot.text((a + b) / 2, 236, label, { color: col, size: 12, weight: 'bold', align: 'center', baseline: 'top' });
      };
      band(0, WATER.Tm, t.series[3]!, tx('Eis', 'Ice'));
      band(WATER.Tm, WATER.Tb, t.series[5]!, tx('Wasser', 'Water'));
      band(WATER.Tb, 500, t.series[0]!, tx('Dampf', 'Steam'));
      plot.polyline(pts, { color: t.series[1], width: 3 });
      // Sprünge beschriften
      const sm = waterEntropy(WATER.Tm).S;
      const sb = waterEntropy(WATER.Tb).S;
      plot.text(WATER.Tm, sm, `+${num(WATER_FUSION_ENTROPY)} ${tx('Schmelzen', 'melting')}`, { color: t.text, size: 11, align: 'left', baseline: 'top', offset: [6, -4] });
      plot.text(WATER.Tb, sb + WATER_VAPOUR_ENTROPY / 2, `+${num(WATER_VAPOUR_ENTROPY)} ${tx('Verdampfen', 'boiling')}`, { color: t.text, size: 11, align: 'right', baseline: 'middle', offset: [-6, 0] });
      // Tabellenwert bei 298 K
      plot.point(298.15, 70.0, { color: t.series[2], radius: 4, hollow: true });
      plot.text(298.15, 70.0, `S°(298 K) = ${num(70)}`, { color: t.series[2], size: 11, align: 'left', baseline: 'top', offset: [12, 6] });
      // aktueller Punkt
      const cur = waterEntropy(p.tk);
      plot.vline(p.tk, { color: withAlpha(t.muted, 0.7), width: 1.2, dash: [4, 4] });
      plot.point(p.tk, cur.S, { color: t.series[1], radius: 6 });
      plot.axes();
      plot.end();
    }

    function drawTempCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[1]!);
      const cur = waterEntropy(p.tk);
      w.head(`${num(p.tk, 0)} K: ${phaseName(cur.phase)}`);
      w.line(`S = ${num(cur.S)} J/(mol·K)`, t.series[1]!, 800, 14);
      // Teilchenbild
      const hh = Math.min(170, Math.max(84, r.h * 0.27));
      const half = (w.maxW - 10) / 2;
      const g = surface.g;
      const left: Rect = { x: w.x, y: w.y + 2, w: half, h: hh };
      g.save();
      roundRect(g, left.x, left.y, left.w, left.h, 8);
      g.clip();
      if (cur.phase === 'g') {
        const img = image('pot');
        if (img) {
          const k = Math.max(left.w / img.width, left.h / img.height);
          g.drawImage(img, left.x + (left.w - img.width * k) / 2, left.y + (left.h - img.height * k) / 2, img.width * k, img.height * k);
        } else drawLabBench(g, { ...left, top: left.y + left.h * 0.7, theme: t, image: null });
      } else {
        drawLabBench(g, { ...left, top: left.y + left.h * 0.62, theme: t, image: image('bench') });
        const img = image(cur.phase === 's' ? 'H2O(s)' : 'H2O(l)');
        if (img) drawImageFit(g, img, { x: left.x + 6, y: left.y + left.h * 0.1, w: left.w - 12, h: left.h * 0.82 });
      }
      g.restore();
      drawPhaseBox(g, t, { x: w.x + half + 10, y: left.y, w: half, h: hh }, cur.phase, p.tk, phaseT);
      g.textAlign = 'left';
      g.textBaseline = 'top';
      w.y = left.y + hh + 8;
      w.line(tx('So setzt sich S zusammen:', 'How S builds up:'), t.text, 700);
      const sIce = waterEntropy(Math.min(p.tk, WATER.Tm)).S;
      w.line(tx(`Eis von 0 K an: ${num(sIce)} (davon 3,4 Restentropie)`, `Ice from 0 K: ${num(sIce)} (3.4 of it residual entropy)`), t.series[3]!, 500, 11);
      if (p.tk > WATER.Tm) {
        w.line(tx(`Schmelzen: + ${num(WATER_FUSION_ENTROPY)} (6,01 kJ/mol / 273,15 K)`, `Melting: + ${num(WATER_FUSION_ENTROPY)} (6.01 kJ/mol / 273.15 K)`), t.text, 500, 11);
        const tl = Math.min(p.tk, WATER.Tb);
        w.line(tx(`Wasser erwärmen: + ${num(WATER.cpL * Math.log(tl / WATER.Tm))} (75,3 · ln(T/273,15))`, `Warming water: + ${num(WATER.cpL * Math.log(tl / WATER.Tm))} (75.3 · ln(T/273.15))`), t.series[5]!, 500, 11);
      }
      if (p.tk > WATER.Tb) {
        w.line(tx(`Verdampfen: + ${num(WATER_VAPOUR_ENTROPY)} (40,65 kJ/mol / 373,15 K)`, `Boiling: + ${num(WATER_VAPOUR_ENTROPY)} (40.65 kJ/mol / 373.15 K)`), t.text, 500, 11);
        w.line(tx(`Dampf erwärmen: + ${num(WATER.cpG * Math.log(p.tk / WATER.Tb))}`, `Warming steam: + ${num(WATER.cpG * Math.log(p.tk / WATER.Tb))}`), t.series[0]!, 500, 11);
      }
      w.y += 4;
      w.line(
        tx(
          'Bei 0 K hätte ein idealer Kristall S = 0 (dritter Hauptsatz). Am Schmelz- und Siedepunkt springt S: ΔS = ΔH / T.',
          'At 0 K a perfect crystal would have S = 0 (third law). At the melting and boiling points S jumps: ΔS = ΔH / T.',
        ),
        t.muted,
        500,
        11,
      );
      surface.g.restore();
    }

    function drawTroutonChart(r: Rect): void {
      const t = th();
      const bars = [...TROUTON]
        .sort((a, b) => vapourEntropy(a) - vapourEntropy(b))
        .map((l) => ({ label: l.formula, sub: l.name[ctx.lang], value: vapourEntropy(l), color: l.hbond ? t.series[1]! : t.series[0]! }));
      const g = surface.g;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      if (r.w < 420) g.font = `700 11.5px ${t.font}`;
      g.fillText(tx('Verdampfungsentropie ΔS = ΔH / T(Siede) in J/(mol·K)', 'Entropy of vaporisation ΔS = ΔH / T(boil) in J/(mol·K)'), r.x + 14, r.y + 10);
      g.restore();
      drawHBars(g, t, { x: r.x + 10, y: r.y + 48, w: r.w - 20, h: r.h - 60 }, bars, {
        min: 0,
        max: 130,
        unit: '',
        format: (v) => num(v),
        band: [85, 88, tx('Trouton ≈ 85–88', 'Trouton ≈ 85–88')],
      });
    }

    function drawTroutonCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[2]!);
      w.head(tx('Trouton-Regel', 'Trouton’s rule'));
      w.line(
        tx(
          'Am Siedepunkt sind Flüssigkeit und Dampf im Gleichgewicht: ΔS(gesamt) = 0, also ΔS(Verdampfen) = ΔH / T.',
          'At the boiling point liquid and vapour are in equilibrium: ΔS(total) = 0, so ΔS(vaporisation) = ΔH / T.',
        ),
      );
      w.y += 3;
      w.line(
        tx(
          'Für viele Flüssigkeiten liegt der Wert bei etwa 85–88 J/(mol·K): Der Dampf hat jedes Mal ungefähr gleich viel mehr Platz.',
          'For many liquids the value is about 85–88 J/(mol·K): each time the vapour has roughly the same amount of extra room.',
        ),
      );
      w.y += 3;
      w.line(
        tx(
          'Wasser und Ethanol (rot) liegen darüber: Wasserstoffbrücken ordnen die Flüssigkeit, beim Verdampfen kommt mehr Entropie dazu. Methan liegt darunter.',
          'Water and ethanol (red) lie above it: hydrogen bonds order the liquid, so boiling adds more entropy. Methane lies below.',
        ),
        t.series[1]!,
        600,
      );
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Standardentropien                                              */
    /* -------------------------------------------------------------- */

    function drawTableChart(r: Rect): void {
      const t = th();
      const items = groupEntropies(p.grp as GroupId);
      const hidden = p.gs && !revealed;
      const minS = Math.min(0, ...items.map((i) => i.S));
      const maxS = Math.max(...items.map((i) => i.S));
      const g = surface.g;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('S° bei 25 °C in J/(mol·K)', 'S° at 25 °C in J/(mol·K)'), r.x + 14, r.y + 10);
      g.restore();
      drawHBars(
        g,
        t,
        { x: r.x + 10, y: r.y + 34, w: r.w - 20, h: r.h - 44 },
        items.map((i) => ({ label: i.label, sub: i.name[ctx.lang], value: i.S, color: stateColor(stateOf(i.species)), hidden, icon: (x: number, y: number, size: number) => substanceIcon(i.species, x, y, size) })),
        { min: minS < 0 ? niceCeil(-minS * 1.1) * -1 : 0, max: niceCeil(maxS * 1.15), unit: '', format: (v) => num(v) },
      );
    }

    function drawTableCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[0]!);
      const grp = GROUPS[p.grp as GroupId];
      w.head(grp.name[ctx.lang]);
      if (p.gs && !revealed) {
        w.line(tx('Ordne die Stoffe im Kopf nach ihrer Entropie. Dann tippe auf „Aufdecken“.', 'Rank the substances by entropy in your head. Then tap “Reveal”.'), t.series[3]!, 600);
      } else w.line(grp.rule[ctx.lang]);
      w.y += 6;
      const legend: [string, string][] = [
        ['s', tx('fest', 'solid')],
        ['l', tx('flüssig', 'liquid')],
        ['g', tx('gasförmig', 'gas')],
        ['aq', tx('gelöst', 'dissolved')],
      ];
      const g = surface.g;
      let x = w.x;
      g.font = `600 11px ${t.font}`;
      // Legende nur, wenn sie noch in die Karte passt
      if (w.y + 14 < w.bottom) for (const [s, label] of legend) {
        const lw = g.measureText(label).width + 26;
        if (x + lw > w.x + w.maxW) {
          x = w.x;
          w.y += 16;
        }
        g.fillStyle = stateColor(s);
        roundRect(g, x, w.y + 1, 12, 10, 3);
        g.fill();
        g.fillStyle = t.text;
        g.fillText(label, x + 16, w.y);
        x += lw;
      }
      w.y += 22;
      w.line(
        tx(
          'Anders als die Bildungsenthalpie ist S° auch für Elemente nicht null. S = 0 hätte nur ein idealer Kristall bei 0 K (dritter Hauptsatz).',
          'Unlike the enthalpy of formation, S° is not zero for elements either. Only a perfect crystal at 0 K would have S = 0 (third law).',
        ),
        t.muted,
        500,
        11,
      );
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Reaktionsentropie                                              */
    /* -------------------------------------------------------------- */

    /** Zwei Säulen: Summe der Standardentropien der Edukte und der Produkte, je Stoff ein Abschnitt. */
    function drawStacks(r: Rect, d: ReactionData, hidden: boolean, small = false): void {
      const g = surface.g;
      const t = th();
      const fs = small || r.w < 380 ? 11 : 12;
      g.save();
      g.font = `700 ${fs + 2}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      let eqY = r.y + 10;
      // Gleichung (bei Bedarf kleiner)
      let size = fs + 3;
      g.font = `700 ${size}px ${t.font}`;
      while (g.measureText(d.text).width > r.w - 16 && size > 10) {
        size -= 1;
        g.font = `700 ${size}px ${t.font}`;
      }
      g.fillText(d.text, r.x + r.w / 2, eqY);
      eqY += size + 10;
      const sumR = d.reactants.reduce((s, x) => s + x.coef * x.S, 0);
      const sumP = d.products.reduce((s, x) => s + x.coef * x.S, 0);
      const top = Math.max(sumR, sumP, 1);
      const area = { x: r.x + 10, y: eqY + 18, w: r.w - 20, h: r.y + r.h - eqY - 18 - 30 };
      const colW = Math.min(110, area.w * 0.28);
      const xr = area.x + area.w * 0.22 - colW / 2;
      const xp = area.x + area.w * 0.78 - colW / 2;
      const base = area.y + area.h;
      const k = area.h / top;
      const column = (x: number, terms: ReactionData['reactants'], sum: number, label: string) => {
        let y = base;
        terms.forEach((term) => {
          const h = term.coef * term.S * k;
          const col = stateColor(term.state);
          g.fillStyle = withAlpha(col, t.dark ? 0.6 : 0.55);
          g.strokeStyle = col;
          g.lineWidth = 1.5;
          roundRect(g, x, y - h, colW, h, 3);
          g.fill();
          g.stroke();
          if (h > fs * 1.3) {
            g.font = `700 ${fs}px ${t.font}`;
            g.fillStyle = t.text;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            const name = `${term.coef === 1 ? '' : `${term.coef} `}${term.label}`;
            const val = hidden ? '' : `${term.coef === 1 ? '' : `${term.coef} · `}${num(term.S)}`;
            const txt = val ? `${name}: ${val}` : name;
            let fsz = fs;
            while (g.measureText(txt).width > colW - 6 && fsz > 11) {
              fsz -= 1;
              g.font = `700 ${fsz}px ${t.font}`;
            }
            // passt die Zeile nicht: Stoff und Wert untereinander (wenn hoch genug), sonst nur der Stoff
            if (g.measureText(txt).width <= colW - 6) g.fillText(txt, x + colW / 2, y - h / 2);
            else if (val && h > fsz * 2.6) {
              g.fillText(name, x + colW / 2, y - h / 2 - fsz * 0.6);
              g.fillText(val, x + colW / 2, y - h / 2 + fsz * 0.6);
            } else g.fillText(name, x + colW / 2, y - h / 2);
          }
          y -= h;
        });
        g.font = `800 ${fs + 1}px ${t.font}`;
        g.fillStyle = t.text;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(hidden ? '?' : `Σ = ${num(sum)}`, x + colW / 2, base - sum * k - 4);
        g.font = `700 ${fs}px ${t.font}`;
        g.fillStyle = t.muted;
        g.textBaseline = 'top';
        g.fillText(label, x + colW / 2, base + 6);
      };
      column(xr, d.reactants, sumR, tx('Edukte', 'Reactants'));
      column(xp, d.products, sumP, tx('Produkte', 'Products'));
      // Grundlinie
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(area.x, base);
      g.lineTo(area.x + area.w, base);
      g.stroke();
      // Pfeil ΔrS°
      const ya = base - sumR * k;
      const yb = base - sumP * k;
      g.setLineDash([4, 4]);
      g.strokeStyle = withAlpha(t.muted, 0.8);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(xr + colW, ya);
      g.lineTo(xp, ya);
      g.stroke();
      g.setLineDash([]);
      const ax = (xr + colW + xp) / 2;
      const col = hidden ? t.muted : d.dS >= 0 ? t.series[2]! : t.series[1]!;
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(ax, ya);
      g.lineTo(ax, yb);
      g.stroke();
      const dir = yb < ya ? -1 : 1;
      if (Math.abs(yb - ya) > 8) {
        g.beginPath();
        g.moveTo(ax, yb);
        g.lineTo(ax - 6, yb - dir * 9);
        g.lineTo(ax + 6, yb - dir * 9);
        g.closePath();
        g.fill();
      }
      g.font = `800 ${fs + 2}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.fillText(hidden ? 'ΔrS° = ?' : `ΔrS° = ${num(d.dS)}`, ax, Math.min(ya, yb) - 6);
      g.restore();
    }

    /** Teilchen vorher und nachher: Aus der Zahl der Gasteilchen folgt meist das Vorzeichen von ΔrS° */
    function drawBeforeAfter(r: Rect, d: ReactionData): void {
      const g = surface.g;
      const t = th();
      const arrow = r.w < 420 ? 34 : 56;
      const bw = (r.w - 16 - arrow) / 2;
      const m = copies(d.reactants, d.products);
      const boxes: [Rect, ReactionData['reactants'], string][] = [
        [{ x: r.x + 8, y: r.y + 30, w: bw, h: r.h - 38 }, d.reactants, tx('vorher', 'before')],
        [{ x: r.x + 8 + bw + arrow, y: r.y + 30, w: bw, h: r.h - 38 }, d.products, tx('nachher', 'after')],
      ];
      for (const [box, list, label] of boxes) {
        drawSide(g, box, list, m, t, image);
        const gas = list.filter((x) => x.state === 'g').reduce((s, x) => s + x.coef * m, 0);
        g.save();
        g.font = `700 13px ${t.font}`;
        g.fillStyle = t.text;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(`${label}: ${gas} ${gas === 1 ? tx('Gasteilchen', 'gas particle') : tx('Gasteilchen', 'gas particles')}`, box.x + box.w / 2, r.y + 17);
        g.restore();
      }
      const ax = r.x + 8 + bw;
      const ay = r.y + 30 + (r.h - 38) / 2;
      g.save();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.moveTo(ax + 7, ay - 5);
      g.lineTo(ax + arrow - 20, ay - 5);
      g.lineTo(ax + arrow - 20, ay - 13);
      g.lineTo(ax + arrow - 6, ay);
      g.lineTo(ax + arrow - 20, ay + 13);
      g.lineTo(ax + arrow - 20, ay + 5);
      g.lineTo(ax + 7, ay + 5);
      g.closePath();
      g.fill();
      g.restore();
    }

    /** Werte verdeckt: „Erst vermuten“ bis zum Aufdecken, sonst der Aufgabenmodus */
    const reactionHidden = () => (p.gs ? !revealed : ctx.isHidden('ds'));

    function drawReactionCard(r: Rect): void {
      const t = th();
      const d = reactionData(p.rx as ReactionId);
      const hidden = reactionHidden();
      const w = card(r, t.series[2]!);
      w.head(REACTIONS[d.id].name[ctx.lang]);
      const gasR = d.reactants.filter((x) => x.state === 'g').reduce((s, x) => s + x.coef, 0);
      const gasP = d.products.filter((x) => x.state === 'g').reduce((s, x) => s + x.coef, 0);
      w.line(tx(`Gasteilchen: ${gasR} → ${gasP}`, `Gas particles: ${gasR} → ${gasP}`), t.series[0]!, 700, 13);
      if (hidden) {
        w.line(
          tx(
            'Steigt oder sinkt die Entropie? Mehr Gasteilchen → meist ΔS > 0, weniger → ΔS < 0. Gleich viele: Feststoffe und Lösungen vergleichen. Dann aufdecken.',
            'Does the entropy rise or fall? More gas particles → usually ΔS > 0, fewer → ΔS < 0. Same number: compare solids and solutions. Then reveal.',
          ),
          t.series[3]!,
          600,
        );
        surface.g.restore();
        return;
      }
      w.y += 2;
      w.line('ΔrS° = Σ S°(Produkte) − Σ S°(Edukte)'.replace('Produkte', tx('Produkte', 'products')).replace('Edukte', tx('Edukte', 'reactants')), t.text, 600, 12);
      const sum = (ts: ReactionData['reactants']) => ts.map((x) => `${x.coef === 1 ? '' : `${x.coef} · `}${num(x.S)}`).join(' + ');
      w.line(`= (${sum(d.products)}) − (${sum(d.reactants)})`, t.text, 500, 12);
      w.line(`= ${num(d.dS)} J/(mol·K)`, d.dS >= 0 ? t.series[2]! : t.series[1]!, 800, 14);
      w.y += 4;
      w.line(REACTIONS[d.id].note[ctx.lang], t.muted, 500, 12);
      w.y += 2;
      w.line(tx(`ΔrH° = ${num(d.dH)} kJ/mol – ob die Reaktion freiwillig abläuft, zeigt die Ansicht „System und Umgebung“.`, `ΔrH° = ${num(d.dH)} kJ/mol – whether the reaction is spontaneous is shown in the view “System and surroundings”.`), t.muted, 500, 11);
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* System und Umgebung                                            */
    /* -------------------------------------------------------------- */

    /** Foto des Vorgangs: Vorgang → Bildschlüssel (füllend oder freigestellt) */
    const PROCESS_PHOTO: Partial<Record<ReactionId, string>> = { nh3: 'reactor', caco3: 'kiln', ch4: 'flame', glucose: 'C6H12O6(s)', nh4no3: 'cold', nacl: 'NaCl(s)', vap: 'pot', cuso4: 'CuSO4·5H2O(s)', thermite: 'thermite', freeze: 'H2O(s)' };

    /** Das System (Bild) in seiner Umgebung; Pfeile zeigen, wohin die Wärme fließt */
    function drawSurroundings(r: Rect, d: ReactionData): void {
      const g = surface.g;
      const t = th();
      const out = d.dH < 0;
      const box: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      const warm = '#e8622c';
      const cold = '#2f86d6';
      const heat = out ? warm : cold;
      const strength = Math.min(1, Math.abs(d.dH) / 60);
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 12);
      g.clip();
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2 + 8;
      const rg = g.createRadialGradient(cx, cy, 10, cx, cy, box.w * 0.62);
      rg.addColorStop(0, withAlpha(heat, 0.18 + 0.4 * strength));
      rg.addColorStop(1, withAlpha(heat, 0.05));
      g.fillStyle = t.dark ? '#121a28' : '#f4f7fb';
      g.fillRect(box.x, box.y, box.w, box.h);
      g.fillStyle = rg;
      g.fillRect(box.x, box.y, box.w, box.h);
      const small = box.w < 240;
      const side = Math.min(box.w - (small ? 60 : 130), box.h - (small ? 52 : 72));
      const sys: Rect = { x: cx - side / 2, y: cy - side / 2, w: side, h: side };
      const key = PROCESS_PHOTO[d.id];
      const img = key ? image(key) : null;
      if (img) {
        g.save();
        roundRect(g, sys.x, sys.y, sys.w, sys.h, 10);
        g.clip();
        if (key === 'pot' || key === 'thermite') {
          const k = Math.max(sys.w / img.width, sys.h / img.height);
          g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
        } else {
          g.fillStyle = key === 'flame' ? '#101622' : t.dark ? '#22304a' : '#ffffff';
          g.fillRect(sys.x, sys.y, sys.w, sys.h);
          drawImageFit(g, img, { x: sys.x + 5, y: sys.y + 5, w: sys.w - 10, h: sys.h - 10 });
        }
        g.restore();
      } else {
        glassBox(g, sys, t);
        drawSide(g, sys, d.products, copies(d.reactants, d.products), t, image);
      }
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.5;
      roundRect(g, sys.x, sys.y, sys.w, sys.h, 10);
      g.stroke();
      // Wärmepfeile: exotherm nach außen, endotherm nach innen
      const len = Math.min(small ? 20 : 44, (box.w - side) / 2 - 8);
      const thick = small ? 4 : 5 + 5 * strength;
      for (const dir of [-1, 1])
        for (const dy of small ? [0] : [-side * 0.24, side * 0.24]) {
          const near = cx + dir * (side / 2 + 4);
          const far = near + dir * len;
          const [from, to] = out ? [near, far] : [far, near];
          const sg = Math.sign(to - from);
          const y = cy + dy;
          g.fillStyle = heat;
          g.beginPath();
          g.moveTo(from, y - thick / 2);
          g.lineTo(to - sg * thick * 1.6, y - thick / 2);
          g.lineTo(to - sg * thick * 1.6, y - thick * 1.4);
          g.lineTo(to, y);
          g.lineTo(to - sg * thick * 1.6, y + thick * 1.4);
          g.lineTo(to - sg * thick * 1.6, y + thick / 2);
          g.lineTo(from, y + thick / 2);
          g.closePath();
          g.fill();
        }
      const fs = 12;
      g.font = `700 ${fs}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillStyle = t.dark ? '#ffd0a8' : '#8a4208';
      g.fillText(tx('Umgebung', 'Surroundings'), cx, box.y + 8);
      g.fillStyle = t.text;
      g.textBaseline = 'bottom';
      if (!small) g.fillText(out ? tx('System gibt Wärme an die Umgebung ab', 'System gives heat to the surroundings') : tx('System nimmt Wärme aus der Umgebung auf', 'System takes heat from the surroundings'), cx, box.y + box.h - 7);
      else g.fillText(out ? tx('gibt Wärme ab', 'gives off heat') : tx('nimmt Wärme auf', 'takes up heat'), cx, box.y + box.h - 5);
      g.restore();
    }

    function drawTotalBars(r: Rect): void {
      const g = surface.g;
      const t = th();
      const d = reactionData(p.pr as ReactionId);
      const v = totalEntropy(d.dH, d.dS, p.t);
      const top = niceCeil((ctx.hidden ? Math.abs(v.sys) : Math.max(Math.abs(v.sys), Math.abs(v.surr), Math.abs(v.total), 1)) * 1.15);
      const fs = r.w < 300 ? 11 : 12;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx(`Bei T = ${num(p.t, 0)} K in J/(mol·K)`, `At T = ${num(p.t, 0)} K in J/(mol·K)`), r.x + 14, r.y + 8);
      g.restore();
      const area = { x: r.x + 14, y: r.y + 46, w: r.w - 28, h: r.h - 46 - 26 };
      const zeroY = area.y + area.h / 2;
      const k = area.h / 2 / top;
      const bw = Math.min(70, area.w / 4);
      const gap = (area.w - 3 * bw) / 4;
      const bars: [number, string, string][] = [
        [v.sys, t.series[0]!, tx('System', 'System')],
        [v.surr, t.series[3]!, r.w < 230 ? tx('Umgeb.', 'Surr.') : tx('Umgebung', 'Surround.')],
        [v.total, v.total > 0 ? t.series[2]! : t.series[1]!, tx('gesamt', 'total')],
      ];
      g.save();
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(area.x, zeroY);
      g.lineTo(area.x + area.w, zeroY);
      g.stroke();
      g.restore();
      bars.forEach(([val, col, label], i) => {
        const x = area.x + gap + i * (bw + gap);
        if (i > 0 && ctx.hidden) {
          // Aufgabenmodus: nur ΔS(System) ist gegeben
          drawVBar(g, t, x, bw, zeroY, zeroY, t.muted, label, '?', fs);
          return;
        }
        drawVBar(g, t, x, bw, zeroY, zeroY - val * k, col, label, num(val), fs);
      });
    }

    function drawTotalChart(): void {
      const t = th();
      const d = reactionData(p.pr as ReactionId);
      const [x0, x1] = gesamtRange(d);
      const ym = gesamtY(d, x1);
      const clamp = (y: number) => Math.max(-ym * 1.05, Math.min(ym * 1.05, y));
      const xs = Array.from({ length: 241 }, (_, i) => x0 + ((x1 - x0) * i) / 240).filter((x) => x > 0);
      /** Nur die Punkte im sichtbaren Bereich (−ΔH/T wird bei kleinem T sehr groß). */
      const inside = (f: (x: number) => number) => xs.filter((x) => Math.abs(f(x)) <= ym * 1.05).map((x) => [x, f(x)] as [number, number]);
      plot.begin();
      plot.grid();
      // freiwilliger Bereich (ΔS gesamt > 0) leicht grün
      const tc = limitTemperature(d.dH, d.dS);
      const sp = spontaneity(d.dH, d.dS);
      const shade = (a: number, b: number) =>
        plot.polygon(
          [
            [a, -ym],
            [b, -ym],
            [b, ym],
            [a, ym],
          ],
          { fill: withAlpha(t.series[2]!, t.dark ? 0.1 : 0.07) },
        );
      const hide = ctx.hidden;
      if (hide) {
        // Aufgabenmodus: Umgebung, Summe und Grenztemperatur erst nach dem Aufdecken
      } else if (sp === 'always') shade(x0, x1);
      else if (sp === 'below' && tc !== null) shade(x0, Math.min(tc, x1));
      else if (sp === 'above' && tc !== null && tc < x1) shade(tc, x1);
      plot.hline(0, { color: t.axis, width: 1.2 });
      plot.polyline(xs.map((x) => [x, d.dS] as [number, number]), { color: t.series[0], width: 2.5 });
      if (!hide) plot.polyline(inside((x) => (-d.dH * 1000) / x), { color: t.series[3], width: 2.5 });
      if (!hide) plot.polyline(inside((x) => d.dS - (d.dH * 1000) / x), { color: t.series[2], width: 3.5 });
      if (!hide && tc !== null && tc < x1) {
        plot.point(tc, 0, { color: t.text, radius: 5 });
        plot.text(tc, 0, `${num(tc, 0)} K`, { color: t.text, size: 12, weight: 'bold', align: 'right', baseline: 'bottom', offset: [-6, -6] });
      }
      const v = totalEntropy(d.dH, d.dS, p.t);
      plot.vline(p.t, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      if (!hide) plot.point(p.t, clamp(v.total), { color: t.series[2], radius: 5.5 });
      plot.axes();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      const items: [string, string][] = [
        [t.series[2]!, tx('ΔS(gesamt)', 'ΔS(total)')],
        [t.series[0]!, tx('ΔS(System) = ΔrS°', 'ΔS(system) = ΔrS°')],
        [t.series[3]!, tx('ΔS(Umgebung) = −ΔH/T', 'ΔS(surr.) = −ΔH/T')],
      ];
      items.forEach(([col, text], i) => {
        g.fillStyle = col;
        g.fillText(text, r.x + r.w - 4, r.y + 2 + i * 14);
      });
      g.restore();
    }

    function drawTotalCard(r: Rect): void {
      const t = th();
      const d = reactionData(p.pr as ReactionId);
      const v = totalEntropy(d.dH, d.dS, p.t);
      const hide = ctx.hidden;
      const w = card(r, hide ? t.series[0]! : v.total > 0 ? t.series[2]! : t.series[1]!);
      w.line(d.text, t.text, 700, 12);
      w.line(`ΔrH = ${num(d.dH, 2)} kJ/mol · ΔrS = ${num(d.dS)} J/(mol·K)`, t.muted, 600, 11);
      if (hide) {
        w.y += 2;
        w.line(tx(`Läuft der Vorgang bei ${num(p.t, 0)} K freiwillig ab? ΔS(gesamt) = ΔS(System) − ΔrH / T`, `Is the process spontaneous at ${num(p.t, 0)} K? ΔS(total) = ΔS(system) − ΔrH / T`), t.text, 700, 13);
        surface.g.restore();
        return;
      }
      w.y += 2;
      w.line(
        v.total > 0
          ? tx(`Bei ${num(p.t, 0)} K läuft der Vorgang freiwillig ab (ΔS(gesamt) > 0).`, `At ${num(p.t, 0)} K the process is spontaneous (ΔS(total) > 0).`)
          : tx(`Bei ${num(p.t, 0)} K läuft er nicht freiwillig ab (ΔS(gesamt) < 0).`, `At ${num(p.t, 0)} K it is not spontaneous (ΔS(total) < 0).`),
        v.total > 0 ? t.series[2]! : t.series[1]!,
        700,
        13,
      );
      const tc = limitTemperature(d.dH, d.dS);
      const sp = spontaneity(d.dH, d.dS);
      const rule =
        sp === 'always'
          ? tx('Exotherm und ΔS > 0: bei jeder Temperatur freiwillig.', 'Exothermic and ΔS > 0: spontaneous at any temperature.')
          : sp === 'never'
            ? tx('Endotherm und ΔS < 0: bei keiner Temperatur freiwillig.', 'Endothermic and ΔS < 0: never spontaneous.')
            : sp === 'below'
              ? tx(`Exotherm, aber ΔS < 0: nur unterhalb von ${num(tc!, 0)} K freiwillig.`, `Exothermic but ΔS < 0: spontaneous only below ${num(tc!, 0)} K.`)
              : tx(`Endotherm, aber ΔS > 0: nur oberhalb von ${num(tc!, 0)} K freiwillig.`, `Endothermic but ΔS > 0: spontaneous only above ${num(tc!, 0)} K.`);
      w.line(rule);
      w.y += 2;
      w.line(REACTIONS[d.id].note[ctx.lang], t.muted, 500, 11);
      w.y += 2;
      w.line(
        tx(`Ausblick: ΔG = −T · ΔS(gesamt) = ${num((-p.t * v.total) / 1000, 1)} kJ/mol`, `Outlook: ΔG = −T · ΔS(total) = ${num((-p.t * v.total) / 1000, 1)} kJ/mol`),
        t.series[4]!,
        600,
        11,
      );
      surface.g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const side = showQuizSide();
      const wide = W >= 600 && W / H >= 1.1;
      const room = sheet.draw(wide && side ? W * 0.54 : W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[ctx.lang],
        choices: task.choices?.map((c) => c[ctx.lang]),
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[ctx.lang],
        score,
      }, side && !wide ? lay(W, H).chart.y : undefined);
      if (!room) return;
      if (side && task.reaction) drawStacks(lay(W, H).chart, reactionData(task.reaction), false, true);
    }

    function runCheck(): void {
      const r = checkTask(task, p.qa);
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = r;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                         */
    /* -------------------------------------------------------------- */

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (source === 'init' || source === 'replace' || changed.has('n')) resetGas();
        else if (changed.has('open')) {
          gasCounts = new Array<number>(p.n + 1).fill(0);
          gasSamples = 0;
        }
        if (source === 'init' || source === 'replace' || changed.has('na') || changed.has('nb') || changed.has('q')) resetSolid();
        if (changed.has('grp') || changed.has('rx') || changed.has('gs') || changed.has('mode')) revealed = false;
        setupPlot();
        updateAria();
        updateReadouts();
        const m = mode();
        if ((m === 'teilchen' || m === 'energie' || m === 'temperatur') && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'reset') {
          if (mode() === 'teilchen') resetGas();
          else resetSolid();
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'reveal') revealed = true;
        else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'teilchen' && m !== 'energie' && m !== 'temperatur') {
          ctx.clock.pause();
          return;
        }
        const h = Math.min(dt, 0.05);
        phaseT += h;
        if (m === 'teilchen') {
          stepGas(gas, h, p.open, gasRng);
          gasClock += h;
          if (gasClock >= 0.1) {
            gasClock -= 0.1;
            const n = countLeft(gas);
            gasTrace.push(n);
            if (gasTrace.length > 240) gasTrace.shift();
            if (p.open && gasTrace.length > 30) {
              gasCounts[n] = (gasCounts[n] ?? 0) + 1;
              gasSamples++;
            }
            updateReadouts();
          }
        } else if (m === 'energie') {
          oscAcc += h * 6 * (p.na + p.nb);
          while (oscAcc >= 1) {
            exchange(osc, oscRng);
            oscAcc -= 1;
          }
          oscClock += h;
          if (oscClock >= 0.1) {
            oscClock -= 0.1;
            oscTrace.push(quantaIn(osc, 0, p.na));
            if (oscTrace.length > 240) oscTrace.shift();
            updateReadouts();
          }
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = lay(W, H);
        plot.resize();
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'teilchen') {
          drawGasScene(lo.main!, lo.trace);
          drawGasChart();
          if (lo.card) drawGasCard(lo.card);
        } else if (m === 'energie') {
          drawSolidScene(lo.main!, lo.trace);
          drawSolidChart();
          if (lo.card) drawSolidCard(lo.card);
        } else if (m === 'temperatur') {
          if (p.tr) {
            drawTroutonChart(lo.chart);
            if (lo.card) drawTroutonCard(lo.card);
          } else {
            drawTempChart();
            if (lo.card) drawTempCard(lo.card);
          }
        } else if (m === 'tabelle') {
          drawTableChart(lo.chart);
          if (lo.card) drawTableCard(lo.card);
        } else if (m === 'reaktion') {
          drawBeforeAfter(lo.main!, reactionData(p.rx as ReactionId));
          drawStacks(lo.chart, reactionData(p.rx as ReactionId), reactionHidden());
          if (lo.card) drawReactionCard(lo.card);
        } else {
          drawSurroundings(lo.scene!, reactionData(p.pr as ReactionId));
          drawTotalBars(lo.main!);
          drawTotalChart();
          if (lo.card) drawTotalCard(lo.card);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});

