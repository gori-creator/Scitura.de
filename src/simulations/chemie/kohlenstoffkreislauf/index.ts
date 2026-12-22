import { defineSimulation, drawImageFit, roundRect, Surface, withAlpha } from '../../../sim-core';
import { drawAtom, mixColor, readAtomColors, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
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

    function arrow(x1: number, y1: number, x2: number, y2: number, w: number, color: string): void {
      const g = surface.g;
      const a = Math.atan2(y2 - y1, x2 - x1);
      const hl = 7 + w * 1.2;
      g.save();
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = w;
      g.lineCap = 'round';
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
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Kreislauf                                                      */
    /* -------------------------------------------------------------- */

    const POS: Record<Exclude<ReservoirId, 'gestein'>, [number, number]> = {
      atm: [0.5, 0.11],
      pflanzen: [0.16, 0.44],
      boden: [0.16, 0.84],
      ozean: [0.84, 0.44],
      tiefsee: [0.84, 0.84],
      fossil: [0.5, 0.66],
    };

    function drawCycle(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const dw = narrow ? W : W * 0.66;
      const dh = narrow ? H * 0.58 : H - 10;
      // drei Kästen nebeneinander müssen in die Zeichenfläche passen
      const bw = narrow ? 100 : Math.min(136, (dw - 24) / 3 - 14);
      const bh = narrow ? 46 : 54;
      const fs = narrow ? 10.5 : 12;
      // Fossile Speicher zwischen Pflanzen und Meer, damit sich nichts überdeckt (auch breit:
      // in der alten Anordnung lag der Pfeil Böden → Atmosphäre hinter Pflanzen und Kohle)
      const pos = (id: keyof typeof POS): [number, number] => ({ ...POS, pflanzen: [0, 0.47], ozean: [1, 0.47], fossil: [0.5, 0.47], boden: [0, 0.88], tiefsee: [1, 0.88] } as typeof POS)[id];
      const at = (id: keyof typeof POS): [number, number] => [16 + bw / 2 + pos(id)[0] * (dw - 32 - bw), 8 + bh / 2 + pos(id)[1] * (dh - 16 - bh)];
      const sel = p.rv as ReservoirId;
      const nat = t.series[2]!;
      const hum = t.series[3]!;
      // Pfeile
      const edge = (a: [number, number], b: [number, number]): [number, number, number, number] => {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const k = (q: number, r: number) => Math.min(Math.abs(bw / 2 / (q || 1e-9)), Math.abs(bh / 2 / (r || 1e-9)));
        const ka = k(dx, dy) + 0.02;
        return [a[0] + dx * ka, a[1] + dy * ka, b[0] - dx * ka, b[1] - dy * ka];
      };
      const pairs = new Map<string, number>();
      // Flusszahl an eine freie Stelle des Pfeils: nicht in einem Kasten, nicht auf einer anderen Zahl
      const placed: [number, number][] = [];
      const free = (x: number, y: number) =>
        (Object.keys(POS) as (keyof typeof POS)[]).every((id) => {
          const [cx, cy] = at(id);
          return Math.abs(x - cx) > bw / 2 + fs * 1.2 || Math.abs(y - cy) > bh / 2 + fs * 0.8;
        }) && placed.every(([px, py]) => Math.abs(x - px) > fs * 2.4 || Math.abs(y - py) > fs * 1.5);
      for (const f of FLUXES) {
        if (f.human && !p.mh) continue;
        if (f.from === 'gestein' || f.to === 'gestein') continue;
        const a = at(f.from as keyof typeof POS);
        const b = at(f.to as keyof typeof POS);
        const key = [f.from, f.to].sort().join('-');
        const n = pairs.get(key) ?? 0;
        pairs.set(key, n + 1);
        const hasBack = FLUXES.some((o) => o.from === f.to && o.to === f.from && (!o.human || p.mh));
        // Normale bezogen auf die sortierte Richtung, damit Hin- und Rückpfeil auseinanderliegen
        const [ca, cb] = f.from < f.to ? [a, b] : [b, a];
        const len = Math.hypot(cb[0] - ca[0], cb[1] - ca[1]);
        const nx = -(cb[1] - ca[1]) / len;
        const ny = (cb[0] - ca[0]) / len;
        const side = f.from < f.to ? 1 : -1;
        const off = (hasBack || n > 0 ? side * 11 : 0) + (f.human && n > 0 ? side * 16 : 0);
        const [x1, y1, x2, y2] = edge(a, b);
        const w = Math.max(1.5, Math.sqrt(f.gt) * (narrow ? 0.7 : 0.85));
        const col = f.human ? hum : withAlpha(nat, 0.85);
        if (f.from === 'boden' && f.to === 'atm') {
          // Außen herum: Der Rückfluss bleibt links von den Pflanzenkästen.
          const lane = 7;
          const startX = a[0] - bw / 2 - 3;
          const endX = b[0] - bw / 2 - 4;
          g.save();
          g.strokeStyle = col;
          g.lineWidth = w;
          g.lineJoin = 'round';
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(startX, a[1]);
          g.lineTo(lane, a[1]);
          g.lineTo(lane, b[1]);
          g.lineTo(endX - 18, b[1]);
          g.stroke();
          g.restore();
          arrow(endX - 19, b[1], endX, b[1], w, col);
          const my = (at('pflanzen')[1] + a[1]) / 2;
          text(num(f.gt, 0), lane + 9, my, { size: fs, weight: 700, color: t.text, base: 'middle' });
          placed.push([lane + 16, my]);
          continue;
        }
        arrow(x1 + nx * off, y1 + ny * off, x2 + nx * off, y2 + ny * off, w, col);
        const lo = off === 0 ? 16 : off + Math.sign(off) * 12;
        const tPos = [0.5, 0.35, 0.65, 0.25, 0.75].find((q) => free(x1 + (x2 - x1) * q + nx * lo, y1 + (y2 - y1) * q + ny * lo)) ?? 0.5;
        const mx = x1 + (x2 - x1) * tPos + nx * lo;
        const my = y1 + (y2 - y1) * tPos + ny * lo;
        placed.push([mx, my]);
        g.save();
        g.fillStyle = withAlpha(t.bg, 0.85);
        g.fillRect(mx - fs * 1.1, my - fs * 0.7, fs * 2.2, fs * 1.4);
        g.restore();
        text(num(f.gt, 0), mx, my, { size: fs, weight: 700, color: f.human ? hum : t.text, align: 'center', base: 'middle' });
      }
      // Speicher
      for (const id of Object.keys(POS) as (keyof typeof POS)[]) {
        const r = reservoirById(id);
        const [cx, cy] = at(id);
        g.save();
        roundRect(g, cx - bw / 2, cy - bh / 2, bw, bh, 8);
        g.fillStyle = id === sel ? withAlpha(t.series[0]!, 0.18) : t.bg;
        g.fill();
        g.strokeStyle = id === sel ? t.series[0]! : t.axis;
        g.lineWidth = id === sel ? 2.5 : 1.2;
        g.stroke();
        g.restore();
        g.save();
        g.font = `700 ${fs + 0.5}px ${t.font}`;
        const nw = g.measureText(r.name[lang()]).width;
        g.restore();
        // Name passt nicht in den Kasten (Schrift mindestens 11 px): kürzere Fassung
        const shortName = id === 'ozean' ? tx('Meer (oben)', 'surface ocean') : id === 'fossil' ? tx('Kohle, Öl, Gas', 'coal, oil, gas') : r.name[lang()];
        const name = (nw * 11) / (fs + 0.5) > bw - 8 ? shortName : r.name[lang()];
        g.save();
        g.font = `700 ${fs + 0.5}px ${t.font}`;
        const nw2 = g.measureText(name).width;
        g.restore();
        const nfs = nw2 > bw - 8 ? ((fs + 0.5) * (bw - 8)) / nw2 : fs + 0.5;
        text(name, cx, cy - bh * 0.12, { size: nfs, weight: 700, align: 'center' });
        const now = r.pre + (p.mh ? r.delta : 0);
        const dtxt = p.mh && r.delta !== 0 ? ` (${r.delta > 0 ? '+' : '−'}${num(Math.abs(r.delta), 0)})` : '';
        const vfs = narrow && dtxt ? fs - 1.5 : fs - 0.5;
        // Wert zu breit: Einheit weglassen (steht in der Info daneben)
        let val = `${num(now, 0)} Gt C${dtxt}`;
        g.save();
        g.font = `600 ${Math.max(11, vfs)}px ${t.font}`;
        if (g.measureText(val).width > bw - 6) val = `${num(now, 0)}${dtxt}`;
        g.restore();
        text(val, cx, cy + bh * 0.3, { size: vfs, weight: 600, color: p.mh && r.delta !== 0 ? hum : t.muted, align: 'center' });
      }

      // Info
      const bx = narrow ? 16 : W * 0.68;
      const bwid = narrow ? W - 32 : W * 0.3;
      let y = narrow ? dh + 22 : 30;
      const r = reservoirById(sel);
      // Foto des Speichers: breit oben in der Spalte, schmal klein rechts neben Name und Werten
      const img = ctx.images.get(sel) as (CanvasImageSource & { width: number; height: number }) | null;
      let headW = bwid;
      let photoBottom = 0;
      if (img) {
        const pw = narrow ? Math.min(110, bwid * 0.34) : bwid;
        const ph = narrow ? pw / 1.5 : Math.min(pw / 1.5, H * 0.27);
        const px = narrow ? bx + bwid - pw : bx;
        const py = narrow ? y - 12 : y - 14;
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
      if (!narrow || y < H - 20)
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
      const fs = narrow ? 10.5 : 11.5;
      const cur = sc();
      const ys = yearState();
      const j = ys.year;
      const gx = narrow ? 46 : 54;
      const gw = narrow ? W - gx - 14 : W * 0.6 - gx;
      const total = narrow ? H * 0.64 : H - 34;
      const gap = 2 * fs + 12;
      const gh = (total - 2 * gap - 20) / 3;
      const charts: { key: 'emission' | 'ppm' | 'dT'; label: string; range: [number, number]; ticks: number[]; dec: number }[] = [
        { key: 'emission', label: tx('Emissionen in Gt C pro Jahr', 'emissions in Gt C per year'), range: [-2, 28], ticks: [0, 10, 20], dec: 0 },
        { key: 'ppm', label: tx('CO₂ in der Luft in ppm', 'CO₂ in the air in ppm'), range: [250, 720], ticks: [300, 400, 500, 600, 700], dec: 0 },
        { key: 'dT', label: tx('Erwärmung in °C seit 1850', 'warming in °C since 1850'), range: [0, 4], ticks: [0, 1, 2, 3, 4], dec: 0 },
      ];
      charts.forEach((c, k) => {
        const y0 = 18 + k * (gh + gap);
        const last = k === 2;
        const A = axes(gx, y0, gw, gh, [1850, 2100], c.range, last ? [1850, 1900, 1950, 2000, 2050, 2100] : [], c.ticks, last ? tx('Jahr', 'year') : '', c.label, fs, (v) => String(v), (v) => num(v, c.dec));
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
        if (k === 0) text(tx('heute', 'today'), A.X(2025), A.y0 + 10, { size: fs - 1, weight: 600, color: t.muted, align: 'center' });
      });
      // Text
      const bx = narrow ? 16 : W * 0.64;
      const bw = narrow ? W - 32 : W * 0.34;
      let y = narrow ? total + 44 : 34;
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
      const sw = narrow ? W : W * 0.56;
      const sh = narrow ? H * 0.5 : H - 20;
      const sea = sh * 0.36;
      // Luft und Wasser
      g.save();
      g.fillStyle = withAlpha(t.series[0]!, 0.07);
      g.fillRect(10, 10, sw - 20, sea - 10);
      g.fillStyle = withAlpha(t.series[0]!, 0.22);
      g.fillRect(10, sea, sw - 20, sh - sea);
      g.restore();
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const nAir = Math.round(ppm / 40);
      for (let i = 0; i < 26; i++) {
        const x = 24 + rnd() * (sw - 48);
        const y = 22 + rnd() * (sea - 36);
        if (i < nAir) co2Mol(x, y, narrow ? 3.2 : 4);
      }
      const nWater = Math.round((ppm / 40) * 0.8);
      for (let i = 0; i < 22; i++) {
        const x = 24 + rnd() * (sw - 48);
        const y = sea + 14 + rnd() * (sh - sea) * 0.35;
        if (i < nWater) co2Mol(x, y, narrow ? 2.8 : 3.4);
      }
      text(tx('Luft', 'air'), 18, 26, { size: 12, weight: 700, color: t.muted });
      text(tx('Meer', 'sea'), 18, sea + 18, { size: 12, weight: 700, color: t.muted });
      // Muschel
      const mx = sw * 0.5;
      const my = sh - (narrow ? 34 : 50);
      const r = narrow ? 30 : 44;
      const shellImg = ctx.images.get('muschel') as (CanvasImageSource & { width: number; height: number }) | null;
      if (shellImg) {
        // Foto der Muschelschale; das Verblassen bei Säure bleibt über die Deckkraft
        g.save();
        g.globalAlpha = 0.35 + 0.65 * carb;
        drawImageFit(g, shellImg, { x: mx - r * 1.5, y: my + r * 0.3 - r * 2.2, w: r * 3, h: r * 2.2 });
        g.restore();
      } else {
        g.save();
        g.globalAlpha = 0.35 + 0.65 * carb;
        g.beginPath();
        g.moveTo(mx - r, my + r * 0.3);
        g.quadraticCurveTo(mx, my - r * 1.4, mx + r, my + r * 0.3);
        g.closePath();
        g.fillStyle = mixColor(t.series[3]!, t.bg, 0.78);
        g.fill();
        g.strokeStyle = mixColor(t.series[3]!, t.text, 0.45);
        g.lineWidth = 1.5 + 2 * carb;
        g.stroke();
        for (let k = -2; k <= 2; k++) {
          g.beginPath();
          g.moveTo(mx, my + r * 0.25);
          g.lineTo(mx + k * r * 0.42, my - r * 0.6 + Math.abs(k) * r * 0.25);
          g.stroke();
        }
        g.restore();
      }
      text(tx('Kalkschale', 'lime shell'), mx, my + r * 0.3 + 16, { size: 11.5, weight: 600, align: 'center' });
      // Gleichungen
      const bx = narrow ? 16 : W * 0.6;
      const bw = narrow ? W - 32 : W * 0.38;
      let y = narrow ? sh + 20 : 30;
      const fs = narrow ? 11.5 : 13;
      const eq = ['CO₂(g) ⇌ CO₂(aq)', 'CO₂(aq) + H₂O(l) ⇌ H₂CO₃(aq)', 'H₂CO₃(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + H₃O⁺(aq)', 'CO₃²⁻(aq) + H₃O⁺(aq) → HCO₃⁻(aq) + H₂O(l)'];
      eq.forEach((e, i) => {
        text(e, bx, y, { size: fs, weight: 600, color: i === 3 ? t.series[3] : t.text });
        y += fs * 1.5;
      });
      y += 6;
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
      for (const v of [7.6, 7.8, 8.0, 8.2]) text(num(v, 1), X(v), y + 26, { size: 10.5, weight: 500, color: t.muted, align: 'center' });
      y += 46;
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
      para(yearTxt, bx, y, bw, narrow ? 11.5 : 12.5, { color: t.muted });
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
