import { defineSimulation, drawImageFit, prefersReducedMotion, roundRect, Surface, withAlpha } from '../../../sim-core';
import { drawTestTube, liquidColor, mixColor, substanceColor, type ChemTheme } from '../../../sim-core/chem';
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
    surface.autoZoom(720, 460);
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

    /**
     * Zickzack-Kette ab (x, y) nach rechts. Doppelbindungen (cis) knicken die
     * Kette; `sat` = Zahl der Doppelbindungen, die schon hydriert sind.
     */
    function drawChain(c: number, db: number[], x: number, y: number, b: number, o: { sat?: number; lw?: number; color?: string; angle?: number } = {}): void {
      const g = surface.g;
      const t = th();
      const sat = o.sat ?? 0;
      let dir = o.angle ?? (db.length > sat ? -0.2 : 0);
      let px = x;
      let py = y;
      let kinks = 0;
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // Bindungen C1–C2 … C(c−1)–Cc; C1 ist das Carbonyl-C bei x, y
      for (let k = 1; k < c; k++) {
        const zig = k % 2 ? -0.52 : 0.52;
        const a = dir + zig;
        const nx = px + b * Math.cos(a);
        const ny = py + b * Math.sin(a);
        const dbIdx = db.indexOf(k);
        const isDb = dbIdx >= 0 && dbIdx >= sat;
        g.strokeStyle = isDb ? dbCol() : (o.color ?? t.text);
        g.lineWidth = o.lw ?? 1.8;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(nx, ny);
        g.stroke();
        if (isDb) {
          // zweite Linie nach innen versetzt
          const ox = -Math.sin(a) * 4 * (zig > 0 ? -1 : 1);
          const oy = Math.cos(a) * 4 * (zig > 0 ? -1 : 1);
          g.beginPath();
          g.moveTo(px + ox + (nx - px) * 0.15, py + oy + (ny - py) * 0.15);
          g.lineTo(nx + ox - (nx - px) * 0.15, ny + oy - (ny - py) * 0.15);
          g.stroke();
          // cis-Knick; mehrere Knicke wechseln die Richtung, damit die Kette in ihrer Zeile bleibt
          dir += kinks++ % 2 ? -0.4 : 0.4;
        }
        px = nx;
        py = ny;
      }
      g.restore();
    }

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
      const rowH = h / 3;
      const split = o.split ?? 0;
      const gw = fs * 3.2;
      const maxC = Math.max(...ids.map((id) => acidById(id).c));
      const shift = split * Math.min(w * 0.18, 120);
      const b = Math.min((w - gw - fs * 4.2 - shift) / (maxC * 0.87 + 1), rowH / 4.8);
      ids.forEach((id, i) => {
        const a = acidById(id);
        const ry = y + rowH * (i + 0.5);
        // Glycerin-Teil
        const glyLab = i === 1 ? 'CH' : 'CH₂';
        text(glyLab, x + gw - fs * 0.3, ry, { size: fs, weight: 800, align: 'right', base: 'middle', color: glyCol() });
        if (i < 2) {
          g.save();
          g.strokeStyle = glyCol();
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x + gw - fs * 1, ry + fs * 0.7);
          g.lineTo(x + gw - fs * 1, ry + rowH - fs * 0.7);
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
        drawChain(a.c, a.db, cx + 2, ry, b, { sat: o.sat?.[i] ?? 0 });
        text(shorthand(a), x + w, ry + rowH * 0.32, { size: fs * 0.72, weight: 700, align: 'right', base: 'middle', color: t.muted });
      });
    }

    /* -------------------------------------------------------------- */
    /* Aufbau                                                         */
    /* -------------------------------------------------------------- */

    function drawBuild(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const ids = [p.f1, p.f2, p.f3];
      const tri = triglyceride(ids);
      const head = `${tx('Triglycerid', 'Triglyceride')} ${tri.formula} · M = ${num(tri.M, 1)} g/mol`;
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 15 : 19, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      const legend = tx('Glycerin · Esterbindung · C=C-Doppelbindung (cis, Knick)', 'glycerol · ester bond · C=C double bond (cis, kink)');
      const parts = legend.split(' · ');
      let lx = pad;
      const lfs = narrow ? 11 : 12.5;
      [glyCol(), esterCol(), dbCol()].forEach((c, i) => {
        text(parts[i]!, lx, pad + (narrow ? 34 : 38), { size: lfs, weight: 700, color: c });
        const g = surface.g;
        g.save();
        g.font = `700 ${lfs}px ${t.font}`;
        lx += g.measureText(parts[i]!).width + 14;
        g.restore();
      });
      const my = pad + (narrow ? 50 : 56);
      const mh = narrow ? H * 0.3 : H * 0.4;
      drawTri(ids, pad, my, W - 2 * pad, mh, { fs: narrow ? 12 : 15 });
      let y = my + mh + (narrow ? 22 : 30) + H * 0.1;
      const fz = narrow ? 12 : 13.5;
      const sat = tri.acids.filter((a) => a.db.length === 0).length;
      const lines = [
        tx(
          `Iodzahl ${num(tri.iodine, 0)} (${tri.doubleBonds} Doppelbindungen) · Verseifungszahl ${num(tri.saponification, 0)} mg KOH/g`,
          `Iodine value ${num(tri.iodine, 0)} (${tri.doubleBonds} double bonds) · saponification value ${num(tri.saponification, 0)} mg KOH/g`,
        ),
        tri.acids
          .map((a) => {
            const om = omega(a);
            return `${a.name[lang()]} ${acidFormula(a)}, ${tx('Smp.', 'm.p.')} ${num(a.mp, 0)} °C${om ? `, ω-${om}` : ''}`;
          })
          .join(' · '),
        sat === 3
          ? tx('Nur gesättigte Fettsäuren: gerade Ketten, dicht gepackt – ein festes Fett.', 'Saturated fatty acids only: straight chains, closely packed – a solid fat.')
          : sat === 0
            ? tx('Nur ungesättigte Fettsäuren: geknickte Ketten, lockere Packung – ein Öl.', 'Unsaturated fatty acids only: kinked chains, loose packing – an oil.')
            : tx('Gemischt: Je mehr Doppelbindungen, desto niedriger schmilzt das Fett.', 'Mixed: the more double bonds, the lower the melting point of the fat.'),
      ];
      y = para(lines[0]!, pad, y, W - 2 * pad, fz + 0.5, { weight: 800 }) + 2;
      y = para(lines[1]!, pad, y, W - 2 * pad, fz - 0.5, { color: t.muted }) + 2;
      para(lines[2]!, pad, y, W - 2 * pad, fz);
    }

    /* -------------------------------------------------------------- */
    /* Fest oder flüssig                                              */
    /* -------------------------------------------------------------- */

    /** Herkunftsfoto je Speisefett */
    const FAT_PHOTO: Record<string, string> = { kokos: 'kokosnuss', butter: 'kuh', schmalz: 'schwein', oliven: 'oliven', sonnenblume: 'sonnenblume', lein: 'leinsamen' };

    function drawMelt(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const T = p.T;
      // Packung
      const bh = narrow ? H * 0.26 : H * 0.36;
      const bw = (W - 3 * pad) / 2;
      const boxes = [
        { x: pad, title: tx('gesättigt: gerade Ketten, dicht gepackt', 'saturated: straight chains, close packing'), short: tx('gesättigt: dicht gepackt', 'saturated: close packing'), kinked: false },
        { x: pad * 2 + bw, title: tx('ungesättigt: Knicke, lockere Packung', 'unsaturated: kinks, loose packing'), short: tx('ungesättigt: locker', 'unsaturated: loose'), kinked: true },
      ];
      for (const bx of boxes) {
        g.save();
        g.fillStyle = withAlpha(t.text, 0.04);
        g.strokeStyle = withAlpha(t.text, 0.2);
        roundRect(g, bx.x, pad, bw, bh, 10);
        g.fill();
        g.stroke();
        g.restore();
        const rows = narrow ? 4 : 5;
        const b = Math.min(14, (bw - 40) / 15);
        for (let r = 0; r < rows; r++) {
          const first = pad + 31 + 1.85 * b;
          const yy = first + ((pad + bh - 8 - first) * (r + 0.5)) / rows;
          if (bx.kinked) drawChain(18, [9], bx.x + 14, yy, b);
          else drawChain(18, [], bx.x + 14, yy, b);
        }
        // Titel nach den Ketten, mit Unterlage, und kurz, wenn der lange nicht passt
        const title = fitSize(bx.title, narrow ? 11.5 : 13, 700, bw - 20) < 11 ? bx.short : bx.title;
        const tsz = fitSize(title, narrow ? 11.5 : 13, 700, bw - 20);
        g.save();
        g.font = `700 ${Math.max(11, tsz)}px ${t.font}`;
        const tw0 = g.measureText(title).width;
        g.fillStyle = withAlpha(t.bg, 0.85);
        g.fillRect(bx.x + 6, pad + 4, Math.min(bw - 12, tw0 + 8), 20);
        g.restore();
        text(title, bx.x + 10, pad + 18, { size: tsz, weight: 700, color: bx.kinked ? dbCol() : t.text });
      }
      // Speisefette
      const top = pad * 2 + bh;
      text(`${tx('Temperatur', 'Temperature')}: ${num(T, 0)} °C`, pad, top + 16, { size: narrow ? 14 : 16, weight: 800, color: t.series[0] });
      const cols = narrow ? 3 : 6;
      const cw = (W - 2 * pad) / cols;
      const ch = narrow ? (H - top - 40) / 2 : H - top - 40;
      FATS.forEach((f, i) => {
        const info = FAT_INFO[f];
        const cx = pad + cw * (i % cols) + cw / 2;
        const cy0 = top + 30 + Math.floor(i / cols) * ch;
        const st = fatState(f, T);
        // Glas; darüber (breit) bzw. daneben (schmal) das Herkunftsfoto
        const jw = Math.min(cw * 0.5, 64);
        const above = !narrow && ch >= 215;
        const jh = above ? Math.min(ch * 0.34, 62) : Math.min(ch * 0.42, 80);
        const photoH = above ? Math.min(cw * 0.62, 72, ch - 105 - jh) : 0;
        const jx = above ? cx - jw / 2 : cx - cw / 2 + 4;
        const jy = cy0 + 6 + photoH;
        const origin = ctx.images.get(FAT_PHOTO[f] ?? '') as (CanvasImageSource & { width: number; height: number }) | null;
        if (origin && origin.width > 0) {
          if (above) {
            if (photoH >= 36) drawImageFit(g, origin, { x: cx - photoH / 2, y: cy0 + 2, w: photoH, h: photoH });
          } else {
            const pw = Math.min(cw - 8 - jw - 2, jh + 8);
            if (pw >= 34) drawImageFit(g, origin, { x: jx + jw + 2, y: jy + jh - pw + 2, w: pw, h: pw });
          }
        }
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 1.6;
        roundRect(g, jx, jy, jw, jh, 6);
        g.stroke();
        const fill = jh * 0.65;
        const color = substanceColor(FAT_COLORS[f], t);
        g.fillStyle = st === 'fluessig' ? withAlpha(color, 0.75) : color;
        if (st === 'fest') {
          roundRect(g, jx + 3, jy + jh - fill, jw - 6, fill - 3, 4);
          g.fill();
        } else if (st === 'weich') {
          g.beginPath();
          g.moveTo(jx + 3, jy + jh - 3);
          g.lineTo(jx + 3, jy + jh - fill * 0.85);
          g.quadraticCurveTo(cx, jy + jh - fill * 1.15, jx + jw - 3, jy + jh - fill * 0.85);
          g.lineTo(jx + jw - 3, jy + jh - 3);
          g.closePath();
          g.fill();
        } else {
          g.fillRect(jx + 3, jy + jh - fill, jw - 6, fill - 3);
        }
        g.restore();
        const fs = narrow ? 10.5 : 12;
        text(info.name[lang()], cx, jy + jh + 15, { size: fitSize(info.name[lang()], fs, 700, cw - 4), weight: 700, align: 'center' });
        const stTxt = st === 'fest' ? tx('fest', 'solid') : st === 'weich' ? tx('weich', 'soft') : tx('flüssig', 'liquid');
        text(stTxt, cx, jy + jh + 30, { size: fs, weight: 800, align: 'center', color: st === 'fluessig' ? t.series[1] : st === 'weich' ? t.series[4] : t.text });
        // Zusammensetzung
        const barW = Math.min(cw - 10, 100);
        const bx = cx - barW / 2;
        const by = jy + jh + 38;
        const segs: [number, string][] = [
          [info.sat, t.text],
          [info.mono, t.series[4]!],
          [info.poly, dbCol()],
        ];
        let sx = bx;
        for (const [v, c] of segs) {
          const sw = (barW * v) / 100;
          g.save();
          g.fillStyle = c;
          g.fillRect(sx, by, sw, 8);
          g.restore();
          sx += sw;
        }
        text(`IZ ${info.iodine}`, cx, by + 21, { size: fs - 0.5, weight: 600, align: 'center', color: t.muted });
      });
      const leg = tx('Balken: gesättigt · einfach ungesättigt · mehrfach ungesättigt (Richtwerte); IZ = Iodzahl', 'Bar: saturated · monounsaturated · polyunsaturated (typical values); IZ = iodine value');
      // Legende passt nicht in eine Zeile: auf zwei Zeilen verteilen statt abzuschneiden
      if (fitSize(leg, narrow ? 10.5 : 12, 600, W - 2 * pad) < 11) {
        const cut = leg.indexOf(' · ', leg.indexOf(' · ') + 1);
        text(leg.slice(0, cut + 2), pad, H - 22, { size: 11, weight: 600, color: t.muted });
        text(leg.slice(cut + 3), pad, H - 8, { size: 11, weight: 600, color: t.muted });
      } else text(leg, pad, H - 8, { size: fitSize(leg, narrow ? 10.5 : 12, 600, W - 2 * pad), weight: 600, color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Verseifung                                                     */
    /* -------------------------------------------------------------- */

    function drawSoap(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const ids = [p.f1, p.f2, p.f3];
      const tri = triglyceride(ids);
      const u = prog;
      const head = tx('Fett + 3 NaOH → Glycerin + 3 Seife (R–COO⁻ Na⁺)', 'fat + 3 NaOH → glycerol + 3 soap (R–COO⁻ Na⁺)');
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 14 : 18, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      const my = pad + 34;
      const mh = narrow ? H * 0.3 : H * 0.4;
      drawTri(ids, pad, my, W - 2 * pad, mh, { fs: narrow ? 12 : 15, split: u });
      let y = my + mh + (narrow ? 24 : 32) + H * 0.1;
      const m = 10;
      const r = saponify(tri, m, u);
      const fz = narrow ? 12 : 13.5;
      y = para(
        tx(
          `Umsatz ${num(u * 100, 0)} %: Aus ${m} g Fett (${num((m / tri.M) * 1000, 2)} mmol) sind ${num(r.nSoap * 1000, 2)} mmol Seife und ${num(r.nGlycerol * 1000, 2)} mmol Glycerin entstanden; verbraucht ${num(r.nNaOH * 1000, 2)} mmol NaOH.`,
          `Conversion ${num(u * 100, 0)} %: from ${m} g fat (${num((m / tri.M) * 1000, 2)} mmol), ${num(r.nSoap * 1000, 2)} mmol soap and ${num(r.nGlycerol * 1000, 2)} mmol glycerol have formed; ${num(r.nNaOH * 1000, 2)} mmol NaOH used.`,
        ),
        pad,
        y,
        W - 2 * pad,
        fz,
        { weight: 700 },
      ) + 2;
      para(
        tx(
          `Die Hydroxid-Ionen spalten jede Esterbindung (alkalische Esterspaltung). Das Carboxylat-Ion bleibt als Salz zurück – die Reaktion läuft darum vollständig ab. Verseifungszahl: ${num(tri.saponification, 0)} mg KOH je g Fett; je kürzer die Ketten, desto größer.`,
          `The hydroxide ions split each ester bond (alkaline ester hydrolysis). The carboxylate ion remains as a salt – so the reaction goes to completion. Saponification value: ${num(tri.saponification, 0)} mg KOH per g fat; the shorter the chains, the larger it is.`,
        ),
        pad,
        y,
        W - 2 * pad,
        fz,
        { color: t.muted },
      );
    }

    /* -------------------------------------------------------------- */
    /* Fetthärtung                                                    */
    /* -------------------------------------------------------------- */

    function drawHard(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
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
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 15 : 18, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      const mw = narrow ? W - 2 * pad : W * 0.66;
      const my = pad + 34;
      const mh = narrow ? H * 0.28 : H * 0.4;
      drawTri(ids, pad, my, mw, mh, { fs: narrow ? 12 : 14, sat });
      // Bromwasser
      const left = bromineLeft(iz);
      const tubeH = narrow ? H * 0.2 : H * 0.42;
      const tbx = narrow ? W - pad - 30 : W - pad - 70;
      const tby = narrow ? my + mh + tubeH + 30 : my + tubeH + 10;
      const brCol = mixColor(liquidColor(t), substanceColor('bromineWater', t), left);
      drawTestTube(surface.g, { x: tbx, y: tby, h: tubeH, theme: t, level: 0.5, liquid: brCol });
      text(tx('Bromwasser', 'bromine water'), tbx, tby + 16, { size: 11.5, weight: 700, align: 'center' });
      text(left < 0.05 ? tx('entfärbt', 'decolourised') : left > 0.95 ? tx('bleibt braun', 'stays brown') : tx('teilweise', 'partly'), tbx, tby + 31, { size: 11.5, weight: 800, align: 'center', color: left < 0.05 ? t.series[1] : t.muted });
      let y = (narrow ? my + mh + 28 : my + mh + 34) + H * 0.1;
      const fz = narrow ? 12 : 13.5;
      const tw = narrow ? W - 2 * pad - 70 : W - 2 * pad - 140;
      y = para(`${tx('Iodzahl', 'Iodine value')} ${num(iz, 0)} · ${tx('Schmelzbereich etwa', 'melting range about')} ${num(mp, 0)} °C · ${tx('bei 20 °C', 'at 20 °C')}: ${cons}`, pad, y, tw, fz + 0.5, { weight: 800 }) + 2;
      y = para(
        tx(
          `Wasserstoff wird mit einem Nickel-Katalysator an die C=C-Doppelbindungen addiert. Die Ketten werden gerade, packen dichter, das Fett wird fester. Vollständig härten braucht ${num(hydrogenFor(FAT_INFO[oil].iodine), 2)} g H₂ je 100 g Öl.`,
          `Hydrogen is added to the C=C double bonds with a nickel catalyst. The chains straighten and pack more closely, so the fat becomes firmer. Hardening completely needs ${num(hydrogenFor(FAT_INFO[oil].iodine), 2)} g H₂ per 100 g oil.`,
        ),
        pad,
        y,
        tw,
        fz,
      ) + 2;
      paraFit(
        tx(
          'Bei teilweiser Härtung können trans-Fettsäuren entstehen; sie gelten als ungesund. Heute werden Margarinen meist ohne Härtung aus Ölen und festen Fetten (z. B. Palm- oder Kokosfett) gemischt.',
          'Partial hardening can form trans fatty acids, which are considered unhealthy. Today margarines are usually blended from oils and solid fats (e.g. palm or coconut fat) without hardening.',
        ),
        pad,
        y,
        tw,
        fz - 0.5,
        H - 6,
        { color: t.muted },
      );
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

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
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level')}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.show) {
        const sh = narrow ? 100 : 120;
        drawTri(task.show, pad, y, Math.min(W - 2 * pad, 620), sh, { fs: narrow ? 10.5 : 12 });
        y += sh + 8;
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
