import { defineSimulation, drawCard, drawPhotoRow, measureSubText, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { atomColor, drawTestTube, liquidColor, mixColor, readAtomColors, readIndicatorColors, type AtomColors, type ChemTheme, type IndicatorPalette } from '../../../sim-core/chem';
import type { SurfacePointer } from '../../../sim-core/surface';
import { drawComplex, drawSchematic, modelExtent, PITCH0, YAW0, type ModelOptions } from './draw';
import {
  BEST_REAGENT,
  CHELATE_PAIRS,
  chargeSum,
  chelateEquation,
  chelateExchange,
  checkTask,
  COMPLEX_IDS,
  COMPLEXES,
  complexCharge,
  complexFormula,
  complexName,
  coordinationNumber,
  denticity,
  EXCHANGE_IDS,
  freeMetalFraction,
  GEOMETRY_ANGLE,
  GEOMETRY_NAMES,
  LIGANDS,
  lgBeta,
  lgBetaTotal,
  makeTask,
  overallEquation,
  PROBE_IDS,
  PROBES,
  prettyEquation,
  REAGENT_IDS,
  REAGENTS,
  roman,
  speciation,
  speciesFormula,
  SYSTEMS,
  testResult,
  type ChelatePairId,
  type Complex,
  type ComplexId,
  type ExchangeSystem,
  type ProbeId,
  type ReagentId,
  type SolutionColor,
  type SystemId,
  type Task,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'aufbau' | 'austausch' | 'chelat' | 'nachweis' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string; size?: number };
type Hit = { id: string; rect: Rect; label: string };

const SPIN = 0.4;
/** Größtes Verhältnis Ligand : Metall auf dem Regler */
const RATIO_MAX = 20;

/** Fotos zu den Stoffen, in denen der Komplex vorkommt (Foto ersetzt keine Rechnung). */
const COMPLEX_PHOTOS: Record<string, { key: string; cap: Record<'de' | 'en', string> }> = {
  'cu-aqua': { key: 'cuso4', cap: { de: 'Kupfersulfat-Kristalle', en: 'Copper sulfate crystals' } },
  'ag-ammin': { key: 'spiegel', cap: { de: 'Silberspiegel im Reagenzglas', en: 'Silver mirror in a test tube' } },
  cocl4: { key: 'cobalt', cap: { de: 'Cobaltchlorid-Papier', en: 'Cobalt chloride paper' } },
};

export default defineSimulation({
  id: 'komplexe',
  images: {
    cuso4: 'kupfersulfat.webp',
    spiegel: 'silberspiegel.webp',
    cobalt: 'cobaltchlorid-papier.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'aufbau' || v.mode === 'chelat',
  layout: { aspect: 1.55, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Structure') },
        { value: 'austausch', label: L('Ligandenaustausch', 'Ligand exchange') },
        { value: 'chelat', label: L('Chelateffekt', 'Chelate effect') },
        { value: 'nachweis', label: L('Nachweise', 'Tests') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'aufbau',
    },
    {
      key: 'k',
      type: 'choice',
      label: L('Komplex', 'Complex'),
      options: COMPLEX_IDS.map((id) => ({ value: id, label: L(plainFormula(COMPLEXES[id]), plainFormula(COMPLEXES[id])) })),
      default: 'cu-ammin',
      visibleIf: (v) => v.mode === 'aufbau',
    },
    {
      key: 'dat',
      type: 'boolean',
      label: L('Bindung als Pfeil: Elektronenpaar → Zentralion', 'Bond as arrow: electron pair → central ion'),
      default: true,
      visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'chelat',
    },
    { key: 'pol', type: 'boolean', label: L('Gestalt als Körper zeigen (Oktaeder …)', 'Show shape as solid (octahedron …)'), default: false, visibleIf: (v) => v.mode === 'aufbau' },
    {
      key: 'sys',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: EXCHANGE_IDS.map((id) => ({ value: id, label: SYSTEMS[id].name })),
      default: 'cu-nh3',
      visibleIf: (v) => v.mode === 'austausch',
    },
    {
      key: 'r',
      type: 'number',
      label: L('Zugabe: Ligand-Teilchen je Metall-Ion', 'Added: ligand particles per metal ion'),
      min: 0,
      max: RATIO_MAX,
      step: 0.1,
      default: 2,
      visibleIf: (v) => v.mode === 'austausch',
    },
    {
      key: 'ch',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: [
        { value: 'ni', label: CHELATE_PAIRS.ni.name },
        { value: 'cu', label: CHELATE_PAIRS.cu.name },
      ],
      default: 'ni',
      visibleIf: (v) => v.mode === 'chelat',
    },
    {
      key: 'pr',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: PROBE_IDS.map((id) => ({ value: id, label: L(`${PROBES[id].ion} · ${PROBES[id].salt.de}`, `${PROBES[id].ion} · ${PROBES[id].salt.en}`) })),
      default: 'fe3',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    {
      key: 're',
      type: 'choice',
      label: L('Reagenz', 'Reagent'),
      options: REAGENT_IDS.map((id) => ({ value: id, label: REAGENTS[id].name })),
      default: 'scn',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'more', label: L('Mehr zugeben (+1)', 'Add more (+1)'), primary: true, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'empty', label: L('Von vorn (nichts zugegeben)', 'Start again (nothing added)'), visibleIf: (v) => v.mode === 'austausch' },
    { id: 'view', label: L('Ansicht zurückdrehen', 'Reset rotation'), visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'chelat' },
    { id: 'best', label: L('Passendes Reagenz wählen', 'Choose the matching reagent'), visibleIf: (v) => v.mode === 'nachweis' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'aufbau'
      ? L('Ziehe am Modell, um es zu drehen. Rechts: Ladung, Koordinationszahl und Name.', 'Drag the model to rotate it. Right: charge, coordination number and name.')
      : v.mode === 'austausch'
        ? L('Gib nach und nach Ligand zu und beobachte Farbe, Teilchen und Anteile.', 'Add ligand step by step and watch colour, particles and fractions.')
        : v.mode === 'chelat'
          ? L('Gleich viele bindende Atome – aber der Chelatligand hält das Metall-Ion viel fester.', 'The same number of binding atoms – but the chelating ligand holds the metal ion much more tightly.')
          : v.mode === 'nachweis'
            ? L('Wähle Probe und Reagenz – oder tippe ein Feld in der Tabelle an.', 'Choose sample and reagent – or tap a cell in the table.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Name', 'Name') },
    { key: 'zi', label: L('Zentralion', 'Central ion') },
    { key: 'kz', label: L('Koordinationszahl', 'Coordination number') },
    { key: 'geo', label: L('Gestalt', 'Shape') },
    { key: 'lad', label: L('Ladung des Komplexes', 'Charge of the complex') },
    { key: 'verh', label: L('Ligand : Metall', 'Ligand : metal') },
    { key: 'haupt', label: L('Häufigstes Teilchen', 'Most common particle') },
    { key: 'nbar', label: L('Gebundene Liganden (Mittel)', 'Bound ligands (mean)') },
    { key: 'lgb', label: L('lg β (einzähnig / Chelat)', 'lg β (monodentate / chelate)') },
    { key: 'kaus', label: L('K des Austauschs', 'K of the exchange') },
    { key: 'beob', label: L('Beobachtung', 'Observation') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'tetraammin', label: L('Tetraammindiaquakupfer(II): tiefblau', 'Tetraamminediaquacopper(II): deep blue'), values: { mode: 'aufbau', k: 'cu-ammin', dat: true, pol: false } },
    { id: 'aqua', label: L('Hexaaquakupfer(II) mit Oktaeder', 'Hexaaquacopper(II) with octahedron'), values: { mode: 'aufbau', k: 'cu-aqua', dat: true, pol: true } },
    { id: 'silber', label: L('Diamminsilber(I): linear', 'Diamminesilver(I): linear'), values: { mode: 'aufbau', k: 'ag-ammin', dat: true, pol: false } },
    { id: 'cobalt', label: L('Tetrachloridocobaltat(II): tetraedrisch', 'Tetrachloridocobaltate(II): tetrahedral'), values: { mode: 'aufbau', k: 'cocl4', dat: true, pol: true } },
    { id: 'blutlaugensalz', label: L('Hexacyanidoferrat(II): Anion', 'Hexacyanidoferrate(II): anion'), values: { mode: 'aufbau', k: 'fecn6-4', dat: false, pol: false } },
    { id: 'cisplatin', label: L('cis-Platin: quadratisch-planar', 'Cisplatin: square planar'), values: { mode: 'aufbau', k: 'cisplatin', dat: true, pol: true } },
    { id: 'edta', label: L('EDTA umklammert Ca²⁺', 'EDTA grips Ca²⁺'), values: { mode: 'aufbau', k: 'ca-edta', dat: true, pol: false } },
    { id: 'kupferammoniak', label: L('Austausch: Kupfer + Ammoniak', 'Exchange: copper + ammonia'), values: { mode: 'austausch', sys: 'cu-nh3', r: 2 } },
    { id: 'rhodanid', label: L('Austausch: Eisen(III) + Thiocyanat', 'Exchange: iron(III) + thiocyanate'), values: { mode: 'austausch', sys: 'fe-scn', r: 5 } },
    { id: 'chelat', label: L('Chelateffekt: Nickel mit en', 'Chelate effect: nickel with en'), values: { mode: 'chelat', ch: 'ni', dat: true } },
    { id: 'eisen', label: L('Nachweis: Fe³⁺ mit Thiocyanat', 'Test: Fe³⁺ with thiocyanate'), values: { mode: 'nachweis', pr: 'fe3', re: 'scn' } },
    { id: 'berlinerblau', label: L('Nachweis: Berliner Blau', 'Test: Prussian blue'), values: { mode: 'nachweis', pr: 'fe3', re: 'gelb' } },
    { id: 'eisenammoniak', label: L('Eisen(III) + Ammoniak: kein Komplex', 'Iron(III) + ammonia: no complex'), values: { mode: 'nachweis', pr: 'fe3', re: 'nh3' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Komplexverbindungen',
      canvasBuild: 'Drehbares Modell eines Komplexes mit Zentralion, Liganden und koordinativen Bindungen; daneben Formel, Ladung, Koordinationszahl und Name',
      canvasExchange: 'Becherglas mit der Lösung, Teilchenbild des häufigsten Komplexes und Diagramm der Anteile beim Ligandenaustausch',
      canvasChelate: 'Chelatkomplex als Modell und Vergleich der Stabilität mit dem einzähnigen Liganden',
      canvasTest: 'Reagenzglasversuch vor und nach Zugabe des Reagenzes mit Beobachtung und Reaktionsgleichung; Tabelle aller Kombinationen',
      canvasQuiz: 'Übungsaufgabe zu Komplexverbindungen',
    },
    en: {
      canvas: 'Complex compounds',
      canvasBuild: 'Rotatable model of a complex with central ion, ligands and coordinate bonds; next to it formula, charge, coordination number and name',
      canvasExchange: 'Beaker with the solution, particle picture of the most common complex and chart of the fractions during ligand exchange',
      canvasChelate: 'Chelate complex as a model and comparison of stability with the monodentate ligand',
      canvasTest: 'Test-tube experiment before and after adding the reagent with observation and equation; table of all combinations',
      canvasQuiz: 'Practice task on complex compounds',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(780, 500);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;

    let atomCols: AtomColors = readAtomColors();
    let palette: IndicatorPalette = readIndicatorColors();
    let colsDark = ctx.theme.dark;
    const refreshColors = () => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        palette = readIndicatorColors();
        colsDark = ctx.theme.dark;
      }
    };

    let yaw = YAW0;
    let pitch = PITCH0;
    let hits: Hit[] = [];
    let dragAreas: Rect[] = [];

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

    /** Formel mit Unterstrich-Indizes zeichnen; gibt die Breite zurück */
    function formula(t: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; maxW?: number } = {}): number {
      const g = surface.g;
      const style = { size: o.size ?? 14, family: th().font, color: o.color ?? th().text, align: o.align ?? ('left' as CanvasTextAlign), weight: o.weight ?? 700 };
      if (o.maxW) {
        const w = measureSubText(g, idx(t), style);
        if (w > o.maxW) style.size = Math.max(9, (style.size * o.maxW) / w);
      }
      return subText(g, idx(t), x, y, style);
    }

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      for (const para of text.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next.replace(/_/g, '')).width > maxW && line) {
            out.push(line);
            line = word;
          } else line = next;
        }
        if (line) out.push(line);
      }
      g.restore();
      return out;
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const ln of splitLines(t, maxW, g.font)) {
        g.fillText(ln, x, y);
        y += lh;
      }
      return y;
    }

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const rows: (Line & { indent: boolean; lh: number })[] = [];
      for (const ln of lines) {
        const size = ln.size ?? 12;
        const font = `${ln.bold ? 700 : 500} ${size}px ${t.font}`;
        const maxW = r.w - 2 * pad - (ln.swatch ? 18 : 0);
        splitLines(ln.text, maxW, font).forEach((part, i) => rows.push({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch, lh: size + 5 }));
      }
      const need = 38 + rows.reduce((s, x) => s + x.lh, 0);
      r = { ...r, h: Math.min(r.h, need) };
      drawCard(g, r, t, accent ?? t.series[0]);
      let y = r.y + pad + 12;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 6;
      for (const ln of rows) {
        y += ln.lh;
        if (y > r.y + r.h - 3) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.save();
          g.fillStyle = ln.swatch;
          g.strokeStyle = withAlpha(t.text, 0.35);
          g.beginPath();
          g.arc(x + 6, y - 4, 6, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        if (ln.indent) x += 18;
        subText(g, idx(ln.text), x, y - 4, { size: ln.size ?? 12, family: t.font, color: ln.color ?? t.text, align: 'left', weight: ln.bold ? 700 : 500 });
      }
      return r.y + r.h;
    }

    /** Farbe einer Lösung aus Farbton, Beimischung und Stärke */
    function solutionColor(c: SolutionColor): string {
      const t = th();
      const water = liquidColor(t);
      if (c.strength <= 0) return water;
      let base = palette[c.hue];
      if (c.mix) base = mixColor(base, palette[c.mix.hue], c.mix.share);
      return mixColor(water, base, Math.min(1, c.strength));
    }

    /** Mischfarbe mehrerer Teilchen nach ihren Anteilen */
    function mixedColor(colors: SolutionColor[], weights: number[]): string {
      let acc = 0;
      let out = solutionColor(colors[0]!);
      colors.forEach((c, i) => {
        const w = weights[i] ?? 0;
        if (w <= 0) return;
        out = acc <= 0 ? solutionColor(c) : mixColor(out, solutionColor(c), w / (acc + w));
        acc += w;
      });
      return out;
    }

    /** Farbe eines Niederschlags (Feststoff, deckend) */
    function precipitateColor(c: SolutionColor): string {
      const t = th();
      if (c.strength <= 0) return t.dark ? mixColor(t.text, t.bg, 0.08) : mixColor(t.bg, t.text, 0.06);
      let base = palette[c.hue];
      if (c.mix) base = mixColor(base, palette[c.mix.hue], c.mix.share);
      return mixColor(t.dark ? t.text : t.bg, base, Math.min(1, 0.35 + c.strength * 0.65));
    }

    const modelOpts = (cx: number, cy: number, u: number, extra: Partial<ModelOptions> = {}): ModelOptions => ({
      cx,
      cy,
      u,
      yaw,
      pitch,
      colors: atomCols,
      theme: th(),
      dative: !!p.dat,
      polyhedron: !!p.pol,
      edge: withAlpha(th().series[4]!, 0.85),
      ...extra,
    });

    /** Hintergrundfläche für ein Modell */
    function stage(r: Rect): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.fill();
      g.restore();
    }

    /** Dreh-Knöpfe (für Tastatur und ohne Ziehen) */
    function rotButtons(r: Rect): void {
      const g = surface.g;
      const t = th();
      const size = 28;
      const defs: [string, string, string][] = [
        ['rot:l', '⟲', tx('Nach links drehen', 'Rotate left')],
        ['rot:r', '⟳', tx('Nach rechts drehen', 'Rotate right')],
        ['rot:u', '↑', tx('Nach oben kippen', 'Tilt up')],
        ['rot:d', '↓', tx('Nach unten kippen', 'Tilt down')],
      ];
      defs.forEach(([id, sym, name], i) => {
        const x = r.x + r.w - (defs.length - i) * (size + 4) - 6;
        const y = r.y + r.h - size - 8;
        g.save();
        g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.25 : 0.1);
        g.strokeStyle = withAlpha(t.series[0]!, 0.6);
        roundRect(g, x, y, size, size, 7);
        g.fill();
        g.stroke();
        g.restore();
        label(sym, x + size / 2, y + size / 2 + 5, { align: 'center', size: 15, color: t.series[0], weight: 700 });
        hits.push({ id, rect: { x, y, w: size, h: size }, label: name });
      });
    }

    const wideOf = (W: number, H: number) => W >= 600 && W / H >= 1.1;
    const sign = (q: number) => (q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0');
    const chargeWord = (q: number) => (q === 0 ? tx('neutral', 'neutral') : `${sign(q)}`);
    const fmt = (x: number, d = 2) => ctx.fmt.fixed(x, d);

    /** Komplex-Formel ohne Unterstriche, z. B. für Auswahllisten */
    function complex(): Complex {
      return COMPLEXES[p.k as ComplexId] ?? COMPLEXES['cu-ammin'];
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Aufbau                                                 */
    /* -------------------------------------------------------------- */

    function drawBuild(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const c = complex();
      const wide = wideOf(W, H);
      hits = [];
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.46 };
      dragAreas = [area];
      stage(area);
      formula(complexFormula(c), area.x + 14, area.y + 30, { size: 22, maxW: area.w - 28 });
      label(complexName(c, lang()), area.x + 14, area.y + 50, { size: 12.5 });
      // Modellfeld zwischen Namen (und schmal der Legende) und den Drehknöpfen unten
      const top = area.y + (wide ? 62 : p.dat ? 84 : 62);
      const bot = area.y + area.h - (wide ? 10 : 44);
      const u = (Math.min(area.w, bot - top) / (2 * modelExtent(c))) * 0.95;
      const q = c.ox;
      drawComplex(g, c, modelOpts(area.x + area.w / 2, (top + bot) / 2, u, { oxLabel: q === 0 ? '0' : `+${roman(q)}` }));
      if (p.dat) {
        g.save();
        g.fillStyle = t.series[0]!;
        g.strokeStyle = t.series[0]!;
        g.lineWidth = 2;
        const lx = area.x + 14;
        // schmal oben unter dem Namen, sonst stößt die Legende an die Drehknöpfe
        const ly = area.w < 560 ? area.y + 68 : area.y + area.h - 20;
        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(lx + 22, ly);
        g.stroke();
        g.beginPath();
        g.moveTo(lx + 28, ly);
        g.lineTo(lx + 20, ly - 4);
        g.lineTo(lx + 20, ly + 4);
        g.closePath();
        g.fill();
        g.restore();
        label(tx('Ligand gibt ein Elektronenpaar', 'ligand donates an electron pair'), area.x + 48, ly + 4, { size: 11.5 });
      }
      rotButtons(area);

      const col: Rect = wide ? { x: area.x + area.w + 12, y: 8, w: W - area.w - 28, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 };
      const q2 = complexCharge(c);
      const ligLines: Line[] = c.ligands.map(([id, n]) => {
        const lg = LIGANDS[id];
        const dent = denticity(id);
        const dentText = dent === 1 ? tx('einzähnig', 'monodentate') : dent === 2 ? tx('zweizähnig', 'bidentate') : tx('sechszähnig', 'hexadentate');
        return {
          text: `${n} × ${lg.short ?? lg.f} (${lg.molName[lang()]}): ${tx('Ladung', 'charge')} ${sign(lg.charge)}, ${dentText}`,
          swatch: atomColor(atomCols, lg.donors[0]!),
        };
      });
      const lines: Line[] = [
        { text: `${tx('Zentralion', 'Central ion')}: ${c.metal}${q === 0 ? '' : superscript(q)} – ${tx('Oxidationszahl', 'oxidation number')} ${q === 0 ? '0' : `+${roman(q)}`}`, swatch: atomColor(atomCols, c.metal), bold: true },
        ...ligLines,
        { text: `${tx('Koordinationszahl', 'Coordination number')}: ${coordinationNumber(c)} ${tx('Bindungen zum Zentralion', 'bonds to the central ion')}`, bold: true },
        { text: `${tx('Gestalt', 'Shape')}: ${GEOMETRY_NAMES[c.geo][lang()]} (${ctx.fmt.fixed(GEOMETRY_ANGLE[c.geo], c.geo === 'tetraeder' ? 1 : 0)}°)` },
        { text: `${tx('Ladung', 'Charge')}: ${chargeSum(c)} → ${q2 === 0 ? tx('neutraler Komplex', 'neutral complex') : q2 > 0 ? tx('Komplex-Kation', 'complex cation') : tx('Komplex-Anion', 'complex anion')}`, bold: true },
        { text: `${tx('Farbe', 'Colour')}: ${c.color.name[lang()]}`, swatch: solutionColor(c.color) },
      ];
      const bottom = card({ x: col.x, y: col.y, w: col.w, h: wide ? col.h * 0.68 : col.h * 0.62 }, tx('Steckbrief', 'Profile'), lines, t.series[0]);
      let rest = col.y + col.h - bottom - 10;
      // Foto zum Stoff unter dem Steckbrief, nur wenn neben „Gut zu wissen“ noch Platz bleibt
      const ph = COMPLEX_PHOTOS[c.id];
      if (ph && rest >= 170) {
        const th2 = Math.min(104, rest * 0.4);
        drawPhotoRow(g, [{ img: ctx.images.get(ph.key), caption: ph.cap[lang()] }], { x: col.x, y: col.y + col.h - th2, w: col.w, h: th2 }, { theme: t, maxTile: th2 * 1.6 });
        rest -= th2 + 8;
      }
      if (rest > 60) card({ x: col.x, y: bottom + 10, w: col.w, h: rest }, tx('Gut zu wissen', 'Good to know'), [{ text: c.note[lang()], color: t.text }], t.series[4]);
    }

    function superscript(q: number): string {
      const sup: Record<string, string> = { '1': '¹', '2': '²', '3': '³', '4': '⁴' };
      const n = Math.abs(q);
      return `${n === 1 ? '' : sup[String(n)] ?? n}${q > 0 ? '⁺' : '⁻'}`;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Ligandenaustausch                                      */
    /* -------------------------------------------------------------- */

    const system = (): ExchangeSystem => SYSTEMS[p.sys as SystemId] ?? SYSTEMS['cu-nh3'];

    /** Achsen und Gitter eines Diagramms; gibt Umrechnungen zurück */
    function axes(r: Rect, x0: number, x1: number, y0: number, y1: number, xl: string, yl: string, yTicks: number[], yFmt: (v: number) => string, xTicks: number[]) {
      const g = surface.g;
      const t = th();
      const X = (x: number) => r.x + ((x - x0) / (x1 - x0)) * r.w;
      const Y = (y: number) => r.y + r.h - ((y - y0) / (y1 - y0)) * r.h;
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      for (const v of yTicks) {
        g.beginPath();
        g.moveTo(r.x, Y(v));
        g.lineTo(r.x + r.w, Y(v));
        g.stroke();
        label(yFmt(v), r.x - 6, Y(v) + 4, { size: 11, align: 'right', weight: 500 });
      }
      for (const v of xTicks) label(ctx.fmt.fixed(v, 0), X(v), r.y + r.h + 15, { size: 11, align: 'center', weight: 500 });
      g.strokeStyle = t.axis;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(r.x, r.y);
      g.lineTo(r.x, r.y + r.h);
      g.lineTo(r.x + r.w, r.y + r.h);
      g.stroke();
      g.restore();
      label(xl, r.x + r.w, r.y + r.h + 31, { size: 11.5, align: 'right' });
      label(yl, r.x, r.y - 8, { size: 11.5 });
      return { X, Y };
    }

    function drawExchange(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const sys = system();
      const ratio = Math.max(0, p.r);
      const sp = speciation(sys, ratio);
      const wide = wideOf(W, H);
      hits = [];
      dragAreas = [];
      const n = sys.lgK.length;
      const palette = [t.series[4]!, t.series[5]!, t.series[2]!, t.series[1]!, t.series[0]!, t.series[3]!, t.muted];
      const seriesCols = Array.from({ length: n + 1 }, (_, i) => palette[i % palette.length]!);

      // links: Becherglas und Teilchenbild
      const left: Rect = wide ? { x: 8, y: 8, w: Math.min(W * 0.36, 330), h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.42 };
      stage(left);
      const liquid = mixedColor(sys.colors, sp.alpha);
      const bh = wide ? Math.min(left.h * 0.42, 200) : left.h * 0.72;
      const bx = wide ? left.x + left.w / 2 : left.x + left.w * 0.27;
      const by = left.y + 24 + bh;
      const g2 = surface.g;
      // Tropfen aus der Pipette, solange zugegeben wird
      drawTestTube(g2, { x: bx, y: by, h: bh, w: bh * 0.42, theme: t, level: 0.62, liquid });
      label(tx('Lösung', 'Solution'), bx, left.y + 16, { size: 12, align: 'center', color: t.text, weight: 700 });
      const colorName = sys.colors[sp.main]!.name[lang()];
      label(colorName, bx, by + 18, { size: 12, align: 'center', color: t.text });

      // Teilchenbild des häufigsten Komplexes
      const sc: Rect = wide ? { x: left.x, y: by + 30, w: left.w, h: left.y + left.h - by - 30 } : { x: left.x + left.w * 0.52, y: left.y, w: left.w * 0.48, h: left.h };
      const lg = LIGANDS[sys.ligand];
      const rr = Math.min(sc.w, sc.h - 60) * 0.28;
      if (rr > 14) {
        const cx = sc.x + sc.w / 2;
        const cy = sc.y + 22 + rr * 1.5;
        label(tx('häufigstes Teilchen', 'most common particle'), cx, sc.y + 14, { size: 11.5, align: 'center' });
        drawSchematic(g, {
          x: cx,
          y: cy,
          r: rr,
          metal: sys.metal,
          total: sys.water,
          bound: sp.main,
          ligandLabel: lg.short ?? subDigits(lg.f.replace(/[⁺⁻]/g, '')),
          waterLabel: 'H₂O',
          theme: t,
          colors: atomCols,
          ligandColor: atomColor(atomCols, lg.donors[0]!),
          boundSlots: denticity(sys.ligand),
          charge: sys.ox,
        });
        formula(speciesFormula(sys, sp.main), cx, cy + rr * 1.5 + 18, { size: 13, align: 'center', maxW: sc.w - 12 });
      }

      // rechts: Diagramm der Anteile
      const right: Rect = wide ? { x: left.x + left.w + 14, y: 8, w: W - left.w - 30, h: H - 16 } : { x: 8, y: left.y + left.h + 10, w: W - 16, h: H - left.h - 26 };
      const eqH = wide ? 46 : 64;
      const legendW = wide ? Math.min(236, right.w * 0.4) : 0;
      // schmal einspaltig: Formeln wie [Cu(NH₃)₂(H₂O)₄]²⁺ brauchen die ganze Breite
      const legendRows = wide ? Math.ceil((n + 1) / 2) : n + 1;
      const pr: Rect = { x: right.x + 44, y: right.y + 28, w: right.w - 60 - legendW, h: right.h - 28 - 44 - eqH - (wide ? 0 : legendRows * 18 + 4) };
      const xmax = Math.max(sys.maxRatio, Math.ceil(ratio));
      const step = xmax <= 4 ? 1 : xmax <= 10 ? 2 : 5;
      const xt: number[] = [];
      for (let v = 0; v <= xmax + 1e-9; v += step) xt.push(v);
      const { X, Y } = axes(pr, 0, xmax, 0, 1, tx('Ligand-Teilchen je Metall-Ion', 'ligand particles per metal ion'), tx('Anteil', 'Fraction'), [0, 0.25, 0.5, 0.75, 1], (v) => `${Math.round(v * 100)} %`, xt);
      const N = 160;
      const curves: number[][] = Array.from({ length: n + 1 }, () => []);
      for (let k = 0; k <= N; k++) {
        const a = speciation(sys, (k / N) * xmax).alpha;
        a.forEach((v, i) => curves[i]!.push(v));
      }
      g.save();
      g.lineWidth = 2.4;
      curves.forEach((cv, i) => {
        g.strokeStyle = seriesCols[i]!;
        g.beginPath();
        cv.forEach((v, k) => {
          const x = X((k / N) * xmax);
          const y = Y(v);
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.stroke();
      });
      // aktuelle Zugabe
      g.strokeStyle = t.text;
      g.lineWidth = 1.5;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(X(Math.min(ratio, xmax)), pr.y);
      g.lineTo(X(Math.min(ratio, xmax)), pr.y + pr.h);
      g.stroke();
      g.setLineDash([]);
      sp.alpha.forEach((a, i) => {
        g.fillStyle = seriesCols[i]!;
        g.beginPath();
        g.arc(X(Math.min(ratio, xmax)), Y(a), 4.5, 0, Math.PI * 2);
        g.fill();
      });
      g.restore();
      label(`${tx('Zugabe', 'Added')}: ${fmt(ratio, 1)}`, X(Math.min(ratio, xmax)) + 6, pr.y + 12, { size: 11.5, color: t.text });

      // Legende mit Anteilen
      const legend: Rect = wide ? { x: pr.x + pr.w + 18, y: pr.y - 6, w: legendW, h: pr.h } : { x: right.x, y: pr.y + pr.h + 40, w: right.w, h: legendRows * 18 };
      const per = wide ? Math.min(34, legend.h / (n + 1)) : 0;
      sp.alpha.forEach((a, i) => {
        const lx = legend.x;
        const ly = wide ? legend.y + i * per + 14 : legend.y + i * 18 + 12;
        g.save();
        g.fillStyle = seriesCols[i]!;
        g.fillRect(lx, ly - 9, 12, 12);
        g.restore();
        const name = speciesFormula(sys, i);
        const wt = i === sp.main ? 800 : 500;
        if (wide) {
          formula(name, lx + 18, ly + 1, { size: 11.5, weight: wt, maxW: legend.w - 84 });
          label(`${Math.round(a * 100)} %`, legend.x + legend.w, ly + 1, { size: 11.5, align: 'right', color: t.text, weight: wt });
        } else {
          // schmal: Anteil zuerst, dann Formel (keine Überlappung)
          label(`${Math.round(a * 100)} %`, lx + 50, ly + 1, { size: 11, align: 'right', color: t.text, weight: wt });
          formula(name, lx + 55, ly + 1, { size: 11.5, weight: wt, maxW: legend.w - 62 });
        }
      });

      // Gleichung und Summenkonstante
      const ey = right.y + right.h - eqH + 14;
      formula(overallEquation(sys, false), right.x + 8, ey, { size: 13, maxW: right.w - 16 });
      const lb = lgBeta(sys);
      const betaText = `lg β${subDigit(n)} = ${sys.lgK.map((k) => (k < 0 ? `(${fmt(k, 2)})` : fmt(k, 2))).join(' + ')} = ${fmt(lb[n]!, 2)}`;
      const freeText = `${tx('freies', 'free')} ${lg.short ?? subDigits(lg.f)}: ${ctx.fmt.sig(sp.L, 2)} mol/L`;
      if (wide) label(`${betaText}   ·   ${freeText}`, right.x + 8, ey + 22, { size: 11.5 });
      else {
        label(betaText, right.x + 8, ey + 22, { size: 11.5 });
        label(freeText, right.x + 8, ey + 40, { size: 11.5 });
      }
    }

    const subDigits = (f: string) => f.replace(/_(\d+)/g, (_m, d: string) => subDigit(Number(d)));
    /** 10^x als „5 · 10⁹“ (Hochzahl ganzzahlig, keine Hochkomma-Ziffern) */
    const powText = (lgx: number) => {
      const e = Math.floor(lgx);
      const m = Math.pow(10, lgx - e);
      const sup = String(Math.abs(e)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      return `${fmt(m, 1)} · 10${e < 0 ? '⁻' : ''}${sup}`;
    };
    const subDigit = (n: number) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);

    /* -------------------------------------------------------------- */
    /* Ansicht: Chelateffekt                                           */
    /* -------------------------------------------------------------- */

    function drawChelate(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pair = CHELATE_PAIRS[p.ch as ChelatePairId] ?? CHELATE_PAIRS.ni;
      const mono = SYSTEMS[pair.mono];
      const chel = SYSTEMS[pair.chelate];
      const ex = chelateExchange(pair);
      const wide = wideOf(W, H);
      hits = [];
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.42, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.4 };
      dragAreas = [area];
      stage(area);
      const c = COMPLEXES[pair.model];
      formula(complexFormula(c), area.x + 14, area.y + 28, { size: 19, maxW: area.w - 28 });
      label(complexName(c, lang()), area.x + 14, area.y + 46, { size: 12 });
      const u = (Math.min(area.w, area.h - 64) / (2 * modelExtent(c))) * 0.95;
      drawComplex(g, c, modelOpts(area.x + area.w / 2, area.y + area.h / 2 + 18, u, { polyhedron: false }));
      label(tx('Ring: Metall – N – C – C – N', 'ring: metal – N – C – C – N'), area.x + 14, area.y + 64, { size: 11.5 });
      rotButtons(area);

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      // Diagramm: Anteil des freien Metall-Ions (logarithmisch) gegen Donoratome
      const ph = Math.min(right.h * 0.5, 240);
      const pr: Rect = { x: right.x + 52, y: right.y + 26, w: right.w - 70, h: ph - 60 };
      const dmax = 0.12;
      const { X, Y } = axes(
        pr,
        0,
        dmax,
        -12,
        0,
        tx('angebotene N-Atome (mol/L), Metall-Ion 0,01 mol/L', 'N atoms offered (mol/L), metal ion 0.01 mol/L'),
        tx('Anteil des Metall-Ions ohne Ligand (lg)', 'fraction of metal ion without ligand (lg)'),
        [0, -3, -6, -9, -12],
        (v) => (v === 0 ? '1' : `10${superscriptNum(v)}`),
        [],
      );
      for (const v of [0, 0.04, 0.08, 0.12]) label(ctx.fmt.fixed(v, 2), X(v), pr.y + pr.h + 15, { size: 11, align: 'center', weight: 500 });
      const sets: [ExchangeSystem, string, string][] = [
        [mono, t.series[4]!, `${LIGANDS[mono.ligand].f} (${tx('einzähnig', 'monodentate')})`],
        [chel, t.series[1]!, `en (${tx('zweizähnig', 'bidentate')})`],
      ];
      g.save();
      g.beginPath();
      g.rect(pr.x, pr.y - 2, pr.w, pr.h + 4);
      g.clip();
      for (const [sys, col] of sets) {
        g.strokeStyle = col;
        g.lineWidth = 2.6;
        g.beginPath();
        for (let k = 0; k <= 120; k++) {
          const d = (k / 120) * dmax;
          const f = freeMetalFraction(sys, d);
          const y = Y(Math.max(-12.5, Math.log10(Math.max(f, 1e-14))));
          if (k === 0) g.moveTo(X(d), y);
          else g.lineTo(X(d), y);
        }
        g.stroke();
      }
      g.restore();
      sets.forEach(([, col, name], i) => {
        const lx = pr.x + 10;
        const ly = pr.y + pr.h - 34 + i * 18;
        g.save();
        g.fillStyle = col;
        g.fillRect(lx, ly - 9, 14, 4);
        g.restore();
        formula(name, lx + 20, ly - 3, { size: 11.5, weight: 600 });
      });

      const by = pr.y + pr.h + 40;
      const lines: Line[] = [
        { text: chelateEquation(pair, false), bold: true, size: 12.5 },
        {
          text: tx(
            `Teilchen: links ${ex.left}, rechts ${ex.right} – die Zahl der freien Teilchen steigt, die Entropie nimmt zu.`,
            `Particles: left ${ex.left}, right ${ex.right} – the number of free particles grows, entropy increases.`,
          ),
          swatch: t.series[2],
        },
        {
          text: `lg β(${LIGANDS[mono.ligand].f}) = ${fmt(lgBetaTotal(mono), 2)}   ·   lg β(en) = ${fmt(lgBetaTotal(chel), 2)}`,
          swatch: t.series[4],
        },
        {
          text: tx(
            `Austausch: K ≈ ${powText(ex.lgK)} – das Gleichgewicht liegt ganz rechts.`,
            `Exchange: K ≈ ${powText(ex.lgK)} – the equilibrium lies far to the right.`,
          ),
          swatch: t.series[1],
          bold: true,
        },
        {
          text: tx(
            'Beide Liganden binden über N-Atome, die Bindungen sind ähnlich stark. Der Unterschied kommt fast nur aus der Entropie: Ist ein N-Atom des en schon gebunden, ist das zweite immer in der Nähe.',
            'Both ligands bind through N atoms and the bonds are similarly strong. The difference comes almost entirely from entropy: once one N atom of en is bound, the second one is always close by.',
          ),
          color: t.muted,
        },
      ];
      card({ x: right.x, y: by, w: right.w, h: right.y + right.h - by }, tx('Warum ist der Chelatkomplex stabiler?', 'Why is the chelate complex more stable?'), lines, t.series[1]);
    }

    const superscriptNum = (v: number) => `${v < 0 ? '⁻' : ''}${String(Math.abs(v)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)}`;

    /* -------------------------------------------------------------- */
    /* Ansicht: Nachweise                                              */
    /* -------------------------------------------------------------- */

    /** Niederschlag am Boden eines Reagenzglases */
    function drawPrecipitate(x: number, bottom: number, hw: number, col: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = col;
      g.strokeStyle = withAlpha(t.text, 0.25);
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(x, bottom - hw * 0.55, hw * 0.92, hw * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      // Flocken, die noch sinken (feste Lage, reproduzierbar)
      for (let i = 0; i < 14; i++) {
        const fx = x + Math.sin(i * 2.4) * hw * 0.7;
        const fy = bottom - hw * 1.2 - ((i * 37) % 60) * (hw / 22);
        g.beginPath();
        g.arc(fx, fy, 1.6 + (i % 3) * 0.6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
    }

    function drawTest(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const pid = (p.pr as ProbeId) ?? 'fe3';
      const rid = (p.re as ReagentId) ?? 'scn';
      const probe = PROBES[pid];
      const res = testResult(pid, rid);
      const wide = wideOf(W, H);
      hits = [];
      dragAreas = [];

      const left: Rect = wide ? { x: 8, y: 8, w: W * 0.4, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.6 };
      stage(left);
      const tubeH = Math.min(wide ? left.h * 0.44 : left.h * 0.32, wide ? 190 : 120);
      const ty = left.y + 30 + tubeH;
      const xs = [left.x + left.w * 0.27, left.x + left.w * 0.73];
      label(tx('vorher', 'before'), xs[0]!, left.y + 20, { size: 12, align: 'center', color: t.text, weight: 700 });
      label(tx('nach Zugabe', 'after adding'), xs[1]!, left.y + 20, { size: 12, align: 'center', color: t.text, weight: 700 });
      drawTestTube(g, { x: xs[0]!, y: ty, h: tubeH, theme: t, level: 0.45, liquid: solutionColor(probe.color) });
      const geo = drawTestTube(g, { x: xs[1]!, y: ty, h: tubeH, theme: t, level: 0.6, liquid: solutionColor(res.color) });
      if (res.precipitate) drawPrecipitate(xs[1]!, ty - 2, geo.halfWidth, precipitateColor(res.precipitate));
      // Pfeil mit Reagenz
      g.save();
      g.strokeStyle = t.muted;
      g.fillStyle = t.muted;
      g.lineWidth = 1.6;
      const ay = ty - tubeH * 0.55;
      g.beginPath();
      g.moveTo(xs[0]! + 22, ay);
      g.lineTo(xs[1]! - 26, ay);
      g.stroke();
      g.beginPath();
      g.moveTo(xs[1]! - 20, ay);
      g.lineTo(xs[1]! - 28, ay - 5);
      g.lineTo(xs[1]! - 28, ay + 5);
      g.closePath();
      g.fill();
      g.restore();
      formula(REAGENTS[rid].formula, (xs[0]! + xs[1]!) / 2, ay - 8, { size: 12.5, align: 'center' });
      label(`${probe.ion} · ${probe.salt[lang()]}`, xs[0]!, ty + 18, { size: 11.5, align: 'center' });
      label(res.precipitate ? `${tx('Niederschlag', 'precipitate')}: ${res.precipitate.name[lang()]}` : res.color.name[lang()], xs[1]!, ty + 18, { size: 11.5, align: 'center', color: t.text });

      // Tabelle aller Kombinationen (antippbar)
      const tb: Rect = { x: left.x + 10, y: ty + 34, w: left.w - 20, h: left.y + left.h - ty - 44 };
      if (tb.h > 90) {
        const headW = 44;
        const cw = (tb.w - headW) / REAGENT_IDS.length;
        const rh = Math.min(26, (tb.h - 22) / PROBE_IDS.length);
        const short: Record<ReagentId, string> = { scn: 'SCN⁻', gelb: 'gelb', rot: 'rot', nh3: 'NH₃', dmg: 'Dmg', hcl: 'Cl⁻' };
        const shortEn: Record<ReagentId, string> = { scn: 'SCN⁻', gelb: 'ferro', rot: 'ferri', nh3: 'NH₃', dmg: 'dmg', hcl: 'Cl⁻' };
        REAGENT_IDS.forEach((r, j) => label(lang() === 'de' ? short[r] : shortEn[r], tb.x + headW + (j + 0.5) * cw, tb.y + 12, { size: 11, align: 'center', color: t.text }));
        PROBE_IDS.forEach((pp, i) => {
          const y = tb.y + 20 + i * rh;
          label(PROBES[pp].ion, tb.x + 4, y + rh / 2 + 4, { size: 11.5, color: t.text, weight: 700 });
          REAGENT_IDS.forEach((r, j) => {
            const x = tb.x + headW + j * cw;
            const rr = testResult(pp, r);
            const sel = pp === pid && r === rid;
            const cx = x + cw / 2;
            const cy = y + rh / 2;
            const rad = Math.min(cw, rh) * 0.32;
            g.save();
            if (sel) {
              g.strokeStyle = t.series[0]!;
              g.lineWidth = 2;
              roundRect(g, x + 2, y + 1, cw - 4, rh - 2, 6);
              g.stroke();
            }
            const fill = rr.precipitate ? precipitateColor(rr.precipitate) : solutionColor(rr.color);
            g.fillStyle = fill;
            g.strokeStyle = withAlpha(t.text, 0.3);
            g.lineWidth = 1;
            g.beginPath();
            if (rr.precipitate) {
              g.rect(cx - rad, cy - rad, rad * 2, rad * 2);
            } else g.arc(cx, cy, rad, 0, Math.PI * 2);
            g.fill();
            g.stroke();
            if (rr.test) {
              g.fillStyle = t.series[2]!;
              g.beginPath();
              g.arc(cx + rad, cy - rad, 3.2, 0, Math.PI * 2);
              g.fill();
            }
            g.restore();
            hits.push({ id: `cell:${pp}:${r}`, rect: { x, y, w: cw, h: rh }, label: `${PROBES[pp].ion} + ${REAGENTS[r].name[lang()]}` });
          });
        });
        const ly = tb.y + 20 + PROBE_IDS.length * rh + 14;
        if (ly < tb.y + tb.h + 6) label(tx('■ Niederschlag  ● Lösung  • grün: üblicher Nachweis', '■ precipitate  ● solution  • green: usual test'), tb.x + 4, ly, { size: 11 });
      }

      const right: Rect = wide ? { x: left.x + left.w + 14, y: 8, w: W - left.w - 30, h: H - 16 } : { x: 8, y: left.y + left.h + 10, w: W - 16, h: H - left.h - 26 };
      const lines: Line[] = [
        { text: res.observation[lang()], bold: true, size: 13 },
        ...(res.equation ? [{ text: prettyEquation(res.equation), size: 12.5, swatch: t.series[0] } as Line] : []),
        { text: res.explain[lang()] },
        {
          text: res.test
            ? tx(`Üblicher Nachweis für ${probe.ion}.`, `Usual test for ${probe.ion}.`)
            : tx(`Kein üblicher Nachweis für ${probe.ion}. Besser: ${REAGENTS[BEST_REAGENT[pid]].name.de}.`, `Not the usual test for ${probe.ion}. Better: ${REAGENTS[BEST_REAGENT[pid]].name.en}.`),
          swatch: res.test ? t.series[2] : t.series[1],
          bold: true,
        },
      ];
      const bottom = card({ x: right.x, y: right.y, w: right.w, h: wide ? right.h * 0.72 : right.h }, `${probe.name[lang()]} + ${REAGENTS[rid].name[lang()]}`, lines, res.test ? t.series[2] : t.series[4]);
      const rest = right.y + right.h - bottom - 10;
      if (rest > (wide ? 56 : 118))
        card(
          { x: right.x, y: bottom + 10, w: right.w, h: rest },
          tx('Sicherheit', 'Safety'),
          [
            {
              text: tx(
                'Schutzbrille tragen. Konzentrierte Salzsäure und Ammoniak nur im Abzug. Nickel- und Cobaltsalze sind gesundheitsschädlich: Handschuhe, Reste in den Schwermetall-Abfall.',
                'Wear safety goggles. Use concentrated hydrochloric acid and ammonia only in the fume hood. Nickel and cobalt salts are harmful: gloves, waste into the heavy-metal container.',
              ),
              color: t.text,
            },
          ],
          t.series[1],
        );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: Task = makeTask(1);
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
      dragAreas = [];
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
      const ans = String(p.qa ?? '').trim();
      y =
        wrapText(
          ans
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“ (Minuszeichen bei negativer Ladung).', 'Enter your answer below and tap “Check” (minus sign for a negative charge).'),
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
          if (task.show && H - y - 40 >= 110) {
            const c = COMPLEXES[task.show];
            const box: Rect = { x: pad, y, w: Math.min(maxW, 320), h: Math.min(H - y - 40, 200) };
            stage(box);
            formula(complexFormula(c), box.x + 10, box.y + 20, { size: 14 });
            const u = (Math.min(box.w, box.h - 20) / (2 * modelExtent(c))) * 0.9;
            drawComplex(g, c, modelOpts(box.x + box.w / 2, box.y + box.h / 2 + 8, u, { dative: false, polyhedron: false, labels: true }));
          }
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

    function runCheck(): void {
      const r = checkTask(task, String(p.qa ?? ''));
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
    /* Drehen, Tippen, Tastatur                                        */
    /* -------------------------------------------------------------- */

    const clampPitch = (x: number) => Math.max(-1.4, Math.min(1.4, x));
    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const parts = id.split(':');
      if (parts[0] === 'rot') {
        const step = Math.PI / 12;
        const v = parts[1];
        if (v === 'l') yaw -= step;
        else if (v === 'r') yaw += step;
        else if (v === 'u') pitch = clampPitch(pitch - step);
        else pitch = clampPitch(pitch + step);
        ctx.requestRender();
      } else if (parts[0] === 'cell') {
        ctx.set({ pr: parts[1] as ProbeId, re: parts[2] as ReagentId });
      }
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });

    let drag: { id: number; x: number; y: number } | null = null;
    surface.addTarget({
      contains: (px, py) => dragAreas.some((r) => inRect(r, px, py)) && !hits.some((h) => inRect(h.rect, px, py)),
      pointerDown: (q: SurfacePointer) => {
        if (!dragAreas.some((r) => inRect(r, q.px, q.py)) || hits.some((h) => inRect(h.rect, q.px, q.py))) return false;
        drag = { id: q.id, x: q.px, y: q.py };
        surface.setCursor('grabbing');
        return true;
      },
      pointerMove: (q: SurfacePointer) => {
        if (!drag || drag.id !== q.id) return;
        yaw += (q.px - drag.x) * 0.012;
        pitch = clampPitch(pitch + (q.py - drag.y) * 0.012);
        drag = { id: q.id, x: q.px, y: q.py };
        ctx.requestRender();
      },
      pointerUp: () => {
        drag = null;
        surface.setCursor('');
      },
      hover: (q: SurfacePointer | null) => {
        if (!drag) surface.setCursor(q && dragAreas.some((r) => inRect(r, q.px, q.py)) && !hits.some((h) => inRect(h.rect, q.px, q.py)) ? 'grab' : '');
      },
      wheel: () => false,
    });

    const keyTargets = () => {
      const list: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => tap(h.id) }));
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['name', 'zi', 'kz', 'geo', 'lad', 'verh', 'haupt', 'nbar', 'lgb', 'kaus', 'beob', 'score']) show(k, null);
      if (m === 'aufbau') {
        const c = complex();
        show('name', complexName(c, lang()));
        show('zi', `${c.metal} (${c.ox === 0 ? '0' : `+${roman(c.ox)}`})`);
        show('kz', String(coordinationNumber(c)));
        show('geo', GEOMETRY_NAMES[c.geo][lang()]);
        show('lad', chargeWord(complexCharge(c)));
      } else if (m === 'austausch') {
        const sys = system();
        const sp = speciation(sys, Math.max(0, p.r));
        show('verh', `${fmt(Math.max(0, p.r), 1)} : 1`);
        show('haupt', `${plainSpecies(sys, sp.main)} (${Math.round(sp.alpha[sp.main]! * 100)} %)`);
        show('nbar', fmt(sp.nbar, 2));
      } else if (m === 'chelat') {
        const pair = CHELATE_PAIRS[p.ch as ChelatePairId] ?? CHELATE_PAIRS.ni;
        const ex = chelateExchange(pair);
        show('lgb', `${fmt(lgBetaTotal(SYSTEMS[pair.mono]), 2)} / ${fmt(lgBetaTotal(SYSTEMS[pair.chelate]), 2)}`);
        show('kaus', `${powText(ex.lgK)}`);
      } else if (m === 'nachweis') {
        show('beob', testResult(p.pr as ProbeId, p.re as ReagentId).observation[lang()]);
      } else show('score', `${score.right} / ${score.all}`);
    }

    function plainSpecies(sys: ExchangeSystem, i: number): string {
      return speciesFormula(sys, i).replace(/_(\d+)/g, (_, d: string) => d.replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[Number(x)]!));
    }

    return {
      update(changed, source) {
        refreshColors();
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
        if (fresh) {
          yaw = YAW0;
          pitch = PITCH0;
        }
        const m = mode();
        const key = { aufbau: 'canvasBuild', austausch: 'canvasExchange', chelat: 'canvasChelate', nachweis: 'canvasTest', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'view') {
          yaw = YAW0;
          pitch = PITCH0;
        } else if (id === 'more') {
          ctx.set({ r: Math.min(RATIO_MAX, Math.round((p.r + 1) * 10) / 10) });
          return;
        } else if (id === 'empty') {
          ctx.set({ r: 0 });
          return;
        } else if (id === 'best') {
          ctx.set({ re: BEST_REAGENT[p.pr as ProbeId] });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        const m = mode();
        if ((m === 'aufbau' || m === 'chelat') && !drag) yaw += SPIN * d;
        else if (m !== 'aufbau' && m !== 'chelat') ctx.clock.pause();
      },
      render() {
        refreshColors();
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'aufbau') drawBuild(W, H);
        else if (m === 'austausch') drawExchange(W, H);
        else if (m === 'chelat') drawChelate(W, H);
        else if (m === 'nachweis') drawTest(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});

/** Formel ohne Unterstriche für Auswahllisten: „[Cu(NH₃)₄(H₂O)₂]²⁺“ */
function plainFormula(c: Complex): string {
  return complexFormula(c).replace(/_(\d+)/g, (_, d: string) => d.replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[Number(x)]!));
}
