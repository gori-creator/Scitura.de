import { defineSimulation, drawCard, roundRect, subText, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawCrystalSolid, drawDigitalBalance, drawLabBench, drawModelStage, drawSphere, drawSphereLabel, formulaText, labelColorOn, mixColor, parseFormula, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  images: {
    balance: 'digitalwaage.webp',
    bench: 'labortisch.webp',
    eisen: 'probe-eisen.webp',
    kupfer: 'probe-kupfer.webp',
    aluminium: 'probe-aluminium.webp',
    gold: 'probe-gold.webp',
    kohlenstoff: 'probe-graphit.webp',
    schwefel: 'probe-schwefel.webp',
    kochsalz: 'probe-kochsalz.webp',
    zucker: 'probe-zucker.webp',
  },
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
    { key: 'M', label: L('Molare Masse M', 'Molar mass M'), spoiler: true },
    { key: 'n', label: L('Stoffmenge n', 'Amount n'), spoiler: true },
    { key: 'N', label: L('Teilchenzahl N', 'Number of particles N'), spoiler: true },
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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

    /** Bühne links (schmal: oben) und Rechenkarte daneben */
    function split(W: number, H: number, wide: number, tall: number): { lab: Rect; card: Rect } {
      const pad = 8;
      if (W < 600) {
        const h = Math.round(H * tall) - pad;
        return { lab: { x: pad, y: pad, w: W - 2 * pad, h }, card: { x: pad, y: pad + h + 10, w: W - 2 * pad, h: H - h - 10 - 2 * pad } };
      }
      const w = Math.round(W * wide) - pad;
      return { lab: { x: pad, y: pad, w, h: H - 2 * pad }, card: { x: pad + w + 12, y: pad, w: W - w - 12 - 2 * pad, h: H - 2 * pad } };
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
      const back = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
      back.addColorStop(0, t.dark ? '#26364c' : '#ffffff');
      back.addColorStop(1, t.dark ? '#0f1827' : '#d7e4f2');
      g.fillStyle = back;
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
      g.strokeStyle = t.dark ? '#7d8da3' : '#8794a6';
      g.lineWidth = 5;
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
      const img = image(s.id);
      if (img) {
        // Foto der Probe: Kantenlänge wächst mit der dritten Wurzel der Masse
        const iw = maxW * (0.3 + 0.7 * frac);
        const ih = (iw * img.height) / img.width;
        // Die Dateien haben unten etwas Rand
        g.drawImage(img, x - iw / 2, y - ih * 0.8, iw, ih);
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
      const { lab, card } = split(W, H, 0.48, 0.45);
      const title = `${s.name[lang()]} (${fText(s.formula)})`;

      // Waage mit Probe auf dem Labortisch
      g.save();
      const bw = Math.min(lab.w * (narrow ? 0.56 : 0.78), 300);
      const bh = bw * 0.5;
      const floor = lab.y + lab.h - 14;
      bench(lab, floor - bh * 0.42);
      const bx = narrow ? lab.x + bw / 2 + 10 : lab.x + lab.w * 0.46;
      // Lupe hinter der Waage
      const zr = narrow ? Math.min(lab.h * 0.32, lab.w * 0.22) : Math.min(lab.w * 0.3, (lab.h - bh - 70) / 2);
      const zx = narrow ? lab.x + lab.w - zr - 12 : lab.x + lab.w - zr - 16;
      const zy = narrow ? lab.y + lab.h * 0.44 : lab.y + zr + 20;
      const pan = { x: bx, y: floor - bh * 0.84 };
      const cone = g.createLinearGradient(pan.x, pan.y, zx, zy);
      cone.addColorStop(0, withAlpha(t.series[0]!, 0.4));
      cone.addColorStop(1, withAlpha(t.series[0]!, 0.1));
      g.fillStyle = cone;
      const dir = Math.atan2(zy - pan.y, zx - pan.x);
      g.beginPath();
      g.moveTo(pan.x, pan.y - 6);
      g.lineTo(zx + Math.cos(dir + Math.PI / 2) * zr, zy + Math.sin(dir + Math.PI / 2) * zr);
      g.lineTo(zx + Math.cos(dir - Math.PI / 2) * zr, zy + Math.sin(dir - Math.PI / 2) * zr);
      g.closePath();
      g.fill();
      const bal = drawDigitalBalance(g, {
        x: bx - bw / 2,
        y: floor - bh,
        w: bw,
        h: bh,
        theme: t,
        image: ctx.images.get('balance'),
        value: `${num(lang(), p.m, p.m < 100 ? 2 : 1)} g`,
      });
      const frac = Math.cbrt(Math.min(1, p.m / 500));
      drawSample(s, bal.pan.x, bal.pan.y + 3, bal.panWidth * 0.9, frac);
      drawZoom(s, zx, zy, zr);
      pill(tx('stark vergrößert', 'hugely magnified'), zx, zy + zr + (narrow ? 14 : 4), { size: 12, color: t.muted });
      pill(title, lab.x + 10, lab.y + 22, { size: narrow ? 15 : 17, align: 'left', maxW: narrow ? lab.w - 30 : lab.w - 2 * zr - 50 });
      g.restore();

      // Rechenkarte
      drawCard(g, card, t, t.series[0]);
      const pad = narrow ? 14 : 18;
      const fs = narrow ? 13 : 14;
      const lh = Math.min(34, Math.max(19, card.h / (narrow ? 17 : 14.5)));
      const maxW = card.w - 2 * pad;
      let y = card.y + pad + fs;
      const pn = PARTICLE_NAME[s.kind][lang()];
      const f = fText(s.formula);
      // Aufgabenmodus: Ergebnisse erst nach dem Aufdecken
      const M = ctx.isHidden('M') ? '?' : num(lang(), a.M, 2);
      const n = ctx.isHidden('n') ? '?' : smart(lang(), a.n);
      const N = ctx.isHidden('N') ? '?' : sci(lang(), a.N, 2);
      const rows: { head: string; body: string; color: string }[] = [
        { head: tx('1  Wiegen', '1  Weigh'), body: `m = ${num(lang(), p.m, 2)} g`, color: t.series[0]! },
        { head: tx('2  Molare Masse ablesen', '2  Read the molar mass'), body: `M(${f}) = ${M} g/mol`, color: t.series[1]! },
        {
          head: tx('3  Stoffmenge berechnen', '3  Calculate the amount'),
          body: `n = m / M = ${num(lang(), p.m, 2)} g : ${M} g/mol = ${n} mol`,
          color: t.series[2]!,
        },
        {
          head: tx(`4  Teilchen zählen (${pn})`, `4  Count the particles (${pn})`),
          body: `N = n · N_A = ${n} mol · ${sci(lang(), 6.022e23, 3)} /mol = ${N}`,
          color: t.series[4]!,
        },
      ];
      for (const r of rows) {
        text(r.head, card.x + pad, y, { size: fs - 1, weight: 700, color: r.color });
        y += lh * 0.95;
        const size = fitSize(r.body, fs + 1, 600, maxW);
        // Formelzeile mit echtem Index (N_A)
        subText(g, r.body, card.x + pad, y, { size, family: t.font, weight: 600, color: t.text, align: 'left' });
        y += lh * 1.25;
      }
      if (ctx.hidden) return;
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

    function drawCube(x: number, y: number, a: number, color: string, liquid: boolean, id: string): void {
      const g = surface.g;
      const t = th();
      // Körper im Stil „Glossy 3D“; Kantenlänge a bleibt das Maß für das Volumen
      const kind = id === 'kochsalz' || id === 'nacl' ? 'salt' : id === 'zucker' ? 'sugar' : 'cube';
      g.save();
      g.globalAlpha = liquid ? 0.8 : 1;
      drawCrystalSolid(g, { kind, x, y: y - a * 0.7, size: a, theme: t, color, shadow: false, seed: 4 + id.length });
      g.restore();
    }

    function drawOneMol(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const card: Rect = { x: 8, y: 8, w: W - 16, h: H - 16 };
      drawCard(g, card, t, t.series[0]);
      const title = tx('Je 1 mol = 6,022 · 10²³ Teilchen', 'Each 1 mol = 6.022 · 10²³ particles');
      text(title, W / 2, narrow ? 32 : 36, { align: 'center', size: fitSize(title, narrow ? 17 : 20, 700, W - 40), weight: 700 });
      const sub = narrow
        ? tx('gleiche Teilchenzahl, andere Masse und Größe', 'same number of particles, different mass and size')
        : tx('gleiche Teilchenzahl – aber verschiedene Masse und verschiedenes Volumen', 'same number of particles – but different mass and volume');
      text(sub, W / 2, narrow ? 51 : 56, { align: 'center', size: fitSize(sub, narrow ? 12 : 13, 500, W - 32), weight: 500, color: t.muted });
      const sideOf = (s: Substance) => Math.cbrt(molarMassOf(s) / s.density);
      // Reihen unterschiedlich voll: So bleibt für den großen Zuckerwürfel Platz und der Maßstab wird größer
      const rows = (narrow ? [5, 4, 1] : [5, 5]).map((n, k, all) => {
        const from = all.slice(0, k).reduce((q, v) => q + v, 0);
        return SUBSTANCES.slice(from, from + n);
      });
      const left = card.x + 8;
      const width = card.w - 16;
      const top = narrow ? 62 : 70;
      const labelH = 52;
      const boardH = 9;
      const minW = narrow ? Math.min(62, width / 5.3) : 92;
      const avail = card.y + card.h - 12 - top - rows.length * (labelH + boardH);
      const tall = rows.map((row) => Math.max(...row.map(sideOf)));
      /** Breiten einer Reihe beim Maßstab k: mindestens so breit wie die Beschriftung */
      const widths = (row: Substance[], k: number) => row.map((s) => Math.max(minW, sideOf(s) * 1.5 * k));
      let pxPerCm = avail / (1.38 * tall.reduce((q, v) => q + v, 0));
      while (pxPerCm > 6 && rows.some((row) => widths(row, pxPerCm).reduce((q, v) => q + v, 0) > width)) pxPerCm -= 0.25;
      const spare = Math.max(0, avail - 1.38 * pxPerCm * tall.reduce((q, v) => q + v, 0)) / rows.length;
      let yy = top;
      rows.forEach((row, ri) => {
        const base = yy + spare + tall[ri]! * pxPerCm * 1.38;
        // Regalbrett
        const wood = g.createLinearGradient(0, base - 2, 0, base + boardH);
        wood.addColorStop(0, t.dark ? '#a88058' : '#e2b482');
        wood.addColorStop(1, t.dark ? '#6d4d30' : '#b98452');
        g.save();
        g.fillStyle = withAlpha('#000000', t.dark ? 0.35 : 0.1);
        g.fillRect(left + 4, base + boardH - 1, width - 8, 5);
        g.fillStyle = wood;
        roundRect(g, left, base - 2, width, boardH, 3);
        g.fill();
        g.restore();
        const ws = widths(row, pxPerCm);
        const add = (width - ws.reduce((q, v) => q + v, 0)) / row.length;
        let x = left;
        row.forEach((s, i) => {
          const tw = ws[i]! + add;
          const cx = x + tw / 2;
          x += tw;
          const M = molarMassOf(s);
          const V = M / s.density;
          const a = Math.cbrt(V) * pxPerCm;
          if (s.id === p.stoff) {
            g.save();
            g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.2 : 0.1);
            const sw = Math.min(tw - 4, Math.max(tw > 116 ? 136 : minW, a * 1.7));
            const sy = base + 2 - a * 1.5 - 6;
            roundRect(g, cx - sw / 2, sy, sw, base + boardH + labelH - 4 - sy, 10);
            g.fill();
            g.strokeStyle = t.series[0]!;
            g.lineWidth = 2;
            g.stroke();
            g.restore();
          }
          drawCube(cx, base - a * 0.05, a, s.color, s.liquid, s.id);
          const name = s.name[lang()].replace(/ \(.*\)$/, '');
          const f = fText(s.formula);
          const one = `${name} ${f}`;
          const mass = `${num(lang(), M, 1)} g`;
          const vol = `${num(lang(), V, V < 10 ? 1 : 0)} cm³${s.liquid ? tx(' (fl.)', ' (liq.)') : ''}`;
          const y1 = base + boardH + 15;
          const wide = tw > 116;
          text(wide ? one : name, cx, y1, { align: 'center', size: fitSize(wide ? one : name, 13, 700, tw - 4), weight: 700 });
          if (wide) {
            text(`${mass} · ${vol}`, cx, y1 + 16, { align: 'center', size: fitSize(`${mass} · ${vol}`, 12.5, 500, tw - 4), weight: 500, color: t.muted });
          } else {
            text(mass, cx, y1 + 15, { align: 'center', size: 12, weight: 600 });
            text(vol, cx, y1 + 29, { align: 'center', size: fitSize(vol, 12, 500, tw - 2), weight: 500, color: t.muted });
          }
        });
        yy = base + boardH + labelH;
      });
      // Maßstab 1 cm
      const sx = card.x + 16;
      const sy = narrow ? yy - labelH - boardH - 10 : card.y + 28;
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
      text('1 cm', sx + pxPerCm + 6, sy, { size: 12, color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Molare Masse aus der Formel                            */
    /* -------------------------------------------------------------- */

    function drawFormula(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const b = breakdown(p.f);
      if (!b.ok) {
        const pad = narrow ? 24 : 36;
        drawCard(g, { x: 8, y: 8, w: W - 16, h: H - 16 }, t, t.series[3]);
        g.font = `600 ${narrow ? 14 : 16}px ${t.font}`;
        g.fillStyle = t.series[3]!;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(b.error[lang()], pad, pad + 10, W - 2 * pad, 22);
        return;
      }
      const f = fText(p.f.trim());
      const hide = ctx.isHidden('M');
      const gap = 10;
      const barCard: Rect = { x: 8, y: H - 8 - 92, w: W - 16, h: 92 };
      const stage: Rect = narrow ? { x: 8, y: 8, w: W - 16, h: Math.round(H * 0.4) } : { x: 8, y: 8, w: Math.round(W * 0.42), h: barCard.y - gap - 8 };
      const card: Rect = narrow ? { x: 8, y: stage.y + stage.h + gap, w: W - 16, h: barCard.y - 2 * gap - stage.y - stage.h } : { x: stage.x + stage.w + 12, y: 8, w: W - stage.x - stage.w - 20, h: stage.h };

      // Bühne: alle Atome eines Teilchens (einer Formeleinheit) als große Kugeln, nach Element sortiert
      drawModelStage(g, stage, t, t.series[0]!);
      const head = `M(${f}) = ${hide ? '?' : num(lang(), b.M, 2)} g/mol`;
      text(head, stage.x + stage.w / 2, stage.y + 34, { align: 'center', size: fitSize(head, narrow ? 21 : 23, 800, stage.w - 28), weight: 800, color: t.series[0] });
      const total = b.rows.reduce((q, r) => q + r.count, 0);
      const list: { sym: string; k: number }[] = [];
      for (const r of b.rows) for (let k = 0; k < Math.min(r.count, 80); k++) list.push({ sym: r.symbol, k: r.symbol === 'H' ? 0.72 : 1 });
      const area: Rect = { x: stage.x + 16, y: stage.y + 50, w: stage.w - 32, h: stage.h - 86 };
      let cell = 0;
      let cols = 1;
      for (let c = 1; c <= Math.min(list.length, 16); c++) {
        const q = Math.min(area.w / c, area.h / Math.ceil(list.length / c), 92);
        if (q > cell) {
          cell = q;
          cols = c;
        }
      }
      if (total <= 80) {
        const n = Math.ceil(list.length / cols);
        const y0 = area.y + (area.h - n * cell) / 2;
        list.forEach((it, i) => {
          const row = Math.floor(i / cols);
          const inRow = row === n - 1 ? list.length - row * cols : cols;
          const x = area.x + area.w / 2 + ((i % cols) - (inRow - 1) / 2) * cell;
          const y = y0 + (row + 0.5) * cell;
          const rr = cell * 0.44 * it.k;
          const c = atomColor(colors, it.sym);
          drawSphere(g, x, y, rr, c, { dark: t.dark });
          if (rr >= 11) drawSphereLabel(g, it.sym, x, y, rr, c, t);
        });
      }
      const cap = total <= 80 ? tx('Atome in einem Teilchen', 'atoms in one particle') : tx(`${total} Atome in einem Teilchen`, `${total} atoms in one particle`);
      text(cap, stage.x + stage.w / 2, stage.y + stage.h - 14, { align: 'center', size: 13, weight: 600, color: t.muted });

      // Tabelle
      drawCard(g, card, t, t.series[2]);
      const pad = card.x + 14;
      const tw = card.w - 28;
      const rows = b.rows.slice(0, 8);
      const lines = rows.length + (b.rows.length > rows.length ? 1 : 0);
      const lh = Math.max(19, Math.min(narrow ? 46 : 74, (card.h - 40) / (lines + 1.2)));
      const top = card.y + 24;
      const colX = (narrow ? [0, 0.18, 0.35] : [0, 0.36, 0.5]).map((c) => pad + c * tw);
      const fs = narrow ? 13 : 14;
      const heads = [tx('Element', 'Element'), tx('Anzahl', 'Count'), tx('Atommasse', 'Atomic mass'), narrow ? tx('Anteil', 'Share') : tx('Anteil an M', 'Share of M')];
      heads.forEach((h, i) => text(h, i === 3 ? pad + tw : colX[i]!, top, { size: 12.5, weight: 700, color: t.muted, align: i === 3 ? 'right' : 'left' }));
      const rule = (x: number, y: number, a: number) => {
        g.save();
        g.strokeStyle = withAlpha(t.text, a);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(pad + tw, y);
        g.stroke();
        g.restore();
      };
      rule(pad, top + 8, 0.2);
      let y = top + 8 + lh * 0.7;
      for (const r of rows) {
        const c = atomColor(colors, r.symbol);
        const br = Math.min(narrow ? 13 : 17, lh * 0.38);
        drawSphere(g, colX[0]! + br, y - fs * 0.35, br, c, { dark: t.dark });
        const nm = narrow ? r.symbol : `${r.symbol}  ${r.name[lang()]}`;
        text(nm, colX[0]! + br * 2 + 6, y, { size: fitSize(nm, fs, 700, colX[1]! - colX[0]! - br * 2 - 10), weight: 700 });
        text(`${r.count}`, colX[1]!, y, { size: fs });
        text(`${num(lang(), r.M, 2)} u`, colX[2]!, y, { size: fs });
        const prod = `${r.count} · ${num(lang(), r.M, 2)} = ${hide ? '?' : num(lang(), r.total, 2)}`;
        text(prod, pad + tw, y, { align: 'right', size: fitSize(prod, fs, 600, pad + tw - colX[2]! - 62) });
        y += lh;
      }
      if (b.rows.length > rows.length) {
        text('…', colX[0]!, y, { size: fs, color: t.muted });
        y += lh;
      }
      rule(pad + tw * 0.45, y - lh * 0.6, 0.5);
      const sum = `${tx('Summe', 'Sum')}: ${hide ? '?' : num(lang(), b.M, 2)} g/mol`;
      text(sum, pad + tw, y + 2, { align: 'right', size: fitSize(sum, fs + 1, 800, tw * 0.8), weight: 800 });

      // Massenanteile als Balken
      drawCard(g, barCard, t, t.series[4]);
      text(tx('Massenanteile', 'Mass fractions'), barCard.x + 14, barCard.y + 21, { size: 13, weight: 700, color: t.muted });
      const bx = barCard.x + 14;
      const barW = barCard.w - 28;
      const by = barCard.y + 31;
      const barH = 34;
      let x = bx;
      const small: { x: number; t: string }[] = [];
      g.save();
      roundRect(g, bx, by, barW, barH, 9);
      g.clip();
      for (const r of b.rows) {
        const w = (r.total / b.M) * barW;
        const c = atomColor(colors, r.symbol);
        g.fillStyle = c;
        g.fillRect(x, by, w, barH);
        const shine = g.createLinearGradient(0, by, 0, by + barH);
        shine.addColorStop(0, 'rgba(255,255,255,0.3)');
        shine.addColorStop(0.45, 'rgba(255,255,255,0)');
        shine.addColorStop(1, 'rgba(0,0,0,0.14)');
        g.fillStyle = shine;
        g.fillRect(x, by, w, barH);
        if (x > bx) {
          g.fillStyle = t.dark ? '#141b26' : '#ffffff';
          g.fillRect(x - 1, by, 2, barH);
        }
        const pct = `${r.symbol} ${hide ? '?' : num(lang(), (100 * r.total) / b.M, 1)} %`;
        if (w > 72) text(pct, x + w / 2, by + barH / 2 + 1, { align: 'center', base: 'middle', size: 13.5, weight: 750, color: labelColorOn(c, t) });
        else if (w > 2) small.push({ x: x + w / 2, t: pct });
        x += w;
      }
      g.restore();
      // schmale Anteile unter dem Balken beschriften
      let lastEnd = -Infinity;
      for (const q of small) {
        g.font = `650 12px ${t.font}`;
        const w = g.measureText(q.t).width;
        const cx = Math.max(lastEnd + 8 + w / 2, Math.min(bx + barW - w / 2, Math.max(bx + w / 2, q.x)));
        if (cx + w / 2 > bx + barW + 4) break;
        text(q.t, cx, by + barH + 17, { align: 'center', size: 12, weight: 650, color: t.muted });
        lastEnd = cx + w / 2;
      }
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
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
        if (mode() !== 'ueben') sheet.leave();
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
