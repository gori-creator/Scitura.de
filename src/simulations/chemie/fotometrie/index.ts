import { defineSimulation, roundRect, Surface, withAlpha } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import {
  apparent,
  checkTask,
  DYES,
  dyeById,
  epsilon,
  extinction,
  linearFit,
  measured,
  SAMPLES,
  STANDARDS,
  taskFor,
  transmission,
  unitFactor,
  wavelengthColor,
  type Dye,
  type PhotoTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'spektrum' | 'photometer' | 'kalibrierung' | 'ueben';

/**
 * Fotometrie: Absorptionsspektrum und Komplementärfarbe, Strahlengang im
 * Fotometer mit Lambert-Beer-Gesetz, Kalibriergerade mit unbekannter Probe;
 * Aufgaben.
 */
export default defineSimulation({
  id: 'fotometrie',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'spektrum', label: L('Spektrum und Farbe', 'Spectrum and colour') },
        { value: 'photometer', label: L('Fotometer', 'Photometer') },
        { value: 'kalibrierung', label: L('Kalibriergerade', 'Calibration line') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'photometer',
    },
    { key: 'st', type: 'choice', label: L('Stoff', 'Substance'), options: DYES.map((d) => ({ value: d.id, label: d.name })), default: 'kmno4', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'l', type: 'number', label: L('Wellenlänge in nm', 'Wavelength in nm'), min: 380, max: 750, step: 1, default: 525, visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'c', type: 'number', label: L('Konzentration in % der Stammlösung', 'Concentration in % of stock solution'), min: 0, max: 200, step: 1, default: 50, visibleIf: (v) => v.mode === 'spektrum' || v.mode === 'photometer' },
    { key: 'd', type: 'number', label: L('Schichtdicke in cm', 'Path length in cm'), min: 0.5, max: 4, step: 0.5, default: 1, visibleIf: (v) => v.mode === 'photometer' || v.mode === 'kalibrierung' },
    { key: 'pr', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: SAMPLES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'kalibrierung' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'lmax', label: L('λmax einstellen', 'Set λmax'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'spektrum'
      ? L('Fahre mit der Wellenlänge durch das Spektrum: Wo absorbiert die Lösung am stärksten? Welche Farbe sieht man?', 'Move the wavelength through the spectrum: where does the solution absorb most? Which colour do you see?')
      : v.mode === 'photometer'
        ? L('Verdopple Konzentration oder Schichtdicke: Die Extinktion verdoppelt sich, die Transmission nicht.', 'Double the concentration or path length: the absorbance doubles, the transmission does not.')
        : v.mode === 'kalibrierung'
          ? L('Aus den Standards entsteht eine Gerade. Lies daran die Konzentration der Probe ab.', 'The standards give a straight line. Read the sample concentration from it.')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'E', label: L('Extinktion E', 'Absorbance A') },
    { key: 'T', label: L('Transmission T', 'Transmission T') },
    { key: 'eps', label: L('ε bei λ', 'ε at λ') },
  ],
  presets: [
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
      canvasSpec: 'Absorptionsspektrum der Lösung mit Farbband und Küvette in der sichtbaren Farbe',
      canvasPhoto: 'Strahlengang im Fotometer von der Lampe durch die Küvette zum Detektor, darunter Extinktion und Transmission in Abhängigkeit von der Konzentration',
      canvasCal: 'Kalibriergerade aus sechs Standardlösungen und Ablesen der Konzentration einer Probe',
      canvasQuiz: 'Übungsaufgabe zur Fotometrie',
    },
    en: {
      canvas: 'Photometry',
      canvasSpec: 'Absorption spectrum of the solution with a colour band and a cuvette in its visible colour',
      canvasPhoto: 'Light path in a photometer from the lamp through the cuvette to the detector, below absorbance and transmission as functions of concentration',
      canvasCal: 'Calibration line from six standard solutions and reading off the concentration of a sample',
      canvasQuiz: 'Practice task on photometry',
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
    const cText = (pct: number) => `${num(molar(pct) * unitFactor(dye()), dye().unit === 'mmol/L' ? 3 : 1)} ${dye().unit}`;
    const epsText = (e: number) => `${num(e, e < 100 ? 1 : 0)} L/(mol·cm)`;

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
    function cuvette(x: number, y: number, w: number, h: number, E: number): void {
      const g = surface.g;
      const t = th();
      const a = Math.min(0.92, 0.1 + 0.85 * (1 - 10 ** -(E * 0.9)));
      g.save();
      g.fillStyle = withAlpha(dye().color, a);
      g.fillRect(x, y + h * 0.18, w, h * 0.82);
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + h);
      g.lineTo(x + w, y + h);
      g.lineTo(x + w, y);
      g.stroke();
      g.restore();
    }

    /** Extinktion der Lösung am Maximum (für die Farbe) */
    const eMaxFor = (pct: number, d: number) => extinction(dye().eps, molar(pct), d);

    /* -------------------------------------------------------------- */
    /* Spektrum                                                       */
    /* -------------------------------------------------------------- */

    function drawSpectrum(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const D = dye();
      const cm = molar(p.c);
      const Eat = (l: number) => extinction(epsilon(D, l), cm, 1);
      const Emax = Math.max(0.05, extinction(D.eps, cm, 1));
      const yMax = Math.max(0.5, Math.ceil(Emax * 1.15 * 4) / 4);
      const px = narrow ? 44 : 52;
      const pw = narrow ? W - px - 16 : W * 0.6 - px;
      const ph = narrow ? H * 0.42 : H - 120;
      const A = axes(px, 34, pw, ph, [380, 750], [0, yMax], [400, 450, 500, 550, 600, 650, 700, 750], ticks(yMax), tx('Wellenlänge λ in nm', 'wavelength λ in nm'), tx('Extinktion E (d = 1 cm)', 'absorbance A (d = 1 cm)'), fs, (v) => num(v, 0), (v) => num(v, yMax <= 1 ? 2 : 1));
      // Regenbogenband unter der Achse
      const bandY = A.y0 + A.h + 2 * fs + 14;
      for (let l = 380; l < 750; l += 2) {
        g.fillStyle = rgb(l);
        g.fillRect(A.X(l), bandY, A.X(l + 2) - A.X(l) + 0.6, 10);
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
      const lab = Math.abs(l - D.lmax) <= 25 ? `E = ${num(E, 2)}  (λmax = ${D.lmax} nm)` : `E = ${num(E, 2)}`;
      text(lab, A.X(l) + (l > 640 ? -8 : 8), Math.max(A.y0 + 12, A.Y(Math.min(yMax, E)) - 8), { size: fs + 1, weight: 700, align: l > 640 ? 'right' : 'left' });
      // λmax
      if (Math.abs(l - D.lmax) > 25) text(`λmax = ${D.lmax} nm`, A.X(D.lmax), A.Y(Math.min(yMax, Emax)) - 10, { size: fs, weight: 600, color: t.muted, align: 'center' });

      // rechte Seite: Küvette und Erklärung
      const bx = narrow ? 18 : W * 0.64;
      const by = narrow ? bandY + 30 : 40;
      const bw = narrow ? W - 36 : W * 0.34;
      const cw = narrow ? 52 : 64;
      const ch = narrow ? 70 : 92;
      cuvette(bx, by, cw, ch, Emax);
      const tx0 = bx + cw + 14;
      const tw = bw - cw - 14;
      let y = by + 14;
      y = para(D.name[lang()], tx0, y, tw, fs + 2, { weight: 700 }) + 2;
      y = para(`${tx('Konzentration', 'concentration')}: ${cText(p.c)}`, tx0, y, tw, fs, { color: t.muted });
      y = Math.max(y + 8, by + ch + 22);
      const fs2 = narrow ? 12.5 : 13.5;
      g.save();
      g.font = `600 ${fs2}px ${t.font}`;
      g.fillStyle = t.text;
      g.textBaseline = 'alphabetic';
      g.fillText(tx('absorbiert vor allem:', 'absorbs mainly:'), bx, y);
      y += fs2 * 1.4;
      g.fillStyle = rgb(D.lmax);
      g.fillRect(bx, y - fs2 + 1, 26, fs2);
      g.fillStyle = t.text;
      g.fillText(`${D.absorbs[lang()]} (${D.lmax} nm)`, bx + 34, y);
      y += fs2 * 1.6;
      // zu breit: kürzere Fassung statt abgeschnittenem Text
      const seeLong = tx('man sieht die Komplementärfarbe:', 'you see the complementary colour:');
      g.fillText(g.measureText(seeLong).width <= bw ? seeLong : tx('man sieht:', 'you see:'), bx, y);
      y += fs2 * 1.4;
      g.fillStyle = D.color;
      g.fillRect(bx, y - fs2 + 1, 26, fs2);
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
      para(note, bx, y, bw, fs, { color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Fotometer                                                      */
    /* -------------------------------------------------------------- */

    function drawPhotometer(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = narrow ? 11 : 12;
      const D = dye();
      const l = lam();
      const eps = epsilon(D, l);
      const Et = extinction(eps, molar(p.c), p.d);
      const Em = apparent(Et);
      const T = transmission(Em);

      // Strahlengang
      const top = narrow ? 14 : 18;
      const sh = narrow ? H * 0.24 : H * 0.34;
      const midY = top + sh * 0.5;
      const lampX = 18;
      const lampR = narrow ? 13 : 17;
      const gx = W * 0.2;
      const cx = W * 0.47;
      const cw = Math.min(W * 0.16, 26 * p.d + 10);
      const dx = W - (narrow ? 70 : 110);
      const beamH = narrow ? 14 : 18;
      // Lampe
      g.save();
      g.fillStyle = withAlpha('#ffe9a8', 0.9);
      g.beginPath();
      g.arc(lampX + lampR, midY, lampR, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = t.text;
      g.lineWidth = 1.5;
      g.stroke();
      // weißes Licht zum Gitter
      g.fillStyle = withAlpha(t.text, 0.12);
      g.fillRect(lampX + 2 * lampR, midY - beamH / 2, gx - lampX - 2 * lampR, beamH);
      // Monochromator (Prisma)
      const pr = narrow ? 18 : 24;
      g.beginPath();
      g.moveTo(gx, midY - pr);
      g.lineTo(gx + pr * 1.1, midY + pr * 0.8);
      g.lineTo(gx - pr * 1.1, midY + pr * 0.8);
      g.closePath();
      g.fillStyle = withAlpha(t.series[0]!, 0.12);
      g.fill();
      g.strokeStyle = t.text;
      g.stroke();
      // kleiner Fächer
      for (let k = 0; k < 7; k++) {
        const ll = 400 + k * 55;
        g.strokeStyle = rgb(ll, 0.7);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(gx + pr * 0.4, midY);
        g.lineTo(gx + pr * 1.6, midY - pr * 0.9 + k * pr * 0.3);
        g.stroke();
      }
      // einfarbiger Strahl bis Küvette
      g.fillStyle = rgb(l, 0.85);
      g.fillRect(gx + pr * 1.6, midY - beamH / 2, cx - gx - pr * 1.6, beamH);
      // nach der Küvette abgeschwächt
      g.fillStyle = rgb(l, 0.85 * Math.max(0.03, T));
      g.fillRect(cx + cw, midY - beamH / 2, dx - cx - cw, beamH);
      g.restore();
      cuvette(cx, midY - sh * 0.38, cw, sh * 0.76, eMaxFor(p.c, p.d));
      // Schichtdicke
      g.save();
      g.strokeStyle = t.muted;
      g.lineWidth = 1;
      const dy = midY + sh * 0.38 + 8;
      g.beginPath();
      g.moveTo(cx, dy);
      g.lineTo(cx + cw, dy);
      g.stroke();
      g.restore();
      text(`d = ${num(p.d, 1)} cm`, cx + cw / 2, dy + fs + 3, { size: fs, weight: 600, align: 'center' });
      // Detektor
      const dw = narrow ? 52 : 88;
      g.save();
      g.fillStyle = withAlpha(t.text, 0.08);
      roundRect(g, dx, midY - sh * 0.3, dw, sh * 0.6, 6);
      g.fill();
      g.strokeStyle = t.text;
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
      text(tx('Detektor', 'detector'), dx + dw / 2, midY - sh * 0.3 - 6, { size: fs, weight: 600, align: 'center' });
      text(`${num(T * 100, T < 0.1 ? 1 : 0)} %`, dx + dw / 2, midY + 5, { size: narrow ? 13 : 17, weight: 800, align: 'center' });
      text(tx('Lampe', 'lamp'), lampX + lampR, midY - lampR - 6, { size: fs, weight: 600, align: 'center' });
      text(`${l} nm`, gx, midY + pr * 0.8 + fs + 6, { size: fs, weight: 600, align: 'center' });
      text('I₀', (gx + pr * 1.6 + cx) / 2, midY - beamH / 2 - 6, { size: fs + 1, weight: 700, align: 'center' });
      text('I', (cx + cw + dx) / 2, midY - beamH / 2 - 6, { size: fs + 1, weight: 700, align: 'center' });

      // Rechnung
      const by = top + sh + (narrow ? 30 : 34);
      const bx = narrow ? 16 : 24;
      const bw = narrow ? W - 32 : W * 0.42;
      const fs2 = narrow ? 12.5 : 14;
      let y = by;
      y = para(`ε(${l} nm) = ${epsText(eps)}`, bx, y, bw, fs2, { weight: 600 });
      y = para(`c = ${cText(p.c)}`, bx, y, bw, fs2, { weight: 600 });
      y = para(`E = ε · c · d = ${num(Et, 3)}`, bx, y + 4, bw, fs2 + 1, { weight: 700, color: t.series[0] });
      y = para(`T = I/I₀ = 10^(−E) = ${num(transmission(Et) * 100, 1)} %`, bx, y, bw, fs2, { weight: 600 });
      y += 4;
      if (Et > 1.5) y = para(tx(`Gemessen: E = ${num(Em, 2)}. Bei so wenig Licht verfälscht Streulicht den Messwert – verdünnen!`, `Measured: A = ${num(Em, 2)}. With so little light, stray light distorts the reading – dilute!`), bx, y, bw, fs, { color: t.series[3], weight: 600 });
      else if (eps < 0.1 * D.eps) y = para(tx('Die Wellenlänge liegt weit neben dem Maximum: Die Lösung schluckt hier kaum Licht.', 'The wavelength is far from the maximum: the solution hardly absorbs light here.'), bx, y, bw, fs, { color: t.muted });
      else y = para(tx('E ist proportional zu c und d. T fällt dagegen exponentiell.', 'A is proportional to c and d. T, by contrast, falls exponentially.'), bx, y, bw, fs, { color: t.muted });

      // Diagramm E(c) und T(c)
      const gx0 = narrow ? 44 : W * 0.53;
      const gy0 = narrow ? y + 18 : by;
      const gw = narrow ? W - gx0 - 40 : W - gx0 - 46;
      const gh = Math.max(60, H - gy0 - 2 * fs - 18);
      const eTop = Math.max(1, Math.ceil(extinction(eps, molar(200), p.d) * 2) / 2);
      const A = axes(gx0, gy0, gw, gh, [0, 200], [0, eTop], [0, 50, 100, 150, 200], ticks(eTop), tx('c in % der Stammlösung', 'c in % of stock'), 'E', fs, (v) => num(v, 0), (v) => num(v, 1));
      g.save();
      // T-Achse rechts (0–100 %)
      for (const v of [0, 50, 100]) text(`${v} %`, A.x0 + A.w + 5, A.y0 + A.h - (v / 100) * A.h, { size: fs, weight: 500, color: t.series[1], base: 'middle' });
      text('T', A.x0 + A.w + 5, A.y0 - 7, { size: fs, weight: 700, color: t.series[1] });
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
      const fs = narrow ? 11 : 12;
      const { D, xs, ys, fit, Ep, cp, pr } = calibration();
      const xMax = xs[xs.length - 1]!;
      const yMax = Math.max(0.5, Math.ceil(Math.max(...ys, Ep) * 1.1 * 4) / 4);
      const gx0 = narrow ? 46 : 58;
      const gw = narrow ? W - gx0 - 18 : W * 0.6 - gx0;
      const gh = narrow ? H * 0.42 : H - 96;
      const dec = D.unit === 'mmol/L' ? 2 : 0;
      const A = axes(gx0, 30, gw, gh, [0, xMax * 1.05], [0, yMax], xs.slice(0, xs.length).filter((_, i) => i % (narrow ? 2 : 1) === 0), ticks(yMax), `c in ${D.unit}`, 'E', fs, (v) => num(v, dec), (v) => num(v, yMax <= 1 ? 2 : 1));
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
      if (Number.isFinite(cp) && Ep <= yMax) {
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
      const bx = narrow ? 16 : W * 0.64;
      let y = narrow ? A.y0 + A.h + 2 * fs + 30 : 40;
      const bw = narrow ? W - 32 : W * 0.34;
      const fs2 = narrow ? 12 : 13;
      const rows = narrow ? 3 : 6;
      text(tx('Standards', 'Standards'), bx, y, { size: fs2, weight: 700 });
      y += fs2 * 1.5;
      const col = narrow ? bw / 2 : bw;
      for (let i = 0; i < xs.length; i++) {
        const cxx = bx + (narrow ? Math.floor(i / rows) * col : 0);
        const cyy = y + (i % rows) * fs2 * 1.35;
        text(`${num(xs[i]!, dec)} ${D.unit}`, cxx, cyy, { size: fs2, weight: 500, color: t.muted });
        text(`E = ${num(ys[i]!, 3)}`, cxx + col * 0.95, cyy, { size: fs2, weight: 600, align: 'right' });
      }
      y += rows * fs2 * 1.35 + 8;
      y = para(`E = ${num(fit.slope, 4)} · c ${fit.intercept < 0 ? '−' : '+'} ${num(Math.abs(fit.intercept), 3)}   (R² = ${num(fit.r2, 4)})`, bx, y, bw, fs2, { weight: 600, color: t.series[0] });
      y += 4;
      y = para(`${tx('Probe', 'Sample')} ${pr}: E = ${num(Ep, 3)}`, bx, y, bw, fs2 + 1, { weight: 700, color: t.series[3] });
      const out = Ep > ys[ys.length - 1]! + 0.02;
      y = para(
        out || !Number.isFinite(cp)
          ? tx('Die Probe liegt außerhalb der Standards. Erst verdünnen, dann messen.', 'The sample lies outside the standards. Dilute first, then measure.')
          : `c = (E ${fit.intercept < 0 ? '+' : '−'} ${num(Math.abs(fit.intercept), 3)}) / ${num(fit.slope, 4)} = ${num(cp, dec + 1)} ${D.unit}`,
        bx,
        y,
        bw,
        fs2 + 1,
        { weight: 700 },
      );
      if (fit.r2 < 0.995) para(tx('Die Punkte liegen nicht mehr auf einer Geraden: Bei großer Extinktion gilt Lambert-Beer nicht mehr. Kleinere Schichtdicke wählen.', 'The points no longer lie on a straight line: at high absorbance Beer–Lambert no longer holds. Choose a smaller path length.'), bx, y + 4, bw, fs, { color: t.series[3], weight: 600 });
      else if (epsilon(D, lam()) < 0.3 * D.eps) para(tx('Die Gerade ist sehr flach: Bei dieser Wellenlänge ist die Messung unempfindlich.', 'The line is very flat: at this wavelength the measurement is insensitive.'), bx, y + 4, bw, fs, { color: t.muted });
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
      if (m === 'ueben') {
        ctx.readout('E', null);
        ctx.readout('T', null);
        ctx.readout('eps', null);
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'spektrum' ? 'canvasSpec' : m === 'photometer' ? 'canvasPhoto' : m === 'kalibrierung' ? 'canvasCal' : 'canvasQuiz'));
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'spektrum') return drawSpectrum(W, H);
        if (m === 'kalibrierung') return drawCalibration(W, H);
        drawPhotometer(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
