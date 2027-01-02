import { defineSimulation, drawCard, measureSubText, Plot, prefersReducedMotion, roundRect, subText, Surface, TaskSheet, withAlpha, type Rect, type SubTextStyle } from '../../../sim-core';
import { drawSphere, labelColorOn, type ChemTheme, drawVessel, mixColor, roundProfile } from '../../../sim-core/chem';
import {
  BOX_H,
  BOX_W,
  checkTask,
  countKinds,
  initSiphon,
  siphonEquilibrium,
  siphonK,
  siphonRound,
  tubeFraction,
  type SiphonState,
  direction,
  equilibrium,
  initParticles,
  kcUnit,
  kineticRun,
  makeTask,
  particleEquilibrium,
  particleRates,
  quotient,
  REACTION_IDS,
  REACTIONS,
  reactionInfo,
  settleTime,
  stepParticles,
  yieldFraction,
  type EqTask,
  type KineticPoint,
  type ParticleState,
  type ReactionId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'teilchen' | 'modell' | 'verlauf' | 'mwg' | 'ueben';

/** Farben der Teilchensorten A, B, C, D (Theme-Reihen). */
const KIND_SERIES = [1, 0, 2, 3] as const;

/**
 * Chemisches Gleichgewicht: dynamisches Gleichgewicht im Teilchenmodell,
 * Konzentrations- und Geschwindigkeitsverlauf von beiden Seiten,
 * Massenwirkungsgesetz mit Reaktionsquotient und Versuchsreihe, Aufgaben.
 */
export default defineSimulation({
  id: 'gleichgewicht',
  animated: true,
  animatedIf: (v) => v.mode === 'teilchen' || v.mode === 'modell' || v.mode === 'verlauf',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teilchen', label: L('Teilchen', 'Particles') },
        { value: 'modell', label: L('Stechheber-Modell', 'Siphon model') },
        { value: 'verlauf', label: L('Zeitverlauf', 'Over time') },
        { value: 'mwg', label: L('Massenwirkungsgesetz', 'Law of mass action') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teilchen',
    },
    { key: 'na', type: 'number', label: L('Start: Teilchen A und B', 'Start: particles A and B'), min: 0, max: 60, step: 1, default: 40, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'nc', type: 'number', label: L('Start: Teilchen C und D', 'Start: particles C and D'), min: 0, max: 60, step: 1, default: 0, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'pf', type: 'number', label: L('Reaktionschance hin', 'Reaction chance forward'), min: 0.05, max: 1, step: 0.05, default: 0.6, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'pr', type: 'number', label: L('Reaktionschance rück', 'Reaction chance back'), min: 0.05, max: 1, step: 0.05, default: 0.2, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'da', type: 'number', label: L('Rohr in Zylinder A (Innen-⌀)', 'Tube in cylinder A (inner ⌀)'), min: 4, max: 20, step: 1, default: 12, unit: 'mm', visibleIf: (v) => v.mode === 'modell' },
    { key: 'db', type: 'number', label: L('Rohr in Zylinder B (Innen-⌀)', 'Tube in cylinder B (inner ⌀)'), min: 4, max: 20, step: 1, default: 8, unit: 'mm', visibleIf: (v) => v.mode === 'modell' },
    {
      key: 'sv',
      type: 'choice',
      label: L('Am Anfang voll', 'Full at the start'),
      options: [
        { value: 'a', label: L('Zylinder A', 'Cylinder A') },
        { value: 'b', label: L('Zylinder B', 'Cylinder B') },
      ],
      default: 'a',
      visibleIf: (v) => v.mode === 'modell',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTION_IDS.map((id) => ({ value: id, label: REACTIONS[id].name })),
      default: 'ester',
      display: 'menu',
      visibleIf: (v) => v.mode === 'verlauf' || v.mode === 'mwg',
    },
    { key: 'k', type: 'number', label: L('K der Modellreaktion', 'K of the model reaction'), min: 0.1, max: 10, step: 0.1, default: 1, visibleIf: (v) => (v.mode === 'verlauf' || v.mode === 'mwg') && v.rx === 'model' },
    { key: 'cat', type: 'boolean', label: L('Katalysator', 'Catalyst'), default: false, visibleIf: (v) => v.mode === 'verlauf' },
    { key: 'both', type: 'boolean', label: L('Auch von rechts starten', 'Also start from the right'), default: true, visibleIf: (v) => v.mode === 'verlauf' },
    { key: 'a', type: 'number', label: L('Start Stoff 1', 'Start substance 1'), min: 0, max: 100, step: 1, default: 50, unit: '%', visibleIf: (v) => v.mode === 'mwg' },
    { key: 'b', type: 'number', label: L('Start Stoff 2', 'Start substance 2'), min: 0, max: 100, step: 1, default: 50, unit: '%', visibleIf: (v) => v.mode === 'mwg' && v.rx !== 'no2' },
    { key: 'c', type: 'number', label: L('Start Stoff 3', 'Start substance 3'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'mwg' },
    { key: 'd', type: 'number', label: L('Start Stoff 4', 'Start substance 4'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'mwg' && (v.rx === 'ester' || v.rx === 'model') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'reset', label: L('Neu starten', 'Restart'), primary: true, visibleIf: (v) => v.mode === 'teilchen' || v.mode === 'modell' || v.mode === 'verlauf' },
    { id: 'record', label: L('Versuch eintragen', 'Record experiment'), primary: true, visibleIf: (v) => v.mode === 'mwg' },
    { id: 'clear', label: L('Tabelle leeren', 'Clear table'), visibleIf: (v) => v.mode === 'mwg' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'teilchen'
      ? L(
          'Treffen A und B aufeinander, entstehen manchmal C und D – und umgekehrt. Beobachte, wie sich die Zahlen einpendeln, obwohl ständig weiter Teilchen reagieren.',
          'When A meets B, C and D are sometimes formed – and vice versa. Watch the numbers level off even though particles keep reacting all the time.',
        )
      : v.mode === 'modell'
        ? L(
            'In jeder Runde wird mit beiden Rohren gleichzeitig Wasser umgefüllt. Am Ende ändern sich die Füllhöhen nicht mehr – obwohl weiter umgefüllt wird.',
            'In each round water is transferred with both tubes at the same time. In the end the levels no longer change – although transferring goes on.',
          )
      : v.mode === 'verlauf'
        ? L(
            'Die Hinreaktion wird langsamer, die Rückreaktion schneller, bis beide gleich schnell sind. Von links und von rechts gestartet endet alles im selben Gleichgewicht.',
            'The forward reaction slows down, the back reaction speeds up, until both are equally fast. Starting from the left or the right, everything ends in the same equilibrium.',
          )
        : v.mode === 'mwg'
          ? L(
              'Stelle verschiedene Startmengen ein und trage die Versuche ein: Die Gleichgewichtskonzentrationen ändern sich, K_c bleibt gleich.',
              'Set different starting amounts and record the experiments: the equilibrium concentrations change, K_c stays the same.',
            )
          : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  readouts: [
    { key: 'q', label: L('Q', 'Q') },
    { key: 'k', label: L('K_c', 'K_c'), spoiler: true },
    { key: 'vf', label: L('Hinreaktionen je s', 'Forward reactions per s') },
    { key: 'vr', label: L('Rückreaktionen je s', 'Back reactions per s') },
  ],
  presets: [
    { id: 'start', label: L('Dynamisches Gleichgewicht', 'Dynamic equilibrium'), values: { mode: 'teilchen', na: 40, nc: 0, pf: 0.6, pr: 0.2 } },
    { id: 'back', label: L('Von rechts: nur C und D', 'From the right: only C and D'), values: { mode: 'teilchen', na: 0, nc: 40, pf: 0.6, pr: 0.2 } },
    { id: 'even', label: L('Gleiche Chancen hin und rück', 'Equal chances forward and back'), values: { mode: 'teilchen', na: 40, nc: 0, pf: 0.4, pr: 0.4 } },
    { id: 'siphon', label: L('Stechheber: dicke und dünne Röhre', 'Siphon: wide and narrow tube'), values: { mode: 'modell', da: 12, db: 8, sv: 'a' } },
    { id: 'ester', label: L('Veresterung von beiden Seiten', 'Esterification from both sides'), values: { mode: 'verlauf', rx: 'ester', both: true, cat: false } },
    { id: 'cat', label: L('Katalysator: nur schneller', 'Catalyst: only faster'), values: { mode: 'verlauf', rx: 'ester', both: false, cat: true } },
    { id: 'hi', label: L('Iodwasserstoff: Farbe verblasst', 'Hydrogen iodide: colour fades'), values: { mode: 'verlauf', rx: 'hi', both: true, cat: false } },
    { id: 'mwg', label: L('K_c bleibt gleich', 'K_c stays the same'), values: { mode: 'mwg', rx: 'ester', a: 50, b: 50, c: 0, d: 0 } },
    { id: 'excess', label: L('Alkohol im Überschuss', 'Excess alcohol'), values: { mode: 'mwg', rx: 'ester', a: 25, b: 100, c: 0, d: 0 } },
    { id: 'no2', label: L('NO₂: braunes Gas', 'NO₂: brown gas'), values: { mode: 'mwg', rx: 'no2', a: 50, b: 0, c: 0, d: 0 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Chemisches Gleichgewicht',
      canvasParticles: 'Teilchen A, B, C und D in einem Kasten, die miteinander reagieren; daneben die Zahl der Teilchen über der Zeit und die Zahl der Hin- und Rückreaktionen',
      canvasSiphon: 'Zwei Messzylinder, zwischen denen mit zwei Glasrohren Wasser umgefüllt wird, daneben die Wasservolumen über den Runden',
      canvasTime: 'Konzentrationen und Reaktionsgeschwindigkeiten von Hin- und Rückreaktion über der Zeit, Start von links und von rechts',
      canvasMwg: 'Startkonzentrationen und Gleichgewichtskonzentrationen als Balken, Reaktionsquotient und Gleichgewichtskonstante, Tabelle der Versuche',
      canvasQuiz: 'Übungsaufgabe zum chemischen Gleichgewicht',
    },
    en: {
      canvas: 'Chemical equilibrium',
      canvasParticles: 'Particles A, B, C and D in a box reacting with each other; beside it the number of particles over time and the number of forward and back reactions',
      canvasSiphon: 'Two measuring cylinders between which water is transferred with two glass tubes, beside it the water volumes over the rounds',
      canvasTime: 'Concentrations and rates of the forward and back reactions over time, starting from the left and from the right',
      canvasMwg: 'Starting and equilibrium concentrations as bars, reaction quotient and equilibrium constant, table of experiments',
      canvasQuiz: 'Practice task on chemical equilibrium',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const num = (x: number, d = 2) => fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const rxId = () => p.rx as ReactionId;
    const K = () => (rxId() === 'model' ? p.k : REACTIONS[rxId()].K);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;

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

    let seed = 1;
    const CYL_D = 40;
    const V_TOTAL = 100;
    let siphon: SiphonState = initSiphon(V_TOTAL, 0);
    let siphonClock = 0;
    let parts: ParticleState = initParticles([40, 40, 0, 0], seed);
    let runL: KineticPoint[] = [];
    let runR: KineticPoint[] = [];
    let tEnd = 10;
    let progress = 1;
    let experiments: { c0: number[]; c: number[]; K: number }[] = [];
    let task: EqTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const showQuizSide = () => mode() === 'ueben' && task.show !== undefined && (verdict === true || tries >= 2);

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect | null } {
      const wide = wideOf(w, h);
      const m = mode();
      if (m === 'teilchen' || m === 'modell') {
        if (wide) {
          const lw = Math.round(w * 0.5);
          return { a: { x: 0, y: 0, w: lw, h: Math.round(h * 0.62) }, b: { x: lw, y: 0, w: w - lw, h: Math.round(h * 0.62) }, c: { x: 0, y: Math.round(h * 0.62), w, h: h - Math.round(h * 0.62) } };
        }
        const h1 = Math.round(h * 0.37);
        const h2 = Math.round(h * 0.26);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'verlauf') {
        if (wide) {
          const cw = Math.max(240, Math.min(300, Math.round(w * 0.33)));
          const h1 = Math.round(h * 0.55);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.33);
        const h2 = Math.round(h * 0.25);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'mwg') {
        if (wide) {
          const lw = Math.round(w * 0.5);
          const h1 = Math.round(h * 0.72);
          return { a: { x: 0, y: 0, w: lw, h: h1 }, b: { x: 0, y: h1, w: lw, h: h - h1 }, c: { x: lw, y: 0, w: w - lw, h } };
        }
        const h1 = Math.round(h * 0.33);
        const h2 = Math.round(h * 0.17);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (wide) return { a: { x: Math.round(w * 0.56), y: Math.round(h * 0.08), w: Math.round(w * 0.44), h: Math.round(h * 0.6) }, b: { x: 0, y: 0, w: 1, h: 1 }, c: null };
      return { a: { x: 0, y: Math.round(h * 0.68), w, h: Math.round(h * 0.3) }, b: { x: 0, y: 0, w: 1, h: 1 }, c: null };
    }

    const PAD = { left: 52, right: 14, top: 30, bottom: 30 };
    const plotA = new Plot(surface, {
      x: [0, 10],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'teilchen' || mode() === 'modell' ? layout(w, h).b : mode() === 'verlauf' ? layout(w, h).a : { x: 0, y: 0, w: 1, h: 1 }),
    });
    const plotB = new Plot(surface, {
      x: [0, 10],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'verlauf' ? layout(w, h).b : { x: 0, y: 0, w: 1, h: 1 }),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    /** Schrift des Kontexts als Stil für Texte mit Index („K_c“). */
    function subStyle(): SubTextStyle {
      const g = surface.g;
      const m = /^(?:(\d+|bold|normal) )?([\d.]+)px (.+)$/.exec(g.font);
      return { weight: m?.[1] ?? 400, size: m ? Number(m[2]) : 12, family: m?.[3] ?? th().font, color: String(g.fillStyle), align: g.textAlign, baseline: g.textBaseline };
    }
    const textWidth = (t: string): number => {
      const g = surface.g;
      if (!t.includes('_')) return g.measureText(t).width;
      const font = g.font;
      const w = measureSubText(g, t, subStyle());
      g.font = font;
      return w;
    };
    /** fillText, das „K_c“ mit tiefgestelltem Index zeichnet. */
    function put(t: string, x: number, y: number): void {
      const g = surface.g;
      if (!t.includes('_')) return g.fillText(t, x, y);
      const font = g.font;
      subText(g, t, x, y, subStyle());
      g.font = font;
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, bottom = Infinity): number {
      const g = surface.g;
      const lines: string[] = [];
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (textWidth(next) > maxW && line) {
            lines.push(line);
            line = word;
          } else line = next;
        }
        lines.push(line);
      }
      // Nur so viele Zeilen, wie in die Karte passen; sonst endet die letzte mit „…“
      const fit = Math.max(1, Math.min(lines.length, Math.floor((bottom - y) / lh)));
      for (let i = 0; i < fit; i++) {
        let line = lines[i]!;
        if (i === fit - 1 && fit < lines.length) {
          while (line.includes(' ') && textWidth(`${line} …`) > maxW) line = line.slice(0, line.lastIndexOf(' '));
          line += ' …';
        }
        if (line) put(line, x, y);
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
          y = wrapText(t, x, y, maxW, size * 1.35, bottom + size * 0.35);
        },
        done() {
          g.restore();
        },
      };
    }

    function speciesColor(i: number): string {
      return th().series[KIND_SERIES[i % 4]!]!;
    }

    /** Startkonzentrationen aus den Reglern (in mol/L). */
    function startConc(): number[] {
      const id = rxId();
      const sp = reactionInfo(id).species;
      const cmax = REACTIONS[id].cmax;
      const vals = [p.a, p.b, p.c, p.d];
      // Regler „Stoff 1 … 4“ der Reihe nach; bei weniger Teilnehmern fallen Regler weg
      const map = sp.length === 4 ? [0, 1, 2, 3] : sp.length === 3 ? [0, 1, 2] : [0, 2];
      return sp.map((_, i) => (vals[map[i]!]! / 100) * cmax);
    }

    /* -------------------------------------------------------------- */
    /* Teilchen                                                       */
    /* -------------------------------------------------------------- */

    function resetParticles(): void {
      seed += 1;
      parts = initParticles([p.na, p.na, p.nc, p.nc], seed);
      if (prefersReducedMotion()) for (let i = 0; i < 1200; i++) stepParticles(parts, 1 / 30, p.pf, p.pr);
    }

    function drawParticleBox(r: Rect): void {
      const g = surface.g;
      const t = th();
      const pad = 14;
      const titleH = 26;
      const availW = r.w - 2 * pad;
      const availH = r.h - titleH - pad - 8;
      const s = Math.min(availW / BOX_W, availH / BOX_H);
      const bw = BOX_W * s;
      const bh = BOX_H * s;
      const bx = r.x + (r.w - bw) / 2;
      const by = r.y + titleH + 4;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('Teilchenmodell: A + B ⇌ C + D', 'Particle model: A + B ⇌ C + D'), r.x + pad, r.y + 8);
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, bx, by, bw, bh, 8);
      g.fill();
      g.strokeStyle = withAlpha(t.muted, 0.8);
      g.lineWidth = 2;
      g.stroke();
      const rad = Math.max(4, Math.min(9, s * 0.024));
      const labels = ['A', 'B', 'C', 'D'];
      // Kasten innen: Teilchen werden samt Radius auf das Innere begrenzt
      g.save();
      roundRect(g, bx, by, bw, bh, 8);
      g.clip();
      for (const q of parts.particles) {
        const x = Math.min(bx + bw - rad - 1, Math.max(bx + rad + 1, bx + q.x * s));
        const y = Math.min(by + bh - rad - 1, Math.max(by + rad + 1, by + q.y * s));
        if (q.flash < 0.35) {
          g.beginPath();
          g.arc(x, y, Math.max(0, rad + 7 * (1 - q.flash / 0.35)), 0, Math.PI * 2);
          g.fillStyle = withAlpha(t.series[4]!, 0.35 * (1 - q.flash / 0.35));
          g.fill();
        }
        const col = speciesColor(q.kind);
        drawSphere(g, x, y, rad, col, { dark: t.dark });
        if (rad >= 6) {
          g.fillStyle = labelColorOn(col, t);
          g.font = `800 ${Math.round(rad * 1.2)}px ${t.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(labels[q.kind]!, x, y + 0.5);
        }
      }
      g.restore();
      g.restore();
    }

    function setupParticlePlot(): void {
      const h = parts.history;
      const tMax = Math.max(20, h[h.length - 1]!.t);
      const nMax = Math.max(10, p.na + p.nc);
      plotA.setAxes({ x: { label: 't in s', minStep: 5 }, y: { label: tx('Anzahl', 'Number'), minStep: 5 } });
      plotA.setRangePadded([Math.max(0, tMax - 60), tMax], [0, nMax * 1.08], PAD);
    }

    function drawParticlePlot(): void {
      const t = th();
      const h = parts.history;
      plotA.begin();
      plotA.grid();
      const eqC = particleEquilibrium(p.na, p.na, p.nc, p.nc, p.pf, p.pr);
      plotA.hline(eqC[0]!, { color: withAlpha(speciesColor(0), 0.6), width: 1.2, dash: [5, 5] });
      plotA.hline(eqC[2]!, { color: withAlpha(speciesColor(2), 0.6), width: 1.2, dash: [5, 5] });
      plotA.polyline(
        h.map((e) => [e.t, e.n[0]] as [number, number]),
        { color: speciesColor(0), width: 2.5 },
      );
      plotA.polyline(
        h.map((e) => [e.t, e.n[2]] as [number, number]),
        { color: speciesColor(2), width: 2.5 },
      );
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = speciesColor(0);
      g.fillText(tx('A (= B)', 'A (= B)'), r.x + r.w - 4, r.y + 2);
      g.fillStyle = speciesColor(2);
      g.fillText(tx('C (= D)', 'C (= D)'), r.x + r.w - 4, r.y + 16);
      g.fillStyle = t.muted;
      g.fillText(tx('gestrichelt: erwartet', 'dashed: expected'), r.x + r.w - 4, r.y + 30);
      g.restore();
    }

    function drawParticleInfo(r: Rect): void {
      const t = th();
      const g = surface.g;
      const n = countKinds(parts.particles);
      const rates = particleRates(parts);
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, t, t.series[0]!);
      g.save();
      const wide = wideOf(surface.width, surface.height);
      // Raten als Balken
      const barX = box.x + 14;
      const barW = wide ? box.w * 0.36 : box.w - 28;
      const maxRate = Math.max(4, rates.f, rates.r) * 1.15;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.fillText(tx('Reaktionen je Sekunde (letzte 4 s)', 'Reactions per second (last 4 s)'), barX, box.y + 10);
      const rows: [string, number, string][] = [
        [tx('hin: A + B → C + D', 'forward: A + B → C + D'), rates.f, speciesColor(2)],
        [tx('rück: C + D → A + B', 'back: C + D → A + B'), rates.r, speciesColor(0)],
      ];
      // Balken unter der Beschriftung: Schrift steht auf dem Kartenhintergrund
      const barH = Math.max(8, Math.min(wide ? 18 : 12, wide ? (box.h - 90) / 5 : (box.h - 180) / 3));
      const step = barH + 22;
      rows.forEach(([label, v, col], i) => {
        const y = box.y + 30 + i * step;
        g.font = `700 12px ${t.font}`;
        g.fillStyle = t.text;
        g.textBaseline = 'top';
        g.fillText(`${label}: ${num(v, 1)}`, barX, y);
        g.fillStyle = withAlpha(t.muted, 0.16);
        roundRect(g, barX, y + 17, barW, barH, 4);
        g.fill();
        g.fillStyle = col;
        roundRect(g, barX, y + 17, Math.max(barH, (barW * v) / maxRate), barH, 4);
        g.fill();
      });
      // Text
      const tx0 = wide ? barX + barW + 24 : barX;
      const ty0 = wide ? box.y + 10 : box.y + 34 + 2 * step;
      const maxW = wide ? box.x + box.w - 14 - tx0 : box.w - 28;
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      let y = wrapText(tx(`Jetzt: A ${n[0]}, B ${n[1]}, C ${n[2]}, D ${n[3]}`, `Now: A ${n[0]}, B ${n[1]}, C ${n[2]}, D ${n[3]}`), tx0, ty0, maxW, 16);
      const Qn = n[0] * n[1] > 0 ? (n[2] * n[3]) / (n[0] * n[1]) : Infinity;
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.series[0]!;
      y = wrapText(`Q = (C · D) / (A · B) = ${Number.isFinite(Qn) ? num(Qn, 2) : '∞'}   ·   pf / pr = ${num(p.pf / p.pr, 2)}`, tx0, y + 2, maxW, 16);
      g.font = `500 12px ${t.font}`;
      g.fillStyle = t.muted;
      const settled = parts.time > 15 && Math.abs(rates.f - rates.r) <= 0.25 * Math.max(rates.f, rates.r, 1);
      wrapText(
        ctx.hidden
          ? tx('Beobachte die beiden Balken: Was ändert sich mit der Zeit, was nicht?', 'Watch the two bars: what changes over time, what does not?')
          : settled
          ? tx(
              'Hin- und Rückreaktion laufen gleich oft ab: Die Zahlen schwanken nur noch um einen festen Wert. Das ist ein dynamisches Gleichgewicht – es reagiert ständig etwas.',
              'Forward and back reactions happen equally often: the numbers only fluctuate around a fixed value. That is a dynamic equilibrium – something is reacting all the time.',
            )
          : tx('Noch überwiegt eine Richtung. Warte, bis sich die Balken angleichen.', 'One direction still predominates. Wait until the bars even out.'),
        tx0,
        y + 4,
        maxW,
        16,
      );
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Stechheber-Modell                                              */
    /* -------------------------------------------------------------- */

    const fA = () => tubeFraction(p.da, CYL_D);
    const fB = () => tubeFraction(p.db, CYL_D);

    function resetSiphon(): void {
      siphon = p.sv === 'a' ? initSiphon(V_TOTAL, 0) : initSiphon(0, V_TOTAL);
      siphonClock = 0;
      if (prefersReducedMotion()) for (let i = 0; i < 30; i++) siphonRound(siphon, fA(), fB());
    }

    function drawSiphon(r: Rect): void {
      const g = surface.g;
      const t = th();
      const pad = 14;
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx(`Runde ${siphon.round}`, `Round ${siphon.round}`), r.x + pad, r.y + 8);
      const cylH = Math.min(r.h - 70, 220);
      const cylW = Math.min(70, r.w * 0.16);
      const base = r.y + 40 + cylH;
      const centers = [r.x + r.w * 0.27, r.x + r.w * 0.76];
      const vols = [siphon.vA, siphon.vB];
      const tubes = [p.da, p.db];
      const last = siphon.history[siphon.history.length - 1]!;
      ['A', 'B'].forEach((name, i) => {
        const cx = centers[i]!;
        const x0 = cx - cylW / 2;
        const hW = (vols[i]! / V_TOTAL) * cylH * 0.92;
        const liquid = mixColor(t.series[0]!, t.bg, 0.45);
        // Standfuß
        g.fillStyle = withAlpha(t.muted, 0.75);
        roundRect(g, x0 - 10, base, cylW + 20, 6, 3);
        g.fill();
        // Glaszylinder mit Wasser
        const profile = roundProfile([[0, 0], [cylW / 2, 0], [cylW / 2, cylH]], 6);
        drawVessel(g, profile, { x: cx, y: base, theme: t, fillHeight: hW, liquid, shadow: false });
        // Skala
        g.strokeStyle = withAlpha(t.text, 0.55);
        g.lineWidth = 1;
        g.font = `600 11px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        for (let v = 20; v <= 100; v += 20) {
          const y = base - (v / V_TOTAL) * cylH * 0.92;
          g.beginPath();
          g.moveTo(x0, y);
          g.lineTo(x0 + 8, y);
          g.stroke();
          if (i === 0) g.fillText(String(v), x0 - 5, y);
        }
        // Glasrohr (Breite nach Durchmesser)
        const tw = Math.max(4, (tubes[i]! / CYL_D) * (cylW - 4));
        const tx0 = cx + cylW * 0.12;
        drawVessel(g, [[tw / 2, 0], [tw / 2, cylH + 16]], { x: tx0 + tw / 2, y: base - 2, theme: t, fillHeight: Math.max(0, hW - 2), liquid, shadow: false, rim: false });
        g.strokeStyle = withAlpha(t.text, 0.6);
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(tx0 + tw / 2, base - cylH - 18, tw / 2, 2, 0, 0, Math.PI * 2);
        g.stroke();
        // Beschriftung
        g.font = `700 13px ${t.font}`;
        g.fillStyle = t.text;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(`${name}: ${ctx.hidden ? '?' : num(vols[i]!, 1)}\u00a0mL`, cx, base + 10);
      });
      // Umfüllpfeile der letzten Runde
      if (siphon.round > 0) {
        const y1 = r.y + 30;
        g.font = `700 12px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillStyle = t.series[2]!;
        g.fillText(`A → B: ${num(last.toB, 1)} mL`, (centers[0]! + centers[1]!) / 2, y1 + 18);
        g.fillStyle = t.series[1]!;
        g.fillText(`B → A: ${num(last.toA, 1)} mL`, (centers[0]! + centers[1]!) / 2, y1 + 34);
      }
      g.restore();
    }

    function setupSiphonPlot(): void {
      const n = Math.max(15, siphon.round);
      plotA.setAxes({ x: { label: tx('Runde', 'Round'), minStep: 5 }, y: { label: 'V in mL', minStep: 20 } });
      plotA.setRangePadded([0, n], [0, V_TOTAL * 1.08], PAD);
    }

    function drawSiphonPlot(): void {
      const t = th();
      const eq = siphonEquilibrium(V_TOTAL, fA(), fB());
      plotA.begin();
      plotA.grid();
      if (!ctx.hidden) {
        plotA.hline(eq.vA, { color: withAlpha(t.series[1]!, 0.6), width: 1.2, dash: [5, 5] });
        plotA.hline(eq.vB, { color: withAlpha(t.series[2]!, 0.6), width: 1.2, dash: [5, 5] });
      }
      const h = siphon.history;
      plotA.polyline(
        h.map((e) => [e.round, e.vA] as [number, number]),
        { color: t.series[1], width: 2.5 },
      );
      plotA.polyline(
        h.map((e) => [e.round, e.vB] as [number, number]),
        { color: t.series[2], width: 2.5 },
      );
      for (const e of h) {
        plotA.point(e.round, e.vA, { color: t.series[1], radius: 2.5 });
        plotA.point(e.round, e.vB, { color: t.series[2], radius: 2.5 });
      }
      plotA.axes();
      plotA.end();
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[1]!;
      g.fillText(tx('V(A)', 'V(A)'), r.x + r.w - 4, r.y + 2);
      g.fillStyle = t.series[2]!;
      g.fillText(tx('V(B)', 'V(B)'), r.x + r.w - 4, r.y + 16);
      g.restore();
    }

    function drawSiphonCard(r: Rect): void {
      const t = th();
      const last = siphon.history[siphon.history.length - 1]!;
      const eq = siphonEquilibrium(V_TOTAL, fA(), fB());
      const w = card(r, t.series[0]!);
      // Aufgabenmodus: nur die Angaben, Rechnung und Ergebnis erst nach dem Aufdecken
      if (ctx.hidden) {
        w.line(tx(`Zylinder: Innen-⌀ ${CYL_D} mm, zusammen ${V_TOTAL} mL Wasser. Rohr A: ${num(p.da, 0)} mm, Rohr B: ${num(p.db, 0)} mm.`, `Cylinders: inner ⌀ ${CYL_D} mm, ${V_TOTAL} mL of water in total. Tube A: ${num(p.da, 0)} mm, tube B: ${num(p.db, 0)} mm.`), t.text, 600, 12);
        w.done();
        return;
      }
      w.line(
        tx(
          `Rohr A nimmt ${num(fA() * 100, 1)} % des Wassers in A mit, Rohr B ${num(fB() * 100, 1)} % des Wassers in B (Querschnitt Rohr / Zylinder).`,
          `Tube A takes ${num(fA() * 100, 1)} % of the water in A, tube B ${num(fB() * 100, 1)} % of the water in B (cross-section tube / cylinder).`,
        ),
        t.text,
        600,
        12,
      );
      w.line(
        tx(
          `Gleichgewicht, wenn beide gleich viel umfüllen: ${num(fA() * 100, 1)} % · V(A) = ${num(fB() * 100, 1)} % · V(B) → V(A) = ${num(eq.vA, 1)} mL, V(B) = ${num(eq.vB, 1)} mL.`,
          `Equilibrium when both transfer the same amount: ${num(fA() * 100, 1)} % · V(A) = ${num(fB() * 100, 1)} % · V(B) → V(A) = ${num(eq.vA, 1)} mL, V(B) = ${num(eq.vB, 1)} mL.`,
        ),
        t.series[0]!,
        700,
        12,
      );
      w.line(
        tx(
          `„Gleichgewichtskonstante“ des Modells: V(B) / V(A) = ${num(siphonK(fA(), fB()), 2)} – unabhängig davon, ob A oder B am Anfang voll ist.`,
          `“Equilibrium constant” of the model: V(B) / V(A) = ${num(siphonK(fA(), fB()), 2)} – whether A or B is full at the start.`,
        ),
        t.text,
        500,
        11,
      );
      const settled = siphon.round > 3 && Math.abs(last.toA - last.toB) < 0.2;
      w.line(
        settled
          ? tx('Es wird weiter umgefüllt, aber in beide Richtungen gleich viel: dynamisches Gleichgewicht.', 'Transferring goes on, but equally in both directions: dynamic equilibrium.')
          : tx('Noch fließt mehr in eine Richtung.', 'More is still flowing in one direction.'),
        settled ? t.series[2]! : t.muted,
        600,
        11,
      );
      w.line(
        tx('Modell und Wirklichkeit: Das Wasser steht für Stoffmengen, die Rohre für die Geschwindigkeit von Hin- und Rückreaktion. Echte Teilchen reagieren nicht in Runden.', 'Model and reality: the water stands for amounts of substance, the tubes for the rates of the forward and back reactions. Real particles do not react in rounds.'),
        t.muted,
        500,
        10.5,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Zeitverlauf                                                    */
    /* -------------------------------------------------------------- */

    /** Start „von rechts“: dieselbe Stoffmenge, ganz in Produkte umgerechnet. */
    function rightStart(id: ReactionId, c0: readonly number[]): number[] {
      const sp = reactionInfo(id).species;
      let xi = Infinity;
      sp.forEach((s, i) => {
        if (s.nu < 0) xi = Math.min(xi, c0[i]! / -s.nu);
      });
      return sp.map((s, i) => (s.nu < 0 ? c0[i]! + s.nu * xi : c0[i]! + s.nu * xi));
    }

    function timeStart(id: ReactionId): number[] {
      if (id === 'no2') return [0.05, 0];
      if (id === 'hi') return [1, 1, 0];
      return [1, 1, 0, 0];
    }

    function computeRuns(): void {
      const id = rxId();
      const kf = REACTIONS[id].kf * (p.cat ? 4 : 1);
      const c0 = timeStart(id);
      const cR = rightStart(id, c0);
      // gleiche Zeitachse mit und ohne Katalysator (ohne Katalysator ausgerechnet)
      tEnd = Math.max(settleTime(id, c0, K(), REACTIONS[id].kf), p.both ? settleTime(id, cR, K(), REACTIONS[id].kf) : 0);
      runL = kineticRun(id, c0, tEnd, K(), kf);
      runR = p.both ? kineticRun(id, cR, tEnd, K(), kf) : [];
    }

    function setupTimePlots(): void {
      const id = rxId();
      const sp = reactionInfo(id).species;
      let cmax = 0;
      for (const run of [runL, runR]) for (const q of run) for (const v of q.c) cmax = Math.max(cmax, v);
      let vmax = 0;
      for (const q of runL) vmax = Math.max(vmax, q.vf, q.vr);
      plotA.setAxes({ x: { label: 't in s', minStep: tEnd / 8 }, y: { label: 'c in mol/L', format: (v) => sig(v, 2) } });
      plotA.setRangePadded([0, tEnd], [0, cmax * 1.12 || 1], PAD);
      plotB.setAxes({ x: { label: 't in s', minStep: tEnd / 8 }, y: { label: tx('v in mol/(L·s)', 'v in mol/(L·s)'), format: (v) => sig(v, 2) } });
      plotB.setRangePadded([0, tEnd], [0, vmax * 1.12 || 1], PAD);
      void sp;
    }

    function drawTimePlots(): void {
      const t = th();
      const id = rxId();
      const sp = reactionInfo(id).species;
      const tNow = progress * tEnd;
      const upTo = (run: KineticPoint[]) => run.filter((q) => q.t <= tNow + 1e-9);
      plotA.begin();
      plotA.grid();
      const eq = equilibrium(id, timeStart(id), K()).c;
      // nur unterschiedliche Kurven zeichnen (gleiche Koeffizienten und Startwerte → gleiche Kurve)
      const shown: number[] = [];
      sp.forEach((_, i) => {
        if (shown.some((j) => Math.abs(eq[j]! - eq[i]!) < 1e-12 && Math.abs(timeStart(id)[j]! - timeStart(id)[i]!) < 1e-12)) return;
        shown.push(i);
      });
      for (const i of shown) {
        plotA.hline(eq[i]!, { color: withAlpha(speciesColor(i), 0.35), width: 1, dash: [3, 4] });
        plotA.polyline(
          upTo(runL).map((q) => [q.t, q.c[i]!] as [number, number]),
          { color: speciesColor(i), width: 2.8 },
        );
        if (runR.length)
          plotA.polyline(
            upTo(runR).map((q) => [q.t, q.c[i]!] as [number, number]),
            { color: speciesColor(i), width: 2, dash: [7, 5] },
          );
      }
      plotA.axes();
      plotA.end();
      // Legende
      const g = surface.g;
      const r = plotA.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      shown.forEach((i, k) => {
        const same = sp.filter((_, j) => j !== i && Math.abs(eq[j]! - eq[i]!) < 1e-12 && Math.abs(timeStart(id)[j]! - timeStart(id)[i]!) < 1e-12).map((s) => s.label);
        g.fillStyle = speciesColor(i);
        g.fillText([sp[i]!.label, ...same].join(' = '), r.x + r.w - 4, r.y + 2 + k * 14);
      });
      if (runR.length) {
        g.fillStyle = t.muted;
        g.fillText(tx('gestrichelt: Start von rechts', 'dashed: start from the right'), r.x + r.w - 4, r.y + 2 + shown.length * 14);
      }
      g.restore();

      plotB.begin();
      plotB.grid();
      const L1 = upTo(runL);
      plotB.polyline(
        L1.map((q) => [q.t, q.vf] as [number, number]),
        { color: t.series[2], width: 2.8 },
      );
      plotB.polyline(
        L1.map((q) => [q.t, q.vr] as [number, number]),
        { color: t.series[1], width: 2.8 },
      );
      plotB.axes();
      plotB.end();
      const r2 = plotB.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.series[2]!;
      g.fillText(tx('v(hin)', 'v(forward)'), r2.x + r2.w - 4, r2.y + 2);
      g.fillStyle = t.series[1]!;
      g.fillText(tx('v(rück)', 'v(back)'), r2.x + r2.w - 4, r2.y + 16);
      g.restore();
    }

    /** Rundkolben mit Gas oder Flüssigkeit; farbiger Stoff färbt den Inhalt. */
    function drawFlask(x: number, y: number, size: number, colorAmount: number, tint: 'violet' | 'brown' | 'none', liquid: boolean): void {
      const g = surface.g;
      const t = th();
      const r = size / 2;
      const cy = y - r;
      const neckW = r * 0.42;
      const neckH = r * 0.9;
      g.save();
      const gap = Math.asin(neckW / 2 / r);
      const neckTop = cy - r * Math.cos(gap) - neckH;
      g.beginPath();
      g.arc(x, cy, r, -Math.PI / 2 + gap, (3 * Math.PI) / 2 - gap);
      g.lineTo(x - neckW / 2, neckTop);
      g.lineTo(x + neckW / 2, neckTop);
      g.closePath();
      const base = tint === 'violet' ? '#8a3fae' : tint === 'brown' ? '#b55a1e' : t.series[0]!;
      const a = tint === 'none' ? 0 : Math.max(0, Math.min(1, colorAmount));
      if (liquid) {
        g.save();
        g.clip();
        g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.16 : 0.1);
        g.fillRect(x - r, cy - r * 0.1, 2 * r, r * 1.2);
        g.restore();
      } else {
        g.fillStyle = withAlpha(base, 0.04 + 0.6 * a);
        g.fill();
      }
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 2;
      g.stroke();
      // Stopfen
      g.fillStyle = withAlpha(t.muted, 0.8);
      roundRect(g, x - neckW / 2 - 2, neckTop - 8, neckW + 4, 10, 2);
      g.fill();
      g.restore();
    }

    function drawTimeCard(r: Rect): void {
      const t = th();
      const id = rxId();
      const info = reactionInfo(id);
      const w = card(r, t.series[0]!);
      w.line(info.text, t.text, 700, 12);
      const kText = `K_c = ${sig(K(), 3)} ${kcUnit(id, ctx.lang)}`;
      w.line(`${kText}${id === 'model' ? '' : ` (${num(REACTIONS[id].T, 0)} K)`}`, t.series[0]!, 700, 12);
      const last = runL[Math.min(runL.length - 1, Math.round(progress * (runL.length - 1)))]!;
      w.y += 2;
      w.line(tx(`t = ${sig(last.t, 3)} s`, `t = ${sig(last.t, 3)} s`), t.muted, 600, 11);
      w.line(`v(hin) = ${sig(last.vf, 3)} · v(rück) = ${sig(last.vr, 3)} mol/(L·s)`.replace('hin', tx('hin', 'fwd')).replace('rück', tx('rück', 'back')), t.text, 600, 11);
      const Q = quotient(id, last.c);
      w.line(`Q = ${sig(Q, 3)}${Number.isFinite(Q) ? '' : ''}`, t.series[4]!, 700, 12);
      w.y += 4;
      // Kolben mit Farbe (Stoffebene)
      const def = REACTIONS[id];
      if (def.colored >= 0 && w.room(90)) {
        let c0max = 0;
        for (const run of [runL, runR]) for (const q of run) c0max = Math.max(c0max, q.c[def.colored]!);
        const amount = last.c[def.colored]! / (c0max || 1);
        const fy = w.y + 84;
        drawFlask(w.x + 36, fy, 56, amount, def.tint, false);
        if (runR.length) {
          const lastR = runR[Math.min(runR.length - 1, Math.round(progress * (runR.length - 1)))]!;
          drawFlask(w.x + 110, fy, 56, lastR.c[def.colored]! / (c0max || 1), def.tint, false);
        }
        const g = surface.g;
        g.save();
        g.font = `600 10px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(tx('von links', 'from left'), w.x + 36, fy + 4);
        if (runR.length) g.fillText(tx('von rechts', 'from right'), w.x + 110, fy + 4);
        g.restore();
        w.y = fy + 20;
      }
      w.line(
        progress < 1
          ? tx('Die Konzentrationen ändern sich noch …', 'The concentrations are still changing …')
          : tx(
              'Im Gleichgewicht ist v(hin) = v(rück). Die Konzentrationen bleiben gleich, obwohl beide Reaktionen weiterlaufen.',
              'At equilibrium v(forward) = v(back). The concentrations stay the same although both reactions keep running.',
            ),
        progress < 1 ? t.muted : t.series[2]!,
        600,
        11,
      );
      if (p.cat)
        w.line(
          tx('Mit Katalysator: Hin- und Rückreaktion werden gleich stark beschleunigt. Das Gleichgewicht stellt sich schneller ein, liegt aber genau an derselben Stelle.', 'With a catalyst: forward and back reactions are speeded up equally. Equilibrium is reached sooner but lies in exactly the same place.'),
          t.series[3]!,
          600,
          11,
        );
      w.y += 2;
      w.line(REACTIONS[id].note[ctx.lang], t.muted, 500, 10.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Massenwirkungsgesetz                                           */
    /* -------------------------------------------------------------- */

    function mwgState(): { c0: number[]; c: number[]; Q: number; dir: -1 | 0 | 1; ok: boolean } {
      const id = rxId();
      const c0 = startConc();
      const r = equilibrium(id, c0, K());
      const Q = quotient(id, c0);
      const ok = r.xi !== 0 || Math.abs(quotient(id, r.c) - K()) < 1e-6 * K();
      return { c0, c: r.c, Q, dir: direction(Q, K()), ok };
    }

    function drawMwgBars(r: Rect): void {
      const g = surface.g;
      const t = th();
      const id = rxId();
      const sp = reactionInfo(id).species;
      const st = mwgState();
      const top = Math.max(1e-9, ...st.c0, ...st.c) * 1.15;
      const pad = 14;
      const area = { x: r.x + pad + 8, y: r.y + 40, w: r.w - 2 * pad - 8, h: r.h - 40 - 34 };
      g.save();
      g.font = `700 13px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('Start (hell) und Gleichgewicht in mol/L', 'Start (light) and equilibrium in mol/L'), r.x + pad, r.y + 10);
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(area.x, area.y + area.h);
      g.lineTo(area.x + area.w, area.y + area.h);
      g.stroke();
      const n = sp.length;
      const gw = area.w / n;
      const bw = Math.min(34, gw * 0.3);
      sp.forEach((s, i) => {
        const cx = area.x + gw * (i + 0.5);
        const col = speciesColor(i);
        const h0 = (st.c0[i]! / top) * area.h;
        const h1 = ctx.hidden ? 0 : (st.c[i]! / top) * area.h;
        g.fillStyle = withAlpha(col, 0.28);
        roundRect(g, cx - bw - 2, area.y + area.h - h0, bw, Math.max(1, h0), 3);
        g.fill();
        g.fillStyle = withAlpha(col, 0.9);
        roundRect(g, cx + 2, area.y + area.h - h1, bw, Math.max(1, h1), 3);
        g.fill();
        g.font = `700 10.5px ${t.font}`;
        g.fillStyle = col;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(ctx.hidden ? '?' : sig(st.c[i]!, 3), cx + 2 + bw / 2, area.y + area.h - h1 - 3);
        g.font = `700 ${gw < 70 ? 10 : 11.5}px ${t.font}`;
        g.fillStyle = t.text;
        g.textBaseline = 'top';
        g.fillText(s.label, cx, area.y + area.h + 6);
      });
      // Pfeil zwischen Edukten und Produkten
      const nEd = sp.filter((s) => s.nu < 0).length;
      const ax = area.x + gw * nEd;
      if (gw >= 120) g.font = `800 18px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      if (gw >= 120) g.fillText('⇌', ax, area.y + area.h + 2);
      // Kolben (Stoffebene)
      const def = REACTIONS[id];
      if (def.colored >= 0 && r.w > 460) {
        const amount0 = st.c0[def.colored]! / (def.cmax || 1);
        const amount1 = st.c[def.colored]! / (def.cmax || 1);
        drawFlask(r.x + r.w - 92, r.y + 96, 44, Math.min(1, amount0 * 1.6), def.tint, false);
        if (!ctx.hidden) drawFlask(r.x + r.w - 36, r.y + 96, 44, Math.min(1, amount1 * 1.6), def.tint, false);
        g.font = `600 10px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(tx('Start', 'start'), r.x + r.w - 92, r.y + 100);
        if (!ctx.hidden) g.fillText(tx('GG', 'eq.'), r.x + r.w - 36, r.y + 100);
      }
      g.restore();
    }

    /** Q und K auf einer logarithmischen Skala, Pfeil in Richtung Gleichgewicht. */
    function drawQScale(r: Rect): void {
      const g = surface.g;
      const t = th();
      const st = mwgState();
      const k = K();
      const lk = Math.log10(k);
      const lq = Number.isFinite(st.Q) && st.Q > 0 ? Math.log10(st.Q) : st.Q === 0 ? lk - 4 : lk + 4;
      const span = Math.max(2, Math.abs(lq - lk) * 1.3);
      const lo = lk - span;
      const hi = lk + span;
      const pad = 22;
      const x0 = r.x + pad;
      const x1 = r.x + r.w - pad;
      const y = r.y + Math.min(r.h * 0.6, r.h - 48);
      const X = (v: number) => x0 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (x1 - x0);
      g.save();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      put(tx('Reaktionsquotient Q am Start und K_c (log. Skala)', 'Reaction quotient Q at the start and K_c (log scale)'), r.x + 14, r.y + 6);
      g.strokeStyle = t.axis;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
      // K
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.moveTo(X(lk), y - 12);
      g.lineTo(X(lk) + 10, y);
      g.lineTo(X(lk), y + 12);
      g.lineTo(X(lk) - 10, y);
      g.closePath();
      g.fill();
      g.font = `700 13px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      put(`K_c = ${ctx.hidden ? '?' : sig(k, 3)}`, X(lk), y + 13);
      // Q
      const qLabel = Number.isFinite(st.Q) ? (st.Q === 0 ? 'Q = 0' : `Q = ${sig(st.Q, 3)}`) : 'Q = ∞';
      g.fillStyle = t.series[4]!;
      g.beginPath();
      g.arc(X(lq), y, 8, 0, Math.PI * 2);
      g.fill();
      // Q-Wert unter der Achse (Pfeil oben, Überschrift darüber); bei Q = K oben, sonst läge er auf K_c
      g.textBaseline = st.dir !== 0 ? 'top' : 'bottom';
      g.fillText(qLabel, X(lq), st.dir !== 0 ? y + 13 : y - 14);
      if (st.dir !== 0) {
        const a = X(lq) + st.dir * 12;
        const b = X(lk) - st.dir * 12;
        if ((b - a) * st.dir > 10) {
          g.strokeStyle = t.series[4]!;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(a, y - 18);
          g.lineTo(b, y - 18);
          g.stroke();
          g.beginPath();
          g.moveTo(b, y - 18);
          g.lineTo(b - st.dir * 7, y - 22);
          g.lineTo(b - st.dir * 7, y - 14);
          g.closePath();
          g.fillStyle = t.series[4]!;
          g.fill();
        }
      }
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      put(
        st.dir > 0 ? tx('Q < K: Reaktion läuft nach rechts', 'Q < K: reaction runs to the right') : st.dir < 0 ? tx('Q > K: Reaktion läuft nach links', 'Q > K: reaction runs to the left') : tx('Q = K: schon im Gleichgewicht', 'Q = K: already at equilibrium'),
        r.x + 14,
        r.y + r.h - 4,
      );
      g.restore();
    }

    function drawMwgCard(r: Rect): void {
      const t = th();
      const g = surface.g;
      const id = rxId();
      const sp = reactionInfo(id).species;
      const st = mwgState();
      const w = card(r, t.series[0]!);
      w.line(reactionInfo(id).text, t.text, 700, 12);
      // Aufgabenmodus: Term, Gleichgewichtswerte und Ausbeute erst nach dem Aufdecken
      if (ctx.hidden) {
        w.line('K_c = ?', t.series[0]!, 700, 12);
        w.line(tx(`Regler: 100 % = ${sig(REACTIONS[id].cmax, 2)} mol/L`, `Sliders: 100 % = ${sig(REACTIONS[id].cmax, 2)} mol/L`), t.muted, 500, 10.5);
        w.done();
        return;
      }
      const term = (s: (typeof sp)[number]) => `c${Math.abs(s.nu) === 2 ? '²' : ''}(${s.label})`;
      const numTerm = sp.filter((s) => s.nu > 0).map(term).join(' · ');
      const denTerm = sp.filter((s) => s.nu < 0).map(term).join(' · ');
      w.line(`K_c = ${numTerm} / ${sp.filter((s) => s.nu < 0).length > 1 ? `(${denTerm})` : denTerm}`, t.series[0]!, 700, 12);
      const vals = (c: readonly number[], f: (nu: number) => boolean) =>
        sp
          .map((s, i) => [s, c[i]!] as const)
          .filter(([s]) => f(s.nu))
          .map(([s, v]) => `${sig(v, 3)}${Math.abs(s.nu) === 2 ? '²' : ''}`)
          .join(' · ');
      if (st.ok) {
        const den = vals(st.c, (nu) => nu < 0);
        w.line(`= ${vals(st.c, (nu) => nu > 0)} / ${sp.filter((s) => s.nu < 0).length > 1 ? `(${den})` : den} = ${sig(quotient(id, st.c), 3)} ${kcUnit(id, ctx.lang)}`, t.text, 600, 11);
        const y = yieldFraction(id, st.c0, st.c);
        if (y !== null && st.c0.every((v, i) => sp[i]!.nu < 0 || v === 0)) w.line(tx(`Ausbeute: ${num(y * 100, 1)} % des möglichen Produkts`, `Yield: ${num(y * 100, 1)} % of the possible product`), t.series[2]!, 600, 11);
      } else {
        w.line(tx('Mit diesen Startmengen kann keine Reaktion ablaufen: Es fehlt ein Edukt und ein Produkt.', 'With these starting amounts no reaction can take place: a reactant and a product are missing.'), t.series[3]!, 600, 11);
      }
      w.line(tx(`Regler: 100 % = ${sig(REACTIONS[id].cmax, 2)} mol/L`, `Sliders: 100 % = ${sig(REACTIONS[id].cmax, 2)} mol/L`), t.muted, 500, 10.5);
      w.y += 4;
      // Tabelle der Versuche
      if (w.room(40)) {
        w.line(tx('Versuchsreihe (Gleichgewicht)', 'Series of experiments (equilibrium)'), t.text, 700, 12);
        const cols = sp.length + 2;
        const cw = w.maxW / cols;
        g.save();
        g.font = `700 10.5px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        let y = w.y + 2;
        g.fillText(tx('Nr.', 'No.'), w.x, y);
        const short = REACTIONS[id].short;
        const labs = sp.map((s, i) => (short ? short[i]![ctx.lang] : s.label));
        // Namen zu breit: versetzt in zwei Reihen statt kryptischer Abkürzungen
        const stagger = labs.some((lab) => g.measureText(lab).width >= cw - 4);
        labs.forEach((lab, i) => {
          g.fillStyle = speciesColor(i);
          const fits = g.measureText(lab).width < (stagger ? 2 * cw : cw) - 4;
          g.fillText(fits ? lab : `c${'₁₂₃₄'[i]}`, w.x + cw * (i + 1), y + (stagger && i % 2 === 1 ? 13 : 0));
        });
        g.fillStyle = t.muted;
        put('K_c', w.x + cw * (sp.length + 1), y);
        y += stagger ? 29 : 16;
        g.font = `600 10.5px ${t.font}`;
        if (!experiments.length) {
          g.fillStyle = t.muted;
          g.fillText(tx('Noch leer: „Versuch eintragen“ drücken.', 'Empty: press “Record experiment”.'), w.x, y);
          y += 16;
        }
        experiments.forEach((e, k) => {
          g.fillStyle = t.text;
          g.fillText(String(k + 1), w.x, y);
          e.c.forEach((v, i) => {
            g.fillStyle = speciesColor(i);
            g.fillText(sig(v, 3), w.x + cw * (i + 1), y);
          });
          g.fillStyle = t.series[0]!;
          g.fillText(sig(e.K, 3), w.x + cw * (sp.length + 1), y);
          y += 15;
        });
        g.restore();
        w.y = y + 4;
        if (experiments.length >= 2)
          w.line(
            tx('Ganz verschiedene Gleichgewichtskonzentrationen – und doch immer derselbe Wert K_c. Das ist das Massenwirkungsgesetz.', 'Very different equilibrium concentrations – and yet always the same value of K_c. That is the law of mass action.'),
            t.series[2]!,
            600,
            11,
          );
      }
      w.y += 2;
      w.line(REACTIONS[id].note[ctx.lang], t.muted, 500, 10.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawTaskSide(r: Rect): void {
      const show = task.show;
      if (!show) return;
      const g = surface.g;
      const t = th();
      const sp = reactionInfo(show.rx).species;
      const c = equilibrium(show.rx, show.c0).c;
      const top = Math.max(1e-9, ...show.c0, ...c) * 1.15;
      const area = { x: r.x + 20, y: r.y + 34, w: r.w - 40, h: r.h - 34 - 30 };
      g.save();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('Start (hell) und Gleichgewicht', 'Start (light) and equilibrium'), r.x + 20, r.y + 8);
      const gw = area.w / sp.length;
      const bw = Math.min(28, gw * 0.3);
      sp.forEach((s, i) => {
        const cx = area.x + gw * (i + 0.5);
        const col = speciesColor(i);
        const h0 = (show.c0[i]! / top) * area.h;
        const h1 = (c[i]! / top) * area.h;
        g.fillStyle = withAlpha(col, 0.28);
        g.fillRect(cx - bw - 2, area.y + area.h - h0, bw, Math.max(1, h0));
        g.fillStyle = withAlpha(col, 0.9);
        g.fillRect(cx + 2, area.y + area.h - h1, bw, Math.max(1, h1));
        g.font = `700 10px ${t.font}`;
        g.fillStyle = col;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(sig(c[i]!, 3), cx + 2 + bw / 2, area.y + area.h - h1 - 2);
        g.fillStyle = t.text;
        g.textBaseline = 'top';
        g.fillText(s.label, cx, area.y + area.h + 5);
      });
      g.restore();
    }

    function drawQuiz(W: number, H: number): void {
      const side = showQuizSide();
      const wide = wideOf(W, H);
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
      }, side && !wide ? layout(W, H).a.y : undefined);
      if (!room) return;
      if (side) drawTaskSide(layout(W, H).a);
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
      for (const k of ['q', 'k', 'vf', 'vr']) ctx.readout(k, null);
      const m = mode();
      if (m === 'teilchen') {
        const r = particleRates(parts);
        ctx.readout('vf', num(r.f, 1));
        ctx.readout('vr', num(r.r, 1));
      } else if (m === 'verlauf') {
        const last = runL[Math.min(runL.length - 1, Math.round(progress * (runL.length - 1)))];
        if (last) ctx.readout('q', sig(quotient(rxId(), last.c), 3));
        ctx.readout('k', `${sig(K(), 3)} ${kcUnit(rxId(), ctx.lang)}`);
      } else if (m === 'mwg') {
        const st = mwgState();
        ctx.readout('q', Number.isFinite(st.Q) ? sig(st.Q, 3) : '∞');
        ctx.readout('k', `${sig(K(), 3)} ${kcUnit(rxId(), ctx.lang)}`);
      }
    }

    function updateAria(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(m === 'teilchen' ? 'canvasParticles' : m === 'modell' ? 'canvasSiphon' : m === 'verlauf' ? 'canvasTime' : m === 'mwg' ? 'canvasMwg' : 'canvasQuiz'));
    }

    let uiClock = 0;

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
        if (source === 'init' || source === 'replace' || changed.has('na') || changed.has('nc')) resetParticles();
        if (source === 'init' || source === 'replace' || changed.has('da') || changed.has('db') || changed.has('sv')) resetSiphon();
        if (source === 'init' || source === 'replace' || changed.has('rx') || changed.has('k') || changed.has('cat') || changed.has('both') || changed.has('mode')) {
          computeRuns();
          progress = prefersReducedMotion() ? 1 : 0;
        }
        if (changed.has('rx') || changed.has('k')) experiments = [];
        if (mode() === 'verlauf') setupTimePlots();
        if (mode() === 'teilchen') setupParticlePlot();
        if (mode() === 'modell') setupSiphonPlot();
        updateAria();
        updateReadouts();
        const m = mode();
        if ((m === 'teilchen' || m === 'modell' || (m === 'verlauf' && progress < 1)) && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'reset') {
          if (mode() === 'teilchen') resetParticles();
          else if (mode() === 'modell') resetSiphon();
          else progress = prefersReducedMotion() ? 1 : 0;
          if (mode() === 'teilchen') setupParticlePlot();
          if (mode() === 'modell') setupSiphonPlot();
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'record') {
          const st = mwgState();
          if (st.ok) {
            experiments.push({ c0: st.c0, c: st.c, K: quotient(rxId(), st.c) });
            if (experiments.length > 6) experiments.shift();
          }
        } else if (id === 'clear') experiments = [];
        else if (id === 'check') runCheck();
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
        if (m === 'teilchen') {
          const sub = 2;
          for (let i = 0; i < sub; i++) stepParticles(parts, h / sub, p.pf, p.pr);
          setupParticlePlot();
        } else if (m === 'modell') {
          siphonClock += h;
          if (siphonClock >= 0.9) {
            siphonClock = 0;
            siphonRound(siphon, fA(), fB());
            setupSiphonPlot();
            if (siphon.round >= 40) ctx.clock.pause();
          }
        } else if (m === 'verlauf') {
          progress = Math.min(1, progress + h / 8);
          if (progress >= 1) ctx.clock.pause();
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
        if (m === 'teilchen') {
          drawParticleBox(lo.a);
          drawParticlePlot();
          if (lo.c) drawParticleInfo(lo.c);
        } else if (m === 'modell') {
          drawSiphon(lo.a);
          drawSiphonPlot();
          if (lo.c) drawSiphonCard(lo.c);
        } else if (m === 'verlauf') {
          drawTimePlots();
          if (lo.c) drawTimeCard(lo.c);
        } else {
          drawMwgBars(lo.a);
          drawQScale(lo.b);
          if (lo.c) drawMwgCard(lo.c);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
