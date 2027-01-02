import { defineSimulation, drawCard, drawPhotoRow, roundRect, Surface, TaskSheet, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import {
  apparent,
  checkTask,
  COLOR_STANDARDS,
  deltaEPair,
  deltaEWater,
  DYES,
  dyeById,
  epsilon,
  extinction,
  EYE_DE,
  eyeLimit,
  GLASS_EDGE,
  LIGHTBOX,
  linearFit,
  measured,
  PATH_SIDE,
  PATH_TOP,
  rgbHex,
  SAMPLES,
  solutionRGB,
  STANDARDS,
  taskFor,
  transmission,
  unitFactor,
  wavelengthColor,
  type Dye,
  type PhotoTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'farbvergleich' | 'spektrum' | 'photometer' | 'kalibrierung' | 'ueben';

/**
 * Fotometrie: Absorptionsspektrum und Komplementärfarbe, Strahlengang im
 * Fotometer mit Lambert-Beer-Gesetz, Kalibriergerade mit unbekannter Probe;
 * Aufgaben.
 */
/** Foto des festen Ausgangsstoffs je Farbstoff (Lösungsfarbe wird berechnet, nicht fotografiert). */
const DYE_PHOTOS: Record<string, { key: string; cap: Record<'de' | 'en', string> }> = {
  kmno4: { key: 'kmno4', cap: { de: 'Kaliumpermanganat, fest', en: 'Potassium permanganate, solid' } },
  kupfer: { key: 'cuso4', cap: { de: 'aus Kupfersulfat', en: 'made from copper sulfate' } },
  mblau: { key: 'mblau', cap: { de: 'Methylenblau, Pulver', en: 'Methylene blue, powder' } },
  tartrazin: { key: 'bonbons', cap: { de: 'gelbe Bonbons (E 102)', en: 'yellow sweets (E 102)' } },
};

export default defineSimulation({
  id: 'fotometrie',
  images: {
    kmno4: 'kaliumpermanganat.webp',
    cuso4: 'kupfersulfat.webp',
    mblau: 'methylenblau.webp',
    bonbons: 'gelbe-bonbons.webp',
  },
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'farbvergleich', label: L('Farbvergleich', 'Colour comparison') },
        { value: 'spektrum', label: L('Spektrum und Farbe', 'Spectrum and colour') },
        { value: 'photometer', label: L('Fotometer', 'Photometer') },
        { value: 'kalibrierung', label: L('Kalibriergerade', 'Calibration line') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'photometer',
    },
    { key: 'st', type: 'choice', label: L('Stoff', 'Substance'), options: DYES.map((d) => ({ value: d.id, label: d.name })), default: 'kmno4', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'l', type: 'number', label: L('Wellenlänge in nm', 'Wavelength in nm'), min: 380, max: 750, step: 1, default: 525, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'farbvergleich' },
    { key: 'c', type: 'number', label: L('Konzentration in % der Stammlösung', 'Concentration in % of stock solution'), min: 0, max: 200, step: 1, default: 50, visibleIf: (v) => v.mode === 'spektrum' || v.mode === 'photometer' },
    { key: 'd', type: 'number', label: L('Schichtdicke in cm', 'Path length in cm'), min: 0.5, max: 4, step: 0.5, default: 1, visibleIf: (v) => v.mode === 'photometer' || v.mode === 'kalibrierung' },
    { key: 'pr', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: SAMPLES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'kalibrierung' || v.mode === 'farbvergleich' },
    { key: 'vg', type: 'number', label: L('Vergleichsröhrchen in % der Stammlösung', 'Comparison tube in % of stock solution'), min: 0, max: 100, step: 20, default: 40, visibleIf: (v) => v.mode === 'farbvergleich' },
    { key: 'oben', type: 'boolean', label: L('Von oben durch das Rohr schauen (10 cm)', 'Look down through the tube (10 cm)'), default: false, visibleIf: (v) => v.mode === 'farbvergleich' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'lmax', label: L('λmax einstellen', 'Set λmax'), visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'farbvergleich' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'farbvergleich'
      ? L('Tippe auf die Röhrchen der Vergleichsreihe: Zwischen welchen beiden liegt die Farbe der Probe?', 'Tap the tubes of the comparison series: between which two does the colour of the sample lie?')
      : v.mode === 'spektrum'
      ? L('Fahre mit der Wellenlänge durch das Spektrum: Wo absorbiert die Lösung am stärksten? Welche Farbe sieht man?', 'Move the wavelength through the spectrum: where does the solution absorb most? Which colour do you see?')
      : v.mode === 'photometer'
        ? L('Verdopple Konzentration oder Schichtdicke: Die Extinktion verdoppelt sich, die Transmission nicht.', 'Double the concentration or path length: the absorbance doubles, the transmission does not.')
        : v.mode === 'kalibrierung'
          ? L('Aus den Standards entsteht eine Gerade. Lies daran die Konzentration der Probe ab.', 'The standards give a straight line. Read the sample concentration from it.')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'E', label: L('Extinktion E', 'Absorbance A'), spoiler: true },
    { key: 'T', label: L('Transmission T', 'Transmission T'), spoiler: true },
    { key: 'eps', label: L('ε bei λ', 'ε at λ') },
    { key: 'dE', label: L('Farbabstand ΔE (Probe – Vergleich)', 'Colour difference ΔE (sample – comparison)') },
    { key: 'lod', label: L('Nachweisgrenze mit dem Auge', 'Detection limit by eye'), spoiler: true },
  ],
  presets: [
    { id: 'farbe', label: L('Farbvergleich: Kupfer-Ionen', 'Colour comparison: copper ions'), values: { mode: 'farbvergleich', st: 'kupfer', pr: 1, vg: 40, oben: false } },
    { id: 'nessler', label: L('Nachweisgrenze: von oben schauen', 'Detection limit: looking from above'), values: { mode: 'farbvergleich', st: 'kmno4', pr: 3, vg: 20, oben: true } },
    { id: 'permanganat', label: L('Permanganat bei 525 nm', 'Permanganate at 525 nm'), values: { mode: 'photometer', st: 'kmno4', l: 525, c: 50, d: 1 } },
    { id: 'falsch', label: L('Falsche Wellenlänge (Rot)', 'Wrong wavelength (red)'), values: { mode: 'photometer', st: 'kmno4', l: 680, c: 50, d: 1 } },
    { id: 'zukonz', label: L('Zu konzentriert', 'Too concentrated'), values: { mode: 'photometer', st: 'mblau', l: 664, c: 200, d: 2 } },
    { id: 'kupfer', label: L('Kupfer-Ionen: Spektrum', 'Copper ions: spectrum'), values: { mode: 'spektrum', st: 'kupfer', l: 600, c: 100 } },
    { id: 'kalib', label: L('Kalibriergerade Methylenblau', 'Calibration line methylene blue'), values: { mode: 'kalibrierung', st: 'mblau', l: 664, d: 1, pr: 2 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Fotometrie',
      canvasColor: 'Vergleichsreihe aus Röhrchen vor einem Leuchtschirm mit einer Probe unbekannter Konzentration, darunter Farbvergleich und Nachweisgrenze mit dem Auge',
      canvasSpec: 'Absorptionsspektrum der Lösung mit Farbband und Küvette in der sichtbaren Farbe',
      canvasPhoto: 'Strahlengang im Fotometer von der Lampe durch die Küvette zum Detektor, darunter Extinktion und Transmission in Abhängigkeit von der Konzentration',
      canvasCal: 'Kalibriergerade aus sechs Standardlösungen und Ablesen der Konzentration einer Probe',
      canvasQuiz: 'Übungsaufgabe zur Fotometrie',
    },
    en: {
      canvas: 'Photometry',
      canvasColor: 'Comparison series of tubes in front of a light box with a sample of unknown concentration, below the colour comparison and the detection limit by eye',
      canvasSpec: 'Absorption spectrum of the solution with a colour band and a cuvette in its visible colour',
      canvasPhoto: 'Light path in a photometer from the lamp through the cuvette to the detector, below absorbance and transmission as functions of concentration',
      canvasCal: 'Calibration line from six standard solutions and reading off the concentration of a sample',
      canvasQuiz: 'Practice task on photometry',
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
    /** Formelzeichen der Extinktion: E, im Englischen A (absorbance) */
    const Es = () => tx('E', 'A');
    /** Aufgabenmodus (`_hide=1`): gesuchte Werte und Erklärungen auch im Bild verdecken. */
    const hideKey = () => ctx.isHidden(mode() === 'farbvergleich' ? 'lod' : 'E');

    let task: PhotoTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const dye = (): Dye => dyeById(p.st);
    const lam = () => Math.round(p.l);
    const rgb = (l: number, a = 1) => {
      const [r, g, b] = wavelengthColor(l);
      return `rgba(${r},${g},${b},${a})`;
    };
    /** Stoffmengenkonzentration in mol/L aus dem Prozentwert */
    const molar = (pct: number) => (dye().stock * pct) / 100;
    const cText = (pct: number) => `${ctx.fmt.num(molar(pct) * unitFactor(dye()), dye().unit === 'mmol/L' ? 3 : 1)} ${dye().unit}`;
    const epsText = (e: number) => `${num(e, e < 100 ? 1 : 0)} L/(mol·cm)`;

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    /** Messlauf: Texte und Flächen werden nur vermessen, nicht gezeichnet (Höhe einer Karte vorab bestimmen) */
    let dry = false;

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const pa of t.split('\n')) {
        let line = '';
        for (const word of pa.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            if (!dry) g.fillText(line, x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line && !dry) g.fillText(line, x, y);
        y += lh;
      }
      return y;
    }

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      if (dry) return;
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

    function niceStep(max: number): number {
      const raw = max / 4;
      const pow = 10 ** Math.floor(Math.log10(raw));
      const f = raw / pow;
      return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow;
    }

    function ticks(max: number): number[] {
      const s = niceStep(max);
      const out: number[] = [];
      for (let v = 0; v <= max + 1e-9; v += s) out.push(Math.round(v * 1e6) / 1e6);
      return out;
    }

    /** Küvette (Draufsicht von der Seite) mit Lösung */
    function cuvette(x: number, y: number, w: number, h: number, E: number, dark = false): void {
      const g = surface.g;
      const t = th();
      const a = Math.min(0.92, 0.1 + 0.85 * (1 - 10 ** -(E * 0.9)));
      g.save();
      // heller Glaskörper, damit die Farbe auch auf dunklem Grund stimmt
      g.fillStyle = 'rgba(244,248,253,0.92)';
      g.fillRect(x, y + h * 0.18, w, h * 0.82);
      const f = g.createLinearGradient(x, 0, x + w, 0);
      f.addColorStop(0, withAlpha(dye().color, Math.min(1, a * 1.08)));
      f.addColorStop(0.35, withAlpha(dye().color, a * 0.9));
      f.addColorStop(1, withAlpha(dye().color, Math.min(1, a * 1.08)));
      g.fillStyle = f;
      g.fillRect(x, y + h * 0.18, w, h * 0.82);
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.fillRect(x, y + h * 0.18, w, 2);
      g.strokeStyle = dark ? 'rgba(214,232,250,0.95)' : mixGlass(t);
      g.lineWidth = 2.4;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + h);
      g.lineTo(x + w, y + h);
      g.lineTo(x + w, y);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      roundRect(g, x + w * 0.12, y + h * 0.08, Math.max(2, w * 0.07), h * 0.84, 2);
      g.fill();
      g.restore();
    }
    const mixGlass = (t: ChemTheme): string => (t.dark ? 'rgba(200,220,242,0.9)' : '#5b7894');

    /** Extinktion der Lösung am Maximum (für die Farbe) */
    const eMaxFor = (pct: number, d: number) => extinction(dye().eps, molar(pct), d);

    /* -------------------------------------------------------------- */
    /* Farbvergleich (Kolorimetrie mit dem Auge)                      */
    /* -------------------------------------------------------------- */

    /** Schichtdicke, durch die man schaut */
    const viewPath = () => (p.oben ? PATH_TOP : PATH_SIDE);
    /** Konzentration der unbekannten Probe in % der Stammlösung */
    const samplePct = () => SAMPLES[(((Math.round(p.pr) - 1) % SAMPLES.length) + SAMPLES.length) % SAMPLES.length]!;
    /** Farbe der Lösung vor dem Leuchtschirm */
    const solHex = (pct: number, path: number) => rgbHex(solutionRGB(dye(), molar(pct), path));

    interface Hit {
      id: string;
      rect: Rect;
      label: string;
    }
    let hits: Hit[] = [];
    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    /** Röhrchen von der Seite: gerader Glaskörper mit rundem Boden */
    function tubePath(cx: number, top: number, w: number, h: number): void {
      const g = surface.g;
      const r = w / 2;
      g.beginPath();
      g.moveTo(cx - r, top);
      g.lineTo(cx - r, top + h - r);
      g.arc(cx, top + h - r, r, Math.PI, 0, true);
      g.lineTo(cx + r, top);
    }

    function drawTube(cx: number, top: number, w: number, h: number, color: string): void {
      const g = surface.g;
      g.save();
      tubePath(cx, top, w, h);
      g.closePath();
      g.clip();
      g.fillStyle = color;
      g.fillRect(cx - w / 2, top + h * 0.16, w, h);
      // Lichtreflex am Glas
      g.fillStyle = withAlpha(LIGHTBOX, 0.35);
      g.fillRect(cx - w * 0.32, top + h * 0.2, w * 0.12, h * 0.62);
      g.restore();
      g.save();
      g.strokeStyle = GLASS_EDGE;
      g.lineWidth = 1.6;
      tubePath(cx, top, w, h);
      g.stroke();
      g.restore();
    }

    /** Röhrchen von oben gesehen: Kreis mit der Farbe der ganzen Säule */
    function drawTubeTop(cx: number, cy: number, r: number, color: string): void {
      const g = surface.g;
      g.save();
      g.fillStyle = color;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = GLASS_EDGE;
      g.lineWidth = 2;
      g.stroke();
      g.strokeStyle = withAlpha(LIGHTBOX, 0.45);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, r * 0.72, Math.PI * 1.1, Math.PI * 1.5);
      g.stroke();
      g.restore();
    }

    /** erstes Paar benachbarter Standards, das sich für das Auge nicht unterscheidet */
    function blindPair(path: number): [number, number] | null {
      for (let i = 1; i < COLOR_STANDARDS.length; i++) {
        const a = COLOR_STANDARDS[i - 1]!;
        const b = COLOR_STANDARDS[i]!;
        if (a > 0 && deltaEPair(dye(), a, b, path) < EYE_DE) return [a, b];
      }
      return null;
    }

    function drawColorCompare(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const D = dye();
      const path = viewPath();
      const top = !!p.oben;
      const sp = samplePct();
      const vg = Math.round(p.vg / 20) * 20;
      hits = [];

      // Kopfzeile
      text(D.name[lang()], 14, 20, { size: fs + 2, weight: 700 });
      text(
        top ? tx('Blick von oben durch 10 cm Lösung', 'Looking down through 10 cm of solution') : tx('Blick von der Seite durch 1,5 cm Lösung', 'Looking from the side through 1.5 cm of solution'),
        narrow ? 14 : W - 14,
        narrow ? 38 : 20,
        { size: fs, weight: 500, color: t.muted, align: narrow ? 'left' : 'right' },
      );

      // Leuchtschirm mit Vergleichsreihe und Probe
      const bx = 12;
      const by = narrow ? 50 : 32;
      const bw = W - 24;
      const bh = narrow ? H * 0.27 : H * 0.42;
      g.save();
      g.fillStyle = LIGHTBOX;
      roundRect(g, bx, by, bw, bh, 12);
      g.fill();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.stroke();
      g.restore();

      const n = COLOR_STANDARDS.length;
      const gap = 0.7;
      const slotW = (bw - 16) / (n + 1 + gap);
      const tw = Math.min(40, slotW * 0.56);
      const slotX = (i: number) => bx + 8 + slotW * (i + 0.5 + (i >= n ? gap : 0));
      const tubeTop = by + 14;
      const tubeH = bh - 26;
      const cy = by + bh / 2;
      const rTop = Math.min(slotW * 0.42, bh * 0.3);
      const labY = by + bh + fs + 5;

      const slots = [...COLOR_STANDARDS.map((pct) => ({ pct, sample: false })), { pct: sp, sample: true }];
      slots.forEach((s, i) => {
        const cx = slotX(i);
        const col = solHex(s.pct, path);
        if (top) drawTubeTop(cx, cy, rTop, col);
        else drawTube(cx, tubeTop, tw, tubeH, col);
        const sel = !s.sample && s.pct === vg;
        // Rahmen um das gewählte Röhrchen und um die Probe
        if (sel || s.sample) {
          g.save();
          g.strokeStyle = s.sample ? t.series[3]! : t.series[0]!;
          g.lineWidth = 2.4;
          if (s.sample) g.setLineDash([5, 4]);
          roundRect(g, cx - slotW * 0.46, by + 5, slotW * 0.92, bh - 10, 9);
          g.stroke();
          g.restore();
        }
        const lab = s.sample ? tx('Probe', 'Sample') : `${s.pct} %`;
        text(lab, cx, labY, { size: narrow ? fs - 1 : fs, weight: sel || s.sample ? 700 : 500, color: s.sample ? t.series[3]! : sel ? t.series[0]! : t.text, align: 'center' });
        if (!s.sample) hits.push({ id: `vg:${s.pct}`, rect: { x: cx - slotW / 2, y: by, w: slotW, h: bh + fs + 8 }, label: tx(`Vergleich ${s.pct} %`, `comparison ${s.pct} %`) });
      });
      if (!narrow) text(tx('Vergleichsreihe in % der Stammlösung', 'Comparison series in % of stock solution'), slotX(0) - slotW * 0.45, labY + fs + 6, { size: fs - 1, weight: 500, color: t.muted });

      // untere Hälfte: Vergleich (Karte) und Nachweisgrenze (Diagramm)
      const y1 = labY + (narrow ? 12 : fs + 18);
      const card: Rect = narrow ? { x: 12, y: y1, w: W - 24, h: H * 0.21 } : { x: 12, y: y1, w: W * 0.42, h: H - y1 - 10 };
      const pad = 12;
      /** Inhalt der Karte; gibt die Unterkante des Textes zurück (am Handy wächst die Karte damit, nichts läuft über) */
      const cardBody = (): number => {
        text(tx('Probe und Vergleich', 'Sample and comparison'), card.x + pad, card.y + pad + fs, { size: fs + 1, weight: 700 });
        const sz = Math.min(narrow ? 48 : 58, narrow ? 48 : card.h - 2 * fs - 40);
        const swY = card.y + pad + fs + 12;
        const sw = (x: number, col: string, lab: string, c2: string) => {
          if (!dry) {
            g.save();
            g.fillStyle = LIGHTBOX;
            roundRect(g, x - 3, swY - 3, sz + 6, sz + 6, 9);
            g.fill();
            g.fillStyle = col;
            roundRect(g, x, swY, sz, sz, 7);
            g.fill();
            g.strokeStyle = GLASS_EDGE;
            g.lineWidth = 1;
            g.stroke();
            g.restore();
          }
          text(lab, x + sz / 2, swY + sz + fs + 5, { size: fs - 1, weight: 700, color: c2, align: 'center' });
        };
        sw(card.x + pad, solHex(sp, path), tx('Probe', 'Sample'), t.series[3]!);
        sw(card.x + pad + sz + 12, solHex(vg, path), `${vg} %`, t.series[0]!);
        const dE = deltaEPair(D, sp, vg, path);
        const tx0 = card.x + pad + 2 * sz + 30;
        const tw0 = card.x + card.w - pad - tx0;
        const same = dE < EYE_DE;
        const verdict = same
          ? tx('Gleiche Farbe: Das Auge sieht keinen Unterschied.', 'Same colour: the eye sees no difference.')
          : dE < 3 * EYE_DE
            ? tx('Fast gleich: kaum zu unterscheiden.', 'Almost the same: hard to tell apart.')
            : tx('Deutlich verschieden.', 'Clearly different.');
        let yy = para(`ΔE = ${num(dE, 1)}`, tx0, swY + fs, tw0, fs + 1, { weight: 700 });
        yy = para(verdict, tx0, yy, tw0, fs, { color: same ? t.series[2]! : t.text });
        // unter den Farbfeldern über die ganze Breite
        const fw = card.w - 2 * pad;
        let ly = Math.max(swY + sz + 2 * fs + 10, yy + 2);
        if (!same) ly = para(sp < vg ? tx('Die Probe ist heller als dieser Vergleich: weniger konzentriert.', 'The sample is paler than this comparison: less concentrated.') : tx('Die Probe ist kräftiger als dieser Vergleich: höher konzentriert.', 'The sample is stronger than this comparison: more concentrated.'), card.x + pad, ly, fw, fs - 1, { color: t.muted }) + 2;
        const blind = hideKey() ? null : blindPair(path);
        const msg = blind
          ? tx(`Achtung: ${blind[0]} % und ${blind[1]} % sehen fast gleich aus. Dafür ist die Lösung zu kräftig.`, `Careful: ${blind[0]} % and ${blind[1]} % look almost the same. The solution is too strong for that.`)
          : tx('Suche die zwei Röhrchen, zwischen denen die Probe liegt.', 'Find the two tubes the sample lies between.');
        // am Handy immer (Karte wächst), breit nur, wenn die Zeile noch in die Karte passt
        if (narrow || ly + fs < card.y + card.h) ly = para(msg, card.x + pad, ly, fw, fs - 1, { color: blind ? t.series[1]! : t.muted, weight: blind ? 600 : 500 });
        return ly;
      };
      if (narrow) {
        dry = true;
        const bottom = cardBody();
        dry = false;
        card.h = Math.max(card.h, bottom - card.y - 6);
      }
      drawCard(g, card, t);
      cardBody();

      // Diagramm: Farbabstand zu Wasser über der Konzentration
      const limS = eyeLimit(D, PATH_SIDE);
      const limT = eyeLimit(D, PATH_TOP);
      const fac = unitFactor(D);
      const uOf = (pct: number) => molar(pct) * fac;
      const pctOf = (u: number) => (u / (D.stock * fac)) * 100;
      const xMaxU = Math.max(niceStep(uOf(Number.isFinite(limS) ? limS : 50) * 3) * 4, 1e-9);
      const gx0 = narrow ? 46 : card.x + card.w + 52;
      const gy0 = narrow ? card.y + card.h + 58 : y1 + 46;
      const gw = W - gx0 - 26;
      const gh = H - gy0 - 2 * fs - 14;
      text(tx('Nachweisgrenze mit dem Auge', 'Detection limit by eye'), narrow ? 14 : gx0 - 40, gy0 - 34, { size: fs + 1, weight: 700 });
      const yMax = 20;
      const dec = Math.max(0, -Math.floor(Math.log10(niceStep(xMaxU) * 1.0001)));
      const A = axes(gx0, gy0, gw, gh, [0, xMaxU], [0, yMax], ticks(xMaxU), [0, 5, 10, 15, 20], `c in ${D.unit}`, 'ΔE', fs - 1, (v) => num(v, dec), (v) => num(v, 0));
      // Schwelle des Auges
      g.save();
      g.strokeStyle = t.muted;
      g.setLineDash([5, 4]);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(A.X(0), A.Y(EYE_DE));
      g.lineTo(A.X(xMaxU), A.Y(EYE_DE));
      g.stroke();
      g.restore();
      text(tx('ab hier sichtbar', 'visible from here'), A.X(xMaxU) - 2, A.Y(EYE_DE) - 5, { size: fs - 1, weight: 600, color: t.muted, align: 'right' });
      const curves: [number, string, number, string][] = [
        [PATH_SIDE, t.series[0]!, limS, tx('Seite (1,5 cm)', 'side (1.5 cm)')],
        [PATH_TOP, t.series[1]!, limT, tx('oben (10 cm)', 'top (10 cm)')],
      ];
      curves.forEach(([pth, col, lim, name], k) => {
        const active = pth === path;
        g.save();
        g.beginPath();
        g.rect(A.x0, A.y0, A.w, A.h);
        g.clip();
        g.strokeStyle = active ? col : withAlpha(col, 0.55);
        g.lineWidth = active ? 2.6 : 1.5;
        g.beginPath();
        for (let i = 0; i <= 90; i++) {
          const u = (xMaxU * i) / 90;
          const y = A.Y(Math.min(yMax * 1.2, deltaEWater(D, pctOf(u), pth)));
          if (i === 0) g.moveTo(A.X(u), y);
          else g.lineTo(A.X(u), y);
        }
        g.stroke();
        g.restore();
        // Nachweisgrenze markieren
        if (Number.isFinite(lim) && uOf(lim) <= xMaxU) {
          const x = A.X(uOf(lim));
          g.save();
          g.strokeStyle = col;
          g.setLineDash([3, 3]);
          g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(x, A.Y(EYE_DE));
          g.lineTo(x, A.Y(0));
          g.stroke();
          g.fillStyle = col;
          g.beginPath();
          g.arc(x, A.Y(EYE_DE), active ? 4.5 : 3.5, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        // Legende in einer Zeile über dem Diagramm
        const lx = A.x0 + 34 + k * Math.min(130, (A.w - 34) / 2);
        const lyy = A.y0 - 16;
        g.save();
        g.strokeStyle = col;
        g.lineWidth = active ? 2.6 : 1.5;
        g.beginPath();
        g.moveTo(lx, lyy);
        g.lineTo(lx + 18, lyy);
        g.stroke();
        g.restore();
        text(name, lx + 23, lyy, { size: fs - 1, weight: active ? 700 : 500, color: active ? t.text : t.muted, base: 'middle' });
      });
    }

    const tap = (id: string) => {
      const [kind, val] = id.split(':');
      if (kind === 'vg') ctx.set({ vg: Number(val) });
    };
    new TapTarget(surface, {
      hit: (x, y) => {
        if (mode() !== 'farbvergleich') return null;
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });
    const keyTargets = () => {
      const list: KeyTarget[] = mode() === 'farbvergleich' ? hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => tap(h.id) })) : [];
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Spektrum                                                       */
    /* -------------------------------------------------------------- */

    function drawSpectrum(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = 12;
      const D = dye();
      const cm = molar(p.c);
      const Eat = (l: number) => extinction(epsilon(D, l), cm, 1);
      const Emax = Math.max(0.05, extinction(D.eps, cm, 1));
      const yMax = Math.max(0.5, Math.ceil(Emax * 1.15 * 4) / 4);
      const m0 = narrow ? 8 : 12;
      const left: Rect = narrow ? { x: m0, y: m0, w: W - 2 * m0, h: H * 0.5 } : { x: m0, y: m0, w: W * 0.61 - m0, h: H - 2 * m0 };
      const right: Rect = narrow ? { x: m0, y: left.y + left.h + m0, w: W - 2 * m0, h: H - left.h - 3 * m0 } : { x: left.x + left.w + m0, y: m0, w: W - left.w - 3 * m0, h: H - 2 * m0 };
      drawCard(g, left, t, t.series[0]!);
      drawCard(g, right, t, D.color);
      const px = left.x + 46;
      const pw = left.w - 62;
      const ph = left.h - 104;
      const A = axes(px, left.y + 34, pw, ph, [380, 750], [0, yMax], [400, 450, 500, 550, 600, 650, 700, 750], ticks(yMax), tx('Wellenlänge λ in nm', 'wavelength λ in nm'), tx('Extinktion E (d = 1 cm)', 'absorbance A (d = 1 cm)'), fs, (v) => num(v, 0), (v) => num(v, yMax <= 1 ? 2 : 1));
      // Regenbogenband unter der Achse
      const bandY = A.y0 + A.h + 2 * fs + 14;
      for (let l = 380; l < 750; l += 2) {
        g.fillStyle = rgb(l);
        g.fillRect(A.X(l), bandY, A.X(l + 2) - A.X(l) + 0.6, 14);
      }
      // Fläche unter dem Spektrum
      g.save();
      g.beginPath();
      g.moveTo(A.X(380), A.Y(0));
      for (let l = 380; l <= 750; l += 2) g.lineTo(A.X(l), A.Y(Math.min(yMax, Eat(l))));
      g.lineTo(A.X(750), A.Y(0));
      g.closePath();
      g.fillStyle = withAlpha(t.series[0]!, 0.14);
      g.fill();
      g.beginPath();
      for (let l = 380; l <= 750; l += 2) {
        const yy = A.Y(Math.min(yMax, Eat(l)));
        if (l === 380) g.moveTo(A.X(l), yy);
        else g.lineTo(A.X(l), yy);
      }
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.4;
      g.stroke();
      // λ-Marke
      const l = lam();
      const E = Eat(l);
      g.strokeStyle = rgb(l);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(A.X(l), A.Y(0));
      g.lineTo(A.X(l), A.Y(Math.min(yMax, E)));
      g.stroke();
      g.fillStyle = t.text;
      g.beginPath();
      g.arc(A.X(l), A.Y(Math.min(yMax, E)), 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      const lx = A.X(l);
      const ly0 = Math.max(A.y0 + 12, A.Y(Math.min(yMax, E)) - 8);
      const near = !hideKey() && Math.abs(l - D.lmax) <= 25;
      const eTxt = `${Es()} = ${num(E, 2)}`;
      const lmTxt = `(λmax = ${D.lmax} nm)`;
      const fsL = fs + 1;
      const mw = (s: string) => {
        surface.g.save();
        surface.g.font = `700 ${fsL}px ${t.font}`;
        const w = surface.g.measureText(s).width;
        surface.g.restore();
        return w;
      };
      // Beschriftung bleibt im Bild: rechts vom Punkt, sonst links; passt λmax einzeilig nirgends, kommt es in eine zweite Zeile
      const place = (w: number): CanvasTextAlign | null => (lx + 8 + w <= left.x + left.w - 8 ? 'left' : lx - 8 - w >= 8 ? 'right' : null);
      const whole = near ? `${eTxt}  ${lmTxt}` : eTxt;
      const one = place(mw(whole));
      if (one) text(whole, lx + (one === 'left' ? 8 : -8), ly0, { size: fsL, weight: 700, align: one });
      else {
        const two = place(Math.max(mw(eTxt), mw(lmTxt))) ?? (lx > W / 2 ? 'right' : 'left');
        const xx = lx + (two === 'left' ? 8 : -8);
        text(eTxt, xx, ly0 - fsL * 1.25, { size: fsL, weight: 700, align: two });
        text(lmTxt, xx, ly0, { size: fsL, weight: 700, align: two });
      }
      // λmax
      if (!hideKey() && Math.abs(l - D.lmax) > 25) text(`λmax = ${D.lmax} nm`, A.X(D.lmax), A.Y(Math.min(yMax, Emax)) - 10, { size: fs, weight: 600, color: t.muted, align: 'center' });

      // rechte Seite: Küvette und Erklärung
      const bx = right.x + 14;
      const bw = right.w - 28;
      const by = para(D.name[lang()], bx, right.y + 26, bw, narrow ? 16 : 18, { weight: 800 }) - 8;
      const cw = narrow ? 62 : 84;
      const ch = narrow ? 74 : 112;
      cuvette(bx, by, cw, ch, Emax);
      const tx0 = bx + cw + 14;
      const tw = bw - cw - 14;
      let y = by + 14;
      y = para(`${tx('Konzentration', 'concentration')}: ${cText(p.c)}`, tx0, y, tw, 13, { color: t.muted });
      if (hideKey()) return;
      y = Math.max(y + 8, by + ch + 22);
      const fs2 = narrow ? 13 : 14.5;
      g.save();
      g.font = `600 ${fs2}px ${t.font}`;
      g.fillStyle = t.text;
      g.textBaseline = 'alphabetic';
      g.fillText(tx('absorbiert vor allem:', 'absorbs mainly:'), bx, y);
      y += fs2 * 1.4;
      g.fillStyle = rgb(D.lmax);
      roundRect(g, bx, y - fs2 + 1, 26, fs2 + 1, 4);
      g.fill();
      g.fillStyle = t.text;
      g.fillText(`${D.absorbs[lang()]} (${D.lmax} nm)`, bx + 34, y);
      y += fs2 * 1.6;
      // zu breit: kürzere Fassung statt abgeschnittenem Text
      const seeLong = tx('man sieht die Komplementärfarbe:', 'you see the complementary colour:');
      g.fillText(g.measureText(seeLong).width <= bw ? seeLong : tx('man sieht:', 'you see:'), bx, y);
      y += fs2 * 1.4;
      g.fillStyle = D.color;
      roundRect(g, bx, y - fs2 + 1, 26, fs2 + 1, 4);
      g.fill();
      g.fillStyle = t.text;
      g.fillText(D.colorName[lang()], bx + 34, y);
      g.restore();
      y += fs2 * 1.8;
      const note =
        E < 0.05 * Math.max(Emax, 0.01) + 0.005
          ? tx('Bei dieser Wellenlänge geht fast alles Licht durch – hier kann man die Konzentration kaum messen.', 'At this wavelength almost all light passes through – the concentration can hardly be measured here.')
          : Math.abs(l - D.lmax) <= 6
            ? tx('Am Maximum ist die Messung am empfindlichsten.', 'The measurement is most sensitive at the maximum.')
            : tx('Gemessen wird meist bei λmax: Dort ist ε am größten.', 'Measurements are usually taken at λmax: ε is largest there.');
      y = para(note, bx, y, bw, narrow ? 12.5 : 13.5, { color: t.muted });
      // Foto des festen Ausgangsstoffs (nie der Lösung: deren Farbe wird berechnet), nur wenn Platz bleibt
      const ph0 = DYE_PHOTOS[D.id];
      const room = right.y + right.h - y - 10;
      if (ph0 && room >= 76) {
        const hh = Math.min(room, 170);
        drawPhotoRow(g, [{ img: ctx.images.get(ph0.key), caption: ph0.cap[lang()] }], { x: bx, y: y + 4, w: bw, h: hh }, { theme: t, maxTile: hh * 1.5 });
      }
    }

    /* -------------------------------------------------------------- */
    /* Fotometer                                                      */
    /* -------------------------------------------------------------- */

    function drawPhotometer(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = 12;
      const D = dye();
      const l = lam();
      const eps = epsilon(D, l);
      const Et = extinction(eps, molar(p.c), p.d);
      const Em = apparent(Et);
      const T = transmission(Em);

      // Strahlengang auf dunkler Messbank
      const m0 = narrow ? 8 : 12;
      const bench: Rect = { x: m0, y: m0, w: W - 2 * m0, h: narrow ? H * 0.3 : H * 0.42 };
      g.save();
      roundRect(g, bench.x, bench.y, bench.w, bench.h, 12);
      g.clip();
      const floor = bench.y + bench.h * 0.8;
      const back = g.createLinearGradient(0, bench.y, 0, bench.y + bench.h);
      back.addColorStop(0, '#1a2234');
      back.addColorStop(0.8, '#2b364d');
      back.addColorStop(0.805, '#141a28');
      back.addColorStop(1, '#0d121d');
      g.fillStyle = back;
      g.fillRect(bench.x, bench.y, bench.w, bench.h);
      const ch = bench.h * 0.52;
      const midY = floor - ch * 0.45;
      const beamH = narrow ? 18 : 28;
      const lampX = bench.x + (narrow ? 36 : 74);
      const gx = bench.x + bench.w * 0.27;
      const cx = bench.x + bench.w * 0.48;
      const cw = Math.min(bench.w * 0.2, (narrow ? 26 : 44) * p.d + 8);
      const dw = narrow ? 66 : 112;
      const dx = bench.x + bench.w - dw - (narrow ? 8 : 18);
      const pr = narrow ? 24 : 40;
      // weißes Licht bis zum Prisma
      g.fillStyle = 'rgba(255,255,255,0.88)';
      g.fillRect(lampX, midY - beamH / 2, gx - lampX, beamH);
      // Farbfächer und ausgewählter Strahl
      const slit = gx + pr * 1.55;
      for (let k = 0; k < 24; k++) {
        // Violett wird am stärksten zur Basis des Prismas hin abgelenkt: liegt unten
        const l0 = 390 + (23 - k) * 14.5;
        const y0 = midY - pr * 0.95 + (k * pr * 1.9) / 24;
        g.fillStyle = rgb(l0, 0.85);
        g.beginPath();
        g.moveTo(gx + pr * 0.2, midY - 2);
        g.lineTo(slit, y0);
        g.lineTo(slit, y0 + (pr * 1.9) / 24 + 0.7);
        g.lineTo(gx + pr * 0.2, midY + 2);
        g.fill();
      }
      const body = g.createLinearGradient(gx - pr, midY - pr, gx + pr, midY + pr);
      body.addColorStop(0, 'rgba(225,238,252,0.75)');
      body.addColorStop(0.5, 'rgba(170,200,232,0.4)');
      body.addColorStop(1, 'rgba(225,238,252,0.6)');
      g.beginPath();
      g.moveTo(gx, midY - pr);
      g.lineTo(gx + pr, midY + pr * 0.8);
      g.lineTo(gx - pr, midY + pr * 0.8);
      g.closePath();
      g.fillStyle = body;
      g.fill();
      g.strokeStyle = 'rgba(232,243,255,0.9)';
      g.lineWidth = 1.6;
      g.stroke();
      // Spalt: lässt nur die gewählte Farbe durch
      g.fillStyle = '#76808f';
      g.fillRect(slit, midY - pr * 1.05, narrow ? 4 : 6, pr * 1.05 - beamH / 2);
      g.fillRect(slit, midY + beamH / 2, narrow ? 4 : 6, pr * 1.05 - beamH / 2);
      g.fillStyle = rgb(l, 0.95);
      g.fillRect(slit, midY - beamH / 2, cx - slit, beamH);
      // nach der Küvette abgeschwächt
      g.fillStyle = rgb(l, 0.95 * Math.max(0.03, T));
      g.fillRect(cx + cw, midY - beamH / 2, dx - cx - cw, beamH);
      // Lampe mit Lichtschein dahinter
      const halo = g.createRadialGradient(lampX, midY, 0, lampX, midY, beamH * 2);
      halo.addColorStop(0, 'rgba(255,250,225,0.8)');
      halo.addColorStop(1, 'rgba(255,250,225,0)');
      g.fillStyle = halo;
      g.fillRect(lampX - beamH * 2, midY - beamH * 2, beamH * 4, beamH * 4);
      const metal = g.createLinearGradient(0, midY - beamH, 0, midY + beamH);
      metal.addColorStop(0, '#5d6878');
      metal.addColorStop(0.3, '#d3dae3');
      metal.addColorStop(1, '#3c4553');
      g.fillStyle = metal;
      const lw = narrow ? 28 : 56;
      roundRect(g, lampX - lw, midY - beamH * 0.6, lw, beamH * 1.2, 5);
      g.fill();
      g.beginPath();
      g.moveTo(lampX - lw * 0.35, midY - beamH * 0.6);
      g.lineTo(lampX, midY - beamH * 0.95);
      g.lineTo(lampX, midY + beamH * 0.95);
      g.lineTo(lampX - lw * 0.35, midY + beamH * 0.6);
      g.closePath();
      g.fill();
      cuvette(cx, floor - ch, cw, ch, eMaxFor(p.c, p.d), true);
      // Detektor mit Anzeige
      const dh = ch * 1.05;
      const box = g.createLinearGradient(0, floor - dh, 0, floor);
      box.addColorStop(0, '#e6eaf0');
      box.addColorStop(1, '#aab3c0');
      g.fillStyle = box;
      roundRect(g, dx, floor - dh, dw, dh, 8);
      g.fill();
      g.fillStyle = '#101724';
      g.fillRect(dx - 3, midY - beamH * 0.7, 7, beamH * 1.4);
      const lcd: Rect = { x: dx + 9, y: floor - dh + 9, w: dw - 18, h: Math.min(dh * 0.48, 48) };
      g.fillStyle = '#0c1f17';
      roundRect(g, lcd.x, lcd.y, lcd.w, lcd.h, 5);
      g.fill();
      g.restore();
      const white = '#ffffff';
      const cap = bench.y + bench.h - bench.h * 0.075;
      const lab = (s: string, x: number): void => text(s, x, cap, { size: narrow ? 12 : 13, weight: 700, color: white, align: 'center' });
      text(`${num(T * 100, T < 0.1 ? 1 : 0)} %`, lcd.x + lcd.w / 2, lcd.y + lcd.h / 2 + 1, { size: narrow ? 17 : 25, weight: 800, align: 'center', base: 'middle', color: '#7df0ae' });
      if (!narrow) lab(tx('Lampe', 'lamp'), lampX - lw / 2 + 6);
      lab(`${l} nm`, gx);
      lab(`d = ${num(p.d, 1)} cm`, cx + cw / 2);
      lab(tx('Detektor', 'detector'), dx + dw / 2);
      text('I₀', (slit + cx) / 2, midY - beamH / 2 - 8, { size: 15, weight: 800, align: 'center', color: white });
      text('I', (cx + cw + dx) / 2, midY - beamH / 2 - 8, { size: 15, weight: 800, align: 'center', color: white });

      // Rechnung
      const ry = bench.y + bench.h + m0;
      const calc: Rect = { x: m0, y: ry, w: narrow ? W - 2 * m0 : W * 0.4, h: narrow ? H * 0.255 : H - ry - m0 };
      const plot: Rect = narrow ? { x: m0, y: ry + calc.h + m0, w: W - 2 * m0, h: H - ry - calc.h - 2 * m0 } : { x: calc.x + calc.w + m0, y: ry, w: W - calc.w - 3 * m0, h: calc.h };
      drawCard(g, calc, t, t.series[0]!);
      drawCard(g, plot, t, t.series[1]!);
      const bx = calc.x + 14;
      const bw = calc.w - 28;
      const fs2 = narrow ? 13 : 14.5;
      let y = calc.y + (narrow ? 22 : 28);
      y = para(`ε(${l} nm) = ${epsText(eps)}`, bx, y, bw, fs2, { weight: 600 });
      if (hideKey()) y = para(`${Es()} = ε · c · d`, bx, y, bw, fs2, { weight: 600 });
      else {
      y = para(`c = ${cText(p.c)}`, bx, y, bw, fs2, { weight: 600 });
      y = para(`${Es()} = ε · c · d = ${num(Et, 3)}`, bx, y + 4, bw, fs2 + 3, { weight: 800, color: t.series[0] });
      y = para(`T = I/I₀ = 10${tx('⁻ᴱ', '⁻ᴬ')} = ${num(transmission(Et) * 100, 1)} %`, bx, y, bw, fs2, { weight: 600 });
      y += 4;
      if (Et > 1.5) y = para(tx(`Gemessen: E = ${num(Em, 2)}. Bei so wenig Licht verfälscht Streulicht den Messwert – verdünnen!`, `Measured: A = ${num(Em, 2)}. With so little light, stray light distorts the reading – dilute!`), bx, y, bw, narrow ? 12 : 13, { color: t.series[3], weight: 600 });
      else if (eps < 0.1 * D.eps) y = para(tx('Die Wellenlänge liegt weit neben dem Maximum: Die Lösung schluckt hier kaum Licht.', 'The wavelength is far from the maximum: the solution hardly absorbs light here.'), bx, y, bw, narrow ? 12 : 13, { color: t.muted });
      else y = para(tx('E ist proportional zu c und d. T fällt dagegen exponentiell.', 'A is proportional to c and d. T, by contrast, falls exponentially.'), bx, y, bw, narrow ? 12 : 13, { color: t.muted });
      }

      // Diagramm E(c) und T(c)
      const gx0 = plot.x + 38;
      const gy0 = plot.y + 28;
      const gw = plot.w - 38 - 50;
      const gh = Math.max(60, plot.h - 28 - 2 * fs - 16);
      const eTop = Math.max(1, Math.ceil(extinction(eps, molar(200), p.d) * 2) / 2);
      const A = axes(gx0, gy0, gw, gh, [0, 200], [0, eTop], [0, 50, 100, 150, 200], ticks(eTop), tx('c in % der Stammlösung', 'c in % of stock'), Es(), fs, (v) => num(v, 0), (v) => num(v, 1));
      g.save();
      // T-Achse rechts (0–100 %)
      for (const v of [0, 50, 100]) text(`${v} %`, A.x0 + A.w + 5, A.y0 + A.h - (v / 100) * A.h, { size: fs, weight: 500, color: t.series[1], base: 'middle' });
      text('T', A.x0 + A.w + 5, A.y0 - 13, { size: 13, weight: 800, color: t.series[1] });
      g.beginPath();
      for (let x = 0; x <= 200; x += 2) {
        const tv = transmission(apparent(extinction(eps, molar(x), p.d)));
        const yy = A.y0 + A.h - tv * A.h;
        if (x === 0) g.moveTo(A.X(x), yy);
        else g.lineTo(A.X(x), yy);
      }
      g.strokeStyle = t.series[1]!;
      g.lineWidth = 2;
      g.setLineDash([6, 4]);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      for (let x = 0; x <= 200; x += 2) {
        const yy = A.Y(Math.min(eTop, apparent(extinction(eps, molar(x), p.d))));
        if (x === 0) g.moveTo(A.X(x), yy);
        else g.lineTo(A.X(x), yy);
      }
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.4;
      g.stroke();
      // aktueller Punkt
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(A.X(p.c), A.Y(Math.min(eTop, Em)), 5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.series[1]!;
      g.beginPath();
      g.arc(A.X(p.c), A.y0 + A.h - T * A.h, 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Kalibrierung                                                   */
    /* -------------------------------------------------------------- */

    function calibration() {
      const D = dye();
      const eps = epsilon(D, lam());
      const f = unitFactor(D);
      const xs = STANDARDS.map((pc) => molar(pc) * f);
      const ys = STANDARDS.map((pc, k) => measured(D, eps, pc, p.d, k));
      const fit = linearFit(xs, ys);
      const pr = Math.min(SAMPLES.length, Math.max(1, Math.round(p.pr)));
      const Ep = measured(D, eps, SAMPLES[pr - 1]!, p.d, pr + 5);
      const cp = fit.slope > 1e-9 ? (Ep - fit.intercept) / fit.slope : NaN;
      return { D, eps, xs, ys, fit, Ep, cp, pr };
    }

    function drawCalibration(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = 12;
      const { D, xs, ys, fit, Ep, cp, pr } = calibration();
      const xMax = xs[xs.length - 1]!;
      const yMax = Math.max(0.5, Math.ceil(Math.max(...ys, Ep) * 1.1 * 4) / 4);
      const m0 = narrow ? 8 : 12;
      const lw = narrow ? W - 2 * m0 : W * 0.61 - m0;
      // Küvetten der Standards und der Probe
      const rack: Rect = { x: m0, y: m0, w: lw, h: narrow ? H * 0.19 : H * 0.27 };
      const plot: Rect = { x: m0, y: rack.y + rack.h + m0, w: lw, h: narrow ? H * 0.42 : H - rack.h - 3 * m0 };
      const side: Rect = narrow ? { x: m0, y: plot.y + plot.h + m0, w: lw, h: H - plot.y - plot.h - 2 * m0 } : { x: m0 + lw + m0, y: m0, w: W - lw - 3 * m0, h: H - 2 * m0 };
      drawCard(g, rack, t, D.color);
      drawCard(g, plot, t, t.series[0]!);
      drawCard(g, side, t, t.series[3]!);
      const slots = xs.length + 1;
      const sw = (rack.w - 16) / (slots + 0.35);
      const cuvW = Math.min(sw * 0.62, 46);
      const cuvH = rack.h - 44;
      xs.forEach((x, k) => {
        const cxx = rack.x + 8 + sw * (k + 0.5);
        cuvette(cxx - cuvW / 2, rack.y + 12, cuvW, cuvH, eMaxFor(STANDARDS[k]!, p.d));
        text(num(x, D.unit === 'mmol/L' ? 2 : 0), cxx, rack.y + rack.h - 12, { size: 12, weight: 700, align: 'center' });
      });
      const sxx = rack.x + 8 + sw * (xs.length + 0.85);
      cuvette(sxx - cuvW / 2, rack.y + 12, cuvW, cuvH, eMaxFor(SAMPLES[pr - 1]!, p.d));
      text(tx('Probe', 'Sample'), sxx, rack.y + rack.h - 12, { size: 12, weight: 800, align: 'center', color: t.series[3] });
      const gx0 = plot.x + 42;
      const gw = plot.w - 60;
      const gh = plot.h - 30 - 2 * fs - 16;
      const dec = D.unit === 'mmol/L' ? 2 : 0;
      const A = axes(gx0, plot.y + 30, gw, gh, [0, xMax * 1.05], [0, yMax], xs.slice(0, xs.length).filter((_, i) => i % (narrow ? 2 : 1) === 0), ticks(yMax), `c in ${D.unit}`, Es(), fs, (v) => num(v, dec), (v) => num(v, yMax <= 1 ? 2 : 1));
      g.save();
      // Gerade
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(A.X(0), A.Y(Math.max(0, fit.intercept)));
      g.lineTo(A.X(xMax * 1.05), A.Y(Math.min(yMax, fit.intercept + fit.slope * xMax * 1.05)));
      g.stroke();
      // Standards
      xs.forEach((x, i) => {
        g.fillStyle = t.text;
        g.beginPath();
        g.arc(A.X(x), A.Y(ys[i]!), 4.5, 0, Math.PI * 2);
        g.fill();
      });
      // Probe ablesen
      if (!hideKey() && Number.isFinite(cp) && Ep <= yMax) {
        const xc = Math.min(xMax * 1.05, Math.max(0, cp));
        g.strokeStyle = t.series[3]!;
        g.lineWidth = 1.8;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(A.X(0), A.Y(Ep));
        g.lineTo(A.X(xc), A.Y(Ep));
        g.lineTo(A.X(xc), A.Y(0));
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = t.series[3]!;
        g.beginPath();
        g.arc(A.X(xc), A.Y(Ep), 5.5, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // Tabelle und Ergebnis
      const bx = side.x + 14;
      let y = side.y + (narrow ? 22 : 28);
      const bw = side.w - 28;
      const fs2 = narrow ? 12.5 : 14;
      const rows = narrow ? 3 : 6;
      text(tx('Standards', 'Standards'), bx, y, { size: fs2 + 2, weight: 800 });
      y += fs2 * 1.5;
      const col = narrow ? bw / 2 : bw;
      for (let i = 0; i < xs.length; i++) {
        const cxx = bx + (narrow ? Math.floor(i / rows) * col : 0);
        const cyy = y + (i % rows) * fs2 * (narrow ? 1.35 : 1.75);
        text(`${num(xs[i]!, dec)} ${D.unit}`, cxx, cyy, { size: fs2, weight: 500, color: t.muted });
        text(`${Es()} = ${num(ys[i]!, 3)}`, cxx + col * 0.95, cyy, { size: fs2, weight: 600, align: 'right' });
      }
      y += rows * fs2 * (narrow ? 1.35 : 1.75) + 8;
      y = para(`${Es()} = ${num(fit.slope, 4)} · c ${fit.intercept < 0 ? '−' : '+'} ${num(Math.abs(fit.intercept), 3)}   (R² = ${num(fit.r2, 4)})`, bx, y, bw, fs2, { weight: 600, color: t.series[0] });
      y += 4;
      y = para(`${tx('Probe', 'Sample')} ${pr}: ${Es()} = ${num(Ep, 3)}`, bx, y, bw, fs2 + 1, { weight: 700, color: t.series[3] });
      if (hideKey()) return;
      const out = Ep > ys[ys.length - 1]! + 0.02;
      y = para(
        out || !Number.isFinite(cp)
          ? tx('Die Probe liegt außerhalb der Standards. Erst verdünnen, dann messen.', 'The sample lies outside the standards. Dilute first, then measure.')
          : `c = (${Es()} ${fit.intercept < 0 ? '+' : '−'} ${num(Math.abs(fit.intercept), 3)}) / ${num(fit.slope, 4)} = ${num(cp, dec + 1)} ${D.unit}`,
        bx,
        y,
        bw,
        fs2 + 1,
        { weight: 700 },
      );
      // Lambert-Beer-Warnung nur bei großer Extinktion; bei kleinen Werten ist das Rauschen schuld
      const eMax = Math.max(...ys);
      if (fit.r2 < 0.995 && eMax <= 1.5) para(tx('Die Werte sind klein und streuen stark: Wellenlänge näher an λmax wählen.', 'The values are small and scatter strongly: choose a wavelength closer to λmax.'), bx, y + 4, bw, fs, { color: t.series[3], weight: 600 });
      else if (fit.r2 < 0.995) para(tx('Die Punkte liegen nicht mehr auf einer Geraden: Bei großer Extinktion gilt Lambert-Beer nicht mehr. Kleinere Schichtdicke wählen.', 'The points no longer lie on a straight line: at high absorbance Beer–Lambert no longer holds. Choose a smaller path length.'), bx, y + 4, bw, fs, { color: t.series[3], weight: 600 });
      else if (epsilon(D, lam()) < 0.3 * D.eps) para(tx('Die Gerade ist sehr flach: Bei dieser Wellenlänge ist die Messung unempfindlich.', 'The line is very flat: at this wavelength the measurement is insensitive.'), bx, y + 4, bw, fs, { color: t.muted });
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
      ctx.readout('dE', null);
      ctx.readout('lod', null);
      if (m === 'ueben' || m === 'farbvergleich') {
        ctx.readout('E', null);
        ctx.readout('T', null);
        ctx.readout('eps', null);
        if (m === 'farbvergleich') {
          const path = viewPath();
          ctx.readout('dE', num(deltaEPair(dye(), samplePct(), p.vg, path), 1));
          const lim = eyeLimit(dye(), path);
          ctx.readout('lod', Number.isFinite(lim) ? cText(lim) : '–');
        }
        return;
      }
      const eps = epsilon(dye(), lam());
      let E: number;
      if (m === 'kalibrierung') E = calibration().Ep;
      else if (m === 'spektrum') E = extinction(eps, molar(p.c), 1);
      else E = apparent(extinction(eps, molar(p.c), p.d));
      ctx.readout('E', num(E, 3));
      ctx.readout('T', `${num(transmission(E) * 100, 1)} %`);
      ctx.readout('eps', epsText(eps));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('st')) ctx.set({ l: dye().lmax });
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'farbvergleich' ? 'canvasColor' : m === 'spektrum' ? 'canvasSpec' : m === 'photometer' ? 'canvasPhoto' : m === 'kalibrierung' ? 'canvasCal' : 'canvasQuiz'));
        if (changed.has('mode')) keyTargets();
        updateReadouts();
      },
      action(id) {
        if (id === 'lmax') {
          ctx.set({ l: dye().lmax });
          return;
        }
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
        if (m === 'farbvergleich') {
          drawColorCompare(W, H);
          keyTargets();
          return;
        }
        if (m === 'spektrum') return drawSpectrum(W, H);
        if (m === 'kalibrierung') return drawCalibration(W, H);
        drawPhotometer(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
