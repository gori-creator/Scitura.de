import { defineSimulation, drawCard, drawImageFit, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import type { SurfacePointer } from '../../../sim-core/surface';
import { drawThermometer, drawWaterMolecule, liquidColor, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { drawArrow, drawChainMol, drawClip, drawHBond, drawIon, drawLake, drawNeedle, drawPipette, drawSkater, drawWater, tempColor, waterAt, R_O } from './draw';
import {
  bondsPerMolecule,
  bottomTemp,
  checkTask,
  densityAt,
  densityCurve,
  dissolvedIons,
  dropMass,
  dropRadius,
  dropsPerMl,
  extraMolecules,
  floats,
  freezeExpansion,
  frozenSolid,
  hbFraction,
  hPos,
  iceDensity,
  LAKE_DEPTH,
  LAKE_N,
  lakeAfter,
  lakeStart,
  lakeStep,
  LIQUID_IDS,
  LIQUIDS,
  makeTask,
  maxDensityTemp,
  OBJECT_IDS,
  OBJECTS,
  phaseAt,
  pictureAt,
  PIC_COLS,
  PIC_ROWS,
  solveAfter,
  solveStart,
  solveStep,
  SOLVENT_IDS,
  SOLVENTS,
  supportOf,
  BOX,
  waterDensity,
  weightOf,
  type Lake,
  type LiquidId,
  type ObjectId,
  type Picture,
  type SolveState,
  type SolventId,
  type WaterTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'dichte' | 'see' | 'oberflaeche' | 'loesen' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Hit = { id: string; rect: Rect; label: string };

/** Teilchen im Bild der Oberfläche: Reihen und Spalten (die unterste Reihe ist nur angedeutet) */
const SURF_ROWS = 5;
const SURF_COLS = 7;

/** Farbindex der Flüssigkeiten (Kern-Flüssigkeitsfarben) */
const LIQ_COLOR: Readonly<Record<LiquidId, number>> = { wasser: 0, glycerin: 3, spuelmittel: 2, ethanol: 5, hexan: 4 };

export default defineSimulation({
  id: 'wasser',
  animated: true,
  animatedIf: (v) => v.mode === 'see' || v.mode === 'loesen' || (v.mode === 'dichte' && (v.temp as number) >= 0),
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Fotos (Runde 19): Büroklammer und Forelle; alles andere bleibt gezeichnet
  images: {
    klammer: 'bueroklammer.webp',
    fisch: 'fisch.webp',
    seewinter: 'see-winter.webp',
    seesommer: 'see-sommer.webp',
    spuelmittel: 'spuelmittel.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'dichte', label: L('Dichte', 'Density') },
        { value: 'see', label: L('See', 'Lake') },
        { value: 'oberflaeche', label: L('Oberfläche', 'Surface') },
        { value: 'loesen', label: L('Lösen', 'Dissolving') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'dichte',
    },
    {
      key: 'temp',
      type: 'number',
      label: L('Temperatur', 'Temperature'),
      unit: '°C',
      min: -10,
      max: 100,
      step: 1,
      default: 4,
      help: L('Oder im Diagramm ziehen.', 'Or drag in the chart.'),
      visibleIf: (v) => v.mode === 'dichte',
    },
    { key: 'weit', type: 'boolean', label: L('Diagramm bis 100 °C', 'Chart up to 100 °C'), default: false, visibleIf: (v) => v.mode === 'dichte' },
    { key: 'hb', type: 'boolean', label: L('Wasserstoffbrücken zeigen', 'Show hydrogen bonds'), default: true, visibleIf: (v) => v.mode === 'dichte' },
    { key: 'tl', type: 'boolean', label: L('Teilladungen δ+ und δ− zeigen', 'Show partial charges δ+ and δ−'), default: false, visibleIf: (v) => v.mode === 'dichte' || v.mode === 'loesen' },
    { key: 'luft', type: 'number', label: L('Lufttemperatur', 'Air temperature'), unit: '°C', min: -15, max: 30, step: 1, default: -8, visibleIf: (v) => v.mode === 'see' },
    {
      key: 'normal',
      type: 'boolean',
      label: L('Gedachtes Wasser ohne Anomalie', 'Imagined water without anomaly'),
      default: false,
      help: L('Kälter heißt hier immer dichter, und Eis sinkt.', 'Here, colder always means denser, and ice sinks.'),
      visibleIf: (v) => v.mode === 'see',
    },
    {
      key: 'fl',
      type: 'choice',
      label: L('Flüssigkeit', 'Liquid'),
      options: LIQUID_IDS.map((id) => ({ value: id, label: LIQUIDS[id].name })),
      default: 'wasser',
      visibleIf: (v) => v.mode === 'oberflaeche',
    },
    {
      key: 'obj',
      type: 'choice',
      label: L('Gegenstand', 'Object'),
      options: OBJECT_IDS.map((id) => ({ value: id, label: OBJECTS[id].name })),
      default: 'klammer',
      visibleIf: (v) => v.mode === 'oberflaeche',
    },
    {
      key: 'tn',
      type: 'number',
      label: L('Markiertes Teilchen', 'Marked particle'),
      min: 1,
      max: 28,
      step: 1,
      default: 4,
      help: L('Nr. 1 bis 7 liegen an der Oberfläche. Oder ein Teilchen antippen.', 'Nos. 1 to 7 are at the surface. Or tap a particle.'),
      visibleIf: (v) => v.mode === 'oberflaeche',
    },
    {
      key: 'lm',
      type: 'choice',
      label: L('Lösemittel', 'Solvent'),
      options: SOLVENT_IDS.map((id) => ({ value: id, label: SOLVENTS[id].name })),
      default: 'wasser',
      visibleIf: (v) => v.mode === 'loesen',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'herbst', label: L('Neu: Herbst (10 °C)', 'Restart: autumn (10 °C)'), primary: true, visibleIf: (v) => v.mode === 'see' },
    { id: 'neu', label: L('Neues Salz', 'New salt'), primary: true, visibleIf: (v) => v.mode === 'loesen' },
    { id: 'eindampfen', label: L('Eindampfen', 'Evaporate'), visibleIf: (v) => v.mode === 'loesen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'dichte'
      ? L('Ziehe im Diagramm, um die Temperatur zu ändern.', 'Drag in the chart to change the temperature.')
      : v.mode === 'see'
        ? L('Abspielen: Tage vergehen, der See passt sich der Luft an.', 'Play: days pass, the lake adapts to the air.')
        : v.mode === 'oberflaeche'
          ? L('Tippe ein Teilchen an: Wohin wird es gezogen?', 'Tap a particle: where is it pulled?')
          : v.mode === 'loesen'
            ? L('Abspielen: Die Ionen lösen sich aus dem Kristall.', 'Play: the ions leave the crystal.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'rho', label: L('Dichte', 'Density') },
    { key: 'vol', label: L('Volumen von 1 kg', 'Volume of 1 kg') },
    { key: 'hbn', label: L('Brücken je Molekül (Bild)', 'Bonds per molecule (picture)') },
    { key: 'tage', label: L('Tage', 'Days') },
    { key: 'oben', label: L('Oberfläche', 'Surface') },
    { key: 'grund', label: L('Grund', 'Bottom') },
    { key: 'eis', label: L('Eisdecke', 'Ice cover') },
    { key: 'gamma', label: L('Oberflächenspannung', 'Surface tension') },
    { key: 'trag', label: L('Tragkraft / Gewicht', 'Support / weight') },
    { key: 'tropfen', label: L('Tropfen je mL', 'Drops per mL') },
    { key: 'ionen', label: L('Gelöste Ionen', 'Dissolved ions') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'eis', label: L('Eis bei −5 °C', 'Ice at −5 °C'), values: { mode: 'dichte', temp: -5, hb: true, weit: false } },
    { id: 'vier', label: L('Wasser bei 4 °C: größte Dichte', 'Water at 4 °C: greatest density'), values: { mode: 'dichte', temp: 4, hb: true, weit: false } },
    { id: 'heiss', label: L('Wasser bei 80 °C', 'Water at 80 °C'), values: { mode: 'dichte', temp: 80, hb: true, weit: true } },
    { id: 'winter', label: L('See im Winter', 'Lake in winter'), values: { mode: 'see', luft: -8, normal: false } },
    { id: 'sommer', label: L('See im Sommer', 'Lake in summer'), values: { mode: 'see', luft: 22, normal: false } },
    { id: 'normal', label: L('See mit „normalem“ Wasser', 'Lake with “normal” water'), values: { mode: 'see', luft: -8, normal: true } },
    { id: 'klammer', label: L('Büroklammer auf Wasser', 'Paper clip on water'), values: { mode: 'oberflaeche', fl: 'wasser', obj: 'klammer', tn: 4 } },
    { id: 'spuelmittel', label: L('Büroklammer mit Spülmittel', 'Paper clip with washing-up liquid'), values: { mode: 'oberflaeche', fl: 'spuelmittel', obj: 'klammer', tn: 4 } },
    { id: 'salz', label: L('Kochsalz löst sich in Wasser', 'Table salt dissolves in water'), values: { mode: 'loesen', lm: 'wasser', tl: false } },
    { id: 'hexan', label: L('Kochsalz in Hexan', 'Table salt in hexane'), values: { mode: 'loesen', lm: 'hexan', tl: false } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Wasser und Wasserstoffbrücken',
      canvasDichte: 'Teilchenbild von Eis oder Wasser und Diagramm der Dichte gegen die Temperatur',
      canvasSee: 'See im Querschnitt mit Temperaturschichten und Temperaturprofil',
      canvasOberflaeche: 'Teilchen an der Oberfläche mit Kraftpfeilen, ein Gegenstand auf der Flüssigkeit und eine Pipette mit Tropfen',
      canvasLoesen: 'Kochsalzkristall in einem Lösemittel, Ionen mit Hydrathülle',
      canvasQuiz: 'Übungsaufgabe zu Wasser',
    },
    en: {
      canvas: 'Water and hydrogen bonds',
      canvasDichte: 'Particle picture of ice or water and chart of density against temperature',
      canvasSee: 'Lake in cross-section with temperature layers and temperature profile',
      canvasOberflaeche: 'Particles at the surface with force arrows, an object on the liquid and a pipette with a drop',
      canvasLoesen: 'Table salt crystal in a solvent, ions with hydration shell',
      canvasQuiz: 'Practice task on water',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const photo = (key: string) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null;
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    let atomCols: AtomColors = readAtomColors();
    let colsDark = ctx.theme.dark;
    const colors = (): AtomColors => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        colsDark = ctx.theme.dark;
      }
      return atomCols;
    };
    const mode = () => p.mode as Mode;
    const plusCol = () => th().series[1]!;
    const minusCol = () => th().series[0]!;
    const hbCol = () => th().series[2]!;
    const degC = (x: number, d = 0) => `${ctx.fmt.fixed(x, d)} °C`;

    let hits: Hit[] = [];
    let time = 0;
    let lake: Lake = lakeAfter(p.luft, p.normal);
    let solve: SolveState = solveAfter(p.lm as SolventId, 5);
    /** Diagramm-Fläche der Dichte (für Ziehen) */
    let chartRect: Rect | null = null;
    let chartRange: [number, number] = [-10, 30];

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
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

    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      let line = '';
      for (const word of text.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next.replace(/_/g, '')).width > maxW && line) {
          out.push(line);
          line = word;
        } else line = next;
      }
      if (line) out.push(line);
      g.restore();
      return out;
    }

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    /** Zeilen einer Infokarte (umbrochen) */
    type ImageSource = CanvasImageSource & { width: number; height: number };

    function cardRows(w: number, lines: Line[]): (Line & { indent: boolean })[] {
      const font = `500 12px ${th().font}`;
      const rows: (Line & { indent: boolean })[] = [];
      for (const ln of lines) {
        const maxW = w - 24 - (ln.swatch ? 16 : 0);
        const parts = splitLines(ln.text, maxW, font);
        parts.forEach((part, i) => rows.push({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch }));
      }
      return rows;
    }

    /** Höhe, die eine Infokarte für alle Zeilen braucht */
    function cardNeed(w: number, lines: Line[]): number {
      return 40 + cardRows(w, lines).length * 17;
    }

    function card(r: Rect, title: string, lines: Line[], accent?: string, photo?: ImageSource | null): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const rows = cardRows(r.w, lines);
      const need = 40 + rows.length * 17;
      // Foto unter dem Text, nur wenn die Karte genug Platz hat (sonst bleibt sie reiner Text)
      let ph = 0;
      if (photo && photo.width > 0) {
        const fit = Math.min(80, ((r.w - 2 * pad) * photo.height) / photo.width);
        const room = r.h - need - 10;
        ph = Math.min(fit, room);
        if (ph < 44) ph = 0;
      }
      const photoH = ph;
      r = { ...r, h: Math.min(r.h, need + (photoH > 0 ? photoH + 10 : 0)) };
      drawCard(g, r, t, accent ?? t.series[4]);
      let y = r.y + pad + 12;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 8;
      for (const ln of rows) {
        y += 17;
        if (y > r.y + r.h - 4) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.fillStyle = ln.swatch;
          g.beginPath();
          g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
          g.fill();
        }
        if (ln.indent) x += 16;
        const maxW = r.x + r.w - pad - x;
        const style = { size: 12, family: t.font, color: ln.color ?? t.text, align: 'left' as const, weight: ln.bold ? 700 : 500 };
        const w = measureSubText(g, idx(ln.text), style);
        if (w > maxW) style.size = Math.max(11, (12 * maxW) / w);
        subText(g, idx(ln.text), x, y - 4, style);
      }
      if (photo && photoH > 0) {
        // Landschaftsfotos (deckend) füllen die Fläche, Gegenstände (freigestellt) werden eingepasst
        const wideShot = photo.width / photo.height > 1.2;
        g.save();
        if (wideShot) {
          roundRect(g, r.x + pad, r.y + need + 2, r.w - 2 * pad, photoH, 8);
          g.clip();
        }
        drawImageFit(g, photo, { x: r.x + pad, y: r.y + need + 2, w: r.w - 2 * pad, h: photoH }, wideShot ? 'cover' : 'contain');
        g.restore();
      }
      return r.y + r.h;
    }

    function panel(r: Rect): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.fill();
      g.restore();
    }

    /** Achsen mit Gitter; gibt Umrechnungen zurück */
    function axes(
      plot: Rect,
      xr: [number, number],
      yr: [number, number],
      o: { xStep: number; yStep: number; xDec?: number; yDec?: number; xLabel: string; yLabel: string; flipY?: boolean },
    ): { X: (v: number) => number; Y: (v: number) => number } {
      const g = surface.g;
      const t = th();
      const X = (v: number) => plot.x + ((v - xr[0]) / (xr[1] - xr[0])) * plot.w;
      const Y = o.flipY ? (v: number) => plot.y + ((v - yr[0]) / (yr[1] - yr[0])) * plot.h : (v: number) => plot.y + plot.h - ((v - yr[0]) / (yr[1] - yr[0])) * plot.h;
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      for (let v = Math.ceil(yr[0] / o.yStep - 1e-9) * o.yStep; v <= yr[1] + 1e-9; v += o.yStep) {
        g.beginPath();
        g.moveTo(plot.x, Y(v));
        g.lineTo(plot.x + plot.w, Y(v));
        g.stroke();
        g.fillText(ctx.fmt.fixed(v, o.yDec ?? 0), plot.x - 5, Y(v));
      }
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let v = Math.ceil(xr[0] / o.xStep - 1e-9) * o.xStep; v <= xr[1] + 1e-9; v += o.xStep) {
        g.beginPath();
        g.moveTo(X(v), plot.y);
        g.lineTo(X(v), plot.y + plot.h);
        g.stroke();
        g.fillText(ctx.fmt.fixed(v, o.xDec ?? 0), X(v), plot.y + plot.h + 5);
      }
      g.strokeStyle = t.axis;
      g.strokeRect(plot.x, plot.y, plot.w, plot.h);
      g.restore();
      label(o.xLabel, plot.x + plot.w / 2, plot.y + plot.h + 32, { align: 'center', size: 11.5 });
      g.save();
      g.translate(plot.x - 44, plot.y + plot.h / 2);
      g.rotate(-Math.PI / 2);
      label(o.yLabel, 0, 0, { align: 'center', size: 11.5 });
      g.restore();
      return { X, Y };
    }

    /** Teilchenbild (Eis oder Wasser) in ein Rechteck einpassen */
    function drawPicture(pic: Picture, r: Rect, o: { hb: boolean; partials: boolean; ice: boolean }): number {
      const g = surface.g;
      const t = th();
      const u = Math.min((r.w - 24) / (pic.w + 2 * R_O + 1.2), (r.h - 24) / (pic.h + 2 * R_O + 1.6));
      const ox = r.x + r.w / 2 - (pic.w / 2) * u;
      const oy = r.y + r.h / 2 - (pic.h / 2) * u;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.clip();
      if (o.hb) {
        for (const b of pic.bonds) {
          const h = hPos(pic.mols[b.d]!, b.h);
          const a = pic.mols[b.a]!;
          if (!h) continue;
          // Linie vom H bis an den Rand der O-Kugel
          const dx = a.x - h.x;
          const dy = a.y - h.y;
          const d = Math.hypot(dx, dy);
          const ex = a.x - (dx / d) * R_O * 0.9;
          const ey = a.y - (dy / d) * R_O * 0.9;
          drawHBond(g, ox + h.x * u, oy + h.y * u, ox + ex * u, oy + ey * u, hbCol(), Math.max(2.2, u * 0.12));
        }
      }
      for (const m of pic.mols)
        drawWater(g, m, ox, oy, {
          colors: colors(),
          theme: t,
          font: t.font,
          u,
          labels: false,
          outOfPlane: o.ice,
          partials: o.partials ? { plus: plusCol(), minus: minusCol() } : undefined,
        });
      g.restore();
      return u;
    }

    /* -------------------------------------------------------------- */
    /* Dichte                                                          */
    /* -------------------------------------------------------------- */

    function drawDensityView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      const temp = p.temp;
      const ice = temp < 0;
      // schmal: Teilchenbild etwas niedriger, damit Lupe und Kennwerte darunter ganz Platz haben
      const left: Rect = wide ? { x: 8, y: 8, w: W * 0.46, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.34 };
      panel(left);
      const title = ice ? tx('Eis', 'Ice') : phaseAt(temp) === 'steam' ? tx('Wasser (siedet)', 'Water (boiling)') : tx('Flüssiges Wasser', 'Liquid water');
      label(`${title} · ${degC(temp)}`, left.x + 14, left.y + 24, { size: 14, color: t.text, weight: 700 });
      const pic = pictureAt(temp, ctx.clock.playing && !prefersReducedMotion() ? Math.sin(time * 2) : 0);
      const pr: Rect = { x: left.x + 6, y: left.y + 34, w: left.w - 12, h: left.h - 84 };
      drawPicture(pic, pr, { hb: p.hb, partials: p.tl, ice });
      const n = pic.mols.length;
      const base = PIC_COLS * PIC_ROWS;
      const note = ice
        ? tx(`${n} Moleküle im Ausschnitt · offenes Sechseck-Gitter`, `${n} molecules in the frame · open hexagonal lattice`)
        : tx(`${n} statt ${base} Moleküle im selben Ausschnitt (+${extraMolecules(temp)})`, `${n} instead of ${base} molecules in the same frame (+${extraMolecules(temp)})`);
      label(note, left.x + 14, left.y + left.h - 30, { size: 12, color: t.text, weight: 600 });
      label(
        ice
          ? tx('Punkt auf dem O: viertes H zeigt aus der Ebene', 'dot on the O: fourth H points out of the plane')
          : tx('Brücken brechen und bilden sich ständig neu', 'bonds keep breaking and forming'),
        left.x + 14,
        left.y + left.h - 12,
        { size: 11 },
      );
      // Diagramm
      const right: Rect = wide ? { x: left.x + left.w + 10, y: 8, w: W - left.w - 26, h: H - 16 } : { x: 8, y: left.y + left.h + 8, w: W - 16, h: H - left.h - 24 };
      const wideRange = p.weit || temp > 30;
      chartRange = wideRange ? [-10, 100] : [-10, 30];
      const yr: [number, number] = wideRange ? [0.91, 1.005] : [0.91, 1.005];
      const plot: Rect = { x: right.x + 58, y: right.y + 12, w: right.w - 72, h: right.h * (wide ? 0.5 : 0.48) };
      chartRect = plot;
      const { X, Y } = axes(plot, chartRange, yr, {
        xStep: wideRange ? 20 : 10,
        yStep: 0.02,
        yDec: 2,
        xLabel: tx('Temperatur in °C', 'temperature in °C'),
        yLabel: tx('Dichte in g/cm³', 'density in g/cm³'),
      });
      // Eis-Ast
      g.save();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X(chartRange[0]), Y(iceDensity(chartRange[0])));
      g.lineTo(X(0), Y(iceDensity(0)));
      g.stroke();
      // Sprung beim Schmelzen
      g.setLineDash([4, 4]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(0), Y(iceDensity(0)));
      g.lineTo(X(0), Y(waterDensity(0)));
      g.stroke();
      g.setLineDash([]);
      // Wasser-Ast
      g.strokeStyle = t.series[5]!;
      g.lineWidth = 3;
      g.beginPath();
      densityCurve(0, Math.min(100, chartRange[1]), 200).forEach((q, i) => (i === 0 ? g.moveTo(X(q.t), Y(q.rho)) : g.lineTo(X(q.t), Y(q.rho))));
      g.stroke();
      g.restore();
      label(tx('Eis', 'ice'), X(-5), Y(iceDensity(-5)) - 8, { align: 'center', size: 11.5, color: t.series[0], weight: 700 });
      label(tx('Wasser', 'water'), X(wideRange ? 60 : 20), Y(waterDensity(wideRange ? 60 : 20)) + 16, { align: 'center', size: 11.5, color: t.series[5], weight: 700 });
      label(tx('+9 % Volumen', '+9 % volume'), X(0) + 6, (Y(iceDensity(0)) + Y(waterDensity(0))) / 2, { size: 11, color: t.text });
      // Marke
      const rho = densityAt(temp);
      g.save();
      g.fillStyle = t.text;
      g.beginPath();
      g.arc(X(temp), Y(rho), 7, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = t.bg;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      hits.push({ id: 'chart', rect: plot, label: tx('Dichte-Diagramm', 'density chart') });
      // Lupe um das Maximum
      const zy = plot.y + plot.h + 48;
      const zoom: Rect = { x: plot.x, y: zy, w: wide ? plot.w * 0.55 : plot.w * 0.44, h: right.y + right.h - zy - 26 };
      if (zoom.h > 60) {
        const zr: [number, number] = [0, 12];
        const zyr: [number, number] = [0.9994, 1.0];
        const zz = axes(zoom, zr, zyr, { xStep: 4, yStep: 0.0002, yDec: 4, xLabel: tx('Lupe: 0 bis 12 °C', 'zoom: 0 to 12 °C'), yLabel: '' });
        g.save();
        g.beginPath();
        g.rect(zoom.x, zoom.y, zoom.w, zoom.h);
        g.clip();
        g.strokeStyle = t.series[5]!;
        g.lineWidth = 2.5;
        g.beginPath();
        densityCurve(0, 12, 120).forEach((q, i) => (i === 0 ? g.moveTo(zz.X(q.t), zz.Y(q.rho)) : g.lineTo(zz.X(q.t), zz.Y(q.rho))));
        g.stroke();
        const tm = maxDensityTemp();
        g.setLineDash([4, 3]);
        g.strokeStyle = t.series[3]!;
        g.beginPath();
        g.moveTo(zz.X(tm), zoom.y);
        g.lineTo(zz.X(tm), zoom.y + zoom.h);
        g.stroke();
        g.setLineDash([]);
        if (temp >= 0 && temp <= 12) {
          g.fillStyle = t.text;
          g.beginPath();
          g.arc(zz.X(temp), zz.Y(rho), 5, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        // läuft „Maximum 4,0 °C“ über den Rand der Lupe, steht dort „Max. 4,0 °C“
        const maxFull = `${tx('Maximum', 'maximum')} ${degC(tm, 1)}`;
        g.font = `700 11px ${t.font}`;
        const maxText = zz.X(tm) + 5 + g.measureText(maxFull).width > zoom.x + zoom.w ? `${tx('Max.', 'max.')} ${degC(tm, 1)}` : maxFull;
        label(maxText, zz.X(tm) + 5, zoom.y + 14, { size: 11, color: t.series[3], weight: 700 });
      }
      // Kennwerte neben der Lupe
      const kx = zoom.x + zoom.w + 14;
      const kw = right.x + right.w - kx - 6;
      if (kw > 110) {
        const lines: Line[] = [
          { text: `ρ = ${ctx.fmt.fixed(rho, 4)} g/cm³`, bold: true },
          { text: `1 kg: ${ctx.fmt.fixed(1000 / rho, 1)} cm³` },
          {
            text: ice
              ? tx('je Molekül vier Brücken', 'four bonds per molecule')
              : tx(`${Math.round(hbFraction(temp) * 100)} % der Brücken (Modell)`, `${Math.round(hbFraction(temp) * 100)} % of bonds (model)`),
          },
        ];
        card({ x: kx, y: zoom.y - 6, w: kw, h: zoom.h + 30 }, ice ? tx('Eis', 'Ice') : tx('Wasser', 'Water'), lines, ice ? t.series[0] : t.series[5]);
      }
    }

    /* -------------------------------------------------------------- */
    /* See                                                             */
    /* -------------------------------------------------------------- */

    function drawLakeView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      const box: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.45 };
      panel(box);
      // Himmel und Luft
      const air = p.luft;
      label(`${tx('Luft', 'Air')}: ${degC(air)}`, box.x + 14, box.y + 24, { size: 14, color: air < 0 ? t.series[0] : air > 15 ? t.series[1] : t.text, weight: 700 });
      label(`${tx('Tag', 'Day')} ${Math.floor(lake.days)}`, box.x + box.w - 14, box.y + 24, { size: 12, align: 'right' });
      if (air < 0) {
        // Schneeflocken
        g.save();
        g.strokeStyle = withAlpha(t.series[0]!, 0.6);
        g.lineWidth = 1.5;
        for (let k = 0; k < 7; k++) {
          const x = box.x + 30 + ((k * 61 + time * 14) % (box.w - 60));
          const y = box.y + 36 + ((k * 17 + time * 9) % 22);
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3;
            g.beginPath();
            g.moveTo(x - Math.cos(ang) * 4, y - Math.sin(ang) * 4);
            g.lineTo(x + Math.cos(ang) * 4, y + Math.sin(ang) * 4);
            g.stroke();
          }
        }
        g.restore();
      } else if (air > 15) {
        g.save();
        g.fillStyle = withAlpha(t.series[3]!, 0.8);
        g.beginPath();
        g.arc(box.x + box.w - 40, box.y + 50, 13, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      const lr: Rect = { x: box.x + 40, y: box.y + 70, w: box.w - 58, h: box.h - 110 };
      drawLake(g, lr, lake, t, time, photo('fisch'));
      // Temperaturen an drei Stellen im See
      if (!frozenSolid(lake)) {
        const top = Math.min(LAKE_N - 1, Math.ceil((lake.ice / LAKE_DEPTH) * LAKE_N) + 1);
        const bottom = LAKE_N - 1 - Math.ceil((lake.iceBottom / LAKE_DEPTH) * LAKE_N) - 1;
        for (const i of [top, Math.round((top + bottom) / 2), bottom]) {
          if (i < 0 || i >= LAKE_N || i < top || i > bottom) continue;
          const y = lr.y + ((i + 0.5) / LAKE_N) * lr.h;
          label(degC(lake.t[i]!, 1), lr.x + lr.w * 0.5, y + 4, { align: 'center', size: 12, color: t.text, weight: 700 });
        }
      }
      // Tiefenskala
      for (let d = 0; d <= LAKE_DEPTH; d += 2) {
        const y = lr.y + (d / LAKE_DEPTH) * lr.h;
        label(`${d} m`, lr.x - 4, y + 4, { size: 10, align: 'right' });
      }
      const bt = bottomTemp(lake);
      const msg = frozenSolid(lake)
        ? tx('Der See ist ganz gefroren – kein Platz für Fische.', 'The lake is frozen solid – no room for fish.')
        : lake.ice > 0.005
          ? tx(`Eisdecke ${ctx.fmt.fixed(lake.ice * 100, 0)} cm, darunter flüssiges Wasser`, `ice cover ${ctx.fmt.fixed(lake.ice * 100, 0)} cm, liquid water below`)
          : lake.iceBottom > 0.005
            ? tx('Eis sammelt sich am Grund!', 'Ice collects at the bottom!')
            : tx('kein Eis', 'no ice');
      label(msg, box.x + 14, box.y + box.h - 14, { size: 12, color: t.text, weight: 600 });
      // Temperaturprofil
      const right: Rect = wide ? { x: box.x + box.w + 10, y: 8, w: W - box.w - 26, h: H - 16 } : { x: 8, y: box.y + box.h + 8, w: W - 16, h: H - box.h - 24 };
      const plot: Rect = { x: right.x + 52, y: right.y + 14, w: right.w - 66, h: right.h * (wide ? 0.5 : 0.42) };
      const tMax = Math.max(25, Math.ceil(Math.max(...lake.t) / 5) * 5);
      const tMin = Math.min(-15, Math.floor(Math.min(0, air) / 5) * 5);
      const { X, Y } = axes(plot, [tMin, tMax], [0, LAKE_DEPTH], { xStep: 10, yStep: 2, xLabel: tx('Temperatur in °C', 'temperature in °C'), yLabel: tx('Tiefe in m', 'depth in m'), flipY: true });
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(4), plot.y);
      g.lineTo(X(4), plot.y + plot.h);
      g.stroke();
      g.strokeStyle = t.series[0]!;
      g.beginPath();
      g.moveTo(X(0), plot.y);
      g.lineTo(X(0), plot.y + plot.h);
      g.stroke();
      g.setLineDash([]);
      // Eis als Band
      if (lake.ice > 0) {
        g.fillStyle = withAlpha(t.series[0]!, 0.15);
        g.fillRect(plot.x, plot.y, plot.w, Y(lake.ice) - plot.y);
      }
      if (lake.iceBottom > 0) {
        g.fillStyle = withAlpha(t.series[0]!, 0.15);
        g.fillRect(plot.x, Y(LAKE_DEPTH - lake.iceBottom), plot.w, plot.y + plot.h - Y(LAKE_DEPTH - lake.iceBottom));
      }
      g.strokeStyle = t.text;
      g.lineWidth = 2.5;
      g.beginPath();
      lake.t.forEach((v, i) => {
        const d = ((i + 0.5) / LAKE_N) * LAKE_DEPTH;
        if (i === 0) g.moveTo(X(v), Y(d));
        else g.lineTo(X(v), Y(d));
      });
      g.stroke();
      g.restore();
      label('4 °C', X(4) + 4, plot.y + 12, { size: 11, color: t.series[3], weight: 700 });
      const lines: Line[] = [];
      if (p.normal) {
        lines.push({
          text: tx(
            'Gedacht: Kälteres Wasser wäre immer schwerer, Eis auch. Das kälteste Wasser sinkt, Eis bildet sich am Grund.',
            'Imagined: colder water would always be heavier, and so would ice. The coldest water sinks, ice forms at the bottom.',
          ),
          bold: true,
        });
      } else if (air < 4) {
        lines.push({
          text: tx(
            'Wasser mit 4 °C ist am dichtesten und liegt am Grund. Kälteres Wasser ist leichter und bleibt oben – dort gefriert es.',
            'Water at 4 °C is densest and lies at the bottom. Colder water is lighter and stays on top – that is where it freezes.',
          ),
        });
      } else {
        lines.push({
          text: tx('Warmes Wasser ist leichter und bleibt oben. Unten bleibt kühleres, dichteres Wasser.', 'Warm water is lighter and stays on top. Cooler, denser water stays at the bottom.'),
        });
      }
      lines.push({
        text: `${tx('Oberfläche', 'Surface')}: ${degC(lake.t[Math.min(LAKE_N - 1, Math.floor((lake.ice / LAKE_DEPTH) * LAKE_N))]!, 1)} · ${tx('Grund', 'bottom')}: ${bt === null ? tx('gefroren', 'frozen') : degC(bt, 1)}`,
        color: t.muted,
      });
      const cy = plot.y + plot.h + 44;
      card(
        { x: right.x, y: cy, w: right.w, h: right.y + right.h - cy },
        p.normal ? tx('Ohne Anomalie', 'Without anomaly') : tx('Dichteanomalie im See', 'Density anomaly in the lake'),
        lines,
        t.series[0],
        air < 0 ? photo('seewinter') : air > 15 ? photo('seesommer') : null,
      );
    }

    /* -------------------------------------------------------------- */
    /* Oberfläche                                                      */
    /* -------------------------------------------------------------- */

    /** Teilchen im Oberflächenbild (Einheiten: Abstand 1) */
    function surfParticles(): { x: number; y: number }[] {
      const out: { x: number; y: number }[] = [];
      for (let r = 0; r < SURF_ROWS; r++) for (let c = 0; c < SURF_COLS; c++) out.push({ x: c + (r % 2 ? 0.5 : 0), y: (r * Math.sqrt(3)) / 2 });
      return out;
    }

    /** Anziehung auf Teilchen i: Summe der Einheitsvektoren zu den Nachbarn (unterste Reihe zählt als Inneres) */
    function pullOn(i: number): { parts: { x: number; y: number }[]; net: { x: number; y: number } } {
      const P = surfParticles();
      const a = P[i]!;
      const parts: { x: number; y: number }[] = [];
      for (const b of P) {
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > 1e-6 && d < 1.05) parts.push({ x: (b.x - a.x) / d, y: (b.y - a.y) / d });
      }
      // Ränder links/rechts und unten wie im Inneren behandeln: fehlende Nachbarn ergänzen, Oberfläche oben bleibt offen
      const dirs = [0, 60, 120, 180, 240, 300].map((deg) => ({ x: Math.cos((deg * Math.PI) / 180), y: Math.sin((deg * Math.PI) / 180) }));
      for (const d of dirs) {
        const has = parts.some((q) => Math.hypot(q.x - d.x, q.y - d.y) < 0.1);
        const up = d.y < -0.1;
        if (!has && !(up && a.y < 0.1)) parts.push(d);
      }
      const net = parts.reduce((s, q) => ({ x: s.x + q.x, y: s.y + q.y }), { x: 0, y: 0 });
      return { parts, net };
    }

    function drawSurfaceView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      const liq = LIQUIDS[p.fl as LiquidId];
      const obj = OBJECTS[p.obj as ObjectId];
      const col = liquidColor(t, LIQ_COLOR[liq.id]);
      // links: Teilchen
      // schmal: unten Balken (0,18 · H) und Infokarte nach Textbedarf, der Rest geht an die beiden Bilder
      const infoLines = surfaceInfoLines(liq, obj);
      const narrowBarsH = H * 0.18;
      const narrowCardH = wide ? 0 : Math.min(H * 0.3, cardNeed(W - 16, infoLines));
      const narrowPics = H - narrowBarsH - narrowCardH - 40;
      // das Bild mit Büroklammer und Tropfen braucht mindestens etwa 160 px
      const narrowRightH = Math.min(H * 0.3, Math.max(narrowPics * 0.5, 160));
      const narrowLeftH = Math.min(H * 0.34, narrowPics - narrowRightH);
      const left: Rect = wide ? { x: 8, y: 8, w: W * 0.44, h: H * 0.6 } : { x: 8, y: 8, w: W - 16, h: narrowLeftH };
      panel(left);
      label(tx('Teilchen an der Oberfläche', 'Particles at the surface'), left.x + 14, left.y + 22, { size: 13, color: t.text, weight: 700 });
      const P = surfParticles();
      const s = Math.min((left.w - 40) / (SURF_COLS - 0.5 + 1), (left.h - 70) / ((SURF_ROWS - 1) * 0.866 + 1));
      const ox = left.x + left.w / 2 - ((SURF_COLS - 0.5) / 2) * s;
      const oy = left.y + 50 + s * 0.5;
      // Flüssigkeit als Fläche
      g.save();
      g.fillStyle = withAlpha(col, 0.25);
      g.fillRect(left.x + 6, oy - s * 0.55, left.w - 12, left.y + left.h - (oy - s * 0.55) - 6);
      g.strokeStyle = withAlpha(col, 0.9);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(left.x + 6, oy - s * 0.55);
      g.lineTo(left.x + left.w - 6, oy - s * 0.55);
      g.stroke();
      g.restore();
      const sel = Math.max(0, Math.min(SURF_COLS * (SURF_ROWS - 1) - 1, p.tn - 1));
      P.forEach((q, i) => {
        const x = ox + q.x * s;
        const y = oy + q.y * s;
        const faded = i >= SURF_COLS * (SURF_ROWS - 1);
        // Kern-Stil: Wassermolekül als Kalotte (O + 2 H), Blickrichtung leicht gedreht je Teilchen
        drawWaterMolecule(g, { x, y, radius: s * 0.3, angle: Math.PI / 2 + ((i * 53) % 7 - 3) * 0.35, colors: colors(), theme: t, alpha: faded ? 0.35 : 1 });
        if (i === sel) {
          g.save();
          g.strokeStyle = t.text;
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(x, y, s * 0.4, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        if (!faded) hits.push({ id: `tn:${i + 1}`, rect: { x: x - s * 0.45, y: y - s * 0.45, w: s * 0.9, h: s * 0.9 }, label: `${tx('Teilchen', 'Particle')} ${i + 1}` });
      });
      // Kräfte auf das markierte Teilchen
      const pull = pullOn(sel);
      const a = P[sel]!;
      const ax = ox + a.x * s;
      const ay = oy + a.y * s;
      const k = (s * 0.75 * liq.gamma) / 72.8 + s * 0.2;
      for (const q of pull.parts) drawArrow(g, ax, ay, ax + q.x * k, ay + q.y * k, withAlpha(t.series[4]!, 0.85), 2.5);
      const netLen = Math.hypot(pull.net.x, pull.net.y);
      if (netLen > 0.05) drawArrow(g, ax, ay, ax + pull.net.x * k, ay + pull.net.y * k, t.series[1]!, 5);
      const atTop = sel < SURF_COLS;
      label(
        atTop ? tx('an der Oberfläche: Zug nach innen', 'at the surface: pulled inwards') : tx('im Inneren: Kräfte heben sich auf', 'inside: forces cancel out'),
        left.x + 14,
        left.y + left.h - 12,
        { size: 12, color: atTop ? t.series[1] : t.text, weight: 600 },
      );
      // rechts oben: Gefäß mit Gegenstand
      const right: Rect = wide ? { x: left.x + left.w + 10, y: 8, w: W - left.w - 26, h: H * 0.6 } : { x: 8, y: left.y + left.h + 8, w: W - 16, h: narrowRightH };
      panel(right);
      label(obj.name[lang()], right.x + 14, right.y + 22, { size: 13, color: t.text, weight: 700 });
      const vx = right.x + 18;
      const vw = right.w * 0.62 - 18;
      const vTop = right.y + right.h * 0.36;
      const vBot = right.y + right.h - 18;
      const fl = floats(obj, liq);
      const ratio = supportOf(obj, liq) / weightOf(obj);
      g.save();
      // Flüssigkeit mit Delle unter dem Gegenstand
      const cx = vx + vw / 2;
      const ow = Math.min(vw * 0.6, obj.id === 'laeufer' ? 90 : 130);
      const dip = fl ? Math.min(14, 10 / Math.max(1, ratio) + 3) : 0;
      g.fillStyle = withAlpha(col, 0.35);
      g.beginPath();
      g.moveTo(vx, vTop);
      g.lineTo(cx - ow * 0.7, vTop);
      g.quadraticCurveTo(cx - ow * 0.5, vTop + dip, cx, vTop + dip);
      g.quadraticCurveTo(cx + ow * 0.5, vTop + dip, cx + ow * 0.7, vTop);
      g.lineTo(vx + vw, vTop);
      g.lineTo(vx + vw, vBot);
      g.lineTo(vx, vBot);
      g.closePath();
      g.fill();
      g.strokeStyle = withAlpha(col, 0.9);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(vx, vTop);
      g.lineTo(cx - ow * 0.7, vTop);
      g.quadraticCurveTo(cx - ow * 0.5, vTop + dip, cx, vTop + dip);
      g.quadraticCurveTo(cx + ow * 0.5, vTop + dip, cx + ow * 0.7, vTop);
      g.lineTo(vx + vw, vTop);
      g.stroke();
      // Gefäß
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.beginPath();
      g.moveTo(vx, vTop - 30);
      g.lineTo(vx, vBot);
      g.lineTo(vx + vw, vBot);
      g.lineTo(vx + vw, vTop - 30);
      g.stroke();
      g.restore();
      const oyObj = fl ? vTop + dip - 3 : vBot - 6;
      const metal = mixColor(t.text, t.bg, 0.35);
      if (obj.id === 'klammer') drawClip(g, cx, oyObj - (fl ? 2 : 0), ow * 0.9, metal, photo('klammer'));
      else if (obj.id === 'nadel') drawNeedle(g, cx, oyObj, ow, metal);
      else drawSkater(g, cx, oyObj + 2, ow, withAlpha(t.text, 0.75));
      label(fl ? tx('wird getragen', 'is carried') : tx('sinkt', 'sinks'), cx, right.y + 44, { align: 'center', size: 13, color: fl ? t.series[2] : t.series[1], weight: 800 });
      // Pipette mit Tropfen
      const px = right.x + right.w * 0.82;
      const tip = right.y + right.h * 0.5;
      const rpx = dropRadius(liq) * 6;
      drawPipette(g, px, right.y + 50, tip, rpx, t, col);
      label(`${ctx.fmt.fixed(dropsPerMl(liq), 0)} ${tx('Tropfen', 'drops')}`, px, tip + 2 * rpx + 20, { align: 'center', size: 12, color: t.text, weight: 700 });
      label(tx('je mL', 'per mL'), px, tip + 2 * rpx + 35, { align: 'center', size: 11 });
      // unten: Balken der Oberflächenspannung
      const bars: Rect = wide ? { x: 8, y: left.y + left.h + 8, w: W * 0.5, h: H - left.h - 24 } : { x: 8, y: right.y + right.h + 8, w: W - 16, h: narrowBarsH };
      panel(bars);
      label(tx('Oberflächenspannung bei 20 °C (mN/m)', 'Surface tension at 20 °C (mN/m)'), bars.x + 12, bars.y + 18, { size: 12, color: t.text, weight: 700 });
      const rowH = (bars.h - 28) / LIQUID_IDS.length;
      // Namensspalte so breit wie der längste Name (z. B. „water with washing-up liquid“), höchstens 58 %
      g.font = `700 11.5px ${t.font}`;
      const longest = Math.max(...LIQUID_IDS.map((id) => g.measureText(LIQUIDS[id].name[lang()]).width));
      const nameW = Math.min(Math.max(170, longest + 14), bars.w * 0.58, Math.max(bars.w * 0.42, longest + 14));
      LIQUID_IDS.forEach((id, i) => {
        const q = LIQUIDS[id];
        const y = bars.y + 26 + i * rowH;
        const bw = ((bars.w - nameW - 60) * q.gamma) / 75;
        const on = id === liq.id;
        label(q.name[lang()], bars.x + 12, y + rowH * 0.65, { size: Math.min(11.5, rowH * 0.7), color: on ? t.text : t.muted, weight: on ? 700 : 500 });
        g.save();
        g.fillStyle = withAlpha(liquidColor(t, LIQ_COLOR[id]), on ? 0.9 : 0.4);
        roundRect(g, bars.x + nameW, y + rowH * 0.18, Math.max(2, bw), rowH * 0.64, 3);
        g.fill();
        g.restore();
        label(ctx.fmt.fixed(q.gamma, 1), bars.x + nameW + bw + 6, y + rowH * 0.65, { size: Math.min(11.5, rowH * 0.7), color: t.text });
        hits.push({ id: `fl:${id}`, rect: { x: bars.x, y, w: bars.w, h: rowH }, label: `${q.name[lang()]}: ${ctx.fmt.fixed(q.gamma, 1)} mN/m` });
      });
      {
        const cx2 = wide ? bars.x + bars.w + 10 : 8;
        const cy2 = wide ? bars.y : bars.y + bars.h + 8;
        card(
          { x: cx2, y: cy2, w: wide ? W - cx2 - 8 : W - 16, h: wide ? bars.h : H - cy2 - 8 },
          liq.name[lang()],
          infoLines,
          fl ? t.series[2] : t.series[1],
          liq.id === 'spuelmittel' ? photo('spuelmittel') : null,
        );
      }
    }

    /** Textzeilen der Infokarte in der Ansicht „Oberfläche“ */
    function surfaceInfoLines(liq: (typeof LIQUIDS)[LiquidId], obj: (typeof OBJECTS)[ObjectId]): Line[] {
      return [
        { text: liq.why[lang()] },
        { text: `${tx('Tragkraft', 'Support')} ${ctx.fmt.fixed(supportOf(obj, liq), 1)} mN · ${tx('Gewicht', 'weight')} ${ctx.fmt.fixed(weightOf(obj), 2)} mN`, bold: true },
        { text: tx(`Tropfen: ${ctx.fmt.fixed(dropMass(liq) * 1000, 0)} mg`, `Drop: ${ctx.fmt.fixed(dropMass(liq) * 1000, 0)} mg`), color: th().muted },
      ];
    }

    /* -------------------------------------------------------------- */
    /* Lösen                                                           */
    /* -------------------------------------------------------------- */

    function drawSolveView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      const lm = p.lm as SolventId;
      const sol = SOLVENTS[lm];
      const box: Rect = wide ? { x: 8, y: 8, w: W * 0.66, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.56 };
      panel(box);
      const eq = 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)';
      label(`${tx('Kochsalz in', 'Table salt in')} ${sol.name[lang()]}`, box.x + 14, box.y + 22, { size: 14, color: t.text, weight: 700 });
      // Gleichung rechts nur, wenn sie neben den Titel passt
      g.font = `700 14px ${t.font}`;
      const titleW = g.measureText(`${tx('Kochsalz in', 'Table salt in')} ${sol.name[lang()]}`).width;
      g.font = `600 12px ${t.font}`;
      if (lm === 'wasser' && titleW + g.measureText(eq).width + 40 < box.w) label(eq, box.x + box.w - 14, box.y + 22, { size: 12, align: 'right', color: t.text });
      const inner: Rect = { x: box.x + 10, y: box.y + 34, w: box.w - 20, h: box.h - 60 };
      const u = Math.min(inner.w / BOX.w, inner.h / BOX.h);
      const ox = inner.x + (inner.w - BOX.w * u) / 2;
      const oy = inner.y + (inner.h - BOX.h * u) / 2;
      g.save();
      g.fillStyle = withAlpha(liquidColor(t, lm === 'wasser' ? 0 : lm === 'ethanol' ? 5 : 4), 0.12 * solve.evap + 0.02);
      roundRect(g, ox, oy, BOX.w * u, BOX.h * u, 10);
      g.fill();
      g.restore();
      const alpha = Math.max(0, solve.evap);
      // Lösemittel
      for (const m of solve.mols) {
        if (alpha <= 0.02) break;
        if (lm === 'wasser') {
          drawWater(g, waterAt(m.x / 0.85, m.y / 0.85, m.a), ox, oy, {
            colors: colors(),
            theme: t,
            font: t.font,
            u: u * 0.85,
            alpha: alpha * (m.ion >= 0 ? 1 : 0.75),
            partials: p.tl && m.ion >= 0 ? { plus: plusCol(), minus: minusCol() } : undefined,
          });
        } else drawChainMol(g, lm, ox + m.x * u, oy + m.y * u, m.a, u * 0.55, colors(), t, alpha * 0.8);
      }
      // Ionen
      const ir = u * 0.95;
      for (const q of solve.ions) {
        if (q.free && lm === 'wasser') {
          g.save();
          g.strokeStyle = withAlpha(t.series[2]!, 0.35 * alpha);
          g.setLineDash([3, 4]);
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(ox + q.x * u, oy + q.y * u, 2.4 * u * 1.35, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        drawIon(g, ox + q.x * u, oy + q.y * u, q.kind === 'na' ? ir * 0.75 : ir, q.kind, colors(), t, t.font);
      }
      const n = dissolvedIons(solve);
      label(
        solve.evaporating
          ? solve.evap <= 0
            ? tx('eingedampft: Das Salz ist wieder da.', 'evaporated: the salt is back.')
            : tx('Das Lösemittel verdampft …', 'The solvent evaporates …')
          : `${tx('gelöste Ionen', 'dissolved ions')}: ${n} / ${solve.ions.length}`,
        box.x + 14,
        box.y + box.h - 12,
        { size: 12, color: t.text, weight: 600 },
      );
      // rechte Spalte
      const colX = wide ? box.x + box.w + 10 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      const y = wide ? 8 : box.y + box.h + 8;
      const lines: Line[] = [
        { text: sol.why[lang()] },
        {
          text: `${tx('Löslichkeit bei 20 °C', 'Solubility at 20 °C')}: ${sol.solubility > 0 ? `${ctx.fmt.fixed(sol.solubility, sol.solubility < 10 ? 2 : 0)} g/L` : tx('praktisch unlöslich', 'practically insoluble')}`,
          bold: true,
        },
      ];
      if (lm === 'wasser') {
        lines.push({ text: tx('Na⁺: Die O-Atome (δ−) zeigen zum Ion.', 'Na⁺: the O atoms (δ−) point to the ion.'), swatch: t.series[0] });
        lines.push({ text: tx('Cl⁻: Je ein H-Atom (δ+) zeigt zum Ion.', 'Cl⁻: one H atom (δ+) each points to the ion.'), swatch: t.series[1] });
        lines.push({ text: tx('Gestrichelt: Hydrathülle (in Wirklichkeit etwa sechs Moleküle, räumlich).', 'Dashed: hydration shell (really about six molecules, in 3D).'), color: t.muted });
      }
      lines.push({ text: tx('Beim Eindampfen bilden die Ionen wieder einen Kristall.', 'When evaporated, the ions form a crystal again.'), color: t.muted });
      card({ x: colX, y, w: colW, h: H - y - 8 }, tx('Lösen auf Teilchenebene', 'Dissolving at particle level'), lines, t.series[2]);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    let task: WaterTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
      let y = pad;
      hits = [];
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      const lvl = task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level');
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${lvl}${task.predict ? tx(' · erst vermuten', ' · predict first') : ''}`, pad, y);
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
        g.fillStyle = t.series[1]!;
        g.fillText(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), pad, y);
        y += 24;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 19 : 23}px ${t.font}`;
        g.fillStyle = verdict ? t.series[2]! : t.series[1]!;
        y = wrapText(verdict ? tx('Richtig!', 'Correct!') : tx('Noch nicht. Versuch es noch einmal.', 'Not yet. Try again.'), pad, y, maxW, narrow ? 24 : 30) + 4;
        if (verdict || tries >= 2) {
          g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
          g.fillStyle = t.text;
          g.fillText(`${tx('Lösung', 'Solution')}:`, pad, y);
          y += 20;
          g.font = `500 ${narrow ? 13 : 14}px ${t.font}`;
          y = wrapText(task.solution[lang()], pad, y, maxW, (narrow ? 13 : 14) * 1.4) + 6;
          const room = H - y - 40;
          if (task.show && room >= 90) drawTaskPicture(task.show, { x: pad, y, w: Math.min(maxW, 420), h: Math.min(room, 170) });
        }
      }
      const n = Math.min(10, score.all);
      const sx = W / 2 - 90;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * 20, H - 20, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[1]!) : withAlpha(t.muted, 0.25);
        g.fill();
      }
    }

    /** kleines Bild zur Lösung */
    function drawTaskPicture(kind: NonNullable<WaterTask['show']>, r: Rect): void {
      const g = surface.g;
      const t = th();
      panel(r);
      if (kind === 'ice') drawPicture(pictureAt(-5), r, { hb: true, partials: false, ice: true });
      else if (kind === 'lake') {
        const l = lakeAfter(-8, false);
        drawLake(g, { x: r.x + 12, y: r.y + 12, w: r.w - 24, h: r.h - 24 }, l, t, 0, photo('fisch'));
      } else if (kind === 'clip') {
        const y = r.y + r.h * 0.5;
        g.save();
        g.fillStyle = withAlpha(liquidColor(t, 0), 0.35);
        g.fillRect(r.x + 10, y, r.w - 20, r.h * 0.5 - 10);
        g.restore();
        drawClip(g, r.x + r.w / 2, y - 2, Math.min(140, r.w * 0.5), mixColor(t.text, t.bg, 0.35), photo('klammer'));
      } else {
        const s = solveAfter('wasser', 4);
        const u = Math.min((r.w - 20) / BOX.w, (r.h - 20) / BOX.h);
        const ox = r.x + (r.w - BOX.w * u) / 2;
        const oy = r.y + (r.h - BOX.h * u) / 2;
        for (const m of s.mols) drawWater(g, waterAt(m.x / 0.85, m.y / 0.85, m.a), ox, oy, { colors: colors(), theme: t, font: t.font, u: u * 0.85, alpha: m.ion >= 0 ? 1 : 0.4 });
        for (const q of s.ions) drawIon(g, ox + q.x * u, oy + q.y * u, q.kind === 'na' ? u * 0.7 : u * 0.95, q.kind, colors(), t, t.font);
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
      ctx.announce(r ? tx('Richtig!', 'Correct!') : tx('Noch nicht richtig.', 'Not right yet.'));
    }

    /* -------------------------------------------------------------- */
    /* Tippen, Ziehen, Tastatur                                        */
    /* -------------------------------------------------------------- */

    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tempFromX = (x: number): number => {
      if (!chartRect) return p.temp;
      const v = chartRange[0] + ((x - chartRect.x) / chartRect.w) * (chartRange[1] - chartRange[0]);
      return Math.round(Math.max(-10, Math.min(100, v)));
    };

    surface.addTarget({
      contains: (x, y) => mode() === 'dichte' && !!chartRect && inRect(chartRect, x, y),
      pointerDown: (e: SurfacePointer) => {
        ctx.set({ temp: tempFromX(e.px) });
        return true;
      },
      pointerMove: (e: SurfacePointer) => {
        ctx.set({ temp: tempFromX(e.px) });
      },
      pointerUp: () => {
        ctx.announce(`${degC(p.temp)}: ${ctx.fmt.fixed(densityAt(p.temp), 4)} g/cm³`);
      },
      hover: () => {},
      wheel: () => false,
    });

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'tn') {
        ctx.set({ tn: Number(val) });
        const atTop = Number(val) <= SURF_COLS;
        ctx.announce(
          atTop ? tx('Teilchen an der Oberfläche: Zug nach innen', 'Particle at the surface: pulled inwards') : tx('Teilchen im Inneren: Kräfte heben sich auf', 'Particle inside: forces cancel out'),
        );
      } else if (kind === 'fl') {
        ctx.set({ fl: val as LiquidId });
        ctx.announce(LIQUIDS[val as LiquidId].name[lang()]);
      }
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (h.id !== 'chart' && inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });

    const keyTargets = () => {
      const list: KeyTarget[] = hits.filter((h) => h.id !== 'chart').map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => tap(h.id) }));
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse und Beschreibung                                     */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['rho', 'vol', 'hbn', 'tage', 'oben', 'grund', 'eis', 'gamma', 'trag', 'tropfen', 'ionen', 'score']) show(k, null);
      if (m === 'dichte') {
        const rho = densityAt(p.temp);
        show('rho', `${ctx.fmt.fixed(rho, 4)} g/cm³`);
        show('vol', `${ctx.fmt.fixed(1000 / rho, 1)} cm³`);
        show('hbn', ctx.fmt.fixed(bondsPerMolecule(pictureAt(p.temp)), 1));
      } else if (m === 'see') {
        show('tage', String(Math.floor(lake.days)));
        const top = Math.min(LAKE_N - 1, Math.floor((lake.ice / LAKE_DEPTH) * LAKE_N));
        show('oben', degC(lake.t[top]!, 1));
        const bt = bottomTemp(lake);
        show('grund', bt === null ? tx('gefroren', 'frozen') : degC(bt, 1));
        show('eis', `${ctx.fmt.fixed(lake.ice * 100, 0)} cm`);
      } else if (m === 'oberflaeche') {
        const liq = LIQUIDS[p.fl as LiquidId];
        const obj = OBJECTS[p.obj as ObjectId];
        show('gamma', `${ctx.fmt.fixed(liq.gamma, 1)} mN/m`);
        show('trag', `${ctx.fmt.fixed(supportOf(obj, liq), 1)} mN / ${ctx.fmt.fixed(weightOf(obj), 2)} mN`);
        show('tropfen', ctx.fmt.fixed(dropsPerMl(liq), 0));
      } else if (m === 'loesen') show('ionen', `${dissolvedIons(solve)} / ${solve.ions.length}`);
      else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    function describe(): string {
      const m = mode();
      if (m === 'dichte') {
        const rho = densityAt(p.temp);
        return tx(
          `${p.temp < 0 ? 'Eis' : 'Wasser'} bei ${degC(p.temp)}: Dichte ${ctx.fmt.fixed(rho, 4)} g/cm³. Größte Dichte bei ${degC(maxDensityTemp(), 1)}. Beim Gefrieren wächst das Volumen um ${ctx.fmt.fixed((freezeExpansion() - 1) * 100, 0)} %.`,
          `${p.temp < 0 ? 'Ice' : 'Water'} at ${degC(p.temp)}: density ${ctx.fmt.fixed(rho, 4)} g/cm³. Greatest density at ${degC(maxDensityTemp(), 1)}. When freezing, the volume grows by ${ctx.fmt.fixed((freezeExpansion() - 1) * 100, 0)} %.`,
        );
      }
      if (m === 'see') {
        const bt = bottomTemp(lake);
        return tx(
          `Luft ${degC(p.luft)}, Tag ${Math.floor(lake.days)}. Eisdecke ${ctx.fmt.fixed(lake.ice * 100, 0)} cm, Grund ${bt === null ? 'gefroren' : degC(bt, 1)}.`,
          `Air ${degC(p.luft)}, day ${Math.floor(lake.days)}. Ice cover ${ctx.fmt.fixed(lake.ice * 100, 0)} cm, bottom ${bt === null ? 'frozen' : degC(bt, 1)}.`,
        );
      }
      if (m === 'oberflaeche') {
        const liq = LIQUIDS[p.fl as LiquidId];
        const obj = OBJECTS[p.obj as ObjectId];
        const fl = floats(obj, liq);
        return tx(
          `${liq.name.de}: ${ctx.fmt.fixed(liq.gamma, 1)} mN/m. ${obj.name.de} ${fl ? 'wird getragen' : 'sinkt'}.`,
          `${liq.name.en}: ${ctx.fmt.fixed(liq.gamma, 1)} mN/m. ${obj.name.en} ${fl ? 'is carried' : 'sinks'}.`,
        );
      }
      if (m === 'loesen') {
        return tx(
          `Kochsalz in ${SOLVENTS[p.lm as SolventId].name.de}: ${dissolvedIons(solve)} von ${solve.ions.length} Ionen gelöst.`,
          `Table salt in ${SOLVENTS[p.lm as SolventId].name.en}: ${dissolvedIons(solve)} of ${solve.ions.length} ions dissolved.`,
        );
      }
      return task.text[lang()];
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
        // See: beim Abspielen nur die Luft ändern, sonst Zustand neu berechnen
        if (fresh || changed.has('normal') || (changed.has('luft') && !ctx.clock.playing)) lake = lakeAfter(p.luft, p.normal);
        if (fresh || changed.has('lm')) solve = solveAfter(p.lm as SolventId, 5);
        const m = mode();
        const key = { dichte: 'canvasDichte', see: 'canvasSee', oberflaeche: 'canvasOberflaeche', loesen: 'canvasLoesen', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', `${ctx.t(key)}. ${describe()}`);
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'herbst') {
          lake = lakeStart(p.normal);
          ctx.announce(tx('Herbst: Der See ist überall 10 °C warm.', 'Autumn: the lake is 10 °C everywhere.'));
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'neu') {
          solve = solveStart(p.lm as SolventId);
          ctx.announce(tx('Neuer Salzkristall', 'New salt crystal'));
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'eindampfen') {
          solve.evaporating = true;
          if (prefersReducedMotion()) {
            for (let k = 0; k < 400; k++) solveStep(solve, p.lm as SolventId, 0.05);
          } else ctx.clock.play();
          ctx.announce(tx('Das Lösemittel verdampft.', 'The solvent evaporates.'));
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'see') {
          // vier Tage je Sekunde
          for (let k = 0; k < 4; k++) lakeStep(lake, p.luft, d);
          updateReadouts();
        } else if (m === 'loesen') {
          solveStep(solve, p.lm as SolventId, d);
          updateReadouts();
        } else if (m !== 'dichte') ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        chartRect = null;
        if (m === 'dichte') drawDensityView(W, H);
        else if (m === 'see') drawLakeView(W, H);
        else if (m === 'oberflaeche') drawSurfaceView(W, H);
        else if (m === 'loesen') drawSolveView(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
