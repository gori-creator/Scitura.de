import { defineSimulation, drawCard, drawImageFit, drawLabStand, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  beakerProfile,
  drawBurette,
  drawErlenmeyer,
  drawIon,
  drawLabBench,
  drawMagneticStirrer,
  drawSpecies,
  drawThermometer,
  drawVessel,
  drawWaterMolecule,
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
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  images: { bench: 'labortisch.webp', stand: 'stativ.webp', stirrer: 'magnetruehrer.webp', salz: 'kochsalz.webp' },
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
    { key: 'rest', label: L('Übrig und entstanden', 'Left over and formed'), spoiler: true },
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf dem Foto */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right' } = {}): void {
      const g = surface.g;
      const size = o.size ?? 13;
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

    /** Labortisch in einer abgerundeten Bühne; `strip`: Höhe des hellen Streifens für Beschriftung */
    function bench(r: Rect, edge: number, strip: number): void {
      const g = surface.g;
      const t = th();
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.clip();
      drawLabBench(g, { ...r, top: edge, theme: t, image: image('bench') });
      if (!strip) return;
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.9);
      g.fillRect(r.x, r.y + r.h - strip, r.w, strip);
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
      const pad = 8;
      const stage: Rect = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: Math.round(H * 0.55) } : { x: pad, y: pad, w: Math.round(W * 0.47), h: H - 2 * pad };
      const card: Rect = narrow ? { x: pad, y: stage.y + stage.h + 10, w: W - 2 * pad, h: H - pad - stage.y - stage.h - 10 } : { x: stage.x + stage.w + 12, y: pad, w: W - pad - stage.x - stage.w - 12, h: H - 2 * pad };
      const strip = 46;
      const floor = stage.y + stage.h - strip - 6;
      g.save();
      bench(stage, floor - stage.h * 0.09, strip);
      const fx = stage.x + stage.w * 0.46;
      const sw = Math.min(stage.w * 0.44, stage.h * 0.32, 170);
      const top = stage.y + 12;
      const stirrerH = sw * 0.42;
      const fh = Math.min((floor - stirrerH - top) * 0.44, 170);
      const bH = floor - stirrerH - fh * 0.74 - top;
      const stand = image('stand');
      if (stand) drawLabStand(g, stand, { rodX: fx - sw * 0.5 - 22, armY: top + bH * 0.88, armTo: fx - 6, floorY: floor + 2, scale: 0.42, dpr: surface.dpr, dark: t.dark });
      const { plateY } = drawMagneticStirrer(g, { x: fx, y: floor + 2, w: sw, h: stirrerH, theme: t, on: true, image: image('stirrer'), plateTop: 0.17 });
      drawBurette(g, { x: fx, top, h: plateY - fh * 0.74 - top, theme: t, lang: lang(), reading: v, capacity: 25, liquid: colorless(), open: false, width: narrow ? 11 : 13 });
      const level = Math.min(0.85, 0.35 + (0.4 * v) / V_MAX);
      drawErlenmeyer(g, { x: fx, y: plateY, h: fh, theme: t, level, liquid: indColor(ind, pH), marks: false });
      // Thermometer
      const T = ROOM + deltaT(v);
      const thx = stage.x + stage.w - (narrow ? 44 : 40);
      drawThermometer(g, { x: thx, top: plateY - fh * 1.15, bottom: floor - 14, theme: t, lang: lang(), value: T, min: 19, max: 22, labelStep: 1, step: 0.5 });
      pill(`${fmt(T, 1)} °C`, thx, plateY - fh * 1.15 - 16, { size: narrow ? 13 : 14, color: t.series[3] });
      pill(tx('Salzsäure', 'hydrochloric acid'), fx + 20, top + 12, { size: narrow ? 13 : 14, align: 'left' });
      pill(`c = ${fmt(0.1, 1)} mol/L`, fx + 20, top + 38, { size: 12, align: 'left', color: t.muted });
      const name = IND_NAME[ind][lang()];
      const l1 = tx('10 mL Natronlauge', '10 mL sodium hydroxide solution');
      const l2 = `+ ${name}: ${HUE_NAME[mainHue(ind, pH)][lang()]}`;
      const mid = stage.x + stage.w / 2;
      text(l1, mid, stage.y + stage.h - strip + 19, { align: 'center', size: fitSize(l1, 14, 700, stage.w - 20), weight: 700 });
      text(l2, mid, stage.y + stage.h - strip + 36, { align: 'center', size: fitSize(l2, 12.5, 600, stage.w - 20), color: t.muted });
      g.restore();

      // pH-Kurve rechts (schmal: unten)
      drawCard(g, card, t, kindColor(pH));
      const gx0 = card.x + 38;
      const gx1 = card.x + card.w - 16;
      const gy0 = card.y + (narrow ? 52 : 64);
      const gy1 = card.y + card.h - 44;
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
      for (let k = 0; k <= 14; k += 2) text(String(k), gx0 - 6, Y(k), { align: 'right', base: 'middle', size: 12, color: t.muted });
      for (let k = 0; k <= V_MAX; k += 5) text(String(k), X(k), gy1 + 16, { align: 'center', size: 12, color: t.muted });
      text(tx('pH', 'pH'), gx0 - 6, gy0 - 12, { align: 'right', size: 12, weight: 700, color: t.muted });
      text(tx('Salzsäure in mL', 'hydrochloric acid in mL'), gx1, gy1 + 33, { align: 'right', size: 12, weight: 700, color: t.muted });
      text(tx('alkalisch', 'alkaline'), gx1 - 6, Y(13.4), { align: 'right', size: 12.5, weight: 700, color: t.series[0] });
      text(tx('sauer', 'acidic'), gx1 - 6, Y(0.6), { align: 'right', size: 12.5, weight: 700, color: t.series[3] });
      text(tx('neutral', 'neutral'), gx0 + 6, Y(7) - 5, { size: 12.5, weight: 700, color: t.series[2] });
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
      if (v > 0) curve(0, v, t.series[4]!, 4);
      g.save();
      g.fillStyle = indColor(ind, pH);
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(X(v), Y(pH), 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      // Wert
      const head = `pH = ${fmt(pH, 1)} · ${KIND_NAME[kindOf(pH)][lang()]}`;
      text(head, card.x + 14, card.y + (narrow ? 26 : 30), { size: fitSize(head, narrow ? 18 : 21, 800, card.w - 28), weight: 800, color: kindColor(pH) });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchen                                               */
    /* -------------------------------------------------------------- */

    /** Wassermolekül (Kern-Baustein), ausgerichtet nach `a`; `r` = Außenmaß wie bei den Ionen. */
    function water(x: number, y: number, r: number, a: number): void {
      drawWaterMolecule(surface.g, { x, y, radius: r * 0.78, angle: a, colors, theme: th(), shadow: true });
    }

    function oxonium(x: number, y: number, r: number): void {
      drawIon(surface.g, { ion: 'H3O', x, y, radius: r * 1.15, colors, theme: th() });
    }

    function hydroxide(x: number, y: number, r: number): void {
      drawIon(surface.g, { ion: 'OH', x, y, radius: r * 1.1, colors, theme: th() });
    }

    function ion(el: string, x: number, y: number, r: number, c: string): void {
      drawIon(surface.g, { ion: el, charge: el === 'Na' ? 1 : -1, x, y, radius: r, colors, theme: th(), label: c === '' ? false : undefined });
    }

    function drawParticles(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const v = Math.round(p.v);
      const P = particles(v);
      const pH = mixPH(v);
      const pad = 8;
      const box: Rect = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: Math.round(H * 0.55) } : { x: pad, y: pad, w: Math.round(W * 0.6) - pad, h: H - 2 * pad };
      const side: Rect = narrow ? { x: pad, y: box.y + box.h + 10, w: W - 2 * pad, h: H - pad - box.y - box.h - 10 } : { x: box.x + box.w + 12, y: pad, w: W - pad - box.x - box.w - 12, h: H - 2 * pad };
      const tone = kindColor(pH);
      drawCard(g, box, t, tone);
      // Lösung: Wasserfarbe mit Licht von oben
      g.save();
      roundRect(g, box.x + 1, box.y + 1, box.w - 2, box.h - 2, 12);
      const water0 = g.createRadialGradient(box.x + box.w * 0.35, box.y + box.h * 0.3, 10, box.x + box.w / 2, box.y + box.h / 2, Math.max(box.w, box.h) * 0.75);
      water0.addColorStop(0, t.dark ? '#22364f' : '#f5fbff');
      water0.addColorStop(1, t.dark ? '#0f1c2e' : '#cde3f6');
      g.fillStyle = water0;
      g.fill();
      g.restore();
      const head = `${fmt(v, 0)} mL ${tx('Salzsäure zu 10 mL Natronlauge', narrow ? 'HCl solution to 10 mL NaOH solution' : 'hydrochloric acid to 10 mL sodium hydroxide solution')}`;
      text(head, box.x + 14, box.y + 24, { size: fitSize(head, narrow ? 14 : 15, 700, box.w - 28), weight: 700 });
      const bx = box.x + 6;
      const by = box.y + 40;
      const bw = box.w - 12;
      const bh = box.h - 46;
      // Raster: feste Plätze, damit nichts überlappt
      const items: string[] = [...Array(P.na).fill('Na'), ...Array(P.cl).fill('Cl'), ...Array(P.oh).fill('OH'), ...Array(P.h3o).fill('H3O'), ...Array(P.water).fill('W')];
      const cols = 7;
      const rows = Math.ceil(66 / cols);
      const cw = bw / cols;
      const rh = bh / rows;
      const r = Math.min(cw, rh) * (narrow ? 0.36 : 0.33);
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
      drawCard(g, side, t, tone);
      const ax = side.x + 14;
      const aw = side.w - 28;
      let y = side.y + (narrow ? 20 : 24);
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
      for (const [i, [draw, label, n]] of rows2.entries()) {
        draw();
        text(label, ax + lr * 3.2, y, { size: fitSize(label, 13, 600, aw - lr * 3.2 - 30), weight: 600 });
        // gefragte Anzahlen im Aufgabenmodus (`_hide=1`) verdecken
        const masked = ctx.isHidden('rest') && i < 3;
        text(masked ? '?' : String(n), ax + aw, y, { align: 'right', size: narrow ? 13 : 15, weight: 800 });
        // Balken: Anzahl auf einen Blick
        const bar = narrow || masked ? 0 : 5;
        if (bar) {
          g.fillStyle = withAlpha(t.text, 0.08);
          roundRect(g, ax + lr * 3.2, y + 6, aw - lr * 3.2, bar, bar / 2);
          g.fill();
          if (n > 0) {
            g.fillStyle = t.series[4]!;
            roundRect(g, ax + lr * 3.2, y + 6, ((aw - lr * 3.2) * n) / V_MAX, bar, bar / 2);
            g.fill();
          }
        }
        y += narrow ? 20 : 34;
      }
      y += 6;
      const verdict = `pH ≈ ${fmt(pH, 1)} · ${KIND_NAME[kindOf(pH)][lang()]}`;
      text(verdict, ax, y + 6, { size: narrow ? 14 : 16, weight: 800, color: kindColor(pH) });
      y += narrow ? 22 : 28;
      g.font = `500 ${narrow ? 12 : 13}px ${t.font}`;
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
        narrow ? 16 : 18,
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Salze                                                  */
    /* -------------------------------------------------------------- */

    /** Becherglas mit Teilchen; `solid`: diese Teilchen liegen als Bodensatz */
    function ionBeaker(r: Rect, species: string[], solid: string[] = []): void {
      const g = surface.g;
      const t = th();
      const h = r.h;
      const w = r.w;
      const cx = r.x + w / 2;
      const y = r.y + h;
      drawVessel(g, beakerProfile(h, w), { x: cx, y, theme: t, fillHeight: h * 0.82, liquid: colorless(), rim: true });
      const inner: Rect = { x: r.x + w * 0.07, y: r.y + h * 0.23, w: w * 0.86, h: h * 0.73 };
      const place = (list: string[], a: Rect, seed: number): void => {
        if (!list.length) return;
        // Raster, das die Fläche möglichst groß füllt
        let best = { cols: 1, cell: 0 };
        for (let c = 1; c <= list.length; c++) {
          const cell = Math.min(a.w / c, a.h / Math.ceil(list.length / c));
          if (cell > best.cell) best = { cols: c, cell };
        }
        const rows = Math.ceil(list.length / best.cols);
        const cell = Math.min(best.cell, w * 0.34);
        const chh = a.h / rows;
        // gemischt, aber immer gleich
        const order = list.map((_, i) => i).sort((p1, p2) => ((p1 * 7 + seed) % list.length) - ((p2 * 7 + seed) % list.length) || p1 - p2);
        order.forEach((idx, k) => {
          const row = Math.floor(k / best.cols);
          const inRow = row === rows - 1 ? list.length - row * best.cols : best.cols;
          const px = a.x + a.w / 2 + ((k % best.cols) - (inRow - 1) / 2) * (a.w / best.cols);
          const py = a.y + (row + 0.5) * chh + (seed ? (((k * 5 + seed) % 3) - 1) * chh * 0.06 : 0);
          const lab = list[idx]!;
          const poly = /[₂₃₄]|OH/.test(lab);
          drawSpecies(g, { label: lab, x: px, y: py, radius: cell * (lab === 'H₂O' ? 0.27 : poly ? 0.36 : /Cl/.test(lab) ? 0.36 : 0.3), colors, theme: t, showLabel: !poly && cell > 26, angle: k * 1.7 });
        });
      };
      if (solid.length) {
        const bed = h * 0.3;
        // Bodensatz: weißer Niederschlag unter den Ionen
        g.save();
        const heap = g.createLinearGradient(0, y - bed, 0, y);
        heap.addColorStop(0, t.dark ? 'rgba(220,228,240,0.35)' : 'rgba(255,255,255,0.95)');
        heap.addColorStop(1, t.dark ? 'rgba(190,200,215,0.6)' : 'rgba(214,222,232,0.98)');
        g.fillStyle = heap;
        g.beginPath();
        g.moveTo(r.x + w * 0.04, y - 4);
        g.lineTo(r.x + w * 0.04, y - bed * 0.8);
        g.quadraticCurveTo(cx, y - bed * 1.25, r.x + w * 0.96, y - bed * 0.8);
        g.lineTo(r.x + w * 0.96, y - 4);
        g.closePath();
        g.fill();
        g.restore();
        place(solid, { x: inner.x, y: y - bed * 1.0, w: inner.w, h: bed * 0.92 }, 0);
        place(species, { ...inner, h: inner.y + inner.h - bed * 1.05 - inner.y }, 1);
      } else place(species, inner, 1);
    }

    function drawSalts(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const a = acidById(p.acid);
      const b = baseById(p.base);
      const s = saltOf(a, b);
      const pad = 8;
      // Gleichung oben
      const head: Rect = { x: pad, y: pad, w: W - 2 * pad, h: narrow ? 92 : 84 };
      drawCard(g, head, t, t.series[4]!);
      const word = `${a.name[lang()]} + ${b.name[lang()]} → ${s.name[lang()]} + ${tx('Wasser', 'water')}`;
      if (narrow) {
        const [from, to] = word.split(' → ') as [string, string];
        text(from, W / 2, head.y + 22, { align: 'center', size: fitSize(from, 14, 700, head.w - 20), weight: 700 });
        text(`→ ${to}`, W / 2, head.y + 41, { align: 'center', size: fitSize(to, 14, 700, head.w - 40), weight: 700 });
      } else text(word, W / 2, head.y + 25, { align: 'center', size: fitSize(word, 16, 700, head.w - 20), weight: 700 });
      const c = (n: number) => (n > 1 ? `${n} ` : '');
      const eq = `${c(s.coefAcid)}${formulaText(a.formula)} + ${c(s.coefBase)}${formulaText(b.formula)} → ${formulaText(s.formula)} + ${c(s.coefWater)}H₂O`;
      text(eq, W / 2, head.y + (narrow ? 72 : 63), { align: 'center', size: fitSize(eq, narrow ? 22 : 30, 800, head.w - 24), weight: 800, color: t.series[4] });

      // Text unten, mit Foto des Salzes, wenn es eines gibt
      const foot: Rect = { x: pad, y: H - pad - (narrow ? 98 : 74), w: W - 2 * pad, h: narrow ? 98 : 74 };
      drawCard(g, foot, t, t.series[2]!);
      const salt = s.formula === 'NaCl' ? image('salz') : null;
      const pw = salt ? (narrow ? 84 : 110) : 0;
      if (salt) {
        drawImageFit(g, salt, { x: foot.x + foot.w - pw - 6, y: foot.y + 6, w: pw, h: foot.h - 28 });
        text(tx('Kochsalz', 'table salt'), foot.x + foot.w - pw / 2 - 6, foot.y + foot.h - 9, { align: 'center', size: 12, weight: 650, color: t.muted });
      }
      g.save();
      g.font = `550 ${narrow ? 12 : 13.5}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(
        tx(
          `${a.name.de} gibt ${a.protons} H⁺ ab, ${b.name.de} liefert ${b.oh} OH⁻ je Formeleinheit. Damit alle H₃O⁺ und OH⁻ zu Wasser reagieren, braucht man ${s.coefAcid} : ${s.coefBase}.${s.insoluble ? ' Das Salz ist schwer löslich.' : ''}`,
          `${a.name.en} gives off ${a.protons} H⁺, ${b.name.en.toLowerCase()} supplies ${b.oh} OH⁻ per formula unit. For all H₃O⁺ and OH⁻ to react to water, you need ${s.coefAcid} : ${s.coefBase}.${s.insoluble ? ' The salt is barely soluble.' : ''}`,
        ),
        foot.x + 14,
        foot.y + (narrow ? 22 : 28),
        foot.w - 28 - pw,
        narrow ? 16 : 19,
      );
      g.restore();

      // Teilchen: links Säure und Lauge, rechts Salzlösung
      const H3O = 'H₃O⁺';
      const OH = 'OH⁻';
      const cat = plain(b.cation);
      const an = plain(a.anion);
      const acidIons: string[] = [];
      for (let i = 0; i < s.coefAcid; i++) acidIons.push(...Array<string>(a.protons).fill(H3O), an);
      const baseIons: string[] = [];
      for (let i = 0; i < s.coefBase; i++) baseIons.push(cat, ...Array<string>(b.oh).fill(OH));
      const saltIons = [...Array<string>(s.nCation).fill(cat), ...Array<string>(s.nAnion).fill(an)];
      const water = Array<string>(2 * s.coefWater).fill('H₂O');

      const stage: Rect = { x: pad, y: head.y + head.h + 10, w: W - 2 * pad, h: foot.y - head.y - head.h - 20 };
      g.save();
      bench(stage, stage.y + stage.h * (narrow ? 0.86 : 0.7), 0);
      const lh = 26;
      const symbol = (q: string, x: number, y: number) => pill(q, x, y, { size: 20 });
      const salted = s.insoluble ? tx(`${formulaText(s.formula)} fällt aus + Wasser`, `${formulaText(s.formula)} precipitates + water`) : `${tx('Salz', 'salt')} ${formulaText(s.formula)} + ${tx('Wasser', 'water')}`;
      if (narrow) {
        const bh = (stage.h - 3 * lh - 26) / 2;
        const bw = Math.min(stage.w * 0.42, bh * 1.05);
        const yTop = stage.y + 8;
        const xa = stage.x + stage.w * 0.25;
        const xb = stage.x + stage.w * 0.75;
        ionBeaker({ x: xa - bw / 2, y: yTop, w: bw, h: bh }, acidIons);
        ionBeaker({ x: xb - bw / 2, y: yTop, w: bw, h: bh }, baseIons);
        symbol('+', stage.x + stage.w / 2, yTop + bh * 0.55);
        pill(a.name[lang()], xa, yTop + bh + 15, { size: 13, color: t.series[3] });
        pill(b.name[lang()], xb, yTop + bh + 15, { size: fitSize(b.name[lang()], 13, 700, stage.w / 2 - 20), color: t.series[0] });
        symbol('↓', stage.x + stage.w / 2, yTop + bh + 42);
        const y2 = yTop + bh + 58;
        const bw2 = Math.min(stage.w * 0.62, bh * 1.4);
        ionBeaker({ x: stage.x + stage.w / 2 - bw2 / 2, y: y2, w: bw2, h: stage.y + stage.h - lh - 6 - y2 }, s.insoluble ? water : [...saltIons, ...water], s.insoluble ? saltIons : []);
        pill(salted, stage.x + stage.w / 2, stage.y + stage.h - 16, { size: fitSize(salted, 13, 700, stage.w - 30), color: t.series[2] });
      } else {
        const bh = stage.h - lh - 26;
        const y0 = stage.y + 12;
        const unit = stage.w - 100;
        const bw = Math.min(unit * 0.29, bh * 1.05);
        const bw2 = Math.min(unit * 0.37, bh * 1.3);
        const free = (stage.w - 2 * bw - bw2) / 4;
        const xa = stage.x + free + bw / 2;
        const xb = xa + bw + free;
        const xs = xb + bw / 2 + free + bw2 / 2;
        ionBeaker({ x: xa - bw / 2, y: y0, w: bw, h: bh }, acidIons);
        ionBeaker({ x: xb - bw / 2, y: y0, w: bw, h: bh }, baseIons);
        ionBeaker({ x: xs - bw2 / 2, y: y0, w: bw2, h: bh }, s.insoluble ? water : [...saltIons, ...water], s.insoluble ? saltIons : []);
        symbol('+', (xa + xb) / 2, y0 + bh * 0.55);
        symbol('→', (xb + bw / 2 + xs - bw2 / 2) / 2, y0 + bh * 0.55);
        const ly = stage.y + stage.h - 16;
        pill(a.name[lang()], xa, ly, { size: fitSize(a.name[lang()], 14, 700, bw + free - 20), color: t.series[3] });
        pill(b.name[lang()], xb, ly, { size: fitSize(b.name[lang()], 14, 700, bw + free - 20), color: t.series[0] });
        pill(salted, xs, ly, { size: fitSize(salted, 14, 700, bw2 + 2 * free - 26), color: t.series[2] });
      }
      g.restore();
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
      const on = m === 'versuch' || m === 'teilchen';
      const v = m === 'teilchen' ? Math.round(p.v) : p.v;
      const pH = mixPH(v);
      ctx.readout('pH', on ? fmt(pH, 1) : null);
      ctx.readout('kind', on ? KIND_NAME[kindOf(pH)][lang()] : null);
      ctx.readout('dT', m === 'versuch' ? fmt(deltaT(v), 2) : null);
      const P = particles(v);
      ctx.readout('rest', m === 'teilchen' ? `${P.oh} OH⁻, ${P.h3o} H₃O⁺, ${P.water} H₂O` : null);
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
        if (mode() !== 'ueben') sheet.leave();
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

