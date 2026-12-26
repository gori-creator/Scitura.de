import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { drawAtom, readAtomColors, type ChemTheme } from '../../../sim-core/chem';
import {
  carbonateRel,
  checkTask,
  FLUXES,
  oceanPH,
  PPM_PRE,
  reservoirById,
  RESERVOIRS,
  run,
  SCENARIOS,
  taskFor,
  type CarbonTask,
  type ReservoirId,
  type Scenario,
  type YearState,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'kreislauf' | 'zukunft' | 'ozean' | 'ueben';

const SC_LABEL: Record<Scenario, { de: string; en: string }> = {
  hoch: L('Emissionen steigen weiter', 'emissions keep rising'),
  weiter: L('Emissionen bleiben gleich', 'emissions stay the same'),
  mittel: L('langsame Senkung', 'slow reduction'),
  null: L('netto null bis 2050', 'net zero by 2050'),
};

const SC_TEXT: Record<Scenario, { de: string; en: string }> = {
  hoch: L('Mehr Kohle, Öl und Gas: Der CO₂-Gehalt verdoppelt sich gegenüber 1850 noch vor 2100, die Erwärmung erreicht über 3 °C.', 'More coal, oil and gas: CO₂ doubles compared with 1850 before 2100, warming exceeds 3 °C.'),
  weiter: L('Auch gleichbleibende Emissionen lassen CO₂ und Temperatur immer weiter steigen – die Senken schlucken nur etwa die Hälfte.', 'Even constant emissions make CO₂ and temperature keep rising – the sinks only take up about half.'),
  mittel: L('Weniger Emissionen bremsen den Anstieg, stoppen ihn aber nicht: Die Erwärmung wächst, solange noch CO₂ dazukommt.', 'Lower emissions slow the rise but do not stop it: warming grows as long as CO₂ is still added.'),
  null: L('Bei netto null hört die Erwärmung fast auf. Der CO₂-Gehalt sinkt langsam, weil Meer und Pflanzen weiter aufnehmen.', 'At net zero, warming almost stops. CO₂ falls slowly because ocean and plants keep taking it up.'),
};

const RUNS: Record<Scenario, YearState[]> = { hoch: run('hoch'), weiter: run('weiter'), mittel: run('mittel'), null: run('null') };

/**
 * Kohlenstoffkreislauf und Klima: Speicher und Flüsse, Szenarien für CO₂
 * und Erwärmung bis 2100, Versauerung der Meere; Aufgaben.
 */
export default defineSimulation({
  id: 'kohlenstoffkreislauf',
  layout: { aspect: 1.42, aspectNarrow: 0.54 },
  // Fotos der Speicher (Runde 18), Schlüssel = Speicher-ID; ohne Foto bleibt die Info reiner Text
  images: {
    atm: 'kreislauf-atmosphaere.webp',
    pflanzen: 'kreislauf-pflanzen.webp',
    boden: 'kreislauf-boden.webp',
    ozean: 'kreislauf-meer.webp',
    tiefsee: 'kreislauf-tiefsee.webp',
    fossil: 'kreislauf-fossil.webp',
    gestein: 'kreislauf-kalkstein.webp',
    muschel: 'muschelschale.webp',
    werk: 'kohlekraftwerk.webp',
    windrad: 'windrad.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kreislauf', label: L('Kreislauf', 'Cycle') },
        { value: 'zukunft', label: L('CO₂ und Klima', 'CO₂ and climate') },
        { value: 'ozean', label: L('Meer wird saurer', 'Ocean acidification') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kreislauf',
    },
    { key: 'rv', type: 'choice', label: L('Speicher', 'Store'), options: RESERVOIRS.map((r) => ({ value: r.id, label: r.name })), default: 'atm', visibleIf: (v) => v.mode === 'kreislauf' },
    { key: 'mh', type: 'boolean', label: L('menschliche Flüsse', 'human fluxes'), default: true, visibleIf: (v) => v.mode === 'kreislauf' },
    { key: 'sz', type: 'choice', label: L('Szenario', 'Scenario'), options: SCENARIOS.map((s) => ({ value: s, label: SC_LABEL[s] })), default: 'weiter', visibleIf: (v) => v.mode === 'zukunft' },
    { key: 'j', type: 'number', label: L('Jahr', 'Year'), min: 1850, max: 2100, step: 1, default: 2025, visibleIf: (v) => v.mode === 'zukunft' },
    { key: 'co2', type: 'number', label: L('CO₂ in der Luft in ppm', 'CO₂ in the air in ppm'), min: 280, max: 1000, step: 5, default: 420, visibleIf: (v) => v.mode === 'ozean' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kreislauf'
      ? L('Wähle einen Speicher. Vergleiche die natürlichen Flüsse mit den menschlichen.', 'Choose a store. Compare the natural fluxes with the human ones.')
      : v.mode === 'zukunft'
        ? L('Wähle ein Szenario und verschiebe das Jahr. Was passiert bei netto null?', 'Choose a scenario and move the year. What happens at net zero?')
        : v.mode === 'ozean'
          ? L('Erhöhe den CO₂-Gehalt der Luft und beobachte pH-Wert und Carbonat-Ionen.', 'Increase the CO₂ in the air and watch the pH and the carbonate ions.')
          : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'ppm', label: L('CO₂', 'CO₂') },
    { key: 'dT', label: L('Erwärmung', 'warming') },
    { key: 'ph', label: L('pH Meer', 'ocean pH') },
  ],
  presets: [
    { id: 'kreis', label: L('Natürlicher Kreislauf', 'Natural cycle'), values: { mode: 'kreislauf', rv: 'atm', mh: false } },
    { id: 'fossil', label: L('Fossile Speicher', 'Fossil stores'), values: { mode: 'kreislauf', rv: 'fossil', mh: true } },
    { id: 'heute', label: L('Heute', 'Today'), values: { mode: 'zukunft', sz: 'weiter', j: 2025 } },
    { id: 'nullz', label: L('Netto null bis 2050', 'Net zero by 2050'), values: { mode: 'zukunft', sz: 'null', j: 2100 } },
    { id: 'meer', label: L('Meer bei doppeltem CO₂', 'Ocean at double CO₂'), values: { mode: 'ozean', co2: 560 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Kohlenstoffkreislauf',
      canvasCycle: 'Kohlenstoffspeicher Atmosphäre, Pflanzen, Böden, Meer, Tiefsee und fossile Lagerstätten mit Pfeilen für die jährlichen Flüsse',
      canvasFuture: 'Diagramme für Emissionen, CO₂-Gehalt der Luft und Erwärmung von 1850 bis 2100',
      canvasOcean: 'Luft und Meer mit CO₂-Molekülen, Reaktionsgleichungen, pH-Skala und Carbonat-Gehalt',
      canvasQuiz: 'Übungsaufgabe zum Kohlenstoffkreislauf',
    },
    en: {
      canvas: 'Carbon cycle',
      canvasCycle: 'Carbon stores atmosphere, plants, soils, ocean, deep ocean and fossil deposits with arrows for the yearly fluxes',
      canvasFuture: 'Charts of emissions, CO₂ in the air and warming from 1850 to 2100',
      canvasOcean: 'Air and sea with CO₂ molecules, reaction equations, pH scale and carbonate content',
      canvasQuiz: 'Practice task on the carbon cycle',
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
    const sc = (): Scenario => (SCENARIOS.includes(p.sz as Scenario) ? (p.sz as Scenario) : 'weiter');
    const yearState = (): YearState => RUNS[sc()][Math.min(250, Math.max(0, Math.round(p.j) - 1850))]!;

    let task: CarbonTask = taskFor(1);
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

    function fitSize(s: string, size: number, weight: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(s).width;
      g.restore();
      return w > maxW ? Math.max(11, (size * maxW) / w) : size;
    }

    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      // Zahl und Einheit nicht auf zwei Zeilen verteilen
      const yy = wrapText(t.replace(/(\d) (%|Gt C|°C)/g, (_m, a: string, b: string) => `${a}\u00a0${b.replace(' ', '\u00a0')}`), x, y, maxW, fs * 1.38);
      g.restore();
      return yy;
    }

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right' } = {}): void {
      const g = surface.g;
      const size = o.size ?? 13;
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

    /** Bühne links (schmal: oben) und Rechenkarte daneben */
    function split(W: number, H: number, wide: number, tall: number): { lab: Rect; card: Rect } {
      const pad = 8;
      if (W < 600) {
        const h = Math.round(H * tall) - pad;
        return { lab: { x: pad, y: pad, w: W - 2 * pad, h }, card: { x: pad, y: pad + h + 10, w: W - 2 * pad, h: H - h - 10 - 2 * pad } };
      }
      const w = Math.round(W * wide) - pad;
      return { lab: { x: pad, y: pad, w, h: H - 2 * pad }, card: { x: pad + w + 12, y: pad, w: W - w - 12 - 2 * pad, h: H - 2 * pad } };
    }

    /** Foto füllt das Rechteck; ohne Foto eine Farbfläche. Im Dunkelmodus gedämpft */
    function scene(key: string, r: Rect, fallback: string): void {
      const g = surface.g;
      const img = image(key);
      g.save();
      g.beginPath();
      g.rect(r.x, r.y, r.w, r.h);
      g.clip();
      g.fillStyle = fallback;
      g.fillRect(r.x, r.y, r.w, r.h);
      if (img && key === 'fossil') {
        // hohes, schmales Feld: Ausschnitt mit der Kohle statt der leeren Bildmitte
        const sw = img.width * 0.38;
        const sh = Math.min(img.height * 0.98, (sw * r.h) / r.w);
        g.drawImage(img, 0, Math.max(0, img.height * 0.47 - sh * 0.52), sw, sh, r.x, r.y, r.w, r.h);
      } else if (img) drawImageFit(g, img, r, 'cover');
      if (th().dark) {
        g.fillStyle = 'rgba(8, 14, 26, 0.35)';
        g.fillRect(r.x, r.y, r.w, r.h);
      }
      g.restore();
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

    /** Pfeil mit hellem (dunkel: dunklem) Saum, damit er auf Fotos gut zu sehen ist */
    function arrow(x1: number, y1: number, x2: number, y2: number, w: number, color: string): void {
      arrowRaw(x1, y1, x2, y2, w, color, th().dark ? '#0f1624' : '#ffffff');
      arrowRaw(x1, y1, x2, y2, w, color, null);
    }

    function arrowRaw(x1: number, y1: number, x2: number, y2: number, w: number, color: string, halo: string | null): void {
      const g = surface.g;
      const a = Math.atan2(y2 - y1, x2 - x1);
      const hl = 7 + w * 1.2;
      g.save();
      g.strokeStyle = halo ?? color;
      g.fillStyle = halo ?? color;
      g.lineWidth = halo ? w + 5 : w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2 - Math.cos(a) * hl * 0.8, y2 - Math.sin(a) * hl * 0.8);
      g.stroke();
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(x2 - Math.cos(a - 0.45) * hl, y2 - Math.sin(a - 0.45) * hl);
      g.lineTo(x2 - Math.cos(a + 0.45) * hl, y2 - Math.sin(a + 0.45) * hl);
      g.closePath();
      g.fill();
      if (halo) {
        g.lineWidth = 5;
        g.stroke();
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Kreislauf                                                      */
    /* -------------------------------------------------------------- */

    /** Lage der Speicher im Landschaftsschnitt: Fläche und Schildmitte (Anteile der Bühne) */
    const ZONES: { id: Exclude<ReservoirId, 'gestein'>; box: [number, number, number, number]; tag: [number, number]; fallback: string }[] = [
      { id: 'atm', box: [0, 0, 1, 0.3], tag: [0.5, 0.085], fallback: '#8fbbe8' },
      { id: 'pflanzen', box: [0, 0.3, 0.64, 0.33], tag: [0.21, 0.525], fallback: '#4d8a3c' },
      { id: 'ozean', box: [0.64, 0.3, 0.36, 0.33], tag: [0.82, 0.485], fallback: '#2b8f9c' },
      { id: 'boden', box: [0, 0.63, 0.37, 0.37], tag: [0.21, 0.9], fallback: '#7a5233' },
      { id: 'fossil', box: [0.37, 0.63, 0.27, 0.37], tag: [0.505, 0.9], fallback: '#33302e' },
      { id: 'tiefsee', box: [0.64, 0.63, 0.36, 0.37], tag: [0.82, 0.9], fallback: '#0b2f49' },
    ];

    /** Senkrechte Pfeile der Flüsse: x, Beginn und Ende als Anteile der Bühne */
    const LANES: Record<string, [number, number, number]> = {
      'atm-pflanzen': [0.16, 0.17, 0.44],
      'pflanzen-atm': [0.27, 0.44, 0.17],
      'pflanzen-atm-h': [0.385, 0.44, 0.17],
      'boden-atm': [0.045, 0.76, 0.17],
      'pflanzen-boden': [0.21, 0.6, 0.79],
      'atm-ozean': [0.74, 0.17, 0.4],
      'ozean-atm': [0.9, 0.4, 0.17],
      'ozean-tiefsee': [0.74, 0.57, 0.8],
      'tiefsee-ozean': [0.9, 0.8, 0.57],
    };

    function drawCycle(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const { lab: st, card } = split(W, H, 0.66, 0.62);
      const fs = narrow ? 12 : 12.5;
      const sel = p.rv as ReservoirId;
      const nat = t.series[2]!;
      const hum = t.series[3]!;
      const PX = (f: number) => st.x + f * st.w;
      const PY = (f: number) => st.y + f * st.h;
      g.save();
      roundRect(g, st.x, st.y, st.w, st.h, 12);
      g.clip();
      const rect = (b: [number, number, number, number]): Rect => ({ x: PX(b[0]), y: PY(b[1]), w: b[2] * st.w + 0.5, h: b[3] * st.h + 0.5 });
      for (const z of ZONES) scene(z.id, rect(z.box), z.fallback);
      // Trennlinien zwischen den Speichern
      g.strokeStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.85);
      g.lineWidth = 2;
      for (const z of ZONES) {
        const b = rect(z.box);
        g.strokeRect(b.x, b.y, b.w, b.h);
      }
      const selZone = ZONES.find((z) => z.id === sel);
      if (selZone) {
        const b = rect(selZone.box);
        g.strokeStyle = t.series[0]!;
        g.lineWidth = 4;
        roundRect(g, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 10);
        g.stroke();
      }
      // Flüsse
      const flow = (gt: number, human: boolean, x: number, y1: number, y2: number, at = 0.5): void => {
        arrow(PX(x), PY(y1), PX(x), PY(y2), Math.max(2.5, Math.sqrt(gt) * (narrow ? 0.75 : 0.95)), human ? hum : nat);
        pill(num(gt, 0), PX(x), PY(y1 + (y2 - y1) * at), { size: fs, color: human ? hum : t.text });
      };
      for (const f of FLUXES) {
        if (f.human && !p.mh) continue;
        if (f.from === 'fossil') {
          // Kohle, Öl und Gas gehen erst ins Kraftwerk, von dort als CO₂ in die Luft
          const wh = st.h * 0.27;
          const img = image('werk');
          const ww = wh * 1.5;
          const wx = PX(0.505) - ww * 0.5;
          const wy = PY(0.645) - wh;
          if (img) g.drawImage(img, wx, wy, ww, wh);
          else {
            g.fillStyle = '#6f7884';
            g.fillRect(wx + ww * 0.25, wy + wh * 0.5, ww * 0.5, wh * 0.45);
            g.fillRect(wx + ww * 0.7, wy + wh * 0.05, ww * 0.07, wh * 0.9);
          }
          arrow(PX(0.505), PY(0.76), PX(0.505), PY(0.655), Math.sqrt(f.gt) * 0.95, hum);
          const cx = (wx + ww * 0.735 - st.x) / st.w;
          flow(f.gt, true, cx, 0.375, 0.17, 0.45);
          continue;
        }
        const lane = LANES[`${f.from}-${f.to}${f.human ? '-h' : ''}`];
        if (lane) flow(f.gt, !!f.human, ...lane, f.from === 'boden' ? 0.62 : 0.5);
      }
      // Schilder der Speicher
      for (const z of ZONES) {
        const r = reservoirById(z.id);
        const now = r.pre + (p.mh ? r.delta : 0);
        const changed = p.mh && r.delta !== 0;
        const val = `${num(now, 0)}${narrow ? '' : ' Gt C'}${changed ? ` (${r.delta > 0 ? '+' : '−'}${num(Math.abs(r.delta), 0)})` : narrow ? ' Gt C' : ''}`;
        let name = r.name[lang()];
        const maxW = Math.min(z.box[2] * st.w, 150) - 14;
        g.font = `700 ${fs + 0.5}px ${t.font}`;
        if (g.measureText(name).width > maxW) name = z.id === 'ozean' ? tx('Meer (oben)', 'surface ocean') : z.id === 'fossil' ? (narrow ? tx('Kohle, Öl', 'coal, oil') : tx('Kohle, Öl, Gas', 'coal, oil, gas')) : name;
        const nw = g.measureText(name).width;
        g.font = `600 ${fs}px ${t.font}`;
        const w = Math.max(nw, g.measureText(val).width) + 14;
        const h = fs * 3.1;
        const cx = PX(z.tag[0]);
        const cy = PY(z.tag[1]);
        roundRect(g, cx - w / 2, cy - h / 2, w, h, 8);
        g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.93);
        g.fill();
        if (z.id === sel) {
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2.5;
          g.stroke();
        }
        text(name, cx, cy - fs * 0.22, { size: fs + 0.5, weight: 700, align: 'center', color: z.id === sel ? t.series[0] : t.text });
        text(val, cx, cy + fs * 1.05, { size: fs, weight: 600, align: 'center', color: changed ? hum : t.muted });
      }
      g.restore();
      drawCard(g, card, t, t.series[0]!);

      // Info
      const bx = card.x + 12;
      const bwid = card.w - 24;
      let y = card.y + (narrow ? 22 : 26);
      const r = reservoirById(sel);
      // Foto des Speichers: breit oben in der Spalte, schmal klein rechts neben Name und Werten
      // Schmal nur für den Kalkstein: Er kommt im Landschaftsschnitt nicht vor
      const img = !narrow || sel === 'gestein' ? image(sel) : null;
      let headW = bwid;
      let photoBottom = 0;
      if (img) {
        const pw = narrow ? Math.min(110, bwid * 0.34) : bwid;
        const ph = narrow ? pw / 1.5 : Math.min(pw / 1.5, H * 0.22);
        const px = narrow ? bx + bwid - pw : bx;
        const py = y - 14;
        g.save();
        roundRect(g, px, py, pw, ph, 8);
        g.clip();
        drawImageFit(g, img, { x: px, y: py, w: pw, h: ph }, 'cover');
        // Dunkelmodus: Schleier, damit das Foto nicht blendet
        if (t.dark) {
          g.fillStyle = withAlpha(t.bg, 0.25);
          g.fillRect(px, py, pw, ph);
        }
        g.restore();
        if (narrow) {
          headW = bwid - pw - 10;
          photoBottom = py + ph + 14;
        } else y = py + ph + 22;
      }
      y = para(r.name[lang()], bx, y, headW, narrow ? 14 : 15, { weight: 700, color: t.series[0] });
      y = para(`${tx('vorindustriell', 'pre-industrial')}: ${num(r.pre, 0)} Gt C`, bx, y, headW, fs, { color: t.muted, weight: 600 });
      if (r.delta) y = para(`${tx('Änderung seit 1850', 'change since 1850')}: ${r.delta > 0 ? '+' : '−'}${num(Math.abs(r.delta), 0)} Gt C`, bx, y, headW, fs, { color: hum, weight: 600 });
      y = Math.max(y, photoBottom);
      y = para(r.info[lang()], bx, y + 4, bwid, narrow ? 12 : 12.5) + 6;
      g.save();
      g.fillStyle = withAlpha(nat, 0.85);
      g.fillRect(bx, y - 9, 22, 5);
      g.fillStyle = hum;
      g.fillRect(bx, y + fs * 1.4 - 9, 22, 5);
      g.restore();
      const natLong = tx('natürlicher Fluss (Gt C pro Jahr)', 'natural flux (Gt C per year)');
      g.save();
      g.font = `500 ${Math.max(11, fs)}px ${t.font}`;
      const natFits = g.measureText(natLong).width <= bwid - 30;
      g.restore();
      text(natFits ? natLong : tx('natürlich (Gt C/Jahr)', 'natural (Gt C/yr)'), bx + 30, y - 3, { size: fs, weight: 500 });
      text(tx('menschlich verursacht', 'caused by humans'), bx + 30, y + fs * 1.4 - 3, { size: fs, weight: 500 });
      y += fs * 2.8 + 4;
      if (!narrow || y + 4 * fs * 1.38 < card.y + card.h)
        para(
          p.mh
            ? tx('Die natürlichen Flüsse sind riesig, aber fast ausgeglichen. Die 11 Gt C aus Verbrennung und Rodung bringen das Gleichgewicht durcheinander.', 'The natural fluxes are huge but almost balanced. The 11 Gt C from burning and clearing upset the balance.')
            : tx('Ohne Menschen gleichen sich Aufnahme und Abgabe fast aus: Der CO₂-Gehalt der Luft blieb Jahrtausende nahezu gleich.', 'Without humans, uptake and release almost balance: the CO₂ content of the air stayed nearly constant for millennia.'),
          bx,
          y,
          bwid,
          fs,
          { color: t.muted },
        );
    }

    /* -------------------------------------------------------------- */
    /* CO₂ und Klima                                                  */
    /* -------------------------------------------------------------- */

    function drawFuture(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const fs = 12;
      const { lab: st, card } = split(W, H, 0.62, 0.56);
      drawCard(g, st, t, t.series[0]!);
      drawCard(g, card, t, t.series[0]!);
      const cur = sc();
      const ys = yearState();
      const j = ys.year;
      const gx = st.x + 38;
      const gw = st.w - 38 - 20;
      const gap = 2 * fs + (narrow ? 8 : 12);
      const gh = (st.h - 2 * gap - 26 - 38) / 3;
      const charts: { key: 'emission' | 'ppm' | 'dT'; label: string; range: [number, number]; ticks: number[]; dec: number }[] = [
        { key: 'emission', label: tx('Emissionen in Gt C pro Jahr', 'emissions in Gt C per year'), range: [-2, 28], ticks: [0, 10, 20], dec: 0 },
        { key: 'ppm', label: tx('CO₂ in der Luft in ppm', 'CO₂ in the air in ppm'), range: [250, 720], ticks: [300, 400, 500, 600, 700], dec: 0 },
        { key: 'dT', label: tx('Erwärmung in °C seit 1850', 'warming in °C since 1850'), range: [0, 4], ticks: [0, 1, 2, 3, 4], dec: 0 },
      ];
      charts.forEach((c, k) => {
        const y0 = st.y + 26 + k * (gh + gap);
        const last = k === 2;
        const A = axes(gx, y0, gw, gh, [1850, 2100], c.range, last ? (narrow ? [1850, 1900, 1950, 2000, 2050] : [1850, 1900, 1950, 2000, 2050, 2100]) : [], c.ticks, last ? tx('Jahr', 'year') : '', c.label, fs, (v) => String(v), (v) => num(v, c.dec));
        g.save();
        g.beginPath();
        g.rect(A.x0, A.y0 - 2, A.w, A.h + 4);
        g.clip();
        if (c.key === 'emission') {
          g.strokeStyle = t.axis;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(A.x0, A.Y(0));
          g.lineTo(A.x0 + A.w, A.Y(0));
          g.stroke();
        }
        for (const s of SCENARIOS) {
          const data = RUNS[s];
          const mine = s === cur;
          g.beginPath();
          data.forEach((d, i) => {
            const xx = A.X(d.year);
            const yy = A.Y(d[c.key]);
            if (i === 0) g.moveTo(xx, yy);
            else g.lineTo(xx, yy);
          });
          g.strokeStyle = mine ? withAlpha(t.series[0]!, 0.35) : withAlpha(t.muted, 0.35);
          g.lineWidth = mine ? 2 : 1;
          g.stroke();
        }
        g.beginPath();
        RUNS[cur].forEach((d, i) => {
          if (d.year > j) return;
          const xx = A.X(d.year);
          const yy = A.Y(d[c.key]);
          if (i === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        });
        g.strokeStyle = k === 2 ? t.series[3]! : t.series[0]!;
        g.lineWidth = 2.6;
        g.stroke();
        g.restore();
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.4);
        g.setLineDash([4, 4]);
        g.beginPath();
        g.moveTo(A.X(j), A.y0);
        g.lineTo(A.X(j), A.y0 + A.h);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = k === 2 ? t.series[3]! : t.series[0]!;
        g.beginPath();
        g.arc(A.X(j), A.Y(Math.max(c.range[0], Math.min(c.range[1], ys[c.key]))), 4.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
        // heute
        if (k === 0) text(tx('heute', 'today'), A.X(2025), A.y0 + 10, { size: fs, weight: 600, color: t.muted, align: 'center' });
      });
      // Text
      // Bild zur Emission: je 5 Gt C pro Jahr ein Kraftwerk, eingesparte Emissionen als Windräder
      const pic: Rect = { x: card.x + 8, y: card.y + 8, w: card.w - 16, h: narrow ? 72 : Math.round(card.h * 0.3) };
      g.save();
      roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
      g.clip();
      scene('atm', { x: pic.x, y: pic.y - pic.h * 0.5, w: pic.w, h: pic.h * 1.5 }, '#8fbbe8');
      g.fillStyle = t.dark ? '#2c4a2a' : '#7ea85f';
      g.fillRect(pic.x, pic.y + pic.h * 0.86, pic.w, pic.h * 0.14);
      const plants = Math.max(0, Math.round(ys.emission / 5));
      const saved = j > 2025 ? Math.max(0, Math.min(5, Math.round((11 - ys.emission) / 2.2))) : 0;
      const werk = image('werk');
      const rad = image('windrad');
      const slots = plants * 1.5 + saved * 0.6;
      const ph = Math.min(pic.h * 0.72, (pic.w - 16) / Math.max(1.5, slots));
      let px = pic.x + (pic.w - slots * ph) / 2;
      const ground = pic.y + pic.h * 0.94;
      for (let i = 0; i < plants; i++) {
        if (werk) g.drawImage(werk, px, ground - ph, ph * 1.5, ph);
        else {
          g.fillStyle = '#6f7884';
          g.fillRect(px + ph * 0.3, ground - ph * 0.5, ph * 0.75, ph * 0.5);
          g.fillRect(px + ph * 1.1, ground - ph * 0.95, ph * 0.12, ph * 0.95);
        }
        px += ph * 1.5;
      }
      for (let i = 0; i < saved; i++) {
        if (rad) g.drawImage(rad, px, ground - ph * 0.9, ph * 0.6, ph * 0.9);
        else {
          g.fillStyle = '#eef2f6';
          g.fillRect(px + ph * 0.28, ground - ph * 0.6, ph * 0.04, ph * 0.6);
        }
        px += ph * 0.6;
      }
      g.restore();
      const bx = card.x + 14;
      const bw = card.w - 28;
      let y = pic.y + pic.h + 14;
      if (plants > 0) {
        text(tx('1 Kraftwerk = 5 Gt C pro Jahr', '1 power plant = 5 Gt C per year'), bx + bw / 2, y, { size: 12, weight: 600, color: t.muted, align: 'center' });
        y += 10;
      }
      y += narrow ? 12 : 16;
      y = para(`${j}: ${SC_LABEL[cur][lang()]}`, bx, y, bw, narrow ? 13.5 : 15, { weight: 700, color: t.series[0] });
      const rows: [string, string][] = [
        [tx('Emission', 'emission'), `${num(ys.emission, 1)} Gt C/${tx('Jahr', 'year')}`],
        [tx('Summe seit 1850', 'total since 1850'), `${num(ys.cumulative, 0)} Gt C`],
        ['CO₂', `${num(ys.ppm, 0)} ppm`],
        [tx('Erwärmung', 'warming'), `+${num(ys.dT, 1)} °C`],
      ];
      const fs2 = narrow ? 12 : 13;
      for (const [a, b] of rows) {
        text(a, bx, y, { size: fs2, weight: 500, color: t.muted });
        text(b, bx + bw, y, { size: fs2, weight: 700, align: 'right' });
        y += fs2 * 1.45;
      }
      y += 4;
      y = para(j > 2025 ? SC_TEXT[cur][lang()] : tx('Bis heute: gemessene Entwicklung (Richtwerte). Wähle ein späteres Jahr, um die Szenarien zu vergleichen.', 'Up to today: measured development (approximate). Choose a later year to compare the scenarios.'), bx, y, bw, narrow ? 11.5 : 12.5);
      if (!narrow) para(tx('Die Erwärmung folgt den aufsummierten Emissionen: Sie steigt, solange netto CO₂ dazukommt.', 'Warming follows the cumulative emissions: it rises as long as net CO₂ is added.'), bx, y + 4, bw, fs, { color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Meer                                                           */
    /* -------------------------------------------------------------- */

    /** CO₂-Molekül im Teilchenstil A (Kugeln aus dem Kern, CPK-Farben über das Theme) */
    function co2Mol(x: number, y: number, s: number): void {
      const g = surface.g;
      const colors = readAtomColors(surface.canvas);
      const base = { colors, theme: th(), label: false, shadow: false } as const;
      drawAtom(g, { ...base, symbol: 'O', x: x - s * 1.6, y, scale: 1, radius: s * 0.9 });
      drawAtom(g, { ...base, symbol: 'O', x: x + s * 1.6, y, scale: 1, radius: s * 0.9 });
      drawAtom(g, { ...base, symbol: 'C', x, y, scale: 1, radius: s });
    }

    function drawOcean(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const ppm = Math.max(PPM_PRE, p.co2);
      const pH = oceanPH(ppm);
      const carb = carbonateRel(ppm);
      const { lab: st, card } = split(W, H, 0.58, 0.5);
      const sea = st.y + st.h * 0.36;
      const bottom = st.y + st.h;
      g.save();
      roundRect(g, st.x, st.y, st.w, st.h, 12);
      g.clip();
      // Luft, Wasser und Meeresboden
      scene('atm', { x: st.x, y: st.y, w: st.w, h: sea - st.y }, '#8fbbe8');
      const floorY = sea + (bottom - sea) * 0.3;
      scene('tiefsee', { x: st.x, y: floorY, w: st.w, h: bottom - floorY }, '#0b2f49');
      const water = g.createLinearGradient(0, sea, 0, bottom);
      const near = t.dark ? '#2f7f9d' : '#6cc0d8';
      const deep = t.dark ? '#17506c' : '#3390b3';
      water.addColorStop(0, near);
      water.addColorStop(0.3, deep);
      water.addColorStop(0.6, withAlpha(deep, 0.55));
      water.addColorStop(1, withAlpha(deep, 0.3));
      g.fillStyle = water;
      g.fillRect(st.x, sea, st.w, bottom - sea);
      // Wasseroberfläche mit kleinen Wellen
      g.beginPath();
      for (let x = st.x; x <= st.x + st.w; x += 4) {
        const yy = sea + Math.sin((x - st.x) / 13) * 2;
        if (x === st.x) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.strokeStyle = withAlpha('#ffffff', 0.8);
      g.lineWidth = 2.5;
      g.stroke();
      // CO₂-Teilchen auf einem lockeren Raster, damit sie sich nicht überdecken
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const s = narrow ? 5 : 6.5;
      const cols = narrow ? 6 : 7;
      const spread = (n: number, y0: number, y1: number): void => {
        const rows = 4;
        const cw = (st.w - 24) / cols;
        const rh = (y1 - y0) / rows;
        const cells = Array.from({ length: cols * rows }, (_, i) => i).map((i) => ({ i, k: rnd(), dx: rnd() - 0.5, dy: rnd() - 0.5 }));
        cells.sort((a, b) => a.k - b.k);
        for (const c of cells.slice(0, n)) co2Mol(st.x + 12 + ((c.i % cols) + 0.5) * cw + c.dx * Math.max(0, cw - s * 6), y0 + (Math.floor(c.i / cols) + 0.5) * rh + c.dy * Math.max(0, rh - s * 2.4), s);
      };
      spread(Math.min(cols * 4, Math.round(ppm / 40)), st.y + 38, sea - 6);
      spread(Math.min(cols * 4, Math.round((ppm / 40) * 0.8)), sea + 36, sea + 36 + (bottom - sea - 36) * (narrow ? 0.34 : 0.48));
      pill(tx('Luft', 'air'), st.x + 12, st.y + 22, { size: 13, align: 'left' });
      pill(tx('Meer', 'sea'), st.x + 12, sea + 22, { size: 13, align: 'left' });
      // Muschel
      const mx = st.x + st.w * 0.5;
      const r = narrow ? 34 : 56;
      const my = bottom - 34 - r * 0.35;
      const shellImg = image('muschel');
      g.globalAlpha = 0.35 + 0.65 * carb;
      if (shellImg) {
        // Foto der Muschelschale; das Verblassen bei Säure bleibt über die Deckkraft
        drawImageFit(g, shellImg, { x: mx - r * 1.5, y: my + r * 0.3 - r * 2.2, w: r * 3, h: r * 2.2 });
      } else {
        g.beginPath();
        g.moveTo(mx - r, my + r * 0.3);
        g.quadraticCurveTo(mx, my - r * 1.4, mx + r, my + r * 0.3);
        g.closePath();
        g.fillStyle = '#e9e2d6';
        g.fill();
        g.strokeStyle = '#8d8375';
        g.lineWidth = 1.5 + 2 * carb;
        g.stroke();
        for (let k = -2; k <= 2; k++) {
          g.beginPath();
          g.moveTo(mx, my + r * 0.25);
          g.lineTo(mx + k * r * 0.42, my - r * 0.6 + Math.abs(k) * r * 0.25);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      pill(tx('Kalkschale', 'lime shell'), mx, bottom - 20, { size: 13 });
      g.restore();
      drawCard(g, card, t, t.series[0]!);
      // Gleichungen
      const bx = card.x + 14;
      const bw = card.w - 28;
      let y = card.y + (narrow ? 24 : 30);
      const fs = narrow ? 12 : 12.5;
      const eq = ['CO₂(g) ⇌ CO₂(aq)', 'CO₂(aq) + H₂O(l) ⇌ H₂CO₃(aq)', 'H₂CO₃(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + H₃O⁺(aq)', 'CO₃²⁻(aq) + H₃O⁺(aq) → HCO₃⁻(aq) + H₂O(l)'];
      eq.forEach((e, i) => {
        text(e, bx, y, { size: fitSize(e, fs, 600, bw), weight: 600, color: i === 3 ? t.series[3] : t.text });
        y += fs * (narrow ? 1.5 : 1.8);
      });
      y += narrow ? 8 : 16;
      // pH-Skala
      const pw = bw;
      const lo = 7.6;
      const hi = 8.3;
      const X = (v: number) => bx + ((v - lo) / (hi - lo)) * pw;
      g.save();
      const grad = g.createLinearGradient(bx, 0, bx + pw, 0);
      grad.addColorStop(0, t.series[3]!);
      grad.addColorStop(0.5, t.series[2]!);
      grad.addColorStop(1, t.series[0]!);
      g.fillStyle = grad;
      g.fillRect(bx, y, pw, 12);
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(X(pH), y - 2);
      g.lineTo(X(pH) - 6, y - 11);
      g.lineTo(X(pH) + 6, y - 11);
      g.closePath();
      g.fill();
      g.restore();
      for (const v of [7.6, 7.8, 8.0, 8.2]) text(num(v, 1), X(v), y + 26, { size: 12, weight: 500, color: t.muted, align: v === 7.6 ? 'left' : 'center' });
      y += narrow ? 48 : 58;
      const fac = 10 ** (8.18 - pH);
      const rows: [string, string][] = [
        [tx('pH-Wert', 'pH'), num(pH, 2)],
        [tx('H₃O⁺ gegenüber 1850', 'H₃O⁺ vs. 1850'), `× ${num(fac, 2)}`],
        [tx('Carbonat-Ionen', 'carbonate ions'), `${num(carb * 100, 0)} %`],
      ];
      for (const [a, b] of rows) {
        text(a, bx, y, { size: fs, weight: 500, color: t.muted });
        text(b, bx + bw, y, { size: fs, weight: 700, align: 'right' });
        y += fs * 1.5;
      }
      y += 4;
      const yearTxt = ppm <= 290 ? tx('So war es vor der Industrialisierung.', 'This is what it was like before industrialisation.') : ppm <= 430 ? tx(`${ppm >= 400 ? 'Etwa heute: ' : ''}Der pH-Wert ist um ${num(8.18 - pH, 2)} gesunken – ${num((fac - 1) * 100, 0)} % mehr Oxonium-Ionen.`, `${ppm >= 400 ? 'About today: ' : ''}the pH has fallen by ${num(8.18 - pH, 2)} – ${num((fac - 1) * 100, 0)} % more oxonium ions.`) : tx('Mit weniger Carbonat-Ionen können Muscheln, Schnecken und Korallen schwerer Kalk bilden.', 'With fewer carbonate ions, mussels, snails and corals find it harder to build lime.');
      para(yearTxt, bx, y, bw, narrow ? 12 : 13, { color: t.muted });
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
      if (m === 'zukunft') {
        const s = yearState();
        ctx.readout('ppm', `${num(s.ppm, 0)} ppm`);
        ctx.readout('dT', `+${num(s.dT, 1)} °C`);
        ctx.readout('ph', num(s.pH, 2));
      } else if (m === 'ozean') {
        ctx.readout('ppm', `${num(p.co2, 0)} ppm`);
        ctx.readout('dT', null);
        ctx.readout('ph', num(oceanPH(Math.max(PPM_PRE, p.co2)), 2));
      } else {
        ctx.readout('ppm', null);
        ctx.readout('dT', null);
        ctx.readout('ph', null);
      }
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'kreislauf' ? 'canvasCycle' : m === 'zukunft' ? 'canvasFuture' : m === 'ozean' ? 'canvasOcean' : 'canvasQuiz'));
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
        if (m === 'zukunft') return drawFuture(W, H);
        if (m === 'ozean') return drawOcean(W, H);
        drawCycle(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
