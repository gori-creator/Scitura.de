import {
  defineSimulation,
  drawCard,
  Plot,
  prefersReducedMotion,
  roundRect,
  seededRandom,
  measureSubText,
  subText,
  Surface,
  TapTarget,
  withAlpha,
  type KeyTarget,
  type Rect,
} from '../../../sim-core';
import { drawLabBench, drawSphere, mixColor, readIndicatorColors, type ChemTheme, type IndicatorPalette } from '../../../sim-core/chem';
import {
  blob,
  chamberGeometry,
  drawChamberGlass,
  drawGcDevice,
  drawPaper,
  drawPens,
  drawRod,
  drawRuler,
  drawTlcPlate,
  dyeColor,
  laneColor,
  paperGeometry,
  type Img,
} from './draw';
import {
  ANALYTES,
  bestAcetone,
  checkTask,
  DYES,
  ELUENT_IDS,
  ELUENTS,
  frontHeight,
  GC_SAMPLES,
  GC_TM,
  gcPeaks,
  gcSignal,
  LEAF_DYES,
  leafEluentStrength,
  leafSpotRf,
  makeTask,
  matchReference,
  minResolution,
  PAPER,
  PAPER_SAMPLES,
  paperRf,
  rfFromK,
  SAMPLES,
  spotsFor,
  timeToFront,
  WASHBURN_K,
  type ChromTask,
  type EluentId,
  type GcSampleId,
  type LaneId,
  type Peak,
  type Spot,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'papier' | 'auswerten' | 'teilchen' | 'dc' | 'gc' | 'ueben';

/** Wie viele Minuten Laufzeit eine Sekunde Animation zeigt */
const MIN_PER_S = 2;
/** Dauer des Teilchenlaufs in s (Front erreicht das Ende) */
const WALK_T = 9;
/** Dauer der GC-Aufzeichnung in s */
const GC_PLAY_T = 8;

const laneOptions = (): { value: LaneId; label: { de: string; en: string } }[] => [
  { value: 'leer', label: L('– leer –', '– empty –') },
  ...PAPER_SAMPLES.map((s) => ({ value: s as LaneId, label: SAMPLES[s].pure ? L(`${SAMPLES[s].name.de} (rein)`, `${SAMPLES[s].name.en} (pure)`) : SAMPLES[s].name })),
];

interface Particle {
  x: number;
  y: number;
  mobile: boolean;
  tMob: number;
  kind: 0 | 1;
}

export default defineSimulation({
  id: 'chromatografie',
  animated: true,
  animatedIf: (v) => v.mode === 'papier' || v.mode === 'teilchen' || v.mode === 'gc',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  groups: [{ id: 'lanes', label: L('Proben auf dem Papier', 'Samples on the paper') }],
  images: { bench: 'labortisch.webp', pens: 'filzstifte.webp', leaves: 'moerser-blaetter.webp', gc: 'gaschromatograf.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'papier', label: L('Papierchromatografie', 'Paper chromatography') },
        { value: 'auswerten', label: L('Rf-Wert auswerten', 'Evaluate Rf values') },
        { value: 'teilchen', label: L('Teilchenmodell', 'Particle model') },
        { value: 'dc', label: L('Fließmittel wählen (DC)', 'Choose the solvent (TLC)') },
        { value: 'gc', label: L('Gaschromatografie', 'Gas chromatography') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'papier',
    },
    { key: 'l1', type: 'choice', label: L('Bahn 1', 'Lane 1'), options: laneOptions(), default: 'schwarz', group: 'lanes', visibleIf: (v) => v.mode === 'papier' || v.mode === 'auswerten' },
    { key: 'l2', type: 'choice', label: L('Bahn 2', 'Lane 2'), options: laneOptions(), default: 'blau', group: 'lanes', visibleIf: (v) => v.mode === 'papier' || v.mode === 'auswerten' },
    { key: 'l3', type: 'choice', label: L('Bahn 3', 'Lane 3'), options: laneOptions(), default: 'rot', group: 'lanes', visibleIf: (v) => v.mode === 'papier' || v.mode === 'auswerten' },
    { key: 'l4', type: 'choice', label: L('Bahn 4', 'Lane 4'), options: laneOptions(), default: 'gelb', group: 'lanes', visibleIf: (v) => v.mode === 'papier' || v.mode === 'auswerten' },
    {
      key: 'fm',
      type: 'choice',
      label: L('Fließmittel', 'Solvent'),
      options: ELUENT_IDS.map((e) => ({ value: e, label: ELUENTS[e].name })),
      default: 'wasser',
      visibleIf: (v) => v.mode === 'papier' || v.mode === 'auswerten',
    },
    { key: 'sunk', type: 'boolean', label: L('Startlinie unter dem Fließmittel', 'Start line below the solvent'), default: false, visibleIf: (v) => v.mode === 'papier' },
    {
      key: 'kA',
      type: 'number',
      label: L('Haftung blauer Farbstoff k', 'Sticking of blue dye k'),
      min: 0,
      max: 9,
      step: 0.5,
      default: 0.5,
      help: L('k = Haftzeit : Wanderzeit. k = 3 heißt: haftet dreimal so lange, wie es mitschwimmt.', 'k = time stuck : time moving. k = 3 means it sticks three times as long as it moves.'),
      visibleIf: (v) => v.mode === 'teilchen',
    },
    { key: 'kB', type: 'number', label: L('Haftung roter Farbstoff k', 'Sticking of red dye k'), min: 0, max: 9, step: 0.5, default: 3, visibleIf: (v) => v.mode === 'teilchen' },
    {
      key: 'ac',
      type: 'number',
      label: L('Aceton im Petrolether', 'Acetone in petroleum ether'),
      min: 0,
      max: 100,
      step: 5,
      default: 30,
      unit: '%',
      visibleIf: (v) => v.mode === 'dc',
    },
    {
      key: 'gs',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: (Object.keys(GC_SAMPLES) as GcSampleId[]).map((s) => ({ value: s, label: GC_SAMPLES[s].name })),
      default: 'alkane',
      visibleIf: (v) => v.mode === 'gc',
    },
    { key: 'T', type: 'number', label: L('Säulentemperatur', 'Column temperature'), min: 80, max: 180, step: 5, default: 100, unit: '°C', visibleIf: (v) => v.mode === 'gc' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'run', label: L('Neu starten', 'Run again'), primary: true, visibleIf: (v) => v.mode === 'papier' || v.mode === 'teilchen' || v.mode === 'gc' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'papier'
      ? L('Tippe auf „Neu starten“: Das Fließmittel steigt im Papier hoch und nimmt die Farbstoffe verschieden weit mit.', 'Tap “Run again”: the solvent rises through the paper and carries the dyes different distances.')
      : v.mode === 'auswerten'
        ? L('Tippe auf einen Fleck. Miss mit dem Lineal: Laufstrecke des Flecks und der Front, beide ab der Startlinie.', 'Tap a spot. Measure with the ruler: distance of the spot and of the front, both from the start line.')
        : v.mode === 'teilchen'
          ? L('Stark vergrößert: Farbstoffteilchen haften an den Fasern und lösen sich wieder. Nur gelöst wandern sie mit.', 'Highly magnified: dye particles stick to the fibres and let go again. Only when dissolved do they move along.')
          : v.mode === 'dc'
            ? L('Finde das Fließmittel, bei dem sich alle fünf Blattfarbstoffe trennen (Auflösung ≥ 1).', 'Find the solvent that separates all five leaf pigments (resolution ≥ 1).')
            : v.mode === 'gc'
              ? L('Je höher die Säulentemperatur, desto früher kommen die Stoffe – aber die Peaks rücken zusammen.', 'The hotter the column, the earlier the substances arrive – but the peaks move closer together.')
              : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'front', label: L('Laufstrecke Fließmittel', 'Solvent distance') },
    { key: 'time', label: L('Laufzeit', 'Running time') },
    { key: 'zs', label: L('Laufstrecke Fleck z_S', 'Spot distance z_S') },
    { key: 'zf', label: L('Laufstrecke Front z_F', 'Front distance z_F') },
    { key: 'rf', label: L('Rf-Wert', 'Rf value'), spoiler: true },
    { key: 'match', label: L('Stoff', 'Substance'), spoiler: true },
    { key: 'rfa', label: L('Rf blau = 1/(1 + k)', 'Rf blue = 1/(1 + k)'), spoiler: true },
    { key: 'rfb', label: L('Rf rot = 1/(1 + k)', 'Rf red = 1/(1 + k)'), spoiler: true },
    { key: 'eps', label: L('Elutionsstärke ε', 'Eluent strength ε') },
    { key: 'rs', label: L('kleinste Auflösung R_s', 'smallest resolution R_s'), spoiler: true },
    { key: 'peaks', label: L('Retentionszeiten t_R', 'Retention times t_R'), spoiler: true },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'schwarz', label: L('Schwarzer Filzstift', 'Black felt-tip pen'), values: { mode: 'papier', l1: 'schwarz', l2: 'blau', l3: 'rot', l4: 'gelb', fm: 'wasser', sunk: false } },
    { id: 'gruen', label: L('Grüner Filzstift', 'Green felt-tip pen'), values: { mode: 'papier', l1: 'gruen', l2: 'gelb', l3: 'blau', l4: 'leer', fm: 'wasser', sunk: false } },
    { id: 'lebensmittel', label: L('Lebensmittelfarben in Salzwasser', 'Food colours in salt water'), values: { mode: 'papier', l1: 'lebensmittel', l2: 'gelb', l3: 'orange', l4: 'rot', fm: 'salz', sunk: false } },
    { id: 'ethanol', label: L('Ethanol vertauscht Rot und Gelb', 'Ethanol swaps red and yellow'), values: { mode: 'papier', l1: 'schwarz', l2: 'rot', l3: 'gelb', l4: 'blau', fm: 'ethanol', sunk: false } },
    { id: 'benzin', label: L('Unpolares Fließmittel', 'Non-polar solvent'), values: { mode: 'papier', l1: 'schwarz', l2: 'gruen', l3: 'braun', l4: 'lebensmittel', fm: 'benzin', sunk: false } },
    { id: 'sunk', label: L('Startlinie zu tief', 'Start line too low'), values: { mode: 'papier', l1: 'schwarz', l2: 'gruen', l3: 'braun', l4: 'violettstift', fm: 'wasser', sunk: true } },
    { id: 'auswerten', label: L('Rf-Werte auswerten', 'Evaluate Rf values'), values: { mode: 'auswerten', l1: 'schwarz', l2: 'violett', l3: 'rot', l4: 'gelb', fm: 'wasser' } },
    { id: 'braun', label: L('Brauner Filzstift auswerten', 'Evaluate brown pen'), values: { mode: 'auswerten', l1: 'braun', l2: 'rot', l3: 'orange', l4: 'blau', fm: 'wasser' } },
    { id: 'teilchen', label: L('Teilchen: haftet stark – haftet kaum', 'Particles: sticks a lot – hardly sticks'), values: { mode: 'teilchen', kA: 0.5, kB: 3 } },
    { id: 'gleich', label: L('Teilchen: gleiche Haftung', 'Particles: same sticking'), values: { mode: 'teilchen', kA: 2, kB: 2 } },
    { id: 'dc30', label: L('Blattfarbstoffe, 30 % Aceton', 'Leaf pigments, 30 % acetone'), values: { mode: 'dc', ac: 30 } },
    { id: 'dc5', label: L('Zu unpolares Fließmittel', 'Solvent too non-polar'), values: { mode: 'dc', ac: 5 } },
    { id: 'dc90', label: L('Zu polares Fließmittel', 'Solvent too polar'), values: { mode: 'dc', ac: 90 } },
    { id: 'gc', label: L('GC: homologe Reihe', 'GC: homologous series'), values: { mode: 'gc', gs: 'alkane', T: 100 } },
    { id: 'gcheiss', label: L('GC: heiße Säule', 'GC: hot column'), values: { mode: 'gc', gs: 'alkane', T: 160 } },
    { id: 'gcx', label: L('GC: unbekannte Probe', 'GC: unknown sample'), values: { mode: 'gc', gs: 'unbekannt', T: 100 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Chromatografie',
      canvasPaper: 'Chromatografiekammer mit Papier, auf dem Farbstoffe vom Fließmittel verschieden weit mitgenommen werden',
      canvasEval: 'Fertiges Chromatogramm mit Lineal zum Bestimmen der Rf-Werte',
      canvasParticles: 'Stark vergrößerter Ausschnitt: Farbstoffteilchen haften an Fasern oder wandern mit dem Fließmittel',
      canvasTlc: 'Dünnschichtplatte mit Blattfarbstoffen und Diagramm der Rf-Werte über dem Aceton-Anteil',
      canvasGc: 'Gaschromatograf und Chromatogramm (Signal über der Zeit)',
      canvasQuiz: 'Übungsaufgabe zur Chromatografie',
    },
    en: {
      canvas: 'Chromatography',
      canvasPaper: 'Chromatography tank with paper on which the solvent carries dyes different distances',
      canvasEval: 'Finished chromatogram with a ruler for finding Rf values',
      canvasParticles: 'Highly magnified section: dye particles stick to fibres or move with the solvent',
      canvasTlc: 'Thin-layer plate with leaf pigments and a chart of Rf values against acetone share',
      canvasGc: 'Gas chromatograph and chromatogram (signal over time)',
      canvasQuiz: 'Practice task on chromatography',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    let pal: IndicatorPalette = readIndicatorColors();
    let palDark = ctx.theme.dark;
    const palette = (): IndicatorPalette => {
      if (palDark !== ctx.theme.dark) {
        pal = readIndicatorColors();
        palDark = ctx.theme.dark;
      }
      return pal;
    };
    const mode = () => p.mode as Mode;
    const lanes = (): LaneId[] => [p.l1, p.l2, p.l3, p.l4] as LaneId[];
    const eluent = () => p.fm as EluentId;
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;

    /* -------------------------------------------------------------- */
    /* Zustand Papierchromatografie                                    */
    /* -------------------------------------------------------------- */

    const K = WASHBURN_K.papier;
    const tEnd = () => timeToFront(K, PAPER.start + PAPER.maxRun - PAPER.liquid);
    /** Laufzeit in min (Start: fertig gelaufen) */
    let tRun = tEnd();
    let paperRunning = false;
    /** Front über der Startlinie in cm */
    const frontNow = () => Math.max(0, frontHeight(K, tRun, PAPER.start + PAPER.maxRun - PAPER.liquid) - (PAPER.start - PAPER.liquid));
    const laneSpots = (front: number, sunk = false): Spot[][] =>
      lanes().map((l) => (l === 'leer' ? [] : spotsFor(l, (d) => paperRf(d, eluent()), front, sunk)));

    /* -------------------------------------------------------------- */
    /* Zustand Auswerten                                               */
    /* -------------------------------------------------------------- */

    let sel: { lane: number; index: number } | null = null;
    /** Auf 1 mm gerundete Messwerte (wie mit dem Lineal) */
    const measured = (z: number) => Math.round(z * 10) / 10;
    const selectedSpot = (): Spot | null => {
      if (!sel) return null;
      const all = laneSpots(PAPER.maxRun);
      return all[sel.lane]?.[sel.index] ?? null;
    };
    const defaultSel = () => {
      const all = laneSpots(PAPER.maxRun);
      const i = all.findIndex((s) => s.length > 0);
      sel = i >= 0 ? { lane: i, index: 0 } : null;
    };
    defaultSel();
    let hits: { id: string; rect: Rect; label: string }[] = [];

    /* -------------------------------------------------------------- */
    /* Zustand Teilchenmodell                                          */
    /* -------------------------------------------------------------- */

    let parts: Particle[] = [];
    let walkT = 0;
    let walkRunning = false;
    let walkRnd = seededRandom(7);
    const N_EACH = 36;
    const TAU_MOBILE = 0.35;

    function resetWalk(): void {
      walkRnd = seededRandom(7);
      walkT = 0;
      parts = [];
      for (let i = 0; i < 2 * N_EACH; i++) {
        parts.push({ x: 0.02 + walkRnd() * 0.03, y: 0.25 + walkRnd() * 0.5, mobile: true, tMob: 0, kind: i % 2 === 0 ? 0 : 1 });
      }
    }
    function stepWalk(dt: number): void {
      const kOf = (kind: 0 | 1) => (kind === 0 ? p.kA : p.kB);
      const steps = Math.max(1, Math.ceil(dt / 0.02));
      const h = dt / steps;
      for (let s = 0; s < steps && walkT < WALK_T; s++) {
        walkT += h;
        for (const q of parts) {
          const k = kOf(q.kind);
          if (q.mobile) {
            q.x += h / WALK_T;
            q.tMob += h;
            q.y += (walkRnd() - 0.5) * 0.06;
            q.y = Math.max(0.22, Math.min(0.78, q.y));
          }
          if (k <= 0) {
            q.mobile = true;
            continue;
          }
          const tau = q.mobile ? TAU_MOBILE : k * TAU_MOBILE;
          if (walkRnd() < 1 - Math.exp(-h / tau)) {
            q.mobile = !q.mobile;
            if (!q.mobile) q.y = q.y < 0.5 ? 0.12 + walkRnd() * 0.04 : 0.84 + walkRnd() * 0.04;
            else q.y = 0.3 + walkRnd() * 0.4;
          }
        }
      }
    }
    function finishWalk(): void {
      resetWalk();
      stepWalk(WALK_T);
    }
    finishWalk();
    const measuredShare = (kind: 0 | 1): number => {
      const sel2 = parts.filter((q) => q.kind === kind);
      if (walkT <= 0) return 0;
      return sel2.reduce((a, q) => a + q.tMob, 0) / (sel2.length * walkT);
    };

    /* -------------------------------------------------------------- */
    /* Zustand Gaschromatografie                                       */
    /* -------------------------------------------------------------- */

    let gcT = 1;
    let gcRunning = false;
    const peaks = (): Peak[] => gcPeaks(p.gs as GcSampleId, p.T);
    const gcMax = (): number => {
      const last = Math.max(...peaks().map((q) => q.tR + 4 * q.sigma));
      return Math.max(4, Math.ceil(last * 1.12));
    };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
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

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: { text: string; color?: string; bold?: boolean; swatch?: string }[], accent?: string): number {
      const g = surface.g;
      const t = th();
      // Karte nur so hoch wie nötig
      const need = 40 + lines.length * 18;
      r = { ...r, h: Math.min(r.h, need) };
      drawCard(g, r, t, accent ?? t.series[4]);
      const pad = 12;
      let y = r.y + pad + 12;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 8;
      for (const ln of lines) {
        y += 18;
        if (y > r.y + r.h - 6) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.fillStyle = ln.swatch;
          g.beginPath();
          g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
          g.fill();
          x += 16;
        }
        // zu lange Zeilen verkleinern statt abschneiden
        const maxW = r.x + r.w - pad - x;
        const style = { size: 12, family: t.font, color: ln.color ?? t.text, align: 'left' as const, weight: ln.bold ? 700 : 500 };
        const w = measureSubText(g, ln.text, style);
        if (w > maxW) style.size = Math.max(9.5, (12 * maxW) / w);
        subText(g, ln.text, x, y - 4, style);
      }
      return y;
    }

    const paperBg = () => (th().dark ? '#e4e1d8' : '#fbfaf6');
    const sampleName = (l: LaneId) => (l === 'leer' ? '–' : SAMPLES[l].name[lang()]);

    /* -------------------------------------------------------------- */
    /* Ansicht: Papierchromatografie                                   */
    /* -------------------------------------------------------------- */

    function drawPaperView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pl = palette();
      const wide = wideOf(W, H);
      const scene: Rect = wide ? { x: 0, y: 0, w: W * 0.64, h: H } : { x: 0, y: 0, w: W, h: H * 0.62 };
      const info: Rect = wide ? { x: W * 0.64 + 6, y: 12, w: W * 0.36 - 18, h: H - 24 } : { x: 12, y: H * 0.62 + 8, w: W - 24, h: H * 0.38 - 18 };
      const floor = scene.y + scene.h - Math.max(26, scene.h * 0.1);
      drawLabBench(g, { ...scene, top: floor, theme: t, image: ctx.images.get('bench') });
      // Kammer
      const ch = Math.min(scene.h * 0.78, scene.w * 0.62);
      const cw = ch * 0.95;
      const cx = scene.x + scene.w * (wide ? 0.5 : 0.56);
      const geo0 = chamberGeometry(cx, floor, cw, ch);
      const geo = paperGeometry(geo0.paper, 4);
      const sunk = p.sunk;
      const liquidCm = sunk ? PAPER.start + 0.6 : PAPER.liquid;
      const front = frontNow();
      const wash = sunk ? Math.min(1, tRun / 3) : 0;
      const spots = laneSpots(front, sunk);
      // Papier hinter dem Glas, Fließmittel davor
      drawPaper(g, geo, { theme: t, pal: pl, lanes: lanes(), spots, front: sunk ? Math.max(front, 0.0001) : front, liquid: liquidCm, washOut: wash, numbers: true });
      drawRod(g, geo0.paper, geo0.rodY, t);
      const liquidPx = floor - geo.y(liquidCm);
      const tint = sunk && wash > 0.05 ? mixColor(laneColor(lanes().find((l) => l !== 'leer') ?? 'schwarz', pl, t), t.bg, 1 - wash * 0.8) : null;
      drawChamberGlass(g, { x: cx, floor, w: cw, h: ch, theme: t, liquidPx, tint });
      // Filzstifte vor der Kammer
      const pensImg: Img = ctx.images.get('pens');
      const penW = Math.min(scene.w * 0.2, 120);
      const penX = wide ? scene.x + 14 : scene.x + 10;
      if (pensImg) {
        const sc = penW / pensImg.width;
        g.drawImage(pensImg, penX, floor - pensImg.height * sc + 6, penW, pensImg.height * sc);
      } else {
        const cols = lanes()
          .filter((l) => l !== 'leer')
          .map((l) => laneColor(l, pl, t));
        drawPens(g, { x: penX, y: floor + 2, w: Math.min(penW, cols.length * 22), colors: cols, theme: t });
      }
      // Titel
      label(ELUENTS[eluent()].name[lang()], scene.x + 14, scene.y + 22, { color: t.text, weight: 700, size: 13.5 });
      label(`${tx('Fließmittel', 'solvent')}: ${ELUENTS[eluent()].polar[lang()]}`, scene.x + 14, scene.y + 40, { size: 11.5 });
      if (sunk && wash > 0.5) label(tx('✗ Probe löst sich im Fließmittel – kein Chromatogramm', '✗ Sample dissolves in the solvent – no chromatogram'), scene.x + 14, scene.y + 58, { color: t.series[1], weight: 700, size: 12 });
      // Info-Karte
      const lines: { text: string; color?: string; bold?: boolean; swatch?: string }[] = [];
      lanes().forEach((l, i) => {
        lines.push({ text: `${i + 1}  ${sampleName(l)}`, swatch: l === 'leer' ? undefined : laneColor(l, pl, t), color: l === 'leer' ? t.muted : t.text });
      });
      lines.push({ text: '' });
      lines.push({ text: `${tx('Laufzeit', 'time')}: ${num(tRun, 1)} min`, color: t.muted });
      lines.push({ text: `${tx('Front über Startlinie', 'front above start')}: ${num(front, 1)} cm`, color: t.muted });
      if (!paperRunning && front >= PAPER.maxRun - 0.01 && !sunk) {
        const n = spots.reduce((a, s) => a + s.length, 0);
        lines.push({ text: tx(`fertig: ${n} Flecke – Front markieren!`, `done: ${n} spots – mark the front!`), color: t.series[2], bold: true });
      }
      card(info, tx('Bahnen', 'Lanes'), lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Auswerten                                              */
    /* -------------------------------------------------------------- */

    function drawEvalView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pl = palette();
      const wide = wideOf(W, H);
      const left: Rect = wide ? { x: 0, y: 0, w: W * 0.56, h: H } : { x: 0, y: 0, w: W, h: H * 0.6 };
      const info: Rect = wide ? { x: W * 0.56 + 6, y: 12, w: W * 0.44 - 18, h: H - 24 } : { x: 12, y: H * 0.6 + 6, w: W - 24, h: H * 0.4 - 16 };
      const ph = left.h - 40;
      const pw = Math.min(left.w - 90, ph * 0.95);
      const pr: Rect = { x: left.x + 70 + (left.w - 90 - pw) / 2, y: left.y + 22, w: pw, h: ph };
      const geo = paperGeometry(pr, 4);
      const all = laneSpots(PAPER.maxRun);
      drawPaper(g, geo, { theme: t, pal: pl, lanes: lanes(), spots: all, front: PAPER.maxRun, liquid: 0, frontMark: true, numbers: true, selected: sel });
      drawRuler(g, { x: pr.x - 8, y0: geo.y(PAPER.start), s: geo.s, cm: PAPER.maxRun + 0.5, theme: t, lang: lang() });
      // Bezeichnungen
      label(tx('Front', 'front'), pr.x + pr.w - 6, geo.y(PAPER.start + PAPER.maxRun) - 5, { size: 11, align: 'right' });
      label(tx('Startlinie', 'start line'), pr.x + pr.w - 6, geo.y(PAPER.start) + 14, { size: 11, align: 'right' });
      // Treffer für Antippen
      hits = [];
      all.forEach((spots, i) =>
        spots.forEach((sp, k) => {
          const x = geo.laneX(i);
          const y = geo.y(PAPER.start + sp.z);
          const r = Math.max(12, geo.s * 0.45);
          hits.push({ id: `${i}:${k}`, rect: { x: x - r, y: y - r, w: 2 * r, h: 2 * r }, label: `${tx('Bahn', 'lane')} ${i + 1}, ${tx('Fleck', 'spot')} ${k + 1}` });
        }),
      );
      // Messpfeile zum gewählten Fleck
      const sp = selectedSpot();
      if (sel && sp) {
        const x = geo.laneX(sel.lane) + geo.rect.w / 8 - 4;
        const y0 = geo.y(PAPER.start);
        const yS = geo.y(PAPER.start + sp.z);
        const yF = geo.y(PAPER.start + PAPER.maxRun);
        arrowV(x, y0, yS, t.series[0]!);
        arrowV(x + 10, y0, yF, t.series[3]!);
        subText(surface.g, 'z_S', x - 5, (y0 + yS) / 2, { size: 12.5, family: t.font, color: t.series[0]!, align: 'right', weight: 700, halo: paperBg() });
        subText(surface.g, 'z_F', x + 15, (yS + yF) / 2, { size: 12.5, family: t.font, color: t.series[3]!, align: 'left', weight: 700, halo: paperBg() });
      }
      // Karte mit Rechnung
      const lines: { text: string; color?: string; bold?: boolean; swatch?: string }[] = [];
      if (sel && sp) {
        const zs = measured(sp.z);
        const zf = PAPER.maxRun;
        const showRf = !ctx.isHidden('rf');
        lines.push({ text: `${tx('Bahn', 'Lane')} ${sel.lane + 1}: ${sampleName(lanes()[sel.lane]!)}`, bold: true });
        lines.push({ text: `z_S = ${num(zs, 1)} cm   z_F = ${num(zf, 1)} cm`, color: t.series[0] });
        lines.push({ text: `Rf = z_S : z_F = ${num(zs, 1)} : ${num(zf, 1)}${showRf ? ` ≈ ${num(zs / zf, 2)}` : ' = ?'}`, bold: true });
        const refs = lanes()
          .map((l, i) => ({ l, i }))
          .filter((x) => x.l !== 'leer' && SAMPLES[x.l as Exclude<LaneId, 'leer'>].pure && x.i !== sel!.lane);
        const m = matchReference(
          zs / zf,
          refs.map((x) => SAMPLES[x.l as Exclude<LaneId, 'leer'>].parts[0]!.dye),
          eluent(),
        );
        if (!ctx.isHidden('match')) {
          lines.push({ text: '' });
          if (SAMPLES[lanes()[sel.lane] as Exclude<LaneId, 'leer'>].pure) lines.push({ text: tx('Vergleichsstoff (Reinstoff)', 'reference (pure substance)'), color: t.muted });
          else if (m) lines.push({ text: tx(`gleicher Rf wie ${DYES[m].name.de} → wohl ${DYES[m].name.de}`, `same Rf as ${DYES[m].name.en} → probably ${DYES[m].name.en}`), color: t.series[2], bold: true, swatch: dyeColor(m, pl) });
          else lines.push({ text: tx('kein Vergleichsstoff auf gleicher Höhe', 'no reference at the same height'), color: t.series[1] });
        }
      } else lines.push({ text: tx('Tippe auf einen Fleck.', 'Tap a spot.'), color: t.muted });
      lines.push({ text: '' });
      lines.push({ text: tx('Rf = Laufstrecke Stoff : Laufstrecke Front', 'Rf = distance of substance : distance of front'), color: t.muted });
      lines.push({ text: tx('beide ab der Startlinie, zur Fleckmitte', 'both from the start line, to the spot centre'), color: t.muted });
      card(info, tx('Auswertung', 'Evaluation'), lines, t.series[0]);
    }

    function arrowV(x: number, y0: number, y1: number, color: string): void {
      const g = surface.g;
      g.save();
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x, y1);
      g.stroke();
      for (const [yy, dir] of [
        [y1, 1],
        [y0, -1],
      ] as const) {
        g.beginPath();
        g.moveTo(x, yy);
        g.lineTo(x - 4, yy + 7 * dir);
        g.lineTo(x + 4, yy + 7 * dir);
        g.closePath();
        g.fill();
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchenmodell                                         */
    /* -------------------------------------------------------------- */

    function drawParticleView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pl = palette();
      const wide = wideOf(W, H);
      const ch: Rect = wide ? { x: 20, y: 54, w: W - 40, h: H * 0.48 } : { x: 12, y: 54, w: W - 24, h: H * 0.42 };
      label(tx('Ausschnitt aus dem Papier, stark vergrößert', 'Section of the paper, highly magnified'), ch.x, 22, { color: t.text, weight: 700, size: 13.5 });
      label(tx('Fließrichtung →', 'flow direction →'), ch.x, 40, { size: 11.5 });
      // Fließmittel (bis zur Front)
      const fx = ch.x + Math.min(1, walkT / WALK_T) * ch.w;
      g.save();
      g.fillStyle = withAlpha(t.series[5]!, t.dark ? 0.16 : 0.1);
      g.fillRect(ch.x, ch.y, fx - ch.x, ch.h);
      g.strokeStyle = withAlpha(t.series[5]!, 0.6);
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(fx, ch.y);
      g.lineTo(fx, ch.y + ch.h);
      g.stroke();
      g.setLineDash([]);
      g.restore();
      label(tx('Front', 'front'), Math.min(fx + 4, ch.x + ch.w - 34), ch.y - 4, { size: 11, color: t.series[5] });
      // Fasern (stationäre Phase) oben und unten
      const fiber = t.dark ? '#cfc7b3' : '#e2d6b8';
      for (const top of [true, false]) {
        g.save();
        g.fillStyle = fiber;
        g.strokeStyle = withAlpha(t.text, 0.25);
        g.beginPath();
        const y0 = top ? ch.y : ch.y + ch.h;
        const dir = top ? 1 : -1;
        g.moveTo(ch.x, y0);
        for (let x = ch.x; x <= ch.x + ch.w; x += 6) g.lineTo(x, y0 + dir * (ch.h * 0.1 + Math.sin(x * 0.09 + (top ? 0 : 2)) * ch.h * 0.025));
        g.lineTo(ch.x + ch.w, y0);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      label(tx('Cellulosefaser (stationäre Phase)', 'cellulose fibre (stationary phase)'), ch.x + 8, ch.y + 13, { size: 10.5, color: mixColor(t.text, fiber, 0.2) });
      label(tx('Fließmittel (mobile Phase)', 'solvent (mobile phase)'), ch.x + 8, ch.y + ch.h / 2 + 4, { size: 10.5, color: withAlpha(t.text, 0.55) });
      // Teilchen
      const colA = dyeColor('blau', pl);
      const colB = dyeColor('rot', pl);
      const r = Math.max(3.2, Math.min(5.5, ch.h / 26));
      for (const q of parts) {
        const x = ch.x + Math.min(1, q.x) * ch.w;
        const y = ch.y + q.y * ch.h;
        // Farbstoff-Teilchen als Kugeln im Kern-Stil (Stofffarbe bleibt die des Farbstoffs)
        drawSphere(g, x, y, r, q.kind === 0 ? colA : colB, { dark: t.dark, alpha: q.mobile ? 1 : 0.85 });
        if (!q.mobile) {
          g.strokeStyle = t.text;
          g.lineWidth = 0.8;
          g.beginPath();
          g.arc(x, y, r + 1, 0, Math.PI * 2);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      // Balken: Rf aus k und gemessen
      const box: Rect = { x: ch.x, y: ch.y + ch.h + 22, w: ch.w, h: H - (ch.y + ch.h + 22) - 10 };
      const hidden = ctx.isHidden('rfa') || ctx.isHidden('rfb');
      const rows = [
        { name: tx('blau', 'blue'), k: p.kA, col: colA, m: measuredShare(0) },
        { name: tx('rot', 'red'), k: p.kB, col: colB, m: measuredShare(1) },
      ];
      const rowH = Math.min(46, box.h / 2.6);
      const barX = box.x + Math.min(190, box.w * 0.34);
      const barW = box.x + box.w - barX - 10;
      label(tx('Anteil der Zeit, in der ein Teilchen wandert', 'share of time a particle is moving'), box.x, box.y + 2, { size: 11.5, color: t.text, weight: 700 });
      rows.forEach((rw, i) => {
        const y = box.y + 14 + i * rowH;
        label(`${rw.name}: k = ${num(rw.k, 1)}`, box.x, y + rowH * 0.45, { size: 12, color: t.text });
        g.fillStyle = withAlpha(t.muted, 0.15);
        roundRect(g, barX, y + 4, barW, rowH * 0.5, 4);
        g.fill();
        g.fillStyle = withAlpha(rw.col, 0.85);
        roundRect(g, barX, y + 4, barW * Math.min(1, rw.m), rowH * 0.5, 4);
        g.fill();
        if (!hidden) {
          const th1 = rfFromK(rw.k);
          g.strokeStyle = t.text;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(barX + barW * th1, y);
          g.lineTo(barX + barW * th1, y + rowH * 0.5 + 8);
          g.stroke();
          label(`${tx('gemessen', 'measured')} ${num(rw.m, 2)} · 1/(1 + k) = ${num(th1, 2)}`, barX, y + rowH * 0.5 + 20, { size: 11 });
        } else label(`${tx('gemessen', 'measured')} ${num(rw.m, 2)}`, barX, y + rowH * 0.5 + 20, { size: 11 });
      });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Dünnschicht, Fließmittel wählen                         */
    /* -------------------------------------------------------------- */

    const NONE: Rect = { x: 0, y: 0, w: 1, h: 1 };
    let dcPlotRect: Rect = NONE;
    let gcPlotRect: Rect = NONE;
    const plotOpts = { equalAspect: false, pan: false, zoom: false, controls: false } as const;
    const dcPlot = new Plot(surface, { ...plotOpts, x: [0, 100], y: [0, 1], region: () => (mode() === 'dc' ? dcPlotRect : NONE) });
    const gcPlot = new Plot(surface, { ...plotOpts, x: [0, 10], y: [0, 1], region: () => (mode() === 'gc' ? gcPlotRect : NONE) });

    function drawTlcView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pl = palette();
      const wide = wideOf(W, H);
      const plateArea: Rect = wide ? { x: 0, y: 0, w: W * 0.34, h: H } : { x: 0, y: 0, w: W, h: H * 0.46 };
      dcPlotRect = wide ? { x: W * 0.36, y: 30, w: W * 0.62, h: H - 40 } : { x: 6, y: H * 0.46 + 30, w: W - 12, h: H * 0.54 - 34 };
      // Platte (wie Papier: 10 cm hoch, Start 1,5 cm, Front 8 cm)
      const ph = plateArea.h - (wide ? 84 : 50);
      const pw = Math.min(plateArea.w * 0.5, ph * 0.32);
      const pr: Rect = { x: plateArea.x + (wide ? 24 : plateArea.w * 0.5 - pw - 20), y: plateArea.y + 34, w: pw, h: ph };
      drawTlcPlate(g, pr, t);
      const geo = paperGeometry(pr, 1);
      const spots = spotsFor('blatt', leafSpotRf(p.ac), PAPER.maxRun);
      g.save();
      g.setLineDash([4, 3]);
      g.strokeStyle = withAlpha('#3a3a3a', 0.6);
      for (const cm of [PAPER.start, PAPER.start + PAPER.maxRun]) {
        g.beginPath();
        g.moveTo(pr.x + 3, geo.y(cm));
        g.lineTo(pr.x + pr.w - 3, geo.y(cm));
        g.stroke();
      }
      g.restore();
      for (const sp of spots) blob(g, geo.laneX(0), geo.y(PAPER.start + sp.z), Math.max(8, geo.s * 0.32), Math.max(3, geo.s * 1.5 * sp.sigma), dyeColor(sp.dye, pl), 0.55 + 0.4 * sp.amount);
      label(tx('Kieselgel', 'silica'), pr.x, pr.y - 10, { size: 11.5, color: t.text, weight: 700 });
      label(`${p.ac} % ${tx('Aceton', 'acetone')}`, pr.x, pr.y + pr.h + 18, { size: 12, color: t.text, weight: 700 });
      const rsInfo = minResolution(spots);
      if (!ctx.isHidden('rs')) {
        const ok = rsInfo.rs >= 1;
        const txt = `R_s = ${num(rsInfo.rs, 2)} ${ok ? tx('✓ getrennt', '✓ separated') : tx('✗ nicht getrennt', '✗ not separated')}`;
        subText(g, txt, pr.x, pr.y + pr.h + 36, { size: 12, family: t.font, color: ok ? t.series[2]! : t.series[1]!, align: 'left', weight: 700 });
      }
      // Blätter (Foto oder Legende)
      const legendX = wide ? pr.x + pr.w + 16 : pr.x + pr.w + 26;
      const leaves = ctx.images.get('leaves');
      let ly = pr.y + 8;
      if (leaves && (wide ? plateArea.w - (legendX - plateArea.x) > 60 : true)) {
        const lw = Math.min(110, plateArea.x + plateArea.w - legendX - 8);
        if (lw > 40) {
          g.drawImage(leaves, legendX, ly, lw, (leaves.height / leaves.width) * lw);
          ly += (leaves.height / leaves.width) * lw + 10;
        }
      }
      let legendRight = 0;
      for (const d of LEAF_DYES) {
        g.fillStyle = dyeColor(d, pl);
        g.beginPath();
        g.arc(legendX + 5, ly, 5, 0, Math.PI * 2);
        g.fill();
        const name = DYES[d].name[lang()].replace(' (Xanthophyll)', '').replace(' (xanthophyll)', '');
        label(name, legendX + 14, ly + 4, { size: 11, color: t.text });
        g.font = `600 11px ${t.font}`;
        legendRight = Math.max(legendRight, legendX + 14 + g.measureText(name).width);
        ly += 18;
      }
      // Diagramm beginnt erst rechts der Legende (sonst verdeckt es „Chlorophyll a/b“)
      if (wide && legendRight + 6 > dcPlotRect.x) {
        const shift = legendRight + 6 - dcPlotRect.x;
        dcPlotRect = { ...dcPlotRect, x: dcPlotRect.x + shift, w: dcPlotRect.w - shift };
      }
      // Diagramm Rf über Aceton-Anteil
      dcPlot.resize();
      dcPlot.setRangePadded([0, 100], [0, 1], { left: 44, bottom: 34, top: 14, right: 12 });
      dcPlot.setAxes({ x: { label: tx('Aceton in %', 'acetone in %') }, y: { label: 'Rf' } });
      dcPlot.begin();
      dcPlot.grid();
      const best = bestAcetone();
      dcPlot.polygon(
        [
          [best.percent - 5, 0],
          [best.percent + 5, 0],
          [best.percent + 5, 1],
          [best.percent - 5, 1],
        ],
        { fill: withAlpha(t.series[2]!, 0.08) },
      );
      for (const d of LEAF_DYES) dcPlot.fn((x) => leafSpotRf(x)(d), { color: dyeColor(d, pl), width: 2.4 });
      dcPlot.vline(p.ac, { color: t.text, dash: [5, 4], width: 1.4 });
      for (const sp of spots) dcPlot.point(p.ac, sp.rf, { color: dyeColor(sp.dye, pl) });
      dcPlot.axes();
      dcPlot.end();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Gaschromatografie                                       */
    /* -------------------------------------------------------------- */

    function drawGcView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = wideOf(W, H);
      const dev: Rect = wide ? { x: 14, y: 40, w: W * 0.26, h: H * 0.5 } : { x: 12, y: 34, w: W * 0.34, h: H * 0.24 };
      gcPlotRect = wide ? { x: W * 0.3, y: 20, w: W * 0.68, h: H - 30 } : { x: 6, y: H * 0.3, w: W - 12, h: H * 0.7 - 8 };
      const pk = peaks();
      const tMax = gcMax();
      label(tx('Gaschromatograf', 'Gas chromatograph'), dev.x, 22, { color: t.text, weight: 700, size: 13 });
      drawGcDevice(g, dev, { theme: t, tempC: p.T, time: performance.now() / 1000, running: gcRunning, image: ctx.images.get('gc') });
      const below = wide ? dev.y + dev.h + 22 : dev.y;
      const bx = wide ? dev.x : dev.x + dev.w + 14;
      label(`${tx('Säule', 'column')}: ${p.T} °C`, bx, below, { size: 12, color: t.text, weight: 600 });
      label(`${tx('Trägergas', 'carrier gas')}: He`, bx, below + 18, { size: 11.5 });
      label(`t_M = ${num(GC_TM, 1)} min (${tx('Luft', 'air')})`.replace('t_M', 'tₘ'), bx, below + 36, { size: 11.5 });
      // Chromatogramm
      const smax = Math.max(...pk.map((q) => q.area / (q.sigma * Math.sqrt(2 * Math.PI))));
      gcPlot.resize();
      gcPlot.setRangePadded([0, tMax], [0, 1.15], { left: 30, bottom: 34, top: 12, right: 14 });
      gcPlot.setAxes({ x: { label: tx('t in min', 't in min') }, y: { label: tx('Signal', 'signal'), numbers: false } });
      gcPlot.begin();
      gcPlot.grid();
      const until = gcRunning ? gcT * tMax : tMax;
      const pts: [number, number][] = [];
      const n = 900;
      for (let i = 0; i <= n; i++) {
        const tt = (i / n) * until;
        pts.push([tt, gcSignal(pk, tt) / smax]);
      }
      gcPlot.polyline(pts, { color: t.series[0], width: 2 });
      gcPlot.axes();
      gcPlot.text(GC_TM, gcSignal(pk, GC_TM) / smax + 0.05, tx('Luft', 'air'), { size: 10.5, color: t.muted, align: 'center', avoid: 20 });
      const unknown = p.gs === 'unbekannt';
      pk.forEach((q, i) => {
        if (q.tR > until) return;
        const top = gcSignal(pk, q.tR) / smax;
        const name = unknown && ctx.isHidden('peaks') ? `${tx('Peak', 'peak')} ${i + 1}` : ANALYTES[q.id].name[lang()];
        gcPlot.text(q.tR, Math.min(1.08, top + 0.06), name, { size: 11.5, color: t.text, weight: '600', align: 'center', avoid: 30 });
        if (!ctx.isHidden('peaks')) gcPlot.text(q.tR, Math.min(1.08, top + 0.06), `${num(q.tR, 1)} min`, { size: 10.5, color: t.muted, align: 'center', offset: [0, 14], avoid: 30 });
      });
      gcPlot.end();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    let task: ChromTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      const lvl = task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level');
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${lvl}${task.predict ? tx(' · erst vermuten', ' · predict first') : ''}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[lang()]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y =
        wrapText(
          ans
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'),
          pad,
          y,
          maxW,
          (narrow ? 13 : 15) * 1.35,
        ) + 6;
      if (badInput) {
        g.fillStyle = t.series[1]!;
        g.fillText(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), pad, y);
        y += 24;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 19 : 23}px ${t.font}`;
        g.fillStyle = verdict ? t.series[2]! : t.series[1]!;
        y = wrapText(verdict ? tx('Richtig!', 'Correct!') : tx('Noch nicht. Versuch es noch einmal.', 'Not yet. Try again.'), pad, y, maxW, narrow ? 24 : 30) + 4;
        if (verdict || tries >= 2) {
          g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
          g.fillStyle = t.text;
          g.fillText(`${tx('Lösung', 'Solution')}:`, pad, y);
          y += 20;
          g.font = `500 ${narrow ? 13 : 14}px ${t.font}`;
          wrapText(task.solution[lang()], pad, y, maxW, (narrow ? 13 : 14) * 1.4);
        }
      }
      const n = Math.min(10, score.all);
      const sx = W / 2 - 90;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * 20, H - 20, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[1]!) : withAlpha(t.muted, 0.25);
        g.fill();
      }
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
      ctx.announce(r ? tx('Richtig!', 'Correct!') : tx('Noch nicht richtig.', 'Not right yet.'));
    }

    /* -------------------------------------------------------------- */
    /* Antippen (Auswerten)                                            */
    /* -------------------------------------------------------------- */

    const pick = (id: string) => {
      const [a, b] = id.split(':').map(Number) as [number, number];
      sel = { lane: a, index: b };
      updateReadouts();
      ctx.requestRender();
    };
    new TapTarget(surface, {
      hit: (x, y) => {
        if (mode() !== 'auswerten') return null;
        for (const h of hits) if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h.id;
        return null;
      },
      onTap: pick,
    });
    const keyTargets = () => {
      const list: KeyTarget[] = mode() === 'auswerten' ? hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => pick(h.id) })) : [];
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['front', 'time', 'zs', 'zf', 'rf', 'match', 'rfa', 'rfb', 'eps', 'rs', 'peaks', 'score']) show(k, null);
      if (m === 'papier') {
        show('front', `${num(frontNow(), 1)} cm`);
        show('time', `${num(tRun, 1)} min`);
      } else if (m === 'auswerten') {
        const sp = selectedSpot();
        if (sp && sel) {
          const zs = measured(sp.z);
          show('zs', `${num(zs, 1)} cm`);
          show('zf', `${num(PAPER.maxRun, 1)} cm`);
          show('rf', num(zs / PAPER.maxRun, 2));
          const lane = lanes()[sel.lane]!;
          if (lane !== 'leer') {
            const refs = lanes().filter((l, i) => l !== 'leer' && i !== sel!.lane && SAMPLES[l as Exclude<LaneId, 'leer'>].pure) as Exclude<LaneId, 'leer'>[];
            const mm = SAMPLES[lane].pure
              ? SAMPLES[lane].parts[0]!.dye
              : matchReference(
                  zs / PAPER.maxRun,
                  refs.map((r) => SAMPLES[r].parts[0]!.dye),
                  eluent(),
                );
            show('match', mm ? DYES[mm].name[lang()] : tx('kein Vergleichsstoff', 'no reference'));
          }
        }
      } else if (m === 'teilchen') {
        show('rfa', `${num(rfFromK(p.kA), 2)}`);
        show('rfb', `${num(rfFromK(p.kB), 2)}`);
      } else if (m === 'dc') {
        show('eps', num(leafEluentStrength(p.ac), 2));
        const r = minResolution(spotsFor('blatt', leafSpotRf(p.ac), PAPER.maxRun));
        show('rs', r.pair ? `${num(r.rs, 2)} (${DYES[r.pair[0]].name[lang()].split(' (')[0]} / ${DYES[r.pair[1]].name[lang()].split(' (')[0]})` : '–');
      } else if (m === 'gc') {
        show(
          'peaks',
          peaks()
            .map((q) => `${ANALYTES[q.id].name[lang()]} ${num(q.tR, 1)} min`)
            .join(' · '),
        );
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    function startRun(): void {
      const reduce = prefersReducedMotion();
      if (mode() === 'papier') {
        tRun = reduce ? tEnd() : 0;
        paperRunning = !reduce;
      } else if (mode() === 'teilchen') {
        if (reduce) finishWalk();
        else {
          resetWalk();
          walkRunning = true;
        }
      } else if (mode() === 'gc') {
        gcT = reduce ? 1 : 0;
        gcRunning = !reduce;
      }
      if (!reduce) ctx.clock.play();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        // geänderte Proben/Fließmittel: fertiges Ergebnis zeigen
        if (fresh || ['l1', 'l2', 'l3', 'l4', 'fm', 'sunk'].some((k) => changed.has(k))) {
          tRun = tEnd();
          paperRunning = false;
          defaultSel();
        }
        if (fresh || changed.has('kA') || changed.has('kB')) {
          walkRunning = false;
          finishWalk();
        }
        if (fresh || changed.has('gs') || changed.has('T')) {
          gcT = 1;
          gcRunning = false;
        }
        if (changed.has('mode') || fresh) {
          paperRunning = walkRunning = gcRunning = false;
          tRun = tEnd();
          gcT = 1;
        }
        const m = mode();
        const key = { papier: 'canvasPaper', auswerten: 'canvasEval', teilchen: 'canvasParticles', dc: 'canvasTlc', gc: 'canvasGc', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'run') startRun();
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        const m = mode();
        if (m === 'papier' && paperRunning) {
          tRun = Math.min(tEnd(), tRun + d * MIN_PER_S);
          if (tRun >= tEnd()) {
            paperRunning = false;
            ctx.announce(tx('Die Front hat 8 cm erreicht. Papier herausnehmen und Front markieren.', 'The front has reached 8 cm. Take out the paper and mark the front.'));
          }
          updateReadouts();
        } else if (m === 'teilchen' && walkRunning) {
          stepWalk(d);
          if (walkT >= WALK_T) walkRunning = false;
        } else if (m === 'gc' && gcRunning) {
          gcT = Math.min(1, gcT + d / GC_PLAY_T);
          if (gcT >= 1) gcRunning = false;
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m !== 'dc') dcPlotRect = NONE;
        if (m !== 'gc') gcPlotRect = NONE;
        if (m === 'papier') drawPaperView(W, H);
        else if (m === 'auswerten') drawEvalView(W, H);
        else if (m === 'teilchen') drawParticleView(W, H);
        else if (m === 'dc') drawTlcView(W, H);
        else if (m === 'gc') drawGcView(W, H);
        else drawQuiz(W, H);
        if (m !== 'auswerten') hits = [];
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});

