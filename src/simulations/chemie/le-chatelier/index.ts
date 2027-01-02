import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawAtom, drawErlenmeyer, drawLabBench, drawSphere, drawTestTube, drawThermometer, type ChemTheme } from '../../../sim-core/chem';
import {
  checkTask,
  CONC,
  CONC_IDS,
  conversion,
  deltaNu,
  direction,
  disturb,
  disturbedIndex,
  equilibriumConc,
  GAS,
  GAS_IDS,
  gasAmounts,
  gasEquilibrium,
  gasPressure,
  gasXi,
  makeTask,
  quotient,
  relax,
  relaxTime,
  steady,
  tempDH,
  tempFraction,
  tempK,
  TEMP_IDS,
  type ConcId,
  type ConcSystem,
  type Disturbance,
  type GasId,
  type LcTask,
  type TempId,
  type TimePoint,
} from './model';

import { drawBathPhoto } from './bath-photo';
import { drawSyringePhoto } from './syringe-photo';

const L = (de: string, en: string) => ({ de, en });

/** Aufbau der Gasteilchen im Kolbenprober aus Atomkugeln (Abstände in Atomradien; Atomfarben des Kerns) */
const GAS_MOLECULES: Record<string, readonly (readonly [string, number, number, number])[]> = {
  // N₂O₄: zwei N-Atome, an jedem zwei O-Atome (Symbol, dx, dy, Radiusfaktor)
  'N₂O₄': [['N', -0.75, 0, 1], ['N', 0.75, 0, 1], ['O', -1.6, -1.2, 1], ['O', -1.6, 1.2, 1], ['O', 1.6, -1.2, 1], ['O', 1.6, 1.2, 1]],
  'NO₂': [['N', 0, -0.5, 1], ['O', -1.05, 0.75, 1], ['O', 1.05, 0.75, 1]],
  'N₂': [['N', -0.65, 0, 1], ['N', 0.65, 0, 1]],
  'NH₃': [['H', -0.95, 0.55, 0.72], ['H', 0.95, 0.55, 0.72], ['N', 0, -0.1, 1.05], ['H', 0, 1, 0.72]],
  'H₂': [['H', -0.55, 0, 0.8], ['H', 0.55, 0, 0.8]],
  'I₂': [['I', -0.9, 0, 1.25], ['I', 0.9, 0, 1.25]],
  'HI': [['H', -0.85, 0, 0.8], ['I', 0.85, 0, 1.25]],
};

/** Ein Gasteilchen im Kern-Stil zeichnen; unbekannte Beschriftung: Kugel in `fallback`. Gibt zurück, ob erkannt. */
function drawGasMolecule(g: CanvasRenderingContext2D, label: string, x: number, y: number, rad: number, ang: number, t: ChemTheme): boolean {
  const atoms = GAS_MOLECULES[label];
  if (!atoms) return false;
  const colors = atomColorsFor(t);
  const c = Math.cos(ang);
  const sn = Math.sin(ang);
  // hintere Atome zuerst (nach Tiefe der Drehung), damit sich Kugeln überlappen wie im Kern
  const placed = atoms.map(([symbol, dx, dy, k]) => ({ symbol, k, px: x + (dx * c - dy * sn) * rad, py: y + (dx * sn + dy * c) * rad }));
  placed.sort((a, b) => a.py - b.py);
  for (const a of placed) drawAtom(g, { symbol: a.symbol, x: a.px, y: a.py, radius: Math.max(0, rad * a.k), scale: 1, colors, theme: t, label: false });
  return true;
}

type Mode = 'konz' | 'druck' | 'temp' | 'ueben';

/** Farben der Stoffe (Theme-Reihen) in der Reihenfolge der Gleichung. */
const KIND_SERIES = [1, 0, 2, 3] as const;
/** Stofffarben, die man im Versuch sieht. */
const TINT = { red: '#b3122e', brown: '#b55a1e', violet: '#8a3fae' } as const;
/** Höchstens so viele Störungen hintereinander, dann beginnt die Reihe neu. */
const MAX_STEPS = 5;
/** Dauer der Animation einer Einstellung (s). */
const ANIM_S = 4;

/**
 * Prinzip von Le Chatelier: Störung eines Gleichgewichts durch Konzentration,
 * Druck (Kolbenprober mit Teilchen) und Temperatur (van ’t Hoff), Aufgaben.
 */
