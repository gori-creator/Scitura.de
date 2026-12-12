import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import {
  checkTask,
  crossover,
  deltaG,
  equilibrium,
  fractionAfter,
  kp,
  makeTask,
  nh3Fraction,
  optimumTemperature,
  passConversion,
  rateConstant,
  rng,
  totalConversion,
  totalConversionLimit,
  type HbTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'lage' | 'kompromiss' | 'anlage' | 'ueben';

/** Theme-Reihen für N₂, H₂, NH₃, Inertgas. */
const GAS_SERIES = [0, 5, 2, 4] as const;
/** Druckkurven, die im Lage-Diagramm immer gezeigt werden. */
const PRESSURES = [50, 100, 200, 300, 400];
/** Restgas, das je Durchgang abgelassen wird (Inertgase), Standardwert in %. */
const PASSES_SHOWN = 12;

/**
 * Haber-Bosch-Verfahren: Lage des Ammoniakgleichgewichts über Temperatur und
 * Druck (mit Teilchenbild), Kompromiss zwischen Lage und Geschwindigkeit,
 * Anlage mit Kreislauf, Aufgaben.
 */
export default defineSimulation({
  id: 'haber-bosch',
  animated: true,
  animatedIf: (v) => v.mode === 'anlage',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lage', label: L('Lage des Gleichgewichts', 'Position of equilibrium') },
        { value: 'kompromiss', label: L('Lage gegen Geschwindigkeit', 'Position versus rate') },
        { value: 'anlage', label: L('Anlage und Kreislauf', 'Plant and recycle loop') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lage',
    },
    { key: 'tc', type: 'number', label: L('Temperatur', 'Temperature'), min: 200, max: 700, step: 25, default: 450, unit: '°C', visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'kompromiss' },
    { key: 'pb', type: 'number', label: L('Druck', 'Pressure'), min: 50, max: 400, step: 25, default: 200, unit: 'bar', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'ra', type: 'number', label: L('Verhältnis H₂ : N₂', 'Ratio H₂ : N₂'), min: 1, max: 5, step: 0.5, default: 3, visibleIf: (v) => v.mode === 'lage' },
    { key: 'ig', type: 'number', label: L('Inertgas im Zulauf (Ar, CH₄)', 'Inert gas in the feed (Ar, CH₄)'), min: 0, max: 20, step: 2, default: 0, unit: '%', visibleIf: (v) => v.mode === 'lage' },
    { key: 'vt', type: 'number', label: L('Verweilzeit im Reaktor (Modell)', 'Residence time in the reactor (model)'), min: 5, max: 120, step: 5, default: 30, unit: 's', visibleIf: (v) => v.mode === 'kompromiss' || v.mode === 'anlage' },
    { key: 'cat', type: 'boolean', label: L('Eisenkatalysator', 'Iron catalyst'), default: true, visibleIf: (v) => v.mode === 'kompromiss' },
    { key: 'pg', type: 'number', label: L('Abgelassenes Restgas je Durchgang', 'Purged gas per pass'), min: 0, max: 10, step: 1, default: 2, unit: '%', visibleIf: (v) => v.mode === 'anlage' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lage'
      ? L(
          'Niedrige Temperatur und hoher Druck verschieben das Gleichgewicht zum Ammoniak. Vergleiche die Druckkurven und das Teilchenbild.',
          'Low temperature and high pressure shift the equilibrium towards ammonia. Compare the pressure curves and the particle view.',
        )
      : v.mode === 'kompromiss'
        ? L(
            'Gestrichelt: was im Gleichgewicht möglich wäre. Durchgezogen: was nach der Verweilzeit wirklich entsteht. Kalt ist die Lage gut, aber die Reaktion zu langsam.',
            'Dashed: what equilibrium would allow. Solid: what actually forms within the residence time. When cold the position is good but the reaction is too slow.',
          )
        : v.mode === 'anlage'
          ? L(
              'Je Durchgang reagiert nur ein Teil. Ammoniak wird verflüssigt und abgetrennt, das Restgas läuft zurück in den Reaktor.',
              'Only part reacts per pass. Ammonia is liquefied and removed, the remaining gas runs back into the reactor.',
            )
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 'x', label: L('NH₃ im Gas', 'NH₃ in the gas') },
    { key: 'k', label: L('K_p', 'K_p') },
    { key: 'opt', label: L('Beste Temperatur', 'Best temperature') },
    { key: 'tot', label: L('Gesamtumsatz N₂', 'Total N₂ conversion') },
  ],
  presets: [
    { id: 'start', label: L('Technische Bedingungen: 450 °C, 200 bar', 'Industrial conditions: 450 °C, 200 bar'), values: { mode: 'lage', tc: 450, pb: 200, ra: 3, ig: 0 } },
    { id: 'cold', label: L('Kalt: viel Ammoniak im Gleichgewicht', 'Cold: lots of ammonia at equilibrium'), values: { mode: 'lage', tc: 250, pb: 200, ra: 3, ig: 0 } },
    { id: 'lowp', label: L('Niedriger Druck', 'Low pressure'), values: { mode: 'lage', tc: 450, pb: 50, ra: 3, ig: 0 } },
    { id: 'inert', label: L('Inertgas verdünnt', 'Inert gas dilutes'), values: { mode: 'lage', tc: 450, pb: 200, ra: 3, ig: 10 } },
    { id: 'optimum', label: L('Kompromiss: beste Temperatur', 'Compromise: best temperature'), values: { mode: 'kompromiss', pb: 200, vt: 30, cat: true } },
    { id: 'nocat', label: L('Ohne Katalysator', 'Without catalyst'), values: { mode: 'kompromiss', pb: 200, vt: 30, cat: false } },
    { id: 'plant', label: L('Anlage mit Kreislauf', 'Plant with recycle loop'), values: { mode: 'anlage', tc: 450, pb: 200, vt: 30, pg: 2 } },
    { id: 'purge', label: L('Viel Restgas ablassen', 'Purge a lot of gas'), values: { mode: 'anlage', tc: 450, pb: 200, vt: 30, pg: 10 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Haber-Bosch-Verfahren',
      canvasEq: 'Ammoniakanteil im Gleichgewicht über der Temperatur für mehrere Drücke; daneben die Zusammensetzung als Balken und als Teilchenbild',
      canvasRate: 'Ammoniakanteil im Gleichgewicht und nach der Verweilzeit über der Temperatur; das Maximum markiert die beste Temperatur',
      canvasPlant: 'Schema einer Ammoniakanlage mit Verdichter, Reaktor, Kühler, Abscheider und Rückführung; darunter der Gesamtumsatz über der Zahl der Durchgänge',
      canvasQuiz: 'Übungsaufgabe zum Haber-Bosch-Verfahren',
    },
    en: {
      canvas: 'Haber–Bosch process',
      canvasEq: 'Ammonia fraction at equilibrium against temperature for several pressures; beside it the composition as a bar and as a particle view',
      canvasRate: 'Ammonia fraction at equilibrium and after the residence time against temperature; the maximum marks the best temperature',
      canvasPlant: 'Diagram of an ammonia plant with compressor, reactor, cooler, separator and recycle; below it the total conversion against the number of passes',
      canvasQuiz: 'Practice task on the Haber–Bosch process',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const num = (x: number, d = 2) => ctx.fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const gasColor = (i: number) => th().series[GAS_SERIES[i]!]!;
    const T = () => p.tc + 273.15;

    function sig(x: number, digits = 3): string {
      if (!Number.isFinite(x)) return '∞';
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a >= 1e-3 && a < 1e5) {
        const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
        return num(x, Math.min(d, 6));
      }
      const e = Math.floor(Math.log10(a));
      const m = x / 10 ** e;
      const sup = String(e)
        .split('')
        .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
        .join('');
      return `${num(m, digits - 1)} · 10${sup}`;
    }

    /* -------------------------------------------------------------- */
    /* Zustand und Aufteilung                                         */
    /* -------------------------------------------------------------- */

    let task: HbTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    /** Laufzeit der Anlage (Animation der Gasströme). */
    let flow = 0;

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect | null } {
      const wide = wideOf(w, h);
      const m = mode();
      if (m === 'lage' || m === 'kompromiss') {
        if (wide) {
          const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
          return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: w - cw, y: 0, w: cw, h }, c: null };
        }
        const h1 = Math.round(h * 0.44);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h - h1 }, c: null };
      }
      if (m === 'anlage') {
        if (wide) {
          const h1 = Math.round(h * 0.58);
          const lw = Math.round(w * 0.5);
          return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w: lw, h: h - h1 }, c: { x: lw, y: h1, w: w - lw, h: h - h1 } };
        }
        const h1 = Math.round(h * 0.36);
        const h2 = Math.round(h * 0.26);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      return { a: { x: 0, y: 0, w: 1, h: 1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: null };
    }

    const PAD = { left: 54, right: 14, top: 30, bottom: 30 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [200, 700],
      y: [0, 100],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'lage' || mode() === 'kompromiss' ? layout(w, h).a : mode() === 'anlage' ? layout(w, h).b : hidden),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      // Zahl und Einheit („36,4 %“, „450 °C“) nicht trennen
      const glued = t.replace(/(\d) (%|°C|bar|s|kJ)(?=[\s,.;:)]|$)/g, '$1\u00a0$2');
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
        x,
        maxW,
        bottom,
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        room: (px: number) => y + px <= bottom,
        line(t: string, color = th().text, weight = 500, size = 12): boolean {
          if (y + size > bottom) return false;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          // Passt der Absatz nicht ganz, Sätze von hinten weglassen statt mitten im Satz abzubrechen
          const rows = (s: string) => {
            let n = 0;
            let line = '';
            for (const word of s.replace(/(\d) (%|°C|bar|s|kJ)(?=[\s,.;:)]|$)/g, '$1\u00a0$2').split(' ')) {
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
          // erst enger setzen, dann Sätze weglassen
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
        done() {
          g.restore();
        },
      };
    }

    /** y-Beschriftung oben links, wenn die y-Achse (bei x = 0) außerhalb liegt. */
    function yLabel(text: string): void {
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `600 11px ${th().font}`;
      g.fillStyle = th().muted;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(text, r.x + 34, r.y + 4);
      g.restore();
    }

    function legendRight(lines: { text: string; color: string }[], top = 20): void {
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${th().font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      lines.forEach((l, k) => {
        g.fillStyle = l.color;
        g.fillText(l.text, r.x + r.w - 4, r.y + top + k * 14);
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Teilchen: N₂, H₂, NH₃, Ar                                      */
    /* -------------------------------------------------------------- */

    function drawMolecule(kind: number, x: number, y: number, s: number, angle: number): void {
      const g = surface.g;
      const t = th();
      const atom = (ax: number, ay: number, r: number, col: string) => {
        g.beginPath();
        g.arc(ax, ay, r, 0, Math.PI * 2);
        g.fillStyle = col;
        g.fill();
        g.strokeStyle = withAlpha(t.bg, 0.9);
        g.lineWidth = 1;
        g.stroke();
      };
      const cs = Math.cos(angle);
      const sn = Math.sin(angle);
      if (kind === 0) {
        atom(x - cs * s * 0.55, y - sn * s * 0.55, s * 0.7, gasColor(0));
        atom(x + cs * s * 0.55, y + sn * s * 0.55, s * 0.7, gasColor(0));
      } else if (kind === 1) {
        atom(x - cs * s * 0.35, y - sn * s * 0.35, s * 0.45, gasColor(1));
        atom(x + cs * s * 0.35, y + sn * s * 0.35, s * 0.45, gasColor(1));
      } else if (kind === 2) {
        for (let k = 0; k < 3; k++) {
          const a = angle + (k * 2 * Math.PI) / 3;
          atom(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.38, gasColor(1));
        }
        atom(x, y, s * 0.62, gasColor(2));
      } else {
        atom(x, y, s * 0.6, gasColor(3));
      }
    }

    /** Teilchenbild: 40 Teilchen im Verhältnis der Stoffmengenanteile. */
    function drawParticleBox(box: Rect, x: readonly number[]): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fill();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1.5;
      g.stroke();
      const N = 40;
      // Anzahlen nach größtem Rest
      const raw = x.map((v) => v * N);
      const counts = raw.map(Math.floor);
      let rest = N - counts.reduce((a, b) => a + b, 0);
      raw
        .map((v, i) => ({ i, f: v - Math.floor(v) }))
        .sort((a, b) => b.f - a.f)
        .forEach(({ i }) => {
          if (rest > 0) {
            counts[i]! += 1;
            rest -= 1;
          }
        });
      const cols = Math.ceil(Math.sqrt((N * box.w) / box.h));
      const rows = Math.ceil(N / cols);
      const cw = box.w / cols;
      const ch = box.h / rows;
      const s = Math.max(3, Math.min(cw, ch) * 0.26);
      const r = rng(7);
      const slots = Array.from({ length: N }, (_, k) => k).sort(() => r() - 0.5);
      let k = 0;
      counts.forEach((cnt, kind) => {
        for (let j = 0; j < cnt; j++, k++) {
          const slot = slots[k]!;
          const cx = box.x + ((slot % cols) + 0.5) * cw + (r() - 0.5) * cw * 0.3;
          const cy = box.y + (Math.floor(slot / cols) + 0.5) * ch + (r() - 0.5) * ch * 0.3;
          drawMolecule(kind, cx, cy, s, r() * Math.PI);
        }
      });
      g.restore();
      return void counts;
    }

    /* -------------------------------------------------------------- */
    /* Lage                                                           */
    /* -------------------------------------------------------------- */

    function setupLagePlot(): void {
      plot.setAxes({ x: { label: 'ϑ in °C', minStep: 50 }, y: { minStep: 10, format: (v) => num(v, 0) } });
      plot.setRangePadded([150, 700], [0, 100], PAD);
    }

    function drawLagePlot(): void {
      const t = th();
      plot.begin();
      plot.grid();
      for (const pr of PRESSURES) {
        const pts: [number, number][] = [];
        for (let c = 200; c <= 700; c += 5) pts.push([c, 100 * nh3Fraction(c + 273.15, pr, p.ra, p.ig / 100)]);
        const on = Math.abs(pr - p.pb) < 1e-9;
        plot.polyline(pts, { color: withAlpha(t.series[0]!, on ? 1 : 0.3), width: on ? 3 : 1.4 });
        const last = pts.find((q) => q[0] >= 330)!;
        if (plot.rect.w < 420 && !on && pr !== 50 && pr !== 400) continue;
        plot.text(last[0], last[1], `${pr} bar`, { color: withAlpha(t.series[0]!, on ? 1 : 0.6), size: 10, weight: '600', align: 'left', baseline: 'bottom', offset: [6, -3] });
      }
      if (!PRESSURES.includes(p.pb)) {
        const pts: [number, number][] = [];
        for (let c = 200; c <= 700; c += 5) pts.push([c, 100 * nh3Fraction(c + 273.15, p.pb, p.ra, p.ig / 100)]);
        plot.polyline(pts, { color: t.series[0], width: 3 });
      }
      const xNow = 100 * nh3Fraction(T(), p.pb, p.ra, p.ig / 100);
      plot.vline(p.tc, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plot.point(p.tc, xNow, { color: t.series[4], radius: 6 });
      plot.axes();
      plot.end();
      yLabel(tx('NH₃ im Gas in %', 'NH₃ in the gas in %'));
      legendRight([
        { text: tx(`kräftig: ${num(p.pb, 0)} bar`, `bold: ${num(p.pb, 0)} bar`), color: t.series[0]! },
        { text: tx('● jetzt', '● now'), color: t.series[4]! },
      ]);
    }

    function drawLageCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[2]!);
      const eq = equilibrium(T(), p.pb, p.ra, p.ig / 100);
      w.line('N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)', t.text, 700, 12);
      w.line(tx('ΔH = −91,8 kJ/mol (exotherm), 4 → 2 Gasteilchen', 'ΔH = −91.8 kJ/mol (exothermic), 4 → 2 gas particles'), t.muted, 600, 11);
      w.line(`ϑ = ${num(p.tc, 0)} °C · p = ${num(p.pb, 0)} bar · K_p = ${sig(kp(T()), 3)} bar⁻²`, t.series[0]!, 700, 11.5);
      w.line(tx(`NH₃ im Gleichgewicht: ${num(eq.x[2] * 100, 1)} % · Umsatz N₂: ${num(eq.conversionN2 * 100, 1)} %`, `NH₃ at equilibrium: ${num(eq.x[2] * 100, 1)} % · N₂ conversion: ${num(eq.conversionN2 * 100, 1)} %`), t.series[4]!, 700, 11.5);
      w.y += 4;
      // gestapelter Balken
      const g = surface.g;
      if (w.room(40)) {
        const bw = w.maxW;
        let x0 = w.x;
        const names = ['N₂', 'H₂', 'NH₃', tx('Inert', 'inert')];
        eq.x.forEach((v, i) => {
          if (v <= 0) return;
          g.fillStyle = gasColor(i);
          g.fillRect(x0, w.y, v * bw, 16);
          if (v * bw > 30) {
            g.fillStyle = '#ffffff';
            g.font = `700 10px ${t.font}`;
            g.textBaseline = 'middle';
            g.fillText(names[i]!, x0 + 4, w.y + 8);
          }
          x0 += v * bw;
        });
        g.textBaseline = 'top';
        w.y += 24;
      }
      // Teilchenbild (Teilchenebene)
      const space = w.bottom - w.y - 40;
      if (space > 70) {
        const bh = Math.min(space, 150);
        drawParticleBox({ x: w.x, y: w.y, w: w.maxW, h: bh }, eq.x);
        w.y += bh + 6;
        w.line(tx('40 Teilchen im Verhältnis der Gleichgewichtsmischung', '40 particles in the ratio of the equilibrium mixture'), t.muted, 500, 10.5);
      }
      const ref = crossover() - 273.15;
      w.line(tx(`ΔG = ${num(deltaG(T()), 1)} kJ/mol; unter ${num(ref, 0)} °C wäre ΔG < 0 (K_p > 1).`, `ΔG = ${num(deltaG(T()), 1)} kJ/mol; below ${num(ref, 0)} °C ΔG < 0 (K_p > 1).`), t.muted, 500, 10.5);
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Kompromiss                                                     */
    /* -------------------------------------------------------------- */

    function setupRatePlot(): void {
      plot.setAxes({ x: { label: 'ϑ in °C', minStep: 50 }, y: { minStep: 10, format: (v) => num(v, 0) } });
      plot.setRangePadded([150, 800], [0, 100], PAD);
    }

    function drawRatePlot(): void {
      const t = th();
      const eqPts: [number, number][] = [];
      const realPts: [number, number][] = [];
      for (let c = 200; c <= 800; c += 4) {
        eqPts.push([c, 100 * nh3Fraction(c + 273.15, p.pb)]);
        realPts.push([c, 100 * fractionAfter(c + 273.15, p.pb, p.vt, p.cat)]);
      }
      const opt = optimumTemperature(p.pb, p.vt, p.cat);
      plot.begin();
      plot.grid();
      plot.polyline(eqPts, { color: t.series[0], width: 2.2, dash: [7, 5] });
      plot.polyline(realPts, { color: t.series[2], width: 3 });
      if (p.cat) {
        plot.vline(opt.T - 273.15, { color: withAlpha(t.series[4]!, 0.6), width: 1, dash: [4, 4] });
        plot.point(opt.T - 273.15, opt.x * 100, { color: t.series[4], radius: 6 });
      }
      plot.axes();
      plot.end();
      yLabel(tx('NH₃ im Gas in %', 'NH₃ in the gas in %'));
      legendRight([
        { text: tx('gestrichelt: Gleichgewicht (Lage)', 'dashed: equilibrium (position)'), color: t.series[0]! },
        { text: tx(`nach ${num(p.vt, 0)} s im Reaktor`, `after ${num(p.vt, 0)} s in the reactor`), color: t.series[2]! },
        ...(p.cat ? [{ text: tx('● bestes Ergebnis', '● best result'), color: t.series[4]! }] : []),
      ]);
    }

    function drawRateCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[2]!);
      const opt = optimumTemperature(p.pb, p.vt, p.cat);
      w.line(tx('Lage gegen Geschwindigkeit', 'Position versus rate'), t.text, 700, 12.5);
      w.line(tx(`p = ${num(p.pb, 0)} bar · Verweilzeit ${num(p.vt, 0)} s · ${p.cat ? 'mit' : 'ohne'} Katalysator`, `p = ${num(p.pb, 0)} bar · residence time ${num(p.vt, 0)} s · ${p.cat ? 'with' : 'without'} catalyst`), t.muted, 600, 11);
      w.y += 2;
      if (p.cat) {
        w.line(tx(`Beste Temperatur: ${num(opt.T - 273.15, 0)} °C mit ${num(opt.x * 100, 1)} % NH₃`, `Best temperature: ${num(opt.T - 273.15, 0)} °C with ${num(opt.x * 100, 1)} % NH₃`), t.series[4]!, 700, 12);
        const cold = 300 + 273.15;
        w.line(
          tx(
            `Bei 300 °C wären im Gleichgewicht ${num(nh3Fraction(cold, p.pb) * 100, 0)} % möglich, in ${num(p.vt, 0)} s entstehen aber nur ${num(fractionAfter(cold, p.pb, p.vt) * 100, 1)} %.`,
            `At 300 °C, ${num(nh3Fraction(cold, p.pb) * 100, 0)} % would be possible at equilibrium, but only ${num(fractionAfter(cold, p.pb, p.vt) * 100, 1)} % forms in ${num(p.vt, 0)} s.`,
          ),
          t.text,
          500,
          11.5,
        );
        w.line(
          tx('Kälter: Lage besser, aber zu langsam. Wärmer: schnell im Gleichgewicht, aber das Gleichgewicht liegt schlechter.', 'Colder: better position, but too slow. Warmer: equilibrium reached quickly, but it lies less favourably.'),
          t.text,
          500,
          11.5,
        );
        w.line(tx('Längere Verweilzeit → das Optimum rückt zu tieferer Temperatur. Technisch wählt man etwa 400–500 °C.', 'Longer residence time → the optimum moves to lower temperature. Industry uses about 400–500 °C.'), t.muted, 500, 11);
      } else {
        w.line(
          tx(
            `Ohne Katalysator ist k bei 450 °C etwa ${sig(rateConstant(723.15, true) / rateConstant(723.15, false), 2)}-mal kleiner. Selbst bei 800 °C entsteht kaum Ammoniak – die N≡N-Dreifachbindung ist zu stabil.`,
            `Without a catalyst k at 450 °C is about ${sig(rateConstant(723.15, true) / rateConstant(723.15, false), 2)} times smaller. Even at 800 °C hardly any ammonia forms – the N≡N triple bond is too stable.`,
          ),
          t.series[3]!,
          600,
          11.5,
        );
        w.line(tx('Der Katalysator ändert die gestrichelte Kurve nicht – nur, wie schnell man sie erreicht.', 'The catalyst does not change the dashed curve – only how fast it is reached.'), t.text, 500, 11.5);
      }
      w.y += 4;
      w.line(
        tx(
          'Modell: dx/dt = k(T) · (x_GG − x), Arrhenius mit E_A = 100 kJ/mol (mit Katalysator, Modellwert). Echte Reaktoren haben mehrere Katalysatorschichten mit Zwischenkühlung.',
          'Model: dx/dt = k(T) · (x_eq − x), Arrhenius with E_A = 100 kJ/mol (with catalyst, model value). Real reactors have several catalyst beds with intermediate cooling.',
        ),
        t.muted,
        500,
        10.5,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Anlage                                                         */
    /* -------------------------------------------------------------- */

    function plantNumbers() {
      const xOut = fractionAfter(T(), p.pb, p.vt);
      const per = passConversion(xOut);
      const purge = p.pg / 100;
      return { xOut, per, purge, limit: totalConversionLimit(per, purge) };
    }

    function drawPlant(r: Rect): void {
      const g = surface.g;
      const t = th();
      const wide = r.w > 560;
      const pad = 14;
      const x0 = r.x + pad;
      const W = r.w - 2 * pad;
      const yTop = r.y + (wide ? 34 : 28);
      const yLoop = r.y + r.h - (wide ? 26 : 20);
      const bh = Math.min(70, (yLoop - yTop) * 0.62);
      const yMid = yTop + bh / 2 + 4;
      const fs = wide ? 11 : 9.5;
      // Stationen
      const st = [
        { k: 'feed', label: tx('N₂ + 3 H₂', 'N₂ + 3 H₂'), sub: tx('Luft, Erdgas', 'air, natural gas') },
        { k: 'comp', label: tx('Verdichter', 'compressor'), sub: `${num(p.pb, 0)} bar` },
        { k: 'reac', label: tx('Reaktor', 'reactor'), sub: `${num(p.tc, 0)} °C, Fe` },
        { k: 'cool', label: tx('Kühler', 'cooler'), sub: tx('NH₃ flüssig', 'NH₃ liquid') },
      ];
      const n = st.length;
      const boxW = Math.min(118, W / n - 14);
      const cx = (i: number) => x0 + (W / n) * (i + 0.5);
      const pipe = withAlpha(t.text, 0.4);
      g.save();
      g.lineWidth = 3;
      g.strokeStyle = pipe;
      // Hauptleitung
      g.beginPath();
      g.moveTo(cx(0) + boxW / 2, yMid);
      g.lineTo(cx(3) - boxW / 2, yMid);
      g.stroke();
      // Rückführung
      g.beginPath();
      g.moveTo(cx(3), yTop + bh);
      g.lineTo(cx(3), yLoop);
      g.lineTo(cx(1), yLoop);
      g.lineTo(cx(1), yTop + bh);
      g.stroke();
      // Gasteilchen auf den Leitungen (animiert)
      const np = plantNumbers();
      const dotsMain = 14;
      for (let k = 0; k < dotsMain; k++) {
        const f = (k / dotsMain + flow * 0.12) % 1;
        const xx = cx(0) + boxW / 2 + f * (cx(3) - boxW / 2 - cx(0) - boxW / 2);
        const afterReactor = xx > cx(2) + boxW / 2;
        const kind = afterReactor && k % Math.max(2, Math.round(1 / Math.max(np.xOut, 0.05))) === 0 ? 2 : k % 4 === 0 ? 0 : 1;
        if (xx > cx(1) - boxW / 2 && xx < cx(1) + boxW / 2) continue;
        if (xx > cx(2) - boxW / 2 && xx < cx(2) + boxW / 2) continue;
        drawMolecule(kind, xx, yMid, wide ? 5 : 4, f * 9);
      }
      const loopLen = 2 * (yLoop - yTop - bh) + (cx(3) - cx(1));
      for (let k = 0; k < 10; k++) {
        let d = ((k / 10 + flow * 0.1) % 1) * loopLen;
        let px: number;
        let py: number;
        const down = yLoop - yTop - bh;
        if (d < down) [px, py] = [cx(3), yTop + bh + d];
        else if ((d -= down) < cx(3) - cx(1)) [px, py] = [cx(3) - d, yLoop];
        else [px, py] = [cx(1), yLoop - (d - (cx(3) - cx(1)))];
        drawMolecule(k % 4 === 0 ? 0 : 1, px, py, wide ? 4.5 : 3.5, k);
      }
      // Kästen
      st.forEach((s, i) => {
        const bx = cx(i) - boxW / 2;
        g.fillStyle = i === 2 ? withAlpha(t.series[1]!, t.dark ? 0.25 : 0.14) : i === 3 ? withAlpha(t.series[5]!, t.dark ? 0.25 : 0.14) : withAlpha(t.text, t.dark ? 0.08 : 0.05);
        roundRect(g, bx, yTop, boxW, bh, 8);
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = t.text;
        g.font = `700 ${fs}px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `500 ${fs - 1}px ${t.font}`;
        // Zusatz zu breit für den Kasten: in zwei Zeilen („Luft,“ / „Erdgas“)
        const cut = s.sub.indexOf(' ');
        const twoRows = g.measureText(s.sub).width > boxW - 8 && cut > 0;
        g.font = `700 ${fs}px ${t.font}`;
        g.fillText(s.label, cx(i), yTop + bh * (twoRows ? 0.28 : 0.36));
        g.font = `500 ${fs - 1}px ${t.font}`;
        g.fillStyle = t.muted;
        if (twoRows) {
          g.fillText(s.sub.slice(0, cut), cx(i), yTop + bh * 0.56);
          g.fillText(s.sub.slice(cut + 1), cx(i), yTop + bh * 0.78);
        } else g.fillText(s.sub, cx(i), yTop + bh * 0.68);
        if (i === 2) {
          // Katalysatorschichten
          g.strokeStyle = withAlpha(t.muted, 0.6);
          g.setLineDash([3, 3]);
          for (const f of [0.22, 0.86]) {
            g.beginPath();
            g.moveTo(bx + 6, yTop + bh * f);
            g.lineTo(bx + boxW - 6, yTop + bh * f);
            g.stroke();
          }
          g.setLineDash([]);
        }
      });
      // flüssiges Ammoniak
      g.fillStyle = gasColor(2);
      g.font = `700 ${fs}px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      const lx = cx(3) + boxW / 2 + 4;
      if (lx + 40 < r.x + r.w) {
        g.fillText('→ NH₃(l)', lx, yMid);
      } else {
        g.textAlign = 'right';
        g.fillText('NH₃(l) ←', cx(3) - 6, yTop + bh + 14);
      }
      g.textAlign = 'center';
      g.fillStyle = t.muted;
      g.font = `600 ${fs - 0.5}px ${t.font}`;
      g.textBaseline = 'bottom';
      const loopText = wide ? tx(`Rückführung des Restgases (${num(p.pg, 0)} % abgelassen)`, `Recycling of remaining gas (${num(p.pg, 0)} % purged)`) : tx(`Rückführung (${num(p.pg, 0)} % abgelassen)`, `recycling (${num(p.pg, 0)} % purged)`);
      // Passt der Text nicht zwischen die Leitungen, steht er unter der Rückführung
      const inside = g.measureText(loopText).width <= cx(3) - cx(1) - 16;
      if (!inside) g.textBaseline = 'top';
      g.fillText(loopText, (cx(1) + cx(3)) / 2, inside ? yLoop - 5 : yLoop + 5);
      g.fillStyle = t.text;
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tx('Ammoniakanlage (vereinfacht)', 'Ammonia plant (simplified)'), r.x + pad, r.y + 8);
      g.restore();
    }

    function setupPassPlot(): void {
      plot.setAxes({ x: { label: tx('Durchgänge', 'passes'), minStep: 2 }, y: { label: tx('Umsatz N₂ in %', 'N₂ conversion in %'), minStep: 20, format: (v) => num(v, 0) } });
      // Platz rechts der Balken für die Achsenbeschriftung „Durchgänge“
      plot.setRangePadded([0, PASSES_SHOWN + 7], [0, 112], PAD);
    }

    function drawPassPlot(): void {
      const t = th();
      const np = plantNumbers();
      plot.begin();
      plot.grid();
      for (let k = 1; k <= PASSES_SHOWN; k++) {
        const v = 100 * totalConversion(np.per, k, np.purge);
        plot.polygon(
          [
            [k - 0.35, 0],
            [k + 0.35, 0],
            [k + 0.35, v],
            [k - 0.35, v],
          ],
          { fill: withAlpha(t.series[2]!, k === 1 ? 0.95 : 0.55) },
        );
      }
      plot.hline(100 * np.limit, { color: t.series[4], width: 1.5, dash: [5, 4] });
      plot.axes();
      plot.end();
      legendRight([{ text: tx(`Grenzwert ${num(np.limit * 100, 1)} %`, `limit ${num(np.limit * 100, 1)} %`), color: t.series[4]! }], 2);
    }

    function drawPlantCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[2]!);
      const np = plantNumbers();
      w.line(tx('Ein Durchgang durch den Reaktor', 'One pass through the reactor'), t.text, 700, 12);
      w.line(tx(`NH₃ am Ausgang: ${num(np.xOut * 100, 1)} % (Gleichgewicht: ${num(nh3Fraction(T(), p.pb) * 100, 1)} %)`, `NH₃ at the outlet: ${num(np.xOut * 100, 1)} % (equilibrium: ${num(nh3Fraction(T(), p.pb) * 100, 1)} %)`), t.series[0]!, 600, 11.5);
      w.line(tx(`Umsatz des Stickstoffs je Durchgang: ${num(np.per * 100, 1)} %`, `Nitrogen conversion per pass: ${num(np.per * 100, 1)} %`), t.series[2]!, 700, 11.5);
      w.line(tx(`Mit Rückführung insgesamt: ${num(np.limit * 100, 1)} %`, `With recycling in total: ${num(np.limit * 100, 1)} %`), t.series[4]!, 700, 12);
      w.y += 2;
      const drawn = w.line(
        tx(
          'Im Kühler wird Ammoniak flüssig (Siedetemperatur −33 °C bei 1 bar, bei hohem Druck schon bei Raumtemperatur) und so aus dem Gleichgewicht entfernt – Le Chatelier im Kreislauf. Ein kleiner Teil des Restgases wird abgelassen, damit sich Argon und Methan nicht anreichern.',
          'In the cooler ammonia becomes liquid (boiling point −33 °C at 1 bar, at high pressure already at room temperature) and is thus removed from the equilibrium – Le Chatelier in a loop. A small part of the remaining gas is purged so that argon and methane do not build up.',
        ),
        t.muted,
        500,
        10.5,
      );
      // kurze Fassung, wenn nicht einmal der erste Satz Platz hat
      if (!drawn) w.line(tx('Im Kühler wird Ammoniak flüssig und so aus dem Gleichgewicht entfernt.', 'In the cooler ammonia becomes liquid and is thus removed from the equilibrium.'), t.muted, 500, 10.5);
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
      y = wrapText(ans ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}` : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'), pad, y, maxW, (narrow ? 13 : 15) * 1.35) + 6;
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
      for (const k of ['x', 'k', 'opt', 'tot']) ctx.readout(k, null);
      const m = mode();
      if (m === 'lage') {
        ctx.readout('x', `${num(100 * nh3Fraction(T(), p.pb, p.ra, p.ig / 100), 1)} %`);
        ctx.readout('k', `${sig(kp(T()), 3)} bar⁻²`);
      } else if (m === 'kompromiss') {
        if (p.cat) ctx.readout('opt', `${num(optimumTemperature(p.pb, p.vt, p.cat).T - 273.15, 0)} °C`);
      } else if (m === 'anlage') {
        const np = plantNumbers();
        ctx.readout('x', `${num(100 * np.xOut, 1)} %`);
        ctx.readout('tot', `${num(100 * np.limit, 1)} %`);
      }
    }

    function setupPlot(): void {
      const m = mode();
      if (m === 'lage') setupLagePlot();
      else if (m === 'kompromiss') setupRatePlot();
      else if (m === 'anlage') setupPassPlot();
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'lage' ? 'canvasEq' : m === 'kompromiss' ? 'canvasRate' : m === 'anlage' ? 'canvasPlant' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'anlage' && !prefersReducedMotion()) ctx.clock.play();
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
        if (mode() !== 'anlage' || prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        flow += Math.min(dt, 0.05);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plot.resize();
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'lage') {
          drawLagePlot();
          drawLageCard(lo.b);
        } else if (m === 'kompromiss') {
          drawRatePlot();
          drawRateCard(lo.b);
        } else {
          drawPlant(lo.a);
          drawPassPlot();
          if (lo.c) drawPlantCard(lo.c);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
