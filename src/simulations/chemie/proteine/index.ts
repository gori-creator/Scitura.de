import { defineSimulation, drawImageFit, roundRect, Surface, withAlpha } from '../../../sim-core';
import { atomColor, atomColorsFor, drawTestTube, labelColorOn, liquidColor, mixColor, substanceColor, type ChemTheme } from '../../../sim-core/chem';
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
      text('α', cx + fs * 0.55, cy - fs * 0.55, { size: fs * 0.55, weight: 700, align: 'left', base: 'middle', color: t.muted });
      text('H', cx, cy - d, { size: fs, weight: 700, align: 'center', base: 'middle' });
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
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const a = aaById(p.aa);
      const ph = p.ph;
      const sp = species(a, ph);
      const pi = isoelectric(a);
      // Kopf
      text(`${a.name[lang()]} (${a.three}, ${a.one})`, pad, pad + 14, { size: narrow ? 16 : 19, weight: 800, color: t.series[0] });
      text(CLASS_NAME[a.cls][lang()], pad, pad + (narrow ? 34 : 38), { size: narrow ? 12 : 13, weight: 700, color: classCol(a.cls) });
      // Formel
      const fs = narrow ? 17 : 21;
      const d = narrow ? 44 : 56;
      const fx = narrow ? W / 2 : W * 0.25;
      const fy = narrow ? pad + 108 : pad + 140;
      drawAmino(a, ph, fx, fy, d, fs);
      const formTxt = `${tx('Bei', 'At')} pH ${num(ph, 1)}: ${FORM_NAME[sp.form][lang()]}${sp.charge !== 0 ? ` (${sp.charge > 0 ? '+' : '−'}${Math.abs(sp.charge) > 1 ? Math.abs(sp.charge) : ''})` : ''}`;
      const fty = fy + d + (narrow ? 36 : 46);
      text(formTxt, fx, fty, { size: fitSize(formTxt, narrow ? 14 : 16, 800, narrow ? W - 2 * pad : W * 0.46), weight: 800, align: 'center', color: t.text });
      const pK = tx('pKₛ', 'pKₐ');
      const pk = [`${pK}(COOH) = ${num(a.pkaC, 2)}`, `${pK}(NH₃⁺) = ${num(a.pkaN, 2)}`];
      if (a.side) pk.push(`${pK}(${tx('Rest', 'side')}) = ${num(a.side.pka, 2)}`);
      const pkTxt = pk.join('  ·  ');
      text(pkTxt, fx, fty + 22, { size: fitSize(pkTxt, narrow ? 11.5 : 12.5, 600, narrow ? W - 2 * pad : W * 0.46), weight: 600, align: 'center', color: t.muted });
      // Ladungskurve
      const gx = narrow ? pad + 30 : W * 0.55;
      const gy = narrow ? fty + 56 : pad + 40;
      const gw = narrow ? W - gx - pad - 4 : W - gx - pad - 4;
      const gh = narrow ? H * 0.2 : H * 0.42;
      const qMax = a.side ? 2 : 1;
      const X = (v: number) => gx + (v / 14) * gw;
      const Y = (q: number) => gy + gh / 2 - (q / qMax) * (gh / 2) * 0.9;
      text(tx('Ladung', 'Charge'), gx - 26, gy - 10, { size: 11.5, weight: 700, color: t.muted });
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
      for (let q = -qMax; q <= qMax; q++) text(q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0', gx - 6, Y(q), { size: 10.5, weight: 500, align: 'right', base: 'middle', color: t.muted });
      for (let v = 0; v <= 14; v += 2) text(String(v), X(v), gy + gh + 13, { size: 10.5, weight: 500, align: 'center', color: t.muted });
      text('pH', gx + gw, gy + gh + 27, { size: 11.5, weight: 700, align: 'right', color: t.muted });
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(X(pi), gy);
      g.lineTo(X(pi), gy + gh);
      g.stroke();
      g.restore();
      text(`pI = ${num(pi, 2)}`, X(pi) + (pi > 10 ? -5 : 5), gy + 10, { size: 11.5, weight: 800, align: pi > 10 ? 'right' : 'left', color: t.series[4] });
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
      let y = gy + gh + (narrow ? 44 : 50);
      const ex = gx;
      const ew = gw;
      const mig = migration(a, ph);
      g.save();
      g.fillStyle = withAlpha(t.text, 0.06);
      roundRect(g, ex, y - 12, ew, 24, 6);
      g.fill();
      g.restore();
      text(tx('− Kathode', '− cathode'), ex + 8, y, { size: 11, weight: 700, base: 'middle', color: minusCol() });
      text(tx('Anode +', 'anode +'), ex + ew - 8, y, { size: 11, weight: 700, align: 'right', base: 'middle', color: plusCol() });
      const mx = ex + ew / 2;
      g.save();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(mx, y, 6, 0, Math.PI * 2);
      g.fill();
      if (mig !== 0) {
        const dir = mig > 0 ? -1 : 1;
        g.strokeStyle = t.series[0]!;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(mx + dir * 10, y);
        g.lineTo(mx + dir * 40, y);
        g.stroke();
        g.beginPath();
        g.moveTo(mx + dir * 46, y);
        g.lineTo(mx + dir * 38, y - 5);
        g.lineTo(mx + dir * 38, y + 5);
        g.closePath();
        g.fill();
      }
      g.restore();
      y += 28;
      const q = netCharge(a, ph);
      const msg =
        mig === 0
          ? tx(`Am isoelektrischen Punkt ist die mittlere Ladung null (${signed(q, 2)}): Die Aminosäure wandert im elektrischen Feld nicht und ist am schlechtesten löslich.`, `At the isoelectric point the mean charge is zero (${signed(q, 2)}): the amino acid does not move in an electric field and is least soluble.`)
          : mig > 0
            ? tx(`Mittlere Ladung ${signed(q, 2)}: Die Aminosäure wandert zur Kathode (−). Der pH-Wert liegt unter dem pI.`, `Mean charge ${signed(q, 2)}: the amino acid moves to the cathode (−). The pH is below the pI.`)
            : tx(`Mittlere Ladung ${signed(q, 2)}: Die Aminosäure wandert zur Anode (+). Der pH-Wert liegt über dem pI.`, `Mean charge ${signed(q, 2)}: the amino acid moves to the anode (+). The pH is above the pI.`);
      const fs2 = narrow ? 12 : 13.5;
      g.font = `500 ${fs2}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(msg, ex, y, ew, fs2 * 1.4);
    }

    /* -------------------------------------------------------------- */
    /* Peptidbindung                                                  */
    /* -------------------------------------------------------------- */

    function drawPeptide(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const pp = peptide([p.p1, p.p2, p.p3, p.p4 === 'none' || p.p3 === 'none' ? 'none' : p.p4]);
      const n = pp.seq.length;
      const title = `${pp.name}  (${pp.oneLetter})`;
      text(title, pad, pad + 14, { size: narrow ? 17 : 20, weight: 800, color: t.series[0] });
      const kind = n === 2 ? tx('Dipeptid', 'dipeptide') : n === 3 ? tx('Tripeptid', 'tripeptide') : tx('Tetrapeptid', 'tetrapeptide');
      text(kind, pad, pad + (narrow ? 34 : 38), { size: 13, weight: 700, color: t.muted });
      // Perlenkette
      const by = pad + (narrow ? 82 : 96);
      const R = narrow ? 22 : 30;
      const span = narrow ? W - 2 * pad - 2 * R : Math.min(W - 2 * pad - 2 * R, (n - 1) * 150);
      const x0 = W / 2 - span / 2;
      const step = n > 1 ? span / (n - 1) : 0;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.6);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, by);
      g.lineTo(x0 + span, by);
      g.stroke();
      g.restore();
      pp.seq.forEach((a, i) => {
        const x = x0 + i * step;
        g.save();
        const fill = classCol(a.cls);
        g.fillStyle = fill;
        g.beginPath();
        g.arc(x, by, R, 0, Math.PI * 2);
        g.fill();
        g.restore();
        text(a.three, x, by + 1, { size: narrow ? 12 : 15, weight: 800, align: 'center', base: 'middle', color: labelColorOn(fill, t) });
        if (i < n - 1) {
          const mx = x + step / 2;
          g.save();
          g.fillStyle = t.bg;
          g.strokeStyle = t.series[4]!;
          g.lineWidth = 1.5;
          // Pille so breit wie der Text (11 px); ist kein Platz, bleibt sie ohne Text
          const w = Math.min(54, step - 2 * R - 4);
          roundRect(g, mx - w / 2, by - 10, w, 20, 10);
          g.fill();
          g.stroke();
          g.restore();
          if (w >= 48) text('CO–NH', mx, by + 0.5, { size: 11, weight: 800, align: 'center', base: 'middle', color: t.series[4] });
        }
      });
      text(tx('N-Ende', 'N-terminus'), x0, by + R + 16, { size: 11.5, weight: 700, align: 'center', color: t.muted });
      text(tx('C-Ende', 'C-terminus'), x0 + span, by + R + 16, { size: 11.5, weight: 700, align: 'center', color: t.muted });
      // Formel
      let y = by + R + (narrow ? 44 : 52);
      const parts: string[] = [];
      pp.seq.forEach((a, i) => {
        const res = a.r === 'H' ? 'CH₂' : `CH(${a.r})`;
        parts.push(`${i === 0 ? 'H₂N–' : 'NH–'}${res}–${i === n - 1 ? 'COOH' : 'CO'}`);
      });
      const fs = narrow ? 13 : 16;
      const full = parts.join('–');
      const maxW = W - 2 * pad;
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
        text(ln, pad, y, { size: fitSize(ln, fs, 700, maxW), weight: 700, color: t.text });
        y += fs * 1.5;
      }
      g.font = `700 ${narrow ? 12 : 13.5}px ${t.font}`;
      g.fillStyle = t.series[4]!;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(tx('Peptidbindung: –CO–NH– (Amidgruppe), entsteht durch Kondensation', 'Peptide bond: –CO–NH– (amide group), formed by condensation'), pad, y, maxW, (narrow ? 12 : 13.5) * 1.4) + (narrow ? 8 : 14);
      // Bilanz
      const eq = `${pp.seq.map((a) => a.three).join(' + ')} → ${pp.name} + ${pp.water} H₂O`;
      text(eq, pad, y, { size: fitSize(eq, narrow ? 13.5 : 16, 800, maxW), weight: 800, color: t.text });
      y += narrow ? 24 : 30;
      const msum = pp.seq.map((a) => num(a.M, 2)).join(' + ');
      const mtxt = `M = ${msum} − ${pp.water} · ${num(M_WATER, 2)} = ${num(pp.M, 2)} g/mol`;
      g.font = `600 ${narrow ? 12.5 : 14.5}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(mtxt, pad, y, maxW, (narrow ? 12.5 : 14.5) * 1.4) + (narrow ? 6 : 10);
      g.font = `500 ${narrow ? 12 : 13.5}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(tx(`${pp.bonds} Peptidbindung${pp.bonds === 1 ? '' : 'en'}, ${pp.water} Wassermolekül${pp.water === 1 ? '' : 'e'} abgespalten. Mit 20 Aminosäuren gibt es 20${supNum(n)} = ${(20 ** n).toLocaleString('de-DE')} verschiedene Peptide dieser Länge. Die Formel zeigt die ungeladene Schreibweise; in Wasser liegen die Enden als NH₃⁺ und COO⁻ vor.`, `${pp.bonds} peptide bond${pp.bonds === 1 ? '' : 's'}, ${pp.water} water molecule${pp.water === 1 ? '' : 's'} released. With 20 amino acids there are 20${supNum(n)} = ${(20 ** n).toLocaleString('en-GB')} different peptides of this length. The formula shows the uncharged notation; in water the ends are present as NH₃⁺ and COO⁻.`), pad, y, Math.min(maxW, 700), (narrow ? 12 : 13.5) * 1.42);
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
      const R = Math.min(narrow ? 19 : 22, (w / cols) * 0.38);
      const pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / cols);
        const c = i % cols;
        const cc = row % 2 ? cols - 1 - c : c;
        const px = x + (w * (cc + 0.5)) / cols;
        const py = y + (h * (row + 0.5)) / rows + Math.sin(i * 1.1) * R * 0.5;
        pts.push([px, py]);
      }
      const g = surface.g;
      g.save();
      g.strokeStyle = withAlpha(th().text, 0.5);
      g.lineWidth = 3;
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
      g.restore();
      pts.forEach(([px, py], i) => {
        g.save();
        const fill = classCol(INSULIN[i]![1]);
        g.fillStyle = fill;
        g.beginPath();
        g.arc(px, py, R, 0, Math.PI * 2);
        g.fill();
        g.restore();
        text(INSULIN[i]![0], px, py + 0.5, { size: R * 0.62, weight: 800, align: 'center', base: 'middle', color: labelColorOn(fill, th()) });
      });
      text(tx('N-Ende', 'N-terminus'), pts[0]![0], pts[0]![1] - R - 6, { size: 11, weight: 700, align: 'center', color: th().muted });
      text(tx('C-Ende …', 'C-terminus …'), pts[n - 1]![0], pts[n - 1]![1] + R + 14, { size: 11, weight: 700, align: 'center', color: th().muted });
    }

    function drawSecondary(x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const narrow = w < 500;
      // Helix
      const hx = x + w * 0.25;
      const hw = Math.min(w * 0.16, 60);
      const top = y + 24;
      const bottom = y + h - 10;
      const turns = 4;
      const N = 160;
      const P = (k: number): [number, number, number] => {
        const a = (k / N) * turns * Math.PI * 2;
        return [hx + hw * Math.sin(a), top + ((bottom - top) * k) / N, Math.cos(a)];
      };
      for (const pass of [0, 1]) {
        g.save();
        g.lineWidth = narrow ? 5 : 7;
        g.lineCap = 'round';
        for (let k = 0; k < N; k++) {
          const [x1, y1, z1] = P(k);
          const [x2, y2] = P(k + 1);
          if ((z1 >= 0) !== (pass === 1)) continue;
          g.strokeStyle = pass ? t.series[0]! : withAlpha(t.series[0]!, 0.35);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
        }
        g.restore();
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
      text(tx('α-Helix', 'α-helix'), hx, y + 10, { size: 13, weight: 800, align: 'center', color: t.series[0] });
      // Faltblatt
      const fx = x + w * 0.52;
      const fw = w * 0.44;
      const rows = 3;
      const sy = (r: number) => y + 50 + ((h - 80) * r) / (rows - 1);
      const zig = narrow ? 6 : 9;
      const nZ = 8;
      for (let r = 0; r < rows; r++) {
        const dir = r % 2 ? -1 : 1;
        const yy = sy(r);
        g.save();
        g.strokeStyle = t.series[2]!;
        g.fillStyle = t.series[2]!;
        g.lineWidth = narrow ? 4 : 5;
        g.lineJoin = 'round';
        g.beginPath();
        for (let k = 0; k <= nZ; k++) {
          const xx = dir > 0 ? fx + (fw * k) / nZ : fx + fw - (fw * k) / nZ;
          const y2 = yy + (k % 2 ? -zig : zig);
          k ? g.lineTo(xx, y2) : g.moveTo(xx, y2);
        }
        g.stroke();
        const ex = dir > 0 ? fx + fw : fx;
        g.beginPath();
        g.moveTo(ex + dir * 10, yy + zig);
        g.lineTo(ex - dir * 4, yy + zig - 9);
        g.lineTo(ex - dir * 4, yy + zig + 9);
        g.closePath();
        g.fill();
        g.restore();
        if (r < rows - 1) {
          g.save();
          g.setLineDash([3, 3]);
          g.strokeStyle = t.series[4]!;
          g.lineWidth = 1.5;
          for (let k = 1; k < nZ; k += 2) {
            const xx = fx + (fw * k) / nZ;
            g.beginPath();
            g.moveTo(xx, yy + zig + 4);
            g.lineTo(xx, sy(r + 1) - zig - 4);
            g.stroke();
          }
          g.restore();
        }
      }
      text(tx('β-Faltblatt', 'β-sheet'), fx + fw / 2, y + 10, { size: 13, weight: 800, align: 'center', color: t.series[2] });
      text(tx('┅ Wasserstoffbrücken C=O···H–N', '┅ hydrogen bonds C=O···H–N'), fx + fw / 2, y + h + 6, { size: 11.5, weight: 700, align: 'center', color: t.series[4] });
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
      const R = Math.min(w, h) * 0.035 + 3;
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
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const lab = l.w === 'ss' ? 'S–S' : l.w === 'ionic' ? '+ −' : '';
        if (lab) {
          g.save();
          g.fillStyle = t.bg;
          roundRect(g, mx - 16, my - 9, 32, 18, 9);
          g.fill();
          g.restore();
          text(lab, mx, my + 0.5, { size: 11, weight: 800, align: 'center', base: 'middle', color: linkCol(l.w) });
        }
      }
      // Kette
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 3;
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
      g.restore();
      pts.forEach(([px, py], i) => {
        g.save();
        g.fillStyle = classCol(BEAD_CLASS[i]!);
        g.beginPath();
        g.arc(px, py, R, 0, Math.PI * 2);
        g.fill();
        g.restore();
      });
      text('N', pts[0]![0] - R - 4, pts[0]![1], { size: 11, weight: 800, align: 'right', base: 'middle', color: t.muted });
      text('C', pts[n - 1]![0] + R + 4, pts[n - 1]![1], { size: 11, weight: 800, align: 'left', base: 'middle', color: t.muted });
    }

    function drawQuaternary(x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = Math.min(w * 0.2, 120);
      const ry = Math.min(h * 0.22, 80);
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
        g.fillStyle = withAlpha(col, 0.3);
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(px, py, rx * 0.86, ry * 0.86, sx * sy * 0.3, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = t.series[1]!;
        g.fillRect(px + sx * rx * 0.3 - 8, py - sy * ry * 0.2 - 5, 16, 10);
        g.restore();
        text(lab, px - sx * rx * 0.2, py + sy * ry * 0.2, { size: 16, weight: 800, align: 'center', base: 'middle', color: col });
      }
      text(tx('■ Häm (Fe²⁺)', '■ haem (Fe²⁺)'), x + w, y + h + 4, { size: 11.5, weight: 700, align: 'right', color: t.series[1] });
      text(tx('Hämoglobin', 'Haemoglobin'), x, y + h + 4, { size: 12, weight: 800, align: 'left', color: t.text });
    }

    function drawStructure(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const lv = (LEVELS.includes(p.st as Level) ? p.st : 'primaer') as Level;
      const info = LEVEL_INFO[lv];
      // Stufen
      const chipW = (W - 2 * pad - 18) / 4;
      LEVELS.forEach((l, i) => {
        const x = pad + i * (chipW + 6);
        g.save();
        g.fillStyle = l === lv ? t.series[0]! : withAlpha(t.text, 0.08);
        roundRect(g, x, pad, chipW, 26, 13);
        g.fill();
        g.restore();
        const lab = narrow ? LEVEL_INFO[l].title[lang()].replace(/struktur$/, '').replace(/ structure$/, '') : LEVEL_INFO[l].title[lang()];
        text(lab, x + chipW / 2, pad + 13.5, { size: fitSize(lab, narrow ? 11 : 13, 700, chipW - 8), weight: 700, align: 'center', base: 'middle', color: l === lv ? labelColorOn(t.series[0]!, t) : t.text });
      });
      const ax = pad;
      const ay = pad + 42;
      const aw = W - 2 * pad;
      const ah = narrow ? H * 0.42 : H * 0.52;
      if (lv === 'primaer') drawPrimary(ax, ay, aw, ah);
      else if (lv === 'sekundaer') drawSecondary(ax, ay, aw, ah - 14);
      else if (lv === 'tertiaer') drawTertiary(ax + (narrow ? 0 : 20), ay, narrow ? aw : aw - 240, ah, 0, null, 0);
      else drawQuaternary(ax, ay, aw, ah - 16);
      let y = ay + ah + (narrow ? 26 : 32);
      text(info.title[lang()], pad, y, { size: narrow ? 15 : 18, weight: 800, color: t.series[0] });
      y += narrow ? 20 : 24;
      const fs = narrow ? 12.5 : 14;
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(info.text[lang()], pad, y, Math.min(W - 2 * pad, 720), fs * 1.42);
      g.font = `700 ${fs}px ${t.font}`;
      g.fillStyle = t.series[4]!;
      wrapText(`${tx('Zusammengehalten durch', 'Held together by')}: ${info.bonds[lang()]}`, pad, y + 2, Math.min(W - 2 * pad, 720), fs * 1.42);
      if (lv === 'tertiaer') legend(W, pad, ay, narrow, null, 0);
    }

    function legend(W: number, pad: number, y0: number, narrow: boolean, agent: Agent | null, strength: number): void {
      const t = th();
      const x = narrow ? pad : W - pad - 190;
      let y = narrow ? y0 : y0 + 6;
      if (narrow) return;
      for (const w of INTERACTIONS) {
        const ok = agent ? intact(agent, strength, w) : true;
        const g = surface.g;
        g.save();
        g.strokeStyle = linkCol(w);
        g.lineWidth = w === 'ss' ? 4 : 2.5;
        if (w === 'hbond') g.setLineDash([4, 4]);
        if (w === 'hydrophob') g.setLineDash([1.5, 4]);
        g.globalAlpha = ok ? 1 : 0.3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 22, y);
        g.stroke();
        g.restore();
        text(INTERACTION_NAME[w][lang()], x + 30, y, { size: 11.5, weight: 700, base: 'middle', color: ok ? t.text : t.muted });
        if (!ok) text(tx('gebrochen', 'broken'), x + 30, y + 14, { size: 10.5, weight: 700, base: 'middle', color: t.series[1] });
        y += ok ? 22 : 34;
      }
    }

    /* -------------------------------------------------------------- */
    /* Denaturierung                                                  */
    /* -------------------------------------------------------------- */

    function drawDenat(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const agent = (p.dm in AGENTS ? p.dm : 'hitze') as Agent;
      const s = p.ds / 100;
      const u = unfolding(agent, s);
      const ax = pad;
      const ay = pad + 26;
      const aw = narrow ? W - 2 * pad : W - 2 * pad - 210;
      const ah = narrow ? H * 0.42 : H * 0.56;
      text(`${AGENTS[agent].name[lang()]}: ${num(p.ds, 0)} %`, pad, pad + 12, { size: 13, weight: 800, color: t.series[1] });
      drawTertiary(ax, ay, aw, ah, u, agent, s);
      legend(W, pad, ay + 10, narrow, agent, s);
      let y = ay + ah + (narrow ? 22 : 30);
      const fs = narrow ? 12.5 : 14;
      const broken = INTERACTIONS.filter((w) => !intact(agent, s, w));
      const head = u < 0.05 ? tx('Natives Protein: gefaltet und funktionsfähig', 'Native protein: folded and functional') : u < 0.6 ? tx('Teilweise entfaltet', 'Partly unfolded') : tx('Denaturiert: Kette entfaltet, Funktion verloren', 'Denatured: chain unfolded, function lost');
      text(head, pad, y, { size: fitSize(head, narrow ? 14.5 : 17, 800, W - 2 * pad), weight: 800, color: u < 0.05 ? t.series[2] : t.series[1] });
      y += narrow ? 20 : 24;
      const lines = [
        broken.length ? `${tx('Gebrochen', 'Broken')}: ${broken.map((w) => INTERACTION_NAME[w][lang()]).join(', ')}.` : tx('Alle Wechselwirkungen sind intakt.', 'All interactions are intact.'),
        tx('Die Peptidbindungen bleiben erhalten – die Primärstruktur ändert sich nicht. Meist ist die Denaturierung nicht umkehrbar.', 'The peptide bonds remain – the primary structure does not change. Denaturation is usually irreversible.'),
        AGENTS[agent].example[lang()],
      ];
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      for (const ln of lines) y = wrapText(ln, pad, y, Math.min(W - 2 * pad, 760), fs * 1.4);
    }

    /* -------------------------------------------------------------- */
    /* Nachweise                                                      */
    /* -------------------------------------------------------------- */

    /** Foto je Probe im Nachweis */
    const SAMPLE_PHOTO: Partial<Record<string, string>> = { eiklar: 'eiklar', gelatine: 'gelatine', staerke: 'staerke', wasser: 'wasser' };

    function drawTests(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const test = (p.tst in TESTS ? p.tst : 'biuret') as Test;
      const info = TESTS[test];
      const posCol = substanceColor(test === 'biuret' ? 'biuretPositive' : test === 'xantho' ? 'xanthoproteicPositive' : 'ninhydrinPositive', t);
      const negCol = test === 'biuret' ? substanceColor('copperSolution', t) : water();
      const tubeH = narrow ? H * 0.3 : H * 0.4;
      const bottom = pad + 30 + tubeH;
      const slotW = (W - 2 * pad) / SAMPLES.length;
      const ps = Math.min(narrow ? 46 : 60, slotW - 8);
      text(`${info.name[lang()]}: ${info.reagent[lang()]}`, pad, pad + 12, { size: fitSize(`${info.name[lang()]}: ${info.reagent[lang()]}`, narrow ? 12.5 : 14, 800, W - 2 * pad), weight: 800, color: t.text });
      SAMPLES.forEach((s, i) => {
        const x = pad + ((W - 2 * pad) * (i + 0.5)) / SAMPLES.length;
        const res = testResult(test, s);
        const col = res === 'pos' ? posCol : res === 'weak' ? mixColor(negCol, posCol, 0.4) : negCol;
        drawTestTube(surface.g, { x, y: bottom, h: tubeH, theme: t, level: 0.45, liquid: col });
        text(SAMPLE_NAME[s][lang()], x, bottom + 18, { size: narrow ? 11 : 13, weight: 700, align: 'center', color: t.text });
        const r = res === 'pos' ? info.positive[lang()] : res === 'weak' ? tx('schwach', 'weak') : '–';
        text(r, x, bottom + 34, { size: narrow ? 10.5 : 12, weight: 800, align: 'center', color: res === 'neg' ? t.muted : t.series[1] });
        // Probe als Foto unter dem Reagenzglas (Glycin: kein Foto)
        const pic = SAMPLE_PHOTO[s] ? (ctx.images.get(SAMPLE_PHOTO[s]!) as (CanvasImageSource & { width: number; height: number }) | null) : null;
        if (pic && pic.width > 0) drawImageFit(surface.g, pic, { x: x - ps / 2, y: bottom + 42, w: ps, h: ps });
      });
      let y = bottom + 42 + ps + (narrow ? 22 : 26);
      const fs = narrow ? 12.5 : 14;
      const g = surface.g;
      g.font = `700 ${fs + 0.5}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(`${tx('Weist nach', 'Detects')}: ${info.detects[lang()]}`, pad, y, Math.min(W - 2 * pad, 760), (fs + 0.5) * 1.4) + 6;
      const note =
        test === 'biuret'
          ? tx('Glycin hat keine Peptidbindung: Die Lösung bleibt blau wie Kupfersulfat. Stärke und Wasser ebenso.', 'Glycine has no peptide bond: the solution stays blue like copper sulfate. So do starch and water.')
          : test === 'xantho'
            ? tx('Eiklar enthält Tyrosin und Phenylalanin. Gelatine besteht vor allem aus Glycin, Prolin und Hydroxyprolin und färbt sich nur schwach.', 'Egg white contains tyrosine and phenylalanine. Gelatine consists mainly of glycine, proline and hydroxyproline and only turns slightly yellow.')
            : tx('Ninhydrin reagiert mit jeder freien Aminogruppe – auch mit einzelnen Aminosäuren. Damit macht die Kriminalpolizei Fingerabdrücke sichtbar.', 'Ninhydrin reacts with every free amino group – including single amino acids. Police use it to make fingerprints visible.');
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(note, pad, y, Math.min(W - 2 * pad, 760), fs * 1.4);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const showW = task.show && !narrow ? W * 0.36 : 0;
      const maxW = Math.min(W - 2 * pad - showW, 760);
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level')}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.show && (!task.show.after || verdict === true || tries >= 2)) {
        const sa = aaById(task.show.aa);
        if (narrow) {
          drawAmino(sa, task.show.ph, W / 2, y + 58, 36, 14);
          y += 128;
        } else drawAmino(sa, task.show.ph, W - pad - showW / 2, pad + 40 + Math.min(110, H * 0.25), Math.min(56, showW * 0.2), 19);
        g.textAlign = 'left';
        g.textBaseline = 'top';
      }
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
        g.fillStyle = t.series[3]!;
        g.fillText(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), pad, y);
        y += 24;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 19 : 23}px ${t.font}`;
        g.fillStyle = verdict ? t.series[2]! : t.series[3]!;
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
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[3]!) : withAlpha(t.muted, 0.25);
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