export default defineSimulation({
  id: 'le-chatelier',
  animated: true,
  animatedIf: (v) => v.mode === 'konz' || v.mode === 'druck',
  layout: { aspect: 1.42, aspectNarrow: 0.53 },
  images: { bench: 'labortisch.webp', syringe: 'kolbenprober.webp', bath: 'wasserbad.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'konz', label: L('Konzentration', 'Concentration') },
        { value: 'druck', label: L('Druck', 'Pressure') },
        { value: 'temp', label: L('Temperatur', 'Temperature') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'konz',
    },
    {
      key: 'cs',
      type: 'choice',
      label: L('Gleichgewicht', 'Equilibrium'),
      options: CONC_IDS.map((id) => ({ value: id, label: CONC[id].name })),
      default: 'thio',
      display: 'menu',
      visibleIf: (v) => v.mode === 'konz',
    },
    {
      key: 'st',
      type: 'choice',
      label: L('Störung', 'Disturbance'),
      options: [
        { value: 'addR', label: L('Edukt zugeben', 'Add reactant') },
        { value: 'remR', label: L('Edukt entziehen', 'Remove reactant') },
        { value: 'addP', label: L('Produkt zugeben', 'Add product') },
        { value: 'remP', label: L('Produkt entziehen', 'Remove product') },
        { value: 'dil', label: L('Verdünnen (Volumen × 2)', 'Dilute (volume × 2)') },
      ],
      default: 'addR',
      display: 'menu',
      visibleIf: (v) => v.mode === 'konz',
    },
    { key: 'amt', type: 'number', label: L('Menge', 'Amount'), min: 10, max: 100, step: 10, default: 50, unit: '%', visibleIf: (v) => v.mode === 'konz' && v.st !== 'dil' },
    {
      key: 'gs',
      type: 'choice',
      label: L('Gasgleichgewicht', 'Gas equilibrium'),
      options: GAS_IDS.map((id) => ({ value: id, label: GAS[id].name })),
      default: 'no2',
      visibleIf: (v) => v.mode === 'druck',
    },
    { key: 'vol', type: 'number', label: L('Volumen im Kolbenprober', 'Volume in the gas syringe'), min: 20, max: 100, step: 5, default: 100, unit: 'mL', visibleIf: (v) => v.mode === 'druck' },
    {
      key: 'ts',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'no2', label: L('N₂O₄ ⇌ 2 NO₂ (endotherm)', 'N₂O₄ ⇌ 2 NO₂ (endothermic)') },
        { value: 'nh3', label: L('Ammoniak (exotherm)', 'Ammonia (exothermic)') },
        { value: 'model', label: L('Modell A ⇌ B (ΔH wählbar)', 'Model A ⇌ B (choose ΔH)') },
      ],
      default: 'no2',
      visibleIf: (v) => v.mode === 'temp',
    },
    { key: 'tc', type: 'number', label: L('Temperatur', 'Temperature'), min: -20, max: 100, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'temp' && v.ts !== 'nh3' },
    { key: 'tn', type: 'number', label: L('Temperatur', 'Temperature'), min: 200, max: 700, step: 25, default: 450, unit: '°C', visibleIf: (v) => v.mode === 'temp' && v.ts === 'nh3' },
    { key: 'pb', type: 'number', label: L('Druck', 'Pressure'), min: 50, max: 400, step: 50, default: 200, unit: 'bar', visibleIf: (v) => v.mode === 'temp' && v.ts === 'nh3' },
    { key: 'dh', type: 'number', label: L('ΔH der Hinreaktion', 'ΔH of the forward reaction'), min: -60, max: 60, step: 10, default: 40, unit: 'kJ/mol', visibleIf: (v) => v.mode === 'temp' && v.ts === 'model' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'stoer', label: L('Stören', 'Disturb'), primary: true, visibleIf: (v) => v.mode === 'konz' },
    { id: 'reset', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'konz' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'konz'
      ? L(
          'Wähle eine Störung und tippe auf „Stören“. Das System weicht dem Zwang aus: Es baut zugegebene Stoffe ab und bildet entzogene nach – bis Q wieder gleich K ist.',
          'Choose a disturbance and tap “Disturb”. The system counteracts the constraint: it uses up added substances and replaces removed ones – until Q equals K again.',
        )
      : v.mode === 'druck'
        ? L(
            'Schiebe den Kolben hinein. Zuerst wird das Gas nur zusammengedrückt, dann weicht das Gleichgewicht zur Seite mit weniger Gasteilchen aus.',
            'Push the plunger in. First the gas is just compressed, then the equilibrium shifts to the side with fewer gas particles.',
          )
        : v.mode === 'temp'
          ? L(
              'Erwärmen begünstigt die Wärme verbrauchende (endotherme) Richtung, Abkühlen die Wärme liefernde. Nur die Temperatur ändert K.',
              'Heating favours the heat-consuming (endothermic) direction, cooling the heat-releasing one. Only temperature changes K.',
            )
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 'q', label: L('Q', 'Q') },
    { key: 'k', label: L('K', 'K') },
    { key: 'p', label: L('Druck', 'Pressure') },
    { key: 'f', label: L('Produktanteil', 'Product fraction') },
  ],
  presets: [
    { id: 'start', label: L('Eisen(III)-thiocyanat: Fe³⁺ zugeben', 'Iron(III) thiocyanate: add Fe³⁺'), values: { mode: 'konz', cs: 'thio', st: 'addR', amt: 50 } },
    { id: 'fluorid', label: L('Fe³⁺ entziehen: Farbe verblasst', 'Remove Fe³⁺: colour fades'), values: { mode: 'konz', cs: 'thio', st: 'remR', amt: 50 } },
    { id: 'dilute', label: L('Verdünnen: heller als erwartet', 'Dilute: paler than expected'), values: { mode: 'konz', cs: 'thio', st: 'dil' } },
    { id: 'water', label: L('Ester: Wasser entziehen', 'Ester: remove water'), values: { mode: 'konz', cs: 'ester', st: 'remP', amt: 80 } },
    { id: 'syringe', label: L('Kolbenprober mit NO₂', 'Gas syringe with NO₂'), values: { mode: 'druck', gs: 'no2', vol: 50 } },
    { id: 'hi', label: L('HI: Druck ohne Wirkung', 'HI: pressure without effect'), values: { mode: 'druck', gs: 'hi', vol: 50 } },
    { id: 'icebath', label: L('NO₂ im Eisbad und im heißen Wasser', 'NO₂ in ice and hot water'), values: { mode: 'temp', ts: 'no2', tc: 0 } },
    { id: 'ammonia', label: L('Ammoniak: Temperatur und Druck', 'Ammonia: temperature and pressure'), values: { mode: 'temp', ts: 'nh3', tn: 450, pb: 200 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Prinzip von Le Chatelier',
      canvasConc: 'Konzentrationen und Reaktionsgeschwindigkeiten über der Zeit; bei jeder Störung springt eine Konzentration, danach stellt sich ein neues Gleichgewicht ein. Daneben Reagenzgläser mit der Farbe der Lösung',
      canvasPressure: 'Kolbenprober mit Gasteilchen, deren Farbe und Anzahl sich mit dem Volumen ändern; daneben der umgesetzte Anteil über dem Volumen',
      canvasTemp: 'Kolben im Wasserbad mit Thermometer; daneben Produktanteil und Gleichgewichtskonstante über der Temperatur',
      canvasQuiz: 'Übungsaufgabe zum Prinzip von Le Chatelier',
    },
    en: {
      canvas: 'Le Chatelier’s principle',
      canvasConc: 'Concentrations and reaction rates over time; with each disturbance one concentration jumps, then a new equilibrium is established. Beside it test tubes showing the colour of the solution',
      canvasPressure: 'Gas syringe with gas particles whose colour and number change with the volume; beside it the converted fraction over the volume',
      canvasTemp: 'Flask in a water bath with thermometer; beside it the product fraction and the equilibrium constant over temperature',
      canvasQuiz: 'Practice task on Le Chatelier’s principle',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const num = (x: number, d = 2) => ctx.fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const speciesColor = (i: number) => th().series[KIND_SERIES[i % 4]!]!;

    /** Zahl mit sinnvoll vielen Ziffern (auch sehr klein/groß). */
    function sig(x: number, digits = 3): string {
      if (!Number.isFinite(x)) return '∞';
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a >= 1e-3 && a < 1e5) {
        const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
        return num(x, Math.min(d, 6));
      }
      const e = Math.floor(Math.log10(a));
      const m = x / 10 ** e;
      const sup = String(e)
        .split('')
        .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
        .join('');
      return `${num(m, digits - 1)} · 10${sup}`;
    }

    /* -------------------------------------------------------------- */
    /* Zustand                                                        */
    /* -------------------------------------------------------------- */

    interface Step {
      t: number;
      d: Disturbance;
      /** Menge der Störung (0 … 1) */
      amount: number;
      before: number[];
      after: number[];
    }
    let timeline: TimePoint[] = [];
    let steps: Step[] = [];
    let start: number[] = [];
    /** Zeit, bis zu der der Verlauf gezeigt wird (läuft in der Animation hoch). */
    let shownT = 0;
    let unit = 1;

    let xiShown = 0;
    let xiFrom = 0;
    let xiTo = 0;
    let gasClock = 1;
    /** Volumen, bei dem die gezeigte Zusammensetzung im Gleichgewicht wäre (vor dem Zusammendrücken). */
    let volFrom = 100;
    /** Volumen, zu dem die letzte Änderung führte. */
    let volNow = 100;
    let jiggle = 0;

    let task: LcTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const sys = (): ConcSystem => CONC[p.cs as ConcId];
    const gas = () => GAS[p.gs as GasId];
    const tId = () => p.ts as TempId;
    const tempK0 = () => (tId() === 'nh3' ? p.tn : p.tc) + 273.15;
    const concScale = () => (p.cs === 'thio' ? 1000 : 1);
    const concUnit = () => (p.cs === 'thio' ? 'mmol/L' : 'mol/L');

    /* -------------------------------------------------------------- */
    /* Aufteilung                                                     */
    /* -------------------------------------------------------------- */

    /** a = Bühne mit dem Versuch, b/c = Diagramme, card = Text */
    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect; card: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      const off: Rect = { x: 0, y: 0, w: 1, h: 1 };
      const pad = 8;
      if (m === 'druck') {
        if (wide) {
          const h1 = Math.round(h * 0.54);
          const lw = Math.round(w * 0.55);
          return { a: { x: pad, y: pad, w: w - 2 * pad, h: h1 - pad }, card: { x: 0, y: h1, w: lw, h: h - h1 }, b: { x: lw, y: h1 + 4, w: w - lw, h: h - h1 - 4 }, c: off };
        }
        const h1 = Math.round(h * 0.31);
        const h2 = Math.round(h * 0.26);
        return { a: { x: pad, y: pad, w: w - 2 * pad, h: h1 - pad }, b: { x: 0, y: h1 + 4, w, h: h2 }, c: off, card: { x: 0, y: h1 + h2 + 4, w, h: h - h1 - h2 - 4 } };
      }
      if (m === 'konz') {
        if (wide) {
          const lw = Math.round(w * 0.47);
          const h1 = Math.round(h * 0.52);
          const p1 = Math.round(h * 0.57);
          return { a: { x: pad, y: pad, w: lw - pad, h: h1 - pad }, card: { x: 0, y: h1, w: lw + 8, h: h - h1 }, b: { x: lw + 4, y: 0, w: w - lw - 4, h: p1 }, c: { x: lw + 4, y: p1, w: w - lw - 4, h: h - p1 } };
        }
        const h1 = Math.round(h * 0.25);
        const h2 = Math.round(h * 0.225);
        const h3 = Math.round(h * 0.16);
        return { a: { x: pad, y: pad, w: w - 2 * pad, h: h1 - pad }, b: { x: 0, y: h1 + 4, w, h: h2 }, c: { x: 0, y: h1 + h2 + 4, w, h: h3 }, card: { x: 0, y: h1 + h2 + h3 + 4, w, h: h - h1 - h2 - h3 - 4 } };
      }
      if (m === 'temp') {
        if (wide) {
          const lw = Math.round(w * 0.47);
          const h1 = Math.round(h * 0.7);
          return { a: { x: pad, y: pad, w: lw - pad, h: h1 - pad }, card: { x: 0, y: h1, w: lw + 8, h: h - h1 }, b: { x: lw + 4, y: 0, w: w - lw - 4, h: Math.round(h * 0.52) }, c: { x: lw + 4, y: Math.round(h * 0.52), w: w - lw - 4, h: h - Math.round(h * 0.52) } };
        }
        const h1 = Math.round(h * 0.4);
        const h2 = Math.round(h * 0.23);
        return { a: { x: pad, y: pad, w: w - 2 * pad, h: h1 - pad }, card: { x: 0, y: h1, w, h: h2 }, b: { x: 0, y: h1 + h2, w, h: h - h1 - h2 }, c: off };
      }
      return { a: off, b: off, c: off, card: off };
    }

    const PAD = { left: 54, right: 14, top: 30, bottom: 30 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plotA = new Plot(surface, {
      x: [0, 10],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'ueben' ? hidden : layout(w, h).b),
    });
    const plotB = new Plot(surface, {
      x: [0, 10],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'ueben' ? hidden : layout(w, h).c),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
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
        x,
        maxW,
        bottom,
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        room: (px: number) => y + px <= bottom,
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

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): void {
      const g = surface.g;
      const size = o.maxW ? Math.max(11, fitSize(s, o.size ?? 13, o.maxW)) : (o.size ?? 13);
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

    function fitSize(s: string, size: number, maxW: number): number {
      const g = surface.g;
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.1;
      return w > maxW ? (size * maxW) / w : size;
    }

    /** Bühne mit Labortisch, Tischkante bei `edge`, und heller Streifen ab `strip` */
    function stage(r: Rect, edge: number, strip: number): void {
      const g = surface.g;
      const t = th();
      g.save();
      bench(r, edge);
      if (strip < r.y + r.h) {
        g.fillStyle = t.dark ? '#0f1624' : '#ffffff';
        g.fillRect(r.x, strip, r.w, r.y + r.h - strip);
      }
      g.restore();
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.strokeStyle = withAlpha(t.text, 0.14);
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }

    const shiftText = (s: -1 | 0 | 1) => (s === 1 ? tx('nach rechts (zu den Produkten)', 'to the right (towards the products)') : s === -1 ? tx('nach links (zu den Edukten)', 'to the left (towards the reactants)') : tx('keine Verschiebung', 'no shift'));

    /* -------------------------------------------------------------- */
    /* Konzentration                                                  */
    /* -------------------------------------------------------------- */

    function resetConc(): void {
      const s = sys();
      start = equilibriumConc(s.species, s.c0, s.K);
      unit = relaxTime(s, disturb(s, start, 'addR', 0.5));
      timeline = steady(s, start, 0, unit * 0.6);
      steps = [];
      shownT = unit * 0.6;
    }

    /** Konzentrationen zur Zeit t (lineare Interpolation im Verlauf). */
    function concAt(t: number): TimePoint {
      let prev = timeline[0]!;
      for (const q of timeline) {
        if (q.t >= t) {
          if (q.t === prev.t) return q;
          const f = (t - prev.t) / (q.t - prev.t);
          return { t, c: q.c.map((v, i) => prev.c[i]! + f * (v - prev.c[i]!)), vf: prev.vf + f * (q.vf - prev.vf), vr: prev.vr + f * (q.vr - prev.vr) };
        }
        prev = q;
      }
      return timeline[timeline.length - 1]!;
    }

    function applyDisturbance(): void {
      const s = sys();
      if (steps.length >= MAX_STEPS) {
        // Reihe neu beginnen, mit dem jetzigen Gleichgewicht als Start
        const now = concAt(shownT).c;
        timeline = steady(s, now, 0, unit * 0.6);
        steps = [];
        shownT = unit * 0.6;
      }
      const now = concAt(shownT);
      // Verlauf nach der aktuellen Zeit verwerfen
      timeline = timeline.filter((q) => q.t < now.t - 1e-12);
      timeline.push(now);
      const d = p.st as Disturbance;
      const after = disturb(s, now.c, d, p.amt / 100);
      steps.push({ t: now.t, d, amount: p.amt / 100, before: now.c, after });
      const dur = Math.max(unit, relaxTime(s, after));
      const seg = relax(s, after, now.t, dur);
      timeline.push(...seg);
      if (prefersReducedMotion()) shownT = timeline[timeline.length - 1]!.t;
      setupConcPlots();
    }

    function concEnd(): number {
      return timeline[timeline.length - 1]!.t;
    }

    function concAxisEnd(): number {
      // Platz für die nächste Störung lassen
      return Math.max(concEnd(), unit * 0.6 + unit * 1.2 * Math.max(1, steps.length));
    }

    function setupConcPlots(): void {
      const sc = concScale();
      let cmax = 0;
      let vmax = 0;
      for (const q of timeline) {
        for (const v of q.c) cmax = Math.max(cmax, v * sc);
        vmax = Math.max(vmax, q.vf, q.vr);
      }
      const tEnd = concAxisEnd();
      plotA.setAxes({ x: { label: tx('t in s', 't in s'), minStep: tEnd / 8 }, y: { label: `c in ${concUnit()}`, format: (v) => sig(v, 2) } });
      plotA.setRangePadded([0, tEnd], [0, cmax * 1.15 || 1], PAD);
      plotB.setAxes({ x: { label: tx('t in s', 't in s'), minStep: tEnd / 8 }, y: { label: tx('v in mol/(L·s)', 'v in mol/(L·s)'), format: (v) => sig(v, 2) } });
      plotB.setRangePadded([0, tEnd], [0, vmax * 1.15 || 1], PAD);
    }

    function drawConcPlots(): void {
      const t = th();
      const s = sys();
      const sc = concScale();
      const shown = timeline.filter((q) => q.t <= shownT + 1e-12);
      const cur = concAt(shownT);
      shown.push(cur);
      const g = surface.g;
      plotA.begin();
      plotA.grid();
      // gleiche Kurven nur einmal zeichnen (z. B. Säure und Alkohol bei 1 : 1)
      const groups: number[][] = [];
      s.species.forEach((_, i) => {
        const same = groups.find((gr) => timeline.every((q) => Math.abs(q.c[gr[0]!]! - q.c[i]!) < 1e-12));
        if (same) same.push(i);
        else groups.push([i]);
      });
      for (const st of steps) {
        if (st.t > shownT) continue;
        plotA.vline(st.t, { color: withAlpha(t.muted, 0.6), width: 1, dash: [4, 4] });
      }
      for (const gr of groups) {
        const i = gr[0]!;
        plotA.polyline(
          shown.map((q) => [q.t, q.c[i]! * sc] as [number, number]),
          { color: speciesColor(i), width: 2.8 },
        );
      }
      plotA.axes();
      plotA.end();
      const r = plotA.rect;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      groups.forEach((gr, k) => {
        g.fillStyle = speciesColor(gr[0]!);
        g.fillText(gr.map((i) => s.species[i]!.label).join(' = '), r.x + r.w - 4, r.y + 2 + k * 14);
      });
      // Nummern der Störungen
      g.textAlign = 'center';
      g.fillStyle = t.muted;
      steps.forEach((st, k) => {
        if (st.t > shownT) return;
        const px = plotA.px(st.t);
        g.fillText(`${'①②③④⑤'[k]}`, px, r.y + r.h - 48);
      });
      g.restore();

      plotB.begin();
      plotB.grid();
      plotB.polyline(
        shown.map((q) => [q.t, q.vf] as [number, number]),
        { color: t.series[2], width: 2.6 },
      );
      plotB.polyline(
        shown.map((q) => [q.t, q.vr] as [number, number]),
        { color: t.series[1], width: 2.6, dash: [6, 4] },
      );
      plotB.axes();
      plotB.end();
      const rb = plotB.rect;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[2]!;
      g.fillText(tx('v(hin)', 'v(forward)'), rb.x + rb.w - 4, rb.y + 2);
      g.fillStyle = t.series[1]!;
      g.fillText(tx('v(rück)', 'v(back)'), rb.x + rb.w - 4, rb.y + 16);
      g.restore();
    }

    /** Text zur Störung: was wird zugegeben oder entzogen? */
    function disturbanceText(s: ConcSystem, d: Disturbance, amount: number): string {
      if (d === 'dil') return tx('Verdünnen auf das doppelte Volumen', 'Dilution to twice the volume');
      const i = disturbedIndex(s.species, d);
      const sp = s.species[i]!;
      const src = sp.source ? ` (${sp.source[ctx.lang]})` : '';
      const add = d === 'addR' || d === 'addP';
      return add
        ? tx(`Zugabe von ${sp.label}${src}`, `Adding ${sp.label}${src}`)
        : tx(`${num(amount * 100, 0)} % ${sp.label} entzogen`, `${num(amount * 100, 0)} % of ${sp.label} removed`);
    }

    /** Versuch: Vergleichslösung und Lösung jetzt; farblose Systeme mit Kolben und Säulen */
    function drawConcStage(r: Rect): void {
      const g = surface.g;
      const t = th();
      const s = sys();
      const cur = concAt(shownT);
      const last = steps[steps.length - 1];
      const strip = r.y + r.h - 28;
      stage(r, strip - r.h * 0.16, strip);
      const cap = (txt: string, x: number, color = t.text) => {
        g.save();
        g.font = `700 12.5px ${t.font}`;
        g.fillStyle = color;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(txt, x, strip + 14);
        g.restore();
      };
      const adding = last && (last.d === 'addR' || last.d === 'addP');
      const what = last ? (last.d === 'dil' ? tx('+ Wasser', '+ water') : `${adding ? '+' : '−'} ${s.species[disturbedIndex(s.species, last.d)]!.label}`) : '';
      if (s.colored >= 0) {
        const ref = start[s.colored]!;
        const tubeH = strip - r.y - 34;
        const tubeW = Math.min(tubeH * 0.3, r.w * 0.14);
        const xs = [r.x + r.w * 0.2, r.x + r.w * 0.52];
        [ref, cur.c[s.colored]!].forEach((c, k) => {
          const x = xs[k]!;
          // weißer Karton dahinter: Farben lassen sich besser vergleichen
          g.save();
          roundRect(g, x - tubeW * 0.95, r.y + 12, tubeW * 1.9, strip - r.y - 14, 6);
          g.fillStyle = t.dark ? '#cfd6de' : '#ffffff';
          g.fill();
          g.strokeStyle = withAlpha('#5a6675', 0.35);
          g.lineWidth = 1;
          g.stroke();
          g.restore();
          const col = withAlpha(TINT.red, 0.08 + 0.85 * Math.min(1, c / (2.2 * ref)));
          drawTestTube(g, { x, y: strip - 6, h: tubeH, w: tubeW, theme: { ...t, dark: false }, level: 0.66, liquid: col });
          cap(k === 0 ? tx('Vergleich', 'reference') : tx('jetzt', 'now'), x);
        });
        const right = r.x + r.w - 10;
        pill(`${sig(cur.c[s.colored]! * 1000, 3)} mmol/L`, right, r.y + 26, { align: 'right', color: speciesColor(s.colored), size: 14 });
        if (what) pill(what, right, r.y + 58, { align: 'right', size: 14 });
        else pill('Q = K', right, r.y + 58, { align: 'right', size: 14 });
        return;
      }
      // farblose Stoffe: Kolben mit dem Gemisch und Säulen vor heller Karte
      const fh = Math.min(strip - r.y - 34, r.w * 0.48);
      const fx = r.x + Math.min(r.w * 0.22, fh * 0.42 + 12);
      drawErlenmeyer(g, { x: fx, y: strip - 6, h: fh * 0.9, theme: t, level: 0.5, liquid: withAlpha(t.dark ? '#6fa3cf' : '#a9d2ef', 0.75) });
      cap(tx('Gemisch', 'mixture'), fx);
      if (what) pill(what, fx, r.y + 24, { size: 13 });
      const bx = r.x + r.w * 0.44;
      const box: Rect = { x: bx, y: r.y + 12, w: r.x + r.w - bx - 10, h: strip - r.y - 20 };
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.94);
      g.fill();
      const n = s.species.length;
      const top = Math.max(...start, ...cur.c) * 1.05;
      const slot = (box.w - 12) / n;
      const bw = Math.min(46, slot - 8);
      const y0 = box.y + box.h - (n > 2 ? 38 : 24);
      const hMax = y0 - box.y - 24;
      s.species.forEach((sp, i) => {
        const x = box.x + 6 + slot * (i + 0.5);
        const h0 = (start[i]! / top) * hMax;
        const h1 = (cur.c[i]! / top) * hMax;
        const col = speciesColor(i);
        roundRect(g, x - bw / 2, y0 - Math.max(1.5, h1), bw, Math.max(1.5, h1), 4);
        const lg = g.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
        lg.addColorStop(0, col);
        lg.addColorStop(0.45, withAlpha(col, 0.72));
        lg.addColorStop(1, col);
        g.fillStyle = lg;
        g.fill();
        // Strich: Stand am Anfang
        g.strokeStyle = t.text;
        g.lineWidth = 1.6;
        g.setLineDash([4, 3]);
        g.beginPath();
        g.moveTo(x - bw / 2 - 3, y0 - h0);
        g.lineTo(x + bw / 2 + 3, y0 - h0);
        g.stroke();
        g.setLineDash([]);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = t.text;
        // lange Formeln in zwei versetzten Zeilen
        g.font = `700 11.5px ${t.font}`;
        const half = g.measureText(sp.label).width / 2 + 3;
        g.fillText(sp.label, Math.max(box.x + half, Math.min(box.x + box.w - half, x)), y0 + (n > 2 && i % 2 ? 26 : 11));
        g.font = `600 11px ${t.font}`;
        g.fillText(sig(cur.c[i]! * concScale(), 2), x, y0 - (h1 < h0 - 18 ? h1 : Math.max(h0, h1)) - 9);
      });
      g.restore();
      g.save();
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(tx(`c in ${concUnit()} · Strich: Start`, `c in ${concUnit()} · dashed: start`), box.x + box.w / 2, strip + 14);
      g.restore();
    }

    function drawConcCard(r: Rect): void {
      const t = th();
      const s = sys();
      const w = card(r, t.series[0]!);
      w.line(s.text, t.text, 700, 12);
      const cur = concAt(shownT);
      const Q = quotient(s.species, cur.c);
      const unitK = s.unit ? ` ${s.unit}` : '';
      w.line(`K_c = ${sig(s.K, 3)}${unitK} · Q = ${sig(Q, 3)}`, t.series[0]!, 700, 12);
      w.y += 2;
      const last = steps[steps.length - 1];
      if (!last) {
        w.line(tx('Das System ist im Gleichgewicht (Q = K). Wähle eine Störung und tippe auf „Stören“.', 'The system is at equilibrium (Q = K). Choose a disturbance and tap “Disturb”.'), t.muted, 500, 11.5);
      } else {
        const k = steps.length - 1;
        w.line(`${'①②③④⑤'[k]} ${disturbanceText(s, last.d, last.amount)}`, t.text, 700, 11.5);
        const Q1 = quotient(s.species, last.after);
        const dir = direction(Q1, s.K, 1e-3);
        const shift = dir === 0 ? tx('Q bleibt gleich K: keine Verschiebung.', 'Q stays equal to K: no shift.') : `${tx('Zwang', 'Constraint')}: Q = ${sig(Q1, 3)} ${dir === 1 ? '<' : '>'} K → ${tx('Ausweichen', 'response')} ${shiftText(dir)}`;
        // Aufgabenmodus: Vergleich mit K und Richtung sind gesucht
        if (!ctx.hidden) w.line(shift, dir === 0 ? t.muted : t.series[4]!, 600, 11.5);
        const done = shownT >= concEnd() - 1e-9;
        w.line(done ? tx('Neues Gleichgewicht erreicht. K ist gleich geblieben.', 'New equilibrium reached. K has stayed the same.') : tx('Das System reagiert …', 'The system is reacting …'), done ? t.series[2]! : t.muted, 600, 11.5);
      }
      w.y += 2;
      if (!ctx.hidden) w.line(s.note[ctx.lang], t.muted, 500, 11.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Druck: Kolbenprober                                            */
    /* -------------------------------------------------------------- */

    function resetGas(): void {
      xiShown = gasXi(gas(), gasEquilibrium(gas(), p.vol));
      xiFrom = xiShown;
      xiTo = xiShown;
      volFrom = p.vol;
      volNow = p.vol;
      gasClock = 1;
    }

    function volumeChanged(): void {
      // Beim Ziehen des Reglers zählt die ganze Bewegung als eine Änderung
      if (gasClock >= 1) {
        volFrom = volNow;
        xiFrom = xiShown;
      }
      volNow = p.vol;
      xiTo = gasXi(gas(), gasEquilibrium(gas(), p.vol));
      gasClock = prefersReducedMotion() ? 1 : 0;
      if (gasClock >= 1) xiShown = xiTo;
    }

    const gasNow = () => gasAmounts(gas(), xiShown);
    const SLOT = 0.1e-3; // ein gezeichnetes Teilchen = 0,1 mmol

    function drawSyringe(r: Rect): void {
      const g = surface.g;
      const t = th();
      const sysG = gas();
      const n = gasNow();
      const V = p.vol;
      const strip = r.y + r.h - 46;
      stage(r, r.y + r.h * 0.6, strip);
      const pad = 14;
      // Glaskörper: Platz für die Düse links und den Griff rechts
      const maxLen = Math.min((r.w - 2 * pad) * 0.72, (strip - r.y - 58) * 5.4);
      const total = maxLen * 1.36;
      const barrelX = r.x + (r.w - total) / 2 + maxLen * 0.13;
      const barrelH = (maxLen * 130) / 710;
      const cy = r.y + 30 + (strip - r.y - 48) * 0.5;
      const len = (V / 100) * maxLen;
      const top = cy - barrelH / 2 + 3;
      const inH = barrelH - 6;
      const right = r.x + r.w - pad;
      const handleX = Math.min(right - 14, barrelX + len + maxLen * 0.22);
      g.save();
      // Schatten auf dem Tisch und zwei Ständer
      g.fillStyle = 'rgba(20,28,38,0.22)';
      g.beginPath();
      g.ellipse(barrelX + maxLen * 0.5, strip - 6, maxLen * 0.56, 6, 0, 0, Math.PI * 2);
      g.fill();
      for (const f of [0.14, 0.86]) {
        const sx = barrelX + maxLen * f;
        const lg = g.createLinearGradient(sx - 14, 0, sx + 14, 0);
        lg.addColorStop(0, '#6b7685');
        lg.addColorStop(0.5, '#aab4c0');
        lg.addColorStop(1, '#596372');
        g.fillStyle = lg;
        g.beginPath();
        g.moveTo(sx - 9, cy + barrelH * 0.42);
        g.lineTo(sx + 9, cy + barrelH * 0.42);
        g.lineTo(sx + 15, strip - 6);
        g.lineTo(sx - 15, strip - 6);
        g.closePath();
        g.fill();
      }
      // Foto des leeren Glaszylinders; Gas, Kolben und Skala liegen darüber
      const glass = image('syringe');
      if (glass) drawSyringePhoto(g, glass, barrelX, cy, maxLen);
      else {
        roundRect(g, barrelX - 6, cy - barrelH / 2, maxLen + 10, barrelH, 8);
        g.fillStyle = withAlpha(t.dark ? '#d5dde6' : '#ffffff', 0.85);
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.55);
        g.lineWidth = 2;
        g.stroke();
      }
      // Gasraum mit Farbe
      const ci = sysG.colored;
      const ref = gasEquilibrium(sysG, 100)[ci]! / 0.1;
      const cCol = n[ci]! / (V / 1000);
      const a = Math.min(1, cCol / (4 * ref));
      roundRect(g, barrelX, top, len, inH, 5);
      g.fillStyle = withAlpha(TINT[sysG.tint], 0.05 + 0.75 * a);
      g.fill();
      // Teilchen (Teilchenebene): Plätze fest, Sorten nach Anzahl
      const counts = n.map((v) => Math.round(v / SLOT));
      const rnd = (k: number) => {
        const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      let slot = 0;
      const rad = Math.max(2.4, Math.min(6.4, barrelH / 15 - (barrelH < 70 ? 0.8 : 0)));
      g.save();
      g.beginPath();
      g.rect(barrelX + 2, top + 1, len - 4, inH - 2);
      g.clip();
      counts.forEach((cnt, i) => {
        const nuAbs = Math.abs(sysG.species[i]!.nu);
        void nuAbs;
        for (let k = 0; k < cnt; k++, slot++) {
          const u = rnd(slot * 2 + 1);
          const v = rnd(slot * 2 + 2);
          const ph = rnd(slot * 3 + 7) * 6.28;
          const x = barrelX + 9 + u * (len - 18) + Math.sin(jiggle * 2.1 + ph) * 2.5;
          const y = top + 9 + v * (inH - 18) + Math.cos(jiggle * 1.7 + ph) * 2.5;
          const col = i === sysG.colored ? TINT[sysG.tint] : speciesColor(i);
          // Atomkugeln im Kern-Stil; NO₂ ist braun (Hinweis im Text), die Atome behalten die Atomfarben
          if (!drawGasMolecule(g, sysG.species[i]!.label, x, y, rad, ph, t)) drawSphere(g, x, y, Math.max(0, rad * 1.05), col, { dark: t.dark });
        }
      });
      g.restore();
      // Kolben aus Glas mit Griff
      const px = barrelX + len;
      const rod = g.createLinearGradient(0, top, 0, top + inH);
      rod.addColorStop(0, '#8b98a8');
      rod.addColorStop(0.3, '#eef3f8');
      rod.addColorStop(0.7, '#b4c0cd');
      rod.addColorStop(1, '#76828f');
      g.fillStyle = withAlpha('#b9c6d4', 0.55);
      g.fillRect(px + 8, top + inH * 0.12, handleX - px - 8, inH * 0.76);
      g.strokeStyle = withAlpha('#5f6c7b', 0.7);
      g.lineWidth = 1.2;
      g.strokeRect(px + 8, top + inH * 0.12, handleX - px - 8, inH * 0.76);
      g.fillStyle = rod;
      g.fillRect(px, top, 10, inH);
      roundRect(g, handleX, cy - barrelH * 0.72, 11, barrelH * 1.44, 5);
      g.fill();
      g.strokeStyle = withAlpha('#4f5b69', 0.7);
      g.stroke();
      // Glanz auf dem Glas
      const gloss = g.createLinearGradient(0, top, 0, top + inH);
      gloss.addColorStop(0, 'rgba(255,255,255,0.5)');
      gloss.addColorStop(0.16, 'rgba(255,255,255,0.28)');
      gloss.addColorStop(0.24, 'rgba(255,255,255,0)');
      gloss.addColorStop(0.85, 'rgba(255,255,255,0)');
      gloss.addColorStop(1, 'rgba(50,70,95,0.22)');
      g.fillStyle = gloss;
      g.fillRect(barrelX, top, maxLen, inH);
      // Spitze, mit einem Stopfen verschlossen
      g.fillStyle = '#4a5563';
      roundRect(g, barrelX - maxLen * 0.155 - 6, cy - 8, 14, 16, 4);
      g.fill();
      // Skala auf dem Glas
      g.strokeStyle = 'rgba(30,40,54,0.7)';
      g.fillStyle = '#1e2836';
      g.lineWidth = 1.2;
      g.font = `700 ${maxLen > 330 ? 13 : 11.5}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let v = 0; v <= 100; v += 10) {
        const x = barrelX + (v / 100) * maxLen;
        g.beginPath();
        g.moveTo(x, top + inH);
        g.lineTo(x, top + inH - (v % 20 === 0 ? 10 : 6));
        g.stroke();
      }
      for (let v = 0; v <= 100; v += 20) pill(String(v), barrelX + (v / 100) * maxLen, cy + barrelH / 2 + 13, { size: 11.5 });
      pill(r.w < 480 ? tx('Kolbenprober', 'Gas syringe') : tx('Kolbenprober (verschlossen)', 'Gas syringe (sealed)'), r.x + 10, r.y + 20, { align: 'left', size: 14 });
      pill(`${num(V, 0)} mL · ${sig(gasPressure(sysG, n, V), 3)} bar`, r.x + r.w - 10, r.y + 20, { align: 'right', size: r.w < 420 ? 13 : 14, color: t.series[0] });
      // Legende
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 13px ${t.font}`;
      let lx = r.x + pad;
      const ly = strip + 7;
      sysG.species.forEach((sp, i) => {
        // kleines Abbild des Teilchens statt eines farbigen Punkts (gleiche Atomkugeln wie im Zylinder)
        if (!drawGasMolecule(g, sp.label, lx + 9, ly + 6, 4, 0, t)) drawSphere(g, lx + 9, ly + 6, 4, i === sysG.colored ? TINT[sysG.tint] : speciesColor(i), { dark: t.dark });
        g.fillStyle = t.text;
        const label = `${sp.label}: ${counts[i]}`;
        g.fillText(label, lx + 22, ly);
        lx += 24 + g.measureText(label).width + 16;
      });
      g.fillStyle = t.muted;
      g.font = `500 12px ${t.font}`;
      g.fillText(tx('1 Teilchen im Bild = 0,1 mmol', '1 particle in the picture = 0.1 mmol'), r.x + pad, ly + 20);
      g.restore();
    }

    function setupGasPlot(): void {
      plotA.setAxes({ x: { label: 'V in mL', minStep: 10 }, y: { label: tx('Umsatz in %', 'conversion in %'), minStep: 10, format: (v) => num(v, 0) } });
      plotA.setRangePadded([0, 100], [0, p.gs === 'hi' ? 100 : 40], PAD);
    }

    function drawGasPlot(): void {
      const t = th();
      const sysG = gas();
      plotA.begin();
      plotA.grid();
      const pts: [number, number][] = [];
      for (let V = 20; V <= 100; V += 2) pts.push([V, 100 * conversion(sysG, gasEquilibrium(sysG, V))]);
      // Aufgabenmodus: nur der Punkt „jetzt“, der Verlauf erst nach dem Aufdecken
      if (!ctx.hidden) plotA.polyline(pts, { color: t.series[0], width: 2.6 });
      const cNow = 100 * conversion(sysG, gasNow());
      plotA.vline(p.vol, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plotA.point(p.vol, cNow, { color: t.series[4], radius: 6 });
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[0]!;
      g.fillText(p.gs === 'no2' ? tx('zerfallenes N₂O₄ im Gleichgewicht', 'dissociated N₂O₄ at equilibrium') : tx('umgesetztes H₂ im Gleichgewicht', 'converted H₂ at equilibrium'), r.x + r.w - 4, r.y + 20);
      g.fillStyle = t.series[4]!;
      g.fillText(tx('● jetzt', '● now'), r.x + r.w - 4, r.y + 34);
      g.restore();
    }

    function drawGasCard(r: Rect): void {
      const t = th();
      const sysG = gas();
      const w = card(r, t.series[0]!);
      const n = gasNow();
      const V = p.vol;
      w.line(sysG.text, t.text, 700, 12);
      const dn = deltaNu(sysG.species);
      const P = gasPressure(sysG, n, V);
      w.line(
        `V = ${num(V, 0)} mL · p = ${sig(P, 3)} bar · ${sysG.species.map((s, i) => `c(${s.label}) = ${sig(n[i]! / (V / 1000), 3)}`).join(' · ')} mol/L`,
        t.series[0]!,
        600,
        11.5,
      );
      const moving = gasClock < 1;
      if (Math.abs(volFrom - V) > 1e-9) {
        // Direkt nach dem Zusammendrücken: gleiche Stoffmengen, anderes Volumen
        const nOld = gasAmounts(sysG, xiFrom);
        const Q0 = quotient(sysG.species, nOld.map((x) => x / (V / 1000)));
        const dir = direction(Q0, sysG.K, 1e-3);
        const what = V < volFrom ? tx(`Von ${num(volFrom, 0)} auf ${num(V, 0)} mL verkleinert`, `Reduced from ${num(volFrom, 0)} to ${num(V, 0)} mL`) : tx(`Von ${num(volFrom, 0)} auf ${num(V, 0)} mL vergrößert`, `Increased from ${num(volFrom, 0)} to ${num(V, 0)} mL`);
        const pOld = gasPressure(sysG, gasAmounts(sysG, xiFrom), volFrom);
        const pJump = gasPressure(sysG, nOld, V);
        w.line(tx(`Druck: ${sig(pOld, 3)} bar → sofort ${sig(pJump, 3)} bar → nach Einstellung ${sig(gasPressure(sysG, gasAmounts(sysG, xiTo), V), 3)} bar`, `Pressure: ${sig(pOld, 3)} bar → at once ${sig(pJump, 3)} bar → after adjusting ${sig(gasPressure(sysG, gasAmounts(sysG, xiTo), V), 3)} bar`), t.text, 600, 11.5);
        w.line(ctx.hidden ? what : `${what}: Q = ${sig(Q0, 3)} ${dir === 1 ? '<' : dir === -1 ? '>' : '='} K_c = ${sig(sysG.K, 3)}`, t.series[4]!, 600, 11.5);
        // Aufgabenmodus: Die Erklärung wäre die Lösung
        if (!ctx.hidden) w.line(
          dir === 0
            ? tx('Links und rechts gleich viele Gasteilchen: Das Gleichgewicht verschiebt sich nicht. Nur die Konzentrationen steigen oder fallen alle im selben Verhältnis.', 'Same number of gas particles on both sides: the equilibrium does not shift. All concentrations just rise or fall in the same ratio.')
            : dn !== 0 && (dir === 1) === dn > 0
              ? tx(`Das System weicht aus: ${shiftText(dir)} – zur Seite mit mehr Gasteilchen, der Druck sinkt weniger stark.`, `The system responds: ${shiftText(dir)} – to the side with more gas particles, the pressure falls less.`)
              : tx(`Das System weicht aus: ${shiftText(dir)} – zur Seite mit weniger Gasteilchen, der Druck steigt weniger stark.`, `The system responds: ${shiftText(dir)} – to the side with fewer gas particles, the pressure rises less.`),
          t.text,
          500,
          11.5,
        );
      } else {
        w.line(tx('Im Gleichgewicht. Verändere das Volumen.', 'At equilibrium. Change the volume.'), t.muted, 500, 11.5);
      }
      if (moving) w.line(tx('Das Gleichgewicht stellt sich ein …', 'Equilibrium is being established …'), t.muted, 600, 11.5);
      else if (Math.abs(volFrom - V) > 1e-9) w.line(dn === 0 ? tx('K_c und die Lage sind gleich geblieben.', 'K_c and the position have stayed the same.') : tx('K_c bleibt gleich – nur die Lage hat sich verändert.', 'K_c stays the same – only the position has changed.'), t.series[2]!, 600, 11.5);
      w.y += 2;
      if (!ctx.hidden) w.line(sysG.note[ctx.lang], t.muted, 500, 11.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Temperatur                                                     */
    /* -------------------------------------------------------------- */

    function tRange(): [number, number] {
      return tId() === 'nh3' ? [200, 700] : [-20, 100];
    }

    function setupTempPlots(): void {
      const [a, b] = tRange();
      plotA.setAxes({ x: { label: 'ϑ in °C', minStep: tId() === 'nh3' ? 50 : 20 }, y: { label: tx('Produktanteil in %', 'product fraction in %'), format: (v) => num(v, 0) } });
      plotA.setRangePadded([a, b], [0, 100], PAD);
      let lo = Infinity;
      let hi = -Infinity;
      for (let c = a; c <= b; c += (b - a) / 40) {
        const v = Math.log10(tempK(tId(), c + 273.15, p.dh));
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
      if (hi - lo < 1) [lo, hi] = [lo - 0.5, hi + 0.5];
      plotB.setAxes({ x: { label: 'ϑ in °C', minStep: tId() === 'nh3' ? 50 : 20 }, y: { label: 'lg K', format: (v) => num(v, 1) } });
      plotB.setRangePadded([a, b], [Math.floor(lo), Math.ceil(hi)], PAD);
    }

    function drawTempPlots(wide: boolean): void {
      const t = th();
      const [a, b] = tRange();
      const T = tempK0();
      const pts: [number, number][] = [];
      const lg: [number, number][] = [];
      for (let c = a; c <= b + 1e-9; c += (b - a) / 80) {
        pts.push([c, 100 * tempFraction(tId(), c + 273.15, p.dh, p.pb)]);
        lg.push([c, Math.log10(tempK(tId(), c + 273.15, p.dh))]);
      }
      const cNow = T - 273.15;
      plotA.begin();
      plotA.grid();
      // Aufgabenmodus: Kurven und K erst nach dem Aufdecken
      if (!ctx.hidden) plotA.polyline(pts, { color: t.series[0], width: 2.6 });
      plotA.vline(cNow, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plotA.point(cNow, 100 * tempFraction(tId(), T, p.dh, p.pb), { color: t.series[4], radius: 6 });
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[0]!;
      g.fillText(tId() === 'no2' ? tx('zerfallenes N₂O₄ (Kolben 100 mL)', 'dissociated N₂O₄ (100 mL flask)') : tId() === 'nh3' ? tx(`NH₃ im Gas bei ${num(p.pb, 0)} bar`, `NH₃ in the gas at ${num(p.pb, 0)} bar`) : tx('Anteil B', 'fraction of B'), r.x + r.w - 4, r.y + 20);
      g.restore();
      if (!wide) return;
      plotB.begin();
      plotB.grid();
      if (!ctx.hidden) {
        plotB.polyline(lg, { color: t.series[5], width: 2.4 });
        plotB.point(cNow, Math.log10(tempK(tId(), T, p.dh)), { color: t.series[4], radius: 5 });
      }
      plotB.axes();
      plotB.end();
      const rb = plotB.rect;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[5]!;
      g.textBaseline = 'bottom';
      g.fillText(tx('Gleichgewichtskonstante (log.)', 'equilibrium constant (log)'), rb.x + rb.w - 4, rb.y + rb.h - 30);
      g.restore();
    }

    /** Rundkolben mit Stopfen, Kugelmitte (x, y), Radius `rad`; `fill` = Gasfarbe */
    function roundFlask(x: number, y: number, rad: number, fill: string, inside?: () => void): void {
      const g = surface.g;
      const neckW = rad * 0.5;
      const gap = Math.asin(neckW / 2 / rad);
      const neckTop = y - rad * 1.85;
      const outline = () => {
        g.beginPath();
        g.arc(x, y, rad, -Math.PI / 2 + gap, (3 * Math.PI) / 2 - gap);
        g.lineTo(x - neckW / 2, neckTop);
        g.lineTo(x + neckW / 2, neckTop);
        g.closePath();
      };
      g.save();
      outline();
      g.fillStyle = withAlpha(th().dark ? '#dfe6ee' : '#ffffff', 0.86);
      g.fill();
      g.fillStyle = fill;
      g.fill();
      if (inside) {
        g.save();
        g.clip();
        inside();
        g.restore();
      }
      const shine = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, 0, x, y, rad);
      shine.addColorStop(0, 'rgba(255,255,255,0.55)');
      shine.addColorStop(0.35, 'rgba(255,255,255,0.06)');
      shine.addColorStop(1, 'rgba(60,85,110,0.2)');
      outline();
      g.fillStyle = shine;
      g.fill();
      g.strokeStyle = 'rgba(70,95,120,0.75)';
      g.lineWidth = 2;
      g.stroke();
      const cork = g.createLinearGradient(x - neckW / 2, 0, x + neckW / 2, 0);
      cork.addColorStop(0, '#8a5a34');
      cork.addColorStop(0.45, '#c08a58');
      cork.addColorStop(1, '#7a4c2a');
      g.fillStyle = cork;
      roundRect(g, x - neckW * 0.56, neckTop - rad * 0.2, neckW * 1.12, rad * 0.36, 3);
      g.fill();
      g.restore();
    }

    /** Farbe des Gases im Kolben nach c(NO₂) */
    const no2Fill = (frac: number) => withAlpha(TINT.brown, 0.05 + 0.85 * Math.min(1, (2 * frac * 3e-3) / 0.1 / 0.05));

    /** Teilchen in einem Kreis verteilen (feste Plätze) */
    function scatter(cx: number, cy: number, R: number, kinds: string[], rad: number): void {
      const g = surface.g;
      const t = th();
      const n = kinds.length;
      kinds.forEach((k, i) => {
        // Sonnenblumen-Muster: gleichmäßig, ohne Überlappung
        const q = Math.sqrt((i + 0.5) / n) * (R - rad * 2.4);
        const a = i * 2.39996;
        const x = cx + q * Math.cos(a);
        const y = cy + q * Math.sin(a);
        if (!drawGasMolecule(g, k, x, y, rad, a * 1.7, t)) drawSphere(g, x, y, rad * 1.6, speciesColor(k === 'B' ? 1 : 0), { dark: t.dark });
      });
    }

    /** Stoffanteil auf Teilchen verteilen und mischen (feste Reihenfolge) */
    function mixKinds(counts: [string, number][]): string[] {
      const all = counts.flatMap(([k, n]) => Array<string>(Math.max(0, n)).fill(k));
      return all.map((k, i) => ({ k, o: (i * 0.618034 * 7.3 + 0.37) % 1 })).sort((a, b) => a.o - b.o).map((e) => e.k);
    }

    /** Kolben im Bad oder Druckreaktor, dazu Thermometer */
    function drawTempStage(r: Rect): void {
      const g = surface.g;
      const t = th();
      const id = tId();
      const T = tempK0();
      const c = T - 273.15;
      const frac = tempFraction(id, T, p.dh, p.pb);
      const floor = r.y + r.h - 8;
      stage(r, r.y + r.h * 0.74, r.y + r.h);
      const thX = r.x + r.w - 46;
      // helle Karte hinter dem Thermometer
      g.save();
      roundRect(g, thX - 18, r.y + 12, 56, r.h - 24, 10);
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.9);
      g.fill();
      g.restore();
      const [tmin, tmax] = id === 'nh3' ? [0, 700] : [-20, 100];
      drawThermometer(g, { x: thX, top: r.y + 24, bottom: r.y + r.h - 24, theme: t, lang: ctx.lang, value: c, min: tmin, max: tmax, labelStep: id === 'nh3' ? 200 : 20, step: id === 'nh3' ? 50 : 10 });
      const room = thX - 26 - r.x;
      if (id === 'nh3') {
        // Stahlreaktor mit Sichtfenster
        const rh = Math.min(r.h - 56, room * 1.05);
        const rw = Math.min(room - 24, rh * 0.78);
        const cx = r.x + room / 2 + 4;
        const y0 = floor - rh;
        g.save();
        const steel = g.createLinearGradient(cx - rw / 2, 0, cx + rw / 2, 0);
        steel.addColorStop(0, '#4e5967');
        steel.addColorStop(0.22, '#c3ccd6');
        steel.addColorStop(0.5, '#8d99a7');
        steel.addColorStop(0.85, '#5d6875');
        steel.addColorStop(1, '#39434f');
        g.fillStyle = steel;
        // Rohre
        g.fillRect(cx - rw / 2 - 26, y0 + rh * 0.24, 32, 12);
        g.fillRect(cx + rw / 2 - 6, y0 + rh * 0.7, 32, 12);
        roundRect(g, cx - rw / 2, y0, rw, rh, rw * 0.2);
        g.fill();
        // Flansche mit Schrauben
        for (const fy of [y0 + rh * 0.1, y0 + rh * 0.86]) {
          g.fillStyle = steel;
          roundRect(g, cx - rw / 2 - 7, fy, rw + 14, 13, 4);
          g.fill();
          g.strokeStyle = 'rgba(20,28,38,0.45)';
          g.stroke();
          g.fillStyle = '#39434f';
          for (let k = 0; k < 7; k++) {
            g.beginPath();
            g.arc(cx - rw / 2 + 4 + (k * (rw - 8)) / 6, fy + 6.5, 2.4, 0, Math.PI * 2);
            g.fill();
          }
        }
        const R = Math.min(rw * 0.41, rh * 0.33);
        const wy = y0 + rh * 0.52;
        const hot = Math.max(0, Math.min(1, (c - 350) / 350));
        g.beginPath();
        g.arc(cx, wy, R, 0, Math.PI * 2);
        const back = g.createRadialGradient(cx, wy, R * 0.1, cx, wy, R);
        back.addColorStop(0, t.dark ? '#2b3a50' : '#ffffff');
        back.addColorStop(1, t.dark ? '#17202e' : '#dfe8f2');
        g.fillStyle = back;
        g.fill();
        g.fillStyle = withAlpha('#ff7a2e', 0.3 * hot);
        g.fill();
        g.save();
        g.clip();
        const nAll = 32;
        const nNH3 = Math.round(frac * nAll);
        const nN2 = Math.round((nAll - nNH3) / 4);
        scatter(cx, wy, R, mixKinds([['N₂', nN2], ['H₂', nAll - nNH3 - nN2], ['NH₃', nNH3]]), Math.max(3, R * 0.062));
        g.restore();
        g.beginPath();
        g.arc(cx, wy, R, 0, Math.PI * 2);
        g.strokeStyle = '#2f3843';
        g.lineWidth = 6;
        g.stroke();
        g.restore();
        pill(tx(`${num(frac * 100, 1)} % NH₃ · ${num(p.pb, 0)} bar`, `${num(frac * 100, 1)}% NH₃ · ${num(p.pb, 0)} bar`), r.x + 10, r.y + 22, { align: 'left', size: 14 });
        return;
      }
      // Wasserbad auf der Heizplatte (Foto), Kolben darin
      const cold = c <= 5;
      const bh = Math.min(r.h * 0.62, room * 0.78);
      const bw = Math.min(room - 10, bh * 1.32);
      const bx = r.x + 8 + (room - 8 - bw) / 2;
      const by = floor - bh;
      const rad = bh * 0.25;
      const fx = bx + bw * 0.5;
      const fy = by + bh * 0.5 - rad;
      const fill = id === 'no2' ? no2Fill(frac) : withAlpha(speciesColor(0), 0.06);
      const img = image('bath');
      const geo = img ? drawBathPhoto(g, img, bx, by, bw, bh, 'rgba(0,0,0,0)') : null;
      if (!geo) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 2;
        g.strokeRect(bx + bw * 0.12, by + bh * 0.08, bw * 0.76, bh * 0.45);
        g.fillStyle = t.dark ? '#3a3f47' : '#e4e8ec';
        roundRect(g, bx, by + bh * 0.56, bw, bh * 0.42, 8);
        g.fill();
        g.restore();
      }
      roundFlask(fx, fy, rad, fill, () => {
        if (id === 'no2') {
          // 10 Teilchen N₂O₄ am Anfang; jedes zerfallene gibt zwei NO₂
          const d = Math.round(frac * 10);
          scatter(fx, fy, rad, mixKinds([['N₂O₄', 10 - d], ['NO₂', 2 * d]]), Math.max(2.6, rad * 0.075));
        } else {
          const nB = Math.round(frac * 20);
          scatter(fx, fy, rad, mixKinds([['A', 20 - nB], ['B', nB]]), Math.max(3, rad * 0.07));
        }
      });
      // Wasser vor dem Kolben
      const wl = geo ? geo.X(188) : bx + bw * 0.12;
      const wr = geo ? geo.X(714) : bx + bw * 0.88;
      const wt = by + bh * 0.17;
      const wb = by + bh * 0.52;
      g.save();
      roundRect(g, wl, wt, wr - wl, wb - wt, bh * 0.04);
      const wg = g.createLinearGradient(0, wt, 0, wb);
      wg.addColorStop(0, withAlpha(cold ? '#bfe6f6' : '#8fc4ec', 0.34));
      wg.addColorStop(1, withAlpha(cold ? '#86bfdd' : '#5b9fd6', 0.42));
      g.fillStyle = wg;
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(wl + 2, wt);
      g.lineTo(wr - 2, wt);
      g.stroke();
      g.restore();
      const wy = by + bh * 0.17;
      if (cold) {
        // Eiswürfel schwimmen im Bad
        for (let k = 0; k < 7; k++) {
          const s0 = bh * 0.075;
          const x = bx + bw * (0.2 + 0.095 * k + (k > 2 ? 0.02 : 0));
          if (Math.abs(x + s0 / 2 - fx) < rad * 0.75) continue;
          g.save();
          g.translate(x, wy + ((k * 5) % 7) - 2);
          g.rotate((k % 3) * 0.25 - 0.2);
          roundRect(g, -s0 / 2, -s0 / 2, s0, s0, 3);
          g.fillStyle = 'rgba(236,248,255,0.9)';
          g.fill();
          g.strokeStyle = 'rgba(110,160,195,0.8)';
          g.lineWidth = 1.2;
          g.stroke();
          g.restore();
        }
      } else if (c >= 60) {
        // Dampf über dem heißen Wasser
        g.save();
        g.strokeStyle = 'rgba(255,255,255,0.55)';
        g.lineWidth = 5;
        g.lineCap = 'round';
        for (const f of [0.2, 0.3, 0.72, 0.82]) {
          const x = bx + bw * f;
          g.beginPath();
          g.moveTo(x, wy - 6);
          g.bezierCurveTo(x - 9, wy - bh * 0.1, x + 9, wy - bh * 0.16, x, wy - bh * 0.26);
          g.stroke();
        }
        g.restore();
      }
      pill(cold ? tx('Eisbad', 'ice bath') : c >= 60 ? tx('heißes Wasser', 'hot water') : tx('Wasserbad', 'water bath'), r.x + 10, r.y + 22, { align: 'left', size: 14 });
      if (id === 'no2') {
        // derselbe Kolben bei 25 °C zum Vergleich
        const cr = Math.max(15, Math.min(rad * 0.5, (bx + bw * 0.13 - r.x) * 0.9, 30));
        const x = thX - 26 - cr - 8;
        const y = r.y + cr * 2.25 + 14;
        if (x - cr > fx + rad * 0.5) {
          g.save();
          roundRect(g, x - cr - 9, r.y + 12, 2 * cr + 18, y + cr + 24 - r.y - 12, 9);
          g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.9);
          g.fill();
          g.restore();
          roundFlask(x, y, cr, no2Fill(tempFraction('no2', 298.15, 0, p.pb)));
          pill('25 °C', x, y + cr + 12, { size: 12 });
        }
      } else pill(`${num(frac * 100, 0)} % B`, thX - 28, r.y + 22, { align: 'right', size: 14, color: speciesColor(1) });
    }

    function drawTempCard(r: Rect): void {
      const t = th();
      const T = tempK0();
      const c = T - 273.15;
      const id = tId();
      const dH = tempDH(id, p.dh);
      const frac = tempFraction(id, T, p.dh, p.pb);
      const K = tempK(id, T, p.dh);
      const w = card(r, t.series[0]!);
      w.line(id === 'no2' ? 'N₂O₄(g) ⇌ 2 NO₂(g)' : id === 'nh3' ? 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)' : 'A ⇌ B', t.text, 700, 12);
      w.line(`ΔH = ${dH > 0 ? '+' : ''}${num(dH, 1)} kJ/mol (${dH > 0 ? tx('Hinreaktion endotherm', 'forward reaction endothermic') : dH < 0 ? tx('Hinreaktion exotherm', 'forward reaction exothermic') : tx('thermoneutral', 'thermoneutral')})`, dH > 0 ? t.series[1]! : t.series[0]!, 600, 11.5);
      const kNum = ctx.hidden ? '?' : sig(K, 3);
      const kText = id === 'no2' ? `K_c = ${kNum} mol/L` : id === 'nh3' ? `K_p = ${kNum} bar⁻²` : `K = ${kNum}`;
      w.line(`ϑ = ${num(c, 0)} °C · ${kText}`, t.series[0]!, 700, 12);
      w.line(tx(`Produktanteil: ${num(frac * 100, 1)} %`, `Product fraction: ${num(frac * 100, 1)} %`), t.series[4]!, 700, 12);
      if (ctx.hidden) {
        w.done();
        return;
      }
      const ref = id === 'nh3' ? 450 : 25;
      const s = Math.sign(c - ref) * Math.sign(dH);
      w.line(
        Math.abs(c - ref) < 1e-9 || dH === 0
          ? tx(dH === 0 ? 'ΔH = 0: Die Temperatur verschiebt nichts.' : `Bei ${ref} °C als Bezug. Ändere die Temperatur.`, dH === 0 ? 'ΔH = 0: temperature shifts nothing.' : `${ref} °C as reference. Change the temperature.`)
          : tx(
              `${c > ref ? 'Wärmer' : 'Kälter'} als ${ref} °C: Gleichgewicht liegt weiter ${s > 0 ? 'rechts' : 'links'} (${c > ref ? 'endotherme' : 'exotherme'} Richtung begünstigt).`,
              `${c > ref ? 'Warmer' : 'Colder'} than ${ref} °C: equilibrium lies further to the ${s > 0 ? 'right' : 'left'} (${c > ref ? 'endothermic' : 'exothermic'} direction favoured).`,
            ),
        t.text,
        500,
        11.5,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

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
      for (const k of ['q', 'k', 'p', 'f']) ctx.readout(k, null);
      const m = mode();
      if (m === 'konz' && timeline.length) {
        const s = sys();
        ctx.readout('q', sig(quotient(s.species, concAt(shownT).c), 3));
        ctx.readout('k', `${sig(s.K, 3)}${s.unit ? ` ${s.unit}` : ''}`);
      } else if (m === 'druck') {
        const n = gasNow();
        ctx.readout('p', `${sig(gasPressure(gas(), n, p.vol), 3)} bar`);
        ctx.readout('k', sig(gas().K, 3));
        ctx.readout('q', sig(quotient(gas().species, n.map((x) => x / (p.vol / 1000))), 3));
      } else if (m === 'temp') {
        ctx.readout('k', ctx.hidden ? '?' : sig(tempK(tId(), tempK0(), p.dh), 3));
        ctx.readout('f', `${num(100 * tempFraction(tId(), tempK0(), p.dh, p.pb), 1)} %`);
        if (tId() === 'nh3') ctx.readout('p', `${num(p.pb, 0)} bar`);
      }
    }

    function updateAria(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(m === 'konz' ? 'canvasConc' : m === 'druck' ? 'canvasPressure' : m === 'temp' ? 'canvasTemp' : 'canvasQuiz'));
    }

    let uiClock = 0;

    return {
      hiddenChange: () => updateReadouts(),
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
        if (fresh || changed.has('cs')) resetConc();
        if (fresh || changed.has('gs')) resetGas();
        else if (changed.has('vol')) volumeChanged();
        const m = mode();
        if (m === 'konz') setupConcPlots();
        if (m === 'druck') setupGasPlot();
        if (m === 'temp') setupTempPlots();
        updateAria();
        updateReadouts();
        if ((m === 'konz' && shownT < concEnd()) || m === 'druck') {
          if (!prefersReducedMotion()) ctx.clock.play();
        }
      },
      action(id) {
        if (id === 'stoer') {
          applyDisturbance();
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'reset') {
          resetConc();
          setupConcPlots();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const m = mode();
        const h = Math.min(dt, 0.05);
        if (m === 'konz') {
          const end = concEnd();
          const last = steps[steps.length - 1];
          const span = last ? end - last.t : 1;
          shownT = Math.min(end, shownT + (h / ANIM_S) * span);
          if (shownT >= end) ctx.clock.pause();
        } else if (m === 'druck') {
          jiggle += h;
          if (gasClock < 1) {
            gasClock = Math.min(1, gasClock + h / 2.5);
            // erst kurz nur zusammendrücken, dann exponentiell ins neue Gleichgewicht
            const f = gasClock < 0.15 ? 0 : 1 - Math.exp(-((gasClock - 0.15) / 0.85) * 5);
            xiShown = gasClock >= 1 ? xiTo : xiFrom + (xiTo - xiFrom) * f;
          }
          if (prefersReducedMotion()) ctx.clock.pause();
        } else {
          ctx.clock.pause();
          return;
        }
        uiClock += h;
        if (uiClock > 0.25) {
          uiClock = 0;
          updateReadouts();
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plotA.resize();
        plotB.resize();
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'konz') {
          drawConcStage(lo.a);
          drawConcPlots();
          drawConcCard(lo.card);
        } else if (m === 'druck') {
          drawSyringe(lo.a);
          drawGasPlot();
          drawGasCard(lo.card);
        } else {
          const wide = wideOf(W, H);
          drawTempPlots(wide);
          drawTempStage(lo.a);
          drawTempCard(lo.card);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
