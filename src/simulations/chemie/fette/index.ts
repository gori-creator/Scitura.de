import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha } from '../../../sim-core';
import { drawBeaker, drawLabBench, drawModelStage, drawMolecule3D, drawTestTube, drawTubeRack, fitMolecule3D, liquidColor, mixColor, ModelView, RACK_ASPECT, readAtomColors, substanceColor, type AtomColors, type ChemTheme, type Molecule3D, type Model3DStyle } from '../../../sim-core/chem';
import {
  acidById,
  acidFormula,
  ACIDS,
  bromineLeft,
  checkTask,
  FAT_INFO,
  FATS,
  fatState,
  hardenedIodine,
  hardenedMelt,
  hydrogenFor,
  omega,
  saponify,
  shorthand,
  taskFor,
  triglyceride,
  type FatId,
  type FatTask,
} from './model';
import { chainDirections, chainPath, fatModel, packModel, type ChainShape, type FatModel } from './shape';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'aufbau' | 'schmelzen' | 'verseifung' | 'haertung' | 'ueben';

const FAT_COLORS = {
  kokos: 'coconutFat', butter: 'butter', schmalz: 'lard',
  oliven: 'oliveOil', sonnenblume: 'sunflowerOil', lein: 'linseedOil',
} as const;

const ACID_OPTIONS = ACIDS.map((a) => ({ value: a.id, label: L(`${a.name.de} (${shorthand(a)})`, `${a.name.en} (${shorthand(a)})`) }));
const OILS: FatId[] = ['oliven', 'sonnenblume', 'lein'];
/** typisches Triglycerid je Öl (Hauptbestandteile) */
const OIL_TRI: Record<string, string[]> = { oliven: ['ole', 'ole', 'pal'], sonnenblume: ['lin', 'lin', 'ole'], lein: ['aln', 'aln', 'lin'] };

/**
 * Fette: Triglyceride bauen, Schmelzverhalten und Packung, Verseifung,
 * Fetthärtung mit Iodzahl und Bromwasser; Aufgaben.
 */
