import { defineSimulation, drawArrowHead, drawCard, drawPhotoRow, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { atomColor, readAtomColors, type AtomColors, type ChemTheme, type Equation } from '../../../sim-core/chem';
import { drawMark, drawParticle, drawRoundButton, drawTallyBars, packSlots, radFactor as radOf, type Slot } from './draw';
import {
  allSpecies,
  atomMoves,
  atomsOf,
  atomsTimes,
  balanceSteps,
  checkInput,
  CONTEXT,
  checkTask,
  formulaEquation,
  isBalanced,
  layoutOf,
  makeTask,
  nextHint,
  notSmallest,
  partialMoves,
  diagnose,
  INDEX_TRAPS,
  PAIR_IDS,
  PAIRS,
  sideMasses,
  textBalanced,
  withCoefs,
  particleCount,
  plain,
  pretty,
  REACTIONS,
  RX_IDS,
  solution,
  tally,
  wordEquation,
  type AtomMove,
  type EqTask,
  type PartialMoves,
  type PairId,
  type Reaction,
  type RxId,
  type Tally,
} from './model';
import { bondLen } from './draw';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ausgleichen' | 'schritte' | 'index' | 'pruefen' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Hit = { id: string; rect: Rect; label: string };

/** Dauer des Umgruppierens (s) */
const PLAY_T = 4.5;
/** Halten am Ende (s) */
const HOLD_T = 1.2;
const K_KEYS = ['k1', 'k2', 'k3', 'k4'] as const;
const nSpecies = (id: unknown) => {
  const r = REACTIONS[id as RxId];
  return r ? r.reactants.length + r.products.length : 3;
};

/** Alltagsbild je Reaktion (Foto des Stoffs; die Gleichung rechnet die Simulation). */
const RX_PHOTOS: Partial<Record<string, string>> = {
  mgo: 'magnesium',
  nacl: 'natrium-chlor',
  co2: 'kohle',
  c3h8: 'propan',
  al2o3: 'aluminium',
  fe2o3: 'rost',
  thermit: 'thermit',
  ag2o: 'silberoxid',
};

export default defineSimulation({
  id: 'reaktionsgleichung',
  images: {
    magnesium: 'magnesium.webp',
    'natrium-chlor': 'natrium-chlor.webp',
    kohle: 'kohle.webp',
    propan: 'propangasflasche.webp',
    aluminium: 'aluminium.webp',
    rost: 'eisenoxid.webp',
    thermit: 'thermit.webp',
    silberoxid: 'silberoxid.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'ausgleichen',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ausgleichen', label: L('Ausgleichen', 'Balancing') },
        { value: 'schritte', label: L('Schritt für Schritt', 'Step by step') },
        {
          value: 'index',
          label: L('Koeffizient oder Index?', 'Coefficient or subscript?'),
        },
        {
          value: 'pruefen',
          label: L('Eigene Gleichung prüfen', 'Check your own equation'),
        },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ausgleichen',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: RX_IDS.map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'h2o',
      visibleIf: (v) => v.mode === 'ausgleichen' || v.mode === 'schritte',
    },
    {
      key: 'k1',
      type: 'number',
      label: L('Koeffizient vor Stoff 1', 'Coefficient of substance 1'),
      min: 1,
      max: 12,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      key: 'k2',
      type: 'number',
      label: L('Koeffizient vor Stoff 2', 'Coefficient of substance 2'),
      min: 1,
      max: 12,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      key: 'k3',
      type: 'number',
      label: L('Koeffizient vor Stoff 3', 'Coefficient of substance 3'),
      min: 1,
      max: 12,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      key: 'k4',
      type: 'number',
      label: L('Koeffizient vor Stoff 4', 'Coefficient of substance 4'),
      min: 1,
      max: 12,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ausgleichen' && nSpecies(v.rx) >= 4,
    },
    {
      key: 'st',
      type: 'number',
      label: L('Schritt', 'Step'),
      min: 1,
      max: 4,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'schritte',
    },
    {
      key: 'ip',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: PAIR_IDS.map((id) => ({ value: id, label: PAIRS[id].name })),
      default: 'h2o',
      visibleIf: (v) => v.mode === 'index',
    },
    {
      key: 'n',
      type: 'number',
      label: L('Koeffizient (Anzahl der Teilchen)', 'Coefficient (number of particles)'),
      min: 1,
      max: 6,
      step: 1,
      default: 2,
      visibleIf: (v) => v.mode === 'index',
    },
    {
      key: 'gl',
      type: 'text',
      label: L('Gleichung', 'Equation'),
      default: 'H2 + O2 -> H2O',
      maxLength: 80,
      placeholder: L('z. B. CH4 + 2 O2 -> CO2 + 2 H2O', 'e.g. CH4 + 2 O2 -> CO2 + 2 H2O'),
      help: L(
        'Formeln mit Ziffern schreiben (H2O), Pfeil als -> oder =. Koeffizienten davor mit Leerzeichen.',
        'Write formulas with digits (H2O), the arrow as -> or =. Coefficients in front, followed by a space.',
      ),
      visibleIf: (v) => v.mode === 'pruefen',
    },
    {
      key: 'ls',
      type: 'boolean',
      label: L('Lösung zeigen', 'Show solution'),
      default: false,
      visibleIf: (v) => v.mode === 'pruefen',
    },
    {
      key: 'qn',
      type: 'number',
      label: L('Aufgabe Nr.', 'Task no.'),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'ueben',
    },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Zahl oder Nummer', 'number'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  actions: [
    {
      id: 'play',
      label: L('Reaktion abspielen', 'Play the reaction'),
      primary: true,
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      id: 'ones',
      label: L('Alle auf 1', 'All to 1'),
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      id: 'solve',
      label: L('Lösung zeigen', 'Show solution'),
      visibleIf: (v) => v.mode === 'ausgleichen',
    },
    {
      id: 'back',
      label: L('Zurück', 'Back'),
      visibleIf: (v) => v.mode === 'schritte',
    },
    {
      id: 'fwd',
      label: L('Weiter', 'Next'),
      primary: true,
      visibleIf: (v) => v.mode === 'schritte',
    },
    {
      id: 'check',
      label: L('Prüfen', 'Check'),
      primary: true,
      visibleIf: (v) => v.mode === 'ueben',
    },
    {
      id: 'next',
      label: L('Nächste Aufgabe', 'Next task'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'ausgleichen'
      ? L(
          'Ändere nur die Zahlen vor den Formeln (Koeffizienten) – mit + und − oder den Reglern. Ausgeglichen, wenn jedes Element einen Haken hat.',
          'Change only the numbers in front of the formulas (coefficients) – with + and − or the sliders. Balanced when every element has a tick.',
        )
      : v.mode === 'schritte'
        ? L('Von der Wortgleichung zur ausgeglichenen Formelgleichung in vier Schritten.', 'From the word equation to the balanced chemical equation in four steps.')
        : v.mode === 'index'
          ? L('Koeffizient: mehr ganze Teilchen. Index: ein anderer Stoff.', 'Coefficient: more whole particles. Subscript: a different substance.')
          : v.mode === 'pruefen'
            ? L('Tippe eine Gleichung ein, z. B. Fe + O2 -> Fe2O3, und lass sie prüfen.', 'Type an equation, e.g. Fe + O2 -> Fe2O3, and let it be checked.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'eq', label: L('Gleichung', 'Equation') },
    { key: 'bal', label: L('ausgeglichen', 'balanced') },
    {
      key: 'teil',
      label: L('Teilchen links → rechts', 'Particles left → right'),
    },
    { key: 'atoms', label: L('Atome links → rechts', 'Atoms left → right') },
    { key: 'step', label: L('Schritt', 'Step') },
    { key: 'idx', label: L('Atome', 'Atoms') },
    { key: 'masse', label: L('Masse links → rechts', 'Mass left → right') },
    { key: 'tipp', label: L('Tipp', 'Hint') },
    { key: 'chk', label: L('Ergebnis', 'Result') },
    { key: 'sol', label: L('Lösung', 'Solution'), spoiler: true },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    {
      id: 'knall',
      label: L('Knallgas: noch nicht ausgeglichen', 'Oxyhydrogen: not balanced yet'),
      values: { mode: 'ausgleichen', rx: 'h2o', k1: 1, k2: 1, k3: 1, k4: 1 },
    },
    {
      id: 'knallok',
      label: L('Knallgas: ausgeglichen', 'Oxyhydrogen: balanced'),
      values: { mode: 'ausgleichen', rx: 'h2o', k1: 2, k2: 1, k3: 2, k4: 1 },
    },
    {
      id: 'methan',
      label: L('Methan verbrennt', 'Methane burns'),
      values: { mode: 'ausgleichen', rx: 'ch4', k1: 1, k2: 1, k3: 1, k4: 1 },
    },
    {
      id: 'propan',
      label: L('Propan: viel Sauerstoff', 'Propane: lots of oxygen'),
      values: { mode: 'ausgleichen', rx: 'c3h8', k1: 1, k2: 1, k3: 3, k4: 4 },
    },
    {
      id: 'thermit',
      label: L('Thermit', 'Thermite'),
      values: {
        mode: 'ausgleichen',
        rx: 'thermit',
        k1: 1,
        k2: 1,
        k3: 1,
        k4: 1,
      },
    },
    {
      id: 'doppelt',
      label: L('Ausgeglichen, aber nicht gekürzt', 'Balanced but not reduced'),
      values: { mode: 'ausgleichen', rx: 'h2o', k1: 4, k2: 2, k3: 4, k4: 1 },
    },
    {
      id: 'schritte',
      label: L('Schritte: Aluminiumoxid', 'Steps: aluminium oxide'),
      values: { mode: 'schritte', rx: 'al2o3', st: 1 },
    },
    {
      id: 'schritth2o2',
      label: L('Schritte: gerade machen', 'Steps: make it even'),
      values: { mode: 'schritte', rx: 'h2o2', st: 4 },
    },
    {
      id: 'iwasser',
      label: L('Index: Wasser oder Wasserstoffperoxid?', 'Subscript: water or hydrogen peroxide?'),
      values: { mode: 'index', ip: 'h2o', n: 2 },
    },
    {
      id: 'iozon',
      label: L('Index: Sauerstoff oder Ozon?', 'Subscript: oxygen or ozone?'),
      values: { mode: 'index', ip: 'o2', n: 3 },
    },
    {
      id: 'prost',
      label: L('Prüfen: Rost', 'Check: rust'),
      values: { mode: 'pruefen', gl: 'Fe + O2 -> Fe2O3', ls: false },
    },
    {
      id: 'pfoto',
      label: L('Prüfen: Fotosynthese', 'Check: photosynthesis'),
      values: {
        mode: 'pruefen',
        gl: '6 CO2 + 6 H2O -> C6H12O6 + 6 O2',
        ls: false,
      },
    },
    {
      id: 'ueben',
      label: L('Üben', 'Practice'),
      values: { mode: 'ueben', qn: 1, qa: '' },
    },
  ],
  strings: {
    de: {
      canvas: 'Reaktionsgleichungen aufstellen',
      canvasBalance: 'Formelgleichung mit Koeffizienten, Teilchenbild der Edukte und Produkte und Säulen der Atombilanz je Element',
      canvasSteps: 'Vier Schritte von der Wortgleichung zur ausgeglichenen Formelgleichung',
      canvasIndex: 'Vergleich: mehrere ganze Teilchen (Koeffizient) und ein Stoff mit geändertem Index',
      canvasCheck: 'Eingegebene Gleichung mit Atombilanz und Lösung',
      canvasQuiz: 'Übungsaufgabe zu Reaktionsgleichungen',
    },
    en: {
      canvas: 'Writing chemical equations',
      canvasBalance: 'Chemical equation with coefficients, particle picture of reactants and products and columns of the atom balance per element',
      canvasSteps: 'Four steps from the word equation to the balanced chemical equation',
      canvasIndex: 'Comparison: several whole particles (coefficient) and a substance with a changed subscript',
      canvasCheck: 'Entered equation with atom balance and solution',
      canvasQuiz: 'Practice task on chemical equations',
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
    const rx = (): Reaction => REACTIONS[p.rx as RxId];
    const coefs = (): number[] => allSpecies(rx()).map((_, i) => Math.max(1, Math.round(p[K_KEYS[i]!] as number)));
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    let time = 0;

    /** Fortschritt der Animation (null = ruhendes Bild) */
    let anim: number | null = null;
    /** Hervorgehobenes Element (Säule angetippt) */
    let hlEl: string | null = null;
    let hits: Hit[] = [];

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

    function label(
      t: string,
      x: number,
      y: number,
      o: {
        color?: string;
        size?: number;
        weight?: number;
        align?: CanvasTextAlign;
        base?: CanvasTextBaseline;
      } = {},
    ): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    /** Indizes in Formeln klammern (`Fe_2O_3` → `Fe_{2}O_{3}`) */
    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    /** Formeltext mit Indizes; gibt die Breite zurück */
    function formula(
      t: string,
      x: number,
      y: number,
      o: {
        size?: number;
        color?: string;
        weight?: number;
        align?: CanvasTextAlign;
      } = {},
    ): number {
      const g = surface.g;
      return subText(g, idx(t), x, y, {
        size: o.size ?? 14,
        family: th().font,
        color: o.color ?? th().text,
        align: o.align ?? 'left',
        weight: o.weight ?? 700,
      });
    }
    function formulaWidth(t: string, size: number, weight = 700): number {
      return measureSubText(surface.g, idx(t), {
        size,
        family: th().font,
        color: th().text,
        align: 'left',
        weight,
      });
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

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const font = `500 12px ${t.font}`;
      const rows: (Line & { indent: boolean; group: number })[] = [];
      for (const [gi, ln] of lines.entries()) {
        const maxW = r.w - 2 * pad - (ln.swatch ? 16 : 0);
        const parts = splitLines(ln.text, maxW, font);
        parts.forEach((part, i) =>
          rows.push({
            ...ln,
            text: part,
            swatch: i === 0 ? ln.swatch : undefined,
            indent: !!ln.swatch,
            group: gi,
          }),
        );
      }
      // Zu wenig Platz: ganze Zeilen von hinten weglassen statt mitten im Satz abzubrechen
      const fits = Math.floor((r.h - 36) / 17);
      while (rows.length > fits && rows.length > 0 && rows[rows.length - 1]!.group > 0) {
        const last = rows[rows.length - 1]!.group;
        while (rows.length > 0 && rows[rows.length - 1]!.group === last) rows.pop();
      }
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
        const style = {
          size: 12,
          family: t.font,
          color: ln.color ?? t.text,
          align: 'left' as const,
          weight: ln.bold ? 700 : 500,
        };
        const w = measureSubText(g, idx(ln.text), style);
        if (w > maxW) style.size = Math.max(11, (12 * maxW) / w);
        subText(g, idx(ln.text), x, y - 4, style);
      }
      return r.y + r.h;
    }

    const elColor = (el: string) => atomColor(colors(), el);
    const barLabel = (t: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign, weight = 600) => label(t, x, y, { size, color, align, weight });

    /** Kasten mit Teilchen (Edukte oder Produkte) */
    function sideBox(r: Rect, title: string, ok: boolean | null): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      g.strokeStyle = ok === null ? withAlpha(t.text, 0.25) : ok ? withAlpha(t.series[2]!, 0.7) : withAlpha(t.text, 0.25);
      g.lineWidth = ok ? 2 : 1;
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.fill();
      g.stroke();
      g.restore();
      label(title, r.x + 10, r.y + 16, { size: 11.5 });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Ausgleichen                                            */
    /* -------------------------------------------------------------- */

    /** Teilchenbilder links und rechts (auch für „Prüfen“); `moves` für die Animation */
    function drawSides(
      left: Rect,
      right: Rect,
      items: { f: string; k: number }[],
      nR: number,
      animU: number | null,
      moves: AtomMove[] | null,
      partial: PartialMoves | null = null,
      hl: string | null = null,
    ): void {
      const g = surface.g;
      const t = th();
      const inner = (r: Rect): Rect => ({
        x: r.x + 8,
        y: r.y + 24,
        w: r.w - 16,
        h: r.h - 32,
      });
      const li = items.slice(0, nR).map((it, i) => ({ f: it.f, s: i, k: it.k }));
      const ri = items.slice(nR).map((it, i) => ({ f: it.f, s: nR + i, k: it.k }));
      const maxRad = Math.min(26, Math.max(7, Math.min(left.w, left.h) / 9));
      const A = packSlots(inner(left), li, maxRad);
      const B = packSlots(inner(right), ri, maxRad);
      const rad = Math.min(A.rad, B.rad);
      const P = rad === A.rad ? A : packSlots(inner(left), li, rad);
      const Q = rad === B.rad ? B : packSlots(inner(right), ri, rad);
      if (animU === null || !moves) {
        for (const s of P.slots)
          drawParticle(g, {
            f: s.f,
            x: s.x,
            y: s.y,
            rad,
            colors: colors(),
            theme: t,
            alpha: dimFor(s.f, hl),
          });
        for (const s of Q.slots)
          drawParticle(g, {
            f: s.f,
            x: s.x,
            y: s.y,
            rad,
            colors: colors(),
            theme: t,
            alpha: dimFor(s.f, hl),
          });
        if (hl) {
          markElement(P.slots, rad, hl);
          markElement(Q.slots, rad, hl);
        }
        return;
      }
      // Animation: Atome wandern von links nach rechts
      const D = bondLen(rad);
      const find = (slots: Slot[], s: number, n: number) => slots.find((q) => q.s === s && q.n === n)!;
      const u = Math.max(0, Math.min(1, animU));
      const ease = (v: number) => v * v * (3 - 2 * v);
      // Produktteilchen blenden am Ende ein, Eduktteilchen zu Beginn aus
      const fadeIn = partial ? 0 : Math.max(0, (u - 0.85) / 0.15);
      const fadeOut = 1 - Math.min(1, u / 0.12);
      if (fadeOut > 0)
        for (const s of P.slots)
          drawParticle(g, {
            f: s.f,
            x: s.x,
            y: s.y,
            rad,
            colors: colors(),
            theme: t,
            alpha: fadeOut,
          });
      if (fadeIn > 0)
        for (const s of Q.slots)
          drawParticle(g, {
            f: s.f,
            x: s.x,
            y: s.y,
            rad,
            colors: colors(),
            theme: t,
            alpha: fadeIn,
          });
      if (partial) drawPartial(P.slots, Q.slots, rad, D, items, partial, u);
      if (u <= 0.02 || (u >= 0.999 && !partial)) return;
      const n = moves.length;
      moves.forEach((m, i) => {
        const a = find(P.slots, m.from.s, m.from.n);
        const b = find(Q.slots, m.to.s, m.to.n);
        const la = layoutOf(items[m.from.s]!.f).atoms[m.from.slot]!;
        const lb = layoutOf(items[m.to.s]!.f).atoms[m.to.slot]!;
        const start = 0.08 + (i / Math.max(1, n)) * 0.35;
        const v = ease(Math.max(0, Math.min(1, (Math.min(u, 1) - start) / 0.5)));
        const x0 = a.x + la.x * D;
        const y0 = a.y + la.y * D;
        const x1 = b.x + lb.x * D;
        const y1 = b.y + lb.y * D;
        const lift = Math.sin(v * Math.PI) * rad * 3 * (i % 2 ? 1 : -1);
        const alpha = 1 - fadeIn;
        if (alpha <= 0.02) return;
        g.save();
        g.globalAlpha = alpha;
        drawParticle(g, {
          layout: { atoms: [{ el: m.el, x: 0, y: 0 }], bonds: [] },
          x: x0 + (x1 - x0) * v,
          y: y0 + (y1 - y0) * v + lift,
          rad,
          colors: colors(),
          theme: t,
        });
        g.restore();
      });
    }

    /** Teilchen ohne das hervorgehobene Element blasser zeichnen */
    const dimFor = (f: string, hl: string | null) => (hl && !atomsOf(f)[hl] ? 0.3 : 1);

    /** Ringe um alle Atome eines Elements (nach Antippen einer Säule) */
    function markElement(slots: Slot[], rad: number, el: string): void {
      const g = surface.g;
      const t = th();
      const D = bondLen(rad);
      g.save();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2;
      for (const s of slots) {
        for (const q of layoutOf(s.f).atoms) {
          if (q.el !== el) continue;
          g.beginPath();
          g.arc(s.x + q.x * D, s.y + q.y * D, rad * radOf(el) + 3, 0, Math.PI * 2);
          g.stroke();
        }
      }
      g.restore();
    }

    /**
     * Nicht ausgeglichene Gleichung „abspielen“: übrig gebliebene Atome links rot umrandet,
     * fehlende Atome rechts als gestrichelte Lücken mit Fragezeichen.
     */
    function drawPartial(P: Slot[], Q: Slot[], rad: number, D: number, items: { f: string; k: number }[], pm: PartialMoves, u: number): void {
      const g = surface.g;
      const t = th();
      const show = Math.max(0, Math.min(1, (u - 0.6) / 0.25));
      if (show <= 0) return;
      const pulse = 0.75 + 0.25 * Math.sin(time * 6);
      g.save();
      g.globalAlpha = show;
      for (const q of pm.left) {
        const slot = P.find((s) => s.s === q.s && s.n === q.n);
        if (!slot) continue;
        const la = layoutOf(items[q.s]!.f).atoms[q.slot]!;
        const x = slot.x + la.x * D;
        const y = slot.y + la.y * D;
        drawParticle(g, {
          layout: { atoms: [{ el: q.el, x: 0, y: 0 }], bonds: [] },
          x,
          y,
          rad,
          colors: colors(),
          theme: t,
        });
        g.strokeStyle = withAlpha(t.series[1]!, pulse);
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y, rad * radOf(q.el) + 4, 0, Math.PI * 2);
        g.stroke();
      }
      for (const q of pm.missing) {
        const slot = Q.find((s) => s.s === q.s && s.n === q.n);
        if (!slot) continue;
        const lb = layoutOf(items[q.s]!.f).atoms[q.slot]!;
        const x = slot.x + lb.x * D;
        const y = slot.y + lb.y * D;
        g.setLineDash([3, 3]);
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 1.8;
        g.fillStyle = withAlpha(t.series[1]!, 0.08);
        g.beginPath();
        g.arc(x, y, rad * radOf(q.el), 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.setLineDash([]);
        label('?', x, y + 4, {
          size: Math.max(11, rad),
          color: t.series[1],
          align: 'center',
          weight: 800,
        });
      }
      g.restore();
    }

    /** Säulen der Atombilanz; jede Säulengruppe lässt sich antippen (Element hervorheben) */
    function bars(r: Rect, tl: Tally[]): void {
      const g = surface.g;
      const t = th();
      const gw = r.w / Math.max(1, tl.length);
      tl.forEach((q, i) => {
        const rect: Rect = { x: r.x + i * gw, y: r.y + 16, w: gw, h: r.h - 16 };
        if (hlEl === q.el) {
          g.save();
          g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.2 : 0.08);
          roundRect(g, rect.x + 2, rect.y, rect.w - 4, rect.h, 8);
          g.fill();
          g.restore();
        }
        hits.push({
          id: `hl:${q.el}`,
          rect,
          label: tx(`${q.el}-Atome hervorheben`, `Highlight ${q.el} atoms`),
        });
      });
      drawTallyBars(g, r, tl, {
        theme: t,
        color: elColor,
        label: barLabel,
        leftText: tx('links', 'left'),
        rightText: tx('rechts', 'right'),
      });
    }

    function drawBalanceView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = rx();
      const k = coefs();
      const nR = r.reactants.length;
      const wide = wideOf(W, H);
      const bal = isBalanced(r, k);
      const tl = tally(r, k);
      hits = [];
      // Kopf: Wortgleichung
      label(wordEquation(r)[lang()], 14, 22, {
        color: t.text,
        weight: 700,
        size: 13,
      });
      if (wide) {
        // Alltagsbezug rechts oben, falls Platz
        g.save();
        g.font = `700 13px ${t.font}`;
        const used = g.measureText(wordEquation(r)[lang()]).width + 40;
        g.restore();
        const ctxText = CONTEXT[r.id][lang()];
        g.save();
        g.font = `500 11.5px ${t.font}`;
        const fits = g.measureText(ctxText).width < W - used - 14;
        g.restore();
        if (fits)
          label(ctxText, W - 14, 22, {
            size: 11.5,
            weight: 500,
            align: 'right',
          });
      }
      // Formelgleichung mit Knöpfen
      const eqY = wide ? 72 : 66;
      const fs = wide ? 24 : Math.max(16, Math.min(22, W / 26));
      const species = allSpecies(r);
      const parts: { kind: 'coef' | 'f' | 'op'; text: string; i?: number }[] = [];
      species.forEach((s, i) => {
        if (i > 0) parts.push({ kind: 'op', text: i === nR ? '→' : '+' });
        parts.push({ kind: 'coef', text: String(k[i]), i });
        parts.push({ kind: 'f', text: s.f, i });
      });
      const gapX = fs * 0.35;
      const widthOf = (pt: (typeof parts)[number]) => (pt.kind === 'f' ? formulaWidth(pt.text, fs) : pt.kind === 'coef' ? fs * 1.1 : fs * 1.2);
      const total = parts.reduce((acc, pt) => acc + widthOf(pt) + gapX, -gapX);
      let x = Math.max(10, (W - total) / 2);
      const btnR = Math.max(10, fs * 0.42);
      // Alltagsbild zur Reaktion: links neben der Gleichung, nur wenn dort Platz frei ist
      const rph = RX_PHOTOS[r.id];
      const freeL = (W - total) / 2 - 14;
      if (wide && rph && freeL >= 76) {
        const ps = Math.min(freeL - 10, 84, eqY + fs * 0.75 + btnR * 2 - 34);
        drawPhotoRow(g, [{ img: ctx.images.get(rph) }], { x: 14, y: eqY - ps / 2 + 2, w: ps, h: ps }, { theme: t, maxTile: ps });
      }
      for (const pt of parts) {
        const w = widthOf(pt);
        if (pt.kind === 'f') formula(pt.text, x, eqY, { size: fs });
        else if (pt.kind === 'op')
          label(pt.text, x + w / 2, eqY + fs * 0.35, {
            size: fs,
            color: t.muted,
            align: 'center',
            weight: 600,
          });
        else {
          const i = pt.i!;
          const c = k[i]!;
          g.save();
          g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.25 : 0.1);
          roundRect(g, x - 2, eqY - fs * 0.75, w + 4, fs * 1.5, 6);
          g.fill();
          g.restore();
          label(String(c), x + w / 2, eqY + fs * 0.36, {
            size: fs,
            color: c === 1 ? withAlpha(t.series[0]!, 0.55) : t.series[0],
            align: 'center',
            weight: 800,
          });
          // + oben, − unten
          const cx = x + w / 2;
          const up = eqY - fs * 0.75 - btnR - 3;
          const dn = eqY + fs * 0.75 + btnR + 3;
          drawRoundButton(g, cx, up, btnR, '+', t, c < 12);
          drawRoundButton(g, cx, dn, btnR, '−', t, c > 1);
          const name = plain(species[i]!.f);
          hits.push({
            id: `inc:${i}`,
            rect: {
              x: cx - btnR - 2,
              y: up - btnR - 2,
              w: 2 * btnR + 4,
              h: 2 * btnR + 4,
            },
            label: tx(`Koeffizient von ${name} erhöhen`, `Increase coefficient of ${name}`),
          });
          hits.push({
            id: `dec:${i}`,
            rect: {
              x: cx - btnR - 2,
              y: dn - btnR - 2,
              w: 2 * btnR + 4,
              h: 2 * btnR + 4,
            },
            label: tx(`Koeffizient von ${name} verringern`, `Decrease coefficient of ${name}`),
          });
        }
        x += w + gapX;
      }
      // Status
      const smallest = !notSmallest(k);
      const statusY = eqY + fs * 0.75 + 2 * btnR + 22;
      const status = bal
        ? smallest
          ? tx('Ausgeglichen: Jedes Element hat links und rechts gleich viele Atome.', 'Balanced: every element has equally many atoms on both sides.')
          : tx('Ausgeglichen – aber nicht die kleinsten ganzen Zahlen. Kürzen!', 'Balanced – but not the smallest whole numbers. Reduce!')
        : anim !== null
          ? tx('So geht es nicht: Atome bleiben übrig (rot) oder fehlen (?).', 'This does not work: atoms are left over (red) or missing (?).')
          : tx('Noch nicht ausgeglichen.', 'Not balanced yet.');
      label(status, W / 2, statusY, {
        align: 'center',
        size: 12.5,
        weight: 700,
        color: bal ? (smallest ? t.series[2] : t.series[3]) : t.series[1],
      });
      // Teilchen und Säulen
      const top = statusY + 12;
      const items = species.map((s, i) => ({ f: s.f, k: k[i]! }));
      const pm = bal ? null : partialMoves(r, k);
      const moves = bal ? atomMoves(r, k) : pm!.moves;
      const pc = particleCount(r, k);
      if (wide) {
        const boxW = (W * 0.7 - 50) / 2;
        const boxH = H - top - 12;
        const lb: Rect = { x: 12, y: top, w: boxW, h: boxH };
        const rb: Rect = { x: 12 + boxW + 30, y: top, w: boxW, h: boxH };
        sideBox(lb, `${tx('Edukte', 'Reactants')} · ${pc.left} ${tx('Teilchen', 'particles')}`, bal);
        sideBox(rb, `${tx('Produkte', 'Products')} · ${pc.right} ${tx('Teilchen', 'particles')}`, bal);
        arrow(lb.x + lb.w + 4, rb.x - 4, top + boxH / 2);
        drawSides(lb, rb, items, nR, anim, moves, anim === null ? null : pm, hlEl);
        const tb: Rect = {
          x: W * 0.7 + 4,
          y: top,
          w: W * 0.3 - 16,
          h: Math.min(boxH * 0.5, 190),
        };
        drawCard(g, tb, t, bal ? t.series[2] : t.series[1]);
        bars({ x: tb.x + 12, y: tb.y + 10, w: tb.w - 24, h: tb.h - 14 }, tl);
        legendLines({ x: tb.x, y: tb.y + tb.h + 8, w: tb.w, h: H - tb.y - tb.h - 16 }, r, k, bal);
      } else {
        const boxW = (W - 40) / 2;
        const boxH = (H - top) * 0.55;
        const lb: Rect = { x: 8, y: top, w: boxW, h: boxH };
        const rb: Rect = { x: 8 + boxW + 24, y: top, w: boxW, h: boxH };
        sideBox(lb, `${tx('Edukte', 'Reactants')} · ${pc.left}`, bal);
        sideBox(rb, `${tx('Produkte', 'Products')} · ${pc.right}`, bal);
        arrow(lb.x + lb.w + 3, rb.x - 3, top + boxH / 2);
        drawSides(lb, rb, items, nR, anim, moves, anim === null ? null : pm, hlEl);
        const tb: Rect = {
          x: 8,
          y: top + boxH + 8,
          w: W - 16,
          h: Math.min(200, H - top - boxH - 16),
        };
        drawCard(g, tb, t, bal ? t.series[2] : t.series[1]);
        bars({ x: tb.x + 14, y: tb.y + 10, w: tb.w - 28, h: tb.h - 14 }, tl);
      }
    }

    function arrow(x0: number, x1: number, y: number): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.strokeStyle = t.muted;
      g.fillStyle = t.muted;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1 - 6, y);
      g.stroke();
      drawArrowHead(g, x1, y, 0, 9);
      g.restore();
    }

    /** Karte unter den Säulen: Atome zählen, Hinweis */
    function legendLines(r: Rect, rr: Reaction, k: number[], bal: boolean): void {
      if (r.h < 60) return;
      const t = th();
      const tl = tally(rr, k);
      const lines: Line[] = [];
      const species = allSpecies(rr);
      const nR = rr.reactants.length;
      const sideText = (from: number, to: number, el: string) =>
        species
          .slice(from, to)
          .map((s, j) => ({ s, c: k[from + j]!, n: atomsOf(s.f)[el] ?? 0 }))
          .filter((q) => q.n > 0)
          .map((q) => `${q.c}·${q.n}`)
          .join(' + ');
      for (const q of tl)
        lines.push({
          text: `${q.el}: ${sideText(0, nR, q.el)} = ${q.left}  |  ${sideText(nR, species.length, q.el)} = ${q.right}`,
          swatch: elColor(q.el),
          color: q.left === q.right ? t.text : t.series[1],
        });
      const ms = sideMasses(rr, k);
      lines.push({
        text: tx(
          `Masse (Koeffizient = Mol): ${ctx.fmt.fixed(ms.left, 1)} g → ${ctx.fmt.fixed(ms.right, 1)} g`,
          `Mass (coefficient = mol): ${ctx.fmt.fixed(ms.left, 1)} g → ${ctx.fmt.fixed(ms.right, 1)} g`,
        ),
        color: Math.abs(ms.left - ms.right) < 0.05 ? t.series[2] : t.muted,
      });
      lines.push({
        text: nextHint(rr, k)[lang()],
        color: bal ? t.series[2] : t.muted,
      });
      card(r, tx('Atome zählen', 'Counting atoms'), lines, bal ? t.series[2] : t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Schritt für Schritt                                    */
    /* -------------------------------------------------------------- */

    function drawStepsView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = rx();
      const st = Math.max(1, Math.min(4, Math.round(p.st)));
      const narrow = W < 600;
      hits = [];
      // Reiter
      const names = [tx('1 Wortgleichung', '1 Word equation'), tx('2 Formeln', '2 Formulas'), tx('3 Atome zählen', '3 Count atoms'), tx('4 Ausgleichen', '4 Balance')];
      const tabW = (W - 24) / 4;
      names.forEach((nm, i) => {
        const x = 12 + i * tabW;
        const on = i + 1 === st;
        const done = i + 1 < st;
        g.save();
        g.fillStyle = on ? withAlpha(t.series[0]!, t.dark ? 0.4 : 0.16) : done ? withAlpha(t.series[2]!, t.dark ? 0.25 : 0.1) : withAlpha(t.muted, 0.08);
        roundRect(g, x + 2, 8, tabW - 4, 30, 8);
        g.fill();
        g.restore();
        // schmal: kurze, ganze Wörter statt abgeschnittener („Wortgle.“)
        const shortNames = [tx('1 Wörter', '1 Words'), tx('2 Formeln', '2 Formulas'), tx('3 Atome', '3 Atoms'), tx('4 Ausgleich', '4 Balance')];
        const short = narrow ? shortNames[i]! : nm;
        label(short, x + tabW / 2, 28, {
          align: 'center',
          size: 11.5,
          weight: on ? 800 : 600,
          color: on ? t.series[0] : t.text,
        });
        hits.push({
          id: `st:${i + 1}`,
          rect: { x: x + 2, y: 8, w: tabW - 4, h: 30 },
          label: nm,
        });
      });
      const species = allSpecies(r);
      const nR = r.reactants.length;
      const ones = species.map(() => 1);
      let y = 70;
      const pad = narrow ? 14 : 24;
      const maxW = W - 2 * pad;
      const big = narrow ? 17 : 22;
      if (st === 1) {
        g.font = `700 ${big}px ${t.font}`;
        g.fillStyle = t.text;
        g.textBaseline = 'alphabetic';
        y = wrapText(wordEquation(r)[lang()], pad, y, maxW, big * 1.3) + 10;
        const lines: Line[] = [
          {
            text: tx(`Edukte (Ausgangsstoffe): ${r.reactants.map((s) => s.name.de).join(', ')}`, `Reactants (starting materials): ${r.reactants.map((s) => s.name.en).join(', ')}`),
          },
          {
            text: tx(`Produkte: ${r.products.map((s) => s.name.de).join(', ')}`, `Products: ${r.products.map((s) => s.name.en).join(', ')}`),
          },
          {
            text: tx('Der Pfeil bedeutet „reagiert zu“ – er ist kein Gleichheitszeichen.', 'The arrow means “react to form” – it is not an equals sign.'),
            color: t.muted,
          },
          {
            text: `${tx('Wo?', 'Where?')} ${CONTEXT[r.id][lang()]}`,
            color: t.muted,
          },
        ];
        y = 10 + card({ x: pad, y, w: Math.min(maxW, 620), h: H - y - 12 }, tx('Schritt 1: Wortgleichung', 'Step 1: word equation'), lines, t.series[0]);
      } else if (st === 2) {
        const rowH = narrow ? 40 : 46;
        species.forEach((s, i) => {
          const yy = y + i * rowH;
          label(s.name[lang()], pad, yy, {
            size: narrow ? 13 : 15,
            color: t.text,
            weight: 700,
          });
          label('→', pad + (narrow ? 150 : 210), yy, {
            size: 16,
            color: t.muted,
          });
          formula(s.f, pad + (narrow ? 175 : 240), yy - 6, {
            size: narrow ? 17 : 20,
          });
          if (s.note) label(s.note[lang()], pad + (narrow ? 0 : 320), yy + (narrow ? 16 : 0), { size: 11.5, weight: 500 });
          if (i === nR - 1) {
            g.save();
            g.strokeStyle = withAlpha(t.muted, 0.35);
            g.beginPath();
            g.moveTo(pad, yy + rowH / 2 + 2);
            g.lineTo(W - pad, yy + rowH / 2 + 2);
            g.stroke();
            g.restore();
          }
        });
        y += species.length * rowH + 8;
        label(tx('Formelgleichung (noch ohne Koeffizienten):', 'Chemical equation (no coefficients yet):'), pad, y, { size: 12 });
        formula(formulaEquation(r, ones), pad, y + 26, {
          size: narrow ? 17 : 21,
        });
        y += 50;
        y =
          10 +
          card(
            { x: pad, y, w: Math.min(maxW, 620), h: H - y - 12 },
            tx('Merke', 'Remember'),
            [
              {
                text: tx('Elementare Gase stehen als Moleküle: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.', 'Elemental gases are written as molecules: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.'),
              },
              {
                text: tx('Metalle und Kohlenstoff: nur das Symbol (Fe, Mg, C).', 'Metals and carbon: just the symbol (Fe, Mg, C).'),
              },
              {
                text: tx('Salze: Ladungen der Ionen gleichen sich aus (Al³⁺, O²⁻ → Al₂O₃).', 'Salts: the ion charges cancel (Al³⁺, O²⁻ → Al₂O₃).'),
              },
            ],
            t.series[4],
          );
      } else if (st === 3) {
        formula(formulaEquation(r, ones), pad, y, { size: big });
        y += 26;
        const tl = tally(r, ones);
        const rowH = 26;
        const colX = [pad, pad + 110, pad + 200, pad + 290];
        label(tx('Element', 'Element'), colX[0]!, y + 16, {
          size: 12,
          color: t.text,
          weight: 700,
        });
        label(tx('links', 'left'), colX[1]!, y + 16, {
          size: 12,
          color: t.text,
          weight: 700,
        });
        label(tx('rechts', 'right'), colX[2]!, y + 16, {
          size: 12,
          color: t.text,
          weight: 700,
        });
        tl.forEach((q, i) => {
          const yy = y + 16 + (i + 1) * rowH;
          g.save();
          g.fillStyle = elColor(q.el);
          g.beginPath();
          g.arc(colX[0]! + 6, yy - 4, 6, 0, Math.PI * 2);
          g.fill();
          g.restore();
          label(q.el, colX[0]! + 18, yy, {
            size: 13,
            color: t.text,
            weight: 700,
          });
          label(String(q.left), colX[1]!, yy, { size: 13, color: t.text });
          label(String(q.right), colX[2]!, yy, { size: 13, color: t.text });
          drawMark(g, colX[3]! - 50, yy - 5, 10, q.left === q.right, t);
        });
        y += 16 + (tl.length + 1) * rowH + 14;
        const open = tl.filter((q) => q.left !== q.right).map((q) => q.el);
        y =
          10 +
          card(
            { x: pad, y, w: Math.min(maxW, 620), h: H - y - 12 },
            open.length ? tx('Noch nicht ausgeglichen', 'Not balanced yet') : tx('Schon ausgeglichen', 'Already balanced'),
            [
              {
                text: open.length
                  ? tx(
                      `Unterschiedlich: ${open.join(', ')}. Jetzt Koeffizienten davorschreiben – die Formeln bleiben, wie sie sind.`,
                      `Different: ${open.join(', ')}. Now write coefficients in front – the formulas stay as they are.`,
                    )
                  : tx('Alle Elemente stimmen schon. Alle Koeffizienten sind 1 und werden nicht geschrieben.', 'All elements already match. All coefficients are 1 and are not written.'),
              },
              {
                text: tx('Atome zählen: Koeffizient × Index (fehlt der Index, ist er 1).', 'Counting atoms: coefficient × subscript (a missing subscript means 1).'),
                color: t.muted,
              },
            ],
            open.length ? t.series[1] : t.series[2],
          );
      } else {
        const steps = balanceSteps(r);
        formula(formulaEquation(r, ones), pad, y, {
          size: narrow ? 15 : 18,
          color: t.muted,
          weight: 600,
        });
        y += 12;
        const lh = narrow ? 58 : 46;
        steps.forEach((s, i) => {
          const yy = y + 22 + i * lh;
          g.save();
          g.fillStyle = withAlpha(t.series[0]!, 0.15);
          g.beginPath();
          g.arc(pad + 10, yy - 5, 10, 0, Math.PI * 2);
          g.fill();
          g.restore();
          label(String(i + 1), pad + 10, yy, {
            align: 'center',
            size: 12,
            color: t.series[0],
            weight: 800,
          });
          g.save();
          g.font = `500 12px ${t.font}`;
          g.fillStyle = t.muted;
          g.textBaseline = 'alphabetic';
          wrapText(s.why[lang()], pad + 28, yy, Math.min(maxW - 28, 600), 14);
          g.restore();
          formula(formulaEquation(r, s.k), pad + 28, yy + (narrow ? 30 : 20), {
            size: narrow ? 14 : 15,
            color: i === steps.length - 1 ? t.series[2] : t.text,
          });
        });
        y += 22 + steps.length * lh + 6;
        if (!steps.length) {
          label(tx('Nichts zu tun: Die Gleichung ist schon ausgeglichen.', 'Nothing to do: the equation is already balanced.'), pad, y + 10, { size: 13, color: t.series[2], weight: 700 });
          y += 30;
        }
        const final = steps.length ? steps[steps.length - 1]!.k : ones;
        // Probe als Säulen rechts neben der Schrittliste (nur bei breiter Bühne)
        const probeX = pad + 640;
        if (!narrow && W - probeX - 12 >= 140) {
          const pr: Rect = {
            x: probeX,
            y: 62,
            w: W - probeX - 12,
            h: Math.min(200, H - 80),
          };
          drawCard(g, pr, t, t.series[2]);
          label(tx('Probe', 'Check'), pr.x + 12, pr.y + 18, {
            size: 12.5,
            color: t.text,
            weight: 700,
          });
          drawTallyBars(g, { x: pr.x + 10, y: pr.y + 24, w: pr.w - 20, h: pr.h - 28 }, tally(r, final), {
            theme: t,
            color: elColor,
            label: barLabel,
            leftText: tx('links', 'left'),
            rightText: tx('rechts', 'right'),
          });
        }
        if (y < H - 60) {
          y =
            10 +
            card(
              { x: pad, y, w: Math.min(maxW, 620), h: H - y - 12 },
              tx('Ergebnis', 'Result'),
              [
                {
                  text: formulaEquation(r, final),
                  bold: true,
                  color: t.series[2],
                },
                {
                  text: tx('Probe: Für jedes Element links = rechts. Indizes wurden nie verändert.', 'Check: for every element left = right. Subscripts were never changed.'),
                  color: t.muted,
                },
              ],
              t.series[2],
            );
        }
      }
      // Teilchenbild unter dem Schritt: vorher (alle 1) bzw. nachher (ausgeglichen)
      const kPic = st === 4 ? solution(r) : ones;
      const room = H - y - 10;
      if (st > 1 && room >= 90) {
        const items = species.map((s, i) => ({ f: s.f, k: kPic[i]! }));
        const bw = Math.min((W - 2 * pad - 30) / 2, 330);
        const bh = Math.min(room, 220);
        const x0 = pad;
        const lb: Rect = { x: x0, y, w: bw, h: bh };
        const rb: Rect = { x: x0 + bw + 30, y, w: bw, h: bh };
        const ok = st === 4 ? true : isBalanced(r, ones) ? true : null;
        const cap = st === 4 ? tx('ausgeglichen', 'balanced') : tx('jeder Stoff einmal', 'each substance once');
        sideBox(lb, `${tx('Edukte', 'Reactants')} · ${cap}`, ok);
        sideBox(rb, tx('Produkte', 'Products'), ok);
        arrow(lb.x + lb.w + 4, rb.x - 4, y + bh / 2);
        drawSides(lb, rb, items, nR, null, null);
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Koeffizient oder Index?                                */
    /* -------------------------------------------------------------- */

    function drawIndexView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pr = PAIRS[p.ip as PairId];
      const n = Math.max(1, Math.round(p.n));
      const wide = wideOf(W, H);
      hits = [];
      const colW = wide ? (W - 36) / 2 : W - 16;
      const A: Rect = { x: 12, y: 12, w: colW, h: wide ? H * 0.5 : H * 0.3 };
      const B: Rect = wide ? { x: 24 + colW, y: 12, w: colW, h: H * 0.5 } : { x: 8, y: A.y + A.h + 10, w: colW, h: H * 0.3 };
      const panel = (r: Rect, head: string, f: string, count: number, accent: string, note: string, shortNote = note) => {
        drawCard(g, r, t, accent);
        formula(head, r.x + 14, r.y + 28, { size: 20 });
        const box: Rect = {
          x: r.x + 10,
          y: r.y + 40,
          w: r.w - 20,
          h: r.h - 96,
        };
        const P = packSlots(box, [{ f, s: 0, k: count }], Math.min(18, box.h / 5));
        for (const s of P.slots)
          drawParticle(g, {
            f: s.f,
            x: s.x,
            y: s.y,
            rad: P.rad,
            colors: colors(),
            theme: t,
          });
        const at = atomsTimes(f, count);
        const parts = Object.entries(at).map(([el, c]) => `${c} ${el}`);
        label(`${tx('Atome', 'Atoms')}: ${parts.join(', ')}`, r.x + 14, r.y + r.h - 36, { size: 12.5, color: t.text, weight: 700 });
        g.save();
        g.font = `700 11.5px ${t.font}`;
        const noteFits = g.measureText(note).width <= r.w - 24;
        g.restore();
        label(noteFits ? note : shortNote, r.x + 14, r.y + r.h - 16, {
          size: 11.5,
          color: accent,
          weight: 700,
        });
      };
      const coefHead = `${n === 1 ? '' : `${n} `}${pr.f}`;
      panel(A, coefHead, pr.f, n, t.series[2]!, tx(`Koeffizient ${n}: ${n} ganze Teilchen ${pr.name.de}`, `Coefficient ${n}: ${n} whole particles of ${pr.name.en}`));
      panel(B, `${n === 1 ? '' : `${n} `}${pr.g}`, pr.g, n, t.series[1]!, tx(`Index geändert: ${pr.gName.de} – ein anderer Stoff!`, `Subscript changed: ${pr.gName.en} – a different substance!`), tx(`Anderer Stoff: ${pr.gName.de}!`, `Different substance: ${pr.gName.en}!`));
      const info: Rect = wide ? { x: 12, y: H * 0.5 + 22, w: colW, h: H * 0.5 - 32 } : { x: 8, y: B.y + B.h + 10, w: W - 16, h: H - B.y - B.h - 18 };
      const bottom = card(
        info,
        tx('Koeffizient oder Index?', 'Coefficient or subscript?'),
        [
          // Kernsatz zuerst: bei wenig Platz entfallen nur die Erläuterungen dahinter
          {
            text: tx(
              'Beim Ausgleichen ändert man nur Koeffizienten. Ein Index gehört zur Formel des Stoffs.',
              'When balancing you change only coefficients. A subscript belongs to the formula of the substance.',
            ),
            bold: true,
          },
          {
            text: tx(
              `${n} ${pretty(pr.f)} heißt: ${n} Teilchen ${pr.name.de}. Der Stoff bleibt derselbe.`,
              `${n} ${pretty(pr.f)} means: ${n} particles of ${pr.name.en}. The substance stays the same.`,
            ),
            swatch: t.series[2],
          },
          {
            text: tx(`${pretty(pr.g)} ist ${pr.gName.de}: ${pr.about.de}.`, `${pretty(pr.g)} is ${pr.gName.en}: ${pr.about.en}.`),
            swatch: t.series[1],
          },
          {
            text: tx(
              `Der Koeffizient gilt für das ganze Teilchen: ${n} ${pretty(pr.f)} enthält ${Object.entries(atomsTimes(pr.f, n))
                .map(([el, c]) => `${c} ${el}`)
                .join(' und ')}.`,
              `The coefficient applies to the whole particle: ${n} ${pretty(pr.f)} contains ${Object.entries(atomsTimes(pr.f, n))
                .map(([el, c]) => `${c} ${el}`)
                .join(' and ')}.`,
            ),
            color: t.muted,
          },
        ],
        t.series[4],
      );
      const trap: Rect = wide ? { x: 24 + colW, y: info.y, w: colW, h: info.h } : { x: 8, y: bottom + 8, w: W - 16, h: H - bottom - 16 };
      if (trap.h >= 80) trapCard(trap, p.ip as PairId);
    }

    /** Karte „Die Index-Falle“: richtig ausgeglichen gegen „ausgeglichen“ mit geändertem Index */
    function trapCard(r: Rect, id: PairId): void {
      const t = th();
      const tr = INDEX_TRAPS[id];
      const okRight = textBalanced(tr.right.eq, tr.right.k);
      const okWrong = textBalanced(tr.wrong.eq, tr.wrong.k);
      card(
        r,
        tx('Die Index-Falle', 'The subscript trap'),
        [
          {
            text: `${tx('Richtig', 'Right')}: ${withCoefs(tr.right.eq, tr.right.k)}`,
            swatch: t.series[2],
            bold: true,
            color: okRight ? t.series[2] : t.text,
          },
          {
            text: `${tx('Falle', 'Trap')}: ${withCoefs(tr.wrong.eq, tr.wrong.k)}`,
            swatch: t.series[1],
            bold: true,
            color: t.series[1],
          },
          {
            text: okWrong
              ? tx('Die Falle „geht auch auf“ – beschreibt aber eine andere Reaktion.', 'The trap “balances” too – but it describes a different reaction.')
              : tx('Die Falle ist nicht einmal ausgeglichen.', 'The trap is not even balanced.'),
          },
          { text: tr.meaning[lang()], color: t.muted },
        ],
        t.series[1],
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Eigene Gleichung prüfen                                */
    /* -------------------------------------------------------------- */

    const eqString = (eq: Equation): string => {
      const side = (terms: Equation['reactants']) => terms.map((tm) => `${tm.coefficient === 1 ? '' : `${tm.coefficient} `}${tm.formula.source.replace(/(\d+)/g, '_$1')}`).join(' + ');
      return `${side(eq.reactants)} ${eq.arrow} ${side(eq.products)}`;
    };

    function drawCheckView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const res = checkInput(p.gl);
      const wide = wideOf(W, H);
      hits = [];
      label(tx('Deine Gleichung', 'Your equation'), 14, 22, { size: 12 });
      if (!res.ok || !res.equation) {
        label(p.gl || '–', 14, 56, { size: 18, color: t.text, weight: 700 });
        card(
          { x: 14, y: 80, w: Math.min(W - 28, 560), h: 120 },
          tx('Kann ich nicht lesen', 'Cannot read this'),
          [
            { text: res.error?.[lang()] ?? '', color: t.series[1] },
            {
              text: tx('Beispiel: Fe + O2 -> Fe2O3 oder 2 H2 + O2 = 2 H2O', 'Example: Fe + O2 -> Fe2O3 or 2 H2 + O2 = 2 H2O'),
              color: t.muted,
            },
          ],
          t.series[1],
        );
        return;
      }
      const eq = res.equation;
      const fs = wide ? 22 : 17;
      const shown = eqString(eq);
      const w0 = formulaWidth(shown, fs);
      formula(shown, 14, 56, {
        size: w0 > W - 28 ? Math.max(12, (fs * (W - 28)) / w0) : fs,
      });
      const ok = !!res.balanced;
      label(ok ? (res.notSmallest ? tx('Ausgeglichen – aber kürzbar.', 'Balanced – but can be reduced.') : tx('Ausgeglichen.', 'Balanced.')) : tx('Nicht ausgeglichen.', 'Not balanced.'), 14, 84, {
        size: 13,
        weight: 700,
        color: ok ? (res.notSmallest ? t.series[3] : t.series[2]) : t.series[1],
      });
      const items = [...eq.reactants, ...eq.products].map((tm) => ({
        f: tm.formula.source,
        k: tm.coefficient,
      }));
      const totalAtoms = items.reduce((acc, it) => acc + it.k * Object.values(atomsOf(it.f)).reduce((x, y) => x + y, 0), 0);
      const top = 100;
      const showParticles = totalAtoms <= 90 && items.every((it) => it.k <= 12);
      if (wide) {
        const bw = W * 0.62;
        if (showParticles) {
          const boxW = (bw - 44) / 2;
          const lb: Rect = { x: 12, y: top, w: boxW, h: H - top - 12 };
          const rb: Rect = {
            x: 12 + boxW + 30,
            y: top,
            w: boxW,
            h: H - top - 12,
          };
          sideBox(lb, tx('links', 'left'), ok);
          sideBox(rb, tx('rechts', 'right'), ok);
          arrow(lb.x + lb.w + 4, rb.x - 4, top + lb.h / 2);
          drawSides(lb, rb, items, eq.reactants.length, null, null);
        }
        const x0 = showParticles ? bw + 4 : 12;
        const cw = W - x0 - 12;
        const tb: Rect = {
          x: x0,
          y: top,
          w: cw,
          h: Math.min(200, H - top - 120),
        };
        drawCard(g, tb, t, ok ? t.series[2] : t.series[1]);
        drawTallyBars(g, { x: tb.x + 12, y: tb.y + 10, w: tb.w - 24, h: tb.h - 14 }, res.tally ?? [], {
          theme: t,
          color: elColor,
          label: barLabel,
          leftText: tx('links', 'left'),
          rightText: tx('rechts', 'right'),
        });
        solutionCard({ x: x0, y: tb.y + tb.h + 8, w: cw, h: H - tb.y - tb.h - 18 }, res);
      } else {
        const tb: Rect = { x: 8, y: top, w: W - 16, h: Math.min(180, H * 0.3) };
        drawCard(g, tb, t, ok ? t.series[2] : t.series[1]);
        drawTallyBars(g, { x: tb.x + 14, y: tb.y + 10, w: tb.w - 28, h: tb.h - 14 }, res.tally ?? [], {
          theme: t,
          color: elColor,
          label: barLabel,
          leftText: tx('links', 'left'),
          rightText: tx('rechts', 'right'),
        });
        let y = tb.y + tb.h + 8;
        if (showParticles) {
          const boxW = (W - 40) / 2;
          const bh = Math.min(170, H * 0.28);
          const lb: Rect = { x: 8, y, w: boxW, h: bh };
          const rb: Rect = { x: 8 + boxW + 24, y, w: boxW, h: bh };
          sideBox(lb, tx('links', 'left'), ok);
          sideBox(rb, tx('rechts', 'right'), ok);
          arrow(lb.x + lb.w + 3, rb.x - 3, y + bh / 2);
          drawSides(lb, rb, items, eq.reactants.length, null, null);
          y += bh + 8;
        }
        solutionCard({ x: 8, y, w: W - 16, h: H - y - 8 }, res);
      }
    }

    function solutionCard(r: Rect, res: ReturnType<typeof checkInput>): void {
      const t = th();
      const lines: Line[] = [];
      for (const q of res.tally ?? [])
        lines.push({
          text: `${q.el}: ${q.left} ${tx('links', 'left')}, ${q.right} ${tx('rechts', 'right')}`,
          swatch: elColor(q.el),
          color: q.left === q.right ? t.text : t.series[1],
        });
      // typische Fehler (Gas als Einzelatom, Element nur auf einer Seite, nicht gekürzt …)
      if (res.equation)
        for (const d of diagnose(res.equation))
          lines.push({
            text: d.text[lang()],
            color: d.id === 'reduce' ? t.series[3] : t.series[1],
          });
      if (p.ls) {
        if (res.solved)
          lines.push({
            text: `${tx('Lösung', 'Solution')}: ${eqString(res.solved)}`,
            bold: true,
            color: t.series[2],
          });
        else if (res.solveError)
          lines.push({
            text: `${tx('Keine Lösung', 'No solution')}: ${res.solveError[lang()]}`,
            color: t.series[1],
          });
      } else if (!res.balanced)
        lines.push({
          text: tx('Schalte „Lösung zeigen“ ein, wenn du nicht weiterkommst.', 'Switch on “Show solution” if you get stuck.'),
          color: t.muted,
        });
      card(r, tx('Atombilanz', 'Atom balance'), lines, res.balanced ? t.series[2] : t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: EqTask = makeTask(1);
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
      hits = [];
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
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}`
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
          y = wrapText(task.solution[lang()], pad, y, maxW, (narrow ? 13 : 14) * 1.4) + 6;
          quizPicture({ x: pad, y, w: Math.min(maxW, 560), h: H - y - 40 });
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

    /** Teilchenbild nach dem Lösen: Formel mit Koeffizient oder die ausgeglichene Reaktion */
    function quizPicture(r: Rect): void {
      if (r.h < 70) return;
      const g = surface.g;
      const t = th();
      if (task.pic) {
        const box: Rect = {
          x: r.x,
          y: r.y,
          w: Math.min(r.w, 360),
          h: Math.min(r.h, 130),
        };
        sideBox(box, `${task.pic.k} ${pretty(task.pic.f)}`, null);
        const P = packSlots({ x: box.x + 8, y: box.y + 22, w: box.w - 16, h: box.h - 28 }, [{ f: task.pic.f, s: 0, k: task.pic.k }], 16);
        for (const sl of P.slots)
          drawParticle(g, {
            f: sl.f,
            x: sl.x,
            y: sl.y,
            rad: P.rad,
            colors: colors(),
            theme: t,
          });
      } else if (task.rx) {
        const rr = REACTIONS[task.rx];
        const items = allSpecies(rr).map((sp, i) => ({
          f: sp.f,
          k: rr.coef[i]!,
        }));
        const h = Math.min(r.h, 150);
        const bw = (r.w - 30) / 2;
        const lb: Rect = { x: r.x, y: r.y, w: bw, h };
        const rb: Rect = { x: r.x + bw + 30, y: r.y, w: bw, h };
        sideBox(lb, tx('Edukte', 'Reactants'), true);
        sideBox(rb, tx('Produkte', 'Products'), true);
        arrow(lb.x + lb.w + 4, rb.x - 4, r.y + h / 2);
        drawSides(lb, rb, items, rr.reactants.length, null, null);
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
    /* Tippen und Tastatur                                             */
    /* -------------------------------------------------------------- */

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'inc' || kind === 'dec') {
        const i = Number(val);
        const key = K_KEYS[i]!;
        const cur = Math.round(p[key] as number);
        const next = Math.max(1, Math.min(12, cur + (kind === 'inc' ? 1 : -1)));
        if (next !== cur) {
          anim = null;
          ctx.set({ [key]: next });
          const r = rx();
          const k = coefs();
          k[i] = next;
          ctx.announce(isBalanced(r, k) ? tx('Ausgeglichen!', 'Balanced!') : `${plain(allSpecies(r)[i]!.f)}: ${next}`);
        }
      } else if (kind === 'st') ctx.set({ st: Number(val) });
      else if (kind === 'hl') {
        hlEl = hlEl === val ? null : val;
        anim = null;
        if (hlEl) {
          const q = tally(rx(), coefs()).find((x) => x.el === hlEl);
          if (q) ctx.announce(tx(`${hlEl}: ${q.left} links, ${q.right} rechts`, `${hlEl}: ${q.left} left, ${q.right} right`));
        }
        ctx.requestRender();
      }
    };
    new TapTarget(surface, {
      hit: (x, y) => {
        const m = mode();
        if (m !== 'ausgleichen' && m !== 'schritte') return null;
        for (const h of hits) if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h.id;
        return null;
      },
      onTap: tap,
    });
    const keyTargets = () => {
      const list: KeyTarget[] = hits.map((h) => ({
        id: h.id,
        label: h.label,
        rect: h.rect,
        activate: () => tap(h.id),
      }));
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['eq', 'bal', 'teil', 'atoms', 'masse', 'step', 'idx', 'tipp', 'chk', 'sol', 'score']) show(k, null);
      if (m === 'ausgleichen') {
        const r = rx();
        const k = coefs();
        const bal = isBalanced(r, k);
        show('eq', pretty(formulaEquation(r, k)));
        show('bal', bal ? (notSmallest(k) ? tx('ja, aber kürzbar', 'yes, but reducible') : tx('ja', 'yes')) : tx('nein', 'no'));
        const pc = particleCount(r, k);
        show('teil', `${pc.left} → ${pc.right}`);
        const tl: Tally[] = tally(r, k);
        show('atoms', tl.map((q) => `${q.el} ${q.left}/${q.right}`).join(', '));
        const ms = sideMasses(r, k);
        show('masse', `${ctx.fmt.fixed(ms.left, 1)} g → ${ctx.fmt.fixed(ms.right, 1)} g`);
        show('tipp', nextHint(r, k)[lang()]);
        show('sol', pretty(formulaEquation(r, solution(r))));
      } else if (m === 'schritte') {
        show('step', `${Math.round(p.st)} / 4`);
        show('eq', pretty(formulaEquation(rx(), solution(rx()))));
      } else if (m === 'index') {
        const pr = PAIRS[p.ip as PairId];
        const n = Math.round(p.n);
        show(
          'idx',
          `${n} ${pretty(pr.f)}: ${Object.entries(atomsTimes(pr.f, n))
            .map(([el, c]) => `${c} ${el}`)
            .join(', ')}`,
        );
      } else if (m === 'pruefen') {
        const res = checkInput(p.gl);
        show('chk', !res.ok ? tx('nicht lesbar', 'not readable') : res.balanced ? tx('ausgeglichen', 'balanced') : tx('nicht ausgeglichen', 'not balanced'));
        if (res.solved) show('sol', pretty(eqString(res.solved)));
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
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
        if (changed.has('rx') && source === 'input') ctx.set({ k1: 1, k2: 1, k3: 1, k4: 1, st: 1 });
        if (changed.has('rx') || K_KEYS.some((k) => changed.has(k)) || changed.has('mode')) anim = null;
        if (changed.has('rx') || changed.has('mode')) hlEl = null;
        const m = mode();
        const key = {
          ausgleichen: 'canvasBalance',
          schritte: 'canvasSteps',
          index: 'canvasIndex',
          pruefen: 'canvasCheck',
          ueben: 'canvasQuiz',
        }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'ones') {
          anim = null;
          ctx.set({ k1: 1, k2: 1, k3: 1, k4: 1 });
          return;
        } else if (id === 'solve') {
          const s = solution(rx());
          anim = null;
          ctx.set({
            k1: s[0] ?? 1,
            k2: s[1] ?? 1,
            k3: s[2] ?? 1,
            k4: s[3] ?? 1,
          });
          return;
        } else if (id === 'play') {
          const ok = isBalanced(rx(), coefs());
          hlEl = null;
          if (prefersReducedMotion()) anim = 1;
          else {
            anim = 0;
            ctx.clock.play();
          }
          if (!ok) {
            const pm = partialMoves(rx(), coefs());
            ctx.announce(
              tx(
                `Nicht ausgeglichen: ${pm.left.length} Atome bleiben übrig, ${pm.missing.length} fehlen. Atome verschwinden nicht und entstehen nicht neu.`,
                `Not balanced: ${pm.left.length} atoms are left over, ${pm.missing.length} are missing. Atoms do not vanish or appear from nothing.`,
              ),
            );
          }
        } else if (id === 'fwd') {
          ctx.set({ st: Math.min(4, Math.round(p.st) + 1) });
          return;
        } else if (id === 'back') {
          ctx.set({ st: Math.max(1, Math.round(p.st) - 1) });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        if (mode() === 'ausgleichen' && anim !== null) {
          anim += d / PLAY_T;
          const bal = isBalanced(rx(), coefs());
          // Nicht ausgeglichen: Ergebnis länger stehen lassen
          if (anim >= 1 + (bal ? HOLD_T : 3 * HOLD_T) / PLAY_T) {
            anim = null;
            if (bal) ctx.announce(tx('Alle Atome sind wieder da – nur neu verbunden.', 'All atoms are still there – just joined differently.'));
          }
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'ausgleichen') drawBalanceView(W, H);
        else if (m === 'schritte') drawStepsView(W, H);
        else if (m === 'index') drawIndexView(W, H);
        else if (m === 'pruefen') drawCheckView(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
