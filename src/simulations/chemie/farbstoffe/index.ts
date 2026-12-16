import { defineSimulation, drawImageFit, roundRect, Surface, withAlpha } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import {
  absorbance,
  baseFraction,
  boxLevels,
  checkTask,
  colorRange,
  DYES,
  dyeById,
  indicatorBands,
  indicatorById,
  INDICATORS,
  MAX_N,
  perceivedColor,
  photonEV,
  polyeneBands,
  polyeneLambda,
  taskFor,
  wavelengthRGB,
  type Band,
  type DyeTask,
  type Dye,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'konjugation' | 'farbstoff' | 'indikator' | 'ueben';

/**
 * Farbstoffe und Lichtabsorption: konjugierte Doppelbindungen und
 * HOMO-LUMO-Abstand, Farbe aus dem Absorptionsspektrum natürlicher
 * Farbstoffe, Farbwechsel von Indikatoren; Aufgaben.
 */
export default defineSimulation({
  id: 'farbstoffe',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  images: {
    carotin: 'karotten.webp',
    chlorophyll: 'blatt.webp',
    indigo: 'jeansstoff.webp',
    betanin: 'rote-bete.webp',
    tartrazin: 'gelbe-bonbons.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'konjugation', label: L('Konjugation', 'Conjugation') },
        { value: 'farbstoff', label: L('Farbstoffe', 'Dyes') },
        { value: 'indikator', label: L('Indikatoren', 'Indicators') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'konjugation',
    },
    { key: 'n', type: 'number', label: L('konjugierte Doppelbindungen', 'conjugated double bonds'), min: 1, max: MAX_N, step: 1, default: 3, visibleIf: (v) => v.mode === 'konjugation' },
    { key: 'fs', type: 'choice', label: L('Farbstoff', 'Dye'), options: DYES.map((d) => ({ value: d.id, label: d.name })), default: 'carotin', visibleIf: (v) => v.mode === 'farbstoff' },
    { key: 'ind', type: 'choice', label: L('Indikator', 'Indicator'), options: INDICATORS.map((d) => ({ value: d.id, label: d.name })), default: 'btb', visibleIf: (v) => v.mode === 'indikator' },
    { key: 'ph', type: 'number', label: L('pH-Wert', 'pH'), min: 0, max: 14, step: 0.1, default: 5, visibleIf: (v) => v.mode === 'indikator' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'konjugation'
      ? L('Verlängere das konjugierte System: Ab wie vielen Doppelbindungen wird der Stoff farbig?', 'Extend the conjugated system: from how many double bonds does the substance become coloured?')
      : v.mode === 'farbstoff'
        ? L('Vergleiche Spektrum und Farbe: Was absorbiert wird, fehlt im Licht, das ins Auge kommt.', 'Compare spectrum and colour: what is absorbed is missing from the light that reaches the eye.')
        : v.mode === 'indikator'
          ? L('Verändere den pH-Wert. Säure- und Basenform haben verschiedene Spektren.', 'Change the pH. The acid and base forms have different spectra.')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'lm', label: L('λmax', 'λmax') },
    { key: 'ev', label: L('Photonenenergie', 'photon energy') },
  ],
  presets: [
    { id: 'butadien', label: L('Butadien (farblos)', 'Butadiene (colourless)'), values: { mode: 'konjugation', n: 2 } },
    { id: 'carotin', label: L('β-Carotin-Kette (n = 11)', 'β-carotene chain (n = 11)'), values: { mode: 'konjugation', n: 11 } },
    { id: 'blatt', label: L('Chlorophyll', 'Chlorophyll'), values: { mode: 'farbstoff', fs: 'chlorophyll' } },
    { id: 'jeans', label: L('Indigo', 'Indigo'), values: { mode: 'farbstoff', fs: 'indigo' } },
    { id: 'pp', label: L('Phenolphthalein bei pH 10', 'Phenolphthalein at pH 10'), values: { mode: 'indikator', ind: 'pp', ph: 10 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Farbstoffe',
      canvasConj: 'Kette mit konjugierten Doppelbindungen, Energieniveaus der π-Elektronen und Absorptionsspektrum mit der sichtbaren Farbe',
      canvasDye: 'Absorptionsspektrum eines natürlichen Farbstoffs mit Farbband und Reagenzglas in der sichtbaren Farbe',
      canvasInd: 'Spektren von Säure- und Basenform eines Indikators und Farbe der Lösung beim gewählten pH-Wert',
      canvasQuiz: 'Übungsaufgabe zu Farbstoffen',
    },
    en: {
      canvas: 'Dyes',
      canvasConj: 'Chain with conjugated double bonds, energy levels of the π electrons and absorption spectrum with the visible colour',
      canvasDye: 'Absorption spectrum of a natural dye with colour band and test tube in its visible colour',
      canvasInd: 'Spectra of the acid and base form of an indicator and colour of the solution at the chosen pH',
      canvasQuiz: 'Practice task on dyes',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 465);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const rgbStr = (c: [number, number, number], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const lightRGB = (l: number, a = 1) => {
      const [r, g, b] = wavelengthRGB(l);
      return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
    };

    let task: DyeTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const pa of t.split('\n')) {
        let line = '';
        for (const word of pa.split(' ')) {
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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const yy = wrapText(t, x, y, maxW, fs * 1.38);
      g.restore();
      return yy;
    }

    interface Axes {
      X: (v: number) => number;
      Y: (v: number) => number;
      x0: number;
      y0: number;
      w: number;
      h: number;
    }

    /** Achsenkreuz mit Gitter; gibt Umrechnungen zurück */
    function axes(x0: number, y0: number, w: number, h: number, xr: [number, number], yr: [number, number], xt: number[], yt: number[], xl: string, yl: string, fs: number, fmtX: (v: number) => string, fmtY: (v: number) => string): Axes {
      const g = surface.g;
      const t = th();
      const X = (v: number) => x0 + ((v - xr[0]) / (xr[1] - xr[0])) * w;
      const Y = (v: number) => y0 + h - ((v - yr[0]) / (yr[1] - yr[0])) * h;
      g.save();
      g.lineWidth = 1;
      g.strokeStyle = t.grid;
      for (const v of xt) {
        g.beginPath();
        g.moveTo(X(v), y0);
        g.lineTo(X(v), y0 + h);
        g.stroke();
      }
      for (const v of yt) {
        g.beginPath();
        g.moveTo(x0, Y(v));
        g.lineTo(x0 + w, Y(v));
        g.stroke();
      }
      g.strokeStyle = t.axis;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0, y0 + h);
      g.lineTo(x0 + w, y0 + h);
      g.stroke();
      g.restore();
      for (const v of xt) text(fmtX(v), X(v), y0 + h + fs + 3, { size: fs, weight: 500, color: t.muted, align: 'center' });
      for (const v of yt) text(fmtY(v), x0 - 5, Y(v), { size: fs, weight: 500, color: t.muted, align: 'right', base: 'middle' });
      text(xl, x0 + w, y0 + h + 2 * fs + 8, { size: fs, weight: 600, align: 'right' });
      text(yl, x0, y0 - 7, { size: fs, weight: 600 });
      return { X, Y, x0, y0, w, h };
    }

    /** Hauptmaximum einer Bandenliste */
    function lmaxOf(bands: Band[]): number {
      let best = 200;
      let bv = -1;
      for (let l = 200; l <= 750; l += 1) {
        const v = absorbance(bands, l);
        if (v > bv) {
          bv = v;
          best = l;
        }
      }
      return best;
    }

    /** Absorptionsspektrum 200–750 nm mit sichtbarem Bereich */
    function spectrum(x: number, y: number, w: number, h: number, sets: { bands: Band[]; color: string; dash?: boolean }[], fs: number): void {
      const g = surface.g;
      const t = th();
      const A = axes(x, y, w, h, [200, 750], [0, 2], [200, 300, 400, 500, 600, 700], [0, 1, 2], tx('λ in nm', 'λ in nm'), tx('Absorption', 'absorbance'), fs, (v) => String(v), (v) => num(v, 0));
      g.save();
      const soft = g.createLinearGradient(A.X(380), 0, A.X(750), 0);
      const hard = g.createLinearGradient(A.X(380), 0, A.X(750), 0);
      for (let l = 380; l <= 750; l += 10) {
        soft.addColorStop((l - 380) / 370, lightRGB(l, 0.16));
        hard.addColorStop((l - 380) / 370, lightRGB(l));
      }
      g.fillStyle = soft;
      g.fillRect(A.X(380), A.y0, A.X(750) - A.X(380), A.h);
      g.fillStyle = hard;
      // Farbstreifen knapp über der Achse, damit er die Achsenzahlen nicht verdeckt
      g.fillRect(A.X(380), A.y0 + A.h - 6, A.X(750) - A.X(380), 5);
      text('UV', A.X(290), A.y0 + 14, { size: fs, weight: 700, color: t.muted, align: 'center' });
      for (const s of sets) {
        g.beginPath();
        for (let l = 200; l <= 750; l += 2) {
          const yy = A.Y(Math.min(2, absorbance(s.bands, l)));
          if (l === 200) g.moveTo(A.X(l), yy);
          else g.lineTo(A.X(l), yy);
        }
        g.strokeStyle = s.color;
        g.lineWidth = 2.4;
        g.setLineDash(s.dash ? [6, 4] : []);
        g.stroke();
      }
      g.restore();
    }

    /** Reagenzglas mit Lösung in der wahrgenommenen Farbe */
    function tube(cx: number, top: number, w: number, h: number, color: [number, number, number]): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.beginPath();
      g.moveTo(cx - w / 2, top);
      g.lineTo(cx - w / 2, top + h - w / 2);
      g.arc(cx, top + h - w / 2, w / 2, Math.PI, 0, true);
      g.lineTo(cx + w / 2, top);
      g.save();
      g.clip();
      g.fillStyle = rgbStr(color);
      g.fillRect(cx - w / 2, top + h * 0.3, w, h);
      g.restore();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }

    function colorText(bands: Band[], x: number, y: number, w: number, fs: number, given?: number, known?: Dye['colors']): number {
      const t = th();
      const lm = given ?? lmaxOf(bands);
      const cr = colorRange(lm);
      if (!cr) return para(tx(`λmax = ${lm} nm liegt im UV: Sichtbares Licht geht durch – der Stoff ist farblos.`, `λmax = ${lm} nm lies in the UV: visible light passes through – the substance is colourless.`), x, y, w, fs, { weight: 600 });
      let yy = para(`λmax = ${lm} nm`, x, y, w, fs + 1, { weight: 700, color: t.series[0] });
      yy = para(`${tx('absorbiert', 'absorbs')}: ${(known?.absorbs ?? cr.name)[lang()]}`, x, yy, w, fs, { weight: 600 });
      yy = para(`${tx('man sieht', 'you see')}: ${(known?.sees ?? cr.comp)[lang()]}`, x, yy, w, fs, { weight: 600 });
      return yy;
    }

    /* -------------------------------------------------------------- */
    /* Konjugation                                                    */
    /* -------------------------------------------------------------- */

    function drawConjugation(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const n = Math.round(p.n);
      const bands = polyeneBands(n);
      // Kette
      const cw = narrow ? W - 32 : W * 0.6;
      const atoms = 2 * n;
      const step = Math.min(narrow ? 26 : 34, (cw - 20) / Math.max(1, atoms - 1));
      const x0 = 16 + (cw - step * (atoms - 1)) / 2;
      const yc = narrow ? 44 : 56;
      const dy = step * 0.5;
      const pts = Array.from({ length: atoms }, (_, i) => [x0 + i * step, yc + (i % 2 ? -dy : dy)] as [number, number]);
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.lineCap = 'round';
      for (let i = 0; i + 1 < atoms; i++) {
        const [ax, ay] = pts[i]!;
        const [bx, by] = pts[i + 1]!;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
        if (i % 2 === 0) {
          // Doppelbindung: zweite Linie zur Innenseite
          const len = Math.hypot(bx - ax, by - ay);
          const nx = (-(by - ay) / len) * 4.5 * (i % 4 === 0 ? 1 : -1);
          const ny = ((bx - ax) / len) * 4.5 * (i % 4 === 0 ? 1 : -1);
          g.strokeStyle = t.series[0]!;
          g.beginPath();
          g.moveTo(ax + nx + (bx - ax) * 0.15, ay + ny + (by - ay) * 0.15);
          g.lineTo(bx + nx - (bx - ax) * 0.15, by + ny - (by - ay) * 0.15);
          g.stroke();
          g.strokeStyle = t.text;
        }
      }
      // π-Wolke
      g.fillStyle = withAlpha(t.series[0]!, 0.1);
      roundRect(g, pts[0]![0] - 10, yc - dy - 12, pts[atoms - 1]![0] - pts[0]![0] + 20, 2 * dy + 24, 14);
      g.fill();
      g.restore();
      text(tx(`${n} konjugierte C=C · ${2 * n} π-Elektronen`, `${n} conjugated C=C · ${2 * n} π electrons`), 16 + cw / 2, yc + dy + 30, { size: fs + 1, weight: 700, align: 'center' });

      // Energieniveaus
      const lx = narrow ? 18 : W * 0.66;
      const ly = narrow ? yc + dy + 62 : 44;
      const lw = narrow ? W * 0.4 : W * 0.2;
      const lh = narrow ? H * 0.3 : H * 0.48;
      const { levels, homo } = boxLevels(n);
      const top = levels[levels.length - 1]!;
      const first = Math.max(0, homo - 3);
      const bottom = levels[first]!;
      const Ly = (e: number) => ly + lh - ((e - bottom) / (top - bottom)) * lh;
      text(tx('Energie der π-Orbitale', 'energy of π orbitals'), lx, ly - 14, { size: fs, weight: 700 });
      g.save();
      levels.forEach((e, k) => {
        if (k < first) return;
        const yy = Ly(e);
        g.strokeStyle = k === homo || k === homo + 1 ? t.series[0]! : t.muted;
        g.lineWidth = k === homo || k === homo + 1 ? 2.4 : 1.4;
        g.beginPath();
        g.moveTo(lx + 42, yy);
        g.lineTo(lx + lw - 10, yy);
        g.stroke();
        if (k <= homo) {
          g.fillStyle = t.text;
          for (const s of [-1, 1]) {
            g.beginPath();
            g.arc(lx + 42 + (lw - 52) / 2 + s * 6, yy - 0.5, 2.6, 0, Math.PI * 2);
            g.fill();
          }
        }
      });
      g.restore();
      const yH = Ly(levels[homo]!);
      const yL = Ly(levels[homo + 1]!);
      const lm = polyeneLambda(n);
      arrowV(lx + lw - 2, yH, yL, lm >= 380 ? lightRGB(lm) : t.muted);
      text('HOMO', lx, yH + 4, { size: fs - 1, weight: 700, color: t.series[0] });
      text('LUMO', lx, yL + 4, { size: fs - 1, weight: 700, color: t.series[0] });
      text(`ΔE = ${num(photonEV(lm), 2)} eV`, lx + lw + 6, (yH + yL) / 2 + 4, { size: fs, weight: 700 });

      // Spektrum und Glas
      const sx = narrow ? 44 : 50;
      const sy = narrow ? ly + lh + 30 : yc + dy + 66;
      const sw = narrow ? W - sx - 16 : W * 0.6 - sx;
      const sh = narrow ? H - sy - 2 * fs - 16 : H - sy - 2 * fs - 16;
      spectrum(sx, sy, sw, sh, [{ bands, color: t.series[0]! }], fs);
      const col = perceivedColor(bands);
      const tcx = narrow ? W - 30 : W * 0.7;
      const tty = narrow ? ly - 10 : ly + lh + 30;
      const tw = narrow ? 30 : 40;
      const thh = narrow ? 80 : 100;
      tube(tcx, tty, tw, thh, col);
      if (narrow) {
        const cx0 = lx + lw + 6;
        colorText(bands, cx0, (yH + yL) / 2 + 26, tcx - tw / 2 - cx0 - 8, fs - 0.5, lm);
      } else colorText(bands, tcx + tw / 2 + 12, tty + 14, W - tcx - tw / 2 - 20, fs, lm);
    }

    function arrowV(x: number, y1: number, y2: number, color: string): void {
      const g = surface.g;
      g.save();
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y1);
      g.lineTo(x, y2 + 7);
      g.stroke();
      g.beginPath();
      g.moveTo(x, y2);
      g.lineTo(x - 5, y2 + 9);
      g.lineTo(x + 5, y2 + 9);
      g.closePath();
      g.fill();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Farbstoffe                                                     */
    /* -------------------------------------------------------------- */

    function drawDye(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const d = dyeById(p.fs);
      const sx = narrow ? 44 : 50;
      const sy = 30;
      const sw = narrow ? W - sx - 16 : W * 0.62 - sx;
      const sh = narrow ? H * 0.5 : H - sy - 2 * fs - 20;
      spectrum(sx, sy, sw, sh, [{ bands: d.bands, color: t.series[0]! }], fs);
      const col = perceivedColor(d.bands);
      const bx = narrow ? 18 : W * 0.68;
      const by = narrow ? sy + sh + 2 * fs + 28 : 30;
      const tw = narrow ? 34 : 44;
      const thh = narrow ? 90 : 120;
      tube(bx + tw / 2, by, tw, thh, col);
      const tx0 = bx + tw + 16;
      const tw2 = W - tx0 - 14;
      let y = para(d.name[lang()], tx0, by + 14, tw2, fs + 2, { weight: 700 });
      y = colorText(d.bands, tx0, y + 2, tw2, fs, undefined, d.colors);
      y = Math.max(y + 6, by + thh + 20);
      y = para(d.note[lang()], bx, y, narrow ? W - 36 : W - bx - 14, fs + 0.5);
      if (!narrow) y = para(tx('Die Farbe des Glases ist berechnet: weißes Licht minus das, was laut Spektrum absorbiert wird.', 'The colour of the tube is calculated: white light minus what the spectrum absorbs.'), bx, y + 6, W - bx - 14, fs, { color: t.muted });
      // Foto: Woher stammt der Farbstoff? Nur wenn unter dem Text Platz bleibt
      const src = ctx.images.get(d.id) as (CanvasImageSource & { width: number; height: number }) | null;
      if (src) {
        const room = H - y - 10;
        const ps = Math.min(room, narrow ? W - 36 : W - bx - 14, 130);
        if (ps >= 44) {
          drawImageFit(surface.g, src, { x: narrow ? W - 18 - ps : bx + (W - bx - 14 - ps) / 2, y: y + 6 + (room - ps) / 2, w: ps, h: ps });
        }
      }
    }

    /* -------------------------------------------------------------- */
    /* Indikatoren                                                    */
    /* -------------------------------------------------------------- */

    function drawIndicator(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const ind = indicatorById(p.ind);
      const f = baseFraction(ind.pKs, p.ph);
      const bands = indicatorBands(ind, p.ph);
      const sx = narrow ? 44 : 50;
      const sy = 30;
      const sw = narrow ? W - sx - 16 : W * 0.62 - sx;
      const sh = narrow ? H * 0.38 : H * 0.55;
      spectrum(
        sx,
        sy,
        sw,
        sh,
        [
          { bands: ind.acid, color: withAlpha(t.series[3]!, 0.6), dash: true },
          { bands: ind.base, color: withAlpha(t.series[1]!, 0.6), dash: true },
          { bands, color: t.series[0]! },
        ],
        fs,
      );
      // Legende
      let ly = sy + sh + 2 * fs + 22;
      const items: [string, string][] = [
        [t.series[3]!, `${tx('Säureform', 'acid form')} (${ind.acidName[lang()]})`],
        [t.series[1]!, `${tx('Basenform', 'base form')} (${ind.baseName[lang()]})`],
        [t.series[0]!, tx('Mischung beim gewählten pH', 'mixture at the chosen pH')],
      ];
      for (const [c, s] of items) {
        g.save();
        g.fillStyle = c;
        g.fillRect(sx, ly - 8, 20, 4);
        g.restore();
        text(s, sx + 28, ly - 3, { size: fs, weight: 500 });
        ly += fs * 1.5;
      }
      // Anteil-Balken
      const bw = sw;
      const by = ly + 6;
      g.save();
      g.fillStyle = withAlpha(t.series[3]!, 0.5);
      g.fillRect(sx, by, bw * (1 - f), 14);
      g.fillStyle = withAlpha(t.series[1]!, 0.5);
      g.fillRect(sx + bw * (1 - f), by, bw * f, 14);
      g.restore();
      text(`${num((1 - f) * 100, 0)} % HInd`, sx + 4, by + 30, { size: fs, weight: 600 });
      text(`${num(f * 100, 0)} % Ind⁻`, sx + bw, by + 30, { size: fs, weight: 600, align: 'right' });
      // Glas
      const col = perceivedColor(bands);
      const bx = narrow ? 18 : W * 0.68;
      const ty = narrow ? by + 48 : 30;
      const tw = narrow ? 30 : 44;
      const thh = narrow ? 80 : 120;
      tube(bx + tw / 2, ty, tw, thh, col);
      const tx0 = bx + tw + 16;
      const tw2 = W - tx0 - 14;
      let y = para(`${ind.name[lang()]} · pH ${num(p.ph, 1)}`, tx0, ty + 14, tw2, fs + 2, { weight: 700 });
      y = para(`pKs = ${num(ind.pKs, 1)}`, tx0, y, tw2, fs, { color: t.muted, weight: 600 });
      y = colorText(bands, tx0, y + 2, tw2, fs);
      y = Math.max(y + 6, ty + thh + 18);
      para(ind.why[lang()], narrow ? tx0 : bx, y, narrow ? tw2 : W - bx - 14, fs);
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
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}`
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

    function updateReadouts(): void {
      const m = mode();
      let bands: Band[] | null = null;
      if (m === 'konjugation') {
        const lp = polyeneLambda(Math.round(p.n));
        ctx.readout('lm', `${lp} nm`);
        ctx.readout('ev', `${num(photonEV(lp), 2)} eV`);
        return;
      }
      if (m === 'farbstoff') bands = dyeById(p.fs).bands;
      else if (m === 'indikator') bands = indicatorBands(indicatorById(p.ind), p.ph);
      if (!bands) {
        ctx.readout('lm', null);
        ctx.readout('ev', null);
        return;
      }
      const lm = lmaxOf(bands);
      ctx.readout('lm', `${lm} nm`);
      ctx.readout('ev', `${num(photonEV(lm), 2)} eV`);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = taskFor(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'konjugation' ? 'canvasConj' : m === 'farbstoff' ? 'canvasDye' : m === 'indikator' ? 'canvasInd' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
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
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'farbstoff') return drawDye(W, H);
        if (m === 'indikator') return drawIndicator(W, H);
        drawConjugation(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
