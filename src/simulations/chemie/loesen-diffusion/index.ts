import { defineSimulation, drawCard, offscreenCanvas, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawCrystalSolid, drawSphere, drawVessel, drawWaterMolecule, glassColors, readAtomColors, roundProfile, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import {
  BOX_H,
  BOX_W,
  checkTask,
  dissolve,
  KIND_AIR,
  KIND_DYE,
  KIND_SOLUTE,
  makeDiffusion,
  makeDissolve,
  makeTask,
  saturationTemperature,
  solubility,
  soluteById,
  SOLUTES,
  type Grain,
  type Medium,
  type Mixer,
  type SolveTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'loesen' | 'diffusion' | 'loeslichkeit' | 'ueben';

/** Stofffarben der Teilchen (feste Stofffarben, keine Themefarben) */
const COL_WATER = '#7db8ea';
const COL_SUGAR = '#e3a33b';
const COL_BROMINE = '#a5401d';
const COL_INK = '#7a3fb8';
const COL_AIR = '#b9c3cd';

/** Trennwand öffnet sich nach dieser Modellzeit (s) */
const OPEN_AFTER = 1;
/** Messpunkte im Diagramm alle … s */
const SAMPLE = 0.25;

interface Curve {
  pts: { t: number; v: number }[];
  label: string;
}

/**
 * Lösen und Diffusion: Zucker löst sich im Teilchenmodell, Diffusion in Vakuum, Luft und
 * Wasser, Löslichkeit und Sättigung, Aufgaben.
 */
export default defineSimulation({
  id: 'loesen-diffusion',
  animated: true,
  animatedIf: (v) => v.mode === 'loesen' || v.mode === 'diffusion',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: {
    powder: 'zuckerpulver.webp',
    cube: 'zuckerwuerfel.webp',
    rod: 'glasstab.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'loesen', label: L('Zucker lösen', 'Dissolve sugar') },
        { value: 'diffusion', label: L('Diffusion', 'Diffusion') },
        { value: 'loeslichkeit', label: L('Löslichkeit', 'Solubility') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'loesen',
    },
    {
      key: 'korn',
      type: 'choice',
      label: L('Zucker', 'Sugar'),
      options: [
        { value: 'stueck', label: L('ein Stück', 'one lump') },
        { value: 'pulver', label: L('Pulver (gleiche Menge)', 'powder (same amount)') },
      ],
      default: 'stueck',
      visibleIf: (v) => v.mode === 'loesen',
    },
    { key: 'ruehr', type: 'boolean', label: L('Umrühren', 'Stir'), default: false, visibleIf: (v) => v.mode === 'loesen' },
    {
      key: 'med',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'vakuum', label: L('Bromdampf ins Vakuum', 'Bromine vapour into a vacuum') },
        { value: 'gas', label: L('Bromdampf in Luft', 'Bromine vapour into air') },
        { value: 'fluessig', label: L('Farbstoff in Wasser', 'Dye into water') },
      ],
      default: 'gas',
      visibleIf: (v) => v.mode === 'diffusion',
    },
    {
      key: 'st',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: SOLUTES.filter((s) => s.id !== 'caoh2').map((s) => ({ value: s.id, label: L(`${s.name.de} ${s.formula}`, `${s.name.en} ${s.formula}`) })),
      default: 'kochsalz',
      visibleIf: (v) => v.mode === 'loeslichkeit',
    },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 100, step: 1, default: 20, unit: '°C', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'm', type: 'number', label: L('Stoff in 100 g Wasser', 'Substance in 100 g of water'), min: 0, max: 500, step: 1, default: 50, unit: 'g', visibleIf: (v) => v.mode === 'loeslichkeit' },
    { key: 'fast', type: 'boolean', label: L('Zeitraffer (4-fach)', 'Time-lapse (4×)'), default: false, visibleIf: (v) => v.mode === 'loesen' || v.mode === 'diffusion' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'restart', label: L('Neu starten', 'Restart'), primary: true, visibleIf: (v) => v.mode === 'loesen' || v.mode === 'diffusion' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'loesen'
      ? L(
          'Ändere Temperatur, Körnung und Rühren und tippe auf „Neu starten“. Die graue Kurve zeigt den letzten Versuch zum Vergleich.',
          'Change the temperature, grain size and stirring and tap “Restart”. The grey curve shows the previous run for comparison.',
        )
      : v.mode === 'diffusion'
        ? L(
            'Nach einer Sekunde wird die Trennwand entfernt. Niemand rührt – trotzdem mischen sich die Stoffe. Vergleiche Vakuum, Luft und Wasser.',
            'After one second the divider is removed. Nobody stirs – yet the substances mix. Compare vacuum, air and water.',
          )
        : v.mode === 'loeslichkeit'
          ? L(
              'Gib mehr Stoff dazu oder ändere die Temperatur. Liegt der Punkt über der Kurve, bleibt ein Bodensatz.',
              'Add more substance or change the temperature. If the point lies above the curve, some stays at the bottom.',
            )
          : L('Wähle die Nummer der richtigen Antwort oder rechne und gib die Zahl ein.', 'Choose the number of the right answer or work it out and enter the number.'),
  readouts: [
    { key: 'dis', label: L('Gelöst', 'Dissolved') },
    { key: 'mix', label: L('Anteil in der oberen Hälfte', 'Share in the upper half') },
    { key: 'time', label: L('Zeit (Modell)', 'Time (model)') },
    { key: 'res', label: L('Bodensatz', 'Undissolved') },
    { key: 'mass', label: L('Masse der Lösung', 'Mass of the solution') },
    { key: 'w', label: L('Massenanteil', 'Mass fraction') },
  ],
  presets: [
    { id: 'cold', label: L('Zucker in kaltem Wasser', 'Sugar in cold water'), values: { mode: 'loesen', T: 10, korn: 'stueck', ruehr: false } },
    { id: 'hot', label: L('Zucker in heißem Wasser', 'Sugar in hot water'), values: { mode: 'loesen', T: 80, korn: 'stueck', ruehr: false } },
    { id: 'powder', label: L('Zucker als Pulver', 'Sugar as powder'), values: { mode: 'loesen', T: 20, korn: 'pulver', ruehr: false } },
    { id: 'stir', label: L('Zucker mit Umrühren', 'Sugar with stirring'), values: { mode: 'loesen', T: 20, korn: 'stueck', ruehr: true } },
    { id: 'vac', label: L('Bromdampf ins Vakuum', 'Bromine vapour into a vacuum'), values: { mode: 'diffusion', med: 'vakuum', T: 20 } },
    { id: 'air', label: L('Bromdampf in Luft', 'Bromine vapour into air'), values: { mode: 'diffusion', med: 'gas', T: 20 } },
    { id: 'ink', label: L('Farbstoff in Wasser (Zeitraffer)', 'Dye into water (time-lapse)'), values: { mode: 'diffusion', med: 'fluessig', T: 20, fast: true } },
    { id: 'salt', label: L('50 g Kochsalz in 100 g Wasser', '50 g of salt in 100 g of water'), values: { mode: 'loeslichkeit', st: 'kochsalz', T: 20, m: 50 } },
    { id: 'kno3', label: L('Kaliumnitrat abkühlen', 'Cool potassium nitrate'), values: { mode: 'loeslichkeit', st: 'kno3', T: 60, m: 100 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Lösen und Diffusion',
      canvasSolve: 'Becherglas mit Zucker und Teilchenbild: Wasserteilchen lösen Zuckerteilchen aus dem Kristall; Diagramm des gelösten Anteils',
      canvasDiff: 'Zwei Gefäße übereinander und Teilchenbild: Teilchen mischen sich nach dem Entfernen der Trennwand; Diagramm der Durchmischung',
      canvasSol: 'Löslichkeitskurven in Gramm je 100 Gramm Wasser und Becherglas mit gelöstem Stoff und Bodensatz',
      canvasQuiz: 'Übungsaufgabe zu Lösen und Diffusion',
    },
    en: {
      canvas: 'Dissolving and diffusion',
      canvasSolve: 'Beaker with sugar and particle picture: water particles knock sugar particles out of the crystal; graph of the dissolved fraction',
      canvasDiff: 'Two vessels on top of each other and particle picture: particles mix after the divider is removed; graph of the mixing',
      canvasSol: 'Solubility curves in grams per 100 grams of water and beaker with dissolved substance and undissolved solid',
      canvasQuiz: 'Practice task on dissolving and diffusion',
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
    const n1 = (x: number, d = 1) => ctx.fmt.num(x, d);

    /* -------------------------------------------------------------- */
    /* Teilchen und Messreihen                                        */
    /* -------------------------------------------------------------- */

    let solveBox: Mixer = makeDissolve(p.korn as Grain, p.T);
    let diffBox: Mixer = makeDiffusion(p.med as Medium, p.T);
    let solveCurve: Curve = { pts: [{ t: 0, v: 0 }], label: '' };
    let diffCurve: Curve = { pts: [{ t: 0, v: 0 }], label: '' };
    let solveGhost: Curve | null = null;
    let diffGhost: Curve | null = null;
    let trail: { x: number; y: number }[] = [];
    let tracked = 0;
    let wallFade = 0;
    let anim = 0;

    const solveLabel = () =>
      `${n1(p.T, 0)} °C, ${p.korn === 'pulver' ? tx('Pulver', 'powder') : tx('Stück', 'lump')}${p.ruehr ? tx(', gerührt', ', stirred') : ''}`;
    const diffLabel = () =>
      p.med === 'vakuum' ? tx('Vakuum', 'vacuum') : p.med === 'gas' ? tx('Luft', 'air') : tx('Wasser', 'water');

    function resetSolve(keepGhost: boolean): void {
      if (keepGhost && solveCurve.pts.length > 8) solveGhost = solveCurve;
      solveBox = makeDissolve(p.korn as Grain, p.T);
      solveBox.stir = p.ruehr ? 1 : 0;
      solveCurve = { pts: [{ t: 0, v: 0 }], label: solveLabel() };
    }
    function resetDiff(keepGhost: boolean): void {
      if (keepGhost && diffCurve.pts.length > 8) diffGhost = diffCurve;
      diffBox = makeDiffusion(p.med as Medium, p.T);
      diffCurve = { pts: [{ t: 0, v: 0 }], label: diffLabel() };
      tracked = diffBox.bodies.findIndex((b) => b.kind === KIND_DYE && b.x > BOX_W * 0.35);
      if (tracked < 0) tracked = 0;
      trail = [];
      wallFade = 0;
    }
    resetSolve(false);
    resetDiff(false);

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    const sprites = new Map<string, HTMLCanvasElement>();
    function sprite(color: string, r: number): HTMLCanvasElement {
      const dark = th().dark;
      const k = `${color}|${r.toFixed(1)}|${dark ? 1 : 0}`;
      let s = sprites.get(k);
      if (!s) {
        if (sprites.size > 40) sprites.clear();
        const size = 2 * r + 2;
        const { canvas, g } = offscreenCanvas(size, size, 2);
        drawSphere(g, size / 2, size / 2, r, color, { dark });
        sprites.set(k, canvas);
        s = canvas;
      }
      return s;
    }
    function dot(x: number, y: number, r: number, color: string): void {
      const s = sprite(color, r);
      surface.g.drawImage(s, x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2);
    }

    // Wasserteilchen als H2O-Moleküle (Stil „Glossy 3D“); Atomfarben je Theme einmal lesen
    let atomColors: AtomColors | null = null;
    let atomColorsDark: boolean | null = null;
    function waterDot(x: number, y: number, r: number, i: number): void {
      const t = th();
      if (!atomColors || atomColorsDark !== t.dark) {
        atomColors = readAtomColors(surface.canvas);
        atomColorsDark = t.dark;
      }
      // feste, je Teilchen verschiedene Ausrichtung (die Rechnung kennt keine Drehung)
      drawWaterMolecule(surface.g, { x, y, radius: r * 0.74, angle: i * 2.399, colors: atomColors, theme: t });
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      // Zahl und Einheit („200 °C“) nicht trennen
      const glued = t.replace(/(\d) (°C|°dH|K|g|mg|kg|mL|L|mol|mmol|kJ|%|cm|mm|nm|s|h|bar|hPa|g\/mL|g\/cm³)(?=[\s,.;:)!?]|$)/g, '$1\u00a0$2');
      for (const para of glued.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line.replace(/\u00a0/g, ' '), x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) g.fillText(line.replace(/\u00a0/g, ' '), x, y);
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
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        line(t: string, color = th().text, weight = 500, size = 12): boolean {
          if (y + size > bottom) return false;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          // Passt der Absatz nicht ganz: erst enger setzen, dann Sätze von hinten weglassen statt mitten im Satz abzubrechen
          const rows = (s: string) => {
            let n = 0;
            let line = '';
            for (const word of s.replace(/(\d) (°C|°dH|K|g|mg|kg|mL|L|mol|mmol|kJ|%|cm|mm|nm|s|h|bar|hPa)(?=[\s,.;:)!?]|$)/g, '$1\u00a0$2').split(' ')) {
              const next = line ? `${line} ${word}` : word;
              if (g.measureText(next).width > maxW && line) {
                n++;
                line = word;
              } else line = next;
            }
            return n + 1;
          };
          let lh = size * 1.35;
          const fs = Math.max(11, size);
          if (y + (rows(t) - 1) * lh + fs > bottom) lh = fs * 1.2;
          const sentences = t.replace(/([.!?]) /g, '$1\u0001').split('\u0001');
          let text = t;
          while (y + (rows(text) - 1) * lh + fs > bottom && sentences.length > 1) {
            sentences.pop();
            text = sentences.join(' ');
          }
          if (y + (rows(text) - 1) * lh + fs > bottom) return false;
          y = wrapText(text, x, y, maxW, lh);
          return true;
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

    /** Beschriftung auf deckender Plakette (mittig um x, y). */
    function plaque(t: string, x: number, y: number, color: string, size = 11): void {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(t).width + 10;
      g.fillStyle = withAlpha(th().bg, 0.94);
      roundRect(g, x - w / 2, y - size / 2 - 4, w, size + 8, 6);
      g.fill();
      g.fillStyle = color;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y + 0.5);
      g.restore();
    }

    /** Diagramm 0 … yMax über der Zeit; Kurven mit Beschriftung. */
    function drawTimePlot(r: Rect, curves: { c: Curve; color: string; ghost?: boolean }[], yLabel: string, previewTo: number, ref?: { v: number; text: string }): void {
      const g = surface.g;
      const t = th();
      const pl = 40;
      const pr = 12;
      const pt = 26;
      const pb = 30;
      const x0 = r.x + pl;
      const y0 = r.y + r.h - pb;
      const w = r.w - pl - pr;
      const h = r.h - pt - pb;
      if (w < 60 || h < 40) return;
      const tEnd = Math.max(...curves.map((k) => k.c.pts[k.c.pts.length - 1]!.t), 1);
      let tMax = 30;
      while (tMax < tEnd) tMax *= 2;
      const X = (s: number) => x0 + (s / tMax) * w;
      const Y = (v: number) => y0 - (v / 100) * h;
      g.save();
      label(yLabel, r.x + 8, r.y + 15, { align: 'left', color: t.text, weight: 700, size: 12 });
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.font = `500 10.5px ${t.font}`;
      g.fillStyle = t.muted;
      for (const v of [0, 25, 50, 75, 100]) {
        g.beginPath();
        g.moveTo(x0, Y(v));
        g.lineTo(x0 + w, Y(v));
        g.stroke();
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(`${v} %`, x0 - 5, Y(v));
      }
      const step = tMax / (w > 260 ? 6 : 3);
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let s = 0; s <= tMax + 1e-9; s += step) g.fillText(n1(s, 0), X(s), y0 + 4);
      g.textAlign = 'right';
      g.fillText(tx('Zeit in s', 'time in s'), x0 + w, y0 + 16);
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x0, Y(100));
      g.lineTo(x0, y0);
      g.lineTo(x0 + w, y0);
      g.stroke();
      if (ref) {
        g.setLineDash([5, 4]);
        g.strokeStyle = withAlpha(t.text, 0.45);
        g.beginPath();
        g.moveTo(x0, Y(ref.v));
        g.lineTo(x0 + w, Y(ref.v));
        g.stroke();
        g.setLineDash([]);
        label(ref.text, x0 + w - 4, Y(ref.v) - 5, { align: 'right', size: 10.5 });
      }
      // Am Anfang: blasse, rein schematische Kurve (keine Messwerte), damit die Achsen nicht leer stehen
      const only = curves.length === 1 ? curves[0]!.c : null;
      const last = only?.pts[only.pts.length - 1];
      if (only && last && last.t < 2) {
        const f = (s: number) => previewTo * 0.92 * (1 - Math.exp(-s / (tMax * 0.24)));
        g.strokeStyle = withAlpha(curves[0]!.color, t.dark ? 0.65 : 0.42);
        g.lineWidth = 2;
        g.setLineDash([3, 5]);
        g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const s = (i / 40) * tMax;
          if (i) g.lineTo(X(s), Y(f(s)));
          else g.moveTo(X(s), Y(f(s)));
        }
        g.stroke();
        g.setLineDash([]);
        plaque(tx('Vorschau', 'preview'), X(tMax * 0.55), Y(f(tMax * 0.55)) + 13, t.muted, 11);
      }
      for (const k of curves) {
        const pts = k.c.pts;
        if (pts.length < 2) continue;
        g.strokeStyle = k.ghost ? withAlpha(t.muted, 0.7) : k.color;
        g.lineWidth = k.ghost ? 2 : 2.6;
        if (k.ghost) g.setLineDash([6, 4]);
        g.beginPath();
        pts.forEach((q, i) => (i ? g.lineTo(X(Math.min(q.t, tMax)), Y(q.v)) : g.moveTo(X(q.t), Y(q.v))));
        g.stroke();
        g.setLineDash([]);
      }
      // Beschriftung der Kurven oben links im Diagramm
      let ly = r.y + 30;
      for (const k of curves) {
        if (k.c.pts.length < 2 || !k.c.label) continue;
        g.fillStyle = k.ghost ? withAlpha(t.muted, 0.8) : k.color;
        g.fillRect(x0 + 8, ly - 1, 14, 3);
        label(`${k.ghost ? tx('vorher: ', 'before: ') : ''}${k.c.label}`, x0 + 27, ly + 4, { align: 'left', size: 10.5, color: k.ghost ? t.muted : t.text });
        ly += 15;
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Aufteilung                                                     */
    /* -------------------------------------------------------------- */

    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;

    function animLayout(w: number, h: number, labFrac: number): { lab: Rect; box: Rect; plot: Rect; card: Rect } {
      if (wideOf(w, h)) {
        const cw = Math.max(250, Math.min(290, Math.round(w * 0.33)));
        const top = Math.round(h * 0.62);
        const lw = Math.round((w - cw) * labFrac);
        return {
          lab: { x: 0, y: 0, w: lw, h: top },
          box: { x: lw, y: 0, w: w - cw - lw, h: top },
          plot: { x: 0, y: top, w: w - cw, h: h - top },
          card: { x: w - cw, y: 0, w: cw, h },
        };
      }
      const h1 = Math.round(h * 0.36);
      const h2 = Math.round(h * 0.22);
      const lw = Math.round(w * labFrac);
      return {
        lab: { x: 0, y: 0, w: lw, h: h1 },
        box: { x: lw, y: 0, w: w - lw, h: h1 },
        plot: { x: 0, y: h1, w, h: h2 },
        card: { x: 0, y: h1 + h2, w, h: h - h1 - h2 },
      };
    }

    /** Rahmen um einen Teilchenausschnitt (Lupe) */
    function frame(x: number, y: number, w: number, h: number, accent: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.series[5] ?? t.muted, t.dark ? 0.1 : 0.05);
      roundRect(g, x - 5, y - 5, w + 10, h + 10, 9);
      g.fill();
      g.strokeStyle = withAlpha(accent, 0.8);
      g.lineWidth = 2;
      roundRect(g, x - 5, y - 5, w + 10, h + 10, 9);
      g.stroke();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Zucker lösen                                                   */
    /* -------------------------------------------------------------- */

    function drawSolve(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const lo = animLayout(W, H, wideOf(W, H) ? 0.3 : 0.34);
      const free = solveBox.freeFraction(KIND_SOLUTE);
      const accent = t.series[1]!;

      // Stoff-Ebene: Becherglas mit Zucker
      const lab = lo.lab;
      const bh = Math.min(lab.h - 54, (lab.w - 20) / 0.78);
      const bx = lab.x + lab.w / 2;
      const by = lab.y + 24 + bh;
      label(tx('Im Glas', 'In the glass'), bx, lab.y + 16, { color: t.text, weight: 700, size: 12 });
      const bw = bh * 0.78;
      drawBeaker(g, { x: bx, y: by, h: bh, theme: t, level: 0.85, liquid: withAlpha(COL_WATER, t.dark ? 0.3 : 0.28), marks: false });
      const left = 1 - free;
      const powder = ctx.images.get('powder');
      let lensX = bx;
      let lensY = by - 10;
      if (left > 0.002) {
        if (p.korn === 'stueck') {
          const s0 = bw * 0.34;
          const s = s0 * Math.sqrt(left);
          lensY = by - 4 - s / 2;
          // Zuckerwürfel im Stil „Glossy 3D“ (statt Foto/flachem Quadrat)
          const sz = s * 0.95;
          drawCrystalSolid(g, { kind: 'sugar', x: bx, y: by - 3 - sz * 0.46, size: sz, theme: t, yaw: 0.5, pitch: 0.38, shadow: false, dpr: 2 });
        } else {
          const pw = bw * 0.72 * Math.sqrt(left);
          const ph = pw * 0.32;
          lensY = by - 3 - ph * 0.4;
          if (powder) g.drawImage(powder, bx - pw / 2, by - 3 - ph, pw, ph);
          else {
            g.save();
            g.fillStyle = t.dark ? '#e9e4da' : '#fbf8f2';
            g.strokeStyle = withAlpha(t.text, 0.3);
            g.beginPath();
            g.moveTo(bx - pw / 2, by - 3);
            g.quadraticCurveTo(bx, by - 3 - ph * 2, bx + pw / 2, by - 3);
            g.closePath();
            g.fill();
            g.stroke();
            g.restore();
          }
        }
      }
      // Glasstab beim Rühren
      if (p.ruehr) {
        const rod = ctx.images.get('rod');
        const ang = prefersReducedMotion() ? 0 : Math.sin(anim * 3) * 0.18;
        const len = bh * 1.15;
        g.save();
        g.translate(bx + Math.sin(anim * 3) * bw * 0.18, by - bh * 0.08);
        g.rotate(0.22 + ang);
        if (rod) g.drawImage(rod, -len * 0.05, -len, len * 0.1, len);
        else {
          g.strokeStyle = withAlpha(t.text, 0.45);
          g.lineWidth = Math.max(3, bh * 0.035);
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -len);
          g.stroke();
        }
        g.restore();
      }
      label(`${n1(p.T, 0)} °C`, bx, by + 18, { color: t.text, size: 12 });

      // Teilchen-Ebene
      const bxr = lo.box;
      const s = Math.min((bxr.w - 30) / BOX_W, (bxr.h - 44) / BOX_H);
      const ox = bxr.x + (bxr.w - BOX_W * s) / 2;
      const oy = bxr.y + 26;
      label(tx('Teilchenbild (vergrößert)', 'Particle picture (magnified)'), bxr.x + bxr.w / 2, bxr.y + 16, { color: t.text, weight: 700, size: 12 });
      // Lupe: Linien vom Zucker im Glas zum Teilchenbild
      if (left > 0.002) {
        g.save();
        g.strokeStyle = withAlpha(accent, 0.5);
        g.setLineDash([4, 4]);
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(lensX + 6, lensY);
        g.lineTo(ox - 5, oy - 5);
        g.moveTo(lensX + 6, lensY);
        g.lineTo(ox - 5, oy + BOX_H * s + 5);
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        g.arc(lensX, lensY, 7, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      frame(ox, oy, BOX_W * s, BOX_H * s, accent);
      g.save();
      g.beginPath();
      g.rect(ox - 2, oy - 2, BOX_W * s + 4, BOX_H * s + 4);
      g.clip();
      solveBox.bodies.forEach((b, i) => {
        if (b.kind === KIND_SOLUTE) dot(ox + b.x * s, oy + b.y * s, b.r * s, COL_SUGAR);
        else waterDot(ox + b.x * s, oy + b.y * s, b.r * s, i);
      });
      g.restore();
      // Legende
      const ly = oy + BOX_H * s + 18;
      waterDot(ox + 8, ly - 4, 6, 3);
      label(tx('Wasserteilchen', 'water particles'), ox + 18, ly, { align: 'left', size: 11 });
      g.font = `600 11px ${t.font}`;
      const lx2 = ox + 18 + g.measureText(tx('Wasserteilchen', 'water particles')).width + 16;
      dot(lx2, ly - 4, 6, COL_SUGAR);
      label(tx('Zuckerteilchen', 'sugar particles'), lx2 + 10, ly, { align: 'left', size: 11 });

      // Diagramm
      const curves = [{ c: solveCurve, color: accent }];
      if (solveGhost) curves.unshift({ c: solveGhost, color: accent, ghost: true } as { c: Curve; color: string; ghost?: boolean });
      drawTimePlot(lo.plot, curves, tx('Gelöster Anteil', 'Dissolved fraction'), 100);

      // Karte
      const w = card(lo.card, accent);
      w.line(tx('Zucker löst sich in Wasser', 'Sugar dissolves in water'), accent, 800, 14);
      w.line(`${tx('Gelöst', 'Dissolved')}: ${n1(free * 100, 0)} %`, t.text, 700, 13);
      w.y += 4;
      if (free < 0.999) {
        w.line(
          tx(
            'Wasserteilchen stoßen ständig gegen den Kristall. Trifft eines ein Zuckerteilchen am Rand, kann es dieses herauslösen. Es wandert dann zwischen die Wasserteilchen.',
            'Water particles keep hitting the crystal. When one hits a sugar particle at the edge, it can knock it loose. It then moves in between the water particles.',
          ),
          t.text,
          500,
          12,
        );
      } else {
        w.line(
          tx(
            'Alles gelöst. Der Zucker ist nicht verschwunden: Seine Teilchen sind zwischen den Wasserteilchen verteilt. Die Lösung schmeckt süß und ist schwerer als das Wasser allein.',
            'Everything has dissolved. The sugar has not vanished: its particles are spread between the water particles. The solution tastes sweet and weighs more than the water alone.',
          ),
          t.text,
          500,
          12,
        );
      }
      w.y += 4;
      w.line(tx('Schneller geht es,', 'It goes faster'), t.text, 700, 12);
      w.line(tx('• wenn das Wasser wärmer ist (Teilchen schneller),', '• when the water is warmer (faster particles),'), p.T >= 50 ? accent : t.muted, 500, 11.5);
      w.line(tx('• bei Pulver (mehr Oberfläche),', '• with powder (more surface),'), p.korn === 'pulver' ? accent : t.muted, 500, 11.5);
      w.line(tx('• beim Rühren (gelöster Zucker wird weggetragen).', '• with stirring (dissolved sugar is carried away).'), p.ruehr ? accent : t.muted, 500, 11.5);
      w.y += 4;
      w.line(tx('Lösen ist kein Schmelzen: Zucker schmilzt erst bei etwa 186 °C.', 'Dissolving is not melting: sugar only melts at about 186 °C.'), t.series[4]!, 600, 11.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Diffusion                                                      */
    /* -------------------------------------------------------------- */

    function dyeColor(): string {
      return p.med === 'fluessig' ? COL_INK : COL_BROMINE;
    }

    function drawDiff(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const lo = animLayout(W, H, wideOf(W, H) ? 0.36 : 0.36);
      const dc = dyeColor();
      const accent = t.series[4]!;
      const open = diffBox.barrier === null;

      // Stoff-Ebene: zwei Gefäße übereinander, Farbe aus der Verteilung der Teilchen
      const lab = lo.lab;
      const cw = Math.min(lab.w * 0.5, 84);
      const ch = Math.min(lab.h - 60, cw * 4.2);
      const cx = lab.x + lab.w / 2;
      const cyTop = lab.y + 26 + (lab.h - 60 - ch) / 2;
      label(tx('Im Gefäß', 'In the vessel'), cx, lab.y + 16, { color: t.text, weight: 700, size: 12 });
      const bins = 24;
      const counts = new Array<number>(bins).fill(0);
      let dyeN = 0;
      for (const b of diffBox.bodies)
        if (b.kind === KIND_DYE) {
          dyeN++;
          counts[Math.min(bins - 1, Math.max(0, Math.floor((b.x / BOX_W) * bins)))]! += 1;
        }
      const full = dyeN / (bins / 2);
      // geglättet, damit keine Streifen entstehen
      const smooth = counts.map((_, i) => {
        let s = 0;
        let n = 0;
        for (let k = -2; k <= 2; k++) {
          const c = counts[i + k];
          // bei geschlossener Trennwand nicht über die Mitte hinweg glätten
          if (c === undefined || (!open && i + k < bins / 2 !== i < bins / 2)) continue;
          s += c;
          n++;
        }
        return s / n;
      });
      const liquid = p.med === 'fluessig';
      const midY = cyTop + ch / 2;
      // Zwei Glaszylinder, Öffnung an Öffnung (der obere steht kopfüber)
      const profile = roundProfile([[0, 0], [cw / 2, 0], [cw / 2, ch / 2]], Math.min(12, cw * 0.18));
      g.save();
      g.fillStyle = withAlpha('#000000', t.dark ? 0.4 : 0.13);
      g.beginPath();
      g.ellipse(cx, cyTop + ch + 3, cw * 0.66, 4.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawVessel(g, profile, { x: cx, y: cyTop + ch, theme: t, shadow: false, rim: false });
      g.save();
      g.translate(0, 2 * cyTop);
      g.scale(1, -1);
      drawVessel(g, profile, { x: cx, y: cyTop + ch, theme: t, shadow: false, rim: false });
      g.restore();
      // Inhalt, mit abgerundeten Böden
      const rad = Math.min(11, cw * 0.17);
      g.save();
      roundRect(g, cx - cw / 2 + 1, cyTop + 1, cw - 2, ch - 2, rad);
      g.clip();
      for (let i = 0; i < bins; i++) {
        // i = 0 ist unten (links im Modell)
        const a = Math.min(1, smooth[i]! / Math.max(1, full));
        const y1 = cyTop + ch - ((i + 1) / bins) * ch;
        if (liquid) {
          g.fillStyle = withAlpha(COL_WATER, t.dark ? 0.22 : 0.2);
          g.fillRect(cx - cw / 2, y1, cw, ch / bins + 0.5);
        }
        g.fillStyle = withAlpha(dc, 0.85 * a);
        g.fillRect(cx - cw / 2, y1, cw, ch / bins + 0.5);
      }
      // Rundung des Zylinders: Ränder dunkler, Glanzstreifen links
      const shade = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      shade.addColorStop(0, withAlpha('#000000', 0.22));
      shade.addColorStop(0.2, withAlpha('#ffffff', 0.04));
      shade.addColorStop(0.3, withAlpha('#ffffff', t.dark ? 0.2 : 0.4));
      shade.addColorStop(0.42, withAlpha('#ffffff', 0));
      shade.addColorStop(0.72, withAlpha('#000000', 0));
      shade.addColorStop(1, withAlpha('#000000', 0.26));
      g.fillStyle = shade;
      g.fillRect(cx - cw / 2, cyTop, cw, ch);
      g.restore();
      // Glaskanten
      g.save();
      g.strokeStyle = glassColors(t).edge;
      g.lineWidth = 1.8;
      roundRect(g, cx - cw / 2, cyTop, cw, ch, rad + 1);
      g.stroke();
      // Glasplatte bzw. Trennwand in der Mitte
      if (!open || wallFade < 1) {
        g.globalAlpha = open ? 1 - wallFade : 1;
        const px = cx - cw / 2 - 10 - (open ? wallFade * cw * 1.4 : 0);
        g.fillStyle = withAlpha(t.text, 0.55);
        roundRect(g, px, midY - 3, cw + 20, 6, 2);
        g.fill();
        g.fillStyle = withAlpha('#ffffff', 0.45);
        g.fillRect(px + 2, midY - 2, cw + 16, 1.5);
        g.globalAlpha = 1;
      }
      g.restore();
      plaque(p.med === 'vakuum' ? tx('Vakuum', 'vacuum') : p.med === 'gas' ? tx('Luft', 'air') : tx('Wasser', 'water'), cx, cyTop + 17, t.text);
      // Name passt nicht ins schmale Gefäß: kurz „Brom“
      const gasName = liquid ? tx('Farbstoff', 'dye') : tx('Bromdampf', 'bromine vapour');
      g.save();
      g.font = `700 11px ${t.font}`;
      const gasFits = g.measureText(gasName).width + 10 <= cw - 4;
      g.restore();
      plaque(gasFits || liquid ? gasName : tx('Brom', 'bromine'), cx, cyTop + ch - 14, t.text);
      label(open ? tx('Trennwand entfernt', 'divider removed') : tx('Trennwand', 'divider'), cx, cyTop + ch + 18, { size: 11 });

      // Teilchen-Ebene (gedreht: Modell-x nach oben)
      const bxr = lo.box;
      const s = Math.min((bxr.w - 30) / BOX_H, (bxr.h - 48) / BOX_W);
      const bw = BOX_H * s;
      const bh = BOX_W * s;
      const ox = bxr.x + (bxr.w - bw) / 2;
      const oy = bxr.y + 26;
      label(tx('Teilchenbild', 'Particle picture'), bxr.x + bxr.w / 2, bxr.y + 16, { color: t.text, weight: 700, size: 12 });
      frame(ox, oy, bw, bh, accent);
      const sx = (b: { y: number }) => ox + b.y * s;
      const sy = (b: { x: number }) => oy + (BOX_W - b.x) * s;
      g.save();
      g.beginPath();
      g.rect(ox - 2, oy - 2, bw + 4, bh + 4);
      g.clip();
      diffBox.bodies.forEach((b, i) => {
        if (b.kind === KIND_DYE) return;
        if (b.kind === KIND_AIR) dot(sx(b), sy(b), b.r * s, COL_AIR);
        else waterDot(sx(b), sy(b), b.r * s, i);
      });
      for (const b of diffBox.bodies) if (b.kind === KIND_DYE) dot(sx(b), sy(b), b.r * s, dc);
      // Weg eines Teilchens
      if (trail.length > 1) {
        g.strokeStyle = t.text;
        g.lineWidth = 1.6;
        g.globalAlpha = 0.75;
        g.beginPath();
        trail.forEach((q, i) => (i ? g.lineTo(sx(q), sy(q)) : g.moveTo(sx(q), sy(q))));
        g.stroke();
        g.globalAlpha = 1;
      }
      const tb = diffBox.bodies[tracked];
      if (tb) {
        g.strokeStyle = t.text;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(sx(tb), sy(tb), tb.r * s + 3, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      // Trennwand im Teilchenbild
      const my = oy + bh / 2;
      g.save();
      if (!open) {
        g.fillStyle = withAlpha(t.text, 0.6);
        g.fillRect(ox - 4, my - 2, bw + 8, 4);
      } else {
        g.setLineDash([5, 5]);
        g.strokeStyle = withAlpha(t.text, 0.3);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(ox, my);
        g.lineTo(ox + bw, my);
        g.stroke();
      }
      g.restore();
      label(tx('schwarze Linie: Weg eines Teilchens', 'black line: path of one particle'), bxr.x + bxr.w / 2, oy + bh + 18, { size: 10.5 });

      // Diagramm
      const curves: { c: Curve; color: string; ghost?: boolean }[] = [];
      if (diffGhost) curves.push({ c: diffGhost, color: dc, ghost: true });
      curves.push({ c: diffCurve, color: dc });
      drawTimePlot(lo.plot, curves, liquid ? tx('Farbstoff in der oberen Hälfte', 'Dye in the upper half') : tx('Brom in der oberen Hälfte', 'Bromine in the upper half'), 50, { v: 50, text: tx('gleichmäßig verteilt', 'evenly spread') });

      // Karte
      const share = diffBox.fractionRight(KIND_DYE) * 100;
      const w = card(lo.card, accent);
      w.line(tx('Diffusion: Mischen ohne Rühren', 'Diffusion: mixing without stirring'), accent, 800, 14);
      w.line(`${tx('Oben', 'Upper half')}: ${n1(share, 0)} % ${liquid ? tx('des Farbstoffs', 'of the dye') : tx('des Broms', 'of the bromine')}`, t.text, 700, 13);
      w.y += 4;
      w.line(
        tx(
          'Die Teilchen bewegen sich ständig und ungeordnet. Dabei geraten sie von selbst dorthin, wo noch wenige sind – bis alles gleichmäßig verteilt ist.',
          'The particles move constantly and randomly. On their own they end up where there are still few of them – until everything is evenly spread.',
        ),
        t.text,
        500,
        12,
      );
      w.y += 4;
      w.line(
        p.med === 'vakuum'
          ? tx(
              'Vakuum: Nichts ist im Weg. Die Bromteilchen fliegen fast ungehindert nach oben – das Gefäß ist sofort gefüllt.',
              'Vacuum: nothing is in the way. The bromine particles fly upwards almost freely – the vessel fills at once.',
            )
          : p.med === 'gas'
            ? tx(
                'Luft: Die Bromteilchen stoßen ständig mit Luftteilchen zusammen und werden zurückgeworfen. Darum dauert es länger – der Weg ist ein Zickzack.',
                'Air: the bromine particles keep colliding with air particles and are knocked back. That is why it takes longer – the path is a zigzag.',
              )
            : tx(
                'Wasser: Die Teilchen liegen dicht an dicht. Jedes kommt nur ein winziges Stück voran. In echt dauert es Stunden bis Tage.',
                'Water: the particles are packed tightly. Each one only moves a tiny distance. In reality it takes hours to days.',
              ),
        t.text,
        500,
        12,
      );
      w.y += 4;
      w.line(
        tx(
          `Wärmer (jetzt ${n1(p.T, 0)} °C) = schnellere Teilchen = schnellere Diffusion. Auch wenn alles verteilt ist, bewegen sich die Teilchen weiter.`,
          `Warmer (now ${n1(p.T, 0)} °C) = faster particles = faster diffusion. Even when everything is spread out, the particles keep moving.`,
        ),
        t.series[4]!,
        600,
        11.5,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Löslichkeit                                                    */
    /* -------------------------------------------------------------- */

    const SOL_COLORS = (t: ChemTheme): Record<string, string> => ({
      kochsalz: t.series[0]!,
      zucker: t.series[1]!,
      kno3: t.series[2]!,
      caoh2: t.series[3]!,
    });

    function solLayout(w: number, h: number): { chart: Rect; lab: Rect; card: Rect } {
      if (wideOf(w, h)) {
        const cw = Math.max(260, Math.min(300, Math.round(w * 0.34)));
        const lh = Math.round(h * 0.44);
        return { chart: { x: 0, y: 0, w: w - cw, h }, lab: { x: w - cw, y: 0, w: cw, h: lh }, card: { x: w - cw, y: lh, w: cw, h: h - lh } };
      }
      const h1 = Math.round(h * 0.42);
      const h2 = Math.round(h * 0.25);
      return { chart: { x: 0, y: 0, w, h: h1 }, lab: { x: 0, y: h1, w, h: h2 }, card: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
    }

    function drawSol(W: number, H: number, highlight?: string, point = true): void {
      const g = surface.g;
      const t = th();
      const lo = solLayout(W, H);
      const cols = SOL_COLORS(t);
      const sel = highlight ?? p.st;
      const r = lo.chart;
      const pl = 46;
      const pr = 16;
      const pt = 30;
      const pb = 34;
      const x0 = r.x + pl;
      const y0 = r.y + r.h - pb;
      const w = r.w - pl - pr;
      const h = r.h - pt - pb;
      const yMax = 500;
      const X = (T: number) => x0 + (T / 100) * w;
      const Y = (v: number) => y0 - (Math.min(v, yMax) / yMax) * h;
      g.save();
      label(tx('Löslichkeit in g je 100 g Wasser', 'Solubility in g per 100 g of water'), r.x + 10, r.y + 18, { align: 'left', color: t.text, weight: 700, size: 12 });
      g.font = `500 10.5px ${t.font}`;
      g.lineWidth = 1;
      for (let v = 0; v <= yMax; v += 100) {
        g.strokeStyle = t.grid;
        g.beginPath();
        g.moveTo(x0, Y(v));
        g.lineTo(x0 + w, Y(v));
        g.stroke();
        g.fillStyle = t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(String(v), x0 - 6, Y(v));
      }
      for (let T = 0; T <= 100; T += 20) {
        g.strokeStyle = t.grid;
        g.beginPath();
        g.moveTo(X(T), y0);
        g.lineTo(X(T), Y(yMax));
        g.stroke();
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(String(T), X(T), y0 + 5);
      }
      g.textAlign = 'right';
      g.fillText(tx('Temperatur in °C', 'temperature in °C'), x0 + w, y0 + 18);
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x0, Y(yMax));
      g.lineTo(x0, y0);
      g.lineTo(x0 + w, y0);
      g.stroke();
      // Kurven
      for (const sdat of SOLUTES) {
        const on = sdat.id === sel;
        g.strokeStyle = cols[sdat.id]!;
        g.globalAlpha = on ? 1 : 0.55;
        g.lineWidth = on ? 3 : 1.8;
        g.beginPath();
        for (let T = 0; T <= 100; T += 2) {
          const yy = Y(solubility(sdat.id, T));
          if (T) g.lineTo(X(T), yy);
          else g.moveTo(X(T), yy);
        }
        g.stroke();
        g.globalAlpha = 1;
        // Beschriftung am Kurvenende bzw. innen
        const endV = solubility(sdat.id, 100);
        const lx = endV > yMax ? X(saturationTemperature(sdat.id, yMax * 0.94) ?? 90) - 4 : X(100) - 4;
        const lyv = endV > yMax ? yMax * 0.94 : endV;
        label(sdat.name[ctx.lang], lx, Y(lyv) - 6, { align: 'right', color: cols[sdat.id], weight: on ? 800 : 600, size: on ? 12 : 11 });
      }
      // Punkt (T, m)
      if (point) {
        const st = dissolve(p.st, p.T, p.m);
        const px = X(p.T);
        const py = Y(p.m);
        g.setLineDash([4, 4]);
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(px, y0);
        g.lineTo(px, py);
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        g.arc(px, py, 6.5, 0, Math.PI * 2);
        g.fillStyle = st.saturated ? t.series[3]! : t.series[2]!;
        g.fill();
        g.strokeStyle = t.bg;
        g.lineWidth = 2;
        g.stroke();
        if (p.m > yMax) label('↑', px, Y(yMax) + 14, { color: t.text, size: 14, weight: 800 });
        const lab1 = st.saturated ? tx('gesättigt + Bodensatz', 'saturated + solid left') : tx('ungesättigt', 'unsaturated');
        const right = px < x0 + w * 0.6;
        label(lab1, px + (right ? 12 : -12), Math.max(Y(yMax) + 14, py - 10), { align: right ? 'left' : 'right', color: t.text, weight: 700, size: 11.5 });
      }
      g.restore();
      if (point) {
        drawSolLab(lo.lab);
        drawSolCard(lo.card);
      }
    }

    function drawSolLab(r: Rect): void {
      const g = surface.g;
      const t = th();
      const st = dissolve(p.st, p.T, p.m);
      const bh = Math.min(r.h - 40, (r.w * 0.45) / 0.78);
      const bw = bh * 0.78;
      const bx = r.x + r.w * 0.3;
      const by = r.y + 14 + bh;
      const col = SOL_COLORS(t)[p.st]!;
      drawBeaker(g, { x: bx, y: by, h: bh, theme: t, level: 0.7, liquid: withAlpha(COL_WATER, t.dark ? 0.3 : 0.26), marks: false });
      // gelöster Stoff als feine Punkte (Teilchenmodell angedeutet), Dichte ∝ Massenanteil
      const nDots = Math.round(Math.min(160, st.dissolved * 1.2));
      const top = by - bh * 0.8 * 0.7 + 4;
      let seed = 3;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      g.fillStyle = withAlpha(col, 0.75);
      for (let i = 0; i < nDots; i++) {
        const x = bx - bw / 2 + 6 + rnd() * (bw - 12);
        const y = top + rnd() * (by - 6 - top);
        g.beginPath();
        g.arc(x, y, 1.6, 0, Math.PI * 2);
        g.fill();
      }
      // Bodensatz
      if (st.residue > 0.05) {
        const hh = Math.min(bh * 0.3, 3 + Math.sqrt(st.residue) * 2.2);
        g.save();
        g.fillStyle = t.dark ? '#e6e2da' : '#fbfaf6';
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.beginPath();
        g.moveTo(bx - bw / 2 + 4, by - 2);
        g.quadraticCurveTo(bx - bw * 0.25, by - 2 - hh, bx, by - 2 - hh);
        g.quadraticCurveTo(bx + bw * 0.25, by - 2 - hh, bx + bw / 2 - 4, by - 2);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      // Waage-Anzeige (gezeichnet): Gesamtmasse bleibt
      const dx = r.x + r.w * 0.62;
      const dw = Math.min(r.w * 0.34, 130);
      const dy = r.y + r.h * 0.3;
      g.save();
      g.fillStyle = withAlpha(t.text, 0.06);
      roundRect(g, dx, dy, dw, 50, 8);
      g.fill();
      g.strokeStyle = withAlpha(t.text, 0.25);
      roundRect(g, dx, dy, dw, 50, 8);
      g.stroke();
      g.restore();
      label(tx('Wasser + Stoff', 'water + substance'), dx + dw / 2, dy + 16, { size: 10.5 });
      label(`${n1(st.totalMass, 0)} g`, dx + dw / 2, dy + 38, { color: t.text, weight: 800, size: 15 });
      label(tx('bleibt beim', 'stays the same'), dx + dw / 2, dy + 64, { size: 10 });
      label(tx('Lösen gleich', 'when dissolving'), dx + dw / 2, dy + 77, { size: 10 });
    }

    function drawSolCard(r: Rect): void {
      const t = th();
      const st = dissolve(p.st, p.T, p.m);
      const sdat = soluteById(p.st);
      const sol = solubility(p.st, p.T);
      const col = SOL_COLORS(t)[p.st]!;
      const w = card(r, col);
      w.line(`${sdat.name[ctx.lang]} ${sdat.formula}`, col, 800, 14);
      w.line(`${tx('Löslichkeit bei', 'Solubility at')} ${n1(p.T, 0)} °C: ${n1(sol, 1)} g ${tx('je 100 g Wasser', 'per 100 g of water')}`, t.text, 600, 12);
      w.y += 2;
      w.line(`${tx('Gelöst', 'Dissolved')}: ${n1(st.dissolved, 1)} g · ${tx('Bodensatz', 'undissolved')}: ${n1(st.residue, 1)} g`, t.text, 700, 12);
      w.line(`${tx('Massenanteil', 'Mass fraction')} w = ${n1(st.w * 100, 1)} %`, t.text, 500, 12);
      w.y += 4;
      w.line(
        st.saturated
          ? tx(
              'Die Lösung ist gesättigt: Mehr löst sich bei dieser Temperatur nicht. Der Rest bleibt als Bodensatz liegen.',
              'The solution is saturated: no more dissolves at this temperature. The rest stays at the bottom.',
            )
          : tx('Die Lösung ist ungesättigt: Es könnte sich noch mehr lösen.', 'The solution is unsaturated: more could still dissolve.'),
        st.saturated ? t.series[3]! : t.series[2]!,
        600,
        12,
      );
      w.y += 4;
      w.line(
        p.st === 'kochsalz'
          ? tx('Kochsalz löst sich kalt und warm fast gleich gut.', 'Table salt dissolves almost equally well cold and warm.')
          : p.st === 'kno3'
            ? tx('Kaliumnitrat löst sich warm viel besser. Kühlt eine gesättigte Lösung ab, bilden sich Kristalle.', 'Potassium nitrate dissolves much better when warm. If a saturated solution cools, crystals form.')
            : tx('Zucker ist sehr gut löslich: Bei 20 °C passen etwa 200 g in 100 g Wasser.', 'Sugar is very soluble: at 20 °C about 200 g fit into 100 g of water.'),
        t.muted,
        500,
        11.5,
      );
      w.line(
        tx('Calciumhydroxid (Kalk) ist kaum löslich – und warm sogar noch weniger.', 'Calcium hydroxide (lime) is hardly soluble – and even less when warm.'),
        t.muted,
        500,
        11,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    let task: SolveTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[ctx.lang],
        choices: task.choices?.map((c) => c[ctx.lang]),
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[ctx.lang],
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
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const keys = ['dis', 'mix', 'time', 'res', 'mass', 'w'];
      const vals: Record<string, string | null> = Object.fromEntries(keys.map((k) => [k, null]));
      if (m === 'loesen') {
        vals.dis = `${n1(solveBox.freeFraction(KIND_SOLUTE) * 100, 0)} %`;
        vals.time = `${n1(solveBox.time, 0)} s`;
      } else if (m === 'diffusion') {
        vals.mix = `${n1(diffBox.fractionRight(KIND_DYE) * 100, 0)} %`;
        vals.time = `${n1(diffBox.time, 0)} s`;
      } else if (m === 'loeslichkeit') {
        const st = dissolve(p.st, p.T, p.m);
        vals.dis = `${n1(st.dissolved, 1)} g`;
        vals.res = `${n1(st.residue, 1)} g`;
        vals.mass = `${n1(st.solutionMass, 1)} g`;
        vals.w = `${n1(st.w * 100, 1)} %`;
      }
      for (const k of keys) ctx.readout(k, vals[k] ?? null);
    }

    let readoutClock = 0;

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
        if (fresh) {
          resetSolve(false);
          resetDiff(false);
          solveGhost = null;
          diffGhost = null;
        } else {
          if (changed.has('korn')) resetSolve(true);
          if (changed.has('med')) resetDiff(true);
        }
        solveBox.T = p.T;
        diffBox.T = p.T;
        solveBox.stir = p.ruehr ? 1 : 0;
        const m = mode();
        surface.canvas.setAttribute(
          'aria-label',
          ctx.t(m === 'loesen' ? 'canvasSolve' : m === 'diffusion' ? 'canvasDiff' : m === 'loeslichkeit' ? 'canvasSol' : 'canvasQuiz'),
        );
        updateReadouts();
        if ((m === 'loesen' || m === 'diffusion') && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'restart') {
          if (mode() === 'loesen') resetSolve(true);
          else resetDiff(true);
          updateReadouts();
          if (!prefersReducedMotion()) ctx.clock.play();
        }
        ctx.requestRender();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'loesen' && m !== 'diffusion') {
          ctx.clock.pause();
          return;
        }
        const h = Math.min(dt, 0.05);
        anim += h;
        const reps = p.fast ? 4 : 1;
        if (m === 'loesen') {
          for (let k = 0; k < reps; k++) {
            solveBox.step(h);
            const last = solveCurve.pts[solveCurve.pts.length - 1]!;
            if (solveBox.time - last.t >= SAMPLE) solveCurve.pts.push({ t: solveBox.time, v: solveBox.freeFraction(KIND_SOLUTE) * 100 });
          }
        } else {
          for (let k = 0; k < reps; k++) {
            if (diffBox.barrier !== null && diffBox.time >= OPEN_AFTER) diffBox.barrier = null;
            diffBox.step(h);
            const last = diffCurve.pts[diffCurve.pts.length - 1]!;
            if (diffBox.time - last.t >= SAMPLE) diffCurve.pts.push({ t: diffBox.time, v: diffBox.fractionRight(KIND_DYE) * 100 });
            const b = diffBox.bodies[tracked];
            if (b) {
              trail.push({ x: b.x, y: b.y });
              if (trail.length > 160) trail.shift();
            }
          }
          if (diffBox.barrier === null) wallFade = Math.min(1, wallFade + h / 0.6);
        }
        readoutClock += h;
        if (readoutClock > 0.25) {
          readoutClock = 0;
          updateReadouts();
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'loesen') return drawSolve(W, H);
        if (m === 'diffusion') return drawDiff(W, H);
        drawSol(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});

