import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, ParticleBox, type ChemTheme } from '../../../sim-core/chem';
import {
  atTransition,
  checkTask,
  fmtT,
  makeTask,
  PARTICLE_TEXT,
  ROOM,
  STATE_NAME,
  stateAt,
  STATES,
  substanceById,
  SUBSTANCES,
  T_MAX,
  T_MIN,
  TRANSITION_INFO,
  TRANSITIONS,
  type State,
  type StateTask,
  type Substance,
  type Transition,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'stoff' | 'vergleich' | 'uebergaenge' | 'ueben';

/** Teilchenkasten in Modelleinheiten */
const W0 = 300;
const H0 = 200;
const R = 9;
const N = 36;
const COLS = 9;
const GAP = 2 * R + 1;
const LIQ_H = 58;

/**
 * Teilchenmodell und Aggregatzustände: Stoff erwärmen und abkühlen, Stoffe vergleichen,
 * die sechs Übergänge, Aufgaben.
 */
export default defineSimulation({
  id: 'aggregatzustaende',
  animated: true,
  animatedIf: (v) => v.mode === 'stoff' || v.mode === 'uebergaenge',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Fotos (Runde 20): Stoff im Alltag in der Stoffkarte, Beispiel zum Übergang in der Übergangskarte
  images: {
    wasser: 'wasser.webp',
    ethanol: 'ethanol.webp',
    gasflasche: 'gasflasche-klein.webp',
    trockeneis: 'trockeneis.webp',
    feuerzeug: 'feuerzeug.webp',
    'ampulle-brom': 'ampulle-brom.webp',
    'ampulle-iod': 'ampulle-iod.webp',
    quecksilber: 'quecksilber.webp',
    'probe-schwefel': 'probe-schwefel.webp',
    'probe-kochsalz': 'probe-kochsalz.webp',
    'probe-eisen': 'probe-eisen.webp',
    'probe-gold': 'probe-gold.webp',
    eiswuerfel: 'eiswuerfel.webp',
    kochtopf: 'kochtopf.webp',
    'fenster-beschlagen': 'fenster-beschlagen.webp',
    kerze: 'kerze.webp',
    raureif: 'raureif.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'stoff', label: L('Stoff erwärmen', 'Heat a substance') },
        { value: 'vergleich', label: L('Stoffe vergleichen', 'Compare substances') },
        { value: 'uebergaenge', label: L('Übergänge', 'Changes of state') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'stoff',
    },
    {
      key: 'sub',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: SUBSTANCES.map((s) => ({ value: s.id, label: L(`${s.name.de} ${s.formula}`, `${s.name.en} ${s.formula}`) })),
      default: 'wasser',
      visibleIf: (v) => v.mode === 'stoff' || v.mode === 'vergleich',
    },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: T_MIN, max: T_MAX, step: 1, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'stoff' || v.mode === 'vergleich' },
    {
      key: 'zoom',
      type: 'choice',
      label: L('Temperaturbereich', 'Temperature range'),
      options: [
        { value: 'klein', label: L('−250 bis 500 °C', '−250 to 500 °C') },
        { value: 'gross', label: L('−273 bis 3000 °C', '−273 to 3000 °C') },
      ],
      default: 'klein',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    {
      key: 'tr',
      type: 'choice',
      label: L('Übergang', 'Change of state'),
      options: TRANSITIONS.map((t) => ({ value: t, label: TRANSITION_INFO[t].name })),
      default: 'schmelzen',
      visibleIf: (v) => v.mode === 'uebergaenge',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'stoff'
      ? L('Ändere die Temperatur. Bei der Schmelz- und der Siedetemperatur ändert sich der Aggregatzustand – und die Anordnung der Teilchen.', 'Change the temperature. At the melting and boiling points the state changes – and so does the arrangement of the particles.')
      : v.mode === 'vergleich'
        ? L('Jeder Stoff hat seine eigene Schmelz- und Siedetemperatur. Verschiebe die Temperatur und lies ab, welcher Stoff fest, flüssig oder gasförmig ist.', 'Every substance has its own melting and boiling point. Move the temperature and read off which substance is solid, liquid or gaseous.')
        : v.mode === 'uebergaenge'
          ? L('Wähle einen Übergang. Nach oben (rot) wird Energie zugeführt, nach unten (blau) wird Energie abgegeben.', 'Choose a change of state. Upwards (red) energy is supplied, downwards (blue) energy is released.')
          : L('Wähle die Nummer der richtigen Antwort oder rechne und gib die Zahl ein.', 'Choose the number of the right answer or work it out and enter the number.'),
  readouts: [
    { key: 'state', label: L('Aggregatzustand', 'State') },
    { key: 'tk', label: L('Temperatur in Kelvin', 'Temperature in kelvin') },
  ],
  presets: [
    { id: 'ice', label: L('Eis bei −10 °C', 'Ice at −10 °C'), values: { mode: 'stoff', sub: 'wasser', T: -10 } },
    { id: 'water', label: L('Wasser bei 20 °C', 'Water at 20 °C'), values: { mode: 'stoff', sub: 'wasser', T: 20 } },
    { id: 'steam', label: L('Wasserdampf bei 120 °C', 'Steam at 120 °C'), values: { mode: 'stoff', sub: 'wasser', T: 120 } },
    { id: 'n2', label: L('Flüssiger Stickstoff', 'Liquid nitrogen'), values: { mode: 'stoff', sub: 'stickstoff', T: -200 } },
    { id: 'dry', label: L('Trockeneis', 'Dry ice'), values: { mode: 'stoff', sub: 'co2', T: -100 } },
    { id: 'hg', label: L('Quecksilber bei Raumtemperatur', 'Mercury at room temperature'), values: { mode: 'stoff', sub: 'quecksilber', T: 20 } },
    { id: 'room', label: L('Vergleich bei 20 °C', 'Comparison at 20 °C'), values: { mode: 'vergleich', sub: 'wasser', T: 20, zoom: 'klein' } },
    { id: 'hot', label: L('Vergleich bei 1000 °C', 'Comparison at 1000 °C'), values: { mode: 'vergleich', sub: 'kochsalz', T: 1000, zoom: 'gross' } },
    { id: 'frost', label: L('Raureif (Resublimieren)', 'Hoarfrost (depositing)'), values: { mode: 'uebergaenge', tr: 'resublimieren' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Teilchenmodell und Aggregatzustände',
      canvasStoff: 'Teilchen eines Stoffes im Gefäß und Temperaturskala mit Schmelz- und Siedetemperatur',
      canvasVgl: 'Temperaturbereiche fest, flüssig und gasförmig für mehrere Stoffe',
      canvasTr: 'Die drei Aggregatzustände mit den sechs Übergängen',
      canvasQuiz: 'Übungsaufgabe zu den Aggregatzuständen',
    },
    en: {
      canvas: 'Particle model and states of matter',
      canvasStoff: 'Particles of a substance in a container and temperature scale with melting and boiling points',
      canvasVgl: 'Solid, liquid and gaseous temperature ranges for several substances',
      canvasTr: 'The three states of matter with the six changes of state',
      canvasQuiz: 'Practice task on states of matter',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const sub = (): Substance => substanceById(p.sub);
    const deg = (t: number) => fmtT(ctx.lang, t);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const stateColor = (s: State) => (s === 'solid' ? th().series[0]! : s === 'liquid' ? th().series[2]! : th().series[3]!);

    /* -------------------------------------------------------------- */
    /* Teilchen                                                       */
    /* -------------------------------------------------------------- */

    const TK = () => Math.max(1, p.T + 273);
    const species = [{ symbol: 'X', count: N, radius: R, mass: 1, color: '#888888' }];
    const liquid = new ParticleBox({ width: W0, height: LIQ_H, species, temperature: 300, seed: 11, speedScale: 30 });
    const gas = new ParticleBox({ width: W0, height: H0, species, temperature: 300, seed: 23, speedScale: 75 });
    let time = 0;
    let shown: State = 'solid';
    let blendFrom: { x: number; y: number }[] | null = null;
    let blendT = 1;
    let last: { x: number; y: number }[] = [];

    function solidPos(i: number, amp: number, tt: number): { x: number; y: number } {
      const rows = Math.ceil(N / COLS);
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x0 = (W0 - (COLS - 1) * GAP) / 2;
      const ph = i * 2.39;
      return {
        x: x0 + col * GAP + Math.sin(tt * 9 + ph) * amp,
        y: H0 - R - 1 - (rows - 1 - row) * GAP + Math.cos(tt * 11 + ph * 1.7) * amp,
      };
    }
    function statePos(st: State, i: number, amp: number, tt: number): { x: number; y: number } {
      if (st === 'solid') return solidPos(i, amp, tt);
      const q = (st === 'liquid' ? liquid : gas).particles[i]!;
      return { x: q.x, y: st === 'liquid' ? q.y + H0 - LIQ_H : q.y };
    }
    function amplitude(s: Substance, T: number): number {
      const k = Math.max(0, Math.min(1, (T + 273) / (s.mp + 273)));
      return 0.3 + 1.5 * k;
    }

    function syncTemperature(): void {
      const tk = TK();
      liquid.setTemperature(mode() === 'stoff' ? tk : 330);
      gas.setTemperature(mode() === 'stoff' ? tk : 400);
    }

    /** Teilchen in einem Gefäß zeichnen; pos in Modelleinheiten. */
    function drawParticles(r: Rect, pos: { x: number; y: number }[], color: string, vessel = true): void {
      const g = surface.g;
      const t = th();
      const s = Math.min(r.w / (W0 + 16), r.h / (H0 + 16));
      const ox = r.x + (r.w - W0 * s) / 2;
      const oy = r.y + (r.h - H0 * s) / 2;
      if (vessel) {
        g.save();
        g.fillStyle = withAlpha(t.series[5] ?? t.muted, t.dark ? 0.08 : 0.05);
        roundRect(g, ox - 6, oy - 6, W0 * s + 12, H0 * s + 12, 10);
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.45);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(ox - 6, oy - 6);
        g.lineTo(ox - 6, oy + H0 * s + 6 - 10);
        g.quadraticCurveTo(ox - 6, oy + H0 * s + 6, ox + 4, oy + H0 * s + 6);
        g.lineTo(ox + W0 * s - 4, oy + H0 * s + 6);
        g.quadraticCurveTo(ox + W0 * s + 6, oy + H0 * s + 6, ox + W0 * s + 6, oy + H0 * s + 6 - 10);
        g.lineTo(ox + W0 * s + 6, oy - 6);
        g.stroke();
        g.restore();
      }
      for (const q of pos) drawSphere(g, ox + q.x * s, oy + q.y * s, R * s, color, { dark: t.dark });
    }

    /* -------------------------------------------------------------- */
    /* Aufteilung und Hilfen                                          */
    /* -------------------------------------------------------------- */

    let task: StateTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const cw = Math.max(250, Math.min(290, Math.round(w * 0.36)));
      if (mode() === 'vergleich') {
        if (wide) return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: w - cw, y: 0, w: cw, h } };
        const h1 = Math.round(h * 0.6);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      if (mode() === 'uebergaenge') {
        if (wide) {
          const ah = Math.round(h * 0.64);
          return { a: { x: 0, y: 0, w: w - cw, h: ah }, b: { x: 0, y: ah, w: w - cw, h: h - ah }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.42);
        const h2 = Math.round(h * 0.2);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      // stoff
      if (wide) {
        const sw = 140;
        return { a: { x: 0, y: 0, w: w - cw - sw, h }, b: { x: w - cw - sw, y: 0, w: sw, h }, c: { x: w - cw, y: 0, w: cw, h } };
      }
      const h1 = Math.round(h * 0.42);
      const sw = 104;
      return { a: { x: 0, y: 0, w: w - sw, h: h1 }, b: { x: w - sw, y: 0, w: sw, h: h1 }, c: { x: 0, y: h1, w, h: h - h1 } };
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
        /** Foto mit Unterschrift in der freien Fläche unter dem Text (entfällt, wenn der Platz zu klein ist) */
        photo(key: string, cap: string, sub?: string): void {
          const img = ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null;
          const h = Math.min(bottom - y - 4, 112);
          if (!img || img.width <= 0 || h < 52) return;
          const size = Math.min(h, maxW * 0.4);
          const py = bottom - 2 - size;
          g.save();
          drawImageFit(g, img, { x, y: py, w: size, h: size });
          g.restore();
          const tx0 = x + size + 12;
          const capW = maxW - size - 12;
          g.font = `700 11.5px ${th().font}`;
          g.fillStyle = th().text;
          let ty = wrapText(cap, tx0, py + size / 2 - (sub ? 16 : 8), capW, 15);
          if (sub) {
            g.font = `500 11px ${th().font}`;
            g.fillStyle = th().muted;
            wrapText(sub, tx0, ty, capW, 14);
          }
        },
        done() {
          g.restore();
        },
      };
    }

    /** Schöne Schrittweite (1, 2, 5 · 10ᵏ) für etwa n Striche. */
    function niceStep(span: number, n: number): number {
      const raw = span / n;
      const e = 10 ** Math.floor(Math.log10(raw));
      const m = raw / e;
      return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e;
    }

    /* -------------------------------------------------------------- */
    /* Stoff erwärmen                                                 */
    /* -------------------------------------------------------------- */

    function currentPositions(): { x: number; y: number }[] {
      const s = sub();
      const st = stateAt(s, p.T);
      const tt = prefersReducedMotion() ? 0 : time;
      const amp = prefersReducedMotion() ? 0 : amplitude(s, p.T);
      const target = Array.from({ length: N }, (_, i) => statePos(st, i, amp, tt));
      if (blendFrom && blendT < 1) {
        const u = blendT * blendT * (3 - 2 * blendT);
        return target.map((q, i) => ({ x: blendFrom![i]!.x + (q.x - blendFrom![i]!.x) * u, y: blendFrom![i]!.y + (q.y - blendFrom![i]!.y) * u }));
      }
      return target;
    }

    function drawStoff(lo: { a: Rect; b: Rect; c: Rect }): void {
      const g = surface.g;
      const t = th();
      const s = sub();
      const st = stateAt(s, p.T);
      const pos = currentPositions();
      last = pos;
      const top = 44;
      drawParticles({ x: lo.a.x + 8, y: lo.a.y + top, w: lo.a.w - 16, h: lo.a.h - top - 8 }, pos, s.color);
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `700 14px ${t.font}`;
      g.fillStyle = t.text;
      g.fillText(`${s.name[ctx.lang]} (${s.formula}) · ${deg(p.T)}`, lo.a.x + lo.a.w / 2, lo.a.y + 6);
      g.font = `800 13px ${t.font}`;
      g.fillStyle = stateColor(st);
      const at = atTransition(s, p.T);
      g.fillText(
        at === 'mp'
          ? s.sublimes
            ? tx('Sublimationstemperatur: fest und gasförmig nebeneinander', 'Sublimation point: solid and gas side by side')
            : tx('Schmelztemperatur: fest und flüssig nebeneinander', 'Melting point: solid and liquid side by side')
          : at === 'bp'
            ? tx('Siedetemperatur: flüssig und gasförmig nebeneinander', 'Boiling point: liquid and gas side by side')
            : STATE_NAME[st][ctx.lang],
        lo.a.x + lo.a.w / 2,
        lo.a.y + 24,
      );
      g.restore();
      drawScale(lo.b, s);
      drawStoffCard(lo.c, s, st);
    }

    /** Senkrechte Temperaturskala mit den drei Bereichen des Stoffes. */
    function drawScale(r: Rect, s: Substance): void {
      const g = surface.g;
      const t = th();
      const T = p.T;
      const pad = Math.max(30, (s.bp - s.mp) * 0.6);
      let lo = Math.max(T_MIN, Math.min(T, s.mp) - pad);
      let hi = Math.min(T_MAX, Math.max(T, s.bp) + pad);
      if (hi - lo < 60) hi = lo + 60;
      const step = niceStep(hi - lo, 5);
      lo = Math.max(T_MIN, Math.floor(lo / step) * step);
      hi = Math.ceil(hi / step) * step;
      const y0 = r.y + r.h - 24;
      const y1 = r.y + 30;
      const Y = (v: number) => y0 + ((v - lo) / (hi - lo)) * (y1 - y0);
      const compact = r.w < 120;
      const bx = r.x + (compact ? 40 : 46);
      const bw = 14;
      g.save();
      const seg = (a: number, b: number, st: State) => {
        const ya = Y(Math.max(lo, Math.min(hi, a)));
        const yb = Y(Math.max(lo, Math.min(hi, b)));
        if (Math.abs(ya - yb) < 0.5) return;
        g.fillStyle = withAlpha(stateColor(st), t.dark ? 0.55 : 0.45);
        g.fillRect(bx - bw / 2, Math.min(ya, yb), bw, Math.abs(ya - yb));
      };
      seg(lo, s.mp, 'solid');
      if (!s.sublimes) seg(s.mp, s.bp, 'liquid');
      seg(s.sublimes ? s.mp : s.bp, hi, 'gas');
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 1;
      g.strokeRect(bx - bw / 2, Y(hi), bw, Y(lo) - Y(hi));
      // Striche
      g.font = `500 10px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
        const y = Y(v);
        g.beginPath();
        g.moveTo(bx - bw / 2 - 4, y);
        g.lineTo(bx - bw / 2, y);
        g.stroke();
        if (Math.abs(y - Y(T)) > 9) g.fillText(`${v < 0 ? '−' : ''}${Math.abs(v)}`, bx - bw / 2 - 6, y);
      }
      // Smp/Sdp rechts
      g.textAlign = 'left';
      g.font = `700 10px ${t.font}`;
      const mark = (v: number, txt: string) => {
        const y = Y(v);
        g.strokeStyle = t.text;
        g.beginPath();
        g.moveTo(bx - bw / 2, y);
        g.lineTo(bx + bw / 2 + 4, y);
        g.stroke();
        g.fillStyle = t.text;
        g.fillText(txt, bx + bw / 2 + 6, y);
      };
      const v = (x: number) => (compact ? '' : ` ${deg(x)}`);
      if (s.sublimes) mark(s.mp, `${tx('Subl.', 'subl.')}${v(s.mp)}`);
      else {
        const ym = Y(s.mp);
        const yb = Y(s.bp);
        const close = Math.abs(ym - yb) < 14;
        mark(s.mp, `${tx('Smp.', 'm.p.')}${v(s.mp)}`);
        g.save();
        if (close) g.translate(0, -12);
        mark(s.bp, `${tx('Sdp.', 'b.p.')}${v(s.bp)}`);
        g.restore();
      }
      // Zeiger
      const yt = Y(T);
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(bx - bw / 2 - 2, yt);
      g.lineTo(bx - bw / 2 - 12, yt - 6);
      g.lineTo(bx - bw / 2 - 12, yt + 6);
      g.closePath();
      g.fill();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx - bw / 2 - 2, yt);
      g.lineTo(bx + bw / 2 + 2, yt);
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `600 10px ${t.font}`;
      g.fillStyle = t.muted;
      g.fillText('°C', bx, r.y + 12);
      g.restore();
    }

    /** Alltagsfoto je Stoff (Bedingung: zeigt die Form bei 20 °C bzw. benennt den Gegenstand, wenn er davon abweicht) */
    const STOFF_PHOTO: Record<string, { key: string; cap: { de: string; en: string }; sub?: { de: string; en: string } }> = {
      wasser: { key: 'wasser', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Glas Wasser', 'a glass of water') },
      ethanol: { key: 'ethanol', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Flasche Ethanol', 'bottle of ethanol') },
      sauerstoff: { key: 'gasflasche', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Gas in der Flasche', 'gas in a cylinder') },
      stickstoff: { key: 'gasflasche', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Gas in der Flasche', 'gas in a cylinder') },
      co2: { key: 'trockeneis', cap: L('Trockeneis', 'Dry ice'), sub: L('festes CO₂ bei −79 °C', 'solid CO₂ at −79 °C') },
      butan: { key: 'feuerzeug', cap: L('Gasfeuerzeug', 'Gas lighter'), sub: L('Butan, flüssig unter Druck', 'butane, liquid under pressure') },
      brom: { key: 'ampulle-brom', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Ampulle mit Brom', 'ampoule of bromine') },
      quecksilber: { key: 'quecksilber', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Quecksilber in einer Schale', 'mercury in a dish') },
      iod: { key: 'ampulle-iod', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Ampulle mit Iod', 'ampoule of iodine') },
      schwefel: { key: 'probe-schwefel', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Schwefelprobe', 'sulfur sample') },
      kochsalz: { key: 'probe-kochsalz', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Kochsalz', 'table salt') },
      gold: { key: 'probe-gold', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Goldprobe', 'gold sample') },
      eisen: { key: 'probe-eisen', cap: L('im Alltag (20 °C)', 'in everyday life (20 °C)'), sub: L('Eisenprobe', 'iron sample') },
    };

    /** Beispielfoto je Übergang (zum Beispielsatz der Karte) */
    const TR_PHOTO: Record<Transition, { key: string; cap: { de: string; en: string } }> = {
      schmelzen: { key: 'eiswuerfel', cap: L('Eiswürfel', 'Ice cubes') },
      erstarren: { key: 'kerze', cap: L('Kerze: Wachs wird fest', 'Candle: wax becomes solid') },
      verdampfen: { key: 'kochtopf', cap: L('Wasser siedet im Topf', 'Water boils in a pot') },
      kondensieren: { key: 'fenster-beschlagen', cap: L('beschlagenes Fenster', 'misted-up window') },
      sublimieren: { key: 'trockeneis', cap: L('Trockeneis', 'Dry ice') },
      resublimieren: { key: 'raureif', cap: L('Raureif', 'Hoarfrost') },
    };

    function drawStoffCard(r: Rect, s: Substance, st: State): void {
      const t = th();
      const w = card(r, stateColor(st));
      w.line(tx(`${s.name.de} ist bei ${deg(p.T)} ${STATE_NAME[st].de}.`, `${s.name.en} is ${STATE_NAME[st].en} at ${deg(p.T)}.`), t.text, 700, 13);
      w.line(
        s.sublimes
          ? tx(`Sublimationstemperatur: ${deg(s.mp)}`, `Sublimation point: ${deg(s.mp)}`)
          : tx(`Schmelztemperatur: ${deg(s.mp)} · Siedetemperatur: ${deg(s.bp)}`, `Melting point: ${deg(s.mp)} · boiling point: ${deg(s.bp)}`),
        t.muted,
        600,
        11.5,
      );
      w.y += 4;
      w.line(PARTICLE_TEXT[st][ctx.lang], t.text, 500, 12);
      w.y += 4;
      w.line(
        tx(
          'Wärmer heißt: Die Teilchen bewegen sich schneller. Die Teilchen selbst werden dabei nicht größer und verändern sich nicht.',
          'Warmer means: the particles move faster. The particles themselves do not get bigger and do not change.',
        ),
        t.muted,
        500,
        11.5,
      );
      if (s.note) w.line(s.note[ctx.lang], t.series[4]!, 600, 11.5);
      w.line(tx(`Bei Raumtemperatur (20 °C): ${STATE_NAME[stateAt(s, ROOM)].de}`, `At room temperature (20 °C): ${STATE_NAME[stateAt(s, ROOM)].en}`), t.muted, 600, 11);
      const ph = STOFF_PHOTO[s.id];
      if (ph) w.photo(ph.key, ph.cap[ctx.lang], ph.sub?.[ctx.lang]);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Stoffe vergleichen                                             */
    /* -------------------------------------------------------------- */

    function drawCompare(lo: { a: Rect; c: Rect }): void {
      const g = surface.g;
      const t = th();
      const r = lo.a;
      const big = p.zoom === 'gross';
      const tmin = big ? -273 : -250;
      const tmax = big ? 3000 : 500;
      const narrow = r.w < 480;
      const labelW = narrow ? 92 : 150;
      const x0 = r.x + labelW + 8;
      const x1 = r.x + r.w - 16;
      const X = (v: number) => x0 + ((Math.max(tmin, Math.min(tmax, v)) - tmin) / (tmax - tmin)) * (x1 - x0);
      const top = r.y + 44;
      const bottom = r.y + r.h - 30;
      const rh = (bottom - top) / SUBSTANCES.length;
      const bh = Math.min(16, rh * 0.62);
      g.save();
      // Raster
      const step = big ? 500 : 100;
      g.font = `500 10px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let v = Math.ceil(tmin / step) * step; v <= tmax; v += step) {
        g.strokeStyle = withAlpha(t.muted, 0.25);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(X(v), top - 4);
        g.lineTo(X(v), bottom);
        g.stroke();
        g.fillStyle = t.muted;
        g.fillText(`${v < 0 ? '−' : ''}${Math.abs(v)}`, X(v), bottom + 4);
      }
      g.fillText('°C', x1, bottom + 16);
      // Zeilen
      SUBSTANCES.forEach((s, i) => {
        const y = top + rh * (i + 0.5);
        const sel = s.id === p.sub;
        if (sel) {
          g.fillStyle = withAlpha(t.series[4]!, 0.1);
          g.fillRect(r.x + 4, y - rh / 2, r.w - 8, rh);
        }
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.font = `${sel ? 800 : 600} ${narrow ? 10 : 11}px ${t.font}`;
        g.fillStyle = t.text;
        g.fillText(narrow ? s.formula : `${s.name[ctx.lang].replace(/ \(.*\)$/, '')} ${s.formula}`, x0 - 8, y);
        const seg = (a: number, b: number, st: State) => {
          const xa = X(a);
          const xb = X(b);
          if (xb - xa < 0.5) return;
          g.fillStyle = withAlpha(stateColor(st), t.dark ? 0.7 : 0.6);
          g.fillRect(xa, y - bh / 2, xb - xa, bh);
        };
        seg(tmin, s.mp, 'solid');
        if (!s.sublimes) seg(s.mp, s.bp, 'liquid');
        seg(s.sublimes ? s.mp : s.bp, tmax, 'gas');
        const st = stateAt(s, p.T);
        g.beginPath();
        g.arc(X(p.T), y, bh * 0.42, 0, Math.PI * 2);
        g.fillStyle = t.bg;
        g.fill();
        g.strokeStyle = stateColor(st);
        g.lineWidth = 3;
        g.stroke();
      });
      // Temperaturlinie
      const xt = X(p.T);
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(xt, top - 8);
      g.lineTo(xt, bottom);
      g.stroke();
      g.setLineDash([]);
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      const lx = Math.max(x0 + 30, Math.min(x1 - 30, xt));
      g.fillText(deg(p.T), lx, top - 10);
      // Legende
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = `600 11px ${t.font}`;
      let lgx = r.x + 10;
      for (const st of STATES) {
        g.fillStyle = withAlpha(stateColor(st), 0.65);
        g.fillRect(lgx, r.y + 10, 14, 10);
        g.fillStyle = t.text;
        g.fillText(STATE_NAME[st][ctx.lang], lgx + 18, r.y + 15);
        lgx += 18 + g.measureText(STATE_NAME[st][ctx.lang]).width + 14;
      }
      g.restore();
      drawCompareCard(lo.c);
    }

    function drawCompareCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[4]!);
      w.line(tx(`Bei ${deg(p.T)} sind`, `At ${deg(p.T)} these are`), t.text, 700, 13);
      for (const st of STATES) {
        const list = SUBSTANCES.filter((s) => stateAt(s, p.T) === st).map((s) => s.name[ctx.lang].replace(/ \(.*\)$/, ''));
        w.line(`${STATE_NAME[st][ctx.lang]}: ${list.length ? list.join(', ') : '–'}`, stateColor(st), 700, 11.5);
      }
      w.y += 4;
      w.line(
        tx(
          'Schmelz- und Siedetemperatur sind Stoffeigenschaften: Jeder Reinstoff hat eigene Werte. Daran kann man Stoffe erkennen.',
          'Melting and boiling points are properties of a substance: every pure substance has its own values. They can be used to identify substances.',
        ),
        t.muted,
        500,
        11.5,
      );
      const s = sub();
      w.line(
        s.sublimes
          ? tx(`${s.name.de}: sublimiert bei ${deg(s.mp)}`, `${s.name.en}: sublimes at ${deg(s.mp)}`)
          : tx(`${s.name.de}: Smp. ${deg(s.mp)}, Sdp. ${deg(s.bp)}`, `${s.name.en}: m.p. ${deg(s.mp)}, b.p. ${deg(s.bp)}`),
        t.series[4]!,
        700,
        11.5,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Übergänge                                                      */
    /* -------------------------------------------------------------- */

    function stateIcon(r: Rect, st: State, highlight: boolean): void {
      const g = surface.g;
      const t = th();
      g.save();
      drawCard(g, r, t, highlight ? stateColor(st) : undefined);
      g.restore();
      const inner = { x: r.x + 6, y: r.y + 18, w: r.w - 12, h: r.h - 22 };
      const pos = Array.from({ length: N }, (_, i) => statePos(st, i, 1, prefersReducedMotion() ? 0 : time));
      drawParticles(inner, pos, stateColor(st), false);
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `800 12px ${t.font}`;
      g.fillStyle = stateColor(st);
      g.fillText(STATE_NAME[st][ctx.lang], r.x + r.w / 2, r.y + 4);
      g.restore();
    }

    function drawTransitions(lo: { a: Rect; b: Rect; c: Rect }): void {
      const g = surface.g;
      const t = th();
      const r = lo.a;
      const sel = p.tr as Transition;
      const iw = Math.min(r.w * 0.3, (r.h - 20) * 0.62, 170);
      const ih = iw * 0.72;
      const nodes: Record<State, { x: number; y: number }> = {
        gas: { x: r.x + r.w / 2, y: r.y + 10 + ih / 2 },
        solid: { x: r.x + 10 + iw / 2, y: r.y + r.h - 10 - ih / 2 },
        liquid: { x: r.x + r.w - 10 - iw / 2, y: r.y + r.h - 10 - ih / 2 },
      };
      // Pfeile zuerst; Beschriftungen weichen einander entlang ihres Pfeils aus
      const placed: { x: number; y: number; w: number; h: number }[] = [];
      for (const tr of TRANSITIONS) {
        const info = TRANSITION_INFO[tr];
        const a = nodes[info.from];
        const b = nodes[info.to];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        // seitlich versetzt, damit Hin- und Rückweg getrennt sind
        const off = 12;
        const nx = -uy * off;
        const ny = ux * off;
        const shrink = Math.min(iw, ih) * 0.62;
        const sx = a.x + ux * shrink + nx;
        const sy = a.y + uy * shrink + ny;
        const ex = b.x - ux * shrink + nx;
        const ey = b.y - uy * shrink + ny;
        const on = tr === sel;
        const col = info.absorbs ? t.series[3]! : t.series[0]!;
        g.save();
        g.strokeStyle = on ? col : withAlpha(col, 0.45);
        g.fillStyle = g.strokeStyle;
        g.lineWidth = on ? 4 : 2;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(ex - ux * 8, ey - uy * 8);
        g.stroke();
        g.beginPath();
        g.moveTo(ex, ey);
        g.lineTo(ex - ux * 12 + uy * 6, ey - uy * 12 - ux * 6);
        g.lineTo(ex - ux * 12 - uy * 6, ey - uy * 12 + ux * 6);
        g.closePath();
        g.fill();
        // Beschriftung neben dem Pfeil, nahe am Anfang (Hin- und Rückweg getrennt)
        const f0 = tr === 'sublimieren' || tr === 'kondensieren' ? 0.64 : 0.5;
        g.font = `${on ? 800 : 600} ${on ? 12 : 11}px ${t.font}`;
        g.textAlign = nx > 1 ? 'left' : nx < -1 ? 'right' : 'center';
        g.textBaseline = ny > 1 ? 'top' : ny < -1 ? 'bottom' : 'middle';
        const label = info.name[ctx.lang];
        const tw = g.measureText(label).width;
        const boxAt = (f: number) => {
          const mx = sx + (ex - sx) * f + nx * 1.3;
          const my = sy + (ey - sy) * f + ny * 1.3;
          const bx = g.textAlign === 'left' ? mx : g.textAlign === 'right' ? mx - tw : mx - tw / 2;
          const by = g.textBaseline === 'top' ? my : g.textBaseline === 'bottom' ? my - 14 : my - 7;
          return { mx, my, bx, by };
        };
        const hits = (b: { bx: number; by: number }) => placed.some((q) => b.bx - 3 < q.x + q.w && b.bx + tw + 3 > q.x && b.by - 1 < q.y + q.h && b.by + 15 > q.y);
        const fBest = [f0, f0 - 0.15, f0 + 0.15, f0 - 0.28, f0 + 0.28].find((f) => !hits(boxAt(f))) ?? f0;
        const { mx, my, bx, by } = boxAt(fBest);
        placed.push({ x: bx - 3, y: by - 1, w: tw + 6, h: 16 });
        g.fillStyle = withAlpha(t.bg, 0.85);
        g.fillRect(bx - 3, by - 1, tw + 6, 16);
        g.fillStyle = on ? col : t.muted;
        g.fillText(label, mx, my);
        g.restore();
      }
      for (const st of STATES) {
        const n = nodes[st];
        const info = TRANSITION_INFO[sel];
        stateIcon({ x: n.x - iw / 2, y: n.y - ih / 2, w: iw, h: ih }, st, st === info.from || st === info.to);
      }
      drawMorph(lo.b, sel);
      drawTrCard(lo.c, sel);
    }

    /** Zeitlupe des gewählten Übergangs. */
    function drawMorph(r: Rect, tr: Transition): void {
      const g = surface.g;
      const t = th();
      const info = TRANSITION_INFO[tr];
      const P = 6;
      const ph = prefersReducedMotion() ? 2.2 : (time % P) / 1;
      let u = 0;
      if (ph < 1.5) u = 0;
      else if (ph < 3.5) u = (ph - 1.5) / 2;
      else if (ph < 5.5) u = 1;
      else u = 1 - (ph - 5.5) / 0.5;
      const e = u * u * (3 - 2 * u);
      const tt = prefersReducedMotion() ? 0 : time;
      const pos = Array.from({ length: N }, (_, i) => {
        const a = statePos(info.from, i, 1, tt);
        const b = statePos(info.to, i, 1, tt);
        return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
      });
      const col = info.absorbs ? t.series[3]! : t.series[0]!;
      const labelH = 36;
      drawParticles({ x: r.x + 6, y: r.y + labelH, w: r.w - 12, h: r.h - labelH - 6 }, pos, stateColor(e < 0.5 ? info.from : info.to));
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `800 13px ${t.font}`;
      g.fillStyle = col;
      g.fillText(`${info.name[ctx.lang]}: ${STATE_NAME[info.from][ctx.lang]} → ${STATE_NAME[info.to][ctx.lang]}`, r.x + r.w / 2, r.y + 4);
      g.font = `600 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.fillText(info.absorbs ? tx('Energie wird zugeführt', 'energy is supplied') : tx('Energie wird abgegeben', 'energy is released'), r.x + r.w / 2, r.y + 20);
      g.restore();
    }

    function drawTrCard(r: Rect, tr: Transition): void {
      const t = th();
      const info = TRANSITION_INFO[tr];
      const col = info.absorbs ? t.series[3]! : t.series[0]!;
      const w = card(r, col);
      w.line(info.name[ctx.lang], col, 800, 14);
      w.line(`${STATE_NAME[info.from][ctx.lang]} → ${STATE_NAME[info.to][ctx.lang]}`, t.text, 700, 12);
      w.line(
        info.absorbs
          ? tx('Energie wird zugeführt: Die Teilchen bewegen sich schneller und lösen sich voneinander.', 'Energy is supplied: the particles move faster and break away from each other.')
          : tx('Energie wird abgegeben: Die Teilchen werden langsamer und rücken zusammen.', 'Energy is released: the particles slow down and move closer together.'),
        t.text,
        500,
        12,
      );
      w.y += 4;
      w.line(tx(`Beispiel: ${info.example.de}`, `Example: ${info.example.en}`), t.muted, 500, 11.5);
      if (tr === 'resublimieren') w.line(tx('Andere Namen: Desublimieren, Deponieren.', 'Also called deposition.'), t.muted, 500, 11);
      if (tr === 'verdampfen')
        w.line(
          tx('Sieden: bei der Siedetemperatur, im ganzen Gefäß (Blasen). Verdunsten: schon darunter, nur an der Oberfläche.', 'Boiling: at the boiling point, throughout the liquid (bubbles). Evaporation: below it, only at the surface.'),
          t.muted,
          500,
          11,
        );
      w.y += 4;
      w.line(
        tx(
          'Bei jedem Übergang bleibt es derselbe Stoff mit denselben Teilchen. Es ändern sich nur Anordnung, Abstand und Bewegung.',
          'In every change of state the substance and its particles stay the same. Only arrangement, distance and motion change.',
        ),
        t.series[4]!,
        600,
        11.5,
      );
      w.photo(TR_PHOTO[tr].key, TR_PHOTO[tr].cap[ctx.lang], tx('Beispiel aus dem Alltag', 'example from everyday life'));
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
      const m = mode();
      if (m === 'stoff') {
        ctx.readout('state', STATE_NAME[stateAt(sub(), p.T)][ctx.lang]);
        ctx.readout('tk', `${ctx.fmt.num(p.T + 273.15, 0)} K`);
      } else {
        ctx.readout('state', null);
        ctx.readout('tk', m === 'vergleich' ? `${ctx.fmt.num(p.T + 273.15, 0)} K` : null);
      }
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
        const st = stateAt(sub(), p.T);
        if (!fresh && (changed.has('T') || changed.has('sub')) && st !== shown && last.length === N && !prefersReducedMotion()) {
          blendFrom = last.map((q) => ({ ...q }));
          blendT = 0;
        }
        if (fresh || changed.has('sub')) shown = st;
        shown = st;
        syncTemperature();
        const m = mode();
        surface.canvas.setAttribute(
          'aria-label',
          ctx.t(m === 'stoff' ? 'canvasStoff' : m === 'vergleich' ? 'canvasVgl' : m === 'uebergaenge' ? 'canvasTr' : 'canvasQuiz'),
        );
        updateReadouts();
        if ((m === 'stoff' || m === 'uebergaenge') && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        ctx.requestRender();
      },
      tick(dt) {
        const m = mode();
        if ((m !== 'stoff' && m !== 'uebergaenge') || prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        const h = Math.min(dt, 0.05);
        time += h;
        if (blendT < 1) blendT = Math.min(1, blendT + h / 0.9);
        liquid.step(h);
        gas.step(h);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        const lo = layout(W, H);
        if (m === 'stoff') drawStoff(lo);
        else if (m === 'vergleich') drawCompare(lo);
        else drawTransitions(lo);
      },
      destroy: () => surface.destroy(),
    };
  },
});
