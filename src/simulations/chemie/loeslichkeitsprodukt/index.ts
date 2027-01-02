import { defineSimulation, drawCard, drawPhotoRow, measureSubText, Plot, prefersReducedMotion, roundRect, subText, Surface, TaskSheet, withAlpha, type Rect, type SubTextStyle } from '../../../sim-core';
import { drawBeaker, drawCrystalSolid, drawIon, drawLabBench, drawTestTube, ionRadiusPm, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import {
  boundaryLgAnion,
  checkTask,
  dissolve,
  equation,
  ionProduct,
  kspExpression,
  kspUnit,
  makeTask,
  pKsp,
  precipitate,
  rng,
  saltById,
  SALTS,
  solubility,
  solubilityApprox,
  solubilityMg,
  solubilityWith,
  type Salt,
  type SolTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'loesen' | 'fremdion' | 'faellung' | 'ueben';

/** Bereich der lg-Achsen im Fällungsdiagramm und Verschiebung (y-Achse links, x-Achse unten). */
const LG_MIN = -10;

/**
 * Löslichkeitsgleichgewicht: Auflösen bis zur Sättigung mit Bodenkörper (dynamisches Gleichgewicht),
 * gleichioniger Zusatz, Fällung über das Ionenprodukt, Aufgaben.
 */
const SALT_PHOTOS: Record<string, { key: string; cap: Record<'de' | 'en', string> }> = {
  CaF2: { key: 'fluorit', cap: { de: 'Flussspat (Fluorit)', en: 'Fluorite' } },
  CaSO4: { key: 'gips', cap: { de: 'Gips', en: 'Gypsum' } },
  CaCO3: { key: 'kalkstein', cap: { de: 'Kalkstein', en: 'Limestone' } },
  'Ca(OH)2': { key: 'loeschkalk', cap: { de: 'Löschkalk', en: 'Slaked lime' } },
};

export default defineSimulation({
  id: 'loeslichkeitsprodukt',
  images: {
    fluorit: 'fluorit.webp',
    gips: 'gips.webp',
    kalkstein: 'kalkstein.webp',
    loeschkalk: 'loeschkalk.webp',
    bench: 'labortisch.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'loesen',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'loesen', label: L('Lösen und Sättigung', 'Dissolving and saturation') },
        { value: 'fremdion', label: L('Gleichioniger Zusatz', 'Common-ion effect') },
        { value: 'faellung', label: L('Fällung', 'Precipitation') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'loesen',
    },
    {
      key: 'salt',
      type: 'choice',
      label: L('Salz', 'Salt'),
      options: SALTS.map((s) => ({ value: s.id, label: L(`${s.name.de} ${s.formula}`, `${s.name.en} ${s.formula}`) })),
      default: 'AgCl',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'lm', type: 'number', label: L('Portion: lg(m in mg), in 100 mL Wasser', 'Portion: lg(m in mg), in 100 mL water'), min: -3, max: 4, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'loesen' },
    {
      key: 'ion',
      type: 'choice',
      label: L('Zusatz', 'Added ion'),
      options: [
        { value: 'an', label: L('Anion (z. B. NaCl)', 'anion (e.g. NaCl)') },
        { value: 'kat', label: L('Kation (z. B. AgNO₃)', 'cation (e.g. AgNO₃)') },
      ],
      default: 'an',
      visibleIf: (v) => v.mode === 'fremdion',
    },
    { key: 'lc', type: 'number', label: L('lg(c Zusatz in mol/L)', 'lg(c added in mol/L)'), min: -7, max: 0, step: 0.1, default: -2, visibleIf: (v) => v.mode === 'fremdion' },
    { key: 'la', type: 'number', label: L('lg c(Kation) nach dem Mischen', 'lg c(cation) after mixing'), min: -8, max: 0, step: 0.1, default: -3, visibleIf: (v) => v.mode === 'faellung' },
    { key: 'lb', type: 'number', label: L('lg c(Anion) nach dem Mischen', 'lg c(anion) after mixing'), min: -8, max: 0, step: 0.1, default: -3, visibleIf: (v) => v.mode === 'faellung' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'loesen'
      ? L('Gib mehr Salz ins Wasser. Ab der Sättigung bleibt ein Bodenkörper – und die Konzentration der Ionen ändert sich nicht mehr.', 'Add more salt to the water. Beyond saturation a solid remains – and the ion concentration no longer changes.')
      : v.mode === 'fremdion'
        ? L('Gib eines der beiden Ionen zusätzlich in die Lösung. Wie viel Salz löst sich dann noch?', 'Add extra of one of the two ions. How much salt still dissolves?')
        : v.mode === 'faellung'
          ? L('Liegt der Punkt über der Linie, ist das Ionenprodukt größer als K_L: Es fällt ein Niederschlag aus.', 'If the point lies above the line, the ion product exceeds K_sp: a precipitate forms.')
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 's', label: L('Löslichkeit s', 'Solubility s'), spoiler: true },
    { key: 'q', label: L('Q / K_L', 'Q / K_sp'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Silberchlorid gesättigt', 'Saturated silver chloride'), values: { mode: 'loesen', salt: 'AgCl', lm: 1 } },
    { id: 'gypsum', label: L('Gips: gut sichtbar löslich', 'Gypsum: visibly soluble'), values: { mode: 'loesen', salt: 'CaSO4', lm: 1.8 } },
    { id: 'limewater', label: L('Kalkwasser', 'Limewater'), values: { mode: 'loesen', salt: 'Ca(OH)2', lm: 2.3 } },
    { id: 'common', label: L('AgCl in Kochsalzlösung', 'AgCl in salt solution'), values: { mode: 'fremdion', salt: 'AgCl', ion: 'an', lc: -2 } },
    { id: 'caf2', label: L('CaF₂ mit Calcium- oder Fluoridzusatz', 'CaF₂ with added calcium or fluoride'), values: { mode: 'fremdion', salt: 'CaF2', ion: 'kat', lc: -2 } },
    { id: 'test', label: L('Chloridnachweis', 'Chloride test'), values: { mode: 'faellung', salt: 'AgCl', la: -3, lb: -4 } },
    { id: 'nopre', label: L('Zu verdünnt: kein Niederschlag', 'Too dilute: no precipitate'), values: { mode: 'faellung', salt: 'AgCl', la: -6, lb: -5 } },
    { id: 'pbi2', label: L('Bleiiodid („Goldregen“)', 'Lead iodide ("golden rain")'), values: { mode: 'faellung', salt: 'PbI2', la: -2, lb: -1.5 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Löslichkeitsprodukt',
      canvasDis: 'Becherglas mit gelösten Ionen und Bodenkörper, Anteil gelöst',
      canvasCommon: 'Löslichkeit über der Konzentration des zugesetzten Ions',
      canvasPre: 'Konzentrationen von Kation und Anion mit Grenzlinie des Löslichkeitsprodukts und Reagenzglas',
      canvasQuiz: 'Übungsaufgabe zum Löslichkeitsprodukt',
    },
    en: {
      canvas: 'Solubility product',
      canvasDis: 'Beaker with dissolved ions and solid, fraction dissolved',
      canvasCommon: 'Solubility against the concentration of the added ion',
      canvasPre: 'Cation and anion concentrations with the solubility product boundary and a test tube',
      canvasQuiz: 'Practice task on the solubility product',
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
    const salt = (): Salt => saltById(p.salt);
    /** Aufgabenmodus (`_hide=1`): gesuchte Werte und Rechenwege auch im Bild verdecken. */
    const hideKey = () => ctx.isHidden(mode() === 'faellung' ? 'q' : 's');
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const KL = () => tx('K_L', 'K_sp');

    function sci(x: number, digits = 3): string {
      if (!Number.isFinite(x)) return '∞';
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a >= 1e-2 && a < 1e4) {
        const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
        return num(x, Math.min(d, 4));
      }
      let e = Math.floor(Math.log10(a));
      let m = x / 10 ** e;
      if (Math.abs(Number(m.toFixed(digits - 1))) >= 10) {
        m /= 10;
        e += 1;
      }
      const sup = String(e)
        .split('')
        .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
        .join('');
      return Math.abs(m - 1) < 0.005 ? `10${sup}` : `${num(m, digits - 1)} · 10${sup}`;
    }
    const mgText = (mg: number) => (mg >= 1000 ? `${num(mg / 1000, 2)} g` : `${sci(mg)} mg`);

    /* -------------------------------------------------------------- */
    /* Zustand und Aufteilung                                         */
    /* -------------------------------------------------------------- */

    let task: SolTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let time = 0;

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
      if (m === 'loesen') {
        if (wide) {
          const h1 = Math.round(h * 0.78);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.4);
        const h2 = Math.round(h * 0.1);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'fremdion') {
        if (wide) return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: w - cw, y: 0, w: cw, h } };
        const h1 = Math.round(h * 0.5);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      if (m === 'faellung') {
        if (wide) {
          const tw = Math.round((w - cw) * 0.26);
          return { a: { x: 0, y: 0, w: w - cw - tw, h }, b: { x: w - cw - tw, y: 0, w: tw, h }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.46);
        const tw = Math.round(w * 0.28);
        return { a: { x: 0, y: 0, w: w - tw, h: h1 }, b: { x: w - tw, y: 0, w: tw, h: h1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      const r = { x: 0, y: 0, w: 1, h: 1 };
      return { a: r, b: r, c: r };
    }

    const PAD = { left: 50, right: 16, top: 30, bottom: 34 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [0, 7],
      y: [0, 8],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'fremdion' || mode() === 'faellung' ? layout(w, h).a : hidden),
    });

    /** Verschiebungen der Achsen (intern = lg-Wert − min), damit die Achsen links und unten liegen. */
    let xMin = -7;
    let yMin = -12;
    let yMax = -4;

    function commonRange(): void {
      const s = salt();
      const sw = solubility(s);
      const lo = Math.log10(solubilityWith(s, p.ion === 'kat' ? 1 : 0, p.ion === 'kat' ? 0 : 1));
      // eine Zehnerpotenz Luft unten, damit die Kurve die Achsenbeschriftung nicht trifft
      yMin = Math.floor(lo) - 1;
      yMax = Math.ceil(Math.log10(sw) + 0.4);
      if (yMax - yMin < 3) yMin = yMax - 3;
      xMin = -7;
    }

    function setupPlot(): void {
      const m = mode();
      if (m === 'fremdion') {
        commonRange();
        const span = yMax - yMin;
        plot.setAxes({
          x: { label: tx('lg c(Zusatz)', 'lg c(added)'), minStep: 1, format: (v) => num(v + xMin, 0) },
          y: { label: 'lg s', minStep: span > 8 ? 2 : 1, format: (v) => num(v + yMin, 0) },
        });
        plot.setRangePadded([0, -xMin], [0, span], PAD);
      } else if (m === 'faellung') {
        xMin = LG_MIN;
        yMin = LG_MIN;
        plot.setAxes({
          x: { label: tx('lg c(Kation)', 'lg c(cation)'), minStep: 2, format: (v) => num(v + LG_MIN, 0) },
          y: { label: tx('lg c(Anion)', 'lg c(anion)'), minStep: 2, format: (v) => num(v + LG_MIN, 0) },
        });
        plot.setRangePadded([0, -LG_MIN], [0, -LG_MIN], { ...PAD, top: 46 });
      }
    }

    /** Achsen zeichnen; die Null im Ursprung durch die echten Werte ersetzen. */
    function axesShifted(): void {
      const ox = plot.px(0);
      const oy = plot.py(0);
      plot.axes({ blocked: [{ x: ox - 30, y: oy - 10, w: 28, h: 30 }] });
      const g = surface.g;
      const t = th();
      g.save();
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(num(xMin, 0), ox, oy + 6);
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      g.fillText(num(yMin, 0), ox - 6, oy - 1);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    /** Zahl, Zehnerpotenz und Einheit beim Umbrechen zusammenhalten. */
    const glue = (t: string) => t.replace(/ · 10/g, '\u00a0·\u00a010').replace(/(\d|[⁰¹²³⁴⁵⁶⁷⁸⁹]) (?=(mol|mg|mL|g)([^a-zäöü]|$))/g, '$1\u00a0');

    /** Text umbrechen; Indizes wie in „K_L“ werden tiefgestellt. */
    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, style: SubTextStyle): number {
      const g = surface.g;
      const put = (line: string) => subText(g, line, x, y, style);
      for (const para of glue(t).split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (measureSubText(g, next, style) > maxW && line) {
            put(line);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) put(line);
        y += lh;
      }
      return y;
    }

    /** Text auf deckender Plakette (für Beschriftungen auf dem Foto). */
    function plaque(value: string, x: number, y: number, size: number, weight: number, color: string, align: 'left' | 'center' = 'center'): void {
      const g = surface.g;
      const t = th();
      const style: SubTextStyle = { size, family: t.font, weight, color, align, baseline: 'middle' };
      const w = measureSubText(g, value, style);
      g.fillStyle = withAlpha(t.bg, 0.94);
      roundRect(g, (align === 'left' ? x : x - w / 2) - 6, y - size * 0.75, w + 12, size * 1.5, 5);
      g.fill();
      subText(g, value, x, y, style);
    }

    /** Labortisch als Hintergrund eines Teilbereichs (abgerundet). */
    function bench(r: Rect, edge: number): void {
      const g = surface.g;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.clip();
      drawLabBench(g, { x: r.x, y: r.y, w: r.w, h: r.h, top: edge, theme: th(), image: ctx.images.get('bench') });
      g.restore();
    }

    /** Foto des festen Salzes unter der Karte (nur wo Platz ist); gibt die verkleinerte Kartenfläche zurück. */
    function photoBelow(r: Rect): Rect {
      const ph = SALT_PHOTOS[salt().id];
      const img = ph ? ctx.images.get(ph.key) : null;
      if (!ph || !img || r.h < 330) return r;
      const th2 = Math.min(104, r.h * 0.26);
      drawPhotoRow(surface.g, [{ img, caption: ph.cap[ctx.lang] }], { x: r.x + 8, y: r.y + r.h - th2 - 8, w: r.w - 16, h: th2 }, { theme: th(), maxTile: th2 * 1.6 });
      return { x: r.x, y: r.y, w: r.w, h: r.h - th2 - 8 };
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
          y = wrapText(t, x, y, maxW, size * 1.35, { size, family: th().font, weight, color, align: 'left', baseline: 'top' });
        },
        done() {
          g.restore();
        },
      };
    }

    let atomCols: AtomColors = readAtomColors();
    let colsDark = ctx.theme.dark;
    const refreshColors = () => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        colsDark = ctx.theme.dark;
      }
    };

    /** Kleiner Kristall des Salzes (Würfel in Stofffarbe, Glanz und helle Kanten) statt eines flachen Quadrats. */
    function grain(x: number, y: number, s: number, color: string, k = 0): void {
      drawCrystalSolid(surface.g, { kind: 'salt', x, y, size: s, theme: th(), color, shadow: false, yaw: 0.35 + (k % 5) * 0.28, pitch: 0.4 + (k % 3) * 0.05, seed: k });
    }

    /** Ion aus Formel wie „Ag+“, „SO4^2-“, „Ba^2+“ (Schlüssel der Löslichkeitsdaten) in Ladung und Teilchenname zerlegen. */
    function ionSpec(f: string): { ion: string; charge: number } {
      const m = /^(.*?)(?:\^(\d+))?([+-])$/.exec(f);
      if (!m) return { ion: f, charge: 0 };
      return { ion: m[1]!, charge: (m[2] ? Number(m[2]) : 1) * (m[3] === '+' ? 1 : -1) };
    }

    /** Ion als glänzende Kugel (bzw. Kugelgruppe) mit Ladung; Größe nach dem Ionenradius, `r` ist der Bezugsradius. */
    function ion(x: number, y: number, r: number, spec: { ion: string; charge: number }, extra: { label?: boolean; angle?: number; spin?: number } = {}): void {
      const k = Math.max(0.8, Math.min(1.45, ionRadiusPm(spec.ion, spec.charge) / 130));
      drawIon(surface.g, { ion: spec.ion, charge: spec.charge, x, y, radius: r * k, colors: atomCols, theme: th(), label: extra.label ?? false, angle: extra.angle, spin: extra.spin });
    }

    /* -------------------------------------------------------------- */
    /* Lösen und Sättigung                                            */
    /* -------------------------------------------------------------- */

    function drawDissolve(r: Rect): void {
      const g = surface.g;
      const t = th();
      const s = salt();
      const mg = 10 ** p.lm;
      const d = dissolve(s, mg);
      const sw = solubility(s);
      // Becher endet unter den beiden Titelzeilen
      // links bleibt Platz für die Legende
      g.font = `600 11px ${t.font}`;
      const legW = 36 + Math.max(g.measureText(s.cation).width, g.measureText(s.anion).width);
      const bh = Math.min(r.h * 0.78, r.w * 0.62, 300, r.h - 62, (r.w - legW - 32) / 0.78);
      const bw = bh * 0.78;
      const cx = Math.max(r.x + r.w * 0.5, r.x + legW + 16 + bw / 2);
      const by = r.y + r.h - 14;
      const level = 0.95;
      bench({ x: r.x + 4, y: r.y + 2, w: r.w - 8, h: r.h - 4 }, by - 10);
      drawBeaker(g, { x: cx, y: by, h: bh, theme: t, level, liquid: withAlpha(t.series[0]!, t.dark ? 0.16 : 0.1), marks: false });
      // Innenraum der Flüssigkeit (Näherung an das Becherprofil)
      const left = cx - bw * 0.42;
      const right = cx + bw * 0.42;
      const top = by - bh * 0.8 * level + 4;
      const floor = by - 8;
      // Bodenkörper: Schichthöhe wächst logarithmisch mit der Masse
      let solidTop = floor;
      if (d.saturated) {
        const rel = Math.max(0, Math.min(1, (Math.log10(d.solidMg / (sw * s.M * 100)) + 2) / 5));
        const layers = 1 + Math.round(rel * 5);
        const gs = Math.max(6, Math.min(10, bw / 26));
        const cs = gs * 1.7;
        const rowH = cs * 0.5;
        const rr = rng(3);
        // Haufen aus kleinen Kristallen: hintere Reihen zuerst, die vorderen überdecken sie
        for (let k = layers - 1; k >= 0; k--) {
          const yy = floor - cs * 0.55 - rowH * k;
          const n = Math.floor(((right - left) * (1 - k * 0.12)) / (cs * 0.8));
          const x0 = cx - (n * cs * 0.8) / 2;
          for (let i = 0; i < n; i++) grain(x0 + (i + 0.5) * cs * 0.8 + (rr() - 0.5) * 2, yy + (rr() - 0.5) * 1.5, cs, s.color, i + k * 7);
        }
        solidTop = floor - cs * 0.55 - rowH * (layers - 1) - cs * 0.55;
      }
      // Ionen: Anzahl ∝ c (bezogen auf die Sättigung), 12 Formeleinheiten bei Sättigung
      const units = Math.round(12 * (d.cs / sw));
      const cSpec = ionSpec(s.data.cation.formula);
      const aSpec = ionSpec(s.data.anion.formula);
      const list: { kind: 'c' | 'a'; i: number }[] = [];
      for (let u = 0; u < units; u++) {
        for (let k = 0; k < s.m; k++) list.push({ kind: 'c', i: list.length });
        for (let k = 0; k < s.n; k++) list.push({ kind: 'a', i: list.length });
      }
      const rad = Math.max(6, Math.min(9, bw / 28));
      const still = prefersReducedMotion();
      const tt = still ? 0 : time;
      const rr = rng(17);
      const H = Math.max(10, solidTop - top - 2 * rad);
      list.forEach((q, k) => {
        const fx = rr();
        const fy = rr();
        const ph = rr() * 6.28;
        const sp = 0.4 + rr() * 0.5;
        let x = left + rad + fx * (right - left - 2 * rad) + Math.sin(tt * sp + ph) * 10;
        let y = top + rad + fy * H + Math.cos(tt * sp * 1.3 + ph) * 8;
        // dynamisches Gleichgewicht: zwei Ionen pendeln zwischen Lösung und Kristalloberfläche
        if (d.saturated && k < 2 && !still) {
          const u = ((tt / 3 + k * 0.5) % 1) * 2;
          const f = u < 1 ? u : 2 - u;
          y = y + (solidTop - rad - y) * (f * f * (3 - 2 * f));
          x = Math.max(left + rad, Math.min(right - rad, x));
        }
        ion(x, y, rad, q.kind === 'c' ? cSpec : aSpec, { angle: q.i * 1.7, spin: q.i * 0.9 + tt * 0.5 });
      });
      // Beschriftung
      g.save();
      plaque(tx(`${mgText(mg)} ${s.formula} in 100 mL Wasser`, `${mgText(mg)} ${s.formula} in 100 mL water`), cx, r.y + 15, 12, 700, t.text);
      if (!hideKey()) plaque(d.saturated ? tx('gesättigt – mit Bodenkörper', 'saturated – with solid') : tx('ungesättigt – alles gelöst', 'unsaturated – everything dissolved'), cx, r.y + 33, 11, 600, d.saturated ? t.series[2]! : t.muted);
      // Legende
      const lx = r.x + 12;
      g.fillStyle = withAlpha(t.bg, 0.94);
      roundRect(g, lx - 4, r.y + 46, legW + 4, 44, 7);
      g.fill();
      ion(lx + 8, r.y + 58, 6, cSpec);
      ion(lx + 8, r.y + 78, 6, aSpec);
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillStyle = t.text;
      g.font = `600 11px ${t.font}`;
      g.fillText(s.cation, lx + 24, r.y + 58);
      g.fillText(s.anion, lx + 24, r.y + 78);
      g.restore();
    }

    /** Balken: gelöst / Bodenkörper. */
    function drawBar(r: Rect): void {
      if (hideKey()) return;
      const g = surface.g;
      const t = th();
      const s = salt();
      const d = dissolve(s, 10 ** p.lm);
      const x0 = r.x + 16;
      const w = r.w - 32;
      const y = r.y + r.h * 0.5;
      const h = Math.min(16, r.h * 0.35);
      g.save();
      g.fillStyle = withAlpha(t.muted, 0.2);
      roundRect(g, x0, y - h / 2, w, h, h / 2);
      g.fill();
      g.fillStyle = t.series[0]!;
      roundRect(g, x0, y - h / 2, Math.max(h, w * d.fraction), h, h / 2);
      g.fill();
      g.font = `600 11px ${t.font}`;
      g.textBaseline = 'bottom';
      g.textAlign = 'left';
      g.fillStyle = t.series[0]!;
      g.fillText(tx(`gelöst: ${num(d.fraction * 100, d.fraction < 0.1 ? 2 : 1)} %`, `dissolved: ${num(d.fraction * 100, d.fraction < 0.1 ? 2 : 1)} %`), x0, y - h / 2 - 3);
      g.textAlign = 'right';
      g.fillStyle = t.muted;
      if (d.saturated) g.fillText(tx(`Bodenkörper: ${mgText(d.solidMg)}`, `solid: ${mgText(d.solidMg)}`), x0 + w, y - h / 2 - 3);
      g.restore();
    }

    function drawDisCard(r: Rect): void {
      const t = th();
      const s = salt();
      const d = dissolve(s, 10 ** p.lm);
      const sw = solubility(s);
      const w = card(r, t.series[0]!);
      w.line(s.name[ctx.lang], t.text, 700, 12.5);
      if (hideKey()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.line(equation(s), t.text, 700, 12);
      w.line(`${KL()} = ${kspExpression(s)} = ${sci(s.Ksp)} ${kspUnit(s)}`, t.series[0]!, 700, 11.5);
      w.line(`p${KL()} = ${num(pKsp(s), 2)}`, t.muted, 600, 11);
      w.y += 4;
      w.line(
        tx(
          `Löslichkeit in reinem Wasser: s = ${sci(sw)} mol/L = ${sci(solubilityMg(s))} mg je 100 mL`,
          `Solubility in pure water: s = ${sci(sw)} mol/L = ${sci(solubilityMg(s))} mg per 100 mL`,
        ),
        t.text,
        600,
        11.5,
      );
      w.line(`c(${s.cation}) = ${sci(d.cCat)} mol/L · c(${s.anion}) = ${sci(d.cAn)} mol/L`, t.text, 600, 11.5);
      const Q = ionProduct(s, d.cCat, d.cAn);
      w.line(
        d.saturated
          ? tx(`Q = ${KL()}: gesättigt. Mehr Salz bleibt als Bodenkörper liegen.`, `Q = ${KL()}: saturated. More salt stays as solid.`)
          : tx(`Q = ${sci(Q)} < ${KL()}: ungesättigt, es löst sich noch mehr.`, `Q = ${sci(Q)} < ${KL()}: unsaturated, more will dissolve.`),
        d.saturated ? t.series[2]! : t.muted,
        700,
        11.5,
      );
      w.y += 4;
      w.line(
        tx(
          'Dynamisches Gleichgewicht: Auch in der gesättigten Lösung lösen sich ständig Ionen aus dem Kristall, und genauso viele lagern sich wieder an.',
          'Dynamic equilibrium: even in the saturated solution ions keep leaving the crystal, and just as many attach again.',
        ),
        t.muted,
        500,
        11,
      );
      if (s.m !== s.n)
        w.line(
          tx(
            `Hier ist c(${s.m > s.n ? s.cation : s.anion}) = ${Math.max(s.m, s.n)} · s, deshalb ${KL()} = ${s.m === 1 && s.n === 2 ? '4 · s³' : s.m === 2 && s.n === 1 ? '4 · s³' : '…'}.`,
            `Here c(${s.m > s.n ? s.cation : s.anion}) = ${Math.max(s.m, s.n)} · s, so ${KL()} = ${s.m + s.n === 3 ? '4 · s³' : '…'}.`,
          ),
          t.text,
          600,
          11,
        );
      if (s.note) w.line(s.note[ctx.lang], t.muted, 500, 11);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Gleichioniger Zusatz                                           */
    /* -------------------------------------------------------------- */

    function drawCommon(): void {
      const t = th();
      const s = salt();
      const kat = p.ion === 'kat';
      const sw = solubility(s);
      const X = (lc: number) => lc - xMin;
      const Y = (lg: number) => lg - yMin;
      plot.begin();
      plot.grid();
      if (!hideKey()) plot.hline(Y(Math.log10(sw)), { color: withAlpha(t.muted, 0.8), width: 1.5, dash: [6, 4] });
      const ex: [number, number][] = [];
      const ap: [number, number][] = [];
      for (let lc = xMin; lc <= 0.001; lc += 0.05) {
        const c = 10 ** lc;
        ex.push([X(lc), Y(Math.log10(solubilityWith(s, kat ? c : 0, kat ? 0 : c)))]);
        const a = solubilityApprox(s, kat ? 'cation' : 'anion', c);
        if (a < sw * 1.5) ap.push([X(lc), Y(Math.log10(a))]);
      }
      if (!hideKey()) plot.polyline(ap, { color: withAlpha(t.series[4]!, 0.8), width: 2, dash: [3, 4] });
      if (!hideKey()) plot.polyline(ex, { color: t.series[0]!, width: 3 });
      const c = 10 ** p.lc;
      const sc = solubilityWith(s, kat ? c : 0, kat ? 0 : c);
      plot.vline(X(p.lc), { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      if (!hideKey()) plot.point(X(p.lc), Y(Math.log10(sc)), { color: t.series[0]!, radius: 6 });
      axesShifted();
      plot.end();
      if (hideKey()) return;
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      g.fillStyle = t.muted;
      const yPure = plot.py(Y(Math.log10(sw)));
      plaque(tx('in reinem Wasser', 'in pure water'), plot.px(0) + 12, yPure - 12, 11, 700, t.muted, 'left');
      // Legende links unten in die freie Fläche, wenn sie oben rechts auf der Linie „in reinem Wasser“ läge
      const low = r.y + 66 > yPure - 16;
      const legX = low ? plot.px(0) + 12 : r.x + r.w - 22;
      const legY = low ? r.y + r.h * 0.6 : r.y + 36;
      g.font = `700 11px ${t.font}`;
      const names = [tx('genau', 'exact'), tx('Näherung (Zusatz überwiegt)', 'approximation (added ion dominates)')];
      const x0 = low ? legX : legX - Math.max(...names.map((n) => g.measureText(n).width));
      plaque(names[0]!, x0, legY + 6, 11, 700, t.series[0]!, 'left');
      plaque(names[1]!, x0, legY + 23, 11, 700, t.series[4]!, 'left');
      g.restore();
    }

    function drawCommonCard(r: Rect): void {
      const t = th();
      const s = salt();
      const kat = p.ion === 'kat';
      const c = 10 ** p.lc;
      const sw = solubility(s);
      const sc = solubilityWith(s, kat ? c : 0, kat ? 0 : c);
      const w = card(r, t.series[0]!);
      w.line(`${s.name[ctx.lang]} · ${KL()} = ${sci(s.Ksp)} ${kspUnit(s)}`, t.text, 700, 12);
      if (!hideKey()) w.line(equation(s), t.muted, 600, 11);
      w.y += 4;
      w.line(
        tx(`Zusatz: ${sci(c)} mol/L ${kat ? s.cation : s.anion} (z. B. aus ${kat ? s.cationSource : s.anionSource})`, `Added: ${sci(c)} mol/L ${kat ? s.cation : s.anion} (e.g. from ${kat ? s.cationSource : s.anionSource})`),
        t.text,
        600,
        11.5,
      );
      if (hideKey()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.line(tx(`Löslichkeit: s = ${sci(sc)} mol/L`, `Solubility: s = ${sci(sc)} mol/L`), t.series[0]!, 700, 12);
      w.line(tx(`in reinem Wasser: ${sci(sw)} mol/L`, `in pure water: ${sci(sw)} mol/L`), t.muted, 600, 11);
      const ratio = sw / sc;
      const r2 = ratio < 10 ? ratio : Number(ratio.toPrecision(2));
      const rt = num(r2, ratio < 10 ? 1 : 0);
      w.line(
        ratio < 1.05
          ? tx('also praktisch unverändert', 'i.e. practically unchanged')
          : tx(`also um den Faktor ${rt} kleiner`, `i.e. lower by a factor of about ${rt}`),
        t.series[3]!,
        700,
        11.5,
      );
      w.y += 4;
      w.line(
        tx(
          `Gleichioniger Zusatz: Mehr ${kat ? s.cation : s.anion} macht Q größer als ${KL()}. Nach Le Chatelier verschiebt sich das Gleichgewicht nach links – es fällt Salz aus, bis Q wieder gleich ${KL()} ist.`,
          `Common-ion effect: more ${kat ? s.cation : s.anion} makes Q larger than ${KL()}. By Le Chatelier the equilibrium shifts to the left – salt precipitates until Q equals ${KL()} again.`,
        ),
        t.text,
        500,
        11,
      );
      w.line(
        tx(
          'Anwendung: Beim Fällen nimmt man das Fällungsmittel im Überschuss, damit möglichst wenig gelöst bleibt. Sehr großer Überschuss kann aber über Komplexe wieder lösen (hier nicht gezeigt).',
          'Application: a precipitating agent is used in excess so that as little as possible stays dissolved. A very large excess can dissolve it again through complexes (not shown here).',
        ),
        t.muted,
        500,
        11,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Fällung                                                        */
    /* -------------------------------------------------------------- */

    function drawPrecPlot(): void {
      const t = th();
      const s = salt();
      const span = -LG_MIN;
      const X = (v: number) => v - LG_MIN;
      plot.begin();
      plot.grid();
      if (hideKey()) {
        plot.point(X(p.la), X(p.lb), { color: t.text, radius: 7 });
        axesShifted();
        plot.end();
        return;
      }
      // Gebiet über der Linie: Niederschlag
      const top: [number, number][] = [];
      for (let lx = LG_MIN; lx <= 0.001; lx += 0.02) {
        const ly = X(boundaryLgAnion(s, lx));
        if (ly >= 0 && ly <= span) top.push([X(lx), ly]);
      }
      const first = top[0]!;
      const last = top[top.length - 1]!;
      plot.polygon([[first[0], span], ...top, [span, last[1]], [span, span]], { fill: withAlpha(t.series[3]!, 0.12) });
      plot.polyline(top, { color: t.series[3]!, width: 3 });
      const pr = precipitate(s, 10 ** p.la, 10 ** p.lb);
      plot.point(X(p.la), X(p.lb), { color: pr.precipitates ? t.series[3]! : t.series[2]!, radius: 7 });
      if (pr.precipitates) {
        // Weg zur Linie: Kation und Anion nehmen im Verhältnis m : n ab
        const end: [number, number] = [X(Math.log10(Math.max(pr.cCat, 1e-12))), X(Math.log10(Math.max(pr.cAn, 1e-12)))];
        plot.polyline([[X(p.la), X(p.lb)], end], { color: withAlpha(t.text, 0.6), width: 1.5, dash: [3, 3] });
        if (end[0] >= 0 && end[1] >= 0) plot.point(end[0], end[1], { color: t.text, radius: 4 });
      }
      axesShifted();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      const st = { size: 11, family: t.font, weight: 700, halo: t.bg };
      subText(g, tx(`Q > ${KL()}: Niederschlag`, `Q > ${KL()}: precipitate`), r.x + r.w - 8, r.y + 32, { ...st, color: t.series[3]!, align: 'right' });
      subText(g, tx(`Q < ${KL()}: klare Lösung`, `Q < ${KL()}: clear solution`), plot.px(0) + 8, plot.py(0) - 36, { ...st, color: t.series[2]!, align: 'left' });
      g.restore();
    }

    function drawTube(r: Rect): void {
      const g = surface.g;
      const t = th();
      const s = salt();
      const hide = hideKey();
      const pr = precipitate(s, 10 ** p.la, hide ? 0 : 10 ** p.lb);
      const h = Math.min(r.h * 0.7, 230);
      const x = r.x + r.w / 2;
      const y = r.y + r.h * 0.5 + h / 2;
      const amt = pr.precipitates ? Math.min(1, Math.max(0.08, (Math.log10(pr.x) + 7) / 6)) : 0;
      const liquid = pr.precipitates ? withAlpha(mixColor(s.color, t.bg, 0.15), 0.25 + 0.45 * amt) : withAlpha(t.series[0]!, 0.12);
      // Holzständer auf dem Labortisch: Pfosten und Fußbrett hinten, Querleiste vor dem Glas
      bench({ x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, y + 2);
      const rw = Math.min(r.w - 22, h * 0.55);
      const wood = t.dark ? '#8a6238' : '#d9a066';
      const edge = mixColor(wood, '#000000', 0.25);
      const board = (bx: number, byy: number, bw: number, bhh: number, col = wood) => {
        g.fillStyle = col;
        roundRect(g, bx, byy, bw, bhh, 3);
        g.fill();
      };
      const railY = y - h * 0.78;
      board(x - rw / 2 + 3, railY, 7, y - railY + 6);
      board(x + rw / 2 - 10, railY, 7, y - railY + 6);
      board(x - rw / 2, y - 3, rw, 13, edge);
      const geo = drawTestTube(g, { x, y, h, theme: t, level: 0.55, liquid });
      if (pr.precipitates) {
        const rr = rng(9);
        const n = Math.round(8 + 40 * amt);
        const hw = geo.halfWidth * 0.85;
        for (let i = 0; i < n; i++) {
          const fy = Math.pow(rr(), 0.5);
          grain(x + (rr() - 0.5) * 2 * hw * (fy > 0.92 ? 0.7 : 1), geo.surface + (y - geo.surface - 8) * fy, 6 + rr() * 3, s.color, i);
        }
      }
      board(x - rw / 2, y + 2, rw, 10);
      board(x - rw / 2, railY, rw, 5);
      board(x - rw / 2, railY + 5, rw, 4, edge);
      plaque(hide ? '?' : pr.precipitates ? tx('Niederschlag', 'precipitate') : tx('klar', 'clear'), x, y + 27, 12, 700, hide ? t.text : pr.precipitates ? t.series[3]! : t.series[2]!);
    }

    function drawPrecCard(r: Rect): void {
      const t = th();
      const s = salt();
      const ca = 10 ** p.la;
      const cb = 10 ** p.lb;
      const pr = precipitate(s, ca, cb);
      const w = card(r, hideKey() ? t.muted : pr.precipitates ? t.series[3]! : t.series[2]!);
      w.line(`${s.name[ctx.lang]}: ${KL()} = ${sci(s.Ksp)} ${kspUnit(s)}`, t.text, 700, 12);
      w.line(tx(`Fällung aus ${s.cationSource}- und ${s.anionSource}-Lösung`, `Precipitation from ${s.cationSource} and ${s.anionSource} solutions`), t.muted, 600, 11);
      w.y += 4;
      w.line(`c(${s.cation}) = ${sci(ca)} mol/L · c(${s.anion}) = ${sci(cb)} mol/L`, t.text, 600, 11.5);
      if (hideKey()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.line(`Q = ${kspExpression(s)} = ${sci(pr.Q)} ${kspUnit(s)}`, t.text, 700, 11.5);
      w.line(
        pr.precipitates
          ? tx(`Q > ${KL()}: Es fällt ${s.formula} aus.`, `Q > ${KL()}: ${s.formula} precipitates.`)
          : tx(`Q ≤ ${KL()}: Die Lösung bleibt klar.`, `Q ≤ ${KL()}: the solution stays clear.`),
        pr.precipitates ? t.series[3]! : t.series[2]!,
        800,
        12.5,
      );
      if (pr.precipitates) {
        w.line(tx(`ausgefallen: ${sci(pr.x)} mol/L (${mgText(pr.mg)} in 100 mL)`, `precipitated: ${sci(pr.x)} mol/L (${mgText(pr.mg)} in 100 mL)`), t.text, 600, 11.5);
        w.line(tx(`danach: c(${s.cation}) = ${sci(pr.cCat)}, c(${s.anion}) = ${sci(pr.cAn)} mol/L`, `afterwards: c(${s.cation}) = ${sci(pr.cCat)}, c(${s.anion}) = ${sci(pr.cAn)} mol/L`), t.muted, 600, 11);
      }
      w.y += 4;
      w.line(
        tx(
          'Ein Niederschlag bildet sich nur, wenn das Ionenprodukt Q das Löslichkeitsprodukt übersteigt. Beim Ausfallen nehmen beide Ionen ab, bis Q = K_L ist (gestrichelter Weg zur Linie).',
          'A precipitate only forms when the ion product Q exceeds the solubility product. As it precipitates, both ions decrease until Q = K_sp (dashed path to the line).',
        ),
        t.muted,
        500,
        11,
      );
      if (s.note) w.line(s.note[ctx.lang], t.muted, 500, 11);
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
        how: task.choices ? undefined : tx('Gib deine Antwort unten ein, dann „Prüfen“. Zehnerpotenzen z. B. als 1,3e-5.', 'Enter your answer below, then “Check”. Powers of ten e.g. as 1.3e-5.'),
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
      ctx.readout('s', null);
      ctx.readout('q', null);
      const m = mode();
      const s = salt();
      if (m === 'loesen') {
        const d = dissolve(s, 10 ** p.lm);
        ctx.readout('s', `${sci(solubility(s))} mol/L`);
        ctx.readout('q', num(ionProduct(s, d.cCat, d.cAn) / s.Ksp, 2));
      } else if (m === 'fremdion') {
        const c = 10 ** p.lc;
        ctx.readout('s', `${sci(solubilityWith(s, p.ion === 'kat' ? c : 0, p.ion === 'kat' ? 0 : c))} mol/L`);
      } else if (m === 'faellung') {
        ctx.readout('q', sci(ionProduct(s, 10 ** p.la, 10 ** p.lb) / s.Ksp));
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
        setupPlot();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'loesen' ? 'canvasDis' : m === 'fremdion' ? 'canvasCommon' : m === 'faellung' ? 'canvasPre' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'loesen' && !prefersReducedMotion()) ctx.clock.play();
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
        if (mode() !== 'loesen' || prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.05);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plot.resize();
        setupPlot();
        refreshColors();
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'loesen') {
          drawDissolve(lo.a);
          drawBar(lo.b);
          drawDisCard(photoBelow(lo.c));
        } else if (m === 'fremdion') {
          drawCommon();
          drawCommonCard(photoBelow(lo.c));
        } else {
          drawPrecPlot();
          drawTube(lo.b);
          drawPrecCard(photoBelow(lo.c));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
