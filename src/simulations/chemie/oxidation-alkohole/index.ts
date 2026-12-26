import { defineSimulation, drawCard, drawImageFit, motion, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { buildMolecule, drawBeaker, drawFlame, drawLabBench, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
import {
  ALCOHOLS,
  CLASS_NAME,
  checkTask,
  COMPOUNDS,
  cuoEquation,
  GROUP_NAME,
  hCounts,
  zigzagAtoms,
  oxidationNumber,
  oxStepInfo,
  oxTotal,
  oxWin,
  productAt,
  roman,
  taskFor,
  TEST_EQUATION,
  TEST_SUBSTANCES,
  testResult,
  TESTS,
  type AlcoholId,
  type Compound,
  type OxStep,
  type OxTask,
  type TestId,
} from './model';
import { drawBathPhoto } from './bath-photo';
import { drawOxStage } from './stage';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reaktion' | 'nachweis' | 'ueben';
type Sty = 'voll' | 'skelett' | 'kugel';
const STY_STYLE: Record<Sty, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick' };
const STY_OPTIONS = [
  { value: 'voll', label: L('Strukturformel', 'Structural formula') },
  { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
  { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
];
const TEST_NAME: Record<TestId, { de: string; en: string }> = {
  fehling: L('Fehling-Probe', "Fehling's test"),
  tollens: L('Tollens-Probe (Silberspiegel)', 'Tollens test (silver mirror)'),
  schiff: L('Schiff-Probe', "Schiff's test"),
};

// Feste Stofffarben (unabhängig vom Farbschema)
const CUO = '#262321';
const CU = '#c8683a';
const FEHLING = '#2f63c9';
const CU2O = '#b4441f';
const SCHIFF = '#c22a86';

/**
 * Oxidation von Alkoholen: primäre Alkohole → Aldehyd → Carbonsäure,
 * sekundäre → Keton, tertiäre reagieren nicht; Oxidationszahlen,
 * Kupferoxid-Versuch, Fehling-, Tollens- und Schiff-Probe, Aufgaben.
 */
export default defineSimulation({
  id: 'oxidation-alkohole',
  layout: { aspect: 1.42, aspectNarrow: 0.49 },
  images: { bench: 'labortisch.webp', burner: 'bunsenbrenner.webp', mirror: 'silberspiegel.webp', bath: 'wasserbad.webp' },
  // Der Oxidationsschritt läuft als kurze Animation (Abspielen wiederholt sie)
  animated: true,
  animatedIf: (v) => v.mode === 'reaktion',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reaktion', label: L('Oxidation mit Kupferoxid', 'Oxidation with copper oxide') },
        { value: 'nachweis', label: L('Nachweis von Aldehyden', 'Tests for aldehydes') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reaktion',
    },
    {
      key: 'alk',
      type: 'choice',
      label: L('Alkohol', 'Alcohol'),
      options: ALCOHOLS.map((id) => ({ value: id, label: COMPOUNDS[id]!.name })),
      default: 'ethanol',
      visibleIf: (v) => v.mode === 'reaktion',
    },
    { key: 'stp', type: 'number', label: L('Oxidationsschritt', 'Oxidation step'), min: 0, max: 2, step: 1, default: 0, visibleIf: (v) => v.mode === 'reaktion' },
    { key: 'lupe', type: 'boolean', label: L('Teilchen am Draht zeigen', 'Show particles at the wire'), default: false, visibleIf: (v) => v.mode === 'reaktion' },
    { key: 'sty', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode === 'reaktion' },
    {
      key: 'sub',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: TEST_SUBSTANCES.map((id) => ({ value: id, label: COMPOUNDS[id]!.name })),
      default: 'ethanal',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    {
      key: 'nw',
      type: 'choice',
      label: L('Nachweis', 'Test'),
      options: TESTS.map((id) => ({ value: id, label: TEST_NAME[id] })),
      default: 'fehling',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    { key: 'wm', type: 'boolean', label: L('Im Wasserbad erwärmen', 'Warm in a water bath'), default: false, visibleIf: (v) => v.mode === 'nachweis' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'oxidize', label: L('Oxidieren', 'Oxidise'), primary: true, visibleIf: (v) => v.mode === 'reaktion' },
    { id: 'nextAlc', label: L('Nächster Alkohol', 'Next alcohol'), visibleIf: (v) => v.mode === 'reaktion' },
    { id: 'warm', label: L('Erwärmen', 'Warm'), primary: true, visibleIf: (v) => v.mode === 'nachweis' && !v.wm },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'reaktion'
      ? L('Ein heißer, schwarzer Kupferdraht (Kupferoxid) wird in den Alkohol getaucht. Wird er rot, hat eine Reaktion stattgefunden. Die Zahl am C-Atom ist seine Oxidationszahl.', 'A hot black copper wire (copper oxide) is dipped into the alcohol. If it turns red, a reaction has taken place. The number at the carbon atom is its oxidation number.')
      : v.mode === 'nachweis'
        ? L('Aldehyde lassen sich leicht weiter oxidieren, Ketone nicht. Darauf beruhen die Nachweise.', 'Aldehydes are easily oxidised further, ketones are not. The tests are based on this.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Stoff', 'Substance') },
    { key: 'ox', label: L('Oxidationszahl des C-Atoms', 'Oxidation number of the carbon atom') },
  ],
  presets: [
    { id: 'ethanol', label: L('Ethanol → Ethanal', 'Ethanol → ethanal'), values: { mode: 'reaktion', alk: 'ethanol', stp: 1, sty: 'voll' } },
    { id: 'acid', label: L('Ethanal → Essigsäure', 'Ethanal → acetic acid'), values: { mode: 'reaktion', alk: 'ethanol', stp: 2, sty: 'voll' } },
    { id: 'keton', label: L('Propan-2-ol → Aceton', 'Propan-2-ol → acetone'), values: { mode: 'reaktion', alk: 'propan2ol', stp: 1, sty: 'voll' } },
    { id: 'tert', label: L('Tertiärer Alkohol', 'Tertiary alcohol'), values: { mode: 'reaktion', alk: 'tbutanol', stp: 1, sty: 'voll' } },
    { id: 'fehling', label: L('Fehling-Probe mit Ethanal', "Fehling's test with ethanal"), values: { mode: 'nachweis', sub: 'ethanal', nw: 'fehling', wm: true } },
    { id: 'silber', label: L('Silberspiegel', 'Silver mirror'), values: { mode: 'nachweis', sub: 'propanal', nw: 'tollens', wm: true } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Oxidation von Alkoholen',
      canvasReact: 'Reaktionsgleichung mit Strukturformeln und Oxidationszahlen, Reagenzglas mit Kupferdraht, Steckbrief des Produkts',
      canvasTest: 'Reagenzglas mit Nachweisreagenz, Strukturformel der Probe, Ergebnis und Gleichung',
      canvasQuiz: 'Übungsaufgabe zur Oxidation von Alkoholen',
    },
    en: {
      canvas: 'Oxidation of alcohols',
      canvasReact: 'Reaction equation with structural formulas and oxidation numbers, test tube with copper wire, profile of the product',
      canvasTest: 'Test tube with test reagent, structural formula of the sample, result and equation',
      canvasQuiz: 'Practice task on the oxidation of alcohols',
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
    let colors: AtomColors = readAtomColors();

    let task: OxTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    // Laufende Animation des Oxidationsschritts (nur nach Klick auf „Oxidieren“)
    let anim: { t: number; info: OxStep; step: number } | null = null;
    let startNext = false;
    const stopAnim = (): void => {
      if (!anim) return;
      anim = null;
      ctx.clock.pause();
      ctx.requestRender();
    };
    const startAnim = (): void => {
      const info = oxStepInfo(alc(), step());
      if (!info || prefersReducedMotion() || mode() !== 'reaktion') {
        ctx.clock.pause();
        return;
      }
      anim = { t: 0, info, step: step() };
      ctx.clock.play();
      ctx.requestRender();
    };
    // „Abspielen“ wiederholt die Animation des aktuellen Schritts
    const offClock = ctx.clock.onChange((playing) => {
      if (playing && !anim) startAnim();
    });

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const alc = () => (ALCOHOLS.includes(p.alk as AlcoholId) ? (p.alk as AlcoholId) : 'ethanol');
    const step = () => Math.max(0, Math.min(2, Math.round(p.stp)));
    const nameOf = (c: Compound) => c.name[lang()] + (c.trivial ? ` (${c.trivial[lang()]})` : '');

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    // bottom: unterste erlaubte Grundlinie – passt der Text nicht, fallen ganze Sätze vom Ende her weg (nie mitten im Satz)
    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, bottom?: number): number {
      const g = surface.g;
      if (bottom !== undefined) {
        const count = (s: string): number => {
          let n = 0;
          for (const para of s.split('\n')) {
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
        };
        const sentences: string[] = [];
        const re = /[.!?]\s+(?=[A-ZÄÖÜ])/g;
        let start = 0;
        for (let m = re.exec(t); m; m = re.exec(t)) {
          sentences.push(t.slice(start, m.index + 1));
          start = m.index + m[0].length;
        }
        sentences.push(t.slice(start));
        let k = sentences.length;
        while (k > 0 && y + (count(sentences.slice(0, k).join(' ')) - 1) * lh > bottom) k--;
        if (k === 0) return y;
        t = sentences.slice(0, k).join(' ');
      }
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
      g.font = `${o.weight ?? 600} ${Math.max(11, o.size ?? 12)}px ${th().font}`;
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
      return w > maxW ? Math.max(11, Math.floor((size * maxW) / w)) : size;
    }

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): void {
      const g = surface.g;
      const size = o.maxW ? Math.max(11, fitSize(s, o.size ?? 13, 700, o.maxW)) : (o.size ?? 13);
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.1;
      const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
      roundRect(g, x0, y - size * 0.85, w, size * 1.7, size * 0.85);
      g.fillStyle = withAlpha(th().dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(s, x0 + size * 0.55, y + 0.5);
      g.restore();
    }

    /** Labortisch in abgerundeter Bühne; schneidet auf die Bühne zu (Aufrufer: save/restore) */
    function bench(r: Rect, edge: number): void {
      const g = surface.g;
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.clip();
      drawLabBench(g, { ...r, top: edge, theme: th(), image: image('bench') });
    }

    function toMolecule(c: Compound, sty: Sty): Molecule {
      const h = hCounts(c);
      // Skelettformel als Zickzack-Kette (Knicke = C-Atome), sonst die gerade Lage mit H-Atomen
      const atoms = sty === 'skelett' ? zigzagAtoms(c) : c.atoms;
      return buildMolecule({
        id: c.id,
        name: c.name,
        formula: '',
        atoms: atoms.map(([el, x, y, fixed], i) => {
          if (fixed) return [el, x, y, { hAngles: fixed }] as [string, number, number, { hAngles: number[] }];
          // H-Atome rechtwinklig in die freien Richtungen; am O weg vom Nachbarn
          const nb = c.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => (b[0] === i ? b[1] : b[0]));
          const taken = nb.map((j) => Math.round((Math.atan2(atoms[j]![2] - y, atoms[j]![1] - x) * 180) / Math.PI));
          const away = taken.length === 1 ? ((taken[0]! + 360) % 360) - 180 : 0;
          const order = el === 'O' ? [away, -90, 90, 0, 180] : [-90, 90, 180, 0];
          const free = order.filter((d, k) => order.indexOf(d) === k && !taken.some((t) => Math.abs(((t - d + 540) % 360) - 180) < 30));
          return [el, x, y, { hAngles: free.slice(0, h[i]) }] as [string, number, number, { hAngles: number[] }];
        }),
        bonds: c.bonds.map(([a, b, o]) => [a, b, o ?? 1] as [number, number, 1 | 2]),
      });
    }

    /** Molekül mit hinterlegter funktioneller Gruppe und Oxidationszahl am C-Atom */
    function drawCompound(c: Compound, sty: Sty, box: { x: number; y: number; w: number; h: number }, o: { max?: number; ox?: boolean; dim?: boolean } = {}): void {
      const mol = toMolecule(c, sty);
      const style = STY_STYLE[sty];
      const bond = fitMolecule(mol, style, box.w, box.h * (o.ox ? 0.86 : 1), o.max ?? 52);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const g = surface.g;
      const t = th();
      const pos = moleculeLayout(mol, { style, cx, cy, bond });
      const group = [c.fc, ...c.bonds.filter((b) => b[0] === c.fc || b[1] === c.fc).map((b) => (b[0] === c.fc ? b[1] : b[0])).filter((j) => c.atoms[j]![0] === 'O')];
      g.save();
      if (o.dim) g.globalAlpha = 0.45;
      g.fillStyle = withAlpha(t.series[0]!, 0.15);
      for (const j of group) {
        const q = pos[j]!;
        g.beginPath();
        g.arc(q.x, q.y, bond * 0.62, 0, Math.PI * 2);
        g.fill();
      }
      drawMolecule(g, mol, { style, cx, cy, bond, colors, theme: t, colorLabels: true });
      if (o.ox) {
        const q = pos[c.fc]!;
        const label = roman(oxidationNumber(c, c.fc));
        const fs = Math.max(11, Math.min(15, bond * 0.32));
        g.font = `800 ${Math.max(11, fs)}px ${t.font}`;
        const w = g.measureText(label).width + 8;
        // Schild in die freieste Richtung (nicht auf eine Bindung oder ein Etikett); bevorzugt rechts unten
        const nbAng = mol.bonds.filter((b) => (b.a === c.fc || b.b === c.fc) && (sty !== 'skelett' || Math.max(b.a, b.b) < c.atoms.length)).map((b) => {
          const r = pos[b.a === c.fc ? b.b : b.a]!;
          return Math.atan2(r.y - q.y, r.x - q.x);
        });
        const gap = (a: number) => Math.min(Math.PI, ...nbAng.map((n) => Math.abs(((a - n + 3 * Math.PI) % (2 * Math.PI)) - Math.PI)));
        const dir = [45, 135, 90, -45, -135, -90, 0, 180].map((d) => (d * Math.PI) / 180).reduce((best, a) => (gap(a) > gap(best) + 0.05 ? a : best));
        const dist = bond * 0.62 + w * 0.2;
        const bx = q.x + Math.cos(dir) * dist;
        const by = q.y + Math.sin(dir) * dist;
        g.fillStyle = t.series[1]!;
        roundRect(g, bx - w / 2, by - fs * 0.75, w, fs * 1.5, fs * 0.75);
        g.fill();
        g.fillStyle = t.bg;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, bx, by + 0.5);
      }
      g.restore();
    }

    /** Pfeil von x1 nach x2 auf Höhe y mit Beschriftung oben und unten */
    function arrow(x1: number, x2: number, y: number, above: string, below: string, crossed: boolean): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.strokeStyle = crossed ? t.muted : t.text;
      g.fillStyle = g.strokeStyle;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x1, y);
      g.lineTo(x2 - 8, y);
      g.stroke();
      g.beginPath();
      g.moveTo(x2, y);
      g.lineTo(x2 - 10, y - 5);
      g.lineTo(x2 - 10, y + 5);
      g.closePath();
      g.fill();
      if (crossed) {
        const m = (x1 + x2) / 2;
        g.strokeStyle = t.series[3]!;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(m - 8, y - 8);
        g.lineTo(m + 8, y + 8);
        g.moveTo(m + 8, y - 8);
        g.lineTo(m - 8, y + 8);
        g.stroke();
      }
      g.restore();
      const fs = 12;
      text(above, (x1 + x2) / 2, y - 9, { size: fitSize(above, fs, 700, x2 - x1 + 20), weight: 700, align: 'center' });
      if (below) text(below, (x1 + x2) / 2, y + 20, { size: fitSize(below, fs - 1, 600, x2 - x1 + 20), weight: 600, color: t.muted, align: 'center' });
    }

    /** Reagenzglas mit Flüssigkeit und eingetauchtem Kupferdraht */
    function wireTube(x: number, bottom: number, h: number, wire: string, label: string, labelColor?: string): void {
      const g = surface.g;
      const t = th();
      const geo = drawTestTube(g, { x, y: bottom, h, theme: t, level: 0.45, liquid: mixColor(t.bg, t.dark ? '#9fb4c8' : '#bcd0e2', 0.3) });
      const top = bottom - h - h * 0.25;
      const hw = geo.halfWidth * 0.55;
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      const path = () => {
        g.beginPath();
        g.moveTo(x, top);
        g.lineTo(x, geo.surface - 6);
        const turns = 6;
        const y0 = geo.surface - 2;
        const y1 = bottom - geo.halfWidth - 6;
        for (let k = 0; k <= turns * 8; k++) {
          const f = k / (turns * 8);
          g.lineTo(x + hw * Math.sin(f * turns * Math.PI * 2), y0 + (y1 - y0) * f);
        }
      };
      path();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = Math.max(5, h * 0.036);
      g.stroke();
      path();
      g.strokeStyle = wire;
      g.lineWidth = Math.max(3.4, h * 0.026);
      g.stroke();
      g.restore();
      pill(label, x, bottom + 18, { size: 12, color: labelColor ?? (wire === CU ? t.series[1] : t.text) });
    }

    /** Labortisch mit Becherglas, Reagenzglas und Kupferdraht; der Brenner tritt während der Animation zurück */
    function wireBench(r: Rect, x: number, bottom: number, h: number, wire: string, label: string, labelColor: string | undefined, burner: number): void {
      const g = surface.g;
      const t = th();
      g.save();
      bench(r, bottom - h * 0.12);
      if (burner > 0) {
        const img = image('burner');
        const bh = h * 0.78;
        const bx = r.x + r.w - Math.min(74, r.w * 0.26);
        g.globalAlpha *= burner;
        if (img) {
          const bw = (bh * img.width) / img.height;
          drawFlame(g, { x: bx, y: bottom + 4 - bh, h: h * 0.42, theme: t, time: 0, sooty: 0 });
          g.drawImage(img, bx - bw * 0.5, bottom + 4 - bh, bw, bh);
        } else {
          drawFlame(g, { x: bx, y: bottom - bh * 0.7, h: h * 0.42, theme: t, time: 0, sooty: 0 });
          g.fillStyle = '#8a939d';
          g.fillRect(bx - 6, bottom - bh * 0.7, 12, bh * 0.7);
          roundRect(g, bx - 24, bottom - 10, 48, 12, 4);
          g.fill();
        }
        g.globalAlpha /= burner;
      }
      drawBeaker(g, { x, y: bottom + 5, h: h * 0.56, theme: t, level: 0, marks: false });
      wireTube(x, bottom, h, wire, label, labelColor);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Oxidation mit Kupferoxid                                       */
    /* -------------------------------------------------------------- */

    /** Maße der Reaktionsansicht (gemeinsam für das Ruhebild und die Animation) */
    function reactionGeom(W: number, H: number) {
      const narrow = W < 600;
      const pad = narrow ? 16 : 22;
      const mol: Rect = { x: 8, y: 8, w: W - 16, h: Math.round(H * (narrow ? 0.43 : 0.42)) };
      const y1 = mol.y + mol.h + 10;
      const panel: Rect = narrow ? { x: 8, y: y1, w: W - 16, h: Math.round(H * 0.245) } : { x: 8, y: y1, w: Math.round(W * 0.38), h: H - y1 - 8 };
      const card: Rect = narrow ? { x: 8, y: panel.y + panel.h + 10, w: W - 16, h: H - panel.y - panel.h - 18 } : { x: panel.x + panel.w + 12, y: y1, w: W - panel.w - 28, h: H - y1 - 8 };
      const tubeH = Math.min(210, (panel.h - 44) * 0.8);
      const tubeX = panel.x + (narrow ? 62 : 84);
      const bottom = panel.y + panel.h - 34;
      return { narrow, pad, mol, panel, card, tubeH, tubeX, bottom };
    }

    /** Felder für Ausgangsstoff und Produkt des Schritts s (gleich im Ruhebild und in der Animation) */
    function moleculeBoxes(W: number, H: number, s: number): { from: Rect; to: Rect; max: number; mid: number } {
      const { mol, pad, narrow } = reactionGeom(W, H);
      const y = mol.y + 26;
      const h = mol.h - 34;
      const x = pad;
      const w = W - 2 * pad;
      if (s === 0) return { from: { x, y, w, h }, to: { x, y, w, h }, max: 64, mid: 0 };
      if (narrow) {
        const h2 = (h - 28) / 2;
        return { from: { x, y, w, h: h2 }, to: { x, y: y + h2 + 28, w, h: h2 }, max: 48, mid: y + h2 + 12 };
      }
      const bw = (w - 140) / 2;
      return { from: { x, y, w: bw, h }, to: { x: x + w - bw, y, w: bw, h }, max: 56, mid: y + h / 2 };
    }

    function drawReaction(W: number, H: number, s = step()): void {
      const t = th();
      const geo = reactionGeom(W, H);
      const { narrow, pad } = geo;
      const B = moleculeBoxes(W, H, s);
      const a = alc();
      const sty = p.sty as Sty;
      const cur = productAt(a, s);
      const prev = s > 0 ? productAt(a, s - 1).compound : null;
      const from = prev ?? cur.compound;
      const to = cur.compound;
      const reacted = s > 0 && cur.reacted;
      drawCard(surface.g, geo.mol, t, t.series[0]!);
      const head = s === 0 ? tx('Ausgangsstoff', 'Starting material') : `${s}. ${tx('Oxidationsschritt', 'oxidation step')}`;
      text(head, pad, geo.mol.y + 21, { size: narrow ? 13 : 14, weight: 700, color: t.muted });
      if (s === 0) {
        drawCompound(from, sty, B.from, { ox: true, max: B.max });
      } else if (narrow) {
        drawCompound(from, sty, B.from, { ox: true, max: B.max, dim: !reacted });
        text(reacted ? `↓  + CuO   ·   ${to.cls === 'saeure' ? '− Cu' : '− Cu, − H₂O'}` : tx('↓  keine Reaktion', '↓  no reaction'), W / 2, B.mid + 5, { size: 13, weight: 700, align: 'center', color: reacted ? t.text : t.series[3] });
        if (reacted) drawCompound(to, sty, B.to, { ox: true, max: B.max });
        else {
          surface.g.font = `600 13px ${t.font}`;
          surface.g.fillStyle = t.text;
          surface.g.textAlign = 'left';
          wrapText(tx('Am C-Atom mit der OH-Gruppe sitzt kein H-Atom, das abgegeben werden kann.', 'The carbon atom with the OH group carries no H atom that could be removed.'), B.to.x + 8, B.to.y + 34, B.to.w - 16, 18);
        }
      } else {
        drawCompound(from, sty, B.from, { ox: true, max: B.max, dim: !reacted });
        arrow(B.from.x + B.from.w + 12, B.to.x - 12, B.mid, '+ CuO', reacted ? (to.cls === 'saeure' ? '− Cu' : '− Cu, − H₂O') : tx('keine Reaktion', 'no reaction'), !reacted);
        if (reacted) drawCompound(to, sty, B.to, { ox: true, max: B.max });
        else {
          surface.g.font = `600 13px ${t.font}`;
          surface.g.fillStyle = t.text;
          surface.g.textAlign = 'left';
          wrapText(tx('Am C-Atom mit der OH-Gruppe sitzt kein H-Atom, das abgegeben werden kann.', 'The carbon atom with the OH group carries no H atom that could be removed.'), B.to.x + 10, B.mid - 10, B.to.w - 20, 18);
        }
      }
      const fs = narrow ? 12.5 : 14;
      const show = reacted ? to : from;
      // Reagenzglas
      const wire = s === 0 ? CUO : reacted ? CU : CUO;
      wireBench(geo.panel, geo.tubeX, geo.bottom, geo.tubeH, wire, s === 0 ? tx('CuO, schwarz', 'CuO, black') : reacted ? tx('Cu, kupferrot', 'Cu, copper red') : tx('bleibt schwarz', 'stays black'), undefined, 1);
      // Steckbrief
      drawCard(surface.g, geo.card, t, t.series[0]!);
      const cx = geo.card.x + 14;
      const cw = geo.card.w - 28;
      let cy = geo.card.y + (narrow ? 26 : 32);
      const title = nameOf(show);
      text(title, cx, cy, { size: fitSize(title, narrow ? 18 : 22, 800, cw), weight: 800, color: t.series[0] });
      cy += fs * 1.9;
      const oxFrom = oxidationNumber(from, from.fc);
      const oxTo = oxidationNumber(to, to.fc);
      const rows: [string, string][] = [
        [tx('Stoffklasse', 'Class'), CLASS_NAME[show.cls][lang()]],
        [tx('Funktionelle Gruppe', 'Functional group'), GROUP_NAME[show.cls][lang()]],
        [tx('Oxidationszahl C', 'Oxidation number C'), reacted ? `${roman(oxFrom)} → ${roman(oxTo)}` : roman(oxFrom)],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(show.bp, 1)} °C`],
      ];
      const keyW = narrow ? cw * 0.48 : Math.min(190, cw * 0.42);
      for (const [k, v] of rows) {
        text(k, cx, cy, { size: fitSize(k, fs - 1, 500, keyW - 6), weight: 500, color: t.muted });
        text(v, cx + keyW, cy, { size: fitSize(v, fs, 700, cw - keyW), weight: 700 });
        cy += fs * 1.45;
      }
      if (reacted) {
        const eq = cuoEquation(from, to);
        text(eq, cx, cy + 4, { size: fitSize(eq, fs, 700, cw), weight: 700 });
        cy += fs * 1.7;
      }
      const g = surface.g;
      g.font = `500 ${Math.max(11, fs - 0.5)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const note =
        s === 0
          ? tx('Tippe auf „Oxidieren“: Der heiße Kupferdraht wird in den Alkohol getaucht.', 'Tap “Oxidise”: the hot copper wire is dipped into the alcohol.')
          : !reacted
            ? from.cls === 'keton'
              ? tx('Ketone lassen sich nicht weiter oxidieren: Dazu müsste eine C–C-Bindung brechen.', 'Ketones cannot be oxidised further: a C–C bond would have to break.')
              : from.cls === 'saeure'
                ? tx('Die Carbonsäure ist die höchste Oxidationsstufe ohne Bruch der Kette. Weiter geht es nur durch Verbrennen zu CO₂.', 'The carboxylic acid is the highest oxidation state without breaking the chain. The only way further is burning to CO₂.')
                : tx('Tertiäre Alkohole werden nicht oxidiert. Das Kupferoxid bleibt schwarz.', 'Tertiary alcohols are not oxidised. The copper oxide stays black.')
            : to.cls === 'aldehyd'
              ? tx('Das Alkohol-Molekül gibt zwei H-Atome ab (Elektronen an Cu²⁺). Es entsteht ein Aldehyd mit stechendem Geruch.', 'The alcohol molecule gives off two H atoms (electrons to Cu²⁺). An aldehyde with a pungent smell is formed.')
              : to.cls === 'keton'
                ? tx('Sekundäre Alkohole werden zum Keton oxidiert. Das C-Atom der Ketogruppe trägt kein H-Atom mehr.', 'Secondary alcohols are oxidised to the ketone. The carbon atom of the keto group no longer carries an H atom.')
                : tx('Der Aldehyd nimmt ein O-Atom auf: Es entsteht die Carbonsäure. In der Natur machen das Essigsäurebakterien mit Luftsauerstoff.', 'The aldehyde takes up one O atom: the carboxylic acid is formed. In nature acetic acid bacteria do this with oxygen from the air.');
      wrapText(note, cx, cy + 6, cw, (fs - 0.5) * 1.35, geo.card.y + geo.card.h - 8);
    }

    /** Lage und Größe des Moleküls im Ruhebild des Schritts s (wie in drawReaction) */
    function staticSpot(W: number, H: number, s: number): { cx: number; cy: number; bond: number } {
      const sty = p.sty as Sty;
      const cur = productAt(alc(), s);
      const reacted = s > 0 && cur.reacted;
      const mol = toMolecule(reacted ? cur.compound : s > 0 ? productAt(alc(), s - 1).compound : cur.compound, sty);
      const style = STY_STYLE[sty];
      const B = moleculeBoxes(W, H, s);
      const box = reacted ? B.to : B.from;
      return { cx: box.x + box.w / 2, cy: box.y + box.h / 2, bond: fitMolecule(mol, style, box.w, box.h * 0.86, B.max) };
    }

    /** Oxidationsschritt als Animation: vorheriges Bild blendet in die Bühne über, am Ende ins Endbild */
    function drawReactionAnimated(W: number, H: number, a: { t: number; info: OxStep; step: number }): void {
      const g = surface.g;
      const kind = a.info.kind;
      const inK = motion.move(oxWin(kind, 'in', a.t));
      const outK = motion.move(oxWin(kind, 'out', a.t));
      const geo = reactionGeom(W, H);
      if (inK < 1) {
        g.save();
        // altes Ruhebild blendet nur am Anfang aus, solange das Molekül der Bühne noch an seinem Platz steht
        g.globalAlpha = 1 - motion.span(oxWin(kind, 'in', a.t), 0, 0.35);
        drawReaction(W, H, a.step - 1);
        g.restore();
      }
      if (outK < 1) {
        g.save();
        g.globalAlpha = 1;
        drawOxStage({
          g,
          W,
          H,
          theme: th(),
          colors,
          lang: lang(),
          info: a.info,
          stepNo: a.step,
          style: STY_STYLE[p.sty as Sty],
          t: a.t,
          lupe: !!p.lupe,
          spotIn: staticSpot(W, H, a.step - 1),
          spotOut: staticSpot(W, H, a.step),
          build: (c) => toMolecule(c, p.sty as Sty),
          box: p.lupe
            ? { x: geo.pad, y: geo.mol.y + 30, w: W - 2 * geo.pad, h: geo.mol.h - 34 }
            : geo.narrow
              ? { x: geo.pad, y: geo.mol.y + 30, w: W - 2 * geo.pad, h: geo.mol.h - 34 }
              : { x: geo.panel.x + geo.panel.w + 14, y: geo.pad + 24, w: W - geo.panel.w - geo.pad - 24, h: H - 2 * geo.pad - 24 },
          tube: { x: geo.tubeX, bottom: geo.bottom, h: geo.tubeH },
          narrow: geo.narrow,
          pad: geo.pad,
          drawTube: (wire, label, labelColor) => wireBench(geo.panel, geo.tubeX, geo.bottom, geo.tubeH, wire, label, labelColor, 1 - inK * (1 - outK)),
          cuoColor: CUO,
          cuColor: CU,
        });
        g.restore();
      }
      if (outK > 0) {
        g.save();
        // neues Ruhebild blendet erst ein, wenn das große Molekül an seinem Platz angekommen ist
        g.globalAlpha = motion.span(oxWin(kind, 'out', a.t), 0.9, 1);
        drawReaction(W, H, a.step);
        g.restore();
      }
    }

    /* -------------------------------------------------------------- */
    /* Nachweise                                                      */
    /* -------------------------------------------------------------- */

    function drawTest(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const test = (TESTS.includes(p.nw as TestId) ? p.nw : 'fehling') as TestId;
      const sub = COMPOUNDS[p.sub] ?? COMPOUNDS.ethanal!;
      const warm = !!p.wm;
      const res = testResult(test, sub.id, warm);
      const pos = res === 'positiv';
      // Labortisch: links das Reagenz allein, rechts die Probe (warm: im Wasserbad)
      const panel: Rect = narrow ? { x: 8, y: 8, w: W - 16, h: Math.round(H * 0.37) } : { x: 8, y: 8, w: Math.round(W * 0.45), h: H - 16 };
      const tubeH = narrow ? panel.h * (warm ? 0.6 : 0.68) : Math.min(290, panel.h * 0.62);
      const tx0 = panel.x + panel.w * 0.66;
      const refX = panel.x + panel.w * (narrow ? 0.18 : 0.16);
      const base = panel.y + panel.h - (narrow ? 38 : 56);
      const bathH = tubeH * 0.66;
      // warm: Das Glas steht auf dem Boden der Wasserschale (Bildzeile 366 von 704)
      const bottom = warm ? base + 4 - bathH * (1 - 366 / 704) : base;
      g.save();
      bench(panel, base - tubeH * 0.1);
      const water = withAlpha(t.dark ? '#6fa3cf' : '#9cc8ea', 0.55);
      const bathImg = warm ? image('bath') : null;
      if (warm) {
        const bw = tubeH * (narrow ? 1.05 : 0.86);
        if (!bathImg || !drawBathPhoto(g, bathImg, tx0 - bw / 2, base + 8 - bathH, bw, bathH, water)) drawBeaker(g, { x: tx0, y: base + 4, h: tubeH * 0.95, theme: t, level: 0.65, liquid: mixColor(t.bg, t.dark ? '#7f9bb6' : '#b8cfe4', 0.35), marks: false });
      } else drawBeaker(g, { x: tx0, y: base + 5, h: tubeH * 0.45, theme: t, level: 0, marks: false });
      drawBeaker(g, { x: refX, y: base + 5, h: tubeH * 0.33, theme: t, level: 0, marks: false });
      const clear = mixColor(t.bg, t.dark ? '#c8d4de' : '#e6edf2', 0.4);
      let liquid = clear;
      if (test === 'fehling') liquid = pos ? mixColor(CU2O, '#e3a15a', 0.35) : FEHLING;
      else if (test === 'schiff') liquid = pos ? SCHIFF : mixColor(clear, SCHIFF, 0.08);
      else liquid = pos ? mixColor(clear, '#6b6b6b', 0.4) : clear;
      drawTestTube(g, { x: refX, y: base, h: tubeH * 0.72, theme: t, level: 0.42, liquid: test === 'fehling' ? FEHLING : test === 'schiff' ? mixColor(clear, SCHIFF, 0.08) : clear });
      const mirror = test === 'tollens' && pos ? image('mirror') : null;
      const geo =
        test === 'fehling' && pos
          ? drawTestTube(g, { x: tx0, y: bottom, h: tubeH, theme: t, level: 0.08, liquid: CU2O, upper: { level: 0.4, color: liquid } })
          : drawTestTube(g, { x: tx0, y: bottom, h: tubeH, theme: t, level: 0.48, liquid });
      if (mirror) drawImageFit(g, mirror, { x: tx0 - tubeH, y: bottom - tubeH - 2, w: tubeH * 2, h: tubeH + 4 });
      else if (test === 'tollens' && pos) {
        // Silberspiegel an der Glaswand
        const hw = geo.halfWidth;
        const lg = g.createLinearGradient(tx0 - hw, 0, tx0 + hw, 0);
        lg.addColorStop(0, '#8c9298');
        lg.addColorStop(0.25, '#eef1f4');
        lg.addColorStop(0.55, '#9aa1a8');
        lg.addColorStop(0.8, '#dfe3e7');
        lg.addColorStop(1, '#7c838a');
        g.save();
        g.fillStyle = lg;
        g.globalAlpha = 0.95;
        g.fillRect(tx0 - hw, geo.surface - 2, 2 * hw, bottom - hw - geo.surface + 2);
        g.beginPath();
        g.arc(tx0, bottom - hw - 1, hw, 0, Math.PI);
        g.fill();
        g.restore();
      }
      const lab = res === 'warten' ? tx('noch kalt', 'still cold') : pos ? (test === 'fehling' ? tx('ziegelrot', 'brick red') : test === 'tollens' ? tx('Silberspiegel', 'silver mirror') : tx('violett', 'violet')) : tx('keine Änderung', 'no change');
      pill(tx('Reagenz', 'reagent'), refX, base + (narrow ? 22 : 30), { size: narrow ? 12 : 13 });
      pill(lab, tx0, base + (narrow ? 22 : 30), { size: narrow ? 12 : 13, color: pos ? t.series[2] : res === 'warten' ? t.muted : t.series[3] });
      // rechte Seite
      g.restore();
      const right: Rect = narrow ? { x: 8, y: panel.y + panel.h + 10, w: W - 16, h: H - panel.h - 26 } : { x: panel.x + panel.w + 12, y: 8, w: W - panel.w - 28, h: H - 16 };
      drawCard(g, right, t, pos ? t.series[2]! : t.series[0]!);
      const rx = right.x + 14;
      const rw = right.w - 28;
      const mh = right.h * (narrow ? 0.4 : 0.42);
      drawCompound(sub, 'voll', { x: rx, y: right.y + 10, w: rw, h: mh }, { max: narrow ? 46 : 54 });
      let y = right.y + mh + 18;
      const fs = narrow ? 12.5 : 14;
      const title = `${TEST_NAME[test][lang()]} · ${sub.name[lang()]}`;
      text(title, rx, y + fs, { size: fitSize(title, narrow ? 16 : 19, 800, rw), weight: 800, color: t.series[0] });
      y += fs * 2.4;
      const resTxt = res === 'warten' ? tx('Noch keine Reaktion – die Probe muss erwärmt werden.', 'No reaction yet – the sample has to be warmed.') : pos ? tx('positiv: Die Probe enthält ein Aldehyd.', 'positive: the sample contains an aldehyde.') : tx('negativ: kein Aldehyd (Ketone reagieren nicht).', 'negative: no aldehyde (ketones do not react).');
      g.font = `700 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = pos ? t.series[2]! : res === 'warten' ? t.muted : t.series[3]!;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(resTxt, rx, y, rw, fs * 1.4);
      const eq = TEST_EQUATION[test];
      if (pos && eq) {
        text(eq, rx, y + 4, { size: fitSize(eq, fs, 700, rw), weight: 700 });
        y += fs * 1.8;
      }
      g.font = `500 ${Math.max(11, fs - 0.5)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const note =
        test === 'fehling'
          ? tx('Fehling-Lösung enthält tiefblaue Kupfer(II)-Komplexe in alkalischer Lösung. Aldehyde reduzieren Cu²⁺ zu ziegelrotem Kupfer(I)-oxid Cu₂O und werden selbst zum Carboxylat-Ion oxidiert.', "Fehling's solution contains deep blue copper(II) complexes in alkaline solution. Aldehydes reduce Cu²⁺ to brick-red copper(I) oxide Cu₂O and are themselves oxidised to the carboxylate ion.")
          : test === 'tollens'
            ? tx('Tollens-Reagenz ist eine ammoniakalische Silbernitrat-Lösung. Aldehyde reduzieren Ag⁺ zu metallischem Silber, das sich als Spiegel an der Glaswand absetzt.', 'Tollens reagent is an ammoniacal silver nitrate solution. Aldehydes reduce Ag⁺ to metallic silver, which forms a mirror on the glass wall.')
            : tx('Schiffs Reagenz ist ein entfärbter Farbstoff. Mit Aldehyden bildet er schon bei Raumtemperatur einen rotvioletten Farbstoff. Hier ist es keine Redoxreaktion.', "Schiff's reagent is a decolourised dye. With aldehydes it forms a red-violet dye even at room temperature. This is not a redox reaction.");
      wrapText(note, rx, y + 6, rw, (fs - 0.5) * 1.4, right.y + right.h - 8);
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
        figure: task.show
          ? (r) => {
              drawCompound(task.show!, 'voll', r, { max: 40 });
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
      if (m === 'reaktion') {
        const c = productAt(alc(), step()).compound;
        ctx.readout('name', c.name[lang()]);
        ctx.readout('ox', roman(oxidationNumber(c, c.fc)));
      } else if (m === 'nachweis') {
        const c = COMPOUNDS[p.sub] ?? COMPOUNDS.ethanal!;
        ctx.readout('name', c.name[lang()]);
        ctx.readout('ox', roman(oxidationNumber(c, c.fc)));
      } else {
        ctx.readout('name', null);
        ctx.readout('ox', null);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (changed.has('stp') && startNext && !fresh) {
          startNext = false;
          startAnim();
        } else if (changed.has('stp') || changed.has('alk') || changed.has('mode')) {
          startNext = false;
          if (anim) stopAnim();
        }
        if (source === 'input' && (changed.has('sub') || changed.has('nw')) && p.wm) {
          ctx.set({ wm: false });
          return;
        }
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'reaktion' ? 'canvasReact' : m === 'nachweis' ? 'canvasTest' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'oxidize') {
          // zweiter Klick während der Animation: sofort zum Endbild
          if (anim) {
            stopAnim();
            return;
          }
          const next = step() >= 2 ? 0 : step() + 1;
          startNext = next > 0;
          ctx.set({ stp: next });
          return;
        }
        if (id === 'nextAlc') {
          stopAnim();
          const k = ALCOHOLS.indexOf(alc());
          ctx.set({ alk: ALCOHOLS[(k + 1) % ALCOHOLS.length]!, stp: 0 });
          return;
        }
        if (id === 'warm') {
          ctx.set({ wm: true });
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
        colors = readAtomColors(surface.canvas);
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'nachweis') return drawTest(W, H);
        if (anim) drawReactionAnimated(W, H, anim);
        else drawReaction(W, H);
      },
      tick(dt) {
        if (!anim) {
          ctx.clock.pause();
          return;
        }
        anim.t += dt;
        if (anim.t >= oxTotal(anim.info.kind)) stopAnim();
      },
      resetTime() {
        stopAnim();
      },
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
