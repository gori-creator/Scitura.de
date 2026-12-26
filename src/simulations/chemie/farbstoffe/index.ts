import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha } from '../../../sim-core';
import { drawSphere, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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
        g.lineWidth = 2.8;
        g.setLineDash(s.dash ? [6, 4] : []);
        g.stroke();
      }
      g.restore();
    }

    type Box = { x: number; y: number; w: number; h: number };

    /**
     * Lichtweg: Lampe, weißes Licht, Küvette mit Lösung, durchgelassenes Licht
     * auf einem Schirm. Darunter je ein Farbband: Was ankommt und was übrig bleibt.
     */
    function lightPath(b: Box, bands: Band[]): void {
      const g = surface.g;
      const small = b.w < 480;
      const col = perceivedColor(bands);
      g.save();
      roundRect(g, b.x, b.y, b.w, b.h, 12);
      g.clip();
      const back = g.createLinearGradient(0, b.y, 0, b.y + b.h);
      back.addColorStop(0, '#1a2234');
      back.addColorStop(0.72, '#2b364d');
      back.addColorStop(0.74, '#141a28');
      back.addColorStop(1, '#0d121d');
      g.fillStyle = back;
      g.fillRect(b.x, b.y, b.w, b.h);
      const strip = small ? 11 : 15;
      const stripY = b.y + b.h - strip - 12;
      const ch = Math.min(stripY - b.y - (small ? 34 : 44), b.w * 0.36);
      const cw = Math.max(40, Math.min(ch * 0.52, b.w * 0.17));
      const floor = stripY - (small ? 22 : 28);
      const cx = b.x + b.w * 0.47;
      const by = floor - ch * 0.42;
      const bh = ch * 0.34;
      const lampX = b.x + (small ? 34 : 58);
      const screenX = b.x + b.w - (small ? 30 : 48);
      // Strahl vor der Küvette
      const inBeam = g.createLinearGradient(lampX, 0, cx - cw / 2, 0);
      inBeam.addColorStop(0, 'rgba(255,255,255,0.95)');
      inBeam.addColorStop(1, 'rgba(255,255,255,0.75)');
      g.fillStyle = inBeam;
      g.fillRect(lampX, by - bh / 2, cx - cw / 2 - lampX, bh);
      // Strahl danach
      const outBeam = g.createLinearGradient(cx + cw / 2, 0, screenX, 0);
      outBeam.addColorStop(0, rgbStr(col, 0.9));
      outBeam.addColorStop(1, rgbStr(col, 0.65));
      g.fillStyle = outBeam;
      g.fillRect(cx + cw / 2, by - bh / 2, screenX - cx - cw / 2, bh);
      // Lampe mit Lichtschein dahinter
      const lh = bh * 1.5;
      const halo = g.createRadialGradient(lampX, by, 0, lampX, by, lh);
      halo.addColorStop(0, 'rgba(255,250,225,0.75)');
      halo.addColorStop(1, 'rgba(255,250,225,0)');
      g.fillStyle = halo;
      g.fillRect(lampX - lh, by - lh, lh * 2, lh * 2);
      const lw = small ? 34 : 54;
      const metal = g.createLinearGradient(0, by - lh / 2, 0, by + lh / 2);
      metal.addColorStop(0, '#5d6878');
      metal.addColorStop(0.3, '#cfd6e0');
      metal.addColorStop(1, '#3c4553');
      g.fillStyle = metal;
      roundRect(g, lampX - lw, by - lh * 0.36, lw, lh * 0.72, 5);
      g.fill();
      g.beginPath();
      g.moveTo(lampX - lw * 0.35, by - lh * 0.36);
      g.lineTo(lampX, by - lh / 2);
      g.lineTo(lampX, by + lh / 2);
      g.lineTo(lampX - lw * 0.35, by + lh * 0.36);
      g.closePath();
      g.fill();
      // Schirm mit Lichtfleck
      g.fillStyle = '#e9ecf1';
      roundRect(g, screenX, by - ch * 0.42, small ? 12 : 17, ch * 0.84, 3);
      g.fill();
      const spot = g.createRadialGradient(screenX, by, 0, screenX, by, bh);
      spot.addColorStop(0, rgbStr(col, 0.85));
      spot.addColorStop(1, rgbStr(col, 0));
      g.fillStyle = spot;
      g.fillRect(screenX - bh, by - bh, bh + (small ? 12 : 17), bh * 2);
      g.fillStyle = rgbStr(col);
      roundRect(g, screenX, by - bh / 2, small ? 12 : 17, bh, 2);
      g.fill();
      // Küvette
      const top = floor - ch;
      const liq = top + ch * 0.17;
      const body = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      const shade = (k: number): string => rgbStr([Math.round(col[0] * k), Math.round(col[1] * k), Math.round(col[2] * k)], 0.94);
      body.addColorStop(0, shade(0.82));
      body.addColorStop(0.3, shade(1));
      body.addColorStop(1, shade(0.86));
      g.fillStyle = body;
      g.fillRect(cx - cw / 2, liq, cw, floor - liq);
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(cx - cw / 2, liq, cw, 2.5);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect(cx - cw / 2, by - bh / 2, cw, bh);
      g.strokeStyle = 'rgba(214,232,250,0.9)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cx - cw / 2, top);
      g.lineTo(cx - cw / 2, floor);
      g.lineTo(cx + cw / 2, floor);
      g.lineTo(cx + cw / 2, top);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.4)';
      roundRect(g, cx - cw * 0.36, top + ch * 0.08, Math.max(3, cw * 0.07), ch * 0.8, 2);
      g.fill();
      // Farbbänder: vorher und nachher
      const x1 = b.x + 14;
      const w1 = cx - cw / 2 - 12 - x1;
      const x2 = cx + cw / 2 + 12;
      const w2 = b.x + b.w - 14 - x2;
      const band = (x: number, w: number, keep: (l: number) => number): void => {
        const f = g.createLinearGradient(x, 0, x + w, 0);
        for (let l = 380; l <= 750; l += 10) {
          const [r0, g0, b0] = wavelengthRGB(l);
          const k = keep(l);
          f.addColorStop((l - 380) / 370, `rgb(${Math.round(r0 * 255 * k)},${Math.round(g0 * 255 * k)},${Math.round(b0 * 255 * k)})`);
        }
        g.fillStyle = f;
        roundRect(g, x, stripY, w, strip, 4);
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.35)';
        g.lineWidth = 1;
        g.stroke();
      };
      band(x1, w1, () => 1);
      band(x2, w2, (l) => 10 ** -absorbance(bands, l));
      g.restore();
      const fs = small ? 12 : 13;
      text(tx('weißes Licht', 'white light'), x1, stripY - 6, { size: fs, weight: 700, color: '#ffffff' });
      text(tx('kommt durch', 'gets through'), b.x + b.w - 14, stripY - 6, { size: fs, weight: 700, color: '#ffffff', align: 'right' });
    }

    /** Karte mit Überschrift; liefert die Grundlinie der ersten Textzeile */
    function card(b: Box, color: string, title: string, fs = 15): number {
      drawCard(surface.g, b, th(), color);
      return para(title, b.x + 14, b.y + 24, b.w - 28, fs, { weight: 800, color }) + 2;
    }

    /** Aufteilung: links Lichtweg und Spektrum, rechts (Handy: unten) die Karten */
    function layout(W: number, H: number, stageH: number, specH: number): { stage: Box; spec: Box; side: Box; pad: number; narrow: boolean } {
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const w = narrow ? W - 2 * pad : Math.round(W * 0.61) - pad;
      const sh = narrow ? H * stageH : (H - 3 * pad) * 0.5;
      const stage: Box = { x: pad, y: pad, w, h: sh };
      const spec: Box = { x: pad, y: 2 * pad + sh, w, h: narrow ? H * specH : H - 3 * pad - sh };
      const side: Box = narrow
        ? { x: pad, y: spec.y + spec.h + pad, w, h: H - spec.y - spec.h - 2 * pad }
        : { x: 2 * pad + w, y: pad, w: W - w - 3 * pad, h: H - 2 * pad };
      return { stage, spec, side, pad, narrow };
    }

    function specCard(b: Box, sets: { bands: Band[]; color: string; dash?: boolean }[], legend = 0): void {
      drawCard(surface.g, b, th(), th().series[0]!);
      const fs = 12;
      spectrum(b.x + 34, b.y + 26, b.w - 48, b.h - 26 - 2 * fs - 14 - legend, sets, fs);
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

    /** Polyenkette mit Kugeln und leuchtender π-Wolke */
    function chain(n: number, b: Box): void {
      const g = surface.g;
      const t = th();
      const atoms = 2 * n;
      const step = Math.min(44, (b.w - 40) / Math.max(1, atoms - 1), b.h * 1.1);
      const dy = Math.min(step * 0.3, b.h * 0.19);
      const x0 = b.x + (b.w - step * (atoms - 1)) / 2;
      const yc = b.y + b.h / 2;
      const rad = Math.max(4, Math.min(11, step * 0.27, b.h * 0.13));
      const pts = Array.from({ length: atoms }, (_, i) => [x0 + i * step, yc + (i % 2 ? -dy : dy)] as const);
      g.save();
      const cloud = g.createLinearGradient(0, yc - dy - rad * 2.4, 0, yc + dy + rad * 2.4);
      cloud.addColorStop(0, withAlpha(t.series[0]!, 0.05));
      cloud.addColorStop(0.5, withAlpha(t.series[0]!, 0.38));
      cloud.addColorStop(1, withAlpha(t.series[0]!, 0.05));
      g.fillStyle = cloud;
      roundRect(g, x0 - rad * 2, yc - dy - rad * 2.2, step * (atoms - 1) + rad * 4, 2 * dy + rad * 4.4, dy + rad * 2.2);
      g.fill();
      g.lineCap = 'round';
      for (let i = 0; i + 1 < atoms; i++) {
        const [ax, ay] = pts[i]!;
        const [bx, by] = pts[i + 1]!;
        const len = Math.hypot(bx - ax, by - ay);
        const dbl = i % 2 === 0;
        for (const q of dbl ? [-1, 1] : [0]) {
          const o = q * Math.max(1.8, rad * 0.36);
          const nx = (-(by - ay) / len) * o;
          const ny = ((bx - ax) / len) * o;
          g.strokeStyle = dbl ? t.series[0]! : t.text;
          g.lineWidth = Math.max(1.6, rad * 0.3);
          g.beginPath();
          g.moveTo(ax + nx, ay + ny);
          g.lineTo(bx + nx, by + ny);
          g.stroke();
        }
      }
      for (const [x, y] of pts) drawSphere(g, x, y, rad, t.dark ? '#8b94a3' : '#3d4654', { dark: t.dark });
      g.restore();
    }

    function drawConjugation(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const n = Math.round(p.n);
      const bands = polyeneBands(n);
      const lm = polyeneLambda(n);
      const { stage, spec, side, pad, narrow } = layout(W, H, 0.27, 0.27);
      lightPath(stage, bands);
      specCard(spec, [{ bands, color: t.series[0]! }]);
      // Kette
      const chainH = narrow ? 84 : Math.round(side.h * 0.24);
      const cb: Box = { ...side, h: chainH };
      drawCard(g, cb, t, t.series[0]!);
      text(tx(`${n} konjugierte C=C · ${2 * n} π-Elektronen`, `${n} conjugated C=C · ${2 * n} π electrons`), cb.x + cb.w / 2, cb.y + 22, { size: narrow || n > 9 ? 12.5 : 14, weight: 800, align: 'center' });
      chain(n, { x: cb.x + 8, y: cb.y + 26, w: cb.w - 16, h: chainH - 30 });
      // Energieniveaus und Ergebnis
      const rest = side.h - chainH - pad;
      const eb: Box = narrow
        ? { x: side.x, y: cb.y + chainH + pad, w: Math.round(side.w * 0.56), h: rest }
        : { x: side.x, y: cb.y + chainH + pad, w: side.w, h: Math.round(rest * 0.62) };
      const rb: Box = narrow
        ? { x: eb.x + eb.w + pad, y: eb.y, w: side.w - eb.w - pad, h: rest }
        : { x: side.x, y: eb.y + eb.h + pad, w: side.w, h: rest - eb.h - pad };
      card(eb, t.series[4]!, tx('Energie der π-Orbitale', 'Energy of π orbitals'), narrow ? 13 : 15);
      const { levels, homo } = boxLevels(n);
      const top = levels[levels.length - 1]!;
      const first = Math.max(0, homo - 3);
      const bottom = levels[first]!;
      const ly = eb.y + 48;
      const lh = eb.h - 66;
      const Ly = (e: number) => ly + lh - ((e - bottom) / (top - bottom)) * lh;
      const lx = eb.x + 58;
      const lw = eb.w - 58 - (narrow ? 72 : 118);
      g.save();
      levels.forEach((e, k) => {
        if (k < first) return;
        const yy = Ly(e);
        const main = k === homo || k === homo + 1;
        g.strokeStyle = main ? t.series[0]! : withAlpha(t.muted, 0.7);
        g.lineWidth = main ? 4 : 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(lx, yy);
        g.lineTo(lx + lw, yy);
        g.stroke();
        if (k <= homo) for (const s of [-1, 1]) drawSphere(g, lx + lw / 2 + s * 8, yy - 1, 4.6, t.series[3]!, { dark: t.dark });
      });
      g.restore();
      const yH = Ly(levels[homo]!);
      const yL = Ly(levels[homo + 1]!);
      arrowV(lx + lw + 12, yH, yL, lm >= 380 ? lightRGB(lm) : t.muted);
      text('HOMO', eb.x + 12, yH + 4, { size: 12, weight: 700, color: t.series[0] });
      text('LUMO', eb.x + 12, yL + 4, { size: 12, weight: 700, color: t.series[0] });
      if (narrow) {
        text('ΔE =', lx + lw + 20, (yH + yL) / 2 - 4, { size: 12, weight: 700 });
        text(`${num(photonEV(lm), 2)} eV`, lx + lw + 20, (yH + yL) / 2 + 11, { size: 12, weight: 700 });
      } else text(`ΔE = ${num(photonEV(lm), 2)} eV`, lx + lw + 24, (yH + yL) / 2 + 4, { size: 13, weight: 700 });
      drawCard(g, rb, t, t.series[2]!);
      colorText(bands, rb.x + 12, rb.y + 26, rb.w - 22, narrow ? 13 : 14, lm);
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
      const g = surface.g;
      const d = dyeById(p.fs);
      const { stage, spec, side, narrow } = layout(W, H, 0.3, 0.32);
      lightPath(stage, d.bands);
      specCard(spec, [{ bands: d.bands, color: t.series[0]! }]);
      drawCard(g, side, t, t.series[3]!);
      // Foto: Woher stammt der Farbstoff?
      const src = ctx.images.get(d.id) as (CanvasImageSource & { width: number; height: number }) | null;
      const has = !!src && src.width > 0;
      const pic: Box = narrow
        ? { x: side.x + side.w - side.w * 0.34 - 8, y: side.y + 10, w: side.w * 0.34, h: Math.min(side.h - 20, 130) }
        : { x: side.x + 14, y: side.y + 14, w: side.w - 28, h: side.h * 0.42 };
      if (has) drawImageFit(g, src, pic, 'contain');
      const x = side.x + 14;
      const w = narrow && has ? pic.x - x - 8 : side.w - 28;
      let y = narrow || !has ? side.y + 26 : pic.y + pic.h + 30;
      y = para(d.name[lang()], x, y, w, narrow ? 15 : 17, { weight: 800 });
      y = colorText(d.bands, x, y + 1, w, narrow ? 13 : 14, undefined, d.colors);
      y = para(d.note[lang()], x, y + 4, w, narrow ? 12.5 : 14);
      if (!narrow && side.y + side.h - y > 62) para(tx('Die Farbe ist berechnet: weißes Licht minus das, was laut Spektrum absorbiert wird.', 'The colour is calculated: white light minus what the spectrum absorbs.'), x, y + 6, w, 12, { color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Indikatoren                                                    */
    /* -------------------------------------------------------------- */

    function drawIndicator(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const ind = indicatorById(p.ind);
      const f = baseFraction(ind.pKs, p.ph);
      const bands = indicatorBands(ind, p.ph);
      const { stage, spec, side, pad, narrow } = layout(W, H, 0.215, 0.295);
      lightPath(stage, bands);
      const legH = narrow ? 40 : 22;
      specCard(
        spec,
        [
          { bands: ind.acid, color: withAlpha(t.series[3]!, 0.75), dash: true },
          { bands: ind.base, color: withAlpha(t.series[1]!, 0.75), dash: true },
          { bands, color: t.series[0]! },
        ],
        legH,
      );
      // Legende unter dem Diagramm
      const items: [string, string][] = [
        [t.series[3]!, `${tx('Säureform', 'acid form')} (${ind.acidName[lang()]})`],
        [t.series[1]!, `${tx('Basenform', 'base form')} (${ind.baseName[lang()]})`],
        [t.series[0]!, tx('Mischung', 'mixture')],
      ];
      let lx = spec.x + 16;
      let ly = spec.y + spec.h - legH + 8;
      g.save();
      g.font = `600 12px ${t.font}`;
      for (const [c, s] of items) {
        const w = 26 + g.measureText(s).width;
        if (lx + w > spec.x + spec.w - 8) {
          lx = spec.x + 16;
          ly += 18;
        }
        g.fillStyle = c;
        roundRect(g, lx, ly - 6, 18, 4, 2);
        g.fill();
        text(s, lx + 24, ly, { size: 12, weight: 600 });
        lx += w + 14;
      }
      g.restore();
      // Farbe über den ganzen pH-Bereich
      const upH = narrow ? Math.round(side.h * 0.5) : Math.round(side.h * 0.46);
      const up: Box = { ...side, h: upH };
      const low: Box = { ...side, y: side.y + upH + pad, h: side.h - upH - pad };
      let y = card(up, t.series[2]!, `${ind.name[lang()]} · pH ${num(p.ph, 1)}`, narrow ? 15 : 17);
      const x = up.x + 16;
      const w = up.w - 32;
      const sh = narrow ? 24 : 40;
      y -= narrow ? 8 : 0;
      g.save();
      roundRect(g, x, y, w, sh, 7);
      g.clip();
      for (let i = 0; i < 56; i++) {
        g.fillStyle = rgbStr(perceivedColor(indicatorBands(ind, (i / 55) * 14)));
        g.fillRect(x + (i / 56) * w, y, w / 56 + 1, sh);
      }
      g.restore();
      const mx = x + (p.ph / 14) * w;
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2.5;
      roundRect(g, mx - 5, y - 4, 10, sh + 8, 4);
      g.stroke();
      g.restore();
      for (const v of [0, 7, 14]) text(`pH ${v}`, x + (v / 14) * w, y + sh + 17, { size: 12, color: t.muted, align: v === 0 ? 'left' : v === 14 ? 'right' : 'center' });
      y += sh + (narrow ? 36 : 44);
      // Anteile beider Formen
      const bh = narrow ? 14 : 20;
      g.save();
      roundRect(g, x, y - bh + 4, w, bh, 6);
      g.clip();
      g.fillStyle = withAlpha(t.series[3]!, 0.75);
      g.fillRect(x, y - bh, w * (1 - f), bh + 6);
      g.fillStyle = withAlpha(t.series[1]!, 0.75);
      g.fillRect(x + w * (1 - f), y - bh, w * f, bh + 6);
      g.restore();
      text(`${num((1 - f) * 100, 0)} % HInd`, x, y + 20, { size: 13, weight: 700 });
      text(`pKs = ${num(ind.pKs, 1)}`, x + w / 2, y + 20, { size: 12, color: t.muted, align: 'center' });
      text(`${num(f * 100, 0)} % Ind⁻`, x + w, y + 20, { size: 13, weight: 700, align: 'right' });
      drawCard(g, low, t, t.series[0]!);
      const yy = colorText(bands, low.x + 14, low.y + 25, low.w - 28, narrow ? 13 : 14);
      para(ind.why[lang()], low.x + 14, yy + (narrow ? 0 : 6), low.w - 28, narrow ? 12 : 14);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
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
        if (mode() !== 'ueben') sheet.leave();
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
