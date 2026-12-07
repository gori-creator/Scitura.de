import { defineSimulation, roundRect, Surface, withAlpha } from '../../../sim-core';
import {
  atomColor,
  drawBurette,
  drawErlenmeyer,
  drawSphere,
  drawThermometer,
  formulaText,
  indicatorFormColor,
  liquidColor,
  mixColor,
  readAtomColors,
  readIndicatorColors,
  type AtomColors,
  type ChemTheme,
  type IndicatorPalette,
} from '../../../sim-core/chem';
import {
  ACIDS,
  acidById,
  BASES,
  baseById,
  checkTask,
  deltaT,
  HUE_NAME,
  IND_NAME,
  indMix,
  KIND_NAME,
  kindOf,
  mainHue,
  makeTask,
  mixPH,
  particles,
  plain,
  saltOf,
  type Hue,
  type IndId,
  type NeutTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'versuch' | 'teilchen' | 'salze' | 'ueben';

const V_MAX = 20;
const ROOM = 20;

/**
 * Neutralisation: Natronlauge mit Salzsäure versetzen (Indikatorfarbe,
 * pH-Kurve, Temperatur), Teilchenbilanz H₃O⁺ + OH⁻ → 2 H₂O, Salzbildung
 * aus verschiedenen Säuren und Laugen, Aufgaben.
 */
export default defineSimulation({
  id: 'neutralisation',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Säure zur Lauge geben', 'Add acid to alkali') },
        { value: 'teilchen', label: L('Was passiert mit den Teilchen?', 'What happens to the particles?') },
        { value: 'salze', label: L('Welches Salz entsteht?', 'Which salt forms?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'versuch',
    },
    { key: 'v', type: 'number', label: L('Zugegebene Salzsäure', 'Hydrochloric acid added'), min: 0, max: V_MAX, step: 0.5, default: 0, unit: 'mL', visibleIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen' },
    {
      key: 'ind',
      type: 'choice',
      label: L('Indikator', 'Indicator'),
      options: [
        { value: 'universal', label: IND_NAME.universal },
        { value: 'btb', label: IND_NAME.btb },
        { value: 'phph', label: IND_NAME.phph },
      ],
      default: 'universal',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'acid', type: 'choice', label: L('Säure', 'Acid'), options: ACIDS.map((a) => ({ value: a.id, label: a.name })), default: 'hcl', visibleIf: (v) => v.mode === 'salze' },
    { key: 'base', type: 'choice', label: L('Lauge', 'Alkali'), options: BASES.map((b) => ({ value: b.id, label: b.name })), default: 'naoh', visibleIf: (v) => v.mode === 'salze' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'drop', label: L('+ 1 mL', '+ 1 mL'), primary: true, visibleIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen' },
    { id: 'reset', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Im Kolben sind 10 mL Natronlauge mit Indikator. Gib Salzsäure gleicher Konzentration aus der Bürette dazu und beobachte Farbe, pH-Wert und Temperatur.', 'The flask holds 10 mL of sodium hydroxide solution with indicator. Add hydrochloric acid of the same concentration from the burette and watch the colour, pH and temperature.')
      : v.mode === 'teilchen'
        ? L('Im Modell steht jedes Teilchen für viele Milliarden. 1 mL Säure bringt hier ein H₃O⁺-Ion und ein Cl⁻-Ion mit.', 'In the model each particle stands for many billions. Here 1 mL of acid brings one H₃O⁺ ion and one Cl⁻ ion.')
        : v.mode === 'salze'
          ? L('Wähle eine Säure und eine Lauge. Das Metall-Ion der Lauge und das Säurerest-Ion der Säure bilden das Salz.', 'Choose an acid and an alkali. The metal ion of the alkali and the acid anion of the acid form the salt.')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'pH', label: L('pH-Wert', 'pH') },
    { key: 'kind', label: L('Die Lösung ist', 'The solution is') },
    { key: 'dT', label: L('Erwärmung in K', 'Temperature rise in K') },
  ],
  presets: [
    { id: 'start', label: L('Natronlauge mit Indikator', 'Sodium hydroxide solution with indicator'), values: { mode: 'versuch', v: 0, ind: 'universal' } },
    { id: 'eq', label: L('Genau neutral', 'Exactly neutral'), values: { mode: 'versuch', v: 10, ind: 'universal' } },
    { id: 'phph', label: L('Mit Phenolphthalein', 'With phenolphthalein'), values: { mode: 'versuch', v: 8, ind: 'phph' } },
    { id: 'parts', label: L('Teilchen: halb neutralisiert', 'Particles: half neutralised'), values: { mode: 'teilchen', v: 5 } },
    { id: 'excess', label: L('Teilchen: zu viel Säure', 'Particles: too much acid'), values: { mode: 'teilchen', v: 14 } },
    { id: 'sulfate', label: L('Natriumsulfat', 'Sodium sulfate'), values: { mode: 'salze', acid: 'h2so4', base: 'naoh' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Neutralisation',
      canvasTry: 'Bürette mit Salzsäure über einem Kolben mit Natronlauge und Indikator, daneben Thermometer und pH-Kurve',
      canvasParticles: 'Teilchenbild mit Natrium-, Chlorid-, Hydroxid- und Oxonium-Ionen und entstandenen Wassermolekülen',
      canvasSalts: 'Reaktionsgleichung einer Neutralisation mit den Ionen von Säure, Lauge und Salz',
      canvasQuiz: 'Übungsaufgabe zur Neutralisation',
    },
    en: {
      canvas: 'Neutralisation',
      canvasTry: 'Burette with hydrochloric acid above a flask of sodium hydroxide solution with indicator, next to it a thermometer and pH curve',
      canvasParticles: 'Particle picture with sodium, chloride, hydroxide and oxonium ions and water molecules formed',
      canvasSalts: 'Equation of a neutralisation with the ions of acid, alkali and salt',
      canvasQuiz: 'Practice task on neutralisation',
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
    let palette: IndicatorPalette = readIndicatorColors();

    let task: NeutTask = makeTask(1);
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

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);

    const colorless = (): string => mixColor(th().bg, liquidColor(th()), 0.3);
    const hueColor = (h: Hue): string => (h === 'colorless' ? colorless() : indicatorFormColor(palette, h, th(), 0.85));
    function indColor(id: IndId, pH: number): string {
      const m = indMix(id, pH);
      return mixColor(hueColor(m.a), hueColor(m.b), m.t);
    }
    function kindColor(pH: number): string {
      const k = kindOf(pH);
      return k === 'sauer' ? th().series[3]! : k === 'alkalisch' ? th().series[0]! : th().series[2]!;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Versuch                                                */
    /* -------------------------------------------------------------- */

    function drawTry(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const v = p.v;
      const ind = p.ind as IndId;
      const pH = mixPH(v);
      // Aufbau links (schmal: oben)
      const setupW = narrow ? W : W * 0.46;
      const setupH = narrow ? H * 0.56 : H;
      const fx = setupW * 0.45;
      const floor = setupH - (narrow ? 34 : 40);
      const fh = Math.min(setupH * 0.36, 150);
      const bTop = 12;
      const bH = floor - fh * 0.75 - bTop;
      drawBurette(g, { x: fx, top: bTop, h: bH, theme: t, lang: lang(), reading: v, capacity: 25, liquid: colorless(), open: false, width: narrow ? 9 : 11 });
      text(tx('Salzsäure', 'hydrochloric acid'), fx + 16, bTop + 14, { size: narrow ? 11 : 12.5, weight: 700 });
      text('c = 0,1 mol/L'.replace('0,1', fmt(0.1, 1)), fx + 16, bTop + 30, { size: narrow ? 10.5 : 11.5, color: t.muted });
      const level = Math.min(0.85, 0.35 + (0.4 * v) / V_MAX);
      drawErlenmeyer(g, { x: fx, y: floor, h: fh, theme: t, level, liquid: indColor(ind, pH), marks: false });
      const name = IND_NAME[ind][lang()];
      text(tx('10 mL Natronlauge', '10 mL sodium hydroxide solution'), fx, floor + 18, { align: 'center', size: fitSize(tx('10 mL Natronlauge', '10 mL sodium hydroxide solution'), narrow ? 11 : 12.5, 700, setupW - 70), weight: 700 });
      text(`+ ${name}: ${HUE_NAME[mainHue(ind, pH)][lang()]}`, fx, floor + 33, { align: 'center', size: fitSize(`+ ${name}: ${HUE_NAME[mainHue(ind, pH)][lang()]}`, narrow ? 10.5 : 12, 600, setupW - 70), color: t.muted });
      // Thermometer
      const T = ROOM + deltaT(v);
      const thx = Math.min(setupW - 24, fx + fh * 0.62 + 26);
      drawThermometer(g, { x: thx, top: floor - fh * 1.55, bottom: floor - 4, theme: t, lang: lang(), value: T, min: 19, max: 22, labelStep: 1, step: 0.5 });
      text(`${fmt(T, 1)} °C`, thx, floor + 18, { align: 'center', size: narrow ? 11 : 12.5, weight: 700, color: t.series[3] });

      // pH-Kurve rechts (schmal: unten)
      const gx0 = narrow ? 44 : W * 0.52 + 30;
      const gx1 = W - 18;
      const gy0 = narrow ? setupH + 44 : 70;
      const gy1 = narrow ? H - 30 : H - 60;
      const X = (ml: number) => gx0 + ((gx1 - gx0) * ml) / V_MAX;
      const Y = (ph: number) => gy1 - ((gy1 - gy0) * ph) / 14;
      // Hintergrund sauer / alkalisch
      g.save();
      g.fillStyle = withAlpha(t.series[0]!, 0.08);
      g.fillRect(gx0, Y(14), gx1 - gx0, Y(7) - Y(14));
      g.fillStyle = withAlpha(t.series[3]!, 0.08);
      g.fillRect(gx0, Y(7), gx1 - gx0, Y(0) - Y(7));
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1;
      g.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(gx0, Y(7));
      g.lineTo(gx1, Y(7));
      g.moveTo(X(10), gy0);
      g.lineTo(X(10), gy1);
      g.stroke();
      g.restore();
      for (let k = 0; k <= 14; k += 2) text(String(k), gx0 - 6, Y(k), { align: 'right', base: 'middle', size: 10.5, color: t.muted });
      for (let k = 0; k <= V_MAX; k += 5) text(String(k), X(k), gy1 + 14, { align: 'center', size: 10.5, color: t.muted });
      text(tx('pH', 'pH'), gx0 - 6, gy0 - 10, { align: 'right', size: 11, weight: 700, color: t.muted });
      text(tx('Salzsäure in mL', 'hydrochloric acid in mL'), gx1, gy1 + 28, { align: 'right', size: 11, weight: 700, color: t.muted });
      text(tx('alkalisch', 'alkaline'), gx1 - 6, Y(13.4), { align: 'right', size: 11, weight: 700, color: t.series[0] });
      text(tx('sauer', 'acidic'), gx1 - 6, Y(0.6), { align: 'right', size: 11, weight: 700, color: t.series[3] });
      text(tx('neutral', 'neutral'), gx0 + 6, Y(7) - 5, { size: 11, weight: 700, color: t.series[2] });
      // Kurve bis zur aktuellen Zugabe kräftig, danach blass
      const curve = (a: number, b: number, color: string, w: number) => {
        g.save();
        g.strokeStyle = color;
        g.lineWidth = w;
        g.beginPath();
        for (let ml = a; ml <= b + 1e-9; ml += 0.05) {
          const x = X(ml);
          const y = Y(mixPH(ml));
          if (ml === a) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        g.restore();
      };
      curve(0, V_MAX, withAlpha(t.muted, 0.25), 2);
      if (v > 0) curve(0, v, t.series[4]!, 3);
      g.save();
      g.fillStyle = indColor(ind, pH);
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(X(v), Y(pH), 7, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      // Wert
      const head = `pH = ${fmt(pH, 1)} · ${KIND_NAME[kindOf(pH)][lang()]}`;
      text(head, gx0, gy0 - (narrow ? 24 : 30), { size: fitSize(head, narrow ? 14 : 18, 800, gx1 - gx0), weight: 800, color: kindColor(pH) });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchen                                               */
    /* -------------------------------------------------------------- */

    function charge(x: number, y: number, r: number, c: string): void {
      text(c, x, y, { align: 'center', base: 'middle', size: Math.max(10, r * 1.1), weight: 800, color: th().text });
    }

    function water(x: number, y: number, r: number, a: number): void {
      const d = th().dark;
      drawSphere(surface.g, x + Math.cos(a - 0.9) * r * 0.9, y + Math.sin(a - 0.9) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: d });
      drawSphere(surface.g, x + Math.cos(a + 0.9) * r * 0.9, y + Math.sin(a + 0.9) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: d });
      drawSphere(surface.g, x, y, r * 0.75, atomColor(colors, 'O'), { dark: d });
    }

    function oxonium(x: number, y: number, r: number): void {
      const d = th().dark;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        drawSphere(surface.g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: d });
      }
      drawSphere(surface.g, x, y, r * 0.75, atomColor(colors, 'O'), { dark: d });
      charge(x + r * 1.25, y - r * 1.1, r, '+');
    }

    function hydroxide(x: number, y: number, r: number): void {
      const d = th().dark;
      drawSphere(surface.g, x + r * 0.75, y - r * 0.3, r * 0.5, atomColor(colors, 'H'), { dark: d });
      drawSphere(surface.g, x, y, r * 0.8, atomColor(colors, 'O'), { dark: d });
      charge(x + r * 1.3, y - r * 1.1, r, '−');
    }

    function ion(el: string, x: number, y: number, r: number, c: string): void {
      drawSphere(surface.g, x, y, r, atomColor(colors, el), { dark: th().dark });
      charge(x + r * 1.35, y - r * 1.15, r * 0.9, c);
    }

    function drawParticles(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const v = Math.round(p.v);
      const P = particles(v);
      const pH = mixPH(v);
      // Kasten
      const bx = narrow ? 10 : 16;
      const by = narrow ? 40 : 46;
      const bw = narrow ? W - 20 : W * 0.58;
      const bh = narrow ? H * 0.5 : H - by - 18;
      g.save();
      g.fillStyle = t.dark ? '#0f1520' : '#f7f9fc';
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.lineWidth = 2;
      g.fillRect(bx, by, bw, bh);
      g.strokeRect(bx, by, bw, bh);
      g.restore();
      const head = `${fmt(v, 0)} mL ${tx('Salzsäure zu 10 mL Natronlauge', 'hydrochloric acid to 10 mL sodium hydroxide solution')}`;
      text(head, bx, by - 14, { size: fitSize(head, narrow ? 13 : 15, 700, bw), weight: 700 });
      // Raster: feste Plätze, damit nichts überlappt
      const items: string[] = [...Array(P.na).fill('Na'), ...Array(P.cl).fill('Cl'), ...Array(P.oh).fill('OH'), ...Array(P.h3o).fill('H3O'), ...Array(P.water).fill('W')];
      const cols = narrow ? 7 : 9;
      const rows = Math.ceil(66 / cols);
      const cw = bw / cols;
      const rh = bh / rows;
      const r = Math.min(cw, rh) * (narrow ? 0.34 : 0.27);
      // gleichmäßig gemischt: Plätze pseudo-zufällig vergeben
      const slots = Array.from({ length: cols * rows }, (_, i) => i);
      let s = 7;
      for (let i = slots.length - 1; i > 0; i--) {
        s = (s * 16807) % 2147483647;
        const j = s % (i + 1);
        [slots[i], slots[j]] = [slots[j]!, slots[i]!];
      }
      items.forEach((it, i) => {
        const slot = slots[i % slots.length]!;
        const cx = bx + cw * ((slot % cols) + 0.5) + (((slot * 37) % 7) - 3) * cw * 0.04;
        const cy = by + rh * (Math.floor(slot / cols) + 0.5) + (((slot * 53) % 7) - 3) * rh * 0.04;
        if (it === 'Na') ion('Na', cx, cy, r * 0.85, '+');
        else if (it === 'Cl') ion('Cl', cx, cy, r * 1.05, '−');
        else if (it === 'OH') hydroxide(cx, cy, r * 1.25);
        else if (it === 'H3O') oxonium(cx, cy, r * 1.25);
        else {
          g.globalAlpha = 0.6;
          water(cx, cy, r * 1.1, slot);
          g.globalAlpha = 1;
        }
      });

      // Bilanz
      const ax = narrow ? 14 : bx + bw + 22;
      const aw = narrow ? W - 28 : W - ax - 14;
      let y = narrow ? by + bh + 28 : by + 6;
      const eq = 'H₃O⁺ + OH⁻ → 2 H₂O';
      text(eq, ax, y + 8, { size: fitSize(eq, narrow ? 16 : 20, 800, aw), weight: 800, color: t.series[4] });
      y += narrow ? 30 : 42;
      const lr = narrow ? 7 : 9;
      const rows2: [() => void, string, number][] = [
        [() => hydroxide(ax + lr, y - lr * 0.4, lr), tx('Hydroxid-Ionen OH⁻', 'hydroxide ions OH⁻'), P.oh],
        [() => oxonium(ax + lr, y - lr * 0.4, lr), tx('Oxonium-Ionen H₃O⁺', 'oxonium ions H₃O⁺'), P.h3o],
        [() => water(ax + lr, y - lr * 0.4, lr, 0), tx('entstandenes Wasser H₂O', 'water formed H₂O'), P.water],
        [() => ion('Na', ax + lr, y - lr * 0.4, lr * 0.8, ''), tx('Natrium-Ionen Na⁺', 'sodium ions Na⁺'), P.na],
        [() => ion('Cl', ax + lr, y - lr * 0.4, lr * 0.9, ''), tx('Chlorid-Ionen Cl⁻', 'chloride ions Cl⁻'), P.cl],
      ];
      for (const [draw, label, n] of rows2) {
        draw();
        text(label, ax + lr * 3.2, y, { size: fitSize(label, narrow ? 11.5 : 13, 600, aw - lr * 3.2 - 36), weight: 600 });
        text(String(n), ax + aw, y, { align: 'right', size: narrow ? 13 : 15, weight: 800 });
        y += narrow ? 20 : 27;
      }
      y += 6;
      const verdict = `pH ≈ ${fmt(pH, 1)} · ${KIND_NAME[kindOf(pH)][lang()]}`;
      text(verdict, ax, y + 6, { size: narrow ? 14 : 16, weight: 800, color: kindColor(pH) });
      y += narrow ? 22 : 28;
      g.font = `500 ${narrow ? 11.5 : 12.5}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(
        v < 10
          ? tx('Noch OH⁻-Ionen übrig: alkalisch. Na⁺ und Cl⁻ reagieren nicht mit (Zuschauer-Ionen).', 'OH⁻ ions still left: alkaline. Na⁺ and Cl⁻ do not take part (spectator ions).')
          : v === 10
            ? tx('Alle OH⁻ und H₃O⁺ haben zu Wasser reagiert: neutral. Übrig bleibt Kochsalzlösung (Na⁺ und Cl⁻).', 'All OH⁻ and H₃O⁺ have reacted to water: neutral. What is left is salt solution (Na⁺ and Cl⁻).')
            : tx('Keine OH⁻-Ionen mehr, die H₃O⁺-Ionen bleiben übrig: sauer.', 'No OH⁻ ions left, the H₃O⁺ ions remain: acidic.'),
        ax,
        y,
        aw,
        narrow ? 15 : 17,
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Salze                                                  */
    /* -------------------------------------------------------------- */

    function ionChip(label: string, x: number, y: number, color: string, size: number): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(label).width + size * 1.1;
      const h = size * 1.7;
      g.fillStyle = withAlpha(color, 0.18);
      g.strokeStyle = color;
      g.lineWidth = 1.5;
      roundRect(g, x, y - h / 2, w, h, h / 2);
      g.fill();
      g.stroke();
      g.fillStyle = th().text;
      g.textBaseline = 'middle';
      g.fillText(label, x + size * 0.55, y + 1);
      g.restore();
      return w;
    }

    function drawSalts(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const a = acidById(p.acid);
      const b = baseById(p.base);
      const s = saltOf(a, b);
      const pad = narrow ? 14 : 28;
      const maxW = W - 2 * pad;
      let y = narrow ? 30 : 44;
      // Wortgleichung
      const word = `${a.name[lang()]} + ${b.name[lang()]} → ${s.name[lang()]} + ${tx('Wasser', 'water')}`;
      text(word, W / 2, y, { align: 'center', size: fitSize(word, narrow ? 14 : 18, 700, maxW), weight: 700 });
      y += narrow ? 40 : 58;
      // Formelgleichung
      const c = (n: number) => (n > 1 ? `${n} ` : '');
      const eq = `${c(s.coefAcid)}${formulaText(a.formula)} + ${c(s.coefBase)}${formulaText(b.formula)} → ${formulaText(s.formula)} + ${c(s.coefWater)}H₂O`;
      text(eq, W / 2, y, { align: 'center', size: fitSize(eq, narrow ? 20 : 30, 800, maxW), weight: 800, color: t.series[4] });
      y += narrow ? 40 : 60;

      // Ionen: links Säure + Lauge, rechts Salz + Wasser
      const fs = narrow ? 12 : 15;
      const colA = t.series[3]!;
      const colB = t.series[0]!;
      const colW = t.series[2]!;
      const block = (title: string, x: number, yy: number, chips: [string, string][], w: number): number => {
        text(title, x, yy, { size: narrow ? 11.5 : 13, weight: 700, color: t.muted });
        let cx = x;
        let cy = yy + fs * 1.9;
        for (const [lab, col] of chips) {
          surface.g.save();
          surface.g.font = `700 ${fs}px ${t.font}`;
          const need = surface.g.measureText(lab).width + fs * 1.1;
          surface.g.restore();
          if (cx + need > x + w) {
            cx = x;
            cy += fs * 2.2;
          }
          cx += ionChip(lab, cx, cy, col, fs) + 6;
        }
        return cy + fs * 1.6;
      };
      const H3O = 'H₃O⁺';
      const OH = 'OH⁻';
      const acidChips: [string, string][] = [];
      for (let i = 0; i < s.coefAcid; i++) {
        for (let k = 0; k < a.protons; k++) acidChips.push([H3O, colA]);
        acidChips.push([plain(a.anion), colA]);
      }
      const baseChips: [string, string][] = [];
      for (let i = 0; i < s.coefBase; i++) {
        baseChips.push([plain(b.cation), colB]);
        for (let k = 0; k < b.oh; k++) baseChips.push([OH, colB]);
      }
      const saltChips: [string, string][] = [...Array(s.nCation).fill([plain(b.cation), colB]), ...Array(s.nAnion).fill([plain(a.anion), colA])];
      const waterChips: [string, string][] = Array(2 * s.coefWater).fill(['H₂O', colW]);
      const half = narrow ? maxW : (maxW - 40) / 2;
      const x2 = narrow ? pad : pad + half + 40;
      const y1 = block(tx('in der Säure', 'in the acid'), pad, y, acidChips, half);
      const y2 = block(tx('in der Lauge', 'in the alkali'), narrow ? pad : pad, y1 + 8, baseChips, half);
      let yr = narrow ? y2 + 14 : y;
      if (!narrow) {
        surface.g.save();
        surface.g.strokeStyle = withAlpha(t.text, 0.4);
        surface.g.lineWidth = 2;
        surface.g.beginPath();
        surface.g.moveTo(pad + half + 8, (y + y2) / 2);
        surface.g.lineTo(x2 - 10, (y + y2) / 2);
        surface.g.lineTo(x2 - 18, (y + y2) / 2 - 6);
        surface.g.moveTo(x2 - 10, (y + y2) / 2);
        surface.g.lineTo(x2 - 18, (y + y2) / 2 + 6);
        surface.g.stroke();
        surface.g.restore();
      }
      yr = block(tx('im Salz', 'in the salt') + ` ${formulaText(s.formula)}${s.insoluble ? tx(' (schwer löslich, fällt aus)', ' (barely soluble, precipitates)') : ''}`, x2, yr, saltChips, half);
      const yw = block(tx('Wasser: je H₃O⁺ + OH⁻ → 2 H₂O', 'water: each H₃O⁺ + OH⁻ → 2 H₂O'), x2, yr + 8, waterChips, half);
      const bottom = Math.max(yw, y2) + (narrow ? 14 : 24);
      surface.g.font = `500 ${narrow ? 11.5 : 13}px ${t.font}`;
      surface.g.fillStyle = t.muted;
      surface.g.textAlign = 'left';
      surface.g.textBaseline = 'alphabetic';
      wrapText(
        tx(
          `${a.name.de} gibt ${a.protons} H⁺ ab, ${b.name.de} liefert ${b.oh} OH⁻ je Formeleinheit. Damit alle H₃O⁺ und OH⁻ zu Wasser reagieren, braucht man ${s.coefAcid} : ${s.coefBase}.`,
          `${a.name.en} gives off ${a.protons} H⁺, ${b.name.en.toLowerCase()} supplies ${b.oh} OH⁻ per formula unit. For all H₃O⁺ and OH⁻ to react to water, you need ${s.coefAcid} : ${s.coefBase}.`,
        ),
        pad,
        Math.min(bottom, H - 40),
        maxW,
        narrow ? 15 : 18,
      );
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
      const on = m === 'versuch' || m === 'teilchen';
      const v = m === 'teilchen' ? Math.round(p.v) : p.v;
      const pH = mixPH(v);
      ctx.readout('pH', on ? fmt(pH, 1) : null);
      ctx.readout('kind', on ? KIND_NAME[kindOf(pH)][lang()] : null);
      ctx.readout('dT', m === 'versuch' ? fmt(deltaT(v), 2) : null);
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'versuch' ? 'canvasTry' : m === 'teilchen' ? 'canvasParticles' : m === 'salze' ? 'canvasSalts' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'drop') {
          ctx.set({ v: Math.min(V_MAX, Math.floor(p.v) + 1) });
          return;
        }
        if (id === 'reset') {
          ctx.set({ v: 0 });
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
        palette = readIndicatorColors(surface.canvas);
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'teilchen') return drawParticles(W, H);
        if (m === 'salze') return drawSalts(W, H);
        drawTry(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});

