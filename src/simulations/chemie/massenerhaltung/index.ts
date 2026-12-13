import {
  defineSimulation,
  drawCard,
  measureSubText,
  prefersReducedMotion,
  roundRect,
  subText,
  Surface,
  withAlpha,
  type Rect,
} from '../../../sim-core';
import { atomColor, drawAtom, drawDigitalBalance, drawGasBurner, drawLabBench, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { drawBalloon, drawBellJar, drawClampStand, drawClosedSteelFlask, drawCopperSulfurTube, drawFizzBottle, drawMatchFlask, drawPrecipitation, drawSmoke, drawSteelWoolDish, drawTeaLight, materialColor } from './draw';
import {
  atomMass,
  balanceMass,
  checkTask,
  conversion,
  DALTON,
  DALTON_IDS,
  DALTON_STATEMENTS,
  daltonAtoms,
  daltonMasses,
  display,
  EXP_IDS,
  EXPERIMENTS,
  makeTask,
  massRatio,
  massTrend,
  PAIR_IDS,
  PAIRS,
  reactPair,
  shapeBonds,
  shapeOffsets,
  sideAtoms,
  simpleRatio,
  type DaltonId,
  type DaltonReaction,
  type ElementPair,
  type ExpId,
  type Shape,
  type Experiment,
  type MassTask,
  type PairId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'waage' | 'teilchen' | 'verhaeltnis' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Phase = 'idle' | 'run' | 'done';

/** Dauer der Umgruppierung im Teilchenbild (s) */
const PARTICLE_T = 7;
/** Weg zum Brenner bzw. zurück (s) */
const MOVE_T = 1;
/** Nachlauf nach dem Erhitzen (Abkühlen, s) */
const COOL_T = 0.8;

export default defineSimulation({
  id: 'massenerhaltung',
  animated: true,
  animatedIf: (v) => v.mode === 'waage' || v.mode === 'teilchen',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  images: { bench: 'labortisch.webp', balance: 'digitalwaage.webp', burner: 'brenner.webp', stand: 'stativ.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'waage', label: L('Versuche auf der Waage', 'Experiments on the balance') },
        { value: 'teilchen', label: L('Teilchenbild (Dalton)', 'Particle picture (Dalton)') },
        { value: 'verhaeltnis', label: L('Massenverhältnis', 'Mass ratio') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'waage',
    },
    {
      key: 'x',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: EXP_IDS.map((id) => ({ value: id, label: EXPERIMENTS[id].name })),
      default: 'stahlwolle',
      visibleIf: (v) => v.mode === 'waage',
    },
    {
      key: 'zu',
      type: 'boolean',
      label: L('Gefäß geschlossen', 'Vessel closed'),
      default: false,
      help: L('Geschlossen: Nichts kann hinein oder hinaus – auch kein Gas.', 'Closed: nothing can get in or out – not even a gas.'),
      visibleIf: (v) => v.mode === 'waage' && v.x !== 'faellung',
    },
    {
      key: 'vm',
      type: 'choice',
      label: L('Deine Vermutung: Die Waage zeigt danach …', 'Your prediction: afterwards the balance shows …'),
      options: [
        { value: 'offen', label: L('– noch keine –', '– none yet –') },
        { value: 'zu', label: L('mehr', 'more') },
        { value: 'gleich', label: L('gleich viel', 'the same') },
        { value: 'ab', label: L('weniger', 'less') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'waage',
    },
    {
      key: 'dr',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: DALTON_IDS.map((id) => ({ value: id, label: DALTON[id].name })),
      default: 'c',
      visibleIf: (v) => v.mode === 'teilchen',
    },
    {
      key: 'of',
      type: 'boolean',
      label: L('Gefäß offen (Gas kann hinein und hinaus)', 'Vessel open (gas can get in and out)'),
      default: true,
      visibleIf: (v) => v.mode === 'teilchen' && v.dr !== 'ch4',
    },
    {
      key: 'pg',
      type: 'number',
      label: L('Fortschritt', 'Progress'),
      min: 0,
      max: 1,
      step: 0.05,
      default: 0,
      visibleIf: (v) => v.mode === 'teilchen',
    },
    {
      key: 'pa',
      type: 'choice',
      label: L('Verbindung', 'Compound'),
      options: PAIR_IDS.map((id) => ({ value: id, label: PAIRS[id].name })),
      default: 'fes',
      visibleIf: (v) => v.mode === 'verhaeltnis',
    },
    { key: 'ma', type: 'number', label: L('Masse Element A', 'Mass of element A'), min: 0, max: 20, step: 0.1, default: 10, unit: 'g', visibleIf: (v) => v.mode === 'verhaeltnis' },
    { key: 'mb', type: 'number', label: L('Masse Element B', 'Mass of element B'), min: 0, max: 20, step: 0.1, default: 10, unit: 'g', visibleIf: (v) => v.mode === 'verhaeltnis' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'start', label: L('Reaktion starten', 'Start the reaction'), primary: true, visibleIf: (v) => v.mode === 'waage' },
    { id: 'reset', label: L('Neu aufbauen', 'Set up again'), visibleIf: (v) => v.mode === 'waage' },
    { id: 'play', label: L('Reaktion abspielen', 'Play the reaction'), primary: true, visibleIf: (v) => v.mode === 'teilchen' },
    { id: 'exact', label: L('Passende Menge B', 'Matching amount of B'), visibleIf: (v) => v.mode === 'verhaeltnis' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'waage'
      ? L('Vermute zuerst, dann tippe auf „Reaktion starten“. Vergleiche die Anzeige vorher und nachher – offen und geschlossen.', 'Predict first, then tap “Start the reaction”. Compare the reading before and after – open and closed.')
      : v.mode === 'teilchen'
        ? L('Zähle die Atome vorher und nachher. Wo sind die Gas-Teilchen – auf der Waage oder in der Luft?', 'Count the atoms before and after. Where are the gas particles – on the balance or in the air?')
        : v.mode === 'verhaeltnis'
          ? L('Stelle zwei Massen ein. Was reagiert, was bleibt übrig? Die Säulen vorher und nachher sind immer gleich hoch.', 'Set two masses. What reacts, what is left over? The columns before and after are always the same height.')
          : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'm0', label: L('Masse vorher', 'Mass before') },
    { key: 'm', label: L('Anzeige der Waage', 'Balance reading') },
    { key: 'dm', label: L('Änderung', 'Change'), spoiler: true },
    { key: 'cmp', label: L('Vermutung', 'Prediction') },
    { key: 'atoms', label: L('Atome vorher = nachher', 'Atoms before = after') },
    { key: 'mu', label: L('Masse aller Teilchen', 'Mass of all particles') },
    { key: 'bal', label: L('davon auf der Waage', 'of which on the balance') },
    { key: 'ratio', label: L('Massenverhältnis', 'Mass ratio') },
    { key: 'prod', label: L('Produkt', 'Product') },
    { key: 'rest', label: L('übrig', 'left over') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'stahl', label: L('Stahlwolle offen: schwerer?', 'Steel wool open: heavier?'), values: { mode: 'waage', x: 'stahlwolle', zu: false, vm: 'offen' } },
    { id: 'stahlzu', label: L('Stahlwolle im geschlossenen Kolben', 'Steel wool in a closed flask'), values: { mode: 'waage', x: 'stahlwolle', zu: true, vm: 'offen' } },
    { id: 'kerze', label: L('Kerze offen: wird leichter', 'Candle open: gets lighter'), values: { mode: 'waage', x: 'kerze', zu: false, vm: 'offen' } },
    { id: 'kerzezu', label: L('Kerze unter der Glocke', 'Candle under the bell jar'), values: { mode: 'waage', x: 'kerze', zu: true, vm: 'offen' } },
    { id: 'brause', label: L('Brausetablette offen', 'Fizzy tablet open'), values: { mode: 'waage', x: 'brause', zu: false, vm: 'offen' } },
    { id: 'ballon', label: L('Brausetablette mit Luftballon', 'Fizzy tablet with balloon'), values: { mode: 'waage', x: 'brause', zu: true, vm: 'offen' } },
    { id: 'streich', label: L('Streichholzköpfe im Kolben', 'Match heads in a flask'), values: { mode: 'waage', x: 'streich', zu: true, vm: 'offen' } },
    { id: 'faellung', label: L('Fällung: ohne Gas', 'Precipitation: no gas'), values: { mode: 'waage', x: 'faellung', zu: false, vm: 'offen' } },
    { id: 'tc', label: L('Teilchen: Holzkohle verbrennt offen', 'Particles: charcoal burns openly'), values: { mode: 'teilchen', dr: 'c', of: true, pg: 1 } },
    { id: 'tczu', label: L('Teilchen: Holzkohle im geschlossenen Gefäß', 'Particles: charcoal in a closed vessel'), values: { mode: 'teilchen', dr: 'c', of: false, pg: 1 } },
    { id: 'trost', label: L('Teilchen: Eisen rostet', 'Particles: iron rusts'), values: { mode: 'teilchen', dr: 'fe', of: true, pg: 1 } },
    { id: 'tfes', label: L('Teilchen: Eisen + Schwefel', 'Particles: iron + sulfur'), values: { mode: 'teilchen', dr: 'fes', of: true, pg: 1 } },
    { id: 'vfes', label: L('Verhältnis: Schwefel im Überschuss', 'Ratio: sulfur in excess'), values: { mode: 'verhaeltnis', pa: 'fes', ma: 10, mb: 10 } },
    { id: 'vh2o', label: L('Verhältnis: Wasser 1 : 8', 'Ratio: water 1 : 8'), values: { mode: 'verhaeltnis', pa: 'h2o', ma: 2, mb: 16 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Gesetz von der Erhaltung der Masse',
      canvasBalance: 'Versuch auf der Digitalwaage mit Anzeige vorher und nachher und einem Diagramm der Masse über der Zeit',
      canvasParticles: 'Teilchenbild: Atome ordnen sich um, ihre Zahl und Masse bleiben gleich; Gas-Teilchen können die Waage verlassen',
      canvasRatio: 'Säulen der Massen vorher und nachher sowie ein Diagramm zum festen Massenverhältnis',
      canvasQuiz: 'Übungsaufgabe zur Erhaltung der Masse',
    },
    en: {
      canvas: 'Law of conservation of mass',
      canvasBalance: 'Experiment on the digital balance with readings before and after and a graph of mass over time',
      canvasParticles: 'Particle picture: atoms are rearranged, their number and mass stay the same; gas particles can leave the balance',
      canvasRatio: 'Columns of the masses before and after and a graph of the fixed mass ratio',
      canvasQuiz: 'Practice task on the conservation of mass',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    let atomCols: AtomColors = readAtomColors();
    let colsDark = ctx.theme.dark;
    const colors = (): AtomColors => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        colsDark = ctx.theme.dark;
      }
      return atomCols;
    };
    const mode = () => p.mode as Mode;
    const ex = (): Experiment => EXPERIMENTS[p.x as ExpId];
    const closed = () => ex().closable && p.zu;
    const dr = (): DaltonReaction => DALTON[p.dr as DaltonId];
    const isOpen = () => dr().openable && p.of;
    const pair = (): ElementPair => PAIRS[p.pa as PairId];
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const signed = (x: number, d: number) => (Math.abs(x) < 0.5 * 10 ** -d ? num(0, d) : `${x > 0 ? '+' : '−'}${num(Math.abs(x), d)}`);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    let time = 0;

    /* -------------------------------------------------------------- */
    /* Zustand Waage                                                   */
    /* -------------------------------------------------------------- */

    let phase: Phase = 'idle';
    /** Zeit seit dem Start (s) */
    let s = 0;
    let samples: { s: number; m: number | null }[] = [];

    /** Zeitplan eines Versuchs: Reaktionszeit, auf der Waage?, Lage (0 Waage … 1 Brenner) */
    const schedule = (e: Experiment, sec: number) => {
      if (!e.heated) return { tr: sec, on: true, pos: 0, burner: false };
      const a = MOVE_T;
      const b = a + e.duration + COOL_T;
      const c = b + MOVE_T;
      const pos = sec < a ? sec / a : sec < b ? 1 : sec < c ? 1 - (sec - b) / MOVE_T : 0;
      return { tr: Math.max(0, Math.min(sec - a, e.duration + COOL_T)), on: sec <= 0.001 || sec >= c, pos: Math.max(0, Math.min(1, pos)), burner: sec >= a * 0.6 && sec < b };
    };
    const endTime = (e: Experiment) => (e.heated ? 2 * MOVE_T + e.duration + COOL_T + 0.6 : e.duration + 1.2);
    const stateAt = (sec: number) => {
      const e = ex();
      const sc = schedule(e, sec);
      const X = conversion(e, sc.tr, closed());
      const m = balanceMass(e, X, closed());
      return { ...sc, X, m };
    };
    const startMass = () => balanceMass(ex(), 0, closed());
    const finalMass = () => balanceMass(ex(), conversion(ex(), ex().duration * 2, closed()), closed());

    const resetBalance = () => {
      phase = 'idle';
      s = 0;
      samples = [{ s: 0, m: startMass() }];
    };
    const recordUntil = (to: number) => {
      const step = 0.05;
      let last = samples.length ? samples[samples.length - 1]!.s : 0;
      while (last + step <= to + 1e-9) {
        last += step;
        const st = stateAt(last);
        samples.push({ s: last, m: st.on ? st.m : null });
      }
    };

    /* -------------------------------------------------------------- */
    /* Zustand Teilchen                                                */
    /* -------------------------------------------------------------- */

    let partRunning = false;
    /** Fortschritt während des Abspielens (fein; der Regler rastet im 0,05-Raster ein) */
    let partT = 0;
    const pgView = () => (partRunning ? partT : p.pg);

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

    /** Text ohne Indizes, auf höchstens `maxW` verkleinert (nicht unter die Mindestgröße) */
    function fitLabel(t: string, x: number, y: number, maxW: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign } = {}): void {
      const g = surface.g;
      let size = o.size ?? 12;
      g.save();
      g.font = `${o.weight ?? 600} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      if (w > maxW) size = Math.max(11, Math.floor((size * maxW * 10) / w) / 10);
      g.restore();
      label(t, x, y, { ...o, size });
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

    /** Zeilen umbrechen (für Karten): liefert die Teilzeilen */
    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      let line = '';
      // Zahl und Einheit („12,01 u“) sowie Verhältnisse („7 : 4“) nicht trennen
      const glued = text.replace(/(\d) (u|g|mL|L|mol|kJ|°C|%|pm|nm|cm|mm|s)(?=[\s,.;:)/]|$)/g, '$1\u00a0$2').replace(/(\d) : (\d)/g, '$1\u00a0:\u00a0$2');
      for (const word of glued.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next.replace(/_/g, '')).width > maxW && line) {
          out.push(line.replace(/\u00a0/g, ' '));
          line = word;
        } else line = next;
      }
      if (line) out.push(line.replace(/\u00a0/g, ' '));
      g.restore();
      return out;
    }

    /** Indizes in Formeln klammern (`Fe_3O_4` → `Fe_{3}O_{4}`), damit nur die Ziffer tiefgestellt wird */
    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    /** Karte mit Titel und Zeilen (lange Zeilen werden umbrochen); gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const font = `500 12px ${t.font}`;
      const groups: (Line & { indent: boolean })[][] = [];
      for (const ln of lines) {
        const maxW = r.w - 2 * pad - (ln.swatch ? 16 : 0);
        const parts = splitLines(ln.text, maxW, font);
        groups.push(parts.map((part, i) => ({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch })));
      }
      // Passt nicht alles, entfallen ganze Zeilen von hinten statt halber Sätze
      const fits = Math.floor((r.h - 36) / 17);
      while (groups.length > 1 && groups.reduce((n, gr) => n + gr.length, 0) > fits) groups.pop();
      const rows = groups.flat();
      const need = 40 + rows.length * 17;
      r = { ...r, h: Math.min(r.h, need) };
      drawCard(g, r, t, accent ?? t.series[4]);
      let y = r.y + pad + 12;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 8;
      for (const ln of rows) {
        y += 17;
        if (y > r.y + r.h - 4) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.fillStyle = ln.swatch;
          g.strokeStyle = withAlpha(t.text, 0.4);
          g.lineWidth = 1;
          g.beginPath();
          g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        if (ln.indent) x += 16;
        const maxW = r.x + r.w - pad - x;
        const style = { size: 12, family: t.font, color: ln.color ?? t.text, align: 'left' as const, weight: ln.bold ? 700 : 500 };
        const w = measureSubText(g, idx(ln.text), style);
        if (w > maxW) style.size = Math.max(11, (12 * maxW) / w);
        subText(g, idx(ln.text), x, y - 4, style);
      }
      return r.y + r.h;
    }

    /** Achsen und Gitter für ein kleines Diagramm; gibt die Abbildungen zurück */
    function axes(
      r: Rect,
      o: { x0: number; x1: number; y0: number; y1: number; xLabel: string; yLabel: string; xTicks: number[]; yTicks: number[]; xd: number; yd: number },
    ): { X: (v: number) => number; Y: (v: number) => number; plot: Rect } {
      const g = surface.g;
      const t = th();
      const plot: Rect = { x: r.x + 52, y: r.y + 24, w: r.w - 64, h: r.h - 58 };
      const X = (v: number) => plot.x + ((v - o.x0) / (o.x1 - o.x0)) * plot.w;
      const Y = (v: number) => plot.y + plot.h - ((v - o.y0) / (o.y1 - o.y0)) * plot.h;
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      for (const v of o.yTicks) {
        g.beginPath();
        g.moveTo(plot.x, Y(v));
        g.lineTo(plot.x + plot.w, Y(v));
        g.stroke();
        label(num(v, o.yd), plot.x - 6, Y(v) + 4, { align: 'right', size: 11, weight: 500 });
      }
      for (const v of o.xTicks) {
        g.beginPath();
        g.moveTo(X(v), plot.y);
        g.lineTo(X(v), plot.y + plot.h);
        g.stroke();
        label(num(v, o.xd), X(v), plot.y + plot.h + 15, { align: 'center', size: 11, weight: 500 });
      }
      g.strokeStyle = t.axis;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(plot.x, plot.y);
      g.lineTo(plot.x, plot.y + plot.h);
      g.lineTo(plot.x + plot.w, plot.y + plot.h);
      g.stroke();
      g.restore();
      label(o.yLabel, r.x + 6, r.y + 14, { size: 11.5, color: t.text });
      label(o.xLabel, plot.x + plot.w, plot.y + plot.h + 32, { size: 11.5, align: 'right', color: t.text });
      return { X, Y, plot };
    }

    /** „Schöne“ Teilstriche zwischen a und b */
    function ticks(a: number, b: number, n = 4): number[] {
      const raw = (b - a) / n;
      const mag = 10 ** Math.floor(Math.log10(raw));
      const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((v) => v >= raw) ?? raw;
      const out: number[] = [];
      for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9; v += step) out.push(Math.round(v / step) * step);
      return out;
    }
    const decimalsOf = (list: number[]) => (list.length > 1 ? Math.max(0, Math.min(3, -Math.floor(Math.log10(Math.abs(list[1]! - list[0]!)) + 1e-9))) : 0);

    /* -------------------------------------------------------------- */
    /* Ansicht: Waage                                                  */
    /* -------------------------------------------------------------- */

    function drawBalanceView(W: number, H: number): void {
      const e = ex();
      const wide = wideOf(W, H);
      const scene: Rect = wide ? { x: 0, y: 0, w: W * 0.56, h: H } : { x: 0, y: 0, w: W, h: H * 0.44 };
      drawScene(scene, e);
      const st = stateAt(s);
      const m0 = startMass();
      const mNow = st.on ? st.m : null;
      if (wide) {
        const cx = W * 0.56 + 8;
        const cw = W - cx - 12;
        const chartH = Math.min(220, H * 0.46);
        drawMassChart({ x: cx, y: 10, w: cw, h: chartH }, e);
        resultCard({ x: cx, y: 18 + chartH, w: cw, h: H - chartH - 28 }, e, m0, mNow);
      } else {
        const y0 = H * 0.44 + 4;
        const chartH = Math.min(190, (H - y0) * 0.45);
        drawMassChart({ x: 8, y: y0, w: W - 16, h: chartH }, e);
        resultCard({ x: 8, y: y0 + chartH + 6, w: W - 16, h: H - y0 - chartH - 12 }, e, m0, mNow);
      }
    }

    /** Laborszene: Tisch, Waage, Gefäß, ggf. Brenner */
    function drawScene(scene: Rect, e: Experiment): void {
      const g = surface.g;
      const t = th();
      const floor = scene.y + scene.h - Math.max(22, scene.h * 0.08);
      drawLabBench(g, { ...scene, top: floor, theme: t, image: ctx.images.get('bench') });
      const S = Math.min(scene.h, scene.w * 1.1);
      const st = stateAt(s);
      const zu = closed();
      // Waage rechts der Mitte (bei Versuchen mit Brenner), sonst mittig
      const bw = Math.min(scene.w * (e.heated ? 0.5 : 0.62), S * 0.78);
      const bh = bw / 2;
      const bxC = scene.x + scene.w * (e.heated ? 0.64 : 0.5);
      const shown = st.on ? `${num(display(st.m), 2)} g` : `${num(0, 2)} g`;
      const bal = drawDigitalBalance(g, { x: bxC - bw / 2, y: floor - bh, w: bw, h: bh, theme: t, image: ctx.images.get('balance'), value: shown });
      const panY = bal.pan.y;
      // Brenner links
      let burnerTop = floor;
      let burnerX = scene.x + scene.w * 0.2;
      if (e.heated) {
        const bH = S * 0.22;
        const geo = drawGasBurner(g, { x: burnerX, y: floor, h: bH, theme: t, air: 1, flame: st.burner ? S * 0.17 : 0, time, hose: -1, image: ctx.images.get('burner') });
        burnerTop = geo.mouth.y;
        burnerX = geo.mouth.x;
      }
      // Gefäß: auf der Waagschale oder über der Flamme
      const vx = bal.pan.x + (burnerX - bal.pan.x) * ease(st.pos);
      const lift = e.heated ? Math.sin(Math.min(1, st.pos) * Math.PI) * S * 0.08 : 0;
      const heatY = burnerTop - S * 0.1;
      const vy = panY + (heatY - panY) * ease(st.pos) - lift;
      const vs = Math.min(bal.panWidth * 1.25, S * 0.4);
      if (e.heated) {
        // Stativ links vom Brenner; der Arm hält das Gefäß, solange es erhitzt wird
        const armY = heatY - vs * 0.75;
        // das Foto des Stativs hat einen breiten Fuß: genug Abstand zum Rand lassen
        const standW = (((floor - armY) / 0.89) * 183) / 520;
        const standX = scene.x + Math.max(30, scene.w * 0.05, standW * 0.5 + 6);
        drawClampStand(g, { x: standX, floor, clampY: armY, reach: st.pos > 0.98 ? burnerX - standX - 4 : 10, theme: t, image: ctx.images.get('stand') });
      }
      drawVesselOf(e, vx, vy, vs, st.X, zu);
      // Kopfzeile
      fitLabel(e.word[lang()], scene.x + 14, scene.y + 22, scene.w - 28, { color: t.text, weight: 700, size: 13 });
      fitLabel(vesselText(e, zu), scene.x + 14, scene.y + 40, scene.w - 28, { size: 11.5, weight: 500 });
      if (e.heated && !st.on) label(tx('wird erhitzt – nicht auf der Waage', 'being heated – not on the balance'), bxC, floor + 16, { align: 'center', size: 11, color: t.series[3], weight: 700 });
      else label(tx('Waage', 'balance'), bxC, floor + 16, { align: 'center', size: 11 });
    }

    const ease = (u: number) => u * u * (3 - 2 * u);

    function vesselText(e: Experiment, zu: boolean): string {
      switch (e.vessel) {
        case 'dish':
          return zu ? tx('Kolben mit Stopfen, Zündung über zwei Drähte', 'Stoppered flask, ignited via two wires') : tx('Porzellanschale, offen', 'Porcelain dish, open');
        case 'candle':
          return zu ? tx('Teelicht unter luftdichter Glasglocke', 'Tea light under an airtight bell jar') : tx('Teelicht, offen', 'Tea light, open');
        case 'bottle':
          return zu ? tx('Flasche mit Luftballon über dem Hals', 'Bottle with a balloon over its neck') : tx('Flasche, offen', 'Bottle, open');
        case 'flask':
          return zu ? tx('Rundkolben mit Luftballon, wird erhitzt', 'Round flask with balloon, heated') : tx('Rundkolben ohne Ballon, wird erhitzt', 'Round flask without balloon, heated');
        case 'beakers':
          return tx('Zwei Bechergläser auf der Waage, werden zusammengegossen', 'Two beakers on the balance, poured together');
        case 'tube':
          return zu ? tx('Reagenzglas mit Luftballon, wird erhitzt', 'Test tube with balloon, heated') : tx('Reagenzglas, offen, wird erhitzt', 'Test tube, open, heated');
      }
    }

    /** Gefäß mit Inhalt; (x, y) = Mitte unten, `size` = Grundmaß in px */
    function drawVesselOf(e: Experiment, x: number, y: number, size: number, X: number, zu: boolean): void {
      const g = surface.g;
      const t = th();
      const running = phase === 'run';
      const xu = conversion(e, schedule(e, s).tr, false);
      switch (e.vessel) {
        case 'dish': {
          if (zu) {
            const glow = running && xu < e.xClosed + 0.04 ? 1 : 0;
            drawClosedSteelFlask(g, { x, y, h: size * 1.1, theme: t, X, glow, time });
          } else {
            const glow = running && X < 0.985 ? 1 : 0;
            drawSteelWoolDish(g, { x, y, w: size * 1.05, theme: t, X, glow, front: X, time });
            if (running && s < 0.8) {
              // Batterie zum Anzünden
              g.save();
              g.fillStyle = withAlpha(t.text, 0.75);
              g.fillRect(x - size * 0.75, y - size * 0.42, size * 0.18, size * 0.26);
              g.fillStyle = t.series[3]!;
              g.fillRect(x - size * 0.72, y - size * 0.46, size * 0.05, size * 0.05);
              g.fillRect(x - size * 0.64, y - size * 0.46, size * 0.05, size * 0.05);
              g.restore();
            }
          }
          break;
        }
        case 'candle': {
          const w = size * 0.42;
          const flame = !running && phase === 'idle' ? 0 : zu ? Math.max(0, Math.min(1, (e.xClosed - xu) / 0.03)) : phase === 'run' ? 1 : 0;
          drawTeaLight(g, { x, y: y - (zu ? 5 : 0), w, theme: t, wax: 1 - 0.6 * X, flame, time });
          if (zu) drawBellJar(g, { x, y, w: size * 0.95, h: size * 1.05, theme: t, fog: Math.min(1, xu / e.xClosed), smoke: flame < 0.5 && phase !== 'idle' ? 0.4 : 0 });
          else if (running) drawSmoke(g, { x, y: y - w * 1.2, strength: 0.25, time, theme: t, height: size * 0.6 });
          break;
        }
        case 'bottle': {
          const fizz = running ? Math.max(0, 1 - X) : 0;
          const geo = drawFizzBottle(g, { x, y, h: size * 1.05, w: size * 0.55, theme: t, X, fizz, time });
          if (zu) drawBalloon(g, { x, y: geo.mouthY, neck: geo.neck * 2, size: size * 0.75, fill: X, theme: t });
          else if (running) drawSmoke(g, { x, y: geo.mouthY - 4, strength: fizz * 0.6, time, theme: t, height: size * 0.5 });
          if (running && !zu && fizz > 0.2) label('CO₂', x + size * 0.2, geo.mouthY - 12, { size: 11.5 });
          break;
        }
        case 'flask': {
          const smoke = zu ? Math.min(1, X * 1.4) : Math.max(0, Math.min(1, X * 1.4) - Math.max(0, X - 0.6));
          const geo = drawMatchFlask(g, { x, y, h: size * 1.05, theme: t, burnt: X, smoke, time });
          if (zu) drawBalloon(g, { x, y: geo.mouthY, neck: geo.neck * 2, size: size * 0.6, fill: 0.08 + 0.8 * Math.sin(Math.PI * Math.min(1, X)) * (phase === 'run' ? 1 : 0), theme: t });
          else if (X > 0.05 && X < 0.999 && running) drawSmoke(g, { x, y: geo.mouthY - 2, strength: 0.8, time, theme: t, tint: t.dark ? '#d8d8d8' : '#9aa0a8', height: size * 0.5 });
          break;
        }
        case 'beakers': {
          const pour = phase === 'idle' ? 0 : Math.min(1, schedule(e, s).tr / 1.6);
          drawPrecipitation(g, { x, y, h: size * 0.55, theme: t, pour, X, time });
          break;
        }
        case 'tube': {
          const glow = running && X > 0.02 && X < 0.98 ? 1 : 0;
          drawCopperSulfurTube(g, { x, y, h: size * 0.9, theme: t, X, glow, balloon: zu, time });
          if (!zu && glow) drawSmoke(g, { x, y: y - size * 0.9, strength: 0.4, time, theme: t, tint: materialColor(t, 'sulfur'), height: size * 0.4 });
          break;
        }
      }
    }

    /** Masse über der Zeit */
    function drawMassChart(r: Rect, e: Experiment): void {
      const g = surface.g;
      const t = th();
      drawCard(g, r, t, t.series[0]);
      const m0 = startMass();
      const range = Math.max(0.25, Math.abs(e.dmOpen) * 1.5);
      const yLo = m0 - (e.dmOpen < 0 ? range : range * 0.35);
      const yHi = m0 + (e.dmOpen > 0 ? range : range * 0.35);
      const totalSec = endTime(e) * e.timeScale;
      const inMin = totalSec > 150;
      const xMax = inMin ? totalSec / 60 : totalSec;
      const yt = ticks(yLo, yHi, 4);
      const xt = ticks(0, xMax, 4);
      const A = axes(r, { x0: 0, x1: xMax, y0: yLo, y1: yHi, xLabel: inMin ? tx('Zeit in min', 'time in min') : tx('Zeit in s', 'time in s'), yLabel: tx('Masse auf der Waage in g', 'mass on the balance in g'), xTicks: xt, yTicks: yt, xd: decimalsOf(xt), yd: decimalsOf(yt) });
      const toX = (sec: number) => A.X((sec * e.timeScale) / (inMin ? 60 : 1));
      g.save();
      g.beginPath();
      g.rect(A.plot.x, A.plot.y - 2, A.plot.w, A.plot.h + 4);
      g.clip();
      // Anfangsmasse gestrichelt
      g.setLineDash([5, 4]);
      g.strokeStyle = withAlpha(t.muted, 0.7);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(A.plot.x, A.Y(m0));
      g.lineTo(A.plot.x + A.plot.w, A.Y(m0));
      g.stroke();
      g.setLineDash([]);
      // Bereich „nicht auf der Waage“
      if (e.heated) {
        const a = MOVE_T * 0.001;
        const b = 2 * MOVE_T + e.duration + COOL_T;
        g.fillStyle = withAlpha(t.series[3]!, 0.1);
        g.fillRect(toX(a), A.plot.y, toX(b) - toX(a), A.plot.h);
      }
      // Messkurve
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.4;
      g.lineJoin = 'round';
      g.beginPath();
      let pen = false;
      for (const smp of samples) {
        if (smp.m === null) {
          pen = false;
          continue;
        }
        const px = toX(smp.s);
        const py = A.Y(smp.m);
        if (!pen) g.moveTo(px, py);
        else g.lineTo(px, py);
        pen = true;
      }
      g.stroke();
      const last = samples[samples.length - 1];
      if (last && last.m !== null) {
        g.fillStyle = t.series[0]!;
        g.beginPath();
        g.arc(toX(last.s), A.Y(last.m), 4, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      label(tx('Anfangsmasse', 'initial mass'), A.plot.x + A.plot.w - 4, A.Y(m0) - 5, { align: 'right', size: 11, weight: 500 });
      if (e.heated) label(tx('beim Brenner', 'at the burner'), (toX(MOVE_T) + toX(MOVE_T + e.duration)) / 2, A.plot.y + 14, { align: 'center', size: 11, color: t.series[3] });
    }

    /** Karte: vorher – nachher, Vermutung, Deutung */
    function resultCard(r: Rect, e: Experiment, m0: number, mNow: number | null): void {
      const t = th();
      const zu = closed();
      const lines: Line[] = [];
      lines.push({ text: `${tx('vorher', 'before')}: ${num(display(m0), 2)} g` });
      if (phase === 'done') {
        const m1 = finalMass();
        const dm = display(m1) - display(m0);
        lines.push({ text: `${tx('nachher', 'after')}: ${num(display(m1), 2)} g   (${signed(dm, 2)} g)`, bold: true, color: Math.abs(dm) < 0.005 ? t.series[2] : t.series[1] });
        const tr = massTrend(e, zu);
        if (p.vm !== 'offen') {
          const want = tr === 'up' ? 'zu' : tr === 'down' ? 'ab' : 'gleich';
          lines.push({ text: p.vm === want ? tx('Deine Vermutung stimmt.', 'Your prediction is right.') : tx('Deine Vermutung stimmt nicht – woran liegt es?', 'Your prediction is wrong – why?'), color: p.vm === want ? t.series[2] : t.series[1], bold: true });
        }
        lines.push({ text: e.observe[lang()], color: t.muted });
        lines.push({ text: (zu ? e.whyClosed : e.whyOpen)[lang()] });
        if (e.formula) lines.push({ text: e.formula, color: t.muted });
      } else if (phase === 'run') {
        lines.push({ text: mNow === null ? tx('jetzt: nicht auf der Waage', 'now: not on the balance') : `${tx('jetzt', 'now')}: ${num(display(mNow), 2)} g`, bold: true });
        lines.push({ text: e.observe[lang()], color: t.muted });
      } else {
        lines.push({ text: p.vm === 'offen' ? tx('Vermute zuerst: mehr, gleich viel oder weniger?', 'Predict first: more, the same or less?') : tx('Tippe auf „Reaktion starten“.', 'Tap “Start the reaction”.'), color: t.muted });
        lines.push({
          text: e.gas === 'none' ? tx('Bei dieser Reaktion entsteht kein Gas.', 'No gas forms in this reaction.') : e.gas === 'in' ? tx('Tipp: Was holt sich das Eisen aus der Luft?', 'Hint: what does the iron take from the air?') : tx('Tipp: Entsteht ein Gas?', 'Hint: does a gas form?'),
          color: t.muted,
        });
      }
      card(r, tx('Vorher – nachher', 'Before – after'), lines, phase === 'done' ? t.series[2] : t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchen                                               */
    /* -------------------------------------------------------------- */

    /** Lage der Moleküle in einem Rechteck (Gitter), Reihenfolge wie übergeben */
    function gridSpots(n: number, r: Rect, aspect = 1): { x: number; y: number }[] {
      if (n <= 0) return [];
      const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * r.w) / (r.h * aspect)))));
      const rows = Math.ceil(n / cols);
      const out: { x: number; y: number }[] = [];
      for (let i = 0; i < n; i++) {
        const c = i % cols;
        const row = Math.floor(i / cols);
        const inRow = row === rows - 1 ? n - row * cols : cols;
        const off = (cols - inRow) / 2;
        out.push({ x: r.x + ((c + off + 0.5) / cols) * r.w, y: r.y + ((row + 0.5) / rows) * r.h });
      }
      return out;
    }

    /** Feststoff als zusammenhängender Klumpen am Boden: Plätze nach Molekülgröße, von unten nach oben */
    function lumpSpots(shapes: Shape[], r: Rect, rad: number): { x: number; y: number }[] {
      const D = rad * 1.75;
      const ext = (sh: Shape) => {
        const o = shapeOffsets(sh);
        const w = (Math.max(...o.map((q) => q.x)) - Math.min(...o.map((q) => q.x))) * D + rad * 2.3;
        const h = (Math.max(...o.map((q) => q.y)) - Math.min(...o.map((q) => q.y))) * D + rad * 2.3;
        return { w, h };
      };
      const cw = Math.max(...shapes.map((sh) => ext(sh).w), rad * 2.3);
      const ch = Math.max(...shapes.map((sh) => ext(sh).h), rad * 2.3);
      const n = shapes.length;
      const cols = Math.max(1, Math.min(n, Math.floor(r.w / cw), Math.ceil(Math.sqrt(n * 2.2))));
      const out: { x: number; y: number }[] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / cols);
        const inRow = Math.min(cols, n - row * cols);
        const c = i % cols;
        out.push({ x: r.x + r.w / 2 + (c - (inRow - 1) / 2) * cw, y: r.y + r.h - ch / 2 - row * ch * 0.92 });
      }
      return out;
    }

    const radFactor = (el: string) => ({ Fe: 1.15, Cu: 1.12, Mg: 1.1, S: 1.05, C: 0.9, O: 0.82, H: 0.58 })[el] ?? 1;

    function drawParticleView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = dr();
      const open = isOpen();
      const wide = wideOf(W, H);
      const area: Rect = wide ? { x: 12, y: 10, w: W * 0.6 - 18, h: H - 20 } : { x: 8, y: 8, w: W - 16, h: H * 0.6 - 10 };
      fitLabel(r.word[lang()], area.x + 4, area.y + 16, area.w - 8, { color: t.text, weight: 700, size: 13 });
      // Bereiche: Luft oben, Gefäß, Waage
      const airH = (area.h - 30) * 0.3;
      const air: Rect = { x: area.x + area.w * 0.08, y: area.y + 26, w: area.w * 0.84, h: airH };
      const box: Rect = { x: area.x + area.w * 0.14, y: air.y + airH + 6, w: area.w * 0.72, h: (area.h - 30) * 0.48 };
      const balY = box.y + box.h;
      const U = Math.min(box.w, box.h * 1.6);
      const rad = Math.max(6, Math.min(20, U * 0.05));
      // Luft
      g.save();
      g.fillStyle = withAlpha(t.series[5]!, t.dark ? 0.08 : 0.06);
      roundRect(g, air.x, air.y, air.w, air.h, 10);
      g.fill();
      g.restore();
      label(open ? tx('Luft – nicht auf der Waage', 'air – not on the balance') : tx('außerhalb: nichts kommt hinein oder hinaus', 'outside: nothing gets in or out'), air.x + 8, air.y + 15, { size: 11 });
      // Gefäß
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      g.fillRect(box.x, box.y, box.w, box.h);
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(box.x, box.y);
      g.lineTo(box.x, box.y + box.h);
      g.lineTo(box.x + box.w, box.y + box.h);
      g.lineTo(box.x + box.w, box.y);
      if (!open) g.closePath();
      g.stroke();
      if (!open) {
        g.fillStyle = withAlpha(t.text, 0.35);
        g.fillRect(box.x - 4, box.y - 5, box.w + 8, 6);
      }
      g.restore();
      label(open ? tx('offenes Gefäß', 'open vessel') : tx('geschlossenes Gefäß', 'closed vessel'), box.x + box.w - 6, box.y + 14, { size: 11, align: 'right' });
      // Waage unter dem Gefäß
      const pg = pgView();
      const units = r.units;
      const lp = (u: number) => Math.max(0, Math.min(1, (pg - (u / units) * 0.5) / 0.5));
      const done = Array.from({ length: units }, (_, u) => (lp(u) >= 0.5 ? 1 : 0) as number).reduce((a, b) => a + b, 0);
      const ms = daltonMasses(r, done / units, open);
      g.save();
      g.fillStyle = mixPlate(t);
      roundRect(g, box.x - 10, balY + 4, box.w + 20, 12, 4);
      g.fill();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.2 : 0.12);
      roundRect(g, box.x + box.w * 0.25, balY + 16, box.w * 0.5, Math.min(34, area.y + area.h - balY - 22), 6);
      g.fill();
      g.restore();
      const dispY = balY + 16 + Math.min(34, area.y + area.h - balY - 22) / 2 + 5;
      label(`${num(ms.balance, 2)} u`, box.x + box.w / 2, dispY, { align: 'center', size: 14, weight: 800, color: t.text });
      label(tx('Waage', 'balance'), box.x + box.w * 0.25 - 8, dispY, { align: 'right', size: 11 });
      // Molekül-Plätze: Feststoffe unten im Gefäß, Gase oben (offen: in der Luft)
      const solidRect: Rect = { x: box.x + rad * 1.6, y: box.y + box.h * 0.55, w: box.w - rad * 3.2, h: box.h * 0.42 };
      const gasInside: Rect = { x: box.x + rad * 1.6, y: box.y + rad * 1.8, w: box.w - rad * 3.2, h: box.h * 0.45 - rad };
      const gasAir: Rect = { x: air.x + rad * 1.6, y: air.y + 20 + rad, w: air.w - rad * 3.2, h: air.h - 24 - rad * 2 };
      const place = (list: typeof r.reactants) => {
        const spots: { x: number; y: number }[][] = list.map(() => []);
        const solids: [number, number][] = [];
        const gases: [number, number][] = [];
        list.forEach((sp, si) => {
          for (let k = 0; k < sp.coef * units; k++) (sp.phase === 's' ? solids : gases).push([si, k]);
        });
        const sSpots = lumpSpots(
          solids.map(([si]) => list[si]!.shape),
          solidRect,
          rad,
        );
        const gSpots = gridSpots(gases.length, open ? gasAir : gasInside, 1.2);
        solids.forEach(([si, k], i) => (spots[si]![k] = sSpots[i]!));
        gases.forEach(([si, k], i) => (spots[si]![k] = gSpots[i]!));
        return spots;
      };
      const from = place(r.reactants);
      const to = place(r.products);
      const atoms = daltonAtoms(r);
      const D = rad * 1.75;
      const smooth = (u: number) => u * u * (3 - 2 * u);
      const pos = atoms.map((a) => {
        const s0 = r.reactants[a.from.s]!;
        const s1 = r.products[a.to.s]!;
        const o0 = shapeOffsets(s0.shape)[a.from.slot]!;
        const o1 = shapeOffsets(s1.shape)[a.to.slot]!;
        const c0 = from[a.from.s]![a.from.k]!;
        const c1 = to[a.to.s]![a.to.k]!;
        const q = smooth(lp(a.unit));
        // leichter Bogen, damit sich die Wege nicht verdecken
        const arc = Math.sin(q * Math.PI) * rad * 0.8;
        return {
          x: c0.x + o0.x * D + (c1.x + o1.x * D - c0.x - o0.x * D) * q,
          y: c0.y + o0.y * D + (c1.y + o1.y * D - c0.y - o0.y * D) * q - arc,
          el: a.el,
          a,
        };
      });
      // Bindungen (vorher ausblenden, nachher einblenden)
      g.save();
      g.lineCap = 'round';
      g.lineWidth = Math.max(2, rad * 0.32);
      const bondPass = (side: 'from' | 'to') => {
        const list = side === 'from' ? r.reactants : r.products;
        list.forEach((sp, si) => {
          const bonds = shapeBonds(sp.shape);
          if (!bonds.length) return;
          for (let k = 0; k < sp.coef * units; k++) {
            const members = pos.filter((q) => q.a[side].s === si && q.a[side].k === k);
            if (!members.length) continue;
            const u = smooth(lp(members[0]!.a.unit));
            const alpha = side === 'from' ? 1 - Math.min(1, u * 3) : Math.max(0, (u - 0.7) / 0.3);
            if (alpha <= 0.02) continue;
            g.strokeStyle = withAlpha(t.text, 0.55 * alpha);
            for (const [i, j] of bonds) {
              const A = members.find((q) => q.a[side].slot === i);
              const B = members.find((q) => q.a[side].slot === j);
              if (!A || !B) continue;
              g.beginPath();
              g.moveTo(A.x, A.y);
              g.lineTo(B.x, B.y);
              g.stroke();
            }
          }
        });
      };
      bondPass('from');
      bondPass('to');
      g.restore();
      for (const q of pos) drawAtom(g, { symbol: q.el, x: q.x, y: q.y, scale: 1, radius: rad * radFactor(q.el), colors: colors(), theme: t, label: rad >= 8 });
      // Karte rechts bzw. unten
      const info: Rect = wide ? { x: W * 0.6 + 4, y: 10, w: W * 0.4 - 16, h: H - 20 } : { x: 8, y: H * 0.6 + 4, w: W - 16, h: H * 0.4 - 12 };
      const before = sideAtoms(r.reactants);
      const lines: Line[] = [];
      lines.push({ text: r.formula, bold: true });
      for (const [el, n] of Object.entries(before)) lines.push({ text: `${el}: ${n * units} ${tx('vorher', 'before')} → ${n * units} ${tx('nachher', 'after')}  (${num(atomMass(el), 2)} u)`, swatch: atomColor(colors(), el) });
      lines.push({ text: `${tx('Masse aller Teilchen', 'Mass of all particles')}: ${num(ms.total, 2)} u`, bold: true, color: t.series[2] });
      lines.push({ text: `${tx('auf der Waage', 'on the balance')}: ${num(ms.balance, 2)} u · ${tx('in der Luft', 'in the air')}: ${num(ms.outside, 2)} u` });
      lines.push({
        text: !r.openable
          ? tx('Alle Stoffe sind Gase – nur im geschlossenen Gefäß lassen sie sich wiegen.', 'All substances are gases – they can only be weighed in a closed vessel.')
          : open
            ? r.products.some((x) => x.phase === 'g')
              ? tx('Das Gas verlässt das Gefäß: Die Waage zeigt weniger – die Atome gibt es aber weiter.', 'The gas leaves the vessel: the balance shows less – but the atoms still exist.')
              : r.reactants.some((x) => x.phase === 'g')
                ? tx('Sauerstoff aus der Luft wird gebunden: Die Waage zeigt mehr.', 'Oxygen from the air is bound: the balance shows more.')
                : tx('Kein Gas beteiligt: Die Waage zeigt immer dasselbe.', 'No gas involved: the balance always shows the same.')
            : tx('Geschlossen: Alle Atome bleiben auf der Waage – die Masse bleibt gleich.', 'Closed: all atoms stay on the balance – the mass stays the same.'),
        color: t.muted,
      });
      lines.push({ text: `${tx('Dalton', 'Dalton')}: ${DALTON_STATEMENTS[3]!.text[lang()]}`, color: t.muted });
      card(info, tx('Atome zählen, Massen addieren', 'Count atoms, add masses'), lines, t.series[2]);
    }

    const mixPlate = (t: ChemTheme) => withAlpha(t.muted, t.dark ? 0.55 : 0.4);

    /* -------------------------------------------------------------- */
    /* Ansicht: Massenverhältnis                                       */
    /* -------------------------------------------------------------- */

    function drawRatioView(W: number, H: number): void {
      const pr = pair();
      const res = reactPair(pr, p.ma, p.mb);
      const wide = wideOf(W, H);
      if (wide) {
        drawColumns({ x: 10, y: 10, w: W * 0.42, h: H - 20 }, pr, res);
        const cx = W * 0.42 + 18;
        const cw = W - cx - 10;
        const ch = Math.min(250, H * 0.5);
        drawProportionChart({ x: cx, y: 10, w: cw, h: ch }, pr, res);
        ratioCard({ x: cx, y: 18 + ch, w: cw, h: H - ch - 28 }, pr, res);
      } else {
        const h1 = H * 0.36;
        drawColumns({ x: 8, y: 8, w: W - 16, h: h1 }, pr, res);
        const ch = H * 0.25;
        drawProportionChart({ x: 8, y: h1 + 14, w: W - 16, h: ch }, pr, res);
        ratioCard({ x: 8, y: h1 + ch + 20, w: W - 16, h: H - h1 - ch - 28 }, pr, res);
      }
    }

    const elementName = (pr: ElementPair, which: 'a' | 'b') => (which === 'a' ? pr.nameA : pr.nameB)[lang()];

    /** Säulen „vorher“ und „nachher“ (gestapelt) */
    function drawColumns(r: Rect, pr: ElementPair, res: ReturnType<typeof reactPair>): void {
      const g = surface.g;
      const t = th();
      drawCard(g, r, t, t.series[0]);
      const total = p.ma + p.mb;
      const top = Math.max(5, Math.ceil((Math.max(total, 1) * 1.05) / 5) * 5);
      const yt = ticks(0, top, 4);
      const A = axes({ ...r, h: r.h - 16 }, { x0: 0, x1: 2, y0: 0, y1: top, xLabel: '', yLabel: tx('Masse in g', 'mass in g'), xTicks: [], yTicks: yt, xd: 0, yd: decimalsOf(yt) });
      const colA = t.series[0]!;
      const colB = t.series[3]!;
      const colP = t.series[4]!;
      const bw = Math.min(70, A.plot.w * 0.28);
      const stack = (cx: number, parts: { v: number; c: string; name: string; hatch?: boolean }[]) => {
        let base = 0;
        for (const part of parts) {
          if (part.v <= 1e-6) continue;
          const y0 = A.Y(base);
          const y1 = A.Y(base + part.v);
          g.save();
          g.fillStyle = withAlpha(part.c, part.hatch ? 0.35 : 0.85);
          g.fillRect(cx - bw / 2, y1, bw, y0 - y1);
          if (part.hatch) {
            g.beginPath();
            g.rect(cx - bw / 2, y1, bw, y0 - y1);
            g.clip();
            g.strokeStyle = withAlpha(part.c, 0.9);
            g.lineWidth = 1.2;
            for (let k = -bw; k < y0 - y1 + bw; k += 7) {
              g.beginPath();
              g.moveTo(cx - bw / 2, y1 + k);
              g.lineTo(cx + bw / 2, y1 + k - bw);
              g.stroke();
            }
          }
          g.restore();
          if (y0 - y1 >= 15) {
            label(`${num(part.v, 1)} g`, cx, (y0 + y1) / 2 + 4, { align: 'center', size: 11.5, weight: 700, color: part.hatch ? t.text : '#ffffff' });
          }
          base += part.v;
        }
      };
      const x1 = A.plot.x + A.plot.w * 0.27;
      const x2 = A.plot.x + A.plot.w * 0.73;
      stack(x1, [
        { v: p.ma, c: colA, name: elementName(pr, 'a') },
        { v: p.mb, c: colB, name: elementName(pr, 'b') },
      ]);
      stack(x2, [
        { v: res.product, c: colP, name: pr.productName[lang()] },
        { v: res.restA, c: colA, name: elementName(pr, 'a'), hatch: true },
        { v: res.restB, c: colB, name: elementName(pr, 'b'), hatch: true },
      ]);
      // gleiche Höhe: gestrichelte Linie
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[2]!;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x1 - bw / 2, A.Y(total));
      g.lineTo(x2 + bw / 2, A.Y(total));
      g.stroke();
      g.restore();
      label(`${num(total, 1)} g = ${num(total, 1)} g`, (x1 + x2) / 2, A.Y(total) - 6, { align: 'center', size: 11.5, color: t.series[2], weight: 700 });
      label(tx('vorher', 'before'), x1, A.plot.y + A.plot.h + 16, { align: 'center', size: 12, color: t.text, weight: 700 });
      label(tx('nachher', 'after'), x2, A.plot.y + A.plot.h + 16, { align: 'center', size: 12, color: t.text, weight: 700 });
      // Legende
      const ly = r.y + r.h - 10;
      const items: [string, string, boolean][] = [
        [pr.a, colA, false],
        [pr.b, colB, false],
        [pr.product.replace(/_/g, ''), colP, false],
        [tx('übrig', 'left'), t.muted, true],
      ];
      let lx = r.x + 12;
      const g2 = surface.g;
      for (const [name, c, hatch] of items) {
        g2.save();
        g2.fillStyle = withAlpha(c, hatch ? 0.35 : 0.85);
        g2.fillRect(lx, ly - 9, 10, 10);
        g2.restore();
        label(name, lx + 14, ly, { size: 11, weight: 500 });
        g2.save();
        g2.font = `500 11px ${t.font}`;
        lx += 24 + g2.measureText(name).width;
        g2.restore();
      }
    }

    /** m(B) über m(A): Gerade durch den Ursprung = festes Verhältnis */
    function drawProportionChart(r: Rect, pr: ElementPair, res: ReturnType<typeof reactPair>): void {
      const g = surface.g;
      const t = th();
      drawCard(g, r, t, t.series[3]);
      const ratio = massRatio(pr);
      const xMax = 20;
      const yMax = 20;
      const xt = ticks(0, xMax, 4);
      const yt = ticks(0, yMax, 4);
      const A = axes(r, { x0: 0, x1: xMax, y0: 0, y1: yMax, xLabel: `m(${pr.a}) ${tx('in g', 'in g')}`, yLabel: `m(${pr.b}) ${tx('in g, die damit reagiert', 'in g that reacts with it')}`, xTicks: xt, yTicks: yt, xd: 0, yd: 0 });
      g.save();
      g.beginPath();
      g.rect(A.plot.x, A.plot.y, A.plot.w, A.plot.h);
      g.clip();
      // Bereiche: Überschuss B oberhalb, Überschuss A unterhalb
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(A.X(0), A.Y(0));
      const xEnd = Math.min(xMax, yMax * ratio);
      g.lineTo(A.X(xEnd), A.Y(xEnd / ratio));
      g.stroke();
      // eingestellte Mengen
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(A.X(p.ma), A.Y(p.mb), 5, 0, Math.PI * 2);
      g.fill();
      // reagierender Anteil
      g.strokeStyle = t.series[2]!;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(A.X(res.usedA), A.Y(res.usedB), 6, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([3, 3]);
      g.strokeStyle = withAlpha(t.muted, 0.8);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(A.X(p.ma), A.Y(p.mb));
      g.lineTo(A.X(res.usedA), A.Y(res.usedB));
      g.stroke();
      g.restore();
      const [a, b] = simpleRatio(pr);
      label(`${tx('Gerade', 'line')}: m(${pr.a}) : m(${pr.b}) ≈ ${a} : ${b}`, A.plot.x + A.plot.w - 8, A.plot.y + A.plot.h - 10, { size: 11.5, color: t.series[3], weight: 700, align: 'right' });
    }

    function ratioCard(r: Rect, pr: ElementPair, res: ReturnType<typeof reactPair>): void {
      const t = th();
      const ratio = massRatio(pr);
      const [a, b] = simpleRatio(pr);
      const lines: Line[] = [];
      lines.push({ text: `${pr.na > 1 ? pr.na + ' ' : ''}${pr.a} + ${pr.nb > 1 ? pr.nb + ' ' : ''}${pr.b} → ${pr.product}   (A = ${pr.nameA[lang()]}, B = ${pr.nameB[lang()]})`, bold: true });
      lines.push({ text: `m(${pr.a}) : m(${pr.b}) = ${pr.na} · ${num(atomMass(pr.a), 2)} u : ${pr.nb} · ${num(atomMass(pr.b), 2)} u = ${num(ratio, 2)} : 1 ≈ ${a} : ${b}` });
      lines.push({ text: `${tx('reagieren', 'react')}: ${num(res.usedA, 2)} g ${pr.a} + ${num(res.usedB, 2)} g ${pr.b}`, swatch: t.series[2] });
      lines.push({ text: `${tx('entstehen', 'form')}: ${num(res.product, 2)} g ${pr.productName[lang()]}`, swatch: t.series[4], bold: true });
      lines.push({
        text:
          res.limiting === 'none'
            ? tx('Genau passend: Nichts bleibt übrig.', 'Exactly matching: nothing is left over.')
            : `${tx('übrig', 'left over')}: ${num(res.restA + res.restB, 2)} g ${elementName(pr, res.restA > 0 ? 'a' : 'b')}`,
        color: res.limiting === 'none' ? t.series[2] : t.series[1],
      });
      lines.push({ text: tx('Eine Verbindung enthält ihre Elemente immer im selben Massenverhältnis – weil sich Atome mit fester Masse in fester Anzahl verbinden.', 'A compound always contains its elements in the same mass ratio – because atoms of fixed mass combine in fixed numbers.'), color: t.muted });
      card(r, tx('Festes Massenverhältnis', 'Fixed mass ratio'), lines, t.series[3]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: MassTask = makeTask(1);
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
      y = wrapText(task.text[lang()].replace(/_/g, ''), pad, y, maxW, fs * 1.35) + 4;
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
          wrapText(task.solution[lang()].replace(/_/g, ''), pad, y, maxW, (narrow ? 13 : 14) * 1.4);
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
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['m0', 'm', 'dm', 'cmp', 'atoms', 'mu', 'bal', 'ratio', 'prod', 'rest', 'score']) show(k, null);
      if (m === 'waage') {
        const e = ex();
        const m0 = startMass();
        const st = stateAt(s);
        show('m0', `${num(display(m0), 2)} g`);
        show('m', st.on ? `${num(display(st.m), 2)} g` : tx('nicht auf der Waage', 'not on the balance'));
        if (phase === 'done') {
          show('dm', `${signed(display(finalMass()) - display(m0), 2)} g`);
          if (p.vm !== 'offen') {
            const tr = massTrend(e, closed());
            const want = tr === 'up' ? 'zu' : tr === 'down' ? 'ab' : 'gleich';
            show('cmp', p.vm === want ? tx('stimmt', 'right') : tx('stimmt nicht', 'wrong'));
          }
        }
      } else if (m === 'teilchen') {
        const r = dr();
        const before = sideAtoms(r.reactants);
        show(
          'atoms',
          Object.entries(before)
            .map(([el, n]) => `${n * r.units} ${el}`)
            .join(', '),
        );
        const open = isOpen();
        const ms = daltonMasses(r, p.pg >= 1 ? 1 : 0, open);
        show('mu', `${num(ms.total, 2)} u`);
        show('bal', `${num(ms.balance, 2)} u`);
      } else if (m === 'verhaeltnis') {
        const pr = pair();
        const res = reactPair(pr, p.ma, p.mb);
        show('ratio', `${num(massRatio(pr), 2)} : 1`);
        show('prod', `${num(res.product, 2)} g`);
        show('rest', res.limiting === 'none' ? '0 g' : `${num(res.restA + res.restB, 2)} g ${res.restA > 0 ? pr.a : pr.b}`);
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    function startRun(): void {
      resetBalance();
      phase = 'run';
      if (prefersReducedMotion()) {
        s = endTime(ex());
        recordUntil(s);
        phase = 'done';
        announceDone();
      } else ctx.clock.play();
    }

    function announceDone(): void {
      const m0 = display(startMass());
      const m1 = display(finalMass());
      ctx.announce(tx(`Vorher ${num(m0, 2)} g, nachher ${num(m1, 2)} g.`, `Before ${num(m0, 2)} g, after ${num(m1, 2)} g.`));
    }

    resetBalance();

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
        if (fresh || changed.has('x') || changed.has('zu') || changed.has('mode')) resetBalance();
        if (changed.has('dr') || changed.has('of') || changed.has('mode') || (changed.has('pg') && source === 'input')) partRunning = false;
        const m = mode();
        const key = { waage: 'canvasBalance', teilchen: 'canvasParticles', verhaeltnis: 'canvasRatio', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'start') startRun();
        else if (id === 'reset') resetBalance();
        else if (id === 'play') {
          if (prefersReducedMotion()) ctx.set({ pg: 1 });
          else {
            partRunning = true;
            partT = 0;
            ctx.set({ pg: 0 });
            ctx.clock.play();
          }
        } else if (id === 'exact') {
          const need = Math.round((p.ma / massRatio(pair())) * 10) / 10;
          ctx.set({ mb: Math.min(20, need) });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'waage') {
          if (phase === 'run') {
            s = Math.min(endTime(ex()), s + d);
            recordUntil(s);
            if (s >= endTime(ex())) {
              phase = 'done';
              announceDone();
            }
            updateReadouts();
          } else ctx.clock.pause();
        } else if (m === 'teilchen') {
          if (partRunning) {
            partT = Math.min(1, partT + d / PARTICLE_T);
            // Regler nur auf dem Raster mitführen; am Ende genau 1
            const grid = Math.floor(partT * 20 + 1e-9) / 20;
            if (partT >= 1) {
              partRunning = false;
              ctx.set({ pg: 1 });
            } else if (grid !== p.pg) ctx.set({ pg: grid });
          } else ctx.clock.pause();
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'waage') drawBalanceView(W, H);
        else if (m === 'teilchen') drawParticleView(W, H);
        else if (m === 'verhaeltnis') drawRatioView(W, H);
        else drawQuiz(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
