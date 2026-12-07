import { defineSimulation, drawCard, mixColor, prefersReducedMotion, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import { drawCable, drawDigitalBalance, drawLightBulb, drawTestTube, drawThermometer, type ChemTheme } from '../../../sim-core/chem';
import {
  candidates,
  checkTask,
  GROUP_NAME,
  heatingCurve,
  heatingDuration,
  heatResult,
  LAB_MAX_T,
  makeTask,
  measureDensity,
  num,
  substanceById,
  SUBSTANCES,
  TEST_NAME,
  TESTS,
  type Group,
  type PropTask,
  type Substance,
  type TestId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'labor' | 'vergleich' | 'ueben';
type Prop = 'dichte' | 'smp' | 'leiten' | 'loesen' | 'magnet' | 'brennen';

/** Reihenfolge der unbekannten Proben 1 … 13 (fest, damit Links gleich bleiben) */
const BLIND_ORDER = ['schwefel', 'aluminium', 'kochsalz', 'ethanol', 'graphit', 'kupfer', 'wachs', 'zucker', 'eisen', 'wasser', 'kalk', 'gold', 'polyethylen'];

/** Dauer der Versuche (s) */
const DURATION: Record<Exclude<TestId, 'schmelzen'>, number> = { dichte: 4, leiten: 5, loesen: 4, magnet: 3, brennen: 5 };

/**
 * Stoffeigenschaften: eine Probe im Labor untersuchen und den Stoff eingrenzen,
 * Stoffe vergleichen, Aufgaben.
 */
export default defineSimulation({
  id: 'stoffeigenschaften',
  animated: true,
  animatedIf: (v) => v.mode === 'labor',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: {
    balance: 'digitalwaage.webp',
    magnet: 'stabmagnet.webp',
    burner: 'brenner.webp',
    battery: 'batterie.webp',
    ...Object.fromEntries(SUBSTANCES.filter((s) => !s.liquid).map((s) => [`p_${s.id}`, `probe-${s.id}.webp`])),
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'labor', label: L('Probe untersuchen', 'Examine a sample') },
        { value: 'vergleich', label: L('Stoffe vergleichen', 'Compare substances') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'labor',
    },
    { key: 'blind', type: 'boolean', label: L('Unbekannte Probe (Detektiv)', 'Unknown sample (detective)'), default: true, visibleIf: (v) => v.mode === 'labor' },
    { key: 'nr', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: 13, step: 1, default: 1, visibleIf: (v) => v.mode === 'labor' && v.blind === true },
    {
      key: 'probe',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: SUBSTANCES.map((s) => ({ value: s.id, label: s.name })),
      default: 'eisen',
      visibleIf: (v) => v.mode === 'labor' && v.blind !== true,
    },
    {
      key: 'test',
      type: 'choice',
      label: L('Untersuchung', 'Test'),
      options: TESTS.map((t) => ({ value: t, label: TEST_NAME[t] })),
      default: 'dichte',
      visibleIf: (v) => v.mode === 'labor',
    },
    {
      key: 'prop',
      type: 'choice',
      label: L('Sortieren nach', 'Sort by'),
      options: [
        { value: 'dichte', label: L('Dichte', 'Density') },
        { value: 'smp', label: L('Schmelztemperatur', 'Melting point') },
        { value: 'leiten', label: L('Leitfähigkeit', 'Conductivity') },
        { value: 'loesen', label: L('Löslichkeit in Wasser', 'Solubility in water') },
        { value: 'magnet', label: L('Magnetismus', 'Magnetism') },
        { value: 'brennen', label: L('Brennbarkeit', 'Flammability') },
      ],
      default: 'dichte',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'run', label: L('Untersuchen', 'Run test'), primary: true, visibleIf: (v) => v.mode === 'labor' },
    { id: 'reveal', label: L('Auflösen', 'Reveal'), visibleIf: (v) => v.mode === 'labor' && v.blind === true },
    { id: 'clear', label: L('Ergebnisse löschen', 'Clear results'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'labor'
      ? L(
          'Wähle eine Untersuchung und tippe auf „Untersuchen“. Rechts bleiben nur die Stoffe übrig, die zu allen Ergebnissen passen. Schaffst du es mit wenigen Versuchen?',
          'Choose a test and tap “Run test”. On the right only the substances that fit all results remain. Can you do it with few tests?',
        )
      : v.mode === 'vergleich'
        ? L('Sortiere die Stoffe nach einer Eigenschaft. Die Farbe am Rand zeigt die Stoffgruppe.', 'Sort the substances by a property. The colour at the edge shows the group.')
        : L('Wähle die Nummer der richtigen Antwort oder rechne und gib die Zahl ein.', 'Choose the number of the right answer or work it out and enter the number.'),
  readouts: [
    { key: 'left', label: L('Passende Stoffe', 'Matching substances') },
    { key: 'done', label: L('Untersuchungen', 'Tests done') },
  ],
  presets: [
    { id: 'p1', label: L('Unbekannte Probe 1', 'Unknown sample 1'), values: { mode: 'labor', blind: true, nr: 1, test: 'dichte' } },
    { id: 'p5', label: L('Unbekannte Probe 5', 'Unknown sample 5'), values: { mode: 'labor', blind: true, nr: 5, test: 'leiten' } },
    { id: 'p8', label: L('Unbekannte Probe 8', 'Unknown sample 8'), values: { mode: 'labor', blind: true, nr: 8, test: 'loesen' } },
    { id: 'iron', label: L('Eisen und Magnet', 'Iron and magnet'), values: { mode: 'labor', blind: false, probe: 'eisen', test: 'magnet' } },
    { id: 'salt', label: L('Leitet Kochsalz?', 'Does salt conduct?'), values: { mode: 'labor', blind: false, probe: 'kochsalz', test: 'leiten' } },
    { id: 'wax', label: L('Kerzenwachs schmelzen', 'Melt candle wax'), values: { mode: 'labor', blind: false, probe: 'wachs', test: 'schmelzen' } },
    { id: 'rho', label: L('Dichten vergleichen', 'Compare densities'), values: { mode: 'vergleich', prop: 'dichte' } },
    { id: 'cond', label: L('Wer leitet den Strom?', 'What conducts?'), values: { mode: 'vergleich', prop: 'leiten' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Stoffeigenschaften',
      canvasLab: 'Laborversuch an einer Probe, Liste der Ergebnisse und der Stoffe, die noch in Frage kommen',
      canvasCmp: 'Tabelle mit Eigenschaften von 13 Stoffen',
      canvasQuiz: 'Übungsaufgabe zu Stoffeigenschaften',
    },
    en: {
      canvas: 'Properties of substances',
      canvasLab: 'Lab test on a sample, list of results and of the substances that still fit',
      canvasCmp: 'Table of properties of 13 substances',
      canvasQuiz: 'Practice task on properties of substances',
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
    const nm = (x: number, d = 2) => num(lang(), x, d);

    const sample = (): Substance => substanceById(p.blind ? BLIND_ORDER[Math.max(0, Math.min(12, Math.round(p.nr) - 1))]! : p.probe);
    const sampleName = () => (p.blind && !revealed ? `${tx('Probe', 'Sample')} ${Math.round(p.nr)}` : sample().name[lang()]);

    /** Bereits ausgeführte Untersuchungen (Reihenfolge) */
    let done: TestId[] = [];
    let revealed = false;
    /** laufender Versuch und seine Zeit */
    let running: TestId | null = null;
    let tRun = 0;

    const duration = (t: TestId) => (t === 'schmelzen' ? Math.min(90, heatingDuration(sample())) : DURATION[t]);
    /** Fortschritt des gezeigten Versuchs 0 … 1 */
    const progress = (): number => {
      const t = p.test as TestId;
      if (running === t) return Math.min(1, tRun / duration(t));
      return done.includes(t) ? 1 : 0;
    };

    function resetLab(): void {
      done = [];
      revealed = false;
      running = null;
      tRun = 0;
    }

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

    function card(r: Rect, accent: string) {
      const g = surface.g;
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, th(), accent);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 12;
      const bottom = box.y + box.h - 6;
      return {
        box,
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        line(t: string, color = th().text, weight = 500, size = 12) {
          if (y + size > bottom) return;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35);
        },
        done() {
          g.restore();
        },
      };
    }

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 11}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'center';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    const groupColor = (gr: Group): string => {
      const t = th();
      return gr === 'metall' ? t.series[0]! : gr === 'salz' ? t.series[2]! : gr === 'molekular' ? t.series[1]! : t.series[4]!;
    };

    /**
     * Probe zeichnen (Mitte unten bei x, y; Breite w). Zustand: fest, geschmolzen, braun (zersetzt).
     * Mit Foto, wenn vorhanden; sonst gezeichnet.
     */
    function drawSample(sub: Substance, x: number, y: number, w: number, state: 'solid' | 'molten' | 'brown' = 'solid'): void {
      const g = surface.g;
      const t = th();
      const img = ctx.images.get(`p_${sub.id}`);
      const h = w * 0.62;
      g.save();
      if (state === 'solid' && img) {
        const ih = (w * img.height) / Math.max(1, img.width);
        g.drawImage(img, x - w / 2, y - ih, w, ih);
        g.restore();
        return;
      }
      const base = state === 'brown' ? '#8a5a2b' : sub.color;
      if (state !== 'solid') {
        // Schmelze als flache Pfütze
        const grad = g.createLinearGradient(0, y - h * 0.35, 0, y);
        grad.addColorStop(0, mixColor(base, '#ffffff', 0.25));
        grad.addColorStop(1, mixColor(base, '#000000', 0.2));
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(x, y - h * 0.12, w * 0.5, h * 0.18, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        return;
      }
      const edge = withAlpha(t.dark ? '#ffffff' : '#000000', 0.28);
      g.strokeStyle = edge;
      g.lineWidth = 1;
      if (sub.group === 'metall' || sub.id === 'graphit' || sub.id === 'wachs') {
        // Block mit Glanz
        const grad = g.createLinearGradient(x - w / 2, y - h, x + w / 2, y);
        grad.addColorStop(0, mixColor(base, '#ffffff', sub.shiny ? 0.45 : 0.15));
        grad.addColorStop(0.45, base);
        grad.addColorStop(1, mixColor(base, '#000000', sub.shiny ? 0.35 : 0.15));
        g.fillStyle = grad;
        roundRect(g, x - w / 2, y - h, w, h, Math.min(6, h * 0.15));
        g.fill();
        g.stroke();
        if (sub.shiny) {
          g.fillStyle = 'rgba(255,255,255,0.35)';
          roundRect(g, x - w * 0.38, y - h * 0.85, w * 0.5, h * 0.12, h * 0.06);
          g.fill();
        }
      } else {
        // Haufen aus Körnern bzw. Kristallen
        const n = sub.id === 'kochsalz' || sub.id === 'zucker' ? 26 : 12;
        let seed = 7;
        const rnd = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let i = 0; i < n; i++) {
          const u = rnd();
          const px = x + (u - 0.5) * w * (0.95 - 0.5 * rnd());
          const py = y - 3 - rnd() * h * (1 - Math.abs(u - 0.5) * 1.6) * 0.9;
          const r = w * (n > 20 ? 0.055 : 0.11) * (0.7 + rnd() * 0.5);
          g.fillStyle = mixColor(base, rnd() < 0.5 ? '#ffffff' : '#000000', 0.12);
          if (n > 20) {
            g.fillRect(px - r, py - r, 2 * r, 2 * r);
            g.strokeRect(px - r, py - r, 2 * r, 2 * r);
          } else {
            g.beginPath();
            g.ellipse(px, py, r * 1.2, r, rnd(), 0, Math.PI * 2);
            g.fill();
            g.stroke();
          }
        }
      }
      g.restore();
    }

    /** Messzylinder (gezeichnet): Mitte unten, Höhe; Füllung in ml (0 … cap). */
    function drawCylinder(x: number, y: number, h: number, cap: number, ml: number, liquid: string): { top: number; perMl: number; hw: number } {
      const g = surface.g;
      const t = th();
      const hw = h * 0.11;
      const top = y - h;
      const scaleTop = top + h * 0.08;
      const perMl = (y - 6 - scaleTop) / cap;
      g.save();
      // Fuß
      g.fillStyle = withAlpha(t.text, 0.12);
      g.fillRect(x - hw * 2.2, y - 4, hw * 4.4, 4);
      // Flüssigkeit
      const lv = y - 6 - ml * perMl;
      g.fillStyle = liquid;
      g.fillRect(x - hw + 1.5, lv, 2 * hw - 3, y - 6 - lv);
      // Glas
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x - hw, top);
      g.lineTo(x - hw, y - 6);
      g.lineTo(x + hw, y - 6);
      g.lineTo(x + hw, top);
      g.stroke();
      // Skala
      g.lineWidth = 1;
      g.font = `500 9.5px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      const step = cap <= 50 ? 5 : 10;
      for (let v = 0; v <= cap; v += step) {
        const yy = y - 6 - v * perMl;
        const big = v % (step * 2) === 0;
        g.beginPath();
        g.moveTo(x - hw, yy);
        g.lineTo(x - hw + (big ? hw * 0.8 : hw * 0.45), yy);
        g.stroke();
        if (big && v > 0) g.fillText(String(v), x + hw + 3, yy);
      }
      g.restore();
      return { top, perMl, hw };
    }

    /* -------------------------------------------------------------- */
    /* Versuche                                                       */
    /* -------------------------------------------------------------- */

    function drawExperiment(r: Rect): void {
      const g = surface.g;
      const t = th();
      const sub = sample();
      const test = p.test as TestId;
      const u = progress();
      const anim = running === test && !prefersReducedMotion() ? tRun : 0;
      label(`${sampleName()} · ${TEST_NAME[test][lang()]}`, r.x + 12, r.y + 20, { align: 'left', color: t.text, weight: 700, size: 13 });
      const area: Rect = { x: r.x + 10, y: r.y + 30, w: r.w - 20, h: r.h - 40 };
      const cx = area.x + area.w / 2;
      const floor = area.y + area.h - 26;
      // Tischkante
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.18);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(area.x, floor);
      g.lineTo(area.x + area.w, floor);
      g.stroke();
      g.restore();
      const S = Math.min(area.w / 420, area.h / 260);
      if (u === 0 && running !== test) {
        drawSample(sub, cx, floor, 90 * S);
        if (sub.liquid) drawLiquidSample(sub, cx, floor, 150 * S);
        label(tx('Tippe auf „Untersuchen“.', 'Tap “Run test”.'), cx, floor + 20, { size: 12 });
        return;
      }
      if (test === 'dichte') drawDensity(sub, area, floor, S, u);
      else if (test === 'schmelzen') drawHeating(sub, area, floor, S);
      else if (test === 'leiten') drawConduct(sub, area, floor, S, u);
      else if (test === 'loesen') drawDissolve(sub, area, floor, S, u, anim);
      else if (test === 'magnet') drawMagnet(sub, area, floor, S, u);
      else drawBurn(sub, area, floor, S, u, anim);
    }

    function drawLiquidSample(sub: Substance, x: number, y: number, h: number): void {
      drawTestTube(surface.g, { x, y: y - 2, h, theme: th(), level: 0.45, liquid: withAlpha(sub.color, 0.55) });
    }

    function drawDensity(sub: Substance, area: Rect, floor: number, S: number, u: number): void {
      const t = th();
      const d = measureDensity(sub);
      const bx = area.x + area.w * 0.27;
      const bw = Math.min(area.w * 0.42, 220 * S);
      const bh = bw * 0.5;
      const onScale = u > 0.1;
      const bal = drawDigitalBalance(surface.g, {
        x: bx - bw / 2,
        y: floor - bh,
        w: bw,
        h: bh,
        theme: t,
        image: ctx.images.get('balance'),
        value: onScale ? `${nm(d.m, 1)} g` : '0,0 g'.replace(',', lang() === 'de' ? ',' : '.'),
        label: tx('Masse', 'mass'),
      });
      // Messzylinder
      const cxm = area.x + area.w * 0.72;
      const ch = Math.min(area.h - 64, 210 * S);
      const cap = sub.liquid ? 25 : 50;
      const fill = Math.min(1, Math.max(0, (u - 0.45) / 0.4));
      const ml = sub.liquid ? d.V * Math.min(1, u * 2) : d.v0 + (d.v1 - d.v0) * fill;
      const water = withAlpha(sub.liquid ? sub.color : '#7db8ea', 0.45);
      const cyl = drawCylinder(cxm, floor, ch, cap, ml, water);
      const sw = cyl.hw * 1.5;
      if (!sub.liquid) {
        if (u < 0.45) drawSample(sub, bal.pan.x, bal.pan.y, Math.min(70 * S, bal.panWidth * 0.6));
        else {
          // Probe im Zylinder: sinkt bzw. schwimmt (wird mit einer Nadel untergetaucht)
          const lv = floor - 6 - ml * cyl.perMl;
          const floats = sub.density < 1;
          const yb = floats ? lv + sw * 0.62 + 2 : Math.min(floor - 7, lv + (floor - 7 - lv) * Math.min(1, (u - 0.45) / 0.25));
          drawSample(sub, cxm, yb, sw);
          if (floats) {
            const g = surface.g;
            g.save();
            g.strokeStyle = withAlpha(t.text, 0.6);
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(cxm + sw * 0.2, yb - sw * 0.6);
            g.lineTo(cxm + sw * 0.9, cyl.top - 10);
            g.stroke();
            g.restore();
          }
        }
      } else drawSample(sub, bal.pan.x, bal.pan.y, 1);
      label(tx('Volumen', 'volume'), cxm, floor + 14, { size: 11 });
      if (u >= 1) {
        label(
          sub.liquid ? `V = ${d.V} ml = ${d.V} cm³` : `V = ${d.v1} ml − ${d.v0} ml = ${d.V} cm³`,
          cxm,
          cyl.top - 8,
          { color: t.text, size: 11.5, weight: 700 },
        );
        label(`ρ = m : V = ${nm(d.m, 1)} g : ${d.V} cm³ ≈ ${nm(d.rho)} g/cm³`, bx, floor - bh - 24 * S - 10, { color: t.series[0]!, size: 13, weight: 800 });
        if (!sub.liquid && sub.density < 1) label(tx('schwimmt – mit einer Nadel untergetaucht', 'floats – pushed under with a needle'), cxm, floor + 27, { size: 10.5 });
      }
    }

    function drawHeating(sub: Substance, area: Rect, floor: number, S: number): void {
      const g = surface.g;
      const t = th();
      const tt = running === 'schmelzen' ? tRun : done.includes('schmelzen') ? duration('schmelzen') : 0;
      const T = heatingCurve(sub, tt);
      const hr = heatResult(sub);
      // Heizblock mit Reagenzglas und Thermometer
      const hx = area.x + area.w * 0.22;
      const blockW = 110 * S;
      const blockH = 46 * S;
      const tubeH = 150 * S;
      g.save();
      g.fillStyle = mixColor(t.muted, t.bg, 0.55);
      roundRect(g, hx - blockW / 2, floor - blockH, blockW, blockH, 6);
      g.fill();
      g.fillStyle = withAlpha(t.series[3]!, Math.min(0.9, 0.15 + (T - 20) / 300));
      g.fillRect(hx - blockW * 0.4, floor - blockH * 0.25, blockW * 0.3, 4);
      g.restore();
      const tubeBottom = floor - blockH * 0.4;
      let state: 'solid' | 'molten' | 'brown' = 'solid';
      if ((hr.kind === 'mp' && T >= hr.T && tt > (hr.T - 20) / 4 + 6) || (hr.kind === 'range' && T >= (hr.from + hr.to) / 2)) state = 'molten';
      if (hr.kind === 'decomp' && T >= hr.T) state = 'brown';
      const tw = tubeH * 0.17;
      const geo = drawTestTube(g, {
        x: hx - blockW * 0.12,
        y: tubeBottom,
        h: tubeH,
        theme: t,
        level: sub.liquid ? 0.35 : state === 'molten' ? 0.1 : 0,
        liquid: sub.liquid ? withAlpha(sub.color, 0.55) : state === 'molten' ? mixColor(sub.color, '#c08a2a', 0.25) : undefined,
      });
      if (!sub.liquid && state !== 'molten') drawSample(sub, hx - blockW * 0.12, tubeBottom - 2, tw * 0.9, state);
      if (sub.liquid && hr.kind === 'bp' && T >= hr.T) {
        // Siedeblasen
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.5);
        for (let i = 0; i < 6; i++) {
          const ph = (tRun * 1.7 + i * 0.37) % 1;
          g.beginPath();
          g.arc(hx - blockW * 0.12 + Math.sin(i * 2.1) * tw * 0.25, tubeBottom - 6 - ph * (tubeBottom - 6 - geo.surface), 1.8 + i % 2, 0, Math.PI * 2);
          g.stroke();
        }
        g.restore();
      }
      drawThermometer(g, { x: hx + blockW * 0.2, top: floor - blockH - tubeH * 1.05, bottom: tubeBottom - 4, theme: t, lang: lang(), value: T, min: 0, max: LAB_MAX_T, labelStep: 100, step: 20, scale: false });
      label(`${nm(T, 0)} °C`, hx + blockW * 0.2, floor - blockH - tubeH * 1.05 - 6, { color: t.text, weight: 700, size: 12 });
      // Heizkurve
      const pr: Rect = { x: area.x + area.w * 0.44, y: area.y + 18, w: area.w * 0.54, h: area.h - 50 };
      const tMax = duration('schmelzen');
      const X = (s: number) => pr.x + 36 + (s / tMax) * (pr.w - 44);
      const Y = (v: number) => pr.y + pr.h - (v / LAB_MAX_T) * (pr.h - 10);
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.font = `500 10px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      for (let v = 0; v <= LAB_MAX_T; v += 100) {
        g.beginPath();
        g.moveTo(X(0), Y(v));
        g.lineTo(X(tMax), Y(v));
        g.stroke();
        g.fillText(`${v}`, X(0) - 4, Y(v));
      }
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(0), Y(LAB_MAX_T));
      g.lineTo(X(0), Y(0));
      g.lineTo(X(tMax), Y(0));
      g.stroke();
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 2.6;
      g.beginPath();
      for (let s = 0; s <= tt; s += tMax / 200) {
        const yy = Y(heatingCurve(sub, s));
        if (s === 0) g.moveTo(X(s), yy);
        else g.lineTo(X(s), yy);
      }
      g.lineTo(X(tt), Y(T));
      g.stroke();
      g.restore();
      label(tx('T in °C', 'T in °C'), X(0) + 4, pr.y + 4, { align: 'left', size: 10.5 });
      label(tx('Zeit', 'time'), X(tMax), Y(0) + 14, { align: 'right', size: 10.5 });
      if (tt >= duration('schmelzen') - 0.01) {
        const msg =
          hr.kind === 'mp'
            ? tx(`Haltepunkt: schmilzt bei ${hr.T} °C`, `Plateau: melts at ${hr.T} °C`)
            : hr.kind === 'bp'
              ? tx(`Haltepunkt: siedet bei ${hr.T} °C`, `Plateau: boils at ${hr.T} °C`)
              : hr.kind === 'range'
                ? tx(`kein Haltepunkt: schmilzt zwischen ${hr.from} und ${hr.to} °C (Gemisch)`, `no plateau: melts between ${hr.from} and ${hr.to} °C (mixture)`)
                : hr.kind === 'decomp'
                  ? tx(`wird ab etwa ${hr.T} °C braun: zersetzt sich`, `turns brown from about ${hr.T} °C: decomposes`)
                  : tx(`schmilzt nicht bis ${LAB_MAX_T} °C`, `does not melt up to ${LAB_MAX_T} °C`);
        label(msg, pr.x + pr.w / 2, area.y + area.h - 2, { color: t.text, weight: 700, size: 12 });
      }
    }

    function drawConduct(sub: Substance, area: Rect, floor: number, S: number, u: number): void {
      const g = surface.g;
      const t = th();
      const soluble = sub.solubility === 'gut';
      const phase2 = soluble && u > 0.5;
      const on = phase2 ? sub.solutionConducts : sub.conducts;
      const lit = (soluble ? (phase2 ? Math.min(1, (u - 0.6) / 0.1) : Math.min(1, (u - 0.15) / 0.1)) : Math.min(1, (u - 0.2) / 0.1)) > 0 && on;
      // Batterie
      const batX = area.x + area.w * 0.14;
      const batW = 74 * S;
      const batH = (batW * 307) / 350;
      const img = ctx.images.get('battery');
      if (img) g.drawImage(img, batX - batW / 2, floor - batH, batW, batH);
      else {
        g.save();
        g.fillStyle = t.series[0]!;
        roundRect(g, batX - batW / 2, floor - batH, batW, batH, 5);
        g.fill();
        g.fillStyle = '#ffffff';
        g.font = `700 ${12 * S + 4}px ${t.font}`;
        g.textAlign = 'center';
        g.fillText('4,5 V'.replace(',', lang() === 'de' ? ',' : '.'), batX, floor - batH / 2 + 5);
        g.restore();
      }
      const lampX = area.x + area.w * 0.5;
      const term = drawLightBulb(g, { x: lampX, y: floor - area.h * 0.45, size: 46 * S, theme: t, brightness: lit ? 1 : 0 });
      // Probe zwischen zwei Elektroden bzw. Becherglas mit Lösung
      const px = area.x + area.w * 0.82;
      const e1 = px - 28 * S;
      const e2 = px + 28 * S;
      if (phase2) {
        const bw = 90 * S;
        const bh = 80 * S;
        g.save();
        g.fillStyle = withAlpha('#7db8ea', 0.35);
        g.fillRect(px - bw / 2, floor - bh * 0.7, bw, bh * 0.7);
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(px - bw / 2, floor - bh);
        g.lineTo(px - bw / 2, floor);
        g.lineTo(px + bw / 2, floor);
        g.lineTo(px + bw / 2, floor - bh);
        g.stroke();
        g.restore();
        label(tx('in Wasser gelöst', 'dissolved in water'), px, floor + 16, { size: 11 });
      } else {
        drawSample(sub, px, floor, 70 * S);
        if (sub.liquid) drawLiquidSample(sub, px, floor, 120 * S);
        label(sub.liquid ? tx('Flüssigkeit', 'liquid') : tx('fest', 'solid'), px, floor + 16, { size: 11 });
      }
      g.save();
      g.strokeStyle = mixColor(t.text, t.bg, 0.25);
      g.lineWidth = 3;
      for (const ex of [e1, e2]) {
        g.beginPath();
        g.moveTo(ex, floor - 110 * S);
        g.lineTo(ex, floor - (phase2 ? 8 : 20 * S));
        g.stroke();
      }
      g.restore();
      const red = t.series[3]!;
      const blue = t.series[0]!;
      // Stromkreis: Batterie (rechter Pol) → Lampe → linke Elektrode … rechte Elektrode → Bogen oben → Batterie (linker Pol)
      const eTop = floor - 110 * S;
      drawCable(g, batX + batW * 0.3, floor - batH, term.left.x, term.left.y, red, 30 * S);
      drawCable(g, term.right.x, term.right.y, e1, eTop, red, 20 * S);
      const yA = floor - batH;
      drawCable(g, e2, eTop, batX - batW * 0.3, yA, blue, (area.y + 40 - (eTop + yA) / 2) / 0.75);
      if (u >= 0.25) {
        label(on ? tx('Lampe leuchtet: leitet', 'lamp lights: conducts') : tx('Lampe bleibt aus: leitet nicht', 'lamp stays off: does not conduct'), lampX, area.y + 14, {
          color: on ? t.series[2]! : t.text,
          weight: 800,
          size: 13,
        });
      }
    }

    function drawDissolve(sub: Substance, area: Rect, floor: number, S: number, u: number, anim: number): void {
      const g = surface.g;
      const t = th();
      const x = area.x + area.w * 0.42;
      const h = Math.min(area.h - 30, 200 * S);
      const shake = u > 0.25 && u < 0.75 && anim > 0 ? Math.sin(anim * 30) * 3 : 0;
      g.save();
      g.translate(shake, 0);
      const geo = drawTestTube(g, { x, y: floor - 2, h, theme: t, level: 0.5, liquid: withAlpha('#7db8ea', 0.35) });
      const tw = geo.halfWidth * 2;
      if (sub.liquid) {
        // Mischbar: zweite Flüssigkeit verteilt sich
        const k = Math.min(1, u * 1.4);
        g.fillStyle = withAlpha(sub.color, 0.35 * (1 - k * 0.6));
        g.fillRect(x - geo.halfWidth, geo.surface - 10 * (1 - k), tw, 10 * (1 - k) + k * (floor - 2 - geo.surface) * 0.9);
      } else {
        const fall = Math.min(1, u / 0.25);
        const dissolved = sub.solubility === 'gut' ? Math.min(1, Math.max(0, (u - 0.25) / 0.5)) : 0;
        const floats = sub.density < 1;
        const yEnd = floats ? geo.surface + tw * 0.35 : floor - 6;
        const yy = geo.top - 10 + (yEnd - geo.top + 10) * fall;
        if (dissolved < 1) {
          g.globalAlpha = 1 - dissolved;
          drawSample(sub, x, yy, tw * 0.85 * (1 - dissolved * 0.5));
          g.globalAlpha = 1;
        }
      }
      g.restore();
      if (u >= 1) {
        const msg =
          sub.solubility === 'mischbar'
            ? tx('mischt sich mit Wasser', 'mixes with water')
            : sub.solubility === 'gut'
              ? tx('löst sich: klare Lösung', 'dissolves: clear solution')
              : sub.density < 1
                ? tx('löst sich nicht, schwimmt oben', 'does not dissolve, floats')
                : tx('löst sich nicht, liegt am Boden', 'does not dissolve, lies at the bottom');
        label(msg, area.x + area.w * 0.42, area.y + 14, { color: t.text, weight: 800, size: 13 });
      }
      label(tx('Wasser', 'water'), x + 34 * S, floor - h * 0.3, { align: 'left', size: 11 });
    }

    function drawMagnet(sub: Substance, area: Rect, floor: number, S: number, u: number): void {
      const g = surface.g;
      const t = th();
      const sx = area.x + area.w * 0.3;
      // Stabmagnet (Foto 1600 × 233) kommt von rechts
      const mw = Math.min(area.w * 0.42, 200 * S);
      const mh = (mw * 233) / 1600;
      const approach = Math.min(1, u / 0.6);
      const xEnd = sx + 70 * S + mw / 2;
      const xStart = area.x + area.w - mw / 2 - 4;
      const mx = xStart + (xEnd - xStart) * approach;
      const my = floor - 24 * S;
      // Eisen springt an das Ende des Magneten
      const jump = sub.magnetic ? Math.min(1, Math.max(0, (u - 0.6) / 0.15)) : 0;
      const sampleX = sx + (mx - mw / 2 - 26 * S - sx) * jump;
      const sampleY = floor + (my + 22 * S - floor) * jump;
      if (sub.liquid) drawLiquidSample(sub, sx, floor, 120 * S);
      else drawSample(sub, sampleX, sampleY, 52 * S);
      const img = ctx.images.get('magnet');
      if (img) g.drawImage(img, mx - mw / 2, my - mh / 2, mw, mh);
      else {
        g.save();
        g.fillStyle = '#d23b3b';
        g.fillRect(mx - mw / 2, my - mh / 2, mw / 2, mh);
        g.fillStyle = '#2f9a55';
        g.fillRect(mx, my - mh / 2, mw / 2, mh);
        g.fillStyle = '#ffffff';
        g.font = `800 ${mh * 0.6}px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('N', mx - mw * 0.4, my + 1);
        g.fillText('S', mx + mw * 0.4, my + 1);
        g.restore();
      }
      if (u >= 0.8)
        label(sub.magnetic ? tx('wird angezogen: magnetisch', 'is attracted: magnetic') : tx('wird nicht angezogen', 'is not attracted'), area.x + area.w / 2, area.y + 14, {
          color: sub.magnetic ? t.series[2]! : t.text,
          weight: 800,
          size: 13,
        });
    }

    function flameColor(sub: Substance): string {
      return sub.id === 'schwefel' || sub.id === 'ethanol' ? '#4f7de0' : '#f4a12a';
    }

    function drawFlame(x: number, y: number, h: number, color: string, flick: number, alpha = 0.9): void {
      const g = surface.g;
      g.save();
      g.globalAlpha = alpha;
      const w = h * 0.32;
      const grad = g.createLinearGradient(0, y - h, 0, y);
      grad.addColorStop(0, withAlpha(color, 0));
      grad.addColorStop(0.4, withAlpha(color, 0.75));
      grad.addColorStop(1, withAlpha(mixColor(color, '#ffffff', 0.4), 0.95));
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.quadraticCurveTo(x - w * 0.7, y - h * 0.45, x + Math.sin(flick) * w * 0.2, y - h);
      g.quadraticCurveTo(x + w * 0.7, y - h * 0.45, x + w / 2, y);
      g.closePath();
      g.fill();
      g.restore();
    }

    function drawBurn(sub: Substance, area: Rect, floor: number, S: number, u: number, anim: number): void {
      const g = surface.g;
      const t = th();
      const bx = area.x + area.w * 0.4;
      const bh = 120 * S;
      const img = ctx.images.get('burner');
      const top = floor - bh;
      if (img) g.drawImage(img, bx - bh * 0.25, top, bh * 0.5, bh);
      else {
        g.save();
        g.fillStyle = mixColor(t.muted, t.bg, 0.4);
        g.fillRect(bx - 7 * S, top, 14 * S, bh - 12 * S);
        g.beginPath();
        g.ellipse(bx, floor - 6 * S, 34 * S, 8 * S, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      // Brennerflamme (blau, nicht leuchtend)
      drawFlame(bx, top, 34 * S, '#5b84e6', anim * 9, 0.55);
      // Verbrennungslöffel mit Probe in der Flamme
      const lift = Math.min(1, u / 0.25);
      const lx = bx;
      const ly = top - 30 * S - (1 - lift) * 40 * S;
      g.save();
      g.strokeStyle = mixColor(t.text, t.bg, 0.3);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(lx + 14 * S, ly);
      g.lineTo(area.x + area.w * 0.85, ly - 70 * S);
      g.stroke();
      g.fillStyle = mixColor(t.muted, t.bg, 0.3);
      g.beginPath();
      g.ellipse(lx, ly, 16 * S, 5 * S, 0, 0, Math.PI);
      g.fill();
      g.restore();
      const heated = Math.min(1, Math.max(0, (u - 0.25) / 0.3));
      const hr = heatResult(sub);
      const st: 'solid' | 'molten' | 'brown' = sub.id === 'zucker' && heated > 0.5 ? 'brown' : heated > 0.4 && (sub.liquid || hr.kind === 'mp' || hr.kind === 'range') && !(hr.kind === 'over') ? 'molten' : 'solid';
      if (!sub.liquid) drawSample(sub, lx, ly - 1, 26 * S, st);
      else {
        g.save();
        g.fillStyle = withAlpha(sub.color, 0.7);
        g.beginPath();
        g.ellipse(lx, ly - 1, 12 * S, 3 * S, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      if (sub.burns && heated > 0.6) drawFlame(lx, ly - 4 * S, 70 * S * Math.min(1, (heated - 0.6) / 0.3), flameColor(sub), anim * 11 + 1, 0.95);
      else if (!sub.burns && heated > 0.5 && !sub.liquid && sub.id !== 'wasser') {
        // Glühen
        g.save();
        g.fillStyle = withAlpha('#ff6a1a', 0.35 * heated);
        g.beginPath();
        g.arc(lx, ly - 6 * S, 16 * S, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      if (u >= 1) label(sub.flame[lang()], area.x + area.w / 2, area.y + 14, { color: sub.burns ? t.series[3]! : t.text, weight: 800, size: 13 });
    }

    /* -------------------------------------------------------------- */
    /* Ergebnisse und Kandidaten                                      */
    /* -------------------------------------------------------------- */

    function resultText(sub: Substance, test: TestId): string {
      if (test === 'dichte') {
        const d = measureDensity(sub);
        return `ρ ≈ ${nm(d.rho)} g/cm³`;
      }
      if (test === 'schmelzen') {
        const hr = heatResult(sub);
        return hr.kind === 'mp'
          ? tx(`schmilzt bei ${hr.T} °C`, `melts at ${hr.T} °C`)
          : hr.kind === 'bp'
            ? tx(`siedet bei ${hr.T} °C`, `boils at ${hr.T} °C`)
            : hr.kind === 'range'
              ? tx(`schmilzt bei ${hr.from}–${hr.to} °C`, `melts at ${hr.from}–${hr.to} °C`)
              : hr.kind === 'decomp'
                ? tx(`zersetzt sich ab ${hr.T} °C`, `decomposes from ${hr.T} °C`)
                : tx(`schmilzt nicht bis ${LAB_MAX_T} °C`, `no melting up to ${LAB_MAX_T} °C`);
      }
      if (test === 'leiten') {
        const a = sub.conducts ? tx('leitet', 'conducts') : tx('leitet nicht', 'does not conduct');
        if (sub.solubility !== 'gut') return a;
        return `${a}; ${tx('Lösung', 'solution')}: ${sub.solutionConducts ? tx('leitet', 'conducts') : tx('leitet nicht', 'does not conduct')}`;
      }
      if (test === 'loesen')
        return sub.solubility === 'gut'
          ? tx('löst sich gut', 'dissolves well')
          : sub.solubility === 'mischbar'
            ? tx('mischbar', 'miscible')
            : sub.density < 1
              ? tx('unlöslich, schwimmt', 'insoluble, floats')
              : tx('unlöslich', 'insoluble');
      if (test === 'magnet') return sub.magnetic ? tx('magnetisch', 'magnetic') : tx('nicht magnetisch', 'not magnetic');
      return sub.burns ? tx('brennt', 'burns') : tx('brennt nicht', 'does not burn');
    }

    function drawFindings(r: Rect): void {
      const t = th();
      const sub = sample();
      const w = card(r, t.series[0]!);
      w.line(`${tx('Steckbrief', 'Profile')}: ${sampleName()}`, t.series[0]!, 800, 14);
      if (!p.blind || revealed) w.line(sub.look[lang()], t.muted, 500, 11.5);
      else w.line(tx('Aussehen: ', 'Appearance: ') + sub.look[lang()], t.muted, 500, 11.5);
      w.y += 4;
      const finished = done.filter((x) => x !== running);
      if (!finished.length) w.line(tx('Noch keine Untersuchung.', 'No test yet.'), t.muted, 500, 12);
      for (const test of finished) {
        w.line(`${TEST_NAME[test][lang()]}: ${resultText(sub, test)}`, t.text, 600, 12);
      }
      w.done();
    }

    function drawCandidates(r: Rect): void {
      const g = surface.g;
      const t = th();
      const sub = sample();
      const finished = done.filter((x) => x !== running);
      const left = candidates(sub, finished);
      const w = card(r, t.series[2]!);
      const known = left.length === 1 || revealed || !p.blind;
      w.line(
        left.length === 1
          ? tx(`Gefunden: ${left[0]!.name.de}`, `Found: ${left[0]!.name.en}`)
          : tx(`Passt noch: ${left.length} von ${SUBSTANCES.length}`, `Still fits: ${left.length} of ${SUBSTANCES.length}`),
        t.series[2]!,
        800,
        14,
      );
      w.y += 4;
      // Chips
      const box = w.box;
      const x0 = box.x + 14;
      const maxX = box.x + box.w - 14;
      let x = x0;
      let y = w.y;
      g.font = `600 11.5px ${t.font}`;
      for (const s of SUBSTANCES) {
        const name = s.name[lang()].replace(/ \(.*\)$/, '');
        const tw = g.measureText(name).width + 16;
        if (x + tw > maxX) {
          x = x0;
          y += 24;
        }
        if (y + 20 > box.y + box.h - 4) break;
        const ok = left.includes(s);
        const isIt = known && s.id === sub.id && (revealed || !p.blind || left.length === 1);
        g.fillStyle = isIt ? withAlpha(t.series[2]!, 0.25) : ok ? withAlpha(groupColor(s.group), 0.14) : withAlpha(t.muted, 0.06);
        roundRect(g, x, y, tw, 19, 9);
        g.fill();
        if (isIt) {
          g.strokeStyle = t.series[2]!;
          g.lineWidth = 1.5;
          roundRect(g, x, y, tw, 19, 9);
          g.stroke();
        }
        g.fillStyle = ok ? t.text : withAlpha(t.muted, 0.6);
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillText(name, x + 8, y + 10);
        if (!ok) {
          g.strokeStyle = withAlpha(t.muted, 0.6);
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(x + 6, y + 10);
          g.lineTo(x + tw - 6, y + 10);
          g.stroke();
        }
        x += tw + 6;
      }
      w.y = y + 30;
      if (p.blind && revealed) w.line(`${tx('Auflösung', 'Answer')}: ${sub.name[lang()]}`, t.text, 700, 12);
      else if (left.length === 1 && finished.length) w.line(tx(`Geschafft mit ${finished.length} Untersuchung${finished.length === 1 ? '' : 'en'}.`, `Done with ${finished.length} test${finished.length === 1 ? '' : 's'}.`), t.text, 600, 12);
      else if (finished.length) w.line(tx('Eine Eigenschaft allein reicht meist nicht. Wähle eine weitere Untersuchung.', 'One property alone is usually not enough. Choose another test.'), t.muted, 500, 11.5);
      w.done();
    }

    function labLayout(w: number, h: number): { exp: Rect; find: Rect; cand: Rect } {
      if (w >= 600 && w / h >= 1.1) {
        const cw = Math.max(260, Math.min(300, Math.round(w * 0.34)));
        const eh = Math.round(h * 0.64);
        return { exp: { x: 0, y: 0, w: w - cw, h: eh }, find: { x: 0, y: eh, w: w - cw, h: h - eh }, cand: { x: w - cw, y: 0, w: cw, h } };
      }
      const h1 = Math.round(h * 0.42);
      const h2 = Math.round(h * 0.3);
      return { exp: { x: 0, y: 0, w, h: h1 }, cand: { x: 0, y: h1, w, h: h2 }, find: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
    }

    /* -------------------------------------------------------------- */
    /* Stoffe vergleichen                                             */
    /* -------------------------------------------------------------- */

    function sortKey(s: Substance, prop: Prop): number {
      switch (prop) {
        case 'dichte':
          return -s.density;
        case 'smp':
          return -s.mp;
        case 'leiten':
          return s.conducts ? 0 : s.solutionConducts ? 1 : 2;
        case 'loesen':
          return s.solubility === 'gut' ? 0 : s.solubility === 'mischbar' ? 1 : 2;
        case 'magnet':
          return s.magnetic ? 0 : 1;
        case 'brennen':
          return s.burns ? 0 : 1;
      }
    }

    function drawCompare(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const prop = p.prop as Prop;
      const list = [...SUBSTANCES].sort((a, b) => sortKey(a, prop) - sortKey(b, prop) || a.density - b.density);
      const wide = W >= 600;
      const pad = 12;
      const legendH = wide ? 44 : 64;
      const rowH = Math.max(18, Math.min(30, (H - pad * 2 - 30 - legendH) / list.length));
      const cols: { key: Prop | 'name'; title: string; w: number }[] = wide
        ? [
            { key: 'name', title: tx('Stoff', 'Substance'), w: 0.24 },
            { key: 'dichte', title: tx('Dichte in g/cm³', 'Density in g/cm³'), w: 0.22 },
            { key: 'smp', title: tx('Smp. in °C', 'm.p. in °C'), w: 0.12 },
            { key: 'leiten', title: tx('leitet', 'conducts'), w: 0.12 },
            { key: 'loesen', title: tx('in Wasser', 'in water'), w: 0.12 },
            { key: 'magnet', title: tx('Magnet', 'magnet'), w: 0.09 },
            { key: 'brennen', title: tx('brennt', 'burns'), w: 0.09 },
          ]
        : [
            { key: 'name', title: tx('Stoff', 'Substance'), w: 0.44 },
            { key: prop, title: prop === 'dichte' ? tx('Dichte in g/cm³', 'Density in g/cm³') : prop === 'smp' ? tx('Schmelztemp. in °C', 'Melting point in °C') : TEST_NAME[prop as TestId][lang()], w: 0.56 },
          ];
      const tw = W - 2 * pad;
      let y = pad + 18;
      // Kopf
      let x = pad;
      g.save();
      g.font = `700 11.5px ${t.font}`;
      g.textBaseline = 'alphabetic';
      for (const c of cols) {
        g.fillStyle = c.key === prop ? t.series[0]! : t.muted;
        g.textAlign = 'left';
        g.fillText(c.title, x + 8, y);
        x += c.w * tw;
      }
      y += 8;
      const maxRho = 20;
      list.forEach((s, i) => {
        const ry = y + i * rowH;
        if (i % 2 === 0) {
          g.fillStyle = withAlpha(t.muted, 0.06);
          g.fillRect(pad, ry, tw, rowH);
        }
        g.fillStyle = groupColor(s.group);
        g.fillRect(pad, ry + 2, 4, rowH - 4);
        let cx = pad;
        const mid = ry + rowH / 2;
        for (const c of cols) {
          const cw = c.w * tw;
          g.textAlign = 'left';
          g.textBaseline = 'middle';
          g.font = `${c.key === prop ? 700 : 500} ${Math.min(12.5, rowH * 0.5)}px ${t.font}`;
          g.fillStyle = t.text;
          if (c.key === 'name') g.fillText(s.name[lang()].replace(/ \(.*\)$/, ''), cx + 10, mid);
          else if (c.key === 'dichte') {
            const bw = (cw - 52) * Math.min(1, s.density / maxRho);
            g.fillStyle = withAlpha(t.series[0]!, c.key === prop ? 0.7 : 0.35);
            g.fillRect(cx + 8, mid - rowH * 0.22, Math.max(2, bw), rowH * 0.44);
            g.fillStyle = t.text;
            g.fillText(nm(s.density), cx + 12 + Math.max(2, bw), mid);
            if (s.density < 1) {
              g.strokeStyle = withAlpha(t.series[0]!, 0.6);
              g.setLineDash([3, 3]);
              const x1 = cx + 8 + (cw - 52) / maxRho;
              g.beginPath();
              g.moveTo(x1, ry + 2);
              g.lineTo(x1, ry + rowH - 2);
              g.stroke();
              g.setLineDash([]);
            }
          } else if (c.key === 'smp') {
            const v = s.heat === 'bereich' ? `${s.mp}–${s.mpTo}` : s.id === 'graphit' ? '> 3500' : `${s.mp < 0 ? '−' : ''}${Math.abs(s.mp)}`;
            g.fillText(v + (s.heat === 'zersetzt' ? ' z' : ''), cx + 8, mid);
          } else {
            const yes =
              c.key === 'leiten'
                ? s.conducts
                : c.key === 'loesen'
                  ? s.solubility !== 'nicht'
                  : c.key === 'magnet'
                    ? s.magnetic
                    : s.burns;
            const extra = c.key === 'leiten' && !s.conducts && s.solutionConducts ? tx(' (gelöst)', ' (dissolved)') : '';
            g.fillStyle = yes || extra ? t.series[2]! : withAlpha(t.muted, 0.7);
            g.fillText((yes ? tx('ja', 'yes') : extra ? tx('gelöst', 'dissolved') : '–') + (wide ? '' : extra && !yes ? '' : ''), cx + 8, mid);
          }
          cx += cw;
        }
      });
      // Legende
      const ly = y + list.length * rowH + 16;
      let lx = pad;
      g.font = `600 11px ${t.font}`;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      for (const gr of ['metall', 'salz', 'molekular', 'sonstige'] as Group[]) {
        const name = GROUP_NAME[gr][lang()];
        const wTxt = g.measureText(name).width;
        if (lx + wTxt + 24 > W - pad) {
          lx = pad;
        }
        g.fillStyle = groupColor(gr);
        g.fillRect(lx, ly - 5, 10, 10);
        g.fillStyle = t.text;
        g.fillText(name, lx + 14, ly);
        lx += wTxt + 30;
      }
      g.restore();
      const note =
        prop === 'dichte'
          ? tx('Gestrichelt: 1 g/cm³ (Wasser). Was leichter ist, schwimmt.', 'Dashed: 1 g/cm³ (water). Anything lighter floats.')
          : prop === 'smp'
            ? tx('z = zersetzt sich vorher. Kerzenwachs und Polyethylen sind Gemische: Schmelzbereich.', 'z = decomposes first. Candle wax and polyethylene are mixtures: melting range.')
            : prop === 'leiten'
              ? tx('Alle Metalle leiten – und Graphit. Kochsalz leitet nur gelöst.', 'All metals conduct – and graphite. Salt conducts only when dissolved.')
              : prop === 'loesen'
                ? tx('Metalle lösen sich nicht in Wasser.', 'Metals do not dissolve in water.')
                : prop === 'magnet'
                  ? tx('Nur Eisen (auch Nickel, Cobalt) ist magnetisch – nicht alle Metalle.', 'Only iron (also nickel, cobalt) is magnetic – not all metals.')
                  : tx('Brennbar sind hier Stoffe mit Kohlenstoff (außer Graphit) und Schwefel.', 'Here the flammable substances contain carbon (except graphite) or sulfur.');
      g.save();
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      wrapText(note, pad, ly + 12, W - 2 * pad, 14);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    let task: PropTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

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
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      if (mode() !== 'labor') {
        ctx.readout('left', null);
        ctx.readout('done', null);
        return;
      }
      const finished = done.filter((x) => x !== running);
      ctx.readout('left', String(candidates(sample(), finished).length));
      ctx.readout('done', String(finished.length));
    }

    function startTest(): void {
      const test = p.test as TestId;
      if (!done.includes(test)) done.push(test);
      running = test;
      tRun = 0;
      if (prefersReducedMotion()) {
        tRun = duration(test);
        running = null;
      } else ctx.clock.play();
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
        if (fresh || changed.has('probe') || changed.has('nr') || changed.has('blind')) resetLab();
        if (changed.has('test') && running && running !== p.test) running = null;
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'labor' ? 'canvasLab' : m === 'vergleich' ? 'canvasCmp' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'run') startTest();
        else if (id === 'reveal') revealed = true;
        else if (id === 'clear') resetLab();
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'labor' || !running) {
          ctx.clock.pause();
          return;
        }
        // Erhitzen im Zeitraffer (Kurve zeigt die echte Zeitachse)
        tRun += Math.min(dt, 0.05) * (running === 'schmelzen' ? 3 : 1);
        if (tRun >= duration(running)) {
          running = null;
          updateReadouts();
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'vergleich') return drawCompare(W, H);
        const lo = labLayout(W, H);
        drawExperiment(lo.exp);
        drawFindings(lo.find);
        drawCandidates(lo.cand);
      },
      destroy: () => surface.destroy(),
    };
  },
});
