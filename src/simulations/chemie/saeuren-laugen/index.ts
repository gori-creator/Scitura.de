import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  atomColor,
  drawGhsPictogram,
  drawLabBench,
  drawModelStage,
  drawSphere,
  drawTestTube,
  drawTubeRack,
  fitTubeRack,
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
  layout: { aspect: 1.42, aspectNarrow: 0.58 },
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
    bench: 'labortisch.webp',
    rack: 'staender-5.webp',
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' } = {}): void {
      const g = surface.g;
      const size = o.size ?? 13;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.2;
      const x0 = o.align === 'left' ? x : x - w / 2;
      roundRect(g, x0, y - size * 0.9, w, size * 1.8, size * 0.9);
      g.fillStyle = withAlpha(th().dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(s, x0 + size * 0.6, y + 0.5);
      g.restore();
    }

    /** pH-Skala in den Farben des Universalindikators; `pH` null: noch ohne Zeiger */
    function phScale(r: Rect, pH: number | null): void {
      const g = surface.g;
      const t = th();
      const uni = INDS[0]!;
      const x0 = r.x + 14;
      const w = r.w - 28;
      const h = 20;
      const y = r.y + r.h - h - 24;
      const X = (v: number) => x0 + (w * v) / 14;
      const grad = g.createLinearGradient(x0, 0, x0 + w, 0);
      for (let i = 0; i <= 56; i++) grad.addColorStop(i / 56, indColor(uni, i / 4));
      g.save();
      g.globalAlpha = pH === null ? 0.45 : 1;
      g.fillStyle = grad;
      roundRect(g, x0, y, w, h, h / 2);
      g.fill();
      g.restore();
      const step = w < 420 ? 2 : 1;
      for (let v = 0; v <= 14; v += step) text(String(v), X(v), y + h + 15, { align: 'center', size: 12, color: t.muted });
      text(tx('sauer', 'acidic'), X(3), y - 8, { align: 'center', size: 13, weight: 750, color: t.series[3] });
      text('neutral', X(7), y - 8, { align: 'center', size: 13, weight: 750, color: t.series[2] });
      text(tx('alkalisch', 'alkaline'), X(11), y - 8, { align: 'center', size: 13, weight: 750, color: t.series[0] });
      if (pH === null) return;
      g.save();
      g.fillStyle = indColor(uni, pH);
      g.strokeStyle = t.dark ? '#ffffff' : '#1b2430';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(X(pH), y + h / 2, h * 0.68, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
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
      const pad = 8;
      const gap = 10;
      const k = kindOf(s.pH);
      const foot: Rect = { x: pad, y: H - pad - (narrow ? 112 : 96), w: W - 2 * pad, h: narrow ? 112 : 96 };
      const stage: Rect = { x: pad, y: pad, w: W - 2 * pad, h: foot.y - gap - pad };

      // Labortisch mit Flasche und Ständer
      g.save();
      roundRect(g, stage.x, stage.y, stage.w, stage.h, 12);
      g.clip();
      const labels = narrow ? 46 : 44;
      const floor = stage.y + stage.h - labels;
      drawLabBench(g, { ...stage, top: floor - stage.h * 0.09, theme: t, image: image('bench') });
      const head = narrow ? 78 : 62;
      const bottleH = narrow ? Math.min(stage.h * 0.27, 130) : Math.min(stage.h - head - labels - 24, 210);
      const rackX = narrow ? stage.x + 6 : stage.x + bottleH * 0.62 + 34;
      const rackRoom = stage.x + stage.w - (narrow ? 6 : 12) - rackX;
      const rackH = floor - stage.y - head - (narrow ? bottleH + 14 : 12);
      const rackW = fitTubeRack(5, rackRoom, rackH);
      if (narrow) {
        // Wandbrett für die Flasche
        const sy = stage.y + head + bottleH - 6;
        const sx = stage.x + stage.w - bottleH * 0.8;
        g.fillStyle = 'rgba(20,28,40,0.16)';
        g.fillRect(sx + 6, sy + 10, bottleH, 9);
        const wood = g.createLinearGradient(0, sy, 0, sy + 11);
        wood.addColorStop(0, t.dark ? '#a88058' : '#e2b482');
        wood.addColorStop(1, t.dark ? '#6d4d30' : '#b98452');
        g.fillStyle = wood;
        g.fillRect(sx, sy, bottleH, 11);
      }
      if (narrow) drawBottle(s, stage.x + stage.w - bottleH * 0.34 - 6, stage.y + head + bottleH - 6, bottleH);
      else drawBottle(s, stage.x + bottleH * 0.31 + 18, floor, bottleH);
      const spots = drawTubeRack(g, {
        x: rackX + (rackRoom - rackW) / 2,
        bottom: floor + (narrow ? 0 : 2),
        w: rackW,
        holes: 5,
        theme: t,
        image: image('rack'),
        tube: (i, q) => {
          const ind = INDS[i]!;
          drawTestTube(g, { x: q.x, y: q.bottom, h: Math.min(q.h, q.bottom - stage.y - (narrow ? 8 : 44)), w: q.w, theme: t, level: 0.58, liquid: indColor(ind, s.pH) });
        },
      });
      // Namen und Farben unter den Gläsern auf einem hellen Streifen
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.9);
      g.fillRect(stage.x, stage.y + stage.h - labels + 4, stage.w, labels);
      const cw = narrow ? (stage.w - 8) / 5 : (spots[1]?.x ?? 0) - (spots[0]?.x ?? 0);
      INDS.forEach((ind, i) => {
        const x = narrow ? stage.x + 4 + cw * (i + 0.5) : spots[i]!.x;
        const long = ind.name[lang()];
        const nm = narrow || fitSize(long, 12, 700, cw - 6) < 12 ? SHORT[ind.id]![lang()] : long;
        const y = stage.y + stage.h - labels + 21;
        text(nm, x, y, { align: 'center', size: fitSize(nm, narrow ? 12 : 13, 700, cw - 3), weight: 700 });
        const hue = HUE_NAME[mainHue(ind, s.pH)][lang()];
        text(hue, x, y + 16, { align: 'center', size: 12, weight: 600, color: t.muted });
      });
      g.restore();

      // Name der Probe
      pill(s.name[lang()], stage.x + 10, stage.y + 22, { size: fitSize(s.name[lang()], narrow ? 16 : 19, 700, stage.w - 40), align: 'left' });
      const info = s.corrosive ? (narrow ? tx('Ätzend: Schutzbrille, Handschuhe!', 'Corrosive: goggles, gloves!') : tx('Achtung, ätzend: Schutzbrille und Handschuhe!', 'Caution, corrosive: goggles and gloves!')) : s.lab ? tx('Laborlösung', 'Lab solution') : tx('aus dem Alltag', 'from everyday life');
      g.save();
      g.font = `700 ${fitSize(s.name[lang()], narrow ? 16 : 19, 700, stage.w - 40)}px ${t.font}`;
      const after = stage.x + 10 + g.measureText(s.name[lang()]).width + 32;
      g.restore();
      pill(info, narrow ? stage.x + 10 : after, stage.y + (narrow ? 50 : 22), { size: 12.5, align: 'left', color: s.corrosive ? t.series[3] : t.muted });

      // Ergebnis mit pH-Skala; vorher blass und mit Frage
      drawCard(g, foot, t, show ? kindColor(s.pH) : t.series[4]!);
      const line = show ? `pH ≈ ${num(s.pH)} · ${KIND_NAME[k][lang()]}` : narrow ? tx('Sauer, neutral oder alkalisch?', 'Acidic, neutral or alkaline?') : tx('Sauer, neutral oder alkalisch? Schau auf die Farben.', 'Acidic, neutral or alkaline? Look at the colours.');
      text(line, foot.x + 14, foot.y + 26, { size: fitSize(line, show ? 19 : 16, 800, foot.w - 28), weight: 800, color: show ? kindColor(s.pH) : t.text });
      phScale(foot, show ? s.pH : null);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Indikatoren im Vergleich                               */
    /* -------------------------------------------------------------- */

    function drawTable(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = sampleById(p.probe);
      const narrow = W < 600;
      const card: Rect = { x: 8, y: 8, w: W - 16, h: H - 16 };
      drawCard(g, card, t, t.series[4]!);
      const pad = narrow ? 22 : 26;
      const labelW = narrow ? 0 : 150;
      const x0 = pad + labelW;
      const x1 = W - pad;
      const X = (pH: number) => x0 + ((x1 - x0) * pH) / 14;
      const top = narrow ? 42 : 50;
      const bottom = H - (narrow ? 100 : 96);
      const rowH = (bottom - top - 10) / INDS.length;
      text(tx('pH-Wert', 'pH value'), narrow ? x0 : pad, narrow ? top - 15 : top, { size: 12.5, weight: 700, color: t.muted });
      for (let v = 0; v <= 14; v += narrow ? 2 : 1) text(String(v), X(v), top, { align: 'center', size: 12, color: t.muted });
      const bars: [number, number][] = [];
      INDS.forEach((ind, i) => {
        const y = top + 10 + i * rowH;
        const barY = narrow ? y + 16 : y + 4;
        const barH = rowH - (narrow ? 26 : 14);
        bars.push([barY, barY + barH]);
        if (narrow) text(ind.name[lang()], pad, y + 11, { size: 13, weight: 700 });
        else text(ind.name[lang()], x0 - 10, barY + barH / 2, { align: 'right', base: 'middle', size: fitSize(ind.name[lang()], 14, 700, labelW - 12), weight: 700 });
        const grad = g.createLinearGradient(x0, 0, x1, 0);
        for (let k = 0; k <= 112; k++) grad.addColorStop(k / 112, indColor(ind, k / 8));
        g.save();
        roundRect(g, x0, barY, x1 - x0, barH, Math.min(10, barH / 3));
        g.fillStyle = grad;
        g.fill();
        // Glanz wie bei einem gefüllten Glasrohr
        const shine = g.createLinearGradient(0, barY, 0, barY + barH);
        shine.addColorStop(0, 'rgba(255,255,255,0.32)');
        shine.addColorStop(0.35, 'rgba(255,255,255,0.05)');
        shine.addColorStop(1, 'rgba(0,0,0,0.1)');
        g.fillStyle = shine;
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.28);
        g.stroke();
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
      // Farbe der Probe in jedem Indikator als Tropfen auf der Linie
      INDS.forEach((ind, i) => {
        const [a, b] = bars[i]!;
        g.save();
        g.beginPath();
        g.arc(mx, (a + b) / 2, Math.min(11, (b - a) * 0.3), 0, Math.PI * 2);
        g.fillStyle = indColor(ind, s.pH);
        g.fill();
        g.strokeStyle = t.dark ? '#ffffff' : '#1b2430';
        g.lineWidth = 2.5;
        g.stroke();
        g.restore();
      });
      // Bereiche und Probe unten
      const by = yEnd + 6;
      const area = (a: number, b: number, color: string, label: string) => {
        g.save();
        roundRect(g, X(a) + 1, by, X(b) - X(a) - 2, 22, 8);
        g.fillStyle = withAlpha(color, t.dark ? 0.26 : 0.15);
        g.fill();
        g.restore();
        text(label, (X(a) + X(b)) / 2, by + 11.5, { align: 'center', base: 'middle', size: 13, weight: 700, color });
      };
      area(0, 7, t.series[3]!, tx('sauer', 'acidic'));
      area(7, 14, t.series[0]!, tx('alkalisch', 'alkaline'));
      pill('neutral', X(7), by + 11, { size: 12, color: t.series[2] });
      const lbl = `${s.name[lang()]} · pH ≈ ${num(s.pH)}`;
      const ls = fitSize(lbl, narrow ? 14 : 16, 700, W - 2 * pad - 60);
      g.save();
      g.font = `700 ${ls}px ${t.font}`;
      const lw = g.measureText(lbl).width;
      g.restore();
      const img = image(s.lab ? 'laborflasche' : s.id);
      const iw = img ? 34 : 0;
      const lx = Math.min(Math.max(mx - (lw + iw) / 2, pad), W - pad - lw - iw);
      if (img) drawImageFit(g, img, { x: lx - 4, y: by + 27, w: 34, h: 44 });
      text(lbl, lx + iw, by + 50, { base: 'middle', size: ls, weight: 700, color: kindColor(s.pH) });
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
      const pad = 8;
      const stage: Rect = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: Math.round(H * 0.5) } : { x: pad, y: pad, w: Math.round(W * 0.6) - pad, h: H - 2 * pad };
      const side: Rect = narrow ? { x: pad, y: stage.y + stage.h + 10, w: W - 2 * pad, h: H - pad - stage.y - stage.h - 10 } : { x: stage.x + stage.w + 12, y: pad, w: W - pad - stage.x - stage.w - 12, h: H - 2 * pad };
      const tone = kindColor(s.pH);
      drawModelStage(g, stage, t, tone);
      const zr = Math.min(stage.h / 2 - 14, stage.w * (narrow ? 0.4 : 0.38));
      const zx = stage.x + stage.w - zr - 14;
      const zy = stage.y + stage.h / 2;
      // Flasche, aus der der Tropfen kommt, mit Blick in die Lupe
      const bh = narrow ? Math.min(stage.h * 0.44, 120) : Math.min(stage.h * 0.44, 190);
      const bx = stage.x + Math.max(bh * 0.3, (stage.w - 2 * zr - 14) / 2 + (narrow ? -4 : 4));
      const by = stage.y + stage.h - (narrow ? 14 : 24);
      g.save();
      const cone = g.createLinearGradient(bx, 0, zx, 0);
      cone.addColorStop(0, withAlpha(tone, 0.35));
      cone.addColorStop(1, withAlpha(tone, 0.06));
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(bx, by - bh * 0.32);
      g.lineTo(zx - zr * 0.5, zy - zr * 0.866);
      g.lineTo(zx - zr * 0.5, zy + zr * 0.866);
      g.closePath();
      g.fill();
      g.restore();
      drawBottle(s, bx, by, bh);
      // Lupe
      g.save();
      g.beginPath();
      g.arc(zx, zy, zr, 0, Math.PI * 2);
      const water0 = g.createRadialGradient(zx - zr * 0.3, zy - zr * 0.4, zr * 0.1, zx, zy, zr);
      water0.addColorStop(0, t.dark ? '#21354e' : '#f4faff');
      water0.addColorStop(1, t.dark ? '#0f1c2e' : '#cfe4f7');
      g.fillStyle = water0;
      g.fill();
      g.clip();
      const R = rnd(13);
      const r = zr * 0.08;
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
        g.globalAlpha = 0.42;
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
      g.strokeStyle = t.dark ? '#7d8da3' : '#8794a6';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(zx, zy, zr, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      // Erklärung
      drawCard(g, side, t, tone);
      const area: Rect = { x: side.x + 14, y: side.y + 6, w: side.w - 28, h: side.h - 12 };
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
        text(label, area.x + lr * 3.4, y, { size: fitSize(label, 13, 600, area.w - lr * 3.4), weight: 600 });
        y += narrow ? 22 : 28;
      }
      g.font = `500 ${narrow ? 12 : 13}px ${t.font}`;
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
        if (mode() !== 'ueben') sheet.leave();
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
