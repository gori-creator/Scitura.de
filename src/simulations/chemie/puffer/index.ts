import { drawPhElectrodePhoto } from './ph-electrode-photo';
import { defineSimulation, drawCard, measureSubText, Plot, roundRect, subText, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  drawBeaker,
  drawCable,
  drawChargeBadge,
  drawIon,
  drawMeter,
  drawPhProbe,
  drawPipette,
  drawSmallCharge,
  drawSphere,
  drawSphereShadow,
  indicatorFormColor,
  mixColor,
  readAtomColors,
  readIndicatorColors,
  type AtomColors,
  type ChemTheme,
  type IndicatorPalette,
} from '../../../sim-core/chem';
import {
  amounts,
  BUFFER_IDS,
  bufferById,
  bufferPH,
  capacity,
  checkTask,
  curve,
  hhPH,
  limits,
  makeTask,
  pairFractions,
  pKaOf,
  rng,
  universalMix,
  waterPH,
  type BufferState,
  type BufferTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'versuch' | 'kurve' | 'verhaeltnis' | 'ueben';

/**
 * Puffer: Wasser und Puffer im Vergleich beim Zutropfen von Salzsäure oder Natronlauge,
 * Pufferkurve mit Pufferbereich, Henderson-Hasselbalch mit Anteilen von HA und A⁻, Aufgaben.
 */
export default defineSimulation({
  id: 'puffer',
  layout: { aspect: 1.55, aspectNarrow: 0.47 },
  images: { electrode: 'ph-elektrode.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'kurve', label: L('Pufferkurve', 'Buffer curve') },
        { value: 'verhaeltnis', label: L('Henderson-Hasselbalch', 'Henderson–Hasselbalch') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'versuch',
    },
    {
      key: 'buf',
      type: 'choice',
      label: L('Puffersystem', 'Buffer system'),
      options: BUFFER_IDS.map((id) => {
        const b = bufferById(id);
        return { value: id, label: L(`${b.acid} / ${b.base}`, `${b.acid} / ${b.base}`) };
      }),
      default: 'acetate',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ca', type: 'number', label: L('c(Säure HA) in mol/L', 'c(acid HA) in mol/L'), min: 0, max: 0.5, step: 0.0001, default: 0.1, visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'cb', type: 'number', label: L('c(Base A⁻) in mol/L', 'c(base A⁻) in mol/L'), min: 0, max: 0.5, step: 0.0001, default: 0.1, visibleIf: (v) => v.mode !== 'ueben' },
    {
      key: 'add',
      type: 'choice',
      label: L('Zutropfen', 'Add'),
      options: [
        { value: 'hcl', label: L('Salzsäure', 'Hydrochloric acid') },
        { value: 'naoh', label: L('Natronlauge', 'Sodium hydroxide') },
      ],
      default: 'hcl',
      visibleIf: (v) => v.mode === 'versuch' || v.mode === 'kurve',
    },
    { key: 'n', type: 'number', label: L('Zugabe in mmol (1 mol/L, also mL)', 'Amount added in mmol (1 mol/L, i.e. mL)'), min: 0, max: 20, step: 0.1, default: 0, visibleIf: (v) => v.mode === 'versuch' || v.mode === 'kurve' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Tropfe Säure oder Lauge in beide Gläser. Links reines Wasser, rechts der Puffer.', 'Add acid or base to both beakers. Pure water on the left, the buffer on the right.')
      : v.mode === 'kurve'
        ? L('Links von der Mitte wird Salzsäure zugegeben, rechts Natronlauge. Im grünen Band puffert die Lösung gut.', 'Left of the centre hydrochloric acid is added, right of it sodium hydroxide. In the green band the solution buffers well.')
        : v.mode === 'verhaeltnis'
          ? L('Ändere das Verhältnis von Base zu Säure. Bei 1 : 1 ist pH = pK_S.', 'Change the ratio of base to acid. At 1 : 1, pH = pK_a.')
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 'ph', label: L('pH Puffer', 'pH buffer'), spoiler: true },
    { key: 'pw', label: L('pH Wasser', 'pH water'), spoiler: true },
    { key: 'hh', label: L('pH nach Henderson-Hasselbalch', 'pH by Henderson–Hasselbalch'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Acetatpuffer und Wasser', 'Acetate buffer and water'), values: { mode: 'versuch', buf: 'acetate', ca: 0.1, cb: 0.1, add: 'hcl', n: 2 } },
    { id: 'base', label: L('Natronlauge in den Ammoniakpuffer', 'Sodium hydroxide into the ammonia buffer'), values: { mode: 'versuch', buf: 'ammonium', ca: 0.1, cb: 0.1, add: 'naoh', n: 3 } },
    { id: 'blood', label: L('Blutpuffer', 'Blood buffer'), values: { mode: 'versuch', buf: 'blood', ca: 0.0012, cb: 0.024, add: 'hcl', n: 0.5 } },
    { id: 'exhaust', label: L('Puffer erschöpft', 'Buffer exhausted'), values: { mode: 'kurve', buf: 'acetate', ca: 0.1, cb: 0.1, add: 'hcl', n: 12 } },
    { id: 'weak', label: L('Verdünnter Puffer', 'Dilute buffer'), values: { mode: 'kurve', buf: 'acetate', ca: 0.01, cb: 0.01, add: 'hcl', n: 0.5 } },
    { id: 'phos', label: L('Phosphatpuffer pH 7,5', 'Phosphate buffer pH 7.5'), values: { mode: 'verhaeltnis', buf: 'phosphate', ca: 0.05, cb: 0.1 } },
    { id: 'hh', label: L('Henderson-Hasselbalch 1 : 1', 'Henderson–Hasselbalch 1 : 1'), values: { mode: 'verhaeltnis', buf: 'acetate', ca: 0.1, cb: 0.1 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Puffer',
      canvasExp: 'Zwei Bechergläser mit Wasser und Puffer, pH-Meter, Teilchenbild des Puffers',
      canvasCurve: 'pH-Wert von Puffer und Wasser über der zugegebenen Säure oder Lauge',
      canvasHH: 'Anteile von Säure und Base über dem pH-Wert mit Henderson-Hasselbalch',
      canvasQuiz: 'Übungsaufgabe zu Puffern',
    },
    en: {
      canvas: 'Buffer',
      canvasExp: 'Two beakers with water and buffer, pH meters, particle view of the buffer',
      canvasCurve: 'pH of buffer and water against the added acid or base',
      canvasHH: 'Fractions of acid and base against pH with Henderson–Hasselbalch',
      canvasQuiz: 'Practice task on buffers',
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
    /** Aufgabenmodus (`_hide=1`): gesuchte Werte und Rechenwege auch im Bild verdecken. */
    const hideKey = () => ctx.isHidden('ph');
    const pKname = () => tx('pK_S', 'pK_a');
    const buf = () => bufferById(p.buf);
    const signed = () => (p.add === 'naoh' ? p.n : -p.n);
    const state = (): BufferState => ({ buf: buf().id, ca: p.ca, cb: p.cb, n: signed() });
    let palette: IndicatorPalette = readIndicatorColors(surface.canvas);
    let colors: AtomColors = readAtomColors(surface.canvas);

    /** pH mit zwei Nachkommastellen (feste Stellen wie am Messgerät). */
    const ph2 = (x: number) => {
      const s = x.toFixed(2).replace('-', '−');
      return ctx.lang === 'de' ? s.replace('.', ',') : s;
    };

    function uniColor(pH: number): string {
      const m = universalMix(pH);
      return mixColor(indicatorFormColor(palette, m.a, th(), 0.8), indicatorFormColor(palette, m.b, th(), 0.8), m.t);
    }

    /** Bereich der x-Achse der Pufferkurve in mmol. */
    function nMax(): number {
      const l = limits(state());
      const m = Math.max(l.acid, l.base, p.n);
      const raw = Math.min(20, Math.max(1, m * 1.6));
      // Vielfaches des Teilstrichabstands, damit die Beschriftung bei 0 aufgeht
      return raw > 6 ? Math.ceil(raw / 5) * 5 : Math.ceil(raw);
    }

    /* -------------------------------------------------------------- */
    /* Zustand und Aufteilung                                         */
    /* -------------------------------------------------------------- */

    let task: BufferTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
      if (m === 'versuch') {
        if (wide) {
          const h1 = Math.round(h * 0.65);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.37);
        // der Blutpuffer hat den längsten Kartentext, dort bekommt die Karte mehr Platz
        const h2 = Math.round(h * (p.buf === 'blood' ? 0.17 : 0.21));
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'kurve' || m === 'verhaeltnis') {
        if (wide) return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: w - cw, y: 0, w: cw, h } };
        const h1 = Math.round(h * 0.5);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      const r = { x: 0, y: 0, w: 1, h: 1 };
      return { a: r, b: r, c: r };
    }

    const PAD = { left: 46, right: 16, top: 34, bottom: 34 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [-20, 20],
      y: [0, 14],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'kurve' || mode() === 'verhaeltnis' ? layout(w, h).a : hidden),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, font: { size: number; weight: number; color: string }): number {
      const g = surface.g;
      // „pK_S“ mit echtem tiefgestelltem Index
      const style = { ...font, family: th().font, align: 'left' as const, baseline: 'top' as const };
      const width = (v: string) => (v.includes('_') ? measureSubText(g, v, style) : g.measureText(v).width);
      const draw = (v: string, ly: number) => {
        if (!v.includes('_')) return g.fillText(v, x, ly);
        subText(g, v, x, ly, style);
        g.font = `${font.weight} ${font.size}px ${th().font}`;
        g.fillStyle = font.color;
      };
      for (const raw of t.split('\n')) {
        // Verhältnisse („0,1 : 0,1“) und „pH 7“ nicht auseinanderreißen
        const para = raw.replace(/(\d) : (\d)/g, '$1\u00a0:\u00a0$2').replace(/pH (\d)/g, 'pH\u00a0$1');
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (width(next) > maxW && line) {
            draw(line, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) draw(line, y);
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
        line(t: string, color = th().text, weight = 500, size = 12) {
          if (y + size > bottom) return;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35, { size, weight, color });
        },
        done() {
          g.restore();
        },
      };
    }

    /* Teilchen mit Formel: Kugel (Kern-Bausteine) + Beschriftung       */
    /* -------------------------------------------------------------- */

    /** Ion aus der Beschriftung erkennen: Schlüssel für `drawIon` und Ladung (null: kein bekanntes Ion). */
    function parseIon(label: string): { ion: string | null; charge: number; base: string } {
      const m = /^(.*?)([²³]?)([⁺⁻])$/.exec(label);
      if (!m) return { ion: null, charge: 0, base: label };
      const base = m[1]!;
      const charge = (m[2] === '²' ? 2 : m[2] === '³' ? 3 : 1) * (m[3] === '⁺' ? 1 : -1);
      const known: Record<string, string> = { 'Cl': 'Cl', 'Na': 'Na', 'H₃O': 'H3O', 'OH': 'OH', 'NH₄': 'NH4' };
      return { ion: known[base] ?? null, charge, base };
    }

    /** Breite eines Teilchens (Kugel + Abstand + Text) bei Kugelradius `br` und Schriftgröße `size`. */
    function chipWidth(label: string, br: number, size: number): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(label).width;
      g.restore();
      return 2 * br + 7 + w;
    }

    /** Nur die Kugel eines Teilchens. */
    function drawBall(label: string, bx: number, cy: number, br: number, color: string): void {
      const g = surface.g;
      const t = th();
      const p = parseIon(label);
      if (p.ion) {
        const poly = p.ion === 'H3O' || p.ion === 'OH' || p.ion === 'NH4';
        drawIon(g, { ion: p.ion, charge: p.charge, x: bx, y: cy, radius: poly ? Math.max(Math.min(8, br), br * 1.1) : br * (p.ion === 'Cl' ? 1 : 0.9), colors, theme: t, label: false });
      } else {
        drawSphereShadow(g, bx, cy, br, t.dark);
        drawSphere(g, bx, cy, br, color, { dark: t.dark });
        if (p.charge !== 0) {
          if (br < 11) drawSmallCharge(g, bx, cy, br, p.charge, t);
          else drawChargeBadge(g, bx + br * 0.72, cy - br * 0.72, p.charge, Math.max(7, Math.min(br * 0.42, 14)), t);
        }
      }
    }

    /** Teilchen mittig in (cx, cy): Kugel links, Formel rechts; `color` für Teilchen ohne eigenes Kern-Bild. */
    function drawChip(label: string, cx: number, cy: number, br: number, size: number, color: string): void {
      const g = surface.g;
      const t = th();
      const w = chipWidth(label, br, size);
      const x0 = cx - w / 2;
      const bx = x0 + br;
      drawBall(label, bx, cy, br, color);
      g.save();
      g.font = `700 ${size}px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 2.4;
      g.strokeStyle = withAlpha(t.bg, 0.55);
      g.strokeText(label, x0 + 2 * br + 7, cy + 0.5);
      g.fillStyle = t.text;
      g.fillText(label, x0 + 2 * br + 7, cy + 0.5);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Versuch                                                        */
    /* -------------------------------------------------------------- */

    function glass(cx: number, by: number, bh: number, mw: number, pH: number, title: string, sub: string, r: Rect, dpH: number, color: string): void {
      const g = surface.g;
      const t = th();
      drawBeaker(g, { x: cx, y: by, h: bh, theme: t, level: 0.62, liquid: uniColor(pH), marks: false });
      const mh = mw * 0.62;
      const my = Math.max(r.y + 50, by - bh - mh - 18);
      // Sonde und Pipette beginnen erst unter dem Messgerät (wenig Höhe)
      const below = my + mh + 6;
      // Tropfpipette mit der zugetropften Lösung
      if (p.n > 0) {
        const pTop = Math.max(by - bh - bh * 0.55, below);
        drawPipette(g, { x: cx - bh * 0.18, top: pTop, h: Math.max(20, by - bh * 0.93 - pTop), theme: t, level: 0.5, liquid: withAlpha(p.add === 'hcl' ? t.series[3]! : t.series[0]!, 0.35) });
      }
      const electrode = ctx.images.get('electrode');
      const probeBox = { x: cx + bh * 0.2, top: Math.max(by - bh - 10, below), bottom: by - 10, w: Math.max(8, bh * 0.08), theme: t };
      const probe = electrode ? drawPhElectrodePhoto(g, electrode, probeBox.x, probeBox.top, probeBox.bottom) : drawPhProbe(g, probeBox);
      const sockets = drawMeter(g, { x: cx, y: my + mh / 2, w: mw, h: mh, value: hideKey() ? '?' : ph2(pH), unit: 'pH', theme: t });
      drawCable(g, probe.cable.x, probe.cable.y, sockets.plus.x, sockets.plus.y, t.text, 14);
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.fillStyle = t.text;
      g.font = `700 13px ${t.font}`;
      g.fillText(title, cx, my - 5);
      g.textBaseline = 'top';
      g.fillStyle = t.muted;
      g.font = `600 11px ${t.font}`;
      g.fillText(sub, cx, by + 4);
      g.fillStyle = color;
      g.font = `700 12px ${t.font}`;
      if (!hideKey()) g.fillText(`ΔpH = ${dpH >= 0 ? '+' : '−'}${ph2(Math.abs(dpH))}`, cx, by + 19);
      g.restore();
    }

    function drawExperiment(r: Rect): void {
      const g = surface.g;
      const t = th();
      const s = state();
      const b = buf();
      const pw = waterPH(s.n, b.celsius);
      const pb = bufferPH(s);
      const mw = Math.min(100, r.w * 0.26);
      // Becher so groß, wie Höhe und Breite es erlauben (Hinweis, Messgerät und zwei Textzeilen bleiben frei)
      const bh = Math.max(60, Math.min(r.h - 38 - 50 - mw * 0.62 - 14, r.w * 0.3, 190));
      const by = r.y + r.h - 38;
      const dw = pw - waterPH(0, b.celsius);
      const db = pb - bufferPH({ ...s, n: 0 });
      glass(r.x + r.w * 0.27, by, bh, mw, pw, tx('Wasser', 'Water'), tx('100 mL Wasser', '100 mL water'), r, dw, t.series[3]!);
      glass(r.x + r.w * 0.73, by, bh, mw, pb, tx('Puffer', 'Buffer'), `100 mL ${b.acid} / ${b.base}`, r, db, t.series[2]!);
      // Zugabe als Plakette
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `700 12px ${t.font}`;
      const col = p.add === 'hcl' ? t.series[3]! : t.series[0]!;
      const what = p.add === 'hcl' ? 'HCl' : 'NaOH';
      const note = p.n > 0 ? tx(`je ${num(p.n, 1)}\u00a0mmol ${what} zugetropft`, `${num(p.n, 1)}\u00a0mmol ${what} added to each`) : tx('noch nichts zugetropft', 'nothing added yet');
      const nw = g.measureText(note).width + 24;
      const cx = r.x + r.w / 2;
      g.fillStyle = withAlpha(col, 0.12);
      roundRect(g, cx - nw / 2, r.y + 8, nw, 22, 11);
      g.fill();
      g.fillStyle = col;
      g.fillText(note, cx, r.y + 19.5);
      g.restore();
    }

    /** Teilchenbild: 20 Teilchen HA und A⁻ (Anteile), überschüssige H₃O⁺ bzw. OH⁻ extra. */
    function drawParticles(r: Rect): void {
      const g = surface.g;
      const t = th();
      const s = state();
      const b = buf();
      const { nHA, nA, excess } = amounts(s);
      const tot = nHA + nA;
      const N = 20;
      const items: { label: string; color: string; filled: boolean }[] = [];
      const kA = tot > 0 ? Math.round((nA / tot) * N) : 0;
      if (tot > 0) {
        for (let k = 0; k < N - kA; k++) items.push({ label: b.acid, color: t.series[3]!, filled: true });
        for (let k = 0; k < kA; k++) items.push({ label: b.base, color: t.series[0]!, filled: false });
      }
      const base = Math.max(tot, 1);
      const extra = Math.min(8, Math.round((Math.abs(excess) / base) * N));
      for (let k = 0; k < extra; k++) items.push(excess < 0 ? { label: 'H₃O⁺', color: t.series[4]!, filled: true } : { label: 'OH⁻', color: t.series[2]!, filled: true });
      const box = { x: r.x + 10, y: r.y + 6, w: r.w - 20, h: r.h - 12 };
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fill();
      g.strokeStyle = withAlpha(t.muted, 0.4);
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = t.muted;
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      if (!hideKey()) g.fillText(
        tx(`Puffer: n(${b.acid}) = ${num(nHA, 2)} mmol, n(${b.base}) = ${num(nA, 2)} mmol`, `Buffer: n(${b.acid}) = ${num(nHA, 2)} mmol, n(${b.base}) = ${num(nA, 2)} mmol`),
        box.x + 8,
        box.y + 6,
      );
      if (!items.length) {
        g.fillText(tx('Kein Puffer: Säure und Base fehlen.', 'No buffer: acid and base are missing.'), box.x + 8, box.y + 26);
        g.restore();
        return;
      }
      const top = box.y + 24;
      const rr = rng(11);
      const order = items.map((_, i) => i).sort(() => rr() - 0.5);
      const size = 11;
      const br = size * 0.75;
      const chip = Math.max(...items.map((it) => chipWidth(it.label, br, size))) + 6;
      const cols = Math.max(1, Math.floor((box.w - 8) / chip));
      const ch = (box.y + box.h - top) / Math.ceil(items.length / cols);
      if (ch >= 15.5) {
        const cw = (box.w - 8) / cols;
        order.forEach((idx, slot) => {
          const it = items[idx]!;
          drawChip(it.label, box.x + 4 + ((slot % cols) + 0.5) * cw, top + (Math.floor(slot / cols) + 0.5) * ch, br, size, it.color);
        });
      } else {
        // zu viele Teilchen für Formeln an jeder Kugel: Kugeln dicht setzen, Formeln einmal als Legende darunter
        const kinds = [...new Map(items.map((it) => [it.label, it])).values()];
        const legendY = box.y + box.h - 13;
        const area = legendY - 12 - top;
        // lieber mehr Kugeln je Reihe als winzige Kugeln
        const perRow = Math.max(10, Math.ceil(items.length / Math.max(2, Math.floor(area / 18))));
        const rows = Math.ceil(items.length / perRow);
        const cw = (box.w - 8) / perRow;
        const rh = area / rows;
        const small = Math.min(9, rh / 2 - 1, cw / 2 - 3);
        order.forEach((idx, slot) => {
          const it = items[idx]!;
          drawBall(it.label, box.x + 4 + ((slot % perRow) + 0.5) * cw, top + (Math.floor(slot / perRow) + 0.5) * rh, small, it.color);
        });
        const lw = (box.w - 8) / kinds.length;
        kinds.forEach((it, i) => drawChip(it.label, box.x + 4 + (i + 0.5) * lw, legendY, br, size, it.color));
      }
      g.restore();
    }

    function drawExpCard(r: Rect): void {
      const t = th();
      const s = state();
      const b = buf();
      const pKa = pKaOf(b);
      const pb = bufferPH(s);
      const hh = hhPH(s);
      const { nHA, nA, excess } = amounts(s);
      const w = card(r, t.series[2]!);
      w.line(b.name[ctx.lang], t.text, 700, 12.5);
      w.line(`${b.acid} + H₂O ⇌ ${b.base} + H₃O⁺ · ${pKname()} = ${num(pKa, 2)}`, t.muted, 600, 11);
      if (hideKey()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.y += 4;
      w.line(tx('Säure dazu: die Base fängt H₃O⁺ ab', 'Acid added: the base captures H₃O⁺'), t.text, 700, 11.5);
      w.line(`${b.base} + H₃O⁺ → ${b.acid} + H₂O`, p.add === 'hcl' ? t.series[3]! : t.muted, 700, 11.5);
      w.line(tx('Lauge dazu: die Säure fängt OH⁻ ab', 'Base added: the acid captures OH⁻'), t.text, 700, 11.5);
      w.line(`${b.acid} + OH⁻ → ${b.base} + H₂O`, p.add === 'naoh' ? t.series[0]! : t.muted, 700, 11.5);
      w.y += 4;
      w.line('Henderson-Hasselbalch:', t.text, 700, 11.5);
      w.line(`pH = ${pKname()} + lg(n(${b.base}) / n(${b.acid}))`, t.muted, 600, 11);
      if (hh !== null) w.line(`pH = ${num(pKa, 2)} + lg(${num(nA, 2)} / ${num(nHA, 2)}) = ${ph2(hh)}`, t.series[2]!, 700, 11.5);
      else
        w.line(
          excess !== 0
            ? tx('Puffer erschöpft: Eine Komponente ist verbraucht, die Formel gilt nicht mehr.', 'Buffer exhausted: one component is used up, the equation no longer applies.')
            : tx('Ohne Säure oder ohne Base gibt es keinen Puffer.', 'Without acid or without base there is no buffer.'),
          t.series[3]!,
          700,
          11.5,
        );
      w.line(tx(`genau gerechnet: pH = ${ph2(pb)}`, `exact: pH = ${ph2(pb)}`), t.muted, 600, 11);
      w.y += 4;
      w.line(tx(`Pufferkapazität β ≈ ${num(capacity(s), 0)} mmol/(L · pH)`, `Buffer capacity β ≈ ${num(capacity(s), 0)} mmol/(L · pH)`), t.text, 600, 11);
      w.line(b.note[ctx.lang], t.muted, 500, 11);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Pufferkurve                                                    */
    /* -------------------------------------------------------------- */

    function setupPlot(): void {
      if (mode() === 'kurve') {
        const m = nMax();
        plot.setAxes({
          x: { label: tx('HCl ← n in mmol → NaOH', 'HCl ← n in mmol → NaOH'), minStep: m > 6 ? 5 : 1, format: (v) => num(Math.abs(v - m), 0) },
          y: { label: 'pH', minStep: 2, format: (v) => (v > 14 ? '' : num(v, 0)) },
        });
        plot.setRangePadded([0, 2 * m], [0, 14], PAD);
      } else if (mode() === 'verhaeltnis') {
        plot.setAxes({ x: { label: 'pH', minStep: 2, format: (v) => num(v, 0) }, y: { label: tx('Anteil in %', 'fraction in %'), minStep: 25, format: (v) => num(v, 0) } });
        plot.setRangePadded([0, 14], [0, 100], PAD);
      }
    }

    /** Legende rechts mit Hintergrund; top als Anteil der Plothöhe. */
    function legend(lines: { text: string; color: string }[], top: number, left = false): void {
      const g = surface.g;
      const t = th();
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      const style = { size: 11, weight: 700, family: t.font, color: t.text };
      const w = Math.max(...lines.map((l) => measureSubText(g, l.text, style))) + 14;
      const h = lines.length * 15 + 8;
      const x = left ? r.x + PAD.left + 8 : r.x + r.w - PAD.right - w - 4;
      const y = r.y + (r.h - h) * top;
      g.fillStyle = withAlpha(t.bg, 0.85);
      roundRect(g, x, y, w, h, 6);
      g.fill();
      lines.forEach((l, k) => subText(g, l.text, left ? x + 7 : x + w - 7, y + 5 + k * 15, { ...style, color: l.color, align: left ? 'left' : 'right', baseline: 'top' }));
      g.restore();
    }

    function drawCurve(): void {
      const t = th();
      const s = state();
      const b = buf();
      const pKa = pKaOf(b);
      const m = nMax();
      const pts = curve({ buf: s.buf, ca: s.ca, cb: s.cb }, m, 240);
      // x intern: n + m, damit die pH-Achse am linken Rand liegt
      const X = (n: number) => n + m;
      plot.begin();
      plot.grid();
      // Pufferbereich pK_S ± 1
      plot.polygon(
        [
          [0, pKa - 1],
          [2 * m, pKa - 1],
          [2 * m, pKa + 1],
          [0, pKa + 1],
        ],
        { fill: withAlpha(t.series[2]!, 0.13) },
      );
      plot.hline(pKa, { color: withAlpha(t.series[2]!, 0.7), width: 1, dash: [5, 4] });
      // Grenzen: eine Pufferkomponente verbraucht
      const l = limits(s);
      if (l.acid > 0 && l.acid <= m) plot.vline(X(-l.acid), { color: withAlpha(t.muted, 0.6), width: 1, dash: [3, 4] });
      if (l.base > 0 && l.base <= m) plot.vline(X(l.base), { color: withAlpha(t.muted, 0.6), width: 1, dash: [3, 4] });
      plot.polyline(
        pts.map((q) => [X(q.n), q.water] as [number, number]),
        { color: t.series[1]!, width: 2.5, dash: [6, 4] },
      );
      plot.polyline(
        pts.map((q) => [X(q.n), q.buffer] as [number, number]),
        { color: t.series[2]!, width: 3 },
      );
      const n = signed();
      if (Math.abs(n) <= m) {
        plot.point(X(n), waterPH(n, b.celsius), { color: t.series[1]!, radius: 5 });
        plot.point(X(n), bufferPH(s), { color: t.series[2]!, radius: 6 });
      }
      // Ursprung liegt bei n = −m (HCl): die Null dort ausblenden und den echten Wert schreiben
      const ox = plot.px(0);
      const oy = plot.py(0);
      plot.axes({ blocked: [{ x: ox - 24, y: oy + 1, w: 22, h: 18 }] });
      plot.end();
      const g = surface.g;
      g.save();
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(num(m, 0), ox, oy + 6);
      g.restore();
      legend(
        [
          { text: tx('Puffer', 'buffer'), color: t.series[2]! },
          { text: tx('Wasser', 'water'), color: t.series[1]! },
          { text: tx(`Pufferbereich ${pKname()} ± 1`, `buffer range ${pKname()} ± 1`), color: t.muted },
        ],
        // oben links ist bei der Pufferkurve immer frei
        0.12,
        true,
      );
    }

    function drawCurveCard(r: Rect): void {
      const t = th();
      const s = state();
      const b = buf();
      const l = limits(s);
      const pb = bufferPH(s);
      const pw = waterPH(s.n, b.celsius);
      const w = card(r, t.series[2]!);
      w.line(b.name[ctx.lang], t.text, 700, 12.5);
      w.line(tx(`${num(p.ca, 4)} mol/L ${b.acid} und ${num(p.cb, 4)} mol/L ${b.base}, 100 mL`, `${num(p.ca, 4)} mol/L ${b.acid} and ${num(p.cb, 4)} mol/L ${b.base}, 100 mL`), t.muted, 600, 11);
      w.y += 4;
      w.line(tx(`Zugabe: ${num(p.n, 1)} mmol ${p.add === 'hcl' ? 'HCl' : 'NaOH'}`, `Added: ${num(p.n, 1)} mmol ${p.add === 'hcl' ? 'HCl' : 'NaOH'}`), t.text, 700, 12);
      if (!hideKey()) w.line(tx(`Puffer: pH ${ph2(pb)} · Wasser: pH ${ph2(pw)}`, `Buffer: pH ${ph2(pb)} · water: pH ${ph2(pw)}`), t.text, 700, 12);
      w.y += 4;
      w.line(
        tx(
          `Der Puffer fängt bis zu ${num(l.acid, 1)} mmol HCl (so viel ${b.base}) und ${num(l.base, 1)} mmol NaOH (so viel ${b.acid}) ab. Danach steigt oder fällt der pH steil – der Puffer ist erschöpft (gestrichelte Linien).`,
          `The buffer captures up to ${num(l.acid, 1)} mmol HCl (that much ${b.base}) and ${num(l.base, 1)} mmol NaOH (that much ${b.acid}). Beyond that the pH rises or falls steeply – the buffer is exhausted (dashed lines).`,
        ),
        t.text,
        500,
        11,
      );
      w.line(
        tx(
          `Am flachsten ist die Kurve bei pH = ${pKname()}: Dort ist die Pufferkapazität am größten. Je konzentrierter der Puffer, desto mehr fängt er ab; das Verhältnis bestimmt den pH-Wert.`,
          `The curve is flattest at pH = ${pKname()}: that is where the buffer capacity is largest. The more concentrated the buffer, the more it captures; the ratio sets the pH.`,
        ),
        t.muted,
        500,
        11,
      );
      w.line(tx(`β ≈ ${num(capacity(s), 0)} mmol/(L · pH)`, `β ≈ ${num(capacity(s), 0)} mmol/(L · pH)`), t.series[2]!, 700, 11.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Henderson-Hasselbalch                                          */
    /* -------------------------------------------------------------- */

    function drawFractions(): void {
      const t = th();
      const b = buf();
      const pKa = pKaOf(b);
      const s = { ...state(), n: 0 };
      const pH = bufferPH(s);
      const ha: [number, number][] = [];
      const a: [number, number][] = [];
      for (let x = 0; x <= 14.001; x += 0.05) {
        const f = pairFractions(b, x);
        ha.push([x, 100 * f.ha]);
        a.push([x, 100 * f.a]);
      }
      plot.begin();
      plot.grid();
      plot.polygon(
        [
          [pKa - 1, 0],
          [pKa + 1, 0],
          [pKa + 1, 100],
          [pKa - 1, 100],
        ],
        { fill: withAlpha(t.series[2]!, 0.13) },
      );
      plot.vline(pKa, { color: withAlpha(t.series[2]!, 0.7), width: 1, dash: [5, 4] });
      plot.polyline(ha, { color: t.series[3]!, width: 3 });
      plot.polyline(a, { color: t.series[0]!, width: 3 });
      if (p.ca + p.cb > 0) {
        const f = pairFractions(b, pH);
        plot.vline(pH, { color: t.text, width: 1.5 });
        plot.point(pH, 100 * f.ha, { color: t.series[3]!, radius: 6 });
        plot.point(pH, 100 * f.a, { color: t.series[0]!, radius: 6 });
      }
      plot.axes();
      plot.end();
      legend(
        [
          { text: b.acid, color: t.series[3]! },
          { text: b.base, color: t.series[0]! },
          { text: `${pKname()} ± 1`, color: t.muted },
        ],
        0.45,
      );
    }

    function drawHHCard(r: Rect): void {
      const t = th();
      const b = buf();
      const pKa = pKaOf(b);
      const s = { ...state(), n: 0 };
      const hh = hhPH(s);
      const w = card(r, t.series[0]!);
      w.line('Henderson-Hasselbalch', t.text, 700, 13);
      w.line(`pH = ${pKname()} + lg( c(A⁻) / c(HA) )`, t.text, 700, 12);
      w.y += 4;
      w.line(`${b.acid} / ${b.base}: ${pKname()} = ${num(pKa, 2)}`, t.muted, 600, 11.5);
      if (hh !== null) {
        const ratio = p.cb / p.ca;
        w.line(`c(${b.base}) : c(${b.acid}) = ${num(p.cb, 4)} : ${num(p.ca, 4)} = ${num(ratio, 2)}`, t.series[0]!, 700, 11.5);
        if (!hideKey()) w.line(`pH = ${num(pKa, 2)} + lg(${num(ratio, 2)}) = ${num(pKa, 2)} ${Math.log10(ratio) >= 0 ? '+' : '−'} ${num(Math.abs(Math.log10(ratio)), 2)} = ${ph2(hh)}`, t.series[2]!, 700, 11.5);
        if (!hideKey()) w.line(tx(`genau gerechnet: pH = ${ph2(bufferPH(s))}`, `exact: pH = ${ph2(bufferPH(s))}`), t.muted, 600, 11);
      } else w.line(tx('Für einen Puffer braucht man Säure und Base.', 'A buffer needs both acid and base.'), t.series[3]!, 700, 11.5);
      w.y += 4;
      w.line(
        tx(
          'Bei 1 : 1 ist pH = pK_S. Ist zehnmal so viel Base da, ist der pH um 1 größer; bei zehnmal so viel Säure um 1 kleiner. Darüber hinaus puffert die Lösung kaum noch: Pufferbereich pK_S ± 1.',
          'At 1 : 1, pH = pK_a. With ten times as much base the pH is 1 higher; with ten times as much acid 1 lower. Beyond that the solution barely buffers: buffer range pK_a ± 1.',
        ),
        t.text,
        500,
        11,
      );
      w.line(
        tx(
          'Verdünnen ändert das Verhältnis nicht – der pH bleibt, nur die Kapazität sinkt. Bei sehr kleinen Konzentrationen weicht der genaue Wert ab.',
          'Diluting does not change the ratio – the pH stays, only the capacity falls. At very low concentrations the exact value differs.',
        ),
        t.muted,
        500,
        11,
      );
      if (b.id === 'blood') w.line(b.note[ctx.lang], t.muted, 500, 11);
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
      for (const k of ['ph', 'pw', 'hh']) ctx.readout(k, null);
      const m = mode();
      if (m === 'ueben') return;
      const s = m === 'verhaeltnis' ? { ...state(), n: 0 } : state();
      ctx.readout('ph', ph2(bufferPH(s)));
      if (m !== 'verhaeltnis') ctx.readout('pw', ph2(waterPH(s.n, buf().celsius)));
      const hh = hhPH(s);
      ctx.readout('hh', hh === null ? '–' : ph2(hh));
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
        setupPlot();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'versuch' ? 'canvasExp' : m === 'kurve' ? 'canvasCurve' : m === 'verhaeltnis' ? 'canvasHH' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        ctx.requestRender();
      },
      render() {
        palette = readIndicatorColors(surface.canvas);
        colors = readAtomColors(surface.canvas);
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plot.resize();
        setupPlot();
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'versuch') {
          drawExperiment(lo.a);
          drawParticles(lo.b);
          drawExpCard(lo.c);
        } else if (m === 'kurve') {
          drawCurve();
          drawCurveCard(lo.c);
        } else {
          drawFractions();
          drawHHCard(lo.c);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
