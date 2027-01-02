import { defineSimulation, drawCard, Plot, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { FARADAY, type ChemTheme } from '../../../sim-core/chem';
import {
  boundEnergy,
  caseText,
  CELL_IDS,
  cellEnergy,
  cellVoltage,
  checkTask,
  constantAt,
  COUPLING_IDS,
  COUPLINGS,
  couplingData,
  couplingTemperature,
  deltaG,
  equilibriumXi,
  GAS_IDS,
  gibbsCase,
  limitTemperature,
  log10K,
  makeTask,
  METAL_IDS,
  mixtureCurve,
  moleFractions,
  OXIDE_IDS,
  OXIDES,
  oxideData,
  oxideG,
  REACTION_IDS,
  REACTIONS,
  reactionData,
  REDUCER_IDS,
  reductionG,
  rng as makeRng,
  reductionTemperature,
  voltageTempCoeff,
  type CouplingId,
  type GibbsTask,
  type OxideId,
  type ReactionData,
  type ReactionId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'diagramm' | 'gleichgewicht' | 'zelle' | 'kopplung' | 'ellingham' | 'ueben';

interface Layout {
  bars: Rect | null;
  chart: Rect;
  chart2: Rect | null;
  card: Rect | null;
  /** Teilchenbild der Gleichgewichtsmischung. */
  box?: Rect;
}
const NONE: Rect = { x: 0, y: 0, w: 1, h: 1 };

function layoutFor(mode: Mode, w: number, h: number, gas: boolean, quizSide: boolean): Layout {
  const wide = w >= 600 && w / h >= 1.1;
  if (mode === 'diagramm' || mode === 'zelle' || mode === 'kopplung') {
    if (wide) {
      const lw = Math.round(w * 0.38);
      const bh = Math.round(h * 0.5);
      return { bars: { x: 0, y: 0, w: lw, h: bh }, chart: { x: lw, y: 0, w: w - lw, h }, chart2: null, card: { x: 0, y: bh, w: lw, h: h - bh } };
    }
    const bh = Math.round(h * 0.27);
    const ch = Math.round(h * 0.36);
    return { bars: { x: 0, y: 0, w, h: bh }, chart: { x: 0, y: bh, w, h: ch }, chart2: null, card: { x: 0, y: bh + ch, w, h: h - bh - ch } };
  }
  if (mode === 'gleichgewicht') {
    if (wide) {
      const cw = Math.max(240, Math.min(310, Math.round(w * 0.35)));
      const top = gas ? Math.round(h * 0.5) : h;
      const bh = gas ? Math.round(h * 0.36) : 0;
      return {
        bars: null,
        chart: { x: 0, y: 0, w: w - cw, h: top },
        chart2: gas ? { x: 0, y: top, w: w - cw, h: h - top } : null,
        card: { x: w - cw, y: bh, w: cw, h: h - bh },
        box: gas ? { x: w - cw, y: 0, w: cw, h: bh } : undefined,
      };
    }
    const c1 = Math.round(h * (gas ? 0.25 : 0.5));
    const c2 = gas ? Math.round(h * 0.25) : 0;
    const bh = gas ? Math.round(h * 0.17) : 0;
    return {
      bars: null,
      chart: { x: 0, y: 0, w, h: c1 },
      chart2: gas ? { x: 0, y: c1, w, h: c2 } : null,
      card: { x: 0, y: c1 + c2 + bh, w, h: h - c1 - c2 - bh },
      box: gas ? { x: 0, y: c1 + c2, w, h: bh } : undefined,
    };
  }
  if (mode === 'ellingham') {
    if (wide) {
      const cw = Math.max(240, Math.min(300, Math.round(w * 0.34)));
      return { bars: null, chart: { x: 0, y: 0, w: w - cw, h }, chart2: null, card: { x: w - cw, y: 0, w: cw, h } };
    }
    const ch = Math.round(h * 0.58);
    return { bars: null, chart: { x: 0, y: 0, w, h: ch }, chart2: null, card: { x: 0, y: ch, w, h: h - ch } };
  }
  if (!quizSide) return { bars: null, chart: NONE, chart2: null, card: null };
  if (wide) return { bars: null, chart: { x: Math.round(w * 0.56), y: Math.round(h * 0.1), w: Math.round(w * 0.44), h: Math.round(h * 0.78) }, chart2: null, card: null };
  return { bars: null, chart: { x: 0, y: Math.round(h * 0.68), w, h: Math.round(h * 0.3) }, chart2: null, card: null };
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/**
 * Freie Enthalpie: Gibbs-Helmholtz-Gleichung ΔG = ΔH − T · ΔS als Gerade über T,
 * Gleichgewichtskonstante und G(ξ) einer Gasmischung, ΔG = −zFΔE bei
 * galvanischen Zellen, Ellingham-Diagramm der Metallgewinnung und Aufgaben.
 */
export default defineSimulation({
  id: 'freie-enthalpie',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'diagramm', label: L('ΔG = ΔH − T·ΔS', 'ΔG = ΔH − T·ΔS') },
        { value: 'gleichgewicht', label: L('ΔG° und K', 'ΔG° and K') },
        { value: 'zelle', label: L('ΔG und Zellspannung', 'ΔG and cell voltage') },
        { value: 'kopplung', label: L('Gekoppelte Reaktionen', 'Coupled reactions') },
        { value: 'ellingham', label: L('Ellingham (eA)', 'Ellingham (advanced)') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'diagramm',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTION_IDS.filter((id) => !REACTIONS[id].z || id === 'h2o').map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'nh3',
      display: 'menu',
      visibleIf: (v) => v.mode === 'diagramm' || v.mode === 'gleichgewicht',
    },
    {
      key: 'cx',
      type: 'choice',
      label: L('Zelle', 'Cell'),
      options: CELL_IDS.map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'daniell',
      display: 'menu',
      visibleIf: (v) => v.mode === 'zelle',
    },
    {
      key: 'kp',
      type: 'choice',
      label: L('Kopplung', 'Coupling'),
      options: COUPLING_IDS.map((id) => ({ value: id, label: COUPLINGS[id].name })),
      default: 'zno',
      display: 'menu',
      visibleIf: (v) => v.mode === 'kopplung',
    },
    {
      key: 'me',
      type: 'choice',
      label: L('Metalloxid', 'Metal oxide'),
      options: METAL_IDS.map((id) => ({ value: id, label: OXIDES[id].name })),
      default: 'zn',
      display: 'menu',
      visibleIf: (v) => v.mode === 'ellingham',
    },
    {
      key: 're',
      type: 'choice',
      label: L('Reduktionsmittel', 'Reducing agent'),
      options: REDUCER_IDS.map((id) => ({ value: id, label: OXIDES[id].name })),
      default: 'c-co',
      display: 'menu',
      visibleIf: (v) => v.mode === 'ellingham',
    },
    { key: 't', type: 'number', label: L('Temperatur T', 'Temperature T'), min: 50, max: 2500, step: 1, default: 298, unit: 'K', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'gs', type: 'boolean', label: L('Erst vermuten: Gerade verdecken', 'Guess first: hide the line'), default: false, visibleIf: (v) => v.mode === 'diagramm' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'reveal', label: L('Aufdecken', 'Reveal'), primary: true, visibleIf: (v) => v.mode === 'diagramm' && v.gs === true },
    { id: 'room', label: L('25 °C', '25 °C'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'diagramm'
      ? L(
          'ΔG hängt linear von T ab: Achsenabschnitt ΔH, Steigung −ΔS. Wo die Gerade die Null kreuzt, kehrt sich die Richtung um.',
          'ΔG depends linearly on T: intercept ΔH, slope −ΔS. Where the line crosses zero, the direction reverses.',
        )
      : v.mode === 'gleichgewicht'
        ? L(
            'ΔG° sagt, wo das Gleichgewicht liegt: K = e^(−ΔG°/RT). Die Mischung hat ihre kleinste freie Enthalpie im Gleichgewicht.',
            'ΔG° tells where the equilibrium lies: K = e^(−ΔG°/RT). The mixture has its lowest free energy at equilibrium.',
          )
        : v.mode === 'zelle'
          ? L('Die freie Enthalpie ist die Arbeit, die eine Zelle höchstens elektrisch abgeben kann: ΔG = −z · F · ΔE.', 'The free energy is the most work a cell can give out electrically: ΔG = −z · F · ΔE.')
          : v.mode === 'kopplung'
            ? L(
                'Eine endergonische Reaktion kann ablaufen, wenn sie mit einer stärker exergonischen Reaktion gekoppelt ist: Die ΔG-Werte addieren sich.',
                'An endergonic reaction can run if it is coupled to a more strongly exergonic reaction: the ΔG values add up.',
              )
            : v.mode === 'ellingham'
            ? L(
                'Je tiefer die Linie, desto stabiler das Oxid. Ein Stoff mit tieferer Linie kann das Oxid eines Stoffes mit höherer Linie reduzieren.',
                'The lower the line, the more stable the oxide. A substance with a lower line can reduce the oxide of a substance with a higher line.',
              )
            : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  readouts: [
    { key: 'dg', label: L('ΔG', 'ΔG'), spoiler: true },
    { key: 'k', label: L('K', 'K'), spoiler: true },
    { key: 'e', label: L('ΔE', 'ΔE'), spoiler: true },
    { key: 'tl', label: L('Grenztemperatur', 'Limiting temperature'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Ammoniaksynthese', 'Ammonia synthesis'), values: { mode: 'diagramm', rx: 'nh3', t: 298, gs: false } },
    { id: 'lime', label: L('Kalk brennen: erst heiß', 'Lime burning: only when hot'), values: { mode: 'diagramm', rx: 'caco3', t: 1200, gs: false } },
    { id: 'cold', label: L('Kältepack: T·ΔS gewinnt', 'Cold pack: T·ΔS wins'), values: { mode: 'diagramm', rx: 'nh4no3', t: 298, gs: false } },
    { id: 'guess', label: L('Erst vermuten: Boudouard', 'Guess first: Boudouard'), values: { mode: 'diagramm', rx: 'boudouard', t: 800, gs: true } },
    { id: 'n2o4', label: L('N₂O₄ ⇌ 2 NO₂: G(ξ)', 'N₂O₄ ⇌ 2 NO₂: G(ξ)'), values: { mode: 'gleichgewicht', rx: 'n2o4', t: 298 } },
    { id: 'ksp', label: L('Löslichkeitsprodukt aus ΔG°', 'Solubility product from ΔG°'), values: { mode: 'gleichgewicht', rx: 'agcl', t: 298 } },
    { id: 'daniell', label: L('Daniell-Element: 1,10 V', 'Daniell cell: 1.10 V'), values: { mode: 'zelle', cx: 'daniell', t: 298 } },
    { id: 'fuel', label: L('Brennstoffzelle', 'Fuel cell'), values: { mode: 'zelle', cx: 'h2o', t: 298 } },
    { id: 'zinc', label: L('Zinkoxid mit Kohle reduzieren', 'Reducing zinc oxide with carbon'), values: { mode: 'ellingham', me: 'zn', re: 'c-co', t: 1400 } },
    { id: 'iron', label: L('Hochofen: Eisen', 'Blast furnace: iron'), values: { mode: 'ellingham', me: 'fe', re: 'co', t: 1000 } },
    { id: 'couple', label: L('Kopplung: Zinkoxid und Kohle', 'Coupling: zinc oxide and carbon'), values: { mode: 'kopplung', kp: 'zno', t: 1400 } },
    { id: 'atp', label: L('Kopplung mit ATP', 'Coupling with ATP'), values: { mode: 'kopplung', kp: 'g6p', t: 310 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Freie Enthalpie: Diagramme zur Gibbs-Helmholtz-Gleichung',
      canvasLine: 'ΔG in Abhängigkeit von der Temperatur als Gerade, daneben Balken für ΔH, T·ΔS und ΔG',
      canvasEq: 'Logarithmus der Gleichgewichtskonstante über der Temperatur und freie Enthalpie der Mischung über dem Umsatz',
      canvasCell: 'Energiebilanz einer galvanischen Zelle und Zellspannung in Abhängigkeit von der Temperatur',
      canvasEll: 'Ellingham-Diagramm: freie Bildungsenthalpie von Oxiden je mol Sauerstoff über der Temperatur',
      canvasCouple: 'Gekoppelte Reaktionen: freie Enthalpie der beiden Teilreaktionen und der Gesamtreaktion als Balken und über der Temperatur',
      canvasQuiz: 'Übungsaufgabe zur freien Enthalpie',
    },
    en: {
      canvas: 'Gibbs free energy: charts for the Gibbs–Helmholtz equation',
      canvasLine: 'ΔG against temperature as a straight line, beside it bars for ΔH, T·ΔS and ΔG',
      canvasEq: 'Logarithm of the equilibrium constant against temperature and free energy of the mixture against extent of reaction',
      canvasCell: 'Energy balance of a galvanic cell and cell voltage against temperature',
      canvasEll: 'Ellingham diagram: free energy of formation of oxides per mole of oxygen against temperature',
      canvasCouple: 'Coupled reactions: free energy of the two partial reactions and the overall reaction as bars and against temperature',
      canvasQuiz: 'Practice task on Gibbs free energy',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const num = (x: number, d = 1) => fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const rx = () => reactionData(p.rx as ReactionId);
    const isGas = () => GAS_IDS.includes(p.rx as ReactionId);

    let revealed = false;
    let task: GibbsTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const showQuizSide = () => mode() === 'ueben' && task.reaction !== undefined && (verdict === true || tries >= 2);
    const lay = (w: number, h: number) => layoutFor(mode(), w, h, isGas(), showQuizSide());

    const plot = new Plot(surface, { x: [0, 10], y: [0, 10], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart });
    const plot2 = new Plot(surface, { x: [0, 1], y: [0, 10], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart2 ?? NONE });

    plot.addHandle({
      get: () => [p.t, markY()],
      set: (x) => ctx.set({ t: Math.round(Math.max(50, Math.min(2500, x))) }),
      axis: 'x',
      enabled: () => mode() === 'diagramm' || mode() === 'gleichgewicht' || mode() === 'zelle' || mode() === 'ellingham',
      color: () => ctx.theme.series[4]!,
    });

    /** Gerade verdeckt: „Erst vermuten“ bis zum Aufdecken, sonst der Aufgabenmodus. */
    const lineHidden = () => (p.gs ? !revealed : ctx.isHidden('dg'));

    /** Höhe der ziehbaren Temperaturmarke im Diagramm. */
    function markY(): number {
      const m = mode();
      if (m === 'diagramm') return lineHidden() ? 0 : deltaG(rx(), p.t);
      if (m === 'gleichgewicht') return ctx.isHidden('k') ? 0 : Math.max(rng1.y[0], Math.min(rng1.y[1], log10K(rx(), p.t)));
      if (m === 'kopplung') return couplingData(p.kp as CouplingId).total.dG(p.t);
      if (m === 'zelle') return ctx.isHidden('e') ? 0 : cellVoltage(reactionData(p.cx as ReactionId), REACTIONS[p.cx as ReactionId].z!, p.t);
      return oxideG(p.me as OxideId, p.t);
    }

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function niceCeil(x: number): number {
      if (x <= 0) return 1;
      const e = 10 ** Math.floor(Math.log10(x));
      for (const f of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (f * e >= x - 1e-12) return f * e;
      return 10 * e;
    }

    /** K als Text: normal zwischen 10⁻³ und 10⁴, sonst m · 10ⁿ (aus lg K, auch für riesige Werte). */
    function kText(lg: number): string {
      if (lg > -3 && lg < 4) return num(10 ** lg, lg < 0 ? 4 : 3);
      const e = Math.floor(lg);
      return `${num(10 ** (lg - e), 2)} · 10${sup(e)}`;
    }

    /** Zeilenzahl, die wrapText für den Text brauchen würde (mit der aktuellen Schrift). */
    function countLines(t: string, maxW: number): number {
      const g = surface.g;
      let n = 0;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            n++;
            line = word;
          } else line = next;
        }
        n++;
      }
      return n;
    }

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
      let y = box.y + 14;
      const bottom = box.y + box.h - 8;
      return {
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        // Absätze ganz oder gar nicht: Passt ein Absatz nicht mehr ganz, entfällt er (und alle folgenden)
        head(t: string, color = th().series[0]!) {
          g.font = `700 13px ${th().font}`;
          if (y + (countLines(t, maxW) - 1) * 17 + 15 > bottom) {
            y = bottom + 1;
            return;
          }
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, 17) + 2;
        },
        line(t: string, color = th().text, weight = 500, size = 12) {
          g.font = `${weight} ${size}px ${th().font}`;
          if (y + (countLines(t, maxW) - 1) * size * 1.35 + size > bottom) {
            y = bottom + 1;
            return;
          }
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35);
        },
        done() {
          g.restore();
        },
      };
    }

    /** Senkrechte Balken mit gemeinsamer Null-Linie; Werte in kJ/mol. */
    function drawBars(r: Rect, title: string, bars: [number, string, string][]): void {
      const g = surface.g;
      const t = th();
      const pos = Math.max(0, ...bars.map(([v]) => v));
      const neg = Math.max(0, ...bars.map(([v]) => -v));
      const top = niceCeil(Math.max(1, pos + neg) * 1.1);
      const fs = r.w < 300 ? 11 : 12;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(title, r.x + 14, r.y + 8);
      const area = { x: r.x + 14, y: r.y + 46, w: r.w - 28, h: r.h - 46 - 26 };
      const k = (area.h - 36) / top;
      const zeroY = area.y + 18 + Math.max(0.12 * top, pos) * k * (pos + neg > 0 ? 1 : 0.5);
      const bw = Math.min(64, area.w / (bars.length + 1));
      const gap = (area.w - bars.length * bw) / (bars.length + 1);
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(area.x, zeroY);
      g.lineTo(area.x + area.w, zeroY);
      g.stroke();
      bars.forEach(([v, col, label], i) => {
        const x = area.x + gap + i * (bw + gap);
        const vy = zeroY - v * k;
        const y0 = Math.min(zeroY, vy);
        const h = Math.max(1.5, Math.abs(vy - zeroY));
        g.fillStyle = withAlpha(col, t.dark ? 0.75 : 0.82);
        roundRect(g, x, y0, bw, h, 4);
        g.fill();
        g.font = `800 ${fs}px ${t.font}`;
        g.fillStyle = col;
        g.textAlign = 'center';
        g.textBaseline = v >= 0 ? 'bottom' : 'top';
        g.fillText(num(v), x + bw / 2, v >= 0 ? vy - 4 : vy + 4);
        g.font = `700 ${fs - 1}px ${t.font}`;
        g.fillStyle = t.text;
        g.textBaseline = v >= 0 ? 'top' : 'bottom';
        g.fillText(label, x + bw / 2, v >= 0 ? zeroY + 5 : zeroY - 5);
      });
      g.restore();
    }

    /** Kleine Legende oben rechts in einem Plot. */
    function legend(pl: Plot, items: [string, string][]): void {
      const g = surface.g;
      const r = pl.rect;
      g.save();
      g.font = `700 11px ${th().font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      // deckendes Schild, damit keine Linie durch die Schrift läuft
      const wide = Math.max(...items.map(([, text]) => g.measureText(text).width));
      g.fillStyle = withAlpha(th().bg, 0.94);
      roundRect(g, r.x + r.w - wide - 9, r.y - 1, wide + 10, items.length * 14 + 4, 5);
      g.fill();
      items.forEach(([col, text], i) => {
        g.fillStyle = col;
        g.fillText(text, r.x + r.w - 4, r.y + 2 + i * 14);
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Achsen                                                         */
    /* -------------------------------------------------------------- */

    const PAD = { left: 56, right: 16, top: 30, bottom: 30 };
    /** Zuletzt gesetzte Bereiche (ohne Randabstand) für das Zeichnen. */
    let rng2 = { x: [0, 1] as [number, number], y: [0, 10] as [number, number] };
    let rng1 = { x: [0, 10] as [number, number], y: [0, 10] as [number, number] };
    function range1(x: [number, number], y: [number, number]): void {
      rng1 = { x, y };
      plot.setRangePadded(x, y, PAD);
    }

    function lineRange(d: ReactionData): { xmax: number; ymin: number; ymax: number } {
      const tc = limitTemperature(d);
      let xmax = tc !== null ? niceCeil(Math.max(600, tc * 1.8)) : 1500;
      xmax = Math.min(2500, Math.max(xmax, niceCeil(p.t * 1.1)));
      const ys = [d.dH, deltaG(d, xmax), deltaG(d, p.t), 0];
      const lo = Math.min(...ys);
      const hi = Math.max(...ys);
      const span = Math.max(10, hi - lo);
      return { xmax, ymin: lo - span * 0.12, ymax: hi + span * 0.12 };
    }

    function setupPlots(): void {
      const m = mode();
      if (m === 'diagramm' || (m === 'ueben' && task.reaction)) {
        const d = m === 'ueben' ? reactionData(task.reaction!) : rx();
        const T0 = m === 'ueben' ? (task.T ?? 298) : p.t;
        const tc = limitTemperature(d);
        let xmax = tc !== null ? niceCeil(Math.max(600, tc * 1.8)) : 1500;
        xmax = Math.min(2500, Math.max(xmax, niceCeil(T0 * 1.1)));
        const ys = [d.dH, deltaG(d, xmax), deltaG(d, T0), 0];
        const lo = Math.min(...ys);
        const hi = Math.max(...ys);
        const span = Math.max(10, hi - lo);
        plot.setAxes({ x: { label: 'T in K', minStep: 50 }, y: { label: 'ΔG in kJ/mol' } });
        range1([0, xmax], [lo - span * 0.12, hi + span * 0.12]);
      } else if (m === 'gleichgewicht') {
        const d = rx();
        const { xmax } = lineRange(d);
        const lgs = [log10K(d, 200), log10K(d, xmax), log10K(d, p.t), 0];
        let lo = Math.max(-60, Math.min(...lgs));
        let hi = Math.min(60, Math.max(...lgs));
        const span = Math.max(4, hi - lo);
        // unter der Nulllinie genug Platz für die Achsenzahlen und die Beschriftung „K < 1: …“
        lo = Math.min(lo - span * 0.1, -span * 0.6);
        hi += span * 0.1;
        plot.setAxes({ x: { label: 'T in K', minStep: 50 }, y: { label: 'lg K', minStep: 1 } });
        // Bereich ab 0 K, damit die y-Achse mit ihren Zahlen am linken Rand steht; die Kurve beginnt erst bei 100 K
        range1([0, xmax], [lo, hi]);
        if (isGas()) {
          const c = mixtureCurve(p.rx as ReactionId, p.t, 120);
          const ys = c.map(([, y]) => y);
          const a = Math.min(...ys);
          const b = Math.max(...ys, 0);
          const sp = Math.max(1, b - a);
          plot2.setAxes({ x: { label: tx('ξ (Umsatz)', 'ξ (extent)'), minStep: 0.1 }, y: { label: 'G − G(0) in kJ' } });
          rng2 = { x: [0, 1], y: [a - sp * 0.1, b + sp * 0.4] };
          plot2.setRangePadded(rng2.x, rng2.y, PAD);
        }
      } else if (m === 'zelle') {
        const d = reactionData(p.cx as ReactionId);
        const z = REACTIONS[p.cx as ReactionId].z!;
        const xmax = Math.max(400, niceCeil(p.t * 1.1));
        // unter 250 K reicht die Achse bis 0 K, sonst läge die Marke außerhalb
        const xmin = p.t < 260 ? 0 : 250;
        const es = [cellVoltage(d, z, xmin), cellVoltage(d, z, xmax), cellVoltage(d, z, p.t)];
        const lo = Math.min(...es);
        const hi = Math.max(...es);
        const span = Math.max(0.1, hi - lo);
        plot.setAxes({ x: { label: 'T in K', minStep: 25 }, y: { label: 'ΔE in V', format: (v) => num(v, 2) } });
        // Aufgabenmodus: fester Bereich, sonst verrät schon die Achse die Spannung
        if (ctx.isHidden('e')) range1([xmin, xmax], [0, 3]);
        else range1([xmin, xmax], [Math.max(0, lo - span * 0.4), hi + span * 0.4]);
      } else if (m === 'kopplung') {
        const c = COUPLINGS[p.kp as CouplingId];
        const cd = couplingData(p.kp as CouplingId);
        const [x0, x1] = c.range;
        const ys = [0];
        for (const part of [...cd.parts, cd.total]) ys.push(part.dG(x0), part.dG(x1), part.dG(p.t));
        const lo = Math.min(...ys);
        const hi = Math.max(...ys);
        const span = Math.max(10, hi - lo);
        plot.setAxes({ x: { label: 'T in K', minStep: x1 - x0 > 200 ? 100 : 10 }, y: { label: tx('ΔG in kJ', 'ΔG in kJ') } });
        range1([x0, x1], [lo - span * 0.1, hi + span * 0.12]);
      } else if (m === 'ellingham') {
        plot.setAxes({ x: { label: 'T in K', minStep: 250 }, y: { label: tx('ΔG° in kJ je mol O₂', 'ΔG° in kJ per mol O₂'), minStep: 100 } });
        range1([0, 2500], [-1300, 0]);
      }
    }

    function updateReadouts(): void {
      for (const k of ['dg', 'k', 'e', 'tl']) ctx.readout(k, null);
      const m = mode();
      if (m === 'diagramm' || m === 'gleichgewicht') {
        const d = rx();
        if (!(m === 'diagramm' && p.gs && !revealed)) ctx.readout('dg', `${num(deltaG(d, p.t))} kJ/mol (${num(p.t, 0)} K)`);
        if (m === 'gleichgewicht') ctx.readout('k', kText(log10K(d, p.t)));
        const tc = limitTemperature(d);
        if (tc !== null && !(m === 'diagramm' && p.gs && !revealed)) ctx.readout('tl', `${num(tc, 0)} K`);
      } else if (m === 'zelle') {
        const d = reactionData(p.cx as ReactionId);
        const z = REACTIONS[p.cx as ReactionId].z!;
        ctx.readout('dg', `${num(deltaG(d, p.t))} kJ/mol`);
        ctx.readout('e', `${num(cellVoltage(d, z, p.t), 3)} V`);
      } else if (m === 'kopplung') {
        ctx.readout('dg', `${num(couplingData(p.kp as CouplingId).total.dG(p.t))} kJ`);
        const tk = couplingTemperature(p.kp as CouplingId);
        if (tk !== null) ctx.readout('tl', `${num(tk, 0)} K`);
      } else if (m === 'ellingham') {
        ctx.readout('dg', `${num(reductionG(p.me as OxideId, p.re as OxideId, p.t))} kJ/mol O₂`);
        const tr = reductionTemperature(p.me as OxideId, p.re as OxideId);
        if (tr !== null) ctx.readout('tl', `${num(tr, 0)} K`);
      }
    }

    function updateAria(): void {
      const m = mode();
      const key = m === 'diagramm' ? 'canvasLine' : m === 'gleichgewicht' ? 'canvasEq' : m === 'zelle' ? 'canvasCell' : m === 'kopplung' ? 'canvasCouple' : m === 'ellingham' ? 'canvasEll' : 'canvasQuiz';
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    }

    /* -------------------------------------------------------------- */
    /* ΔG = ΔH − T·ΔS                                                 */
    /* -------------------------------------------------------------- */

    /** Gerade ΔG(T) mit exergonischem Bereich, Grenztemperatur und Marke bei T. */
    function drawLine(d: ReactionData, T: number, hidden: boolean): void {
      const t = th();
      const xmax = rng1.x[1];
      const [ylo, yhi] = rng1.y;
      plot.begin();
      plot.grid();
      // exergonischer Bereich unter der Null-Linie leicht grün
      plot.polygon(
        [
          [0, 0],
          [xmax, 0],
          [xmax, ylo],
          [0, ylo],
        ],
        { fill: withAlpha(t.series[2]!, t.dark ? 0.1 : 0.06) },
      );
      plot.vline(T, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      const rising = d.dS < 0;
      plot.text(rising ? xmax : 0, ylo, tx('exergonisch (ΔG < 0)', 'exergonic (ΔG < 0)'), { color: t.series[2], size: 11, weight: 'bold', align: rising ? 'right' : 'left', baseline: 'bottom', offset: [rising ? -6 : 8, -4] });
      // liegt die Nulllinie knapp darunter, rückt die Schrift unter die Zahlen der Achse
      const zeroAt = plot.rect.y + (yhi / (yhi - ylo)) * plot.rect.h;
      const endY = zeroAt - plot.rect.y > -4 && zeroAt - plot.rect.y < 32 ? zeroAt - plot.rect.y + 20 : 18;
      // die gestrichelte Linie bei T soll nicht durch die Schrift laufen
      const lineX = plot.rect.x + (T / xmax) * plot.rect.w;
      const edge = rising ? plot.rect.x + 8 : plot.rect.x + plot.rect.w - 6;
      const crosses = rising ? lineX > edge - 4 && lineX < edge + 134 : lineX < edge + 4 && lineX > edge - 134;
      const endX = !crosses ? (rising ? 8 : -6) : rising ? lineX + 8 - plot.rect.x : lineX - 8 - plot.rect.x - plot.rect.w;
      plot.text(rising ? 0 : xmax, yhi, tx('endergonisch (ΔG > 0)', 'endergonic (ΔG > 0)'), { color: t.series[1], size: 11, weight: 'bold', align: rising ? 'left' : 'right', baseline: 'top', offset: rising ? [endX, 24] : [endX, endY] });
      if (!hidden) {
        plot.segment([0, d.dH], [xmax, deltaG(d, xmax)], { color: t.series[0], width: 3.5 });
        plot.point(0, d.dH, { color: t.series[3], radius: 5 });
        plot.text(0, d.dH, `ΔH = ${num(d.dH)}`, { color: t.series[3], size: 11, weight: 'bold', align: 'left', baseline: 'bottom', offset: [8, -4] });
        const tc = limitTemperature(d);
        if (tc !== null && tc < xmax) {
          plot.point(tc, 0, { color: t.text, radius: 5 });
          plot.text(tc, 0, `${num(tc, 0)} K`, { color: t.text, size: 12, weight: 'bold', align: tc > (rising ? 0.2 : 0.8) * xmax ? 'right' : 'left', baseline: 'bottom', offset: [tc > (rising ? 0.2 : 0.8) * xmax ? -6 : 6, -6] });
        }
        plot.point(T, deltaG(d, T), { color: t.series[4], radius: 6 });
      } else {
        plot.point(0, d.dH, { color: t.series[3], radius: 5 });
        plot.text(0, d.dH, `ΔH = ${num(d.dH)}`, { color: t.series[3], size: 11, weight: 'bold', align: 'left', baseline: 'bottom', offset: [8, -4] });
      }
      plot.axes();
      plot.end();
    }

    function drawDiagramBars(r: Rect): void {
      const t = th();
      const d = rx();
      const hidden = lineHidden();
      const bars: [number, string, string][] = [[d.dH, t.series[3]!, 'ΔH']];
      if (!ctx.isHidden('dg')) bars.push([-boundEnergy(d, p.t), t.series[5]!, '−T·ΔS']);
      if (!hidden) bars.push([deltaG(d, p.t), deltaG(d, p.t) < 0 ? t.series[2]! : t.series[1]!, 'ΔG']);
      drawBars(r, tx(`Bei T = ${num(p.t, 0)} K in kJ/mol`, `At T = ${num(p.t, 0)} K in kJ/mol`), bars);
    }

    function drawDiagramCard(r: Rect): void {
      const t = th();
      const d = rx();
      const hidden = lineHidden();
      const g = deltaG(d, p.t);
      const w = card(r, hidden ? t.series[4]! : g < 0 ? t.series[2]! : t.series[1]!);
      w.line(d.text, t.text, 700, 12);
      w.line(`ΔrH° = ${num(d.dH)} kJ/mol · ΔrS° = ${num(d.dS)} J/(mol·K)`, t.muted, 600, 11);
      w.y += 2;
      if (hidden) {
        w.line(
          tx(
            'Wie verläuft die Gerade ΔG(T)? Sie beginnt bei ΔH; ihre Steigung ist −ΔS. Bei welcher Temperatur kreuzt sie die Null? Dann aufdecken.',
            'How does the line ΔG(T) run? It starts at ΔH; its slope is −ΔS. At what temperature does it cross zero? Then reveal.',
          ),
          t.series[4]!,
          600,
        );
        w.done();
        return;
      }
      w.line(`ΔG = ${num(d.dH)} − ${num(p.t, 0)} · ${d.dS < 0 ? `(${num(d.dS / 1000, 4)})` : num(d.dS / 1000, 4)} = ${num(g)} kJ/mol`, g < 0 ? t.series[2]! : t.series[1]!, 700, 12);
      w.line(g < 0 ? tx('→ exergonisch: läuft freiwillig ab', '→ exergonic: spontaneous') : tx('→ endergonisch: läuft nicht freiwillig ab', '→ endergonic: not spontaneous'), g < 0 ? t.series[2]! : t.series[1]!, 600, 12);
      w.y += 2;
      w.line(caseText(gibbsCase(d.dH, d.dS))[ctx.lang].replace(/^./, (c) => c.toUpperCase()) + (limitTemperature(d) !== null ? ` (T = ΔH/ΔS = ${num(limitTemperature(d)!, 0)} K).` : '.'));
      w.y += 2;
      w.line(REACTIONS[d.id].note[ctx.lang], t.muted, 500, 11);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* ΔG° und K                                                      */
    /* -------------------------------------------------------------- */

    function drawEqChart(): void {
      const t = th();
      const d = rx();
      const [x0, xmax] = rng1.x;
      const [ylo, yhi] = rng1.y;
      plot.begin();
      plot.grid();
      plot.polygon(
        [
          [x0, 0],
          [xmax, 0],
          [xmax, yhi],
          [x0, yhi],
        ],
        { fill: withAlpha(t.series[2]!, t.dark ? 0.08 : 0.05) },
      );
      const pts: [number, number][] = [];
      const tStart = Math.max(x0, 100);
      for (let i = 0; i <= 240; i++) {
        const T = tStart + ((xmax - tStart) * i) / 240;
        const y = log10K(d, T);
        if (y >= ylo - 1 && y <= yhi + 1) pts.push([T, y]);
      }
      const hide = ctx.isHidden('k');
      if (!hide) plot.polyline(pts, { color: t.series[0], width: 3 });
      const tc = limitTemperature(d);
      if (!hide && tc !== null && tc < xmax) {
        // steigt die Kurve, steht die Schrift links vom Punkt, fällt sie, rechts
        const rises = log10K(d, xmax) > log10K(d, Math.max(x0, 100));
        const kLeft = tc > x0 + (rises ? 0.25 : 0.65) * (xmax - x0);
        plot.point(tc, 0, { color: t.text, radius: 4.5 });
        plot.text(tc, 0, `K = 1 (${num(tc, 0)} K)`, { color: t.text, size: 11, weight: 'bold', align: kLeft ? 'right' : 'left', baseline: 'bottom', offset: [kLeft ? -6 : 6, -6] });
      }
      const y = log10K(d, p.t);
      plot.vline(p.t, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      if (!hide && y >= ylo && y <= yhi) plot.point(p.t, y, { color: t.series[4], radius: 6 });
      // Schilder zuletzt, damit keine Linie durch die Schrift läuft
      // fällt die Kurve, sind oben rechts und unten links frei
      const falls = log10K(d, xmax) < log10K(d, Math.max(x0, 100));
      if (yhi > 0) plot.text(falls ? xmax : x0, yhi, tx('K > 1: Produkte überwiegen', 'K > 1: products predominate'), { color: t.series[2], size: 11, weight: 'bold', align: falls ? 'right' : 'left', baseline: 'top', offset: [falls ? -8 : 8, 4] });
      // am unteren Rand, damit sie die Zahlen der T-Achse (auf der Nulllinie) nicht berührt
      if (ylo < 0) plot.text(falls ? x0 : xmax, ylo, tx('K < 1: Edukte überwiegen', 'K < 1: reactants predominate'), { color: t.series[1], size: 11, weight: 'bold', align: falls ? 'left' : 'right', baseline: 'bottom', offset: [falls ? 8 : -8, -4] });
      plot.axes();
      plot.end();
    }

    function drawMixChart(): void {
      const t = th();
      const id = p.rx as ReactionId;
      const c = mixtureCurve(id, p.t, 200);
      const xi = equilibriumXi(id, p.t);
      plot2.begin();
      plot2.grid();
      plot2.segment([0, 0], [1, deltaG(rx(), p.t)], { color: withAlpha(t.muted, 0.8), width: 1.5, dash: [5, 4] });
      if (ctx.isHidden('k')) {
        // Aufgabenmodus: die Lage des Gleichgewichts nicht verraten
        plot2.axes();
        plot2.end();
        legend(plot2, [[t.muted, tx('ohne Mischen: ξ · ΔG°', 'without mixing: ξ · ΔG°')]]);
        return;
      }
      plot2.polyline(c, { color: t.series[0], width: 3 });
      const gMin = c.reduce((a, b) => (b[1] < a[1] ? b : a));
      plot2.vline(xi, { color: withAlpha(t.series[2]!, 0.7), width: 1.2, dash: [4, 4] });
      plot2.point(xi, gMin[1], { color: t.series[2], radius: 6 });
      plot2.text(xi, gMin[1], tx(`Gleichgewicht ξ = ${num(xi, 3)}`, `Equilibrium ξ = ${num(xi, 3)}`), { color: t.series[2], size: 11, weight: 'bold', align: xi > 0.6 ? 'right' : 'left', baseline: xi < 0.2 ? 'bottom' : 'top', offset: [xi > 0.6 ? -8 : 8, xi < 0.2 ? -42 : 6], avoid: 16 });
      plot2.axes();
      plot2.end();
      legend(plot2, [
        [t.series[0]!, tx('G der Mischung', 'G of the mixture')],
        [t.muted, tx('ohne Mischen: ξ · ΔG°', 'without mixing: ξ · ΔG°')],
      ]);
    }

    function drawEqCard(r: Rect): void {
      const t = th();
      const d = rx();
      const g = deltaG(d, p.t);
      const lg = log10K(d, p.t);
      const w = card(r, t.series[0]!);
      w.line(d.text, t.text, 700, 12);
      w.y += 2;
      w.line(`ΔG°(${num(p.t, 0)} K) = ${num(g, 2)} kJ/mol`, g < 0 ? t.series[2]! : t.series[1]!, 700, 13);
      if (ctx.isHidden('k')) {
        w.line('K = e^(−ΔG°/(R·T)) = ?', t.series[0]!, 700, 13);
        w.done();
        return;
      }
      w.line(`K = e^(−ΔG°/(R·T)) = ${kText(lg)}`, t.series[0]!, 700, 13);
      w.line(`lg K = ${num(lg, 2)}`, t.muted, 600, 11);
      w.y += 3;
      w.line(
        lg > 3
          ? tx('Das Gleichgewicht liegt fast ganz auf der Seite der Produkte.', 'The equilibrium lies almost entirely on the side of the products.')
          : lg < -3
            ? tx('Das Gleichgewicht liegt fast ganz auf der Seite der Edukte.', 'The equilibrium lies almost entirely on the side of the reactants.')
            : tx('Edukte und Produkte sind beide merklich vorhanden: ein echtes Gleichgewicht.', 'Reactants and products are both clearly present: a true equilibrium.'),
      );
      if (isGas()) {
        const xi = equilibriumXi(p.rx as ReactionId, p.t);
        const xs = moleFractions(p.rx as ReactionId, p.t, xi);
        w.y += 3;
        w.line(tx('Gleichgewicht bei 1 bar (Stoffmengenanteile):', 'Equilibrium at 1 bar (mole fractions):'), t.text, 700, 12);
        w.line(xs.map((x) => `${x.gas.replace(/(\d)/g, (m) => '₀₁₂₃₄₅₆₇₈₉'[Number(m)]!)} ${num(x.x * 100, 1)} %`).join(' · '), t.text, 500, 12);
        w.y += 2;
        w.line(
          tx(
            'Unten: Die Mischung hat ihre kleinste freie Enthalpie nicht am Ende, sondern dazwischen. Das Mischen selbst senkt G – deshalb bleibt immer etwas Edukt übrig.',
            'Below: the mixture has its lowest free energy not at the end but in between. Mixing itself lowers G – that is why some reactant always remains.',
          ),
          t.muted,
          500,
          11,
        );
      } else {
        w.y += 2;
        w.line(REACTIONS[d.id].note[ctx.lang], t.muted, 500, 11);
      }
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* ΔG und Zellspannung                                            */
    /* -------------------------------------------------------------- */

    function drawCellBars(r: Rect): void {
      const t = th();
      const d = reactionData(p.cx as ReactionId);
      const e = cellEnergy(d, p.t);
      drawBars(r, tx(`Energie je Formelumsatz in kJ/mol (${num(p.t, 0)} K)`, `Energy per formula conversion in kJ/mol (${num(p.t, 0)} K)`), [
        [d.dH, t.series[3]!, 'ΔH'],
        [-e.work, t.series[0]!, tx('ΔG', 'ΔG')],
        ...(ctx.isHidden('e') ? [] : ([[e.heat, t.series[5]!, 'T·ΔS']] as [number, string, string][])),
      ]);
    }

    function drawCellChart(): void {
      const t = th();
      const id = p.cx as ReactionId;
      const d = reactionData(id);
      const z = REACTIONS[id].z!;
      const [x0, x1] = rng1.x;
      plot.begin();
      plot.grid();
      const hide = ctx.isHidden('e');
      if (!hide) plot.segment([x0, cellVoltage(d, z, x0)], [x1, cellVoltage(d, z, x1)], { color: t.series[0], width: 3 });
      plot.vline(298.15, { color: withAlpha(t.muted, 0.6), width: 1, dash: [3, 4] });
      plot.vline(p.t, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      if (!hide) plot.point(p.t, cellVoltage(d, z, p.t), { color: t.series[4], radius: 6 });
      if (!hide) plot.text(p.t, cellVoltage(d, z, p.t), `${num(cellVoltage(d, z, p.t), 3)} V`, { color: t.series[4], size: 12, weight: 'bold', align: 'left', baseline: 'bottom', offset: [8, -6] });
      plot.axes();
      plot.end();
      legend(plot, [
        [t.muted, tx('Zellspannung ΔE in V über T in K', 'Cell voltage ΔE in V against T in K')],
        [t.series[0]!, `dE/dT = ΔS/(zF) = ${num(voltageTempCoeff(d, z), 3)} mV/K`],
      ]);
    }

    function drawCellCard(r: Rect): void {
      const t = th();
      const id = p.cx as ReactionId;
      const d = reactionData(id);
      const z = REACTIONS[id].z!;
      const g = deltaG(d, p.t);
      const E = cellVoltage(d, z, p.t);
      const w = card(r, t.series[0]!);
      w.line(d.text, t.text, 700, 12);
      w.line(`z = ${z}`, t.muted, 600, 11);
      w.y += 2;
      if (ctx.isHidden('e')) {
        w.line('ΔE = −ΔG / (z · F) = ?', t.series[0]!, 700, 12);
        w.done();
        return;
      }
      w.line(`ΔE = −ΔG / (z · F) = ${num(-g * 1000, 0)} J/mol / (${z} · ${num(FARADAY, 0)} C/mol) = ${num(E, 3)} V`, t.series[0]!, 700, 12);
      w.y += 2;
      const eff = (g / d.dH) * 100;
      w.line(
        d.dS < 0
          ? tx(
              `Höchstens ${num(eff, 0)} % von ΔH sind als elektrische Arbeit nutzbar; T·ΔS = ${num(boundEnergy(d, p.t))} kJ/mol gehen auch im besten Fall als Wärme an die Umgebung.`,
              `At most ${num(eff, 0)} % of ΔH can be used as electrical work; T·ΔS = ${num(boundEnergy(d, p.t))} kJ/mol go to the surroundings as heat even in the best case.`,
            )
          : tx(
              `Hier ist ΔS > 0: Die Zelle kann sogar mehr Arbeit abgeben als ΔH (${num(eff, 0)} %), sie nimmt dazu Wärme aus der Umgebung auf.`,
              `Here ΔS > 0: the cell can even give out more work than ΔH (${num(eff, 0)} %); it takes heat from the surroundings for this.`,
            ),
      );
      w.y += 2;
      w.line(REACTIONS[id].note[ctx.lang], t.muted, 500, 11);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Teilchenbild der Gleichgewichtsmischung                        */
    /* -------------------------------------------------------------- */

    /** Feste Plätze für die Teilchen (gleich bei jeder Temperatur, damit nur die Sorten wechseln). */
    const SPOTS: [number, number][] = (() => {
      const r = makeRng(7);
      const pts: [number, number][] = [];
      for (let tries = 0; pts.length < 40 && tries < 4000; tries++) {
        const c: [number, number] = [0.06 + r() * 0.88, 0.1 + r() * 0.8];
        if (pts.every(([x, y]) => (x - c[0]) ** 2 + ((y - c[1]) * 0.6) ** 2 > 0.012)) pts.push(c);
      }
      return pts;
    })();

    /** Gerundete Teilchenzahlen (Methode der größten Reste) für insgesamt n Teilchen. */
    function counts(fr: number[], n: number): number[] {
      const raw = fr.map((f) => f * n);
      const c = raw.map(Math.floor);
      let rest = n - c.reduce((a, b) => a + b, 0);
      const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
      for (const [, i] of order) if (rest-- > 0) c[i]! += 1;
      return c;
    }

    const SUB = '₀₁₂₃₄₅₆₇₈₉';
    const subs = (f: string) => f.replace(/\d/g, (m) => SUB[Number(m)]!);

    /** Zahl der Atome einer einfachen Formel wie N2O4 (für die Teilchengröße). */
    function atomCount(f: string): number {
      let n = 0;
      for (const [, , k] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) n += k ? Number(k) : 1;
      return n;
    }

    function drawMolecules(r: Rect): void {
      const g = surface.g;
      const t = th();
      const id = p.rx as ReactionId;
      const xi = equilibriumXi(id, p.t);
      const fr = moleFractions(id, p.t, xi);
      const n = r.h < 140 ? 24 : 34;
      const c = counts(
        fr.map((f) => f.x),
        n,
      );
      const box = { x: r.x + 10, y: r.y + 28, w: r.w - 20, h: r.h - 36 };
      g.save();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx(`Teilchenbild im Gleichgewicht (${num(p.t, 0)} K)`, `Particle picture at equilibrium (${num(p.t, 0)} K)`), r.x + 12, r.y + 8);
      g.strokeStyle = withAlpha(t.muted, 0.7);
      g.lineWidth = 1.5;
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.stroke();
      if (ctx.isHidden('k')) {
        g.font = `700 28px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('?', box.x + box.w / 2, box.y + box.h / 2);
        g.restore();
        return;
      }
      // Legende rechts oben im Kasten
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      fr.forEach((f, i) => {
        g.fillStyle = t.series[i === 0 ? 1 : i === 1 ? 0 : 2]!;
        g.fillText(`${subs(f.gas.replace(/\(g\)$/, ''))}: ${c[i]}`, box.x + box.w - 8, box.y + 6 + i * 14);
      });
      const unit = Math.min(box.w, box.h * 2.2);
      let k = 0;
      fr.forEach((f, i) => {
        const col = t.series[i === 0 ? 1 : i === 1 ? 0 : 2]!;
        const atoms = atomCount(f.gas.replace(/\(g\)$/, ''));
        const rad = Math.max(3, Math.min(9, unit * (0.012 + 0.004 * Math.sqrt(atoms))));
        for (let j = 0; j < c[i]!; j++, k++) {
          const [sx, sy] = SPOTS[k % SPOTS.length]!;
          const x = box.x + 6 + sx * (box.w - 80);
          const y = box.y + 4 + sy * (box.h - 8);
          g.beginPath();
          g.arc(x, y, rad, 0, Math.PI * 2);
          g.fillStyle = withAlpha(col, t.dark ? 0.8 : 0.85);
          g.fill();
          if (atoms > 2) {
            // zweites „Atom“ andeuten: größere Moleküle sind länglich
            g.beginPath();
            g.arc(x + rad * 0.9, y - rad * 0.35, rad * 0.75, 0, Math.PI * 2);
            g.fill();
          }
        }
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Gekoppelte Reaktionen                                          */
    /* -------------------------------------------------------------- */

    function drawCoupleBars(r: Rect): void {
      const t = th();
      const cd = couplingData(p.kp as CouplingId);
      const a = cd.parts[0].dG(p.t);
      const b = cd.parts[1].dG(p.t);
      const sum = cd.total.dG(p.t);
      drawBars(r, tx(`ΔG bei ${num(p.t, 0)} K in kJ`, `ΔG at ${num(p.t, 0)} K in kJ`), [
        [a, a < 0 ? t.series[2]! : t.series[1]!, tx('Teil 1', 'Part 1')],
        [b, b < 0 ? t.series[2]! : t.series[1]!, tx('Teil 2', 'Part 2')],
        [sum, t.series[0]!, tx('gesamt', 'total')],
      ]);
    }

    function drawCoupleChart(): void {
      const t = th();
      const id = p.kp as CouplingId;
      const cd = couplingData(id);
      const [x0, x1] = rng1.x;
      const [ylo] = rng1.y;
      plot.begin();
      plot.grid();
      plot.polygon(
        [
          [x0, 0],
          [x1, 0],
          [x1, ylo],
          [x0, ylo],
        ],
        { fill: withAlpha(t.series[2]!, t.dark ? 0.1 : 0.06) },
      );
      const lines: [typeof cd.total, string, number, number[] | undefined][] = [
        [cd.parts[0], t.series[3]!, 2, [7, 4]],
        [cd.parts[1], t.series[5]!, 2, [7, 4]],
        [cd.total, t.series[0]!, 3.5, undefined],
      ];
      for (const [part, col, wid, dash] of lines) plot.segment([x0, part.dG(x0)], [x1, part.dG(x1)], { color: col, width: wid, dash });
      const tk = couplingTemperature(id);
      if (tk !== null && tk > x0 && tk < x1) {
        plot.point(tk, 0, { color: t.text, radius: 5 });
        plot.text(tk, 0, `${num(tk, 0)} K`, { color: t.text, size: 12, weight: 'bold', align: 'left', baseline: 'bottom', offset: [6, -6] });
      }
      plot.vline(p.t, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      plot.point(p.t, cd.total.dG(p.t), { color: t.series[4], radius: 6 });
      plot.axes();
      plot.end();
      legend(plot, [
        [t.series[3]!, tx('Teil 1 (endergonisch)', 'Part 1 (endergonic)')],
        [t.series[5]!, tx('Teil 2 (treibt an)', 'Part 2 (driving)')],
        [t.series[0]!, tx('gesamt = Teil 1 + Teil 2', 'total = part 1 + part 2')],
      ]);
    }

    function drawCoupleCard(r: Rect): void {
      const t = th();
      const id = p.kp as CouplingId;
      const cd = couplingData(id);
      const sum = cd.total.dG(p.t);
      const w = card(r, sum < 0 ? t.series[2]! : t.series[1]!);
      const sign = (x: number) => (x > 0 ? `+${num(x)}` : num(x));
      w.line(`1: ${cd.parts[0].text[ctx.lang]}`, t.series[3]!, 700, 12);
      w.line(`ΔG = ${sign(cd.parts[0].dG(p.t))} kJ`, t.muted, 600, 11);
      w.line(`2: ${cd.parts[1].text[ctx.lang]}`, t.series[5]!, 700, 12);
      w.line(`ΔG = ${sign(cd.parts[1].dG(p.t))} kJ`, t.muted, 600, 11);
      w.y += 2;
      w.line(`Σ: ${cd.total.text[ctx.lang]}`, t.series[0]!, 700, 12);
      w.line(`ΔG = ${sign(cd.parts[0].dG(p.t))} ${cd.parts[1].dG(p.t) < 0 ? '−' : '+'} ${num(Math.abs(cd.parts[1].dG(p.t)))} = ${sign(sum)} kJ`, sum < 0 ? t.series[2]! : t.series[1]!, 700, 12);
      w.line(sum < 0 ? tx('→ gekoppelt läuft die Reaktion freiwillig ab', '→ coupled, the reaction runs by itself') : tx('→ auch gekoppelt nicht freiwillig', '→ not spontaneous even when coupled'), sum < 0 ? t.series[2]! : t.series[1]!, 600, 12);
      w.y += 2;
      w.line(COUPLINGS[id].note[ctx.lang], t.muted, 500, 11);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Ellingham                                                      */
    /* -------------------------------------------------------------- */

    function oxideColor(id: OxideId): string {
      const s = th().series;
      const map: Record<OxideId, string> = { cu: s[3]!, fe: s[1]!, zn: s[5]!, h2: s[0]!, co: s[4]!, 'c-co': th().text, 'c-co2': th().muted, al: s[0]!, mg: s[2]!, ca: s[4]! };
      return map[id];
    }

    function drawEllingham(): void {
      const t = th();
      const me = p.me as OxideId;
      const re = p.re as OxideId;
      plot.begin();
      plot.grid();
      for (const id of OXIDE_IDS) {
        const sel = id === me || id === re;
        const col = oxideColor(id);
        plot.segment([0, oxideG(id, 0)], [2500, oxideG(id, 2500)], {
          color: sel ? col : withAlpha(col, 0.35),
          width: sel ? 3.5 : 1.6,
          dash: OXIDES[id].reducer ? [7, 4] : undefined,
        });
      }
      // Namen erst nach allen Linien; die gewählten zuerst, die anderen weichen ihnen aus
      const top = plot.rect.h < 450 ? -190 : -130;
      for (const id of [...OXIDE_IDS].sort((a, b) => Number(b === me || b === re) - Number(a === me || a === re))) {
        const sel = id === me || id === re;
        const col = oxideColor(id);
        // Beschriftung am rechten Rand (bzw. bei T, wo die Linie im Bild ist)
        const yEnd = oxideG(id, 2500);
        const dd = oxideData(id);
        const yL = Math.max(-1300, Math.min(top, yEnd));
        const xL = yL === yEnd ? 2500 : ((dd.dH - yL) * 1000) / dd.dS;
        // die gewählte fallende Linie wird weiter links beschriftet, abseits der Namen am rechten Rand
        const inner = sel && dd.dS > 0;
        plot.text(inner ? 1800 : xL, inner ? oxideG(id, 1800) : yL, OXIDES[id].name[ctx.lang], { color: sel ? col : withAlpha(col, 0.7), size: sel ? 12 : 10, weight: sel ? 'bold' : '600', align: 'right', baseline: dd.dS > 0 ? 'top' : 'bottom', offset: [sel && p.t > 2350 ? -14 : -4, dd.dS > 0 ? 6 : -3], avoid: 14 });
      }
      const tr = reductionTemperature(me, re);
      if (tr !== null && tr < 2500) {
        plot.point(tr, oxideG(me, tr), { color: t.text, radius: 5.5 });
      }
      plot.vline(p.t, { color: withAlpha(t.series[4]!, 0.8), width: 1.5, dash: [5, 4] });
      plot.point(p.t, oxideG(me, p.t), { color: oxideColor(me), radius: 5 });
      plot.point(p.t, oxideG(re, p.t), { color: oxideColor(re), radius: 5 });
      plot.axes();
      plot.end();
    }

    function drawEllinghamCard(r: Rect): void {
      const t = th();
      const me = p.me as OxideId;
      const re = p.re as OxideId;
      const dg = reductionG(me, re, p.t);
      const tr = reductionTemperature(me, re);
      const ok = dg < 0;
      const w = card(r, ctx.isHidden('dg') ? t.series[0]! : ok ? t.series[2]! : t.series[1]!);
      w.head(tx('Je mol O₂', 'Per mol O₂'));
      w.line(`${OXIDES[me].label}: ΔG° = ${num(oxideG(me, p.t), 0)} kJ`, oxideColor(me), 700, 12);
      w.line(`${OXIDES[re].label}: ΔG° = ${num(oxideG(re, p.t), 0)} kJ`, oxideColor(re), 700, 12);
      w.y += 3;
      if (!ctx.isHidden('dg')) w.line(
        ok
          ? tx(
              `Bei ${num(p.t, 0)} K kann ${OXIDES[re].name.de} das Oxid von ${OXIDES[me].name.de} reduzieren: ΔG = ${num(dg, 0)} kJ je mol O₂.`,
              `At ${num(p.t, 0)} K ${OXIDES[re].name.en.toLowerCase()} can reduce the oxide of ${OXIDES[me].name.en.toLowerCase()}: ΔG = ${num(dg, 0)} kJ per mol O₂.`,
            )
          : tx(
              `Bei ${num(p.t, 0)} K reicht ${OXIDES[re].name.de} nicht: Die Linie liegt höher (ΔG = +${num(dg, 0)} kJ je mol O₂).`,
              `At ${num(p.t, 0)} K ${OXIDES[re].name.en.toLowerCase()} is not enough: its line lies higher (ΔG = +${num(dg, 0)} kJ per mol O₂).`,
            ),
        ok ? t.series[2]! : t.series[1]!,
        700,
        12,
      );
      if (tr !== null && tr < 2500 && !ctx.isHidden('tl')) w.line(tx(`Die Linien schneiden sich bei ${num(tr, 0)} K (${num(tr - 273.15, 0)} °C).`, `The lines cross at ${num(tr, 0)} K (${num(tr - 273.15, 0)} °C).`));
      w.y += 3;
      w.line(
        tx(
          'Fast alle Metalllinien steigen (ΔS < 0: Sauerstoffgas wird gebunden). Nur 2 C + O₂ → 2 CO fällt, weil dabei Gas entsteht. Deshalb reduziert Koks bei genügend hoher Temperatur viele Metalloxide.',
          'Almost all metal lines rise (ΔS < 0: oxygen gas is bound). Only 2 C + O₂ → 2 CO falls, because gas is formed. That is why coke reduces many metal oxides at a high enough temperature.',
        ),
        t.muted,
        500,
        11,
      );
      w.line(tx('Modell: ΔH, ΔS konstant; Schmelzen und Sieden der Metalle nicht berücksichtigt.', 'Model: ΔH, ΔS constant; melting and boiling of the metals not included.'), t.muted, 500, 10);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const side = showQuizSide();
      const wide = W >= 600 && W / H >= 1.1;
      const room = sheet.draw(wide && side ? W * 0.54 : W, H, {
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
      }, side && !wide ? lay(W, H).chart.y : undefined);
      if (!room) return;
      if (side && task.reaction) drawLine(reactionData(task.reaction), task.T ?? 298, false);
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
      setupPlots();
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (changed.has('rx') || changed.has('gs') || changed.has('mode')) revealed = false;
        setupPlots();
        updateAria();
        updateReadouts();
      },
      action(id) {
        if (id === 'reveal') revealed = true;
        else if (id === 'room') {
          ctx.set({ t: 298 });
          return;
        } else if (id === 'check') runCheck();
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
        const lo = lay(W, H);
        plot.resize();
        plot2.resize();
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'diagramm') {
          drawLine(rx(), p.t, lineHidden());
          if (lo.bars) drawDiagramBars(lo.bars);
          if (lo.card) drawDiagramCard(lo.card);
        } else if (m === 'gleichgewicht') {
          drawEqChart();
          if (lo.chart2) drawMixChart();
          if (lo.box) drawMolecules(lo.box);
          if (lo.card) drawEqCard(lo.card);
        } else if (m === 'kopplung') {
          drawCoupleChart();
          if (lo.bars) drawCoupleBars(lo.bars);
          if (lo.card) drawCoupleCard(lo.card);
        } else if (m === 'zelle') {
          drawCellChart();
          if (lo.bars) drawCellBars(lo.bars);
          if (lo.card) drawCellCard(lo.card);
        } else {
          drawEllingham();
          if (lo.card) drawEllinghamCard(lo.card);
        }
      },
      // Achsenbereich der Zellspannung hängt vom Aufgabenmodus ab
      hiddenChange: setupPlots,
      destroy: () => surface.destroy(),
    };
  },
});
