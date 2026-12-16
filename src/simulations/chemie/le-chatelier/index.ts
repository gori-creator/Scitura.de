import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawAtom, drawSphere, drawTestTube, drawThermometer, type ChemTheme } from '../../../sim-core/chem';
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

const L = (de: string, en: string) => ({ de, en });

/** Aufbau der Gasteilchen im Kolbenprober aus Atomkugeln (Abstände in Atomradien; Atomfarben des Kerns) */
const GAS_MOLECULES: Record<string, readonly (readonly [string, number, number, number])[]> = {
  // N₂O₄: zwei N-Atome, an jedem zwei O-Atome (Symbol, dx, dy, Radiusfaktor)
  'N₂O₄': [['N', -0.75, 0, 1], ['N', 0.75, 0, 1], ['O', -1.6, -1.2, 1], ['O', -1.6, 1.2, 1], ['O', 1.6, -1.2, 1], ['O', 1.6, 1.2, 1]],
  'NO₂': [['N', 0, -0.5, 1], ['O', -1.05, 0.75, 1], ['O', 1.05, 0.75, 1]],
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
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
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

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect | null } {
      const wide = wideOf(w, h);
      const m = mode();
      if (m === 'konz') {
        if (wide) {
          const cw = Math.max(250, Math.min(300, Math.round(w * 0.36)));
          const h1 = Math.round(h * 0.58);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.3);
        const h2 = Math.round(h * 0.2);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'druck') {
        if (wide) {
          const lw = Math.round(w * 0.52);
          const h1 = Math.round(h * 0.56);
          return { a: { x: 0, y: 0, w: lw, h: h1 }, b: { x: lw, y: 0, w: w - lw, h: h1 }, c: { x: 0, y: h1, w, h: h - h1 } };
        }
        const h1 = Math.round(h * 0.3);
        const h2 = Math.round(h * 0.28);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'temp') {
        if (wide) {
          const lw = Math.round(w * 0.42);
          const h1 = Math.round(h * 0.5);
          return { a: { x: 0, y: 0, w: lw, h }, b: { x: lw, y: 0, w: w - lw, h: h1 }, c: { x: lw, y: h1, w: w - lw, h: h - h1 } };
        }
        const h1 = Math.round(h * 0.56);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h - h1 }, c: null };
      }
      return { a: { x: 0, y: 0, w: 1, h: 1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: null };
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
      region: (w, h) => (mode() === 'konz' ? layout(w, h).a : mode() === 'druck' || mode() === 'temp' ? layout(w, h).b : hidden),
    });
    const plotB = new Plot(surface, {
      x: [0, 10],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'konz' ? layout(w, h).b : mode() === 'temp' && wideOf(w, h) ? layout(w, h).c! : hidden),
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
      steps.push({ t: now.t, d, before: now.c, after });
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
      g.font = `700 11px ${t.font}`;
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
        g.fillText(`${'①②③④⑤'[k]}`, px, r.y + 4);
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
      g.font = `700 11px ${t.font}`;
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
        const amount = last.d === 'dil' ? 1 : p.amt / 100;
        w.line(`${'①②③④⑤'[k]} ${disturbanceText(s, last.d, amount)}`, t.text, 700, 11.5);
        const Q1 = quotient(s.species, last.after);
        const dir = direction(Q1, s.K, 1e-3);
        const shift = dir === 0 ? tx('Q bleibt gleich K: keine Verschiebung.', 'Q stays equal to K: no shift.') : `${tx('Zwang', 'Constraint')}: Q = ${sig(Q1, 3)} ${dir === 1 ? '<' : '>'} K → ${tx('Ausweichen', 'response')} ${shiftText(dir)}`;
        w.line(shift, dir === 0 ? t.muted : t.series[4]!, 600, 11.5);
        const done = shownT >= concEnd() - 1e-9;
        w.line(done ? tx('Neues Gleichgewicht erreicht. K ist gleich geblieben.', 'New equilibrium reached. K has stayed the same.') : tx('Das System reagiert …', 'The system is reacting …'), done ? t.series[2]! : t.muted, 600, 11.5);
      }
      w.y += 4;
      // Stoffebene: Reagenzgläser oder Balken
      if (s.colored >= 0 && w.room(110)) {
        const g = surface.g;
        const ref = start[s.colored]!;
        const amount = (c: number) => Math.min(1, c / (2.2 * ref));
        const tubeH = Math.min(100, w.bottom - w.y - 18);
        const y0 = w.y + tubeH;
        const drawTube = (x: number, c: number, label: string) => {
          const a = amount(c);
          const col = withAlpha(TINT.red, 0.08 + 0.85 * a);
          drawTestTube(g, { x, y: y0, h: tubeH, theme: t, level: 0.62, liquid: col });
          g.font = `600 10.5px ${t.font}`;
          g.fillStyle = t.muted;
          g.textAlign = 'center';
          g.textBaseline = 'top';
          g.fillText(label, x, y0 + 4);
        };
        drawTube(w.x + 30, ref, tx('Vergleich', 'reference'));
        drawTube(w.x + 100, cur.c[s.colored]!, tx('jetzt', 'now'));
        g.textAlign = 'left';
        g.textBaseline = 'top';
        g.font = `600 11px ${t.font}`;
        g.fillStyle = t.text;
        const ty = wrapText(`c([Fe(SCN)]²⁺) = ${sig(cur.c[s.colored]! * 1000, 3)} mmol/L`, w.x + 140, w.y + 10, w.maxW - 140, 15);
        let ey = ty;
        if (w.maxW - 140 >= 120) {
          g.fillStyle = t.muted;
          g.font = `500 10.5px ${t.font}`;
          ey = wrapText(tx('Vergleich: dieselbe Lösung vor der ersten Störung', 'Reference: the same solution before the first disturbance'), w.x + 140, ty + 6, w.maxW - 140, 14);
        }
        w.y = Math.max(y0 + 20, ey + 4);
      } else if (w.room(80)) {
        const g = surface.g;
        const n = s.species.length;
        const bw = Math.min(40, (w.maxW - 10) / n - 10);
        const top = Math.max(...start, ...cur.c) * 1.1;
        const hMax = Math.min(70, w.bottom - w.y - 34);
        const y0 = w.y + hMax + 12;
        s.species.forEach((sp, i) => {
          const x = w.x + i * (bw + 12);
          const h0 = (start[i]! / top) * hMax;
          const h1 = (cur.c[i]! / top) * hMax;
          g.fillStyle = withAlpha(speciesColor(i), 0.22);
          g.fillRect(x, y0 - h0, bw, h0);
          g.fillStyle = speciesColor(i);
          g.fillRect(x + bw * 0.2, y0 - h1, bw * 0.6, Math.max(1, h1));
          g.font = `600 10px ${t.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'top';
          g.fillStyle = t.text;
          g.fillText(sp.label.length > 6 ? sp.label.slice(0, 6) + '…' : sp.label, x + bw / 2, y0 + 3);
        });
        g.textAlign = 'left';
        g.fillStyle = t.muted;
        g.fillText(tx('hell: Start · kräftig: jetzt', 'light: start · strong: now'), w.x, y0 + 17);
        w.y = y0 + 34;
      }
      w.line(s.note[ctx.lang], t.muted, 500, 10.5);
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
      const pad = 18;
      const barrelX = r.x + pad + 16;
      const maxLen = r.w - 2 * pad - 70;
      const barrelH = Math.min(r.h * 0.42, 92);
      const cy = r.y + r.h * 0.5;
      const top = cy - barrelH / 2;
      const len = (V / 100) * maxLen;
      g.save();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('Kolbenprober (verschlossen)', 'Gas syringe (sealed)'), r.x + pad, r.y + 8);
      // Gasraum mit Farbe
      const ci = sysG.colored;
      const ref = gasEquilibrium(sysG, 100)[ci]! / 0.1;
      const cCol = n[ci]! / (V / 1000);
      const a = Math.min(1, cCol / (4 * ref));
      g.fillStyle = withAlpha(TINT[sysG.tint], 0.05 + 0.75 * a);
      g.fillRect(barrelX, top, len, barrelH);
      // Glaszylinder
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 2;
      roundRect(g, barrelX - 14, top - 4, maxLen + 22, barrelH + 8, 6);
      g.stroke();
      // Spitze, verschlossen
      g.fillStyle = withAlpha(t.muted, 0.8);
      roundRect(g, barrelX - 26, cy - 7, 14, 14, 3);
      g.fill();
      // Skala
      g.fillStyle = t.muted;
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1;
      g.font = `500 9.5px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let v = 0; v <= 100; v += 10) {
        const x = barrelX + (v / 100) * maxLen;
        g.beginPath();
        g.moveTo(x, top - 4);
        g.lineTo(x, top + (v % 50 === 0 ? 8 : 4));
        g.stroke();
        if (v % 20 === 0) g.fillText(String(v), x, top + barrelH + 8);
      }
      g.fillText('mL', barrelX + maxLen + 18, top + barrelH + 8);
      // Kolben
      const px = barrelX + len;
      g.fillStyle = t.dark ? '#5b6676' : '#9aa5b4';
      g.fillRect(px, top + 2, 10, barrelH - 4);
      g.fillStyle = withAlpha(t.muted, 0.55);
      g.fillRect(px + 10, cy - 5, r.x + r.w - pad - px - 20, 10);
      g.fillStyle = t.dark ? '#5b6676' : '#9aa5b4';
      roundRect(g, r.x + r.w - pad - 12, cy - barrelH * 0.35, 10, barrelH * 0.7, 3);
      g.fill();
      // Teilchen (Teilchenebene): Plätze fest, Sorten nach Anzahl
      const counts = n.map((v) => Math.round(v / SLOT));
      const rnd = (k: number) => {
        const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      let slot = 0;
      const rad = Math.max(3.2, Math.min(5.5, barrelH / 16)) * 0.9;
      g.save();
      g.beginPath();
      g.rect(barrelX + 2, top + 2, len - 4, barrelH - 4);
      g.clip();
      counts.forEach((cnt, i) => {
        const nuAbs = Math.abs(sysG.species[i]!.nu);
        void nuAbs;
        for (let k = 0; k < cnt; k++, slot++) {
          const u = rnd(slot * 2 + 1);
          const v = rnd(slot * 2 + 2);
          const ph = rnd(slot * 3 + 7) * 6.28;
          const x = barrelX + 6 + u * (len - 12) + Math.sin(jiggle * 2.1 + ph) * 2.5;
          const y = top + 6 + v * (barrelH - 12) + Math.cos(jiggle * 1.7 + ph) * 2.5;
          const col = i === sysG.colored ? TINT[sysG.tint] : speciesColor(i);
          // Atomkugeln im Kern-Stil; NO₂ ist braun (Hinweis im Text), die Atome behalten die Atomfarben
          if (!drawGasMolecule(g, sysG.species[i]!.label, x, y, rad, ph, t)) drawSphere(g, x, y, Math.max(0, rad * 1.05), col, { dark: t.dark });
        }
      });
      g.restore();
      // Legende
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      let lx = r.x + pad;
      const ly = top + barrelH + 24;
      sysG.species.forEach((sp, i) => {
        // kleines Abbild des Teilchens statt eines farbigen Punkts (gleiche Atomkugeln wie im Zylinder)
        if (!drawGasMolecule(g, sp.label, lx + 9, ly + 6, 3.4, 0, t)) drawSphere(g, lx + 9, ly + 6, 4, i === sysG.colored ? TINT[sysG.tint] : speciesColor(i), { dark: t.dark });
        g.fillStyle = t.text;
        const label = `${sp.label}: ${counts[i]}`;
        g.fillText(label, lx + 22, ly);
        lx += 22 + g.measureText(label).width + 12;
      });
      g.fillStyle = t.muted;
      g.font = `500 10px ${t.font}`;
      g.fillText(tx('1 Teilchen im Bild = 0,1 mmol', '1 particle in the picture = 0.1 mmol'), r.x + pad, ly + 15);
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
      plotA.polyline(pts, { color: t.series[0], width: 2.6 });
      const cNow = 100 * conversion(sysG, gasNow());
      plotA.vline(p.vol, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plotA.point(p.vol, cNow, { color: t.series[4], radius: 6 });
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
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
        w.line(`${what}: Q = ${sig(Q0, 3)} ${dir === 1 ? '<' : dir === -1 ? '>' : '='} K_c = ${sig(sysG.K, 3)}`, t.series[4]!, 600, 11.5);
        w.line(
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
      w.line(moving ? tx('Das Gleichgewicht stellt sich ein …', 'Equilibrium is being established …') : tx('K_c bleibt gleich – nur die Lage hat sich verändert.', 'K_c stays the same – only the position has changed.'), moving ? t.muted : t.series[2]!, 600, 11.5);
      w.y += 2;
      w.line(sysG.note[ctx.lang], t.muted, 500, 10.5);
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
      plotA.polyline(pts, { color: t.series[0], width: 2.6 });
      plotA.vline(cNow, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plotA.point(cNow, 100 * tempFraction(tId(), T, p.dh, p.pb), { color: t.series[4], radius: 6 });
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[0]!;
      g.fillText(tId() === 'no2' ? tx('zerfallenes N₂O₄ (Kolben 100 mL)', 'dissociated N₂O₄ (100 mL flask)') : tId() === 'nh3' ? tx(`NH₃ im Gas bei ${num(p.pb, 0)} bar`, `NH₃ in the gas at ${num(p.pb, 0)} bar`) : tx('Anteil B', 'fraction of B'), r.x + r.w - 4, r.y + 20);
      g.restore();
      if (!wide) return;
      plotB.begin();
      plotB.grid();
      plotB.polyline(lg, { color: t.series[5], width: 2.4 });
      plotB.point(cNow, Math.log10(tempK(tId(), T, p.dh)), { color: t.series[4], radius: 5 });
      plotB.axes();
      plotB.end();
      const rb = plotB.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[5]!;
      g.textBaseline = 'bottom';
      g.fillText(tx('Gleichgewichtskonstante (log.)', 'equilibrium constant (log)'), rb.x + rb.w - 4, rb.y + rb.h - 30);
      g.restore();
    }

    function drawBath(r: Rect): void {
      const g = surface.g;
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
      const kText = id === 'no2' ? `K_c = ${sig(K, 3)} mol/L` : id === 'nh3' ? `K_p = ${sig(K, 3)} bar⁻²` : `K = ${sig(K, 3)}`;
      w.line(`ϑ = ${num(c, 0)} °C · ${kText}`, t.series[0]!, 700, 12);
      w.line(tx(`Produktanteil: ${num(frac * 100, 1)} %`, `Product fraction: ${num(frac * 100, 1)} %`), t.series[4]!, 700, 12);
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
      // Wasserbad mit Kolben und Thermometer (Stoffebene)
      const g2 = g;
      const space = w.bottom - w.y - 8;
      if (space > 90) {
        const bathH = Math.min(150, space);
        const bathW = Math.min(170, w.maxW - 50);
        const bx = w.x + 4;
        const by = w.bottom - bathH;
        const cold = c <= 5;
        const hot = c >= 60 && id !== 'nh3';
        g2.save();
        g2.fillStyle = withAlpha(cold ? t.series[5]! : hot ? t.series[1]! : t.series[0]!, t.dark ? 0.22 : 0.14);
        roundRect(g2, bx, by + bathH * 0.3, bathW, bathH * 0.7, 6);
        g2.fill();
        g2.strokeStyle = withAlpha(t.text, 0.45);
        g2.lineWidth = 1.5;
        g2.beginPath();
        g2.moveTo(bx, by + bathH * 0.22);
        g2.lineTo(bx, by + bathH);
        g2.lineTo(bx + bathW, by + bathH);
        g2.lineTo(bx + bathW, by + bathH * 0.22);
        g2.stroke();
        if (cold) {
          g2.fillStyle = withAlpha(t.text, 0.25);
          for (let k = 0; k < 5; k++) {
            roundRect(g2, bx + 8 + k * (bathW / 5.5), by + bathH * 0.34 + (k % 2) * 6, 14, 11, 3);
            g2.fill();
          }
        }
        // Kolben
        const fr = bathH * 0.26;
        const fx = bx + bathW * 0.45;
        const fcy = by + bathH - fr - 8;
        const neckW = fr * 0.5;
        const gap = Math.asin(neckW / 2 / fr);
        const neckTop = fcy - fr * Math.cos(gap) - fr * 0.9;
        g2.beginPath();
        g2.arc(fx, fcy, fr, -Math.PI / 2 + gap, (3 * Math.PI) / 2 - gap);
        g2.lineTo(fx - neckW / 2, neckTop);
        g2.lineTo(fx + neckW / 2, neckTop);
        g2.closePath();
        if (id === 'no2') {
          // Farbe nach c(NO₂) im Kolben
          const cNO2 = (2 * frac * 3e-3) / 0.1;
          g2.fillStyle = withAlpha(TINT.brown, 0.05 + 0.85 * Math.min(1, cNO2 / 0.05));
        } else if (id === 'model') {
          g2.fillStyle = withAlpha(frac > 0.5 ? speciesColor(1) : speciesColor(0), 0.15 + 0.6 * Math.abs(frac - 0.5) * 2);
        } else {
          g2.fillStyle = withAlpha(t.muted, 0.08);
        }
        g2.fill();
        g2.strokeStyle = withAlpha(t.text, 0.6);
        g2.lineWidth = 2;
        g2.stroke();
        g2.fillStyle = withAlpha(t.muted, 0.85);
        roundRect(g2, fx - neckW / 2 - 2, neckTop - 8, neckW + 4, 10, 2);
        g2.fill();
        if (id !== 'no2') {
          // Anteile als Kreisausschnitt im Kolben
          g2.beginPath();
          g2.moveTo(fx, fcy);
          g2.arc(fx, fcy, fr * 0.6, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
          g2.closePath();
          g2.fillStyle = speciesColor(id === 'nh3' ? 2 : 1);
          g2.fill();
          g2.font = `700 10px ${t.font}`;
          g2.fillStyle = t.text;
          g2.textAlign = 'center';
          g2.textBaseline = 'top';
          g2.fillText(id === 'nh3' ? 'NH₃' : 'B', fx, fcy + fr * 0.62);
        }
        g2.restore();
        const [tmin, tmax] = id === 'nh3' ? [0, 700] : [-20, 100];
        drawThermometer(g2, { x: bx + bathW + 22, top: by - 8, bottom: by + bathH, theme: t, lang: ctx.lang, value: c, min: tmin, max: tmax, labelStep: id === 'nh3' ? 200 : 20, step: id === 'nh3' ? 50 : 10 });
      }
      w.done();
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
      y = wrapText(task.text[ctx.lang], pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[ctx.lang]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y = wrapText(ans ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}` : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'), pad, y, maxW, (narrow ? 13 : 15) * 1.35) + 6;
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
          wrapText(task.solution[ctx.lang], pad, y, maxW, (narrow ? 13 : 14) * 1.4);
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
        ctx.readout('k', sig(tempK(tId(), tempK0(), p.dh), 3));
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'konz') {
          drawConcPlots();
          if (lo.c) drawConcCard(lo.c);
        } else if (m === 'druck') {
          drawSyringe(lo.a);
          drawGasPlot();
          if (lo.c) drawGasCard(lo.c);
        } else {
          const wide = wideOf(W, H);
          drawTempPlots(wide);
          drawBath(lo.a);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
