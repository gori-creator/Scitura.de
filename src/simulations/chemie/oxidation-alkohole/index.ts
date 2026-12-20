import { defineSimulation, motion, prefersReducedMotion, roundRect, Surface, withAlpha } from '../../../sim-core';
import { buildMolecule, drawBeaker, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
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
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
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
        const fs = Math.max(9, Math.min(14, bond * 0.36));
        g.font = `800 ${Math.max(11, fs)}px ${t.font}`;
        const w = g.measureText(label).width + 8;
        // Schild in die freieste Richtung (nicht auf eine Bindung oder ein Etikett); bevorzugt rechts unten
        const nbAng = c.bonds.filter((b) => b[0] === c.fc || b[1] === c.fc).map((b) => {
          const r = pos[b[0] === c.fc ? b[1] : b[0]]!;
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
      g.lineWidth = 5;
      g.stroke();
      path();
      g.strokeStyle = wire;
      g.lineWidth = 3;
      g.stroke();
      g.restore();
      text(label, x, bottom + 16, { size: 11.5, weight: 700, color: labelColor ?? (wire === CU ? t.series[1] : t.muted), align: 'center' });
    }

    /* -------------------------------------------------------------- */
    /* Oxidation mit Kupferoxid                                       */
    /* -------------------------------------------------------------- */

    /** Maße der Reaktionsansicht (gemeinsam für das Ruhebild und die Animation) */
    function reactionGeom(W: number, H: number) {
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const molH = narrow ? H * 0.5 : H * 0.42;
      const y = pad + molH + (narrow ? 8 : 14);
      const tubeH = Math.min(narrow ? 110 : 150, H - y - pad - 30);
      const tubeX = narrow ? pad + 30 : pad + 50;
      return { narrow, pad, molH, y, tubeH, tubeX };
    }

    function drawReaction(W: number, H: number, s = step()): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const a = alc();
      const sty = p.sty as Sty;
      const cur = productAt(a, s);
      const prev = s > 0 ? productAt(a, s - 1).compound : null;
      const from = prev ?? cur.compound;
      const to = cur.compound;
      const reacted = s > 0 && cur.reacted;
      const molH = narrow ? H * 0.5 : H * 0.42;
      let y = pad;
      const head = s === 0 ? tx('Ausgangsstoff', 'Starting material') : `${s}. ${tx('Oxidationsschritt', 'oxidation step')}`;
      text(head, pad, y + 12, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      y += 20;
      if (s === 0) {
        drawCompound(from, sty, { x: pad, y, w: W - 2 * pad, h: molH - 20 }, { ox: true, max: 56 });
      } else if (narrow) {
        const h2 = (molH - 20 - 40) / 2;
        drawCompound(from, sty, { x: pad, y, w: W - 2 * pad, h: h2 }, { ox: true, max: 44, dim: !reacted });
        const ay = y + h2 + 16;
        text(reacted ? `↓  + CuO   ·   ${to.cls === 'saeure' ? '− Cu' : '− Cu, − H₂O'}` : tx('↓  keine Reaktion', '↓  no reaction'), W / 2, ay + 6, { size: 13, weight: 700, align: 'center', color: reacted ? t.text : t.series[3] });
        if (reacted) drawCompound(to, sty, { x: pad, y: ay + 20, w: W - 2 * pad, h: h2 }, { ox: true, max: 44 });
        else text(tx('Am C-Atom mit der OH-Gruppe sitzt kein H-Atom mehr.', 'The carbon atom with the OH group has no H atom left.'), W / 2, ay + 40, { size: 12, weight: 600, color: t.muted, align: 'center' });
      } else {
        const bw = (W - 2 * pad - 150) / 2;
        drawCompound(from, sty, { x: pad, y, w: bw, h: molH - 20 }, { ox: true, max: 50, dim: !reacted });
        const ay = y + (molH - 20) / 2;
        arrow(pad + bw + 15, pad + bw + 135, ay, '+ CuO', reacted ? (to.cls === 'saeure' ? '− Cu' : '− Cu, − H₂O') : tx('keine Reaktion', 'no reaction'), !reacted);
        if (reacted) drawCompound(to, sty, { x: W - pad - bw, y, w: bw, h: molH - 20 }, { ox: true, max: 50 });
        else {
          surface.g.font = `600 13px ${t.font}`;
          surface.g.fillStyle = t.muted;
          surface.g.textAlign = 'left';
          wrapText(tx('Am C-Atom mit der OH-Gruppe sitzt kein H-Atom, das abgegeben werden kann.', 'The carbon atom with the OH group carries no H atom that could be removed.'), W - pad - bw + 10, ay - 10, bw - 20, 18);
        }
      }
      y = pad + molH + (narrow ? 8 : 14);
      const fs = narrow ? 12.5 : 14;
      const show = reacted ? to : from;
      // Reagenzglas
      const tubeH = Math.min(narrow ? 110 : 150, H - y - pad - 30);
      const tubeX = narrow ? pad + 30 : pad + 50;
      const wire = s === 0 ? CUO : reacted ? CU : CUO;
      wireTube(tubeX, y + 20 + tubeH, tubeH, wire, s === 0 ? tx('CuO, schwarz', 'CuO, black') : reacted ? tx('Cu, kupferrot', 'Cu, copper red') : tx('bleibt schwarz', 'stays black'));
      // Steckbrief
      const cx = narrow ? pad + 80 : pad + 150;
      const cw = W - pad - cx;
      let cy = y + fs * 1.6;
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
      wrapText(note, cx, cy + 6, cw, (fs - 0.5) * 1.4);
    }

    /** Lage und Größe des Moleküls im Ruhebild des Schritts s (wie in drawReaction) */
    function staticSpot(W: number, H: number, s: number): { cx: number; cy: number; bond: number } {
      const geo = reactionGeom(W, H);
      const { pad, narrow, molH } = geo;
      const sty = p.sty as Sty;
      const cur = productAt(alc(), s);
      const reacted = s > 0 && cur.reacted;
      const mol = toMolecule(reacted ? cur.compound : s > 0 ? productAt(alc(), s - 1).compound : cur.compound, sty);
      const style = STY_STYLE[sty];
      let box: { x: number; y: number; w: number; h: number };
      let max = 50;
      const y = pad + 20;
      if (s === 0) {
        box = { x: pad, y, w: W - 2 * pad, h: molH - 20 };
        max = 56;
      } else if (narrow) {
        const h2 = (molH - 20 - 40) / 2;
        max = 44;
        box = reacted ? { x: pad, y: y + h2 + 16 + 20, w: W - 2 * pad, h: h2 } : { x: pad, y, w: W - 2 * pad, h: h2 };
      } else {
        const bw = (W - 2 * pad - 150) / 2;
        box = { x: reacted ? W - pad - bw : pad, y, w: bw, h: molH - 20 };
      }
      return { cx: box.x + box.w / 2, cy: box.y + box.h / 2, bond: fitMolecule(mol, style, box.w, box.h * 0.86, max) };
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
            ? { x: geo.pad, y: geo.pad + 20, w: W - 2 * geo.pad, h: geo.molH - 20 }
            : geo.narrow
              ? { x: geo.pad, y: geo.pad + 24, w: W - 2 * geo.pad, h: geo.y - geo.pad - 24 + 60 }
              : { x: geo.pad + 84, y: geo.pad + 24, w: W - 2 * geo.pad - 84, h: H - 2 * geo.pad - 24 },
          tube: { x: geo.tubeX, bottom: geo.y + 20 + geo.tubeH, h: geo.tubeH },
          narrow: geo.narrow,
          pad: geo.pad,
          drawTube: (wire, label, labelColor) => wireTube(geo.tubeX, geo.y + 20 + geo.tubeH, geo.tubeH, wire, label, labelColor),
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
      const pad = narrow ? 12 : 20;
      const test = (TESTS.includes(p.nw as TestId) ? p.nw : 'fehling') as TestId;
      const sub = COMPOUNDS[p.sub] ?? COMPOUNDS.ethanal!;
      const warm = !!p.wm;
      const res = testResult(test, sub.id, warm);
      const pos = res === 'positiv';
      // Reagenzglas mit Wasserbad
      const tubeH = narrow ? Math.min(150, H * 0.26) : Math.min(230, H * 0.55);
      const tx0 = narrow ? pad + 60 : pad + 90;
      const bottom = narrow ? pad + 30 + tubeH : pad + 40 + tubeH;
      if (warm) {
        drawBeaker(g, { x: tx0, y: bottom + tubeH * 0.12, h: tubeH * 0.62, theme: t, level: 0.75, liquid: mixColor(t.bg, t.dark ? '#7f9bb6' : '#b8cfe4', 0.35), marks: false });
      }
      const clear = mixColor(t.bg, t.dark ? '#c8d4de' : '#e6edf2', 0.4);
      let liquid = clear;
      if (test === 'fehling') liquid = pos ? mixColor(CU2O, '#e3a15a', 0.35) : FEHLING;
      else if (test === 'schiff') liquid = pos ? SCHIFF : mixColor(clear, SCHIFF, 0.08);
      else liquid = pos ? mixColor(clear, '#6b6b6b', 0.4) : clear;
      const geo =
        test === 'fehling' && pos
          ? drawTestTube(g, { x: tx0, y: bottom, h: tubeH, theme: t, level: 0.08, liquid: CU2O, upper: { level: 0.4, color: liquid } })
          : drawTestTube(g, { x: tx0, y: bottom, h: tubeH, theme: t, level: 0.48, liquid });
      if (test === 'tollens' && pos) {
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
      text(lab, tx0, bottom + (warm ? tubeH * 0.12 + 18 : 18), { size: 12, weight: 800, align: 'center', color: pos ? t.series[2] : res === 'warten' ? t.muted : t.series[3] });
      // rechte Seite
      const rx = narrow ? pad : tx0 + 130;
      const rw = W - pad - rx;
      let y = narrow ? bottom + (warm ? tubeH * 0.12 + 40 : 40) : pad;
      if (narrow) {
        drawCompound(sub, 'voll', { x: tx0 + 70, y: pad, w: W - pad - tx0 - 70, h: tubeH + 20 }, { max: 34 });
      } else {
        drawCompound(sub, 'voll', { x: rx, y, w: rw, h: H * 0.34 }, { max: 44 });
        y += H * 0.34 + 10;
      }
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
      wrapText(note, rx, y + 6, rw, (fs - 0.5) * 1.4);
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
      g.font = `600 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.show) {
        if (narrow) {
          drawCompound(task.show, 'voll', { x: pad, y, w: W - 2 * pad, h: 110 }, { max: 30 });
          y += 118;
        } else drawCompound(task.show, 'voll', { x: W - pad - showW, y: pad + 20, w: showW, h: Math.min(200, H * 0.45) }, { max: 40 });
        g.textAlign = 'left';
        g.textBaseline = 'top';
      }
      if (task.choices) {
        g.font = `600 ${Math.max(11, fs - 2)}px ${t.font}`;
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
