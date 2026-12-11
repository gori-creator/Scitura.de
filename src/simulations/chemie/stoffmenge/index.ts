import { defineSimulation, drawCard, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawDigitalBalance, drawSphere, formulaText, mixColor, parseFormula, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import {
  amount,
  breakdown,
  checkTask,
  countingYears,
  makeTask,
  molarMassOf,
  num,
  PARTICLE_NAME,
  sci,
  smart,
  substanceById,
  SUBSTANCES,
  type MolTask,
  type Substance,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'zaehlen' | 'einmol' | 'formel' | 'ueben';

/** Alter des Universums in Jahren (für den Zählvergleich) */
const UNIVERSE_YEARS = 1.38e10;

/**
 * Stoffmenge und molare Masse: Wiegen statt Zählen, 1 mol verschiedener
 * Stoffe im Vergleich, molare Masse aus der Formel, Aufgaben.
 */
export default defineSimulation({
  id: 'stoffmenge',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  images: { balance: 'digitalwaage.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zaehlen', label: L('Wiegen statt Zählen', 'Weigh instead of count') },
        { value: 'einmol', label: L('1 mol im Vergleich', '1 mol compared') },
        { value: 'formel', label: L('Molare Masse aus der Formel', 'Molar mass from the formula') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zaehlen',
    },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: SUBSTANCES.map((s) => ({ value: s.id, label: s.name })),
      default: 'eisen',
      visibleIf: (v) => v.mode === 'zaehlen' || v.mode === 'einmol',
    },
    { key: 'm', type: 'number', label: L('Masse m', 'Mass m'), min: 0.1, max: 500, step: 0.1, default: 10, unit: 'g', visibleIf: (v) => v.mode === 'zaehlen' },
    {
      key: 'f',
      type: 'text',
      label: L('Formel', 'Formula'),
      default: 'H2SO4',
      maxLength: 24,
      placeholder: L('z. B. CaCO3', 'e.g. CaCO3'),
      visibleIf: (v) => v.mode === 'formel',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'onemol', label: L('Genau 1 mol abwiegen', 'Weigh exactly 1 mol'), visibleIf: (v) => v.mode === 'zaehlen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'zaehlen'
      ? L(
          'Teilchen sind viel zu klein und zu viele zum Zählen. Mit der molaren Masse rechnest du die gewogene Masse in die Teilchenzahl um.',
          'Particles are far too small and too many to count. The molar mass turns the weighed mass into the number of particles.',
        )
      : v.mode === 'einmol'
        ? L('Jede Portion enthält gleich viele Teilchen: 6,022 · 10²³. Die Würfel sind maßstabsgetreu.', 'Each portion holds the same number of particles: 6.022 · 10²³. The cubes are to scale.')
        : v.mode === 'formel'
          ? L('Tippe eine Summenformel ein, z. B. CO2, Ca(OH)2 oder C6H12O6.', 'Type a molecular formula, e.g. CO2, Ca(OH)2 or C6H12O6.')
          : L('Rechne mit gerundeten Atommassen (eine Nachkommastelle). Bei Auswahlaufgaben gibst du die Nummer ein.', 'Use rounded atomic masses (one decimal place). For choice tasks, enter the number.'),
  readouts: [
    { key: 'M', label: L('Molare Masse M', 'Molar mass M') },
    { key: 'n', label: L('Stoffmenge n', 'Amount n') },
    { key: 'N', label: L('Teilchenzahl N', 'Number of particles N') },
  ],
  presets: [
    { id: 'fe', label: L('10 g Eisen', '10 g of iron'), values: { mode: 'zaehlen', stoff: 'eisen', m: 10 } },
    { id: 'h2o', label: L('Ein Schluck Wasser (18 g)', 'A sip of water (18 g)'), values: { mode: 'zaehlen', stoff: 'wasser', m: 18 } },
    { id: 'salt', label: L('Ein Teelöffel Salz (6 g)', 'A teaspoon of salt (6 g)'), values: { mode: 'zaehlen', stoff: 'kochsalz', m: 6 } },
    { id: 'gold', label: L('Ein Goldring (5 g)', 'A gold ring (5 g)'), values: { mode: 'zaehlen', stoff: 'gold', m: 5 } },
    { id: 'mol', label: L('1 mol im Vergleich', '1 mol compared'), values: { mode: 'einmol', stoff: 'wasser' } },
    { id: 'h2so4', label: L('Schwefelsäure H₂SO₄', 'Sulfuric acid H₂SO₄'), values: { mode: 'formel', f: 'H2SO4' } },
    { id: 'gluc', label: L('Traubenzucker C₆H₁₂O₆', 'Glucose C₆H₁₂O₆'), values: { mode: 'formel', f: 'C6H12O6' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Stoffmenge und molare Masse',
      canvasCount: 'Waage mit einer Stoffportion, daneben die Rechnung von der Masse zur Teilchenzahl',
      canvasMol: 'Würfel aus je 1 mol verschiedener Stoffe im Größenvergleich',
      canvasFormula: 'Berechnung der molaren Masse aus der Summenformel',
      canvasQuiz: 'Übungsaufgabe zu Stoffmenge und molarer Masse',
    },
    en: {
      canvas: 'Amount of substance and molar mass',
      canvasCount: 'Balance with a sample, next to it the calculation from mass to number of particles',
      canvasMol: 'Cubes of 1 mol of different substances compared in size',
      canvasFormula: 'Calculating the molar mass from the molecular formula',
      canvasQuiz: 'Practice task on amount of substance and molar mass',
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

    let task: MolTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      const w = g.measureText(t).width;
      g.restore();
      return w;
    }

    /** Text auf höchstens maxW Breite verkleinern */
    function fitSize(t: string, size: number, weight: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      g.restore();
      return w > maxW ? Math.max(8, Math.floor((size * maxW) / w)) : size;
    }

    const fText = (f: string) => {
      try {
        return formulaText(f);
      } catch {
        return f;
      }
    };

    function rnd(seed: number): () => number {
      let s = seed * 9301 + 49297;
      return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
    }

    /** Atome eines Teilchens (Symbolliste in Formelreihenfolge) */
    function atomsOf(s: Substance): string[] {
      const f = parseFormula(s.formula);
      const out: string[] = [];
      for (const [sym, c] of Object.entries(f.atoms)) for (let i = 0; i < c; i++) out.push(sym);
      return out;
    }

    /** Ein Teilchen als kleines Kugelbild (Atom, Molekül) */
    function drawParticle(s: Substance, x: number, y: number, r: number, seed: number): void {
      const g = surface.g;
      const t = th();
      const atoms = atomsOf(s);
      if (atoms.length === 1) {
        drawSphere(g, x, y, r, atomColor(colors, atoms[0]!), { dark: t.dark });
        return;
      }
      // Schweratome in der Mitte, H außen
      const heavy = atoms.filter((a) => a !== 'H');
      const light = atoms.filter((a) => a === 'H');
      const R = rnd(seed);
      const rot = R() * Math.PI * 2;
      const pos: { x: number; y: number; r: number; el: string }[] = [];
      const rh = heavy.length > 4 ? r * 0.38 : heavy.length > 1 ? r * 0.5 : r * 0.68;
      heavy.forEach((el, i) => {
        if (heavy.length === 1) pos.push({ x, y, r: rh, el });
        else {
          const ring = heavy.length > 6 ? (i % 2 ? 0.55 : 0.25) : 0.42;
          const a = rot + (i / heavy.length) * Math.PI * 2;
          pos.push({ x: x + Math.cos(a) * r * ring * 1.3, y: y + Math.sin(a) * r * ring * 1.3, r: rh, el });
        }
      });
      const show = light.slice(0, Math.min(light.length, 8));
      show.forEach((el, i) => {
        const a = rot + 0.6 + (i / show.length) * Math.PI * 2;
        const d = heavy.length === 1 ? rh * 1.05 : r * 0.82;
        pos.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: rh * 0.62, el });
      });
      pos.sort((a, b) => a.y - b.y);
      for (const q of pos) drawSphere(g, q.x, q.y, q.r, atomColor(colors, q.el), { dark: t.dark });
    }

    /** Lupe mit Teilchenbild */
    function drawZoom(s: Substance, cx: number, cy: number, R: number): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fillStyle = t.dark ? '#0f1520' : '#f7f9fc';
      g.fill();
      g.clip();
      const rand = rnd(5);
      if (s.kind === 'ion') {
        // Ionengitter: Na⁺ klein, Cl⁻ groß, abwechselnd
        const step = R / 3.2;
        for (let i = -4; i <= 4; i++)
          for (let j = -4; j <= 4; j++) {
            const x = cx + i * step;
            const y = cy + j * step;
            const na = (i + j) % 2 === 0;
            drawSphere(g, x, y, na ? step * 0.3 : step * 0.48, atomColor(colors, na ? 'Na' : 'Cl'), { dark: t.dark });
          }
      } else if (s.kind === 'atom') {
        // Metall- bzw. Atomgitter: dicht gepackte Kugeln
        const r = R / 6.5;
        const dy = r * Math.sqrt(3);
        for (let j = -5; j <= 5; j++)
          for (let i = -6; i <= 6; i++) drawSphere(g, cx + i * 2 * r + (j % 2 ? r : 0), cy + j * dy, r * 0.97, s.color, { dark: t.dark });
      } else {
        // Moleküle: im Feststoff geordnet, in der Flüssigkeit ungeordnet
        const big = atomsOf(s).length > 10;
        const r = big ? R / 3 : R / 5;
        const step = r * 2.15;
        let k = 0;
        for (let j = -3; j <= 3; j++)
          for (let i = -3; i <= 3; i++) {
            const jx = s.liquid ? (rand() - 0.5) * r * 0.9 : 0;
            const jy = s.liquid ? (rand() - 0.5) * r * 0.9 : 0;
            drawParticle(s, cx + i * step + (j % 2 ? step / 2 : 0) + jx, cy + j * step * 0.9 + jy, r, (k++ * 13) % 97);
          }
      }
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    /** Stoffprobe auf der Waagschale */
    function drawSample(s: Substance, x: number, y: number, maxW: number, frac: number): void {
      const g = surface.g;
      const t = th();
      if (s.liquid) {
        // Becherglas mit Flüssigkeit
        const h = maxW * 0.9;
        const w = maxW * 0.7;
        const level = 0.12 + 0.75 * frac;
        g.save();
        g.fillStyle = withAlpha(s.color, 0.6);
        g.fillRect(x - w / 2 + 2, y - 2 - (h - 6) * level, w - 4, (h - 6) * level);
        g.strokeStyle = withAlpha(t.text, 0.6);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x - w / 2 - 3, y - h);
        g.lineTo(x - w / 2, y - h + 3);
        g.lineTo(x - w / 2, y);
        g.lineTo(x + w / 2, y);
        g.lineTo(x + w / 2, y - h);
        g.stroke();
        g.restore();
        return;
      }
      // Haufen aus Körnern (bzw. Kristallen)
      const w = maxW * (0.35 + 0.65 * frac);
      const h = w * 0.42;
      const R = rnd(11);
      const n = Math.round(40 + 160 * frac);
      const r = Math.max(1.6, w / 34);
      g.save();
      g.strokeStyle = withAlpha('#000000', 0.25);
      g.lineWidth = 0.5;
      for (let k = 0; k < n; k++) {
        const u = R();
        const v = R();
        const prof = 1 - Math.pow(Math.abs(u - 0.5) * 2, 2);
        const px = x - w / 2 + r + u * (w - 2 * r);
        const py = y - r - v * Math.max(0, h * prof - r);
        g.fillStyle = mixColor(s.color, R() < 0.5 ? '#ffffff' : '#000000', 0.15);
        g.beginPath();
        if (s.kind === 'ion' || s.id === 'zucker') g.rect(px - r, py - r, 2 * r, 2 * r);
        else g.arc(px, py, r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Wiegen statt Zählen                                    */
    /* -------------------------------------------------------------- */

    function drawCount(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = substanceById(p.stoff);
      const a = amount(s, p.m);
      const narrow = W < 600;
      const lab: Rect = narrow ? { x: 0, y: 0, w: W, h: H * 0.42 } : { x: 0, y: 0, w: W * 0.45, h: H };
      const card: Rect = narrow ? { x: 12, y: H * 0.42 + 4, w: W - 24, h: H * 0.58 - 14 } : { x: W * 0.45 + 6, y: 16, w: W * 0.55 - 22, h: H - 32 };

      // Waage mit Probe
      const bw = Math.min(lab.w * 0.8, narrow ? 190 : 250);
      const bh = bw * 0.5;
      const floor = lab.y + lab.h - 12;
      const bx = narrow ? lab.x + lab.w * 0.3 : lab.x + lab.w / 2;
      const bal = drawDigitalBalance(g, {
        x: bx - bw / 2,
        y: floor - bh,
        w: bw,
        h: bh,
        theme: t,
        image: ctx.images.get('balance'),
        value: `${num(lang(), p.m, p.m < 100 ? 2 : 1)} g`,
      });
      const frac = Math.min(1, Math.log10(1 + p.m) / Math.log10(501));
      drawSample(s, bal.pan.x, bal.pan.y, bal.panWidth * 0.95, frac);

      // Lupe
      const zr = narrow ? Math.min(lab.h * 0.3, 62) : Math.min(lab.w * 0.24, 78);
      const zx = narrow ? lab.x + lab.w * 0.76 : bx + bw * 0.22;
      const zy = narrow ? lab.y + lab.h * 0.45 : floor - bh - zr - 58;
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.6);
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(bal.pan.x, bal.pan.y - 10);
      g.lineTo(zx - zr * 0.5, zy + zr * 0.87);
      g.stroke();
      g.restore();
      drawZoom(s, zx, zy, zr);
      text(tx('stark vergrößert', 'hugely magnified'), zx, zy - zr - 8, { align: 'center', size: 11, color: t.muted });
      text(`${s.name[lang()]} (${fText(s.formula)})`, narrow ? lab.x + 14 : lab.x + lab.w / 2, narrow ? lab.y + 20 : lab.y + 28, {
        align: narrow ? 'left' : 'center',
        size: narrow ? 14 : 16,
        weight: 700,
      });

      // Rechenkarte
      drawCard(g, card, t, t.series[0]);
      const pad = narrow ? 12 : 18;
      const fs = narrow ? 12.5 : 14;
      const lh = narrow ? 19 : 22;
      const maxW = card.w - 2 * pad;
      let y = card.y + pad + fs;
      const pn = PARTICLE_NAME[s.kind][lang()];
      const f = fText(s.formula);
      const rows: { head: string; body: string; color: string }[] = [
        { head: tx('1  Wiegen', '1  Weigh'), body: `m = ${num(lang(), p.m, 2)} g`, color: t.series[0]! },
        { head: tx('2  Molare Masse ablesen', '2  Read the molar mass'), body: `M(${f}) = ${num(lang(), a.M, 2)} g/mol`, color: t.series[1]! },
        {
          head: tx('3  Stoffmenge berechnen', '3  Calculate the amount'),
          body: `n = m / M = ${num(lang(), p.m, 2)} g : ${num(lang(), a.M, 2)} g/mol = ${smart(lang(), a.n)} mol`,
          color: t.series[2]!,
        },
        {
          head: tx(`4  Teilchen zählen (${pn})`, `4  Count the particles (${pn})`),
          body: `N = n · N_A = ${smart(lang(), a.n)} mol · ${sci(lang(), 6.022e23, 3)} /mol = ${sci(lang(), a.N, 2)}`,
          color: t.series[4]!,
        },
      ];
      for (const r of rows) {
        text(r.head, card.x + pad, y, { size: fs - 1, weight: 700, color: r.color });
        y += lh * 0.95;
        const size = fitSize(r.body, fs + 1, 600, maxW);
        text(r.body, card.x + pad, y, { size, weight: 600 });
        y += lh * 1.25;
      }
      // Einordnung
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.3);
      g.beginPath();
      g.moveTo(card.x + pad, y - lh * 0.6);
      g.lineTo(card.x + card.w - pad, y - lh * 0.6);
      g.stroke();
      g.restore();
      const years = countingYears(a.N);
      const ratio = years / UNIVERSE_YEARS;
      const times = (l: 'de' | 'en') => (ratio >= 1000 ? sci(l, ratio, 1) : num(l, ratio, ratio < 10 ? 1 : 0));
      g.font = `500 ${fs - 1}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(
        tx(
          `Ein Teilchen wiegt nur ${sci('de', a.m1, 2)} g. Wer ${sci('de', a.N, 2)} Teilchen zählt (eines pro Sekunde), braucht ${sci('de', years, 1)} Jahre – ${times('de')}-mal so lang, wie es das Universum gibt.`,
          `One particle weighs only ${sci('en', a.m1, 2)} g. Counting ${sci('en', a.N, 2)} particles (one per second) takes ${sci('en', years, 1)} years – ${times('en')} times the age of the universe.`,
        ),
        card.x + pad,
        y,
        maxW,
        (fs - 1) * 1.4,
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: 1 mol im Vergleich                                     */
    /* -------------------------------------------------------------- */

    function drawCube(x: number, y: number, a: number, color: string, liquid: boolean, sel: boolean): void {
      const g = surface.g;
      const t = th();
      const d = a * 0.35;
      g.save();
      g.globalAlpha = liquid ? 0.75 : 1;
      g.lineJoin = 'round';
      g.strokeStyle = sel ? t.series[0]! : withAlpha(mixColor(color, '#000000', 0.5), 0.8);
      g.lineWidth = sel ? 2.2 : 1;
      // Vorderseite
      g.fillStyle = color;
      g.fillRect(x - a / 2, y - a, a, a);
      g.strokeRect(x - a / 2, y - a, a, a);
      // Oberseite
      g.fillStyle = mixColor(color, '#ffffff', 0.35);
      g.beginPath();
      g.moveTo(x - a / 2, y - a);
      g.lineTo(x - a / 2 + d, y - a - d * 0.7);
      g.lineTo(x + a / 2 + d, y - a - d * 0.7);
      g.lineTo(x + a / 2, y - a);
      g.closePath();
      g.fill();
      g.stroke();
      // Seite
      g.fillStyle = mixColor(color, '#000000', 0.25);
      g.beginPath();
      g.moveTo(x + a / 2, y - a);
      g.lineTo(x + a / 2 + d, y - a - d * 0.7);
      g.lineTo(x + a / 2 + d, y - d * 0.7);
      g.lineTo(x + a / 2, y);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }

    function drawOneMol(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const cols = narrow ? 2 : 5;
      const rowsN = Math.ceil(SUBSTANCES.length / cols);
      const top = narrow ? 52 : 58;
      const foot = 30;
      const tw = (W - 24) / cols;
      const title = tx('Je 1 mol = 6,022 · 10²³ Teilchen', 'Each 1 mol = 6.022 · 10²³ particles');
      text(title, W / 2, narrow ? 24 : 28, { align: 'center', size: fitSize(title, narrow ? 15 : 18, 700, W - 24), weight: 700 });
      const sub = narrow
        ? tx('gleiche Teilchenzahl, andere Masse und Größe', 'same number of particles, different mass and size')
        : tx('gleiche Teilchenzahl – aber verschiedene Masse und verschiedenes Volumen', 'same number of particles – but different mass and volume');
      text(sub, W / 2, narrow ? 43 : 48, { align: 'center', size: fitSize(sub, narrow ? 11 : 12.5, 500, W - 24), weight: 500, color: t.muted });
      const labelH = narrow ? 44 : 48;
      const sideOf = (s: Substance) => Math.cbrt(molarMassOf(s) / s.density);
      const rowMax = Array.from({ length: rowsN }, (_, r) => Math.max(...SUBSTANCES.slice(r * cols, r * cols + cols).map(sideOf)));
      const maxSide = Math.max(...rowMax);
      const avail = H - top - foot - rowsN * (labelH + 14);
      const pxPerCm = Math.min((tw * 0.8) / 1.35 / maxSide, avail / (1.3 * rowMax.reduce((a, b) => a + b, 0)));
      const rowY: number[] = [];
      let yy = top + Math.max(0, (avail - 1.3 * pxPerCm * rowMax.reduce((a, b) => a + b, 0)) / 2);
      for (const m of rowMax) {
        rowY.push(yy);
        yy += m * pxPerCm * 1.3 + labelH + 14;
      }
      SUBSTANCES.forEach((s, i) => {
        const cx = 12 + (i % cols) * tw + tw / 2;
        const ri = Math.floor(i / cols);
        const y0 = rowY[ri]!;
        const rh = rowMax[ri]! * pxPerCm * 1.3 + labelH + 14;
        const base = y0 + rh - labelH;
        const M = molarMassOf(s);
        const V = M / s.density;
        const a = Math.cbrt(V) * pxPerCm;
        const sel = s.id === p.stoff;
        if (sel) {
          g.save();
          g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.16 : 0.08);
          roundRect(g, cx - tw / 2 + 3, y0 + 2, tw - 6, rh - 4, 10);
          g.fill();
          g.restore();
        }
        g.save();
        g.fillStyle = withAlpha(t.muted, 0.18);
        g.beginPath();
        g.ellipse(cx + a * 0.15, base + 1, a * 0.75 + 6, 3, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        drawCube(cx - a * 0.12, base, a, s.color, s.liquid, sel);
        const nm = `${s.name[lang()].replace(/ \(.*\)$/, '')} ${fText(s.formula)}`;
        text(nm, cx, base + 16, { align: 'center', size: fitSize(nm, narrow ? 12 : 12.5, 700, tw - 8), weight: 700 });
        const core = `${num(lang(), M, 1)} g · ${num(lang(), V, V < 10 ? 1 : 0)} cm³`;
        const liq = s.liquid ? tx('(flüssig)', '(liquid)') : '';
        // „(flüssig)“ in eine eigene Zeile, wenn es sonst in den Nachbarn läuft
        const oneLine = liq ? `${core} ${liq}` : core;
        const split = liq !== '' && fitSize(oneLine, 11, 500, tw - 8) < 11;
        const l2 = split ? core : oneLine;
        text(l2, cx, base + 32, { align: 'center', size: fitSize(l2, narrow ? 11 : 11.5, 500, tw - 8), weight: 500, color: t.muted });
        if (split) text(liq, cx, base + 46, { align: 'center', size: 11, weight: 500, color: t.muted });
      });
      // Maßstab 1 cm
      const sx = 16;
      const sy = H - 12;
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(sx, sy - 4);
      g.lineTo(sx, sy);
      g.lineTo(sx + pxPerCm, sy);
      g.lineTo(sx + pxPerCm, sy - 4);
      g.stroke();
      g.restore();
      text('1 cm', sx + pxPerCm + 6, sy, { size: 11, color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Molare Masse aus der Formel                            */
    /* -------------------------------------------------------------- */

    function drawFormula(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 14 : 28;
      const b = breakdown(p.f);
      if (!b.ok) {
        g.font = `600 ${narrow ? 14 : 16}px ${t.font}`;
        g.fillStyle = t.series[3]!;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(b.error[lang()], pad, pad + 10, W - 2 * pad, 22);
        return;
      }
      const f = fText(p.f.trim());
      const head = `M(${f}) = ${num(lang(), b.M, 2)} g/mol`;
      text(head, pad, pad + 22, { size: fitSize(head, narrow ? 20 : 26, 800, W - 2 * pad), weight: 800, color: t.series[0] });

      // Tabelle
      const top = pad + 48;
      const tw = Math.min(W - 2 * pad, narrow ? W : 520);
      const colX = narrow ? [0, 0.2, 0.36, 0.64].map((c) => pad + c * tw) : [0, 0.32, 0.47, 0.72].map((c) => pad + c * tw);
      const lh = narrow ? 22 : 26;
      const fs = narrow ? 12 : 14;
      const heads = [tx('Element', 'Element'), tx('Anzahl', 'Count'), tx('Atommasse', 'Atomic mass'), tx('Anteil an M', 'Share of M')];
      heads.forEach((h, i) => text(h, i === 3 ? pad + tw : colX[i]!, top, { size: fs - 1, weight: 700, color: t.muted, align: i === 3 ? 'right' : 'left' }));
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.35);
      g.beginPath();
      g.moveTo(pad, top + 7);
      g.lineTo(pad + tw, top + 7);
      g.stroke();
      g.restore();
      let y = top + lh;
      const rows = b.rows.slice(0, 8);
      for (const r of rows) {
        const c = atomColor(colors, r.symbol);
        drawSphere(g, colX[0]! + 7, y - fs * 0.35, 7, c, { dark: t.dark });
        const nm = narrow ? r.symbol : `${r.symbol}  ${r.name[lang()]}`;
        text(nm, colX[0]! + 20, y, { size: fs, weight: 700 });
        text(`${r.count}`, colX[1]!, y, { size: fs });
        text(`${num(lang(), r.M, 2)} u`, colX[2]!, y, { size: fs });
        const prod = `${r.count} · ${num(lang(), r.M, 2)} = ${num(lang(), r.total, 2)}`;
        text(prod, pad + tw, y, { align: 'right', size: fitSize(prod, fs, 600, pad + tw - colX[3]! + 10) });
        y += lh;
      }
      if (b.rows.length > rows.length) {
        text('…', colX[0]!, y, { size: fs, color: t.muted });
        y += lh;
      }
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.beginPath();
      g.moveTo(pad + tw * 0.55, y - lh + 8);
      g.lineTo(pad + tw, y - lh + 8);
      g.stroke();
      g.restore();
      const sum = `${tx('Summe', 'Sum')}: ${num(lang(), b.M, 2)} g/mol`;
      text(sum, pad + tw, y, { align: 'right', size: fitSize(sum, fs, 800, tw * 0.6), weight: 800 });
      y += lh * 1.1;

      // Massenanteile als Balken
      const barW = Math.min(W - 2 * pad, 640);
      const barH = narrow ? 26 : 30;
      text(tx('Massenanteile', 'Mass fractions'), pad, y, { size: fs - 1, weight: 700, color: t.muted });
      y += 8;
      let x = pad;
      const small: { x: number; t: string }[] = [];
      for (const r of b.rows) {
        const w = (r.total / b.M) * barW;
        g.save();
        g.fillStyle = atomColor(colors, r.symbol);
        g.fillRect(x, y, w, barH);
        g.strokeStyle = t.bg;
        g.lineWidth = 1.5;
        g.strokeRect(x, y, w, barH);
        g.restore();
        const pct = `${r.symbol} ${num(lang(), (100 * r.total) / b.M, 1)} %`;
        if (w > 64) {
          const light = ['H', 'Na', 'Cl', 'S', 'F', 'Al', 'Mg', 'Ca'].includes(r.symbol);
          text(pct, x + w / 2, y + barH / 2 + 1, { align: 'center', base: 'middle', size: narrow ? 11 : 12, weight: 700, color: light && !t.dark ? '#1b1f24' : '#ffffff' });
        } else if (w > 2) {
          small.push({ x: x + w / 2, t: pct });
        }
        x += w;
      }
      // schmale Anteile unter dem Balken beschriften
      let lastEnd = -Infinity;
      let row = 0;
      for (const q of small) {
        g.font = `600 11px ${t.font}`;
        const w = g.measureText(q.t).width;
        q.x = Math.min(W - pad - w / 2, Math.max(pad + w / 2, q.x));
        row = q.x - w / 2 < lastEnd + 6 ? row + 1 : 0;
        text(q.t, q.x, y + barH + 14 + row * 13, { align: 'center', size: 11, weight: 600, color: t.muted });
        lastEnd = q.x + w / 2;
      }
      y += barH + 22 + (small.length ? 14 + row * 13 : 0);

      // Ein Teilchen: die Atome einzeln
      const total = b.rows.reduce((s, r) => s + r.count, 0);
      if (y < H - 30 && total <= 60) {
        text(tx('Atome in einem Teilchen:', 'Atoms in one particle:'), pad, y, { size: fs - 1, weight: 700, color: t.muted });
        y += 16;
        const r0 = Math.max(7, Math.min(11, (W - 2 * pad) / (total * 2.4 + 2)));
        let ax = pad + r0;
        let ay = y + r0;
        for (const r of b.rows)
          for (let k = 0; k < r.count; k++) {
            if (ax > W - pad - r0) {
              ax = pad + r0;
              ay += r0 * 2.4;
            }
            if (ay > H - r0) break;
            drawSphere(g, ax, ay, r.symbol === 'H' ? r0 * 0.75 : r0, atomColor(colors, r.symbol), { dark: t.dark });
            ax += r0 * 2.3;
          }
      }
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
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
              : tx(`Gib deine Antwort${task.unit ? ` in ${task.unit}` : ''} unten ein und tippe auf „Prüfen“.`, `Enter your answer${task.unit ? ` in ${task.unit}` : ''} below and tap “Check”.`),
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
      if (m === 'zaehlen') {
        const a = amount(substanceById(p.stoff), p.m);
        ctx.readout('M', `${num(lang(), a.M, 2)} g/mol`);
        ctx.readout('n', `${smart(lang(), a.n)} mol`);
        ctx.readout('N', sci(lang(), a.N, 2));
      } else if (m === 'einmol') {
        const s = substanceById(p.stoff);
        ctx.readout('M', `${num(lang(), molarMassOf(s), 2)} g/mol`);
        ctx.readout('n', '1 mol');
        ctx.readout('N', sci(lang(), 6.022e23, 3));
      } else if (m === 'formel') {
        const b = breakdown(p.f);
        ctx.readout('M', b.ok ? `${num(lang(), b.M, 2)} g/mol` : '–');
        ctx.readout('n', null);
        ctx.readout('N', null);
      } else {
        ctx.readout('M', null);
        ctx.readout('n', null);
        ctx.readout('N', null);
      }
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
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'zaehlen' ? 'canvasCount' : m === 'einmol' ? 'canvasMol' : m === 'formel' ? 'canvasFormula' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'onemol') {
          const M = molarMassOf(substanceById(p.stoff));
          ctx.set({ m: Math.min(500, Math.round(M * 10) / 10) });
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
        if (m === 'einmol') return drawOneMol(W, H);
        if (m === 'formel') return drawFormula(W, H);
        drawCount(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