export default defineSimulation({
  id: 'fette',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  animated: true,
  animatedIf: (v) => v.mode === 'verseifung' && !!v.ab,
  // Herkunftsfotos (Runde 20) über bzw. neben jedem Glas in „Fest oder flüssig“
  images: {
    kokosnuss: 'kokosnuss.webp',
    kuh: 'kuh.webp',
    schwein: 'schwein.webp',
    oliven: 'oliven.webp',
    sonnenblume: 'sonnenblume.webp',
    leinsamen: 'leinsamen.webp',
    // Seife bei der Verseifung; Labortisch und Ständer für die Bromwasser-Probe
    seife: 'kernseife.webp',
    bench: 'labortisch.webp',
    rack: 'staender.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Structure') },
        { value: 'schmelzen', label: L('Fest oder flüssig', 'Solid or liquid') },
        { value: 'verseifung', label: L('Verseifung', 'Saponification') },
        { value: 'haertung', label: L('Fetthärtung', 'Hardening') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'aufbau',
    },
    { key: 'f1', type: 'choice', label: L('Fettsäure 1', 'Fatty acid 1'), options: ACID_OPTIONS, default: 'pal', visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'verseifung' },
    { key: 'f2', type: 'choice', label: L('Fettsäure 2', 'Fatty acid 2'), options: ACID_OPTIONS, default: 'ole', visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'verseifung' },
    { key: 'f3', type: 'choice', label: L('Fettsäure 3', 'Fatty acid 3'), options: ACID_OPTIONS, default: 'lin', visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'verseifung' },
    { key: 'T', type: 'number', label: L('Temperatur in °C', 'Temperature in °C'), min: -30, max: 50, step: 1, default: 20, visibleIf: (v) => v.mode === 'schmelzen' },
    { key: 'vs', type: 'number', label: L('Umsatz in %', 'Conversion in %'), min: 0, max: 100, step: 1, default: 0, visibleIf: (v) => v.mode === 'verseifung' },
    { key: 'ab', type: 'boolean', label: L('Abspielen', 'Play'), default: false, visibleIf: (v) => v.mode === 'verseifung' },
    { key: 'ol', type: 'choice', label: L('Öl', 'Oil'), options: OILS.map((f) => ({ value: f, label: FAT_INFO[f].name })), default: 'sonnenblume', visibleIf: (v) => v.mode === 'haertung' },
    { key: 'hg', type: 'number', label: L('gehärtet in %', 'hardened in %'), min: 0, max: 100, step: 1, default: 0, visibleIf: (v) => v.mode === 'haertung' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'restart', label: L('Verseifung abspielen', 'Play saponification'), primary: true, visibleIf: (v) => v.mode === 'verseifung' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'aufbau'
      ? L('Wähle drei Fettsäuren. Achte auf die Knicke an den Doppelbindungen und auf die Iodzahl.', 'Choose three fatty acids. Look at the kinks at the double bonds and at the iodine value.')
      : v.mode === 'schmelzen'
        ? L('Verändere die Temperatur: Welche Fette sind im Kühlschrank fest, welche in der Küche?', 'Change the temperature: which fats are solid in the fridge, which in the kitchen?')
        : v.mode === 'verseifung'
          ? L('Natronlauge spaltet die drei Esterbindungen. Spiele den Ablauf ab.', 'Sodium hydroxide splits the three ester bonds. Play the process.')
          : v.mode === 'haertung'
            ? L('Erhöhe den Härtungsgrad: Wasserstoff wird an die Doppelbindungen addiert.', 'Increase the degree of hardening: hydrogen is added to the double bonds.')
            : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'M', label: L('molare Masse', 'molar mass') },
    { key: 'iz', label: L('Iodzahl', 'iodine value') },
  ],
  presets: [
    { id: 'tristearin', label: L('Tristearin (gesättigt)', 'Tristearin (saturated)'), values: { mode: 'aufbau', f1: 'ste', f2: 'ste', f3: 'ste' } },
    { id: 'triolein', label: L('Triolein (Olivenöl)', 'Triolein (olive oil)'), values: { mode: 'aufbau', f1: 'ole', f2: 'ole', f3: 'ole' } },
    { id: 'kuehlschrank', label: L('Fette im Kühlschrank (5 °C)', 'Fats in the fridge (5 °C)'), values: { mode: 'schmelzen', T: 5 } },
    { id: 'seife', label: L('Seife sieden', 'Making soap'), values: { mode: 'verseifung', f1: 'ste', f2: 'pal', f3: 'ole', vs: 0, ab: true } },
    { id: 'margarine', label: L('Margarine aus Sonnenblumenöl', 'Margarine from sunflower oil'), values: { mode: 'haertung', ol: 'sonnenblume', hg: 60 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Fette',
      canvasBuild: 'Fettmolekül aus Glycerin und drei Fettsäureketten mit Esterbindungen',
      canvasMelt: 'Packung gesättigter und ungesättigter Fettsäureketten und sechs Speisefette bei der gewählten Temperatur',
      canvasSoap: 'Fettmolekül, dessen Esterbindungen von Natronlauge gespalten werden, mit Glycerin und Seife',
      canvasHard: 'Fettmolekül, an dessen Doppelbindungen Wasserstoff addiert wird, mit Iodzahl und Bromwasser-Probe',
      canvasQuiz: 'Übungsaufgabe zu Fetten',
    },
    en: {
      canvas: 'Fats',
      canvasBuild: 'Fat molecule made of glycerol and three fatty acid chains with ester bonds',
      canvasMelt: 'Packing of saturated and unsaturated fatty acid chains and six edible fats at the chosen temperature',
      canvasSoap: 'Fat molecule whose ester bonds are split by sodium hydroxide, with glycerol and soap',
      canvasHard: 'Fat molecule with hydrogen added to its double bonds, with iodine value and bromine water test',
      canvasQuiz: 'Practice task on fats',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const view = new ModelView(surface, { yaw: -0.22, pitch: 0.16 });
    let colors: AtomColors = readAtomColors();
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);

    let task: FatTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let prog = 0;

    const esterCol = () => th().series[0]!;
    const dbCol = () => th().series[3]!;
    const glyCol = () => th().series[2]!;

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const ln of wrapLines(t, maxW)) {
        if (ln !== null) g.fillText(ln, x, y);
        y += lh;
      }
      return y;
    }

    /** Zeilen für den aktuellen Font; null = Absatzende ohne Text. Zahl und Einheit bleiben zusammen. */
    function wrapLines(t: string, maxW: number): (string | null)[] {
      const g = surface.g;
      const out: (string | null)[] = [];
      const glued = t.replace(/(\d) (°C|g|mg|mmol|%|kJ)(?=[\s,.;:)]|$)/g, '$1\u00a0$2');
      for (const para of glued.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            out.push(line.replace(/\u00a0/g, ' '));
            line = word;
          } else line = next;
        }
        out.push(line ? line.replace(/\u00a0/g, ' ') : null);
      }
      return out;
    }

    /** Absatz, der bis `bottom` passen muss: Sätze von hinten weglassen statt abzuschneiden */
    function paraFit(t: string, x: number, y: number, maxW: number, fs: number, bottom: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      const sentences = t.replace(/([.!?;]) /g, '$1\u0001').split('\u0001');
      let text = t;
      const fits = (s: string) => y + (wrapLines(s, maxW).length - 1) * fs * 1.38 <= bottom;
      while (!fits(text) && sentences.length > 1) {
        sentences.pop();
        text = sentences.join(' ');
      }
      g.restore();
      return fits(text) ? para(text, x, y, maxW, fs, o) : y;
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

    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const yy = wrapText(t, x, y, maxW, fs * 1.38);
      g.restore();
      return yy;
    }

    /** Kette ab (x, y) nach rechts; Doppelbindungen (cis) knicken sie. `up`: Bogen nach oben oder unten */
    function drawChain(shape: ChainShape, up: 1 | -1, x: number, y: number, b: number): void {
      const g = surface.g;
      const pts = chainPath(shape, up).map((q) => ({ x: x + q.x * b, y: y - q.y * b }));
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.lineWidth = Math.max(1.3, Math.min(2, b * 0.14));
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1]!;
        const c = pts[k]!;
        const isDb = shape.db.includes(k);
        g.strokeStyle = isDb ? dbCol() : th().text;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(c.x, c.y);
        if (isDb) {
          // zweite Linie auf der Innenseite, dort liegen auch die Nachbarn
          const n = pts[k + 1] ?? pts[k - 2]!;
          const s = Math.sign((c.x - a.x) * (n.y - a.y) - (c.y - a.y) * (n.x - a.x)) || 1;
          const l = Math.hypot(c.x - a.x, c.y - a.y);
          const ox = (-(c.y - a.y) / l) * s * Math.max(2.6, b * 0.24);
          const oy = ((c.x - a.x) / l) * s * Math.max(2.6, b * 0.24);
          g.moveTo(a.x + ox + (c.x - a.x) * 0.15, a.y + oy + (c.y - a.y) * 0.15);
          g.lineTo(c.x + ox - (c.x - a.x) * 0.15, c.y + oy - (c.y - a.y) * 0.15);
        }
        g.stroke();
      }
      g.restore();
    }

    /** Noch vorhandene Doppelbindungen; beim Härten verschwinden die hinteren zuerst (aus Linolsäure wird Ölsäure) */
    const openDb = (id: string, sat: number): number[] => acidById(id).db.slice(0, acidById(id).db.length - sat);
    const shortOf = (q: ChainShape): string => `C${q.c}:${q.db.length}`;

    interface TriOpts {
      /** Abspaltung 0–1 (Verseifung) */
      split?: number;
      /** hydrierte Doppelbindungen je Kette */
      sat?: number[];
      fs: number;
    }

    /** Triglycerid: Glycerin links, drei Ketten nach rechts */
    function drawTri(ids: string[], x: number, y: number, w: number, h: number, o: TriOpts): void {
      const t = th();
      const g = surface.g;
      const fs = o.fs;
      const split = o.split ?? 0;
      const gw = fs * 3.2;
      const maxC = Math.max(...ids.map((id) => acidById(id).c));
      const shift = split * Math.min(w * 0.18, 120);
      const label = fs * 3.4;
      const shapes = ids.map((id, i): ChainShape => ({ c: acidById(id).c, db: openDb(id, o.sat?.[i] ?? 0) }));
      const dirs = chainDirections(shapes.map((q) => q.db.length > 0));
      const paths = shapes.map((q, i) => chainPath(q, dirs[i]!));
      // Zeilenabstand: genug für das O darüber und so, dass sich geknickte Ketten nicht berühren
      const layout = (b: number): { up: number; gaps: number[]; total: number } => {
        const up = Math.max(fs * 2.1, Math.max(...paths[0]!.map((q) => q.y)) * b + 4);
        const down = Math.max(fs * 0.7, -Math.min(...paths[2]!.map((q) => q.y)) * b + 4);
        const gaps = [0, 1].map((i) => Math.max(fs * 2.7, ...paths[i]!.map((q, k) => ((paths[i + 1]![k]?.y ?? -9) - q.y + 1.5) * b)));
        return { up, gaps, total: up + down + gaps[0]! + gaps[1]! };
      };
      let b = Math.min((w - gw - fs * 4.2 - shift - label) / (maxC * 0.87 + 1), 16);
      while (b > 3 && layout(b).total > h) b -= 0.25;
      const lay = layout(b);
      const spare = Math.max(0, h - lay.total);
      const extra = Math.min(spare / 4, fs * 1.2);
      const y0 = y + (spare - 2 * extra) / 2 + lay.up;
      const rowY = [y0, y0 + lay.gaps[0]! + extra, y0 + lay.gaps[0]! + lay.gaps[1]! + 2 * extra];
      ids.forEach((_, i) => {
        const ry = rowY[i]!;
        // Glycerin-Teil
        const glyLab = i === 1 ? 'CH' : 'CH₂';
        text(glyLab, x + gw - fs * 0.3, ry, { size: fs, weight: 800, align: 'right', base: 'middle', color: glyCol() });
        if (i < 2) {
          g.save();
          g.strokeStyle = glyCol();
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x + gw - fs * 1, ry + fs * 0.7);
          g.lineTo(x + gw - fs * 1, rowY[i + 1]! - fs * 0.7);
          g.stroke();
          g.restore();
        }
        const done = split > 0.5;
        const ox = x + gw + fs * 0.2;
        if (done) {
          text('–OH', ox, ry, { size: fs, weight: 800, base: 'middle', color: glyCol() });
        } else {
          text('–O–', ox, ry, { size: fs, weight: 800, base: 'middle', color: esterCol() });
        }
        // Carbonyl-C mit =O
        const cx = ox + fs * 2.2 + shift + (done ? fs * 1.6 : 0);
        if (done) text('Na⁺ ⁻O', cx - fs * 0.25, ry, { size: fs * 0.95, weight: 800, align: 'right', base: 'middle', color: esterCol() });
        g.save();
        g.strokeStyle = esterCol();
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx, ry);
        g.lineTo(cx, ry - fs * 1.05);
        g.moveTo(cx + 4, ry);
        g.lineTo(cx + 4, ry - fs * 1.05);
        g.stroke();
        g.restore();
        text('O', cx + 2, ry - fs * 1.55, { size: fs * 0.95, weight: 800, align: 'center', base: 'middle', color: esterCol() });
        if (!done) {
          g.save();
          g.strokeStyle = esterCol();
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(ox + fs * 2.05, ry);
          g.lineTo(cx, ry);
          g.stroke();
          g.restore();
        }
        drawChain(shapes[i]!, dirs[i]!, cx + 2, ry, b);
        const end = paths[i]!.at(-1)!;
        text(shortOf(shapes[i]!), cx + 2 + end.x * b + 7, ry - end.y * b, { size: Math.max(11, fs * 0.82), weight: 700, base: 'middle', color: t.muted });
      });
    }

    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    type Img = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Img => ctx.images.get(key) as Img;
    /** Maße: Rand, Abstand, Innenabstand der Karten */
    const frame = (W: number) => (W < 600 ? { narrow: true, pad: 8, gap: 8, inner: 14 } : { narrow: false, pad: 12, gap: 12, inner: 18 });

    /* -------------------------------------------------------------- */
    /* Räumliches Modell                                              */
    /* -------------------------------------------------------------- */

    const cache = new Map<string, FatModel>();
    function fatOf(ids: string[], sat: number[], split: number): FatModel {
      // Beim Abspielen ändert sich `split` ständig: nur den letzten Stand merken
      const key = `${ids.join()}|${sat.join()}|${split.toFixed(3)}`;
      let m = cache.get(key);
      if (!m) {
        if (cache.size > 8) cache.clear();
        cache.set(key, (m = fatModel(ids.map((id, i) => ({ c: acidById(id).c, db: openDb(id, sat[i]!) })), split)));
      }
      return m;
    }

    /** Bühne mit drehbarem Fettmolekül; rechts Name und Kurzform jeder Fettsäure */
    function drawFat(r: Box, top: number, ids: string[], o: { sat?: number[]; split?: number; dots?: boolean }): void {
      const g = surface.g;
      const t = th();
      const { narrow, inner } = frame(surface.width);
      const f = fatOf(ids, o.sat ?? [0, 0, 0], o.split ?? 0);
      const labelW = narrow ? 48 : 118;
      const box = { x: r.x + 6, y: top, w: r.w - labelW - inner - 6, h: r.y + r.h - top - (o.dots === false ? 12 : 30) };
      // Für die Größe zählt der ganze Vorgang, sonst schrumpft das Modell beim Abspielen
      const ref = o.split === undefined ? f : fatOf(ids, o.sat ?? [0, 0, 0], 1);
      const bond = fitMolecule3D(ref.model, 'ballstick', box.w, box.h - 8, view.yaw, view.pitch, 40);
      view.area = box;
      const S = drawMolecule3D(g, f.model, {
        cx: box.x + box.w / 2,
        cy: box.y + box.h / 2 - 2,
        bond,
        yaw: view.yaw,
        pitch: view.pitch,
        style: 'ballstick',
        colors,
        theme: t,
        floor: true,
        glow: [
          { atoms: f.glycerol, color: glyCol(), strength: 0.9 },
          { atoms: f.ester, color: esterCol(), strength: 0.9 },
          { atoms: f.doubles, color: dbCol() },
        ],
      });
      // Beschriftung auf Höhe des Kettenendes, mit Mindestabstand
      const step = narrow ? 18 : 38;
      const ys = f.ends.map((i) => S[i]!.y);
      ys[1] = Math.max(ys[1]!, ys[0]! + step);
      ys[2] = Math.max(ys[2]!, ys[1]! + step);
      const over = Math.max(0, ys[2]! - (box.y + box.h - 10));
      const lx = r.x + r.w - inner - labelW + 8;
      ids.forEach((id, i) => {
        const a = acidById(id);
        const y = Math.max(ys[i]! - over, top + 8 + i * step);
        const e = S[f.ends[i]!]!;
        const left = openDb(id, o.sat?.[i] ?? 0);
        const short = shortOf({ c: a.c, db: left });
        g.save();
        g.strokeStyle = withAlpha(t.muted, 0.6);
        g.lineWidth = 1;
        g.setLineDash([3, 3]);
        g.beginPath();
        g.moveTo(Math.min(e.x + e.r + 5, lx - 8), e.y);
        g.lineTo(lx - 5, y - 1);
        g.stroke();
        g.restore();
        if (narrow) text(short, lx, y, { size: 12.5, weight: 750, base: 'middle' });
        else {
          const nm = left.length < a.db.length ? `${tx('aus', 'from')} ${a.name[lang()]}` : a.name[lang()];
          text(nm, lx, y - 6, { size: fitSize(nm, 13.5, 700, labelW), weight: 700, base: 'middle' });
          text(short, lx, y + 10, { size: 12.5, weight: 600, base: 'middle', color: t.muted });
        }
      });
      if (o.dots === false) return;
      let x = r.x + inner;
      const y = r.y + r.h - 11;
      const items: [string, string][] = [
        [glyCol(), tx('Glycerin', 'glycerol')],
        [esterCol(), (o.split ?? 0) > 0.5 ? tx('Seife (Kopf)', 'soap (head)') : tx('Esterbindung', 'ester bond')],
        [dbCol(), tx('C=C (cis, Knick)', 'C=C (cis, kink)')],
      ];
      for (const [c, label] of items) {
        g.save();
        g.fillStyle = c;
        g.beginPath();
        g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
        g.fill();
        g.font = `650 12.5px ${t.font}`;
        const w = g.measureText(label).width;
        g.restore();
        text(label, x + 14, y, { size: 12.5, weight: 650 });
        x += w + (narrow ? 22 : 30);
      }
      if (x + 110 < r.x + r.w) view.hint(g, lang(), r.x + r.w - 14, y, 'right', t);
    }

    /** Karte mit der Strukturformel */
    function drawFormula(r: Box, ids: string[], o: { sat?: number[]; split?: number }): void {
      drawCard(surface.g, r, th());
      const { narrow, inner } = frame(surface.width);
      drawTri(ids, r.x + inner - 6, r.y + 8, r.w - 2 * inner + 6, r.h - 14, { fs: narrow ? 12 : 13.5, ...o });
    }

    /* -------------------------------------------------------------- */
    /* Aufbau                                                         */
    /* -------------------------------------------------------------- */

    function drawBuild(W: number, H: number): void {
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const ids = [p.f1, p.f2, p.f3];
      const tri = triglyceride(ids);
      const full = W - 2 * pad;
      const hero: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.4 : H * 0.57 };
      drawModelStage(surface.g, hero, t, t.series[0]!);
      const head = tx('Fettmolekül (Triglycerid)', 'Fat molecule (triglyceride)');
      text(head, hero.x + inner, hero.y + (narrow ? 26 : 32), { size: fitSize(head, narrow ? 18 : 23, 800, full - 2 * inner), weight: 800, color: t.series[0] });
      text(`${tri.formula} · M = ${num(tri.M, 1)} g/mol`, hero.x + inner, hero.y + (narrow ? 45 : 54), { size: narrow ? 13 : 14.5, weight: 700 });
      drawFat(hero, hero.y + (narrow ? 52 : 54), ids, {});

      const top = hero.y + hero.h + gap;
      const rest = H - pad - top;
      const f: Box = narrow ? { x: pad, y: top, w: full, h: rest * 0.4 } : { x: pad, y: top, w: full * 0.5, h: rest };
      drawFormula(f, ids, {});
      const c: Box = narrow ? { x: pad, y: f.y + f.h + gap, w: full, h: rest - f.h - gap } : { x: f.x + f.w + gap, y: top, w: full - f.w - gap, h: rest };
      drawCard(surface.g, c, t, t.series[0]!);
      const fz = 13;
      const sat = tri.acids.filter((a) => a.db.length === 0).length;
      const cw = c.w - 2 * inner;
      let y = c.y + (narrow ? 24 : 28);
      const row = (k: string, v: string): void => {
        text(k, c.x + inner, y, { size: fz, weight: 500, color: t.muted });
        text(v, c.x + inner + cw * 0.45, y, { size: fitSize(v, fz + 0.5, 750, cw * 0.55), weight: 750 });
        y += narrow ? 19 : 21;
      };
      row(tx('Iodzahl', 'Iodine value'), `${num(tri.iodine, 0)} (${tri.doubleBonds} ${tx(tri.doubleBonds === 1 ? 'Doppelbindung' : 'Doppelbindungen', tri.doubleBonds === 1 ? 'double bond' : 'double bonds')})`);
      row(tx('Verseifungszahl', 'Saponification value'), `${num(tri.saponification, 0)} mg KOH/g`);
      const seen = new Set<string>();
      for (const a of tri.acids) {
        if (seen.has(a.id)) continue;
        seen.add(a.id);
        const om = omega(a);
        row(a.name[lang()], `${acidFormula(a)}, ${tx('Smp.', 'm.p.')} ${num(a.mp, 0)} °C${om ? `, ω-${om}` : ''}`);
      }
      const note =
        sat === 3
          ? tx('Nur gesättigte Fettsäuren: gerade Ketten, dicht gepackt – ein festes Fett.', 'Saturated fatty acids only: straight chains, closely packed – a solid fat.')
          : sat === 0
            ? tx('Nur ungesättigte Fettsäuren: geknickte Ketten, lockere Packung – ein Öl.', 'Unsaturated fatty acids only: kinked chains, loose packing – an oil.')
            : tx('Gemischt: Je mehr Doppelbindungen, desto niedriger schmilzt das Fett.', 'Mixed: the more double bonds, the lower the melting point of the fat.');
      para(note, c.x + inner, y + 5, cw, fz);
    }

    /* -------------------------------------------------------------- */
    /* Fest oder flüssig                                              */
    /* -------------------------------------------------------------- */

    /** Herkunftsfoto je Speisefett */
    const FAT_PHOTO: Record<string, string> = { kokos: 'kokosnuss', butter: 'kuh', schmalz: 'schwein', oliven: 'oliven', sonnenblume: 'sonnenblume', lein: 'leinsamen' };

    const PACK: Record<string, Molecule3D> = {};
    const packOf = (kinked: boolean, rows: number, cols: number): Molecule3D => (PACK[`${kinked}${rows}${cols}`] ??= packModel({ c: 18, db: kinked ? [9] : [] }, rows, cols));

    function drawMelt(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap } = frame(W);
      const T = p.T;
      // Packung der Ketten
      const bh = narrow ? H * 0.26 : H * 0.36;
      const bw = (W - 2 * pad - gap) / 2;
      const rows = narrow ? 4 : 5;
      const cols = narrow ? 1 : 2;
      const style: Model3DStyle = 'spacefill';
      const boxes = [
        { x: pad, title: tx('gesättigt: gerade, dicht gepackt', 'saturated: straight, closely packed'), short: tx('gesättigt: dicht', 'saturated: close'), kinked: false },
        { x: pad + bw + gap, title: tx('ungesättigt: Knicke, lockere Packung', 'unsaturated: kinks, loose packing'), short: tx('ungesättigt: locker', 'unsaturated: loose'), kinked: true },
      ];
      const inside = { w: bw - 16, h: bh - 40 };
      const bond = Math.min(...boxes.map((b) => fitMolecule3D(packOf(b.kinked, b.kinked ? rows - 1 : rows, cols), style, inside.w, inside.h, 0, 0, 20)));
      for (const b of boxes) {
        const r = { x: b.x, y: pad, w: bw, h: bh };
        const accent = b.kinked ? dbCol() : t.series[0]!;
        drawModelStage(g, r, t, accent);
        const size = narrow ? 13 : 15;
        const title = fitSize(b.title, size, 750, bw - 24) < 12.5 ? b.short : b.title;
        text(title, b.x + 13, pad + 23, { size: fitSize(title, size, 750, bw - 24), weight: 750, color: b.kinked ? dbCol() : t.text });
        const m = packOf(b.kinked, b.kinked ? rows - 1 : rows, cols);
        drawMolecule3D(g, m, {
          cx: b.x + bw / 2,
          cy: pad + 32 + inside.h / 2,
          bond,
          yaw: 0,
          pitch: 0,
          style,
          colors,
          theme: t,
          glow: [{ atoms: m.bonds.filter((q) => q.order === 2 && m.atoms[q.b]!.el === 'C').flatMap((q) => [q.a, q.b]), color: dbCol() }],
        });
      }
      // Speisefette
      const top = pad + bh + gap;
      const cc = narrow ? 3 : 6;
      const sg = narrow ? 6 : 8;
      const foot = 26;
      const headH = narrow ? 24 : 28;
      const cw = (W - 2 * pad - (cc - 1) * sg) / cc;
      const lines = narrow ? 2 : 1;
      const ch = (H - top - headH - foot - (lines - 1) * sg) / lines;
      text(`${tx('Temperatur', 'Temperature')}: ${num(T, 0)} °C`, pad + 4, top + 16, { size: narrow ? 15 : 17, weight: 800, color: t.series[0] });
      FATS.forEach((f, i) => {
        const info = FAT_INFO[f];
        const r = { x: pad + (i % cc) * (cw + sg), y: top + headH + Math.floor(i / cc) * (ch + sg), w: cw, h: ch };
        const st = fatState(f, T);
        const stColor = st === 'fluessig' ? t.series[1]! : st === 'weich' ? t.series[4]! : t.text;
        drawCard(g, r, t);
        const cx = r.x + cw / 2;
        const name = info.name[lang()];
        text(name, cx, r.y + 19, { size: fitSize(name, narrow ? 12.5 : 13.5, 750, cw - 10), weight: 750, align: 'center' });
        const textH = 58;
        const area = { y: r.y + 26, h: r.h - 26 - textH };
        const color = substanceColor(FAT_COLORS[f], t);
        const origin = image(FAT_PHOTO[f] ?? '');
        const above = area.h > 120;
        const gh = above ? area.h * 0.5 : area.h - 4;
        const gw = Math.min(gh * 0.78, cw * (above ? 0.6 : 0.46));
        const gx = above ? cx : r.x + 7 + gw / 2;
        const gy = area.y + area.h;
        drawBeaker(g, { x: gx, y: gy, h: Math.min(gh, gw / 0.78), theme: t, level: 0.62, liquid: color });
        // Festes Fett: matter Block mit Kuppe im Glas statt spiegelnder Oberfläche
        if (st !== 'fluessig') {
          const hh = Math.min(gh, gw / 0.78);
          const w = gw * 0.86;
          const y = gy - hh * 0.525;
          const bump = hh * (st === 'fest' ? 0.17 : 0.09);
          g.save();
          g.beginPath();
          g.moveTo(gx - w / 2, y + 3);
          if (st === 'fest') {
            g.lineTo(gx - w * 0.42, y - bump);
            g.lineTo(gx - w * 0.1, y - bump * 0.7);
            g.lineTo(gx + w * 0.16, y - bump * 1.1);
            g.lineTo(gx + w * 0.44, y - bump * 0.6);
          } else g.bezierCurveTo(gx - w * 0.3, y - bump * 1.6, gx + w * 0.2, y - bump * 1.7, gx + w / 2, y + 3);
          g.lineTo(gx + w / 2, y + 5);
          g.closePath();
          g.fillStyle = mixColor(color, '#ffffff', 0.25);
          g.fill();
          g.strokeStyle = withAlpha(mixColor(color, '#000000', 0.45), 0.5);
          g.lineWidth = 1;
          g.stroke();
          g.restore();
        }
        if (origin) {
          if (above) drawImageFit(g, origin, { x: cx - cw * 0.42, y: area.y, w: cw * 0.84, h: area.h - gh - 6 });
          else drawImageFit(g, origin, { x: gx + gw / 2 + 3, y: area.y, w: r.x + cw - 5 - gx - gw / 2 - 3, h: area.h });
        }
        const by = r.y + r.h - textH;
        const stTxt = st === 'fest' ? tx('fest', 'solid') : st === 'weich' ? tx('weich', 'soft') : tx('flüssig', 'liquid');
        text(stTxt, cx, by + 19, { size: 13.5, weight: 800, align: 'center', color: stColor });
        // Zusammensetzung
        const barW = Math.min(cw - 14, 110);
        let sx = cx - barW / 2;
        const segs: [number, string][] = [
          [info.sat, t.text],
          [info.mono, t.series[4]!],
          [info.poly, dbCol()],
        ];
        for (const [v, c] of segs) {
          g.fillStyle = c;
          g.fillRect(sx, by + 27, (barW * v) / 100, 8);
          sx += (barW * v) / 100;
        }
        text(`${tx('Iodzahl', 'iodine v.')} ${info.iodine}`, cx, by + 50, { size: 12, weight: 600, align: 'center', color: t.muted });
      });
      // Legende der Balken
      let x = pad + 4;
      const legend: [string, string, string][] = [
        [t.text, tx('gesättigt', 'saturated'), tx('gesättigt', 'saturated')],
        [t.series[4]!, tx('einfach ungesättigt', 'monounsaturated'), tx('einfach', 'mono-')],
        [dbCol(), tx('mehrfach ungesättigt (Richtwerte)', 'polyunsaturated (typical values)'), tx('mehrfach ungesättigt', 'polyunsaturated')],
      ];
      for (const [c, long, short] of legend) {
        const label = narrow ? short : long;
        g.fillStyle = c;
        g.fillRect(x, H - 17, 12, 8);
        text(label, x + 17, H - 9, { size: 12, weight: 600, color: t.muted });
        g.save();
        g.font = `600 12px ${t.font}`;
        x += g.measureText(label).width + 32;
        g.restore();
      }
    }

    /* -------------------------------------------------------------- */
    /* Verseifung                                                     */
    /* -------------------------------------------------------------- */

    function drawSoap(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const ids = [p.f1, p.f2, p.f3];
      const tri = triglyceride(ids);
      const u = prog;
      const full = W - 2 * pad;
      const hero: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.36 : H * 0.54 };
      drawModelStage(g, hero, t, t.series[0]!);
      const head = tx('Fett + 3 NaOH → Glycerin + 3 Seife (R–COO⁻ Na⁺)', 'fat + 3 NaOH → glycerol + 3 soap (R–COO⁻ Na⁺)');
      text(head, hero.x + inner, hero.y + (narrow ? 25 : 31), { size: fitSize(head, narrow ? 16 : 20, 800, full - 2 * inner), weight: 800, color: t.series[0] });
      drawFat(hero, hero.y + (narrow ? 34 : 40), ids, { split: u });

      const m = 10;
      const r = saponify(tri, m, u);
      const end = saponify(tri, m, 1);
      const top = hero.y + hero.h + gap;
      const rest = H - pad - top;
      const c: Box = { x: pad, y: top, w: narrow ? full : full * 0.54, h: narrow ? rest * 0.46 : rest };
      drawCard(g, c, t, t.series[0]!);
      const title = `${tx('Umsatz', 'Conversion')} ${num(u * 100, 0)} % · ${tx('aus', 'from')} ${m} g ${tx('Fett', 'fat')} (${num((m / tri.M) * 1000, 2)} mmol)`;
      const soap = image('seife');
      const picW = soap ? (narrow ? 72 : 104) : 0;
      const cw = c.w - 2 * inner - (picW ? picW + 12 : 0);
      text(title, c.x + inner, c.y + (narrow ? 24 : 30), { size: fitSize(title, narrow ? 14 : 15.5, 750, c.w - 2 * inner), weight: 750 });
      const bars: [string, number, string][] = [
        [tx('NaOH verbraucht', 'NaOH used'), r.nNaOH * 1000, t.series[3]!],
        [tx('Seife', 'soap'), r.nSoap * 1000, esterCol()],
        [tx('Glycerin', 'glycerol'), r.nGlycerol * 1000, glyCol()],
      ];
      const b0 = c.y + (narrow ? 34 : 42);
      const step = Math.min(46, (c.y + c.h - 10 - b0) / 3);
      bars.forEach(([label, v, color], i) => {
        const y = b0 + i * step;
        text(label, c.x + inner, y + 13, { size: 13, weight: 550, color: t.muted });
        text(`${num(v, 2)} mmol`, c.x + inner + cw, y + 13, { size: 13, weight: 750, align: 'right' });
        g.fillStyle = withAlpha(color, 0.18);
        roundRect(g, c.x + inner, y + 19, cw, 9, 4.5);
        g.fill();
        const w = (cw * v) / (end.nNaOH * 1000);
        if (w > 1) {
          g.fillStyle = color;
          roundRect(g, c.x + inner, y + 19, w, 9, 4.5);
          g.fill();
        }
      });
      if (soap) {
        g.save();
        // Die Seife erscheint, während sie entsteht
        g.globalAlpha = 0.18 + 0.82 * u;
        drawImageFit(g, soap, { x: c.x + c.w - inner - picW, y: b0 + 2, w: picW, h: c.y + c.h - b0 - 30 });
        g.restore();
        text(tx('Seife', 'soap'), c.x + c.w - inner - picW / 2, c.y + c.h - 13, { size: 12.5, weight: 600, color: t.muted, align: 'center' });
      }
      const n: Box = narrow ? { x: pad, y: c.y + c.h + gap, w: full, h: rest - c.h - gap } : { x: c.x + c.w + gap, y: top, w: full - c.w - gap, h: rest };
      drawCard(g, n, t);
      const y = para(tx('Die Hydroxid-Ionen spalten jede Esterbindung (alkalische Esterspaltung).', 'The hydroxide ions split each ester bond (alkaline ester hydrolysis).'), n.x + inner, n.y + (narrow ? 24 : 32), n.w - 2 * inner, 13, { weight: 700 }) + 4;
      paraFit(
        tx(
          `Das Carboxylat-Ion bleibt als Salz zurück – die Reaktion läuft darum vollständig ab. Verseifungszahl: ${num(tri.saponification, 0)} mg KOH je g Fett; je kürzer die Ketten, desto größer.`,
          `The carboxylate ion remains as a salt – so the reaction goes to completion. Saponification value: ${num(tri.saponification, 0)} mg KOH per g fat; the shorter the chains, the larger it is.`,
        ),
        n.x + inner,
        y,
        n.w - 2 * inner,
        13,
        n.y + n.h - 10,
      );
    }

    /* -------------------------------------------------------------- */
    /* Fetthärtung                                                    */
    /* -------------------------------------------------------------- */

    function drawHard(W: number, H: number): void {
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const oil = (OILS.includes(p.ol as FatId) ? p.ol : 'sonnenblume') as FatId;
      const h = p.hg / 100;
      const ids = OIL_TRI[oil]!;
      const tri = triglyceride(ids);
      // Doppelbindungen der Reihe nach hydrieren (zuerst die mehrfach ungesättigten Ketten)
      let k = Math.round(h * tri.doubleBonds);
      const order = [0, 1, 2].sort((a, b) => acidById(ids[b]!).db.length - acidById(ids[a]!).db.length);
      const sat = [0, 0, 0];
      while (k > 0) {
        let moved = false;
        for (const i of order) {
          if (k > 0 && sat[i]! < acidById(ids[i]!).db.length) {
            sat[i]! += 1;
            k--;
            moved = true;
          }
        }
        if (!moved) break;
      }
      const iz = hardenedIodine(FAT_INFO[oil].iodine, h);
      const mp = hardenedMelt(oil, h);
      const cons = mp < 15 ? tx('flüssig (Öl)', 'liquid (oil)') : mp < 38 ? tx('streichfähig (Margarine)', 'spreadable (margarine)') : tx('fest (Hartfett)', 'solid (hard fat)');
      const head = `${FAT_INFO[oil].name[lang()]} + H₂ (Ni) · ${tx('gehärtet', 'hardened')} ${num(p.hg, 0)} %`;
      const g = surface.g;
      const full = W - 2 * pad;
      const hero: Box = { x: pad, y: pad, w: narrow ? full : full * 0.74 - gap / 2, h: narrow ? H * 0.38 : H * 0.55 };
      drawModelStage(g, hero, t, t.series[0]!);
      text(head, hero.x + inner, hero.y + (narrow ? 25 : 32), { size: fitSize(head, narrow ? 17 : 21, 800, hero.w - 2 * inner), weight: 800, color: t.series[0] });
      drawFat(hero, hero.y + (narrow ? 34 : 42), ids, { sat });

      // Bromwasser-Probe im Ständer
      const left = bromineLeft(iz);
      const brCol = mixColor(mixColor(liquidColor(t), '#ffffff', t.dark ? 0.25 : 0.6), substanceColor('bromineWater', t), left);
      const test: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: full, h: H * 0.17 } : { x: hero.x + hero.w + gap, y: pad, w: full - hero.w - gap, h: hero.h };
      drawCard(g, test, t);
      const scene = narrow ? { x: test.x + 1, y: test.y + 1, w: test.w * 0.42, h: test.h - 2 } : { x: test.x + 1, y: test.y + 1, w: test.w - 2, h: test.h - 62 };
      g.save();
      roundRect(g, test.x + 1, test.y + 1, test.w - 2, test.h - 2, 12);
      g.clip();
      g.beginPath();
      g.rect(scene.x, scene.y, scene.w, scene.h);
      g.clip();
      drawLabBench(g, { ...scene, top: scene.y + scene.h * 0.7, theme: t, image: image('bench') });
      const bottom = scene.y + scene.h * 0.95;
      const rackW = Math.min((bottom - scene.y - 8) / (RACK_ASPECT + 0.06), scene.w * 0.88);
      drawTubeRack(g, {
        x: scene.x + (scene.w - rackW) / 2,
        bottom,
        w: rackW,
        theme: t,
        image: image('rack'),
        tube: (i, s) => i === 1 && drawTestTube(g, { x: s.x, y: s.bottom, h: Math.min(s.h, s.bottom - scene.y - 6), w: s.w, theme: t, level: 0.55, liquid: brCol }),
      });
      g.restore();
      const qx = narrow ? scene.x + scene.w + 14 : test.x + 14;
      const qy = narrow ? test.y + test.h / 2 - 4 : scene.y + scene.h + 25;
      const bt = tx('Bromwasser-Probe', 'Bromine water test');
      text(bt, qx, qy, { size: fitSize(bt, 14.5, 750, test.x + test.w - qx - 10), weight: 750 });
      text(left < 0.05 ? tx('entfärbt', 'decolourised') : left > 0.95 ? tx('bleibt braun', 'stays brown') : tx('teilweise entfärbt', 'partly decolourised'), qx, qy + 21, { size: 14, weight: 750, color: left < 0.05 ? t.series[2] : left > 0.95 ? t.series[3] : t.muted });

      const top = narrow ? test.y + test.h + gap : hero.y + hero.h + gap;
      const c: Box = { x: pad, y: top, w: full, h: H - pad - top };
      drawCard(g, c, t, t.series[0]!);
      const cw = c.w - 2 * inner;
      const facts: [string, string][] = [
        [tx('Iodzahl', 'Iodine value'), num(iz, 0)],
        [tx('Schmelzbereich', 'Melting range'), `${tx('etwa', 'about')} ${num(mp, 0)} °C`],
        [tx('bei 20 °C', 'at 20 °C'), cons],
      ];
      const fw = narrow ? [0.24, 0.32, 0.44] : [0.22, 0.32, 0.46];
      let fx = c.x + inner;
      facts.forEach(([k, v], i) => {
        const w = cw * fw[i]! - 8;
        text(k, fx, c.y + 22, { size: fitSize(k, 12.5, 550, w), weight: 550, color: t.muted });
        text(v, fx, c.y + (narrow ? 42 : 46), { size: fitSize(v, narrow ? 14 : 19, 800, w), weight: 800, color: i === 2 ? t.series[0] : t.text });
        fx += cw * fw[i]!;
      });
      let y = c.y + (narrow ? 62 : 72);
      y = paraFit(
        tx(
          `Wasserstoff wird mit einem Nickel-Katalysator an die C=C-Doppelbindungen addiert. Die Ketten werden gerade, packen dichter, das Fett wird fester. Vollständig härten braucht ${num(hydrogenFor(FAT_INFO[oil].iodine), 2)} g H₂ je 100 g Öl.`,
          `Hydrogen is added to the C=C double bonds with a nickel catalyst. The chains straighten and pack more closely, so the fat becomes firmer. Hardening completely needs ${num(hydrogenFor(FAT_INFO[oil].iodine), 2)} g H₂ per 100 g oil.`,
        ),
        c.x + inner,
        y,
        cw,
        13,
        c.y + c.h - 9,
      ) + 3;
      paraFit(
        tx(
          'Bei teilweiser Härtung können trans-Fettsäuren entstehen; sie gelten als ungesund. Heute werden Margarinen meist ohne Härtung aus Ölen und festen Fetten (z. B. Palm- oder Kokosfett) gemischt.',
          'Partial hardening can form trans fatty acids, which are considered unhealthy. Today margarines are usually blended from oils and solid fats (e.g. palm or coconut fat) without hardening.',
        ),
        c.x + inner,
        y,
        cw,
        12.5,
        c.y + c.h - 9,
        { color: t.muted },
      );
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
              const h = Math.min(r.h, 210);
              drawTri(task.show!, r.x, r.y + (r.h - h) / 2, r.w, h, { fs: r.w < 420 ? 10.5 : 12 });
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
      const tri = triglyceride([p.f1, p.f2, p.f3]);
      ctx.readout('M', m === 'aufbau' || m === 'verseifung' ? `${num(tri.M, 1)} g/mol` : null);
      const oil = (OILS.includes(p.ol as FatId) ? p.ol : 'sonnenblume') as FatId;
      ctx.readout('iz', m === 'aufbau' ? num(tri.iodine, 0) : m === 'haertung' ? num(hardenedIodine(FAT_INFO[oil].iodine, p.hg / 100), 0) : null);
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
        if (fresh || changed.has('vs')) prog = p.vs / 100;
        if (changed.has('ab') && p.ab && prog >= 0.999) prog = 0;
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'aufbau' ? 'canvasBuild' : m === 'schmelzen' ? 'canvasMelt' : m === 'verseifung' ? 'canvasSoap' : m === 'haertung' ? 'canvasHard' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'verseifung' && p.ab && !prefersReducedMotion()) ctx.clock.play();
        else ctx.clock.pause();
      },
      action(id) {
        if (id === 'restart') {
          prog = 0;
          if (p.vs !== 0 || !p.ab) ctx.set({ vs: 0, ab: true });
          ctx.requestRender();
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
      tick(dt) {
        if (mode() !== 'verseifung' || !p.ab) {
          ctx.clock.pause();
          return;
        }
        prog = Math.min(1, prog + Math.min(dt, 0.1) * 0.12);
        if (prog >= 1) ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        colors = readAtomColors(surface.canvas);
        if (mode() !== 'ueben') sheet.leave();
        view.area = null;
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'schmelzen') return drawMelt(W, H);
        if (m === 'verseifung') return drawSoap(W, H);
        if (m === 'haertung') return drawHard(W, H);
        drawBuild(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
