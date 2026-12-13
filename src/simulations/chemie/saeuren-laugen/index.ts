import { defineSimulation, drawImageFit, Surface, withAlpha, type Rect } from '../../../sim-core';
import {
  atomColor,
  drawGhsPictogram,
  drawSphere,
  drawTestTube,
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
  checkTask,
  HUE_NAME,
  indMix,
  INDS,
  ionCounts,
  KIND_NAME,
  kindOf,
  mainHue,
  makeTask,
  sampleById,
  SAMPLES,
  type AcidTask,
  type Hue,
  type Ind,
  type Sample,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'testen' | 'tabelle' | 'teilchen' | 'ueben';

/** Entstehung der Ionen für das Teilchenbild */
const ORIGIN: Record<string, { de: string; en: string }> = {
  salzsaeure: L('HCl + H₂O → H₃O⁺ + Cl⁻', 'HCl + H₂O → H₃O⁺ + Cl⁻'),
  zitrone: L('Säure + H₂O → H₃O⁺ + Säurerest-Ion', 'acid + H₂O → H₃O⁺ + acid anion'),
  essig: L('CH₃COOH + H₂O → H₃O⁺ + CH₃COO⁻', 'CH₃COOH + H₂O → H₃O⁺ + CH₃COO⁻'),
  cola: L('H₃PO₄ + H₂O → H₃O⁺ + H₂PO₄⁻', 'H₃PO₄ + H₂O → H₃O⁺ + H₂PO₄⁻'),
  mineral: L('CO₂ + 2 H₂O → H₃O⁺ + HCO₃⁻ (nur wenig)', 'CO₂ + 2 H₂O → H₃O⁺ + HCO₃⁻ (only a little)'),
  wasser: L('2 H₂O ⇌ H₃O⁺ + OH⁻ (ganz wenig)', '2 H₂O ⇌ H₃O⁺ + OH⁻ (very little)'),
  kochsalz: L('NaCl → Na⁺ + Cl⁻ (macht nicht sauer)', 'NaCl → Na⁺ + Cl⁻ (not acidic)'),
  natron: L('HCO₃⁻ + H₂O → H₂CO₃ + OH⁻ (nur wenig)', 'HCO₃⁻ + H₂O → H₂CO₃ + OH⁻ (only a little)'),
  seife: L('Seifen-Ion + H₂O → Fettsäure + OH⁻', 'soap ion + H₂O → fatty acid + OH⁻'),
  ammoniak: L('NH₃ + H₂O → NH₄⁺ + OH⁻', 'NH₃ + H₂O → NH₄⁺ + OH⁻'),
  kalkwasser: L('Ca(OH)₂ → Ca²⁺ + 2 OH⁻', 'Ca(OH)₂ → Ca²⁺ + 2 OH⁻'),
  natronlauge: L('NaOH → Na⁺ + OH⁻', 'NaOH → Na⁺ + OH⁻'),
};

/**
 * Saure und alkalische Lösungen: Proben mit Indikatoren testen,
 * Farbtabelle der Indikatoren, Teilchenbild, Aufgaben.
 */
export default defineSimulation({
  id: 'saeuren-laugen',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Fotos der Flaschen (Runde 18); Laborlösungen teilen sich die Laborflasche. Gezeichnete Flasche bleibt Ersatz.
  images: {
    laborflasche: 'laborflasche.webp',
    zitrone: 'zitronensaft.webp',
    essig: 'essig.webp',
    cola: 'cola.webp',
    mineral: 'sprudelwasser.webp',
    natron: 'natron.webp',
    seife: 'fluessigseife.webp',
    ammoniak: 'salmiakreiniger.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'testen', label: L('Lösungen testen', 'Test solutions') },
        { value: 'tabelle', label: L('Indikatoren im Vergleich', 'Indicators compared') },
        { value: 'teilchen', label: L('Was macht sauer, was alkalisch?', 'What makes acidic or alkaline?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'testen',
    },
    {
      key: 'probe',
      type: 'choice',
      label: L('Lösung', 'Solution'),
      options: SAMPLES.map((s) => ({ value: s.id, label: s.name })),
      default: 'essig',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'zeigen', type: 'boolean', label: L('pH-Wert zeigen', 'Show pH'), default: false, visibleIf: (v) => v.mode === 'testen' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'testen'
      ? L('In jedes Reagenzglas kommt etwas von der Lösung und ein paar Tropfen eines Indikators. Was verraten die Farben?', 'Each test tube gets some of the solution and a few drops of an indicator. What do the colours tell you?')
      : v.mode === 'tabelle'
        ? L('Jeder Indikator ändert seine Farbe in einem anderen pH-Bereich. Der Strich zeigt die gewählte Lösung.', 'Each indicator changes colour in a different pH range. The line marks the chosen solution.')
        : v.mode === 'teilchen'
          ? L('Stark vergrößert: Wassermoleküle und die Ionen, die die Lösung sauer oder alkalisch machen (Anzahl nicht maßstabsgetreu).', 'Hugely magnified: water molecules and the ions that make the solution acidic or alkaline (numbers not to scale).')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'pH', label: L('pH-Wert (Richtwert)', 'pH (typical)') },
    { key: 'kind', label: L('Die Lösung ist', 'The solution is') },
  ],
  presets: [
    { id: 'essig', label: L('Essig testen', 'Test vinegar'), values: { mode: 'testen', probe: 'essig', zeigen: false } },
    { id: 'seife', label: L('Seifenlösung testen', 'Test soap solution'), values: { mode: 'testen', probe: 'seife', zeigen: false } },
    { id: 'wasser', label: L('Destilliertes Wasser', 'Distilled water'), values: { mode: 'testen', probe: 'wasser', zeigen: true } },
    { id: 'tab', label: L('Indikatoren im Vergleich', 'Indicators compared'), values: { mode: 'tabelle', probe: 'natron' } },
    { id: 'hcl', label: L('Teilchen in Salzsäure', 'Particles in hydrochloric acid'), values: { mode: 'teilchen', probe: 'salzsaeure' } },
    { id: 'naoh', label: L('Teilchen in Natronlauge', 'Particles in sodium hydroxide solution'), values: { mode: 'teilchen', probe: 'natronlauge' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Saure und alkalische Lösungen',
      canvasTest: 'Fünf Reagenzgläser mit der Lösung und je einem Indikator, darunter die Farben',
      canvasTable: 'Farbtabelle von fünf Indikatoren über die pH-Skala von 0 bis 14',
      canvasParticles: 'Lupe mit Wassermolekülen und Ionen der Lösung, daneben die Entstehung der Ionen',
      canvasQuiz: 'Übungsaufgabe zu sauren und alkalischen Lösungen',
    },
    en: {
      canvas: 'Acidic and alkaline solutions',
      canvasTest: 'Five test tubes with the solution and one indicator each, below them the colours',
      canvasTable: 'Colour chart of five indicators across the pH scale from 0 to 14',
      canvasParticles: 'Magnifier with water molecules and ions of the solution, next to it how the ions form',
      canvasQuiz: 'Practice task on acidic and alkaline solutions',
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

    let task: AcidTask = makeTask(1);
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

    const num = (x: number) => (lang() === 'de' ? String(x).replace('.', ',') : String(x));

    /** Farblose Lösung: nur ein Hauch der Wasserfarbe */
    const colorless = (): string => mixColor(th().bg, liquidColor(th()), 0.3);

    /** Kurznamen für schmale Ansichten */
    const SHORT: Record<string, { de: string; en: string }> = {
      universal: L('Universal', 'Universal'),
      rotkohl: L('Rotkohl', 'Red cabb.'),
      lackmus: L('Lackmus', 'Litmus'),
      btb: L('BTB', 'BTB'),
      phph: L('Phenolph.', 'Phenolph.'),
    };

    /** Farbe eines Farbnamens in der Lösung */
    function hueColor(h: Hue, strength = 0.85): string {
      return h === 'colorless' ? colorless() : indicatorFormColor(palette, h, th(), strength);
    }

    /** Farbe der Lösung mit Indikator bei pH */
    function indColor(ind: Ind, pH: number): string {
      const m = indMix(ind, pH);
      return mixColor(hueColor(m.a), hueColor(m.b), m.t);
    }

    function kindColor(pH: number): string {
      const k = kindOf(pH);
      return k === 'sauer' ? th().series[3]! : k === 'alkalisch' ? th().series[0]! : th().series[2]!;
    }

    /** Flasche mit Etikett */
    function drawBottle(s: Sample, x: number, y: number, h: number): void {
      const g = surface.g;
      const t = th();
      const w = h * 0.42;
      // Foto: Alltagsstoffe mit eigener Flasche, Laborlösungen in der Laborflasche
      const img = ctx.images.get(s.lab ? 'laborflasche' : s.id) as (CanvasImageSource & { width: number; height: number }) | null;
      if (img) {
        drawImageFit(g, img, { x: x - h * 0.33, y: y - h - 8, w: h * 0.66, h: h + 8 });
        if (s.corrosive) drawGhsPictogram(g, 'GHS05', x, y - h * 0.3, Math.min(w - 12, h * 0.26));
        return;
      }
      g.save();
      g.fillStyle = colorless();
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.lineTo(x - w / 2, y - h * 0.62);
      g.quadraticCurveTo(x - w / 2, y - h * 0.75, x - w * 0.18, y - h * 0.8);
      g.lineTo(x - w * 0.18, y - h);
      g.lineTo(x + w * 0.18, y - h);
      g.lineTo(x + w * 0.18, y - h * 0.8);
      g.quadraticCurveTo(x + w / 2, y - h * 0.75, x + w / 2, y - h * 0.62);
      g.lineTo(x + w / 2, y);
      g.closePath();
      g.fill();
      g.stroke();
      // Deckel
      g.fillStyle = mixColor(t.muted, t.bg, 0.3);
      g.fillRect(x - w * 0.22, y - h - 8, w * 0.44, 9);
      // Etikett
      g.fillStyle = t.dark ? '#e9edf2' : '#ffffff';
      g.fillRect(x - w / 2 + 4, y - h * 0.55, w - 8, h * 0.36);
      g.strokeRect(x - w / 2 + 4, y - h * 0.55, w - 8, h * 0.36);
      g.restore();
      if (s.corrosive) drawGhsPictogram(g, 'GHS05', x, y - h * 0.37, Math.min(w - 12, h * 0.3));
      else text('?', x, y - h * 0.37, { align: 'center', base: 'middle', size: h * 0.18, weight: 800, color: '#5a6270' });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Lösungen testen                                        */
    /* -------------------------------------------------------------- */

    function drawTest(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = sampleById(p.probe);
      const narrow = W < 600;
      const show = p.zeigen === true;
      const top = narrow ? 14 : 18;
      // Flasche
      const bh = narrow ? 92 : 130;
      const bx = narrow ? 48 : 70;
      const by = top + bh + 10;
      drawBottle(s, bx, by, bh);
      const nx = bx + bh * 0.3 + 14;
      text(s.name[lang()], nx, top + 22, { size: fitSize(s.name[lang()], narrow ? 15 : 18, 700, W - nx - 12), weight: 700 });
      const info = s.corrosive ? (narrow ? tx('Ätzend: Schutzbrille, Handschuhe!', 'Corrosive: goggles, gloves!') : tx('Achtung, ätzend: Schutzbrille und Handschuhe!', 'Caution, corrosive: goggles and gloves!')) : s.lab ? tx('Laborlösung', 'Lab solution') : tx('aus dem Alltag', 'from everyday life');
      text(info, nx, top + 42, { size: narrow ? 11 : 12.5, weight: 600, color: s.corrosive ? t.series[3] : t.muted });
      const k = kindOf(s.pH);
      const verdictText = show ? `pH ≈ ${num(s.pH)} · ${KIND_NAME[k][lang()]}` : tx('Sauer, neutral oder alkalisch? Schau auf die Farben.', 'Acidic, neutral or alkaline? Look at the colours.');
      g.save();
      g.font = `800 ${narrow ? 13 : 16}px ${t.font}`;
      g.fillStyle = show ? kindColor(s.pH) : t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(verdictText, nx, top + (narrow ? 64 : 70), W - nx - 12, narrow ? 17 : 20);
      g.restore();

      // Reagenzgläser im Ständer
      const n = INDS.length;
      const rackTop = by + (narrow ? 28 : 34);
      const floor = H - (show ? (narrow ? 62 : 70) : 18);
      const th1 = Math.min(floor - rackTop - 44, narrow ? 240 : 190);
      const cw = (W - 24) / n;
      const ty = rackTop + th1 + 6;
      g.save();
      g.fillStyle = mixColor(t.muted, t.bg, 0.55);
      g.fillRect(12, rackTop + th1 * 0.55, W - 24, 7);
      g.fillRect(12, ty - 2, W - 24, 8);
      g.restore();
      INDS.forEach((ind, i) => {
        const x = 12 + cw * (i + 0.5);
        drawTestTube(g, { x, y: ty, h: th1, w: Math.min(cw * 0.38, th1 * 0.2), theme: t, level: 0.55, liquid: indColor(ind, s.pH) });
        const nm = (narrow ? SHORT[ind.id]! : ind.name)[lang()];
        text(nm, x, ty + 22, { align: 'center', size: fitSize(nm, narrow ? 10.5 : 12.5, 700, cw - 4), weight: 700 });
        const hue = HUE_NAME[mainHue(ind, s.pH)][lang()];
        text(hue, x, ty + 38, { align: 'center', size: narrow ? 10.5 : 12, weight: 600, color: t.muted });
      });

      // pH-Skala mit Universalindikatorfarben
      if (show) {
        const sy = H - (narrow ? 34 : 38);
        const sx0 = 24;
        const sx1 = W - 24;
        const uni = INDS[0]!;
        const steps = 56;
        for (let i = 0; i < steps; i++) {
          const pH = (14 * (i + 0.5)) / steps;
          g.fillStyle = indColor(uni, pH);
          g.fillRect(sx0 + ((sx1 - sx0) * i) / steps, sy, (sx1 - sx0) / steps + 0.5, 12);
        }
        for (let v = 0; v <= 14; v += narrow ? 2 : 1) text(String(v), sx0 + ((sx1 - sx0) * v) / 14, sy + 25, { align: 'center', size: 10, color: t.muted });
        const mx = sx0 + ((sx1 - sx0) * s.pH) / 14;
        g.save();
        g.fillStyle = t.text;
        g.beginPath();
        g.moveTo(mx, sy - 1);
        g.lineTo(mx - 6, sy - 10);
        g.lineTo(mx + 6, sy - 10);
        g.closePath();
        g.fill();
        g.restore();
        const x7 = sx0 + (sx1 - sx0) / 2;
        text(tx('sauer', 'acidic'), (sx0 + x7) / 2, sy - 6, { align: 'center', size: 11, weight: 700, color: t.series[3] });
        text(tx('alkalisch', 'alkaline'), (x7 + sx1) / 2, sy - 6, { align: 'center', size: 11, weight: 700, color: t.series[0] });
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Indikatoren im Vergleich                               */
    /* -------------------------------------------------------------- */

    function drawTable(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = sampleById(p.probe);
      const narrow = W < 600;
      const pad = narrow ? 10 : 20;
      const labelW = narrow ? 0 : 150;
      const x0 = pad + labelW;
      const x1 = W - pad;
      const X = (pH: number) => x0 + ((x1 - x0) * pH) / 14;
      const top = narrow ? 30 : 34;
      const rowH = Math.min(narrow ? 74 : 62, (H - top - 90) / INDS.length);
      text(tx('pH-Wert', 'pH value'), x0, top - 14, { size: 11, weight: 700, color: t.muted });
      for (let v = 0; v <= 14; v++) text(String(v), X(v), top, { align: 'center', size: 10.5, color: t.muted });
      const bars: [number, number][] = [];
      INDS.forEach((ind, i) => {
        const y = top + 10 + i * rowH;
        const barY = narrow ? y + 16 : y + 4;
        const barH = rowH - (narrow ? 26 : 16);
        bars.push([barY, barY + barH]);
        if (narrow) text(ind.name[lang()], pad, y + 12, { size: 12, weight: 700 });
        else text(ind.name[lang()], x0 - 10, barY + barH / 2, { align: 'right', base: 'middle', size: fitSize(ind.name[lang()], 13, 700, labelW - 12), weight: 700 });
        const steps = 112;
        for (let k = 0; k < steps; k++) {
          const pH = (14 * (k + 0.5)) / steps;
          g.fillStyle = indColor(ind, pH);
          g.fillRect(X((14 * k) / steps), barY, (x1 - x0) / steps + 0.6, barH);
        }
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.3);
        g.strokeRect(x0, barY, x1 - x0, barH);
        g.restore();
        if (ind.range) {
          g.save();
          g.strokeStyle = withAlpha(t.text, 0.55);
          g.setLineDash([3, 3]);
          for (const v of ind.range) {
            g.beginPath();
            g.moveTo(X(v), barY - 2);
            g.lineTo(X(v), barY + barH + 2);
            g.stroke();
          }
          g.restore();
        }
      });
      // Markierung der Lösung
      const yEnd = top + 10 + INDS.length * rowH;
      const mx = X(s.pH);
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      if (narrow) {
        // Schmal stehen die Namen über den Balken: Strich nur über den Balken
        g.moveTo(mx, top + 6);
        g.lineTo(mx, top + 16);
        for (const [a, b] of bars) {
          g.moveTo(mx, a - 3);
          g.lineTo(mx, b + 3);
        }
        g.moveTo(mx, bars[bars.length - 1]![1] + 3);
        g.lineTo(mx, yEnd);
      } else {
        g.moveTo(mx, top + 6);
        g.lineTo(mx, yEnd);
      }
      g.stroke();
      g.restore();
      const lbl = `${s.name[lang()]} · pH ≈ ${num(s.pH)}`;
      text(lbl, Math.min(Math.max(mx, pad + 80), W - pad - 80), yEnd + 16, { align: 'center', size: fitSize(lbl, 12.5, 700, 220), weight: 700 });
      // Bereiche
      const by = Math.min(H - 26, yEnd + 56);
      g.save();
      g.fillStyle = withAlpha(t.series[3]!, 0.15);
      g.fillRect(x0, by - 14, X(7) - x0 - 2, 20);
      g.fillStyle = withAlpha(t.series[0]!, 0.15);
      g.fillRect(X(7) + 2, by - 14, x1 - X(7) - 2, 20);
      g.restore();
      text(tx('sauer', 'acidic'), (x0 + X(7)) / 2, by, { align: 'center', size: 12, weight: 700, color: t.series[3] });
      text(tx('alkalisch', 'alkaline'), (X(7) + x1) / 2, by, { align: 'center', size: 12, weight: 700, color: t.series[0] });
      text(tx('neutral', 'neutral'), X(7), by + 16, { align: 'center', size: 10.5, weight: 700, color: t.series[2] });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchen                                               */
    /* -------------------------------------------------------------- */

    function rnd(seed: number): () => number {
      let s = seed * 9301 + 49297;
      return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
    }

    function charge(x: number, y: number, r: number, c: string): void {
      text(c, x, y, { align: 'center', base: 'middle', size: Math.max(10, r * 1.1), weight: 800, color: th().text });
    }

    function water(x: number, y: number, r: number, a: number): void {
      const t = th();
      drawSphere(surface.g, x + Math.cos(a - 0.9) * r * 0.9, y + Math.sin(a - 0.9) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: t.dark });
      drawSphere(surface.g, x + Math.cos(a + 0.9) * r * 0.9, y + Math.sin(a + 0.9) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: t.dark });
      drawSphere(surface.g, x, y, r * 0.75, atomColor(colors, 'O'), { dark: t.dark });
    }

    function oxonium(x: number, y: number, r: number): void {
      const t = th();
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        drawSphere(surface.g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.5, atomColor(colors, 'H'), { dark: t.dark });
      }
      drawSphere(surface.g, x, y, r * 0.75, atomColor(colors, 'O'), { dark: t.dark });
      charge(x + r * 1.25, y - r * 1.1, r, '+');
    }

    function hydroxide(x: number, y: number, r: number): void {
      const t = th();
      drawSphere(surface.g, x + r * 0.75, y - r * 0.3, r * 0.5, atomColor(colors, 'H'), { dark: t.dark });
      drawSphere(surface.g, x, y, r * 0.8, atomColor(colors, 'O'), { dark: t.dark });
      charge(x + r * 1.3, y - r * 1.1, r, '−');
    }

    function drawParticles(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = sampleById(p.probe);
      const narrow = W < 600;
      const ions = ionCounts(s.pH);
      const zr = narrow ? Math.min(W * 0.4, H * 0.27) : Math.min(H * 0.42, W * 0.25);
      const zx = narrow ? W / 2 : W * 0.3;
      const zy = narrow ? zr + 34 : H / 2 + 8;
      // Lupe
      g.save();
      g.beginPath();
      g.arc(zx, zy, zr, 0, Math.PI * 2);
      g.fillStyle = t.dark ? '#0f1520' : '#f7f9fc';
      g.fill();
      g.clip();
      const R = rnd(13);
      const r = zr * 0.075;
      const placed: { x: number; y: number }[] = [];
      const spot = (): { x: number; y: number } => {
        for (let k = 0; k < 40; k++) {
          const a = R() * Math.PI * 2;
          const d = Math.sqrt(R()) * (zr - r * 2.2);
          const q = { x: zx + Math.cos(a) * d, y: zy + Math.sin(a) * d };
          if (placed.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > r * 3)) {
            placed.push(q);
            return q;
          }
        }
        const q = { x: zx + (R() - 0.5) * zr, y: zy + (R() - 0.5) * zr };
        placed.push(q);
        return q;
      };
      const ionSpots = Array.from({ length: ions.h3o + ions.oh }, spot);
      // Gegenionen
      const counter: string[] = [];
      if (['salzsaeure', 'kochsalz'].includes(s.id)) counter.push(...Array(Math.max(ions.h3o, 3)).fill('Cl'));
      if (['natronlauge', 'kochsalz'].includes(s.id)) counter.push(...Array(Math.max(ions.oh, 3)).fill('Na'));
      if (s.id === 'kalkwasser') counter.push(...Array(Math.ceil(ions.oh / 2)).fill('Ca'));
      const counterSpots = counter.map(spot);
      const nWater = 20;
      for (let i = 0; i < nWater; i++) {
        const q = spot();
        g.globalAlpha = 0.3;
        water(q.x, q.y, r, R() * Math.PI * 2);
        g.globalAlpha = 1;
      }
      counter.forEach((el, i) => {
        const q = counterSpots[i]!;
        const rr = el === 'Cl' ? r * 0.95 : r * 0.7;
        drawSphere(g, q.x, q.y, rr, atomColor(colors, el), { dark: t.dark });
        charge(q.x + rr * 1.4, q.y - rr * 1.2, r, el === 'Cl' ? '−' : el === 'Ca' ? '2+' : '+');
      });
      ionSpots.forEach((q, i) => (i < ions.h3o ? oxonium(q.x, q.y, r * 1.35) : hydroxide(q.x, q.y, r * 1.35)));
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(zx, zy, zr, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      // Erklärung
      const area: Rect = narrow ? { x: 14, y: zy + zr + 20, w: W - 28, h: H - zy - zr - 24 } : { x: W * 0.58, y: 30, w: W * 0.4, h: H - 50 };
      let y = area.y + 6;
      text(s.name[lang()], area.x, y + 14, { size: fitSize(s.name[lang()], narrow ? 15 : 18, 700, area.w), weight: 700 });
      y += narrow ? 34 : 42;
      const k = kindOf(s.pH);
      text(`pH ≈ ${num(s.pH)} · ${KIND_NAME[k][lang()]}`, area.x, y, { size: narrow ? 14 : 16, weight: 800, color: kindColor(s.pH) });
      y += narrow ? 24 : 30;
      const eq = ORIGIN[s.id]![lang()];
      text(eq, area.x, y, { size: fitSize(eq, narrow ? 13 : 15, 700, area.w), weight: 700 });
      y += narrow ? 22 : 30;
      // Legende
      const lr = narrow ? 7 : 9;
      const leg: [() => void, string][] = [
        [() => oxonium(area.x + lr, y - lr * 0.4, lr), tx('Oxonium-Ion H₃O⁺ – macht sauer', 'oxonium ion H₃O⁺ – makes acidic')],
        [() => hydroxide(area.x + lr, y - lr * 0.4, lr), tx('Hydroxid-Ion OH⁻ – macht alkalisch', 'hydroxide ion OH⁻ – makes alkaline')],
        [() => water(area.x + lr, y - lr * 0.4, lr, 0), tx('Wassermolekül H₂O', 'water molecule H₂O')],
      ];
      for (const [draw, label] of leg) {
        draw();
        text(label, area.x + lr * 3.4, y, { size: fitSize(label, narrow ? 11.5 : 13, 600, area.w - lr * 3.4), weight: 600 });
        y += narrow ? 22 : 28;
      }
      g.font = `500 ${narrow ? 11.5 : 12.5}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(
        tx(
          'Je mehr H₃O⁺-Ionen, desto saurer; je mehr OH⁻-Ionen, desto alkalischer. Jede pH-Stufe bedeutet zehnmal so viele Ionen – das Bild zeigt das nicht maßstabsgetreu.',
          'The more H₃O⁺ ions, the more acidic; the more OH⁻ ions, the more alkaline. Each pH step means ten times as many ions – the picture does not show this to scale.',
        ),
        area.x,
        y + 4,
        area.w,
        narrow ? 16 : 18,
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
      const s = sampleById(p.probe);
      const hidden = m === 'ueben' || (m === 'testen' && p.zeigen !== true);
      ctx.readout('pH', hidden ? null : num(s.pH));
      ctx.readout('kind', hidden ? null : KIND_NAME[kindOf(s.pH)][lang()]);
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'testen' ? 'canvasTest' : m === 'tabelle' ? 'canvasTable' : m === 'teilchen' ? 'canvasParticles' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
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
        if (m === 'tabelle') return drawTable(W, H);
        if (m === 'teilchen') return drawParticles(W, H);
        drawTest(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
