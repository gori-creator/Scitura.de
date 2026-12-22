import { defineSimulation, drawCard, drawImageFit, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { drawSphere, drawThermometer, elementBySymbol, liquidColor, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { drawAttraction, drawForceChip, drawHBond, drawMolecule, drawPot, drawStrengthBars, drawTempPartials, forceColorIndex } from './draw';
import {
  arrangeField,
  atomAt,
  checkTask,
  COMPARE_IDS,
  COMPARES,
  electronsOf,
  EVAP_IDS,
  EVAP_N,
  evapRate,
  evapStart,
  evapStep,
  FORCE_EXPLAIN,
  ALL,
  ALL_LESSON,
  ALL_NAME,
  hbondsOf,
  neighboursOf,
  rankAmongSame,
  sameElectrons,
  scatterRange,
  FORCE_NAMES,
  FORCE_SHORT,
  forcesOf,
  hbondPairs,
  isBoiling,
  layoutExtent,
  levelOf,
  mainForce,
  makeTask,
  massOf,
  pretty,
  ROOM,
  SERIES,
  SERIES_IDS,
  STATE_NAMES,
  stateAt,
  STRENGTH,
  SUBSTANCE_IDS,
  SUBSTANCES,
  type CompareId,
  type EvapId,
  type EvapState,
  type Force,
  type ImfTask,
  type Placed,
  type SeriesId,
  type Substance,
  type SubstanceId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'kraefte' | 'sieden' | 'vergleich' | 'verdampfen' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Hit = { id: string; rect: Rect; label: string };

/** Stoffe für die Ansicht Kräfte */
const FIELD_IDS = ['ch4', 'c7h16', 'i2', 'ar', 'hcl', 'aceton', 'dme', 'h2o', 'nh3', 'hf', 'ethanol', 'c3h8'] as const satisfies readonly SubstanceId[];

/** kurze Namen für die Legende auf schmalen Bildschirmen */
const FORCE_LEGEND: Readonly<Record<Force, { de: string; en: string }>> = {
  vdw: L('Van-der-Waals', 'van der Waals'),
  dipole: L('Dipol-Dipol', 'dipole-dipole'),
  hbond: L('H-Brücken', 'H bonds'),
};

/** Kovalenzradius (pm) aus der Kern-Tabelle */
const radiusPm = (el: string): number => elementBySymbol(el)?.radius ?? 100;

export default defineSimulation({
  id: 'zwischenmolekulare-kraefte',
  animated: true,
  animatedIf: (v) => v.mode === 'kraefte' || v.mode === 'verdampfen',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Fotos (Runde 20): Stoff im Alltag oben rechts im Teilchenbild (Wasser, Ethanol, Propan, Iod)
  images: {
    wasser: 'wasser.webp',
    ethanol: 'ethanol.webp',
    propan: 'propangasflasche.webp',
    iod: 'ampulle-iod.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kraefte', label: L('Kräfte', 'Forces') },
        { value: 'sieden', label: L('Siedetemperaturen', 'Boiling points') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'verdampfen', label: L('Verdampfen', 'Evaporation') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kraefte',
    },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: FIELD_IDS.map((id) => ({ value: id, label: L(`${pretty(SUBSTANCES[id].f)} · ${SUBSTANCES[id].name.de}`, `${pretty(SUBSTANCES[id].f)} · ${SUBSTANCES[id].name.en}`) })),
      default: 'h2o',
      visibleIf: (v) => v.mode === 'kraefte',
    },
    { key: 'tl', type: 'boolean', label: L('Teilladungen δ+ und δ− zeigen', 'Show partial charges δ+ and δ−'), default: true, visibleIf: (v) => v.mode === 'kraefte' },
    {
      key: 'mol',
      type: 'number',
      label: L('Markiertes Molekül', 'Marked molecule'),
      min: 1,
      max: 9,
      step: 1,
      default: 5,
      help: L('Oder ein Molekül im Bild antippen.', 'Or tap a molecule in the picture.'),
      visibleIf: (v) => v.mode === 'kraefte',
    },
    { key: 'ew', type: 'boolean', label: L('Elektronenwolken zeigen', 'Show electron clouds'), default: true, visibleIf: (v) => v.mode === 'kraefte' },
    {
      key: 'reihe',
      type: 'choice',
      label: L('Reihe', 'Series'),
      options: [...SERIES_IDS.map((id) => ({ value: id, label: SERIES[id].name })), { value: ALL, label: ALL_NAME }],
      default: 'hydride',
      visibleIf: (v) => v.mode === 'sieden',
    },
    {
      key: 'pkt',
      type: 'choice',
      label: L('Gewählter Stoff', 'Selected substance'),
      options: SUBSTANCE_IDS.map((id) => ({ value: id, label: L(`${pretty(SUBSTANCES[id].f)} · ${SUBSTANCES[id].name.de}`, `${pretty(SUBSTANCES[id].f)} · ${SUBSTANCES[id].name.en}`) })),
      default: 'h2o',
      help: L('Oder einen Punkt im Diagramm antippen.', 'Or tap a point in the chart.'),
      visibleIf: (v) => v.mode === 'sieden',
    },
    { key: 'rt', type: 'boolean', label: L('Raumtemperatur markieren', 'Mark room temperature'), default: true, visibleIf: (v) => v.mode === 'sieden' || v.mode === 'vergleich' },
    {
      key: 'vgl',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: COMPARE_IDS.map((id) => ({ value: id, label: COMPARES[id].name })),
      default: 'm46',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    {
      key: 's1',
      type: 'choice',
      label: L('Linkes Gefäß', 'Left vessel'),
      options: EVAP_IDS.map((id) => ({ value: id, label: L(`${SUBSTANCES[id].name.de} (${SUBSTANCES[id].bp} °C)`, `${SUBSTANCES[id].name.en} (${SUBSTANCES[id].bp} °C)`) })),
      default: 'ethanol',
      visibleIf: (v) => v.mode === 'verdampfen',
    },
    {
      key: 's2',
      type: 'choice',
      label: L('Rechtes Gefäß', 'Right vessel'),
      options: EVAP_IDS.map((id) => ({ value: id, label: L(`${SUBSTANCES[id].name.de} (${SUBSTANCES[id].bp} °C)`, `${SUBSTANCES[id].name.en} (${SUBSTANCES[id].bp} °C)`) })),
      default: 'h2o',
      visibleIf: (v) => v.mode === 'verdampfen',
    },
    { key: 'temp', type: 'number', label: L('Heizplatte', 'Hot plate'), unit: '°C', min: 0, max: 150, step: 5, default: 80, visibleIf: (v) => v.mode === 'verdampfen' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'refill', label: L('Neu füllen', 'Refill'), primary: true, visibleIf: (v) => v.mode === 'verdampfen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'kraefte'
      ? L('Abspielen: Die Moleküle bewegen sich, kurzzeitige Dipole flackern.', 'Play: the molecules move, temporary dipoles flicker.')
      : v.mode === 'sieden'
        ? L('Tippe einen Punkt an, um den Stoff zu sehen.', 'Tap a point to see the substance.')
        : v.mode === 'vergleich'
          ? L('Drei Stoffe nebeneinander: Welche Kräfte wirken?', 'Three substances side by side: which forces act?')
          : v.mode === 'verdampfen'
            ? L('Abspielen: Beide Gefäße stehen auf derselben Heizplatte.', 'Play: both vessels stand on the same hot plate.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'kraft', label: L('Stärkste Kraft', 'Strongest force') },
    { key: 'sdp', label: L('Siedetemperatur', 'Boiling point') },
    { key: 'zust', label: L('Zustand bei 20 °C', 'State at 20 °C') },
    { key: 'masse', label: L('Molare Masse', 'Molar mass') },
    { key: 'el', label: L('Elektronen je Molekül', 'Electrons per molecule') },
    { key: 'nb', label: L('Am markierten Molekül', 'At the marked molecule') },
    { key: 't1', label: L('Temperatur links', 'Temperature left') },
    { key: 't2', label: L('Temperatur rechts', 'Temperature right') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'heptan', label: L('Heptan: Van-der-Waals-Kräfte', 'Heptane: van der Waals forces'), values: { mode: 'kraefte', stoff: 'c7h16', ew: true, tl: true } },
    { id: 'aceton', label: L('Aceton: Dipol-Dipol-Kräfte', 'Acetone: dipole-dipole forces'), values: { mode: 'kraefte', stoff: 'aceton', ew: true, tl: true } },
    { id: 'wasser', label: L('Wasser: Wasserstoffbrücken', 'Water: hydrogen bonds'), values: { mode: 'kraefte', stoff: 'h2o', ew: true, tl: true } },
    { id: 'hydride', label: L('Wasserstoffverbindungen: Ausreißer', 'Hydrides: outliers'), values: { mode: 'sieden', reihe: 'hydride', pkt: 'h2o', rt: true } },
    { id: 'alkane', label: L('Alkane: Kettenlänge', 'Alkanes: chain length'), values: { mode: 'sieden', reihe: 'alkane', pkt: 'c5h12', rt: true } },
    { id: 'isomere', label: L('Pentan-Isomere', 'Pentane isomers'), values: { mode: 'sieden', reihe: 'isomere', pkt: 'neopentan', rt: true } },
    { id: 'elektronen', label: L('Gleich viele Elektronen (10)', 'Same number of electrons (10)'), values: { mode: 'sieden', reihe: 'alle', pkt: 'h2o', rt: true } },
    { id: 'halogene', label: L('Halogene', 'Halogens'), values: { mode: 'sieden', reihe: 'halogen', pkt: 'i2', rt: true } },
    { id: 'masse46', label: L('Propan, Dimethylether, Ethanol', 'Propane, dimethyl ether, ethanol'), values: { mode: 'vergleich', vgl: 'm46', rt: true } },
    { id: 'gruppe6', label: L('H₂O gegen H₂S', 'H₂O versus H₂S'), values: { mode: 'vergleich', vgl: 'gruppe6', rt: true } },
    { id: 'sieden100', label: L('Verdampfen: Wasser bei 100 °C', 'Evaporation: water at 100 °C'), values: { mode: 'verdampfen', s1: 'aceton', s2: 'h2o', temp: 110 } },
    { id: 'sieden80', label: L('Verdampfen: Ethanol und Wasser bei 80 °C', 'Evaporation: ethanol and water at 80 °C'), values: { mode: 'verdampfen', s1: 'ethanol', s2: 'h2o', temp: 85 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Zwischenmolekulare Kräfte und Siedetemperaturen',
      canvasField: 'Moleküle eines Stoffs mit den Kräften zwischen ihnen und Stärke-Balken',
      canvasChart: 'Diagramm der Siedetemperaturen einer Stoffreihe',
      canvasCmp: 'Drei Stoffe nebeneinander mit Siedetemperatur und wirkenden Kräften',
      canvasEvap: 'Zwei Gefäße auf einer Heizplatte: Verdunsten und Sieden auf Teilchenebene',
      canvasQuiz: 'Übungsaufgabe zu zwischenmolekularen Kräften',
    },
    en: {
      canvas: 'Intermolecular forces and boiling points',
      canvasField: 'Molecules of a substance with the forces between them and strength bars',
      canvasChart: 'Chart of the boiling points of a series of substances',
      canvasCmp: 'Three substances side by side with boiling point and acting forces',
      canvasEvap: 'Two vessels on a hot plate: evaporation and boiling at particle level',
      canvasQuiz: 'Practice task on intermolecular forces',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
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
    const fieldSub = (): Substance => SUBSTANCES[p.stoff as SubstanceId];
    const plusCol = () => th().series[1]!;
    const minusCol = () => th().series[0]!;
    const forceCol = (f: Force) => th().series[forceColorIndex[f]]!;
    /** Temperatur in °C mit typografischem Minus */
    const degC = (x: number) => `${ctx.fmt.fixed(x, 0)} °C`;

    let hits: Hit[] = [];
    let time = 0;
    let evap: [EvapState, EvapState] = [evapStart(p.temp, SUBSTANCES[p.s1 as EvapId], 1), evapStart(p.temp, SUBSTANCES[p.s2 as EvapId], 2)];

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

    function formula(t: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): number {
      return subText(surface.g, idx(t), x, y, { size: o.size ?? 14, family: th().font, color: o.color ?? th().text, align: o.align ?? 'left', weight: o.weight ?? 700 });
    }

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

    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const rows = cardRows(r.w, lines);
      const need = 40 + rows.length * 17;
      r = { ...r, h: Math.min(r.h, need) };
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

    /** Ein Molekül eingepasst in ein Rechteck */
    function moleculeIn(s: Substance, r: Rect, o: { partials?: boolean; angle?: number } = {}): void {
      const ext = layoutExtent(s.layout);
      const u = Math.min(r.w / (2 * ext.w + 0.6), r.h / (2 * ext.h + 0.6), 44);
      drawMolecule(
        surface.g,
        s.layout,
        { x: 0, y: 0, a: o.angle ?? 0 },
        r.x + r.w / 2,
        r.y + r.h / 2,
        { colors: colors(), theme: th(), font: th().font, u, partials: o.partials && s.polar ? { plus: plusCol(), minus: minusCol() } : undefined },
        radiusPm,
      );
    }

    /** Kennzeichen V/D/H für einen Stoff, gibt die Breite zurück */
    function chips(s: Substance, x: number, y: number): number {
      const fs = forcesOf(s);
      (['vdw', 'dipole', 'hbond'] as Force[]).forEach((f, i) => drawForceChip(surface.g, x + 10 + i * 24, y, FORCE_SHORT[f], forceCol(f), th().font, fs.includes(f)));
      return 72;
    }

    /* -------------------------------------------------------------- */
    /* Kräfte                                                          */
    /* -------------------------------------------------------------- */

    /** Alltagsfoto je Stoff in der Ansicht „Kräfte“ (nur wo es ein Foto gibt) */
    const FIELD_PHOTO: Partial<Record<string, string>> = { h2o: 'wasser', ethanol: 'ethanol', c3h8: 'propan', i2: 'iod' };

    /** Reihen im Teilchenfeld der Ansicht „Kräfte“ (schmal: 2); auch für die Anzeige „Nachbarn“ */
    let fieldRows = 3;

    function drawFieldView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = fieldSub();
      const wide = W >= 600;
      hits = [];
      const main0 = mainForce(s);
      const fs0 = forcesOf(s);
      // schmal: die Infokarte unten bekommt so viel Höhe, wie ihr Text braucht; das Teilchenbild schrumpft dafür
      const narrowBarsH = 118;
      const narrowNeed = wide ? 0 : cardNeed(W - 16, fieldLines(s, main0, fs0));
      const narrowBoxH = Math.max(H * 0.36, Math.min(H * 0.52, H - 8 - narrowBarsH - 8 - narrowNeed - 16));
      const box: Rect = wide ? { x: 8, y: 8, w: W * 0.6, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: narrowBoxH };
      panel(box);
      formula(s.f, box.x + 14, box.y + 28, { size: 19 });
      label(s.name[lang()], box.x + 14, box.y + 50, { size: 12, color: t.muted });
      const photoKey = FIELD_PHOTO[s.id];
      const photo = photoKey ? (ctx.images.get(photoKey) as (CanvasImageSource & { width: number; height: number }) | null) : null;
      if (photo && photo.width > 0) {
        const ps = wide ? 72 : 60;
        drawImageFit(g, photo, { x: box.x + box.w - ps - 10, y: box.y + 6, w: ps, h: ps });
      }
      // schmal: nur zwei Reihen, damit die Moleküle groß genug für Teilladungen bleiben
      const field: Placed[] = arrangeField(s, (fieldRows = wide ? 3 : 2), 3);
      const ext = layoutExtent(s.layout);
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const q of field) {
        minX = Math.min(minX, q.x - ext.w - 0.3);
        maxX = Math.max(maxX, q.x + ext.w + 0.3);
        minY = Math.min(minY, q.y - ext.h - 0.6);
        maxY = Math.max(maxY, q.y + ext.h + 0.6);
      }
      const inner: Rect = { x: box.x + 10, y: box.y + 56, w: box.w - 20, h: box.h - 96 };
      const u = Math.min(inner.w / (maxX - minX), inner.h / (maxY - minY), 46);
      const ox = inner.x + inner.w / 2 - ((minX + maxX) / 2) * u;
      const oy = inner.y + inner.h / 2 - ((minY + maxY) / 2) * u;
      const main = mainForce(s);
      // leichte Wärmebewegung
      const moved = field.map((q, i) => ({ ...q, x: q.x + Math.sin(time * 1.3 + i * 1.7) * 0.06, y: q.y + Math.cos(time * 1.1 + i * 2.3) * 0.06, a: q.a + Math.sin(time * 0.9 + i) * 0.04 }));
      // Van-der-Waals: kurzzeitige Verschiebung der Wolken, Nachbarn im Gleichtakt
      const shift = (i: number) => (main === 'vdw' ? 0.32 * Math.sin(time * 2.2 + (i % 3) * 0.5 + Math.floor(i / 3) * 1.4) : 0);
      // markiertes Molekül: heller Hof dahinter, antippbar sind alle
      const sel = Math.max(0, Math.min(moved.length - 1, p.mol - 1));
      // Hof höchstens so groß, dass er die Nachbarn nicht ganz einschließt
      const haloR = Math.min(Math.max(ext.w, ext.h) * u + Math.max(10, u * 0.5), (nearReach(field) / 1.25) * u * 0.62);
      moved.forEach((q, i) => {
        const cx = ox + q.x * u;
        const cy = oy + q.y * u;
        if (i === sel) {
          g.save();
          g.fillStyle = withAlpha(t.series[4]!, t.dark ? 0.16 : 0.1);
          g.strokeStyle = withAlpha(t.series[4]!, 0.7);
          g.lineWidth = 2;
          g.setLineDash([6, 5]);
          g.beginPath();
          g.arc(cx, cy, haloR, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        const hr = Math.min(haloR, 60);
        hits.push({ id: `mol:${i + 1}`, rect: { x: cx - hr, y: cy - hr, w: 2 * hr, h: 2 * hr }, label: `${tx('Molekül', 'Molecule')} ${i + 1}` });
      });
      // Linien zwischen den Molekülen zuerst
      if (main === 'hbond') {
        for (const pr of hbondPairs(s, moved)) {
          const a = atomAt(s.layout, pr.h, moved[pr.i]!);
          const b = atomAt(s.layout, pr.acc, moved[pr.j]!);
          const mine = pr.i === sel || pr.j === sel;
          drawHBond(g, ox + a.x * u, oy + a.y * u, ox + b.x * u, oy + b.y * u, forceCol('hbond'), Math.max(2.5, u * 0.08) * (mine ? 1.5 : 1));
        }
      } else if (main === 'dipole' && s.layout.minus >= 0) {
        // δ− eines Moleküls zum δ+ des rechten Nachbarn
        moved.forEach((q, i) => {
          if (i % 3 === 2) return;
          const m = atomAt(s.layout, s.layout.minus, q);
          const nb = moved[i + 1]!;
          const pp = s.layout.plus.map((k) => atomAt(s.layout, k, nb));
          const px = pp.reduce((a, b) => a + b.x, 0) / pp.length;
          const py = pp.reduce((a, b) => a + b.y, 0) / pp.length;
          drawAttraction(g, ox + m.x * u, oy + m.y * u, ox + px * u, oy + py * u, forceCol('dipole'), 2.2);
        });
      } else {
        moved.forEach((q, i) => {
          if (i % 3 === 2 || Math.abs(shift(i)) < 0.15) return;
          drawAttraction(g, ox + (q.x + ext.w) * u, oy + q.y * u, ox + (moved[i + 1]!.x - ext.w) * u, oy + moved[i + 1]!.y * u, withAlpha(forceCol('vdw'), Math.min(1, Math.abs(shift(i)) * 2.5)), 2);
        });
      }
      moved.forEach((q, i) => {
        const P = drawMolecule(
          g,
          s.layout,
          q,
          ox,
          oy,
          {
            colors: colors(),
            theme: t,
            font: t.font,
            u,
            cloud: p.ew ? { color: t.series[4]!, shift: shift(i) } : undefined,
            partials: p.tl && s.polar ? { plus: plusCol(), minus: minusCol() } : undefined,
          },
          radiusPm,
        );
        if (p.tl && !s.polar) drawTempPartials(g, P, q.a, shift(i), { plus: plusCol(), minus: minusCol(), font: t.font, size: Math.max(11, u * 0.3) });
      });
      // Legende
      const ly = box.y + box.h - 16;
      const legend = (text: string) => {
        g.save();
        g.font = `600 11.5px ${t.font}`;
        const maxW = box.w - 72;
        const w = g.measureText(text).width;
        g.restore();
        label(text, box.x + 58, ly, { size: w > maxW ? Math.max(9, (11.5 * maxW) / w) : 11.5 });
      };
      const hNote = s.layout.skeleton ? tx(' (H-Atome am C nicht gezeichnet)', ' (H atoms on C not drawn)') : '';
      if (main === 'hbond') {
        drawHBond(g, box.x + 14, ly - 4, box.x + 50, ly - 4, forceCol('hbond'), 3);
        legend(tx('Wasserstoffbrücke: H ··· freies Elektronenpaar', 'hydrogen bond: H ··· lone pair') + hNote);
      } else if (main === 'dipole') {
        drawAttraction(g, box.x + 14, ly - 4, box.x + 50, ly - 4, forceCol('dipole'), 2.2);
        legend(tx('Anziehung δ− ··· δ+ (dauerhafte Dipole)', 'attraction δ− ··· δ+ (permanent dipoles)') + hNote);
      } else {
        drawAttraction(g, box.x + 14, ly - 4, box.x + 50, ly - 4, forceCol('vdw'), 2);
        legend(hNote ? tx('kurzzeitige Dipole', 'temporary dipoles') + hNote : tx('kurzzeitige Dipole: Wolken verschieben sich im Gleichtakt', 'temporary dipoles: clouds shift in step'));
      }
      // rechte Spalte / unten
      const colX = wide ? box.x + box.w + 10 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      let y = wide ? 8 : box.y + box.h + 8;
      const fs = forcesOf(s);
      const barsH = wide ? 136 : narrowBarsH;
      drawCard(g, { x: colX, y, w: colW, h: barsH }, t, forceCol(main));
      label(tx('Stärke (ungefähre Bereiche)', 'Strength (rough ranges)'), colX + 12, y + 20, { size: 12.5, color: t.text, weight: 700 });
      drawStrengthBars(
        g,
        { x: colX + 8, y: y + 28, w: colW - 16, h: barsH - 46 },
        [
          { name: tx('Van-der-Waals', 'van der Waals'), range: STRENGTH.vdw, color: forceCol('vdw'), active: fs.includes('vdw') },
          { name: tx('Dipol-Dipol', 'dipole-dipole'), range: STRENGTH.dipole, color: forceCol('dipole'), active: fs.includes('dipole') },
          { name: tx('Wasserstoffbrücke', 'hydrogen bond'), range: STRENGTH.hbond, color: forceCol('hbond'), active: fs.includes('hbond') },
          { name: tx('Atombindung', 'covalent bond'), range: STRENGTH.covalent, color: t.muted, active: true },
        ],
        { theme: t, font: t.font, fmt: (v) => ctx.fmt.fixed(v, 0), unit: 'kJ/mol' },
      );
      y += barsH + 8;
      card({ x: colX, y, w: colW, h: H - y - 8 }, FORCE_NAMES[main][lang()], fieldLines(s, main, fs), forceCol(main));
    }

    /** Textzeilen der Infokarte in der Ansicht „Kräfte“ */
    function fieldLines(s: Substance, main: Force, fs: Force[]): Line[] {
      const lines: Line[] = [
        ...fs.map((f) => ({ text: FORCE_NAMES[f][lang()], swatch: forceCol(f), bold: f === main })),
        { text: FORCE_EXPLAIN[main][lang()] },
        { text: `${tx('Siedetemperatur', 'Boiling point')}: ${degC(s.bp)} · ${tx('bei 20 °C', 'at 20 °C')} ${STATE_NAMES[stateAt(s, ROOM)][lang()]}`, color: th().muted },
      ];
      if (s.note) lines.push({ text: s.note[lang()], color: th().muted });
      return lines;
    }

    /* -------------------------------------------------------------- */
    /* Siedetemperaturen                                               */
    /* -------------------------------------------------------------- */

    function drawChartView(W: number, H: number): void {
      if (p.reihe === ALL) {
        drawScatterView(W, H);
        return;
      }
      const g = surface.g;
      const t = th();
      const ser = SERIES[p.reihe as SeriesId];
      const wide = W >= 600;
      hits = [];
      // schmal: Legende zweispaltig; die Infokarte unten so hoch wie ihr Text, das Diagramm schrumpft dafür
      const legendRows = !wide && ser.lines.length > 2 ? Math.ceil(ser.lines.length / 2) : 1;
      const legendExtra = (legendRows - 1) * 16;
      const narrowNeed = wide ? 0 : cardNeed(W - 16, chartLines(ser, SUBSTANCES[p.pkt as SubstanceId]));
      const narrowBoxH = Math.max(H * 0.44, Math.min(H * 0.5, H - 8 - narrowNeed - 16));
      const box: Rect = wide ? { x: 8, y: 8, w: W * 0.62, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: narrowBoxH };
      panel(box);
      label(ser.name[lang()], box.x + 14, box.y + 24, { size: 14, color: t.text, weight: 700 });
      const all = ser.lines.flatMap((l) => l.items.map((id) => SUBSTANCES[id].bp));
      if (p.rt) all.push(ROOM);
      const lo = Math.floor((Math.min(...all) - 15) / 50) * 50;
      const hi = Math.ceil((Math.max(...all) + 15) / 50) * 50;
      const plot: Rect = { x: box.x + 52, y: box.y + 40, w: box.w - 70, h: box.h - (ser.lines.length > 1 ? 104 : 84) - legendExtra };
      const xs = ser.x;
      const X = (v: number) => plot.x + ((v - xs[0]!) / Math.max(1, xs[xs.length - 1]! - xs[0]!)) * plot.w;
      const Y = (v: number) => plot.y + plot.h - ((v - lo) / (hi - lo)) * plot.h;
      // Gitter und Achsen
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      const stepY = hi - lo > 300 ? 100 : 50;
      for (let v = lo; v <= hi; v += stepY) {
        g.beginPath();
        g.moveTo(plot.x, Y(v));
        g.lineTo(plot.x + plot.w, Y(v));
        g.stroke();
        g.fillText(ctx.fmt.fixed(v, 0), plot.x - 6, Y(v));
      }
      g.textAlign = 'center';
      g.textBaseline = 'top';
      xs.forEach((v, i) => g.fillText(ser.xNames ? ser.xNames[i]![lang()] : String(v), X(v), plot.y + plot.h + 6));
      g.restore();
      label(ser.xLabel[lang()], plot.x + plot.w / 2, plot.y + plot.h + 34, { align: 'center', size: 11.5 });
      g.save();
      g.translate(box.x + 14, plot.y + plot.h / 2);
      g.rotate(-Math.PI / 2);
      label(tx('Siedetemperatur in °C', 'boiling point in °C'), 0, 0, { align: 'center', size: 11.5 });
      g.restore();
      if (p.rt) {
        g.save();
        g.strokeStyle = withAlpha(t.series[3]!, 0.8);
        g.setLineDash([5, 4]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(plot.x, Y(ROOM));
        g.lineTo(plot.x + plot.w, Y(ROOM));
        g.stroke();
        g.restore();
        label(tx('Raumtemperatur', 'room temperature'), plot.x + plot.w - 4, Y(ROOM) - 5, { align: 'right', size: 11, color: t.series[3] });
      }
      const lineCols = [t.series[5]!, t.series[3]!, t.series[0]!, t.series[1]!];
      ser.lines.forEach((ln, li) => {
        const col = ser.lines.length > 1 ? lineCols[li % 4]! : t.series[0]!;
        g.save();
        g.strokeStyle = col;
        g.lineWidth = 2.5;
        g.beginPath();
        ln.items.forEach((id, k) => {
          const x = X(xs[k]!);
          const y = Y(SUBSTANCES[id].bp);
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.stroke();
        g.restore();
        ln.items.forEach((id, k) => {
          const s = SUBSTANCES[id];
          const x = X(xs[k]!);
          const y = Y(s.bp);
          const sel = id === p.pkt;
          g.save();
          g.fillStyle = sel ? t.text : col;
          g.beginPath();
          g.arc(x, y, sel ? 7 : 5, 0, Math.PI * 2);
          g.fill();
          if (sel) {
            g.strokeStyle = col;
            g.lineWidth = 3;
            g.stroke();
          }
          g.restore();
          // Beschriftung: bei Isomeren (gleiche Formel) nicht nötig, bei engem Diagramm nur jede zweite
          const sameF = ln.items.every((o) => SUBSTANCES[o].f === SUBSTANCES[ln.items[0]!].f);
          const dense = plot.w / ln.items.length < 44 && k % 2 === 1 && !sel;
          if (!sameF && !dense && (ser.lines.length === 1 || k === 0 || sel)) {
            const right = x > plot.x + plot.w - 56;
            formula(s.f, right ? x - 10 : x + 12, right ? y + 19 : y - 13, { size: 11.5, color: sel ? t.text : col, weight: sel ? 800 : 600, align: right ? 'right' : 'left' });
          }
          hits.push({ id: `pkt:${id}`, rect: { x: x - 12, y: y - 12, w: 24, h: 24 }, label: `${s.name[lang()]}: ${degC(s.bp)}` });
        });
      });
      // Legende für mehrere Linien
      if (ser.lines.length > 1) {
        const perRow = Math.ceil(ser.lines.length / legendRows);
        const colStep = legendRows > 1 ? (box.w - 24) / perRow : Math.min(150, (plot.w + 20) / ser.lines.length);
        const x0 = legendRows > 1 ? box.x + 12 : plot.x;
        ser.lines.forEach((ln, li) => {
          const lx = x0 + (li % perRow) * colStep;
          const ly = box.y + box.h - 14 - (legendRows - 1 - Math.floor(li / perRow)) * 16;
          const g2 = surface.g;
          g2.fillStyle = lineCols[li % 4]!;
          g2.fillRect(lx, ly - 7, 14, 4);
          label(ln.name[lang()], lx + 18, ly - 2, { size: 11 });
        });
      }
      // gewählter Stoff
      const s = SUBSTANCES[p.pkt as SubstanceId];
      const colX = wide ? box.x + box.w + 10 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      let y = wide ? 8 : box.y + box.h + 8;
      if (wide) {
        const picH = 120;
        drawCard(g, { x: colX, y, w: colW, h: picH }, t, forceCol(mainForce(s)));
        formula(s.f, colX + 12, y + 22, { size: 15 });
        chips(s, colX + colW - 84, y + 16);
        moleculeIn(s, { x: colX + 8, y: y + 28, w: colW - 16, h: picH - 32 }, { partials: true });
        y += picH + 8;
        card({ x: colX, y, w: colW, h: H - y - 8 }, s.name[lang()], chartLines(ser, s), forceCol(mainForce(s)));
      } else {
        // schmal: ohne Molekülbild (wäre winzig), dafür hat der Text Platz; Formel und Kräfte im Kartenkopf
        card({ x: colX, y, w: colW, h: H - y - 8 }, `${s.name[lang()]} · ${pretty(s.f)}`, chartLines(ser, s), forceCol(mainForce(s)));
        chips(s, colX + colW - 84, y + 18);
      }
    }

    /** Textzeilen der Infokarte in der Ansicht „Siedetemperaturen“ */
    function chartLines(ser: (typeof SERIES)[SeriesId], s: Substance): Line[] {
      const muted = th().muted;
      const lines: Line[] = [
        { text: `${tx('Siedetemperatur', 'Boiling point')}: ${degC(s.bp)}`, bold: true },
        { text: `${tx('Zustand bei 20 °C', 'State at 20 °C')}: ${STATE_NAMES[stateAt(s, ROOM)][lang()]}` },
        { text: `M = ${ctx.fmt.fixed(massOf(s), 1)} g/mol · ${electronsOf(s)} ${tx('Elektronen', 'electrons')}`, color: muted },
        ...forcesOf(s).map((f) => ({ text: FORCE_NAMES[f][lang()], swatch: forceCol(f) })),
      ];
      if (s.note) lines.push({ text: s.note[lang()], color: muted });
      if (!ser.lines.some((l) => l.items.includes(s.id))) lines.push({ text: tx('(nicht in dieser Reihe)', '(not in this series)'), color: muted });
      lines.push({ text: ser.lesson[lang()], color: muted });
      return lines;
    }

    /** Reichweite für „direkte Nachbarn“: etwas mehr als der kleinste Abstand im Feld */
    function nearReach(field: Placed[]): number {
      let d = Infinity;
      for (let i = 0; i < field.length; i++) for (let j = i + 1; j < field.length; j++) d = Math.min(d, Math.hypot(field[i]!.x - field[j]!.x, field[i]!.y - field[j]!.y));
      return d * 1.25;
    }

    /** Streudiagramm: alle Stoffe, Siedetemperatur gegen Elektronenzahl */
    function drawScatterView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = W >= 600;
      hits = [];
      const box: Rect = wide ? { x: 8, y: 8, w: W * 0.62, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.5 };
      panel(box);
      label(ALL_NAME[lang()], box.x + 14, box.y + 24, { size: 14, color: t.text, weight: 700 });
      const rg = scatterRange();
      const plot: Rect = { x: box.x + 52, y: box.y + 40, w: box.w - 70, h: box.h - 104 };
      const X = (e: number) => plot.x + ((e - rg.e[0]) / (rg.e[1] - rg.e[0])) * plot.w;
      const Y = (v: number) => plot.y + plot.h - ((v - rg.t[0]) / (rg.t[1] - rg.t[0])) * plot.h;
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      for (let v = rg.t[0]; v <= rg.t[1]; v += 100) {
        g.beginPath();
        g.moveTo(plot.x, Y(v));
        g.lineTo(plot.x + plot.w, Y(v));
        g.stroke();
        g.fillText(ctx.fmt.fixed(v, 0), plot.x - 6, Y(v));
      }
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let e = rg.e[0]; e <= rg.e[1]; e += 20) g.fillText(String(e), X(e), plot.y + plot.h + 6);
      g.restore();
      label(tx('Elektronen je Molekül', 'electrons per molecule'), plot.x + plot.w / 2, plot.y + plot.h + 34, { align: 'center', size: 11.5 });
      g.save();
      g.translate(box.x + 14, plot.y + plot.h / 2);
      g.rotate(-Math.PI / 2);
      label(tx('Siedetemperatur in °C', 'boiling point in °C'), 0, 0, { align: 'center', size: 11.5 });
      g.restore();
      if (p.rt) {
        g.save();
        g.strokeStyle = withAlpha(t.series[3]!, 0.8);
        g.setLineDash([5, 4]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(plot.x, Y(ROOM));
        g.lineTo(plot.x + plot.w, Y(ROOM));
        g.stroke();
        g.restore();
      }
      const s = SUBSTANCES[p.pkt as SubstanceId];
      const same = sameElectrons(s);
      // senkrechtes Band bei der Elektronenzahl des gewählten Stoffs
      const ex = X(electronsOf(s));
      g.save();
      g.fillStyle = withAlpha(t.series[4]!, t.dark ? 0.16 : 0.1);
      g.fillRect(ex - 9, plot.y, 18, plot.h);
      g.restore();
      for (const id of SUBSTANCE_IDS) {
        const o = SUBSTANCES[id];
        const x = X(electronsOf(o));
        const y = Y(o.bp);
        const isSel = id === s.id;
        const inBand = same.some((q) => q.id === id);
        g.save();
        g.fillStyle = forceCol(mainForce(o));
        g.globalAlpha = inBand ? 1 : 0.55;
        g.beginPath();
        g.arc(x, y, isSel ? 7 : 4.5, 0, Math.PI * 2);
        g.fill();
        if (isSel) {
          g.strokeStyle = t.text;
          g.lineWidth = 2;
          g.stroke();
        }
        g.restore();
        if (inBand) formula(o.f, x + 10, y + 4, { size: 11, color: isSel ? t.text : forceCol(mainForce(o)), weight: isSel ? 800 : 600 });
        hits.push({ id: `pkt:${id}`, rect: { x: x - 9, y: y - 9, w: 18, h: 18 }, label: `${o.name[lang()]}: ${degC(o.bp)}` });
      }
      // Legende
      const ly = box.y + box.h - 14;
      (['vdw', 'dipole', 'hbond'] as Force[]).forEach((f, i) => {
        const lx = box.x + 18 + i * Math.min(170, (box.w - 30) / 3);
        drawForceChip(g, lx, ly - 4, FORCE_SHORT[f], forceCol(f), t.font);
        label(wide ? FORCE_NAMES[f][lang()] : FORCE_LEGEND[f][lang()], lx + 14, ly, { size: 11 });
      });
      // rechte Spalte
      const colX = wide ? box.x + box.w + 10 : 8;
      const colW = wide ? W - colX - 8 : W - 16;
      const y = wide ? 8 : box.y + box.h + 8;
      const rk = rankAmongSame(s);
      const lines: Line[] = [
        { text: `${tx('Gewählt', 'Selected')}: ${s.name[lang()]}, ${electronsOf(s)} ${tx('Elektronen', 'electrons')}`, bold: true },
        ...same.map((o) => ({ text: `${pretty(o.f)}: ${degC(o.bp)}`, swatch: forceCol(mainForce(o)), bold: o.id === s.id })),
        {
          text:
            rk.of > 1
              ? tx(`Platz ${rk.rank} von ${rk.of} bei gleicher Elektronenzahl.`, `Rank ${rk.rank} of ${rk.of} at equal electron count.`)
              : tx('Kein anderer Stoff mit dieser Elektronenzahl.', 'No other substance with this electron count.'),
          color: t.muted,
        },
        { text: ALL_LESSON[lang()], color: t.muted },
      ];
      card({ x: colX, y, w: colW, h: H - y - 8 }, tx('Gleich viele Elektronen', 'Same number of electrons'), lines, t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Vergleich                                                       */
    /* -------------------------------------------------------------- */

    function drawCompareView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const cmp = COMPARES[p.vgl as CompareId];
      const subs = cmp.items.map((id) => SUBSTANCES[id]);
      const narrow = W < 600;
      hits = [];
      const infoH = narrow ? 120 : 84;
      const n = subs.length;
      const colW = (W - 16 - (n - 1) * 8) / n;
      const top = 8;
      const picH = narrow ? 76 : 96;
      // schmal: Kennzeichen in eigener Zeile
      const extra = narrow ? 20 : 0;
      const chartTop = top + picH + 64 + extra;
      const chartBottom = H - infoH - 34;
      const all = subs.map((s) => s.bp);
      if (p.rt) all.push(ROOM);
      const lo = Math.floor((Math.min(...all, 0) - 10) / 50) * 50;
      const hi = Math.ceil((Math.max(...all) + 10) / 50) * 50;
      const Y = (v: number) => chartBottom - ((v - lo) / (hi - lo)) * (chartBottom - chartTop);
      // Nulllinie und Raumtemperatur
      g.save();
      g.strokeStyle = t.axis;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(8, Y(0));
      g.lineTo(W - 8, Y(0));
      g.stroke();
      g.restore();
      label('0 °C', 10, Y(0) - 4, { size: 11 });
      if (p.rt) {
        g.save();
        g.strokeStyle = withAlpha(t.series[3]!, 0.8);
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(8, Y(ROOM));
        g.lineTo(W - 8, Y(ROOM));
        g.stroke();
        g.restore();
        label(tx('20 °C', '20 °C'), W - 10, Y(ROOM) - 4, { size: 11, align: 'right', color: t.series[3] });
      }
      subs.forEach((s, i) => {
        const x = 8 + i * (colW + 8);
        const r: Rect = { x, y: top, w: colW, h: picH + 56 + extra };
        drawCard(g, r, t, forceCol(mainForce(s)));
        formula(s.f, x + 10, top + 20, { size: narrow ? 12.5 : 14 });
        moleculeIn(s, { x: x + 4, y: top + 26, w: colW - 8, h: picH - 20 }, { partials: true });
        label(`${ctx.fmt.fixed(massOf(s), 0)} g/mol`, x + 10, top + picH + 22, { size: 11.5, color: t.muted });
        chips(s, narrow ? x - 2 : x + colW - 80, narrow ? top + picH + 62 : top + picH + 18);
        label(s.name[lang()], x + 10, top + picH + 42, { size: narrow ? 11 : 12, color: t.text, weight: 600 });
        // Balken
        const bw = Math.min(60, colW * 0.4);
        const bx = x + colW / 2 - bw / 2;
        const y0 = Y(0);
        const y1 = Y(s.bp);
        g.save();
        g.fillStyle = withAlpha(forceCol(mainForce(s)), 0.85);
        roundRect(g, bx, Math.min(y0, y1), bw, Math.max(2, Math.abs(y1 - y0)), 4);
        g.fill();
        g.restore();
        label(degC(s.bp), x + colW / 2, s.bp >= 0 ? y1 - 6 : y1 + 16, { align: 'center', size: 13, color: t.text, weight: 800 });
        hits.push({ id: `cmp:${s.id}`, rect: { x, y: top, w: colW, h: picH + 56 + extra }, label: `${s.name[lang()]}: ${degC(s.bp)}` });
      });
      // Legende
      const ly = H - infoH - 14;
      // schmal: Einträge fließend nebeneinander (feste Drittel ließen „Van-der-Waals“ in den nächsten Chip laufen)
      let flowX = 16;
      (['vdw', 'dipole', 'hbond'] as Force[]).forEach((f, i) => {
        const txt = narrow ? FORCE_LEGEND[f][lang()] : FORCE_NAMES[f][lang()];
        const lx = narrow ? flowX : 16 + i * 200;
        drawForceChip(g, lx, ly, FORCE_SHORT[f], forceCol(f), t.font);
        label(txt, lx + 16, ly + 4, { size: 11 });
        g.font = `600 11px ${t.font}`;
        flowX += 16 + g.measureText(txt).width + 14;
      });
      card({ x: 8, y: H - infoH - 2, w: W - 16, h: infoH }, cmp.name[lang()], [{ text: cmp.lesson[lang()] }], t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Verdampfen                                                      */
    /* -------------------------------------------------------------- */

    const evapSubs = (): [Substance, Substance] => [SUBSTANCES[p.s1 as EvapId], SUBSTANCES[p.s2 as EvapId]];

    function resetEvap(): void {
      const [a, b] = evapSubs();
      evap = [evapStart(prefersReducedMotion() ? p.temp : ROOM, a, 1), evapStart(prefersReducedMotion() ? p.temp : ROOM, b, 2)];
    }

    function evapWord(i: 0 | 1): string {
      const s = evapSubs()[i];
      const st = evap[i];
      if (st.liquid <= 0) return tx('leer', 'empty');
      if (isBoiling(s, st, p.temp)) return tx('siedet', 'boiling');
      const rate = evapRate(s, st.t, st.liquid);
      return rate > 0.05 ? tx('verdunstet', 'evaporating') : tx('verdunstet kaum', 'hardly evaporating');
    }

    function drawEvapView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      hits = [];
      const subs = evapSubs();
      const narrow = W < 600;
      const halfW = (W - 24) / 2;
      // schmal: Gefäße etwas schmaler und nach links, damit die Thermometerzahlen rechts nicht abgeschnitten werden
      const potW = Math.min(halfW * (narrow ? 0.5 : 0.6), 200);
      // breit, aber niedrig: Gefäße etwas kleiner, damit die Erklärkarte unten mindestens einen ganzen Absatz fasst
      const potH = Math.min(H * (narrow ? 0.38 : 0.5), 240, narrow ? Infinity : H - 64 - 150);
      const potY = narrow ? 70 : 64;
      let anyTwo = false;
      ([0, 1] as const).forEach((i) => {
        const s = subs[i];
        const st = evap[i];
        const cx = 8 + i * (halfW + 8) + halfW / 2;
        const x = cx - potW / 2 + (narrow ? -14 : -16);
        formula(s.f, x, potY - 34, { size: 15 });
        label(s.name[lang()], x, potY - 16, { size: 12, color: t.muted });
        const level = levelOf(st);
        const ly = potY + potH - level * potH;
        // Flüssigkeit
        const col = liquidColor(t, s.id === 'h2o' ? 0 : s.id === 'aceton' || s.id === 'ethanol' || s.id === 'propanol' ? 5 : 3);
        g.save();
        g.fillStyle = withAlpha(col, 0.55);
        g.fillRect(x + 2, ly, potW - 4, potY + potH - ly - 2);
        g.restore();
        // Teilchen der Flüssigkeit, dicht gepackt, zittern mit der Temperatur
        const per = 10;
        const n = st.liquid;
        const cell = (potW - 10) / per;
        // Zeilenhöhe so, dass volle Füllung genau der Füllhöhe entspricht
        const rowH = (levelOf({ liquid: EVAP_N }) * potH) / (EVAP_N / per);
        const pr = Math.max(2.5, Math.min(cell * 0.3, rowH * 0.38));
        const amp = 0.6 + ((st.t + 273) / 373) * 2.2;
        for (let k = 0; k < n; k++) {
          const row = Math.floor(k / per);
          const c = k % per;
          const px = x + 5 + cell * (c + 0.5) + (row % 2 ? cell * 0.25 : 0) + Math.sin(time * 6 + k * 1.7) * amp;
          const py = potY + potH - rowH * (row + 0.5) + Math.cos(time * 5 + k * 2.1) * amp;
          drawSphere(g, px, py, pr, mixColor(forceCol(mainForce(s)), t.bg, 0.15), { dark: t.dark });
        }
        // Blasen
        for (const b of st.bubbles) {
          g.save();
          g.strokeStyle = withAlpha(t.text, 0.55);
          g.fillStyle = withAlpha(t.bg, 0.7);
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(x + b.x * potW, potY + potH - b.y * potH, Math.max(3, b.r * potH), 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        // Gasteilchen
        for (const q of st.gas) {
          const gx = x + q.x * potW;
          const gy = potY + potH - q.y * potH;
          g.save();
          g.globalAlpha = 0.9;
          drawSphere(g, gx, gy, pr, mixColor(forceCol(mainForce(s)), t.bg, 0.15), { dark: t.dark });
          g.restore();
        }
        drawPot(g, x, potY, potW, potH, t, (p.temp - 20) / 130);
        // Thermometer
        drawThermometer(g, { x: x + potW + 22, top: potY - 10, bottom: potY + potH, theme: t, lang: lang(), value: st.t, min: 0, max: 150, labelStep: 50, step: 10 });
        // Siedetemperatur-Marke
        if (s.bp >= 0 && s.bp <= 150) {
          // gleiche Skala wie im Kern-Thermometer: Röhrchenbreite, Kugel, Skalenenden
          const thTop = potY - 10;
          const thH = potH + 10;
          const tw = Math.max(6, Math.min(14, thH * 0.05));
          const s0 = potY + potH - tw * 0.95 * 2.2;
          const s1 = thTop + tw;
          const tY = s0 + (s.bp / 150) * (s1 - s0);
          const tx0 = x + potW + 22 - tw / 2;
          g.save();
          g.fillStyle = t.series[1]!;
          g.beginPath();
          g.moveTo(tx0 - 2, tY);
          g.lineTo(tx0 - 9, tY - 5);
          g.lineTo(tx0 - 9, tY + 5);
          g.closePath();
          g.fill();
          g.restore();
        }
        const word = evapWord(i);
        const boiling = isBoiling(s, st, p.temp);
        // Zustandszeile: passt sie nicht in die Spalte, steht sie zweizeilig (Temperatur / Wort)
        const stateTxt = st.liquid > 0 ? `${degC(st.t)} · ${word}` : word;
        g.font = `700 13px ${t.font}`;
        const two = st.liquid > 0 && g.measureText(stateTxt).width > halfW - 12;
        if (two) {
          anyTwo = true;
          label(degC(st.t), x, potY + potH + 34, { size: 13, color: boiling ? t.series[1] : t.text, weight: 700 });
          label(word, x, potY + potH + 49, { size: 13, color: boiling ? t.series[1] : t.text, weight: 700 });
        } else label(stateTxt, x, potY + potH + 34, { size: 13, color: boiling ? t.series[1] : t.text, weight: 700 });
        const dy2 = two ? 14 : 0;
        label(`${tx('Siedetemperatur', 'boiling point')} ${degC(s.bp)}`, x, potY + potH + 52 + dy2, { size: 11.5 });
        g.save();
        g.fillStyle = t.series[1]!;
        g.beginPath();
        g.moveTo(x - 2, potY + potH + 48 + dy2);
        g.lineTo(x - 9, potY + potH + 43 + dy2);
        g.lineTo(x - 9, potY + potH + 53 + dy2);
        g.closePath();
        if (!narrow) g.fill();
        g.restore();
      });
      label(`${tx('Heizplatte', 'Hot plate')}: ${degC(p.temp)}`, W / 2, 20, { align: 'center', size: 13, color: t.text, weight: 700 });
      const [a, b] = subs;
      const both = [isBoiling(a, evap[0], p.temp), isBoiling(b, evap[1], p.temp)];
      const lines: Line[] = [
        {
          text: tx(
            'Beim Sieden bilden sich Dampfblasen in der Flüssigkeit. Die Temperatur steigt dabei nicht weiter – die Energie wird gebraucht, um die Moleküle voneinander zu lösen.',
            'When boiling, vapour bubbles form inside the liquid. The temperature does not rise any further – the energy is needed to separate the molecules from each other.',
          ),
        },
        { text: tx('Die Moleküle bleiben dabei ganz: Nur die Kräfte zwischen ihnen werden überwunden.', 'The molecules stay intact: only the forces between them are overcome.'), color: t.muted },
      ];
      if (both[0] !== both[1]) lines.unshift({ text: tx('Gleiche Heizplatte, verschiedene Stoffe: Nur einer siedet.', 'Same hot plate, different substances: only one boils.'), bold: true });
      const cy = potY + potH + 62 + (anyTwo ? 14 : 0);
      card({ x: 8, y: cy, w: W - 16, h: H - cy - 8 }, tx('Verdunsten und Sieden', 'Evaporation and boiling'), lines, t.series[1]);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    let task: ImfTask = makeTask(1);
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
          if (task.show && room >= 80) {
            const n = Math.min(3, task.show.length);
            const bw = Math.min(200, (maxW - (n - 1) * 8) / n);
            const bh = Math.min(room, 130);
            task.show.slice(0, 3).forEach((id, i) => {
              const s = SUBSTANCES[id];
              const box: Rect = { x: pad + i * (bw + 8), y, w: bw, h: bh };
              panel(box);
              formula(s.f, box.x + 8, box.y + 18, { size: 13 });
              label(degC(s.bp), box.x + box.w - 8, box.y + 18, { size: 12, align: 'right', color: t.text, weight: 700 });
              moleculeIn(s, { x: box.x + 4, y: box.y + 24, w: box.w - 8, h: box.h - 28 }, { partials: true });
            });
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
    /* Tippen, Tastatur                                                */
    /* -------------------------------------------------------------- */

    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'pkt') {
        ctx.set({ pkt: val as SubstanceId });
        const s = SUBSTANCES[val as SubstanceId];
        ctx.announce(`${s.name[lang()]}: ${degC(s.bp)}`);
      } else if (kind === 'mol') {
        ctx.set({ mol: Number(val) });
        ctx.announce(`${tx('Molekül', 'Molecule')} ${val}`);
      } else if (kind === 'cmp') {
        const s = SUBSTANCES[val as SubstanceId];
        ctx.announce(
          `${s.name[lang()]}: ${degC(s.bp)}, ${forcesOf(s)
            .map((f) => FORCE_NAMES[f][lang()])
            .join(', ')}`,
        );
      }
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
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
      for (const k of ['kraft', 'sdp', 'zust', 'masse', 'el', 'nb', 't1', 't2', 'score']) show(k, null);
      const sub = m === 'kraefte' ? fieldSub() : m === 'sieden' ? SUBSTANCES[p.pkt as SubstanceId] : null;
      if (sub) {
        show('kraft', FORCE_NAMES[mainForce(sub)][lang()]);
        show('sdp', degC(sub.bp));
        show('zust', STATE_NAMES[stateAt(sub, ROOM)][lang()]);
        show('masse', `${ctx.fmt.fixed(massOf(sub), 1)} g/mol`);
        show('el', String(electronsOf(sub)));
        if (m === 'kraefte') {
          const fieldNow = arrangeField(sub, fieldRows, 3);
          const sel = Math.max(0, Math.min(fieldNow.length - 1, p.mol - 1));
          if (mainForce(sub) === 'hbond') {
            const n = hbondsOf(sub, fieldNow, sel).length;
            show('nb', `${n} ${n === 1 ? tx('Wasserstoffbrücke', 'hydrogen bond') : tx('Wasserstoffbrücken', 'hydrogen bonds')}`);
          } else {
            const n = neighboursOf(fieldNow, sel, nearReach(fieldNow)).length;
            show('nb', `${n} ${tx('direkte Nachbarn', 'direct neighbours')}`);
          }
        }
      } else if (m === 'vergleich') {
        show('sdp', COMPARES[p.vgl as CompareId].items.map((id) => `${pretty(SUBSTANCES[id].f)} ${degC(SUBSTANCES[id].bp)}`).join(' · '));
      } else if (m === 'verdampfen') {
        show('t1', evap[0].liquid > 0 ? `${degC(evap[0].t)} · ${evapWord(0)}` : evapWord(0));
        show('t2', evap[1].liquid > 0 ? `${degC(evap[1].t)} · ${evapWord(1)}` : evapWord(1));
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    /** Kurze Beschreibung des Bildinhalts für Bildschirmleser */
    function describe(): string {
      const m = mode();
      if (m === 'kraefte') {
        const s = fieldSub();
        const fs = forcesOf(s)
          .map((f) => FORCE_NAMES[f][lang()])
          .join(', ');
        return tx(`${s.name.de}: ${fs}. Siedetemperatur ${degC(s.bp)}.`, `${s.name.en}: ${fs}. Boiling point ${degC(s.bp)}.`);
      }
      if (m === 'sieden') {
        const s = SUBSTANCES[p.pkt as SubstanceId];
        if (p.reihe === ALL) {
          const same = sameElectrons(s)
            .map((o) => `${pretty(o.f)} ${degC(o.bp)}`)
            .join(', ');
          return tx(`Gleich viele Elektronen wie ${s.name.de}: ${same}.`, `Same number of electrons as ${s.name.en}: ${same}.`);
        }
        const ser = SERIES[p.reihe as SeriesId];
        const pts = ser.lines.map((l) => l.items.map((id) => `${pretty(SUBSTANCES[id].f)} ${degC(SUBSTANCES[id].bp)}`).join(', ')).join('; ');
        return `${ser.name[lang()]}: ${pts}.`;
      }
      if (m === 'vergleich') {
        return COMPARES[p.vgl as CompareId].items.map((id) => `${SUBSTANCES[id].name[lang()]} ${degC(SUBSTANCES[id].bp)}`).join(', ');
      }
      if (m === 'verdampfen') {
        const [a, b] = evapSubs();
        return tx(
          `Heizplatte ${degC(p.temp)}. Links ${a.name.de}, Siedetemperatur ${degC(a.bp)}. Rechts ${b.name.de}, Siedetemperatur ${degC(b.bp)}.`,
          `Hot plate ${degC(p.temp)}. Left ${a.name.en}, boiling point ${degC(a.bp)}. Right ${b.name.en}, boiling point ${degC(b.bp)}.`,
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
        if (fresh || changed.has('s1') || changed.has('s2')) resetEvap();
        if (changed.has('temp') && prefersReducedMotion()) {
          const [a, b] = evapSubs();
          evap[0].t = Math.min(p.temp, a.bp);
          evap[1].t = Math.min(p.temp, b.bp);
        }
        if (changed.has('reihe') && source === 'input' && p.reihe !== ALL) {
          const ser = SERIES[p.reihe as SeriesId];
          if (!ser.lines.some((l) => l.items.includes(p.pkt as SubstanceId))) ctx.set({ pkt: ser.lines[0]!.items[0]! });
        }
        const m = mode();
        const key = { kraefte: 'canvasField', sieden: 'canvasChart', vergleich: 'canvasCmp', verdampfen: 'canvasEvap', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', `${ctx.t(key)}. ${describe()}`);
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'refill') {
          resetEvap();
          ctx.announce(tx('Beide Gefäße sind neu gefüllt.', 'Both vessels are refilled.'));
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'verdampfen') {
          const [a, b] = evapSubs();
          // etwas schneller als Echtzeit-Gefühl, damit das Sieden in Sekunden sichtbar wird
          evapStep(evap[0], a, p.temp, d * 1.5);
          evapStep(evap[1], b, p.temp, d * 1.5);
          updateReadouts();
        } else if (m !== 'kraefte') ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'kraefte') drawFieldView(W, H);
        else if (m === 'sieden') drawChartView(W, H);
        else if (m === 'vergleich') drawCompareView(W, H);
        else if (m === 'verdampfen') drawEvapView(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
