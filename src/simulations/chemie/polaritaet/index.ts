import { defineSimulation, drawCard, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { drawBeaker, drawBurette, drawLabBench, elementBySymbol, liquidColor, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import type { SurfacePointer } from '../../../sim-core/surface';
import {
  atomRadius,
  drawAtomBall,
  drawBondCloud,
  drawChargeCenter,
  drawDipoleArrow,
  drawENBars,
  drawENScale,
  drawGlyph,
  drawJet,
  drawLoneLobe,
  drawPairDots,
  drawPartial,
  drawRod,
  project,
  type P2,
  type View,
} from './draw';
import {
  alignment,
  bondDipoles,
  bondInfo,
  chainStart,
  chargeCenters,
  centerGap,
  checkTask,
  dipoleSize,
  dipoleSum,
  elementName,
  en,
  EN_ELEMENTS,
  enFrac,
  extent,
  hasPolarBond,
  isDipole,
  jetDeflection,
  jetOffset,
  KIND_NAMES,
  KIND_SHORT,
  LIQUID_IDS,
  LIQUIDS,
  makeTask,
  moleculeCenter,
  MOLECULE_IDS,
  MOLECULES,
  pairPosition,
  partialCharges,
  pretty,
  rng,
  TABLE,
  tablePos,
  trendRow,
  type BondInfo,
  type Charge,
  type LiquidId,
  type Molecule,
  type MoleculeId,
  type PolTask,
  type Vec,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'bindung' | 'tabelle' | 'molekuel' | 'strahl' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Hit = { id: string; rect: Rect; label: string };

/** Startdrehung des Molekülmodells */
const YAW0 = 0.35;
const PITCH0 = 0.18;
/** Pixel je Zentimeter im Strahlversuch */
const PX_CM = 15;

/** Kovalenzradius (pm) aus der Elementtabelle des Kerns, für die Kugelgröße */
const radiusPm = (s: string): number => elementBySymbol(s)?.radius ?? 100;

export default defineSimulation({
  id: 'polaritaet',
  animated: true,
  animatedIf: (v) => v.mode === 'bindung' || v.mode === 'molekuel' || v.mode === 'strahl',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Foto (Runde 19): Kunststoffstab im Strahlversuch; Ladungszeichen bleiben gezeichnet
  images: {
    stab: 'pvc-stab.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bindung', label: L('Bindung', 'Bond') },
        { value: 'tabelle', label: L('EN-Tabelle', 'EN table') },
        { value: 'molekuel', label: L('Molekül', 'Molecule') },
        { value: 'strahl', label: L('Strahl', 'Jet') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bindung',
    },
    {
      key: 'a',
      type: 'choice',
      label: L('Atom A', 'Atom A'),
      options: EN_ELEMENTS.map((s) => ({ value: s, label: L(`${s} · ${elementName(s).de}`, `${s} · ${elementName(s).en}`) })),
      default: 'H',
      visibleIf: (v) => v.mode === 'bindung' || v.mode === 'tabelle',
    },
    {
      key: 'b',
      type: 'choice',
      label: L('Atom B', 'Atom B'),
      options: EN_ELEMENTS.map((s) => ({ value: s, label: L(`${s} · ${elementName(s).de}`, `${s} · ${elementName(s).en}`) })),
      default: 'Cl',
      visibleIf: (v) => v.mode === 'bindung' || v.mode === 'tabelle',
    },
    { key: 'ew', type: 'boolean', label: L('Elektronenwolke zeigen', 'Show electron cloud'), default: true, visibleIf: (v) => v.mode === 'bindung' },
    {
      key: 'mol',
      type: 'choice',
      label: L('Molekül', 'Molecule'),
      options: MOLECULE_IDS.map((id) => ({ value: id, label: L(`${pretty(MOLECULES[id].f)} · ${MOLECULES[id].name.de}`, `${pretty(MOLECULES[id].f)} · ${MOLECULES[id].name.en}`) })),
      default: 'h2o',
      visibleIf: (v) => v.mode === 'molekuel',
    },
    {
      key: 'tl',
      type: 'boolean',
      label: L('Teilladungen δ+ und δ− zeigen', 'Show partial charges δ+ and δ−'),
      default: true,
      visibleIf: (v) => v.mode === 'bindung' || v.mode === 'molekuel' || v.mode === 'strahl',
    },
    { key: 'pf', type: 'boolean', label: L('Bindungsdipole als Pfeile', 'Bond dipoles as arrows'), default: true, visibleIf: (v) => v.mode === 'molekuel' },
    {
      key: 'ls',
      type: 'boolean',
      label: L('Ladungsschwerpunkte zeigen', 'Show centres of charge'),
      default: false,
      help: L(
        'Mittelpunkt aller positiven und aller negativen Teilladungen. Fallen sie zusammen, ist das Molekül kein Dipol.',
        'Centre of all positive and of all negative partial charges. If they coincide, the molecule is not a dipole.',
      ),
      visibleIf: (v) => v.mode === 'molekuel',
    },
    { key: 'lp', type: 'boolean', label: L('Freie Elektronenpaare zeigen', 'Show lone pairs'), default: true, visibleIf: (v) => v.mode === 'molekuel' },
    {
      key: 'fl',
      type: 'choice',
      label: L('Flüssigkeit', 'Liquid'),
      options: LIQUID_IDS.map((id) => ({ value: id, label: LIQUIDS[id].name })),
      default: 'wasser',
      visibleIf: (v) => v.mode === 'strahl',
    },
    {
      key: 'lad',
      type: 'choice',
      label: L('Ladung des Stabs', 'Charge of the rod'),
      options: [
        { value: 'minus', label: L('negativ (Kunststoff)', 'negative (plastic)') },
        { value: 'plus', label: L('positiv (Glas)', 'positive (glass)') },
        { value: 'aus', label: L('ungeladen', 'uncharged') },
      ],
      default: 'minus',
      visibleIf: (v) => v.mode === 'strahl',
    },
    { key: 'ab', type: 'number', label: L('Abstand Stab – Strahl', 'Distance rod – jet'), unit: 'cm', min: 2, max: 8, step: 1, default: 3, visibleIf: (v) => v.mode === 'strahl' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'swap', label: L('A und B tauschen', 'Swap A and B'), visibleIf: (v) => v.mode === 'bindung' || v.mode === 'tabelle' },
    { id: 'add', label: L('Pfeile addieren', 'Add the arrows'), primary: true, visibleIf: (v) => v.mode === 'molekuel' },
    { id: 'view', label: L('Ansicht zurückdrehen', 'Reset rotation'), visibleIf: (v) => v.mode === 'molekuel' },
    { id: 'charge', label: L('Ladung umschalten', 'Switch charge'), primary: true, visibleIf: (v) => v.mode === 'strahl' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'bindung'
      ? L('Wähle zwei Atome. Das elektronegativere zieht das bindende Elektronenpaar zu sich.', 'Choose two atoms. The more electronegative one pulls the bonding pair towards itself.')
      : v.mode === 'tabelle'
        ? L('Tippe nacheinander auf zwei Elemente: erst A, dann B.', 'Tap two elements one after the other: first A, then B.')
        : v.mode === 'molekuel'
          ? L('Ziehe am Modell, um es zu drehen. „Pfeile addieren“ hängt die Bindungsdipole aneinander.', 'Drag the model to rotate it. “Add the arrows” chains the bond dipoles together.')
          : v.mode === 'strahl'
            ? L('Abspielen: Die Flüssigkeit läuft. Schalte die Ladung des Stabs um.', 'Play: the liquid runs. Switch the charge of the rod.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'ena', label: L('EN von A', 'EN of A') },
    { key: 'enb', label: L('EN von B', 'EN of B') },
    { key: 'den', label: L('ΔEN', 'ΔEN') },
    { key: 'art', label: L('Bindungsart', 'Type of bond') },
    { key: 'ion', label: L('Ionencharakter (Näherung)', 'Ionic character (estimate)') },
    { key: 'sum', label: L('Summe der Bindungsdipole', 'Sum of bond dipoles') },
    { key: 'dip', label: L('Dipolmolekül?', 'Dipole molecule?') },
    { key: 'mess', label: L('Dipolmoment gemessen', 'Dipole moment measured') },
    { key: 'abl', label: L('Ablenkung', 'Deflection') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'hh', label: L('H–H: unpolar', 'H–H: nonpolar'), values: { mode: 'bindung', a: 'H', b: 'H', ew: true, tl: true } },
    { id: 'hcl', label: L('H–Cl: polar', 'H–Cl: polar'), values: { mode: 'bindung', a: 'H', b: 'Cl', ew: true, tl: true } },
    { id: 'nacl', label: L('Na–Cl: Ionenbindung', 'Na–Cl: ionic bond'), values: { mode: 'bindung', a: 'Na', b: 'Cl', ew: true, tl: true } },
    { id: 'ch', label: L('C–H: fast unpolar', 'C–H: almost nonpolar'), values: { mode: 'bindung', a: 'C', b: 'H', ew: true, tl: true } },
    { id: 'hf', label: L('H–F: Grenzfall', 'H–F: borderline case'), values: { mode: 'bindung', a: 'H', b: 'F', ew: true, tl: true } },
    { id: 'tabelle', label: L('EN-Tabelle: Trends', 'EN table: trends'), values: { mode: 'tabelle', a: 'Li', b: 'F' } },
    { id: 'wasser', label: L('Wasser: Dipolmolekül', 'Water: dipole molecule'), values: { mode: 'molekuel', mol: 'h2o', tl: true, pf: true, lp: true, ls: false } },
    { id: 'co2', label: L('CO₂: polare Bindungen, unpolar', 'CO₂: polar bonds, nonpolar'), values: { mode: 'molekuel', mol: 'co2', tl: true, pf: true, ls: false } },
    { id: 'ccl4', label: L('CCl₄: Dipole heben sich auf', 'CCl₄: dipoles cancel'), values: { mode: 'molekuel', mol: 'ccl4', tl: true, pf: true, ls: true } },
    { id: 'chcl3', label: L('CHCl₃: Dipol bleibt', 'CHCl₃: a dipole remains'), values: { mode: 'molekuel', mol: 'chcl3', tl: true, pf: true, ls: true } },
    { id: 'strahlminus', label: L('Wasserstrahl, Stab negativ', 'Water jet, rod negative'), values: { mode: 'strahl', fl: 'wasser', lad: 'minus', ab: 3, tl: true } },
    { id: 'strahlplus', label: L('Wasserstrahl, Stab positiv', 'Water jet, rod positive'), values: { mode: 'strahl', fl: 'wasser', lad: 'plus', ab: 3, tl: true } },
    { id: 'heptan', label: L('Heptan wird nicht abgelenkt', 'Heptane is not deflected'), values: { mode: 'strahl', fl: 'heptan', lad: 'minus', ab: 3, tl: true } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Elektronegativität und Polarität',
      canvasBond: 'Zwei Atome mit bindendem Elektronenpaar, Elektronegativität, ΔEN-Skala und Bindungsart',
      canvasTable: 'Ausschnitt des Periodensystems mit Elektronegativitäten als Farbkarte',
      canvasMol: 'Molekülmodell mit Bindungsdipolen als Pfeile und ihrer Summe',
      canvasJet: 'Versuch: Flüssigkeitsstrahl an einem geladenen Stab, dazu eine Lupe mit den Molekülen',
      canvasQuiz: 'Übungsaufgabe zu Elektronegativität und Polarität',
    },
    en: {
      canvas: 'Electronegativity and polarity',
      canvasBond: 'Two atoms with a bonding pair, electronegativity, ΔEN scale and type of bond',
      canvasTable: 'Part of the periodic table with electronegativities as a colour map',
      canvasMol: 'Molecular model with bond dipoles as arrows and their sum',
      canvasJet: 'Experiment: liquid jet next to a charged rod, with a magnifier showing the molecules',
      canvasQuiz: 'Practice task on electronegativity and polarity',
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
    const mol = (): Molecule => MOLECULES[p.mol as MoleculeId];
    const liquid = () => LIQUIDS[p.fl as LiquidId];
    const charge = () => p.lad as Charge;
    const fmt2 = (x: number) => ctx.fmt.fixed(x, 2);
    const fmtAxis = (x: number) => (Number.isInteger(x) ? ctx.fmt.fixed(x, 0) : ctx.fmt.fixed(x, 1));
    /** Farben für δ+, δ−, Wolke, Pfeile */
    const plusCol = () => th().series[1]!;
    const minusCol = () => th().series[0]!;
    const cloudCol = () => th().series[4]!;
    const arrowCol = () => th().series[3]!;
    const sumCol = () => th().series[2]!;
    const kindColors = (): [string, string, string] => [th().series[2]!, th().series[3]!, th().series[1]!];

    let hits: Hit[] = [];
    let dragAreas: Rect[] = [];
    let time = 0;
    let yaw = YAW0;
    let pitch = PITCH0;
    /** angezeigte Lage des Elektronenpaars (gleitet zum Ziel) */
    let shown = 0.5;
    /** Fortschritt der Pfeil-Addition 0 … 1 (−1 = aus) */
    let addT = -1;
    /** Tabelle: nächster Tipp setzt A oder B */
    let pickB = false;
    /** Strahl: aktuelle Auslenkung (gleitet) */
    let jetNow = 0;
    /** Lupe: Ausrichtung (gleitet) */
    let alignNow = 0;
    const jiggle = Array.from({ length: 14 }, (_, i) => {
      const r = rng(i * 31 + 7);
      return { x: r(), y: r(), a: r() * Math.PI * 2, f: 0.6 + r() };
    });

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

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    function formula(t: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): number {
      return subText(surface.g, idx(t), x, y, { size: o.size ?? 14, family: th().font, color: o.color ?? th().text, align: o.align ?? 'left', weight: o.weight ?? 700 });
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
      for (const word of text.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next.replace(/_/g, '')).width > maxW && line) {
          out.push(line);
          line = word;
        } else line = next;
      }
      if (line) out.push(line);
      g.restore();
      return out;
    }

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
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
          g.beginPath();
          g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
          g.fill();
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

    /** Hintergrundfläche für ein Bild */
    function panel(r: Rect): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.fill();
      g.restore();
    }

    /** Text der Bindungsart mit Farbe */
    const kindColor = (k: BondInfo['kind']) => (k === 'unpolar' ? kindColors()[0] : k === 'polar' ? kindColors()[1] : kindColors()[2]);

    /* -------------------------------------------------------------- */
    /* Bindung: zwei Atome                                             */
    /* -------------------------------------------------------------- */

    /**
     * Zwei Atome mit Elektronenwolke und Elektronenpaar. `t` ist die gezeigte Lage
     * des Paars (0 = A, 1 = B).
     */
    function drawBondPair(r: Rect, info: BondInfo, t: number, o: { cloud: boolean; partials: boolean; small?: boolean }): void {
      const g = surface.g;
      const th0 = th();
      const elA = elementName(info.a);
      const elB = elementName(info.b);
      const radA = radiusPm(info.a);
      const radB = radiusPm(info.b);
      const u = Math.min(r.w / 4.6, r.h / 2.4);
      const rA = atomRadius(radA, u);
      const rB = atomRadius(radB, u);
      const ionic = info.kind === 'ionic';
      // Ionen rücken etwas auseinander; die Größe ändert sich (Kation kleiner, Anion größer)
      const sep = ionic ? Math.min(1, Math.max(0, (t - 0.5) * 2 * (info.enB > info.enA ? 1 : -1))) : 0;
      const cy = r.y + r.h * 0.52;
      const gap = Math.max(rA + rB + (o.small ? 14 : 26), u * 2.1) + sep * 18;
      const ax = r.x + r.w / 2 - gap / 2;
      const bx = r.x + r.w / 2 + gap / 2;
      const scaleA = ionic ? 1 + sep * (info.enA > info.enB ? 0.25 : -0.3) : 1;
      const scaleB = ionic ? 1 + sep * (info.enB > info.enA ? 0.25 : -0.3) : 1;
      // Bindungsstrich (nur kovalent)
      if (!ionic) {
        g.save();
        g.strokeStyle = withAlpha(th0.text, 0.25);
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(ax, cy);
        g.lineTo(bx, cy);
        g.stroke();
        g.restore();
      }
      // Wolke
      if (o.cloud) drawBondCloud(g, ax, cy, bx, cy, ionic ? (info.enB > info.enA ? 0.92 : 0.08) : t, cloudCol(), Math.max(rA, rB) * 0.95);
      drawAtomBall(g, ax, cy, rA * scaleA, info.a, { colors: colors(), theme: th0, font: th0.font, shadow: true });
      drawAtomBall(g, bx, cy, rB * scaleB, info.b, { colors: colors(), theme: th0, font: th0.font, shadow: true });
      // Elektronenpaar
      if (!ionic || sep < 0.98) drawPairDots(g, ax, cy, bx, cy, t, withAlpha(th0.text, 0.85), o.small ? 2.8 : 3.6);
      else {
        // Elektron ganz beim Anion: zwei Punkte außen an der Kugel
        const nx = info.enB > info.enA ? bx : ax;
        const nr = (info.enB > info.enA ? rB * scaleB : rA * scaleA) + 6;
        drawPairDots(g, nx - nr, cy - 1, nx - nr + 1, cy - 1, 0, withAlpha(th0.text, 0.85), o.small ? 2.8 : 3.6);
      }
      // Teilladungen
      if (o.partials && info.negative !== -1 && info.kind !== 'unpolar') {
        const yy = cy - Math.max(rA * scaleA, rB * scaleB) - 18;
        const negA = info.negative === 0;
        const opts = { theme: th0, font: th0.font, plus: plusCol(), minus: minusCol(), full: ionic && sep > 0.6, size: o.small ? 12 : 15 };
        drawPartial(g, ax, yy, negA ? -1 : 1, opts);
        drawPartial(g, bx, yy, negA ? 1 : -1, opts);
      }
      if (!o.small) {
        // Namen und EN unter den Atomen
        const yy = cy + Math.max(rA * scaleA, rB * scaleB) + 22;
        for (const [x, s, nm] of [
          [ax, info.a, elA],
          [bx, info.b, elB],
        ] as const) {
          label(nm[lang()], x, yy, { align: 'center', size: 12, color: th0.text, weight: 600 });
          label(`EN ${fmt2(en(s) ?? 0)}`, x, yy + 16, { align: 'center', size: 12, color: th0.muted, weight: 700 });
        }
      }
    }

    function drawBondView(W: number, H: number): void {
      const t = th();
      const info = bondInfo(p.a, p.b);
      const wide = W >= 600;
      hits = [];
      dragAreas = [];
      const leftW = wide ? W * 0.6 : W - 16;
      const atomsR: Rect = { x: 8, y: 8, w: leftW, h: wide ? H - 110 : H * 0.36 };
      panel(atomsR);
      const title = `${info.a}–${info.b}`;
      label(title, atomsR.x + 14, atomsR.y + 26, { size: 18, color: t.text, weight: 800 });
      label(KIND_NAMES[info.kind][lang()], atomsR.x + 14, atomsR.y + 44, { size: 12.5, color: kindColor(info.kind), weight: 700 });
      // schmal: Atome etwas höher, damit „… zieht stärker“ nicht auf den EN-Werten liegt
      const pullRoom = atomsR.w < 420 ? 26 : 0;
      drawBondPair({ x: atomsR.x, y: atomsR.y + 30, w: atomsR.w, h: atomsR.h - 40 - pullRoom }, info, shown, { cloud: !!p.ew, partials: !!p.tl });
      // Tauziehen-Pfeil: wer zieht?
      if (info.negative !== -1) {
        const toB = info.negative === 1;
        const y = atomsR.y + atomsR.h - 16;
        const cx = atomsR.x + atomsR.w / 2;
        const len = Math.min(atomsR.w * 0.32, 30 + info.d * 50);
        const g = surface.g;
        g.save();
        g.strokeStyle = withAlpha(cloudCol(), 0.8);
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(cx - (toB ? len / 2 : -len / 2), y);
        g.lineTo(cx + (toB ? len / 2 : -len / 2), y);
        g.stroke();
        g.restore();
        const hx = cx + (toB ? len / 2 : -len / 2);
        drawHead(hx, y, toB ? 0 : Math.PI, cloudCol());
        label(tx(`${toB ? info.b : info.a} zieht stärker`, `${toB ? info.b : info.a} pulls harder`), cx, y - 8, { align: 'center', size: 11.5, color: t.muted, weight: 600 });
      } else
        label(tx('Gleich starkes Ziehen: Paar genau in der Mitte', 'Equal pull: pair exactly in the middle'), atomsR.x + atomsR.w / 2, atomsR.y + atomsR.h - 10, {
          align: 'center',
          size: 11.5,
          color: t.muted,
        });
      // ΔEN-Skala
      const scaleR: Rect = wide ? { x: 22, y: H - 92, w: leftW - 28, h: 70 } : { x: 22, y: atomsR.y + atomsR.h + 14, w: W - 44, h: 60 };
      label(tx('ΔEN-Skala (Faustregel)', 'ΔEN scale (rule of thumb)'), scaleR.x - 8, scaleR.y - 2, { size: 12, color: t.text, weight: 700 });
      drawENScale(surface.g, { x: scaleR.x, y: scaleR.y + 12, w: scaleR.w, h: scaleR.h }, info.d, {
        theme: t,
        font: t.font,
        colors: kindColors(),
        labels: [KIND_SHORT.unpolar[lang()], KIND_SHORT.polar[lang()], KIND_SHORT.ionic[lang()]],
        fmt: fmtAxis,
      });
      // rechte Spalte: EN-Balken und Karte
      const colX = wide ? leftW + 18 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      let y = wide ? 8 : scaleR.y + scaleR.h + 22;
      const barsH = wide ? 130 : 0;
      if (wide) {
        drawCard(surface.g, { x: colX, y, w: colW, h: barsH }, t, t.series[4]);
        label(tx('Elektronegativität', 'Electronegativity'), colX + 12, y + 22, { size: 13, color: t.text, weight: 700 });
        drawENBars(
          surface.g,
          { x: colX + 12, y: y + 24, w: colW - 24, h: barsH - 30 },
          [
            { el: info.a, en: info.enA, color: info.negative === 0 ? minusCol() : info.negative === 1 ? plusCol() : t.muted },
            { el: info.b, en: info.enB, color: info.negative === 1 ? minusCol() : info.negative === 0 ? plusCol() : t.muted },
          ],
          { theme: t, font: t.font, fmt: fmt2 },
        );
        y += barsH + 10;
      }
      const lines: Line[] = [
        { text: `ΔEN = |${fmt2(info.enA)} − ${fmt2(info.enB)}| = ${fmt2(info.d)}`, bold: true },
        { text: `${tx('Faustregel', 'Rule of thumb')}: ${KIND_SHORT[info.rule][lang()]}`, swatch: kindColor(info.rule) },
        {
          text: tx(`Ionencharakter etwa ${ctx.fmt.fixed(info.ionicity * 100, 0)} % (Näherung nach Pauling)`, `Ionic character about ${ctx.fmt.fixed(info.ionicity * 100, 0)} % (Pauling's estimate)`),
          color: t.muted,
        },
      ];
      if (info.negative !== -1 && info.kind !== 'ionic') {
        const neg = info.negative === 0 ? info.a : info.b;
        const pos = info.negative === 0 ? info.b : info.a;
        lines.push({ text: tx(`δ− am ${neg}-Atom, δ+ am ${pos}-Atom`, `δ− on the ${neg} atom, δ+ on the ${pos} atom`) });
      }
      if (info.kind === 'ionic') {
        const an = info.enA > info.enB ? info.a : info.b;
        const cat = an === info.a ? info.b : info.a;
        lines.push({ text: tx(`Das Elektron wechselt ganz: ${cat}-Kation und ${an}-Anion`, `The electron moves completely: ${cat} cation and ${an} anion`) });
      }
      if (info.note) lines.push({ text: info.note[lang()], color: t.muted });
      card({ x: colX, y, w: colW, h: H - y - 8 }, KIND_NAMES[info.kind][lang()], lines, kindColor(info.kind));
    }

    function drawHead(x: number, y: number, ang: number, col: string): void {
      const g = surface.g;
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-9, -5);
      g.lineTo(-9, 5);
      g.closePath();
      g.fill();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* EN-Tabelle                                                      */
    /* -------------------------------------------------------------- */

    function drawTableView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      dragAreas = [];
      const tableW = wide ? W * 0.62 : W - 16;
      const top = 44;
      const left = 34;
      const cols = 8;
      const rows = TABLE.length;
      const cw = (tableW - left - 8) / cols;
      const chH = wide ? (H - top - 56) / rows : Math.min(52, (H * 0.5 - top) / rows);
      const lowCol = mixColor(t.series[5]!, t.bg, t.dark ? 0.75 : 0.85);
      const highCol = t.series[4]!;
      label(tx('Elektronegativität nach Pauling', 'Electronegativity (Pauling)'), 8, 22, { size: 14, color: t.text, weight: 700 });
      // Trendpfeile
      const arrowY = top - 8;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(left + 6, arrowY);
      g.lineTo(left + cols * cw - 10, arrowY);
      g.stroke();
      g.beginPath();
      g.moveTo(16, top + rows * chH - 6);
      g.lineTo(16, top + 8);
      g.stroke();
      g.restore();
      drawHead(left + cols * cw - 4, arrowY, 0, withAlpha(t.text, 0.5));
      drawHead(16, top + 2, -Math.PI / 2, withAlpha(t.text, 0.5));
      // rechts am Pfeil, damit es nicht in den Titel läuft
      label(tx('EN steigt', 'EN increases'), left + cols * cw - 14, arrowY - 5, { align: 'right', size: 11.5, color: t.muted, weight: 600 });
      g.save();
      g.translate(11, top + (rows * chH) / 2);
      g.rotate(-Math.PI / 2);
      label(tx('EN steigt', 'EN increases'), 0, 0, { align: 'center', size: 11.5, color: t.muted, weight: 600 });
      g.restore();
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const s = TABLE[r]![c];
          if (!s) continue;
          const x = left + c * cw;
          const y = top + r * chH;
          const f = enFrac(s);
          const fill = f === null ? withAlpha(t.muted, 0.12) : mixColor(lowCol, highCol, f);
          g.save();
          g.fillStyle = fill;
          roundRect(g, x + 1.5, y + 1.5, cw - 3, chH - 3, 5);
          g.fill();
          const sel = s === p.a ? 'A' : s === p.b ? 'B' : null;
          if (sel) {
            g.strokeStyle = sel === 'A' ? t.series[0]! : t.series[1]!;
            g.lineWidth = 3;
            g.stroke();
          }
          g.restore();
          const txtCol = f !== null && f > 0.55 ? (t.dark ? t.text : '#ffffff') : t.text;
          label(s, x + cw / 2, y + chH * 0.46, { align: 'center', size: Math.min(15, chH * 0.36), color: txtCol, weight: 800 });
          const e = en(s);
          label(e === null ? '–' : fmt2(e), x + cw / 2, y + chH * 0.82, { align: 'center', size: Math.max(11, Math.min(12, chH * 0.27)), color: txtCol, weight: 500 });
          // kleine Zellen: Markierung klein in die Ecke, damit sie das Symbol nicht überdeckt
          if (sel) label(sel, x + cw - (cw < 36 ? 4 : 8), y + (cw < 36 ? 8 : 13), { align: 'right', size: cw < 36 ? 9.5 : 11, color: txtCol, weight: 800 });
          if (e !== null) hits.push({ id: `el:${s}`, rect: { x, y, w: cw, h: chH }, label: `${elementName(s)[lang()]}, EN ${fmt2(e)}` });
        }
      // Legende
      const legY = top + rows * chH + 12;
      const legW = Math.min(220, tableW - left - 20);
      const grad = g.createLinearGradient(left, 0, left + legW, 0);
      grad.addColorStop(0, lowCol);
      grad.addColorStop(1, highCol);
      g.save();
      g.fillStyle = grad;
      roundRect(g, left, legY, legW, 10, 5);
      g.fill();
      g.restore();
      label(fmt2(0.79), left, legY + 24, { size: 11 });
      label(fmt2(3.98), left + legW, legY + 24, { size: 11, align: 'right' });
      // rechts neben dem Farbbalken, sonst mittig darunter zwischen den Zahlen
      const grey = tx('grau: Edelgas ohne Wert', 'grey: noble gas, no value');
      g.font = `600 11px ${t.font}`;
      if (left + legW + 12 + g.measureText(grey).width <= tableW - 4) label(grey, left + legW + 12, legY + 10, { size: 11 });
      else label(grey, left + legW / 2, legY + 24, { size: 11, align: 'center' });
      // rechte Spalte / unten: gewählte Bindung und Trend
      const info = bondInfo(p.a, p.b);
      const colX = wide ? tableW + 10 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      let y = wide ? 8 : legY + 34;
      const pairH = wide ? 150 : 110;
      drawCard(g, { x: colX, y, w: colW, h: pairH }, t, kindColor(info.kind));
      label(`${info.a}–${info.b} · ΔEN ${fmt2(info.d)}`, colX + 12, y + 22, { size: 13, color: t.text, weight: 700 });
      label(KIND_SHORT[info.kind][lang()], colX + colW - 12, y + 22, { size: 12, align: 'right', color: kindColor(info.kind), weight: 700 });
      drawBondPair({ x: colX, y: y + 26, w: colW, h: pairH - 30 }, info, pairPosition(info), { cloud: true, partials: true, small: true });
      y += pairH + 8;
      label(pickB ? tx('Nächster Tipp setzt B', 'Next tap sets B') : tx('Nächster Tipp setzt A', 'Next tap sets A'), colX + 4, y + 12, {
        size: 12,
        color: pickB ? t.series[1] : t.series[0],
        weight: 700,
      });
      y += 22;
      const pos = tablePos(p.a);
      if (pos && H - y > 90) {
        const trend = trendRow('period', pos.row);
        drawCard(g, { x: colX, y, w: colW, h: Math.min(150, H - y - 8) }, t, t.series[5]);
        label(tx(`Periode ${pos.row + 1}: EN steigt nach rechts`, `Period ${pos.row + 1}: EN rises to the right`), colX + 12, y + 20, { size: 12.5, color: t.text, weight: 700 });
        drawENBars(
          g,
          { x: colX + 10, y: y + 22, w: colW - 20, h: Math.min(150, H - y - 8) - 26 },
          trend.map((x) => ({ el: x.s, en: x.en, color: x.s === p.a ? t.series[0]! : x.s === p.b ? t.series[1]! : withAlpha(t.series[4]!, 0.7) })),
          { theme: t, font: t.font, fmt: (v) => ctx.fmt.fixed(v, 1) },
        );
      }
    }

    /* -------------------------------------------------------------- */
    /* Molekül                                                         */
    /* -------------------------------------------------------------- */

    const view = (cx: number, cy: number, u: number): View => ({ cx, cy, u, yaw, pitch });

    function drawMoleculeModel(m: Molecule, cx: number, cy: number, u: number, o: { arrows: boolean; partials: boolean; lone: boolean; centers: boolean; add: number; small?: boolean }): void {
      const g = surface.g;
      const t = th();
      const v = view(cx, cy, u);
      const P = m.atoms.map((a) => project(a.pos, v));
      const charges = partialCharges(m);
      // Bindungen hinten zuerst
      const order = m.bonds.map((b, i) => ({ b, i, z: Math.min(P[b[0]]!.z, P[b[1]]!.z) })).sort((x, y) => x.z - y.z);
      const atomsOrder = P.map((pp, i) => ({ pp, i })).sort((x, y) => x.pp.z - y.pp.z);
      // freie Elektronenpaare am Zentralatom (hinter dem Atom)
      if (o.lone && m.lone.length) {
        for (const d of m.lone) {
          const tip = project(d, { ...v, cx: 0, cy: 0 });
          drawLoneLobe(g, P[0]!.x, P[0]!.y, tip.x / u, tip.y / u, u * 0.55, cloudCol());
        }
      }
      for (const { b } of order) {
        const A = P[b[0]]!;
        const B = P[b[1]]!;
        const n = b[2] ?? 1;
        const ang = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2;
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.lineWidth = n > 1 ? 3.5 : 6;
        for (let k = 0; k < n; k++) {
          const off = n > 1 ? (k - (n - 1) / 2) * 7 : 0;
          g.beginPath();
          g.moveTo(A.x + Math.cos(ang) * off, A.y + Math.sin(ang) * off);
          g.lineTo(B.x + Math.cos(ang) * off, B.y + Math.sin(ang) * off);
          g.stroke();
        }
        g.restore();
      }
      for (const { pp, i } of atomsOrder) {
        const a = m.atoms[i]!;
        const r = atomRadius(radiusPm(a.el), u) * (1 / (1 - pp.z * 0.1)) * (o.small ? 0.9 : 1);
        drawAtomBall(g, pp.x, pp.y, r, a.el, { colors: colors(), theme: t, font: t.font, shadow: i === 0 });
        if (o.partials && Math.abs(charges[i]!) > 0.02) {
          const sign: 1 | -1 = charges[i]! > 0 ? 1 : -1;
          const dir = i === 0 && m.atoms.length > 2 ? { x: 0.9, y: -0.9 } : unit2(pp.x - cx, pp.y - cy);
          drawPartial(g, pp.x + dir.x * (r + 12), pp.y + dir.y * (r + 12) - 2, sign, { theme: t, font: t.font, plus: plusCol(), minus: minusCol(), size: o.small ? 11 : 13 });
        }
      }
      // Bindungsdipole
      const ds = bondDipoles(m);
      const k = Math.max(0, Math.min(1, o.add));
      if (o.arrows) {
        ds.forEach((d, i) => {
          const from = m.atoms[d.from]!.pos;
          const to = m.atoms[d.to]!.pos;
          // Ausgangslage: neben der Bindung, mittig
          const mid: Vec = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
          const half: Vec = [d.v[0] / 2, d.v[1] / 2, d.v[2] / 2];
          const s0: Vec = [mid[0] - half[0], mid[1] - half[1], mid[2] - half[2]];
          // Ziel: Kopf an Fuß ab der Mitte
          const s1 = chainStart(m, i);
          const stag = Math.max(0, Math.min(1, k * ds.length - i * 0.6));
          const e = stag * stag * (3 - 2 * stag);
          const start: Vec = [s0[0] + (s1[0] - s0[0]) * e, s0[1] + (s1[1] - s0[1]) * e, s0[2] + (s1[2] - s0[2]) * e];
          const end: Vec = [start[0] + d.v[0], start[1] + d.v[1], start[2] + d.v[2]];
          const A = project(start, v);
          const B = project(end, v);
          // seitlich versetzt, solange die Pfeile noch an der Bindung liegen
          const nrm = unit2(-(B.y - A.y), B.x - A.x);
          const off = (1 - e) * (o.small ? 10 : 15);
          drawDipoleArrow(g, A.x + nrm.x * off, A.y + nrm.y * off, B.x + nrm.x * off, B.y + nrm.y * off, withAlpha(arrowCol(), 0.95), o.small ? 2.2 : 3);
        });
      }
      // Summe
      if (k >= 1 || (!o.arrows && o.add >= 0)) {
        const S = dipoleSum(m);
        const c = moleculeCenter(m);
        const A = project(c, v);
        const B = project([c[0] + S[0], c[1] + S[1], c[2] + S[2]], v);
        if (isDipole(m)) drawDipoleArrow(g, A.x, A.y, B.x, B.y, sumCol(), o.small ? 3.5 : 5);
        else {
          g.save();
          g.strokeStyle = sumCol();
          g.lineWidth = 3;
          g.beginPath();
          g.arc(A.x, A.y, 9, 0, Math.PI * 2);
          g.stroke();
          g.restore();
          label(tx('Summe = 0', 'sum = 0'), A.x - 16, A.y - 16, { size: 12.5, color: sumCol(), weight: 800, align: 'right' });
        }
      }
      // Ladungsschwerpunkte
      if (o.centers) {
        const cc = chargeCenters(m);
        if (cc) {
          const Pp = project(cc.plus, v);
          const Pm = project(cc.minus, v);
          const same = Math.hypot(Pp.x - Pm.x, Pp.y - Pm.y) < 4;
          drawChargeCenter(g, Pp.x + (same ? -7 : 0), Pp.y, 1, plusCol(), t.font);
          drawChargeCenter(g, Pm.x + (same ? 7 : 0), Pm.y, -1, minusCol(), t.font);
        }
      }
    }

    const unit2 = (x: number, y: number) => {
      const n = Math.hypot(x, y) || 1;
      return { x: x / n, y: y / n };
    };

    function drawMoleculeView(W: number, H: number): void {
      const t = th();
      const m = mol();
      const wide = W >= 600;
      hits = [];
      const boxW = wide ? W * 0.6 : W - 16;
      const boxH = wide ? H - 16 : H * 0.55;
      const box: Rect = { x: 8, y: 8, w: boxW, h: boxH };
      dragAreas = [box];
      panel(box);
      formula(m.f, box.x + 14, box.y + 28, { size: 20 });
      label(m.name[lang()], box.x + 14, box.y + 46, { size: 12, color: t.muted });
      const u = (Math.min(box.w, box.h) / (2 * extent(m))) * 0.85;
      drawMoleculeModel(m, box.x + box.w / 2, box.y + box.h / 2 + 10, u, { arrows: !!p.pf, partials: !!p.tl, lone: !!p.lp, centers: !!p.ls, add: addT });
      rotButtons(box);
      // Legende Pfeil
      const g = surface.g;
      if (p.pf) {
        const lx = box.x + 14;
        const ly = box.y + box.h - 20;
        // kürzer, wenn die Legende sonst auf den Drehknöpfen liegt
        const longLegend = tx('Bindungsdipol: Spitze am δ−-Ende', 'bond dipole: head at the δ− end');
        g.font = `600 11.5px ${th().font}`;
        const legend = lx + 42 + g.measureText(longLegend).width > box.x + box.w - 4 * 30 - 10 ? tx('Spitze am δ−-Ende', 'head at δ− end') : longLegend;
        const lyy = ly;
        drawDipoleArrow(g, lx, lyy, lx + 34, lyy, arrowCol(), 2.5);
        label(legend, lx + 42, lyy + 4, { size: 11.5, color: t.muted });
      }
      // Karte
      const colX = wide ? boxW + 18 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      const y = wide ? 8 : box.y + box.h + 10;
      const polarBonds = hasPolarBond(m);
      const dip = isDipole(m);
      const lines: Line[] = [
        { text: `${tx('Gestalt', 'Shape')}: ${m.shape[lang()]}` },
        { text: polarBonds ? tx('polare Bindungen: ja', 'polar bonds: yes') : tx('polare Bindungen: nein', 'polar bonds: no'), swatch: polarBonds ? kindColors()[1] : kindColors()[0] },
        {
          text: `${tx('Summe der Pfeile', 'Sum of the arrows')}: ${dip ? ctx.fmt.fixed(dipoleSize(m), 2) : '0'} ${tx('(ΔEN-Einheiten)', '(ΔEN units)')}`,
          swatch: sumCol(),
        },
        { text: dip ? tx('→ Dipolmolekül', '→ dipole molecule') : tx('→ kein Dipolmolekül', '→ not a dipole molecule'), bold: true, color: dip ? sumCol() : t.text },
        { text: `${tx('gemessen', 'measured')}: ${ctx.fmt.fixed(m.dipole, 2)} D`, color: t.muted },
      ];
      if (p.ls) {
        const gap = centerGap(m);
        lines.push({
          text:
            gap < 0.02
              ? tx('Ladungsschwerpunkte: + und − fallen zusammen.', 'Centres of charge: + and − coincide.')
              : tx(`Ladungsschwerpunkte: + und − liegen getrennt (${ctx.fmt.fixed(gap * 100, 0)} pm).`, `Centres of charge: + and − are separate (${ctx.fmt.fixed(gap * 100, 0)} pm).`),
          swatch: plusCol(),
        });
      }
      if (m.note) lines.push({ text: m.note[lang()], color: t.muted });
      if (addT < 0 && p.pf && bondDipoles(m).length > 1) lines.push({ text: tx('Tippe auf „Pfeile addieren“.', 'Tap “Add the arrows”.'), color: t.series[0] });
      if (m.id === 'nh3')
        lines.push({
          text: tx(
            'Modellgrenze: Das freie Elektronenpaar trägt auch zum Dipol bei; die Pfeile zeigen nur die Bindungen.',
            'Limit of the model: the lone pair also contributes to the dipole; the arrows only show the bonds.',
          ),
          color: t.muted,
        });
      card({ x: colX, y, w: colW, h: H - y - 8 }, dip ? tx('Dipolmolekül', 'Dipole molecule') : tx('Kein Dipolmolekül', 'Not a dipole molecule'), lines, dip ? sumCol() : t.series[4]);
    }

    /** Kleine Dreh-Knöpfe (für Tastatur und ohne Ziehen) */
    function rotButtons(r: Rect): void {
      const g = surface.g;
      const t = th();
      const size = 26;
      const defs: [string, string, string][] = [
        ['rot:l', '⟲', tx('Nach links drehen', 'Rotate left')],
        ['rot:r', '⟳', tx('Nach rechts drehen', 'Rotate right')],
        ['rot:u', '↑', tx('Nach oben kippen', 'Tilt up')],
        ['rot:d', '↓', tx('Nach unten kippen', 'Tilt down')],
      ];
      defs.forEach(([id, sym, name], i) => {
        const x = r.x + r.w - (defs.length - i) * (size + 4) - 4;
        const y = r.y + r.h - size - 6;
        g.save();
        g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.25 : 0.1);
        g.strokeStyle = withAlpha(t.series[0]!, 0.6);
        roundRect(g, x, y, size, size, 6);
        g.fill();
        g.stroke();
        g.restore();
        label(sym, x + size / 2, y + size / 2 + 5, { align: 'center', size: 15, color: t.series[0], weight: 700 });
        hits.push({ id, rect: { x, y, w: size, h: size }, label: name });
      });
    }

    /* -------------------------------------------------------------- */
    /* Strahlversuch                                                   */
    /* -------------------------------------------------------------- */

    function drawJetView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      dragAreas = [];
      const l = liquid();
      const ch = charge();
      const stageW = wide ? W * 0.5 : W - 16;
      const stageH = wide ? H - 16 : H * 0.5;
      const stage: Rect = { x: 8, y: 8, w: stageW, h: stageH };
      const benchTop = drawLabBench(g, { x: stage.x, y: stage.y, w: stage.w, h: stage.h, top: stage.y + stage.h * 0.86, theme: t });
      const jetX = stage.x + stage.w * 0.36;
      const burTop = stage.y + 6;
      const burH = stage.h * 0.42;
      drawBurette(g, {
        x: jetX,
        top: burTop,
        h: burH,
        theme: t,
        lang: lang(),
        reading: 10 + ((time * 1.5) % 30),
        liquid: liquidColor(t, l.dipole > 0 ? 0 : 3),
        open: true,
        width: Math.max(8, burH / 22),
      });
      const tipY = burTop + burH;
      const beakerH = stage.h * 0.2;
      const beakerY = benchTop;
      const rodY = tipY + (beakerY - beakerH - tipY) * 0.42;
      const rodX = jetX + 12 + p.ab * PX_CM;
      const max = jetNow;
      const pts: { x: number; y: number }[] = [];
      const endY = beakerY - beakerH * 0.4;
      for (let y = tipY + 2; y <= endY; y += 4) pts.push({ x: jetX + jetOffset(y - tipY, rodY - tipY, max), y });
      const landX = pts[pts.length - 1]!.x;
      drawBeaker(g, { x: Math.max(jetX + 6, landX - 4), y: beakerY, h: beakerH, theme: t, level: 0.35, liquid: liquidColor(t, l.dipole > 0 ? 0 : 3), marks: false });
      drawJet(g, pts, liquidColor(t, l.dipole > 0 ? 0 : 3), 3.2, time);
      // Stab von rechts
      drawRod(g, rodX, rodY - 9, stage.x + stage.w - rodX - 4, 18, ch, {
        theme: t,
        font: t.font,
        plus: plusCol(),
        minus: minusCol(),
        material: ch === 'plus' ? mixColor(t.series[5]!, t.bg, 0.5) : mixColor(t.text, t.bg, 0.55),
        // Foto zeigt einen grauen Kunststoffstab: nicht für den Glasstab (positiv)
        image: ch === 'plus' ? null : (ctx.images.get('stab') as (CanvasImageSource & { width: number; height: number }) | null),
      });
      // Abstandsmaß
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(jetX, rodY + 20);
      g.lineTo(rodX, rodY + 20);
      g.stroke();
      g.restore();
      // Name des Stabs bleibt im Bild (sonst nach links gerückt)
      const rodName = ch === 'aus' ? tx('Stab ungeladen', 'rod uncharged') : ch === 'plus' ? tx('Glasstab, positiv', 'glass rod, positive') : tx('Kunststoffstab, negativ', 'plastic rod, negative');
      g.font = `700 12px ${t.font}`;
      const rodNameW = g.measureText(rodName).width;
      label(`${ctx.fmt.fixed(p.ab, 0)} cm`, (jetX + rodX) / 2, rodY + 34, { align: 'center', size: 11.5, color: t.muted, weight: 600 });
      label(
        rodName,
        Math.min(rodX + 6, stage.x + stage.w - 6 - rodNameW),
        rodY - 16,
        {
          size: 12,
          color: t.text,
          weight: 700,
        },
      );
      label(l.name[lang()], stage.x + 12, stage.y + stage.h - 12, { size: 12.5, color: t.text, weight: 700 });
      // Lupe
      const lupeR = wide ? Math.min(W - stageW - 40, H * 0.5) / 2 - 4 : Math.min(W * 0.2, H * 0.11);
      const lx = wide ? stageW + 24 + lupeR : W - lupeR - 18;
      const ly = wide ? 14 + lupeR : stage.y + stage.h + 14 + lupeR;
      drawLupe(lx, ly, lupeR);
      // Verbindung Lupe ↔ Strahl
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.25);
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(jetX + jetOffset(rodY - tipY, rodY - tipY, max) + 4, rodY);
      g.lineTo(lx - lupeR * 0.7, ly + lupeR * 0.7);
      g.stroke();
      g.restore();
      // Karte
      const lines: Line[] = [];
      if (ch === 'aus') lines.push({ text: tx('Ohne Ladung fällt der Strahl senkrecht.', 'Without charge the jet falls straight down.') });
      else if (l.dipole > 0) {
        lines.push({
          text:
            ch === 'minus'
              ? tx('Die Moleküle drehen ihre δ+-Seite zum Stab.', 'The molecules turn their δ+ side towards the rod.')
              : tx('Die Moleküle drehen ihre δ−-Seite zum Stab.', 'The molecules turn their δ− side towards the rod.'),
          swatch: ch === 'minus' ? plusCol() : minusCol(),
        });
        lines.push({
          text: tx(
            'Die nahe Seite wird stärker angezogen, als die ferne abgestoßen wird: Der Strahl biegt zum Stab.',
            'The near side is attracted more than the far side is repelled: the jet bends towards the rod.',
          ),
        });
      } else lines.push({ text: l.note[lang()] });
      lines.push({ text: `${tx('Dipolmoment eines Moleküls', 'Dipole moment of one molecule')}: ${ctx.fmt.fixed(l.dipole, 2)} D`, color: t.muted });
      if (l.dipole > 0 && ch !== 'aus') lines.push({ text: tx('Positiv oder negativ: angezogen wird der Strahl immer.', 'Positive or negative: the jet is always attracted.'), bold: true });
      const cy = wide ? ly + lupeR + 14 : ly + lupeR + 12;
      const cx = wide ? stageW + 18 : 8;
      card({ x: cx, y: cy, w: W - cx - 8, h: H - cy - 8 }, `${l.name[lang()]} · ${deflectWord()}`, lines, l.dipole > 0 ? t.series[0] : t.series[3]);
    }

    function deflectWord(): string {
      const d = jetDeflection(liquid(), charge(), p.ab);
      if (d < 3) return tx('keine Ablenkung', 'no deflection');
      if (d < 15) return tx('schwache Ablenkung', 'weak deflection');
      return tx('starke Ablenkung', 'strong deflection');
    }

    /** Teilchenlupe: Moleküle nahe am Stab drehen sich im Feld */
    function drawLupe(cx: number, cy: number, r: number): void {
      const g = surface.g;
      const t = th();
      const l = liquid();
      const ch = charge();
      g.save();
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = mixColor(t.bg, t.series[5]!, t.dark ? 0.12 : 0.06);
      g.fill();
      g.clip();
      // Stabkante rechts
      if (ch !== 'aus') {
        const col = ch === 'plus' ? plusCol() : minusCol();
        g.fillStyle = withAlpha(mixColor(t.text, t.bg, 0.6), 0.6);
        g.fillRect(cx + r * 0.72, cy - r, r, 2 * r);
        g.fillStyle = col;
        g.font = `800 16px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let i = -2; i <= 2; i++) g.fillText(ch === 'plus' ? '+' : '−', cx + r * 0.83, cy + i * r * 0.35);
      }
      // Moleküle
      const target = ch === 'plus' ? 0 : Math.PI;
      const s = Math.max(12, r * 0.15);
      jiggle.forEach((jg, i) => {
        const x = cx - r * 0.75 + jg.x * r * 1.35;
        const y = cy - r * 0.8 + jg.y * r * 1.6;
        const wobble = Math.sin(time * 2 * jg.f + i) * 0.5;
        const free = jg.a + time * 0.6 * jg.f * (i % 2 ? 1 : -1);
        const aligned = target + wobble * 0.35;
        const a = alignNow > 0 ? lerpAngle(free, aligned, alignNow) : free;
        drawGlyph(g, x, y, s, l.glyph, a, { colors: colors(), theme: t, plus: plusCol(), minus: minusCol(), partials: !!p.tl && l.dipole > 0, font: t.font });
      });
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      label(tx('Teilchenlupe', 'Particle magnifier'), cx - r, cy - r - 4, { size: 12, color: t.text, weight: 700 });
    }

    function lerpAngle(a: number, b: number, f: number): number {
      let d = (b - a) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return a + d * f;
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    let task: PolTask = makeTask(1);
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
      dragAreas = [];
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
          const room = H - y - 40;
          if ((task.show || task.bond) && room >= 90) {
            const box: Rect = { x: pad, y, w: Math.min(maxW, 320), h: Math.min(room, 170) };
            panel(box);
            if (task.show) {
              const m = MOLECULES[task.show];
              formula(m.f, box.x + 10, box.y + 20, { size: 15 });
              const u = (Math.min(box.w, box.h) / (2 * extent(m))) * 0.85;
              drawMoleculeModel(m, box.x + box.w / 2, box.y + box.h / 2 + 8, u, { arrows: true, partials: true, lone: true, centers: false, add: 1, small: true });
            } else if (task.bond) {
              const info = bondInfo(task.bond[0], task.bond[1]);
              label(`${info.a}–${info.b} · ΔEN ${fmt2(info.d)}`, box.x + 10, box.y + 20, { size: 13, color: t.text, weight: 700 });
              drawBondPair({ x: box.x, y: box.y + 24, w: box.w, h: box.h - 28 }, info, pairPosition(info), { cloud: true, partials: true, small: true });
            }
          }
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
    /* Tippen, Ziehen, Tastatur                                        */
    /* -------------------------------------------------------------- */

    const clampPitch = (x: number) => Math.max(-1.4, Math.min(1.4, x));
    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'el') {
        if (pickB) ctx.set({ b: val });
        else ctx.set({ a: val });
        pickB = !pickB;
        const info = bondInfo(pickB ? val : p.a, pickB ? p.b : val);
        ctx.announce(tx(`${elementName(val).de} gewählt, EN ${fmt2(en(val) ?? 0)}. ΔEN ${fmt2(info.d)}`, `${elementName(val).en} chosen, EN ${fmt2(en(val) ?? 0)}. ΔEN ${fmt2(info.d)}`));
      } else if (kind === 'rot') {
        const step = Math.PI / 12;
        if (val === 'l') yaw -= step;
        else if (val === 'r') yaw += step;
        else if (val === 'u') pitch = clampPitch(pitch - step);
        else pitch = clampPitch(pitch + step);
        ctx.requestRender();
      }
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });

    let drag: { id: number; x: number; y: number } | null = null;
    surface.addTarget({
      contains: (px, py) => dragAreas.some((r) => inRect(r, px, py)) && !hits.some((h) => inRect(h.rect, px, py)),
      pointerDown: (q: SurfacePointer) => {
        if (!dragAreas.some((r) => inRect(r, q.px, q.py)) || hits.some((h) => inRect(h.rect, q.px, q.py))) return false;
        drag = { id: q.id, x: q.px, y: q.py };
        surface.setCursor('grabbing');
        return true;
      },
      pointerMove: (q: SurfacePointer) => {
        if (!drag || drag.id !== q.id) return;
        yaw += (q.px - drag.x) * 0.012;
        pitch = clampPitch(pitch + (q.py - drag.y) * 0.012);
        drag = { id: q.id, x: q.px, y: q.py };
        ctx.requestRender();
      },
      pointerUp: () => {
        drag = null;
        surface.setCursor('');
      },
      hover: (q: SurfacePointer | null) => {
        if (!drag) surface.setCursor(q && dragAreas.some((r) => inRect(r, q.px, q.py)) && !hits.some((h) => inRect(h.rect, q.px, q.py)) ? 'grab' : '');
      },
      wheel: () => false,
    });

    const keyTargets = () => {
      const list: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => tap(h.id) }));
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['ena', 'enb', 'den', 'art', 'ion', 'sum', 'dip', 'mess', 'abl', 'score']) show(k, null);
      if (m === 'bindung' || m === 'tabelle') {
        const info = bondInfo(p.a, p.b);
        show('ena', `${info.a}: ${fmt2(info.enA)}`);
        show('enb', `${info.b}: ${fmt2(info.enB)}`);
        show('den', fmt2(info.d));
        show('art', KIND_NAMES[info.kind][lang()]);
        show('ion', `${ctx.fmt.fixed(info.ionicity * 100, 0)} %`);
      } else if (m === 'molekuel') {
        const x = mol();
        show('sum', isDipole(x) ? ctx.fmt.fixed(dipoleSize(x), 2) : '0');
        show('dip', isDipole(x) ? tx('ja', 'yes') : tx('nein', 'no'));
        show('mess', `${ctx.fmt.fixed(x.dipole, 2)} D`);
      } else if (m === 'strahl') {
        show('abl', deflectWord());
        show('mess', `${ctx.fmt.fixed(liquid().dipole, 2)} D`);
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    const targetShift = () => pairPosition(bondInfo(p.a, p.b));
    const targetJet = () => jetDeflection(liquid(), charge(), p.ab);
    const targetAlign = () => alignment(liquid(), charge(), p.ab);

    function settle(): void {
      shown = targetShift();
      jetNow = targetJet();
      alignNow = targetAlign();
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
        if (fresh) {
          yaw = YAW0;
          pitch = PITCH0;
          settle();
          addT = -1;
        }
        if (changed.has('mol')) addT = -1;
        if (!fresh && (changed.has('a') || changed.has('b'))) {
          // Das Paar gleitet von der Mitte zur neuen Lage
          shown = 0.5;
          if (prefersReducedMotion()) shown = targetShift();
          else if (mode() === 'bindung') ctx.clock.play();
        }
        if (!fresh && (changed.has('fl') || changed.has('lad') || changed.has('ab')) && prefersReducedMotion()) {
          jetNow = targetJet();
          alignNow = targetAlign();
        }
        if (changed.has('mode')) settle();
        const m = mode();
        const key = { bindung: 'canvasBond', tabelle: 'canvasTable', molekuel: 'canvasMol', strahl: 'canvasJet', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'swap') {
          ctx.set({ a: p.b, b: p.a });
          return;
        } else if (id === 'view') {
          yaw = YAW0;
          pitch = PITCH0;
        } else if (id === 'add') {
          const m = mol();
          if (prefersReducedMotion()) addT = 1;
          else {
            addT = 0;
            ctx.clock.play();
          }
          ctx.announce(
            isDipole(m)
              ? tx(`Die Pfeile ergeben zusammen einen Dipol der Größe ${ctx.fmt.fixed(dipoleSize(m), 2)}.`, `Together the arrows give a dipole of size ${ctx.fmt.fixed(dipoleSize(m), 2)}.`)
              : tx('Die Pfeile heben sich auf: Summe null.', 'The arrows cancel: sum zero.'),
          );
        } else if (id === 'charge') {
          const next: Charge = charge() === 'minus' ? 'plus' : charge() === 'plus' ? 'aus' : 'minus';
          ctx.set({ lad: next });
          if (!prefersReducedMotion()) ctx.clock.play();
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'bindung') {
          const tgt = targetShift();
          shown += (tgt - shown) * Math.min(1, d * 3.5);
          if (Math.abs(tgt - shown) < 0.002) {
            shown = tgt;
            ctx.clock.pause();
          }
        } else if (m === 'molekuel') {
          if (addT >= 0 && addT < 1) {
            addT = Math.min(1, addT + d * 0.45);
            if (addT >= 1) ctx.clock.pause();
          }
        } else if (m === 'strahl') {
          jetNow += (targetJet() - jetNow) * Math.min(1, d * 2.5);
          alignNow += (targetAlign() - alignNow) * Math.min(1, d * 2);
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (!ctx.clock.playing) {
          // Ohne Abspielen sofort die Endlage zeigen (geteilte Links, Bildtests)
          if (m === 'bindung') shown = targetShift();
          if (m === 'strahl') {
            jetNow = targetJet();
            alignNow = targetAlign();
          }
          if (m === 'molekuel' && addT >= 0) addT = 1;
        }
        if (m === 'bindung') drawBondView(W, H);
        else if (m === 'tabelle') drawTableView(W, H);
        else if (m === 'molekuel') drawMoleculeView(W, H);
        else if (m === 'strahl') drawJetView(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
