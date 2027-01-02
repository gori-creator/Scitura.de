import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { beakerProfile, drawCrystalSolid, drawLabBench, drawMagneticStirrer, drawModelStage, drawSphere, drawVessel, ParticleBox, type ChemTheme } from '../../../sim-core/chem';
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
const H0 = 170;
const R = 10;
const N = 36;
const COLS = 9;
const GAP = 2 * R + 1;
const LIQ_H = 64;

/**
 * Teilchenmodell und Aggregatzustände: Stoff erwärmen und abkühlen, Stoffe vergleichen,
 * die sechs Übergänge, Aufgaben.
 */
export default defineSimulation({
  id: 'aggregatzustaende',
  animated: true,
  animatedIf: (v) => v.mode === 'stoff' || v.mode === 'uebergaenge',
  layout: { aspect: 1.42, aspectNarrow: 0.54 },
  // Fotos (Runde 20): Stoff im Alltag in der Stoffkarte, Beispiel zum Übergang in der Übergangskarte
  images: {
    bench: 'labortisch.webp',
    plate: 'heizruehrer.webp',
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const sub = (): Substance => substanceById(p.sub);
    const deg = (t: number) => fmtT(ctx.lang, t);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const stateColor = (s: State) => (s === 'solid' ? th().series[0]! : s === 'liquid' ? th().series[2]! : th().series[3]!);

    /** Schriftgröße, bei der die Zeile in maxW passt (mindestens 11 px) */
    function fitText(s: string, size: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.1;
      g.restore();
      return w > maxW ? Math.max(11, (size * maxW) / w) : size;
    }

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): void {
      const g = surface.g;
      const size = o.maxW ? fitText(s, o.size ?? 13, o.maxW) : (o.size ?? 13);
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
        const b: Rect = { x: ox - 9, y: oy - 9, w: W0 * s + 18, h: H0 * s + 18 };
        g.save();
        roundRect(g, b.x, b.y, b.w, b.h, 14);
        const back = g.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
        back.addColorStop(0, t.dark ? '#22324a' : '#ffffff');
        back.addColorStop(1, t.dark ? '#111b2b' : '#dbe7f3');
        g.fillStyle = back;
        g.fill();
        g.strokeStyle = t.dark ? '#7d8da3' : '#8794a6';
        g.lineWidth = 5;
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
      const pad = 8;
      const gap = 12;
      const none: Rect = { x: 0, y: 0, w: 1, h: 1 };
      const H = h - 2 * pad;
      const Wi = w - 2 * pad;
      if (mode() === 'vergleich') {
        if (wide) {
          const cw = Math.round(Wi * 0.33);
          return { a: { x: pad, y: pad, w: Wi - cw - gap, h: H }, b: none, c: { x: w - pad - cw, y: pad, w: cw, h: H } };
        }
        const h1 = Math.round(H * 0.6);
        return { a: { x: pad, y: pad, w: Wi, h: h1 }, b: none, c: { x: pad, y: pad + h1 + gap, w: Wi, h: H - h1 - gap } };
      }
      if (mode() === 'uebergaenge') {
        if (wide) {
          const aw = Math.round(Wi * 0.46);
          const bh = Math.round(H * 0.45);
          const x = pad + aw + gap;
          return { a: { x: pad, y: pad, w: aw, h: H }, b: { x, y: pad, w: Wi - aw - gap, h: bh }, c: { x, y: pad + bh + gap, w: Wi - aw - gap, h: H - bh - gap } };
        }
        const h1 = Math.round(H * 0.45);
        const h2 = Math.round(H * 0.24);
        return { a: { x: pad, y: pad, w: Wi, h: h1 }, b: { x: pad, y: pad + h1 + 10, w: Wi, h: h2 }, c: { x: pad, y: pad + h1 + h2 + 20, w: Wi, h: H - h1 - h2 - 20 } };
      }
      // stoff
      if (wide) {
        const cw = Math.round(Wi * 0.36);
        const aw = Wi - cw - gap;
        return { a: { x: pad, y: pad, w: aw, h: H }, b: { x: pad + aw - 118, y: pad + 10, w: 108, h: H - 20 }, c: { x: pad + aw + gap, y: pad, w: cw, h: H } };
      }
      const h1 = Math.round(H * 0.5);
      return { a: { x: pad, y: pad, w: Wi, h: h1 }, b: { x: pad + Wi - 98, y: pad + 46, w: 90, h: h1 - 54 }, c: { x: pad, y: pad + h1 + gap, w: Wi, h: H - h1 - gap } };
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
      const box = r;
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
          const h = Math.min(bottom - y - 4, 150);
          if (!img || img.width <= 0 || h < 52) return;
          const size = Math.min(h, maxW * (maxW < 280 ? 0.56 : 0.4));
          const py = bottom - 2 - size;
          g.save();
          drawImageFit(g, img, { x, y: py, w: size, h: size });
          g.restore();
          const tx0 = x + size + 12;
          const capW = maxW - size - 12;
          g.font = `700 13px ${th().font}`;
          g.fillStyle = th().text;
          let ty = wrapText(cap, tx0, py + size / 2 - (sub ? 18 : 8), capW, 17);
          if (sub) {
            g.font = `500 12px ${th().font}`;
            g.fillStyle = th().muted;
            wrapText(sub, tx0, ty, capW, 15);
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
      const at = atTransition(s, p.T);
      const wide = lo.b.w > 100;
      const stateText =
        at === 'mp'
          ? s.sublimes
            ? tx('sublimiert: fest und gasförmig', 'sublimes: solid and gas')
            : tx('schmilzt: fest und flüssig', 'melts: solid and liquid')
          : at === 'bp'
            ? tx('siedet: flüssig und gasförmig', 'boils: liquid and gas')
            : STATE_NAME[st][ctx.lang];
      const a = lo.a;
      const inner: Rect = { x: a.x + 10, y: a.y + 10, w: lo.b.x - a.x - 20, h: a.h - 20 };
      g.save();
      const pw = Math.min(inner.w * (wide ? 0.62 : 0.6), 230);
      const floor = a.y + a.h - (wide ? 16 : 10);
      bench(a, floor - pw * 0.16);

      // Teilchenfenster: starke Vergrößerung der Probe darunter
      const boxW = inner.w;
      const boxH = Math.min(((boxW - 18) / W0) * H0 + 18, a.h * 0.52);
      const boxY = a.y + (wide ? 84 : 46);
      const sx = inner.x + inner.w / 2;
      const plate = drawMagneticStirrer(g, { x: sx, y: floor, w: pw, h: pw * 0.39, theme: t, on: true, image: image('plate'), plateTop: 0.05 });
      const room = plate.plateY - (boxY + boxH) - 14;
      const vh = Math.max(24, Math.min(pw * 0.6, room));
      const vw = Math.min(vh * 1.15, pw * 0.62);
      const cone = g.createLinearGradient(0, boxY + boxH, 0, plate.plateY);
      cone.addColorStop(0, withAlpha(t.series[0]!, 0.12));
      cone.addColorStop(1, withAlpha(t.series[0]!, 0.42));
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(inner.x + 14, boxY + boxH - 4);
      g.lineTo(inner.x + inner.w - 14, boxY + boxH - 4);
      g.lineTo(sx + 5, plate.plateY - vh * 0.2);
      g.lineTo(sx - 5, plate.plateY - vh * 0.2);
      g.closePath();
      g.fill();
      drawProbe(s, st, sx, plate.plateY + 1, vw, vh);
      drawParticles({ x: inner.x, y: boxY, w: boxW, h: boxH }, pos, s.color);
      const title = `${s.name[ctx.lang].replace(/ \(.*\)$/, '')} (${s.formula}) · ${deg(p.T)}`;
      if (wide) {
        pill(title, inner.x, a.y + 26, { align: 'left', size: 17, maxW: inner.w });
        pill(stateText, inner.x, a.y + 58, { align: 'left', size: 14, color: stateColor(st), maxW: inner.w });
      } else {
        pill(title, inner.x - 2, a.y + 22, { align: 'left', size: 14, maxW: a.w * 0.6 });
        const short = at === 'mp' ? (s.sublimes ? tx('sublimiert', 'sublimes') : tx('schmilzt', 'melts')) : at === 'bp' ? tx('siedet', 'boils') : stateText;
        pill(short, a.x + a.w - 8, a.y + 22, { align: 'right', size: 13, color: stateColor(st), maxW: a.w * 0.36 });
      }
      g.restore();
      drawScale(lo.b, s);
      drawStoffCard(lo.c, s, st);
    }

    /** Wirkliches Aussehen: Flüssigkeit (bei hohen Temperaturen glühend) und Gas; ohne Gasfarbe ist es unsichtbar */
    const LOOK: Record<string, { liquid: string; gas?: string }> = {
      wasser: { liquid: '#8cc2ee' },
      ethanol: { liquid: '#cfe3f0' },
      sauerstoff: { liquid: '#a5cdf0' },
      stickstoff: { liquid: '#dbe8f2' },
      co2: { liquid: '#dbe8f2' },
      butan: { liquid: '#e3ecf2' },
      brom: { liquid: '#7a2314', gas: '#b0502c' },
      quecksilber: { liquid: '#a9b2bc' },
      iod: { liquid: '#34203f', gas: '#8a3fb0' },
      schwefel: { liquid: '#d99a1f', gas: '#e0b84a' },
      kochsalz: { liquid: '#ffcf8a' },
      gold: { liquid: '#ffb545' },
      eisen: { liquid: '#ff9a3c' },
    };

    /** Die Probe auf der Platte: fest, flüssig oder gasförmig im Becherglas; (x, y) = Mitte der Standfläche */
    function drawProbe(s: Substance, st: State, x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const look = LOOK[s.id] ?? { liquid: s.color };
      // Glühen bei hohen, Kältehauch bei tiefen Temperaturen
      const heat = Math.max(0, Math.min(1, (p.T - 500) / 1000));
      const cold = Math.max(0, Math.min(1, -p.T / 120));
      const halo = (color: string, k: number, ry: number) => {
        if (k <= 0) return;
        g.save();
        g.translate(x, y - h * 0.25);
        g.scale(1, ry);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, w);
        q.addColorStop(0, withAlpha(color, k));
        q.addColorStop(1, withAlpha(color, 0));
        g.fillStyle = q;
        g.fillRect(-w, -w, 2 * w, 2 * w);
        g.restore();
      };
      halo('#ff7a1c', heat * 0.75, 0.8);
      halo('#dff1ff', cold * 0.8, 0.5);
      const top = h * 0.9;
      // Genau bei der Übergangstemperatur liegen zwei Zustände nebeneinander vor
      const at = atTransition(s, p.T);
      const solid = st === 'solid' || at === 'mp';
      const fluid = st === 'liquid' || at === 'bp';
      if (st === 'gas' && look.gas) {
        g.save();
        const q = g.createLinearGradient(0, y - h * 1.2, 0, y);
        q.addColorStop(0, withAlpha(look.gas, 0));
        q.addColorStop(0.4, withAlpha(look.gas, 0.55));
        q.addColorStop(1, withAlpha(look.gas, 0.75));
        g.fillStyle = q;
        g.fillRect(x - w / 2 + 2, y - h * 1.2, w - 4, h * 1.2 - 3);
        g.restore();
      }
      if (solid) {
        const key = s.id === 'wasser' ? 'eiswuerfel' : s.id === 'co2' ? 'trockeneis' : (STOFF_PHOTO[s.id]?.key ?? '');
        const img = key.startsWith('probe') || key === 'eiswuerfel' || key === 'trockeneis' ? image(key) : null;
        const iw = w * 0.78;
        if (img) {
          const cutBottom = key === 'eiswuerfel' ? 0.125 : key === 'trockeneis' ? 0.115 : key === 'probe-gold' ? 0.34 : 0.275;
          const k = key === 'eiswuerfel' ? Math.min(iw, h * 0.95) / img.width : key === 'trockeneis' ? iw / img.width : (iw * 1.04) / img.width;
          g.drawImage(img, x - (img.width * k) / 2, y - 4 - img.height * k * (1 - cutBottom), img.width * k, img.height * k);
          if (heat > 0) {
            g.save();
            g.globalCompositeOperation = 'lighter';
            g.fillStyle = withAlpha('#ff5a14', heat * 0.3);
            g.fillRect(x - iw / 2, y - 4 - h * 0.3, iw, h * 0.3);
            g.restore();
          }
        } else {
          const color = s.id === 'brom' ? '#6b1f12' : s.id === 'iod' ? '#4a3a5c' : s.id === 'quecksilber' ? '#aab3bd' : '#e6eef5';
          const a = Math.min(w * 0.3, h * 0.42);
          for (const [dx, yaw, k] of [[-0.24, 0.3, 0.85], [0.24, 0.9, 0.9], [0, 0.6, 1.05]] as const) {
            drawCrystalSolid(g, { kind: 'cube', x: x + dx * w, y: y - 4 - a * k * 0.7, size: a * k, theme: t, color, shadow: false, yaw });
          }
        }
      }
      drawVessel(g, beakerProfile(top, w), { x, y, theme: t, fillHeight: fluid ? h * (at === 'mp' ? 0.26 : 0.45) : 0, liquid: look.liquid, shadow: false });
      if (st === 'gas' && !look.gas) {
        // farbloses Gas: aufsteigende helle Schlieren
        g.save();
        g.strokeStyle = t.dark ? 'rgba(220,232,245,0.6)' : 'rgba(255,255,255,0.95)';
        g.lineWidth = 3;
        g.lineCap = 'round';
        for (const k of [-0.25, 0, 0.25]) {
          g.beginPath();
          const y0 = y - h * (fluid ? 0.52 : 0.2);
          const y1 = y - h * (fluid ? 1.15 : 0.95);
          g.moveTo(x + k * w, y0);
          g.bezierCurveTo(x + k * w + 9, y0 + (y1 - y0) / 3, x + k * w - 9, y0 + ((y1 - y0) * 2) / 3, x + k * w, y1);
          g.stroke();
        }
        g.restore();
      }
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
      const y0 = r.y + r.h - 18;
      const y1 = r.y + 34;
      const Y = (v: number) => y0 + ((v - lo) / (hi - lo)) * (y1 - y0);
      const compact = r.w < 100;
      const bx = r.x + (compact ? 44 : 52);
      const bw = compact ? 14 : 18;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      const seg = (a: number, b: number, st: State) => {
        const ya = Y(Math.max(lo, Math.min(hi, a)));
        const yb = Y(Math.max(lo, Math.min(hi, b)));
        if (Math.abs(ya - yb) < 0.5) return;
        g.fillStyle = withAlpha(stateColor(st), t.dark ? 0.8 : 0.7);
        g.fillRect(bx - bw / 2, Math.min(ya, yb), bw, Math.abs(ya - yb));
      };
      seg(lo, s.mp, 'solid');
      if (!s.sublimes) seg(s.mp, s.bp, 'liquid');
      seg(s.sublimes ? s.mp : s.bp, hi, 'gas');
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 1;
      g.strokeRect(bx - bw / 2, Y(hi), bw, Y(lo) - Y(hi));
      // Striche
      g.font = `500 12px ${t.font}`;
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
      g.font = `700 12px ${t.font}`;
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
      const v = (_x: number) => '';
      if (s.sublimes) mark(s.mp, `${tx('Subl.', 'subl.')}${v(s.mp)}`);
      else {
        const ym = Y(s.mp);
        const yb = Y(s.bp);
        const close = Math.abs(ym - yb) < 14;
        mark(s.mp, `${tx('Smp.', 'm.p.')}${v(s.mp)}`);
        g.save();
        if (close) g.translate(0, -14);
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
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.fillText('°C', bx, r.y + 9);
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
          : tx(`Schmelztemperatur: ${deg(s.mp)}`, `Melting point: ${deg(s.mp)}`),
        t.muted,
        600,
        12.5,
      );
      if (!s.sublimes) w.line(tx(`Siedetemperatur: ${deg(s.bp)}`, `Boiling point: ${deg(s.bp)}`), t.muted, 600, 12.5);
      w.y += 4;
      w.line(PARTICLE_TEXT[st][ctx.lang], t.text, 500, 13);
      w.y += 4;
      w.line(
        tx(
          'Wärmer heißt: Die Teilchen bewegen sich schneller. Die Teilchen selbst werden dabei nicht größer und verändern sich nicht.',
          'Warmer means: the particles move faster. The particles themselves do not get bigger and do not change.',
        ),
        t.muted,
        500,
        12.5,
      );
      if (s.note) w.line(s.note[ctx.lang], t.series[4]!, 600, 12.5);
      w.line(tx(`Bei Raumtemperatur (20 °C): ${STATE_NAME[stateAt(s, ROOM)].de}`, `At room temperature (20 °C): ${STATE_NAME[stateAt(s, ROOM)].en}`), t.muted, 600, 12);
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
      drawCard(g, r, t, t.series[0]);
      const narrow = r.w < 440;
      const labelW = narrow ? 86 : 148;
      const x0 = r.x + labelW + 12;
      const x1 = r.x + r.w - 18;
      const X = (v: number) => x0 + ((Math.max(tmin, Math.min(tmax, v)) - tmin) / (tmax - tmin)) * (x1 - x0);
      const top = r.y + 62;
      const bottom = r.y + r.h - 28;
      const rh = (bottom - top) / SUBSTANCES.length;
      const bh = Math.min(20, rh * 0.66);
      g.save();
      // Raster
      const step = big ? 500 : 100;
      g.font = `500 12px ${t.font}`;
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
        if (v !== tmax && narrow && !big && v % 200 !== 0) continue;
        g.fillText(v === tmax ? '°C' : `${v < 0 ? '−' : ''}${Math.abs(v)}`, X(v), bottom + 6);
      }
      // Zeilen
      SUBSTANCES.forEach((s, i) => {
        const y = top + rh * (i + 0.5);
        const sel = s.id === p.sub;
        if (sel) {
          g.fillStyle = withAlpha(t.series[4]!, 0.1);
          roundRect(g, r.x + 5, y - rh / 2, r.w - 10, rh, 7);
          g.fill();
        }
        // Kleines Foto des Stoffes, daneben Name bzw. Formel
        const ph = image(STOFF_PHOTO[s.id]?.key ?? '');
        const ps = Math.min(rh - 3, 32);
        if (ph) drawImageFit(g, ph, { x: r.x + 8, y: y - ps / 2, w: 34, h: ps });
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        const name = narrow ? s.formula : s.name[ctx.lang].replace(/ \(.*\)$/, '');
        g.font = `${sel ? 800 : 600} 13px ${t.font}`;
        const nw = g.measureText(name).width;
        const room = x0 - r.x - 46 - 6;
        if (nw > room) g.font = `${sel ? 800 : 600} ${Math.max(10.5, (13 * room) / nw)}px ${t.font}`;
        g.fillStyle = t.text;
        g.fillText(name, r.x + 46, y);
        g.save();
        roundRect(g, x0, y - bh / 2, x1 - x0, bh, bh / 2);
        g.clip();
        const seg = (a: number, b: number, st: State) => {
          const xa = X(a);
          const xb = X(b);
          if (xb - xa < 0.5) return;
          g.fillStyle = withAlpha(stateColor(st), t.dark ? 0.85 : 0.75);
          g.fillRect(xa, y - bh / 2, xb - xa, bh);
        };
        seg(tmin, s.mp, 'solid');
        if (!s.sublimes) seg(s.mp, s.bp, 'liquid');
        seg(s.sublimes ? s.mp : s.bp, tmax, 'gas');
        const shine = g.createLinearGradient(0, y - bh / 2, 0, y + bh / 2);
        shine.addColorStop(0, 'rgba(255,255,255,0.32)');
        shine.addColorStop(0.5, 'rgba(255,255,255,0)');
        shine.addColorStop(1, 'rgba(0,0,0,0.12)');
        g.fillStyle = shine;
        g.fillRect(x0, y - bh / 2, x1 - x0, bh);
        g.restore();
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
      pill(deg(p.T), Math.max(x0 + 30, Math.min(x1 - 30, xt)), top - 18, { size: 14 });
      // Legende
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = `600 13px ${t.font}`;
      let lgx = r.x + 14;
      for (const st of STATES) {
        g.fillStyle = withAlpha(stateColor(st), 0.65);
        roundRect(g, lgx, r.y + 14, 16, 12, 4);
        g.fill();
        g.fillStyle = t.text;
        g.fillText(STATE_NAME[st][ctx.lang], lgx + 21, r.y + 20.5);
        lgx += 21 + g.measureText(STATE_NAME[st][ctx.lang]).width + 14;
      }
      g.restore();
      drawCompareCard(lo.c);
    }

    function drawCompareCard(r: Rect): void {
      const g = surface.g;
      const t = th();
      const w = card(r, t.series[4]!);
      w.line(tx(`Bei ${deg(p.T)} sind`, `At ${deg(p.T)} these are`), t.text, 700, 15);
      w.y += 4;
      const narrow = r.h < 330;
      for (const st of STATES) {
        const list = SUBSTANCES.filter((s) => stateAt(s, p.T) === st);
        const names = list.map((s) => s.name[ctx.lang].replace(/ \(.*\)$/, '')).join(', ');
        const y0 = w.y;
        // Fotos der Stoffe als kleine Reihe, darunter die Namen
        const bw = r.w - 28;
        const step = Math.min(38, (bw - 90) / Math.max(1, list.length));
        const rowH = narrow ? 26 : 34;
        g.save();
        g.font = `800 14px ${t.font}`;
        g.fillStyle = stateColor(st);
        g.textBaseline = 'middle';
        g.fillText(STATE_NAME[st][ctx.lang], r.x + 14, y0 + rowH / 2);
        list.forEach((s, i) => {
          const img = image(STOFF_PHOTO[s.id]?.key ?? '');
          if (img) drawImageFit(g, img, { x: r.x + 14 + 78 + i * step, y: y0 + 1, w: Math.min(34, step), h: rowH - 2 });
        });
        g.restore();
        w.y = y0 + rowH + 2;
        w.line(names || tx('keiner dieser Stoffe', 'none of these'), t.text, 500, 12.5);
        w.y += narrow ? 2 : 7;
      }
      w.y += 4;
      w.line(
        tx(
          'Schmelz- und Siedetemperatur sind Stoffeigenschaften: Jeder Reinstoff hat eigene Werte. Daran kann man Stoffe erkennen.',
          'Melting and boiling points are properties of a substance: every pure substance has its own values. They can be used to identify substances.',
        ),
        t.muted,
        500,
        12.5,
      );
      const s = sub();
      w.line(
        s.sublimes
          ? tx(`${s.name.de}: sublimiert bei ${deg(s.mp)}`, `${s.name.en}: sublimes at ${deg(s.mp)}`)
          : tx(`${s.name.de}: Smp. ${deg(s.mp)}, Sdp. ${deg(s.bp)}`, `${s.name.en}: m.p. ${deg(s.mp)}, b.p. ${deg(s.bp)}`),
        t.series[4]!,
        700,
        13,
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
      const inner = { x: r.x + 4, y: r.y + 20, w: r.w - 8, h: r.h - 22 };
      const pos = Array.from({ length: N }, (_, i) => statePos(st, i, 1, prefersReducedMotion() ? 0 : time));
      drawParticles(inner, pos, stateColor(st), false);
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `800 14px ${t.font}`;
      g.fillStyle = stateColor(st);
      g.fillText(STATE_NAME[st][ctx.lang], r.x + r.w / 2, r.y + 6);
      g.restore();
    }

    function drawTransitions(lo: { a: Rect; b: Rect; c: Rect }): void {
      const g = surface.g;
      const t = th();
      const r = lo.a;
      const sel = p.tr as Transition;
      drawCard(g, r, t, t.series[3]);
      const narrow = r.h < 400;
      // Von unten nach oben: fest, flüssig, gasförmig – nach oben wird Energie zugeführt
      const iw = Math.min(r.w * (narrow ? 0.4 : 0.42), 170);
      const gap = narrow ? 40 : 58;
      const ih = (r.h - 24 - 2 * gap) / 3;
      const cx = r.x + r.w / 2;
      const yOf: Record<State, number> = { gas: r.y + 12, liquid: r.y + 12 + ih + gap, solid: r.y + 12 + 2 * (ih + gap) };
      const labels: { s: string; x: number; y: number; color: string; on: boolean; align: 'left' | 'center' | 'right'; maxW: number }[] = [];
      for (const tr of TRANSITIONS) {
        const info = TRANSITION_INFO[tr];
        const on = tr === sel;
        const col = info.absorbs ? t.series[3]! : t.series[0]!;
        const up = info.absorbs;
        const side = up ? -1 : 1;
        g.save();
        g.strokeStyle = on ? col : withAlpha(col, 0.42);
        g.fillStyle = g.strokeStyle;
        g.lineWidth = on ? 7 : 3.5;
        g.lineCap = 'butt';
        const head = on ? 15 : 10;
        const far = tr === 'sublimieren' || tr === 'resublimieren';
        let hx: number;
        let hy: number;
        let dir: number;
        g.beginPath();
        if (far) {
          // Bogen an der Mitte vorbei
          const x = cx + side * (iw / 2);
          const ox = cx + side * (r.w / 2 - 16);
          const yg = yOf.gas + ih * 0.5;
          const ys = yOf.solid + ih * 0.5;
          const [y1, y2] = up ? [ys, yg] : [yg, ys];
          const q = up ? -1 : 1;
          g.moveTo(x, y1);
          g.lineTo(ox - side * 18, y1);
          g.quadraticCurveTo(ox, y1, ox, y1 + q * 18);
          g.lineTo(ox, y2 - q * 18);
          g.quadraticCurveTo(ox, y2, ox - side * 18, y2);
          g.lineTo(x + side * head, y2);
          hx = x;
          hy = y2;
          dir = side > 0 ? Math.PI : 0;
          labels.push({ s: info.name[ctx.lang], x: cx + side * (r.w / 2 - 8), y: yOf.liquid + ih / 2, color: col, on, align: side < 0 ? 'left' : 'right', maxW: (r.w - iw) / 2 - 12 });
        } else {
          const low = info.from === 'solid' || info.to === 'solid' ? yOf.solid : yOf.liquid;
          const x = cx + side * iw * 0.16;
          const [y1, y2] = up ? [low, low - gap] : [low - gap, low];
          g.moveTo(x, y1);
          g.lineTo(x, y2 + (up ? head : -head));
          hx = x;
          hy = y2;
          dir = up ? -Math.PI / 2 : Math.PI / 2;
          labels.push({ s: info.name[ctx.lang], x: x + side * 13, y: low - gap / 2, color: col, on, align: up ? 'right' : 'left', maxW: 140 });
        }
        g.stroke();
        g.translate(hx, hy);
        g.rotate(dir);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-head, -head * 0.62);
        g.lineTo(-head, head * 0.62);
        g.closePath();
        g.fill();
        g.restore();
      }
      const now = TRANSITION_INFO[sel];
      for (const st of STATES) stateIcon({ x: cx - iw / 2, y: yOf[st], w: iw, h: ih }, st, st === now.from || st === now.to);
      for (const l of labels) pill(l.s, l.x, l.y, { size: l.on ? 14 : 12.5, color: l.on ? l.color : t.muted, align: l.align, maxW: l.maxW });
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
      drawModelStage(g, r, t, col);
      const labelH = 46;
      // Foto zum Übergang links neben dem Teilchenbild
      const pic = image(TR_PHOTO[tr].key);
      const ps = pic ? Math.min(r.h - labelH - 14, r.w * 0.28) : 0;
      if (pic) {
        const pr: Rect = { x: r.x + 12, y: r.y + labelH + (r.h - labelH - 10 - ps) / 2, w: ps, h: ps };
        g.save();
        roundRect(g, pr.x, pr.y, pr.w, pr.h, 9);
        g.clip();
        drawImageFit(g, pic, pr);
        g.restore();
      }
      drawParticles({ x: r.x + ps + (ps ? 22 : 12), y: r.y + labelH + 4, w: r.w - ps - (ps ? 36 : 24), h: r.h - labelH - 16 }, pos, stateColor(e < 0.5 ? info.from : info.to));
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.font = `800 15px ${t.font}`;
      g.fillStyle = col;
      g.fillText(`${info.name[ctx.lang]}: ${STATE_NAME[info.from][ctx.lang]} → ${STATE_NAME[info.to][ctx.lang]}`, r.x + r.w / 2, r.y + 9);
      g.font = `600 13px ${t.font}`;
      g.fillStyle = t.muted;
      g.fillText(info.absorbs ? tx('Energie wird zugeführt', 'energy is supplied') : tx('Energie wird abgegeben', 'energy is released'), r.x + r.w / 2, r.y + 28);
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
          ? tx('Energie wird zugeführt: Die Teilchen lösen sich voneinander und werden beweglicher.', 'Energy is supplied: the particles break away from each other and can move more freely.')
          : tx('Energie wird abgegeben: Die Teilchen rücken zusammen und halten sich gegenseitig fest.', 'Energy is released: the particles move closer together and hold on to each other.'),
        t.text,
        500,
        13,
      );
      w.y += 4;
      w.line(tx(`Beispiel: ${info.example.de}`, `Example: ${info.example.en}`), t.muted, 500, 12.5);
      if (tr === 'resublimieren') w.line(tx('Andere Namen: Desublimieren, Deposition.', 'Also called deposition.'), t.muted, 500, 12);
      if (tr === 'verdampfen')
        w.line(
          tx('Sieden: bei der Siedetemperatur, im ganzen Gefäß (Blasen). Verdunsten: schon darunter, nur an der Oberfläche.', 'Boiling: at the boiling point, throughout the liquid (bubbles). Evaporation: below it, only at the surface.'),
          t.muted,
          500,
          12,
        );
      w.y += 4;
      w.line(
        tx(
          'Bei jedem Übergang bleibt es derselbe Stoff mit denselben Teilchen. Es ändern sich nur Anordnung, Abstand und Bewegung.',
          'In every change of state the substance and its particles stay the same. Only arrangement, distance and motion change.',
        ),
        t.series[4]!,
        600,
        12.5,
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
        if (mode() !== 'ueben') sheet.leave();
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
