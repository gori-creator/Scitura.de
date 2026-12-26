import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha } from '../../../sim-core';
import { atomColor, atomColorsFor, drawLabBench, drawModelStage, drawSphere, drawSphereShadow, drawTestTube, drawTubeRack, fitTubeRack, labelColorOn, liquidColor, mixColor, substanceColor, type ChemTheme } from '../../../sim-core/chem';
import {
  aaById,
  AGENTS,
  AMINO,
  checkTask,
  CLASS_NAME,
  FORM_NAME,
  intact,
  INTERACTION_NAME,
  INTERACTIONS,
  isoelectric,
  LEVEL_INFO,
  LEVELS,
  M_WATER,
  migration,
  netCharge,
  peptide,
  SAMPLE_NAME,
  SAMPLES,
  species,
  taskFor,
  testResult,
  TESTS,
  unfolding,
  type AaClass,
  type Agent,
  type AminoAcid,
  type Interaction,
  type Level,
  type ProTask,
  type Test,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'amino' | 'peptid' | 'struktur' | 'denat' | 'nachweis' | 'ueben';

const AA_OPTIONS = AMINO.map((a) => ({ value: a.id, label: L(`${a.name.de} (${a.three})`, `${a.name.en} (${a.three})`) }));
const AA_OPTIONS_NONE = [{ value: 'none', label: L('– keine –', '– none –') }, ...AA_OPTIONS];

/**
 * Aminosäuren und Proteine: Formen bei verschiedenem pH mit Ladungskurve und
 * isoelektrischem Punkt, Peptidbindung, Strukturebenen, Denaturierung,
 * Nachweisreaktionen; Aufgaben.
 */
/** Hochgestellte Ziffern für Potenzen („20²“ statt „20^2“) */
const supNum = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

export default defineSimulation({
  id: 'proteine',
  // Fotos (Runde 20): Proben unter den Reagenzgläsern im Nachweis (Glycin ohne Foto)
  images: {
    eiklar: 'eiklar.webp',
    gelatine: 'gelatine.webp',
    staerke: 'staerke.webp',
    wasser: 'wasser.webp',
    // Denaturierung durch Hitze: gekochtes Ei neben rohem Eiklar
    gekocht: 'ei-gekocht.webp',
    // Labortisch und Reagenzglasständer für die Nachweise
    bench: 'labortisch.webp',
    rack: 'staender-5.webp',
  },
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'amino', label: L('Aminosäuren und pH', 'Amino acids and pH') },
        { value: 'peptid', label: L('Peptidbindung', 'Peptide bond') },
        { value: 'struktur', label: L('Proteinstruktur', 'Protein structure') },
        { value: 'denat', label: L('Denaturierung', 'Denaturation') },
        { value: 'nachweis', label: L('Nachweise', 'Tests') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'amino',
    },
    { key: 'aa', type: 'choice', label: L('Aminosäure', 'Amino acid'), options: AA_OPTIONS, default: 'gly', visibleIf: (v) => v.mode === 'amino' },
    { key: 'ph', type: 'number', label: L('pH-Wert', 'pH'), min: 0, max: 14, step: 0.1, default: 7, visibleIf: (v) => v.mode === 'amino' },
    { key: 'p1', type: 'choice', label: L('1. Aminosäure (N-Ende)', '1st amino acid (N-terminus)'), options: AA_OPTIONS, default: 'gly', visibleIf: (v) => v.mode === 'peptid' },
    { key: 'p2', type: 'choice', label: L('2. Aminosäure', '2nd amino acid'), options: AA_OPTIONS, default: 'ala', visibleIf: (v) => v.mode === 'peptid' },
    { key: 'p3', type: 'choice', label: L('3. Aminosäure', '3rd amino acid'), options: AA_OPTIONS_NONE, default: 'none', visibleIf: (v) => v.mode === 'peptid' },
    { key: 'p4', type: 'choice', label: L('4. Aminosäure', '4th amino acid'), options: AA_OPTIONS_NONE, default: 'none', visibleIf: (v) => v.mode === 'peptid' && v.p3 !== 'none' },
    {
      key: 'st',
      type: 'choice',
      label: L('Strukturebene', 'Level of structure'),
      options: LEVELS.map((l) => ({ value: l, label: LEVEL_INFO[l].title })),
      default: 'primaer',
      visibleIf: (v) => v.mode === 'struktur',
    },
    {
      key: 'dm',
      type: 'choice',
      label: L('Einwirkung', 'Agent'),
      options: (Object.keys(AGENTS) as Agent[]).map((k) => ({ value: k, label: AGENTS[k].name })),
      default: 'hitze',
      visibleIf: (v) => v.mode === 'denat',
    },
    { key: 'ds', type: 'number', label: L('Stärke der Einwirkung in %', 'Strength of the agent in %'), min: 0, max: 100, step: 1, default: 0, visibleIf: (v) => v.mode === 'denat' },
    {
      key: 'tst',
      type: 'choice',
      label: L('Nachweis', 'Test'),
      options: (Object.keys(TESTS) as Test[]).map((k) => ({ value: k, label: TESTS[k].name })),
      default: 'biuret',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'pi', label: L('pH auf den pI setzen', 'Set pH to the pI'), visibleIf: (v) => v.mode === 'amino' },
    { id: 'nextAa', label: L('Nächste Aminosäure', 'Next amino acid'), primary: true, visibleIf: (v) => v.mode === 'amino' },
    { id: 'nextLevel', label: L('Nächste Ebene', 'Next level'), primary: true, visibleIf: (v) => v.mode === 'struktur' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'amino'
      ? L('Verändere den pH-Wert: Jede Gruppe trägt ihr Proton, solange der pH-Wert unter ihrem pKₛ-Wert liegt.', 'Change the pH: each group keeps its proton as long as the pH is below its pKₐ.')
      : v.mode === 'peptid'
        ? L('Wähle bis zu vier Aminosäuren. Die Reihenfolge zählt: Gly-Ala ist ein anderes Peptid als Ala-Gly.', 'Choose up to four amino acids. The order matters: Gly-Ala is a different peptide from Ala-Gly.')
        : v.mode === 'struktur'
          ? L('Vier Ebenen bauen aufeinander auf: Sequenz, regelmäßige Faltung, räumliche Gestalt, mehrere Ketten.', 'Four levels build on each other: sequence, regular folding, overall shape, several chains.')
          : v.mode === 'denat'
            ? L('Erhöhe die Stärke und beobachte, welche Bindungen brechen. Die Kette selbst bleibt erhalten.', 'Increase the strength and watch which bonds break. The chain itself remains.')
            : v.mode === 'nachweis'
              ? L('Vergleiche die fünf Proben. Welche Probe weist was nach?', 'Compare the five samples. Which test detects what?')
              : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'q', label: L('Ladung', 'Charge') },
    { key: 'M', label: L('molare Masse', 'molar mass') },
  ],
  presets: [
    { id: 'zwitter', label: L('Glycin als Zwitterion (pH 7)', 'Glycine as zwitterion (pH 7)'), values: { mode: 'amino', aa: 'gly', ph: 7 } },
    { id: 'lys', label: L('Lysin bei pH 7', 'Lysine at pH 7'), values: { mode: 'amino', aa: 'lys', ph: 7 } },
    { id: 'dipeptid', label: L('Dipeptid Gly-Ala', 'Dipeptide Gly-Ala'), values: { mode: 'peptid', p1: 'gly', p2: 'ala', p3: 'none', p4: 'none' } },
    { id: 'helix', label: L('α-Helix und β-Faltblatt', 'α-helix and β-sheet'), values: { mode: 'struktur', st: 'sekundaer' } },
    { id: 'ei', label: L('Ei kochen', 'Boiling an egg'), values: { mode: 'denat', dm: 'hitze', ds: 80 } },
    { id: 'biuret', label: L('Biuret-Probe', 'Biuret test'), values: { mode: 'nachweis', tst: 'biuret' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Aminosäuren und Proteine',
      canvasAmino: 'Strukturformel einer Aminosäure in der Form beim gewählten pH-Wert, mit Ladungskurve und isoelektrischem Punkt',
      canvasPeptide: 'Peptid als Perlenkette und Strukturformel mit Peptidbindungen',
      canvasStructure: 'Schema der gewählten Strukturebene eines Proteins',
      canvasDenat: 'Gefaltete Proteinkette, die sich bei Denaturierung entfaltet, mit Liste der Wechselwirkungen',
      canvasTests: 'Fünf Reagenzgläser mit dem Ergebnis des gewählten Nachweises',
      canvasQuiz: 'Übungsaufgabe zu Aminosäuren und Proteinen',
    },
    en: {
      canvas: 'Amino acids and proteins',
      canvasAmino: 'Structural formula of an amino acid in its form at the chosen pH, with charge curve and isoelectric point',
      canvasPeptide: 'Peptide as a string of beads and structural formula with peptide bonds',
      canvasStructure: 'Diagram of the chosen level of protein structure',
      canvasDenat: 'Folded protein chain that unfolds on denaturation, with a list of interactions',
      canvasTests: 'Five test tubes with the result of the chosen test',
      canvasQuiz: 'Practice task on amino acids and proteins',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);

    let task: ProTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const classCol = (c: AaClass) => (c === 'unpolar' ? th().series[3]! : c === 'polar' ? th().series[2]! : c === 'sauer' ? th().series[0]! : th().series[1]!);
    const plusCol = () => th().series[1]!;
    const minusCol = () => th().series[0]!;
    const water = () => liquidColor(th());
    const signed = (q: number, d: number) => (q > 0.0049 ? '+' : '') + num(q, d);

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    function fitSize(t: string, size: number, weight: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      g.restore();
      return w > maxW ? Math.max(8, Math.floor((size * maxW) / w)) : size;
    }

    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    type Img = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Img => ctx.images.get(key) as Img;
    const frame = (W: number) => (W < 600 ? { narrow: true, pad: 8, gap: 8, inner: 14 } : { narrow: false, pad: 12, gap: 12, inner: 18 });

    /** Absatz mit Umbruch; gibt die nächste Grundlinie zurück */
    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const end = wrapText(t, x, y, maxW, fs * 1.42);
      g.restore();
      return end;
    }

    /** Aminosäure als Kugel mit Kürzel */
    function bead(x: number, y: number, R: number, cls: AaClass, label = ''): void {
      const g = surface.g;
      const fill = classCol(cls);
      drawSphereShadow(g, x, y, R, th().dark);
      drawSphere(g, x, y, R, fill, { dark: th().dark });
      if (label) text(label, x, y + 0.5, { size: Math.max(11, R * 0.6), weight: 800, align: 'center', base: 'middle', color: labelColorOn(fill, th()) });
    }

    const textW = (s: string, size: number, weight = 700): number => {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(s).width;
      g.restore();
      return w;
    };
    const chargeColor = (s: string) => (s.includes('⁺') ? plusCol() : s.includes('⁻') ? minusCol() : th().text);

    /** Aminosäure als Strukturformel um das α-C-Atom */
    function drawAmino(a: AminoAcid, ph: number, cx: number, cy: number, d: number, fs: number): void {
      const g = surface.g;
      const t = th();
      const sp = species(a, ph);
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx - fs * 0.6, cy);
      g.lineTo(cx - d, cy);
      g.moveTo(cx + fs * 0.6, cy);
      g.lineTo(cx + d, cy);
      g.moveTo(cx, cy - fs * 0.7);
      g.lineTo(cx, cy - d + fs * 0.6);
      g.moveTo(cx, cy + fs * 0.7);
      g.lineTo(cx, cy + d - fs * 0.9);
      g.stroke();
      g.restore();
      text('C', cx, cy, { size: fs, weight: 800, align: 'center', base: 'middle' });
      text('α', cx + fs * 0.55, cy - fs * 0.55, { size: Math.max(11, fs * 0.55), weight: 700, align: 'left', base: 'middle', color: t.muted });
      text('H', cx, cy - d, { size: fs, weight: 700, align: 'center', base: 'middle' });
      const halo = (x: number, y: number, rad: number, col: string): void => {
        g.save();
        const grad = g.createRadialGradient(x, y, 0, x, y, rad);
        grad.addColorStop(0, withAlpha(col, t.dark ? 0.42 : 0.26));
        grad.addColorStop(1, withAlpha(col, 0));
        g.fillStyle = grad;
        g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
        g.restore();
      };
      if (sp.nTerm.includes('⁺')) halo(cx - d - 4 - fs * 1.05, cy, fs * 2, plusCol());
      if (sp.cTerm.includes('⁻')) halo(cx + d + 4 + fs * 1.25, cy, fs * 2, minusCol());
      text(sp.nTerm === 'NH₃⁺' ? 'H₃N⁺' : 'H₂N', cx - d - 4, cy, { size: fs, weight: 800, align: 'right', base: 'middle', color: chargeColor(sp.nTerm) });
      text(sp.cTerm, cx + d + 4, cy, { size: fs, weight: 800, align: 'left', base: 'middle', color: chargeColor(sp.cTerm) });
      // Rest
      const rw = textW(sp.r, fs * 0.92, 800) + fs * 0.9;
      const rh = fs * 1.6;
      const ry = cy + d;
      g.save();
      g.fillStyle = withAlpha(classCol(a.cls), 0.14);
      g.strokeStyle = classCol(a.cls);
      g.lineWidth = 1.5;
      roundRect(g, cx - rw / 2, ry - rh / 2, rw, rh, rh / 2);
      g.fill();
      g.stroke();
      g.restore();
      text(sp.r, cx, ry + 0.5, { size: fs * 0.92, weight: 800, align: 'center', base: 'middle', color: sp.r.includes('⁺') || sp.r.includes('⁻') ? chargeColor(sp.r) : t.text });
    }

    /* -------------------------------------------------------------- */
    /* Aminosäuren und pH                                             */
    /* -------------------------------------------------------------- */

    function drawAminoView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const full = W - 2 * pad;
      const a = aaById(p.aa);
      const ph = p.ph;
      const sp = species(a, ph);
      const pi = isoelectric(a);
      const hero: Box = { x: pad, y: pad, w: narrow ? full : full * 0.5, h: narrow ? H * 0.44 : H - 2 * pad };
      drawModelStage(g, hero, t, t.series[0]!);
      const titleTxt = `${a.name[lang()]} (${a.three}, ${a.one})`;
      const title = titleTxt.charAt(0).toUpperCase() + titleTxt.slice(1);
      const size = narrow ? 18 : 23;
      text(title, hero.x + inner, hero.y + size + 8, { size: fitSize(title, size, 800, hero.w - 2 * inner), weight: 800, color: t.series[0] });
      text(CLASS_NAME[a.cls][lang()], hero.x + inner, hero.y + size + (narrow ? 26 : 31), { size: narrow ? 13 : 14, weight: 700, color: classCol(a.cls) });
      // Unten in der Bühne: Form bei diesem pH und die pK-Werte
      const pK = tx('pKₛ', 'pKₐ');
      const pk = [`${pK}(COOH) = ${num(a.pkaC, 2)}`, `${pK}(NH₃⁺) = ${num(a.pkaN, 2)}`];
      if (a.side) pk.push(`${pK}(${tx('Rest', 'side')}) = ${num(a.side.pka, 2)}`);
      const pkTxt = pk.join('  ·  ');
      const fx = hero.x + hero.w / 2;
      const low = hero.y + hero.h - 14;
      text(pkTxt, fx, low, { size: fitSize(pkTxt, narrow ? 12 : 13, 600, hero.w - 2 * inner), weight: 600, align: 'center', color: t.muted });
      const formTxt = `${tx('Bei', 'At')} pH ${num(ph, 1)}: ${FORM_NAME[sp.form][lang()]}${sp.charge !== 0 ? ` (${sp.charge > 0 ? '+' : '−'}${Math.abs(sp.charge) > 1 ? Math.abs(sp.charge) : ''})` : ''}`;
      text(formTxt, fx, low - 24, { size: fitSize(formTxt, narrow ? 15 : 18, 800, hero.w - 2 * inner), weight: 800, align: 'center' });
      // Formel so groß wie möglich
      const top = hero.y + (narrow ? 62 : 78);
      const free = low - 48 - top;
      const fs = narrow ? 18 : 27;
      const d = Math.min((free - fs * 1.7) / 2, narrow ? 64 : 104, hero.w / 2 - inner - fs * 2.8);
      drawAmino(a, ph, fx, top + fs * 0.5 + d + Math.max(0, (free - fs * 1.7 - 2 * d) / 2), d, fs);
      // Ladungskurve
      const plot: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: full, h: H * 0.25 } : { x: hero.x + hero.w + gap, y: pad, w: full - hero.w - gap, h: H * 0.54 };
      drawCard(g, plot, t);
      const gx = plot.x + 42;
      const gy = plot.y + 38;
      const gw = plot.w - 42 - 18;
      const gh = plot.h - 38 - 38;
      const qMax = a.side ? 2 : 1;
      const X = (v: number) => gx + (v / 14) * gw;
      const Y = (q: number) => gy + gh / 2 - (q / qMax) * (gh / 2) * 0.9;
      text(tx('Ladung', 'Charge'), plot.x + 14, gy - 14, { size: 12.5, weight: 700, color: t.muted });
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.15);
      g.lineWidth = 1;
      for (let q = -qMax; q <= qMax; q++) {
        g.beginPath();
        g.moveTo(gx, Y(q));
        g.lineTo(gx + gw, Y(q));
        g.stroke();
      }
      g.restore();
      for (let q = -qMax; q <= qMax; q++) text(q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0', gx - 6, Y(q), { size: 12, weight: 500, align: 'right', base: 'middle', color: t.muted });
      for (let v = 0; v <= 14; v += 2) text(String(v), X(v), gy + gh + 15, { size: 12, weight: 500, align: 'center', color: t.muted });
      text('pH', gx + gw, gy + gh + 30, { size: 12, weight: 700, align: 'right', color: t.muted });
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(X(pi), gy);
      g.lineTo(X(pi), gy + gh);
      g.stroke();
      g.restore();
      text(`pI = ${num(pi, 2)}`, X(pi) + (pi > 10 ? -5 : 5), gy + 10, { size: 12.5, weight: 800, align: pi > 10 ? 'right' : 'left', color: t.series[4] });
      g.save();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.4;
      g.beginPath();
      for (let i = 0; i <= 280; i++) {
        const v = (i / 280) * 14;
        const xx = X(v);
        const yy = Y(netCharge(a, v));
        i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(X(ph), Y(netCharge(a, ph)), 5.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // Elektrophorese
      const cell: Box = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: H - pad - plot.y - plot.h - gap };
      drawCard(g, cell, t, t.series[0]!);
      const ex = cell.x + 14;
      const ew = cell.w - 28;
      const mig = migration(a, ph);
      text(tx('Elektrophorese', 'Electrophoresis'), ex, cell.y + 23, { size: 14, weight: 750 });
      const ty = cell.y + 33;
      const thk = narrow ? 34 : 40;
      // Kammer mit Gel, links Kathode, rechts Anode
      g.save();
      const gel = g.createLinearGradient(0, ty, 0, ty + thk);
      gel.addColorStop(0, mixColor(water(), t.dark ? '#0d1420' : '#ffffff', 0.72));
      gel.addColorStop(1, mixColor(water(), t.dark ? '#0d1420' : '#ffffff', 0.5));
      g.fillStyle = gel;
      roundRect(g, ex, ty, ew, thk, 7);
      g.fill();
      g.strokeStyle = t.axis;
      g.lineWidth = 1.2;
      g.stroke();
      for (const [x, c] of [
        [ex + 5, minusCol()],
        [ex + ew - 11, plusCol()],
      ] as const) {
        g.fillStyle = c;
        roundRect(g, x, ty + 5, 6, thk - 10, 3);
        g.fill();
      }
      g.restore();
      const my = ty + thk / 2;
      text(tx('− Kathode', '− cathode'), ex + 17, my, { size: 12, weight: 700, base: 'middle', color: minusCol() });
      text(tx('Anode +', 'anode +'), ex + ew - 17, my, { size: 12, weight: 700, align: 'right', base: 'middle', color: plusCol() });
      // Startlinie, zurückgelegter Weg und Fleck
      const mx = ex + ew / 2;
      const q0 = netCharge(a, ph);
      const run = mig === 0 ? 0 : (mig > 0 ? -1 : 1) * (12 + (ew / 2 - 112) * Math.min(1, Math.abs(q0)));
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.45);
      g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(mx, ty + 3);
      g.lineTo(mx, ty + thk - 3);
      g.stroke();
      g.setLineDash([]);
      if (run) {
        const trail = g.createLinearGradient(mx, 0, mx + run, 0);
        trail.addColorStop(0, withAlpha(t.series[4]!, 0));
        trail.addColorStop(1, withAlpha(t.series[4]!, 0.55));
        g.strokeStyle = trail;
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(mx, my);
        g.lineTo(mx + run, my);
        g.stroke();
      }
      g.restore();
      drawSphere(g, mx + run, my, 9, t.series[4]!, { dark: t.dark });
      const q = netCharge(a, ph);
      const msg =
        mig === 0
          ? tx(`Am isoelektrischen Punkt ist die mittlere Ladung null (${signed(q, 2)}): Die Aminosäure wandert im elektrischen Feld nicht und ist am schlechtesten löslich.`, `At the isoelectric point the mean charge is zero (${signed(q, 2)}): the amino acid does not move in an electric field and is least soluble.`)
          : mig > 0
            ? tx(`Mittlere Ladung ${signed(q, 2)}: Die Aminosäure wandert zur Kathode (−). Der pH-Wert liegt unter dem pI.`, `Mean charge ${signed(q, 2)}: the amino acid moves to the cathode (−). The pH is below the pI.`)
            : tx(`Mittlere Ladung ${signed(q, 2)}: Die Aminosäure wandert zur Anode (+). Der pH-Wert liegt über dem pI.`, `Mean charge ${signed(q, 2)}: the amino acid moves to the anode (+). The pH is above the pI.`);
      para(msg, ex, ty + thk + 21, ew, 13);
    }

    /* -------------------------------------------------------------- */
    /* Peptidbindung                                                  */
    /* -------------------------------------------------------------- */

    function drawPeptide(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const width = W - 2 * pad;
      const pp = peptide([p.p1, p.p2, p.p3, p.p4 === 'none' || p.p3 === 'none' ? 'none' : p.p4]);
      const n = pp.seq.length;
      const hero: Box = { x: pad, y: pad, w: width, h: narrow ? H * 0.5 : H * 0.6 };
      drawModelStage(g, hero, t, t.series[0]!);
      const title = `${pp.name}  (${pp.oneLetter})`;
      const size = narrow ? 18 : 23;
      text(title, hero.x + inner, hero.y + size + 8, { size: fitSize(title, size, 800, hero.w - 2 * inner), weight: 800, color: t.series[0] });
      const kind = n === 2 ? tx('Dipeptid', 'Dipeptide') : n === 3 ? tx('Tripeptid', 'Tripeptide') : tx('Tetrapeptid', 'Tetrapeptide');
      text(kind, hero.x + inner, hero.y + size + (narrow ? 26 : 31), { size: 14, weight: 700, color: t.muted });
      // Perlenkette
      const R = narrow ? (n > 3 ? 25 : 30) : 44;
      const by = hero.y + (narrow ? 72 : 84) + R;
      const span = Math.min(hero.w - 2 * inner - 2 * R, (n - 1) * (narrow ? 150 : 190));
      const x0 = W / 2 - span / 2;
      const step = n > 1 ? span / (n - 1) : 0;
      g.save();
      g.lineCap = 'round';
      for (const [lw, c] of [
        [narrow ? 9 : 13, mixColor(t.series[4]!, '#000000', 0.25)],
        [narrow ? 6 : 9, mixColor(t.series[4]!, '#ffffff', 0.25)],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x0, by);
        g.lineTo(x0 + span, by);
        g.stroke();
      }
      g.restore();
      pp.seq.forEach((a, i) => {
        const x = x0 + i * step;
        bead(x, by, R, a.cls, a.three);
        const room = step - 2 * R - 6;
        if (i < n - 1 && room >= 50) {
          g.save();
          g.fillStyle = t.dark ? '#141b26' : '#ffffff';
          g.strokeStyle = t.series[4]!;
          g.lineWidth = 1.5;
          const w = Math.min(68, room);
          roundRect(g, x + step / 2 - w / 2, by - 13, w, 26, 13);
          g.fill();
          g.stroke();
          g.restore();
          text('CO–NH', x + step / 2, by + 0.5, { size: w > 60 ? 13.5 : 12, weight: 800, align: 'center', base: 'middle', color: t.series[4] });
        }
      });
      text(tx('N-Ende', 'N-terminus'), x0, by + R + 19, { size: 12.5, weight: 700, align: 'center', color: t.muted });
      text(tx('C-Ende', 'C-terminus'), x0 + span, by + R + 19, { size: 12.5, weight: 700, align: 'center', color: t.muted });
      // Formel
      let y = by + R + (narrow ? 46 : 56);
      const parts: string[] = [];
      pp.seq.forEach((a, i) => {
        const res = a.r === 'H' ? 'CH₂' : `CH(${a.r})`;
        parts.push(`${i === 0 ? 'H₂N–' : 'NH–'}${res}–${i === n - 1 ? 'COOH' : 'CO'}`);
      });
      const fs = narrow ? 14 : 19;
      const full = parts.join('–');
      const maxW = hero.w - 2 * inner;
      const lines: string[] = [];
      if (textW(full, fs, 700) <= maxW) lines.push(full);
      else {
        let line = '';
        for (const part of parts) {
          const next = line ? `${line}–${part}` : part;
          if (line && textW(next, fs, 700) > maxW) {
            lines.push(`${line}–`);
            line = part;
          } else line = next;
        }
        lines.push(line);
      }
      for (const ln of lines) {
        text(ln, W / 2, y, { size: fitSize(ln, fs, 700, maxW), weight: 700, align: 'center' });
        y += fs * 1.5;
      }
      const note = tx('Peptidbindung: –CO–NH– (Amidgruppe)', 'Peptide bond: –CO–NH– (amide group)');
      text(note, W / 2, Math.min(y + 4, hero.y + hero.h - 12), { size: fitSize(note, 14, 700, maxW), weight: 700, align: 'center', color: t.series[4] });
      // Bilanz und Einordnung
      const top = hero.y + hero.h + gap;
      const c1: Box = { x: pad, y: top, w: narrow ? width : width * 0.46, h: narrow ? 108 : H - pad - top };
      const c2: Box = narrow ? { x: pad, y: top + c1.h + gap, w: width, h: H - pad - top - c1.h - gap } : { x: pad + c1.w + gap, y: top, w: width - c1.w - gap, h: c1.h };
      drawCard(g, c1, t, t.series[0]!);
      drawCard(g, c2, t);
      const cw = c1.w - 2 * inner;
      text(tx('Kondensation', 'Condensation'), c1.x + inner, c1.y + 26, { size: 15, weight: 750, color: t.series[0] });
      const eq = `${pp.seq.map((a) => a.three).join(' + ')} → ${pp.name} + ${pp.water} H₂O`;
      text(eq, c1.x + inner, c1.y + 51, { size: fitSize(eq, 16, 800, cw), weight: 800 });
      const msum = pp.seq.map((a) => num(a.M, 2)).join(' + ');
      para(`M = ${msum} − ${pp.water} · ${num(M_WATER, 2)} = ${num(pp.M, 2)} g/mol`, c1.x + inner, c1.y + 75, cw, 13);
      para(tx(`${pp.bonds} Peptidbindung${pp.bonds === 1 ? '' : 'en'}, ${pp.water} Wassermolekül${pp.water === 1 ? '' : 'e'} abgespalten. Mit 20 Aminosäuren gibt es 20${supNum(n)} = ${(20 ** n).toLocaleString('de-DE')} verschiedene Peptide dieser Länge. Die Formel zeigt die ungeladene Schreibweise; in Wasser liegen die Enden als NH₃⁺ und COO⁻ vor.`, `${pp.bonds} peptide bond${pp.bonds === 1 ? '' : 's'}, ${pp.water} water molecule${pp.water === 1 ? '' : 's'} released. With 20 amino acids there are 20${supNum(n)} = ${(20 ** n).toLocaleString('en-GB')} different peptides of this length. The formula shows the uncharged notation; in water the ends are present as NH₃⁺ and COO⁻.`), c2.x + inner, c2.y + 26, c2.w - 2 * inner, 13);
    }

    /* -------------------------------------------------------------- */
    /* Proteinstruktur                                                */
    /* -------------------------------------------------------------- */

    const INSULIN: [string, AaClass][] = [
      ['Phe', 'unpolar'],
      ['Val', 'unpolar'],
      ['Asn', 'polar'],
      ['Gln', 'polar'],
      ['His', 'basisch'],
      ['Leu', 'unpolar'],
      ['Cys', 'polar'],
      ['Gly', 'unpolar'],
      ['Ser', 'polar'],
      ['His', 'basisch'],
      ['Leu', 'unpolar'],
      ['Val', 'unpolar'],
      ['Glu', 'sauer'],
      ['Ala', 'unpolar'],
    ];

    function drawPrimary(x: number, y: number, w: number, h: number): void {
      const n = INSULIN.length;
      const narrow = w < 500;
      const cols = narrow ? 7 : 14;
      const rows = Math.ceil(n / cols);
      const R = Math.min(30, (w / cols) * 0.43);
      const pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / cols);
        const c = i % cols;
        const cc = row % 2 ? cols - 1 - c : c;
        const px = x + (w * (cc + 0.5)) / cols;
        const py = y + (h * (row + 0.5)) / rows + Math.sin(i * 1.1) * R * (narrow ? 0.5 : 1.1);
        pts.push([px, py]);
      }
      const g = surface.g;
      g.save();
      g.strokeStyle = withAlpha(th().text, 0.5);
      g.lineWidth = 6;
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
      g.restore();
      pts.forEach(([px, py], i) => bead(px, py, R, INSULIN[i]![1], INSULIN[i]![0]));
      text(tx('N-Ende', 'N-terminus'), pts[0]![0], pts[0]![1] - R - 9, { size: 12.5, weight: 700, align: 'center', color: th().muted });
      text(tx('C-Ende …', 'C-terminus …'), pts[n - 1]![0], pts[n - 1]![1] + R + 19, { size: 12.5, weight: 700, align: 'center', color: th().muted });
    }

    function drawSecondary(x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const narrow = w < 500;
      // Helix
      const hx = x + w * 0.25;
      const hw = Math.min(w * 0.17, 86);
      const top = y + 34;
      const bottom = y + h - 14;
      const turns = 4;
      const N = 160;
      const P = (k: number): [number, number, number] => {
        const a = (k / N) * turns * Math.PI * 2;
        return [hx + hw * Math.sin(a), top + ((bottom - top) * k) / N, Math.cos(a)];
      };
      // Band: hinten dunkler, vorn hell mit Kante
      const ribbon = narrow ? 13 : 20;
      const col = t.series[0]!;
      for (const pass of [0, 1]) {
        for (const layer of [0, 1]) {
          g.save();
          g.lineCap = 'round';
          g.lineWidth = layer ? ribbon : ribbon + 3;
          for (let k = 0; k < N; k++) {
            const [x1, y1, z1] = P(k);
            const [x2, y2] = P(k + 1);
            if ((z1 >= 0) !== (pass === 1)) continue;
            const shade = z1 >= 0 ? mixColor(col, '#ffffff', 0.12 + 0.38 * z1) : mixColor(col, t.dark ? '#0a101c' : '#223055', 0.25 - 0.3 * z1);
            g.strokeStyle = layer ? shade : mixColor(shade, '#000000', 0.35);
            g.beginPath();
            g.moveTo(x1, y1);
            g.lineTo(x2, y2);
            g.stroke();
          }
          g.restore();
        }
      }
      g.save();
      g.setLineDash([3, 3]);
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 1.5;
      const pitch = (bottom - top) / turns;
      for (let k = 0; k < turns - 1; k++) {
        for (const s of [-0.75, 0.75]) {
          const xx = hx + hw * s;
          const yy = top + pitch * (k + 0.5 + (s > 0 ? 0.25 : -0.25) * 0) + pitch * 0.15;
          g.beginPath();
          g.moveTo(xx, yy);
          g.lineTo(xx, yy + pitch * 0.7);
          g.stroke();
        }
      }
      g.restore();
      text(tx('α-Helix', 'α-helix'), hx, y + 8, { size: 15, weight: 800, align: 'center', color: t.series[0] });
      // Faltblatt
      const fx = x + w * 0.52;
      const fw = w * 0.44;
      const rows = 3;
      const sy = (r: number) => y + 54 + ((h - 88) * r) / (rows - 1);
      const zig = narrow ? 6 : 9;
      const nZ = 8;
      for (let r = 0; r < rows; r++) {
        const dir = r % 2 ? -1 : 1;
        const yy = sy(r);
        // gefalteter Pfeil: jede Teilfläche abwechselnd heller und dunkler
        const thick = narrow ? 9 : 13;
        const base = t.series[2]!;
        const at = (k: number): [number, number] => [dir > 0 ? fx + (fw * k) / nZ : fx + fw - (fw * k) / nZ, yy + (k % 2 ? -zig : zig)];
        g.save();
        g.lineJoin = 'round';
        g.strokeStyle = mixColor(base, '#000000', 0.35);
        g.lineWidth = 1.2;
        for (let k = 0; k < nZ - 1; k++) {
          const [x1, y1] = at(k);
          const [x2, y2] = at(k + 1);
          g.fillStyle = mixColor(base, '#ffffff', k % 2 ? 0.45 : 0.15);
          g.beginPath();
          g.moveTo(x1, y1 - thick);
          g.lineTo(x2, y2 - thick);
          g.lineTo(x2, y2 + thick);
          g.lineTo(x1, y1 + thick);
          g.closePath();
          g.fill();
          g.stroke();
        }
        const [ax, ay] = at(nZ - 1);
        g.fillStyle = mixColor(base, '#ffffff', 0.3);
        g.beginPath();
        g.moveTo(ax, ay - thick * 1.8);
        g.lineTo(ax + dir * thick * 3, yy);
        g.lineTo(ax, ay + thick * 1.8);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
        if (r < rows - 1) {
          g.save();
          g.setLineDash([3, 3]);
          g.strokeStyle = t.series[4]!;
          g.lineWidth = 1.5;
          for (let k = 1; k < nZ; k += 2) {
            const xx = fx + (fw * k) / nZ;
            g.beginPath();
            g.moveTo(xx, yy - zig + (narrow ? 13 : 18));
            g.lineTo(xx, sy(r + 1) - zig - (narrow ? 13 : 18));
            g.stroke();
          }
          g.restore();
        }
      }
      text(tx('β-Faltblatt', 'β-sheet'), fx + fw / 2, y + 8, { size: 15, weight: 800, align: 'center', color: t.series[2] });
      text(tx('- - Wasserstoffbrücken C=O···H–N', '- - hydrogen bonds C=O···H–N'), x + w, y + h + 10, { size: 12.5, weight: 700, align: 'right', color: t.series[4] });
    }

    /* gefaltete Kette (Tertiärstruktur) */
    const FOLD: [number, number][] = [
      [0.1, 0.3], [0.2, 0.18], [0.34, 0.14], [0.48, 0.18], [0.56, 0.3], [0.5, 0.42], [0.38, 0.4], [0.26, 0.46], [0.2, 0.6], [0.28, 0.74], [0.42, 0.8],
      [0.54, 0.72], [0.62, 0.6], [0.72, 0.5], [0.84, 0.44], [0.9, 0.3], [0.8, 0.2], [0.68, 0.26], [0.66, 0.4], [0.76, 0.66], [0.86, 0.78],
    ];
    const BEAD_CLASS: AaClass[] = ['polar', 'sauer', 'polar', 'polar', 'unpolar', 'polar', 'unpolar', 'polar', 'polar', 'polar', 'basisch', 'polar', 'sauer', 'unpolar', 'polar', 'polar', 'basisch', 'unpolar', 'polar', 'basisch', 'polar'];
    const LINKS: { w: Interaction; a: number; b: number }[] = [
      { w: 'ss', a: 5, b: 18 },
      { w: 'ionic', a: 12, b: 19 },
      { w: 'hbond', a: 9, b: 11 },
      { w: 'hbond', a: 1, b: 7 },
      { w: 'hydrophob', a: 6, b: 4 },
      { w: 'hydrophob', a: 13, b: 17 },
    ];
    const linkCol = (w: Interaction) => (w === 'ss' ? atomColor(atomColorsFor(th()), 'S') : w === 'ionic' ? th().series[1]! : w === 'hbond' ? th().series[4]! : th().series[3]!);

    function drawTertiary(x: number, y: number, w: number, h: number, u: number, agent: Agent | null, strength: number): void {
      const g = surface.g;
      const t = th();
      const n = FOLD.length;
      const pts = FOLD.map(([fx, fy], i) => {
        const ex = 0.04 + (0.92 * i) / (n - 1);
        const ey = 0.5 + 0.14 * Math.sin(i * 1.7) + 0.06 * Math.cos(i * 0.9);
        return [x + w * (fx + (ex - fx) * u), y + h * (fy + (ey - fy) * u)] as [number, number];
      });
      const R = Math.min(w, h) * 0.04 + 4;
      // Wechselwirkungen
      for (const l of LINKS) {
        const ok = agent ? intact(agent, strength, l.w) : true;
        if (!ok) continue;
        const [ax, ay] = pts[l.a]!;
        const [bx, by] = pts[l.b]!;
        g.save();
        g.strokeStyle = linkCol(l.w);
        g.lineWidth = l.w === 'ss' ? 4 : 2.5;
        if (l.w === 'hbond') g.setLineDash([4, 4]);
        if (l.w === 'hydrophob') g.setLineDash([1.5, 4]);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
        g.restore();
      }
      // Kette
      g.save();
      g.strokeStyle = mixColor(t.bg, t.text, 0.5);
      g.lineWidth = R * 0.62;
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
      g.restore();
      pts.forEach(([px, py], i) => {
        bead(px, py, R, BEAD_CLASS[i]!);
      });
      // Beschriftung erst nach den Kugeln, damit sie nie verdeckt wird
      for (const l of LINKS) {
        if (agent && !intact(agent, strength, l.w)) continue;
        const [ax, ay] = pts[l.a]!;
        const [bx, by] = pts[l.b]!;
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const lab = l.w === 'ss' ? 'S–S' : l.w === 'ionic' ? '+ −' : '';
        if (lab) {
          g.save();
          g.fillStyle = t.dark ? '#141b26' : '#ffffff';
          roundRect(g, mx - 16, my - 9, 32, 18, 9);
          g.fill();
          g.restore();
          text(lab, mx, my + 0.5, { size: 12.5, weight: 800, align: 'center', base: 'middle', color: linkCol(l.w) });
        }
      }
      text('N', pts[0]![0] - R - 4, pts[0]![1], { size: 13, weight: 800, align: 'right', base: 'middle', color: t.muted });
      text('C', pts[n - 1]![0] + R + 4, pts[n - 1]![1], { size: 13, weight: 800, align: 'left', base: 'middle', color: t.muted });
    }

    function drawQuaternary(x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const narrowQ = w < 500;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const ry = Math.min(h * 0.28, 105);
      const rx = Math.min(w * 0.26, ry * 1.45);
      const subs: [number, number, string, string][] = [
        [-1, -1, 'α₁', t.series[0]!],
        [1, -1, 'β₁', t.series[2]!],
        [-1, 1, 'β₂', t.series[2]!],
        [1, 1, 'α₂', t.series[0]!],
      ];
      for (const [sx, sy, lab, col] of subs) {
        const px = cx + sx * rx * 0.82;
        const py = cy + sy * ry * 0.78;
        g.save();
        const light = g.createRadialGradient(px - rx * 0.3, py - ry * 0.4, 0, px, py, rx * 1.05);
        light.addColorStop(0, mixColor(col, '#ffffff', 0.72));
        light.addColorStop(0.6, mixColor(col, '#ffffff', 0.32));
        light.addColorStop(1, mixColor(col, '#000000', 0.2));
        g.shadowColor = 'rgba(10,20,40,0.3)';
        g.shadowBlur = 16;
        g.shadowOffsetY = 5;
        g.fillStyle = light;
        // Umriss leicht gewellt, wie eine geknäuelte Kette
        g.beginPath();
        for (let k = 0; k <= 72; k++) {
          const a = (k * Math.PI) / 36;
          const m = 0.9 + 0.045 * Math.sin(5 * a + sx) + 0.03 * Math.sin(8 * a + sy * 2);
          const ex = rx * m * Math.cos(a);
          const ey = ry * m * Math.sin(a);
          const tilt = sx * sy * 0.25;
          const X = px + ex * Math.cos(tilt) - ey * Math.sin(tilt);
          const Y = py + ex * Math.sin(tilt) + ey * Math.cos(tilt);
          k ? g.lineTo(X, Y) : g.moveTo(X, Y);
        }
        g.closePath();
        g.fill();
        g.restore();
        // Häm: flache Scheibe mit Eisen in der Mitte
        const hx = px + sx * rx * 0.34;
        const hy = py - sy * ry * 0.12;
        g.save();
        g.translate(hx, hy);
        g.rotate(-0.35 * sx);
        g.fillStyle = t.series[1]!;
        g.strokeStyle = mixColor(t.series[1]!, '#000000', 0.35);
        roundRect(g, -17, -8, 34, 16, 5);
        g.fill();
        g.stroke();
        g.restore();
        drawSphere(g, hx, hy, 6, atomColor(atomColorsFor(t), 'Fe'), { dark: t.dark });
        text(lab, px - sx * rx * 0.25, py + sy * ry * 0.15, { size: narrowQ ? 19 : 26, weight: 800, align: 'center', base: 'middle', color: '#10182a' });
      }
      text(tx('■ Häm mit Fe²⁺', '■ Haem with Fe²⁺'), x + w, y + h + 10, { size: 12.5, weight: 700, align: 'right', color: t.series[1] });
      text(tx('Hämoglobin', 'Haemoglobin'), x, y + h + 10, { size: 14, weight: 800, align: 'left', color: t.text });
    }

    function drawStructure(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const lv = (LEVELS.includes(p.st as Level) ? p.st : 'primaer') as Level;
      const info = LEVEL_INFO[lv];
      // Stufen
      const chipW = (W - 2 * pad - 18) / 4;
      const chipH = narrow ? 28 : 30;
      LEVELS.forEach((l, i) => {
        const x = pad + i * (chipW + 6);
        g.save();
        g.fillStyle = l === lv ? t.series[0]! : withAlpha(t.text, 0.08);
        roundRect(g, x, pad, chipW, chipH, chipH / 2);
        g.fill();
        g.restore();
        const lab = narrow ? LEVEL_INFO[l].title[lang()].replace(/struktur$/, '').replace(/ structure$/, '') : LEVEL_INFO[l].title[lang()];
        text(lab, x + chipW / 2, pad + chipH / 2 + 0.5, { size: fitSize(lab, narrow ? 12.5 : 14, 700, chipW - 8), weight: 700, align: 'center', base: 'middle', color: l === lv ? labelColorOn(t.series[0]!, t) : t.text });
      });
      const hero: Box = { x: pad, y: pad + chipH + gap, w: W - 2 * pad, h: narrow ? H * 0.52 : H * 0.56 };
      drawModelStage(g, hero, t, t.series[0]!);
      const side = !narrow && lv === 'tertiaer' ? 216 : 0;
      const ax = hero.x + inner;
      const ay = hero.y + 14;
      const aw = hero.w - 2 * inner;
      const ah = hero.h - 28;
      if (lv === 'primaer') drawPrimary(ax, ay + 10, aw, ah - 20);
      else if (lv === 'sekundaer') drawSecondary(ax, ay + 6, aw, ah - 18);
      else if (lv === 'tertiaer') {
        drawTertiary(ax + 8, ay, aw - side - 16, ah - (narrow ? 50 : 0), 0, null, 0);
        if (narrow) legend({ x: ax, y: hero.y + hero.h - 50, w: aw, h: 44 }, 2, null, 0);
        else legend({ x: ax + aw - side, y: ay + 14, w: side, h: 130 }, 1, null, 0);
      } else drawQuaternary(ax, ay, aw, ah - 16);
      const card: Box = { x: pad, y: hero.y + hero.h + gap, w: hero.w, h: H - pad - hero.y - hero.h - gap };
      drawCard(g, card, t, t.series[0]!);
      const cw = card.w - 2 * inner;
      text(info.title[lang()], card.x + inner, card.y + 27, { size: 17, weight: 800, color: t.series[0] });
      const y = para(info.text[lang()], card.x + inner, card.y + 50, cw, 14);
      para(`${tx('Zusammengehalten durch', 'Held together by')}: ${info.bonds[lang()]}`, card.x + inner, y + 3, cw, 14, { weight: 700, color: t.series[4] });
    }

    /** Legende der Wechselwirkungen; gebrochene sind blass und durchgestrichen */
    function legend(r: Box, cols: 1 | 2, agent: Agent | null, strength: number): void {
      const t = th();
      const g = surface.g;
      const rowH = r.h / Math.ceil(INTERACTIONS.length / cols);
      INTERACTIONS.forEach((w, i) => {
        const x = r.x + (r.w / cols) * (i % cols);
        const y = r.y + rowH * (Math.floor(i / cols) + 0.5);
        const ok = agent ? intact(agent, strength, w) : true;
        g.save();
        g.strokeStyle = linkCol(w);
        g.lineWidth = w === 'ss' ? 4 : 2.5;
        if (w === 'hbond') g.setLineDash([4, 4]);
        if (w === 'hydrophob') g.setLineDash([1.5, 4]);
        g.globalAlpha = ok ? 1 : 0.35;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 20, y);
        g.stroke();
        g.restore();
        const name = INTERACTION_NAME[w][lang()];
        const lab = cols === 2 ? name.replace(/ \(.*\)$/, '') : name;
        const size = fitSize(lab, 13, 650, r.w / cols - 30);
        text(lab, x + 26, y, { size, weight: 650, base: 'middle', color: ok ? t.text : t.muted });
        if (ok) return;
        const lw = textW(lab, size, 650);
        g.save();
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x + 24, y);
        g.lineTo(x + 28 + lw, y);
        g.stroke();
        g.restore();
      });
    }

    /* -------------------------------------------------------------- */
    /* Denaturierung                                                  */
    /* -------------------------------------------------------------- */

    function drawDenat(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const width = W - 2 * pad;
      const agent = (p.dm in AGENTS ? p.dm : 'hitze') as Agent;
      const s = p.ds / 100;
      const u = unfolding(agent, s);
      const broken = INTERACTIONS.filter((w) => !intact(agent, s, w));
      const head = u < 0.05 ? tx('Natives Protein: gefaltet und funktionsfähig', 'Native protein: folded and functional') : u < 0.6 ? tx('Teilweise entfaltet', 'Partly unfolded') : tx('Denaturiert: Kette entfaltet, Funktion verloren', 'Denatured: chain unfolded, function lost');
      const headCol = u < 0.05 ? t.series[2]! : t.series[1]!;
      const hero: Box = { x: pad, y: pad, w: narrow ? width : width - 236 - gap, h: narrow ? H * 0.44 : H * 0.65 };
      drawModelStage(g, hero, t, headCol);
      const agentTxt = `${AGENTS[agent].name[lang()]}: ${num(p.ds, 0)} %`;
      text(agentTxt.charAt(0).toUpperCase() + agentTxt.slice(1), hero.x + inner, hero.y + 27, { size: 16, weight: 800, color: t.series[1] });
      drawTertiary(hero.x + inner + 8, hero.y + 30, hero.w - 2 * inner - 16, hero.h - 40, u, agent, s);
      // Wechselwirkungen, bei Hitze dazu das Ei: roh oder gekocht
      const side: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: width, h: 62 } : { x: hero.x + hero.w + gap, y: pad, w: 236, h: hero.h };
      drawCard(g, side, t);
      if (narrow) legend({ x: side.x + inner, y: side.y + 6, w: side.w - 2 * inner, h: side.h - 12 }, 2, agent, s);
      else {
        text(tx('Wechselwirkungen', 'Interactions'), side.x + 16, side.y + 27, { size: 14, weight: 750 });
        legend({ x: side.x + 16, y: side.y + 38, w: side.w - 28, h: 112 }, 1, agent, s);
      }
      const card: Box = { x: pad, y: narrow ? side.y + side.h + gap : hero.y + hero.h + gap, w: width, h: 0 };
      card.h = H - pad - card.y;
      drawCard(g, card, t, headCol);
      const cooked = u >= 0.6;
      const egg = agent === 'hitze' ? image(cooked ? 'gekocht' : 'eiklar') : null;
      let cw = card.w - 2 * inner;
      if (egg) {
        const cap = cooked ? tx('gekochtes Ei', 'boiled egg') : tx('rohes Eiklar', 'raw egg white');
        const box: Box = narrow ? { x: card.x + card.w - 96, y: card.y + card.h - 104, w: 84, h: 78 } : { x: side.x + 40, y: side.y + 160, w: side.w - 80, h: side.h - 194 };
        drawImageFit(g, egg, box);
        text(cap, box.x + box.w / 2, box.y + box.h + 17, { size: 12.5, weight: 650, align: 'center', color: t.muted });
      }
      text(head, card.x + inner, card.y + 27, { size: fitSize(head, 17, 800, cw), weight: 800, color: headCol });
      let y = card.y + 49;
      const fs = 13;
      const lines = [
        broken.length ? `${tx('Gebrochen', 'Broken')}: ${broken.map((w) => INTERACTION_NAME[w][lang()]).join(', ')}.` : tx('Alle Wechselwirkungen sind intakt.', 'All interactions are intact.'),
        tx('Die Peptidbindungen bleiben erhalten – die Primärstruktur ändert sich nicht. Meist ist die Denaturierung nicht umkehrbar.', 'The peptide bonds remain – the primary structure does not change. Denaturation is usually irreversible.'),
        AGENTS[agent].example[lang()],
      ];
      lines.forEach((ln, i) => {
        if (narrow && egg && i === lines.length - 1) cw -= 96;
        y = para(ln, card.x + inner, y, cw, fs) + 1;
      });
    }

    /* -------------------------------------------------------------- */
    /* Nachweise                                                      */
    /* -------------------------------------------------------------- */

    /** Foto je Probe im Nachweis */
    const SAMPLE_PHOTO: Partial<Record<string, string>> = { eiklar: 'eiklar', gelatine: 'gelatine', staerke: 'staerke', wasser: 'wasser' };

    function drawTests(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const { narrow, pad, gap, inner } = frame(W);
      const width = W - 2 * pad;
      const test = (p.tst in TESTS ? p.tst : 'biuret') as Test;
      const info = TESTS[test];
      const posCol = substanceColor(test === 'biuret' ? 'biuretPositive' : test === 'xantho' ? 'xanthoproteicPositive' : 'ninhydrinPositive', t);
      const negCol = test === 'biuret' ? substanceColor('copperSolution', t) : mixColor(water(), '#ffffff', t.dark ? 0.25 : 0.6);
      const colorOf = (s: (typeof SAMPLES)[number]): string => {
        const res = testResult(test, s);
        return res === 'pos' ? posCol : res === 'weak' ? mixColor(posCol, '#ffffff', 0.5) : negCol;
      };
      const top: Box = { x: pad, y: pad, w: width, h: narrow ? H * 0.68 : H * 0.7 };
      drawCard(g, top, t);
      const scene: Box = narrow ? { x: top.x + 1, y: top.y + 1, w: top.w - 2, h: top.h * 0.45 } : { x: top.x + 1, y: top.y + 1, w: top.w * 0.56, h: top.h - 2 };
      g.save();
      roundRect(g, top.x + 1, top.y + 1, top.w - 2, top.h - 2, 12);
      g.clip();
      g.beginPath();
      g.rect(scene.x, scene.y, scene.w, scene.h);
      g.clip();
      drawLabBench(g, { ...scene, top: scene.y + scene.h * 0.7, theme: t, image: image('bench') });
      const bottom = scene.y + scene.h * 0.95;
      const rackW = fitTubeRack(5, scene.w * 0.94, bottom - scene.y - 8);
      drawTubeRack(g, {
        x: scene.x + (scene.w - rackW) / 2,
        bottom,
        w: rackW,
        holes: 5,
        theme: t,
        image: image('rack'),
        tube: (i, s) => drawTestTube(g, { x: s.x, y: s.bottom, h: Math.min(s.h, s.bottom - scene.y - 6), w: s.w, theme: t, level: 0.55, liquid: colorOf(SAMPLES[i]!) }),
      });
      g.restore();
      // Ergebnisse in der Reihenfolge der Gläser, mit Foto der Probe
      const lx = narrow ? top.x + inner : scene.x + scene.w + 18;
      const lw = top.x + top.w - inner - lx;
      let y = narrow ? scene.y + scene.h + 25 : top.y + 32;
      const nm = info.name[lang()].charAt(0).toUpperCase() + info.name[lang()].slice(1);
      text(nm, lx, y, { size: fitSize(nm, 18, 800, lw), weight: 800, color: t.series[0] });
      y = para(info.reagent[lang()], lx, y + 20, lw, 13, { weight: 600, color: t.muted }) + (narrow ? 0 : 6);
      const step = Math.min(46, (top.y + top.h - 6 - y) / SAMPLES.length);
      SAMPLES.forEach((s, i) => {
        const cy = y + step * i + step * 0.38;
        const res = testResult(test, s);
        g.save();
        g.fillStyle = colorOf(s);
        g.strokeStyle = t.axis;
        g.beginPath();
        g.arc(lx + 7, cy, 6.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
        const pic = SAMPLE_PHOTO[s] ? image(SAMPLE_PHOTO[s]!) : null;
        const ps = Math.min(40, step - 3);
        if (pic) drawImageFit(g, pic, { x: lx + 21, y: cy - ps / 2, w: ps, h: ps });
        const name = SAMPLE_NAME[s][lang()];
        text(name.charAt(0).toUpperCase() + name.slice(1), lx + 27 + ps, cy, { size: 14, weight: 650, base: 'middle' });
        const out = res === 'pos' ? info.positive[lang()] : res === 'weak' ? tx('schwach', 'weak') : tx('negativ', 'negative');
        text(out, lx + lw, cy, { size: 13.5, weight: 750, align: 'right', base: 'middle', color: res === 'neg' ? t.muted : t.series[1] });
      });
      const card: Box = { x: pad, y: top.y + top.h + gap, w: width, h: H - pad - top.y - top.h - gap };
      drawCard(g, card, t, t.series[0]!);
      const fs = narrow ? 13 : 14;
      y = para(`${tx('Weist nach', 'Detects')}: ${info.detects[lang()]}`, card.x + inner, card.y + 26, card.w - 2 * inner, fs + 0.5, { weight: 700, color: t.series[0] }) + 3;
      const note =
        test === 'biuret'
          ? tx('Glycin hat keine Peptidbindung: Die Lösung bleibt blau wie Kupfersulfat. Stärke und Wasser ebenso.', 'Glycine has no peptide bond: the solution stays blue like copper sulfate. So do starch and water.')
          : test === 'xantho'
            ? tx('Eiklar enthält Tyrosin und Phenylalanin. Gelatine besteht vor allem aus Glycin, Prolin und Hydroxyprolin und färbt sich nur schwach.', 'Egg white contains tyrosine and phenylalanine. Gelatine consists mainly of glycine, proline and hydroxyproline and only turns slightly yellow.')
            : tx('Ninhydrin reagiert mit jeder freien Aminogruppe – auch mit einzelnen Aminosäuren. Damit macht die Kriminalpolizei Fingerabdrücke sichtbar.', 'Ninhydrin reacts with every free amino group – including single amino acids. Police use it to make fingerprints visible.');
      para(note, card.x + inner, y, card.w - 2 * inner, fs);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
        figure: task.show && (!task.show.after || verdict === true || tries >= 2)
          ? (r) => {
              const u = Math.min(56, r.w * 0.2, r.h * 0.3);
              drawAmino(aaById(task.show!.aa), task.show!.ph, r.x + r.w / 2, r.y + r.h / 2, u, u < 44 ? 14 : 19);
            }
          : null,
      });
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

    function updateReadouts(): void {
      const m = mode();
      if (m === 'amino') {
        const q = netCharge(aaById(p.aa), p.ph);
        ctx.readout('q', `${signed(q, 2)} (${FORM_NAME[species(aaById(p.aa), p.ph).form][lang()]})`);
      } else ctx.readout('q', null);
      ctx.readout('M', m === 'peptid' ? `${num(peptide([p.p1, p.p2, p.p3, p.p3 === 'none' ? 'none' : p.p4]).M, 2)} g/mol` : null);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = taskFor(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        const m = mode();
        const key = m === 'amino' ? 'canvasAmino' : m === 'peptid' ? 'canvasPeptide' : m === 'struktur' ? 'canvasStructure' : m === 'denat' ? 'canvasDenat' : m === 'nachweis' ? 'canvasTests' : 'canvasQuiz';
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'pi') {
          ctx.set({ ph: Math.round(isoelectric(aaById(p.aa)) * 10) / 10 });
          return;
        }
        if (id === 'nextAa') {
          const k = AMINO.findIndex((a) => a.id === aaById(p.aa).id);
          ctx.set({ aa: AMINO[(k + 1) % AMINO.length]!.id });
          return;
        }
        if (id === 'nextLevel') {
          const k = LEVELS.indexOf(p.st as Level);
          ctx.set({ st: LEVELS[(k + 1) % LEVELS.length]! });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'peptid') return drawPeptide(W, H);
        if (m === 'struktur') return drawStructure(W, H);
        if (m === 'denat') return drawDenat(W, H);
        if (m === 'nachweis') return drawTests(W, H);
        drawAminoView(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
